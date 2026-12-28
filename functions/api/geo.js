export async function onRequest({ request }) {
  const country = request.cf?.country || request.headers.get("CF-IPCountry") || "US";
  return new Response(JSON.stringify({ country: String(country).toUpperCase() }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}