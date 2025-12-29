"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export interface ApiSettings {
  apiKey: string;
  model: string;
}

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ApiSettings;
  onSave: (settings: ApiSettings) => void;
}

// Gemini 可用模型（根据 https://ai.google.dev/gemini-api/docs/gemini-3 更新）
const GEMINI_MODELS = [
  // Gemini 3 系列（最新）
  { 
    id: "gemini-3-pro-preview", 
    name: "Gemini 3 Pro", 
    description: "🆕 最强大的推理模型，100万上下文",
    tier: "付费",
    isNew: true,
  },
  { 
    id: "gemini-3-flash-preview", 
    name: "Gemini 3 Flash", 
    description: "🆕 专业级智能，Flash 速度，有免费层",
    tier: "免费/付费",
    isNew: true,
  },
  // Gemini 2 系列
  { 
    id: "gemini-2.0-flash", 
    name: "Gemini 2.0 Flash", 
    description: "高速多模态模型",
    tier: "免费/付费",
    isNew: false,
  },
  { 
    id: "gemini-2.0-flash-exp", 
    name: "Gemini 2.0 Flash (实验版)", 
    description: "实验性功能",
    tier: "免费",
    isNew: false,
  },
  // Gemini 1.5 系列
  { 
    id: "gemini-1.5-pro", 
    name: "Gemini 1.5 Pro", 
    description: "高性能专业版",
    tier: "付费",
    isNew: false,
  },
  { 
    id: "gemini-1.5-flash", 
    name: "Gemini 1.5 Flash", 
    description: "快速响应版本",
    tier: "免费/付费",
    isNew: false,
  },
];

export function ApiSettingsModal({ isOpen, onClose, settings, onSave }: ApiSettingsModalProps) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || "gemini-3-flash-preview");
  const [customModel, setCustomModel] = useState("");
  const [useCustomModel, setUseCustomModel] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setApiKey(settings.apiKey);
    const isPreset = GEMINI_MODELS.some(m => m.id === settings.model);
    if (settings.model && !isPreset) {
      setUseCustomModel(true);
      setCustomModel(settings.model);
    } else {
      setModel(settings.model || "gemini-3-flash-preview");
      setUseCustomModel(false);
    }
  }, [settings, isOpen]);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    onSave({ 
      apiKey, 
      model: useCustomModel ? customModel : model 
    });
    setIsSaving(false);
    onClose();
  };

  const selectedModel = GEMINI_MODELS.find(m => m.id === model);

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
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed top-[5%] left-1/2 -translate-x-1/2 z-50 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="glass-elevated rounded-2xl overflow-hidden">
              {/* 头部 */}
              <div className="relative px-6 py-5 border-b border-white/5">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-white">Gemini API 配置</h2>
                      <p className="text-sm text-zinc-400">选择模型并配置密钥</p>
                    </div>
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

              {/* 内容 */}
              <div className="p-6 space-y-6">
                {/* 配额提示 */}
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm">
                      <p className="text-blue-300 font-medium">免费层级有配额限制</p>
                      <p className="text-zinc-400 mt-1">
                        如遇到 429 错误，请等待几秒后重试，或
                        <a 
                          href="https://ai.google.dev/pricing" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline ml-1"
                        >
                          升级到付费计划
                        </a>
                      </p>
                    </div>
                  </div>
                </div>

                {/* 模型选择 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-zinc-300">选择模型</label>
                    <button
                      onClick={() => setUseCustomModel(!useCustomModel)}
                      className="text-xs text-blue-400 hover:text-blue-300"
                    >
                      {useCustomModel ? "使用预设" : "自定义模型"}
                    </button>
                  </div>
                  
                  {useCustomModel ? (
                    <input
                      type="text"
                      value={customModel}
                      onChange={(e) => setCustomModel(e.target.value)}
                      placeholder="输入模型名称，如 gemini-3-pro-preview"
                      className="w-full px-4 py-3 rounded-xl input-field font-mono text-sm"
                    />
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {GEMINI_MODELS.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setModel(m.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                            model === m.id
                              ? "border-blue-500/50 bg-blue-500/10"
                              : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="text-left flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-white">{m.name}</span>
                              {m.isNew && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                  NEW
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-zinc-500">{m.description}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                              m.tier.includes("免费") 
                                ? "bg-green-500/20 text-green-400" 
                                : "bg-orange-500/20 text-orange-400"
                            }`}>
                              {m.tier}
                            </span>
                            {model === m.id && (
                              <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <p className="text-xs text-zinc-500">
                    当前选择: <code className="text-blue-400">{useCustomModel ? customModel : model}</code>
                  </p>
                </div>

                {/* API Key 输入 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-zinc-300">API Key</label>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      获取密钥
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="AIza..."
                      className="w-full px-4 py-3 pr-12 rounded-xl input-field font-mono text-sm"
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      {showKey ? (
                        <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500">
                    密钥仅保存在浏览器本地
                  </p>
                </div>

                {/* 文档链接 */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href="https://ai.google.dev/gemini-api/docs/gemini-3"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-zinc-500 hover:text-blue-400 flex items-center gap-1"
                  >
                    📖 Gemini 3 文档
                  </a>
                  <a
                    href="https://ai.google.dev/gemini-api/docs/rate-limits"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-zinc-500 hover:text-blue-400 flex items-center gap-1"
                  >
                    ⚡ 速率限制
                  </a>
                  <a
                    href="https://ai.google.dev/pricing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-zinc-500 hover:text-blue-400 flex items-center gap-1"
                  >
                    💰 定价
                  </a>
                </div>
              </div>

              {/* 底部 */}
              <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2 rounded-lg text-sm font-medium btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      保存中
                    </span>
                  ) : (
                    "保存配置"
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
