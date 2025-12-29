# ⚗️ Prompt Lab | 算法对齐实验室

> **用算法校准人类** — 通过"评估-反馈-重构"的闭环，培养用户获取 AI 最高精度输出的能力。

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss)

## 🎯 项目愿景

强制用户剥离拟人化交流习惯，建立基于"输入触发式逻辑引擎"的提问范式。核心 Agent 的角色并非"导师"，而是一个**协议审计员**。

## ✨ 核心功能

### 🤖 多模型支持

| 模型 | 说明 | 获取 API Key |
|------|------|-------------|
| **Google Gemini** | Gemini 2.0 Flash - 高速推理 | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| **OpenAI ChatGPT** | GPT-4o - 强大的通用模型 | [OpenAI Platform](https://platform.openai.com/api-keys) |
| **xAI Grok** | Grok-2 - 实时知识推理 | [xAI Console](https://console.x.ai) |

### 👤 用户账号系统

- **注册/登录**：创建专属账号，追踪你的进步轨迹
- **数据持久化**：所有评估历史自动保存
- **隐私保护**：数据仅存储在本地浏览器

### 📊 智能数据面板

- **分数趋势图**：可视化展示进步曲线
- **四维分析**：各维度平均得分一目了然
- **错误统计**：常犯错误类型及具体词汇
- **历史记录**：回顾每次评估详情

### 🧠 AI 智能引导

- **个性化题目**：根据你的薄弱维度自动生成练习
- **针对性训练**：聚焦特定维度进行强化
- **难度递进**：从简单到困难循序渐进

## 📊 评估维度

| 维度 | 说明 | 污染示例 |
|------|------|----------|
| **去人称化** | 是否包含触发谄媚效应的词汇 | "你能帮我..."、"我觉得..." |
| **约束严密度** | 是否定义清晰的逻辑边界和输出格式 | 无格式要求、边界模糊 |
| **思维路径** | 是否强制要求 CoT 推理 | 直接索要结论 |
| **信噪比** | 核心指令与冗余修辞的比例 | 过多客套话、重复表述 |

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 开始使用。

### 3. 配置（可选）

- **API 设置**：点击右上角「API 设置」配置模型密钥
- **注册账号**：点击「登录/注册」创建账号以保存进度

> 💡 **提示**：即使不配置 API Key 或不注册账号，也可以使用内置的模拟评估器进行体验。

## 🖥️ 功能模块

### 📝 提问输入区
- 宽大的文本框，支持多行输入
- 实时字符统计
- 快捷键 `Ctrl+Enter` 快速提交

### 🔑 API 设置
- 支持 Gemini、ChatGPT、Grok 三大模型
- API Key 本地保存，不上传服务器
- 一键切换不同模型

### 💡 智能引导器
- **预设题目**：精选的练习样本
- **AI 生成**：根据用户薄弱点智能生成
- **维度聚焦**：可选择特定维度强化训练

### 📈 审计报告板
- **仪表盘**：可视化综合得分（0-100）
- **四维评估**：进度条展示各维度分数
- **对比视图**：左侧"污染提问" vs 右侧"净化提问"
- **毒素标记**：红色高亮问题词汇及影响分析
- **逻辑拆解**：详细解释每处修改的原因

### 📊 用户数据面板
- **概览**：总审计次数、平均得分、进步趋势
- **趋势图**：分数变化可视化
- **历史**：所有评估记录列表
- **错误分析**：常犯错误类型排名

## 🎨 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **AI 引擎**: Gemini / OpenAI / Grok
- **存储**: LocalStorage

## 📁 项目结构

```
src/
├── app/
│   ├── api/
│   │   ├── evaluate/         # 提问评估 API
│   │   └── generate-prompts/ # AI 题目生成 API
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Header.tsx            # 顶部导航
│   ├── PromptInput.tsx       # 输入组件
│   ├── SeedSidebar.tsx       # 智能引导侧边栏
│   ├── ApiSettingsModal.tsx  # API 设置模态框
│   ├── AuthModal.tsx         # 登录/注册模态框
│   ├── UserDashboard.tsx     # 用户数据面板
│   ├── EvaluationDashboard.tsx
│   ├── ScoreRing.tsx
│   ├── DimensionBar.tsx
│   └── ComparisonView.tsx
├── lib/
│   └── userStore.ts          # 用户数据管理
└── types/
    └── index.ts
```

## 🔮 后续演进

- [ ] **盲测对比模式**：同时展示原始提问和优化提问给两个独立 AI 实例
- [ ] **排行榜系统**：全局用户排名
- [ ] **云端同步**：跨设备数据同步
- [ ] **导出功能**：导出优化后的提问模板
- [ ] **团队协作**：组织内部训练和对比

## 📄 License

MIT License © 2024

---

<p align="center">
  <strong>用算法校准人类思维 🧠⚡</strong>
</p>
