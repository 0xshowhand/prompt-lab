"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { registerUser, loginUser } from "@/lib/userStore";
import type { UserSession } from "@/types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: UserSession) => void;
}

type AuthMode = "login" | "register";

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (mode === "register") {
        // 验证
        if (username.length < 3) {
          throw new Error("用户名至少需要 3 个字符");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new Error("请输入有效的邮箱地址");
        }
        if (password.length < 6) {
          throw new Error("密码至少需要 6 个字符");
        }
        if (password !== confirmPassword) {
          throw new Error("两次输入的密码不一致");
        }

        const result = registerUser(username, email, password);
        if (!result.success) {
          throw new Error(result.error);
        }

        // 注册成功后自动登录
        const loginResult = loginUser(username, password);
        if (loginResult.success && loginResult.session) {
          onSuccess(loginResult.session);
          onClose();
        }
      } else {
        // 登录
        if (!username) {
          throw new Error("请输入用户名或邮箱");
        }
        if (!password) {
          throw new Error("请输入密码");
        }

        const result = loginUser(username, password);
        if (!result.success) {
          throw new Error(result.error);
        }

        if (result.session) {
          onSuccess(result.session);
          onClose();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setIsLoading(false);
    }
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

          {/* 模态框 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
          >
            <div className="glass-elevated rounded-2xl overflow-hidden">
              {/* 头部 */}
              <div className="relative px-6 py-6 border-b border-white/5">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      {mode === "login" ? "欢迎回来" : "创建账号"}
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      {mode === "login" ? "登录以追踪你的进步" : "开始你的提问精度训练"}
                    </p>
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

              {/* 表单 */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* 错误提示 */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* 用户名 */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">
                    {mode === "login" ? "用户名或邮箱" : "用户名"}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={mode === "login" ? "输入用户名或邮箱" : "选择一个用户名"}
                    className="w-full px-4 py-3 rounded-xl input-field text-sm"
                  />
                </div>

                {/* 邮箱（仅注册） */}
                {mode === "register" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">邮箱</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full px-4 py-3 rounded-xl input-field text-sm"
                    />
                  </div>
                )}

                {/* 密码 */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">密码</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl input-field text-sm"
                  />
                </div>

                {/* 确认密码（仅注册） */}
                {mode === "register" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">确认密码</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl input-field text-sm"
                    />
                  </div>
                )}

                {/* 提交按钮 */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl text-sm font-medium btn-primary disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      处理中...
                    </span>
                  ) : mode === "login" ? (
                    "登录"
                  ) : (
                    "创建账号"
                  )}
                </button>
              </form>

              {/* 切换模式 */}
              <div className="px-6 py-4 border-t border-white/5 text-center">
                <p className="text-sm text-zinc-500">
                  {mode === "login" ? (
                    <>
                      还没有账号？{" "}
                      <button
                        onClick={() => switchMode("register")}
                        className="text-blue-400 hover:text-blue-300 font-medium"
                      >
                        立即注册
                      </button>
                    </>
                  ) : (
                    <>
                      已有账号？{" "}
                      <button
                        onClick={() => switchMode("login")}
                        className="text-blue-400 hover:text-blue-300 font-medium"
                      >
                        立即登录
                      </button>
                    </>
                  )}
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

