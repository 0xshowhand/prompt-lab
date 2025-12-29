"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PromptInput } from "@/components/PromptInput";
import { SeedSidebar } from "@/components/SeedSidebar";
import { EvaluationDashboard } from "@/components/EvaluationDashboard";
import { Header } from "@/components/Header";
import { ApiSettingsModal, type ApiSettings } from "@/components/ApiSettingsModal";
import { AuthModal } from "@/components/AuthModal";
import { UserDashboard } from "@/components/UserDashboard";
import { 
  getCurrentSession, 
  logoutUser, 
  saveEvaluationHistory, 
  calculateUserStats 
} from "@/lib/userStore";
import type { EvaluationResult, UserSession, UserStats } from "@/types";

interface ApiError {
  message: string;
  details?: string;
  isQuotaError?: boolean;
}

const API_STORAGE_KEY = "prompt-lab-api-settings";

export default function Home() {
  const [inputPrompt, setInputPrompt] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    apiKey: "",
    model: "gemini-3-flash-preview",
  });

  // 加载用户会话
  useEffect(() => {
    const savedSession = getCurrentSession();
    if (savedSession) {
      setSession(savedSession);
      setUserStats(calculateUserStats(savedSession.userId));
    }
  }, []);

  // 从 localStorage 加载 API 设置
  useEffect(() => {
    const saved = localStorage.getItem(API_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setApiSettings(parsed);
      } catch (e) {
        console.error("Failed to parse saved settings:", e);
      }
    }
  }, []);

  // 保存设置到 localStorage
  const handleSaveSettings = useCallback((settings: ApiSettings) => {
    setApiSettings(settings);
    localStorage.setItem(API_STORAGE_KEY, JSON.stringify(settings));
  }, []);

  // 登录成功回调
  const handleAuthSuccess = useCallback((newSession: UserSession) => {
    setSession(newSession);
    setUserStats(calculateUserStats(newSession.userId));
  }, []);

  // 登出
  const handleLogout = useCallback(() => {
    logoutUser();
    setSession(null);
    setUserStats(null);
  }, []);

  // 评估提问
  const handleEvaluate = useCallback(async () => {
    if (!inputPrompt.trim() || isEvaluating) return;

    setIsEvaluating(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: inputPrompt,
          apiKey: apiSettings.apiKey,
          model: apiSettings.model,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setError(null);
        
        if (session) {
          saveEvaluationHistory(session.userId, inputPrompt, data.data);
          setUserStats(calculateUserStats(session.userId));
        }
      } else {
        setError({
          message: data.error || "评估失败",
          details: data.details,
          isQuotaError: data.isQuotaError,
        });
      }
    } catch (err) {
      console.error("API Error:", err);
      setError({
        message: "网络请求失败",
        details: "请检查网络连接后重试",
      });
    } finally {
      setIsEvaluating(false);
    }
  }, [inputPrompt, isEvaluating, apiSettings, session]);

  const handleSeedSelect = useCallback((prompt: string) => {
    setInputPrompt(prompt);
    setResult(null);
    setError(null);
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <main className="relative min-h-screen flex flex-col">
      {/* 背景光晕 */}
      <div className="bg-glow" />
      <div className="bg-grid fixed inset-0 pointer-events-none" />

      <Header
        onOpenSettings={() => setShowSettings(true)}
        onOpenAuth={() => setShowAuth(true)}
        onOpenDashboard={() => setShowDashboard(true)}
        onLogout={handleLogout}
        hasApiKey={!!apiSettings.apiKey}
        currentModel={apiSettings.model}
        session={session}
      />
      
      <div className="flex-1 flex relative z-10">
        {/* 侧边栏 - 智能引导 */}
        <AnimatePresence mode="wait">
          {showSidebar && (
            <motion.div
              initial={{ x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -320, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-80 flex-shrink-0"
            >
              <SeedSidebar
                onSelect={handleSeedSelect}
                session={session}
                userStats={userStats}
                apiSettings={apiSettings}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 主内容区 */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* 切换侧边栏按钮 */}
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="fixed left-4 top-20 z-40 glass-subtle p-2.5 rounded-xl hover:bg-white/5 transition-all group"
          >
            <svg
              className={`w-4 h-4 text-zinc-400 group-hover:text-white transition-all ${showSidebar ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div className="flex-1 p-6 lg:p-8 space-y-8">
            {/* 用户欢迎提示 */}
            {session && userStats && userStats.totalEvaluations > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold">
                    {session.username[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm text-white">
                      欢迎回来，<span className="font-medium">{session.username}</span>
                    </div>
                    <div className="text-xs text-zinc-500">
                      已完成 {userStats.totalEvaluations} 次训练，平均得分{" "}
                      <span className={
                        userStats.averageScore >= 80 ? "text-green-400" :
                        userStats.averageScore >= 60 ? "text-blue-400" :
                        userStats.averageScore >= 40 ? "text-orange-400" : "text-red-400"
                      }>
                        {userStats.averageScore}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowDashboard(true)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-blue-400 hover:text-white hover:bg-blue-500/20 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  查看详细数据
                </button>
              </motion.div>
            )}

            {/* 错误提示 */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`glass rounded-xl p-4 border ${
                    error.isQuotaError 
                      ? "border-orange-500/30 bg-orange-500/10" 
                      : "border-red-500/30 bg-red-500/10"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      error.isQuotaError ? "bg-orange-500/20" : "bg-red-500/20"
                    }`}>
                      <svg className={`w-5 h-5 ${error.isQuotaError ? "text-orange-400" : "text-red-400"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-sm font-medium ${error.isQuotaError ? "text-orange-400" : "text-red-400"}`}>
                        {error.message}
                      </h4>
                      {error.details && (
                        <p className="text-xs text-zinc-400 mt-1">{error.details}</p>
                      )}
                      <div className="flex gap-2 mt-3">
                        {error.isQuotaError ? (
                          <>
                            <button
                              onClick={handleEvaluate}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 transition-colors"
                            >
                              等待后重试
                            </button>
                            <button
                              onClick={() => setShowSettings(true)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-300 transition-colors"
                            >
                              切换模型
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setShowSettings(true)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-300 transition-colors"
                            >
                              检查 API 设置
                            </button>
                            <button
                              onClick={handleEvaluate}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                            >
                              重试
                            </button>
                          </>
                        )}
                        <button
                          onClick={dismissError}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-500 hover:text-zinc-300 transition-colors"
                        >
                          关闭
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 输入区域 */}
            <PromptInput
              value={inputPrompt}
              onChange={setInputPrompt}
              onSubmit={handleEvaluate}
              isLoading={isEvaluating}
            />

            {/* 评估结果 */}
            <AnimatePresence mode="wait">
              {(result || isEvaluating) && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                >
                  <EvaluationDashboard
                    result={result}
                    originalPrompt={inputPrompt}
                    isLoading={isEvaluating}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* 空状态 */}
            {!result && !isEvaluating && !error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center"
              >
                <div className="text-center space-y-8 max-w-lg mx-auto py-16">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative inline-block"
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center mx-auto">
                      <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                    <motion.div
                      className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-2xl -z-10"
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </motion.div>

                  <div className="space-y-3">
                    <h2 className="text-2xl font-semibold text-gradient">
                      协议审计系统就绪
                    </h2>
                    <p className="text-zinc-400 leading-relaxed">
                      在上方输入你的提问，系统将扫描并量化分析你的
                      <span className="text-red-400 font-medium">「逻辑污染」</span>程度，
                      然后生成符合<span className="text-blue-400 font-medium">「最高精度协议」</span>的优化版本。
                    </p>
                  </div>

                  {!apiSettings.apiKey && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
                    >
                      <p className="text-sm text-blue-300 mb-2">
                        💡 配置 Gemini API 获得 AI 评估
                      </p>
                      <p className="text-xs text-zinc-500 mb-3">
                        推荐使用 <code className="text-blue-400">gemini-3-flash-preview</code>（有免费配额）
                      </p>
                      <button
                        onClick={() => setShowSettings(true)}
                        className="px-4 py-2 rounded-lg text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                      >
                        配置 API Key
                      </button>
                    </motion.div>
                  )}

                  {!session && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="pt-4"
                    >
                      <button
                        onClick={() => setShowAuth(true)}
                        className="px-6 py-3 rounded-xl text-sm font-medium btn-primary inline-flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        登录以记录进步轨迹
                      </button>
                    </motion.div>
                  )}

                  <div className="flex items-center justify-center gap-6 text-sm">
                    <span className="flex items-center gap-2 tag tag-red">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      污染词汇
                    </span>
                    <span className="flex items-center gap-2 tag tag-green">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      净化词汇
                    </span>
                    <span className="flex items-center gap-2 tag tag-blue">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      高精度标记
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 模态框 */}
      <ApiSettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={apiSettings}
        onSave={handleSaveSettings}
      />

      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onSuccess={handleAuthSuccess}
      />

      {session && (
        <UserDashboard
          isOpen={showDashboard}
          onClose={() => setShowDashboard(false)}
          session={session}
        />
      )}
    </main>
  );
}
