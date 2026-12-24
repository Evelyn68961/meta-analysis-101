// Shared checks for the serverless functions (files starting with "_" are not routes).

// Only accept calls made by pages on this same site.
export function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Per-IP limit kept in memory: it resets when the function restarts, so it slows
// abuse down but does not replace a spend limit in the Anthropic Console.
// A whole workshop can share one hospital IP, so keep the limit generous.
const hits = new Map();
export function isRateLimited(req, { name, max, windowMs }) {
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > max;
}

export function parseBody(req) {
  if (typeof req.body !== "string") return req.body || {};
  try {
    return JSON.parse(req.body) || {};
  } catch {
    return null;
  }
}
