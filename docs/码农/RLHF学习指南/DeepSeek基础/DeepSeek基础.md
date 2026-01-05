# 💯PPO/DPO/GRPO

***

## 梗概

### 策略

> ### **On-Policy/Off-Policy**

![](./images/image-4.png)



![](./images/图片-9.png)

* **On-Policy：**&#x8BAD;练过程中，需要模型亲自参与“生成”来收集新的数据样本。

* **Off-Policy：**&#x8BAD;练过程中，不需要“在线”生成，更多依赖事先收集到的（或由别的策略产生的）数据进行离线学习。

![](./images/图片-7.png)

![](./images/图片-6.png)

[大语言模型RLHF全链路揭秘：从策略梯度、PPO、GAE到DPO的实战指南](https://mp.weixin.qq.com/s/S72LO26IsZ8AED8sQKIWnQ)

[Group Relative Policy Optimization (GRPO) Illustrated Breakdown & Explanation](https://pub.towardsai.net/group-relative-policy-optimization-grpo-illustrated-breakdown-explanation-684e71b8a3f2)

![](./images/图片.png)

[DeepSeek-R1技术剖析：没有强化学习基础也能看懂的PPO & GRPO](https://mp.weixin.qq.com/s?__biz=MzIwMTc4ODE0Mw==\&mid=2247700083\&idx=1\&sn=aae368a2e471f18becad3a74b19b076d\&scene=21)

![](./images/图片-1.png)

![](./images/图片-2.png)

![](./images/图片-3.png)

* **Actor** 就是“我大脑里的决策机制”，不断学着**如何选动作**。

* **Critic&#x20;**&#x5C31;像“我的内在预期模型”或“家长给的预期分数线”，不断修正对当前学习状态的评估。

* **最终的 Loss&#x20;**&#x628A;这两个部分的误差结合在一起，让二者相辅相成地共同进步。

### 优势

![](./images/image.png)

> ### **估计优势 -> 全蒙特卡洛/单步时间差分/广义优势估计**

![](./images/图片-4.png)

**全蒙特卡洛**（Monte Carlo, MC）基于完整轨迹（Episode）计算回报，直接使用实际累积奖励作为优势估计。



**TD 残差**（Temporal Difference Error）就是对“本周价值估计”和“下周实际得到奖励+下周价值估计”之间的差异做一个衡量。

**GAE**（Generalized Advantage Estimation）就像一个“在单步 TD 与全局蒙特卡洛之间”找折衷的办法——用参数$$\lambda$$来控制“我们想考察多少步以后的反馈”。

$$\lambda = 0$$为单步TD $$\lambda = 1$$为MC

![](./images/image-1.png)

* **如果我们过早地停止累加真实的奖励项：**&#x5C31;会产生**高偏差（high bias）**，因为只使用了对价值函数的小部分近似和极少的真实奖励。

* **如果我们累加过多的奖励项：**&#x5219;会引入**高方差（high variance）**，因为依赖更多真实采样会让估计量不稳定。

* 为平衡这一**偏差-方差问题**，我们可以采用对这几项进行加权求和的做法，也就是**广义优势估计（Generalized Advantage Estimation, GAE）**

***

## PPO

[Zheng 等 - Secrets of RLHF in Large Language Models Part I PPO](https://arxiv.org/pdf/2307.04964)

* [零基础学习强化学习算法：ppo\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1iz421h7gb?spm_id_from=333.788.recommend_more_video.0\&vd_source=7c949e4a05d71c995549bb422d167212)

* [代码实现大模型强化学习(PPO)，看这个视频就够了。\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1rixye7ET6?spm_id_from=333.788.videopod.sections\&vd_source=7c949e4a05d71c995549bb422d167212)

* [图解大模型RLHF系列之：人人都能看懂的PPO原理与源码解读 - 知乎](https://zhuanlan.zhihu.com/p/677607581)

> ### PPO 的 Loss

![](./images/image-2.png)

> PPO是ON-POLICY!!!

![](./images/image-3.png)

![](./images/图片-5.png)

![](./images/图片-8.png)

![](./images/图片-22.png)

**👆此处与GRPO进行甄别👆**

[GRPO Loss初期为0](https://mp.weixin.qq.com/s/3ZVpfJ8govUjjnDWvYB8jA)

![](./images/图片-10.png)



> ### $\pi_\theta$ vs $\pi_{odd}$

![](./images/图片-11.png)

## DPO

* [DPO (Direct Preference Optimization) 算法讲解\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1GF4m1L7Nt/?spm_id_from=333.337.search-card.all.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [人人都能看懂的DPO数学原理 - 知乎](https://zhuanlan.zhihu.com/p/721073733)

> ### DPO 的 Loss

**从PPO 的 Loss 开始**

![](./images/图片-12.png)

**进行推导**

![](./images/图片-23.png)

![](./images/图片-24.png)

> ### BT模型（生成2个回答） 与 PT模型（生成$K(K\geqslant2)$个回答）

### **BT模型**

![](./images/图片-13.png)

**带入奖励函数**

![](./images/图片-14.png)

### **PT模型**

![](./images/图片-15.png)

**同理得**

![](./images/图片-21.png)

**即得**

![](./images/图片-20.png)

## GRPO

![](./images/图片-19.png)

### Loss\Advantage

#### PPO Advantage

![](./images/图片-16.png)

![](./images/图片-17.png)

#### GRPO Advantage

![](./images/图片-18.png)

![](./images/图片-25.png)

![](./images/图片-26.png)

![](./images/图片-27.png)



> ~~**公式属于off-policy，但由于一步更新，退化为on-policy 即**$$\pi_\theta = \pi_{\theta_{old}}$$~~
>
> **GRPO从始至终都是基于重要性采样的on-policy，由于单步更新，导致$$\pi_\theta = \pi_{\theta_{old}}$$，即重要性采样系数为1**

![](./images/图片-28.png)

**最终优势是output级别的，与token无关，故不依赖于t**

![](./images/图片-29.png)

> **loss为0，梯度为何不为0？**

![](./images/图片-35.png)

![](./images/图片-30.png)

### 算法流程

![](./images/图片-31.png)

* [GRPO：Group Relative Policy Optimization - 知乎](https://zhuanlan.zhihu.com/p/20021693569)

* [4000字！DeepSeek-R1 核心强化学习算法 GRPO 详解，收藏这一篇就够了！！\_算法\_模型优化师-DeepSeek技术社区](https://deepseek.csdn.net/67b2a5309a0a3d048dd10bea.html)

* [【深入浅出】DeepSeek-R1 GRPO算法揭秘\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV15zNyeXEVP/?spm_id_from=333.337.search-card.all.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [有难度但必读的一篇论文《DeepSeekMath》\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1qUFMeGE2q?spm_id_from=333.788.recommend_more_video.0\&vd_source=7c949e4a05d71c995549bb422d167212)

* [读R1的训练过程《DeepSeek-R1》论文导读\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1EmF9e6EdG?spm_id_from=333.788.recommend_more_video.1\&vd_source=7c949e4a05d71c995549bb422d167212)

* [DeepSeek R1论文解读 - 哔哩哔哩](https://www.bilibili.com/opus/1032151503953985543?spm_id_from=333.1387.0.0) **-> R1流程图**

* [全网最细！DeepSeekMTP 多Token预测：从算法原理到代码实现\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1QEwReKEHg/?spm_id_from=333.788.videopod.sections\&vd_source=7c949e4a05d71c995549bb422d167212)

# 🌟DeepSeek-R1相关

[DeepSeekR1精读补充资料](DeepSeekR1精读补充资料.pdf)

[LLM大模型:deepseek浅度解析(二):R1的GRPO原理 - 第七子007 - 博客园](https://www.cnblogs.com/theseventhson/p/18696408)

![](./images/图片-32.png)

## 整体流程

[LLM常见面试题（五十二） -- DeepSeek专题\_哔哩哔哩\_bilibili](https://www.bilibili.com/video/BV1CVXXYbE9J/?spm_id_from=333.1007.tianma.3-1-7.click\&vd_source=7c949e4a05d71c995549bb422d167212)

![](./images/图片-33.png)

![](./images/2052730-20250206215122221-23046724.png)

![](./images/deepseek-r1-reading-notes-20250216220356516.webp)

![](./images/2052730-20250205085025606-1280565266.png)

![](./images/f3ca45540fc3a50d241b31d3db77417e105723915.png)

### 拒绝采样

![](./images/图片-34.png)

## Cold start dataset

![](./images/图片-36.png)

![](./images/图片-37.png)

![](./images/图片-38.png)

![](./images/图片-39.png)

![](./images/图片-40.png)

### Aha moment

![https://huggingface.co/blog/open-r1/mini-r1-contdown-game](./images/图片-41.png)

**e.g.**

![](./images/图片-42.png)

## 为何不用DPO/PPO

![](./images/图片-43.png)

![](./images/图片-44.png)

## 为何用GRPO

### Advantage

![](./images/图片-45.png)

### Importance Sample/Clip

![](./images/图片-48.png)

![](./images/图片-49.png)

### [KL散度 代码见手撕](https://pcnik3wco47l.feishu.cn/wiki/UIBTw49jqii9vDkzAMDcoTlwnYd?docs_banner_login=#share-YR94d5D94odGZYxWwTpcr5mvnUh)

#### Reverse/Forward KL

![](./images/image-5.png)

![](./images/图片-46.png)

![](./images/图片-47.png)

**Mean-Seeking/Zero-Avoiding**

![](./images/图片-61.png)

![](./images/图片-62.png)

**Mode-Seeking/Zero-Forcing**

![](./images/图片-60.png)

#### 三种估计器

![](./images/图片-59.png)

![](./images/图片-58.png)

![](./images/图片-56.png)

#### GRPO reverse K3估计器

![](./images/图片-57.png)

![](./images/图片-55.png)

### Reward

![](./images/图片-53.png)

![](./images/图片-54.png)

## Reward Model -> MCTS/PRM (Unsuccessful Attempts)

### PRM

![](./images/图片-52.png)

![](./images/图片-51.png)

![](./images/图片-50.png)

### MCTS

![](./images/图片-64.png)

![](./images/图片-63.png)

## Distill启发

![](./images/图片-68.png)

## 为什么便宜

![](./images/图片-67.png)

![](./images/图片-65.png)

## 概括

![](./images/图片-66.png)

