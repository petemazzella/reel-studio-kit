// Small pure helpers shared by the Claude runner and the pitch step (no DB, so tests can import them).

// Pull the first JSON array or object out of a model reply (it may wrap it in a code fence).
export function extractJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : text;
  const start = body.search(/[[{]/);
  if (start < 0) throw new Error('No JSON in the reply.');
  return JSON.parse(body.slice(start, Math.max(body.lastIndexOf(']'), body.lastIndexOf('}')) + 1));
}

// Same line, any case or punctuation → same fingerprint, so a passed idea stays passed.
export function fingerprint(exactLine: string) {
  return exactLine.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}
