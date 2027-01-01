const cfg = window.KALDO_CONFIG || {}, isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
export const base = ((isLocal ? cfg.localAPI : cfg.hostedAPI) || "").replace(/\/+$/, "").replace(/\/docs$/, "");
export class ApiError extends Error { constructor(kind, msg, fields = []) { super(msg); this.kind = kind; this.fields = fields; } }
/** Transport failures, validation errors and process infeasibility stay distinct. */
export async function call(path, body, timeout = cfg.timeoutMs || 120000) {
  if (!base) throw new ApiError("config", "No API address is set. Enter hostedAPI in config.js. The saved replay stays available.");
  const c = new AbortController(), t = setTimeout(() => c.abort(), timeout); let r;
  try { r = await fetch(base + path, body === undefined ? { signal: c.signal } : { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body), signal: c.signal }); }
  catch (e) { throw new ApiError(e.name === "AbortError" ? "timeout" : "network", e.name === "AbortError" ? "The API did not answer in time. A sleeping hosted service can need a minute to wake." : `The API at ${base} cannot be reached. Check that it is running and that ALLOWED_ORIGINS contains ${location.origin}.`); }
  finally { clearTimeout(t); }
  let j; try { j = await r.json(); } catch { throw new ApiError("malformed", `The API returned HTTP ${r.status} without valid JSON.`); }
  if (r.ok) return j; const d = j.detail;
  if (r.status === 422 && Array.isArray(d)) throw new ApiError("validation", d.map(e => `${e.field}: ${e.msg}`).join("; "), d);
  throw new ApiError("http" + r.status, { 413: "The request is too large.", 429: "Rate limit reached. Wait one minute.", 503: "The solver is busy. Try again shortly.", 504: "The solver deadline passed." }[r.status] || (typeof d === "string" ? d : `HTTP ${r.status}`));
}
