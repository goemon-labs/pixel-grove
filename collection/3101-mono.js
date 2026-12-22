window.pixelBatch("3101-mono",[
function(){
const mechanical_pencil_mono = (() => {
  // シャープペンシル 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const press = env(p, .08, .16, .3, .4), lead = env(p, .12, .2, .6, .75);
    const bx = -Math.round(2 * press), ll = Math.round(5 * lead);
    xf(-0.785, 34, 34, 0, 0);
    // 芯
    if (ll > 0) rect(4 - ll, 34, ll + 1, 1, "8");
    // 口金とグリップ
    poly([[4, 33], [13, 29.5], [13, 38.5], [4, 35]], shy(30, 38, "12345"));
    rect(13, 30, 12, 9, shy(30, 38, "23456"));
    for (let x = 15; x < 24; x += 2) rect(x, 30, 1, 9, "2", "3456");
    rect(25, 29, 2, 11, shy(29, 39, "3456"));
    // 軸
    rect(27, 30, 32, 9, shy(30, 38, "klmno"));
    rect(29, 31, 27, 1, "o", "lmno");
    rect(29, 37, 28, 1, "k", "lmno");
    // ノック
    rect(62 + bx, 31, 4, 7, shy(31, 37, "2345"));
    rect(66 + bx, 32, 2, 5, "5");
    rect(59, 29, 3, 11, shy(29, 39, "3456"));
    // クリップ
    rect(41, 26, 17, 3, shy(26, 28, "3456"));
    rect(55, 26, 5, 5, shx(55, 59, "3456"));
    ell(42, 27.5, 2.4, 2.1, "3456");
    if (lead > 0.5) { const q = tp(3, 34); sparkle(q[0] - 1, q[1] + 3, 2, "6", "y"); }
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return mechanical_pencil_mono;
},
function(){
const pencil_lead_case_mono = (() => {
  // シャー芯ケース 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const dx = Math.round(11 * env(p, .1, .3, .6, .8)), lead = Math.round(7 * env(p, .3, .45, .58, .7));
    // 本体
    rr(16, 18, 41, 59, 3, "fghij");
    rect(17, 18, 23, 2, "0");
    // 透明窓と黒い替え芯
    rr(19, 26, 38, 55, 1, "g");
    rr(20, 27, 37, 54, 1, "kmno");
    const st = [29, 31, 28, 30, 32, 29];
    for (let i = 0; i < 6; i++) rect(22 + i * 3, st[i], 1, 54 - st[i], "9");
    rect(21, 28, 2, 12, "o", "kmno");
    rect(21, 42, 1, 4, "o", "kmno");
    rect(33, 28, 3, 1, "n", "kmno");
    // 飛び出す芯
    if (lead > 0) rect(20, 18 - lead, 2, lead, "8");
    // スライドキャップ
    rr(16 + dx, 6, 41 + dx, 17, 3, "fghij");
    for (let x = 20; x < 38; x += 3) rect(x + dx, 9, 1, 6, "f", "ghi");
    rect(18 + dx, 8, 21, 1, "j", "hi");
    rect(16 + dx, 16, 26, 1, "f", "gh");
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return pencil_lead_case_mono;
},
function(){
const multicolor_pen_mono = (() => {
  // 多色ボールペン 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const sl = env(p, .1, .25, .55, .7), d = Math.round(4 * sl);
    xf(0.4, 34, 34, 0, 0);
    // クリップ
    rect(42, 9, 2, 27, shx(42, 43, "3456"));
    rect(38, 8, 6, 4, "4");
    ell(43, 37, 2, 2.4, "3456");
    // 上部ボディとレバー
    rect(27, 6, 14, 19, shx(27, 40, "09882"));
    const lv = [["bcde", 0], ["ghij", 0], ["2345", 0]];
    for (let i = 0; i < 3; i++) {
      const x = 29 + i * 4;
      rect(x, 9, 3, 13, "0");
      const y = 10 + (i === 0 ? Math.round(5 * sl) : 0);
      rect(x, y, 3, 4, shx(x, x + 2, lv[i][0]));
    }
    // 透明軸と三色の芯
    rect(26, 24, 16, 2, shx(26, 41, "3456"));
    rect(27, 26, 14, 24, shx(27, 40, "lmnoo"));
    rect(29, 26, 2, 25, shx(29, 30, "cd"));
    rect(33, 26, 2, 25, shx(33, 34, "hi"));
    rect(37, 26, 2, 25, shx(37, 38, "89"));
    rect(28, 27, 1, 16, "6");
    // 先端
    rect(27, 50, 14, 2, shx(27, 40, "2345"));
    poly([[27, 52], [40, 52], [36, 60], [32, 60]], shx(27, 40, "23456"));
    if (d > 0) rect(33, 60, 2, d + 1, "d");
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return multicolor_pen_mono;
},
function(){
const colored_pencils_mono = (() => {
  // 色鉛筆セット 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const CP = ["abcde", "ABCDE", "uvwxy", "pqrst", "klmno", "fghij", "LMNOP"];
  function scene(f, p) {
    for (let i = 0; i < 7; i++) {
      const q = ((p - i * 0.07) % 1 + 1) % 1;
      const dy = -Math.round(4 * env(q, 0, .05, .09, .16));
      const x0 = 9 + i * 7, R = CP[i];
      rect(x0, 25 + dy, 7, 33, shx(x0, x0 + 6, R));
      rect(x0, 55 + dy, 7, 3, shx(x0, x0 + 6, R.slice(0, 4)));
      rect(x0 + 1, 27 + dy, 1, 26, R[4], R);
      const wood = shx(x0, x0 + 6, "RSTU"), lead = shx(x0, x0 + 6, R);
      poly([[x0 + 3, 8 + dy], [x0, 25 + dy], [x0 + 6, 25 + dy]], (lx, ly) => (ly < 14 + dy ? lead(lx) : wood(lx)));
    }
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return colored_pencils_mono;
},
function(){
const red_blue_pencil_mono = (() => {
  // 赤青鉛筆 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    xf(0.3 + 0.1 * Math.sin(p * Math.PI * 2), 34, 34, 0, 0);
    const rd = shx(30, 38, "bcde"), bl = shx(30, 38, "ghij"), wood = shx(30, 38, "RSTU");
    rect(30, 21, 9, 12, rd);
    rect(30, 33, 9, 2, shx(30, 38, "3456"));
    rect(30, 35, 9, 12, bl);
    poly([[34.5, 9], [30, 21], [39, 21]], (lx, ly) => (ly < 13 ? rd(lx) : wood(lx)));
    poly([[34.5, 59], [30, 47], [39, 47]], (lx, ly) => (ly > 53 ? bl(lx) : wood(lx)));
    const a = env(p, .06, .14, .2, .3), b = env(p, .56, .64, .7, .8);
    if (a > 0.3) { const q = tp(34, 7); sparkle(q[0], q[1] - 1, 1 + Math.round(a), "6", "y"); }
    if (b > 0.3) { const q = tp(34, 61); sparkle(q[0], q[1] + 1, 1 + Math.round(b), "6", "j"); }
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return red_blue_pencil_mono;
},
function(){
const glass_dip_pen_mono = (() => {
  // ガラスペン 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    xf(-0.78, 34, 34, 0, 0);
    const sw = -8 + 80 * p;
    const RA = prof(30, 38, "!@#$%"), RB = prof(30, 38, "!!@#$");
    // ねじれた軸
    shape(22, 30, 62, 38, (lx, ly) => {
      const t = Math.floor((lx + (ly - 34) * 1.7) / 3.5) & 1;
      const d = Math.abs((lx - sw) + (ly - 34) * 0.8);
      if (d < 1.6) return "6";
      if (d < 3.6) return "%";
      return t ? RB(ly) : RA(ly);
    });
    ell(63, 34, 3.8, 4.6, "!@#$%");
    // 金具の代わりの透明な首
    rect(21, 29, 3, 10, shy(29, 38, "@#$%"));
    // ペン先と青インク
    const gl = prof(30, 38, "!@#$%"), ink = prof(30, 38, "fghij");
    poly([[3, 34], [21, 30], [21, 38]], (lx, ly) => (lx < 12 ? ink(ly) : gl(ly)));
    ln(5, 34, 20, 34, "!", "!@#$%fghij");
    ln(7, 33, 20, 31.5, "$", "@#$%hij");
    ln(7, 35, 20, 36.5, "!", "@#$%hij");
    dot(3, 34, "f");
    dot(4, 34, "f");
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return glass_dip_pen_mono;
},
function(){
const brush_pen_mono = (() => {
  // 筆ペン 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const bend = 3.4 * env(p, .1, .3, .5, .7);
    xf(-0.7, 34, 34, 0, 0);
    const hc = (y0, y1) => (lx, ly, x, y, t) => {
      const o = ly - (y0 + (y1 - y0) * t);
      return o < -1.1 ? "8" : o < 0.9 ? "9" : "0";
    };
    const by = 34 + bend * 0.45;
    seg(22, 34, 12, by, 3.4, 2.3, hc(34, by));
    seg(12, by, 5, 34 + bend, 2.3, 0.5, hc(by, 34 + bend));
    // 軸
    poly([[20, 31], [30, 30], [30, 38], [20, 37]], shy(30, 38, "09882"));
    rect(30, 30, 31, 9, shy(30, 38, "09882"));
    rect(32, 31, 26, 1, "2", "88");
    ell(61, 34, 3, 4.5, "09882");
    // 金の輪
    const fl = env(p, .55, .6, .64, .72);
    const gold = fl > 0.4 ? "yyxxw" : "uvwxy";
    rect(30, 29, 4, 10, shy(29, 38, gold));
    rect(52, 29, 2, 10, shy(29, 38, gold));
    if (fl > 0.4) { const q = tp(31, 29); sparkle(q[0], q[1] - 1, 2, "6", "y"); }
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return brush_pen_mono;
},
function(){
const liquid_glue_mono = (() => {
  // 液体のり 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const sq = env(p, .1, .35, .55, .8);
    const cx = 34, cy = 43, hh = 16;
    // ボトルの胴（半透明）
    shape(10, 26, 58, 61, (lx, ly) => {
      const ny = (ly - cy) / hh;
      if (Math.abs(ny) > 1) return null;
      const hw = 16 - 3.2 * sq * (1 - ny * ny);
      const nx = (lx - cx) / hw;
      const d = Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3);
      if (d >= 1) return null;
      const e = 1 - Math.pow(d, 1 / 3);
      if (e * hw < 1.6) return nx + ny > 0.1 ? "l" : "n";
      if (Math.abs(nx + 0.6) < 0.08 && ny > -0.5 && ny < 0.55) return "o";
      if (ly < 32) return nx < -0.3 ? "o" : "n";
      if (ly < 34) return "y";
      return ny > 0.45 ? "w" : (nx < -0.3 ? "y" : "x");
    });
    // 気泡
    const bp = [[-7, 0, 1.9], [5, 1 / 3, 1.5], [-1, 2 / 3, 1.2]];
    for (let i = 0; i < 3; i++) {
      const ph = (p + bp[i][1]) % 1;
      const y = 53 - ph * 19, x = cx + bp[i][0] + 2 * Math.sin((ph + i) * 6.283);
      ell(x, y, bp[i][2], bp[i][2], "xyZ");
    }
    // 首と口金
    rect(28, 21, 13, 5, shx(28, 40, "lmno"));
    rr(25, 16, 42, 22, 2, shx(25, 42, "ABCD"));
    // スポンジ
    ell(34, 11, 10, 6.8, "ABCDE");
    for (const q of [[29, 9], [36, 7], [39, 12], [32, 13], [34, 10]]) dot(q[0], q[1], "B");
    dot(30, 8, "E"); dot(31, 8, "E");
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return liquid_glue_mono;
},
function(){
const masking_tape_mono = (() => {
  // マスキングテープ 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const ext = env(p, .1, .35, .55, .8), L = 6 + Math.round(8 * ext), c = Math.round(3 * ext);
    // 巻きの側面と上面
    ell(26, 42, 20, 14, "FG");
    rect(6, 30, 41, 13, shx(6, 46, "FGHI"));
    for (let x = 9; x < 44; x += 7) {
      rect(x, 33, 2, 2, "6", "FGHI");
      rect(x + 3, 38, 2, 2, "6", "FGHI");
    }
    ell(26, 30, 20, 14, "HIJ");
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 0.3;
      ell(26 + 14.6 * Math.cos(a), 30 + 10.3 * Math.sin(a), 1.7, 1.2, "6", "HIJ");
    }
    ell(26, 30, 9.5, 6.8, "FG");
    ell(26, 32, 7, 3.6, "G");
    // 引き出されたテープ
    poly([[44, 29], [44 + L, 29 - c], [44 + L, 41 - c], [44, 41]], shy(29 - c, 41, "GHIJ"));
    for (let x = 48; x < 44 + L - 1; x += 7) rect(x, 33 - Math.round(c * (x - 44) / L), 2, 2, "6", "GHIJ");
    rect(44 + L - 1, 30 - c, 1, 11, "H", "GHIJ");
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return masking_tape_mono;
},
function(){
const tape_dispenser_mono = (() => {
  // テープカッター 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = false;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#1b2a6b", g: "#2a4aa8", h: "#3f74dc", i: "#6aa5f5", j: "#b4dbff",
    k: "#4a8fb0", l: "#7cc0dc", m: "#a9e0f0", n: "#cff3fa", o: "#f0fdff",
    p: "#14502e", q: "#208048", r: "#34aa5c", s: "#62d080", t: "#a8efb0",
    u: "#8a5a10", v: "#cf9a1a", w: "#f5c93a", x: "#ffe676", y: "#fff7b8",
    A: "#8f3a10", B: "#c85a16", C: "#f08024", D: "#ffa648", E: "#ffd08a",
    F: "#a8325c", G: "#d9578a", H: "#f48ab0", I: "#ffb4cf", J: "#ffdbe8",
    L: "#4a2a7a", M: "#6e44aa", N: "#9468d4", O: "#b894ee", P: "#dcc4ff",
    Q: "#4a2a18", R: "#7a4526", S: "#a8683a", T: "#d09458", U: "#efc48a",
    V: "#b9ab8e", W: "#d9cdb0", X: "#eee4c8", Y: "#f9f2de", Z: "#fffdf4",
    "0": "#14101e", "9": "#2f2a3d", "8": "#4b4560",
    "1": "#3f4457", "2": "#646b82", "3": "#8f98b0", "4": "#b8c1d6", "5": "#dfe6f2", "6": "#ffffff",
    "!": "#2f8f8c", "@": "#5cc2b4", "#": "#9fe6da", "$": "#d2f8f1", "%": "#f4fffd"
  };
  // 色 → 明るさ（白黒の濃淡）に変換
  const TONE = new Float32Array(128), INK = new Uint8Array(128);
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const c = k.charCodeAt(0);
    TONE[c] = Math.min(1, Math.max(0, (lum - 0.04) / 0.9));
    INK[c] = lum < 0.11 ? 1 : lum > 0.95 ? 2 : 0;
  }
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const g = new Uint8Array(NN), ids = new Uint16Array(NN), rim = new Uint8Array(NN);
  const post = [];
  let sid = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const sm = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
  const env = (p, a, b, c, d) => (p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function tp(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round(OX + TX + dx * CA - dy * SA), Math.round(OY + TY + dx * SA + dy * CA)];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(OFF + a * K) - 1), xb = Math.min(S - 2, Math.ceil(OFF + (e + 1) * K) + 1);
    const ya = Math.max(1, Math.floor(OFF + b * K) - 1), yb = Math.min(S - 2, Math.ceil(OFF + (f + 1) * K) + 1);
    let om = null;
    if (over) { om = new Uint8Array(128); for (let q = 0; q < over.length; q++) om[over.charCodeAt(q)] = 1; }
    const id = ++sid;
    for (let y = ya; y <= yb; y++) {
      const uy = (y + 0.5 - OFF) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const ux = (x + 0.5 - OFF) / K - 0.5;
        const dx = ux - OX - TX, dy = uy - OY - TY;
        let lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const i = y * S + x;
        if (om && !om[g[i]]) continue;
        if (QUANT) { lx = Math.round(lx); ly = Math.round(ly); }
        const c = fn(lx, ly, ux, uy);
        if (c) { g[i] = c.charCodeAt(0); ids[i] = id; }
      }
    }
  }
  function dot(x, y, c) {
    const q = tp(x, y), id = ++sid, code = c.charCodeAt(0);
    const xa = Math.round(OFF + q[0] * K), xb = Math.round(OFF + (q[0] + 1) * K) - 1;
    const ya = Math.round(OFF + q[1] * K), yb = Math.round(OFF + (q[1] + 1) * K) - 1;
    for (let Y = Math.max(1, ya); Y <= Math.min(S - 2, yb); Y++) for (let X = Math.max(1, xa); X <= Math.min(S - 2, xb); X++) { g[Y * S + X] = code; ids[Y * S + X] = id; }
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  function prof(a, b, ramp) {
    const n = ramp.length, d = Math.max(1, b - a);
    return t => {
      const v = 1 - Math.abs((t - a) / d - 0.3) * 1.3;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
  }
  function shx(a, b, ramp) { const f = prof(a, b, ramp); return lx => f(lx); }
  function shy(a, b, ramp) { const f = prof(a, b, ramp); return (lx, ly) => f(ly); }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function rr(x0, y0, x1, y1, r, ramp, over) {
    const n = ramp.length, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.3) return null;
      if (typeof ramp === "function") return ramp(lx, ly, x, y);
      if (n === 1) return ramp;
      const nx = (lx - x0) / w * 2 - 1, ny = (ly - y0) / h * 2 - 1;
      let v = 0.62 - 0.2 * nx - 0.28 * ny;
      const e = Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly);
      if (e < 0.9) v += nx + ny > 0 ? -0.3 : 0.18;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ddx - lx, py = y0 + t * ddy - ly, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, x, y, t) : c;
    }, over);
  }
  function ln(x0, y0, x1, y1, c, over) { seg(x0, y0, x1, y1, 0.6, 0.6, c, over); }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    }, over);
  }
  function sparkle(x, y, r) { post.push([x, y, r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c;
  }
  function flush() {
    const area = new Uint32Array(sid + 1);
    for (let i = 0; i < NN; i++) if (g[i]) area[ids[i]]++;
    rim.fill(0);
    // 外周の太い主線（2px）と、大きなパーツ同士の境目の細い線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) { rim[i] = 1; continue; }
        const a = ids[i];
        if (area[a] < 220) continue;
        if ((ids[i - 1] < a && g[i - 1]) || (ids[i + 1] < a && g[i + 1]) || (ids[i - S] < a && g[i - S]) || (ids[i + S] < a && g[i + S])) rim[i] = 2;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i] && !rim[i] && (rim[i - 1] === 1 || rim[i + 1] === 1 || rim[i - S] === 1 || rim[i + S] === 1)) rim[i] = 3;
      }
    }
    for (let y = 0; y < S; y++) {
      const ty = (y & 7) * 8;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, c = g[i];
        if (!c) { px32[i] = 0; continue; }
        if (rim[i]) { px32[i] = BLACK; continue; }
        const ink = INK[c];
        if (ink === 1) px32[i] = BLACK;
        else if (ink === 2) px32[i] = WHITE;
        else px32[i] = TONE[c] > THR[ty + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const q of post) {
      const X = Math.round(OFF + (q[0] + 0.5) * K), Y = Math.round(OFF + (q[1] + 0.5) * K), r = Math.max(2, Math.round(q[2] * K * 0.8));
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK);
        mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, p) {
    const th = p * Math.PI * 2, pull = env(p, .1, .3, .5, .7);
    const bl = (lx, ly) => {
      const v = 0.95 - (ly - 15) / 46 - (lx - 5) / 160;
      const k = Math.floor(v * 5);
      return "fghij"[k < 0 ? 0 : k > 4 ? 4 : k];
    };
    // 本体
    ell(24, 33, 18, 18, bl);
    rr(5, 40, 56, 58, 6, bl);
    poly([[34, 16], [56, 38], [56, 46], [32, 46]], bl);
    rect(8, 56, 46, 2, "f", "fghij");
    rect(24, 17, 12, 1, "j", "ghij");
    // テープのリール
    ell(24, 34, 13, 13, shy(21, 47, "klmno"));
    ell(24, 34, 7, 7, "XYZ");
    ell(24, 34, 2.4, 2.4, "3");
    for (let k = 0; k < 3; k++) {
      const a = th + k * 2.094;
      seg(24, 34, 24 + 5.5 * Math.cos(a), 34 + 5.5 * Math.sin(a), 0.7, 0.7, "V");
    }
    const a2 = th * 1;
    dot(24 + 10 * Math.cos(a2), 34 + 10 * Math.sin(a2), "6");
    dot(24 + 10 * Math.cos(a2 + 3.14), 34 + 10 * Math.sin(a2 + 3.14), "6");
    // 透明テープ
    ln(31, 22, 54, 37, "o");
    ln(32, 21, 55, 36, "n");
    // 銀の刃
    rect(53, 36, 4, 19, shx(53, 56, "2345"));
    for (let j = 0; j < 5; j++) poly([[56, 36 + j * 3.8], [60, 38 + j * 3.8], [56, 40 + j * 3.8]], "4");
    for (let j = 0; j < 5; j++) dot(57, 38 + j * 3.8, "6");
    const tl = Math.round(pull * 4);
    rect(57, 33, 3 + tl, 2, "n");
    rect(57, 35, 3 + tl, 1, "m");
    if (env(p, .62, .68, .72, .8) > 0.4) { const q = tp(59, 40); sparkle(q[0], q[1], 2, "6", "j"); }
  }


  return function(frame = 0) {
    g.fill(0); ids.fill(0); sid = 0;
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tape_dispenser_mono;
}
]);
