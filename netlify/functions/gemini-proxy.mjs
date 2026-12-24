/* ==========================================================================
   SkillArco — Netlify Serverless Function: Gemini Auto-Discovery Proxy
   Eliminates browser CORS issues, auto-discovers active Gemini models,
   and supports strict JSON output for interactive quiz generation.
   ========================================================================== */

export async function handler(event) {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { apiKey, prompt, expectJson = false, preferredModel = "" } = JSON.parse(event.body || "{}");
    if (!apiKey || typeof apiKey !== "string" || apiKey.trim().length < 15) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing or invalid Gemini API key." }) };
    }
    if (!prompt || typeof prompt !== "string") {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Prompt is required." }) };
    }

    const key = apiKey.trim();

    // 1. Dynamically discover active generateContent models
    const candidates = [];
    if (preferredModel) candidates.push(preferredModel);
    candidates.push("gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite");

    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      if (listRes.ok) {
        const listData = await listRes.json();
        const active = (listData.models || [])
          .filter(
            (m) =>
              Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.includes("generateContent") &&
              /gemini/i.test(m.name) &&
              !/embedding|imagen|veo|tts|audio|vision-001/i.test(m.name)
          )
          .map((m) => m.name.replace(/^models\//, ""));

        const flash = active.filter((n) => /flash/i.test(n)).reverse();
        const other = active.filter((n) => !/flash/i.test(n)).reverse();
        candidates.unshift(...flash, ...other);
      }
    } catch {}

    const uniqueModels = [...new Set(candidates)].slice(0, 7);
    let lastError = "No active Gemini model responded.";

    for (const model of uniqueModels) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
      const generationConfig = {
        temperature: expectJson ? 0.35 : 0.55,
        maxOutputTokens: expectJson ? 1800 : 700
      };
      if (expectJson) {
        generationConfig.responseMimeType = "application/json";
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const msg = errJson?.error?.message || `HTTP ${res.status}`;
        lastError = msg;
        if (res.status === 400 && /API key/i.test(msg)) break;
        if (res.status === 403) break;
        continue;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ text, model })
        };
      }
    }

    return { statusCode: 502, headers, body: JSON.stringify({ error: lastError }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message || "Proxy error" }) };
  }
}
