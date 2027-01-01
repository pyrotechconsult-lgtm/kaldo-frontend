// Pure geometry (no chemistry): horizontal levels in the tilted lined profile returned by the API.
export const RHO = { metal: 7900, matte: 4700, slag: 3300, solid: 1700 };
export class Profile {
  constructor(g) { this.p = g.profile; this.g = g; this.Rm = g.mouth_radius_m; this.L = this.p.at(-1)[0]; this.R = g.inner_radius_m; this.t = g.layers_m; }
  volume(h, th) { let v = 0; const c = Math.cos(th), s = Math.sin(th); for (let i = 0; i < this.p.length; i++) { const [x, r] = this.p[i], dx = i ? (i < this.p.length - 1 ? (this.p[i + 1][0] - this.p[i - 1][0]) / 2 : (x - this.p[i - 1][0]) / 2) : (this.p[1][0] - x) / 2, u = Math.max(-1, Math.min(1, (h - x * s) / c / r)); v += r * r * (Math.acos(-u) + u * Math.sqrt(1 - u * u)) * dx; } return v; }
  range(th) { let lo = 1e9, hi = -1e9; for (const [x, r] of this.p) { const a = x * Math.sin(th), b = r * Math.cos(th); lo = Math.min(lo, a - b); hi = Math.max(hi, a + b); } return [lo, hi]; }
  level(v, th) { let [a, b] = this.range(th); if (v <= 0) return a; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; this.volume(m, th) < v ? a = m : b = m; } return (a + b) / 2; }
  lip(th) { return this.L * Math.sin(th) - this.Rm * Math.cos(th); }
  /** Stacked horizontal surfaces for one minute. */
  layers(s, k, th) { const v = [s.m_metal[k] / RHO.metal, s.m_matte[k] / RHO.matte, s.m_slag[k] / RHO.slag], sol = (s.m_solid_escrap[k] + s.m_solid_sulfide[k] + s.m_solid_flux[k]) / RHO.solid; const h0 = this.range(th)[0], h1 = this.level(v[0], th), h2 = this.level(v[0] + v[1], th), h3 = this.level(v[0] + v[1] + v[2] + .6 * sol, th); return { bottom: h0, metal: h1, matte: h2, slag: h3, solid: sol, lip: this.lip(th) }; }
}
/** Approximate incandescence colour, °C → [r,g,b] 0-1. Illustrative shading, not a pyrometer. */
export function heatRGB(t) { const S = [[500, [.16, .05, .04]], [800, [.55, .09, .03]], [1000, [.82, .2, .04]], [1150, [.96, .38, .06]], [1300, [1, .6, .16]], [1500, [1, .82, .45]], [1800, [1, .95, .8]]]; if (t <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (t <= S[i][0]) { const u = (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i][1].map((c, j) => S[i - 1][1][j] + u * (c - S[i - 1][1][j])); } return S.at(-1)[1]; }
export const heatHex = t => "#" + heatRGB(t).map(c => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
