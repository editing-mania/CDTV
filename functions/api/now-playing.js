const KV_KEY = "current";
const TTL_SECONDS = 60 * 60 * 12; // アプリ異常終了時も12時間で自動的にオフライン表示へ戻る

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

export async function onRequestGet({ env }) {
  if (!env.NOW_PLAYING_KV) {
    return jsonResponse({ error: "KV binding NOW_PLAYING_KV is not configured" }, 500);
  }

  const raw = await env.NOW_PLAYING_KV.get(KV_KEY);
  if (!raw) {
    return jsonResponse({ status: "offline" });
  }

  return new Response(raw, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.NOW_PLAYING_KV) {
    return jsonResponse({ error: "KV binding NOW_PLAYING_KV is not configured" }, 500);
  }

  const expectedToken = env.PUBLISH_TOKEN;
  if (!expectedToken) {
    return jsonResponse({ error: "PUBLISH_TOKEN is not configured" }, 500);
  }

  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || token !== expectedToken) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400);
  }

  const payload = {
    status: typeof body.status === "string" ? body.status : "offline",
    title: typeof body.title === "string" ? body.title : "",
    author: typeof body.author === "string" ? body.author : "",
    videoId: typeof body.videoId === "string" ? body.videoId : "",
    isPlaying: Boolean(body.isPlaying),
    current: Number.isFinite(body.current) ? Math.max(0, body.current) : 0,
    duration: Number.isFinite(body.duration) ? Math.max(0, body.duration) : 0,
    number: Number.isInteger(body.number) ? body.number : 0,
    total: Number.isInteger(body.total) ? body.total : 0,
    nextNumber: Number.isInteger(body.nextNumber) ? body.nextNumber : 0,
    nextTitle: typeof body.nextTitle === "string" ? body.nextTitle : "",
    nextAuthor: typeof body.nextAuthor === "string" ? body.nextAuthor : "",
    listRemaining: typeof body.listRemaining === "string" ? body.listRemaining : "--",
    history: Array.isArray(body.history) ? body.history.slice(0, 10) : [],
    serverUpdatedAt: Date.now(),
  };

  await env.NOW_PLAYING_KV.put(KV_KEY, JSON.stringify(payload), {
    expirationTtl: TTL_SECONDS,
  });

  return jsonResponse({ ok: true });
}
