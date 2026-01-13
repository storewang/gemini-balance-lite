# Cloudflare Worker 部署指南

本文档详细介绍如何将 gemini-balance-lite 项目部署到 Cloudflare Worker。

## 前置要求

### 1. 注册 Cloudflare 账户
访问 [Cloudflare 官网](https://www.cloudflare.com) 注册账户。

### 2. 安装 Wrangler CLI
```bash
npm install -g wrangler
```

### 3. 登录 Cloudflare 账户
```bash
wrangler auth login
```

### 4. 安装项目依赖
```bash
npm install
```

## 部署步骤

### 步骤 1: 克隆项目
```bash
git clone https://github.com/tech-shrimp/gemini-balance-lite.git
cd gemini-balance-lite
```

### 步骤 2: 安装依赖
```bash
npm install
```

### 步骤 3: 配置 wrangler.toml

项目已包含基本的 `wrangler.toml` 配置：

```toml
name = "gemini-balance-lite"
main = "src/index.js"
compatibility_date = "2025-06-17"
compatibility_flags = ["nodejs_compat"]
```

**注意**：`name` 字段必须是全局唯一的。如果你需要修改名称，请确保它在 Cloudflare 生态中唯一。

### 步骤 4: 本地测试（可选）

在部署前，你可以在本地测试 Worker：

```bash
wrangler dev
```

这将在 `http://localhost:8787` 启动本地开发服务器。

### 步骤 5: 部署到 Cloudflare

#### 方法一：使用 Wrangler CLI（推荐）

```bash
wrangler deploy
```

部署成功后，你会看到类似以下输出：
```
Uploaded gemini-balance-lite (1.23 KiB)
Deployed gemini-balance-lite triggers:
  https://gemini-balance-lite.your-subdomain.workers.dev
```

#### 方法二：使用 Cloudflare Dashboard

1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 进入 **Workers & Pages** 页面
3. 点击 **Create application** → **Create Worker**
4. 复制 `src/index.js` 的内容到在线编辑器
5. 保存并部署

### 步骤 6: 获取部署域名

部署成功后，Cloudflare 会提供一个默认域名：
```
https://your-project-name.your-subdomain.workers.dev
```

## 自定义域名配置

### 方法一：使用 Cloudflare 域名

1. 在 Cloudflare Dashboard 中进入 **Workers & Pages**
2. 选择你的 Worker
3. 点击 **Triggers** 标签
4. 点击 **Add Custom Domain**
5. 输入你的域名并按照提示配置 DNS

### 方法二：使用第三方域名

1. 在你的域名提供商处添加 CNAME 记录：
   ```
   CNAME your-subdomain.your-domain.com → your-project-name.your-subdomain.workers.dev
   ```

2. 在 Cloudflare Worker 中添加自定义域名

## 环境变量配置（可选）

如果需要配置环境变量，可以在 `wrangler.toml` 中添加：

```toml
[vars]
API_KEY = "your-api-key"
DEBUG = "true"
```

或者在部署时设置：
```bash
wrangler secret put API_KEY
```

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
curl https://your-worker-domain.workers.dev/
```

### API 功能测试
```bash
# 测试 Gemini API
curl -X POST https://your-worker-domain.workers.dev/v1beta/models/gemini-2.5-pro:generateContent \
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
curl -X POST https://your-worker-domain.workers.dev/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-api-keys: gemini:YOUR_GEMINI_KEY" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## 故障排除

### 常见问题

#### 1. 部署失败："name already exists"
**原因**：Worker 名称已被使用
**解决**：修改 `wrangler.toml` 中的 `name` 字段为其他唯一名称

#### 2. 部署失败："script too large"
**原因**：代码大小超过限制
**解决**：检查代码是否有不必要的依赖，或考虑使用 Workers KV 存储大文件

#### 3. API 调用失败："CORS error"
**原因**：跨域请求被阻止
**解决**：检查请求头设置，Worker 已配置 CORS 支持

#### 4. 香港节点问题
**问题**：部分地区可能分配到香港节点，导致 Gemini API 无法访问
**解决**：
- 使用自定义域名
- 检查 Cloudflare 的数据中心分配
- 考虑使用其他部署方式（如 Vercel）

#### 5. 免费额度限制
**问题**：Cloudflare Worker 有免费额度限制
**解决**：
- 监控使用情况
- 考虑升级到付费计划
- 使用其他部署平台作为备选

### 调试技巧

#### 本地调试
```bash
wrangler dev --port 8787
```

#### 查看日志
```bash
wrangler tail
```

#### 检查配置
```bash
wrangler whoami  # 检查登录状态
wrangler kv:namespace list  # 查看 KV 存储（如果使用）
```

## 性能优化

### 1. 启用缓存
在 `wrangler.toml` 中添加缓存配置：

```toml
[[cache]]
  name = "api-cache"
  default_ttl = 300
```

### 2. 使用 Workers KV
对于频繁访问的数据，可以使用 Cloudflare KV 存储：

```javascript
// 在代码中使用 KV
const cache = await env.KV_CACHE.get(key);
```

### 3. 监控性能
- 使用 Cloudflare Analytics 查看请求统计
- 监控响应时间和错误率
- 根据使用情况调整资源分配

## 安全考虑

### 1. API Key 安全
- 不要在客户端代码中硬编码 API Key
- 使用环境变量存储敏感信息
- 定期轮换 API Key

### 2. 请求限制
- 实现适当的请求频率限制
- 监控异常流量
- 设置合理的超时时间

### 3. 访问控制
- 考虑添加 API Key 验证
- 限制特定域名的访问
- 使用 Cloudflare WAF 规则

## 更新部署

### 小版本更新
```bash
wrangler deploy
```

### 大版本更新
1. 测试本地更改：`wrangler dev`
2. 部署到生产：`wrangler deploy`
3. 验证功能正常

## 相关资源

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)
- [Cloudflare Dashboard](https://dash.cloudflare.com/)

## 支持

如果遇到问题，请：
1. 查看 [GitHub Issues](https://github.com/tech-shrimp/gemini-balance-lite/issues)
2. 查阅 Cloudflare 官方文档
3. 提交问题反馈
