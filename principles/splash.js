/* The splash of etalii.net/adp: one cloud of points that reads as text, a diagram, a hierarchy and knowledge, each a quarter
   turn from the one before. A picture is strokes [x1, y1, x2, y2, weight] in a box of -1.6..1.6 by -1..1; a point's place
   across is one picture and its depth the next, so nothing is redrawn between them. */
{
const TAU = Math.PI * 2;
const S = () => [];
const st = (s, x1, y1, x2, y2, w = 1) => s.push([x1, y1, x2, y2, w]);
const frame = (s, cx, cy, w, h, wt = 1) => { const l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, b = cy + h / 2; st(s, l, t, r, t, wt); st(s, r, t, r, b, wt); st(s, r, b, l, b, wt); st(s, l, b, l, t, wt); };
const arc = (s, cx, cy, rx, ry, a0, a1, n = 14, wt = 1) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; st(s, cx + rx * Math.cos(p), cy + ry * Math.sin(p), cx + rx * Math.cos(q), cy + ry * Math.sin(q), wt); } };
const ring = (s, cx, cy, r, wt = 1) => arc(s, cx, cy, r, r, 0, TAU, 14, wt);
const arrow = (s, x1, y1, x2, y2) => { st(s, x1, y1, x2, y2, 0.8); const d = Math.atan2(y2 - y1, x2 - x1); for (const k of [-0.45, 0.45]) st(s, x2, y2, x2 - 0.08 * Math.cos(d + k), y2 - 0.08 * Math.sin(d + k), 1.2); };

function shapeText() { const s = S(); const rows = [[0, [0.42, 0.3, 0.12]], [1, [0.24, 0.5, 0.2]], [1, [0.3, 0.18, 0.62]], [2, [0.5, 0.26]], [2, [0.2, 0.36, 0.3, 0.2]], [2, [0.44, 0.12]], [1, [0.14]], [0, [0.1]], null, [0, [0.34, 0.56, 0.12]], [1, [0.3, 0.3, 0.46]], [2, [0.62, 0.2]], [1, [0.26, 0.4]], [0, [0.1]]];
  rows.forEach((row, i) => { if (!row) return; const y = -0.91 + i * 0.14; let x = -1.5 + row[0] * 0.27; for (const len of row[1]) { st(s, x, y - 0.011, x + len, y - 0.011); st(s, x, y + 0.011, x + len, y + 0.011); x += len + 0.075; } }); return s; }
function shapeDiagram() { const s = S(), W = 0.58, H = 0.32, B = [[-1.28, 0], [-0.42, -0.56], [-0.42, 0.56], [0.44, 0], [1.28, -0.56], [1.28, 0.56]];
  B.forEach(([x, y]) => { frame(s, x, y, W, H); st(s, x - 0.17, y - 0.03, x + 0.17, y - 0.03, 0.7); st(s, x - 0.17, y + 0.06, x + 0.05, y + 0.06, 0.5); });
  for (const [i, j] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]]) arrow(s, B[i][0] + W / 2, B[i][1], B[j][0] - W / 2 - 0.02, B[j][1]); return s; }
function shapeHierarchy() { const s = S();
  const node = (x, y, w, h) => { frame(s, x, y, w, h); st(s, x - w * 0.28, y, x + w * 0.28, y, 0.6); return [x, y, h]; };
  const link = (p, kids) => { const f = kids[0], l = kids[kids.length - 1], my = (p[1] + p[2] / 2 + f[1] - f[2] / 2) / 2; st(s, p[0], p[1] + p[2] / 2, p[0], my, 0.8); st(s, Math.min(p[0], f[0]), my, Math.max(p[0], l[0]), my, 0.8); kids.forEach(c => st(s, c[0], my, c[0], c[1] - c[2] / 2, 0.8)); };
  const root = node(0, -0.82, 0.56, 0.2), l1 = [-1.05, 0, 1.05].map(x => node(x, -0.3, 0.46, 0.18)); link(root, l1);
  const l2 = [[-1.33, -0.77], [-0.3, 0.3], [0.77, 1.33]].map(xs => xs.map(x => node(x, 0.24, 0.38, 0.16))); l1.forEach((p, i) => link(p, l2[i]));
  link(l2[0][1], [-0.92, -0.62].map(x => node(x, 0.8, 0.24, 0.14))); link(l2[1][1], [0.15, 0.45].map(x => node(x, 0.8, 0.24, 0.14))); link(l2[2][1], [1.18, 1.48].map(x => node(x, 0.8, 0.24, 0.14))); return s; }
function graph(s, N, L) { N.forEach(([x, y, r], i) => { ring(s, x, y, r, 1.3); if (!i) ring(s, x, y, r * 0.5); });
  for (const [i, j] of L) { const [x1, y1, r1] = N[i], [x2, y2, r2] = N[j], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; st(s, x1 + ux * r1, y1 + uy * r1, x2 - ux * r2, y2 - uy * r2, 0.75); } }
function shapeKnowledge() { const s = S();
  graph(s, [[0, 0, 0.17], [-0.95, -0.56, 0.1], [-1.32, 0.14, 0.08], [-0.72, 0.6, 0.11], [-0.1, -0.76, 0.09], [0.56, -0.6, 0.12], [1.16, -0.3, 0.08], [1.36, 0.42, 0.1], [0.66, 0.56, 0.1], [0.05, 0.8, 0.07], [-0.47, -0.16, 0.07], [0.52, 0.04, 0.07]],
    [[0, 10], [0, 11], [0, 4], [0, 9], [0, 3], [0, 8], [10, 1], [1, 2], [2, 3], [1, 4], [4, 5], [11, 5], [5, 6], [6, 7], [7, 8], [11, 7], [8, 9]]); return s; }

function cloudPoints(strokes, n) {
  let seed = 20261127; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const len = strokes.map(q => Math.hypot(q[2] - q[0], q[3] - q[1]) * q[4]), total = len.reduce((a, b) => a + b, 0), pts = [];
  strokes.forEach((q, i) => { const k = Math.max(2, Math.round(n * len[i] / total)); for (let j = 0; j < k; j++) { const t = (j + 0.2 + 0.6 * rnd()) / k; pts.push([q[0] + (q[2] - q[0]) * t, q[1] + (q[3] - q[1]) * t, rnd()]); } });
  const mid = k => { let lo = Infinity, hi = -Infinity; for (const q of pts) { lo = Math.min(lo, q[k]); hi = Math.max(hi, q[k]); } return (lo + hi) / 2; };
  const mx = mid(0), my = mid(1); pts.forEach(q => { q[0] -= mx; q[1] -= my; });
  while (pts.length > n) pts.splice(Math.floor(rnd() * pts.length), 1);
  while (pts.length < n) { const p = pts[Math.floor(rnd() * pts.length)]; pts.push([p[0], p[1], rnd()]); }
  pts.sort((p, q) => p[1] - q[1] || p[2] - q[2]);
  const out = new Float32Array(n * 2); pts.forEach((p, i) => { out[i * 2] = p[0]; out[i * 2 + 1] = p[1]; }); return out;
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgbOf = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
const mixRgb = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
function makeCloud(canvas, pictures, colours, holdMs) {
  const N = innerWidth < 700 ? 1500 : 2400, P = pictures.map(p => cloudPoints(p, N)), ctx = canvas.getContext('2d');
  const depth = new Float32Array(N), tone = new Uint8Array(N);
  let at = 0, to = 0, p = 1, z0 = depth, W = 0, H = 0, U = 1, yaw = 0, pitch = 0, yawTo = 0, pitchTo = 0, held = 0, last = 0, auto = !still, col = colours();
  for (let i = 0; i < N; i++) { depth[i] = P[1][i * 2]; tone[i] = i % 9 === 0 ? 1 : 0; }
  const api = { index: 0, onturn: null, progress: 0,
    show(i, byHand) { if (byHand && i === to && p === 1) held = 0; if (i === to || p < 1) return; to = i; p = 0; z0 = Float32Array.from(depth); api.index = i; api.onturn && api.onturn(i); if (still) { p = 1; land(); } },
    recolour() { col = colours(); }, restart() { auto = !still; held = 0; if (to !== 0) api.show(0); } };
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function land() { for (let i = 0; i < N; i++) depth[i] = -P[at][i * 2]; at = to; held = 0; }
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); U = Math.min(W / 3.7, H / 2.25); }
  function frame(now) {
    const dt = Math.min(50, now - last || 16); last = now;
    if (p < 1) { p = Math.min(1, p + dt / 1500); if (p === 1) land(); }
    else { held += dt; const next = P[(at + 1) % P.length]; for (let i = 0; i < N; i++) depth[i] += (next[i * 2] - depth[i]) * Math.min(1, dt * 0.004); if (auto && held > holdMs) api.show((at + 1) % P.length); }
    api.progress = auto && p === 1 ? Math.min(1, held / holdMs) : 0;
    yawTo *= Math.pow(0.9, dt / 16); pitchTo *= Math.pow(0.9, dt / 16); yaw += (yawTo - yaw) * 0.12; pitch += (pitchTo - pitch) * 0.12;
    if (W && canvas.offsetParent) {
      const e = p < 1 ? ease(p) : 0, A = P[at], B = P[to], th = e * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th);
      const sway = still ? 0 : 0.012 * Math.sin(now / 1700), cy = Math.cos(yaw + sway), sy = Math.sin(yaw + sway), cp = Math.cos(pitch), sp = Math.sin(pitch), lens = Math.sin(Math.PI * e) * 0.11;
      ctx.clearRect(0, 0, W, H);
      const paint = [mixRgb(col.views[at], col.views[to], e), mixRgb(col.accent, col.accent, 0)];
      for (let band = 0; band < 3; band++) for (let t = 0; t < 2; t++) {
        ctx.fillStyle = paint[t]; ctx.globalAlpha = [0.45, 0.75, 1][band]; const sz = [1.4, 1.9, 2.4][band] + (t ? 0.4 : 0);
        for (let i = 0; i < N; i++) {
          if (tone[i] !== t) continue;
          const xa = A[i * 2], ya = A[i * 2 + 1]; let x = xa, y = ya, z = depth[i];
          if (p < 1) { const zb = z0[i] + (B[i * 2] - z0[i]) * e; x = xa * cs + zb * sn; z = -xa * sn + zb * cs; y = ya + (B[i * 2 + 1] - ya) * e; x *= 1 + z * lens; y *= 1 + z * lens; }
          const x2 = x * cy + z * sy, z2 = -x * sy + z * cy, y2 = y * cp - z2 * sp, z3 = y * sp + z2 * cp;
          if ((z3 < -0.45 ? 0 : z3 < 0.5 ? 1 : 2) !== band) continue;
          ctx.fillRect(W / 2 + x2 * U - sz / 2, H / 2 + y2 * U - sz / 2, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  new ResizeObserver(size).observe(canvas);
  addEventListener('pointermove', e => { if (still) return; yawTo = Math.max(-0.5, Math.min(0.5, yawTo + (e.movementX || 0) * 0.0016)); pitchTo = Math.max(-0.3, Math.min(0.3, pitchTo + (e.movementY || 0) * 0.0012)); });
  size(); requestAnimationFrame(frame);
  return api;
}

const STAGES = [
  ['Text', '--text', shapeText(), 'Written down, line by line.'],
  ['Diagram', '--blue', shapeDiagram(), 'Drawn, as parts and the flows between them.'],
  ['Hierarchy', '--accent', shapeHierarchy(), 'Organised, from the whole down to the detail.'],
  ['Knowledge', '--purple', shapeKnowledge(), 'Connected, so people and AI can reason over it.']];
const splash = document.querySelector('.splash'), canvas = splash.querySelector('canvas'), seg = splash.querySelector('.seg');
const probe = document.createElement('i'); probe.style.display = 'none';
const cssRgb = name => { probe.style.color = `var(${name})`; splash.append(probe); const c = rgbOf(getComputedStyle(probe).color); probe.remove(); return c; };
const cloud = makeCloud(canvas, STAGES.map(x => x[2]), () => ({ views: STAGES.map(x => cssRgb(x[1])), accent: cssRgb('--accent') }), 3200);
seg.innerHTML = STAGES.map((x, i) => `<button type="button" aria-pressed="${!i}">${x[0]}</button>`).join('');
const bars = STAGES.map(() => { const b = document.createElement('b'), i = document.createElement('i'); b.append(i); splash.querySelector('.bars').append(b); return i; });
[...seg.children].forEach((b, i) => b.addEventListener('click', () => cloud.show(i, true)));
const lines = STAGES.map(x => { const p = document.createElement('p'); p.className = 'line'; p.textContent = x[3]; splash.querySelector('.lines').append(p); return p; });
const tell = i => {
  [...seg.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  lines.forEach((p, j) => p.classList.toggle('shown', i === j));
};
tell(0);
cloud.onturn = tell;
canvas.addEventListener('click', () => cloud.show((cloud.index + 1) % STAGES.length, true));
const tick = () => { bars.forEach((b, j) => { b.style.transform = `scaleX(${j < cloud.index ? 1 : j === cloud.index ? cloud.progress : 0})`; }); requestAnimationFrame(tick); };
requestAnimationFrame(tick);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => cloud.recolour());
}
