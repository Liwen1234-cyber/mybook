# Agent

## Agent(model)实战

**类似于 RL 的过程**

[AgentFlow](https://github.com/lupantech/AgentFlow/)

[AgentLighting](https://github.com/microsoft/agent-lightning)

## Agent（WorkFlow）相关理论+实战

**类似于设计有向无环图**

[https://qiankunli.github.io/2018/09/04/technology_manage.html](http://qiankunli.github.io/2018/09/04/technology_manage.html)

从头实现一个基于 LLM 的 Agent 是一个系统工程，对一个初学者来说要学习的太多，本文结合个人思考从学术研究到常见框架进行总结。

[https://github.com/KelvinQiu802/llm-mcp-rag](http://github.com/KelvinQiu802/llm-mcp-rag)

流式输出：[GitHub - ZejunCao/bilibili_code: bilibili 视频讲解所使用的课件代码记录](http://github.com/ZejunCao/bilibili_code)

[gaoshine：MCP 实战笔记](https://zhuanlan.zhihu.com/p/1894881304140574858)

初学者网站：

[GitHub - datawhalechina/self-llm: 《开源大模型食用指南》针对中国宝宝量身打造的基于 Linux 环境快速微调（全参数/Lora）、部署国内外开源大模型（LLM）/多模态大模型（MLLM）教程](http://github.com/datawhalechina/self-llm)

[Qwen Agent | 将思考「工具化」提升规划能力](http://mp.weixin.qq.com/s/TIg5tIK4GPOTizA5DDofiQ)



### 0. Motivation

搭建可自我修正、持续优化的 Agent 系统。

可能的关键点：

1.上下文动态调整机制

Context 决定了 LLM 在各个场景中的实际表现。上下文包含：User Query、History Messages、Prompt、Search Results、Tool Call Results 等等。尽管 LLM 的 Attention 与自回归生成可以改变 context，但实践证明这种机制还不足够，现有 LLM 依然需要精细 context 设置才能更好完成任务。分治、专注：相比使用单个复杂 Prompt，将复杂任务拆解为简单子任务，并为每个子任务设置独立的 Prompt 更容易优化，取得更好的整体效果。多尺度上下文：将 Context 中的冗余信息进行压缩或扩充。

2.反思与适应机制



### 1.大模型常见工具、平台

**分布式训练框架**：Accelerate（初始化）、DeepSpeed、MegaTron-LM、Colossal-AI、FairScale

**推理框架**：vLLM、LMDeploy、TensorRT-LLM、TGI、DeepSpeed-IF3

**分布式任务调度框架**：Ray

**LLM 微调框架**：OpenRLHF、LLaMA Factory、VeRL

```text
GPT给出的VeRL与其他模块的关系
数据 → SFT → Reward Model → Preference Data → PPO / DPO / IPO → 微调完成  
       ↑        ↑                      ↑                  ↓  
    DeepSpeed  Accelerate              Ray Tune (可选)     模型 API 暴露，供 LangChain 调用
```

**应用开发框架**：LangChain、pydantic_ai
**Web UI**：Gradio、Streamlit、FastAPI、Flask

### 2.相关概念

**Agent = LLM + Planning + Memory + Tools + Action**

这里头 LLM 当然是核心，其推理、规划等能力都要出色，也可以使用多个 LLM 来联合完成任务。Planning 是

#### 2.1.Agent System

[王宁：站在 NLP 巨人模型的肩膀才是多模态的未来？](https://zhuanlan.zhihu.com/p/507622221)

[大模型没那么大：ACL 2025 | 大模型提示词不是「随便写」！这篇文章告诉你：每句话都在重塑 AI 的「思考路径」](https://zhuanlan.zhihu.com/p/1913732383116625660)

[Prompt Engineering Guide](https://www.promptingguide.ai/zh/techniques/consistency)

LLM 基座的选择很重要，因为有的模型推理能力不足，或者缺乏具备创造/调用工具的能力，难以支持复杂的 Agent 任务。除了基座选择以外，Prompt 也是重要的一环，是让 Agent 实现自主的关键。具体来说，Prompt 可以同时起到角色定位、陈述性和流程性等记忆（用户喜好、工具定义、可行的工具流程）、思维能力增强（CoT 能力、反思能力、抽象思维、发散思维、归纳思维、思维结构塑造）和内外部感知（工具、环境的感知）等作用，优化速度很快而且成本很低。因此 Prompt 微调相比参数微调对 Agent 更为重要，更适合测试时适应，而且给用户的反馈是最直接的。参数微调则更适合在获得大量数据后将知识内化。CoT 实际上也可以看做一种自己 Prompt 自己的过程【论文】，有序化搜索空间，提升泛化能力，因此理论上来说存在不需要任何 System Prompt 的 Agent。【想法：Prompt 太多了也不好，每次推理速度很慢，如何实现 Prompt 的内化？可以将 Prompt LLM 的能力蒸馏到 w/o Prompt LLM 中，通过对比两个模型的性能来实现自我学习。或者自己将 Prompt 进行总结，对比总结前后的性能来有效提升 LLM 能力】

Prompt 也会起到 负面作用，比如我在设计 Agent 的时候，一开始就只设定了其智能助理的身份，结果 LLM 就丧失了利用自身知识的对话能力。比如，询问我设计的 Agent 某个动漫每一集的内容，它无法回答出来，而在无 Prompt 的情况下就可以很好的回答问题。最后，我在 Prompt 中引入了一个知识库的身份，引导其可以利用自身知识来回答问题，才部分解决了这一问题。还有比如 Prompt 如果包含不合理的工作流，也会让 LLM 效果更差。

#### 2.2.Memory：RAG、记忆系统

[阿里云开发者：RAG 2.0 深入解读](https://zhuanlan.zhihu.com/p/1903437079603545114)

[看完 Cursor 记忆功能提示词后，我发现了 AI 智能体记忆设计的秘诀](https://mp.weixin.qq.com/s/s6L8kZoPHzaVROr1TGBiLw)

[首次全面复盘 AI Agents 记忆系统：3 大类，6 种操作！](https://mp.weixin.qq.com/s/n_YMqlK6EUbuMSym_Gq4bA)

#### 2.3.Tools：Function Call、Model Context Protocol (MCP)

[不理不理：Qwen Function Calling 的对话模板及训练方法总结](https://zhuanlan.zhihu.com/p/674859843)

[MCP、function calling 这两者有什么区别？与 AI Agent 是什么关系？](https://www.zhihu.com/question/13800647198/answer/131006147117)

[战士金：大模型工具调用(function call)原理及实现](https://zhuanlan.zhihu.com/p/663770472)

MCP 的 Github 链接：

[https://github.com/modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk)

@mcp.tools 的实现

[https://github.com/modelcontextprotocol/python-sdk/blob/d55cb2bf4eac4c2686183bc5ab654dac8058c0f0/src/mcp/server/fastmcp/tools/base.py#L20](https://github.com/modelcontextprotocol/python-sdk/blob/d55cb2bf4eac4c2686183bc5ab654dac8058c0f0/src/mcp/server/fastmcp/tools/base.py#L20)

[LastWhisper：MCP (Model Context Protocol)，一篇就够了。](https://zhuanlan.zhihu.com/p/29001189476)

[https://github.com/liaokongVFX/MCP-Chinese-Getting-Started-Guide?tab = readme-ov-file](https://github.com/liaokongVFX/MCP-Chinese-Getting-Started-Guide?tab=readme-ov-file)

MCP 的 Prompt（未确认）

```text
 Tool: {self.name}
 Description: {self.description}
 Arguments:
 {chr(10).join(args_desc)}
```

#### 2.4.Planning：WorkFlow、Chain of Thought (CoT)

简单来讲，就是通过将问题进行分解并依次求解，来提升复杂问题的处理能力，例如做数学题、编写代码。CoT 的发展历程为 IO (Input-Output) -> CoT -> ToT (Tree of Thought)。实现方式包括：

Prompt

### 3.相关研究

#### 3.1.Agent 的仿生启发

[吕阿华：【AI Agent 研究综述】《基础智能体的进展与挑战：从脑启发智能到进化、协作和安全系统》（全文）](https://zhuanlan.zhihu.com/p/1897322907123815526)

#### 3.2.Agent 综述

[LinguaMind：万字长文！何谓 Agent，为何 Agent？](https://zhuanlan.zhihu.com/p/678901909)

3.3.Agent 前沿

[自动驾驶之心：思维链再进化！极简推理范式 Chain of Draft：推理 token 爆砍 80%~](https://zhuanlan.zhihu.com/p/32235885218)

[机器之心：OTC‑PO 重磅发布 | 揭开 o3 神秘面纱，让 Agent 少用工具、多动脑子！](https://zhuanlan.zhihu.com/p/1903456180547850773)

[黄浴：RoboOS：跨具身和多智体协作的分层具身框架](https://zhuanlan.zhihu.com/p/1903734554746946823)

#### 3.3. Agent 项目与系统



[https://github.com/Fosowl/agenticSeek](https://github.com/Fosowl/agenticSeek)

如何快速理解已有 Github 项目，并用于自己的项目中？

Claude code 的逆向工程：

[https://github.com/shareAI-lab/analysis_claude_code](https://github.com/shareAI-lab/analysis_claude_code)

### 4.实战

#### 4.1. Prompt 设计心得

Prompt 一方面给予了模型引导，另一方面也会限制模型能力



4.1.常见格式

**模型训练-sharegpt，保存为 jsonl：**

```text
  {
    "conversations": [
      {
        "from": "human",
        "value": "人类指令"
      },
      {
        "from": "function_call",
        "value": "工具参数"
      },
      {
        "from": "observation",
        "value": "工具结果"
      },
      {
        "from": "gpt",
        "value": "模型回答"
      }
    ],
    "system": "系统提示词（选填）",
    "tools": "工具描述（选填）"
  }
]
```

conversations 是一个列表，每个元素包含一个 from 和一个 value，分别代表发言的角色以及内容。conversations 中奇数列为外部环境反馈（human、observation），偶数列为 Agent 的 Action（gpt、funciton_call）。system 和 tools 是其他参数。

sharegpt 还可以设置偏好数据集，其中 conversations 为多轮对话（奇数个，需要模型输出回答）。chosen 和 rejected 则为正负样本对。

```text
[
  {
    "conversations": [
      {
        "from": "human",
        "value": "人类指令"
      },
      {
        "from": "gpt",
        "value": "模型回答"
      },
      {
        "from": "human",
        "value": "人类指令"
      }
    ],
    "chosen": {
      "from": "gpt",
      "value": "优质回答"
    },
    "rejected": {
      "from": "gpt",
      "value": "劣质回答"
    }
  }
]
```

模型训练-alpaca，保存为 jsonl 或者 json：

```text
{
  "instruction": "Describe the benefits of exercise.",
  "input": "",
  "output": "Exercise improves mental and physical health..."
}
```

  LLaMA 2 / ChatLLaMA 格式（Meta 官方推荐）

huggingface 上 llama 2 chat 格式是多轮 `messages` 模式：

```text
{
  "conversations": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "What's the weather like?"},
    {"role": "assistant", "content": "It's sunny and warm."}
  ]
}
```

  Vicuna（基于 LLaMA + ShareGPT）

Vicuna 用的是 ShareGPT 格式，类似 messages 列表。

```text
{
  "conversations": [
    {"from": "human", "value": "Tell me a joke."},
    {"from": "gpt", "value": "Why did the chicken cross the road? To get to the other side!"}
  ]
}
```

  Baichuan / Qwen / ChatGLM 格式

一般也采用 messages 数组结构，但 role 命名不同。

```text
{
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "What's AI?"},
    {"role": "assistant", "content": "AI stands for Artificial Intelligence..."}
  ]
}
```

4.1.基础 Agent 实现

[无涯：基于本地知识的问答机器人 langchain-ChatGLM](https://zhuanlan.zhihu.com/p/622717995)

[RedHerring：手搓一个最小的 Agent 系统 — Tiny Agent](https://zhuanlan.zhihu.com/p/699732624)

[wx1997：AI Agent 系列二：Agent 基础技术篇（ReACT、ReST、AgentTuning、Reflexion）](https://zhuanlan.zhihu.com/p/695667400)

[摇一摇：我也复刻了一个 Manus，带高仿 WebUI 和沙盒](https://zhuanlan.zhihu.com/p/1903248937877477029)

4.1.结合模型训练的 Agent

4.2.[NLP 奇幻之旅：vLLM 入门（一）初始 vLLM](https://zhuanlan.zhihu.com/p/678869505)

4.3

[字节跳动开源了 Deep Research 项目 DeerFlow，这将如何影响开源社区和技术发展？](https://www.zhihu.com/question/1904542444235776386)

[SkyRL：首个现实环境、长周期 LLM Agent 的端到端 RL 流水线框架](https://mp.weixin.qq.com/s/GkojsbyCokoHgTOk6LrFuw)



设计 action space 接近于帮 LLM agent 的抽象出它的 skills

设计 state space 接近于帮 LLM 选择需要置入 上下文的内容或者写提示词

reward function 相当于帮 LLM 设计 evaluation 和 verify 模块，直接决定 它的自行迭代环路的 转动速度



# manus


## 什么是 manus


- Manus 是一个真正自主的 AI 代理，能够解决各种复杂且不断变化的任务。其名称来源于拉丁语中 "手" 的意思，象征着它能够将思想转化为行动的能力。与传统的 AI 助手不同，Manus 不仅能提供建议或回答，还能直接交付完整的任务结果。


- 作为一个 "通用型 AI 代理"，Manus 能够自主执行任务，从简单的查询到复杂的项目，无需用户持续干预。用户只需输入简单的提示，无需 AI 知识或经验，即可获得高质量的输出。


- 这种 "一步解决任何问题" 的设计理念使 Manus 区别于传统的 AI 工作流程，更易于普通用户使用。



## 关于 manus

- Manus 之前做的是 AI 浏览器，后跟 Arc 团队转型做 Dia 遇到了类似的问题，但比他们做的更多更快，于是转去做了现在的 Manus。之前的 Browse Use、Computer Use 的人机协同体验不佳， AI 在跟用户抢夺控制权，当你下达任务之后，只能在一旁欣赏 AI 的表演，如果误触，流程就可能被打断。AI 需要使用浏览器，但 Manus 团队认为应该给 AI 一个自己云端的浏览器，最后把结果反馈给用户就行。


- Less Structure, More Intelliengence. 这是业内大家讨论比较多的一个非共识，对于这个问题的热烈讨论从扣子 Coze 等平台支持通过 workflow 构建 AI 应用就一直存在。比如 Flood Sung 就在 Kimi 发布 k1.5 时表态，“现在的各种 Agentic Workflow 就是各种带 Structure 的东西，它一定会限制模型能力，没有长期价值，早晚会被模型本身能力取代掉。Manus 就是这样的设计，没有任何搭建的 workflow，所有的能力都是模型自然演化出来的，而不是用 workflow 去教会的。


- Manus 设计的第一个核心是给大模型配了一个电脑，让它一步步规划去做 observation 和 action；第二个核心是给它配了系统权限，好比给新来的同事开通了一些公司账户权限，Manus 接入了大量的私有 API，能够处理许多结构化的权威数据；第三个核心是给它 Training，给它培训，就好比跟新来的同事也有磨合的过程，Manus 也会根据你的使用习惯不断的去学习你的要求。


- 为什么 Manus 说自己是“全球首款真正意义上的通用 AI Agent？”那之前的 Operator、Deep Research、MetaGPT、AutoGPT、Eko 等等不算吗？以及为啥有人说 Manus 是套壳到了极致？在我们的理解里，其实之前的一些 Agent 开源框架也能实现 Manus 类似的效果，但 Manus 做了一些不错的工程优化，率先的产品化了出来。这里 cue 一下另一个华人团队 Flowith，他们半年前做的 Oracle 模式，基本都能实现目前 Manus Demo 演示出的效果。



## 核心架构解析


Manus 的架构设计体现 Multi-Agent 系统的典型特征，其核心由三大模块构成：


<img src="./images/manus01.avif" style="margin-left: 0px" width="800px">



### 1.规划模块（Planning）

规划模块是 Manus 的 "大脑"，负责理解用户意图，将复杂任务分解为可执行的步骤，并制定执行计划。这一模块使 Manus 能够处理抽象的任务描述，并将其转化为具体的行动步骤。

作为系统的决策中枢，规划模块实现：

- 任务理解与分析

- 任务分解与优先级排序

- 执行计划制定

- 资源分配与工具选择

- 语义理解与意图识别（NLU）

- 复杂任务分解为 DAG 结构

- 异常处理与流程优化

### 2.记忆模块（Memory）

记忆模块使 Manus 能够存储和利用历史信息，提高任务执行的连贯性和个性化程度。该模块管理三类关键信息：

- 用户偏好：记录用户的习惯和喜好，使后续交互更加个性化

- 历史交互：保存过去的对话和任务执行记录，提供上下文连贯性

- 中间结果：存储任务执行过程中的临时数据，支持复杂任务的分步执行

构建长期记忆体系：

```python
class MemorySystem:
    def __init__(self):
        self.user_profile = UserVector()  # 用户偏好向量
        self.history_db = ChromaDB()      # 交互历史数据库
        self.cache = LRUCache()           # 短期记忆缓存
```

### 3.工具使用（Tool Use）

工具使用模块是 Manus 的 "手"，负责实际执行各种操作。该模块能够调用和使用多种工具来完成任务，包括：

- 网络搜索与信息检索

- 数据分析与处理

- 代码编写与执行

- 文档生成

- 数据可视化

这种多工具集成能力使 Manus 能够处理各种复杂任务，从信息收集到内容创建，再到数据分析。



## Multi-Agent 系统：智能协作的艺术

- Multi-Agent 系统（MAS）由多个交互的智能体组成，每个智能体都是能够感知、学习环境模型、做出决策并执行行动的自主实体。这些智能体可以是软件程序、机器人、无人机、传感器、人类，或它们的组合。

- 在典型的 Multi-Agent 架构中，各个智能体具有专业化的能力和目标。例如，一个系统可能包含专注于内容摘要、翻译、内容生成等不同任务的智能体。它们通过信息共享和任务分工的方式协同工作，实现更复杂、更高效的问题解决能力。


### 运转逻辑与工作流程

- Manus 采用多代理架构（Multiple Agent Architecture），在独立的虚拟环境中运行。其运转逻辑可以概括为以下流程：


<img src="./images/manus02.avif" style="margin-left: 0px" width="800px">


### 完整执行流程

1. 任务接收：用户提交任务请求，可以是简单的查询，也可以是复杂的项目需求。Manus 接收这一输入，并开始处理。

2. 任务理解：Manus 分析用户输入，理解任务的本质和目标。在这一阶段，记忆模块提供用户偏好和历史交互信息，帮助更准确地理解用户意图。
   - 运用先进的自然语言处理技术对用户输入进行意图识别和关键词提取
   - 在需求不明确时，通过对话式引导帮助用户明晰目标
   - 支持文本、图片、文档等多模态输入，提升交互体验

3. 任务分解：规划模块将复杂任务自动分解为多个可执行的子任务，建立任务依赖关系和执行顺序。


```python
// todo.md
- [ ] 调研日本热门旅游城市
- [ ] 收集交通信息
- [ ] 制定行程安排
- [ ] 预算规划
```

1. 任务初始化与环境准备：为确保任务执行的隔离性和安全性，系统创建独立的执行环境：

```python
# 创建任务目录结构
mkdir -p {task_id}/
docker run -d --name task_{task_id} task_image
```

1. 执行计划制定：为每个子任务制定执行计划，包括所需的工具和资源。历史交互记录在这一阶段提供参考，帮助优化执行计划。

2. 自主执行：工具使用模块在虚拟环境中自主执行各个子任务，包括搜索信息、检索数据、编写代码、生成文档和数据分析与可视化等。执行过程中的中间结果被记忆模块保存，用于后续步骤。

系统采用多个专业化 Agent 协同工作，各司其职：

每个 Agent 的执行结果都会保存到任务目录，确保可追溯性：

```python
class SearchAgent:
    def execute(self, task):
        # 调用搜索 API
        results = search_api.query(task.keywords)
        
        # 模拟浏览器行为
        browser = HeadlessBrowser()
        for result in results:
            content = browser.visit(result.url)
            if self.validate_content(content):
                self.save_result(content)
```

- Search Agent: 负责网络信息搜索，获取最新、最相关的数据，采用混合搜索策略（关键词+语义）
- Code Agent: 处理代码生成和执行，实现自动化操作，支持 Python/JS/SQL 等语言
- Data Analysis Agent: 进行数据分析，提取有价值的洞见，Pandas/Matplotlib 集成


1. 动态质量检测：

```python
def quality_check(result):
    if result.confidence < 0.7:
        trigger_self_correction()
    return generate_validation_report()
```

1. 结果整合：将各个子任务的结果整合为最终输出，确保内容的连贯性和完整性。

- 智能整合所有 Agent 的执行结果，消除冗余和矛盾

- 生成用户友好的多模态输出，确保内容的可理解性和实用性

1. 结果交付：向用户提供完整的任务结果，可能是报告、分析、代码、图表或其他形式的输出。

2. 用户反馈与学习：用户对结果提供反馈，这些反馈被记忆模块记录，用于改进未来的任务执行。强化模型微调，不断提升系统性能。



## manus 的核心能力-推测与拆解

1. manus 核心优势在 Controller 层

在 agent flow 能力（observe，plan 和 tool decide 的大模型环节），大概率这些是使用自己调优训练的大模型的，并且基础模型大概率是 qwen


- Manus 比较亮眼的能力：
  - Plan 较为充分，有条理
  - 决定使用什么 tool 的能力很强（例如可以玩 2048，用 yahoo api 下载布伦特原油价格数据）
  - 浏览器上的观察能力不弱（例如可以展开日历控件并且尝试翻页）
  - 与用户的交互能力不弱（可以理解到弹出了小红书登录框并且交互要求登录）
- 初步判断 agent flow 中应该是使用了自己调优的模型
- 单步的 tool 或者 agent 调用可能没有调优，例如 codeact 模型未必需要在论文基础上调优（目前看官方爆料，大概率用的是 Claude Sonnet 3.7）


1. manus 的核心壁垒是数据

- 很简单，如果得知核心优势是调优的模型，那么核心壁垒就一定是调优数据
- Manus 团队之前是做 AI 浏览器的，浏览器交互数据可能很充分（这也说明了为什么他们浏览器操作很多，并且只能程度很高）；这里可以贡献了 plan 和 observe 部分的数据。
- 其他 agent flow 的数据未知，尤其是 tool decide 的数据情况未知

1. manus 的 AgentFlow 有没有可能使用了其他黑科技

- 之前觉得有黑科技，或者说实际上之后可以发展为 CodeAgent（就是整个 plan 和 tasks 都是 code 描述的，包括方法调用，状态码，任务复杂结构，try catch 容错等）
- 但目前看 manus 的模式不是，还是本地起 todo.md，里面是 task-》subtask 模式
- 不能排除其他黑科技


1. manus 不用 MCP 协议的原因

- 本质上 Manus 只使用了 3 个工具调用：vscode - python, Linux sandbox - computer use, chrome - browser use。并且开发人员否认了 MCP 的使用，hidecloud 也在群里表示完全不理解为什么要用 MCP。
- MCP 其实提供了一个更大范围的可调用 tool list，但是它没有解决排行问题和检索问题
- MCP 对于 Manus 模式的贡献可能会有 2 个，一个是更好的搜索源，一个是官方的长尾 rpa（例如操作美团或者 12306），除此之外没有什么帮助



## 技术特点与创新


Manus 具有多项技术特点，使其在 AI 代理领域脱颖而出：

1. 自主规划能力

   - Manus 能够独立思考和规划，确保任务的执行，这是其与之前工具的主要区别。在 GAIA 基准测试（General AI Assistant Benchmark）中，Manus 取得了最新的 SOTA（State-of-the-Art）成绩，这一测试旨在评估通用 AI 助手在现实世界中解决问题的能力。在复杂任务中实现 94%的自动完成率。

2. 上下文理解

    - Manus 能够从模糊或抽象的描述中准确识别用户需求。例如，用户只需描述视频内容，Manus 就能在平台上定位相应的视频链接。这种高效的匹配能力确保了更流畅的用户体验。支持 10 轮以上的长对话维护。

3. 多代理协作

    - Manus 采用多代理架构，类似于 Anthropic 的 Computer Use 功能，在独立的虚拟机中运行。这种架构使不同功能模块能够协同工作，处理复杂任务。

4. 工具集成

    - Manus 能够自动调用各种工具，如搜索、数据分析和代码生成，显著提高效率。这种集成能力使其能够处理各种复杂任务，从信息收集到内容创建，再到数据分析。支持自定义工具插件开发。

5. 安全隔离

    - 基于 gVisor 的沙箱环境，确保任务执行的安全性和稳定性。

6. 其他技术优势

   - 环境隔离的任务执行，确保安全性和稳定性

   - 模块化的 Agent 设计，支持灵活扩展

   - 智能化的任务调度机制，最大化资源利用



## 未来优化方向

- 任务依赖关系升级为 DAG (有向无环图) 结构，支持更复杂的任务流

- 引入自动化测试和质量控制，提高执行结果的可靠性

- 发展人机混合交互模式，结合人类洞察和 AI 效率


## 技术架构依赖

系统的强大能力得益于多层次的模型协作：

- 轻量级模型：负责意图识别，提供快速响应

- Deepseek-r1：专注于任务规划，把控全局策略

- Claude-3.7-sonnet：处理复杂的多模态任务，提供深度理解能力


## 应用场景扩展


| 场景类型   | 典型案例             | 输出形式                   |
|------------|----------------------|----------------------------|
| 旅行规划   | 日本深度游定制       | 交互式地图 + 预算表        |
| 金融分析   | 特斯拉股票多维分析   | 动态仪表盘 + 风险评估      |
| 教育支持   | 动量定理教学方案     | 互动式课件 + 实验模拟      |
| 商业决策   | 保险产品对比分析     | 可视化对比矩阵 + 建议书    |
| 市场研究   | 亚马逊市场情绪分析   | 季度趋势报告 + 预测模型    |


## 与传统 AI 助手的差异对比

优点：

- 端到端任务交付：不仅提供建议，还能直接执行任务并交付结果

- 任务分解能力：能够将复杂任务分解为可管理的步骤

- 工具使用能力：能够调用和使用各种工具完成任务

- 动态环境适应能力：能够根据任务需求调整执行策略

- 长期记忆保持：能够记住用户偏好和历史交互，提供个性化体验

- 结果导向：注重交付完整的任务结果，而非仅提供信息

缺点：

- 单次交互模式：传统 AI 主要停留在 "对话" 层面

- 静态响应机制：缺乏自主执行能力

- 无状态设计：每次对话独立，缺乏连续性


# openManus



继 deepseek 之后，武汉一个开发 monica 的团队又开发了 manus，号称是全球第一个通用的 agent！各路自媒体企图复刻下一个 deepseek，疯狂报道！

然而 manus 发布后不久，metaGPT 团队 5 个工程师号称耗时 3 小时就搞定了一个 demo 版本的 manus，取名 openManus，才几天时间就收获了 34.4K 的 start，又火出圈了！现在研究一下 openManus 的核心原理！


## 为什么要 agent

- 目前的 LLM 只能做决策，无法落地实施，所以还需要外部的 tool 具体干活

- 目前的 LLM 虽然已经有各种 COT，但纯粹依靠 LLM 自己完成整个链条是不行的，还是需要人为介入做 plan、action、review 等工作

所以 agent 诞生了！不管是 deep search、deep research、manus 等，核心思路都是一样的：plan-> action-> review-> action-> review...... 如此循环下去，直到触发结束的条件！大概的流程如下：


<img src="./images/open_manus01.png" style="margin-left: 0px" width="800px">


具体到 openManus，核心的流程是这样的：用户输入 prompt 后，有专门的 agent 调用 LLM 针对 prompt 做任务拆分，把复杂的问题拆解成一个个细分的、逻辑连贯的小问题，然后对于这些小问题，挨个调用 tool box 的工具执行，最后返回结果给用户！

<img src="./images/open_manus02.png" style="margin-left: 0px" width="800px">



这类通用 agent 最核心的竞争力就两点了：

- plan 是否准确：这个主要看底层 LLM 的能力，对 prompt 做命名实体识别和意图识别！
- tool box 的工具是否丰富：用户的需求是多样的，tool 是否足够满足用户需求？


## openManus 的目录结构

4 个文件夹，分别是 agent、flow、prompt、tool，只看名字就知道这个模块的功能了

<img src="./images/open_manus03.png" style="margin-left: 0px" width="300px">


整个程序入口肯定是各种 agent 啦！各大 agent 之间的关系如下：

<img src="./images/open_manus04.png" style="margin-left: 0px" width="600px">


（1）agent 核心的功能之一不就是 plan 么，openManus 的 prompt 是这么干的：promt 中就直接说明了是 expert plan agent，需要生成可执行的 plan！

```python
PLANNING_SYSTEM_PROMPT = """
You are an expert Planning Agent tasked with solving problems efficiently through structured plans.
Your job is:
1. Analyze requests to understand the task scope
2. Create a clear, actionable plan that makes meaningful progress with the `planning` tool
3. Execute steps using available tools as needed
4. Track progress and adapt plans when necessary
5. Use `finish` to conclude immediately when the task is complete


Available tools will vary by task but may include:
- `planning`: Create, update, and track plans (commands: create, update, mark_step, etc.)
- `finish`: End the task when complete
Break tasks into logical steps with clear outcomes. Avoid excessive detail or sub-steps.
Think about dependencies and verification methods.
Know when to conclude - don't continue thinking once objectives are met.
"""

NEXT_STEP_PROMPT = """
Based on the current state, what's your next action?
Choose the most efficient path forward:
1. Is the plan sufficient, or does it need refinement?
2. Can you execute the next step immediately?
3. Is the task complete? If so, use `finish` right away.

Be concise in your reasoning, then select the appropriate tool or action.
"""
```

　　prompt 有了，接着就是让 LLM 对 prompt 生成 plan 了，在 agent/planning.py 文件中：

```python
async def create_initial_plan(self, request: str) -> None:
        """Create an initial plan based on the request."""
        logger.info(f"Creating initial plan with ID: {self.active_plan_id}")

        messages = [
            Message.user_message(
                f"Analyze the request and create a plan with ID {self.active_plan_id}: {request}"
            )
        ]
        self.memory.add_messages(messages)
        response = await self.llm.ask_tool(
            messages=messages,
            system_msgs=[Message.system_message(self.system_prompt)],
            tools=self.available_tools.to_params(),
            tool_choice=ToolChoice.AUTO,
        )
        assistant_msg = Message.from_tool_calls(
            content=response.content, tool_calls=response.tool_calls
        )

        self.memory.add_message(assistant_msg)

        plan_created = False
        for tool_call in response.tool_calls:
            if tool_call.function.name == "planning":
                result = await self.execute_tool(tool_call)
                logger.info(
                    f"Executed tool {tool_call.function.name} with result: {result}"
                )

                # Add tool response to memory
                tool_msg = Message.tool_message(
                    content=result,
                    tool_call_id=tool_call.id,
                    name=tool_call.function.name,
                )
                self.memory.add_message(tool_msg)
                plan_created = True
                break

        if not plan_created:
            logger.warning("No plan created from initial request")
            tool_msg = Message.assistant_message(
                "Error: Parameter `plan_id` is required for command: create"
            )
            self.memory.add_message(tool_msg)
```

　　plan 生成后，就是 think 和 act 的循环啦！同理，这部分实现代码在 agent/toolcall.py 中，如下：think 的功能是让 LLM 选择干活的工具，act 负责调用具体的工具执行

```python
async def think(self) -> bool:
        """Process current state and decide next actions using tools"""
        if self.next_step_prompt:
            user_msg = Message.user_message(self.next_step_prompt)
            self.messages += [user_msg]

        # Get response with tool options：让LLM选择使用哪种工具干活
        response = await self.llm.ask_tool(
            messages=self.messages,
            system_msgs=[Message.system_message(self.system_prompt)]
            if self.system_prompt
            else None,
            tools=self.available_tools.to_params(),
            tool_choice=self.tool_choices,
        )
        self.tool_calls = response.tool_calls

        # Log response info
        logger.info(f"✨ {self.name}'s thoughts: {response.content}")
        logger.info(
            f"🛠️ {self.name} selected {len(response.tool_calls) if response.tool_calls else 0} tools to use"
        )
        if response.tool_calls:
            logger.info(
                f"🧰 Tools being prepared: {[call.function.name for call in response.tool_calls]}"
            )

        try:
            # Handle different tool_choices modes
            if self.tool_choices == ToolChoice.NONE:
                if response.tool_calls:
                    logger.warning(
                        f"🤔 Hmm, {self.name} tried to use tools when they weren't available!"
                    )
                if response.content:
                    self.memory.add_message(Message.assistant_message(response.content))
                    return True
                return False

            # Create and add assistant message
            assistant_msg = (
                Message.from_tool_calls(
                    content=response.content, tool_calls=self.tool_calls
                )
                if self.tool_calls
                else Message.assistant_message(response.content)
            )
            self.memory.add_message(assistant_msg)

            if self.tool_choices == ToolChoice.REQUIRED and not self.tool_calls:
                return True  # Will be handled in act()

            # For 'auto' mode, continue with content if no commands but content exists
            if self.tool_choices == ToolChoice.AUTO and not self.tool_calls:
                return bool(response.content)

            return bool(self.tool_calls)
        except Exception as e:
            logger.error(f"🚨 Oops! The {self.name}'s thinking process hit a snag: {e}")
            self.memory.add_message(
                Message.assistant_message(
                    f"Error encountered while processing: {str(e)}"
                )
            )
            return False

    async def act(self) -> str:
        """Execute tool calls and handle their results"""
        if not self.tool_calls:
            if self.tool_choices == ToolChoice.REQUIRED:
                raise ValueError(TOOL_CALL_REQUIRED)

            # Return last message content if no tool calls
            return self.messages[-1].content or "No content or commands to execute"

        results = []
        for command in self.tool_calls:
            result = await self.execute_tool(command)#调用具体的工具干活

            if self.max_observe:
                result = result[: self.max_observe]

            logger.info(
                f"🎯 Tool '{command.function.name}' completed its mission! Result: {result}"
            )

            # Add tool response to memory
            tool_msg = Message.tool_message(
                content=result, tool_call_id=command.id, name=command.function.name
            )
            self.memory.add_message(tool_msg)
            results.append(result)

        return "\n\n".join(results)
```

　　think 和 act 是循环执行的，直到满足停止条件，这部分功能在 agent/base.py 实现的：

```python
async def run(self, request: Optional[str] = None) -> str:
        """Execute the agent's main loop asynchronously.

        Args:
            request: Optional initial user request to process.

        Returns:
            A string summarizing the execution results.

        Raises:
            RuntimeError: If the agent is not in IDLE state at start.
        """
        if self.state != AgentState.IDLE:
            raise RuntimeError(f"Cannot run agent from state: {self.state}")

        if request:
            self.update_memory("user", request)

        results: List[str] = []
        async with self.state_context(AgentState.RUNNING):
            while ( # 循环停止的条件：达到最大步数，或agent的状态已经是完成的了
                self.current_step < self.max_steps and self.state != AgentState.FINISHED
            ):
                self.current_step += 1
                logger.info(f"Executing step {self.current_step}/{self.max_steps}")
                step_result = await self.step()

                # Check for stuck state
                if self.is_stuck():
                    self.handle_stuck_state()

                results.append(f"Step {self.current_step}: {step_result}")

            if self.current_step >= self.max_steps:
                self.current_step = 0
                self.state = AgentState.IDLE
                results.append(f"Terminated: Reached max steps ({self.max_steps})")

        return "\n".join(results) if results else "No steps executed"
```

　　既然是 while 循环迭代，那每次迭代又有啥不一样的了？举个例子：查找 AI 最新的新闻，并保存到文件中。第一次 think，调用 LLM 的时候输入用户的 prompt 和相应的人设、能使用的 tool，让 LLM 自己选择一个合适的 tool，并输出到 response 中！这里的 LLM 选择了 google search 去查找新闻，并提供了 google search 的 query！


<img src="./images/open_manus05.png" style="margin-left: 0px" width="800px">



 　　第二次 think，给 LLM 输入的 prompt 带上了第一轮的 prompt 和 response，类似多轮对话，把多个 context 收集到一起作为这次的最新的 prompt，让 LLM 继续输出结果，也就是第三次的 action 是啥！


<img src="./images/open_manus06.png" style="margin-left: 0px" width="800px">


 　　第三次 think：同样包含前面两次的 promt！但这次 LLM 反馈已经不需要调用任何工具了，所以这个 query 至此已经完全结束！

<img src="./images/open_manus07.png" style="margin-left: 0px" width="800px">


 　　整个流程简单！另外，用户也可以添加自己的 tool，只要符合 MCP 协议就行！



## openManus 的设计思路

从外部来看，Manus（以及复刻的 OpenManus）本质上是一个多智能体系统（Multi-Agent System）。不同于单一大模型那种一次性 "大而全" 的回答方式，多智能体系统通过 "规划—执行—反馈" 的循环，逐步解决复杂的真实世界问题。在 OpenManus 的设计中，最核心的思路可以概括为以下几点：



<img src="./images/open_manus08.png" style="margin-left: 0px" width="800px">



### 极简可插拔框架

OpenManus 的核心设计是构建一个非常精简的 Agent 框架，强调模块化和可扩展性。它通过可插拔的工具（Tools）和提示词（Prompt）的组合来定义 Agent 的功能和行为，降低了开发和定制 Agent 的门槛。

- Prompt 决定 Agent 的行为逻辑和思考方式
- Tools 则提供行动能力（如计算机操作、代码执行、搜索等）

通过对 Prompt 和 Tools 的自由组合，就能快速 "拼装" 出新的 Agent，赋予其处理不同类型任务的能力。

### 工具驱动的 ReAct Agent

OpenManus 基于 ReAct（Reason + Act）模式，并以工具为核心驱动 Agent 的行动。Prompt 引导 Agent 的推理和逻辑，而 Tools 则赋予 Agent 行动能力。ToolCall Agent 的引入，进一步提升了工具使用的效率和规范性。

### 规划能力处理复杂任务

OpenManus 延续了 Manus 的多智能体规划优势，将 PlanningTool 用于对用户需求进行高层规划。这种 "先规划，后执行" 的思路在复杂、长链任务上效果更佳。PlanningTool 将复杂的用户需求分解为线性的子任务计划，这种规划能力是处理现实世界复杂问题的关键。过去的研究表明，在相同模型能力下，如果缺乏系统的分解和规划，许多真实问题的成功率会大打折扣；而加入规划后，成功率会有显著提升。

### 动态 Agent 分配与工具调度

当一个任务拆解出若干子任务后，系统会根据子任务类型，动态将其分配给预先定义或适配的 Agent（有各自的工具集和能力倾向）。这种 **"临时分配 + 工具协作"** 的机制，可以最大化利用多模型、多工具的组合优势，提高应对不同问题场景的灵活度。Agent 预先装备了不同的工具集以应对不同类型的任务，提高了系统的灵活性和效率。



## 工作流程与执行路径

OpenManus 的运行流程可以清晰概括为 "规划 → 分配 → 执行"，具体步骤如下：


<img src="./images/open_manus09.png" style="margin-left: 0px" width="800px">


### 用户需求输入

用户在前端或命令行中输入复杂的需求，例如 "写一段代码完成某种功能，并自动部署到服务器上"。

### PlanningTool 规划

系统先调用 PlanningTool，对需求进行分析与分解，形成一个线性结构的计划或任务序列。比如，会将需求拆解为：

- 分析需求与环境

- 编写初始代码

- 测试并修复错误

- 部署并验证结果

这些子任务被记录在一个 plan 或类似结构中。

### 任务分配与执行

如果任务中涉及大规模数据分析或机器学习流程，可能会调用一个具备 Data Interpreter 能力的 Agent；

若任务需要复杂的代码修复或文件管理，则会调用另一个能够使用 ComputerUse 工具的 Agent；

系统按照顺序从计划中依次取出子任务；

根据任务关键字或意图判定，分配给最合适的 Agent。目前 Agent 分配主要基于正则匹配，未来考虑使用 LLM 实现更智能的任务分配。

每个 Agent 都会采用 ReAct 循环（Reason + Act）与 Tools 进行交互，以完成自己所负责的子任务。

### 结果汇总与状态更新

当某个子任务执行完毕后，系统会将执行结果、关键上下文信息进行必要的 "总结与压缩"（以避免不断增加的冗长 Memory），然后存入当前的 "Plan 内存" 或全局可访问的共享内存。

如果任务完成顺利，进入下一子任务；

若出现执行失败或结果异常，系统可进行自动调试或重新规划，视设计实现程度而定。

### 整体产出

当所有子任务执行完毕，系统对整体结果进行汇总并返回给用户，或完成如网页部署、自动执行脚本等操作。

在这个过程中，多 Agent + 工具的结构会在复杂需求上展现明显的优势，尤其当需要长链思考、结合搜索或外部工具时，能够更好地完成通用大模型难以一次性解决的工作。


## 技术架构剖析

<img src="./images/open_manus10.png" style="margin-left: 0px" width="800px">


### 工程结构概览


项目依赖相对简单，主要包括一些用于数据验证（pydantic）、AI 服务调用（openai）、浏览器控制（playwright、browsergym、browser-use）和一些基础工具库：

- pydantic：数据验证和设置管理

- openai：OpenAI API 的客户端库

- browser-use：构建能使用网络浏览器的 AI 代理框架

- browsergym：训练 AI 使用网络浏览器的环境

- playwright：浏览器自动化库

- googlesearch-python：无需 API 密钥进行搜索的库

这样的结构设计使得 OpenManus 在提供强大功能的同时保持了极高的可维护性和可扩展性。



### 核心系统组件

OpenManus 的架构由四个主要模块构成：

#### 核心多智能体框架（Agent）

Agent 模块采用清晰的继承层次，自底向上逐步增强功能：

示例代码（Manus 实现）：

```python
class Manus(ToolCallAgent):
"""
A versatile general-purpose agent that uses planning to solve various tasks.
"""
name: str = "Manus"
description: str = "A versatile agent that can solve various tasks using multiple tools"

system_prompt: str = SYSTEM_PROMPT
next_step_prompt: str = NEXT_STEP_PROMPT

# Add general-purpose tools to the tool collection
available_tools: ToolCollection = Field(
default_factory=lambda: ToolCollection(
PythonExecute(), GoogleSearch(), BrowserUseTool(), FileSaver(), Terminate()
)
)
```

- BaseAgent：定义了智能体的基础属性（name、memory、system_prompt）和基本行为（执行逻辑、状态检查）。

- ReActAgent：实现了经典的 "Reasoning + Acting" 模式，先思考后行动，每一步执行都分为 think 和 act 两个阶段。

- ToolCallAgent：在 ReAct 基础上进一步细化，使 think 阶段专注于工具选择，act 阶段负责执行所选工具。

- Manus：继承 ToolCallAgent，主要通过定制 system_prompt 和 available_tools 来赋予不同能力。


#### Tools（工具层）

工具模块是 OpenManus 的行动能力基础，各类工具均继承自 BaseTool：

其中，planning.py 实现了 Manus 著名的计划功能，用 Markdown 格式管理任务计划并跟踪执行进度。

- ComputerUse：命令行和计算机操作

- BrowserUse：网络浏览和交互

- PythonExecute：执行 Python 代码

- GoogleSearch：网络搜索

- FileSaver：文件读写

- PlanningTool：任务规划与追踪


#### Prompt（提示词模块）

Prompt 模块包含了各种 Agent 使用的指令模板，例如 Planning 的系统提示：


```python

PLANNING_SYSTEM_PROMPT = """
You are an expert Planning Agent tasked with solving complex problems by creating and managing structured plans.
Your job is:
1. Analyze requests to understand the task scope
2. Create clear, actionable plans with the `planning` tool
3. Execute steps using available tools as needed
4. Track progress and adapt plans dynamically
5. Use `finish` to conclude when the task is complete

Available tools will vary by task but may include:
- `planning`: Create, update, and track plans (commands: create, update, mark_step, etc.)
- `finish`: End the task when complete

Break tasks into logical, sequential steps. Think about dependencies and verification methods.
"""
```

而 Manus 的系统提示则更加简洁：

```python
SYSTEM_PROMPT = "You are OpenManus, an all-capable AI assistant, aimed at solving any task presented by the user. 
You have various tools at your disposal that you can call upon to efficiently complete complex requests. 
Whether it's programming, information retrieval, file processing, or web browsing, you can handle it all."
```

#### Flow（执行流程模块）

Flow 模块负责任务的高层编排和执行流程管理：

PlanningFlow 的执行流程：

每步执行前，系统会生成上下文丰富的提示：

```python
step_prompt = f"""
CURRENT PLAN STATUS:
{plan_status}

YOUR CURRENT TASK:
You are now working on step {self.current_step_index}: "{step_text}"

Please execute this step using the appropriate tools. When you're done, provide a summary of what you accomplished.
"""
```

BaseFlow：抽象基类，定义了 Agent 管理和执行接口

PlanningFlow：实现基于规划的执行策略

创建初始计划（_create_initial_plan）

按计划步骤调用适当的 Agent

跟踪计划执行状态并动态调整


### 系统运行机制

#### 基础版本（Manus）

- 用户输入需求，调用 Manus agent 的 run 函数

- run 函数循环执行 step 操作（来自 ReActAgent）

- 每个 step 包含 think（选工具）和 act（执行工具）两个环节

- 直接使用基础工具集（Python 执行、搜索、浏览器、文件保存等）

#### 高级版本（PlanningFlow）

- 使用 PlanningTool 对需求进行整体规划

- 针对每个子任务动态生成适合的上下文和指令

- 调用 Manus agent 执行各个子任务

- 维护计划状态和执行进度

值得注意的是，在当前版本中，虽然 PlanningFlow 具备多智能体调度的能力，但实际上只有单一的 Manus 智能体在执行任务。未来版本可引入更多专业化的 Agent 以充分发挥多智能体协作的优势。


### Memory 管理与 Agent 分配

与前文描述一致，OpenManus 实现了简单但有效的记忆管理和 Agent 分配机制：

- Memory 管理：每个子任务执行后进行总结压缩，避免上下文过长

- Agent 分配：当前主要基于正则匹配和规则，后续可考虑 LLM 辅助分配



# owl


在 AI 领域，开源项目正逐渐成为推动技术发展的重要力量。OWL Agent，一个由 CAMEL-AI 团队推出的开源 AI 智能体项目，不仅完全复刻了 Manus 的核心功能，还在灵活性和开源生态上实现了超越。深入了解 OWL Agent 如何帮助你零成本打造全能的开源 AI 打工人。



## OWL 简介


OWL 的多智能体协作机制通过分层架构和模块化设计实现高效协作。它的核心组件包括 BaseAgent、ChatAgent、RolePlaying、Workforce 以及 Task 相关 Agent 等，这些组件各司其职，共同完成任务分解、角色分配和任务执行等功能。


<img src="./images/owl_architecture.png" style="margin-left: 0px" width="800px">



## 核心架构

OWL 的多智能体协作机制主要基于以下几个核心组件：

- BaseAgent：所有智能体的基类，定义了基本的 reset（）和 step（）接口
- ChatAgent：基础的对话智能体，负责管理对话和消息处理
- RolePlaying：实现两个智能体之间的角色扮演对话
- Workforce：实现多个工作节点（agents）协同工作的系统
- Task 相关 Agent：包括 TaskSpecifyAgent、TaskPlannerAgent、TaskCreationAgent 等，负责任务的分解、规划和创建
- RoleAssignmentAgent：负责根据任务分配合适的角色

## 架构特点

- 分层架构：通过层次化设计，提升系统的可扩展性和灵活性。
- 任务分解与优先级调整：通过 TaskPlannerAgent 和 TaskPrioritizationAgent 实现复杂任务的分解与优先级动态调整。
- 协作模式：支持多样化的协作方式，包括角色扮演和工作节点协同。
- 记忆管理：利用 ChatHistoryMemory 记录并管理对话历史。
- 工具与 API 集成：支持外部工具和 API 的扩展能力。

这种设计使 OWL 能够高效处理复杂任务，动态调整任务角色分配，提升多智能体间的协作效率，同时具备自适应学习和优化能力，满足多样化的应用需求。

## 核心功能

- 在线搜索：使用维基百科、谷歌搜索等，进行实时信息检索
- 多模态处理：支持互联网或本地视频、图片、语音处理
- 浏览器操作：借助 Playwright 框架开发浏览器模拟交互，支持页面滚动、点击、输入、下载、历史回退等功能
- 文件解析：word、excel、PDF、PowerPoint 信息提取，内容转文文本/Markdown
- 代码执行：编写 python 代码，并使用解释器运行

## 核心工作流

OWL 将 Manus 的核心工作流拆解为以下六步：

- 启动 Ubuntu 容器，为 Agent 远程工作准备环境。
- 知识召回，快速调用已学习的内容。
- 连接数据源，覆盖数据库、网盘、云存储等。
- 数据挂载到 Ubuntu，为 Agent 提供数据支持。
- 自动生成 todo.md，规划任务并创建待办清单。
- 使用 Ubuntu 工具链和外接工具执行全流程任务。

## Ubuntu Toolkit

为了实现 Agent 的远程操作，OWL 配备了强大的 Ubuntu Toolkit，支持以下功能：

- 终端命令执行，满足运维和部署需求。
- 文件解析，支持 PDF 转 Markdown、网页爬取等。
- 自动生成报告、代码和文档，直接交付成果。
- 浏览器操作，支持滚动、点击、输入等交互。

## Memory Toolkit

与 Manus 类似，OWL 也具备记忆功能，能够实时存储新知识，并在任务中召回过往经验。这使得 OWL 在处理类似任务时更加高效。

## CRAB+OWL：跨平台掌控力

在 Manus 爆火之前，CAMEL-AI 已经开发了 CRAB——一套强大的跨平台操作系统通用智能体。CRAB 不仅能操控 Ubuntu 容器，还能直接控制手机和电脑中的任何应用。未来，CRAB 技术将融入 OWL，实现跨平台、多设备、全场景的远程操作。

在 AI 领域，开源的力量是无穷的。OWL 项目不仅在 0 天内复刻了 Manus 的核心功能，还通过开源模式吸引了全球开发者的参与。它不仅性能卓越，还具备高度的灵活性和扩展性。

## OWL 和 openmanus 功能对比



| 维度   | OWL                                     | OpenManus             |
|--------|----------------------------------------|-----------------------|
| 执行环境 | Docker 容器 + 原生系统穿透             | 本地沙箱环境           |
| 任务复杂度 | 支持多设备联动任务                     | 单设备线性任务         |
| 记忆系统 | 增量式知识图谱（支持版本回溯）          | 临时记忆池（任务级隔离） |
| 资源消耗 | 单任务平均 8 万 tokens                 | 单任务峰值 24 万 tokens |
| 扩展性 | 插件市场 + 自定义工具链                 | 固定模块组合           |



OWL Agent 作为一个开源 AI 智能体项目，不仅在性能上达到了行业领先水平，还在成本和灵活性上具有显著优势。它为开发者和用户提供了一个零成本、高性能的 AI 工具，能够满足多种应用场景的需求。



# agent 发展史


## 1.裸大模型调用

<img src="./images/agent01.png" style="margin-left: 0px" width="800px">



## 2.最简单的智能体：简易 Chatbot


- 在裸大模型调用上进行了简易的封装，变成了对话机制的 chatbot
- 要注意的是每一轮对话，都会包括 系统提示词 + 历史对话 + 最新一轮用户输入


<img src="./images/agent02.png" style="margin-left: 0px" width="800px">


## 3.智能体概念初期（Langchain）

- Langchain 是一个非常古老的智能体项目
- 主要提出了智能体的概念和组成部分，对后世影响巨大
- 设计时概念：
  - 智能体 Agent。表示了一个可能包含 AI 步骤，能够自动完成多步任务的程序。Agent 由以下部分组成。
  - 步骤/链条 Chain。表示一个有输入有输出，会进行处理的步骤。
    - 常见的 Chain 是 LLMChain，也就是大模型步骤。
    - 实际上也可以包括任何其他形式的处理。
  - 路由 Router。用于判断接下来该进行哪个 Chain。
    - 可能通过某些数值或者条件来进行判断。
    - 但实际上 LLMRouter 也很常见，也就是你问大模型接下来是应该走哪个 Chain。
  - 工具 Tool。类似于搜索，计算器，日期这样的工具调用。与 Chain 的主要区别在于，tool 是在 Chain 上的一次调用还会返回 Chain。
- 运行时概念：context 上下文，status 状态。

【金融场景：搜索+知识库 rag】

<img src="./images/agent03.png" style="margin-left: 0px" width="800px">


## 4.多智能体 Multi-agent


- 大致可以理解成多个 Agent 进程/线程会并行工作，相互之间通过某些机制进行沟通（例如消息队列）
- 典型案例：metagpt 的多角色协同（产品、后端、前端、测试），斯坦福小镇
- 不出现并行工作的，不是 Multi-agent；coze 上所谓的“Multi-agent”就是典型的错误概念，因为它只是不同的 agent 之间串行流转。

## 5.长任务智能体


- 通常需要较长的步骤或者较多的时间才能完成，需要进行 agentflow 编排。
- Copilot 类。
  - 希望有人工进行干预，有可能允许人工修改参数，选择参考资料，甚至决定路由。
  - 典型：Flowith（oracle 模式）
- Agentic 类。
  - 追求更高的自动化程度，极少需要人工干预。
  - 典型：autogpt，Manus，metagpt，gemini deep research


【autogpt】

<img src="./images/agent04.png" style="margin-left: 0px" width="800px">



## 6.短任务智能体

- 通常追求的是更快的响应时间，因为人类对这类场景的响应时间有要求。
  - 虚拟人
  - AI 游戏
  - 硬件相关，例如：智能家居、车载、智能音箱
