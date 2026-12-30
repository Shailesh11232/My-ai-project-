// Gemini over plain HTTPS, so it runs anywhere. The key only ever travels in a header.
export function geminiClient({ key, ai, fetch: f = globalThis.fetch }) {
  if (!key) return null;
  return {
    async ask({ system, prompt, schema }) {
      let last = 'koi jawab nahi';
      for (const model of [ai.model, ...(ai.fallbackModels || [])]) {
        let r;
        try {
          r = await f(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
            method: 'POST', signal: AbortSignal.timeout(60000), headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema } }),
          });
        } catch (e) { last = e.name; continue; }
        if ([404, 429, 500, 502, 503, 504].includes(r.status)) { last = `${model}: ${r.status}`; continue; }   // busy, over quota or retired: try the next model
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(`Gemini ${r.status}: ${d.error?.message || ''}`);
        const c = d.candidates?.[0], text = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''), u = d.usageMetadata || {};
        if (!text || c.finishReason === 'MAX_TOKENS') { last = `${model}: ${c?.finishReason || d.promptFeedback?.blockReason || 'khaali jawab'}`; continue; }
        try { return { data: JSON.parse(text), model, in: u.promptTokenCount || 0, out: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) }; } catch { last = `${model}: JSON galat`; }
      }
      throw new Error(`Gemini abhi jawab nahi de raha (${last})`);
    },
  };
}
