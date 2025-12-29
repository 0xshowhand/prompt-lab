"use client";

import { motion } from "framer-motion";
import { ScoreRing } from "./ScoreRing";
import { DimensionBar } from "./DimensionBar";
import { ComparisonView } from "./ComparisonView";
import type { EvaluationResult } from "@/types";

interface EvaluationDashboardProps {
  result: EvaluationResult | null;
  originalPrompt: string;
  isLoading: boolean;
}

export function EvaluationDashboard({
  result,
  originalPrompt,
  isLoading,
}: EvaluationDashboardProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!result) return null;

  const dimensions = [
    { label: "去人称化", value: result.dimensions.depersonalization, description: "移除主观词汇" },
    { label: "约束严密度", value: result.dimensions.constraintRigidity, description: "逻辑边界定义" },
    { label: "思维路径", value: result.dimensions.reasoningPath, description: "CoT 推理要求" },
    { label: "信噪比", value: result.dimensions.signalToNoise, description: "核心指令比例" },
  ];

  return (
    <div className="space-y-6">
      {/* 主评分区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 综合得分 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-elevated rounded-2xl p-6 flex flex-col items-center justify-center"
        >
          <div className="text-xs text-zinc-500 font-medium mb-6 tracking-wider uppercase">
            综合精度评分
          </div>
          <ScoreRing score={result.score} />
          <div className="mt-6 text-center">
            <div className={`text-sm font-semibold tracking-wider ${getScoreColor(result.score)}`}>
              {getScoreLabel(result.score)}
            </div>
          </div>
        </motion.div>

        {/* 维度分析 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-elevated rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-white">四维评估</h3>
              <p className="text-xs text-zinc-500">各维度精度分析</p>
            </div>
          </div>
          <div className="space-y-5">
            {dimensions.map((dim, index) => (
              <DimensionBar
                key={dim.label}
                label={dim.label}
                value={dim.value}
                description={dim.description}
                delay={index * 0.1}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* 对比视图 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <ComparisonView
          original={originalPrompt}
          optimized={result.optimizedPrompt}
          toxicMarkers={result.toxicMarkers}
        />
      </motion.div>

      {/* 分析报告 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 逻辑污染分析 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-elevated rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-sm font-medium text-white">
              逻辑污染分析
            </span>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
            {result.analysis}
          </p>
        </motion.div>

        {/* 偏差预警 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-elevated rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="text-sm font-medium text-white">
              偏差预警
            </span>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
            {result.potentialBias}
          </p>
        </motion.div>
      </div>

      {/* 优化逻辑 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-elevated rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span className="text-sm font-medium text-white">
            优化逻辑解析
          </span>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
          {result.improvementLogic}
        </p>
      </motion.div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* 主评分区骨架 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-elevated rounded-2xl p-6 flex flex-col items-center justify-center">
          <div className="w-32 h-32 rounded-full border-4 border-zinc-800 shimmer" />
          <div className="mt-4 w-20 h-4 bg-zinc-800 rounded shimmer" />
        </div>
        <div className="lg:col-span-2 glass-elevated rounded-2xl p-6 space-y-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="w-24 h-3 bg-zinc-800 rounded shimmer" />
              <div className="h-2 bg-zinc-800 rounded shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* 对比视图骨架 */}
      <div className="glass-elevated rounded-2xl p-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="w-20 h-4 bg-zinc-800 rounded shimmer" />
            <div className="h-24 bg-zinc-800/50 rounded-xl shimmer" />
          </div>
          <div className="space-y-3">
            <div className="w-20 h-4 bg-zinc-800 rounded shimmer" />
            <div className="h-24 bg-zinc-800/50 rounded-xl shimmer" />
          </div>
        </div>
      </div>

      {/* 扫描动画 */}
      <motion.div
        className="fixed inset-0 pointer-events-none z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
          animate={{ top: ["0%", "100%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
    </div>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-blue-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "协议级精度";
  if (score >= 80) return "高精度";
  if (score >= 60) return "中等精度";
  if (score >= 40) return "需要优化";
  return "严重污染";
}
