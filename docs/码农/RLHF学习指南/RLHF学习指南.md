---
title: RLHF 强化学习人类反馈完全指南
description: '从零掌握 RLHF 技术栈 - 包含 PPO、GRPO、DPO 算法实现，医学大模型实战项目经验分享与面试准备策略'
keywords:
  - RLHF
  - 强化学习
  - PPO
  - GRPO
  - DPO
  - LLM 对齐
  - 医学大模型
  - 面试准备
slug: /码农/RLHF学习指南/RLHF学习指南
---

# RLHF指南

## 个人总结

- bg：2本中9硕，无论文，无大厂实习经历，单纯对 RL 特别熟悉，把 VERL 的框架改了又改，所以了解得深入。秋招面试主讲强化学习项目。
- 主包：4 月学习 RLHF，看了小红书 RZ 的帖子了解流程，上手做项目，找到实习后疯狂看代码。

1. 小红书 RZ 的帖子了解流程
   1. [手写LLM](https://github.com/karpathy/build-nanogpt)
2. [学强化学习基础部分](https://hrl.boyuai.com/chapter/1/%E5%88%9D%E6%8E%A2%E5%BC%BA%E5%8C%96%E5%AD%A6%E4%B9%A0)
3. 学习 RLHF 手写代码
   - [知乎：RLHF手写代码解读](https://zhuanlan.zhihu.com/p/1903855264207200959)
   - [GitHub：study_rlhf](https://github.com/wlll123456/study_rlhf)
4. 简历项目：[RLHF训练医学大模型](https://github.com/shibing624/MedicalGPT)
   1. 数据迭代：这个 GitHub 自带一个很大的数据集，使用可以参考这个[思路](https://github.com/yuandaxia2001/HealthAI-2025)来构造数据使项目完整
   2. 构造出 chosen 和 reject 数据，进行 DPO 训练和奖励模型训练
   3. 算法迭代：有了奖励模型后自然可以进行 PPO 训练以及 GRPO、DAPO 训练
   4. 模型评估：使用 [Ceval](https://cevalbenchmark.com/index_zh.html) 的医学成绩进行评估
   5. [评估框架](https://github.com/EleutherAI/lm-evaluation-harness)
   6. 简历包装如下：
   7. [简历包装可下载资料](https://jcng0mail1pt.feishu.cn/wiki/FbAMw17C3iIbeWkLTlecxQaCnmc?from=from_copylink)

> 训练医疗大模型，实现了包括有监督微调、RLHF，Base model：Llama3.2-3B，Qwen2.5-3B  
>
> n1，n2，n3，n4，n5 都是数字  
>
> SFT：针对基于 n1k 通用数据以及 n2k 医疗数据上微调模型后在 CEval 医疗指标上成绩会下降的问题。将 CEval 医疗指标验证集使用**某个向量模型**进行向量化，作为目标数据分布，再将 shibing624/medical 中 200w 条数据向量化。将向量做相似度匹配，选出匹配度大于某个值的数据作为微调数据集。**CEval 中 physician 成绩由 xxx 提高到 xxx**。**在 1k 医疗数据上 ppl 由 xxx 下降至 xxx。（面试官可能会评价，把评测集当做目标来召回是不是作弊？）**  
>
> PPO：将 shibing624/medical 数据集使用医疗大模型构造病人病历特征得到 n3k 数据，再由 Baichuan4-Turbo 基于病人病情以及病历特征构造出推理数据，并由此生成 n4k 偏好数据集。将 n4k 偏好数据集混入通用偏好数据 n5k 构造出 10k 偏好数据集，先训练 reward model，再基于 SFT 后的模型进行 PPO 训练。模型最终具有医学推理能力。  
>
> GRPO：怎么样怎么样  
>
> 修改奖励函数：怎么样怎么样
>
> **根据评测集进行召回的相关数据更新：**
>
> 当时召回用的一些中间数据（评测集三个维度，CEval 的评测集）
>
> - [clinical_medicine.jsonl](./files/clinical_medicine.jsonl)
> - [basic_medicine.jsonl](./files/basic_medicine.jsonl)
> - [physician.jsonl](./files/physician.jsonl)
>
> 使用 GLM-embedding-3 模型针对评测集做的向量化，得到评测集向量文件：
>
> - [clinical_medicine_vectorized.jsonl](./files/clinical_medicine_vectorized.jsonl)
> - [basic_medicine_vectorized.jsonl](./files/basic_medicine_vectorized.jsonl)
> - [physician_vectorized.jsonl](./files/physician_vectorized.jsonl)
>
> 有了评测集的向量文件后，要与原始几百万条向量化数据做召回（原始文件找不到了）。
>
> 召回代码：
>
> - [get_data.py](./files/get_data.py)
>
> 召回输出的数据集：
>
> - [full_output_with_all_fields_clinical_medicine.jsonl](./files/full_output_with_all_fields_clinical_medicine.jsonl)
> - [full_output_with_all_fields_basic_medicine.jsonl](./files/full_output_with_all_fields_basic_medicine.jsonl)
> - [full_output_with_all_fields_physician.jsonl](./files/full_output_with_all_fields_physician.jsonl)
>
> 匹配后组合的训练数据集：
>
> - [merged_matches.jsonl](./files/merged_matches.jsonl)
> - [merged_matches_sharegpt.jsonl](./files/merged_matches_sharegpt.jsonl)

- 找到实习
  1. 用时一个月，打基础
- [学强化学习进阶部分](https://hrl.boyuai.com/chapter/1/%E5%88%9D%E6%8E%A2%E5%BC%BA%E5%8C%96%E5%AD%A6%E4%B9%A0)
- [学习公式推导](https://mp.weixin.qq.com/s/S72LO26IsZ8AED8sQKIWnQ)
- 实习工作
  1. Debug VERL 并修改[框架](https://github.com/volcengine/verl/tree/main/verl)
- 理解VERL 的核心代码，明白了不少RL增加稳定性与减小方差的trick ，从自己理解总结了两点RLHF的发展路径以及一直在优化的两个问题：
  1. 主要看这个[代码文件](https://github.com/volcengine/verl/blob/main/verl/trainer/ppo/core_algos.py)
- 靠这些RL理解冲到了  两个基座，一个淘天sspoffer，美团感谢信

## 可以参考的复现项目

做简历的时候可以写这两个项目，更推荐第二个，因为更好讲故事

- [ ] [复现r1](https://mp.weixin.qq.com/s?__biz=MzIyNjM2MzQyNg==\&mid=2247700308\&idx=1\&sn=aa6324d30cc6d054c1dbb238b013b9b5\&chksm=e98d1841220df3bd906ebe92682d4ff32dfa2fbd382fc714c8c457631de484068775c1c26846\&mpshare=1\&scene=2\&srcid=0206JNv8uw29ECf9inhhzaxg\&sharer_shareinfo=a3c5178266c37875a63b36d4a96bde91\&sharer_shareinfo_first=5cd0c564850ed06c98ad41d8c06b256f#rd)

- [ ] [RLHF训练医学大模型](https://github.com/shibing624/MedicalGPT)



## 打基础

### LLM 整体知识文档（包含八股）

R.Z 小红书博主 帖子

最好自己学习下LLM大体流程，这是基础


### 博客/UP主/手写博主（包含RL与LLM）

可以每个博主先看一眼，按需取用。每个博主都有特色，这是我筛选出来质量很好的博主

- [知乎 @余河南天](https://www.zhihu.com/people/yu-he-nan-tian-76/posts)
- [知乎 @66-34-28-46-64](https://www.zhihu.com/people/66-34-28-46-64)
- [知乎 @蒋浮沉](https://www.zhihu.com/people/jiang-fu-chun-73/posts)
- [知乎 @李嘉诚](https://www.zhihu.com/people/li-jia-cheng-63-47)
- [知乎 @白强伟](https://www.zhihu.com/people/bai-qiang-wei-10)
- [知乎 @TomSheep](https://www.zhihu.com/people/tomsheep)
- [知乎 @哈哈哈](https://www.zhihu.com/people/ha-ha-ha-83-41-55)
- [知乎 @lemonround](https://www.zhihu.com/people/lemonround)

- [ ] [你可是处女座啊](https://space.bilibili.com/21060026)
- [ ] [B站用户 45156039（主页）](https://space.bilibili.com/45156039)
- [ ] [B站用户 288748846（主页）](https://space.bilibili.com/288748846)
- [ ] [B站用户 349950942（主页）](https://space.bilibili.com/349950942)
- [ ] [B站用户 12420432（主页）](https://space.bilibili.com/12420432)
- [ ] [YouTube：7xTGNNLPyMI](https://www.youtube.com/watch?v=7xTGNNLPyMI)
- [ ] [B站用户 18235884（主页）](https://space.bilibili.com/18235884)

### 手写LLM与Agent的教程，按需使用

[可以学习下小k的手写LLM的教程，特别好](https://www.bilibili.com/video/BV1NdxPeVE6v?spm_id_from=333.788.player.switch\&vd_source=ef485aa35f543f317491cd42f8e954d1)

- [karpathy/build-nanogpt](https://github.com/karpathy/build-nanogpt)
- [Datawhale：So Large LM](https://datawhalechina.github.io/so-large-lm/#/)
- [Datawhale：hugging-llm](https://github.com/datawhalechina/hugging-llm)
- [Datawhale：easy-rl](https://datawhalechina.github.io/easy-rl/#/)
- [LLMs-from-scratch](https://github.com/rasbt/LLMs-from-scratch/tree/main)

## 进阶

### 系统学习强化学习

配合R.Z笔记食用更佳

[RL基础知识](https://hrl.boyuai.com/chapter/1/%E5%88%9D%E6%8E%A2%E5%BC%BA%E5%8C%96%E5%AD%A6%E4%B9%A0)

[一篇RLHF公式推导](https://mp.weixin.qq.com/s/S72LO26IsZ8AED8sQKIWnQ)

学习RLHF 的 手写代码：

- [知乎：RLHF手写代码解读](https://zhuanlan.zhihu.com/p/1903855264207200959)
- [GitHub：study_rlhf](https://github.com/wlll123456/study_rlhf)
- [GitHub：DRL-Pytorch](https://github.com/XinJingHao/DRL-Pytorch)

#### RL trick

- [知乎：RL技巧合集 1](https://zhuanlan.zhihu.com/p/698852522)
- [知乎：RL技巧合集 2](https://zhuanlan.zhihu.com/p/6327313416)

## 一些其他笔记

### 对应系统笔记（原碎稿已并入下列长文）

- DeepSeek R1 / GRPO 推导 → [29 · R1、K2、Muon 与熵](../../notebooks/part6-rl-reasoning/29-r1-k2-muon-entropy.md)
- Tokenizer / Transformer / LLM 基础 → [01 · Tokenizer 基础](../../notebooks/part1-foundation/01-tokenizer-basics.md)
- PEFT / LoRA 高效微调 → [14 · LoRA 与参数高效微调](../../notebooks/part2-training/14-lora.md)

### notes

[Agent](./notes/Agent.md)

[PPO、GRPO、DAPO、GSPO、DCPO 对比](./notes/PPO、GRPO、DAPO、GSPO、DCPO对比.md)

[DAPO源码](./notes/dapo.md)

---

## 延伸说明与常见问答

- **Critic 输出与优势函数 `A_t` 的准确含义**：Critic 评估的是当前状态 `s_t` 在当前策略下的**平均期望收益 `V(s_t)`**（作为 baseline，尚未绑定具体某个动作 `a_t`），而不是“采取了某个动作之后的收益”。优势函数 `A_t = Q_t - V_t` 衡量实际动作相对于该状态平均水平的优劣；工程中常用 `Q_t ≈ r_t + V(s_{t+1})` 近似，得到的就是 TD 误差。由于 TD 误差有偏但方差较小，结合蒙特卡洛思想后便演化出 GAE，通过超参数 `λ` 平衡偏差与方差。
- **Critic Loss 的作用不是“让优势趋于 0”**：Critic 的职责是学习满足贝尔曼期望方程的真实状态价值 `V_φ(s)`，本质上是通过自举（bootstrapping）不断逼近真实值。当环境存在随机性时，Critic loss 通常不会降为 0。
- **RLHF 中 token 级奖励 `R_t` 的定义**：训练 Reward Model 时通常只有序列最后一个 token 的输出代表对整条回复的综合打分，其余位置的 RM 输出没有独立语义。因此构造 token 级奖励时，非末尾位置只保留 KL 惩罚项，只有末尾位置才会加上完整的 RM 奖励值。
- **InstructGPT 总体目标与 PPO 实现细节的关系**：InstructGPT 给出的 PPO-PTX 目标描述的是偏好对齐的宏观优化目标，而非逐行对应的训练 loss；实际工程训练 PPO 时仍需结合 Advantage、clip 等机制。可参考 DeepSpeedExamples 或 Hugging Face `trl` 的开源实现。
- **策略梯度推导中的代理目标函数（Surrogate Objective）**：推导中写成带 `log π_θ` 的 `J(θ)` 与最初的期望回报目标并非同一个函数，而是为了便于计算而构造的**代理目标函数**——只要两者的梯度方向一致，即可用它来做反向传播。严格来说不能越过依赖 `θ` 的期望 `E_{τ ~ π_θ}` 直接求导；工程实现是在当前策略采样出固定轨迹 `τ`（以样本均值 `1/N` 近似分布期望）后，再对代理目标中的 `log π_θ` 求导，从而保证计算图与参数 `θ` 连通。
- **DPO 与 PPO 的等价性**：DPO 在理论推导上与带 KL 约束的 PPO 等价需要满足特定前提条件，实践中两者在训练稳定性、在线/离线分布偏移及效果上各有取舍。

<!-- related-reading -->

## 相关阅读

- [OpenRLHF 基于 Ray 的分布式训练流程](../../学习/AI/大模型系统与源码/02-微调与RL工程/03-OpenRLHF基于Ray的分布式训练流程.md)
- [推理模型的自我纠错能力](../../学习/AI/大模型系统与源码/02-微调与RL工程/04-推理模型自我纠错能力.md)
