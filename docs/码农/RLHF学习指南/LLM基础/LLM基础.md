# 🧮Tokenizer

***

* [大语言模型LLM基础之Tokenizer完全介绍_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1Fc411C7sz/?spm_id_from=333.1007.top_right_bar_window_history.content.click\&vd_source=7c949e4a05d71c995549bb422d167212)

# 👾Transformer

***

## 手撕

### Self Attention

* [ ] [手写self-attention的四重境界-part1 pure self-attention_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV19YbFeHETz/?spm_id_from=333.1387.upload.video_card.click\&vd_source=7c949e4a05d71c995549bb422d167212)


### MHA

* [ ] [PyTorch手写多头注意力（Multi-Head Self-Attention）-- Self Attention 四重境界 part2（面试常考）_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV19mxdeBEbu/?spm_id_from=333.1387.upload.video_card.click\&vd_source=7c949e4a05d71c995549bb422d167212)


### Decoder

* [ ] [一个视频讲清楚 Transfomer Decoder的结构和代码，面试高频题_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1Nh1QYCEsS/?spm_id_from=333.1387.upload.video_card.click\&vd_source=7c949e4a05d71c995549bb422d167212)


* [transformer中的attention为什么scaled? - 知乎](https://www.zhihu.com/question/339723385)

![](./images/图片-5.png)

![](./images/图片.png)

![](./images/图片-1.png)

* [拆解Transformer模型！_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1JVf6YYEV8/?spm_id_from=333.1007.tianma.1-2-2.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [浅谈位置编码（RoPE） - 王冰冰 - 博客园](https://www.cnblogs.com/wangbingbing/p/18095356)

* [transformer中位置编码的理解_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1az421B7R1?spm_id_from=333.788.recommend_more_video.0\&vd_source=7c949e4a05d71c995549bb422d167212)

* [Transformer学习笔记一：Positional Encoding（位置编码） - 知乎](https://zhuanlan.zhihu.com/p/454482273)

# 🎛️位置编码

![](./images/图片-2.png)

> **绝对位置编码 VS 相对位置编码**

![](./images/图片-3.png)

## Sinusoidal（绝对）

![](./images/图片-4.png)

## RoPE（即相对又绝对 但是相对）

> **为什么需要RoPE？正余弦不够吗？**

![](./images/image.png)

![](./images/image-1.png)



![](./images/image-2.png)

![](./images/image-3.png)

![](./images/image-4.png)

![](./images/image-5.png)

![](./images/image-6.png)

![](./images/image-7.png)

![](./images/image-8.png)

![](./images/image-9.png)

![](./images/image-10.png)

![](./images/image-11.png)

![](./images/image-12.png)



![](./images/图片-15.png)

![](./images/图片-16.png)

![](./images/图片-11.png)

![](./images/图片-9.png)

![](./images/图片-10.png)

![](./images/图片-13.png)

![](./images/图片-8.png)

**二维**

![](./images/图片-14.png)

**多维**

![](./images/图片-12.png)

**离得越远，attn越低，且呈波纹**

![](./images/图片-7.png)



> **RoPE特点**

![](./images/图片-6.png)

![](./images/图片-27.png)

## YaRN（调整版RoPE 相对）

![](./images/图片-30.png)

![](./images/图片-28.png)

**PI**

![](./images/图片-25.png)

**NTK-Aware**

![](./images/图片-23.png)

## ALiBi（相对）

![](./images/图片-26.png)

# ⛓思维链（CoT）

**Q：为什么需要思维链？**

**A：**

![](./images/图片-29.png)

**e.g.**

![](./images/图片-22.png)

## **多数投票提高CoT性能——自洽性（Self-consistency）**

![](./images/图片-24.png)

## **LtM （Least to Most prompting）提示**

![](./images/图片-31.png)

## **缺陷**

![](./images/图片-21.png)

![](./images/图片-20.png)

Reference:[大模型思维链（Chain-of-Thought）技术原理](https://www.zhihu.com/tardis/zm/art/629087587?source_id=1003)

# 💭知识蒸馏

* [知识蒸馏原理介绍！知识从哪里来怎么蒸馏？【推理引擎】模型压缩系列第06篇(上)_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1My4y197Tf/?spm_id_from=333.337.search-card.all.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [知识蒸馏SOTA算法解读！【推理引擎】模型压缩系列第06篇(下)_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1vA411d7MF?spm_id_from=333.788.videopod.sections\&vd_source=7c949e4a05d71c995549bb422d167212)

# 🪄模型量化

![](./images/图片-19.png)

![](./images/图片-18.png)

> **对称量化（但有区间浪费）**

![](./images/图片-17.png)

> **非对称量化（无符号数）**

![](./images/图片-40.png)

> **比较**

![](./images/图片-45.png)

![](./images/图片-44.png)

![](./images/图片-43.png)

# ⚖️LoRA

## 手撕

![](./images/lora.png)

***

* [Pre-Training、SFT、LoRA、RLHF之间有什么关系 - 小红书](https://www.xiaohongshu.com/explore/67749382000000000b00c9b8?xsec_token=ABYsDQmlCUVg4nlpO9n-qoPlFJHAPK8xFQGWC_tfSYbcA=\&xsec_source=pc_user)

* [【12】LoRA、QLoRA 讲解-K1zE-稍后再看-哔哩哔哩视频](https://www.bilibili.com/list/watchlater?oid=113949508899610\&bvid=BV1euPkerEtL\&spm_id_from=333.1007.top_right_bar_window_view_later.content.click)

![](./images/图片-41.png)

![](./images/图片-42.png)

![](./images/图片-36.png)

* [三分钟学会大模型PEFT的LORA算法 lora_rank， lora_alpha_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1wq421w7H8/?spm_id_from=333.999.0.0\&vd_source=7c949e4a05d71c995549bb422d167212)

* [【13】GPTQ、AWQ、GGUF等模型量化概念讲解-K1zE-稍后再看-哔哩哔哩视频](https://www.bilibili.com/list/watchlater?oid=113949508900713\&bvid=BV1euPkerEun\&spm_id_from=333.1007.top_right_bar_window_view_later.content.click)

# 🧑‍🏫MoE

***

* [什么是混合专家模型（MoE)？_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1vw4m1k78r/?spm_id_from=333.788.recommend_more_video.1\&vd_source=7c949e4a05d71c995549bb422d167212)



![](./images/图片-35.png)

* [【研1基本功 （真的很简单）MoE】混合专家模型—作业：写一个MoELoRA_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV14142117Dw?spm_id_from=333.788.recommend_more_video.1\&vd_source=7c949e4a05d71c995549bb422d167212)

* [完全从零手写MOE大模型，复现 DeepSeek MOE 算法，彻底 MOE 算法进化之路，build a nano MOE LLM from scratch_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1ZbFpeHEYr/?spm_id_from=333.337.search-card.all.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [全网最细！DeepSeekMoE：从算法原理到代码实现_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1RtNLeqEeu/?spm_id_from=333.1007.tianma.1-1-1.click\&vd_source=7c949e4a05d71c995549bb422d167212)

* [deepseek技术解读(3)-MoE的演进之路 - 知乎](https://zhuanlan.zhihu.com/p/18565423596)

# ⚡KV cache

***

* [大模型推理加速KVCache详解 - 小红书](https://www.xiaohongshu.com/explore/678eeea7000000001800b11e?xsec_token=ABjJbS4CjKJlgcUwruHItfVTl3eRN54wul8EulovVpjSM=\&xsec_source=pc_user)

* [【8】KV Cache 原理讲解_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV17CPkeEEzk/?spm_id_from=333.999.0.0\&vd_source=7c949e4a05d71c995549bb422d167212)

* [大模型推理加速：看图学KV Cache - 知乎](https://zhuanlan.zhihu.com/p/662498827)

![](./images/图片-39.png)

# 😮ATTENTION

## 原始Attention

![](./images/图片-38.png)

## ⚡Flash Attention

![](./images/图片-37.png)

> **解决Memo-bound**

![](./images/图片-33.png)

![](./images/图片-34.png)



> **分块进入HBM，分块算**

![](./images/图片-32.png)

> **但是SM是按行算的，如何SM分块计算**

Safe-SM， 减去最大值防止float16溢出

基于Safe-SM，进行分块

![](./images/图片-55.png)

![](./images/图片-57.png)

> **算法流程**

![](./images/图片-56.png)



![](./images/图片-58.png)

![](./images/图片-52.png)

![](./images/image-13.png)



## ⚡Sparse Attention

![](./images/图片-51.png)

## ⚡DeepSeek Native Sparse Attention

### 整体优化部分

![](./images/图片-53.png)

### Kernel优化

![](./images/图片-54.png)

![](./images/图片-59.png)

![](./images/图片-50.png)

![](./images/图片-49.png)

![](./images/图片-48.png)

* 压缩注意力：把控全局粗粒度信息

![](./images/图片-46.png)

* 选择注意力：把控局部相关重要信息

![](./images/图片-47.png)

* 滑窗注意力：把控临近紧密信息

![](./images/图片-72.png)

![](./images/图片-74.png)

![](./images/图片-73.png)



把三种注意力输出进行合并，通过门控机制（线性变化+sigmoid）为最终注意力输出

![](./images/图片-71.png)

## ⚡(Efficient) Linear Attention

![](./images/图片-69.png)

![](./images/图片-67.png)

## ⚡Infinity Attention

![](./images/图片-66.png)

# ⚡MHA/MQA/GQA/MLA

***

* [deepseek技术解读(1)-彻底理解MLA（Multi-Head Latent Attention） - 知乎](https://zhuanlan.zhihu.com/p/16730036197)

* [全网最细！DeepSeekMLA 多头隐变量注意力：从算法原理到代码实现_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1GnKLeTEyr?spm_id_from=333.788.videopod.sections\&vd_source=7c949e4a05d71c995549bb422d167212)

* [博客分享：从MHA、MQA、GQA到MLA-K1zE-稍后再看-哔哩哔哩视频](https://www.bilibili.com/list/watchlater?oid=114031130052770\&bvid=BV1P5ArexESc)

[DeepSeek-v2 MLA 原理讲解_哔哩哔哩_bilibili](https://www.bilibili.com/video/BV1BYXRYWEMj/?spm_id_from=333.1387.homepage.video_card.click\&vd_source=7c949e4a05d71c995549bb422d167212)

**三者的缓存量**

![](./images/图片-65.png)

**MLA的矩阵融合**

![](./images/图片-70.png)



**考虑RoPE，无法矩阵融合**

![](./images/图片-68.png)

**考虑拼接，但需缓存一共享特征（此特征用于计算带位置编码的K向量）**

![](./images/图片-63.png)

**再看原论文图像**

![](./images/图片-64.png)

# 🔢MTP

直觉理解

![](./images/图片-60.png)

## 原始MTP

![](./images/图片-61.png)

## DeepSeekMTP

![](./images/图片-62.png)

#

