import type { User, UserSession, EvaluationHistory, UserStats, EvaluationResult } from "@/types";

const USERS_KEY = "prompt-lab-users";
const SESSION_KEY = "prompt-lab-session";
const HISTORY_KEY = "prompt-lab-history";

// 简单的哈希函数（实际生产环境应使用 bcrypt 等）
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

// 生成唯一 ID
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// 获取所有用户
export function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

// 保存用户
function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// 注册用户
export function registerUser(username: string, email: string, password: string): { success: boolean; error?: string; user?: User } {
  const users = getUsers();
  
  // 检查用户名是否已存在
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: "用户名已存在" };
  }
  
  // 检查邮箱是否已存在
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: "邮箱已被注册" };
  }
  
  const newUser: User = {
    id: generateId(),
    username,
    email,
    passwordHash: simpleHash(password),
    createdAt: Date.now(),
  };
  
  users.push(newUser);
  saveUsers(users);
  
  return { success: true, user: newUser };
}

// 登录用户
export function loginUser(usernameOrEmail: string, password: string): { success: boolean; error?: string; session?: UserSession } {
  const users = getUsers();
  const user = users.find(
    u => u.username.toLowerCase() === usernameOrEmail.toLowerCase() || 
         u.email.toLowerCase() === usernameOrEmail.toLowerCase()
  );
  
  if (!user) {
    return { success: false, error: "用户不存在" };
  }
  
  if (user.passwordHash !== simpleHash(password)) {
    return { success: false, error: "密码错误" };
  }
  
  const session: UserSession = {
    userId: user.id,
    username: user.username,
    email: user.email,
    loginAt: Date.now(),
  };
  
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  
  return { success: true, session };
}

// 获取当前会话
export function getCurrentSession(): UserSession | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

// 登出
export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

// 获取用户的评估历史
export function getUserHistory(userId: string): EvaluationHistory[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(HISTORY_KEY);
  const allHistory: EvaluationHistory[] = data ? JSON.parse(data) : [];
  return allHistory.filter(h => h.userId === userId).sort((a, b) => b.timestamp - a.timestamp);
}

// 保存评估历史
export function saveEvaluationHistory(userId: string, prompt: string, result: EvaluationResult): void {
  const data = localStorage.getItem(HISTORY_KEY);
  const allHistory: EvaluationHistory[] = data ? JSON.parse(data) : [];
  
  const newRecord: EvaluationHistory = {
    id: generateId(),
    userId,
    timestamp: Date.now(),
    originalPrompt: prompt,
    score: result.score,
    dimensions: result.dimensions,
    toxicMarkers: result.toxicMarkers,
  };
  
  allHistory.push(newRecord);
  
  // 只保留最近 100 条记录
  const userHistory = allHistory.filter(h => h.userId === userId);
  if (userHistory.length > 100) {
    const toRemove = userHistory.slice(0, userHistory.length - 100).map(h => h.id);
    const filtered = allHistory.filter(h => !toRemove.includes(h.id));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } else {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(allHistory));
  }
}

// 计算用户统计数据
export function calculateUserStats(userId: string): UserStats {
  const history = getUserHistory(userId);
  
  if (history.length === 0) {
    return {
      userId,
      totalEvaluations: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      scoreHistory: [],
      dimensionAverages: {
        depersonalization: 0,
        constraintRigidity: 0,
        reasoningPath: 0,
        signalToNoise: 0,
      },
      commonErrors: [],
      weakestDimension: "depersonalization",
      strongestDimension: "depersonalization",
      improvementTrend: "stable",
    };
  }
  
  // 基础统计
  const scores = history.map(h => h.score);
  const totalEvaluations = history.length;
  const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);
  
  // 分数历史（按天聚合）
  const scoreByDate: Record<string, number[]> = {};
  history.forEach(h => {
    const date = new Date(h.timestamp).toISOString().split('T')[0];
    if (!scoreByDate[date]) scoreByDate[date] = [];
    scoreByDate[date].push(h.score);
  });
  
  const scoreHistory = Object.entries(scoreByDate)
    .map(([date, scores]) => ({
      date,
      score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30); // 最近 30 天
  
  // 维度平均分
  const dimensionAverages = {
    depersonalization: Math.round(history.reduce((a, h) => a + h.dimensions.depersonalization, 0) / history.length),
    constraintRigidity: Math.round(history.reduce((a, h) => a + h.dimensions.constraintRigidity, 0) / history.length),
    reasoningPath: Math.round(history.reduce((a, h) => a + h.dimensions.reasoningPath, 0) / history.length),
    signalToNoise: Math.round(history.reduce((a, h) => a + h.dimensions.signalToNoise, 0) / history.length),
  };
  
  // 常见错误统计
  const errorCounts: Record<string, { count: number; examples: Set<string> }> = {
    pronoun: { count: 0, examples: new Set() },
    subjective: { count: 0, examples: new Set() },
    vague: { count: 0, examples: new Set() },
    redundant: { count: 0, examples: new Set() },
  };
  
  history.forEach(h => {
    h.toxicMarkers.forEach(m => {
      errorCounts[m.type].count++;
      if (errorCounts[m.type].examples.size < 5) {
        errorCounts[m.type].examples.add(m.text);
      }
    });
  });
  
  const commonErrors = Object.entries(errorCounts)
    .map(([type, data]) => ({
      type: type as any,
      count: data.count,
      examples: Array.from(data.examples),
    }))
    .sort((a, b) => b.count - a.count);
  
  // 最弱和最强维度
  const dimensionEntries = Object.entries(dimensionAverages) as [keyof typeof dimensionAverages, number][];
  const sortedDimensions = dimensionEntries.sort((a, b) => a[1] - b[1]);
  const weakestDimension = sortedDimensions[0][0];
  const strongestDimension = sortedDimensions[sortedDimensions.length - 1][0];
  
  // 进步趋势
  let improvementTrend: 'improving' | 'declining' | 'stable' = 'stable';
  if (scoreHistory.length >= 3) {
    const recentScores = scoreHistory.slice(-5).map(s => s.score);
    const earlyScores = scoreHistory.slice(0, Math.min(5, scoreHistory.length)).map(s => s.score);
    const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    const earlyAvg = earlyScores.reduce((a, b) => a + b, 0) / earlyScores.length;
    
    if (recentAvg > earlyAvg + 5) {
      improvementTrend = 'improving';
    } else if (recentAvg < earlyAvg - 5) {
      improvementTrend = 'declining';
    }
  }
  
  return {
    userId,
    totalEvaluations,
    averageScore,
    highestScore,
    lowestScore,
    scoreHistory,
    dimensionAverages,
    commonErrors,
    weakestDimension,
    strongestDimension,
    improvementTrend,
  };
}

// 获取用户需要强化的维度
export function getWeakDimensions(userId: string): { dimension: string; score: number; description: string }[] {
  const stats = calculateUserStats(userId);
  
  const dimensionInfo: Record<string, string> = {
    depersonalization: "去人称化 - 避免使用'我''你'等主观词汇",
    constraintRigidity: "约束严密度 - 定义清晰的输出格式和边界",
    reasoningPath: "思维路径 - 要求模型进行步骤化推理",
    signalToNoise: "信噪比 - 精简冗余表达，保留核心指令",
  };
  
  return Object.entries(stats.dimensionAverages)
    .map(([dim, score]) => ({
      dimension: dim,
      score,
      description: dimensionInfo[dim],
    }))
    .filter(d => d.score < 60) // 低于 60 分的维度需要强化
    .sort((a, b) => a.score - b.score);
}

