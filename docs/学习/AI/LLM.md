---
id: llm-guide
title: LLM 大语言模型学习指南
description: '从机器学习基础到大语言模型的完整学习路径 - 涵盖 NLP 预处理、Tokenization、Transformer 架构、GPT 系列模型原理与训练技巧'
keywords:
  - LLM
  - 大语言模型
  - GPT
  - Transformer
  - NLP
  - 深度学习
  - 机器学习
  - Tokenization
slug: /学习/AI/LLM
---

# LLM

## [ML](https://zhuanlan.zhihu.com/p/74673610)
>
> 机器学习(Machine Learning，ML)是指从有限的观测数据中学习(或“猜测”)出具有一般性的规律，并将这些规律应用到未观测数据样本上的方法

机器学习三个基本要素：模型、学习准则和优化方法

机器学习的目标是找到一个模型来近似真实映射函数$g(x)$或真实条件概率分布 $p (y|x)$。 由于这个函数是未知的,所以只能根据经验来确定一个假设函数集合F，称为假设空间(Hypothesis Space)， 然后通过观测其在训练集 D 上的特性，从中选择一个理想的假设(Hypothesis) $f^* \in F$。 假设空间 F 通常为一个参数化的函数族$F = {f(x;θ)|θ \in R^m}$,其中 $f (x; θ)$ 为假设空间中的模型，θ 为一组可学习参数，m 为参数的数量。

### 题目

- 基本模型有啥，是干什么的
- 各个模型为了解决什么东西
- 机器学习的训练测试验证集合是什么，怎么用的
- 机器学习的输入是什么？输出是什么？
- 模型训练是在干什么事？
- 为什么机器学习是在”训练“模型
- 什么是欠拟合和过拟合
- 机器学习的训练目标是什么
- 监督无监督和强化是什么


## NLP
>
> 预处理（preprocess） -> 分词（Tokenization） -> 模型优化（optimization） -> 模型（会拿transformer举例） -> 精调（fine tuning）

### [预处理(preprocess)](https://zhuanlan.zhihu.com/p/619241179)

机器学习极其依赖数据的质量，因此在训练前数据的预处理永远都是最关键的一步

LLaMA这个工作的贡献之一就是证明了只用开源数据也能训练出decent performance的LLMs。这可以算得上是对OpenAI花大价钱搞独家数据这一都市传说的回应。事实上只要开源数据保证数量和质量，LLMs的表现不会在数据方面出现瓶颈(至少当下还没有)。

总结来看，数据清洗可以分为以下几点：

去重：去重是防止模型过拟合的格外重要的一步。
去低质量内容：低质量文本对模型效果，和训练进度都有很大的负面影响。
解析.HTML/.tex文件，取得纯文本：这个不用解释，就是取得干净的文本内容必须的过程
合规方面考虑：包括考虑数据源的license，过滤有毒信息，个人隐私信息等内容。

#### 题目

- 预处理做了什么？
- C4、CommonCrawl等开源数据源是什么，如果有条件可以下载一些浏览看看
- 这些数据是如何应用到模型的训练中的

### 分词(Tokenization)

> [词嵌入是什么](https://easyaitech.medium.com/%E4%B8%80%E6%96%87%E7%9C%8B%E6%87%82%E8%AF%8D%E5%B5%8C%E5%85%A5word-embedding-2%E7%A7%8D%E7%AE%97%E6%B3%95-%E5%85%B6%E4%BB%96%E6%96%87%E6%9C%AC%E8%A1%A8%E7%A4%BA%E6%AF%94%E8%BE%83-c7dd8e4524db)
>
> [byte pair encoding分词](https://www.cnblogs.com/zjuhaohaoxuexi/p/16412976.html)
>
> [word piece分词](https://huggingface.co/learn/llm-course/chapter6/6?fw=pt)
>
> [Unigram Language Model分词](https://huggingface.co/learn/llm-course/chapter6/7?fw=pt)
>
> [why padding](https://medium.com/@canerkilinc/padding-for-nlp-7dd8598c916a)

分词，简而言之就是把一句话分成多个词组，例如我是一个人类，我喜欢水果可以被分词为["我", "是", "一个", "人类，", "我", "喜欢", "水果"]。

由于机器是无法直接理解人类语言的，因此人类语言首先要被转化为机器可以理解的向量（这个向量维度越高，所包含的信息也就越多），而在自然语言，词是最小的单位，如果直接把一整句话转化为向量便会丢失大量的信息，所以我们需要首先把句子拆分为词组，然后再对每个词转化为向量，最后将一句话的所有向量拼接成矩阵（例如一个句子分词后有N个词，每个词的向量维度为M，那么就可以组成一个N*M的矩阵）

#### 题目

- 分词干了什么事？
- 为什么需要把句子分词？
- bpe、wordpiece和unigram language model这三种分词模型的原理是什么？
- 什么是词嵌入
- 如何解决不同长度句子的转化为矩阵后的维度不一致的问题？



### 模型优化（optimization）

> [线性回归是什么](https://zhuanlan.zhihu.com/p/72513104)
>
> [手推梯度下降](https://www.cnblogs.com/pinard/p/5970503.html)

#### 梯度下降

机器学习本质是将一个输入的 $M\times N_1$矩阵通过计算转化为另一个 的输出矩阵$M\times N_2$，而模型内的所有参数都是以矩阵的形式存在的，模型训练即用训练集的输入输出去逐步地优化模型参数，让模型在训练集上的输出更加贴近实际输出（比如线性回归就是一个梯度下降优化的过程）。

**题目**

- 什么是梯度下降
- 梯度下降是如何计算的
- 手推一下梯度下降的公式



#### 学习率

传统的基于固定学习率的梯度下降算法无法有效的解决鞍点，因此在大模型的训练里我们会用到[更多看起来很花哨的梯度下降算法](https://www.cnblogs.com/guoyaohua/p/8542554.html)

本节你需要了解：

- 鞍点是什么，如何解决训练中的鞍点问题
- 定量了解momentum、adagrad、adam优化算法的原理

#### 损失函数

> [损失函数是什么,代码里如何编写](https://www.geeksforgeeks.org/ml-common-loss-functions/)
>
> [交叉熵损失函数](https://www.zhihu.com/tardis/zm/art/35709485?source_id=1003)
>
> [最大似然估计](https://zhuanlan.zhihu.com/p/26614750)

模型训练时，我们需要一个函数去评估模型的输出和实际输出的损失有多大

需要看的文档：

本节需要了解：

- 损失函数是什么，最好代码层面实现一下
- 交叉熵损失函数和最大似然函数是什么，解决了什么问题
- 定量了解交叉熵损失函数和最大似然函数的推导
- 交叉熵函数和最大似然函数的区别是什么

#### 正则化

> [什么是正则化](https://0809zheng.github.io/2020/03/03/regularization.html)
>
> [标签平滑](https://blog.csdn.net/HUSTHY/article/details/115346629)

正则化就是避免模型训练中的过拟合现象，通过引入噪音，清洗数据集的方法让模型的训练更不容易出现问题

本节需要了解：

- 正则化是什么，有什么作用
- 尝试用代码写正则化

#### 激活函数

> [激活函数](https://mp.weixin.qq.com/s?__biz=MzA3MzI4MjgzMw==&mid=2650732724&idx=4&sn=5230b8bb1811cda38ab97afb417d1613&chksm=871b3ccab06cb5dcdf0bdfadcc7ae85d8ae95588bed0b884a55ba50b76d541771104675fbb3e&scene=21#wechat_redirect)

为什么需要在单个神经元的输出经过激活函数：1. 解决线性不可分问题；2. 避免梯度消失和梯度爆炸；3. 归一化

本节需要了解：

- 激活函数常见的有哪些
- 定量了解为什么需要激活函数

### 模型

#### Transformer

> [transformer论文](https://arxiv.org/abs/1706.03762)
>
> [中文详解](https://zhuanlan.zhihu.com/p/420820453)
>
> [The Encoder1](https://medium.com/dissecting-bert/dissecting-bert-part-1-d3c3d495cdb3)、[The Encoder2](https://medium.com/dissecting-bert/dissecting-bert-part2-335ff2ed9c73)
>
> [代码](https://nlp.seas.harvard.edu/2018/04/03/attention.html)
>
> [关于Transformer的那些个为什么](https://zhuanlan.zhihu.com/p/360144789)
>
> [BERT和transformer的区别](https://ai.stackexchange.com/questions/23221/how-is-bert-different-from-the-original-transformer-architecture)
>
> [为什么transformer模型是这个形态](https://zhuanlan.zhihu.com/p/360144789)
>
> [Transformer 之逐层介绍](https://zhuanlan.zhihu.com/p/604450283)

**transformer架构可以说是一切llm的根源**

本节需要了解：

- 为什么用论文中的方案能很好的解决transformer模型所面对的问题

- transformer原始论文中用到了什么embedding？为什么transformer模型架构需要引入额外的位置编码？论文中如何生成词语位置编码？
- transformer论文中如何解决变长输入？
- transformer的模型架构是什么样的（能在脑子里立即想出来）
- 什么是self attention？具体的公式是什么样的？
- 为什么需要将原始输入 转化为 三个矩阵计算？直接将 和 使用同一个权重矩阵生成行不行？为什么self-attention公式内的softmax需要除以
- 什么是multi head attention？为什么需要multi head attention？为什么multi head attention要降维？
- attention mask是什么？有什么作用？
- transformer论文中的encoder和decoder有什么区别？
- 以翻译为场景思考下encoder层的输出如何进入decoder层内进行误差计算
- 为什么transformer论文中使用batch norm做归一化而不是layer norm

#### BERT

本节需要把[BERT论文](https://arxiv.org/abs/1810.04805)定性阅读，相比transformer，BERT引入了pretrain+fine tuning的训练模式，同时也只使用了transformer的encoder部分，为后续的llm训练范式打下了基础

定性读完后可以结合[中文详解](https://zhuanlan.zhihu.com/p/46652512)定量了解BERT，然后再阅读[这篇](https://zhuanlan.zhihu.com/p/144026536)学习为什么选择用BERT和预训练+精调来解决NLP的问题

本节需要了解：

- BERT的模型架构是什么？和GPT（注意这里可不是openai那个GPT，而是最初的GPT模型）有什么不同？和transformer比起来有什么不同？
- BERT论文中用到了什么embedding？
- BERT论文中的位置编码和transformer有什么不同？
- pretrain是如何做到的？训练集长什么样？为什么说是无监督训练？
- 为什么激活函数从ReLU换成了GELU（定性了解即可）
- fine-tuning是如何在pretrain后的模型上做到的？
- BERT在哪些任务上有更好的表现？

其实BERT是transformer之后在nlp领域被广泛推崇的模型，后来出现了很多基于bert的模型（如ALBERT等），不过由于原理相似，读者可以自行了解，这里不再展开

#### T5

老样子，[T5论文](https://arxiv.org/pdf/1910.10683.pdf)先看看，这篇论文其实也没有太多定量的内容，其内容就是大型Seq2Seq的BERT+干净的数据+多任务+一些改动的整理，论文的作者深入对比了不同的预训练目标、模型结构、无监督数据集、迁移方法、NLU任务，最终拼成了T5。你可以简单理解为在transformer基础上做了大量的模型参数时延最终得到了一个结论，而基于这个结论搭建的模型就叫T5

T5论文将所有NLP问题归结为了text-to-text任务，并引出了训练数据对训练结果的影响(论文中的C4数据集)，然后通过大量实验得出预训练的目标（如mask掉多少，mask平均长度为多少），最终得到了一系列基于transformer的结论，**简单来说就是个实验报告**，详细可以看[中文详解](https://zhuanlan.zhihu.com/p/88363572)

T5用到的位置编码可以看[这篇论文](https://arxiv.org/pdf/1803.02155.pdf)

本节需要了解：

- 各个NLP领域的问题是如何在T5论文中被转化为text-to-text任务的？
- T5做了哪些实验？得到了哪些结论？
- 论文中的T5参数量有多大？
- T5用到的relative position embeddings是什么原理？

#### GPT

**请注意，这里的GPT并不是指openai的那个GPT产品，而是最早的Generative Pre-Training模型**。其实当T5问世的时候，很多人认为t5就是nlp领域的最终解，后续要做的无非是优化训练集加大参数量罢了。但是现在我们都知道，gpt的异军突起直接把t5干趴下了，这也是我把GPT放到T5之后介绍的理由，即使GPT模型本身是早于T5的

老规矩先定性阅读[论文](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)，然后再精度[中文解读](https://zhuanlan.zhihu.com/p/412351920)

GPT架构选择了transformer内的decoder，因此训练时不会关注后向词语的关注度信息，其pretrain的训练目标是极大化词语序列的似然估计，fine-tuning就是极大化精调层的目标函数，如果你弄懂了transformer和BERT的话，GPT原理其实十分简单

本节需要了解：

- GPT的模型架构和BERT有什么区别？和transformer有什么区别？
- GPT论文中的模型参数量是多少？
- GPT是如何完成预训练和精调的？

#### GPT-2

老规矩[GPT-2的论文](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)先定性读完，然后看看[中文翻译](https://zhuanlan.zhihu.com/p/613698609)

GPT论文中提到在zero-shot的设定下，模型的表现能力与解码器层的数量呈正相关，因此我们看到GPT-2相比GPT而言，transformer层翻了4倍（48层），因此参数量也变为了1.5B(1542M)。同时GPT-2的训练用到了自行清洗的WebText的数据集（可以看出后续的LLM训练对数据集的要求都很高），该数据集从Reddit上收集了至少有3个赞的外部链接文本，覆盖领域十分广阔，GPT-2论文中指出规模大的模型必须要用更多的数据才能收敛，最终的实验结果也表明GPT-2的模型仍然处于一个欠拟合的情况。架构方面，GPT-2依然使用Decoder，并做出了一些细节上的修改（前置层归一化和后置层归一化）。GPT-2的目标是证明有一种模型完全不需要对下游任务进行适配就可以表现优异，因此论文作者从WebText数据集中清洗出各个NLP任务的训练数据（问答、翻译等），实验结果也证明GPT-2的泛化能力十分强大，在8/9个NLP任务里都达到了当时的SOTA

GPT-2引出了[zero-shot learning](https://en.wikipedia.org/wiki/Zero-shot_learning)的概念，可以简单理解为不提供答案上下文的情况下询问llm问题，如`把中文翻译成英文： 我 => ？`是zero-shot，`把中文翻译成英文： 你 => you， 我 => ？`是one-shot。当然，受限于参数规模，GPT-2本身在one-shot和few-shot的表现上也不尽人意

本节需要了解：

- 什么是zero-shot，什么是one-shot
- GPT-2和GPT在模型架构上有什么不同
- GPT-2用到了什么分词方法
- GPT-2在zero-shot和one-shot上的表现如何？

#### GPT-3

先看[GPT-3的论文](https://arxiv.org/pdf/2005.14165.pdf)，然后[中文翻译版](https://zhuanlan.zhihu.com/p/613693427),到这里也可以读一下[GPT系列的总结](https://zhuanlan.zhihu.com/p/412351920)

GPT-3延续了GPT-2的大力出奇迹思路，直接把模型的参数量提升到了175B（对比GPT的0.15B和GPT-2的1.5B），并且继续探索了不对下游任务进行适配时模型的表现（即依然不做任何fine-tuning）。不同于GPT-2的zero-shot，GPT-3旨在探索大模型的In Context Learning能力，即根据问题上下文进行学习并给出解答的能力，就是我们之前提到的few-shot，而GPT-3的评估也用到了zero-shot、one-shot和few-shot三种条件进行，结果也显示模型越大，上下文学习学习能力就越强

GPT-3的预训练方法和GPT-2类似，不过GPT-3扩大了模型的大小（显而易见的，毕竟从1.5B到了175B）、数据集大小和多样性以及训练文本长度，同时也设置了四种不同上下文的few-shot模板来精调，从论文的量化评估来看GPT-3也确实做到了对其他模型的降维打击

总结一下，从GPT到GPT-3我们可以发现，OpenAI选择了和Google完全不同的道路，当Google在深度探索pretrain+fine-tuning解决单一场景问题时，OpenAI则是在大力出奇迹（只用pretrain覆盖所有NLP场景）的道路上越走越远，直到GPT-3的问世终结了这一竞争

本节需要了解：

- GPT-3是如何训练的？
- GPT-3和GPT-2有何不同？



### Parameter-Efficient Fine-Tuning & Prompt Tuning

GPT-3之后，大模型的概念逐渐明朗（也很好理解，毕竟GPT-3都有了175B的参数量了），但是很明显，此时的显卡并不能很好的装载这些大模型，以FP16半精度格式计算，一个175B的GPT-3模型都需要320GB存储空间了，而训练时的梯度数据则更是会成倍的增加显存的占用，这将导致模型的训练时间变得恐怖，以前一天就能训练好的模型现在则需要数月，而且单个任务的全参数微调也容易造成通用性的损失，容易使模型陷入过拟合中

为了解决上述问题，从GPT-2开始，一种新的思维被提出：与其全参微调模型，不如固定模型大部分参数，在Transformer层中添加额外的参数，并只微调这一小部分来达到Fine Tuning的效果，这种范式我们称之为PEFT（Parameter-Efficient Fine-Tuning），其主要有Adapter Tuning和LoRA等。不过随着Prefix Tuning和P-Tuning等被提出，一个更加有意思的命题也诞生了——Prompt Tuning。

不同于PEFT在Transformer层添加额外参数训练，Prompt Tuning似乎更加喜欢修改输入序列的embedding，类似于在把输入语句嵌入一个模板一样。Prompt Tuning也被分为Discret Template（可以理解为添加离散的token序列）和Continuous Template（可以理解为生成连续的embedding），其中比较关键的几种方案有Soft Prompt Tuning， Prefix Tuning，P-Tuning和P-Tuning V2，它们的异同我将在本章最后展开

#### Adapter Tuning

![img](./images/v2-1fecb0d8c162d53077f46216080e95f0_1440w.jpg)

adapter tuning就不用看论文了，其原理一张图就能看懂。精调时，在预训练好的transformer模型中的每个前向传播层后添加一个`adapter layer`，该层会对输入进行一次降维和升维操作，并且为了防止最差的情况也设计了`skip-connection`结构（可以直接identity）

该方法最终用3.6%的参数量获得了和精调差距在0.4%以内的效果，并且收敛速度也大幅度增加

![img](./images/v2-e872d8c6bf5626e48d1213c13dd14787_1440w.jpg)

Adapter Tuning其实和后来的Prompt Tuning没有太多关系，它主要证明了对于Transformer架构的模型，通过固定模型参数+添加部分可训练参数的精调模式是可行的，为后来的Prompt Tuning打下了基础

本节需要了解：

- 定性了解Adapter Tuning的原理

#### LoRA

[论文](https://arxiv.org/pdf/2106.09685.pdf)和[解读](https://zhuanlan.zhihu.com/p/646791309)

LoRA其实和Adapter Tuning类似，是一种低资源量微调大模型的方法，它的原理其实很简单，给Multi Head Attention内的 矩阵添加一个低维0映射+MLP+高维映射来更新参数，这些低秩分解的输出最终会和矩阵输出求和，然后精调时冻结模型只更新这些低秩参数，和Adapter Tuning比起来，由于它的参数计算是并行，所以它并不影响模型的推理速度，换句话说，精调速度很快

![img](./images/v2-a7e4013e20b6d899ee80caa7d53bfaf7_1440w.jpg)

和Adapter Tuning一样，这个东西不太需要定量了解，只需要知道它证明了大模型内在秩和小参数量更新是有效的即可，如果你要定量了解原理的话可能你还得去复习下线代里矩阵秩的相关知识

本节需要了解：

- 定性了解LoRA的原理

#### Pattern-Exploiting Training

PET（Pattern-Exploiting Training）可以简单理解为人工构建模板，即Discrete Template，这种构建出来的模板称为Hard Prompt，该方法将情感分类等NLU任务通过完型填空的模板变为NLG任务，它通过在输入中嵌入人工固定的语句来增加大模型在某类任务上的评估指标。举个例子，现在有感情分类任务`I love this movie.`，为了让这个输入更贴近预训练的预料，我们可以将其改为完型填空的格式`I love this movie. The movie is <MASK>`，然后让模型预测下一个词（即这句话的情感分类结果），如此便将NLU任务变为了NLG任务

这种手动构造prompt的模式有一定的局限性，因为离散化寻找出的结果可能不是最优，而且对token的变动十分敏感，所以后续的研究大多都是基于Continuous Prompt进行，相关的[论文](https://arxiv.org/pdf/2001.07676v3.pdf)感兴趣可以看一看

本节你需要了解：

- PET是如何把NLU任务转化为NLG任务的？

#### Soft Prompt Tuning

[论文](https://arxiv.org/abs/2104.08691)和[代码](https://github.com/kipgparker/soft-prompt-tuning)

![img](./images/v2-8dad4b8f915dd7dca5e49d8dc8f0f1dc_1440w.jpg)

Soft Prompt Tuning的原理很简单，从清华给出的[代码](https://github.com/kipgparker/soft-prompt-tuning/blob/main/soft_embedding.py)里就可以理解。在tuning阶段冻结模型的参数，然后将输入文本的embedding的输入序列左侧拼接一个soft embedding作为最终的输入embedding传递给Multi Head Attention层（注意这里的Soft Prompt也是占用input seq length一部分的），tuning阶段的目标便是训练这个soft embedding，所以这种PEFT的方法又称为Soft Prompt，其原理如下图所示：

![img](./images/v2-c7c3c8666c264689fd08a794981755e8_1440w.jpg)

Soft Prompt Tuning是一种Continuous Template，针对的模型是T5等MLM的NLG任务，但很明显这种prompt不具备通用性，每种下游任务只能精调一种，而且作为早期的Prompt Tuning方法，和后面的Tuning方法比起来，其评测指标已经没有了参考价值

本节需要了解：

- Prompt Tuning的原理，看懂代码实现
- Prompt Tuning是如何修改embedding的



#### Prefix Tuning

先附上[论文](https://arxiv.org/abs/2101.00190)和[中文翻译](https://zhuanlan.zhihu.com/p/639685912)，看完后可以再看看[这个](https://zhuanlan.zhihu.com/p/673985751)里的prefix-tuning部分和[实现代码](https://github.com/XiangLi1999/PrefixTuning)

![img](./images/v2-fb80b789c0f66892278b712b5e6b38b8_1440w.jpg)

Prefix Tuning你可以理解为给每个Transformer层的输出都加了不同的Soft Prefix（注意Soft Prefix是不占用seq length的），tuning时只更新这些Soft Prefix的参数。不过在具体实现上，为了防止直接更新Prefix的参数导致训练不稳定和性能下降，论文作者在Prefix层前面添加了一个MLP结构（每层都保留一个），通过一个小维度embedding和每层的MLP生成每层的Soft Prefix Embedding，增加了可训练的参数量，在训练结束后模型只保留MLP生成后的Prefix Embedding。其具体到某个Multi Head Attention层计算的原理如下图所示（注意里面忽略了softmax等操作，只关注矩阵的dim变化）：

![img](./images/v2-32e3979bee45b0aea6502a1e986299e3_1440w.jpg)

Prefix Tuning也是一种Continuous Template，论文的实验中用在GPT-2和BERT等模型的NLG任务

本节需要了解：

- Prefix Tuning中，每层transformer层输入添加的prefix是如何生成的？
- 论文中Prefix Tuning可训练的参数量和模型整体相比如何？
- prefix和prompt有什么区别？



---

#### P-Tuning

[论文](https://arxiv.org/abs/2103.10385)和[解读](https://zhuanlan.zhihu.com/p/364141928)，[代码](https://github.com/THUDM/P-tuning)

![img](./images/v2-f6a5eebdbda586f77a17939d1330af15_1440w.jpg)

P-Tuning其实和Soft Prompt相似，通过给输入序列的Embedding前添加额外的Soft Prompt Embedding实现tuning，训练时冻结模型参数，只训练Soft Prompt Embedding参数。不过论文是通过一个小型的LSTM给出Soft Prompt Embedding，并且作者表示在训练SuperGLUE数据时甚至没有冻结预训练模型的参数，这一系列实验也确实证明Prompt Tuning这个思路是可行的。

![img](./images/v2-62217fd7040527482876357250f8c56c_1440w.jpg)

P-Tuning更加聚焦于NLU任务（这也是此前GPT一直不擅长的领域任务），借助P-Tuning，GPT首次在SuperGLUE上成绩超过了同等级别的BERT模型，颠覆了一直以来“GPT不擅长NLU”的结论，这也是该论文的题目由来。

本节需要了解：

- P-Tuning中有哪些参数被训练的，这些参数是如何注入到模型中的？
- P-Tuning和Prefix Tuning有什么异同？

#### P-Tuning V2

[论文](https://arxiv.org/pdf/2110.07602.pdf)，[解读](https://zhuanlan.zhihu.com/p/673985751)，[代码](https://github.com/THUDM/P-tuning-v2)，和P-Tuning一个团队写的论文

P-Tuning V2和Prefix Tuning很相似（甚至Huggingface上的实现这俩都一样），通过给每个Transformer层添加一个Soft Prefix来精调，其原理和Prefix Tuning基本没有差异，不过论文中做了大量NLU任务实验，同时做了一些模型架构和训练上的改进：移除重参数化的编码器（比如Prefix Tuning的MLP和P-Tuning的LSTM），针对不同任务采用不同Prefix长度，引入Prompt预训练+下游适配，分类任务回归传统分类标签范式

本节需要了解：

- P-Tuning V2和Prefix Tuning有什么不同？
- P-Tuning V2和P-Tuning有什么不同？

#### ICL

[论文](https://arxiv.org/pdf/2205.05638.pdf)，[解读](https://zhuanlan.zhihu.com/p/609954679)

![img](./images/v2-ad9d21a50bc249973a72f5f99ec70ae9_1440w.jpg)

ICL作为PEFT方法，在 K，V和非线性层后点乘一个可训练参数，精调时只训练这几个参数。不过该论文不止提出了一种PEFT方法，也提出了叫做T-Few的训练方法，这个可以自行了解了

#### 一点小总结

对于上述的PEFT范式，这篇高分[论文](https://arxiv.org/abs/2110.04366)给了一个很好的全局视野，作者在不同的NLP领域任务上做实验对比不同PEFT方法的性能，并提出了一种Mix-And-Match Adapter的方法融合了Prefix Tuning和Scaled Parallel Adapter结构。我们在精调自己的LLM模型时，便可以结合自己的场景参考这篇论文选择合适的精调方式。



### RLHF

RLHF也是InstructGPT精调时主要用到的方法，因此在介绍Instruction Tuning前，我们先看看RLHF的相关概念

本章引用的部分论文不需要完全阅读，因为后面Instruction Tuning会展开介绍

#### Reinforcement Learning

![img](./images/v2-c60240dcbf3d806cb12a07204191be2f_1440w.jpg)

如图所示，被训练实体Agent从环境 Enviroment收到$t$时刻动作 $a_t$的反馈$r_t$和实体状态$s_t$后，对$t+1$时刻的环境采取行动 , $t+1$时刻的环境再次给予实体反馈$r_{t+1}$和实体的下一个状态$s_{t+1}$ 。符合这一范式的学习过程都可以称之为RL，比如马尔科夫决策过程就是一个RL过程，贪心算法也是一个RL过程。对于RL我们了解到这个程度即可，深入了解诶的话就涉及到很多和LLM无关的数学推导了

#### 范式

RLHF（Reinforcement Learning from Human Feedback）就是用强化学习的方式依据人类反馈去优化语言模型

RLHF框架有三步：

- 预训练语言模型：选择自己的模型架构(Encoder？Decoder？激活函数？归一化层？)，选择自己的预训练数据集，开启无监督训练
- 训练奖励模型RM（Reward Model）：训练一个打分模型，这个模型接受一系列文本并返回一个人类偏好值，这个模型可以用与训练模型精调，也可以从头开始训练，架构自选，不过目前主流都认为RM应该和生成模型一样需要类似的文本理解能力
- 强化学习微调：利用Proximal Policy Optimization算法和RM对预训练语言模型的输出进行微调

这套框架也是符合RL范式的，我们基于训练数据集输入 Prompt，从原始模型 $\pi_{base}$和精调模型 $\pi_{tuned}$中获得两段输出$p_{\pi_{base}}(y|x)$和 $p_{\pi_{rl}}(y|x)$，然后利用奖励模型 RM对两个结果进行打分得到分差 $r_\theta(y|x)$（精调模型评分和原始模型评分分差自然是越大越好），然后用PPO算法来更新模型参数

当然整个流程也会有很多细节，比如分差也需要考虑大模型大幅偏离原始模型的问题，避免输出乱码的情况，接下来会对细节做梳理

#### Reward Model

![img](./images/v2-724df42c0f824ecb08b56bf99d1f8960_1440w.jpg)

RM要干的事说简单点就是文本多分类器，把每一段文本都分类到某一个得分上，RM的训练是监督训练，训练数据喂给待精调模型，生成的数据人工打分从而得到训练集，其中得分排名的构建可以参考Elo或者人工构建，[这里](https://huggingface.co/datasets/Anthropic/hh-rlhf)有开源的RM训练数据可以参考

对于RM的模型架构，论文中大多数用预训练好的大模型进行下游精调得到，因为模型也需要有语言理解能力来对文本进行解读。不过从论文中来看，RLHF系统的LM和RM未必需要大小相同：

- OpenAI使用了[6B的RM](https://arxiv.org/pdf/2203.02155.pdf)微调175B的GPT-3
- DeepMind使用同一个[70B的Chinchilla模型](https://arxiv.org/pdf/2209.14375.pdf)作为LM和RM

#### 精调

![img](./images/v2-d2b9bb6c4b4feb7117dc10b83facad27_1440w.jpg)

在获得了预训练大模型LM和RM后，接下来便是用训练集和RM来对LM进行精调

首先我们确定 Reward的计算方法，对于两个模型$\pi_{base}$ 和$\pi_{tuned}$ ，我们能得到RM的打分差值$r'_{\theta}=\pi_{base}-\pi_{tuned}$ ，但是为了防止精调模型过于远离原始模型导致语序混乱，OpenAI和DeepMind都给公式添加了词分布序列的KL散度作为惩罚，使得最终的 Reward为$r_{\theta}=r'_{\theta}-\lambda r_{KL}$

获得了$r_{\theta}$ 后，我们再用RL的优化算法针对精调模型进行参数更新$\theta-\Delta_{\theta}J(\theta)$ ，不同的RLHF论文也会使用不同的优化算法（大多论文用的是PPO算法），这个也可以自行阅读论文了解不同算法在不同模型上的差异性，具体算法的原理由于涉及太多太多数学公式推导，这里就不展开了，感兴趣的可以自行在[这里](https://hrl.boyuai.com/chapter/2/dqn%E7%AE%97%E6%B3%95)查看



## Instruction Tuning

和PEFT以及Prompt Tuning不同，Instruction Tuning的目的是激发语言模型的理解能力而不是补全能力。Instruction Tuning并不会冻结模型，它针对每个任务都生成instruction（可以理解为Hard Prompt），并在若干个full-shot任务上进行微调，最后在具体的任务上进行评估zero-shot泛化能力

Instruction Tuning其实主要是训练数据集的范式，原理上都不难理解，我们学习时其实更加需要关注不同方法的评估结果，要知道instructGPT就是靠Instruction Tuning训练出来的

### FLAN

[论文](https://arxiv.org/pdf/2109.01652.pdf),[解读](https://zhuanlan.zhihu.com/p/558286175)

这篇论文首次提到Instruction Tuning的概念，并提出一种叫FLAN的tuning方法——一种通过提升语言模型对instructions的理解能力从而提高语言模型zero-shot学习能力的方法，该方法在大部分场景下对比GPT-3 175B的one-shot和few-shot都有明显的优势。Instruction Tuning和Fine Tuning、Prompt Tuning的区别如下图所示：

![img](./images/v2-585e342dc2b7d9d1d59412a0ac36b476_1440w.jpg)

![img](./images/v2-5b63ccc43653f342cc7f12ad3749d54b_1440w.jpg)

Instruction Tuning会针对NLU和NLG的数据集构建任务，每条数据都会人工构建10个模板填入形成新的数据集，评估某个任务时，会把属于该任务的所有数据从训练集中剔除并基于137B LaMDA-PT训练模型。最终25个训练集中的20个上，FLAN都超过了zero-shot的175B GPT-3

本节需要了解：

- FLAN的tuning方法

### T0

[论文](https://arxiv.org/pdf/2110.08207.pdf),[解读](https://zhuanlan.zhihu.com/p/558286175)

![img](./images/v2-6c82bd8038a118e14e1c943d49ef3ebd_1440w.jpg)

T0其实理解起来也很简单，相较于FLAN，T0使用了一个更小的11B encoder+decoder T5模型，针对171个多任务数据集创建了1939个精致的prompt，这些prompt都[开源了](https://github.com/bigscience-workshop/promptsource)，这些数据全部提供给模型训练，有且只训练一个模型以证明多任务学习能提升模型泛化能力。结果来看，T0模型用1/160的参数量在8/11个评估任务中超越了GPT-3

本节需要了解：

- T0的tuning方法？和FLAN有什么不同？

### InstructGPT

[论文](https://arxiv.org/pdf/2203.02155.pdf),[解读](https://zhuanlan.zhihu.com/p/558286175)

该文章就是InstructGPT的论文，文章作者提出了一套基于RLHF的训练Instruction Tuning方法：

1. 通过语言学家生成的数据集对待训练模型精调；
2. 对多个prompt下的模型输出打分得到打分数据集，然后根据打分数据集训练Reward Model；
3. 构建一个新Prompt，并通过上一步训练的Reward Model给待训练的模型进行RLHF

其中InstructGPT的RLHF优化算法使用一种叫PPO-ptx的新算法，它将预训练模型的梯度混合进PPO的梯度（具体的公式可以查看论文中的公式2），并得到了更好的效果

![img](./images/v2-fb8059eaf13888364b6918f2c4a9ada1_1440w.jpg)

该论文的数据都是不开源的（OpenAI一贯风格），论文大量篇幅都集中评估和对比上，本身原理其实很好理解

本节需要了解：

- InstructGPT是如何训练的？

到此，你已经完整的了解了OpenAI截止InstructGPT的相关技术原理