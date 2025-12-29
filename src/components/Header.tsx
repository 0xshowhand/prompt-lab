"use client";

import { motion } from "framer-motion";
import type { UserSession } from "@/types";

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onLogout: () => void;
  hasApiKey: boolean;
  currentModel: string;
  session: UserSession | null;
}

// 模型显示名称映射
const MODEL_DISPLAY_NAMES: Record<string, string> = {
  "gemini-3-pro-preview": "Gemini 3 Pro",
  "gemini-3-flash-preview": "Gemini 3 Flash",
  "gemini-2.0-flash": "Gemini 2.0 Flash",
  "gemini-2.0-flash-exp": "Gemini 2.0 Exp",
  "gemini-1.5-pro": "Gemini 1.5 Pro",
  "gemini-1.5-flash": "Gemini 1.5 Flash",
};

export function Header({
  onOpenSettings,
  onOpenAuth,
  onOpenDashboard,
  onLogout,
  hasApiKey,
  currentModel,
  session,
}: HeaderProps) {
  const modelDisplayName = MODEL_DISPLAY_NAMES[currentModel] || currentModel;
  const isGemini3 = currentModel.includes("gemini-3");

  return (
    <header className="relative z-10 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <motion.div
                className="absolute -inset-1 rounded-xl bg-gradient-to-br from-blue-500/30 via-purple-500/30 to-pink-500/30 blur-lg -z-10"
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            </div>
            <div>
              <h1 className="text-xl font-semibold">
                <span className="text-gradient">Prompt Lab</span>
              </h1>
              <p className="text-xs text-zinc-500">
                算法对齐实验室
              </p>
            </div>
          </motion.div>

          {/* 右侧操作区 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            {/* 当前模型状态 */}
            <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-full glass-subtle">
              <div className="flex items-center gap-2">
                <motion.div
                  className={`w-2 h-2 rounded-full ${hasApiKey ? "bg-green-400" : "bg-zinc-500"}`}
                  animate={hasApiKey ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-xs text-zinc-400">
                  {hasApiKey ? "已连接" : "未配置"}
                </span>
              </div>
              <div className="w-px h-4 bg-white/10" />
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isGemini3 ? "bg-gradient-to-r from-blue-400 to-purple-400" : "bg-blue-400"}`} />
                <span className="text-xs text-zinc-300 font-medium flex items-center gap-1">
                  {modelDisplayName}
                  {isGemini3 && (
                    <span className="px-1 py-0.5 rounded text-[8px] font-bold bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                      NEW
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* API 设置按钮 */}
            <motion.button
              onClick={onOpenSettings}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group"
            >
              <svg className="w-4 h-4 text-zinc-400 group-hover:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <span className="text-sm text-zinc-300 group-hover:text-white transition-colors hidden sm:inline">
                API
              </span>
            </motion.button>

            {/* 用户区域 */}
            {session ? (
              <div className="flex items-center gap-2">
                {/* 数据面板按钮 */}
                <motion.button
                  onClick={onOpenDashboard}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all group"
                >
                  <svg className="w-4 h-4 text-zinc-400 group-hover:text-purple-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span className="text-sm text-zinc-300 group-hover:text-white transition-colors hidden sm:inline">
                    数据
                  </span>
                </motion.button>

                {/* 用户头像和菜单 */}
                <div className="relative group">
                  <button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-white/10 hover:border-white/20 transition-all">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white">
                      {session.username[0].toUpperCase()}
                    </div>
                    <span className="text-sm text-zinc-300 hidden sm:inline">
                      {session.username}
                    </span>
                    <svg className="w-3 h-3 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* 下拉菜单 */}
                  <div className="absolute right-0 top-full mt-2 w-48 py-2 glass-elevated rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="px-4 py-2 border-b border-white/5">
                      <div className="text-sm text-white font-medium">{session.username}</div>
                      <div className="text-xs text-zinc-500">{session.email}</div>
                    </div>
                    <button
                      onClick={onOpenDashboard}
                      className="w-full px-4 py-2 text-left text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      我的数据
                    </button>
                    <button
                      onClick={onLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      退出登录
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <motion.button
                onClick={onOpenAuth}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-4 py-2 rounded-xl text-sm font-medium btn-primary"
              >
                登录 / 注册
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
    </header>
  );
}
