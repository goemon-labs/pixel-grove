window.pixelBatch("5681-16bit",[
function(){
const tamarind_water_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const GLS = M("#4a6a94", "#7298c0", "#a4c8e4", "#d4ecfa", "#ffffff");
  const TEA = M("#4a1e08", "#74340c", "#a45414", "#cc7a22", "#f0aa48");
  const ICE = M("#b07a3a", "#d8a860", "#f0cc8c", "#ffe8bc", "#fffaea");
  const POD = M("#2e180c", "#4e2a12", "#76441e", "#9e6430", "#c48c50");
  const PULP = M("#3a0e08", "#621a0c", "#8c2e12", "#b44a1e", "#d87434");
  const LEAF = M("#163e1c", "#226028", "#348a34", "#5ab440", "#96da5a");
  function scene(f) {
    const ph = f * TAU / N;
    // ストロー
    part(() => { tube(36, 40, 45, 8, 2, 2, LEAF); });
    part(() => {
      poly([[14, 17], [46, 17], [42, 64], [18, 64]], GLS, (x) => x < 18 ? 3 : x > 41 ? 1 : 2);
    });
    part(() => poly([[17, 25], [43, 25], [40, 60], [20, 60]], TEA, (x, y) => (x < 22 ? 3 : x > 37 ? 1 : 2) + (y > 52 ? -1 : y < 30 ? 1 : 0)), false);
    part(() => ell(30, 25, 12.8, 3, TEA, (x, y) => y < 25 ? 3 : 4), false);
    // 回る氷
    for (let i = 0; i < 3; i++) {
      const a = ph + i * TAU / 3;
      const cx = 29.5 + cos(a) * 7, cy = 33 + i * 4 + sin(a) * 3, r = 4.6;
      const t = a * 0.7;
      const sq = [0, 1, 2, 3].map((k) => [cx + cos(t + k * TAU / 4) * r * 1.15, cy + sin(t + k * TAU / 4) * r * 1.05]);
      part(() => poly(sq, ICE, (x, y) => (x - cx) + (y - cy) < -2 ? 3 : (x - cx) + (y - cy) > 2 ? 1 : 2));
      px(cx - 1, cy - 2, ICE, 4); px(cx - 2, cy - 1, ICE, 4);
    }
    line(18, 19, 22, 58, GLS, 4); line(19, 19, 23, 52, GLS, 3); line(40, 28, 39, 44, GLS, 4);
    line(15, 17, 45, 17, GLS, 4); line(19, 62, 41, 62, GLS, 4);
    // ストロー手前
    part(() => tube(41, 22, 45, 8, 2, 2, LEAF));
    // 水滴
    for (const d of [[20, 30, 0], [39, 22, 17], [35, 38, 31], [23, 40, 40]]) {
      const t = ((f + d[2]) % 48) / 48;
      const y = d[1] + t * t * 24;
      fx(d[0], y, "#ffffff"); fx(d[0], y + 1, "#bfe6ff"); fx(d[0] + 1, y + 1, "#7ab8e8"); fx(d[0], y - 1, "#bfe6ff");
    }
    // さや
    part(() => { ell(46, 63, 4, 3.5, POD); ell(52, 60, 4.5, 4, POD); ell(58, 56, 4.5, 4, POD); ell(62, 49, 4, 4.5, POD); tube(62, 45, 61, 41, 1.3, 1, POD); });
    part(() => { ell(46, 56, 4, 3.6, POD); ell(51, 51, 4.5, 4, POD); ell(52, 45, 3.6, 3.6, POD); });
    part(() => { ell(50, 52, 2.6, 2, PULP); ell(52, 46, 2, 2, PULP); });
    for (const q of [[47, 62], [53, 59], [59, 54]]) { px(q[0], q[1], POD, 0); px(q[0] + 1, q[1] - 1, POD, 4); }
    part(() => { ell(56, 40, 5, 2.4, LEAF); ell(50, 38, 3, 2, LEAF); });
    if (f % 24 < 5) sparkle(16, 22, 3 - abs(f % 24 - 2));
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tamarind_water_16bit;
},
function(){
const teething_ring_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("#7a4a22", "#a86e36", "#d29a54", "#ecc07a", "#ffe2ac");
  const PINK = M("#a44a6a", "#d4708e", "#f49cb0", "#ffc4d0", "#ffeaee");
  const MINT = M("#2e7a6a", "#48a890", "#74d0b4", "#aaecd4", "#e4fff4");
  const SKY = M("#3a5e9a", "#5a8ac8", "#86b4ec", "#b8d8ff", "#eaf6ff");
  const CRM = M("#a08a70", "#c8b294", "#ecdcc0", "#fff2dc", "#fffcf2");
  function scene(f) {
    const ph = f * TAU / N;
    const a = 0.34 * sin(ph);
    const cx = 36 + a * 10, cy = 44;
    const P = (ang, r) => [cx + cos(ang + a) * r, cy + sin(ang + a) * r];
    // 兎の耳
    const flop = sin(ph - 0.9) * 2.5;
    for (const s of [-1, 1]) {
      const b = P(-Math.PI / 2 + s * 0.22, 19);
      const mid = [b[0] + s * 6 + flop * 0.5, b[1] - 9], tip = [b[0] + s * 8 + flop * 1.4, b[1] - 17 + (s > 0 ? 2 : 0)];
      part(() => chain([b, mid, tip], 3.4, 4.4, CRM));
      part(() => chain([[b[0] + s * 2, b[1] - 3], mid, [tip[0], tip[1] + 1]], 1.2, 2, PINK, 2), false);
    }
    part(() => {
      const ring = [];
      for (let i = 0; i <= 24; i++) ring.push(P(i * TAU / 24, 18));
      chain(ring, 3.2, 3.2, WOOD);
    });
    for (let i = 0; i < 24; i += 5) { const p = P(i * TAU / 24 + 0.1, 18); px(p[0], p[1], WOOD, 1); px(p[0] + 1, p[1], WOOD, 1); }
    // 結び目
    const k = P(-Math.PI / 2, 18);
    part(() => ell(k[0], k[1], 6, 4.5, CRM));
    px(k[0] - 2, k[1], INK); px(k[0] + 2, k[1], INK); px(k[0], k[1] + 2, PINK, 1); px(k[0] - 4, k[1] + 1, PINK, 3); px(k[0] + 4, k[1] + 1, PINK, 3);
    // 玉（傾きに合わせて下側へ寄る）
    const cols = [PINK, MINT, SKY, CRM, PINK];
    const gather = max(-1, min(1, sin(ph - 0.7) * 1.8));
    for (let i = 0; i < 5; i++) {
      const base = Math.PI / 2 + (i - 2) * 0.46;
      const tight = Math.PI / 2 + (i - 2) * 0.38 - gather * 0.45;
      const p = P(base + (tight - base) * abs(gather) - a, 18);
      part(() => ell(p[0], p[1], 4.3, 4.3, cols[i]));
      px(p[0] - 2, p[1] - 2, cols[i], 4); px(p[0] - 1, p[1] - 2, cols[i], 4);
    }
    if (abs(cos(ph - 0.7)) < 0.2) {
      const s = sin(ph - 0.7) > 0 ? -1 : 1;
      fx(cx + s * 19, 60, "#f0a040"); fx(cx + s * 21, 58, "#f0a040"); fx(cx + s * 22, 57, "#f0a040"); fx(cx + s * 20, 63, "#f0a040"); fx(cx + s * 22, 63, "#f0a040");
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return teething_ring_16bit;
},
function(){
const parkour_vault_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const WALL = M("#3e3a4a", "#5e5a6c", "#848092", "#aca8b8", "#d6d2de");
  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#1a0e10", "#2e1a18", "#4a2c22", "#6a4430", "#8e6244");
  const TOP = M("#8a2a0a", "#c04412", "#ee6a1c", "#ff9a3c", "#ffcc78");
  const PANT = M("#141c34", "#222e52", "#344674", "#4e669c", "#7c96c8");
  const SHOE = M("#6a6a7a", "#9a9aa8", "#c8c8d4", "#eeeef4", "#ffffff");
  const GRD = M("#3a3446", "#544c62", "#726a80", "#948ca0", "#bab2c4");
  function scene(f) {
    part(() => rect(5, 62, 62, 4, GRD, (x, y) => y === 62 ? 3 : (x + f * 2) % 12 < 2 ? 0 : 2));
    // 流れる壁
    const wx = 36 + (((24 - f) * 1.5 + 36 + 72) % 72) - 36;
    if (wx > 8 && wx < 64) {
      const l = max(5, wx - 5), r = min(66, wx + 5);
      part(() => rect(l, 47, r - l + 1, 15, WALL, (x, y) => y < 50 ? 3 : (y - 50) % 5 === 4 || (x - round(wx) + (floor((y - 50) / 5) & 1) * 3 + 60) % 6 === 0 ? 1 : 2));
    }
    // 姿勢（腰, 肩, 頭, 手2, 足2）
    const run = (p) => {
      const s = sin(p), c = cos(p);
      return [[33, 45 - abs(c) * 2], [37, 33 - abs(c) * 2], [40, 24 - abs(c) * 2],
        [37 + s * 10, 42 - c * 2], [37 - s * 10, 42 + c * 2],
        [33 + s * 12, 58 - max(0, c) * 8], [33 - s * 12, 58 - max(0, -c) * 8]];
    };
    const keys = [
      [0, run(0)], [6, run(Math.PI)], [12, run(TAU)],
      [17, [[34, 39], [37, 29], [41, 20], [46, 44], [28, 28], [40, 52], [22, 48]]],
      [23, [[34, 35], [42, 34], [49, 27], [39, 46], [52, 24], [19, 34], [23, 42]]],
      [28, [[37, 43], [39, 31], [42, 22], [48, 34], [31, 27], [50, 53], [39, 57]]],
      [32, [[37, 51], [42, 47], [46, 47], [50, 58], [45, 59], [34, 58], [27, 56]]],
      [42, run(0)], [48, run(0)]
    ];
    let pose = null, rolling = false;
    if (f >= 32 && f < 39) rolling = true;
    if (!rolling) {
      let i = 0;
      while (keys[i + 1][0] <= f) i++;
      const a = keys[i], b = keys[i + 1], t = (f - a[0]) / (b[0] - a[0]);
      pose = a[1].map((q, k) => [q[0] + (b[1][k][0] - q[0]) * t, q[1] + (b[1][k][1] - q[1]) * t]);
      if (f < 12 || f >= 42) pose = run(f * TAU / 12 + 1.3);
      if (f >= 39 && f < 42) pose = [[34, 50], [39, 41], [43, 33], [46, 52], [36, 50], [40, 58], [27, 57]];
    }
    if (rolling) {
      const a = (f - 32) / 7 * TAU;
      const R = (ang, r) => [36 + cos(ang + a) * r, 50 + sin(ang + a) * r];
      part(() => ell(36, 50, 11, 11, TOP));
      part(() => chain([R(1.2, 7), R(2.3, 11), R(3.3, 8)], 3, 2.4, PANT));
      part(() => { const p = R(3.6, 8); ell(p[0], p[1], 3, 2.6, SHOE); });
      part(() => { const p = R(-0.4, 8); ell(p[0], p[1], 6, 6, SKIN); });
      part(() => { const p = R(-0.8, 10); ell(p[0], p[1], 4.5, 4.5, HAIR); });
      part(() => { chain([R(0.3, 5), R(0.9, 10)], 2.2, 1.8, TOP); const p = R(1, 11); ell(p[0], p[1], 2, 2, SKIN); });
      for (let k = 0; k < 3; k++) arc(36, 50, 15, a - 2.4 - k * 0.5, a - 2.1 - k * 0.5, "#8c9cc0");
    } else {
      const [hip, sh, hd, h1, h2, f1, f2] = pose;
      const elbow = (h) => [(sh[0] + h[0]) / 2 - 2, (sh[1] + h[1]) / 2 + 2];
      const knee = (ft) => [(hip[0] + ft[0]) / 2 + 3, (hip[1] + ft[1]) / 2 - 1];
      part(() => { chain([sh, elbow(h2), h2], 2.6, 2, TOP, 1); ell(h2[0], h2[1], 2, 2, SKIN, 1); });
      part(() => { chain([hip, knee(f2), f2], 3.4, 2.4, PANT, 1); ell(f2[0] + 1, f2[1] + 1, 3.6, 2.4, SHOE, 1); });
      part(() => tube(hip[0], hip[1], sh[0], sh[1], 4.5, 5.6, TOP));
      part(() => { chain([hip, knee(f1), f1], 3.6, 2.6, PANT); });
      part(() => ell(f1[0] + 1, f1[1] + 1, 3.8, 2.6, SHOE));
      part(() => ell(hd[0], hd[1], 6.5, 6.5, SKIN));
      part(() => poly([[hd[0] - 7, hd[1] + 2], [hd[0] - 6, hd[1] - 5], [hd[0], hd[1] - 8], [hd[0] + 6, hd[1] - 4], [hd[0] + 2, hd[1] - 3], [hd[0] - 2, hd[1] + 1], [hd[0] - 4, hd[1] + 5]], HAIR, 2));
      line(hd[0] - 4, hd[1] - 3, hd[0] + 6, hd[1] - 2, TOP, 4);
      px(hd[0] + 3, hd[1], INK); px(hd[0] + 3, hd[1] + 1, INK); px(hd[0] + 3, hd[1] + 3, REDLESS, 1);
      part(() => { chain([sh, elbow(h1), h1], 2.8, 2.1, TOP); ell(h1[0], h1[1], 2.3, 2.3, SKIN); });
    }
    if (f < 17 || f >= 42) for (let k = 0; k < 3; k++) { const x = 18 - ((f * 3 + k * 5) % 12); fxl(x, 30 + k * 9, x + 5, 30 + k * 9, "#8c9cc0"); }
    if (f >= 28 && f < 34) for (let k = 0; k < 4; k++) { const d = f - 28; fx(46 - d * 3 - k * 2, 59 - (k % 2) * 3, "#c8c0d4"); fx(52 + d + k, 60 - (k % 3) * 2, "#c8c0d4"); }
  }
  const REDLESS = M("#7a2a2a", "#a0403a", "#c0584a", "#d87060", "#f09080");

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return parkour_vault_16bit;
},
function(){
const haggis_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const SKINB = M("#4a2414", "#7a4020", "#aa6430", "#cc8a48", "#f4bc7c");
  const FILL = M("#2e1608", "#52280e", "#7c4418", "#a86828", "#d69a4c");
  const OAT = M("#8a6a3a", "#b89058", "#dcb478", "#f4d8a0", "#fff0c8");
  const TURN = M("#8a3a0a", "#c05c10", "#ee8a1c", "#ffb03c", "#ffd87c");
  const MASH = M("#9a7a44", "#ccaa68", "#f0d490", "#fff0bc", "#fffbe4");
  const PLT = M("#5a6a8a", "#8a9ab8", "#bcc8de", "#e2eaf6", "#ffffff");
  const BLU = M("#14285a", "#20408a", "#3060b8", "#5088da", "#88b8f4");
  const HERB = M("#163e1c", "#226028", "#348a34", "#5ab440", "#96da5a");
  const STR = M("#8a7050", "#b09670", "#d4be94", "#eedcb4", "#fff4d8");
  function scene(f) {
    const ph = f * TAU / N;
    part(() => ell(36, 54, 32, 12, PLT));
    part(() => ell(36, 53, 27, 9, PLT, (x, y) => y < 49 ? 1 : 3), false);
    for (let i = 0; i < 22; i++) { const a = i * TAU / 22; px(36 + cos(a) * 29.5, 54 + sin(a) * 10.5, BLU, 2); }
    // 付け合わせ
    part(() => { ell(15, 45, 9, 7, TURN); ell(13, 41, 5, 4, TURN); });
    part(() => { ell(59, 46, 8, 7, MASH); ell(57, 41, 5, 4.5, MASH); });
    for (const q of [[12, 44], [18, 47], [15, 40]]) { px(q[0], q[1], TURN, 4); px(q[0] + 1, q[1] + 1, TURN, 1); }
    for (const q of [[57, 45], [61, 48], [55, 40]]) { px(q[0], q[1], MASH, 4); px(q[0] + 1, q[1] + 1, MASH, 1); }
    part(() => { ell(59, 37, 3, 1.8, HERB); ell(63, 40, 2, 1.6, HERB); });
    // 袋詰め
    part(() => ell(34, 40, 18, 14, SKINB));
    part(() => { poly([[50, 37], [56, 33], [55, 39], [58, 43], [50, 43]], SKINB, 2); });
    part(() => tube(51, 36, 52, 44, 1.2, 1.2, STR));
    // 切り口
    const grain = (x, y) => (((x * 37 + y * 91 + x * y * 7) % 11) + 11) % 11;
    part(() => poly([[18, 33], [27, 29], [34, 34], [39, 45], [34, 53], [24, 50], [20, 44]], FILL, (x, y) => [2, 3, 3, 4, 2, 1, 3, 2, 4, 3, 1][grain(x, y)]));
    line(17, 33, 27, 28, SKINB, 4); line(27, 28, 35, 33, SKINB, 4); line(35, 33, 40, 45, SKINB, 3);
    for (const q of [[23, 34], [28, 33], [25, 39], [31, 38], [22, 43], [29, 45], [34, 43], [26, 48], [32, 49]]) {
      px(q[0], q[1], OAT, 3); px(q[0] + 1, q[1], OAT, 2); px(q[0], q[1] + 1, FILL, 0);
    }
    // こぼれる中身
    part(() => { ell(25, 55, 8, 4, FILL); ell(31, 57, 5, 3, FILL); });
    for (const q of [[21, 54], [26, 53], [29, 57], [33, 56], [24, 57]]) { px(q[0], q[1], OAT, 3); px(q[0] + 1, q[1], FILL, 4); }
    const t = (f % 24) / 24;
    part(() => ell(30 + t * 6, 50 + min(1, t * 1.6) * 9, 2, 1.6, FILL, 3));
    line(40, 30, 46, 33, SKINB, 4); px(39, 29, SKINB, 4); px(44, 31, SKINB, 4);
    // 湯気
    for (let s = 0; s < 3; s++) {
      const bx = [22, 36, 48][s];
      for (let k = 0; k < 12; k++) {
        const y = 25 - k - ((f + s * 5) % 12) * 0.5;
        const x = bx + sin(k * 0.6 - ph * 3 + s * 2) * 2.2;
        if (y > 7 && (k + floor(f / 2)) % 9 < 7) { fx(x, y, "#e8eef8"); fx(x + 1, y, "#b8c4dc"); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return haggis_16bit;
},
function(){
const mica_flakes_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const SIL = M("#3e3038", "#685660", "#948288", "#c2b2b0", "#eee4da");
  const BRN = M("#3a2418", "#604028", "#8a6440", "#b4905e", "#dcbc88");
  const IRI = [M("#8a2a6a", "#c0448a", "#f070b0", "#ffa8d4", "#ffe0f0"), M("#2a5a9a", "#3c8ac8", "#60bcec", "#a0e4ff", "#e4faff"), M("#2a7a4a", "#3cac68", "#68d890", "#a8f4bc", "#e8ffec"), M("#9a7a1a", "#c8a824", "#f0d844", "#fff48c", "#fffce0")];
  function scene(f) {
    const ph = f * TAU / N;
    const hex = (cx, cy, rx, ry) => [[cx - rx, cy], [cx - rx * 0.5, cy - ry], [cx + rx * 0.55, cy - ry], [cx + rx, cy], [cx + rx * 0.5, cy + ry], [cx - rx * 0.55, cy + ry]];
    // 台の母岩
    part(() => poly([[7, 58], [14, 52], [58, 52], [66, 58], [60, 66], [16, 67]], BRN, (x, y) => y < 57 ? 2 : x < 36 ? 1 : 0));
    for (let i = 0; i < 6; i++) {
      const cy = 55 - i * 4.4, cx = 35 + [0, 2, -2, 1, -1, 2][i];
      const m = i % 2 ? BRN : SIL;
      const rx = 27 - i * 1.3;
      part(() => poly(hex(cx, cy + 2.6, rx, 9), m, 0));
      part(() => poly(hex(cx, cy, rx, 9), m, (x, y) => {
        const d = (x - cx) * 0.6 + (y - cy) * 1.5;
        const sh = (x + y * 2 - f * 3 + 480) % 48;
        return sh < 4 ? 4 : d < -8 ? 3 : d > 8 ? 1 : 2;
      }));
    }
    for (const q of [[24, 30], [30, 34], [42, 28], [46, 36]]) line(q[0], q[1], q[0] + 6, q[1] - 2, SIL, 4);
    // はがれる薄片
    const t = f / 48;
    const lift = sin(min(1, t * 1.25) * Math.PI / 2);
    const back = t > 0.8 ? (t - 0.8) / 0.2 : 0;
    const fy = 33 - lift * 19 + back * 19, fxp = 35 + sin(t * TAU) * 9;
    const tilt = sin(t * TAU * 2) * 0.35, sq = 0.45 + 0.55 * abs(cos(t * TAU));
    const pts = hex(0, 0, 16, 7).map((q) => [fxp + q[0] * cos(tilt) - q[1] * sq * sin(tilt), fy + q[0] * sin(tilt) + q[1] * sq * cos(tilt)]);
    part(() => poly(pts, SIL, 2));
    const inner = pts.map((q) => [fxp + (q[0] - fxp) * 0.82, fy + (q[1] - fy) * 0.72]);
    part(() => {
      for (let k = 0; k < 1; k++) poly(inner, IRI[0], 2);
      for (let y = floor(fy - 9); y <= fy + 9; y++) for (let x = floor(fxp - 16); x <= fxp + 16; x++) {
        if (!g[y * S + x]) continue;
        const band = floor((x - fxp + (y - fy) * 1.6 + f * 1.5 + 160) / 6) % 4;
        px(x, y, IRI[band], (x + y) % 9 === 0 ? 4 : 2);
      }
    }, false);
    line(inner[0][0] + 3, inner[0][1] - 1, inner[1][0] + 4, inner[1][1] + 1, SIL, 4);
    if (f % 16 < 6) sparkle(fxp + 16, fy - 7, 3 - abs(f % 16 - 3), "#ffd8f0");
    if ((f + 8) % 16 < 6) sparkle(13, 35, 3 - abs((f + 8) % 16 - 3));
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mica_flakes_16bit;
},
function(){
const wig_craft_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const HULL = M("#5a6480", "#8a94ac", "#c0c8da", "#e6ecf6", "#ffffff");
  const RED = M("#6a1018", "#9a1c24", "#d03434", "#f05c48", "#ff9878");
  const GLS = M("#0c2a4a", "#145080", "#2484bc", "#5cc0ea", "#c4f4ff");
  const ENG = M("#24283a", "#3c4258", "#5c647c", "#848ca4", "#b4bcd0");
  const SEA = M("#0c2e66", "#14509a", "#1e78c4", "#3aa4e0", "#86d4f8");
  function scene(f) {
    const ph = f * TAU / N;
    const b = round(sin(ph * 2) * 1.5);
    // 海面
    part(() => poly([[4, 59], [10, 57], [62, 57], [68, 59], [66, 64], [6, 64]], SEA, (x, y) => {
      const w = sin((x + f * 2) * TAU / 12 + y);
      return w > 0.75 ? 3 : y > 61 ? 1 : 2;
    }));
    // 航跡
    for (let i = 0; i < 14; i++) {
      const t = ((i * 3 + f * 2) % 42);
      const x = 30 + t * 0.9, y = 57 - abs(sin(i * 2.7)) * (5 - t * 0.08) + (i % 2) * 3;
      if (x < 66) { fx(x, y, "#ffffff"); fx(x + 1, y, "#d0f0ff"); if (i % 3 === 0) fx(x, y - 1, "#d0f0ff"); }
    }
    for (let x = 34; x < 64; x++) if ((x - f * 2 + 96) % 7 < 4) { fx(x, 60, "#e8fbff"); if (x % 2) fx(x, 58, "#b8e8ff"); }
    // 奥の翼
    part(() => poly([[30, 36 + b], [44, 24 + b], [51, 24 + b], [43, 37 + b]], HULL, 1));
    // 垂直尾翼と水平尾翼
    part(() => poly([[49, 38 + b], [57, 15 + b], [65, 15 + b], [63, 39 + b]], HULL, 2));
    part(() => poly([[54, 27 + b], [56, 21 + b], [64, 21 + b], [64, 27 + b]], RED, 2), false);
    part(() => poly([[50, 17 + b], [56, 12 + b], [67, 12 + b], [66, 16 + b]], RED, 3));
    // 艇体
    part(() => poly([[6, 40 + b], [11, 35 + b], [22, 33 + b], [46, 35 + b], [66, 36 + b], [66, 40 + b], [52, 44 + b], [44, 50 + b], [18, 50 + b], [10, 46 + b]], HULL, (x, y) => y - b < 38 ? 4 : y - b < 43 ? 3 : y - b < 46 ? 2 : 1));
    part(() => poly([[9, 45 + b], [48, 45 + b], [43, 50 + b], [18, 50 + b]], RED, (x, y) => y - b < 47 ? 3 : 2));
    part(() => poly([[11, 39 + b], [15, 36 + b], [22, 36 + b], [22, 39 + b]], GLS, (x) => x < 16 ? 3 : 2));
    for (let x = 27; x < 48; x += 5) { rect(x, 38 + b, 3, 3, GLS, 2); px(x, 38 + b, GLS, 4); }
    // 前部エンジン
    part(() => { tube(20, 30 + b, 30, 30 + b, 3.6, 3, ENG); tube(25, 32 + b, 28, 36 + b, 1.2, 1.2, ENG); });
    const pr = f % 4;
    if (pr < 2) { fxl(17, 23 + b, 17, 36 + b, "#cfd8ee"); fx(18, 24 + b, "#ffffff"); }
    else { fxl(17, 26 + b, 17, 33 + b, "#ffffff"); fx(16, 22 + b, "#cfd8ee"); fx(16, 37 + b, "#cfd8ee"); }
    rect(18, 29 + b, 2, 3, RED, 3);
    // 手前の短い翼
    part(() => poly([[27, 43 + b], [42, 43 + b], [55, 53 + b], [50, 54 + b], [36, 52 + b]], HULL, (x, y) => y - b < 47 ? 3 : 2));
    part(() => poly([[49, 49 + b], [57, 50 + b], [56, 55 + b], [50, 54 + b]], RED, 2));
    line(31, 45 + b, 48, 51 + b, HULL, 1);
    if (f % 24 < 5) sparkle(33, 34 + b, 3 - abs(f % 24 - 2), "#c4f4ff");
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wig_craft_16bit;
},
function(){
const azekura_granary_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const LOG = M("#34180e", "#5a2e18", "#844a26", "#ae6e3a", "#d89c5e");
  const ROOF = M("#1e2430", "#323c4c", "#4a586c", "#6c7c92", "#9cacc0");
  const STN = M("#4a4650", "#6c6872", "#928e98", "#bab6be", "#e0dce2");
  const IRON = M("#141420", "#24242e", "#3a3a48", "#5a5a6a", "#8a8a9a");
  const GOLD = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  function scene(f) {
    const ph = f * TAU / N;
    // 束柱と礎石
    for (const x of [14, 26, 46, 58]) {
      part(() => tube(x, 50, x, 63, 3, 3, LOG));
      part(() => ell(x, 64, 5, 2.4, STN));
    }
    // 床
    part(() => rect(6, 48, 61, 5, LOG, (x, y) => y < 50 ? 4 : y < 52 ? 2 : 1));
    // 校倉の壁
    part(() => rect(11, 25, 51, 23, LOG, 2), false);
    for (let r = 0; r < 6; r++) {
      const y = 25 + r * 4;
      for (let x = 11; x <= 61; x++) {
        px(x, y, LOG, 4); px(x, y + 1, LOG, 3); px(x, y + 2, LOG, x % 13 === (r * 5) % 13 ? 1 : 2); px(x, y + 3, LOG, 0);
      }
      // 交差して突き出す角材の端
      for (const cx of [10, 62]) {
        part(() => poly([[cx - 4, y + 2], [cx, y - 0.5], [cx + 4, y + 2], [cx, y + 4.5]], LOG, 3));
        px(cx, y + 2, LOG, 1);
      }
    }
    // 扉
    part(() => rect(28, 29, 17, 19, LOG, 0), false);
    part(() => { rect(29, 30, 7, 18, LOG, 2); });
    part(() => { rect(37, 30, 7, 18, LOG, 2); });
    for (const y of [33, 43]) { rect(29, y, 7, 2, IRON, 2); rect(37, y, 7, 2, IRON, 2); px(31, y, IRON, 4); px(41, y, IRON, 4); }
    part(() => rect(33, 37, 7, 5, GOLD, (x, y) => y < 39 ? 3 : 2));
    line(34, 36, 34, 35, GOLD, 3); line(34, 35, 38, 35, GOLD, 4); line(38, 35, 38, 36, GOLD, 3);
    px(36, 39, IRON, 0); px(36, 40, IRON, 0);
    // 軒の影
    for (let x = 12; x <= 60; x++) if (x < 7 || x > 6) px(x, 25, LOG, 0);
    // 屋根
    part(() => poly([[3, 26], [14, 19], [22, 7], [51, 7], [59, 19], [70, 26]], ROOF, (x, y) => {
      if (y < 10) return 3;
      return (x + floor(y / 4) * 2) % 4 === 0 ? 1 : (y % 4 === 3 ? 1 : x < 34 ? 3 : 2);
    }));
    part(() => chain([[20, 8], [53, 8]], 2, 2, ROOF));
    part(() => rect(5, 24, 63, 3, LOG, (x, y) => y === 24 ? 3 : 1));
    part(() => { ell(20, 7, 2.4, 2.4, GOLD); ell(53, 7, 2.4, 2.4, GOLD); });
    // 軒下を走る光
    const lx = 8 + (f % 32) * 2;
    if (f % 32 < 29) for (let k = 0; k < 7; k++) { fx(lx - k, 27, k < 2 ? "#ffffff" : k < 5 ? "#ffe890" : "#e0a040"); if (k < 4) fx(lx - k, 28, "#ffd060"); }
    // 錠の輝き
    const s = f - 34;
    if (s >= 0 && s < 9) sparkle(34, 38, 4 - abs(s - 4) > 0 ? 4 - abs(s - 4) : 1);
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return azekura_granary_16bit;
},
function(){
const capsule_endoscope_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const SIL = M("#3a425c", "#66708c", "#9ca6c0", "#d0d8ea", "#ffffff");
  const DOME = M("#123a5a", "#1e6490", "#3a9ac8", "#80d4ee", "#e0fcff");
  const LENS = M("#06060e", "#101028", "#20204a", "#40408a", "#9090e0");
  const LED = M("#a08a20", "#e0c840", "#fff080", "#fffcc8", "#ffffff");
  function scene(f) {
    const ph = f * TAU / N;
    const a = -0.55 + 0.22 * sin(ph);
    const ux = cos(a), uy = sin(a), bob = sin(ph * 2) * 1.5;
    const P = (u, v) => [35 + ux * u - uy * v, 39 + bob + uy * u + ux * v];
    const A = P(-13, 0), B = P(8, 0), C = P(10, 0);
    const on = f % 12 < 6;
    // 透明ドーム
    part(() => { const d = P(13, 0); ell(d[0], d[1], 12, 12, DOME); });
    part(() => tube(A[0], A[1], B[0], B[1], 12, 12, SIL));
    // 回転する帯
    for (let i = -14; i <= 6; i++) for (let v = -11; v <= 11; v++) {
      const th = Math.asin(max(-1, min(1, v / 12))) + ph * 2 + i * 0.05;
      const k = ((th % (TAU / 3)) + TAU / 3) % (TAU / 3);
      const p = P(i, v);
      if (k < 0.22 && i > -12 && i < 4) px(p[0], p[1], SIL, v < -4 ? 2 : 1);
      else if (k > 0.22 && k < 0.4 && i > -12 && i < 4) px(p[0], p[1], SIL, 4);
    }
    // 継ぎ目の輪
    for (let v = -12; v <= 12; v++) { const p = P(6, v), q = P(7, v), r = P(-8, v); px(p[0], p[1], SIL, 0); px(q[0], q[1], SIL, v < -3 ? 4 : 3); px(r[0], r[1], SIL, 1); }
    // レンズ
    const L = P(17, 0);
    part(() => ell(L[0], L[1], 5.5, 5.5, SIL, 3));
    part(() => ell(L[0], L[1], 3.8, 3.8, LENS));
    px(L[0] - 1, L[1] - 2, LENS, 4); px(L[0] - 2, L[1] - 1, LENS, 4); px(L[0] + 1, L[1] + 1, LENS, 3);
    // 白色光
    for (const s of [-1, 1]) {
      const p = P(16, s * 8.5);
      part(() => ell(p[0], p[1], 2, 2, LED, on ? 3 : 1));
      if (on) sparkle(p[0], p[1], 2);
    }
    if (on) for (let k = -2; k <= 2; k++) {
      const s = P(24, k * 4), e = P(27 + (k === 0 ? 2 : 0), k * 5.5);
      fxl(s[0], s[1], e[0], e[1], "#ffe870");
    }
    // 電波の輪
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const r = 6 + t * 16, o = P(-14, 0);
      arc(o[0], o[1], r, a + Math.PI - 0.9, a + Math.PI + 0.9, t < 0.5 ? "#2a8ae0" : "#88c4f4");
      arc(o[0], o[1], r - 1, a + Math.PI - 0.7, a + Math.PI + 0.7, t < 0.5 ? "#88c4f4" : "#b8dcf8");
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capsule_endoscope_16bit;
},
function(){
const winnowing_basket_16bit = (() => {
  const S = 76, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const BAM = M("#5a3a10", "#8a601c", "#bc8c30", "#e0b450", "#fadc88");
  const RIM = M("#3a220c", "#5e3a12", "#86581c", "#b07c2c", "#d8a64c");
  const GRN = M("#8a5a10", "#c28a18", "#eab428", "#ffd84c", "#fff2a0");
  const HUSK = M("#a08a58", "#c8b078", "#e8d298", "#fff0c0", "#fffce8");
  function scene(f) {
    const ph = (f % 24) * TAU / 24;
    const tilt = -0.2 * sin(ph);
    const lift = -3 * max(0, sin(ph));
    const P = (x, y) => {
      const dx = x - 36, dy = y - 50;
      return [36 + dx * cos(tilt) - dy * sin(tilt), 50 + lift + dx * sin(tilt) + dy * cos(tilt)];
    };
    const poly4 = [[14, 44], [56, 41], [64, 54], [55, 62], [17, 63], [8, 54]].map((q) => P(q[0], q[1]));
    part(() => poly(poly4, BAM, (x, y) => {
      const u = (x - 36) * cos(tilt) + (y - 50 - lift) * sin(tilt), v = -(x - 36) * sin(tilt) + (y - 50 - lift) * cos(tilt);
      const i = floor((u + 60) / 4), j = floor((v + 60) / 3);
      const over = (i + j) & 1;
      if (over) return floor(v + 60) % 3 === 0 ? 3 : floor(v + 60) % 3 === 2 ? 1 : 2;
      return floor(u + 60) % 4 === 0 ? 3 : floor(u + 60) % 4 === 3 ? 0 : 2;
    }));
    part(() => chain([P(14, 44), P(8, 54), P(17, 63), P(55, 62), P(64, 54), P(56, 41)], 2.5, 2.5, RIM));
    part(() => chain([P(14, 44), P(35, 41), P(56, 41)], 1.5, 1.5, RIM));
    for (const q of [[11, 58], [27, 63], [45, 62], [60, 58]]) { const a = P(q[0] - 1, q[1] - 2), b = P(q[0] + 1, q[1] + 2); line(a[0], a[1], b[0], b[1], HUSK, 2); }
    // 重い粒
    const air = max(0, sin((f % 24) / 24 * Math.PI * 1.25 - 0.2));
    for (let i = 0; i < 34; i++) {
      const bx = 16 + ((i * 13) % 41), by = 48 + ((i * 7) % 11);
      const h = air * (i % 3 === 0 ? 20 + (i % 7) : i % 3 === 1 ? 8 : 0);
      const p = P(bx + air * ((i % 5) - 2), by);
      part(() => ell(p[0], p[1] - h, 1.6, 1.3, GRN), false);
    }
    // 飛ぶ軽い殻
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 3) % 48) / 48;
      const x = 20 + ((i * 11) % 30) + t * 26 + sin(t * 12 + i) * 2;
      const y = 46 - sin(t * Math.PI * 0.75) * (24 + (i % 4) * 6);
      const fl = (f + i) % 6 < 3;
      fx(x, y, "#c89c3c"); fx(x + 1, y + (fl ? 0 : 1), "#e8d298"); fx(x + (fl ? 1 : 0), y - 1, "#fff0c0"); fx(x - 1, y + 1, "#8a6a28");
    }
    if (f % 24 >= 6 && f % 24 < 14) { fxl(7, 42, 9, 36, "#8c9cc0"); fxl(10, 38, 11, 34, "#8c9cc0"); fxl(65, 66, 61, 68, "#8c9cc0"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return winnowing_basket_16bit;
},
function(){
const neck_massager_16bit = (() => {
  const S = 72, O = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Int16Array(S * S);
  const post = [], mats = [], cache = {};
  const { sin, cos, round, floor, abs, min, max, hypot } = Math;

  function rgb(h) {
    if (!cache[h]) {
      const n = parseInt(h.slice(1), 16);
      cache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[h];
  }
  // 素材: 暗→明の5段階
  function M(...ramp) { mats.push(ramp.map(rgb)); return mats.length - 1; }
  const INK = M("#241724", "#241724", "#241724", "#241724", "#241724");

  function px(x, y, m, l = 2) {
    x = round(x) + O; y = round(y) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = m * 8 + max(0, min(4, round(l))) + 1;
  }
  const level = (v) => v > 0.9 ? 4 : v > 0.68 ? 3 : v > 0.12 ? 2 : v > -0.3 ? 1 : 0;
  function ell(cx, cy, rx, ry, m, lv) {
    for (let y = floor(cy - ry); y <= cy + ry + 1; y++) {
      for (let x = floor(cx - rx); x <= cx + rx + 1; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.02) continue;
        px(x, y, m, lv === undefined ? level(-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(max(0, 1 - d))) : typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  function poly(p, m, lv = 2) {
    let y0 = S, y1 = 0, x0 = S, x1 = 0;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    for (let y = floor(y0); y <= y1 + 1; y++) {
      for (let x = floor(x0); x <= x1 + 1; x++) {
        let inside = false;
        const ty = y + 0.01, tx = x + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ty) !== (b[1] > ty) && tx < (b[0] - a[0]) * (ty - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, m, typeof lv === "function" ? lv(x, y) : lv);
      }
    }
  }
  const rect = (x, y, w, h, m, lv = 2) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m, typeof lv === "function" ? lv(x + i, y + j) : lv);
  };
  // 円柱状の陰影を持つ太線
  function tube(x0, y0, x1, y1, r0, r1, m, lv) {
    const R = max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = floor(min(y0, y1) - R); y <= max(y0, y1) + R; y++) {
      for (let x = floor(min(x0, x1) - R); x <= max(x0, x1) + R; x++) {
        const t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        const v = (-0.6 * ex - 0.8 * ey) / (r || 1);
        px(x, y, m, lv === undefined ? (v > 0.7 ? 4 : v > 0.3 ? 3 : v > -0.25 ? 2 : v > -0.65 ? 1 : 0) : lv);
      }
    }
  }
  function chain(p, r0, r1, m, lv) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, lv);
    }
  }
  function line(x0, y0, x1, y1, m, l = 2) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m, l);
  }
  // 重なり順の部品。下の絵との境目に輪郭を引き、縁に明暗を付ける
  function part(fn, rim = true) {
    const under = g, layer = new Int16Array(S * S);
    g = layer; fn(); g = under;
    for (let i = 0; i < S * S; i++) {
      let c = layer[i];
      if (c) {
        if (rim && c > 8) {
          const l = (c - 1) & 7;
          if ((!layer[i - S] || !layer[i - 1]) && l < 4) c++;
          else if ((!layer[i + S] || !layer[i + 1]) && l > 0) c--;
        }
        under[i] = c;
      } else if (under[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) under[i] = 1;
    }
  }
  // 輪郭の付かない効果用ピクセル
  function fx(x, y, c) {
    x = round(x) + O; y = round(y) + O;
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function fxl(x0, y0, x1, y1, c) {
    const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function sparkle(x, y, r, c = "#fff6b0") {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = max(2, round(abs(a1 - a0) * r));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      fx(cx + cos(a) * r, cy + sin(a) * r, c);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, p) => { const o = i * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) set(i, mats[(c - 1) >> 3][(c - 1) & 7]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, mats[INK][0]);
      }
    }
    for (const q of post) set(q[1] * S + q[0], rgb(q[2]));
    ctx.putImageData(img, 0, 0);
  }

  const SOFT = M("#26243e", "#3e3c60", "#5c5a84", "#8280aa", "#b4b2d4");
  const INNER = M("#6a625c", "#9a9088", "#c8beb4", "#e8e0d6", "#fffaf2");
  const BALL = M("#4a3a4a", "#786478", "#a894a4", "#d4c4cc", "#fff4f4");
  const HEAT = M("#8a1a10", "#d03018", "#ff5a28", "#ff9448", "#ffd890");
  const BTN = M("#1a5a6a", "#2a8a9a", "#48c0c8", "#90eae8", "#e8ffff");
  function scene(f) {
    const ph = f * TAU / N;
    const squeeze = sin(ph * 2) * 1.2;
    const U = (rad, open) => {
      const p = [[36 - rad - open, 14]];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI - i * Math.PI / 12;
        p.push([36 + cos(a) * rad, 38 + sin(a) * rad * 0.95]);
      }
      p.push([36 + rad + open, 14]);
      return p;
    };
    part(() => chain(U(22, -squeeze), 8.5, 8.5, SOFT));
    part(() => chain(U(17, -squeeze - 1).slice(0, 15), 4.2, 4.2, INNER));
    // 縫い目
    const seam = U(27, -squeeze);
    for (let i = 0; i < seam.length - 1; i++) for (let k = 0; k < 4; k += 2) {
      const a = seam[i], b = seam[i + 1];
      px(a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4, SOFT, 4);
    }
    // 回る丸玉
    const spots = [[20, 28, 1, 0], [21, 47, 1, 1], [52, 28, -1, 1], [51, 47, -1, 0]];
    for (const s of spots) {
      const push = sin(ph * 2 + s[3] * Math.PI) * 2.4;
      const x = s[0] + push * s[2], y = s[1];
      part(() => ell(x - s[2], y, 7, 7, HEAT, push > 0 ? 2 : 1), false);
      part(() => ell(x, y, 5.2, 5.2, BALL));
      for (let k = 0; k < 3; k++) {
        const a = ph * 4 * s[2] + k * TAU / 3;
        const bx = x + cos(a) * 2.8, by = y + sin(a) * 2.8;
        px(bx, by, HEAT, push > 0 ? 3 : 2); px(bx + 1, by, HEAT, 2); px(bx, by + 1, HEAT, 1);
      }
      px(x - 2, y - 3, BALL, 4);
      if (push > 1) { fx(x + s[2] * 8, y - 3, "#ff7a30"); fx(x + s[2] * 9, y - 4, "#ffb050"); fx(x + s[2] * 8, y + 3, "#ff7a30"); fx(x + s[2] * 9, y + 4, "#ffb050"); }
    }
    // 中央の温熱ランプ
    const glow = sin(ph * 2) > 0;
    part(() => ell(36, 58, 7, 2.6, HEAT, glow ? 3 : 2));
    line(33, 57, 39, 57, HEAT, glow ? 4 : 3);
    // ボタン
    part(() => { ell(61, 34, 2.4, 2.4, BTN); ell(61, 41, 2.4, 2.4, BTN, 1); });
    // 温気
    for (let s = -1; s <= 1; s++) for (let k = 0; k < 8; k++) {
      const y = 44 - k * 2 - ((f + s * 4 + 8) % 8) * 0.5 - abs(s) * 4;
      const x = 36 + s * 6 + sin(k * 1.1 - ph * 4 + s) * 1.6;
      if (k % 4 < 3 && y > 18) fx(x, y, k < 4 ? "#ff7040" : "#ffb088");
    }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return neck_massager_16bit;
}
]);
