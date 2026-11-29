# 常用训练与推理部署框架

## 训练与微调平台

1. **PyTorch**：主流深度学习模型设计与动态图训练基座
2. **verl**：高性能大模型强化学习（RLHF / GRPO / PPO）训练框架
3. **LLaMA-Factory**：零代码/低代码大模型全参微调与 LoRA 平台
4. **torchrun + DeepSpeed**：多机多卡分布式数据并行与 ZeRO 显存优化
5. **Agent-Lightning**：Microsoft 面向智能体强化学习与优化的统一框架

## 跨平台与端侧推理引擎

1. **ONNX Runtime**：跨平台标准中间表示（IR）与硬件加速推理引擎
2. **ncnn**：腾讯开源、针对移动端与嵌入式端极致优化的无第三方依赖推理框架
3. **GGML + llama.cpp + Ollama**：基于 C/C++ 的大模型量化（GGUF）与本地轻量级推理服务生态
