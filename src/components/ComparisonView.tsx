"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { ToxicMarker } from "@/types";

interface ComparisonViewProps {
  original: string;
  optimized: string;
  toxicMarkers: ToxicMarker[];
}

export function ComparisonView({ original, optimized, toxicMarkers }: ComparisonViewProps) {
  const [copied, setCopied] = useState(false);

  // 高亮原始文本中的问题词汇
  const highlightToxicWords = (text: string) => {
    if (!toxicMarkers || toxicMarkers.length === 0) return text;

    let result = text;
    const markers: Array<{ start: number; end: number; marker: ToxicMarker }> = [];

    // 找到所有匹配位置
    toxicMarkers.forEach((marker) => {
      let searchStart = 0;
      while (true) {
        const index = result.toLowerCase().indexOf(marker.text.toLowerCase(), searchStart);
        if (index === -1) break;
        markers.push({
          start: index,
          end: index + marker.text.length,
          marker,
        });
        searchStart = index + 1;
      }
    });

    // 按位置排序
    markers.sort((a, b) => b.start - a.start);

    // 替换
    markers.forEach(({ start, end, marker }) => {
      const before = result.slice(0, start);
      const word = result.slice(start, end);
      const after = result.slice(end);
      result = `${before}<mark class="toxic-highlight" title="${marker.reason}">${word}</mark>${after}`;
    });

    return result;
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="glass-elevated rounded-2xl overflow-hidden">
      {/* 标题栏 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">对比视图</h3>
            <p className="text-xs text-zinc-500">污染版本 vs 净化版本</p>
          </div>
        </div>
        {toxicMarkers && toxicMarkers.length > 0 && (
          <div className="tag tag-red">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            {toxicMarkers.length} 个污染点
          </div>
        )}
      </div>

      {/* 对比内容 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/5">
        {/* 污染版本 */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-sm font-medium text-red-400">
              污染版本
            </span>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-red-500/5 border border-red-500/10"
          >
            <p
              className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: highlightToxicWords(original) }}
            />
          </motion.div>

          {/* 毒素标记说明 */}
          {toxicMarkers && toxicMarkers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-4 space-y-2"
            >
              {toxicMarkers.slice(0, 5).map((marker, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5"
                >
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 text-xs font-medium">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-red-400 font-medium text-sm">
                        「{marker.text}」
                      </span>
                      <span className="tag tag-red text-[10px] py-0">
                        -{marker.impact}%
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500">{marker.reason}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* 净化版本 */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-sm font-medium text-green-400">
                净化版本
              </span>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-green-500/5 border border-green-500/10"
          >
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {optimized}
            </p>
          </motion.div>

          {/* 复制按钮 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4"
          >
            <button
              onClick={() => handleCopy(optimized)}
              className="w-full py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 btn-primary"
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  已复制
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  复制高精度提问
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
