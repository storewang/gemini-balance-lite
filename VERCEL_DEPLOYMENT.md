# Vercel 部署指南

本文档详细介绍如何将 gemini-balance-lite 项目部署到 Vercel。

## 为什么选择 Vercel？

Vercel 是部署 Edge Functions 的最佳选择，具有以下优势：

- 🚀 **全球 CDN**：自动部署到全球 200+ 个边缘节点
- ⚡ **Edge Runtime**：超低延迟的边缘计算
- 🔧 **一键部署**：GitHub 集成，自动 CI/CD
- 🌐 **自定义域名**：内置 HTTPS 和自定义域名支持
- 📊 **实时监控**：内置分析和性能监控
- 💰 **免费额度**：每月 100GB 流量，足够个人使用

## 前置要求

### 1. 注册 Vercel 账户
访问 [Vercel 官网](https://vercel.com) 注册账户，支持 GitHub 快速登录。

### 2. 安装 Vercel CLI（可选）
```bash
npm install -g vercel
```

### 3. 准备项目
确保项目已推送到 GitHub 仓库。

## 部署步骤

### 方法一：一键部署（推荐）

#### 步骤 1: 点击部署按钮
点击项目中的部署按钮：
[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tech-shrimp/gemini-balance-lite)

#### 步骤 2: 授权 GitHub
- 登录 Vercel 账户
- 授权 GitHub 访问权限
- 选择项目仓库

#### 步骤 3: 配置项目
- **项目名称**：自动生成或自定义
- **根目录**：保持默认 `/`
- **构建命令**：无需设置（静态部署）
- **输出目录**：无需设置
- **环境变量**：暂不设置（稍后配置）

#### 步骤 4: 部署完成
点击 **Deploy** 按钮，等待部署完成。

### 方法二：使用 Vercel CLI

#### 步骤 1: 克隆项目
```bash
git clone https://github.com/tech-shrimp/gemini-balance-lite.git
cd gemini-balance-lite
```

#### 步骤 2: 登录 Vercel
```bash
vercel login
```

#### 步骤 3: 部署项目
```bash
vercel
```

按照提示进行配置：
- 设置项目名称
- 选择作用域
- 确认部署目录

#### 步骤 4: 部署完成
```bash
vercel --prod
```

### 方法三：从 GitHub 导入

#### 步骤 1: 访问 Vercel Dashboard
登录 [Vercel Dashboard](https://vercel.com/dashboard)

#### 步骤 2: 导入项目
- 点击 **Add New...** → **Project**
- 选择 **Import Git Repository**
- 连接 GitHub 仓库
- 选择 `tech-shrimp/gemini-balance-lite`

#### 步骤 3: 配置部署
- **Framework Preset**：选择 **Other**
- **Root Directory**：保持 `/`
- **Build Command**：留空
- **Output Directory**：留空

#### 步骤 4: 部署
点击 **Deploy** 开始部署。

## 项目配置详解

### vercel.json 配置

项目已包含 `vercel.json` 配置文件：

```json
{
  "routes": [
    { "src": "/(.*)", "dest": "/api/vercel_index.js" }
  ]
}
```

**配置说明：**
- `routes.src`: 匹配所有请求路径 `/(.*)`
- `routes.dest`: 转发到 Edge Function `/api/vercel_index.js`
- 这确保所有 API 请求都通过 Edge Function 处理

### Edge Function 入口

`api/vercel_index.js` 是 Vercel Edge Function 入口：

```javascript
import { handleRequest } from "../src/handle_request.js";

export const config = {
  runtime: 'edge' // 指定使用 Edge Runtime
};

export default async function handler(req) {
  return handleRequest(req); // 调用核心处理逻辑
}
```

## 自定义域名配置

### 方法一：使用 Vercel 域名

Vercel 自动提供 `.vercel.app` 域名：
```
https://your-project-name.vercel.app
```

### 方法二：添加自定义域名

#### 步骤 1: 访问项目设置
- 在 Vercel Dashboard 进入项目
- 点击 **Settings** 标签
- 选择 **Domains**

#### 步骤 2: 添加域名
- 点击 **Add**
- 输入你的域名（如 `api.yourdomain.com`）
- 点击 **Add**

#### 步骤 3: 配置 DNS
Vercel 会显示所需的 DNS 记录：

**CNAME 记录：**
```
类型: CNAME
主机: api.yourdomain.com
值: cname.vercel-dns.com
```

**或者 A 记录：**
```
类型: A
主机: @
值: 76.76.21.21
```

#### 步骤 4: 等待生效
- DNS 解析通常需要 5-30 分钟
- Vercel 会自动颁发 SSL 证书

### 方法三：使用子域名

如果你使用 Cloudflare 或其他 DNS 提供商：

1. 在 DNS 设置中添加 CNAME 记录指向 Vercel
2. 在 Vercel 中验证域名所有权
3. 等待 SSL 证书生效

## 环境变量配置

### 方法一：Vercel Dashboard 配置

#### 步骤 1: 进入项目设置
- 在 Vercel Dashboard 选择项目
- 点击 **Settings** → **Environment Variables**

#### 步骤 2: 添加变量
添加以下环境变量（可选）：

```
DEBUG=true
LOG_LEVEL=info
```

#### 步骤 3: 重新部署
环境变量修改后需要重新部署项目。

### 方法二：使用 Vercel CLI

```bash
# 添加环境变量
vercel env add DEBUG
vercel env add LOG_LEVEL

# 重新部署
vercel --prod
```

### 方法三：.env 文件

在项目根目录创建 `.env.local` 文件：

```bash
DEBUG=true
LOG_LEVEL=info
```

**注意**：此方法仅用于本地开发，生产环境请使用 Dashboard 或 CLI 配置。

## API Key 配置

部署完成后，按照以下步骤配置 API Key：

### 1. 获取 API Key

#### Google Gemini API Key
1. 访问 [Google AI Studio](https://aistudio.google.com/)
2. 创建新的 API Key

#### OpenAI API Key
1. 访问 [OpenAI 平台](https://platform.openai.com/)
2. 创建新的 API Key

#### 阿里云 DashScope API Key
1. 访问 [阿里云 DashScope](https://dashscope.aliyuncs.com/)
2. 创建新的 API Key

### 2. 配置多平台 API Key

在 AI 客户端中使用以下格式配置 API Key：

```
x-api-keys: gemini:YOUR_GEMINI_KEY1,YOUR_GEMINI_KEY2;openai:YOUR_OPENAI_KEY1,YOUR_OPENAI_KEY2;dashscope:YOUR_DASHSCOPE_KEY1,YOUR_DASHSCOPE_KEY2
```

## 测试部署

### 基本功能测试
```bash
# 测试服务状态
curl https://your-vercel-domain.vercel.app/
```

### API 功能测试
```bash
# 测试 Gemini API
curl -X POST https://your-vercel-domain.vercel.app/v1beta/models/gemini-2.5-pro:generateContent \
  -H "Content-Type: application/json" \
  -H "x-goog-api-key: YOUR_GEMINI_API_KEY" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Hello"}]
    }]
  }'
```

### OpenAI 兼容测试
```bash
# 测试 OpenAI 兼容接口
curl -X POST https://your-vercel-domain.vercel.app/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-api-keys: gemini:YOUR_GEMINI_KEY" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## 监控和日志

### 实时监控
- 在 Vercel Dashboard 进入项目
- 点击 **Analytics** 查看实时统计
- 监控请求量、响应时间、错误率

### 查看日志
```bash
# 使用 Vercel CLI 查看日志
vercel logs

# 查看特定部署的日志
vercel logs --follow
```

### 性能监控
- **Function Duration**: Edge Function 执行时间
- **Request Count**: 请求数量统计
- **Error Rate**: 错误率监控
- **Data Transfer**: 数据传输量

## 故障排除

### 常见问题

#### 1. 部署失败："Edge Function timeout"
**原因**：函数执行时间超过限制
**解决**：
- 检查 API 调用是否有超时
- 优化代码性能
- 考虑使用 streaming 响应

#### 2. 部署失败："Function size too large"
**原因**：函数代码超过 5MB 限制
**解决**：
- 移除不必要的依赖
- 使用动态导入
- 考虑拆分函数

#### 3. API 调用失败："CORS error"
**原因**：跨域请求被阻止
**解决**：Edge Function 已内置 CORS 支持，检查请求头设置

#### 4. 域名验证失败
**原因**：DNS 配置问题
**解决**：
- 等待 DNS 生效（可能需要 24-48 小时）
- 检查 DNS 记录是否正确
- 使用 `dig` 或 `nslookup` 验证

#### 5. 冷启动问题
**问题**：首次请求响应较慢
**解决**：
- 这是 Edge Functions 的正常行为
- 频繁使用可以保持热状态
- 考虑使用付费计划减少冷启动

### 调试技巧

#### 本地调试
```bash
# 安装 Vercel CLI
npm install -g vercel

# 本地开发
vercel dev
```

#### 检查部署状态
```bash
vercel ls  # 查看所有部署
vercel inspect <deployment-url>  # 检查特定部署
```

#### 回滚部署
```bash
vercel rollback <deployment-id>
```

## 性能优化

### 1. Edge Runtime 优化
- 使用 Edge Runtime 减少延迟
- 合理使用缓存策略
- 优化函数执行时间

### 2. 缓存策略
```javascript
// 在代码中添加缓存头
response.headers.set('Cache-Control', 'public, max-age=300');
```

### 3. 请求优化
- 使用 streaming 响应减少延迟
- 合理设置超时时间
- 实现请求重试机制

## 安全考虑

### 1. API Key 安全
- 不要在客户端代码中暴露 API Key
- 使用请求头传递 Key
- 定期轮换 API Key

### 2. 请求限制
- Vercel 自动提供基本的请求限制
- 监控异常流量
- 实现适当的速率限制

### 3. HTTPS 强制
- Vercel 自动提供 HTTPS
- 所有 HTTP 请求自动重定向到 HTTPS

## 部署策略

### 预览部署
每次 GitHub PR 会自动创建预览部署：
```
https://your-project-name-git-branch.vercel.app
```

### 生产部署
- `main` 分支自动部署到生产环境
- 支持自定义部署条件
- 可以设置部署保护规则

### 回滚策略
- Vercel 保留最近 100 个部署
- 可以快速回滚到任意版本
- 支持 A/B 测试

## 成本优化

### 免费额度
- 每月 100GB 流量
- 100GB/s 带宽
- 无限请求次数（Edge Functions）

### 付费计划
如果超出免费额度，可以选择付费计划：
- **Pro**: $20/月 - 1000GB 流量
- **Enterprise**: 自定义配置

### 成本监控
- 在 Dashboard 查看使用统计
- 设置预算提醒
- 监控资源使用情况

## 更新部署

### 自动更新
- 推送到 `main` 分支自动触发部署
- 支持 GitHub Actions 集成
- 可以设置部署前检查

### 手动更新
```bash
# 重新部署当前分支
vercel --prod

# 部署特定分支
vercel --prod --branch feature-branch
```

## 相关资源

- [Vercel 文档](https://vercel.com/docs)
- [Edge Functions 指南](https://vercel.com/docs/concepts/functions/edge-functions)
- [Vercel CLI 文档](https://vercel.com/docs/cli)
- [Vercel Dashboard](https://vercel.com/dashboard)

## 支持

如果遇到问题，请：
1. 查看 [GitHub Issues](https://github.com/tech-shrimp/gemini-balance-lite/issues)
2. 查阅 Vercel 官方文档
3. 提交问题反馈

---

## 快速开始检查表

- [ ] 注册 Vercel 账户
- [ ] 连接 GitHub 仓库
- [ ] 点击部署按钮或使用 CLI
- [ ] 等待部署完成
- [ ] 配置自定义域名（可选）
- [ ] 测试 API 功能
- [ ] 配置 AI 客户端

🎉 恭喜！你的 gemini-balance-lite 已经成功部署到 Vercel！
