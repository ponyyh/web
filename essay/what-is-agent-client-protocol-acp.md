---
title: 什么是智能体客户端协议（ACP）？——为什么说它是 AI 编程时代的“LSP 时刻”
slug: what-is-agent-client-protocol-acp
category: 产品与 AI
date: 2026-12-05
summary: 拆解由 Zed 发起、与 JetBrains 联合推进的智能体客户端协议（ACP）：它如何用双向 JSON-RPC 解耦编辑器与 AI 编程智能体、终结 N×M 生态割裂，并理清 ACP 与 MCP、A2A、AG-UI 四层协议的真实分工。
status: published
---

# 什么是智能体客户端协议（ACP）？——为什么说它是 AI 编程时代的“LSP 时刻”

过去两年做开发，很多人都体会过一种很别扭的割裂感：

你本来在 JetBrains 里用着无比顺手的重构和调试工具，或者把 Neovim、Zed 的键位调教成了肌肉记忆；但某天一家厂商发布了极强的 AI 编程能力，想完整用上它，你却被迫下载一个从 VS Code 分叉出来的独立 AI IDE，重新配一遍主题、插件和快捷键。等过两个月另一家出了更强的终端 Agent，你又得在 IDE 和黑漆漆的命令行窗口之间来回切屏，一边看终端吐出的修改记录，一边切回编辑器核对代码 Diff。

工具越来越多，开发者反而越来越失去“选择权”。

正是在这种生态割裂的背景下，**智能体客户端协议（Agent Client Protocol，简称 ACP）** 走了出来。如果你写过几年代码，理解它其实只需要一个极其精准的类比：**十年前微软推出的 LSP（语言服务器协议）解耦了“编辑器”和“编程语言”；今天，ACP 正在把“编辑器/客户端”和“AI 编程智能体”彻底解耦。**

这篇文章从原理、痛点和生态格局出发，把「ACP 是什么」「为什么必须要有它」以及「它和 MCP、A2A、AG-UI 到底怎么分工」一次讲清楚。

---

## 一、智能体客户端协议（ACP）到底是什么？

简单一句话：**ACP 是一套开放的双向通信标准，用来规范代码编辑器（或桌面客户端）与 AI 编程智能体（Coding Agent）之间如何对话、如何流式展示思考过程、如何修改代码以及如何申请执行权限。**

这个协议最早由高性能编辑器 **Zed** 团队在 2025 年中提出，随后 **JetBrains** 深度加入共同演进与治理，并在 `agentclientprotocol.com` 上联合维护开放规范、多语言 SDK（Rust、TypeScript、Python、Java、Kotlin）以及集中式的 **ACP Registry**。

> **顺手澄清一个常见的缩写混淆**：行业里曾出现过另一个同样简称为 ACP 的协议——IBM 提出的 *Agent Communication Protocol*（面向多智能体间通信），但后者已经正式并入 Linux 基金会下由 Google 主导的 **A2A（Agent-to-Agent）** 生态。如今在 AI 编程、编辑器和客户端语境下提到的 **ACP**，统一指的都是 **Agent Client Protocol（智能体客户端协议）**。

如果把 ACP 的技术骨架拆开看，它其实非常克制、干净，完全是老派系统工程师喜欢的风格：

1. **清晰的 Client–Agent 角色边界**  
   - **客户端（Client）**：就是你面前打开的编辑器或宿主软件（如 Zed、IntelliJ IDEA / PyCharm 等 JetBrains 全家桶、VS Code、Neovim、Emacs，甚至 Obsidian 等工具）。它负责界面渲染、多文件可视化 Diff 审阅、提供编辑器上下文，并充当**安全守门人**；
   - **智能体（Agent）**：就是背后真正干活的 AI 运行时（如 Gemini CLI、GitHub Copilot CLI、JetBrains Junie、Cline、Goose、Kimi CLI、MiniMax Code、GLM Agent，以及通过适配器接入的 Claude Code、Codex CLI 等）。它专心做代码推理、规划和工具调度。
2. **基于 JSON-RPC 2.0 的双向通信**  
   - 在本地开发时，编辑器按需把 Agent 当作一个子进程拉起，双方直接通过标准输入输出（`stdio`）收发按行分隔的 JSON-RPC 消息，零额外端口负担；面向云端或远程开发机时，协议同样可以平滑过渡到 HTTP 或 WebSocket。
   - 关键在于**双向性**：不只是客户端给 Agent 发 Prompt，Agent 也可以实时流式回传思考过程、计划步骤和文件修改建议，甚至在准备改写敏感文件或执行高危终端命令时，反向向编辑器发起**权限确认请求**，由编辑器弹出原生的审核交互让开发者拍板。
3. **标准化的会话生命周期与 MCP 联动**  
   - 一次完整的 ACP 协作会经历清晰的阶段：`initialize`（握手协商协议版本与双方能力，如文件系统、终端、模型切换能力）→ `session/new` 或 `session/load`（创建新会话或回放历史上下文）→ 多轮 Prompt 执行与权限回调。
   - 更妙的一点在于它与 **MCP（模型上下文协议）** 的天然互补：当你在编辑器里配好了一套自己常用的 MCP Server（比如数据库、GitHub、公司内部文档接口），编辑器在启动 ACP 会话时，可以把这份 MCP 配置直接注入给背后任意一个支持 ACP 的 Agent。**工具环境从此跟着用户和编辑器走，而不再绑定死在某一个 Agent 身上。**

---

## 二、为什么必须要有智能体客户端协议？它解决了哪四个死结

把视野拉高一层，从技术演进和产品生态的角度看，ACP 绝不是“又多造了一套标准”，而是精准拆掉了当前 AI 编程生态里的四堵高墙。

### 1. 终结 $N \times M$ 的集成泥潭

在 LSP 诞生之前，世界上有 $N$ 款编辑器和 $M$ 门编程语言，想让每款编辑器都支持每门语言的自动补全和跳转定义，整个行业就得重复写 $N \times M$ 套插件。

2025 年前后的 AI 编程领域几乎把这段历史原封不动重演了一遍：一边是 Zed、JetBrains、VS Code、Neovim、Emacs 等十几种客户端，另一边是层出不穷的几十家模型官方 CLI 和开源 Coding Agent。没有统一协议，每一家 Agent 想进驻每一款 IDE，都得各自维护一套私有扩展，不仅适配成本高到爆炸，版本一升级就互相报错。

有了 ACP 之后，**$N \times M$ 瞬间坍缩为 $N + M$**：编辑器只需实现一次 ACP Client，Agent 只需实现一次 ACP Server，两边立刻打通。配合 Zed 与 JetBrains 联合维护的 **ACP Registry**，现在在 JetBrains 的 AI Chat 面板里点一下“Install From ACP Registry”，就能像装普通插件一样把外部 Agent 一键请进自己的 IDE，连手工折腾配置文件的门槛都省掉了。

### 2. 把“选择编辑器”的自由还给开发者

前一阵子聊过我为什么喜欢 Pi 这类极简终端，但不可否认，在大型多模块工程里，专业 IDE 的价值依然无可替代——比如 JetBrains 积累了二十年的静态分析与重构能力、Zed 的原生 GPU 渲染速度、或者老开发刻在手指里的 Neovim 键位。

过去，AI 厂商为了把体验做封闭，总喜欢把自家模型和私有编辑器捆绑在一起卖，逼着开发者为了“用上最新 Agent”而放弃自己最顺手的编码环境。

ACP 彻底打破了这种绑架：**编辑器只管把编码和审阅体验做到极致，背后的 Agent 变成可热插拔的引擎。** 你可以上午在 JetBrains 里挂着 Claude Agent 或 Junie 做大模块重构，下午在同一窗口里切到 Gemini CLI 或国产 Kimi / MiniMax / GLM 的 Agent 跑批量单测，全程不用换壳、不用重新适应快捷键。

### 3. 补齐“纯命令行 Agent”与“可视化工程审阅”之间的最后一块拼图

很多朋友会问：既然终端里的 Coding Agent 已经能直接读写文件和跑 `bash`，为什么还要大费周章让编辑器通过 ACP 来接管它？

真正写过大项目的人都懂中间的落差：
- **未保存的编辑器状态**：你刚在编辑器里顺手改了半个函数、还没按 `Cmd+S` 存盘，纯外部 CLI 看到的其实是磁盘上的旧文件，而通过 ACP 接入的编辑器可以把真实的内存缓冲区和语法诊断信息第一时间同步给 Agent；
- **多文件 Diff 与精准回滚**：Agent 一口气改了八个文件，在终端里上下翻纯文本 `git diff` 远不如在 IDE 原生界面里逐块高亮审查、按行接收或拒收来得直观；
- **统一的安全护栏**：由客户端统一承接权限审批与审计日志，比让每个 Agent 自己各写一套五花八门的终端确认提示可靠得多。

ACP 相当于在“极简轻快的 CLI 智能体内核”和“体验丰富的专业编辑器外壳”之间架起了一座标准化桥梁。

### 4. 让 AI 创业团队停止重复造“VS Code Fork”轮子

从产品与商业视角看，这一点其实最深远。前两年只要哪家团队想做 AI 编程产品，第一反应往往是先 Fork 一份 VS Code，花大半精力去维护编辑器内核、修同步冲突、画侧边栏 UI，真正留给 Agent 核心算法和上下文工程的精力反而被摊薄了。

有了 ACP，新团队完全不需要自己从头造壳——只要专心把 Agent 的规划能力、工具编排和成本效率打磨好，暴露一个标准的 ACP 接口并上架 Registry，发布第一天就能直接触达所有主流编辑器的存量专业开发者。**市场竞争从此回归智能体能力本身，而不是比谁的套壳 UI 更花哨。**

---

## 三、一张全局视角看懂：ACP、MCP、A2A、AG-UI 的四层分工

这两年 AI 领域的协议名词满天飞，很多产品经理和研发容易把 **ACP、MCP、A2A、AG-UI** 混为一谈，甚至以为它们在互相打架。

其实把一个现代 AI 应用拆开，你会发现这四套协议站在完全不同的边界上，**不是竞争关系，而是上下游拼图**：

- **向下连工具与数据 → MCP（Model Context Protocol）**：相当于 Agent 的 **USB-C 接口**。解决的是 Agent 怎么用统一方式读取数据库、调用 GitHub API、访问本地文件或外部 SaaS；
- **向上连专业编辑器 → ACP（Agent Client Protocol）**：相当于 AI 编程时代的 **LSP**。解决的是本地或远程 Coding Agent 怎么无缝嵌入 Zed、JetBrains、VS Code、Neovim 等开发者客户端，实现流式渲染、Diff 审阅与权限托管；
- **横向连其他智能体 → A2A（Agent-to-Agent Protocol）**：相当于独立智能体之间的 **电话网与名片簿**。解决的是不同框架、不同团队甚至不同公司开发的 Agent 如何通过 Agent Card 互相发现、委派任务和同步长任务状态；
- **面向通用 Web/App 前端 → AG-UI（Agent-User Interface）**：解决的是自研 AI 应用后端（如多步工作流或图编排引擎）如何把运行态、工具进度和人工确认卡片标准化地流式推送到浏览器或桌面前端组件库里。

用一句顺口的话来记：**MCP 给 Agent 装上手脚，A2A 让 Agent 学会找同事帮忙，AG-UI 帮自研应用画好前端交互，而 ACP 让任何一款 Coding Agent 都能直接住进你最爱的编辑器里。**

---

## 四、截至 2026 年底主流 Agent 协议与接入方式选型对照清单

如果你正在做 AI 工具选型、研发效能平台搭建，或者规划自研 Agent 的产品架构，可以直接按场景查下面这张协议分工清单：

| 典型业务 / 开发场景 | 首选协议 / 方案 | 互补搭配 | 截至 2026 年底代表生态 | 核心定位与落地建议 |
| :--- | :--- | :--- | :--- | :--- |
| **在常用 IDE / 编辑器里自由切换多家 AI 编程 Agent** | **ACP**（Agent Client Protocol） | 客户端自动注入 MCP | 客户端：Zed、JetBrains 全家桶、VS Code、Neovim、Emacs；Agent：Gemini CLI、GitHub Copilot CLI、Junie、Cline、Goose、Kimi / MiniMax / GLM 及 Claude Code / Codex 适配器 | 优先通过 Zed 或 JetBrains 的 **ACP Registry** 一键安装，用本地 `acp.json` 管理自研或小众 Agent，彻底摆脱单一 AI IDE 锁定 |
| **给 Agent 统一接入数据库、工单、GitHub 等外部工具** | **MCP**（Model Context Protocol） | 配合 ACP 注入或 Codemode 按需加载 | 几乎所有主流模型、桌面客户端与终端 Agent 均已支持 | 只接高频必需的 Server，并结合延迟加载或沙箱过滤控制工具数量，避免几十个工具 Schema 撑爆上下文窗口 |
| **跨框架、跨部门的多 Agent 协同与异步任务委派** | **A2A**（Agent-to-Agent，已整合原 IBM 通信协议） | 内部工具调用仍走 MCP | Google 及 Linux 基金会生态、主流多 Agent 编排框架与企业级微服务 Agent | 仅在真正需要跨独立服务边界协作时引入；单应用内能用轻量编排解决的，不要为了赶时髦强行拆成多 Agent 互相通信 |
| **给自研 Web / SaaS AI 产品做实时状态与人机审批前端** | **AG-UI** | 后端接 MCP 调外部能力 | CopilotKit 及主流前端 Agent 组件生态 | 适合需要把思考流、工具执行进度条和“确认/驳回”卡片丝滑渲染到自家业务页面的应用团队，替代手写杂乱轮询逻辑 |
| **终端原教旨主义者、Shell 自动化与无头脚本管道** | **独立终端 Agent / RPC 模式**（如 Pi、Codex CLI） | 按需加装 ACP 适配器进 IDE | Pi（`-p` / `json` / `rpc`）、Codex CLI、Claude Code | 追求零 GUI 干扰、把 Agent 嵌进 CI/CD 或 Unix 管道时直接走 CLI/RPC；需要重度跨文件可视化 Diff 时再经 ACP 回切 IDE |

---

软件工程的历史反复证明过一件事：**凡是真正改变生产力的基础设施，最终都不会被锁死在某一家封闭客户端里。**

浏览器有 HTTP/HTML，语言生态有 LSP，容器编排有 OCI；如今轮到 AI 编程智能体，**ACP 正在扮演同样的底座角色**。它表面上只是一套编辑器与智能体之间的 JSON-RPC 约定，背后代表的却是一种更健康的行业秩序——让编辑器专心做好界面与工程底座，让智能体专心打磨思考与执行，把组合工具的主动权，完完整整还给每天写代码的人。
