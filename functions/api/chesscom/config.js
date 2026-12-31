export async function onRequestGet({ env }) {
  const clientId = env.CHESSCOM_CLIENT_ID;
  if (!clientId) {
    return Response.json({ error: "Chess.com OAuth is not configured yet." }, { status: 503 });
  }
  return Response.json({ client_id: clientId });
}
