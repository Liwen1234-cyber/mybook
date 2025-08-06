# LLM
## [ML](https://zhuanlan.zhihu.com/p/74673610)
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
> 预处理（preprocess） -> 分词（Tokenization） -> 模型优化（optimization） -> 模型（会拿transformer举例） -> 精调（fine tuning）

### [预处理(preprocess)](https://zhuanlan.zhihu.com/p/619241179)
机器学习极其依赖数据的质量，因此在训练前数据的预处理永远都是最关键的一步

LLaMA这个工作的贡献之一就是证明了只用开源数据也能训练出decent performance的LLMs。这可以算得上是对OpenAI花大价钱搞独家数据这一都市传说的回应。事实上只要开源数据保证数量和质量，LLMs的表现不会在数据方面出现瓶颈(至少当下还没有)。

总结来看，数据清洗可以分为以下几点：

去重：去重是防止模型过拟合的格外重要的一步。
去低质量内容：低质量文本对模型效果，和训练进度都有很大的负面影响。
解析.html/.tex文件，取得纯文本：这个不用解释，就是取得干净的文本内容必须的过程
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

#### **梯度下降**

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

>  [损失函数是什么,代码里如何编写](https://www.geeksforgeeks.org/ml-common-loss-functions/)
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









---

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
> [BERT和transformer的区别](https://ai.stackexchange.com/questions/23221/how-is-bert-different-from-the-original-transformer-architecture)
>
> [为什么transformer模型是这个形态](https://zhuanlan.zhihu.com/p/360144789)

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













未完待续~~~