# AI 底层网络结构与生成算法

## 基础序列与空间骨干结构

1. 全连接网络（FC / MLP）
2. 卷积神经网络（CNN）
3. 循环神经网络（RNN、LSTM、GRU）
4. 自注意力机制（Self-Attention）
5. 状态空间模型（Mamba / SSM）

## 核心架构模块

1. Transformer
2. ResNet 残差连接（Residual Connection）
3. Diffusion-UNet
4. Diffusion-Transformer (DiT)
5. 流匹配（Flow Matching）

## 生成模型演进范式

1. 自回归生成（Autoregressive）
2. UNet 编码-解码结构
3. 生成对抗网络（GAN）
4. 变分自编码器（VAE, Variational Auto-Encoder）
5. 归一化流（Flow-Based Models）
6. 扩散模型（Diffusion Models）

## 训练核心组件与经验

1. **激活函数演进**：`ReLU` / `LeakyReLU` $\rightarrow$ `GLU` $\rightarrow$ `Swish (SiLU)` $\rightarrow$ `SwiGLU`
2. **归一化层**：BatchNorm (`BN`)、LayerNorm (`LN`)、RMSNorm (`RMS`)
3. **模块排布经验**：视觉卷积网络常用 `Conv + BN + ReLU`；现代大模型普遍采用 **Pre-Norm**（`RMSNorm + Attention/SwiGLU + Residual`）保障深层数值稳定
4. **主流优化器**：`Adam` / `AdamW`（配合 Cosine Warmup 学习率调度）
