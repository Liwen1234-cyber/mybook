# DeepSpeed

## 为什么需要分布式训练？

主要有两点：

- 对小模型而言训练速度更快
- 对大模型而言，其所需内存太大，单机装不下

### 分布式训练的加速

这个就很直观了，对于一些单卡可以装载的模型我们可以通过多个卡数据并行的方法训练，然后把一轮数据算出来的梯度求和更新参数进行下一轮的梯度下降

这个范式比较经典的例子就是Parameter Server

### 大模型的内存开销

比如一个 1.5B参数的GPT-2模型，我们用$\Psi$代表这个参数量的数量，那么在FP16的精度（单个参数大小16bit ，或者2Byte ）下模型本身达到了 $2\Psi B$

如果是推理，那么模型的加载确实只需要这些参数，推理过程中再算上输入embedding占用的额外参数便是需要的所有内存

但如果是训练，那么就麻烦了，我们用DeepSpeed论文中Adam Optimizer+混合精度训练作为例子。模型在训练过程中需要储存自身的参数和梯度（注意这里还不是Adam最后算出来的参数更新量，只是根据loss反向传播得到的原始梯度），这便需要 $2\Psi+2\Psi$的内存，同时混合精度fp32训练时，Adam需要一份fp32大小的模型拷贝，momentum和variance去储存模型的优化器状态，这需要$4\Psi+4\Psi+4\Psi$ ，最终我们需要$16\Psi B$的内存用于训练，即对于一个3GB的GPT-2模型，我们训练时需要24GB的内存，对比一张V100的显存为32GB

不难看出，一个GPT-2模型的训练就能吃光V100的显存了，对于175B的GPT-3的训练，哪怕是目前的H100（显存188GB）也无法单卡装载。因此对于这类大模型只能通过张量并行等方式训练，比如后面会介绍的Megatron和DeepSpeed。

## 内容简介

先介绍一下分布式的一些必要前置知识，然后我会根据分布式训练随着大模型需求的演进路线展开后续的内容：

- Data Parallelism：模型一台设备装得下，所以同一个模型同时用多份数据分开来训练
- Pipeline Parallelism：模型装不下了，模型的一层或多层一台设备装得下，所以同一个模型按层拆分开训练
- Tensor Parallelism：模型的一层都装不下了，所以同一个模型层内拆分开训练
- DeepSpeed：可以算作目前大参数大模型分布式训练的终极方法

## 分布式的一些必要前置

### Map Reduce

这个是分布式架构的鼻祖级神文，我推荐每个想要了解分布式的人都定性的读一遍这个文章，MapReduce架构可以说是分布式架构的鼻祖，别说分布式训练了，哪怕大数据和k8s等分布式架构上都有它的影子，强烈推荐阅读原文

[论文](https://static.googleusercontent.com/media/research.google.com/zh-CN//archive/mapreduce-osdi04.pdf)和随便找了篇[中文定性的介绍](https://zhuanlan.zhihu.com/p/32172999)

本节需要了解：

- 定性掌握Map Reduce原理









---

### 通信原语

通信原语就是分布式训练用到的数据交换方式的原子操作

定义和Pytorch代码实现可以直接看[这个](https://zhuanlan.zhihu.com/p/478953028)，还有其他一些NCCL的操作可以看[这个](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/operations.html)，每个通信原语其实只是定义了一个数据的分发or合并方式，其CPU和GPU上的实现需要深入到MPI和NCCL，这个就不做展开了。定性了解每个通信原语是干什么，如何在Pytorch里使用这些原语即可

后面的很多内容也会用到这些通信原语的定义，所以这个也需要好好定性的去了解

本节需要了解：

- 定性了解各个通信原语的定义
- 最好能用Pytorch上手使用一下这几个通信原语



### 训练流程

先定量了解下模型训练时的大概流程

![img](./images/v2-42871899cc67dda2a048d290face1106_r.jpg)

fwd and bwd

还是以混合精度的的Adam为图例，假设数据为fp16和fp32：

- 正向传播时（FWD），上一层fp16的激活值和fp16的参数参与了计算，得到这一层的fp16激活值
- 反向传播时（BWD），本层的激活值和参数参与计算，得到fp16的梯度
- 参数更新时，fp16的梯度以及fp32的参数副本，momentum和variance参与计算，最终算出更新后的fp32参数、momentum和variance，然后将fp32的参数转化为fp16进行本层的参数更新

本节需要了解：

- 混合精度下Adam优化器的参数更新流程
- 定量了解混合精度下Adam优化器在各个流程的数据消耗

### Re-materialization

[论文](https://arxiv.org/pdf/1604.06174.pdf)和[解读](https://blog.csdn.net/yiran103/article/details/79475945)，建议直接看[代码](https://github.com/cybertronai/gradient-checkpointing)

其实re-materialization这个叫法是在后文的GPipe论文内提到的，这里直接拿来用了。提到该技术的论文其实比较早了，文章提出了几种节省训练时内存的方法，但我们只需要了解gradient checkpoint是啥和这玩意是如何让梯度的内存实现平方根级别内存优化的即可

本节需要了解：

- 定性了解gradient checkpoint是如何实现的
- 最好能定量推导gradient checkoutpoint为什么能把训练内存节省到平方根级别

## 数据并行(Data Parallelism)

数据并行是比较早期的模型训练方法，在CPU训练或单张GPU能装载下模型的场景下，我们可以用数据并行的思路加速模型的收敛，这是一种很直观的分布式模型加速方案

其实数据并行主要就是Ring All Reduce（无master节点）和Parameter Server（有master节点），其他的方案（如Spark MLlib）原理上都大同小异，因此本章只介绍这俩

### Ring All-reduce

原理建议直接看[这个文章](https://zhuanlan.zhihu.com/p/504957661)，代码可以参考[这个](https://zhuanlan.zhihu.com/p/482557067)，其实Ring All-reduce在Pytorch里的实现就是DistributedDataParallel，Ring All-reduce本身流程也是reduce-scatter+all-gather的组合

Ring All-reduce其实是数据并行训练中一轮迭代完成后的参数同步流程，比如下图的例子，模型有 参数量，并且被四台机器分为了四块，每台机器的出入带宽都为 ：

![img](./images/v2-5a0bd9de404649d09e2fa960ec7af472_r.jpg)

all reduce machines

如果要实现一次All Reduce，最直观的就是把0、1、2节点的参数同步到3，等待3计算完成后再把参数反向同步回0、1、2，该方法的时间约为 。

但如果是Ring All-reduce，时间可以为 ，时延有明显的削减

不过，不管哪种其实单台机器的出入数据量是差不多的（少了大概 ），只是通过环状算法将出入带宽利用率拉到最大实现加速

本节需要了解：

- Ring All-reduce的原理
- 定量的计算Ring All-reduce的传输时延
- 尝试用Pytorch写一个Ring All-reduce的代码

### Parameter Server

[论文](https://www.cs.cmu.edu/~muli/file/ps.pdf)，随便找了篇[中文解读](https://www.zhihu.com/tardis/zm/art/82116922?source_id=1003)

![img](./images/v2-85e54fee3bdad611072235264df95b66_r.jpg)

parameter server

简单来说PS设计了一套分布式训练框架，将训练拆分为一个master节点和多个worker节点，其中worker节点每轮迭代执行：从master pull参数 -> 加载训练数据 -> 计算梯度训练 -> push梯度到master -> 等待master完成一次全worker同步

但是这种简单的"同步阻断"训练会导致同步时间占比较大，反而降低了计算效率，因此基于上面的流程又有了"异步非阻断式"训练过程，即每个worker用本地模型参数完成了多次梯度的计算后再重新pull模型参数，虽然直观上感觉这样会造成梯度下降变慢，但是经过论文的测试发现梯度下降速度没想象的影响那么大，具体的测试数据在论文中都有提到

同时如果模型数据过多，master节点就会有单点依赖，所以PS架构支持用哈希环的方法拆分master节点，使每个master节点只负责一部分模型参数的储存，降低单点网络问题带来的影响

本节需要了解：

- 定性知道PS架构的原理
- PS的同步阻断和异步非阻断式训练的流程区别，他们在计算和同步等待上的耗时占比分别是多少？
- master节点是如何解决网络单点问题的？

## 管线并行(Pipeline Parallelism)

随着模型越来越大，一张卡变得装不下模型。为了训练单卡无法装载的模型，我们可以将模型按层切分到多个机器上,管线并行就是干这么个事

![img](./images/v2-bdb9a12c01204d335187f6e3e3aad284_r.jpg)

这是最初级的模型拆分多卡的方案，该方案将模型根据层拆分到不同机器上，但该方法的训练效率也是大打折扣的，，每一张卡在大部分时间下都是空闲的。**因此我们可以认为，管线并行主要是为了解决下图的问题：**

![img](./images/v2-a2c0059f72e0e121520b6fce2027deaf_r.jpg)

pipeline

本章会选择PipeDream和GPipe两个最知名的Pipeline并行方式进行展开

### PipeDream

[论文](https://arxiv.org/pdf/1806.03377.pdf)和[中文解读](https://zhuanlan.zhihu.com/p/336849279)

PipeDream也是将模型根据层拆分到多个机器上，训练时，允许机器在反向传播第一个批次数据的梯度前执行第二个甚至更多后续批次的数据计算，从而实现了pipeline并行。这个方法虽然会造成梯度收敛不稳定，但我们可以通过限制反向传播前最多执行多少批次来控制梯度的不确定性

![img](./images/v2-e46d576de019c9fe54daf18fff8bd18a_r.jpg)

同时，PipeDream还将Data Parallelism结合了起来，模型的每一层都可以用数据并行的方式训练

![img](./images/v2-c6934b1aca2f98f54cac32e7444219e7_r.jpg)

同时，梯度下降的时候，机器需要用保存好的参数备份来计算梯度（即不会用当前最新的参数来计算梯度)：假如我们始终用最新的参数来计算梯度，那么对于图中的机器1，3号任务计算梯度时其实使用的是2号任务梯度更新之后的参数，而实际上3号任务正向传播时用到的是原始参数，因此这会带来大量误差

通过保存参数备份，我们可以实现近似于Data Parallelism的效果，但当然这也会倍率放大模型的内存占用，具体倍率和备份的参数量有关

本节需要了解：

- PipeDream是如何提升机器利用率从而加速训练的？
- PipeDream为什么会放大模型的内存占用？

### GPipe

[论文](https://arxiv.org/pdf/1811.06965.pdf)和[中文解读](https://zhuanlan.zhihu.com/p/648346058)

GPipe其实和PipeDream类似，将模型拆分到不同的设备上，通过管线并行的方式，多批次数据为一组更新模型参数。

GPipe是通过将一个batch的数据拆分为micro-batch实现，并且每一个batch完成后会等待全局同步梯度；同时，GPipe用到了前文提到的Re-materialization技术，用时间换来了显存的降低。因此总体而言GPipe速度比PipeDream慢，但是显存方面占用更少，且收敛更稳定

![img](./images/v2-3e0dc966fb970fa1cbc7a63775609c95_r.jpg)

本节需要了解：

- GPipe和PipeDream的区别是什么？

## 张量并行(Tensor Parallelism)

管线并行其实主要还集中在多层神经网络架构的训练上，但是对于Transformer架构的模型（如BERT，GPT等），MultiHead Attention Layer和MLP的计算量翻了几倍，如果继续按管线切分模型的话可能单层参数都无法被显存装载，因此我们也需要横着把同一层的模型切分开来，这便是张量并行

![img](./images/v2-293a367d9c5378f01fa64ad009dd9eb2_r.jpg)

其中最有名的也就是Megatron和Deepspeed了，本章也会详细介绍这两个方法的原理

### Megatron

[论文](https://arxiv.org/pdf/1909.08053.pdf)，中文解读可以看目前个人认为全网最详细的[系列](https://zhuanlan.zhihu.com/p/366906920)，官方代码在[这里](https://github.com/NVIDIA/Megatron-LM)

其实Megatron的原理就下面的公式：

- 横切map：
  - ，split操作
  -  ，all-gather操作
- 横切reduce：
  -  ，all-reduce操作
  -  ，identity操作
- 纵切map：
  -  ，identity操作
  - ，all-reduce操作
- 纵切reduce：
  -  ，all-gather操作
  - ，split操作

不过要注意下，实际的横切和纵切是分为map和reduce两步操作的，所以前向和后向的传播对于横切和纵切也有两步。根据这些，我们可以将Transformer的MLP和Multi Head Attention通过上面两种矩阵切分形式组合为下面的计算流程：

![img](./images/v2-7b6e9295f88074b428881d16956ac1ff_r.jpg)

其中Multi Head Attention甚至不需要切分 三个矩阵，因为Transformer本身设计就是多个，每个head都可以放到一个GPU上计算

Megatron多用于训练BERT、GPT和T5等几十B的大参数模型，算大模型分布式训练的一个早期张量并行方法，后来随着大模型进一步变大到了几百B，DeepSpeed的ZeRO逐渐变为了主流

本节需要了解：

- Megatron是如何做到把矩阵相乘拆分到不同GPU上计算的？
- 横切和纵切的正向传播和反向传播的公式？
- MLP计算时是如何结合应用纵切和横切的？
- Multi Head Attention计算时是如何结合应用纵切和横切的？

