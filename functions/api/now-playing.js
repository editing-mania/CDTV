const KV_KEY = 'current';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

export async function onRequestGet({ env }) {
  if (!env.NOW_PLAYING_KV) {
    return jsonResponse({ error: 'NOW_PLAYING_KV binding is missing' }, 500);
  }
  const data = await env.NOW_PLAYING_KV.get(KV_KEY, 'json');
  if (!data) {
    return jsonResponse({
      isActive: false,
      isPlaying: false,
      title: '',
      author: '',
      number: 0,
      total: 0,
      playable: 0,
      elapsed: 0,
      duration: 0,
      nextNumber: 0,
      nextTitle: '--',
      nextAuthor: '',
      listRemaining: '--',
      updatedAt: 0,
    });
  }
  return jsonResponse(data);
}

export async function onRequestPost({ request, env }) {
  if (!env.NOW_PLAYING_KV) {
    return jsonResponse({ error: 'NOW_PLAYING_KV binding is missing' }, 500);
  }
  if (!env.API_SECRET) {
    return jsonResponse({ error: 'API_SECRET is not configured' }, 500);
  }

  const auth = request.headers.get('Authorization') || '';
  if (auth !== `Bearer ${env.API_SECRET}`) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body;
  try {
    const text = await request.text();
    if (text.length > 16384) {
      return jsonResponse({ error: 'Payload too large' }, 413);
    }
    body = JSON.parse(text);
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Invalid payload' }, 400);
  }

  const payload = {
    isActive: Boolean(body.isActive),
    isPlaying: Boolean(body.isPlaying),
    title: String(body.title ?? ''),
    author: String(body.author ?? ''),
    number: Number(body.number ?? 0),
    total: Number(body.total ?? 0),
    playable: Number(body.playable ?? 0),
    elapsed: Number(body.elapsed ?? 0),
    duration: Number(body.duration ?? 0),
    nextNumber: Number(body.nextNumber ?? 0),
    nextTitle: String(body.nextTitle ?? '--'),
    nextAuthor: String(body.nextAuthor ?? ''),
    listRemaining: String(body.listRemaining ?? '--'),
    updatedAt: Date.now(),
  };

  // 6時間更新がなければ自動でオフラインに戻るように TTL を設定
  await env.NOW_PLAYING_KV.put(KV_KEY, JSON.stringify(payload), {
    expirationTtl: 60 * 60 * 6,
  });

  return jsonResponse({ ok: true });
}
