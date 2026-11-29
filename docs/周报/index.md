---
title: 技术周报与论文阅读记录
description: '个人技术学习周报汇总 - 包含低空经济、通感一体化 ISAC、毫米波与超大规模 MIMO 信道估计、深度学习经典论文解读与实习笔记'
keywords:
  - 技术周报
  - 论文阅读
  - 低空经济
  - 信道估计
  - 通感一体化
  - ISAC
  - 实习笔记
slug: /周报/index
---

# 技术周报与论文精读索引

> 记录无线通信（毫米波、XL-MIMO、通感一体化 ISAC、低空经济 LAE）与深度学习经典文献的精读笔记与阶段总结。

## 📑 论文精读与专题笔记归档

| 日期 / 编号 | 论文 / 专题标题 | 研究方向 |
| :--- | :--- | :--- |
| `2025-09-17` | [低空经济空天地一体化通信文献调研](20250917.md) | 低空经济 (LAE) |
| `arXiv:2405.07568` | [Networked ISAC for Low-Altitude Economy: Transmit Beamforming and UAV Trajectory Design](arxiv_2405.07568.md) | 网络化 ISAC · 无人机轨迹优化 |
| `2025-09-15` | [智能反射面 (IRS) 辅助的多用户 MIMO 波束成形与信道估计研究](20250915.md) | IRS / RIS · 波束成形 |
| `2025-06-23` | [低空经济场景下基于深度学习的信道估计技术路径](20250623.md) | 低空经济 · AI 信道估计 |
| `2025-05-11` | [Deep Learning at the Edge for Channel Estimation in Beyond-5G Massive MIMO](20250511.md) | 边缘智能 · Massive MIMO CSI |
| `2025-05-08` | [Overview of AI and Communication for 6G Network: Fundamentals, Challenges & Opportunities](20250508.md) | AI4NET / NET4AI · 6G 综述 |
| `2025-05-03` | [MU-MIMO Communications with MIMO Radar: From Co-existence to Joint Transmission](20250503.md) | 雷达通信共存与联合传输 |
| `2025-05-02` | [Channel Estimation via Orthogonal Matching Pursuit (OMP) for Hybrid mmWave MIMO](20250502.md) | 压缩感知 · 毫米波稀疏信道 |
| `2025-05-01` | [Deep Residual Learning for Image Recognition (ResNet)](20250501.md) | 深度学习基石 · 残差网络 |
| `2025-04-30` | [Near-Field Channel Estimation in Mixed LoS/NLoS Environments for XL-MIMO Systems](20250430.md) | 近场通信 · 超大规模 MIMO |
| `2025-04-25` | [ImageNet Classification with Deep Convolutional Neural Networks (AlexNet)](20250425.md) | 深度学习基石 · 卷积神经网络 |
| `2025-04-23` | [On the Fundamental Tradeoff of Integrated Sensing and Communications Under Gaussian Channels](20250423.md) | ISAC 理论性能折中界 |
| `2025-04-10` | [Hybrid Beamforming for Millimeter Wave DFRC Systems](20250410.md) | 毫米波混合波束成形 |

## 🗂️ 实践记录与外部参考

- 💼 **[日常工程与实习笔记](./实习笔记/note.md)** — 实验环境配置、代码调试与阶段复盘记录
- 🌐 **[Ecank 小屋的周报](https://ecankk.github.io/Summaries/)** — 友链周报参考

## 💡 高效读论文三遍法（Three-Pass Approach）

1. **第一遍：读首尾（Title · Abstract · Conclusion + 图表）** — 花 5～10 分钟判断研究问题是否契合当前课题、核心贡献是什么、值不值得继续精读。
2. **第二遍：扫全篇、跳证明（把握逻辑主干）** — 梳理系统模型（System Model）、优化目标与基线对比实验，弄清每个章节在整篇叙事中的功能定位。
3. **第三遍：推细节与批判复现（Question & Re-create）** — 逐式推导核心公式与算法步骤，审视隐含假设、实验超参设置与遗留局限（Limitations），思考如何复现或迁移改进到自身场景。
