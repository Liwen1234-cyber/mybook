# 从零开始LLM

**什么是LLM，有哪些能力？有什么意义？**

参考阅读：

[由ChatGPT反思大语言模型（LLM）的技术精要](https://mp.weixin.qq.com/s?__biz=MzIyOTkyOTEzOQ==&mid=2247498992&idx=2&sn=4ff45988db4b21d0b76ebc457a9f6a6a&chksm=e8b9852cdfce0c3a490e187cd5338ffb9d8dc64ef972dcf4374623ebf9c65425f610a9136eb7&mpshare=1&scene=1&srcid=0216jSOspFo9FBfRGnGXlJik&sharer_sharetime=1676533455107&sharer_shareid=976a99711e7d376e14916341b57c4334&version=4.0.20.6020&platform=win"%20\l%20"rd)

[万字长文解释 ChatGPT 在做什么，以及为什么它能发挥作用？](https://mp.weixin.qq.com/s?__biz=Mzg4NDQwNTI0OQ==&mid=2247568707&idx=1&sn=5ab3a842da8b33e0f1f87525201e951a&chksm=cfbb282df8cca13b944a3b610b66c2fb783d61ead255a50a7139cb7299b8645ff9632b534a0f&mpshare=1&scene=1&srcid=0218qJniPUhcH9giBDB35PwY&sharer_sharetime=1676693623124&sharer_shareid=2287d818c7f6628e2e739fda4e2b7e33&version=4.0.20.6020&platform=win"%20\l%20"rd)

[深入理解语言模型的突现能力 (notion.site)](https://yaofu.notion.site/514f4e63918749398a1a8a4c660e0d5b)

[拆解追溯 GPT-3.5 各项能力的起源 (notion.site)](https://yaofu.notion.site/GPT-3-5-360081d91ec245f29029d37b54573756)

&nbsp;

**语言模型学习过程的一种解释：是对数据的一种无损压缩，智能是无损压缩过程的副产物，压缩率越高智能越高。**[压缩下一个 token 通向超过人类的智能 - 知乎](https://zhuanlan.zhihu.com/p/619511222)

# **chatLLM的训练分哪几个阶段**

&nbsp;

大模型从训练任务上分三块：

1\. 基座模型预训练。2. 基于基座模型的指令训练 3. 指令模型人类对齐训练

# **预训练**

&nbsp;

## **如何构造预训练数据**

预训练数据主要还是得来自互联网，一是直接下载自公开数据集比如C4，PILE，二是直接从互联网上爬取，然后自己清洗处理，比如CommonCrawl。数据特点是体量大，数据脏。主要任务就是数据清洗，对不同来源数据和类型数据分类管理，特别需要重视高质量中文数据的积累，我们主要从commomcrawl和知乎收集，CSDN，知网，题库


关于预训练数据的处理可以参考：

[ChatGPT数据集之谜](https://mp.weixin.qq.com/s?__biz=MzIyOTkyOTEzOQ==&mid=2247499013&idx=1&sn=0a9772a7465e87ab96b8d713fd900638&chksm=e8b984d9dfce0dcf166f208e56000122fc40f6de0ef99b251986bc128557c90cf6c15e82b2ea&cur_album_id=2695172283996389382&scene=189&vid=1688850571470800&deviceid=71015428-7484-4505-badc-443efb61e26b&version=4.0.20.6020&platform=win"%20\l%20"wechat_redirect)

[LLMs训练的数据准备 - 知乎](https://zhuanlan.zhihu.com/p/619241179)

## **预训练模型的选择**

我们当前会使用[llama](https://arxiv.org/abs/2302.13971)开源模型作为我们的基座模型，一方面从头训练一个基座模型的算力要求可能超出了我们目前的能力范围，另一方面我们认为llama模型是经过了充分预训练比较有潜力的模型。我们的依据来源于以下几方面

**1\. 模型架构的选择？**

参考阅读：[为什么现在的LLM都是Decoder-only的架构？ - 科学空间|Scientific Spaces](https://spaces.ac.cn/archives/9529)

**2\. 模型尺寸和训练数据规模的比例怎么样最合适？**

**3\. LLaMa模型细节**

参考阅读：

[Meta最新模型LLaMA细节与代码详解_常鸿宇的博客-CSDN博客](https://blog.csdn.net/weixin_44826203/article/details/129255185)

[GitHub - facebookresearch/llama: Inference code for LLaMA models](https://github.com/facebookresearch/llama)

&nbsp;

## **如何训练LLM**

推荐阅读：

[大型语言模型(LLM)训练指南](https://mp.weixin.qq.com/s/aenSpyqoG_NNB66oWcPs4Q)

[大语言模型（LLM）分布式训练框架总结](https://mp.weixin.qq.com/s/R8NlrW1de90F__RR5O-ueA)

**[Fully Sharded Data Parallel: faster AI training with fewer GPUs Engineering at Meta -](https://engineering.fb.com/2021/07/15/open-source/fsdp/)**

[ZeRO DeepSpeed: New system optimizations enable training models with over 100 billion parameters - Microsoft Research](https://www.microsoft.com/en-us/research/blog/zero-deepspeed-new-system-optimizations-enable-training-models-with-over-100-billion-parameters/)

[Fit More and Train Faster With ZeRO via DeepSpeed and FairScale](https://huggingface.co/blog/zero-deepspeed-fairscale)[DeepSpeed: Extreme-scale model training for everyone - Microsoft Research](https://www.microsoft.com/en-us/research/blog/deepspeed-extreme-scale-model-training-for-everyone/)

[Efficient Training on Multiple GPUs](https://huggingface.co/docs/transformers/perf_train_gpu_many)

[分析transformer模型的参数量、计算量、中间激活、KV cache - 知乎](https://zhuanlan.zhihu.com/p/624740065)

&nbsp;

### **训练LLM模型的难点**

一个模型参数不能完整放在一块显卡甚至一台机器上，所以在训练过程中需要根据实际硬件资源做三方面的权衡：

- 算力与吞吐量
- 通信
- 开发效率

### **训练LLM需要了解的技术**

1.  并行策略
    1.  数据并行，张量并行，管道并行
    2.  Zero，fsdp
    3.  HIVEMIND ，COLOSSAL-AI
2.  通信方式：NCCL
3.  其他：混合精度，bf16，Activation Checkpointing，flash attention，torch2.0， 8-bit Adam
4.  主流实现：deepspeed， megatron，colossal-ai，bagua，fairscale（pytorch官方fsdp）

&nbsp;

## **其他预训练LLM模型**

目前在LLM的大部分模型都是受限的(api调用或者不公开)，只有少部分开源模型， 并且开源模型性能普遍不如受限模型：可以在这里找到更多LLM的信息：[Holistic Evaluation of Language Models (HELM)](https://crfm.stanford.edu/helm/latest/?models=1)

这里比较推荐阅读比如：**PaLM， FLAN-T5，[GLM](https://keg.cs.tsinghua.edu.cn/glm-130b/zh/posts/glm-130b/)， BLOOM**等模型论文

&nbsp;

## **需要解决的问题**

当然llama模型存在几个问题需要我们去解决：

当然llama存在一个问题，它是个纯英文训练的模型，中文能力很差，我们需要找到方法让llama模型的中英文能力得到平衡，所以我们需要搞明白以下问题

1.  我们如何训练出一个业界最好的中英文LLMs
    1.  是从头训练还是继续预训练
    2.  继续预训练需要训练多少tokens
    3.  中英文数据量怎么平衡？数据类型的比例有何影响
    4.  怎么清理数据？怎么才算高质量的数据？数据质量对模型效果的影响有多少？
2.  我们的实验规划应该怎么做？
3.  哪些核心能力是跟基座模型相关性很大的，比如语言支持？代码生成？知识？多轮对话？这些核心能力，我们目前的现状如何？如何更好的支持？
4.  关注我们与GPT-3.5有着代际差距的任务和指标，导致这么大差异的原因是否在基础模型上？如何通过基础模型优化来补短板

&nbsp;

&nbsp;

# **指令训练**

## **为什么需要指令学习**

[\[2210.11416\] Scaling Instruction-Finetuned Language Models](https://arxiv.org/abs/2210.11416)[\[2212.10560\] Self-Instruct: Aligning Language Model with Self Generated Instructions](https://arxiv.org/abs/2212.10560)

## **如何构建指令数据集**

1.  通过chatgpt使用[self struct](https://arxiv.org/abs/2212.10560)生成，再通过人工清洗
2.  通过标注人员和模型交互收集
3.  通过公开模型测试收集


## **如何训练？指令数据对模型效果的影响？**

[2303.14742.pdf (arxiv.org)](https://arxiv.org/pdf/2303.14742.pdf)

## **什么是LoRA？什么是参数高效 P-Tuning**

[\[2106.09685\] LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685)

[\[2110.04366\] Towards a Unified View of Parameter-Efficient Transfer Learning](https://arxiv.org/abs/2110.04366)

## **成熟开源训练项目**

[GitHub - PhoebusSi/Alpaca-CoT: We extend CoT data to Alpaca to boost its reasoning ability. We are constantly expanding our collection of instruction-tuning data. The instruction collection can be found at https://huggingface.co/datasets/QingyiSi/Alpaca-CoT/tree/main （我们将CoT数据扩展到Alpaca以提高其推理能力，同时我们将不断收集更多的instruction-tuning数据集。）](https://github.com/PhoebusSi/Alpaca-CoT)

[GitHub - LianjiaTech/BELLE: BELLE: BE Large Language model Engine（开源中文对话大模型）](https://github.com/LianjiaTech/BELLE)

https://github.com/ymcui/Chinese-LLaMA-Alpaca

## **需要解决的问题**

1.  如何系统的进行指令学习训练？我们的研发路线图是什么？
    1.  LLaMA模型英文指令学习最佳的训练规模是多少
    2.  在LLaMA模型上通过中英混合的指令训练最佳训练规模是多少
    3.  在中文预训练过的模型上中英混合的指令训练最佳训练规模是多少和问题2的最佳模型相比是否有优势
    4.  我们的指令分布是什么？指令分布对模型性能的影响
    5.  指令数据集质量对模型性能的影响



2.  如何通过指令学习显著加强某一个特定领域/任务的性能

# **RLHF**

推荐阅读

[\[2204.05862\] Training a Helpful and Harmless Assistant with Reinforcement Learning from Human Feedback](https://arxiv.org/abs/2204.05862)[Illustrating Reinforcement Learning from Human Feedback (RLHF)](https://huggingface.co/blog/rlhf)

推荐项目:

[GitHub - lucidrains/PaLM-rlhf-pytorch: Implementation of RLHF (Reinforcement Learning with Human Feedback) on top of the PaLM architecture. Basically ChatGPT but with PaLM](https://github.com/lucidrains/PaLM-rlhf-pytorch)

## **语言模型的两大问题**

1.  LLM 根据人类输入提示 (prompt) 生成结果的评估是主观和依赖上下文的,**评估指标**难定
2.  现有的模型通常以预测下一个单词的方式和简单的损失函数 (如交叉熵) 来建模，没有显式地引入**人的偏好和主观意见**。

## **解决方案**

**用生成文本的人工反馈作为性能衡量标准，或者更进一步用该反馈作为损失来优化模型**

这就是 RLHF 的思想：使用强化学习的方式直接优化带有人类反馈的语言模型。RLHF 使得在一般文本数据**语料库上训练的语言模型能和复杂的人类价值观对齐**。

&nbsp;

## **需要解决的问题**

1.  评价模型的标注
    1.  数据的收集
    2.  标注标准的制定：遵循指令与人类价值观的权衡[InstructGPT的标注说明(中文版).pdf](https://drive.weixin.qq.com/s?k=ACIAOQdkAAcXPoRYUJANAAJwZkACo)[InstructGPT的标注说明.pdf](https://drive.weixin.qq.com/s?k=ACIAOQdkAAcyzi0iqDANAAJwZkACo)
2.  评价模型的训练：如何衡量人类偏好
3.  高效稳定的强化学习算法探索

&nbsp;

# **如何测评**

HELM : [Holistic Evaluation of Language Models (HELM)](https://crfm.stanford.edu/helm/latest/)

[2302.06476.pdf (arxiv.org)](https://arxiv.org/pdf/2302.06476.pdf)

BIG-BENCH:[Beyond the Imitation Game Benchmark (arxiv.org)](https://arxiv.org/pdf/2206.04615.pdf) 204个任务

BBH：[2210.09261.pdf (arxiv.org)](https://arxiv.org/pdf/2210.09261.pdf) 23个任务

~~CLUE: [\[2004.05986\] CLUE: A Chinese Language Understanding Evaluation Benchmark](https://arxiv.org/abs/2004.05986) 中文语言理解测评基准~~

SuperCLUE：[cluebenchmarks.com/superclue_open.html](https://www.cluebenchmarks.com/superclue_open.html)




评测那些事：[Open LLM 排行榜近况](https://huggingface.co/blog/zh/evaluating-mmlu-leaderboard)

# **部署与工程**

## **int8量化**

[\[2208.07339\] LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale](https://arxiv.org/abs/2208.07339)

## **混合专家（MoE）方法以扩展模型规模**

1.  [\[2101.03961\] Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity](https://arxiv.org/abs/2101.03961)
2.  [\[2202.08906v1\] Designing Effective Sparse Expert Models](https://arxiv.org/abs/2202.08906v1)
3.  [\[2103.13262\] FastMoE: A Fast Mixture-of-Expert Training System](https://arxiv.org/abs/2103.13262)

## **本地知识召回**

通过对本地知识进行向量化然后匹配召回的方法让LLM学会外部知识


## **推理与部署**

都在这里了：[How continuous batching enables 23x throughput in LLM inference while reducing p50 latency | Anyscale](https://www.anyscale.com/blog/continuous-batching-llm-inference)

当模型塞不下一张卡了怎么办：[优化故事: BLOOM 模型推理](https://huggingface.co/blog/zh/bloom-inference-optimization)

&nbsp;

# **延申阅读**

## **关于LLM涌现能力背后的原理**

推荐阅读：

1.  [What Is ChatGPT Doing … and Why Does It Work?&mdash;Stephen Wolfram Writings](https://writings.stephenwolfram.com/2023/02/what-is-chatgpt-doing-and-why-does-it-work/)
2.  [In-context Learning and Induction Heads](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)
3.  [\[2111.02080\] An Explanation of In-context Learning as Implicit Bayesian Inference](https://arxiv.org/abs/2111.02080)

## **transformer优化**

1.  [RWKV](https://github.com/BlinkDL/RWKV-LM)
2.  [Flash Attention](https://arxiv.org/abs/2205.14135)
3.  [Retro Attention](https://arxiv.org/abs/2112.04426)

&nbsp;

# **推理拓展上下文**

## **Position interpolation**

1.  来自[meta论文](https://arxiv.org/pdf/2307.02486.pdf)，针对推理外扩直接延长效果不好的情况下，选择反向压缩到2048之内，该方法根据论文可以证明最高能达到32k。
2.  [ntk](https://www.reddit.com/r/LocalLLaMA/comments/14lz7j5/ntkaware_scaled_rope_allows_llama_models_to_have/)该方法没有正式发表成论文，只是论坛的博主提出的一种方法，但是相当有效，本质上还是针对ROPE的beta进制转换，直接使用即可直接扩展上下文到8k无需训练。
3.  [NBCE](https://kexue.fm/archives/9632)由苏神提出来的一种外推方法，更多像一种trick，有明显的使用场景：**假设要预测的答案可以分为若干个片段，每个片段只依赖于一个Context。**无需训练，可直接使用，并且可以与上述两种方法结合。
4.  [Transformer升级之路：12、无限外推的ReRoPE？ - 科学空间|Scientific Spaces](https://kexue.fm/archives/9708)



