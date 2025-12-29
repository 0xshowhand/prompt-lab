"use client";

import { motion } from "framer-motion";
import { useRef, useEffect } from "react";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export function PromptInput({ value, onChange, onSubmit, isLoading }: PromptInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动调整高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSubmit();
    }
  };

  const charCount = value.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      {/* 标签 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">输入待审计的提问</h3>
            <p className="text-xs text-zinc-500">系统将分析提问质量并生成优化版本</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <span className="px-2 py-1 rounded-md bg-white/5">{charCount} 字符</span>
        </div>
      </div>

      {/* 输入框容器 */}
      <div className="relative group">
        {/* 主容器 */}
        <div className="relative glass-elevated rounded-2xl overflow-hidden transition-all duration-300 group-focus-within:border-blue-500/30">
          {/* 扫描线效果 */}
          {isLoading && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent pointer-events-none"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          )}

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="在这里输入你想要审计的提问...&#10;&#10;例如：&#10;「你能帮我写一段代码吗？我觉得应该用Python。」&#10;&#10;按 Ctrl+Enter 开始审计"
            disabled={isLoading}
            className="w-full min-h-[180px] p-6 bg-transparent text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none text-sm leading-relaxed"
          />

          {/* 底部操作栏 */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-black/20">
            {/* 提示 */}
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <kbd className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-400 font-mono text-[10px]">
                Ctrl
              </kbd>
              <span>+</span>
              <kbd className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-400 font-mono text-[10px]">
                Enter
              </kbd>
              <span className="ml-2 text-zinc-600">开始审计</span>
            </div>

            {/* 提交按钮 */}
            <motion.button
              onClick={onSubmit}
              disabled={isLoading || !value.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300
                ${isLoading || !value.trim()
                  ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                  : "btn-primary"
                }
              `}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <motion.svg
                    className="w-4 h-4"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </motion.svg>
                  分析中...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  开始审计
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
