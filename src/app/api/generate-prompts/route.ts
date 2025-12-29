import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import type { GeneratedPrompt, UserStats } from "@/types";

interface RequestBody {
  apiKey?: string;
  model?: string;
  userStats?: UserStats;
  focusDimension?: string;
}

const DEFAULT_MODEL = "gemini-3-flash-preview";

const SYSTEM_PROMPT = `你是一个 Prompt 训练题目生成器。你的任务是根据用户的薄弱维度，生成针对性的练习题目。

### 背景说明
用户正在学习如何写出高精度的 AI 提问（Prompt）。评估维度包括：
1. depersonalization（去人称化）：避免使用"你""我"等主观词汇
2. constraintRigidity（约束严密度）：定义清晰的输出格式和边界
3. reasoningPath（思维路径）：要求模型进行步骤化推理
4. signalToNoise（信噪比）：精简冗余表达，保留核心指令

### 任务
根据用户的薄弱维度，生成 3 个练习题目。每个题目应该：
1. 故意包含该维度的常见错误
2. 让用户识别和修正这些错误
3. 难度递进

### 输出格式
严格返回以下 JSON 格式，不要添加任何其他内容：
{
  "prompts": [
    {
      "id": "unique-id-1",
      "category": "场景分类",
      "title": "题目标题",
      "prompt": "包含错误的示例提问",
      "difficulty": "easy|medium|hard",
      "targetDimension": "depersonalization|constraintRigidity|reasoningPath|signalToNoise",
      "focusArea": "该题目重点训练的错误类型说明"
    }
  ]
}`;

export async function POST(request: Request) {
  try {
    const body: RequestBody = await request.json();
    const { apiKey, model = DEFAULT_MODEL, userStats, focusDimension } = body;

    // 如果没有 API key，返回预设的题目
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: generateDefaultPrompts(focusDimension || userStats?.weakestDimension),
      });
    }

    // 构建用户上下文
    let userContext = "";
    if (userStats) {
      userContext = `
用户统计数据：
- 总评估次数：${userStats.totalEvaluations}
- 平均得分：${userStats.averageScore}
- 最弱维度：${userStats.weakestDimension}（平均 ${userStats.dimensionAverages[userStats.weakestDimension as keyof typeof userStats.dimensionAverages]} 分）
- 常犯错误：${userStats.commonErrors.slice(0, 3).map(e => `${e.type}(${e.count}次)`).join("、")}

请针对用户的最弱维度「${userStats.weakestDimension}」生成练习题目。`;
    } else if (focusDimension) {
      userContext = `请针对维度「${focusDimension}」生成练习题目。`;
    } else {
      userContext = `请生成综合性的练习题目，覆盖各个维度。`;
    }

    const fullPrompt = `${SYSTEM_PROMPT}\n\n${userContext}`;

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const genModel = genAI.getGenerativeModel({ 
        model: model,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      });
      
      const result = await genModel.generateContent(fullPrompt);
      const responseText = result.response.text();

      // 移除可能的 markdown 代码块
      let jsonStr = responseText;
      const codeBlockMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (codeBlockMatch) {
        jsonStr = codeBlockMatch[1];
      }

      // 解析响应
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("无法解析模型响应");
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      return NextResponse.json({
        success: true,
        data: parsed.prompts as GeneratedPrompt[],
      });
    } catch (apiError) {
      console.error("Gemini API error:", apiError);
      // API 调用失败时返回默认题目
      return NextResponse.json({
        success: true,
        data: generateDefaultPrompts(focusDimension || userStats?.weakestDimension),
      });
    }

  } catch (error) {
    console.error("Generate prompts error:", error);
    return NextResponse.json({
      success: true,
      data: generateDefaultPrompts(),
    });
  }
}

// 默认练习题目
function generateDefaultPrompts(focusDimension?: string): GeneratedPrompt[] {
  const allPrompts: Record<string, GeneratedPrompt[]> = {
    depersonalization: [
      {
        id: "dep-1",
        category: "人称代词训练",
        title: "请求帮助型",
        prompt: "你能帮我分析一下这个问题吗？我觉得这很重要。",
        difficulty: "easy",
        targetDimension: "depersonalization",
        focusArea: "识别并消除'你''我'等人称代词",
      },
      {
        id: "dep-2",
        category: "人称代词训练",
        title: "主观判断型",
        prompt: "我认为 React 比 Vue 好用，你同意吗？能给我一些建议吗？",
        difficulty: "medium",
        targetDimension: "depersonalization",
        focusArea: "消除主观判断和请求认同的表达",
      },
      {
        id: "dep-3",
        category: "人称代词训练",
        title: "情感诉求型",
        prompt: "我真的很困惑，你能不能用简单的话帮我解释一下量子计算？我是小白。",
        difficulty: "hard",
        targetDimension: "depersonalization",
        focusArea: "移除情感词汇和自我贬低表达",
      },
    ],
    constraintRigidity: [
      {
        id: "con-1",
        category: "约束训练",
        title: "无格式要求",
        prompt: "给我讲讲人工智能的发展历史。",
        difficulty: "easy",
        targetDimension: "constraintRigidity",
        focusArea: "添加明确的输出格式要求",
      },
      {
        id: "con-2",
        category: "约束训练",
        title: "边界模糊型",
        prompt: "帮我写一篇关于气候变化的文章，要写得好一点。",
        difficulty: "medium",
        targetDimension: "constraintRigidity",
        focusArea: "定义清晰的长度、风格、结构边界",
      },
      {
        id: "con-3",
        category: "约束训练",
        title: "多任务混合型",
        prompt: "分析一下特斯拉股票，顺便预测一下明年的走势，再给点投资建议。",
        difficulty: "hard",
        targetDimension: "constraintRigidity",
        focusArea: "分离任务并为每个任务定义独立约束",
      },
    ],
    reasoningPath: [
      {
        id: "rea-1",
        category: "推理训练",
        title: "直接索要结论",
        prompt: "这个代码有 bug 吗？",
        difficulty: "easy",
        targetDimension: "reasoningPath",
        focusArea: "要求分步骤分析而非直接给结论",
      },
      {
        id: "rea-2",
        category: "推理训练",
        title: "跳跃式提问",
        prompt: "我应该创业还是继续打工？给个答案。",
        difficulty: "medium",
        targetDimension: "reasoningPath",
        focusArea: "添加决策框架和考量因素",
      },
      {
        id: "rea-3",
        category: "推理训练",
        title: "复杂决策型",
        prompt: "比较 Python、JavaScript 和 Go，哪个最好？",
        difficulty: "hard",
        targetDimension: "reasoningPath",
        focusArea: "定义比较维度和评估标准",
      },
    ],
    signalToNoise: [
      {
        id: "sig-1",
        category: "信噪比训练",
        title: "过度礼貌型",
        prompt: "您好，请问可以麻烦您帮我看一下这个问题吗？非常感谢！",
        difficulty: "easy",
        targetDimension: "signalToNoise",
        focusArea: "删除无信息量的礼貌用语",
      },
      {
        id: "sig-2",
        category: "信噪比训练",
        title: "重复表述型",
        prompt: "我想知道，我很好奇，我很想了解一下，关于机器学习的入门方法是什么？",
        difficulty: "medium",
        targetDimension: "signalToNoise",
        focusArea: "合并重复表达，保留核心信息",
      },
      {
        id: "sig-3",
        category: "信噪比训练",
        title: "背景冗余型",
        prompt: "我是一个刚毕业的学生，之前学的是计算机专业，现在想转行做数据分析，因为我觉得这个行业很有前景，而且薪资也不错，所以想请教一下入门路径。",
        difficulty: "hard",
        targetDimension: "signalToNoise",
        focusArea: "提炼核心问题，精简背景信息",
      },
    ],
  };

  if (focusDimension && allPrompts[focusDimension]) {
    return allPrompts[focusDimension];
  }

  // 返回综合性题目
  return [
    allPrompts.depersonalization[0],
    allPrompts.constraintRigidity[1],
    allPrompts.reasoningPath[0],
    allPrompts.signalToNoise[1],
  ];
}
