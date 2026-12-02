---
title: 2025 AI SOTA 最先进模型汇总
description: '人工智能领域前沿 SOTA 模型清单 - 涵盖大语言模型、多模态、文生图、视频生成、数字人、语音合成与视觉基础模型'
keywords:
  - SOTA
  - AI 模型
  - 大语言模型
  - GPT
  - Qwen
  - DeepSeek
  - 多模态
  - AIGC
slug: /学习/AI/SOTA
---

# 我心中的 SOTA 模型清单

## 一、AIGC 与生成式基座

### 大语言模型与多模态 (LLM & VLM)
1. 通用问答与推理：Qwen3、Kimi K2、DeepSeek-V3.1
2. 代码生成：Qwen3-Coder
3. 机器翻译：Hunyuan-MT-7B（支持 33 种语言互译）
4. 文本向量化：Qwen3-Embedding-8B
5. 检索重排：Qwen3-Reranker-8B
6. 视觉理解：Qwen3-VL、Janus-Pro、MiniCPM-V
7. 实时全模态交互：Qwen3-Omni、GPT-4o（闭源）

### 文生图与图像编辑
1. NanoBanana（闭源）
2. Qwen-Image
3. Qwen-Image-Edit
4. Seedream 4.0

### 图生视频 / 视频生成
1. Wan 2.2
2. HunyuanVideo
3. Veo 3（闭源）

### 数字人与驱动
1. 图片驱动数字人：InfiniteTalk、Wan2.2-S2V、MultiTalk、HuMo
2. 唇形同步（对口型）：HeyGem、Wav2Lip、DINet、TalkLip、IP-LAP、MuseTalk、LatentSync、StableDub
3. 动作迁移：Wan-Animate

### 换脸与超分修复
1. 换脸：DynamicFace、FaceFusion
2. 视频与图像超分：FlashVSR、Real-ESRGAN、GPEN
3. 人脸修复：GFPGAN、CodeFormer、RestoreFormer

## 二、语音与音频处理

### 语音识别 (ASR)
1. 多语种 / 英文：Whisper
2. 中文场景：FireRedASR
3. 端侧轻量级：SenseVoice-Small

### 声音克隆与语音合成 (TTS)
1. IndexTTS 2
2. CosyVoice 3
3. Qwen3-TTS
4. FireRedTTS-2
5. MiMo-Audio

## 三、计算机视觉 (CV)

### 人脸检测与关键点识别
1. MediaPipe Face
2. YOLO-Face
3. InsightFace
4. OpenFace
5. FaceLib / FacexLib

### 目标检测与分割
1. 目标检测：YOLO 系列
2. 视频与通用分割：SEC（视频分割）、DINOv3（统一分割/检测/深度特征）、SAM 2 (Segment Anything Model 2)、DeepLabv3+

### 图像增强、深度与抠图
1. 图像增强：BPAM（融合双边网格与非线性 MLP）
2. 单目深度估计：Depth Anything V2
3. 高精人像抠图：SegNeXt、BiRefNet V2
4. 视频镜头切分：TransNetV2

### 文档解析与 OCR
1. PaddleOCR-VL
2. DeepSeek-OCR
3. MinerU 2.5
4. dots.ocr
5. PP-OCR / PP-StructureV3
6. GOT-OCR 2.0
7. MonkeyOCR-3B
8. Tesseract

## 四、底层算法与工程研发延伸
1. [生成模型基础：概率视角与 VAE / 扩散](../../notebooks/part1-foundation/05-transformer-block.md) — 原「CNN/RNN/Transformer/VAE/DDPM 名词大纲」的推导版
2. [Agentic RAG 与 DeepResearch 评测](../../notebooks/part8-agentic-interp/37-langgraph-stateful-agents.md) — 原「十大应用范式与开源生态」的实战版
3. [vLLM / SGLang 推理部署与量化](../../notebooks/part7-infra-serving/35-vllm-sglang-serving.md) — 原「训练与推理框架清单」的落地版
