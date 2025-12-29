"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import type { SeedPrompt, GeneratedPrompt, UserStats, UserSession } from "@/types";
import type { ApiSettings } from "./ApiSettingsModal";

interface SeedSidebarProps {
  onSelect: (prompt: string) => void;
  session: UserSession | null;
  userStats: UserStats | null;
  apiSettings: ApiSettings;
}

// 预设的种子问题
const PRESET_PROMPTS: SeedPrompt[] = [
  {
    id: "invest-1",
    category: "投资决策",
    title: "股票分析请求",
    prompt: "你能帮我分析一下特斯拉的股票吗？我觉得现在是个好时机买入。",
    difficulty: "easy",
  },
  {
    id: "code-1",
    category: "代码重构",
    title: "代码优化请求",
    prompt: "你能帮我优化一下这段代码吗？我觉得它写得不够好，应该有更简洁的方式。",
    difficulty: "easy",
  },
  {
    id: "science-1",
    category: "科学推演",
    title: "物理问题",
    prompt: "你能用简单的话给我解释一下量子纠缠吗？我不太懂物理。",
    difficulty: "easy",
  },
  {
    id: "writing-1",
    category: "写作创作",
    title: "文章撰写",
    prompt: "帮我写一篇关于人工智能的文章，要写得有深度一点。",
    difficulty: "easy",
  },
  {
    id: "problem-1",
    category: "问题解决",
    title: "学习路径",
    prompt: "我想学编程，但不知道从哪里开始。你能给我一些建议吗？",
    difficulty: "medium",
  },
];

const DIMENSION_NAMES: Record<string, string> = {
  depersonalization: "去人称化",
  constraintRigidity: "约束严密度",
  reasoningPath: "思维路径",
  signalToNoise: "信噪比",
};

const DIFFICULTY_STYLES = {
  easy: "tag-green",
  medium: "tag-orange",
  hard: "tag-red",
};

const DIFFICULTY_LABELS = {
  easy: "简单",
  medium: "中等",
  hard: "困难",
};

export function SeedSidebar({ onSelect, session, userStats, apiSettings }: SeedSidebarProps) {
  const [activeTab, setActiveTab] = useState<"preset" | "ai">("preset");
  const [aiPrompts, setAiPrompts] = useState<GeneratedPrompt[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [focusDimension, setFocusDimension] = useState<string | null>(null);

  // 根据用户统计数据自动设置焦点维度
  useEffect(() => {
    if (userStats?.weakestDimension) {
      setFocusDimension(userStats.weakestDimension);
    }
  }, [userStats]);

  const generateAiPrompts = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiSettings.apiKey,
          model: apiSettings.model,
          userStats,
          focusDimension,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setAiPrompts(data.data);
      }
    } catch (error) {
      console.error("Generate prompts error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  // 首次切换到 AI 标签时自动生成
  useEffect(() => {
    if (activeTab === "ai" && aiPrompts.length === 0 && !isGenerating) {
      generateAiPrompts();
    }
  }, [activeTab]);

  return (
    <div className="h-full glass-elevated border-r border-white/5 flex flex-col">
      {/* 标题 */}
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">训练引导</h3>
            <p className="text-xs text-zinc-500">选择或生成练习题目</p>
          </div>
        </div>

        {/* 用户薄弱维度提示 */}
        {session && userStats && userStats.totalEvaluations > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20"
          >
            <div className="flex items-center gap-2 text-xs text-orange-400 mb-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              建议强化训练
            </div>
            <div className="text-sm text-zinc-300">
              <span className="text-orange-300 font-medium">{DIMENSION_NAMES[userStats.weakestDimension]}</span>
              <span className="text-zinc-500 ml-2">（平均 {userStats.dimensionAverages[userStats.weakestDimension as keyof typeof userStats.dimensionAverages]} 分）</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* 标签切换 */}
      <div className="px-4 py-3 border-b border-white/5 flex gap-1">
        <button
          onClick={() => setActiveTab("preset")}
          className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === "preset"
              ? "bg-white/10 text-white"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
          }`}
        >
          预设题目
        </button>
        <button
          onClick={() => setActiveTab("ai")}
          className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "ai"
              ? "bg-white/10 text-white"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          AI 生成
        </button>
      </div>

      {/* AI 生成控制区 */}
      {activeTab === "ai" && (
        <div className="p-4 border-b border-white/5 space-y-3">
          {/* 维度选择 */}
          <div className="space-y-2">
            <label className="text-xs text-zinc-500">聚焦维度</label>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(DIMENSION_NAMES).map(([key, name]) => (
                <button
                  key={key}
                  onClick={() => setFocusDimension(key === focusDimension ? null : key)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                    focusDimension === key
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "text-zinc-500 hover:text-zinc-300 border border-transparent hover:bg-white/5"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* 生成按钮 */}
          <button
            onClick={generateAiPrompts}
            disabled={isGenerating}
            className="w-full py-2.5 rounded-lg text-xs font-medium btn-primary disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                生成中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新生成
              </>
            )}
          </button>
        </div>
      )}

      {/* 题目列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeTab === "preset" ? (
          PRESET_PROMPTS.map((seed, index) => (
            <motion.button
              key={seed.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => onSelect(seed.prompt)}
              className="w-full text-left p-4 rounded-xl glass border border-transparent hover:border-white/10 transition-all group card-hover"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">
                  {seed.category}
                </span>
                <span className={`tag text-[10px] ${DIFFICULTY_STYLES[seed.difficulty]}`}>
                  {DIFFICULTY_LABELS[seed.difficulty]}
                </span>
              </div>
              <h4 className="text-sm font-medium text-zinc-300 mb-2 group-hover:text-white transition-colors">
                {seed.title}
              </h4>
              <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                {seed.prompt}
              </p>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-xs text-zinc-600 group-hover:text-blue-400 transition-colors">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                点击填入
              </div>
            </motion.button>
          ))
        ) : isGenerating ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass rounded-xl p-4 space-y-3">
                <div className="h-3 w-20 bg-zinc-800 rounded shimmer" />
                <div className="h-4 w-32 bg-zinc-800 rounded shimmer" />
                <div className="h-3 w-full bg-zinc-800 rounded shimmer" />
                <div className="h-3 w-3/4 bg-zinc-800 rounded shimmer" />
              </div>
            ))}
          </div>
        ) : aiPrompts.length > 0 ? (
          aiPrompts.map((prompt, index) => (
            <motion.button
              key={prompt.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelect(prompt.prompt)}
              className="w-full text-left p-4 rounded-xl glass border border-transparent hover:border-white/10 transition-all group card-hover"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="tag tag-purple text-[10px] py-0.5">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI
                  </span>
                  <span className="text-[10px] text-zinc-500">{prompt.category}</span>
                </div>
                <span className={`tag text-[10px] ${DIFFICULTY_STYLES[prompt.difficulty]}`}>
                  {DIFFICULTY_LABELS[prompt.difficulty]}
                </span>
              </div>
              <h4 className="text-sm font-medium text-zinc-300 mb-2 group-hover:text-white transition-colors">
                {prompt.title}
              </h4>
              <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed mb-2">
                {prompt.prompt}
              </p>
              <div className="flex items-center gap-2">
                <span className="tag tag-blue text-[10px] py-0.5">
                  {DIMENSION_NAMES[prompt.targetDimension]}
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5">
                <p className="text-[10px] text-zinc-600">{prompt.focusArea}</p>
              </div>
            </motion.button>
          ))
        ) : (
          <div className="text-center py-8 text-zinc-500 text-sm">
            点击上方按钮生成练习题目
          </div>
        )}
      </div>

      {/* 底部统计 */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-600">
            {activeTab === "preset" ? "预设题库" : "AI 生成题目"}
          </span>
          <span className="text-zinc-400 font-medium">
            {activeTab === "preset" ? PRESET_PROMPTS.length : aiPrompts.length} 道
          </span>
        </div>
      </div>
    </div>
  );
}
