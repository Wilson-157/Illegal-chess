const REDIRECT_URI = "https://illegalchess.pages.dev/chesscom-callback.html";

export async function onRequestPost({ request, env }) {
  if (!env.CHESSCOM_CLIENT_ID) {
    return Response.json({ error: "Chess.com OAuth is not configured yet." }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  const codeVerifier = typeof body.code_verifier === "string" ? body.code_verifier : "";
  if (!code || !/^[A-Za-z0-9._~-]{43,128}$/.test(codeVerifier)) {
    return Response.json({ error: "Missing or invalid authorization data." }, { status: 400 });
  }

  const form = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: env.CHESSCOM_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code,
    code_verifier: codeVerifier
  });

  const upstream = await fetch("https://oauth.chess.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
    body: form
  });

  const data = await upstream.json().catch(() => ({}));
  return new Response(JSON.stringify(data), {
    status: upstream.status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "https://illegalchess.pages.dev"
    }
  });
}
