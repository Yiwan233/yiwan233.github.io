const KV_KEY = 'site:likes';
const DEFAULT_ALLOWED_ORIGINS = 'https://yiwan233.github.io';

function parseAllowedOrigins(raw) {
  const source = typeof raw === 'string' && raw.trim() ? raw : DEFAULT_ALLOWED_ORIGINS;
  return new Set(
    source
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  );
}

function parseCount(raw) {
  const parsed = Number.parseInt(raw ?? '0', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function buildHeaders(origin, allowedOrigins, isJson = true) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
  });
  if (isJson) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
  }
  if (origin && allowedOrigins.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
    headers.set('Vary', 'Origin');
  }
  return headers;
}

function jsonResponse(payload, status, origin, allowedOrigins) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: buildHeaders(origin, allowedOrigins, true),
  });
}

export default {
  async fetch(request, env) {
    const allowedOrigins = parseAllowedOrigins(env?.ALLOWED_ORIGINS);
    const origin = request.headers.get('Origin');

    if (request.method === 'OPTIONS') {
      if (origin && !allowedOrigins.has(origin)) {
        return jsonResponse({ error: 'Forbidden origin' }, 403, origin, allowedOrigins);
      }
      return new Response(null, {
        status: 204,
        headers: buildHeaders(origin, allowedOrigins, false),
      });
    }

    if (request.method === 'GET') {
      const current = parseCount(await env.LIKES_KV.get(KV_KEY));
      return jsonResponse({ count: current }, 200, origin, allowedOrigins);
    }

    if (request.method === 'POST') {
      if (!origin || !allowedOrigins.has(origin)) {
        return jsonResponse({ error: 'Forbidden origin' }, 403, origin, allowedOrigins);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid delta' }, 400, origin, allowedOrigins);
      }

      if (!body || (body.delta !== 1 && body.delta !== -1)) {
        return jsonResponse({ error: 'Invalid delta' }, 400, origin, allowedOrigins);
      }

      const current = parseCount(await env.LIKES_KV.get(KV_KEY));
      const next = Math.max(0, current + body.delta);
      await env.LIKES_KV.put(KV_KEY, String(next));

      return jsonResponse({ count: next }, 200, origin, allowedOrigins);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405, origin, allowedOrigins);
  },
};
