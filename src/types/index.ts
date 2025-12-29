// 评估结果类型
export interface EvaluationResult {
  score: number;
  dimensions: {
    depersonalization: number;      // 去人称化
    constraintRigidity: number;     // 约束严密度
    reasoningPath: number;          // 思维路径
    signalToNoise: number;          // 信噪比
  };
  analysis: string;                 // 具体的逻辑污染点分析
  optimizedPrompt: string;          // 重写后的高精度版本
  improvementLogic: string;         // 修改的底层原因
  potentialBias: string;            // 原提问可能诱导的错误输出方向
  toxicMarkers: ToxicMarker[];      // 毒素标记点
}

// 毒素标记
export interface ToxicMarker {
  text: string;           // 问题词汇
  type: 'pronoun' | 'subjective' | 'vague' | 'redundant';  // 类型
  impact: number;         // 影响分数
  reason: string;         // 原因说明
}

// 种子问题
export interface SeedPrompt {
  id: string;
  category: string;
  title: string;
  prompt: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

// API 响应
export interface APIResponse {
  success: boolean;
  data?: EvaluationResult;
  error?: string;
}

// 用户类型
export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;  // 简化版，实际应使用加密
  createdAt: number;
  avatar?: string;
}

// 用户会话
export interface UserSession {
  userId: string;
  username: string;
  email: string;
  loginAt: number;
}

// 评估历史记录
export interface EvaluationHistory {
  id: string;
  userId: string;
  timestamp: number;
  originalPrompt: string;
  score: number;
  dimensions: EvaluationResult['dimensions'];
  toxicMarkers: ToxicMarker[];
}

// 用户统计数据
export interface UserStats {
  userId: string;
  totalEvaluations: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  scoreHistory: { date: string; score: number }[];
  dimensionAverages: {
    depersonalization: number;
    constraintRigidity: number;
    reasoningPath: number;
    signalToNoise: number;
  };
  commonErrors: {
    type: ToxicMarker['type'];
    count: number;
    examples: string[];
  }[];
  weakestDimension: string;
  strongestDimension: string;
  improvementTrend: 'improving' | 'declining' | 'stable';
}

// AI 生成的引导问题
export interface GeneratedPrompt {
  id: string;
  category: string;
  title: string;
  prompt: string;
  difficulty: 'easy' | 'medium' | 'hard';
  targetDimension: keyof EvaluationResult['dimensions'];
  focusArea: string;
}

// 应用状态
export interface AppState {
  inputPrompt: string;
  isEvaluating: boolean;
  result: EvaluationResult | null;
  history: EvaluationHistory[];
}
