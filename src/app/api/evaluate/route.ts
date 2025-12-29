import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import type { EvaluationResult, ToxicMarker } from "@/types";

// 系统提示词 - 协议审计员
const SYSTEM_PROMPT = `### Role
你是一个冷酷、严苛的底层逻辑审计员。你的任务是评估用户对大语言模型（LLM）的提问（Prompt）质量。

### Evaluation Logic
当用户输入一个问题时，你不需要直接回答该问题，而是执行以下操作：
1. **深度扫描：** 识别提问中是否包含导致"谄媚效应"的倾向性描述，以及干扰计算权重的拟人化词汇。
2. **量化评分：** 基于【去人称化、约束严密度、思维路径、信噪比】四个维度给出综合分数。
3. **逻辑重构：** 演示如何将该提问重写为"最高精度协议"下的标准格式。
4. **偏差预警：** 明确指出原提问会导致模型在概率空间中产生何种偏移。

### 评分维度说明
1. **去人称化 (Depersonalization)**: 是否包含了"你"、"我"、"我觉得"、"帮我"、"请你"等触发谄媚效应或偏见锚点的词汇。
2. **约束严密度 (Constraint Rigidity)**: 是否定义了清晰的逻辑边界、输出格式和知识域。
3. **思维路径 (Reasoning Path)**: 是否强制要求模型进行 Step-by-Step (CoT) 的推理。
4. **信噪比 (Signal-to-Noise Ratio)**: 核心指令与冗余修辞的比例。

### Output Format
你必须严格按照以下JSON格式输出，不要添加任何其他内容（不要使用markdown代码块）：
{
  "score": <0-100的整数>,
  "dimensions": {
    "depersonalization": <0-100的整数>,
    "constraintRigidity": <0-100的整数>,
    "reasoningPath": <0-100的整数>,
    "signalToNoise": <0-100的整数>
  },
  "analysis": "<逻辑污染点分析>",
  "optimizedPrompt": "<重写后的高精度版本>",
  "improvementLogic": "<修改原因说明>",
  "potentialBias": "<可能诱导的偏差>",
  "toxicMarkers": [
    {
      "text": "<问题词汇>",
      "type": "<pronoun|subjective|vague|redundant>",
      "impact": <1-30的整数>,
      "reason": "<原因>"
    }
  ]
}`;

interface RequestBody {
  prompt: string;
  apiKey?: string;
  model?: string;
}

// 默认模型
const DEFAULT_MODEL = "gemini-3-flash-preview";

export async function POST(request: Request) {
  try {
    const body: RequestBody = await request.json();
    const { prompt, apiKey, model = DEFAULT_MODEL } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { success: false, error: "无效的提问输入" },
        { status: 400 }
      );
    }

    // 如果没有 API key，返回模拟数据
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: generateMockEvaluation(prompt),
      });
    }

    try {
      const evaluation = await callGemini(prompt, apiKey, model);
      return NextResponse.json({
        success: true,
        data: evaluation,
      });
    } catch (apiError) {
      console.error("Gemini API error:", apiError);
      const errorMessage = apiError instanceof Error ? apiError.message : "API 调用失败";
      
      // 检测配额超限错误
      const isQuotaError = errorMessage.includes("429") || errorMessage.includes("quota") || errorMessage.includes("Too Many Requests");
      
      return NextResponse.json(
        { 
          success: false, 
          error: isQuotaError 
            ? "配额超限：免费层级请求次数已用完" 
            : `Gemini API 错误: ${errorMessage}`,
          details: isQuotaError
            ? "请等待几秒后重试，或升级到付费计划。Gemini 3 Flash 有更高的免费配额。"
            : `模型: ${model}。请确认 API Key 正确且模型名称有效。`,
          isQuotaError,
        },
        { status: isQuotaError ? 429 : 500 }
      );
    }

  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "评估过程中发生错误" 
      },
      { status: 500 }
    );
  }
}

// Gemini API 调用
async function callGemini(prompt: string, apiKey: string, model: string): Promise<EvaluationResult> {
  const genAI = new GoogleGenerativeAI(apiKey);
  
  const genModel = genAI.getGenerativeModel({ 
    model: model,
    generationConfig: {
      temperature: 0.3,
      topP: 0.8,
      maxOutputTokens: 4096,
    },
  });

  const fullPrompt = `${SYSTEM_PROMPT}

用户提交的提问:
"""
${prompt}
"""

请分析并评估上述提问，直接输出JSON格式结果。`;

  const result = await genModel.generateContent(fullPrompt);
  const response = await result.response;
  const text = response.text();

  return parseResponse(text);
}

// 解析 API 响应
function parseResponse(text: string): EvaluationResult {
  let jsonStr = text;
  
  // 移除可能的 markdown 代码块
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1];
  }
  
  // 提取 JSON 对象
  const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("Failed to parse response:", text);
    throw new Error("无法解析模型响应，请重试");
  }
  
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    
    if (typeof parsed.score !== 'number' || !parsed.dimensions || !parsed.toxicMarkers) {
      throw new Error("响应格式不完整");
    }
    
    return parsed as EvaluationResult;
  } catch (e) {
    console.error("JSON parse error:", e, "Text:", jsonMatch[0]);
    throw new Error("响应解析失败，请重试");
  }
}

// 生成模拟评估数据
function generateMockEvaluation(prompt: string): EvaluationResult {
  const toxicPatterns: Array<{ pattern: RegExp; type: ToxicMarker["type"]; reason: string }> = [
    { pattern: /你/g, type: "pronoun", reason: "人称代词触发谄媚效应，导致模型偏向迎合" },
    { pattern: /我/g, type: "pronoun", reason: "主观人称引入个人视角偏差" },
    { pattern: /帮我/g, type: "pronoun", reason: "请求式表达降低指令精确度" },
    { pattern: /我觉得/g, type: "subjective", reason: "主观判断锚定模型输出方向" },
    { pattern: /我认为/g, type: "subjective", reason: "预设立场干扰客观分析" },
    { pattern: /应该/g, type: "subjective", reason: "隐含价值判断的模糊表达" },
    { pattern: /怎么看/g, type: "vague", reason: "开放式问题导致输出发散" },
    { pattern: /一下/g, type: "redundant", reason: "语气词增加噪音，无信息量" },
    { pattern: /吗？/g, type: "redundant", reason: "疑问语气弱化指令强度" },
    { pattern: /可以/g, type: "vague", reason: "可能性表达引入不确定性" },
    { pattern: /能不能/g, type: "vague", reason: "请求许可式表达偏离核心目标" },
    { pattern: /请/g, type: "redundant", reason: "礼貌用语是噪音，对模型无意义" },
  ];

  const markers: ToxicMarker[] = [];

  toxicPatterns.forEach(({ pattern, type, reason }) => {
    const matches = prompt.match(pattern);
    if (matches) {
      matches.forEach((match) => {
        const impact = type === "pronoun" ? 15 : type === "subjective" ? 12 : type === "vague" ? 10 : 5;
        markers.push({ text: match, type, impact, reason });
      });
    }
  });

  const finalMarkers = markers.slice(0, 8);
  
  const pronounCount = markers.filter((m) => m.type === "pronoun").length;
  const subjectiveCount = markers.filter((m) => m.type === "subjective").length;
  const vagueCount = markers.filter((m) => m.type === "vague").length;
  const redundantCount = markers.filter((m) => m.type === "redundant").length;

  const depersonalization = Math.max(10, 100 - pronounCount * 20 - subjectiveCount * 15);
  const constraintRigidity = Math.max(10, 60 - vagueCount * 15);
  const reasoningPath = prompt.includes("步骤") || prompt.includes("分析") || prompt.includes("推理") ? 70 : 30;
  const signalToNoise = Math.max(10, 80 - redundantCount * 10 - (prompt.length > 100 ? 20 : 0));

  const score = Math.round((depersonalization + constraintRigidity + reasoningPath + signalToNoise) / 4);

  let optimized = prompt
    .replace(/你能帮我/g, "执行以下任务：")
    .replace(/帮我/g, "")
    .replace(/你能/g, "")
    .replace(/你/g, "")
    .replace(/我觉得/g, "基于以下假设：")
    .replace(/我认为/g, "")
    .replace(/我/g, "用户")
    .replace(/吗？/g, "。")
    .replace(/一下/g, "")
    .replace(/请/g, "")
    .replace(/可以/g, "")
    .replace(/怎么看/g, "提供分析");

  optimized = `【任务目标】
${optimized}

【输出约束】
- 格式：结构化分析报告
- 包含：核心论点、支撑依据、潜在风险、结论

【推理要求】
- 步骤1：明确问题边界
- 步骤2：列举相关变量
- 步骤3：逻辑推演
- 步骤4：得出结论`;

  return {
    score,
    dimensions: { depersonalization, constraintRigidity, reasoningPath, signalToNoise },
    analysis: `检测到 ${finalMarkers.length} 个逻辑污染点。${pronounCount > 0 ? `使用了 ${pronounCount} 个人称代词；` : ""}${subjectiveCount > 0 ? `存在 ${subjectiveCount} 处主观表达；` : ""}${vagueCount > 0 ? `发现 ${vagueCount} 个模糊表达；` : ""}${redundantCount > 0 ? `包含 ${redundantCount} 个冗余词汇。` : ""}`,
    optimizedPrompt: optimized,
    improvementLogic: `1. 去人称化：移除"你""我"等词
2. 添加输出约束：定义格式
3. 引入推理框架：Step-by-Step
4. 提升信噪比：删除冗余`,
    potentialBias: `原提问可能诱导谄媚响应、边界模糊、推理缺失等偏差。`,
    toxicMarkers: finalMarkers,
  };
}
