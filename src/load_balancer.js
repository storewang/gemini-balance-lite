/**
 * 多平台API Key负载均衡器
 * 支持 Gemini、OpenAI 和 DashScope 平台的 API Key 管理
 */

class LoadBalancer {
  constructor() {
    this.providers = {
      gemini: {
        name: 'gemini',
        baseUrl: 'https://generativelanguage.googleapis.com',
        keys: [],
        usage: 0
      },
      openai: {
        name: 'openai',
        baseUrl: 'https://api.openai.com',
        keys: [],
        usage: 0
      },
      dashscope: {
        name: 'dashscope',
        baseUrl: 'https://dashscope.aliyuncs.com',
        keys: [],
        usage: 0
      }
    };
    this.keyStats = new Map(); // key -> {usage: number, lastUsed: timestamp}
  }

  /**
   * 解析API Keys字符串
   * 格式: gemini:key1,key2;openai:key3,key4
   */
  parseApiKeys(apiKeysStr) {
    if (!apiKeysStr) return;

    const providers = apiKeysStr.split(';').map(p => p.trim()).filter(p => p);
    for (const providerStr of providers) {
      const [provider, keysStr] = providerStr.split(':');
      if (!provider || !keysStr) continue;

      const providerLower = provider.toLowerCase().trim();
      if (!this.providers[providerLower]) continue;

      const keys = keysStr.split(',').map(k => k.trim()).filter(k => k);
      this.providers[providerLower].keys = keys;

      // 初始化key统计
      for (const key of keys) {
        if (!this.keyStats.has(key)) {
          this.keyStats.set(key, { usage: 0, lastUsed: Date.now() });
        }
      }
    }
  }

  /**
   * 获取所有可用的key
   */
  getAllKeys() {
    const allKeys = [];
    for (const provider of Object.values(this.providers)) {
      for (const key of provider.keys) {
        allKeys.push({
          key,
          provider: provider.name
        });
      }
    }
    return allKeys;
  }

  /**
   * 选择一个key（负载均衡算法）
   * 使用轮询 + 权重算法，考虑使用频率和最近使用时间
   */
  selectKey() {
    const allKeys = this.getAllKeys();
    if (allKeys.length === 0) return null;

    if (allKeys.length === 1) return allKeys[0];

    // 计算每个key的权重（基于使用频率和冷却时间）
    const now = Date.now();
    const candidates = allKeys.map(({ key, provider }) => {
      const stats = this.keyStats.get(key) || { usage: 0, lastUsed: now };
      const timeSinceLastUse = now - stats.lastUsed;
      const cooldownWeight = Math.min(timeSinceLastUse / 1000, 60); // 60秒最大冷却权重
      const usageWeight = 1 / (stats.usage + 1); // 使用频率越低权重越高

      return {
        key,
        provider,
        weight: cooldownWeight + usageWeight,
        stats
      };
    });

    // 按权重排序，选择权重最高的
    candidates.sort((a, b) => b.weight - a.weight);
    const selected = candidates[0];

    // 更新统计
    selected.stats.usage += 1;
    selected.stats.lastUsed = now;
    this.keyStats.set(selected.key, selected.stats);

    console.log(`Selected ${selected.provider} key: ${selected.key.slice(0, 7)}... (weight: ${selected.weight.toFixed(2)})`);

    return selected;
  }

  /**
   * 根据请求类型选择合适的平台
   */
  getProviderForRequest(pathname, headers) {
    // 检查是否是OpenAI格式请求
    if (pathname.endsWith("/chat/completions") ||
        pathname.endsWith("/completions") ||
        pathname.endsWith("/embeddings") ||
        pathname.endsWith("/models")) {
      return this.providers.openai;
    }

    // 检查Authorization头（OpenAI格式）
    const auth = headers.get('authorization');
    if (auth && auth.startsWith('Bearer ')) {
      return this.providers.openai;
    }

    // 默认使用Gemini
    return this.providers.gemini;
  }

  /**
   * 获取目标URL
   */
  getTargetUrl(provider, pathname, search) {
    return `${provider.baseUrl}${pathname}${search}`;
  }

  /**
   * 获取请求头
   */
  getHeaders(provider, selectedKey, originalHeaders) {
    const headers = new Headers();

    // 复制必要的原始头
    for (const [key, value] of originalHeaders.entries()) {
      if (key.toLowerCase() === 'content-type' ||
          key.toLowerCase() === 'authorization') {
        headers.set(key, value);
      }
    }

    // 设置平台特定的认证头
    if (provider.name === 'gemini') {
      headers.set('x-goog-api-key', selectedKey.key);
    } else if (provider.name === 'openai' || provider.name === 'dashscope') {
      // OpenAI和DashScope都使用Authorization头
      if (!headers.has('authorization')) {
        headers.set('Authorization', `Bearer ${selectedKey.key}`);
      }
    }

    return headers;
  }
}

export default LoadBalancer;
