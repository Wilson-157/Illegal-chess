import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Chess } from "npm:chess.js@1.0.0";

const url = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}
async function readState(matchId: string, userId: string) {
  const { data: match, error: matchError } = await admin.from("matchmaking_matches")
    .select("id,white_user_id,black_user_id,status,winner_user_id,result,finished_at,final_fen")
    .eq("id", matchId).single();
  if (matchError || !match) throw new Error("Match not found.");
  if (![match.white_user_id, match.black_user_id].includes(userId)) throw new Error("You are not a participant in this match.");
  const { data: moves, error: movesError } = await admin.from("online_chess_moves")
    .select("ply,user_id,from_square,to_square,promotion,san,fen,created_at")
    .eq("match_id", matchId).order("ply", { ascending: true });
  if (movesError) throw movesError;
  const chess = new Chess();
  for (const move of moves || []) {
    const applied = chess.move({ from: move.from_square, to: move.to_square, promotion: move.promotion || undefined });
    if (!applied) throw new Error("Stored match history failed validation.");
  }
  const opponentId = userId === match.white_user_id ? match.black_user_id : match.white_user_id;
  const { data: opponent } = await admin.from("player_profiles")
    .select("display_name,is_developer").eq("user_id", opponentId).maybeSingle();
  return {
    match_id: match.id,
    white_user_id: match.white_user_id,
    black_user_id: match.black_user_id,
    status: match.status,
    user_color: userId === match.white_user_id ? "w" : "b",
    opponent_name: opponent?.display_name || "Opponent",
    opponent_is_developer: opponent?.is_developer === true,
    fen: chess.fen(),
    turn: chess.turn(),
    moves: moves || [],
    winner_user_id: match.winner_user_id,
    result: match.result,
    finished_at: match.finished_at
  };
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "POST required." }, 405);
  try {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "Sign in required." }, 401);
    const userClient = createClient(url, anonKey, {
      auth: { persistSession: false },
      global: { headers: { Authorization: authorization } }
    });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) return reply({ error: "Your session is invalid. Sign in again." }, 401);
    const userId = authData.user.id;
    const body = await req.json();
    const matchId = String(body.match_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(matchId)) return reply({ error: "Invalid match ID." }, 400);
    if (body.action === "state") return reply(await readState(matchId, userId));
    if (body.action !== "move") return reply({ error: "Unknown action." }, 400);
    const state = await readState(matchId, userId);
    if (!["ready", "active"].includes(state.status)) return reply({ error: "This match has ended.", state }, 409);
    const chess = new Chess(state.fen);
    if (chess.turn() !== state.user_color) return reply({ error: "It is not your turn.", state }, 409);
    const from = String(body.from || "");
    const to = String(body.to || "");
    const promotion = body.promotion ? String(body.promotion) : undefined;
    if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) return reply({ error: "Invalid square." }, 400);
    if (promotion && !["q", "r", "b", "n"].includes(promotion)) return reply({ error: "Invalid promotion." }, 400);
    let played;
    try { played = chess.move({ from, to, promotion }); } catch (_error) { played = null; }
    if (!played) return reply({ error: "That is not a legal chess move.", state }, 422);
    let status = "active";
    let winner: string | null = null;
    let result: string | null = null;
    if (chess.isCheckmate()) {
      status = "completed";
      winner = userId;
      result = state.user_color === "w" ? "white_win" : "black_win";
    } else if (chess.isDraw()) {
      status = "completed";
      result = "draw";
    }
    const { error: commitError } = await admin.rpc("commit_online_chess_move", {
      p_match_id: matchId,
      p_user_id: userId,
      p_ply: state.moves.length + 1,
      p_from: from,
      p_to: to,
      p_promotion: promotion || null,
      p_san: played.san,
      p_fen: chess.fen(),
      p_status: status,
      p_winner_user_id: winner,
      p_result: result
    });
    if (commitError) return reply({ error: commitError.message }, 409);
    return reply(await readState(matchId, userId));
  } catch (error) {
    return reply({ error: error?.message || "Unexpected server error." }, 400);
  }
});