const PROMPT = `You read packaged food and supplement labels from photos.
Return ONLY one JSON object, no other text, with these keys:
{
  "name": string or null,
  "brand": string or null,
  "category": "food" | "fat" | "supp",
  "ingredients": string or null (exactly as printed, comma separated),
  "per100": { "sugar": number|null, "sat": number|null, "sodium_mg": number|null, "fiber": number|null, "protein": number|null },
  "serving_size_g": number|null,
  "unclear": [list of field names you could not read confidently]
}
Rules:
- Values must be per 100 g (or per 100 ml). If the label only shows per-serving values and the serving size in grams or ml is printed, convert to per 100 g. If the serving size is missing, use null.
- sat means saturated fat in grams. If only salt is shown, sodium_mg = salt in grams x 400.
- Never guess. If a value is blurry, cut off or missing, use null and list the field in "unclear".
- category: "fat" for ghee, oils and butter; "supp" for protein powders, creatine and similar supplements; otherwise "food".`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/read-label") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") return reply({ error: "POST only" }, 405);

    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return reply({ error: "Origin not allowed" }, 403);

    if (!env.GEMINI_API_KEY) return reply({ error: "Not configured" }, 503);

    const raw = await request.text();
    if (raw.length > 4000000) return reply({ error: "Images too large" }, 413);

    let body;
    try { body = JSON.parse(raw); } catch (e) { return reply({ error: "Bad request" }, 400); }

    const imgs = (body.images || []).slice(0, 3).filter(i =>
      i && typeof i.data === "string" && /^image\/(jpeg|png|webp)$/.test(i.type));
    if (!imgs.length) return reply({ error: "No images" }, 400);

    const parts = imgs.map(i => ({ inline_data: { mime_type: i.type, data: i.data } }));
    parts.push({ text: PROMPT });

    const model = env.MODEL || "gemini-3.5-flash-lite";
    let res;
    try {
      res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 }
        })
      });
    } catch (e) {
      return reply({ error: "Service unreachable" }, 502);
    }
    if (!res.ok) return reply({ error: "Reading failed" }, 502);

    const data = await res.json();
    const cand = data.candidates && data.candidates[0];
    const text = cand && cand.content && cand.content.parts
      ? cand.content.parts.map(p => p.text || "").join("") : "";
    const m = text.match(/\{[\s\S]*\}/);
    let parsed = null;
    try { parsed = m ? JSON.parse(m[0]) : null; } catch (e) {}
    if (!parsed) return reply({ error: "Could not read the label" }, 422);
    return reply(parsed, 200);
  }
};

function reply(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}
