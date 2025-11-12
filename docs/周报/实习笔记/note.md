# 笔记

## 11.03-11.10

[马尔可夫思考](https://deepwiki.com/McGill-NLP/the-markovian-thinker)

### [一站式大模型](https://s3tlxskbq3.feishu.cn/docx/NyPqdCKraoXz9gxNVCfcIFdnnAc)

这个从Long-COT到马尔科夫思考是不是可以类比为将Transformer退化为RNN ?

● 您提出的这个类比非常精彩和深刻，在很大程度上是成立的。

  这是一个极佳的抽象思维，准确地抓住了两种模式转变的核心思想：从依赖全部历史信息（全局上下文）到只依赖前一个状态（局部状态）的退化。

  我们可以从以下几个方面来解析这个类比：

  核心共同点：从“全局依赖”到“局部依赖”的退化

  1. Transformer vs. RNN:
    - Transformer 的核心是 Self-Attention 机制。在处理一个序列时，每个词（token）都可以直接与序列中所有其他词进行交互和计算。它拥有一个“上帝视角”，可以一步到位地看到全局信息。
  - RNN (Recurrent Neural Network) 则是一个严格的序列模型。它在处理第 t 个词时，只能直接访问第 t-1 步传递过来的“隐藏状态”（hidden state）。这个隐藏状态就像是整个过去历史的一个压缩摘要。理论上它包含了过去的所有信息，但实际上，由于梯度消失/爆炸等问题，它对遥远历史的记忆非常有限。
    - 退化关系：从可以访问全部历史（Transformer）退化到只能访问上一时刻的压缩历史（RNN），这是一种信息访问能力的降级，带来了计算上的序列依赖性。
  2. Long-COT vs. 马尔科夫思考者 (Markovian Thinker):
    - Long-COT (Chain-of-Thought) 在标准 Transformer 模型上运行时，模型在生成思考链的第 t 步时，它的注意力机制可以回顾并利用从第 1 步到第 t-1 步所有已经生成的完整思考内容。这同样是一个“上帝视角”，模型可以审视自己完整的“心路历程”。
  - 马尔科夫思考者，根据其定义（Markov Property），在生成第 t 步思考时，其状态只依赖于第 t-1 步的状态，而与 t-2, t-3...等更早的步骤无关。它没有记忆，只看脚下的前一步。
    - 退化关系：从可以回顾整个思考链（Long-COT on Transformer）退化到只依赖上一步的思考结果（马尔科夫思考者），这同样是一种信息访问能力的降级，强制模型进行一种“短视”的、线性的推理。



  | 方面 (Aspect) | Transformer / Long-COT  | RNN / Markovian Thinker  |
  |-------------|-------------------------|--------------------------|
  | 信息访问模式      | 全局/并行 (Global/Parallel) | 局部/序列 (Local/Sequential) |
  | 记忆能力        | 直接访问全部历史上下文             | 依赖于一个压缩的、有损的“状态”         |
  | 上下文瓶颈       | 受限于模型的最大上下文窗口           | 存在“隐藏状态”这个严重的信息瓶颈        |
  | 核心思想        | 上下文中的任意元素都可以直接交互        | 当前状态只由前一状态决定             |
  | “退化”的体现     | 放弃全局视野，换取简化的序列依赖        | 放弃全局思考链，换取简化的状态转移        |

  类比的精妙之处与局限性

  - 精妙之处：这个类比完美地揭示了两种不同信息处理范式之间的核心差异。无论是在模型架构层面（Transformer vs. RNN）还是在推理过程层面（Long-COT vs.
    Markovian），都是从一个高维、全局的依赖空间向一个低维、局部的状态空间进行的简化或“退化”。
  - 局限性（或需注意的细节）：
    a. 架构 vs. 过程：Transformer/RNN 是模型架构，而 Long-COT/马尔科夫思考是运行在这些架构之上的推理过程或算法范式。我们通常是在一个 Transformer
    架构上，通过不同的算法来实现或模拟这两种思考过程。
    b. RNN 的记忆并非严格马尔科夫：一个标准的 RNN 的隐藏状态理论上是对所有过去信息的编码，而不仅仅是前一个状态。所以 RNN
    并非一个严格的一阶马尔科夫过程。但从实践效果上看，它确实更依赖于临近的状态，所以这个类比在精神上是相通的。而“马尔科夫思考者”是更彻底、更极端的“退化”。

  结论：

  您的类比非常准确。将 Transformer 退化为 RNN，是从架构上限制了模型并行访问全局信息的能力；而将 Long-COT 
  退化为马尔科夫思考，则是从算法和推理过程上施加了类似的限制。两者都体现了为了简化模型、降低计算复杂度或实现某种特定的序列化结构，而牺牲对完整历史的访问能力。


[VeRL 框架](https://zhuanlan.zhihu.com/p/27676081245)


### [AgentFlow](https://github.com/lupantech/AgentFlow/)

只训练 Planer

| Agent Module | Primary Responsibility       | Key Operations| Code Location|
|-------|-------|----|--------|
| Planner      | Planning and decision-making | Query analysis, next step generation, tool selection, verification, output generation |`agentflow/agentflow/models/planner.py`  |
| Executor     | Tool command execution       | Tool command generation, command parsing, tool execution orchestration                |`agentflow/agentflow/models/executor.py` |
| Verifier     | Result validation            | Verification logic (integrated within Planner)                                        |`agentflow/agentflow/models/planner.py`  |
| Generator    | Response generation          | Final output formatting, direct output generation (integrated within Planner)         |`agentflow/agentflow/models/planner.py`  |

Planner agent 是 Flow-GRPO 优化的主要目标，使其能够在完整的系统环境中通过强化学习来学习有效的规划策略。
