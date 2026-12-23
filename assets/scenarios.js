window.SCENARIO_MAP = [
  {
    id: "cs", category: "文本与知识", name: "智能客服", traits: "高频短文本 · 意图路由", unit: "按 tokens",
    pricing_basis: "按输入/输出 tokens；可按意图分流到经济/均衡/旗舰档。",
    models: "GPT-5.4 mini / Gemini 3.8 Flash / Doubao Seed Lite",
    cost_drivers: ["月调用量", "意图复杂度", "多轮对话轮次", "缓存命中率"],
    optimization: "FAQ 走经济档，复杂投诉转均衡档；系统提示、固定话术和商品知识缓存。"
  },
  {
    id: "rag", category: "文本与知识", name: "RAG 知识问答", traits: "长输入 · 知识检索", unit: "按 tokens",
    pricing_basis: "输入 tokens 占主导；检索片段、历史对话和系统提示共同计费。",
    models: "GPT-5.4 / Claude Sonnet 5.5 / Qwen4-Max",
    cost_drivers: ["top-k 与片段长度", "重排与去冗余", "缓存命中", "多轮历史"],
    optimization: "先压缩上下文和 top-k，再考虑降档；固定知识片段缓存。"
  },
  {
    id: "content", category: "文本与知识", name: "内容生成", traits: "输出主导 · 创意生成", unit: "按 tokens",
    pricing_basis: "输出 tokens 占主导；思维链会放大输出。",
    models: "Claude Opus 5.5 / GPT-5.5 / Gemini 4 Argon",
    cost_drivers: ["输出长度", "思维链", "重试/改写", "图片/排版工具"],
    optimization: "控制最大输出、结构化模板、分段生成；常规文案走均衡档。"
  },
  {
    id: "doc", category: "文本与知识", name: "文档审查", traits: "超长输入 · 条款审查", unit: "按 tokens",
    pricing_basis: "50K 级输入可能触发长上下文阶梯价。",
    models: "GPT-5.5 / Claude Opus 5.5 / Gemini 4 Argon",
    cost_drivers: ["文档长度", "分段策略", "长上下文溢价", "复核轮次"],
    optimization: "分段审查 + 摘要汇总；只送相关条款，固定模板缓存。"
  },
  {
    id: "batch", category: "文本与知识", name: "批量数据清洗", traits: "可离线 · 大批量", unit: "按 tokens",
    pricing_basis: "Batch 五折/错峰价是主要杠杆。",
    models: "DeepSeek V4.1 Flash / GPT-5.4 mini / Qwen3.8-Flash",
    cost_drivers: ["批量规模", "Batch 折扣", "错峰时段", "抽检比例"],
    optimization: "优先 Batch 和错峰；经济档 + 抽检回滚。"
  },
  {
    id: "translate", category: "文本与知识", name: "翻译 / 本地化", traits: "多语言 · 字符/ token 计费", unit: "按字符 / tokens",
    pricing_basis: "按源/目标字符数或 tokens；部分厂商按百万字符计费。",
    models: "GPT-5.4 / Gemini 3.8 Flash / Qwen3.8-Flash / DeepSeek V4.1 Flash",
    cost_drivers: ["字符/ token 量", "语种对", "术语库与后编辑", "批量/实时"],
    optimization: "术语库和翻译记忆缓存；批量走 Batch；低风险语种用经济档。",
    best_model: "GPT-5.4", best_note: "术语密集、长文档翻译更稳",
    value_model: "Qwen3.8-Flash", value_note: "常规语种与短文本够用，成本更低"
  },
  {
    id: "image-understanding", category: "多模态与实时", name: "图片理解 / OCR", traits: "视觉输入 · 按图片/视觉 tokens", unit: "按图片 / 视觉 tokens",
    pricing_basis: "按图片张数/分辨率折算视觉 tokens；高分辨率会显著放大。",
    models: "GPT-5.5 Vision / Gemini 4 Argon / Claude Opus 5.5 / Qwen-VL / Doubao Vision",
    cost_drivers: ["图片数量", "分辨率", "多图/视频帧", "输出长度"],
    optimization: "压缩/裁剪图片；低风险场景降分辨率；批量图片走 Batch；缓存重复图片特征。",
    best_model: "Gemini 4 Argon", best_note: "多图、图表与复杂版式理解更稳",
    value_model: "Qwen-VL", value_note: "常规 OCR、图片分类够用，价格带更低"
  },
  {
    id: "image-generation", category: "多模态与实时", name: "图片生成 / 设计", traits: "图片输出 · 按张计费", unit: "按图片张数",
    pricing_basis: "按图片张数 × 分辨率/质量；编辑、重绘、放大另计。",
    models: "GPT Image / Gemini Imagen / 豆包 Seedream / 通义万相",
    cost_drivers: ["张数", "分辨率/质量", "重绘次数", "编辑/放大"],
    optimization: "先低分辨率草稿再放大；控制重绘；模板化 prompt；批量任务错峰。",
    best_model: "GPT Image", best_note: "指令遵循与细节一致性更稳",
    value_model: "豆包 Seedream", value_note: "批量草稿与常规商拍够用，成本更低"
  },
  {
    id: "voice-service", category: "多模态与实时", name: "语音客服（ASR + LLM + TTS）", traits: "三段式语音链路", unit: "按音频分钟 / 字符",
    pricing_basis: "ASR 按音频分钟 + LLM tokens + TTS 按字符/音频分钟。",
    models: "豆包语音 / 通义语音 / MiniMax Audio / OpenAI Audio",
    cost_drivers: ["通话时长", "并发路数", "TTS 字符数", "转写/重试"],
    optimization: "VAD 截断静音；短回复；缓存固定话术；ASR/TTS 分级。",
    best_model: "豆包语音", best_note: "中文 ASR/TTS 链路成熟，延迟低",
    value_model: "通义语音", value_note: "常规客服话术够用，按分钟成本更低"
  },
  {
    id: "realtime-voice", category: "多模态与实时", name: "实时语音 Agent", traits: "实时双工 · 按会话时长", unit: "按音频分钟",
    pricing_basis: "按音频分钟/会话时长；双向流式、打断和工具调用会增加计费时长。",
    models: "OpenAI Realtime / Gemini Live / 豆包实时语音 / MiniMax",
    cost_drivers: ["会话时长", "双向流式", "打断/重连", "工具调用"],
    optimization: "控制会话时长；VAD 与静音检测；断线重连退避；简单意图走低延迟小模型。",
    best_model: "OpenAI Realtime", best_note: "双工、打断与低延迟体验成熟",
    value_model: "豆包实时语音", value_note: "简单问答与国内部署更友好"
  },
  {
    id: "video-generation", category: "多模态与实时", name: "视频生成 / 剪辑", traits: "视频输出 · 按秒/分辨率", unit: "按视频秒数",
    pricing_basis: "按视频秒数 × 分辨率/帧率；重生成、延长、配音另计。",
    models: "Sora / Veo / 可灵 / 即梦",
    cost_drivers: ["视频时长", "分辨率/帧率", "重生成次数", "配音/剪辑"],
    optimization: "分镜草稿先低分辨率；控制重生成；模板化镜头；批量错峰。",
    best_model: "Sora", best_note: "复杂镜头与主体一致性更强",
    value_model: "可灵", value_note: "短视频草稿与常规镜头够用，成本更低"
  },
  {
    id: "code", category: "数据与 Agent", name: "代码 / Agent", traits: "长上下文 · 多轮 Agent", unit: "按 tokens",
    pricing_basis: "代码库、工具返回、历史消息和思维链叠加。",
    models: "Claude Sonnet 5.5 / GPT-5.5 / Gemini 3.8 Flash",
    cost_drivers: ["仓库上下文", "Agent 循环", "工具输出长度", "缓存命中"],
    optimization: "缓存仓库上下文、限制循环、工具结果摘要、失败快速降级。"
  },
  {
    id: "data-analysis", category: "数据与 Agent", name: "数据分析 / Text-to-SQL", traits: "工具调用 · 结果集回传", unit: "按 tokens + 工具",
    pricing_basis: "按输入/输出 tokens + SQL 执行/工具调用；结果集回传会放大输入。",
    models: "GPT-5.5 / Claude Sonnet 5.5 / Qwen4-Max / DeepSeek V4 Pro",
    cost_drivers: ["表结构/样本注入", "SQL 重试", "结果集回传", "多轮追问"],
    optimization: "只注入相关表结构；结果集摘要；SQL 失败快速降级；缓存 schema。",
    best_model: "GPT-5.5", best_note: "复杂 SQL、多表推理更稳",
    value_model: "DeepSeek V4 Pro", value_note: "常规取数与报表够用，成本更低"
  },
  {
    id: "embedding", category: "数据与 Agent", name: "Embedding / 语义检索", traits: "检索侧 · 按量 embedding", unit: "按 input tokens",
    pricing_basis: "按百万输入 tokens；向量存储与检索另计。",
    models: "OpenAI Embedding / Gemini Embedding / Qwen Embedding / 豆包 Embedding",
    cost_drivers: ["文档总量", "切片大小", "重建频率", "向量存储"],
    optimization: "增量更新、合理切片、冷热分层；避免全量重建。",
    best_model: "OpenAI Embedding", best_note: "生态成熟、检索效果稳定",
    value_model: "Qwen Embedding", value_note: "中文检索够用，按量成本更低"
  },
  {
    id: "computer-use", category: "数据与 Agent", name: "Computer Use / 浏览器自动化", traits: "视觉 + 工具 · 长会话", unit: "按 tokens + 截图",
    pricing_basis: "按输入/输出 tokens + 截图视觉 token + 工具调用。",
    models: "GPT-5.5 / Claude Opus 5.5 / Gemini 4 Argon / Doubao Seed Pro",
    cost_drivers: ["截图分辨率/频率", "会话时长", "工具调用次数", "失败重试"],
    optimization: "降低截图频率/分辨率；动作批处理；失败快速中止；缓存页面上下文。",
    best_model: "Claude Opus 5.5", best_note: "长会话与复杂界面操作更稳",
    value_model: "Doubao Seed Pro", value_note: "标准页面自动化够用，成本更低"
  }
];
