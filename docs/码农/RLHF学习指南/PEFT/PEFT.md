# PEFT

![](./images/image-14.png)

* [x] [大模型高效微调PEFT综述-从Adpter、PrefixTuning到LoRA](https://zhuanlan.zhihu.com/p/696057719)

* [x] [图解大模型微调系列之：大模型低秩适配器LoRA（原理篇）](https://zhuanlan.zhihu.com/p/646831196)

## Adapter tuning

![](./images/image-11.png)

![](./images/image-13.png)

## Prompt tuning

![](./images/image-12.png)

> 在针对下游任务微调时，Prompt Tuning将冻结原始LLM的参数，只学习独立的prompt token参数（参数化的prompt token加上输入的token送入模型进行前向传播，反向传播只更新prompt token embedding的参数）。

## Prefix tuning

![](./images/image-8.png)

> 看到这里可以知道，Prefix-Tuning可以算是Promot Tuning的一个特例（Promot Tuning只在输入侧加入可学习的Prefix Prompt Token，Prefix-Tuning**推广到Transformer Layer每一层的K、V上）**

![](./images/image-6.png)

## Recap LoRA

![](./images/image.png)

* [x] [大模型高效微调-LoRA原理详解和训练过程深入分析 - LeonYi - 博客园](https://www.cnblogs.com/justLittleStar/p/18242820)

### why lora work

![](./images/image-1.png)

### 权重系数$$\frac{\alpha}{r}$$

![](./images/image-2.png)

### $$r
$$的选取

![](./images/image-5.png)

### $$\alpha$$

![](./images/image-3.png)

![](./images/image-7.png)

### Backprop

![](./images/image-9.png)

### 参数初始化

![](./images/image-4.png)

![](./images/image-10.png)

### how lora work

![](./images/image-15.png)

