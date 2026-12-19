/**
 * ponyma 个人网站 — 「01.项目」展厅筛选与沉浸式互动演示舞台
 * 仅作用于 #selected 与 #reviews，不改动网站其他板块。
 */
(() => {
  const DEMO_DATA = {
    kelai: {
      index: '01',
      category: 'product',
      featured: true,
      cover: './assets/project-covers/kelai.webp',
      liveUrl: '',
      status: { zh: '流程可推演', en: 'Interactive flow', live: false },
      tags: {
        zh: ['信息抽取', '来源可核对', '人工确认闭环'],
        en: ['Info extraction', 'Source-linked', 'Human confirmation'],
      },
      metrics: {
        zh: [
          { val: '全渠道', label: '微信 / 录音 / 会议纪要统一归集' },
          { val: '可溯源', label: '每条客户字段均回链原始沟通依据' },
          { val: '轻确认', label: 'AI 负责整理，人只做核对与拍板' },
        ],
        en: [
          { val: 'Omnichannel', label: 'Unifies chats, audio & meeting notes' },
          { val: 'Traceable', label: 'Every CRM field links back to raw evidence' },
          { val: 'Light review', label: 'AI drafts records; humans confirm & edit' },
        ],
      },
      steps: {
        zh: [
          {
            title: '多源沟通接入',
            kicker: 'STEP 01 · 原始线索采集',
            headline: '把零散的语音、聊天与文件一次收进工作台',
            desc: '销售拜访结束后无需手写日报，直接通过语音录入或导入会议录音、聊天截图与报价文档，保留最完整的原始上下文。',
            input: '15 分钟客户拜访录音 + 微信报价沟通截图',
            process: '实时转写与多模态解析，切分说话人与关键诉求片段',
            human: '无需手动抄写，一键确认原始文件已归档至对应客户',
            output: '带时间戳的结构化原始沟通语料',
          },
          {
            title: 'AI 结构化抽取',
            kicker: 'STEP 02 · 字段提炼与依据锚定',
            headline: '提取客户画像、核心异议与下一步跟进待办',
            desc: '系统自动识别采购角色、预算区间、决策节点与卡点，并强制将每条结论锚定到原始对话的具体原句。',
            input: '转写后的沟通全文 + 历史客户档案上下文',
            process: '按销售阶段 Schema 抽取字段，并标注低置信度信息',
            human: '点击任意抽取字段即可展开原文佐证，杜绝黑盒幻觉',
            output: '客户档案更新草案 + 3 条带截止日的跟进待办',
          },
          {
            title: '人工轻量化核对',
            kicker: 'STEP 03 · 保留人的最终判断',
            headline: '30 秒审阅差异，确认后写入正式客户库',
            desc: '不替销售擅自改写 CRM，而是在卡片上高亮本次新增与变更内容，销售可微调措辞或删减冗余待办后一键落库。',
            input: '高亮度对比的档案变更建议卡片',
            process: '按优先级折叠次要信息，突出不确定项待人工勾选',
            human: '销售花 30 秒核对关键金额与日期，点击「确认写入」',
            output: '干净、可交接、团队共享的标准客户记录',
          },
          {
            title: '上下文问答复用',
            kicker: 'STEP 04 · 随问随查与团队交接',
            headline: '拜访前一句话唤起历史全部沟通重点',
            desc: '下次见客户或同事接手前，直接向助手提问“上次客户卡在报价的哪一项”，秒级给出带来源引用的简洁复盘。',
            input: '提问：“这周有哪些 A 级重点客户还没跟进？”',
            process: '结合最新已确认档案与待办状态检索聚合',
            human: '直接基于准确事实发起跟进，不再翻几十页聊天记录',
            output: 'A 级客户跟进清单 + 建议开场话术要点',
          },
        ],
        en: [
          {
            title: 'Capture raw context',
            kicker: 'STEP 01 · MULTI-SOURCE INPUT',
            headline: 'Pull scattered voice notes, chats and files into one place',
            desc: 'After a client visit, reps record voice memos or import meeting audio and chat screenshots without manual CRM typing.',
            input: '15-min client audio + quote chat screenshots',
            process: 'Transcription & multimodal parsing with speaker segmentation',
            human: 'One tap to attach source files to the right client profile',
            output: 'Timestamped, searchable raw conversation log',
          },
          {
            title: 'Structured extraction',
            kicker: 'STEP 02 · EVIDENCE-LINKED PARSING',
            headline: 'Extract buyer role, objections and next-step to-dos',
            desc: 'AI populates structured CRM fields while anchoring every extracted claim back to the exact source quote.',
            input: 'Full transcript + previous account history',
            process: 'Schema-driven extraction with uncertainty flags',
            human: 'Click any field to inspect its original source snippet',
            output: 'Draft profile update + 3 dated follow-up tasks',
          },
          {
            title: 'Light human review',
            kicker: 'STEP 03 · HUMAN-IN-THE-LOOP',
            headline: 'Verify diffs in 30 seconds before committing',
            desc: 'Instead of silently overwriting records, changes appear as a diff card for quick confirmation or edits.',
            input: 'Highlighted profile diff & pending task card',
            process: 'Surfaces uncertain numbers and dates first',
            human: 'Rep verifies pricing/dates and clicks Confirm',
            output: 'Clean, auditable team-ready customer record',
          },
          {
            title: 'Instant recall',
            kicker: 'STEP 04 · CONTEXTUAL Q&A',
            headline: 'Ask one question before any follow-up call',
            desc: 'Query past objections or overdue high-priority leads and get concise answers backed by verified records.',
            input: '“Which Tier-A clients are overdue this week?”',
            process: 'Retrieves confirmed profiles & open tasks',
            human: 'Walks into the next call prepared without digging through chats',
            output: 'Prioritised follow-up shortlist + talking points',
          },
        ],
      },
    },

    '3meals': {
      index: '05',
      category: 'life',
      cover: './assets/project-covers/3meals.webp',
      liveUrl: './demos/3meals.html',
      status: { zh: '可内嵌试玩', en: 'Live demo', live: true },
      tags: {
        zh: ['在家做饭 / 点外卖双模式', '5g 份量守恒', '美团/饿了么可搜'],
        en: ['Cook & Takeout dual mode', '5g conservation', 'Searchable takeout'],
      },
      metrics: {
        zh: [
          { val: '双模式', label: '「在家做饭 ↔ 点外卖」无缝切换，匹配美团/饿了么菜品' },
          { val: '63 套', label: '固定家常中式菜谱库，按 5 g 份量严格守恒' },
          { val: '一键备注', label: '复制外卖搜索词与少油少盐备注，含勾选采购清单' },
        ],
        en: [
          { val: 'Dual mode', label: 'Switch seamlessly between Home Cooking & Takeout' },
          { val: '63 sets', label: 'Curated Chinese home recipes with 5 g tier conservation' },
          { val: '1-tap copy', label: 'Copy takeout search terms, order notes & grocery checklist' },
        ],
      },
      steps: {
        zh: [
          {
            title: '身体参数定档',
            kicker: 'STEP 01 · 膳食指南能量档匹配',
            headline: '把身高体重与活动量映射为可执行能量档位',
            desc: '结合《中国居民膳食指南(2022)》宝塔区间定档，并内置减重低能量保护（低于 1600 kcal 时自动兜底，不给出极端节食方案）。',
            input: '年龄 / 身高 / 体重 / 活动量 / 维持或减重目标 + 忌口',
            process: '计算基础代谢与能量档位，自动过滤含忌口食材的套餐',
            human: '一键选择个人目标与忌口，无需手动算卡路里',
            output: '对应能量档位（如 2200 kcal 档）与大类克数上限',
          },
          {
            title: '周排餐确定性生成',
            kicker: 'STEP 02 · 一周不重样排餐算法',
            headline: '周一至周日固定排餐，相邻蛋白自动错开',
            desc: '放弃随机大模型编菜谱，从 63 套家常中式固定菜谱中确定性排布，保证每周鱼/水产 ≥ 2 次、瘦畜肉 ≤ 2 次、一周不重复。',
            input: '能量档位 + 28早 / 14午 / 14晚 / 7加餐菜谱库',
            process: '按份量比例精确推算每样食材克数（取整到 5 g，油 1 g）',
            human: '默认定位今天，可展开查看 3–4 步极简家常做法',
            output: '具体到克数的今日三餐与整周概览卡片',
          },
          {
            title: '做饭 / 外卖双模式切换',
            kicker: 'STEP 03 · 居家与上班场景无缝衔接',
            headline: '想做饭按克数下锅，忙不过来一键切「点外卖」',
            desc: '顶部一键切换「在家做饭 ↔ 点外卖」：外卖模式下每一餐均匹配美团/饿了么可直接搜到的中式/轻食单品，并支持整餐「换一份」且营养结构守恒。',
            input: '点击顶部「点外卖」或对某餐点击「换一份」',
            process: '同步映射等价营养结构的外卖推荐菜品与低油少盐下单备注',
            human: '一键复制外卖搜索词与备注，点单不再纠结也不用算热量',
            output: '可直接落地到美团/饿了么的外卖下单方案',
          },
          {
            title: '一键本周采购清单',
            kicker: 'STEP 04 · 从餐单直达买菜动作',
            headline: '整周克数自动加总，按超市四大区分类',
            desc: '根据当前整周餐单（含替换结果）自动汇总为粮油干货、蔬菜水果、肉蛋水产、奶豆坚果四大组，并附通用搜索词一键复制。',
            input: '已确认的周一至周日全部菜谱与克数',
            process: '按食材合并同类项加总，同步标注大豆制品折干换算说明',
            human: '点一下「复制清单」直接带去买菜或贴进买菜 App',
            output: '四大类精准克数采购清单（无广告、无品牌诱导）',
          },
        ],
        en: [
          {
            title: 'Tier calibration',
            kicker: 'STEP 01 · DIETARY TIER MAPPING',
            headline: 'Map body stats and goals to an actionable portion tier',
            desc: 'Follows Chinese Dietary Guidelines (2022) with built-in low-energy floor protection so weight-loss plans stay safe.',
            input: 'Age, height, weight, activity level, goal & exclusions',
            process: 'Maps to portion tier and filters out excluded ingredients',
            human: 'Simple toggle controls with zero manual calorie tracking',
            output: 'Matched daily portion tier & macro food-group targets',
          },
          {
            title: 'Deterministic week plan',
            kicker: 'STEP 02 · BALANCED WEEKLY SCHEDULE',
            headline: '7 non-repeating days with balanced protein rotation',
            desc: 'Uses a verified 63-meal Chinese home-cooking library guaranteeing seafood ≥ 2x/week and lean red meat ≤ 2x/week.',
            input: 'Tier ratios + 63 curated home recipes',
            process: 'Scales every ingredient cleanly to 5 g increments',
            human: 'Opens directly on Today with collapsible 3–4 step recipes',
            output: 'Exact gram-level daily meals & full-week overview',
          },
          {
            title: 'Cook or Takeout toggle',
            kicker: 'STEP 03 · DUAL REAL-LIFE MODE',
            headline: 'Switch between home cooking and searchable Meituan/Ele.me takeout',
            desc: 'Toggle Cook-at-Home ↔ Takeout anytime to get nutrition-matched takeout items with copyable search terms and low-oil order notes, or swap any meal in one click.',
            input: 'Toggle “Takeout” or click “Swap meal”',
            process: 'Maps each meal slot to searchable takeout dishes while preserving balance',
            human: 'Copies search keyword & order note directly into delivery apps',
            output: 'Actionable delivery order or updated home menu',
          },
          {
            title: 'Auto grocery list',
            kicker: 'STEP 04 · SHOPPING EXECUTION',
            headline: 'Sum the whole week into 4 supermarket groups',
            desc: 'Aggregates grams/ml across all 7 days into Grains, Produce, Protein & Dairy/Soy with one-click copy.',
            input: 'Finalised 7-day meal schedule',
            process: 'Merges duplicate ingredients & adds soy-dry conversions',
            human: 'Copy full list or single item directly to grocery apps',
            output: 'Clean, brand-free weekly shopping checklist',
          },
        ],
      },
    },

    autoip: {
      index: '03',
      category: 'agent',
      cover: './assets/project-covers/autoip.webp',
      liveUrl: './demos/autoip.html',
      status: { zh: '可内嵌试玩', en: 'Live demo', live: true },
      tags: {
        zh: ['7 Skill 编排', 'Notion 三池状态机', '五模块 Web 控制台'],
        en: ['7-Skill chain', '3-pool Notion state', '5-module Web console'],
      },
      metrics: {
        zh: [
          { val: '7 Skills', label: '4 句中文触发词驱动 15 个确定性本地脚本' },
          { val: '2 处卡点', label: '② 选片「待剪」+ ③ 授权「待发布」，只走定时发布' },
          { val: 'Web 控制台', label: '流水线图谱 / 三池排期试算 / 只读诊断桥接 / 封面拼接' },
        ],
        en: [
          { val: '7 Skills', label: '4 Chinese triggers orchestrating 15 local scripts' },
          { val: '2 gates', label: 'Approve-to-Clip & Authorise-to-Publish, scheduled only' },
          { val: 'Web studio', label: 'Pipeline map, slot calculator, diagnostics & cover prompt' },
        ],
      },
      steps: {
        zh: [
          {
            title: '录屏转写与切片筛选',
            kicker: 'STEP 01 · 从长课挖掘黄金 60 秒',
            headline: '自动扫描数小时上课录屏，标出高密度干货片段',
            desc: '本地脚本抽取音轨与字幕时间轴，Skill 对照历史爆款标准筛选具备“强痛点 + 反常识结论”的候选片段。',
            input: '2 小时原始课程录屏文件',
            process: '语音转字幕 + 按金句密度与情绪起伏打分排序',
            human: '老师只需浏览 Top 5 候选片段摘要，勾出要剪的 2 条',
            output: '带精确起止时间戳的精选切片清单',
          },
          {
            title: '自动化粗剪与字幕',
            kicker: 'STEP 02 · 联动 ChatCut 提效剪辑',
            headline: '自动去气口、加节奏字幕并套用统一视觉模板',
            desc: '调用本地剪辑工作流与 standards 视觉规范，把机械的剪气口、对齐字幕和套封面的工作压缩到分钟级。',
            input: '已确认切片时间段 + 统一字幕与封面规范',
            process: '自动切分片段、生成强调字幕与竖屏构图',
            human: '快速预览成片节奏，微调关键转场与字幕错字',
            output: '可直接分发的竖屏成品短视频',
          },
          {
            title: '多平台标题与文案适配',
            kicker: 'STEP 03 · 一鱼四吃平台差异化',
            headline: '针对 4 大平台调性分别生成标题、标签与简介',
            desc: '依据 templates 模板库，将同一支视频分别包装为抖音悬念钩子、小红书清单封面、B站干货标题与视频号转发语。',
            input: '成片字幕稿 + 4 平台文案规范库',
            process: '按平台字数、情绪词与标签规则生成多版本方案',
            human: '审阅并选中最贴合本人表达习惯的一版标题，一键入 Notion',
            output: '4 平台分发文案包 + 排期卡片',
          },
          {
            title: '数据复盘反哺规则',
            kicker: 'STEP 04 · 越跑越聪明的复盘飞轮',
            headline: '回收播放、完播与转化数据，自动更新选片标准',
            desc: '定期汇总各平台已发视频数据，对比高表现与低表现案例，将结论沉淀回 Skill 规范文档，让下一批视频更准。',
            input: '抖音 / 小红书 / B站近 7 天播放与互动数据',
            process: '归因分析标题钩子与前 3 秒留存率关联',
            human: '确认保留哪些有效打法、淘汰哪些低效模板',
            output: '持续进化的个人 IP 内容生产手册',
          },
        ],
        en: [
          {
            title: 'Transcript & clip mining',
            kicker: 'STEP 01 · HIGH-SIGNAL SLICING',
            headline: 'Scan hours of class recordings for 60-second gold nuggets',
            desc: 'Local scripts extract timestamped transcripts while Skills score high-density insights against past winners.',
            input: '2-hour raw class recording',
            process: 'ASR + hook density & insight scoring',
            human: 'Creator picks 2 clips from the Top 5 shortlist',
            output: 'Timestamped clip selection list',
          },
          {
            title: 'Assisted edit & captions',
            kicker: 'STEP 02 · CHATCUT ORCHESTRATION',
            headline: 'Remove pauses, add punchy captions and apply brand templates',
            desc: 'Automates repetitive silence removal, vertical framing and styled subtitles using shared visual standards.',
            input: 'Selected timestamps + visual style standards',
            process: 'Automated rough cut & subtitle styling',
            human: 'Quick pacing check and minor caption polish',
            output: 'Publish-ready vertical short videos',
          },
          {
            title: '4-platform packaging',
            kicker: 'STEP 03 · TAILORED COPY',
            headline: 'Adapt hooks, covers and hashtags for each platform',
            desc: 'Packages one video into distinct Douyin, Xiaohongshu, Bilibili and WeChat Channels metadata.',
            input: 'Clip transcript + platform copy templates',
            process: 'Generates tailored titles, captions and tags',
            human: 'Approve preferred hooks and sync to Notion',
            output: '4-platform publishing pack',
          },
          {
            title: 'Data-driven iteration',
            kicker: 'STEP 04 · FEEDBACK FLYWHEEL',
            headline: 'Feed real retention data back into future Skill rules',
            desc: 'Compares top vs. bottom performers weekly to refine clip-selection and headline criteria automatically.',
            input: '7-day views, completion & engagement metrics',
            process: 'Correlates opening 3s hooks with retention',
            human: 'Approves rule updates in standards docs',
            output: 'Self-improving content playbook',
          },
        ],
      },
    },

    eval: {
      index: '02',
      category: 'product',
      cover: './assets/project-covers/eval.webp',
      liveUrl: './demos/eval.html',
      status: { zh: '可内嵌试玩', en: 'Live demo', live: true },
      tags: {
        zh: ['0/1 二元评分', '原文依据溯源', 'Excel 闭环归档'],
        en: ['Binary 0/1 rubrics', 'Quoted evidence', 'Excel I/O'],
      },
      metrics: {
        zh: [
          { val: '四段工作台', label: '版本数据 / 三栏配置 / 并发执行 / 排名复核' },
          { val: '45 项单测', label: '覆盖状态机、并发终止、回滚策略与 Excel 校验' },
          { val: '99 并发', label: '浏览器直跑，支持多版本拷贝与 18 列单表存档' },
        ],
        en: [
          { val: '4 stages', label: 'Versioning, Input Prep, Execution & Leaderboard' },
          { val: '45 tests', label: 'State, concurrency, rollback & Excel schema checks' },
          { val: '99 concurrent', label: 'Browser-native with 18-column Excel I/O' },
        ],
      },
      steps: {
        zh: [
          {
            title: '版本与数据管理',
            kicker: 'STEP 01 · 01 版本与数据管理',
            headline: '多版本隔离对比，一键拷贝配置与安全导入 Excel',
            desc: '在顶部版本工作区新建、命名或切换评测版本，支持一键拷贝上一版题目与标准（不拷贝旧分数），或导入 18 列单表 Excel 并自动拦截公式/宏风险。',
            input: '新建版本「Prompt v2.3 vs v2.4」或导入历史 .xlsx',
            process: '校验 18 列 Schema、拒绝公式并初始化版本状态',
            human: '自主命名版本，隔离不同批次模型与 Prompt 迭代',
            output: '可独立追踪时间戳与导出归档的版本化容器',
          },
          {
            title: '三栏评测输入配置',
            kicker: 'STEP 02 · 02 评测输入配置',
            headline: '原始问题、二元评分标准、待评模型回答三栏并列',
            desc: '严格守住“只做裁判不做生成”的边界：用户粘贴原始问题、拆细的 0/1 二元检查点与红线规则，并在右侧动态增删多份候选模型回答。',
            input: '1 道原始问题 + N 条二元标准 + 多份候选模型回答',
            process: '实时同步模型计数与必填校验，保持三栏对齐',
            human: '随时切换标签修改模型回答，或对单条回答发起试评',
            output: '结构化待评矩阵（模型 × 二元评分项）',
          },
          {
            title: '可控并发执行',
            kicker: 'STEP 03 · 03 评测执行',
            headline: '支持增量补评、全量重评、多版本批评与随时终止',
            desc: '每份模型回答独立请求 DeepSeek API（默认最大并发 99），强制输出结构化 JSON；若重评中途主动终止，系统自动回滚保留历史成功结果。',
            input: '点击「评测未评测记录」或「重新评测全部」',
            process: '高并发调度裁判接口 + 严格 JSON 结构与分数和校验',
            human: '实时查看状态流转，发现标准歧义可随时点击终止',
            output: '完整六态生命周期记录与结构化判定结果',
          },
          {
            title: '综合排名与证据复核',
            kicker: 'STEP 04 · 04 评测结果与排名',
            headline: '进度条综合排名，双栏逐项核对理由与原文依据',
            desc: '顶部展示可点击切换的综合排名与得分率进度条；下方按四格核心指标、红线检查、双栏逐项判定卡片与分数核对呈现，并支持一键导出 Excel 报告。',
            input: '全部模型裁判结果、红线结论与分数核对信息',
            process: '自动排序（同分并列）并结构化渲染通过/未通过卡片',
            human: '点击排名行直接定位争议项原文依据，确认后导出存档',
            output: '可直接用于评审汇报的横向模型评测报告',
          },
        ],
        en: [
          {
            title: 'Version & data control',
            kicker: 'STEP 01 · 01 VERSION & DATA',
            headline: 'Isolate batches, clone setups and import safe Excel sheets',
            desc: 'Create, rename or switch versions locally, clone prompts & rubrics without carrying over old scores, or import 18-column Excel files with formula/macro rejection.',
            input: 'New version or imported 18-column .xlsx workbook',
            process: 'Validates schema, rejects formulas and hydrates state',
            human: 'Names runs clearly for side-by-side iteration tracking',
            output: 'Timestamped, exportable evaluation workspace',
          },
          {
            title: 'Three-column input prep',
            kicker: 'STEP 02 · 02 INPUT CONFIGURATION',
            headline: 'Prompt, binary checklist and candidate answers side by side',
            desc: 'Scoped strictly to judging: paste the prompt, 0/1 binary rubric with redline rules, and manage multiple candidate answers with live model count.',
            input: 'Prompt + N binary checks + multiple model outputs',
            process: 'Tracks candidate count and validates required fields',
            human: 'Edits answers or triggers single-answer spot checks',
            output: 'Structured evaluation matrix (models × rubric items)',
          },
          {
            title: 'Controlled execution',
            kicker: 'STEP 03 · 03 EXECUTION ENGINE',
            headline: 'Incremental runs, full reruns, multi-version & instant abort',
            desc: 'Dispatches independent DeepSeek API calls up to 99 concurrency with strict JSON validation; aborting a rerun automatically preserves prior valid results.',
            input: 'Run unjudged records or rerun full version',
            process: 'Concurrent orchestration + sum & schema verification',
            human: 'Monitors live status and aborts anytime if needed',
            output: 'Six-state auditable verdicts per candidate model',
          },
          {
            title: 'Leaderboard & evidence review',
            kicker: 'STEP 04 · 04 RESULTS & RANKING',
            headline: 'Interactive score-rate bars and two-column quoted evidence',
            desc: 'Click any leaderboard row to inspect KPI tiles, redline checks, two-column pass/fail cards with verbatim quotes and sum verification, then export to Excel.',
            input: 'Completed judge verdicts and verification checks',
            process: 'Ranks models (with tie handling) and renders evidence cards',
            human: 'Spot-checks quoted evidence and exports Excel report',
            output: 'Decision-ready multi-model evaluation report',
          },
        ],
      },
    },


    allinone: {
      index: '04',
      category: 'life',
      cover: './assets/project-covers/allinone.webp',
      liveUrl: './demos/hubmark.html',
      status: { zh: '可内嵌试玩', en: 'Live demo', live: true },
      tags: {
        zh: ['收藏 + 点赞自动合并', 'Chrome MV3 v0.4', '行动意图检索'],
        en: ['Bookmarks + Likes merge', 'Chrome MV3 v0.4', 'Intent filters'],
      },
      metrics: {
        zh: [
          { val: '赞 + 藏合并', label: 'SQLite 同链接自动去重并升级为「赞+藏」状态' },
          { val: '8 大平台', label: 'B站 / 知乎 / 抖音 / 微信 / 小红书 / X / 网页 / 截图' },
          { val: '行动意图', label: '7 个人知识域 + 5 类行动意图（实操/慢读/素材/攻略/项目）' },
        ],
        en: [
          { val: 'Liked + Saved', label: 'Auto-merges duplicate URLs across bookmarks & likes' },
          { val: '8 platforms', label: 'Bilibili, Zhihu, Douyin, WeChat, XHS, X, Web & Notes' },
          { val: 'Intent tags', label: '7 personal domains + 5 action-intent quick filters' },
        ],
      },
      steps: {
        zh: [
          {
            title: '多端极速收集',
            kicker: 'STEP 01 · 不打断刷内容节奏',
            headline: 'Chrome 插件一键同步，或直接粘贴 App 分享口令与截图',
            desc: '面对封闭平台无官方 API 的现实，采用本地 MV3 插件复用浏览器登录态一键同步 B站/知乎/抖音收藏夹，手机端支持粘贴口令或截图兜底。',
            input: 'B站/知乎/抖音收藏页点击插件，或粘贴小红书分享口令',
            process: '自动拆解链接与标题、识别来源平台与原收藏夹名',
            human: '全过程密码不离开自己浏览器，安全不触发异地风控',
            output: '结构化待入库条目（含来源 ID、作者、原收藏夹）',
          },
          {
            title: '增量去重与永久快照',
            kicker: 'STEP 02 · 防失效本地 SQLite 落库',
            headline: '自动去重入库，把正文与截图留在自己硬盘里',
            desc: '本地 Python + SQLite 后端按原平台 ID 与 URL 自动增量去重，抓取公开网页正文并压缩存档截图，彻底不怕原文 404。',
            input: '批量同步的收藏明细列表',
            process: 'SQLite 增量比对 + 网页元数据抽取 + 自动归类与 3 行摘要',
            human: '零手动整理，系统自动归入对应知识域并打上 3–4 个标签',
            output: '带核心摘要、永久快照与分类标签的本地知识条目',
          },
          {
            title: '按收藏/点赞与行动意图浏览',
            kicker: 'STEP 03 · All-in-One 暖纸统一视图',
            headline: '统一管理「收藏 / 点赞 / 赞+藏」，按 5 类行动意图直达目标',
            desc: '同一链接既点赞又收藏时由 SQLite 自动合并升级为「赞+藏」；顶部按全部/收藏/点赞与「动手实操 / 深度慢读 / 随笔素材 / 攻略清单 / 项目可用」行动意图秒筛。',
            input: '切换「我的点赞」或点击「项目可用」行动意图标签',
            process: '瞬时过滤并展示平台来源、赞+藏徽标、核心摘要与个人分类',
            human: '支持卡片/列表切换、星标精选与稍后阅读管理',
            output: '清晰有序的跨平台收藏与点赞资产看板',
          },
          {
            title: '即时高亮检索与沉淀',
            kicker: 'STEP 04 · 消灭“收藏夹吃灰”',
            headline: '按 ⌘K 多关键词跨平台秒搜，侧边抽屉随时写心得',
            desc: '联合检索标题、摘要、正文快照、个人笔记、作者与标签，命中词实时高亮；点开右侧阅读抽屉写下心得或一键复制 Markdown。',
            input: '按下 ⌘K 输入“番茄炒蛋 火候”或“pgvector 检索”',
            process: '毫秒级全文多词匹配与关键词高亮定位',
            human: '在抽屉补充个人笔记，并支持随时导出 JSON 全量备份',
            output: '真正“搜得到、用得上”的个人第二大脑',
          },
        ],
        en: [
          {
            title: 'Frictionless capture',
            kicker: 'STEP 01 · MULTI-ENTRY SYNC',
            headline: 'One-click Chrome sync or paste share text & screenshots',
            desc: 'Uses a local Chrome MV3 extension reusing your own logged-in session to sync Bilibili, Zhihu & Douyin safely.',
            input: 'Chrome extension click or pasted App share text',
            process: 'Extracts clean URL, title, platform & native folder',
            human: 'Credentials never leave your browser',
            output: 'Structured bookmark payload',
          },
          {
            title: 'Dedup & snapshots',
            kicker: 'STEP 02 · LOCAL SQLITE STORAGE',
            headline: 'Deduplicate automatically and archive permanent snapshots',
            desc: 'SQLite backend deduplicates by source ID/URL, saves readable snapshots, auto-categorises and summarises.',
            input: 'Batch-synced bookmark items',
            process: 'Deduplication + auto tagging + 3-line summary',
            human: 'Zero manual folder sorting required',
            output: 'Permanent, link-rot-proof local records',
          },
          {
            title: 'Bookmarks, Likes & Intents',
            kicker: 'STEP 03 · WARM-PAPER UNIFIED HUB',
            headline: 'Filter by Saved / Liked / Both and 5 action intents',
            desc: 'SQLite merges duplicate saves and likes into a single "Liked + Saved" record; filter across 7 personal domains and 5 action-intent pills.',
            input: 'Select “Liked + Saved” or “Project-ready” intent pill',
            process: 'Filters instantly by platform, action type, domain & tags',
            human: 'Stars highlights or toggles grid/list views cleanly',
            output: 'Structured cross-platform knowledge dashboard',
          },
          {
            title: 'Instant recall & notes',
            kicker: 'STEP 04 · ACTIVE RETRIEVAL',
            headline: 'Hit ⌘K to search across every app and write notes',
            desc: 'Multi-keyword highlighted search across titles, snapshots, authors and notes, plus one-click Markdown export.',
            input: 'Press ⌘K and type any fuzzy memory keywords',
            process: 'Instant multi-token matching with highlights',
            human: 'Adds personal reflections in the reader drawer',
            output: 'A bookmark library you actually revisit',
          },
        ],
      },
    },

  };

  const FILTERS = [
    { id: 'all', zh: '全部项目', en: 'All projects' },
    { id: 'agent', zh: 'AI Agent 与工作流', en: 'AI Agents & Workflows' },
    { id: 'product', zh: 'AI 产品与工具', en: 'AI Products & Tools' },
    { id: 'life', zh: '个人效率与生活', en: 'Productivity & Life' },
  ];

  const UI_STR = {
    'zh-CN': {
      tabVisual: '01 · 界面实景',
      tabFlow: '02 · 核心流程演示',
      tabLive: '03 · 实时原型试玩',
      zoom: '放大细看',
      zoomHint: '点击全屏放大查看真实界面细节',
      autoplay: '▶ 自动演示',
      pause: '⏸ 暂停演示',
      stepHint: '点击步骤或自动演示，查看系统如何把重复处理交给工具、把确认留给人',
      lblInput: '输入信号',
      lblProcess: '系统 / AI 处理',
      lblHuman: '人工把关点',
      lblOutput: '结构化产出',
      liveTip: '独立互动演示页（公开脱敏示例数据，无需后台服务，可直接在框内点击体验）',
      openNewTab: '新窗口全屏打开 ↗',
    },
    en: {
      tabVisual: '01 · Live UI',
      tabFlow: '02 · Interactive Flow',
      tabLive: '03 · Try Live Prototype',
      zoom: 'Zoom in',
      zoomHint: 'Click to inspect full-resolution UI details',
      autoplay: '▶ Auto play',
      pause: '⏸ Pause',
      stepHint: 'Step through how the system automates sorting while keeping human judgement in the loop',
      lblInput: 'INPUT',
      lblProcess: 'SYSTEM / AI',
      lblHuman: 'HUMAN CHECKPOINT',
      lblOutput: 'OUTPUT',
      liveTip: 'Standalone interactive demo (public sample data only, no backend required)',
      openNewTab: 'Open full screen ↗',
    },
  };

  let currentLang = document.documentElement.lang === 'en' ? 'en' : 'zh-CN';
  let activeFilter = 'all';
  const stageControllers = [];

  /* ==================== 1. 全屏灯箱 ==================== */
  const lightbox = document.createElement('div');
  lightbox.className = 'demo-lightbox';
  lightbox.hidden = true;
  lightbox.innerHTML = `
    <div class="demo-lightbox__inner">
      <button type="button" class="demo-lightbox__close" aria-label="关闭大图">×</button>
      <img class="demo-lightbox__img" src="" alt="">
    </div>
  `;
  document.body.append(lightbox);
  const lbImg = lightbox.querySelector('.demo-lightbox__img');
  const lbClose = lightbox.querySelector('.demo-lightbox__close');

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
  }
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });

  /* ==================== 2. 升级首页项目展厅 ==================== */
  const selectedSection = document.getElementById('selected');
  const projectGrid = selectedSection ? selectedSection.querySelector('.project-grid') : null;
  let filterBar = null;

  function initHomeShowcase() {
    if (!selectedSection || !projectGrid) return;

    const cards = Array.from(projectGrid.querySelectorAll('.project-card'));
    for (const card of cards) {
      const href = card.getAttribute('href') || '';
      const key = href.replace('#project-', '');
      const meta = DEMO_DATA[key];
      if (!meta) continue;

      card.dataset.projectKey = key;
      card.dataset.projectCat = meta.category;
      if (meta.featured) card.classList.add('project-card--featured');

      // 包裹图片以叠加序号与状态微标
      const img = card.querySelector('img');
      if (img && !img.parentElement.classList.contains('project-card__media')) {
        const media = document.createElement('div');
        media.className = 'project-card__media';
        img.parentNode.insertBefore(media, img);
        media.append(img);

        const idxBadge = document.createElement('span');
        idxBadge.className = 'project-card__index';
        idxBadge.textContent = meta.index;

        const stBadge = document.createElement('span');
        stBadge.className =
          'project-card__status' + (meta.status.live ? ' project-card__status--live' : '');
        stBadge.dataset.cardStatus = key;

        media.append(idxBadge, stBadge);
      }

      // 注入能力标签
      const body = card.querySelector('.project-card__body');
      const action = body ? body.querySelector('.project-card__action') : null;
      if (body && action && !body.querySelector('.project-card__tags')) {
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'project-card__tags';
        tagsWrap.dataset.cardTags = key;
        body.insertBefore(tagsWrap, action);
      }
    }

    // 注入筛选栏
    filterBar = document.createElement('div');
    filterBar.className = 'project-filters';
    filterBar.setAttribute('role', 'group');
    selectedSection.insertBefore(filterBar, projectGrid);

    renderHomeShowcase();
  }

  function renderHomeShowcase() {
    if (!projectGrid || !filterBar) return;
    const isEn = currentLang === 'en';
    const cards = Array.from(projectGrid.querySelectorAll('.project-card'));

    // 更新筛选按钮与计数
    filterBar.innerHTML = '';
    for (const f of FILTERS) {
      const count =
        f.id === 'all'
          ? cards.length
          : cards.filter((c) => c.dataset.projectCat === f.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-filter';
      btn.setAttribute('aria-pressed', String(activeFilter === f.id));
      btn.innerHTML = `<span>${isEn ? f.en : f.zh}</span><span class="project-filter__count">${String(
        count
      ).padStart(2, '0')}</span>`;
      btn.addEventListener('click', () => {
        activeFilter = f.id;
        renderHomeShowcase();
      });
      filterBar.append(btn);
    }

    projectGrid.classList.toggle('is-all', activeFilter === 'all');

    for (const card of cards) {
      const key = card.dataset.projectKey;
      const meta = DEMO_DATA[key];
      if (!meta) continue;
      card.hidden = activeFilter !== 'all' && meta.category !== activeFilter;

      const stEl = card.querySelector('[data-card-status]');
      if (stEl) stEl.textContent = isEn ? meta.status.en : meta.status.zh;

      const tagsEl = card.querySelector('[data-card-tags]');
      if (tagsEl) {
        const list = isEn ? meta.tags.en : meta.tags.zh;
        tagsEl.innerHTML = list.map((t) => `<span class="project-card__tag">${t}</span>`).join('');
      }
    }
  }

  /* ==================== 3. 升级详情页互动演示舞台 ==================== */
  function initCaseStages() {
    const articles = Array.from(document.querySelectorAll('[data-project-article]'));
    for (const article of articles) {
      const key = article.dataset.projectArticle;
      const meta = DEMO_DATA[key];
      if (!meta) continue;

      const facts = article.querySelector('.case__facts');
      if (!facts) continue;

      // 隐藏原来 03 节里重复的小图（因为顶部舞台已有更高清的实景+放大灯箱+内嵌试玩）
      const oldInlineCover = article.querySelector('.case__body .case__cover');
      if (oldInlineCover) oldInlineCover.hidden = true;

      const stage = document.createElement('div');
      stage.className = 'demo-stage';

      const metricsEl = document.createElement('div');
      metricsEl.className = 'metric-strip';

      facts.parentNode.insertBefore(stage, facts);
      facts.parentNode.insertBefore(metricsEl, facts);

      const ctrl = createStageController(key, meta, stage, metricsEl);
      stageControllers.push(ctrl);
    }
  }

  function createStageController(key, meta, stageEl, metricsEl) {
    let activeTab = 'visual'; // visual | flow | live
    let stepIndex = 0;
    let timer = 0;
    let liveLoaded = false;

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = 0;
      }
    }

    function renderMetrics() {
      const list = currentLang === 'en' ? meta.metrics.en : meta.metrics.zh;
      metricsEl.innerHTML = list
        .map(
          (m) => `
          <div class="metric-tile">
            <div class="metric-tile__val">${m.val}</div>
            <div class="metric-tile__label">${m.label}</div>
          </div>
        `
        )
        .join('');
    }

    function render() {
      const str = UI_STR[currentLang] || UI_STR['zh-CN'];
      const steps = currentLang === 'en' ? meta.steps.en : meta.steps.zh;
      const curStep = steps[stepIndex] || steps[0];
      const hasLive = Boolean(meta.liveUrl);

      renderMetrics();

      stageEl.innerHTML = `
        <div class="demo-stage__bar">
          <div class="demo-stage__tabs" role="tablist">
            <button type="button" class="demo-stage__tab" data-stage-tab="visual" aria-selected="${
              activeTab === 'visual'
            }">${str.tabVisual}</button>
            <button type="button" class="demo-stage__tab" data-stage-tab="flow" aria-selected="${
              activeTab === 'flow'
            }">${str.tabFlow}</button>
            ${
              hasLive
                ? `<button type="button" class="demo-stage__tab demo-stage__tab--live" data-stage-tab="live" aria-selected="${
                    activeTab === 'live'
                  }">${str.tabLive}</button>`
                : ''
            }
          </div>
          <div class="demo-stage__tools">
            ${
              activeTab === 'visual'
                ? `<button type="button" class="demo-btn" data-zoom-cover>🔍 ${str.zoom}</button>`
                : ''
            }
            ${
              activeTab === 'flow'
                ? `<button type="button" class="demo-btn" data-toggle-auto>${
                    timer ? str.pause : str.autoplay
                  }</button>`
                : ''
            }
            ${
              hasLive
                ? `<a class="demo-btn" href="${meta.liveUrl}" target="_blank" rel="noopener noreferrer">${str.openNewTab}</a>`
                : ''
            }
          </div>
        </div>

        <div class="demo-stage__viewport">
          <div class="demo-pane demo-visual" data-pane="visual" ${
            activeTab !== 'visual' ? 'hidden' : ''
          }>
            <img src="${meta.cover}" width="1200" height="780" alt="" loading="lazy" decoding="async">
            <span class="demo-visual__hint">🔍 ${str.zoomHint}</span>
          </div>

          <div class="demo-pane demo-stepper" data-pane="flow" ${
            activeTab !== 'flow' ? 'hidden' : ''
          }>
            <div class="demo-stepper__head">
              <span style="font-size:13px;color:#a596b3;">${str.stepHint}</span>
              <span style="font-size:12px;color:#d6c5e6;font-variant-numeric:tabular-nums;">0${
                stepIndex + 1
              } / 0${steps.length}</span>
            </div>
            <div class="demo-stepper__steps">
              ${steps
                .map(
                  (s, idx) => `
                  <button type="button" class="demo-step-btn ${
                    idx === stepIndex ? 'is-active' : ''
                  }" data-pick-step="${idx}">
                    <span class="demo-step-btn__num">STEP 0${idx + 1}</span>
                    <span class="demo-step-btn__title">${s.title}</span>
                  </button>
                `
                )
                .join('')}
            </div>
            <div class="demo-step-card">
              <div>
                <div class="demo-step-card__kicker">${curStep.kicker}</div>
                <div class="demo-step-card__headline">${curStep.headline}</div>
                <div class="demo-step-card__desc">${curStep.desc}</div>
              </div>
              <div class="demo-step-card__io">
                <div class="demo-io-row">
                  <span class="demo-io-row__label">${str.lblInput}</span>
                  <div class="demo-io-row__val">${curStep.input}</div>
                </div>
                <div class="demo-io-row">
                  <span class="demo-io-row__label">${str.lblProcess}</span>
                  <div class="demo-io-row__val">${curStep.process}</div>
                </div>
                <div class="demo-io-row demo-io-row--human">
                  <span class="demo-io-row__label">✦ ${str.lblHuman}</span>
                  <div class="demo-io-row__val">${curStep.human}</div>
                </div>
                <div class="demo-io-row">
                  <span class="demo-io-row__label">${str.lblOutput}</span>
                  <div class="demo-io-row__val">${curStep.output}</div>
                </div>
              </div>
            </div>
          </div>

          ${
            hasLive
              ? `<div class="demo-pane demo-live" data-pane="live" ${
                  activeTab !== 'live' ? 'hidden' : ''
                }>
                  <div class="demo-live__note">
                    <span>● ${str.liveTip}</span>
                  </div>
                  <iframe class="demo-live__frame" title="${key} live demo" ${
                    liveLoaded ? `src="${meta.liveUrl}"` : ''
                  }></iframe>
                </div>`
              : ''
          }
        </div>
      `;

      stageEl.querySelectorAll('[data-stage-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.stageTab;
          if (next !== 'flow') stopAuto();
          activeTab = next;
          if (next === 'live') liveLoaded = true;
          render();
        });
      });

      const zoomBtn = stageEl.querySelector('[data-zoom-cover]');
      if (zoomBtn) {
        zoomBtn.addEventListener('click', () => openLightbox(meta.cover, key));
      }

      const visualPane = stageEl.querySelector('[data-pane="visual"]');
      if (visualPane) {
        visualPane.addEventListener('click', () => openLightbox(meta.cover, key));
      }

      stageEl.querySelectorAll('[data-pick-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAuto();
          stepIndex = Number(btn.dataset.pickStep) || 0;
          render();
        });
      });

      const autoBtn = stageEl.querySelector('[data-toggle-auto]');
      if (autoBtn) {
        autoBtn.addEventListener('click', () => {
          if (timer) {
            stopAuto();
            render();
          } else {
            timer = setInterval(() => {
              stepIndex = (stepIndex + 1) % steps.length;
              render();
            }, 3400);
            render();
          }
        });
      }
    }

    render();
    return { render, stopAuto };
  }

  /* ==================== 初始化与语言联动 ==================== */
  initHomeShowcase();
  initCaseStages();

  document.addEventListener('pagelanguage', (e) => {
    currentLang = e.detail && e.detail.lang === 'en' ? 'en' : 'zh-CN';
    renderHomeShowcase();
    for (const ctrl of stageControllers) ctrl.render();
  });

  window.addEventListener('hashchange', () => {
    for (const ctrl of stageControllers) ctrl.stopAuto();
  });
})();
