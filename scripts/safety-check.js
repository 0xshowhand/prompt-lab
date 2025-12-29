#!/usr/bin/env node

/**
 * API Key 安全检查脚本
 * 用于检测代码中是否意外泄露了 API Key
 * 
 * 使用方法:
 *   node scripts/safety-check.js
 *   npm run safety-check
 */

const fs = require('fs');
const path = require('path');

// 颜色输出
const colors = {
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  gray: (text) => `\x1b[90m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

// API Key 检测模式
const API_KEY_PATTERNS = [
  // OpenAI
  {
    name: 'OpenAI API Key',
    pattern: /sk-[a-zA-Z0-9]{20,}/g,
    description: 'OpenAI API 密钥 (sk-...)',
  },
  // Google/Gemini
  {
    name: 'Google API Key',
    pattern: /AIza[a-zA-Z0-9_-]{35}/g,
    description: 'Google/Gemini API 密钥 (AIza...)',
  },
  // Anthropic/Claude
  {
    name: 'Anthropic API Key',
    pattern: /sk-ant-[a-zA-Z0-9_-]{40,}/g,
    description: 'Anthropic API 密钥 (sk-ant-...)',
  },
  // xAI/Grok
  {
    name: 'xAI API Key',
    pattern: /xai-[a-zA-Z0-9]{20,}/g,
    description: 'xAI/Grok API 密钥 (xai-...)',
  },
  // AWS
  {
    name: 'AWS Access Key',
    pattern: /AKIA[A-Z0-9]{16}/g,
    description: 'AWS Access Key ID',
  },
  {
    name: 'AWS Secret Key',
    pattern: /[a-zA-Z0-9/+=]{40}/g,
    description: 'AWS Secret Access Key (需要上下文验证)',
    contextRequired: true,
  },
  // GitHub
  {
    name: 'GitHub Token',
    pattern: /ghp_[a-zA-Z0-9]{36}/g,
    description: 'GitHub Personal Access Token',
  },
  {
    name: 'GitHub OAuth',
    pattern: /gho_[a-zA-Z0-9]{36}/g,
    description: 'GitHub OAuth Token',
  },
  // Stripe
  {
    name: 'Stripe API Key',
    pattern: /sk_live_[a-zA-Z0-9]{24,}/g,
    description: 'Stripe Live API Key',
  },
  {
    name: 'Stripe Test Key',
    pattern: /sk_test_[a-zA-Z0-9]{24,}/g,
    description: 'Stripe Test API Key',
  },
  // Slack
  {
    name: 'Slack Token',
    pattern: /xox[baprs]-[a-zA-Z0-9-]+/g,
    description: 'Slack API Token',
  },
  // Discord
  {
    name: 'Discord Token',
    pattern: /[MN][A-Za-z\d]{23,}\.[\w-]{6}\.[\w-]{27}/g,
    description: 'Discord Bot Token',
  },
  // Firebase
  {
    name: 'Firebase Key',
    pattern: /[a-zA-Z0-9_-]*:[a-zA-Z0-9_-]{140,}/g,
    description: 'Firebase API Key',
  },
  // 通用密码/密钥模式
  {
    name: 'Hardcoded Password',
    pattern: /(password|passwd|pwd|secret|api_key|apikey|api-key|access_token|auth_token)\s*[:=]\s*["'][^"']{8,}["']/gi,
    description: '硬编码的密码或密钥',
  },
  // 私钥
  {
    name: 'Private Key',
    pattern: /-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----/g,
    description: '私钥文件内容',
  },
  // Base64 编码的密钥（可能是）
  {
    name: 'Base64 Secret',
    pattern: /[A-Za-z0-9+/]{40,}={0,2}/g,
    description: 'Base64 编码内容 (可能是密钥)',
    contextRequired: true,
  },
];

// 排除的目录和文件
const EXCLUDED_DIRS = [
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  '.cache',
  'coverage',
  '.turbo',
];

const EXCLUDED_FILES = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  '.DS_Store',
  'safety-check.js', // 排除本脚本
];

// 允许的文件扩展名
const ALLOWED_EXTENSIONS = [
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.json',
  '.env',
  '.yaml',
  '.yml',
  '.toml',
  '.md',
  '.txt',
  '.html',
  '.css',
  '.scss',
  '.vue',
  '.svelte',
];

// 安全的上下文（这些模式中出现的匹配是安全的）
const SAFE_CONTEXTS = [
  /placeholder/i,
  /example/i,
  /your[_-]?api[_-]?key/i,
  /your[_-]?key[_-]?here/i,
  /xxx+/i,
  /\.\.\./,
  /process\.env\./,
  /import\.meta\.env\./,
  /localStorage/,
  /sessionStorage/,
];

class SafetyChecker {
  constructor() {
    this.issues = [];
    this.scannedFiles = 0;
    this.skippedFiles = 0;
  }

  // 检查文件是否应该被扫描
  shouldScanFile(filePath) {
    const fileName = path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();

    if (EXCLUDED_FILES.includes(fileName)) {
      return false;
    }

    if (!ALLOWED_EXTENSIONS.includes(ext) && ext !== '') {
      return false;
    }

    return true;
  }

  // 检查目录是否应该被扫描
  shouldScanDir(dirPath) {
    const dirName = path.basename(dirPath);
    return !EXCLUDED_DIRS.includes(dirName) && !dirName.startsWith('.');
  }

  // 检查匹配是否在安全上下文中
  isInSafeContext(content, match, index) {
    // 获取匹配周围的上下文（前后各 100 个字符）
    const start = Math.max(0, index - 100);
    const end = Math.min(content.length, index + match.length + 100);
    const context = content.substring(start, end);

    return SAFE_CONTEXTS.some((pattern) => pattern.test(context));
  }

  // 获取匹配所在的行号
  getLineNumber(content, index) {
    return content.substring(0, index).split('\n').length;
  }

  // 掩码敏感信息
  maskSecret(secret) {
    if (secret.length <= 8) {
      return '*'.repeat(secret.length);
    }
    return secret.substring(0, 4) + '*'.repeat(secret.length - 8) + secret.substring(secret.length - 4);
  }

  // 扫描单个文件
  scanFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const relativePath = path.relative(process.cwd(), filePath);

      for (const { name, pattern, description, contextRequired } of API_KEY_PATTERNS) {
        // 重置正则表达式
        pattern.lastIndex = 0;

        let match;
        while ((match = pattern.exec(content)) !== null) {
          const matchedText = match[0];
          const index = match.index;

          // 检查是否在安全上下文中
          if (this.isInSafeContext(content, matchedText, index)) {
            continue;
          }

          // 对于需要上下文验证的模式，进行额外检查
          if (contextRequired) {
            // 检查是否真的像是密钥
            if (matchedText.length < 30 || !/[a-z]/i.test(matchedText) || !/[0-9]/.test(matchedText)) {
              continue;
            }
          }

          const lineNumber = this.getLineNumber(content, index);
          
          this.issues.push({
            file: relativePath,
            line: lineNumber,
            type: name,
            description,
            matched: this.maskSecret(matchedText),
            severity: contextRequired ? 'warning' : 'critical',
          });
        }
      }

      this.scannedFiles++;
    } catch (error) {
      if (error.code !== 'EISDIR') {
        console.error(colors.yellow(`  ⚠ 无法读取文件: ${filePath}`));
      }
      this.skippedFiles++;
    }
  }

  // 递归扫描目录
  scanDirectory(dirPath) {
    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          if (this.shouldScanDir(fullPath)) {
            this.scanDirectory(fullPath);
          }
        } else if (entry.isFile()) {
          if (this.shouldScanFile(fullPath)) {
            this.scanFile(fullPath);
          } else {
            this.skippedFiles++;
          }
        }
      }
    } catch (error) {
      console.error(colors.yellow(`  ⚠ 无法读取目录: ${dirPath}`));
    }
  }

  // 打印报告
  printReport() {
    console.log('\n' + colors.bold('═══════════════════════════════════════════════════════'));
    console.log(colors.bold('           🔐 API Key 安全检查报告'));
    console.log(colors.bold('═══════════════════════════════════════════════════════\n'));

    console.log(colors.blue(`📁 扫描文件: ${this.scannedFiles}`));
    console.log(colors.gray(`⏭  跳过文件: ${this.skippedFiles}`));
    console.log('');

    if (this.issues.length === 0) {
      console.log(colors.green('✅ 太棒了！未检测到 API Key 泄露风险。\n'));
      return true;
    }

    const criticalIssues = this.issues.filter((i) => i.severity === 'critical');
    const warningIssues = this.issues.filter((i) => i.severity === 'warning');

    console.log(colors.red(`🚨 发现 ${criticalIssues.length} 个严重问题`));
    console.log(colors.yellow(`⚠️  发现 ${warningIssues.length} 个警告\n`));

    // 打印严重问题
    if (criticalIssues.length > 0) {
      console.log(colors.red(colors.bold('━━━ 严重问题 (Critical) ━━━\n')));
      
      for (const issue of criticalIssues) {
        console.log(colors.red(`  🔴 ${issue.type}`));
        console.log(colors.gray(`     文件: ${issue.file}:${issue.line}`));
        console.log(colors.gray(`     匹配: ${issue.matched}`));
        console.log(colors.gray(`     说明: ${issue.description}`));
        console.log('');
      }
    }

    // 打印警告
    if (warningIssues.length > 0) {
      console.log(colors.yellow(colors.bold('━━━ 警告 (Warning) ━━━\n')));
      
      for (const issue of warningIssues) {
        console.log(colors.yellow(`  🟡 ${issue.type}`));
        console.log(colors.gray(`     文件: ${issue.file}:${issue.line}`));
        console.log(colors.gray(`     匹配: ${issue.matched}`));
        console.log(colors.gray(`     说明: ${issue.description}`));
        console.log('');
      }
    }

    // 建议
    console.log(colors.bold('━━━ 建议 ━━━\n'));
    console.log('  1. 立即撤销任何已泄露的 API Key');
    console.log('  2. 使用环境变量 (.env.local) 存储敏感信息');
    console.log('  3. 将 .env* 添加到 .gitignore');
    console.log('  4. 考虑使用 git-secrets 或 pre-commit hooks');
    console.log('');

    return false;
  }

  // 运行检查
  run(targetDir = process.cwd()) {
    console.log(colors.blue(`\n🔍 正在扫描目录: ${targetDir}\n`));

    this.scanDirectory(targetDir);
    const passed = this.printReport();

    // 返回退出码
    process.exit(passed ? 0 : 1);
  }
}

// 主程序
const checker = new SafetyChecker();
const targetDir = process.argv[2] || process.cwd();
checker.run(targetDir);

