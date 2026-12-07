import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 90_000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sanitizeErrorText(text, userKey) {
  let msg = String(text || '请求上游模型服务失败');
  const envKey = String(process.env.GEMINI_API_KEY || '').trim();
  for (const secret of [userKey, envKey]) {
    if (secret && secret.length > 3) {
      msg = msg.split(secret).join('***');
    }
  }
  return msg;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('请求体超过 2MB 限制'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('请求体必须是合法 JSON'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => {
      reject(Object.assign(new Error(err.message || '读取请求失败'), { statusCode: 400 }));
    });
  });
}

async function handleGeminiChat(body) {
  const userKey = String(body.apiKey || '').trim();
  const apiKey = userKey || String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return {
      statusCode: 400,
      payload: {
        error: '未配置 Gemini API Key：请在右上角「API 设置」填写密钥，或在启动前设置环境变量 GEMINI_API_KEY。'
      }
    };
  }

  const model = String(body.model || 'gemini-2.5-flash').trim() || 'gemini-2.5-flash';
  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  if (rawMessages.length === 0) {
    return { statusCode: 400, payload: { error: 'messages 不能为空。' } };
  }

  const contents = rawMessages.map((msg) => ({
    role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: String(msg.content || '') }]
  }));

  const generationConfig = {
    temperature: typeof body.temperature === 'number' ? body.temperature : 0.45
  };
  if (body.responseFormat === 'json') {
    generationConfig.responseMimeType = 'application/json';
  }

  const requestPayload = {
    contents,
    generationConfig
  };

  if (body.systemPrompt && String(body.systemPrompt).trim()) {
    requestPayload.systemInstruction = {
      parts: [{ text: String(body.systemPrompt).trim() }]
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(requestPayload),
      signal: controller.signal
    });

    const rawText = await upstream.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      const errMsg = data?.error?.message || rawText || `Gemini 返回 HTTP ${upstream.status}`;
      return {
        statusCode: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502,
        payload: { error: sanitizeErrorText(errMsg, apiKey) }
      };
    }

    const parts = data?.candidates?.[0]?.content?.parts;
    const content = Array.isArray(parts) ? parts.map((p) => p?.text || '').join('') : '';

    if (!content) {
      return {
        statusCode: 502,
        payload: { error: 'Gemini 未返回有效文本内容，请检查模型名称或提示词。' }
      };
    }

    return {
      statusCode: 200,
      payload: {
        content,
        model,
        provider: 'gemini',
        usage: data?.usageMetadata || null
      }
    };
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    return {
      statusCode: isAbort ? 504 : 502,
      payload: {
        error: isAbort
          ? '连接 Gemini 超时（90s），请检查网络或代理设置。'
          : sanitizeErrorText(`请求 Gemini 失败：${err?.message || '未知网络错误'}`, apiKey)
      }
    };
  } finally {
    clearTimeout(timer);
  }
}

async function handleOpenAICompatChat(body) {
  const baseUrlRaw = String(body.baseUrl || '').trim();
  const model = String(body.model || '').trim();
  const apiKey = String(body.apiKey || '').trim();

  if (!baseUrlRaw) {
    return { statusCode: 400, payload: { error: 'OpenAI 兼容模式必须填写 Base URL。' } };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(baseUrlRaw);
  } catch {
    return { statusCode: 400, payload: { error: 'Base URL 格式无效，请输入完整 http(s) 地址。' } };
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return { statusCode: 400, payload: { error: 'Base URL 仅支持 http 或 https 协议。' } };
  }

  if (!model) {
    return { statusCode: 400, payload: { error: 'OpenAI 兼容模式必须填写模型名称（Model）。' } };
  }

  const isLocal = parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';
  if (!apiKey && !isLocal) {
    return { statusCode: 400, payload: { error: '请填写 API Key。' } };
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  if (rawMessages.length === 0) {
    return { statusCode: 400, payload: { error: 'messages 不能为空。' } };
  }

  const trimmedBase = baseUrlRaw.replace(/\/+$/, '');
  const endpoint = trimmedBase.endsWith('/chat/completions')
    ? trimmedBase
    : `${trimmedBase}/chat/completions`;

  const messages = [];
  if (body.systemPrompt && String(body.systemPrompt).trim()) {
    messages.push({ role: 'system', content: String(body.systemPrompt).trim() });
  }
  for (const msg of rawMessages) {
    messages.push({
      role: msg.role === 'assistant' || msg.role === 'system' ? msg.role : 'user',
      content: String(msg.content || '')
    });
  }

  const headers = {
    'Content-Type': 'application/json'
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const requestPayload = {
    model,
    temperature: typeof body.temperature === 'number' ? body.temperature : 0.45,
    messages
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestPayload),
      signal: controller.signal
    });

    const rawText = await upstream.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      const errMsg = data?.error?.message || data?.message || rawText || `上游返回 HTTP ${upstream.status}`;
      return {
        statusCode: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502,
        payload: { error: sanitizeErrorText(errMsg, apiKey) }
      };
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      return {
        statusCode: 502,
        payload: { error: '模型接口未返回有效 choices[0].message.content。' }
      };
    }

    return {
      statusCode: 200,
      payload: {
        content,
        model: data?.model || model,
        provider: 'openai_compat',
        usage: data?.usage || null
      }
    };
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    return {
      statusCode: isAbort ? 504 : 502,
      payload: {
        error: isAbort
          ? '连接模型接口超时（90s），请检查 Base URL 与网络。'
          : sanitizeErrorText(`请求模型接口失败：${err?.message || '未知网络错误'}`, apiKey)
      }
    };
  } finally {
    clearTimeout(timer);
  }
}

function serveStaticFile(req, res, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const resolvedPath = path.resolve(PUBLIC_DIR, relativePath);

  if (resolvedPath !== PUBLIC_DIR && !resolvedPath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': 'no-cache'
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(resolvedPath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const { pathname } = reqUrl;

    if (req.method === 'GET' && pathname === '/api/config-status') {
      const hasEnvGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
      sendJson(res, 200, { hasEnvGeminiKey });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/chat') {
      const body = await readJsonBody(req);
      const provider = body.provider === 'openai_compat' ? 'openai_compat' : 'gemini';
      const result = provider === 'openai_compat'
        ? await handleOpenAICompatChat(body)
        : await handleGeminiChat(body);
      sendJson(res, result.statusCode, result.payload);
      return;
    }

    if (req.method === 'GET' || req.method === 'HEAD') {
      serveStaticFile(req, res, pathname);
      return;
    }

    sendJson(res, 405, { error: 'Method Not Allowed' });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    sendJson(res, statusCode, { error: sanitizeErrorText(err?.message || '服务器内部错误') });
  }
});

server.listen(PORT, () => {
  console.log(`[乱糟糟教室] 已启动: http://localhost:${PORT}`);
  console.log(`[乱糟糟教室] 静态目录: ${PUBLIC_DIR}`);
});
