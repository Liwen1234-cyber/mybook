# veRL 训练参数详解

## 引言

本期介绍 veRL 训练启动脚本中琳琅满目的参数，深入理解每个参数的原理层含义。

> **⚠️ 参数理解的重要性**
>
> 很多同学已经训练了很多模型，但对参数的原理层含义理解很浅。理解好 veRL 的参数后，理解 TRL 等其他框架也会非常清晰。

## 官方文档资源

veRL 提供了几个关键文档：

- Config 文档：`ppotrainer.yaml` 所有参数配置及含义
- Algorithm 文档：各种 Advantage Estimator 的说明

## 关键训练参数

### 模型相关参数

包括 model path、tokenizer、dtype 等基础配置。

### 算法相关参数

PPO/GRPO 的 clip epsilon、KL coefficient、learning rate 等。

### 训练相关参数

Batch size、gradient accumulation、number of rollouts 等。

### 本章小结

参数分为模型、算法、训练三大类。深入理解每个参数有助于调优训练效果。

## 调参方法：先分层，再定位瓶颈

面对 veRL 这类训练框架，最常见的问题不是“参数太少”，而是参数分层不清。把模型、算法、训练配置拆开看，才能判断当前性能瓶颈来自模型能力、优势估计，还是 batch/rollout 等训练编排。

> **💡 推荐的调参顺序**
> - 先确认模型与 tokenizer 配置正确
> - 再调算法相关超参数，如 clip、KL、learning rate
> - 最后调 batch、rollout、accumulation 这类系统参数

### 本章小结

参数分层的意义，在于帮助研究者用更低的试错成本找到真正的瓶颈，而不是把所有开关一起乱拧。

## 总结与延伸

1. veRL 参数分为 Config、Algorithm、Training 三类
2. 理解参数原理是调优的基础
3. 框架之间原理相通，veRL 经验可迁移到 TRL

# Advantage Estimator：GRPO、RLOO、REINFORCE++

## 引言

本期介绍 veRL 中各种强化学习算法的 Advantage Estimator 实现。核心代码：`trainer/ppo/core\_algorithms.py`。

## 关键概念

### Token Level vs. Sequence Level

> **⚠️ 两种粒度**
> - **Token Level**：每个 token 有独立的 advantage 值（如 GAE）
> - **Sequence Level**：整个序列共享一个 advantage 值（如 GRPO）

### Batch vs. Group

Batch 是训练的 mini-batch，Group 是 GRPO 中对同一 prompt 的多个 response 分组。

## 各算法详解

### GAE (Generalized Advantage Estimation)

Token-level 的 advantage 估计，需要 value model。

### GRPO Advantage

Sequence-level，组内标准化，不需要 value model。

### REINFORCE / REINFORCE++ / RLOO

不同的 baseline 减法策略，减小方差。

### 本章小结

不同 Advantage Estimator 在粒度、是否需要 value model、方差控制上各有取舍。

## 方法选择：优势估计没有银弹

GAE、GRPO、RLOO 看起来只是公式不同，但它们真正的差别在于训练信号的粒度、方差控制方式以及对额外模块的依赖。理解这些差别，比背诵缩写本身更重要。

> **💡 选择 Advantage Estimator 时看三件事**
>
>
- 需要 token-level 还是 sequence-level 信号
- 是否愿意引入 value model 提高复杂度
- 当前任务更怕方差大，还是更怕估计偏差

### 本章小结

优势估计方法的选择，本质上是在粒度、复杂度和方差之间做权衡。理解这个权衡，比盲目追新算法更有用。

## 总结与延伸

1. GAE 需要 value model，GRPO 不需要
2. GRPO 通过组内标准化实现 advantage 估计
3. RLOO 使用 leave-one-out 作为 baseline

# veRL FSDP SFT Trainer 详解

## 引言

本期介绍 veRL 中简洁高效的 FSDP SFT Trainer，回顾 SFT 训练的完整过程。

## 好的训练框架设计

> **⚠️ 两大设计维度**
>
> - **Dataset**：数据加载和预处理抽象（SFT Dataset, RLHF Dataset）
> - **Trainer**：训练循环抽象（SFT Trainer, PPO Trainer）
## SFT Dataset

核心是 `get\_item` 函数：将 prompt-response 数据转换为模型输入。关键点：

- 只对 response 部分计算 loss（prompt 部分 mask 掉）
- Token 化处理：添加特殊 token、padding、attention mask

## FSDP SFT Trainer

veRL 的 SFT Trainer 代码极其简洁清晰，是学习 SFT 实现细节的优秀模板。FSDP（Fully Sharded Data Parallel）实现了分布式训练。

## SFT vs. RL 训练差异

- SFT：有监督学习，有明确的 target，不需要 rollout
- RL：需要在线 rollout 生成 response，reward 作为训练信号

### 本章小结

veRL 的 SFT Trainer 是一个优秀的参考实现，代码简洁、可读性强。

## 代码阅读法：先看数据如何流进 Trainer

这节课的价值，在于把 Dataset 和 Trainer 两个核心抽象钉得很清楚。真正阅读框架代码时，最值得先跟的是：一个样本如何从 `get\_item` 进入 batch，再流入 Trainer 完成前向与反向传播。

> **💡 阅读训练框架的最短路径**
> - 先看 Dataset 如何组织输入输出
> - 再看 Trainer 如何消费 batch
> - 最后才去看分布式策略如何包裹训练循环

### 本章小结

理解训练框架，不一定要先啃最复杂的分布式代码；先看数据流和 Trainer 逻辑，往往更容易建立全局认识。

## 总结与延伸

1. Dataset + Trainer 是训练框架的两大核心抽象
2. SFT 只对 response 计算 loss
3. FSDP 实现分布式训练

# SFT 训练细节补充：无需 Decoding 的监督学习

## 引言

本期补充 SFT 的更多细节：SFT 训练时不需要 decoding，以及 Cross-Entropy Loss 的计算。

> **⚠️ SFT 训练不需要 Decoding**
>
> SFT 是有监督学习，我们已经知道 target response。训练时**不需要**模型逐 token 生成（decoding），而是一次性并行计算所有位置的 loss。这与推理时的 auto-regressive generation 有本质区别。

## Cross-Entropy Loss 详解

对于 GPT 这样的 decode-only 模型：

- 输入完整序列（prompt + response）
- 模型并行输出所有位置的 logits
- 只对 response token 的位置计算 cross-entropy loss
- Prompt 部分通过 loss mask 屏蔽

## Training vs. Inference

> **🔴 关键区别**
> - **Training**：Teacher Forcing，并行计算所有位置
> - **Inference**：Auto-regressive，逐 token 生成

### 本章小结

SFT 的高效性来自 Teacher Forcing：并行计算所有位置的 loss，无需逐 token decoding。

## 效率来源：训练与推理为什么差这么多

很多初学者第一次接触 SFT 时会疑惑：同样是语言模型，为什么训练能并行算完所有位置，而推理却必须一个 token 一个 token 地生成？这正是 Teacher Forcing 和 Auto-regressive decoding 的本质区别。

> **⚠️ 一句话抓住差异**
>
> 训练阶段知道完整目标序列，因此可以并行计算所有 response 位置的 loss；推理阶段不知道下一个 token，只能逐步生成。这也是 SFT 往往比 RL rollout 便宜得多的根本原因。

### 本章小结

理解 Teacher Forcing，不只是理解一个训练技巧，而是在理解为什么监督学习阶段和在线 rollout 阶段的系统成本差异如此巨大。

## 总结与延伸

1. SFT 训练不需要 decoding（Teacher Forcing）
2. 只对 response 部分计算 Cross-Entropy Loss
3. 这是 SFT 比 RL 训练快得多的根本原因

# Tokenizer 编解码不可逆与训练崩溃

## 引言

本期介绍 veRL 做 RL post-training 时的一个著名 issue：tokenizer 编解码不可逆导致的训练崩溃。

> **🔴 核心问题**
>
> Tokenizer 的编解码在很多情况下**不可逆**：

- 多个不同的 token ID list 解码后得到相同的文本
- 但对同一文本编码只会得到唯一的 token ID list
- 即：decode $\to$ encode $≠$ 原始 token IDs

## 问题的根源

### 编解码的多对一关系

对一个文本先 encode 再 decode 是确定的。但对 token IDs 先 decode 再 encode，可能得到不同的 token IDs。这是因为多个 token ID 组合可以解码为相同的文本。

### 对 RL Training 的影响

在 Multi-turn tool call 场景中：

1. 模型生成 token IDs（如 tool call 格式）
2. 工具返回文本结果
3. 将结果 encode 回 token IDs 拼接到上下文
4. 如果 encode 结果与原始 IDs 不同，训练分布出现偏差
5. 严重时导致训练崩溃

### 以 Qwen2.5-7B 为例

展示了具体的 token ID 不一致案例，说明问题的普遍性。

### 本章小结

Tokenizer 编解码不可逆是 Multi-turn RL Training 的隐患，需要在数据处理中特别注意。

## 工程防线：保证 token 与文本往返一致

这节课揭示的是一个非常工程化、但足以毁掉训练的细节：如果 tool call 或工具返回结果在 decode/encode 往返中发生变化，训练上下文就会悄悄偏离原始轨迹。对多轮 RL 来说，这种偏差会在每一轮被进一步放大。

> **🔴 最值得建立的检查项**
> - 对关键格式串做 encode/decode 一致性测试
> - 把工具返回文本的重新编码结果写入日志
> - 对高风险 tokenizer 单独做回归测试

### 本章小结

Tokenizer 的细节并不“底层到可以忽略”。在 Multi-turn RL 里，它直接决定了上下文是否稳定可复现。

## 总结与延伸

1. Tokenizer encode-decode 不总是可逆的
2. 这会导致 Multi-turn RL Training 的分布偏差
3. 解决方案：确保 token IDs 的一致性处理