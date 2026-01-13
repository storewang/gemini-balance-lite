import { handleVerification } from './verify_keys.js';
import openai from './openai.mjs';
import LoadBalancer from './load_balancer.js';

// 创建全局负载均衡器实例
const loadBalancer = new LoadBalancer();

/**
 * 直接代理到API平台（OpenAI或DashScope）
 */
async function proxyToAPI(request, selectedKey, pathname, search) {
  let targetUrl;
  if (selectedKey.provider === 'openai') {
    targetUrl = `https://api.openai.com${pathname}${search}`;
  } else if (selectedKey.provider === 'dashscope') {
    targetUrl = `https://dashscope.aliyuncs.com${pathname}${search}`;
  } else {
    throw new Error(`Unsupported provider: ${selectedKey.provider}`);
  }

  const headers = new Headers();
  // 复制必要的头
  for (const [key, value] of request.headers.entries()) {
    if (key.toLowerCase() === 'content-type' ||
        key.toLowerCase() === 'authorization' ||
        key.toLowerCase() === 'openai-organization' ||
        key.toLowerCase() === 'openai-project') {
      headers.set(key, value);
    }
  }

  // 设置API Key
  if (!headers.has('authorization')) {
    headers.set('Authorization', `Bearer ${selectedKey.key}`);
  }

  console.log(`Request Sending to ${selectedKey.provider.toUpperCase()}`);
  console.log('targetUrl:' + targetUrl);

  const response = await fetch(targetUrl, {
    method: request.method,
    headers: headers,
    body: request.body
  });

  console.log(`Call ${selectedKey.provider.toUpperCase()} Success`);

  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete('transfer-encoding');
  responseHeaders.delete('connection');
  responseHeaders.delete('keep-alive');
  responseHeaders.delete('content-encoding');
  responseHeaders.set('Referrer-Policy', 'no-referrer');

  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders
  });
}

export async function handleRequest(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const search = url.search;

  if (pathname === '/' || pathname === '/index.html') {
    return new Response('Multi-Platform AI Proxy is Running! Support Gemini, OpenAI & DashScope load balancing.\nMore Details: https://github.com/tech-shrimp/gemini-balance-lite', {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    });
  }

  if (pathname === '/verify' && request.method === 'POST') {
    return handleVerification(request);
  }

  // 解析API Keys (支持新格式: gemini:key1,key2;openai:key3,key4)
  let apiKeysHeader = '';
  for (const [key, value] of request.headers.entries()) {
    if (key.toLowerCase() === 'x-api-keys' ||
        key.toLowerCase() === 'x-goog-api-key' ||
        key.toLowerCase() === 'authorization') {
      apiKeysHeader = value;
      break;
    }
  }

  // 如果是旧格式的x-goog-api-key，转换为新格式
  if (request.headers.has('x-goog-api-key') && !apiKeysHeader.includes(';')) {
    const geminiKeys = request.headers.get('x-goog-api-key');
    apiKeysHeader = `gemini:${geminiKeys}`;
  }

  // 如果是Authorization头，尝试提取OpenAI key
  if (request.headers.has('authorization') && !apiKeysHeader.includes('openai:')) {
    const auth = request.headers.get('authorization');
    if (auth.startsWith('Bearer ')) {
      const openaiKey = auth.substring(7);
      if (apiKeysHeader) {
        apiKeysHeader += `;openai:${openaiKey}`;
      } else {
        apiKeysHeader = `openai:${openaiKey}`;
      }
    }
  }

  // 解析API Keys
  loadBalancer.parseApiKeys(apiKeysHeader);

  // 选择平台和Key
  const selectedKey = loadBalancer.selectKey();
  if (!selectedKey) {
    return new Response('No API keys available', {
      status: 400,
      headers: { 'Content-Type': 'text/plain' }
    });
  }

  // 根据请求类型和选择的平台决定如何处理
  const isOpenAIFormat = pathname.endsWith("/chat/completions") ||
                         pathname.endsWith("/completions") ||
                         pathname.endsWith("/embeddings") ||
                         pathname.endsWith("/models");

  try {
    if (selectedKey.provider === 'openai' || selectedKey.provider === 'dashscope') {
      // 直接代理到OpenAI或DashScope API
      return await proxyToAPI(request, selectedKey, pathname, search);
    } else if (selectedKey.provider === 'gemini') {
      if (isOpenAIFormat) {
        // OpenAI格式请求但选择了Gemini key，使用兼容层
        return openai.fetch(request, selectedKey.key);
      } else {
        // Gemini原生请求
        const provider = loadBalancer.providers.gemini;
        const targetUrl = loadBalancer.getTargetUrl(provider, pathname, search);
        const headers = loadBalancer.getHeaders(provider, selectedKey, request.headers);

        console.log('Request Sending to Gemini');
        console.log('targetUrl:' + targetUrl);

        const response = await fetch(targetUrl, {
          method: request.method,
          headers: headers,
          body: request.body
        });

        console.log("Call Gemini Success");

        const responseHeaders = new Headers(response.headers);
        responseHeaders.delete('transfer-encoding');
        responseHeaders.delete('connection');
        responseHeaders.delete('keep-alive');
        responseHeaders.delete('content-encoding');
        responseHeaders.set('Referrer-Policy', 'no-referrer');

        return new Response(response.body, {
          status: response.status,
          headers: responseHeaders
        });
      }
    }

  } catch (error) {
    console.error('Failed to fetch:', error);
    return new Response('Internal Server Error\n' + error?.stack, {
      status: 500,
      headers: { 'Content-Type': 'text/plain' }
    });
  }
};
