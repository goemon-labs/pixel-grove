window.pixelBatch("5691-16bit",[
function(){
const spiral_gear_ruler_16bit = (() => {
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

  const RING = M("#2a78a8", "#48a4cc", "#78cce8", "#b0eafa", "#eaffff");
  const GEAR = M("#a03a78", "#cc58a0", "#f080c0", "#ffaedc", "#ffe0f2");
  const PEN = M("#14285a", "#20408a", "#3060b8", "#5088da", "#98c8ff");
  const TIP = M("#6a6a7a", "#9a9aa8", "#c8c8d4", "#eeeef4", "#ffffff");
  function scene(f) {
    const R = 24, r = 9, d = 7, cx = 36, cy = 37;
    const total = TAU * 2;
    const prog = min(1, (f + 1) / 42) * total;
    // 透明な大きな輪
    for (let y = 4; y <= 70; y++) for (let x = 3; x <= 69; x++) {
      const rr = hypot(x - cx, y - cy);
      const a = Math.atan2(y - cy, x - cx);
      const inner = R + (((a / TAU * 48 + 96) % 1) < 0.5 ? 0 : 1.6);
      if (rr <= 30 && rr >= inner) px(x, y, RING, rr > 29 ? (x + y < 70 ? 4 : 1) : rr < R + 3 ? 1 : x + y < 60 ? 3 : 2);
    }
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; px(cx + cos(a) * 28, cy + sin(a) * 28, RING, 0); if (i % 3 === 0) px(cx + cos(a) * 27, cy + sin(a) * 27, RING, 0); }
    const t = prog;
    const gx = cx + (R - r) * cos(t), gy = cy + (R - r) * sin(t);
    const spin = -t * (R - r) / r;
    // 歯車
    part(() => {
      for (let y = floor(gy - r - 2); y <= gy + r + 2; y++) for (let x = floor(gx - r - 2); x <= gx + r + 2; x++) {
        const rr = hypot(x - gx, y - gy);
        const a = Math.atan2(y - gy, x - gx) - spin;
        const out = r - 1.6 + (((a / TAU * 18 + 90) % 1) < 0.5 ? 0 : 1.7);
        if (rr <= out) px(x, y, GEAR, rr > r - 3 ? (x - gx + y - gy < 0 ? 3 : 1) : 2);
      }
    });
    // 穴
    for (let i = 0; i < 5; i++) {
      const a = spin + i * TAU / 5, q = i % 2 ? 3.5 : 5;
      part(() => ell(gx + cos(a) * q, gy + sin(a) * q, 1.3, 1.3, GEAR, 0), false);
    }
    // 描かれた花形の曲線
    const pt = (u) => { const q = 14.5 + d * cos(u * 6 + (u > TAU ? Math.PI : 0)); return [cx + q * cos(u), cy + q * sin(u)]; };
    const fade = f >= 45;
    let prev = pt(0);
    for (let u = 0.05; u <= prog + 0.001; u += 0.05) {
      const q = pt(u);
      fxl(prev[0], prev[1], q[0], q[1], fade ? "#7a9ae8" : u <= TAU ? "#2a2ac0" : "#d01c70");
      prev = q;
    }
    const p = pt(prog);
    part(() => ell(p[0], p[1], 2.2, 2.2, TIP));
    part(() => tube(p[0] + 2, p[1] - 3, p[0] + 7, p[1] - 13, 2, 2.6, PEN));
    px(p[0], p[1], PEN, 1);
    part(() => tube(p[0] + 1, p[1] - 1, p[0] + 2, p[1] - 3, 0.8, 1.6, TIP));
    if (f >= 42) { sparkle(14, 16, 3 - abs(f - 44) > 0 ? 3 - abs(f - 44) : 1); sparkle(58, 56, 2); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spiral_gear_ruler_16bit;
},
function(){
const weather_radome_16bit = (() => {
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

  const WHT = M("#6a7490", "#98a4bc", "#c8d2e4", "#eaf0fa", "#ffffff");
  const STL = M("#33404e", "#54646e", "#7c8c94", "#aab8be", "#dce6ea");
  const DISH = M("#3a4a7a", "#566ca0", "#7a94c4", "#a4bce0", "#d0e4ff");
  const CON = M("#4a4650", "#6c6872", "#928e98", "#bab6be", "#e0dce2");
  const RED = M("#6a1018", "#9a1c24", "#d03434", "#f05c48", "#ff9878");
  function scene(f) {
    const ph = f * TAU / N;
    // 塔
    part(() => { tube(29, 40, 25, 63, 1.6, 1.8, STL); tube(43, 40, 47, 63, 1.6, 1.8, STL); });
    for (let y = 41; y < 62; y += 7) {
      const w = 7 + (y - 40) * 0.17;
      line(36 - w, y, 36 + w, y + 7, STL, 2); line(36 + w, y, 36 - w, y + 7, STL, 1); line(36 - w, y, 36 + w, y, STL, 3);
    }
    part(() => tube(36, 40, 36, 63, 2, 2, STL));
    part(() => rect(19, 63, 35, 5, CON, (x, y) => y < 65 ? 3 : 1));
    part(() => rect(23, 37, 27, 4, STL, (x, y) => y < 39 ? 3 : 1));
    for (let x = 23; x < 50; x += 4) { line(x, 33, x, 36, STL, 3); }
    line(23, 33, 49, 33, STL, 4);
    // 白い大球
    const cx = 36, cy = 22, R = 17;
    part(() => ell(cx, cy, R, R, WHT));
    // 透けて回る皿
    const a = ph * 2, c = cos(a);
    const w = max(2, abs(c) * 10);
    part(() => ell(cx + sin(a) * 3, cy + 1, w, 9.5, DISH, (x, y) => y < cy - 2 ? 3 : 2), false);
    part(() => ell(cx + sin(a) * 4, cy + 1, max(1, w - 2.5), 6.5, DISH, sin(a) > 0 ? 1 : 2), false);
    line(cx + sin(a) * 4, cy + 1, cx + sin(a) * 11, cy - 2, DISH, 0); px(cx + sin(a) * 11, cy - 2, RED, 3);
    line(cx, cy + 10, cx, cy + 15, DISH, 1);
    // 多面体の継ぎ目
    const rows = [-13, -7, 0, 7, 13];
    for (let j = 0; j < rows.length; j++) {
      const half = Math.sqrt(R * R - rows[j] * rows[j]);
      for (let x = -half + 1; x <= half - 1; x++) px(cx + x, cy + rows[j] + abs(x / half) * (rows[j] < 0 ? 2 : -2), WHT, x < 0 ? 1 : 1);
    }
    const bands = [[-17, -13], [-13, -7], [-7, 0], [0, 7], [7, 13], [13, 17]];
    for (let j = 0; j < bands.length; j++) for (let k = 0; k < 4; k++) {
      const th = -1.3 + k * 0.86 + (j & 1) * 0.43;
      const y0 = bands[j][0], y1 = bands[j][1];
      const h0 = Math.sqrt(max(0, R * R - y0 * y0)), h1 = Math.sqrt(max(0, R * R - y1 * y1));
      line(cx + sin(th) * h0, cy + y0 + 1, cx + sin(th) * h1, cy + y1 - 1, WHT, 1);
    }
    for (const q of [[-9, -10], [-8, -11], [-7, -12], [-11, -6], [-10, -8]]) px(cx + q[0], cy + q[1], WHT, 4);
    part(() => ell(36, 4.5, 1.8, 1.8, RED, f % 16 < 8 ? 3 : 1));
    // 青い電波の輪
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const r = 19 + t * 14;
      const col = t < 0.5 ? "#2878e8" : "#80bcf8";
      arc(cx, cy, r, -0.55, 0.55, col); arc(cx, cy, r, Math.PI - 0.55, Math.PI + 0.55, col);
      if (t < 0.6) { arc(cx, cy, r + 1, -0.3, 0.3, "#a8d4ff"); arc(cx, cy, r + 1, Math.PI - 0.3, Math.PI + 0.3, "#a8d4ff"); }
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
return weather_radome_16bit;
},
function(){
const kasha_cat_16bit = (() => {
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

  const FUR = M("#5a2a10", "#8e4a16", "#c87424", "#f0a040", "#ffd084");
  const CRM = M("#a08060", "#c8a884", "#ecd4b0", "#fff0d8", "#fffcf0");
  const FIR = M("#a01c10", "#e03c10", "#ff7a14", "#ffbc24", "#fff494");
  const WOOD = M("#2e140c", "#522814", "#7a4220", "#a46434", "#cc8c52");
  const CLD = M("#140e1e", "#241c34", "#3a304e", "#54486a", "#766a8c");
  const RED = M("#5a0c1a", "#8e1826", "#c42c34", "#ee5044", "#ff8a70");
  const EYE = M("#6a5a00", "#b09a00", "#f0d820", "#fff470", "#ffffd0");
  function scene(f) {
    const ph = f * TAU / N;
    const b = round(sin(ph * 2) * 1.5);
    // 黒雲
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 10 + ((i * 6 + f * 1.125) % 54);
        const s = sin((x - 8) / 58 * Math.PI);
        ell(x, 62 - (i % 3) * 2 + b * 0.5, 2 + s * 6, 1.5 + s * 3.5, CLD);
      }
    });
    const flame = (x, y, r, k) => {
      const s = sin(ph * 4 + k);
      part(() => {
        poly([[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.6, y - r * 1.8 - s * 2], [x + r * 0.5, y - r * 0.6], [x + r * 1.8 + s, y - r * 0.7], [x + r, y + r * 0.5]], FIR, 1);
        ell(x, y, r, r * 0.9, FIR, 2);
      }, false);
      part(() => ell(x - r * 0.1, y, r * 0.55, r * 0.55, FIR, 3), false);
    };
    // 車
    const wx = 52, wy = 47 + b;
    part(() => poly([[41, 24 + b], [46, 20 + b], [64, 20 + b], [65, 39 + b], [43, 41 + b]], WOOD, (x, y) => x % 5 === 0 ? 1 : y - b < 25 ? 3 : 2));
    part(() => poly([[38, 24 + b], [45, 16 + b], [64, 16 + b], [66, 22 + b], [46, 22 + b]], RED, (x, y) => (x + 2) % 4 === 0 ? 1 : y - b < 19 ? 3 : 2));
    part(() => tube(24, 45 + b, 45, 40 + b, 1.6, 1.8, WOOD));
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + ph * 2;
      flame(wx + cos(a) * 12, wy + sin(a) * 12, 2.8 + (i % 3) * 0.4, i * 1.7);
    }
    part(() => {
      for (let y = wy - 14; y <= wy + 14; y++) for (let x = wx - 14; x <= wx + 14; x++) {
        const r = hypot(x - wx, y - wy);
        if (r <= 13.5 && r >= 9.5) px(x, y, WOOD, r > 12 ? 1 : x - wx + y - wy < 0 ? 4 : 2);
      }
    });
    part(() => {
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - ph * 3; tube(wx, wy, wx + cos(a) * 10, wy + sin(a) * 10, 1.2, 1.2, WOOD, 3); }
      ell(wx, wy, 3.6, 3.6, RED);
    });
    // 炎の尾
    for (let i = 3; i >= 0; i--) {
      const x = 27 + i * 3.5, y = 40 + b - i * 6 + sin(ph * 3 - i) * 2;
      flame(x, y, 4.2 - i * 0.6, i);
    }
    // 猫
    const s = sin(ph * 3) * 4;
    part(() => chain([[21, 45 + b], [28 + s, 50 + b], [31 + s, 56 + b]], 3.4, 2.6, FUR, 1));
    part(() => ell(21, 40 + b, 7.5, 10, FUR));
    part(() => ell(18, 41 + b, 4, 6.5, CRM));
    part(() => chain([[20, 46 + b], [14 - s, 51 + b], [12 - s, 57 + b]], 4, 2.8, FUR));
    part(() => ell(11 - s, 58 + b, 3.6, 2.4, CRM));
    for (const q of [[25, 35], [26, 39], [26, 43]]) line(q[0], q[1] + b, q[0] + 2, q[1] + 1 + b, FUR, 0);
    part(() => { poly([[8, 22 + b], [8, 10 + b], [17, 17 + b]], FUR, 2); poly([[21, 17 + b], [30, 11 + b], [29, 23 + b]], FUR, 2); });
    part(() => { poly([[10, 19 + b], [10, 14 + b], [14, 18 + b]], RED, 3); poly([[24, 18 + b], [28, 15 + b], [27, 20 + b]], RED, 3); }, false);
    part(() => ell(19, 26 + b, 12, 10, FUR));
    part(() => ell(17, 30.5 + b, 7, 4.5, CRM));
    line(19, 16 + b, 19, 20 + b, FUR, 0); line(16, 17 + b, 16, 19 + b, FUR, 0); line(22, 17 + b, 22, 19 + b, FUR, 0);
    for (const ex of [13, 22]) {
      part(() => ell(ex, 25 + b, 2.6, 2.4, EYE, 3), false);
      line(ex, 23 + b, ex, 27 + b, INK); px(ex - 1, 24 + b, EYE, 4);
    }
    px(16, 29 + b, RED, 2); px(17, 29 + b, RED, 2);
    line(13, 31 + b, 16, 33 + b, INK); line(17, 33 + b, 21, 31 + b, INK); px(14, 32 + b, CRM, 4); px(14, 33 + b, CRM, 4); px(20, 32 + b, CRM, 4); px(20, 33 + b, CRM, 4);
    fxl(5, 28 + b, 9, 29 + b, "#8a6a50"); fxl(5, 33 + b, 8, 31 + b, "#8a6a50"); fxl(26, 30 + b, 32, 29 + b, "#8a6a50");
    part(() => chain([[23, 37 + b], [29, 43 + b], [27, 45 + b]], 3, 2.4, FUR));
    part(() => ell(27, 45 + b, 3, 2.8, CRM));
    for (let i = 0; i < 6; i++) { const t = ((f + i * 8) % 24) / 24; fx(34 + i * 5 + t * 6, 12 + (i % 3) * 3 - t * 6, t < 0.5 ? "#ffbc24" : "#e03c10"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kasha_cat_16bit;
},
function(){
const optician_16bit = (() => {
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

  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#2a1a14", "#48301e", "#6c4a2c", "#926a40", "#bc925c");
  const VEST = M("#34363e", "#50535e", "#727682", "#9a9eaa", "#c4c8d2");
  const SHRT = M("#7a86a8", "#a8b4d0", "#d2dcf0", "#eef4ff", "#ffffff");
  const FRM = M("#5a2a10", "#8a4818", "#c07024", "#e8a040", "#ffd888");
  const LNS = M("#3a80a8", "#62b0d0", "#98dcee", "#ccf4fc", "#ffffff");
  const TOOL = M("#14502e", "#1e7844", "#30a860", "#64d088", "#b0f4c4");
  const TIE = M("#4a0c2a", "#701a40", "#9c2c58", "#c84a74", "#f07c9c");
  const DESK = M("#3e2010", "#68381a", "#94562a", "#bc7c40", "#e4aa68");
  function scene(f) {
    const ph = f * TAU / N;
    const lift = f < 26 ? 0 : f < 32 ? (f - 25) / 7 : f < 42 ? 1 : (48 - f) / 6;
    const twist = f < 26 ? sin(f * TAU / 6.5) : 0;
    const breathe = round(sin(ph * 2) * 0.6);
    // 胴体
    part(() => poly([[19, 40], [28, 35], [44, 35], [53, 40], [56, 62], [16, 62]], SHRT, 2));
    part(() => poly([[23, 38], [30, 36], [36, 48], [42, 36], [49, 38], [51, 62], [21, 62]], VEST, (x) => x < 29 ? 3 : x > 44 ? 1 : 2));
    part(() => poly([[34, 40], [38, 40], [37, 43], [39, 50], [36, 53], [33, 50], [35, 43]], TIE, 2));
    px(36, 56, FRM, 3); px(36, 60, FRM, 3);
    // 頭
    const hy = 22 + breathe - round(lift);
    part(() => ell(36, hy + 1, 12.5, 12.5, SKIN));
    part(() => { poly([[23, hy + 2], [23, hy - 8], [30, hy - 14], [42, hy - 14], [49, hy - 8], [50, hy + 2], [46, hy - 3], [43, hy - 7], [34, hy - 5], [27, hy - 5], [25, hy]], HAIR, 2); ell(38, hy - 10, 9, 5, HAIR); });
    for (const ex of [31, 42]) {
      part(() => ell(ex, hy + 2, 4.4, 4.2, FRM, 3), false);
      part(() => ell(ex, hy + 2, 3.2, 3, LNS, 3), false);
      px(ex, hy + 2 - round(lift), INK); px(ex, hy + 3 - round(lift), INK); px(ex - 2, hy, LNS, 4);
    }
    line(35, hy + 1, 38, hy + 1, FRM, 2);
    px(36, hy + 6, SKIN, 1); line(34, hy + 9, 38, hy + 9, SKIN, 0); px(33, hy + 8, SKIN, 0); px(27, hy + 7, TIE, 4); px(46, hy + 7, TIE, 4);
    // 作業台
    part(() => rect(6, 61, 61, 6, DESK, (x, y) => y < 63 ? 3 : (x % 17 === 0 ? 0 : 1)));
    part(() => poly([[52, 56], [63, 56], [62, 61], [53, 61]], LNS, 1));
    px(55, 55, FRM, 3); px(59, 55, TOOL, 3);
    // 手に持つ眼鏡
    const gx = 30 - lift * 9, gy = 49 - lift * 22;
    const glasses = () => {
      part(() => { ell(gx - 7, gy, 6, 5.5, FRM, 3); ell(gx + 7, gy, 6, 5.5, FRM, 3); tube(gx - 2, gy - 1, gx + 2, gy - 1, 1, 1, FRM); });
      part(() => { ell(gx - 7, gy, 4.3, 3.8, LNS, 2); ell(gx + 7, gy, 4.3, 3.8, LNS, 2); }, false);
      line(gx - 10, gy - 1, gx - 8, gy - 3, LNS, 4); line(gx + 4, gy - 1, gx + 6, gy - 3, LNS, 4);
      part(() => chain([[gx + 12, gy - 1], [gx + 16, gy - 4], [gx + 17, gy - 1]], 1, 1, FRM));
    };
    // 左腕（眼鏡を持つ）
    part(() => chain([[23, 42], [13 - lift, 53 - lift * 8], [gx - 12, gy + 2]], 4.6, 3, SHRT));
    glasses();
    part(() => ell(gx - 12, gy + 2, 3.4, 3.2, SKIN));
    // 右腕（ねじ回し）
    const hx = 55 - lift * 1, hyy = 46 + round(twist) + lift * 10;
    part(() => chain([[49, 42], [60, 52], [hx, hyy + 1]], 4.6, 3, SHRT));
    if (lift < 0.3) {
      part(() => tube(gx + 17, gy - 2, hx - 6, hyy - 1, 0.7, 0.7, VEST, 4));
      part(() => tube(hx - 6, hyy - 1, hx + 3, hyy - 3 + twist, 2.2, 2.2, TOOL));
      px(hx - 2 + twist * 2, hyy - 3, TOOL, 4); px(hx - 2 + twist * 2, hyy - 1, TOOL, 0);
      if (f < 26 && f % 7 < 3) sparkle(gx + 17, gy - 6, 2);
    } else {
      part(() => tube(hx - 1, hyy - 2, hx + 2, hyy - 10, 2, 2, TOOL));
      line(hx + 2, hyy - 12, hx + 3, hyy - 15, VEST, 4);
    }
    part(() => ell(hx, hyy, 3.4, 3.2, SKIN));
    if (lift >= 1) {
      const s = f - 32;
      sparkle(gx - 9, gy - 3, max(1, 4 - abs(s % 8 - 3)));
      for (let k = 0; k < 4; k++) fxl(6 + k * 4, 7, 8 + k * 4, 11 + (k % 2), "#f0c040");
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
return optician_16bit;
},
function(){
const passport_book_16bit = (() => {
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

  const NAVY = M("#0c1030", "#182050", "#263278", "#3a4a9c", "#6478c4");
  const GOLD = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  const PAGE = M("#a89878", "#d0c0a0", "#f0e4c8", "#fdf6e4", "#ffffff");
  const INKS = [M("#7a1424", "#a81c30", "#d82c40", "#f05060", "#ff8c94"), M("#10507a", "#1874a8", "#249cd4", "#50c0ec", "#98e0ff"), M("#14602a", "#1e8838", "#2cb048", "#58d068", "#98f0a0"), M("#4a1e7a", "#6c2ca8", "#9040d4", "#b468ec", "#d8a0ff"), M("#8a4200", "#c06000", "#f08408", "#ffa830", "#ffd070")];
  function scene(f) {
    // 0:表紙 1:全開
    const o = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 42 ? 1 : max(0, (47 - f) / 6);
    const bob = f < 6 || f >= 47 ? round(sin(f * TAU / 8)) : 0;
    const emblem = (cx, cy, w) => {
      const k = w / 30;
      for (let i = 0; i < 32; i++) { const a = i * TAU / 32; px(cx + cos(a) * 9 * k, cy + sin(a) * 9, GOLD, sin(a) < 0 ? 3 : 2); }
      part(() => ell(cx, cy, 4.5 * k, 4.5, GOLD));
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; px(cx + cos(a) * 6.5 * k, cy + sin(a) * 6.5, GOLD, 3); }
      for (const y of [cy + 14, cy + 17]) line(cx - 8 * k + (y - cy - 14), y, cx + 8 * k - (y - cy - 14), y, GOLD, 2);
      line(cx - 9 * k, cy - 15, cx + 9 * k, cy - 15, GOLD, 3);
    };
    if (o === 0) {
      part(() => rect(19, 13 + bob, 37, 51, NAVY, 1));
      part(() => rect(20, 14 + bob, 34, 48, PAGE, (x, y) => y % 2 ? 1 : 3));
      part(() => rect(17, 11 + bob, 36, 50, NAVY, (x, y) => x < 20 ? 1 : (x - 17) + (y - 11) < 24 ? 3 : 2));
      emblem(36, 33 + bob, 30);
      const s = f % 48;
      if (s < 6) sparkle(46, 18 + s, 3 - abs(s - 2) > 0 ? 3 - abs(s - 2) : 1);
      return;
    }
    const c = cos(o * Math.PI);
    const sx = round(21 - o * -15);
    const spine = round(19 + 17 * o);
    const w = 29;
    // 右ページ
    part(() => rect(spine - 1, 13, w + 4, 50, NAVY, 2));
    part(() => rect(spine, 14, w, 47, PAGE, (x) => x < spine + 3 ? 1 : x < spine + 5 ? 2 : 3));
    if (c < 0) {
      const lw = round(-c * 30);
      part(() => rect(spine - lw - 3, 13, lw + 3, 50, NAVY, 2));
      part(() => rect(spine - lw, 14, lw, 47, PAGE, (x) => x > spine - 4 ? 1 : x > spine - 6 ? 2 : 3));
    }
    // めくれる表紙・ページ
    if (c >= 0) {
      const cw = round(c * 30), sk = round((1 - c) * 4);
      part(() => poly([[spine, 13], [spine + cw + 1, 13 - sk], [spine + cw + 1, 63 - sk], [spine, 63]], NAVY, (x, y) => (x - spine) + (y - 13) < 24 ? 3 : 2));
      if (cw > 24) emblem(spine + cw / 2, 33 - sk / 2, cw);
    }
    line(spine, 14, spine, 61, PAGE, 0);
    if (o >= 1) {
      for (let y = 20; y <= 26; y += 3) { line(10, y, 20, y, PAGE, 1); }
      part(() => rect(23, 18, 9, 11, PAGE, 1));
      part(() => { ell(27, 22, 2.4, 2.4, NAVY, 3); ell(27, 28, 3.5, 2, NAVY, 2); }, false);
      const stamps = [[16, 39, 15, 0, 6], [49, 24, 19, 1, 7], [27, 51, 23, 2, 6], [55, 45, 27, 3, 6], [43, 51, 31, 4, 5]];
      for (const s of stamps) {
        const t = f - s[2];
        if (t < 0) continue;
        const r = s[4] * (t === 0 ? 1.4 : t === 1 ? 1.15 : 1);
        const m = INKS[s[3]];
        for (let i = 0; i < 48; i++) { const a = i * TAU / 48; px(s[0] + cos(a) * r, s[1] + sin(a) * r, m, 2); px(s[0] + cos(a) * (r - 1), s[1] + sin(a) * (r - 1), m, 2); }
        ell(s[0], s[1], r * 0.3, r * 0.3, m, 3);
        line(s[0] - r * 0.6, s[1] + r * 0.45, s[0] + r * 0.6, s[1] + r * 0.45, m, 2);
        px(s[0], s[1] - r * 0.6, m, 2);
        if (t < 3) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; fx(s[0] + cos(a) * (r + 2 + t), s[1] + sin(a) * (r + 2 + t), "#f0c040"); }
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
return passport_book_16bit;
},
function(){
const mud_splat_16bit = (() => {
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

  const MUD = M("#2e1a0c", "#4c2e16", "#714622", "#976434", "#c08c54");
  const WET = M("#5a3a1c", "#80542a", "#a8743e", "#d0a060", "#fff0c8");
  function scene(f) {
    const cx = 36, cy = 37;
    const blob = (x, y, r) => { part(() => ell(x, y, r, r, MUD)); if (r > 2.5) { px(x - r * 0.45, y - r * 0.5, WET, 4); px(x - r * 0.45 + 1, y - r * 0.5, WET, 3); } };
    if (f < 6) {
      const t = f / 6;
      const x = 12 + t * 24, y = 58 - t * 21, r = 6 + t * 3;
      part(() => chain([[x - 9, y + 8], [x - 4, y + 4], [x, y]], 1, r * 0.8, MUD));
      blob(x, y, r);
      for (let k = 0; k < 4; k++) fxl(x - 14 + k * 3, y + 4 + k * 3, x - 10 + k * 3, y + 1 + k * 3, "#8a6a50");
      for (const q of [[52, 20], [58, 30], [46, 14]]) blob(q[0], q[1] + f, 2.2);
      return;
    }
    const t = f - 6;
    const grow = min(1, (t + 1) / 5);
    const fall = max(0, t - 10);
    const shrink = t < 30 ? 1 : max(0, 1 - (t - 30) / 11);
    const g2 = grow * (0.35 + 0.65 * shrink);
    // 王冠形の飛沫
    const spikes = [[-2.75, 27, 3.6], [-2.2, 25, 3], [-1.62, 28, 3.8], [-1.05, 24, 3], [-0.45, 28, 3.6], [0.15, 22, 2.8], [3.35, 24, 2.8], [0.75, 17, 2.6], [2.35, 18, 2.6]];
    if (shrink > 0) {
      part(() => {
        for (const s of spikes) {
          const L = s[1] * 0.95 * g2;
          const x = cx + cos(s[0]) * L, y = cy + sin(s[0]) * L + min(5, fall * 0.2);
          tube(cx + cos(s[0]) * 7, cy + sin(s[0]) * 6, x, y, s[2] + 1.5, 1.2, MUD, 2);
          ell(x, y, s[2] * (0.5 + shrink * 0.5), s[2] * (0.5 + shrink * 0.5), MUD);
        }
        ell(cx, cy, 16 * g2 + 1, 14 * g2 + 1, MUD);
        for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.3; ell(cx + cos(a) * 14 * g2, cy + sin(a) * 12 * g2, 4.5 * g2, 4.5 * g2, MUD, 2); }
      });
      part(() => ell(cx - 1, cy - 1, 9 * g2, 7.5 * g2, MUD));
      for (const q of [[-7, -7], [-6, -8], [-5, -8], [-8, -5], [3, 2], [-14, 3], [8, -11]]) px(cx + q[0] * g2, cy + q[1] * g2, WET, 3);
      px(cx - 7 * g2, cy - 6 * g2, WET, 4);
    }
    // 垂れる雫
    for (const d of [[-10, 0, 1], [1, 3, 1.35], [11, 6, 0.85]]) {
      const u = t - d[1] - 3;
      if (u < 0 || shrink <= 0.15) continue;
      const len = min(19, u * 0.8 * d[2]) * (0.4 + 0.6 * shrink);
      const x = cx + d[0], y0 = cy + 9 * g2, y1 = min(64, y0 + len);
      part(() => tube(x, y0, x, y1, 2.4, 1.3, MUD));
      blob(x, y1, 2.8 * (0.5 + 0.5 * shrink));
    }
    // 飛び散る粒
    const dots = [[-2.5, 30], [-1.9, 29], [-1.3, 31], [-0.7, 30], [0, 29], [3.0, 30], [0.5, 27], [2.6, 27]];
    dots.forEach((s, i) => {
      const L = s[1] * 0.95 * min(1, 0.4 + t / 8);
      const x = cx + cos(s[0]) * L, y = cy + sin(s[0]) * L + fall * fall * 0.02 * (1 + i % 3);
      if (y < 64 && t < 34 - i) blob(x, y, 1.4 + (i % 2) * 0.8);
    });
    if (t < 4) for (let i = 0; i < 12; i++) { const a = i * TAU / 12; fxl(cx + cos(a) * (22 + t * 2), cy + sin(a) * (22 + t * 2), cx + cos(a) * (25 + t * 2), cy + sin(a) * (25 + t * 2), "#c89050"); }
    if (t >= 34) { const k = t - 34; blob(cx - 24 + k * 3 - 2, cy + 23 - k * 1.5, 1.5 + k * 0.5); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mud_splat_16bit;
},
function(){
const mammatus_cloud_16bit = (() => {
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

  const SKY = M("#6a2c4a", "#a84a50", "#e07848", "#fca858", "#ffe0a0");
  const TOP = M("#4a2448", "#6e3458", "#9c4c5e", "#cc7462", "#f4a478");
  function scene(f) {
    const ph = f * TAU / N;
    // 厚い雲の上部
    part(() => {
      ell(19, 22, 14, 11, TOP); ell(36, 17, 17, 12, TOP); ell(53, 22, 14, 11, TOP);
      ell(11, 28, 8, 7, TOP); ell(61, 28, 8, 7, TOP);
      rect(8, 24, 57, 10, TOP, 2);
    });
    for (const q of [[28, 12, 8], [46, 15, 7], [15, 19, 6], [56, 21, 5]]) arc(q[0], q[1] + 7, q[2], -2.6, -1.0, "#f4a478");
    part(() => { ell(36, 33, 31, 7, TOP, (x, y) => y < 31 ? 2 : 1); });
    // こぶ（奥の列→手前の列）
    const lobe = (x, y, r, k, lift) => {
      const s = sin(ph * 2 - x * 0.14 + k);
      const yy = y + s * 1.6, ry = r * (1.04 + 0.08 * s);
      part(() => {
        for (let j = floor(yy - ry); j <= yy + ry + 1; j++) for (let i = floor(x - r); i <= x + r + 1; i++) {
          const nx = (i - x) / r, ny = (j - yy) / ry, d = nx * nx + ny * ny;
          if (d > 1.02) continue;
          const v = ny * 0.85 - nx * 0.3 + s * 0.12 * nx;
          px(i, j, SKY, (ny < -0.45 ? 0 : v > 0.72 ? 4 : v > 0.4 ? 3 : v > 0 ? 2 : 1) + lift);
        }
      });
    };
    for (const q of [[13, 36, 6], [24, 38, 6.5], [37, 37, 6], [49, 39, 6.5], [60, 36, 5.5]]) lobe(q[0], q[1], q[2], 1.6, -1);
    for (const q of [[18, 44, 7], [31, 47, 8], [45, 45, 7.5], [56, 43, 6]]) lobe(q[0], q[1], q[2], 0, 0);
    for (const q of [[10, 42, 4.5], [24, 54, 5], [39, 55, 6], [52, 52, 5], [63, 40, 4]]) lobe(q[0], q[1], q[2], 3.1, 0);
    // 夕日の筋と流れる光
    for (let i = 0; i < 3; i++) {
      const x = 8 + ((f * 1.15 + i * 19) % 52);
      fxl(x, 63 + i, x + 6, 63 + i, i === 1 ? "#ffd080" : "#f09058");
    }
    if (f % 24 < 7) sparkle(63, 14, 3 - abs(f % 24 - 3) > 0 ? 3 - abs(f % 24 - 3) : 1, "#ffc878");
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mammatus_cloud_16bit;
},
function(){
const crucible_heating_16bit = (() => {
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

  const WHT = M("#8a7c78", "#b8a8a0", "#e0d4c8", "#f6efe4", "#ffffff");
  const HOT = M("#8a1408", "#c82808", "#ff4810", "#ff8424", "#ffd060");
  const CLAY = M("#5a2a1a", "#8a442a", "#b8643c", "#da8a58", "#f4b888");
  const IRON = M("#16161e", "#2a2a36", "#444454", "#666678", "#9a9aae");
  const FLM = M("#14247a", "#2040c0", "#3078f0", "#60c0ff", "#d8faff");
  const BRS = M("#6a4a0a", "#9a7014", "#cc9c24", "#ecc448", "#fff098");
  function scene(f) {
    const ph = f * TAU / N;
    // 三脚
    part(() => { tube(17, 41, 11, 65, 2, 2.2, IRON); tube(55, 41, 61, 65, 2, 2.2, IRON); });
    // バーナー
    part(() => { tube(36, 55, 36, 63, 3.4, 3.4, BRS); });
    part(() => ell(36, 64, 12, 3, IRON));
    part(() => rect(31, 52, 11, 4, BRS, (x, y) => x < 34 ? 4 : x > 39 ? 1 : 2));
    part(() => tube(40, 59, 50, 62, 1.2, 1.2, CLAY));
    // 青い炎
    const s = sin(ph * 6), s2 = cos(ph * 8);
    part(() => poly([[30, 51], [29, 46], [31 + s, 40], [34, 44], [36 + s2, 37], [39, 44], [42 - s, 40], [43, 46], [42, 51]], FLM, 1), false);
    part(() => poly([[32, 51], [32, 47], [34 + s2, 43], [36, 46], [38 - s, 42], [40, 47], [40, 51]], FLM, 2), false);
    part(() => ell(36, 49, 2.5 + s * 0.3, 3.5 + s2 * 0.5, FLM, 3), false);
    px(36, 50, FLM, 4); px(36, 49, FLM, 4);
    // 三角の土台
    part(() => { chain([[13, 40], [59, 40]], 2.2, 2.2, CLAY); chain([[13, 40], [24, 34], [48, 34], [59, 40]], 1.6, 1.6, IRON); });
    for (let x = 18; x <= 54; x += 6) line(x, 39, x, 42, CLAY, 0);
    // るつぼ
    part(() => poly([[21, 18], [51, 18], [48, 31], [43, 38], [29, 38], [24, 31]], WHT, (x, y) => x < 27 ? 4 : x < 34 ? 3 : x < 43 ? 2 : 1));
    const glow = 0.5 + 0.5 * sin(ph * 2);
    part(() => poly([[28, 34], [44, 34], [43, 38], [29, 38]], HOT, (x) => (x > 32 && x < 40 ? 3 : 2) - (glow < 0.4 ? 1 : 0)), false);
    for (let x = 27; x <= 45; x += 2) px(x, 33 + (x % 4 === 1 ? 0 : -round(glow)), HOT, 3);
    // 赤く光る縁
    part(() => ell(36, 18.5, 16, 3.2, HOT, (x, y) => (y < 19 ? 2 : 3) + (glow > 0.7 ? 1 : glow < 0.3 ? -1 : 0)));
    // ふた
    const j = f % 12 < 6 ? [0, -2, -3, -1, 0, -1][f % 6] : 0;
    const tl = f % 12 < 3 ? -1.5 : f % 12 < 6 ? 1.5 : 0;
    part(() => poly([[20, 15 + j - tl], [26, 11 + j - tl * 0.5], [36, 10 + j], [46, 11 + j + tl * 0.5], [52, 15 + j + tl], [36, 17 + j]], WHT, (x, y) => x < 30 ? 4 : x < 42 ? 3 : 2));
    part(() => ell(36, 8 + j, 3.5, 2.8, WHT));
    if (j < -1) { fx(17, 13, "#f07030"); fx(16, 12, "#f07030"); fx(55, 13, "#f07030"); fx(56, 12, "#f07030"); }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 6; i++) {
        const y = 27 - i * 2 - ((f + k * 6) % 12) * 0.5;
        fx((k ? 59 : 13) + sin(i * 1.1 - ph * 4) * 1.8, y, "#f09050");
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
return crucible_heating_16bit;
},
function(){
const sarong_wrap_16bit = (() => {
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

  const IND = M("#0c1440", "#16246a", "#22389a", "#3858c0", "#6c90e4");
  const BRN = M("#3a1808", "#642c0e", "#944618", "#c06c28", "#e89c50");
  const CRM = M("#9a7c58", "#c4a478", "#e8ce9c", "#fbe8c0", "#fff8e4");
  const SKIN = M("#6e3a24", "#9e5c38", "#cc8456", "#eaac7c", "#ffd4a8");
  function scene(f) {
    const ph = f * TAU / N;
    const wave = (y) => sin(ph * 2 - y * 0.16) * max(0, (y - 24) / 14);
    // 腰と足
    part(() => poly([[25, 6], [47, 6], [45, 12], [48, 20], [24, 20], [27, 12]], SKIN, (x) => x < 30 ? 3 : x > 42 ? 1 : 2));
    px(36, 13, SKIN, 0); px(36, 14, SKIN, 0);
    part(() => { tube(29, 56, 28, 65, 3, 2.6, SKIN); tube(43, 56, 44, 65, 3, 2.6, SKIN); });
    part(() => { ell(26, 66, 4.5, 2.2, SKIN); ell(46, 66, 4.5, 2.2, SKIN); });
    // 布
    const left = [], right = [];
    for (let y = 17; y <= 59; y += 6) {
      const k = (y - 17) / 42;
      const w = y < 26 ? 13 + (y - 17) * 0.45 : 17 + sin(k * 2.6) * 1.5 - k * 2;
      left.push([36 - w + wave(y), y]);
      right.push([36 + w + wave(y), y]);
    }
    const pattern = (x, y) => {
      const u = round(x - wave(y)), v = round(y + sin(ph * 2 - x * 0.22) * 1.6) - 17;
      const fold = sin((u - 36) * 0.42 - y * 0.02 + 0.6);
      const l = fold > 0.6 ? 3 : fold < -0.6 ? 1 : 2;
      let m;
      if (v < 4) m = BRN;
      else if (v < 6 || (v >= 30 && v < 32)) m = CRM;
      else if (v >= 32) m = (u + v) % 6 < 2 ? CRM : BRN;
      else {
        const a = ((u + v) % 12 + 12) % 12, b = ((u - v) % 12 + 12) % 12;
        const dx = ((u % 12) + 12) % 12 - 6, dy = (v % 12 + 12) % 12 - 6;
        if (abs(dx) + abs(dy) <= 1) m = CRM;
        else if (a < 2 || b < 2) m = BRN;
        else if (abs(dx) + abs(dy) === 4) m = CRM;
        else m = IND;
      }
      return [m, l];
    };
    part(() => {
      const pts = left.concat(right.slice().reverse());
      poly(pts, IND, 2);
      for (let i = 0; i < S * S; i++) if (g[i]) { const x = i % S, y = (i / S) | 0; const c = pattern(x, y); px(x, y, c[0], c[1]); }
    });
    // 合わせ目の重ね
    line(38, 25, 44 + wave(56), 58, IND, 0); line(39, 25, 45 + wave(56), 58, CRM, 3);
    // 腰の折り返し
    part(() => poly([[22, 16], [50, 16], [52, 22], [36, 24], [20, 22]], BRN, (x, y) => y < 18 ? 4 : (x % 5 === 0 ? 1 : 2)));
    for (let x = 24; x <= 48; x += 4) { px(x, 20, CRM, 3); px(x + 1, 19, CRM, 2); }
    // ひらめく結び端
    const s = sin(ph * 2), s2 = sin(ph * 2 - 1.3);
    part(() => poly([[37, 23], [43, 22], [51 + s * 3, 32 + s], [56 + s2 * 4, 45], [50 + s2 * 4, 43 + s2], [47 + s2 * 3, 48], [43 + s * 2, 35]], IND, 2));
    part(() => chain([[40, 24], [47 + s * 3, 33], [51 + s2 * 4, 43]], 1.2, 1.8, CRM));
    part(() => poly([[36, 23], [40, 25], [40 + s2, 37], [36 + s2 * 2, 40], [33 + s, 33]], BRN, 2));
    px(36 + s, 31, CRM, 3); px(37 + s, 34, CRM, 3); px(35 + s2, 37, CRM, 3);
    part(() => { ell(38, 21.5, 5, 4, BRN); });
    part(() => { ell(34, 19.5, 3.5, 2.6, IND); ell(43, 20, 3.2, 2.4, IND); });
    px(37, 20, BRN, 4); px(38, 20, BRN, 4);
    if (abs(s) > 0.8) { const d = s > 0 ? 1 : -1; fx(60 + d, 34, "#8c9cc0"); fx(61 + d, 35, "#8c9cc0"); fx(61 + d, 36, "#8c9cc0"); fx(62 + d, 40, "#8c9cc0"); fx(62 + d, 41, "#8c9cc0"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sarong_wrap_16bit;
},
function(){
const wobbegong_16bit = (() => {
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

  const SKN = M("#3a2410", "#5e401c", "#88622c", "#b08a48", "#d8b874");
  const DARK = M("#241408", "#3a2410", "#4e3418", "#68482a", "#8a6844");
  const PALE = M("#8a7048", "#b49a68", "#dcc48c", "#f4e0ac", "#fff4cc");
  const SAND = M("#8a6a3a", "#b8945a", "#dcbc7c", "#f0d8a0", "#fff0c4");
  const MOU = M("#2a060e", "#4a0c18", "#701426", "#932238", "#b83a4c");
  const FSH = M("#10506a", "#1884a0", "#2cbcc8", "#7ae4e0", "#e0fffc");
  const WEED = M("#122e1c", "#1e4a28", "#2e6c34", "#4a9440", "#7cc050");
  function scene(f) {
    const ph = f * TAU / N;
    const gulp = f >= 27 && f < 35 ? 1 : f >= 24 && f < 27 ? (f - 23) / 4 : f >= 35 && f < 39 ? (39 - f) / 5 : 0;
    const sw = sin(ph * 2);
    for (let k = 0; k < 2; k++) {
      const bx = k ? 62 : 54;
      part(() => chain([[bx, 52], [bx + 2 + sin(ph * 2 + k) * 2, 40], [bx + sin(ph * 2 + k + 1.5) * 3, 26 + k * 8]], 2, 1.2, WEED));
    }
    part(() => { ell(36, 58, 31, 9, SAND); });
    for (let i = 0; i < 46; i++) px(8 + (i * 17) % 57, 52 + (i * 7) % 13, SAND, i % 2 ? 4 : 1);
    // 尾
    const tw = sin(ph) * 2;
    part(() => poly([[52, 40], [60, 36 + tw], [66, 27 + tw], [66, 39 + tw], [63, 46 + tw], [54, 50]], SKN, 1));
    // 胸びれ
    part(() => { poly([[30, 48], [38, 62], [48, 60], [46, 47]], SKN, 1); poly([[38, 34], [46, 24], [52, 27], [50, 38]], SKN, 1); });
    // 平たい体
    part(() => {
      ell(27, 44, 21, 12.5, SKN);
      chain([[34, 44], [48, 43], [60, 43 + tw * 0.5]], 9, 3.5, SKN);
    });
    // まだら模様
    const spots = [[20, 36, 3.4], [33, 37, 4], [44, 41, 3.2], [29, 45, 3], [40, 50, 3.4], [53, 45, 2.6], [17, 45, 2.4], [37, 44, 2], [59, 41, 2]];
    for (const s of spots) {
      ell(s[0], s[1], s[2], s[2] * 0.75, DARK, 2);
      ell(s[0], s[1], s[2] * 0.45, s[2] * 0.35, DARK, 1);
      for (let i = 0; i < 7; i++) { const a = i * TAU / 7; px(s[0] + cos(a) * (s[2] + 1.2), s[1] + sin(a) * (s[2] * 0.75 + 1.2), PALE, 2); }
    }
    // 目
    for (const e of [[17, 36], [27, 33]]) {
      part(() => ell(e[0], e[1], 3.2, 2.8, SKN, 3));
      const shut = gulp >= 1;
      if (shut) line(e[0] - 2, e[1], e[0] + 1, e[1], INK);
      else { rect(e[0] - 1, e[1] - 1, 2, 3, INK); px(e[0] - 1, e[1] - 1, PALE, 4); px(e[0] - 2, e[1], SAND, 3); }
    }
    // 口
    const mh = 1.2 + gulp * 5.5;
    part(() => ell(17, 50, 11 - gulp * 1.5, mh, MOU, (x, y) => y < 50 ? 1 : 0), false);
    line(8, 49 - mh * 0.6, 26, 49 - mh * 0.6, PALE, 3);
    if (gulp > 0.5) for (let x = 11; x <= 23; x += 3) { px(x, 50 - mh + 1, PALE, 4); px(x + 1, 50 + mh - 1, PALE, 3); }
    // 房（口周りの海藻状の皮弁）
    const tassel = [[9, 45, -5, -1], [7, 49, -4, 2], [9, 52 + mh * 0.4, -3, 5], [14, 51 + mh * 0.8, -1, 6], [20, 51 + mh * 0.8, 1, 6], [25, 50 + mh * 0.5, 3, 5], [10, 41, -5, -4]];
    tassel.forEach((t, i) => {
      const w = sin(ph * 3 + i * 1.3) * 1.6;
      const mx = t[0] + t[2] * 0.6 + w * 0.5, my = t[1] + t[3] * 0.6;
      part(() => {
        chain([[t[0], t[1]], [mx, my], [t[0] + t[2] + w, t[1] + t[3] + w * 0.3]], 1.6, 0.8, i % 2 ? SKN : PALE);
        line(mx, my, mx + t[2] * 0.2 - w, my + 3, i % 2 ? SKN : PALE, 2);
      });
    });
    // 小魚
    if (f < 30) {
      let x, y;
      if (f < 24) { x = 14 - cos(f / 24 * Math.PI) * 4 + max(0, 12 - f) * 2.4; y = 62 - 3 * sin(f * 0.5) - max(0, 12 - f) * 2; if (f < 12) { x = 34 - f * 2; y = 14 + f * 2.6; } else { x = 10 + (f - 12) * 0.2; y = 45 + sin(f) * 1.5 + (f < 16 ? (16 - f) * 0.4 : 0); } }
      else { const t = (f - 23) / 7; x = 12 + t * 6; y = 45 + t * 5; }
      const sz = f < 24 ? 1 : 1 - (f - 23) / 9;
      part(() => {
        ell(x, y, 4.5 * sz, 2.8 * sz, FSH);
        poly([[x + 3 * sz, y], [x + 8 * sz, y - 3 * sz], [x + 8 * sz, y + 3 * sz]], FSH, 2);
      });
      px(x - 2 * sz, y - 1, INK);
    }
    if (f >= 26 && f < 34) for (let i = 0; i < 6; i++) { const t = ((f * 2 + i * 3) % 10) / 10; fx(4 + t * 6, 36 + i * 4.5 + t * (50 - 36 - i * 4.5), "#8cd4f0"); }
    if (f >= 36 || f < 6) { const u = (f + 12) % 48; fx(14 - (u % 5), 34 - u * 0.9, "#9fdcf0"); fx(19, 28 - u * 0.8, "#c8f0ff"); fx(20, 28 - u * 0.8, "#9fdcf0"); }
  }

  return function(frame = 0) {
    g.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wobbegong_16bit;
}
]);
