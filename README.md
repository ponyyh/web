# ponyma · AI 产品经理作品集

> 保持好奇，用心做点有意思的事。

这是 `ponyma` 的个人作品集与思考站点，纯静态前端架构（零构建依赖，支持直接部署至 GitHub Pages）。

## 站点结构

- **00. 首页**：WebGL 2 Enneper 玻璃曲面与六轨字符环（支持 Canvas 2D 降级与三套视角切换）+ 顶栏按需播放背景音乐（不自动播放）+ 中英双语切换。
- **01. 项目**：精选 5 个代表性 AI 产品与效率系统，支持分类筛选、高清实景灯箱、核心流程步进推演以及 **4 个独立纯前端交互演示页**：
  - `01` **客来（KeLai）** — 面向 B 端销售场景的 AI 信息抽取与轻确认闭环产品设计
  - `02` **ModelEvaluation** — 多模型 0/1 二元裁判工作台（[在线演示页](./demos/eval.html)）
  - `03` **AutoIP** — 7-Skill 编排与 Notion 三池状态机短视频流水线（[在线演示页](./demos/autoip.html)）
  - `04` **HubMark** — 全平台收藏与点赞合并的暖纸知识库（[在线演示页](./demos/hubmark.html)）
  - `05` **三餐有谱（3Meals）** — 5g 份量守恒与做饭/外卖双模式排餐工具（[在线演示页](./demos/3meals.html)）
- **02. 思考随笔**：10 篇关于 AI 产品边界、工作流、Agent 与设计判断的深度笔记（源码位于 `essay/*.md`，由 `build-essays.mjs` 编译至 `essays-data.js`）。
- **03. 关于我**：从大型项目交付负责人转向 AI 产品经理的经历与方法论。
- **04. 工具**：Claude / DeepSeek / Gemini / Perplexity 四列专业分工。
- **05. 联系**：邮箱、GitHub 与微信入口。

## 本地预览

```bash
node serve.mjs
```

如需更新随笔正文：

```bash
node build-essays.mjs
```
