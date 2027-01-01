export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Undefined and null stay visibly undefined: never shown as zero. */
export const f = (v, d = 1) => v === null || v === undefined || Number.isNaN(v) ? "n/a" : Number(v).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
export const sg = (v, n = 3) => v === null || v === undefined ? "n/a" : v === 0 ? "0" : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e6 ? Number(v).toExponential(1) : Number(Number(v).toPrecision(n)).toLocaleString("en-IN", { maximumFractionDigits: 6 });
export const signed = (v, d = 1) => v === null || v === undefined ? "n/a" : (v > 0 ? "+" : "") + f(v, d);
export const cap = s => s.replaceAll("_", " ").replace(/^./, c => c.toUpperCase());
export const stageName = s => ({ preheat: "Preheat", charge_smelt: "Charge & smelt", meltdown: "Meltdown", oxidation: "Oxidation blow", reduction: "Reduction", settling: "Settling", slag_tap: "Slag tap", product_tap: "Product tap" }[s] || s);
const isText = c => { const t = String(c).replace(/<[^>]*>/g, "").trim(); return t !== "" && t !== "n/a" && t !== "–" && !/^[-+−±]?[\d.]/.test(t) && !/<(input|select)/.test(c); };
/** Columns whose cells are mostly words are left aligned, numbers right aligned. */
export const table = (head, rows, cls = "") => { const L = head.map((_, i) => i === 0 || (rows.length > 0 && rows.filter(r => isText(r[i] ?? "")).length > rows.length / 2)); const c = i => L[i] ? ' class="l"' : ""; return `<div class="scroll"><table class="${cls}"><thead><tr>${head.map((h, i) => `<th scope="col"${c(i)}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((q, i) => `<td${c(i)}>${q}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; };
export function toast(msg, err) { const d = document.createElement("div"); d.textContent = msg; if (err) d.className = "err"; $("#toast").append(d); setTimeout(() => d.remove(), err ? 9000 : 4000); }
export function save(name, text, type = "application/json") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
export const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
export const C = i => `var(--s${i})`;
