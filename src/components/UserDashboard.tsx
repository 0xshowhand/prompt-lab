"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { calculateUserStats, getUserHistory } from "@/lib/userStore";
import type { UserStats, UserSession, EvaluationHistory } from "@/types";

interface UserDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  session: UserSession;
}

const DIMENSION_NAMES: Record<string, string> = {
  depersonalization: "去人称化",
  constraintRigidity: "约束严密度",
  reasoningPath: "思维路径",
  signalToNoise: "信噪比",
};

const ERROR_TYPE_NAMES: Record<string, string> = {
  pronoun: "人称代词",
  subjective: "主观表达",
  vague: "模糊表达",
  redundant: "冗余词汇",
};

const ERROR_TYPE_COLORS: Record<string, string> = {
  pronoun: "from-red-500 to-rose-400",
  subjective: "from-orange-500 to-amber-400",
  vague: "from-yellow-500 to-lime-400",
  redundant: "from-blue-500 to-cyan-400",
};

export function UserDashboard({ isOpen, onClose, session }: UserDashboardProps) {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<EvaluationHistory[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "errors">("overview");

  useEffect(() => {
    if (isOpen && session) {
      setStats(calculateUserStats(session.userId));
      setHistory(getUserHistory(session.userId).slice(0, 20));
    }
  }, [isOpen, session]);

  const getTrendIcon = (trend: UserStats["improvementTrend"]) => {
    switch (trend) {
      case "improving":
        return (
          <div className="flex items-center gap-1 text-green-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            <span className="text-xs">进步中</span>
          </div>
        );
      case "declining":
        return (
          <div className="flex items-center gap-1 text-red-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
            </svg>
            <span className="text-xs">需加强</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1 text-zinc-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
            </svg>
            <span className="text-xs">稳定</span>
          </div>
        );
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-blue-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 modal-overlay"
          />

          {/* 面板 */}
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg"
          >
            <div className="h-full glass-elevated border-l border-white/5 flex flex-col">
              {/* 头部 */}
              <div className="relative px-6 py-5 border-b border-white/5">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-white">数据面板</h2>
                    <p className="text-sm text-zinc-400">@{session.username} 的训练记录</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* 标签页 */}
              <div className="px-6 py-3 border-b border-white/5 flex gap-1">
                {[
                  { id: "overview", label: "概览" },
                  { id: "history", label: "历史" },
                  { id: "errors", label: "错误分析" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-white/10 text-white"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* 内容 */}
              <div className="flex-1 overflow-y-auto p-6">
                {!stats ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-zinc-500">
                      <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <p>暂无数据</p>
                      <p className="text-sm mt-1">开始审计提问以生成统计</p>
                    </div>
                  </div>
                ) : activeTab === "overview" ? (
                  <div className="space-y-6">
                    {/* 概览卡片 */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs text-zinc-500 mb-1">总审计次数</div>
                        <div className="text-2xl font-semibold text-white">{stats.totalEvaluations}</div>
                      </div>
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs text-zinc-500 mb-1">平均得分</div>
                        <div className={`text-2xl font-semibold ${getScoreColor(stats.averageScore)}`}>
                          {stats.averageScore}
                        </div>
                      </div>
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs text-zinc-500 mb-1">最高得分</div>
                        <div className="text-2xl font-semibold text-green-400">{stats.highestScore}</div>
                      </div>
                      <div className="glass rounded-xl p-4">
                        <div className="text-xs text-zinc-500 mb-1">进步趋势</div>
                        <div className="mt-1">{getTrendIcon(stats.improvementTrend)}</div>
                      </div>
                    </div>

                    {/* 分数趋势图 */}
                    {stats.scoreHistory.length > 0 && (
                      <div className="glass rounded-xl p-4">
                        <h3 className="text-sm font-medium text-white mb-4">分数趋势</h3>
                        <div className="h-32 flex items-end gap-1">
                          {stats.scoreHistory.map((item, index) => (
                            <div
                              key={item.date}
                              className="flex-1 flex flex-col items-center gap-1"
                            >
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${item.score}%` }}
                                transition={{ delay: index * 0.05, duration: 0.5 }}
                                className={`w-full rounded-t bg-gradient-to-t ${
                                  item.score >= 80
                                    ? "from-green-500/50 to-green-400"
                                    : item.score >= 60
                                    ? "from-blue-500/50 to-blue-400"
                                    : item.score >= 40
                                    ? "from-orange-500/50 to-orange-400"
                                    : "from-red-500/50 to-red-400"
                                }`}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between mt-2 text-[10px] text-zinc-600">
                          <span>{stats.scoreHistory[0]?.date.slice(5)}</span>
                          <span>{stats.scoreHistory[stats.scoreHistory.length - 1]?.date.slice(5)}</span>
                        </div>
                      </div>
                    )}

                    {/* 维度分析 */}
                    <div className="glass rounded-xl p-4">
                      <h3 className="text-sm font-medium text-white mb-4">维度表现</h3>
                      <div className="space-y-3">
                        {Object.entries(stats.dimensionAverages).map(([dim, score]) => (
                          <div key={dim} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-zinc-400">{DIMENSION_NAMES[dim]}</span>
                              <span className={getScoreColor(score)}>{score}</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${score}%` }}
                                transition={{ duration: 0.8 }}
                                className={`h-full rounded-full ${
                                  score >= 80
                                    ? "bg-green-500"
                                    : score >= 60
                                    ? "bg-blue-500"
                                    : score >= 40
                                    ? "bg-orange-500"
                                    : "bg-red-500"
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-zinc-500">最弱维度：</span>
                          <span className="text-red-400 ml-1">{DIMENSION_NAMES[stats.weakestDimension]}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">最强维度：</span>
                          <span className="text-green-400 ml-1">{DIMENSION_NAMES[stats.strongestDimension]}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : activeTab === "history" ? (
                  <div className="space-y-3">
                    {history.length === 0 ? (
                      <div className="text-center text-zinc-500 py-8">
                        暂无历史记录
                      </div>
                    ) : (
                      history.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="glass rounded-xl p-4"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className={`text-lg font-semibold ${getScoreColor(item.score)}`}>
                              {item.score}分
                            </div>
                            <div className="text-xs text-zinc-500">
                              {new Date(item.timestamp).toLocaleString("zh-CN", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>
                          <p className="text-sm text-zinc-400 line-clamp-2">
                            {item.originalPrompt}
                          </p>
                          {item.toxicMarkers.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {item.toxicMarkers.slice(0, 3).map((marker, i) => (
                                <span key={i} className="tag tag-red text-[10px] py-0">
                                  {marker.text}
                                </span>
                              ))}
                              {item.toxicMarkers.length > 3 && (
                                <span className="text-xs text-zinc-500">
                                  +{item.toxicMarkers.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-zinc-400">
                      以下是你最常犯的错误类型，建议针对性练习：
                    </p>
                    {stats.commonErrors.map((error, index) => (
                      <motion.div
                        key={error.type}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${ERROR_TYPE_COLORS[error.type]} flex items-center justify-center text-white font-semibold`}>
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium text-white">{ERROR_TYPE_NAMES[error.type]}</div>
                              <div className="text-xs text-zinc-500">共 {error.count} 次</div>
                            </div>
                          </div>
                          <div className="text-2xl font-semibold text-zinc-600">{error.count}</div>
                        </div>
                        {error.examples.length > 0 && (
                          <div className="pt-3 border-t border-white/5">
                            <div className="text-xs text-zinc-500 mb-2">常见词汇：</div>
                            <div className="flex flex-wrap gap-1">
                              {error.examples.map((ex, i) => (
                                <span key={i} className="tag tag-red text-xs">「{ex}」</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

