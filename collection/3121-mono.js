window.pixelBatch("3121-mono",[
function(){
const cutting_mat_mono = (() => {
  // カッティングマット 1bit 12fps 48コマ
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
    const c = -14 + 104 * p;
    const lighter = { q: "r", p: "q", r: "s", "5": "6", "6": "6" };
    // 側面の厚み
    rect(6, 51, 42, 2, "p");
    poly([[59, 17], [59, 19], [48, 53], [48, 51]], "p");
    shape(4, 16, 62, 50, (lx, ly) => {
      const xl = 17 - (ly - 16) * 0.324, u = lx - xl, v = ly - 16;
      if (ly < 16 || ly > 50.4 || u < 0 || u > 42) return null;
      let ch;
      if (u < 1 || u > 41 || v < 1 || v > 33.4) ch = "p";
      else if (Math.floor(u + 0.5) % 6 === 0 || Math.floor(v + 0.5) % 6 === 0) {
        ch = (Math.floor(u + 0.5) % 18 === 0 || Math.floor(v + 0.5) % 18 === 0) ? "6" : "5";
      } else ch = v < 14 ? "q" : v < 28 ? "q" : "p";
      const s = lx + ly * 0.55 - c;
      if (Math.abs(s) < 4 && lighter[ch]) return Math.abs(s) < 1.6 && ch !== "5" && ch !== "6" ? "s" : lighter[ch];
      return ch;
    });
    // 角のハイライト
    dot(17, 17, "6"); dot(18, 17, "5");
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
return cutting_mat_mono;
},
function(){
const paper_trimmer_mono = (() => {
  // 裁断機 1bit 12fps 48コマ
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
    const up = env(p, .08, .26, .38, .55);
    const ov = p > 0.55 && p < 0.7 ? -0.03 * Math.sin(Math.PI * (p - 0.55) / 0.15) : 0;
    const a = -0.32 + 0.32 * up + ov;
    // 台
    rr(6, 48, 56, 55, 2, shy(48, 55, "3455"));
    poly([[11, 36], [51, 36], [56, 48], [6, 48]], (lx, ly) => {
      const k = (lx - 6 + (ly - 48) * 0.0) ;
      if (ly < 37 || ly > 47) return "4";
      if (((ly | 0) === 40) || ((ly | 0) === 44)) return "4";
      for (let i = 0; i < 6; i++) {
        const xb = 8 + i * 9.5, xt = 13 + i * 7.6;
        const xx = xt + (xb - xt) * (ly - 36) / 12;
        if (Math.abs(lx - xx) < 0.6) return "4";
      }
      return "Z";
    });
    // アーム（刃）
    xf(a, 14, 34, 0, 0);
    rect(14, 30, 45, 5, shy(30, 34, "2345"));
    rect(15, 35, 43, 1, "6");
    rect(15, 36, 43, 1, "2");
    rr(50, 26, 60, 38, 3, shx(50, 60, "abcde"));
    rect(52, 28, 1, 8, "e", "bcd");
    ell(14, 33, 3.6, 3.6, "3456");
    dot(14, 33, "1");
    xf(0, 0, 0, 0, 0);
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
return paper_trimmer_mono;
},
function(){
const correction_fluid_mono = (() => {
  // 修正液 1bit 12fps 48コマ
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
    const e = env(p, .12, .3, .6, .78), up = Math.round(8 * e);
    xf(0.18, 34, 40, 0, 0);
    // 本体
    rr(23, 36, 45, 60, 5, shx(23, 45, "34556"));
    rect(23, 43, 23, 4, shx(23, 45, "ghij"));
    rect(25, 44, 1, 2, "j", "hij");
    rr(27, 30, 41, 38, 2, shx(27, 41, "34556"));
    rect(26, 31, 16, 2, shx(26, 41, "ghij"));
    // 塗り先と白い一滴
    if (e > 0.2) {
      rect(33, 22, 3, 10, shx(33, 35, "345"));
      ell(34.5, 21, 2.4, 2.8, "456");
      dot(34, 20, "6");
    }
    // 青い三角キャップ
    poly([[26, 31 - up], [42, 31 - up], [34, 14 - up]], shx(26, 42, "fghij"));
    rect(26, 30 - up, 17, 1, "f", "fghij");
    ln(30, 28 - up, 34, 18 - up, "j", "ghi");
    if (e > 0.5) { const q = tp(34, 20); sparkle(q[0] + 3, q[1] - 2, 2, "6", "5"); }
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
return correction_fluid_mono;
},
function(){
const kneaded_eraser_mono = (() => {
  // 練り消しゴム 1bit 12fps 48コマ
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
  const DM = [[-.55, -.35], [.3, .45], [.1, -.55], [-.25, .5], [.65, -.15], [-.7, .25], [.45, -.5], [-.05, .05]];
  function scene(f, p) {
    const s = env(p, .1, .35, .55, .8);
    const hw = 19 + 8 * s, cx = 34, cy = 35;
    const hh = u => 16 - s * 7 * (1 - u * u) + s * 1.5 * u * u;
    shape(4, 15, 64, 56, (lx, ly) => {
      const u = (lx - cx) / hw;
      if (Math.abs(u) > 1) return null;
      const v = (ly - cy) / hh(u);
      const d = Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4);
      if (d >= 1) return null;
      const w = -0.4 * u - 0.5 * v + 0.75 * Math.sqrt(1 - d);
      const k = Math.floor(w * 5);
      return "34456"[k < 0 ? 0 : k > 4 ? 4 : k];
    });
    for (const q of DM) {
      const x = Math.round(cx + q[0] * hw), y = Math.round(cy + q[1] * hh(q[0]));
      dot(x, y, "2"); dot(x + 1, y, "3"); dot(x - 1, y - 1, "6");
    }
    rect(Math.round(cx - hw * 0.55), Math.round(cy - hh(-0.55) * 0.6), 4, 1, "6", "456");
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
return kneaded_eraser_mono;
},
function(){
const crank_sharpener_mono = (() => {
  // 卓上鉛筆削り 1bit 12fps 48コマ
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
    const th = p * Math.PI * 2, jy = Math.round(0.8 * Math.sin(th * 2));
    xf(0, 0, 0, 0, jy);
    // 削りかす受け
    rr(10, 40, 52, 56, 2, shy(40, 56, "klmno"));
    rect(11, 41, 40, 1, "o", "lmno");
    for (const q of [[17, 52, 4], [27, 53, 3], [36, 51, 4], [30, 49, 3], [45, 52, 3], [22, 48, 3]]) ell(q[0], q[1], q[2], 1.5, "STU");
    ln(14, 50, 20, 53, "R"); ln(38, 54, 43, 51, "R");
    rect(9, 56, 44, 2, "9");
    // 本体
    rr(6, 10, 56, 41, 5, "abcde");
    rect(9, 12, 44, 1, "e", "bcd");
    rect(8, 15, 1, 16, "e", "bcd");
    rect(8, 36, 49, 2, "a", "bcd");
    for (const q of [[10, 14], [52, 14], [10, 36], [52, 36]]) { dot(q[0], q[1], "4"); dot(q[0] + 1, q[1], "6"); }
    // 差し込み口
    ell(21, 26, 10, 10, "3456");
    ell(21, 26, 6.5, 6.5, "09");
    ell(22, 27, 4, 4, "0");
    // クランク
    const kx = 44 + 11 * Math.cos(th), ky = 26 + 11 * Math.sin(th);
    seg(44, 26, kx, ky, 1.8, 1.8, "4");
    seg(44, 25, kx, ky - 1, 0.6, 0.6, "6");
    ell(44, 26, 4.5, 4.5, "3456");
    ell(kx, ky, 3.6, 3.6, "2456");
    xf(0, 0, 0, 0, 0);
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
return crank_sharpener_mono;
},
function(){
const wooden_clipboard_mono = (() => {
  // 木製バインダー
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const wood = (x, y) => 0.42 + 0.1 * Math.sin(y * 0.55 + Math.sin(x * 0.09) * 2.2) + (x < 44 ? 0.1 : 0) - (x > 112 ? 0.08 : 0);
  function bg() {
    // 木製ボード
    ink(box(78, 88, 41, 52, 5), wood, 2.8);
    // 年輪の筋
    for (let k = 0; k < 7; k++) {
      const yy = 56 + k * 12;
      line(48 + (k % 3) * 4, yy, 62 + (k % 3) * 7, yy + (k % 2 ? 1 : -1), 1);
      line(100 - (k % 2) * 6, yy + 5, 108, yy + 4, 1);
    }
    // 紙の影
    ink(box(81, 95, 32, 44, 1), 1, 0);
  }
  function dyn(f) {
    const a = pulse(f, 6, 14, 20, 28);
    const flut = Math.round(a * 4);
    // 紙
    const top = 50 - flut;
    ink(poly([[48, top + 3 - (flut ? 2 : 0)], [108, top + (flut ? 1 : 0)], [108 + Math.round(a * 2), 133], [48, 133]]), 0, 2.2);
    // 紙の落ち影の筋
    line(53, 70, 53, 126, 1);
    ink(box(78, 120, 24, 5), gy(116, 126, 0.0, 0.0), 0);
    for (let k = 0; k < 4; k++) line(60 + k * 3, 128 + (k & 1), 98 - k * 4, 128 + (k & 1), 1);
    // クリップ土台
    ink(box(78, 49, 25, 11, 4), gy(38, 60, 0.12, 0.45), 2.6);
    black(box(78, 52, 15, 2.4, 1));
    white(box(66, 44, 8, 1.2, 1));
    // クリップのレバー（開閉）
    const ang = -0.3 * a;
    const px0 = 78, py0 = 44;
    const lev = box(px0, py0 - 15, 17, 10, 4, ang);
    ink(lev, gy(24, 44, 0.08, 0.4), 2.6);
    ink(box(px0 + Math.sin(-ang) * 15, py0 - Math.cos(ang) * 14, 9, 2.2, 1, ang), 1, 0);
    ink(ell(px0, py0 - 2, 5, 5), gy(40, 50, 0.1, 0.5), 2);
    white(ell(px0 - 1, py0 - 3, 1.5, 1.5));
    if (a > 0.7) spark(54, 26, 7);
  }
  return finish(N, bg, dyn);

})();
return wooden_clipboard_mono;
},
function(){
const staple_remover_mono = (() => {
  // ホチキス針外し
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function bg() {}
  function jaw(m, s, g, a) {
    // s = -1 上 / +1 下。先端へ向かってすぼまる楔形の爪
    const p = (x, d) => [x, m + s * d];
    const pts = [p(80, 6 + g), p(146, 1 + g * 0.45), p(146, 8 + g * 0.45), p(80, 28 + g)];
    ink(poly(pts), (x, y) => (s < 0 ? 0.04 + (x - 80) / 400 : 0.3 - (x - 80) / 500), 2.6);
    // 鋭い歯
    for (let k = 0; k < 5; k++) {
      const tx = 92 + k * 10 + (s > 0 ? 5 : 0);
      const iy = m + s * (6 + g - (tx - 80) / 66 * (5 + g * 0.55));
      ink(poly([[tx, iy], [tx + 7, iy], [tx + 3.5, iy - s * (7 - k * 0.5)]]), 0, 1.7);
    }
    // 金属の筋
    line(88, m + s * (17 + g), 138, m + s * (6 + g * 0.45), 1, 1);
  }
  function dyn(f) {
    const a = pulse(f, 4, 10, 14, 20);          // 閉じる
    const g = 9 * (1 - a);
    const m = 84;
    jaw(m, -1, g, a);
    jaw(m, 1, g, a);
    // 首（本体と爪をつなぐ軸）
    ink(box(80, m, 14, 27, 4), gy(60, 108, 0.15, 0.7), 2.6);
    black(box(80, m, 11, 2, 1));
    white(box(76, m - 14, 2, 8, 1));
    // 黒い丸い指当て
    ink(ell(46, m, 33, 34), 1, 2.6);
    ink(ell(34, 68, 13, 10, -0.6), (x, y) => 0.5 + 0.4 * (Math.hypot(x - 34, y - 68) / 13), 0);
    white(ell(31, 65, 5, 3.4, -0.6));
    line(24, 84, 27, 96, 2, 0);
    line(62, 108, 74, 100, 1, 0);
    // 噛み合うときの金属のきらり
    if (a > 0.4) {
      spark(128, 82, 8 + Math.round(a * 6));
      spark(112, 60, 5);
    }
  }
  return finish(N, bg, dyn);

})();
return staple_remover_mono;
},
function(){
const mini_whiteboard_mono = (() => {
  // 卓上ホワイトボード
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  function bg() {
    // 銀の細枠
    ink(box(78, 60, 62, 42, 6), gy(18, 102, 0.1, 0.5), 2.8);
    // 白い板面
    ink(box(78, 60, 55, 35, 2), 0, 2.2);
    // 受け皿
    ink(box(78, 120, 60, 12, 3), gy(108, 132, 0.3, 0.7), 2.6);
    black(box(78, 111, 54, 1.4));
    // 赤ペン
    ink(box(60, 121, 20, 4.6, 2), 0, 2.2);
    ink(box(44, 121, 6, 4.6, 2), 0.95, 0);
    ink(box(70, 121, 3, 3, 1), 0.9, 0);
    ink(box(54, 121, 7, 1.4), 0.55, 0);
    // 黒ペン
    ink(box(102, 123, 20, 4.6, 2), 0, 2.2);
    ink(box(86, 123, 6, 4.6, 2), 0.98, 0);
    ink(box(112, 123, 3, 3, 1), 0.5, 0);
    black(box(98, 123, 7, 1.4));
  }
  function dyn(f) {
    // 淡い斜めの光沢
    const c = ((f / N) * 2.6 - 0.3) * 150;
    const board = inset(box(78, 60, 55, 35, 2), 2.4);
    ink(inter(board, bandf(1, 1, c - 40, c - 26)), 0.3, 0);
    ink(inter(board, bandf(1, 1, c - 20, c - 16)), 0.3, 0);
    // 磁石（少しずれて戻る）
    const a = pulse(f, 8, 16, 24, 34);
    const mx = 104 - Math.round(a * 8), my = 34 + Math.round(a * 5);
    ink(ell(mx, my, 8, 8), (x, y) => 0.75 - 0.45 * Math.max(0, 1 - Math.hypot(x - mx + 3, y - my + 3) / 6), 2.4);
    white(ell(mx - 3, my - 3, 2, 2));
    if (a > 0.7) spark(mx - 15, my - 8, 6);
  }
  return finish(N, bg, dyn);

})();
return mini_whiteboard_mono;
},
function(){
const origami_paper_mono = (() => {
  // 折り紙セット
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const TONES = [0.3, 0.12, 0.5, 0.78, 0.9];
  function bg() {}
  function dyn(f) {
    const ph = (f / N) * PI * 2;
    const sway = Math.sin(ph) * 0.03;
    const px0 = 48, py0 = 118, hw = 29;
    for (let i = 0; i < 5; i++) {
      const a = -0.75 + i * 0.32 + sway * (i + 1) * 0.5;
      const to = R(px0, py0, a);
      const [cx, cy] = to(32, -34);
      const sq = box(cx, cy, hw, hw, 1, a);
      ink(sq, TONES[i], 2.6);
      if (i < 4) {
        // 折り目の線
        const p0 = to(32 - hw + 3, -34), p1 = to(32 + hw - 3, -34);
        line(p0[0], p0[1], p1[0], p1[1], 1, 1);
      }
      if (i === 4) {
        const loc = R(cx, cy, a);
        const k = pulse(f, 6, 18, 28, 38);
        const c = 10 + k * 12;
        const tl = (x, y) => loc(x, y);
        const A = tl(hw - c, -hw), Bp = tl(hw, -hw + c), C = tl(hw, -hw);
        ink(poly([A, Bp, C]), -1, 0);
        const D = tl(hw - c, -hw + c);
        ink(poly([A, Bp, D]), 0.0, 2.4);
        ink(poly([A, Bp, D]), (x, y) => 0, 0);
        if (k > 0.6) spark(...tl(hw - 2, -hw - 6), 6);
      }
    }
  }
  return finish(N, bg, dyn);

})();
return origami_paper_mono;
},
function(){
const pastel_box_mono = (() => {
  // パステルセット
  const W = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const MAIN = new Uint8Array(W * W);
  let B = MAIN;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pulse = (t, s, p, r, e) => Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function mk(f, x0, y0, x1, y1) { f.bb = [x0, y0, x1, y1]; return f; }
  function box(cx, cy, hw, hh, r = 0, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), rr = Math.min(r, hw, hh);
    const bx = a === 0 ? hw : Math.hypot(hw, hh), by = a === 0 ? hh : bx;
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = Math.abs(dx * c + dy * s) - hw + rr, v = Math.abs(-dx * s + dy * c) - hh + rr;
      return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - rr;
    }, cx - bx - 1, cy - by - 1, cx + bx + 1, cy + by + 1);
  }
  function ell(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
    return mk((x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = -dx * s + dy * c;
      const k0 = Math.hypot(u / rx, v / ry);
      const k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 < 1e-9 ? -Math.min(rx, ry) : k0 * (k0 - 1) / k1;
    }, cx - m - 1, cy - m - 1, cx + m + 1, cy + m + 1);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    if (r1 === undefined) r1 = r0;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    return mk((x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t);
    }, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R);
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const n = p.length;
    return mk((x, y) => {
      let dd = 1e9, s = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1];
        const wx = x - p[i][0], wy = y - p[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * t, qy = wy - ey * t;
        dd = Math.min(dd, qx * qx + qy * qy);
        const c1 = y >= p[i][1], c2 = y < p[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
      }
      return s * Math.sqrt(dd);
    }, a - 1, b - 1, c + 1, d + 1);
  }
  function uni(...fs) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const f of fs) { a = Math.min(a, f.bb[0]); b = Math.min(b, f.bb[1]); c = Math.max(c, f.bb[2]); d = Math.max(d, f.bb[3]); }
    return mk((x, y) => { let m = 1e9; for (let i = 0; i < fs.length; i++) { const v = fs[i](x, y); if (v < m) m = v; } return m; }, a, b, c, d);
  }
  function sub(f, g) { return mk((x, y) => Math.max(f(x, y), -g(x, y)), ...f.bb); }
  function inter(f, g) {
    return mk((x, y) => Math.max(f(x, y), g(x, y)),
      Math.max(f.bb[0], g.bb[0]), Math.max(f.bb[1], g.bb[1]), Math.min(f.bb[2], g.bb[2]), Math.min(f.bb[3], g.bb[3]));
  }
  function inset(f, k) { return mk((x, y) => f(x, y) + k, ...f.bb); }
  // 斜めの帯（u = x*nx + y*ny が t0〜t1）
  function bandf(nx, ny, t0, t1, bb) {
    const L = Math.hypot(nx, ny);
    return mk((x, y) => { const u = (x * nx + y * ny) / L; return Math.max(t0 / L - u, u - t1 / L); }, ...(bb || [0, 0, W, W]));
  }

  function ink(f, fill, ow = 2) {
    const bb = f.bb;
    const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1]));
    const x1 = Math.min(W - 1, Math.ceil(bb[2])), y1 = Math.min(W - 1, Math.ceil(bb[3]));
    const isF = typeof fill === "function";
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = f(x + 0.5, y + 0.5);
        if (d > 0) continue;
        if (fill === -1) { B[y * W + x] = 0; continue; }
        let v;
        if (ow > 0 && d > -ow) v = 2;
        else {
          const t = isF ? fill(x + 0.5, y + 0.5) : fill;
          v = t <= 0 ? 1 : t >= 1 ? 2 : (BAY[y & 3][x & 3] + 0.5) / 16 < t ? 2 : 1;
        }
        B[y * W + x] = v;
      }
    }
  }
  function hole(f, w = 2.2) { ink(f, -1, 0); ink(mk((x, y) => Math.abs(f(x, y) + w / 2) - w / 2, ...f.bb), 1, 0); }
  const white = (f) => ink(f, 0, 0);
  const black = (f) => ink(f, 1, 0);
  function line(x0, y0, x1, y1, w = 1, col = 1) { ink(seg(x0, y0, x1, y1, w / 2 + 0.3), col, 0); }
  function spark(cx, cy, r) {
    const k = r * 0.22;
    ink(poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]]), 0, 1.4);
  }
  const gy = (y0, y1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((y - y0) / (y1 - y0), 0, 1);
  const gx = (x0, x1, t0, t1) => (x, y) => t0 + (t1 - t0) * clamp((x - x0) / (x1 - x0), 0, 1);
  const gd = (x0, y0, x1, y1, t0, t1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
  };
  const R = (cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return (lx, ly) => [cx + lx * c - ly * s, cy + lx * s + ly * c]; };
  function layer(fn) { const keep = B; B = new Uint8Array(W * W); fn(); const out = B; B = keep; return out; }
  function finish(N, bg, dyn, top) {
    const baseBuf = layer(bg);
    const topBuf = top ? layer(top) : null;
    return function (frame = 0) {
      const f = ((frame % N) + N) % N;
      B = MAIN;
      B.set(baseBuf);
      dyn(f);
      if (topBuf) for (let i = 0; i < topBuf.length; i++) if (topBuf[i]) B[i] = topBuf[i];
      for (let i = 0; i < B.length; i++) { const v = B[i]; px[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0; }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const N = 48;
  const TN = [0.72, 0.58, 0.3, 0.14, 0.38, 0.62, 0.48, 0.22, 0.82, 0.54, 0.32, 0.68];
  function bg() {
    // 箱の奥側
    ink(box(78, 96, 60, 24, 4), 0.6, 2.8);
    // パステル
    for (let i = 0; i < 12; i++) {
      const x = 27 + i * 9.6;
      ink(box(x, 76, 3.9, 27, 2), TN[i], 1.8);
      
    }
    // 前板
    ink(box(78, 110, 60, 20, 4), (x, y) => 0.4 + 0.12 * Math.sin(y * 0.8 + Math.sin(x * 0.12) * 2.6), 2.8);
    ink(box(78, 101, 57, 1.6), 1, 0);
    for (let k = 0; k < 4; k++) line(24 + k * 7, 112 + (k & 1) * 6, 52 + k * 9, 113 + (k & 1) * 6, 1, 1);
    for (let k = 0; k < 3; k++) line(84 + k * 8, 116 - (k & 1) * 6, 124 - k * 4, 117 - (k & 1) * 6, 1, 1);
    // 金具の留め
    ink(box(30, 108, 3, 5, 1), 0, 1.4);
    ink(box(126, 108, 3, 5, 1), 0, 1.4);
  }
  function dyn(f) {
    // 左の赤から右の紫へ順番に渡る光沢
    for (let i = 0; i < 12; i++) {
      const x = 27 + i * 9.6;
      const k = f - 2 - i * 2.8;
      if (k >= 0 && k < 5) {
        white(box(x - 1.4, 66, 1.4, 6 + k * 2));
        white(box(x - 1.4, 54 + k * 3, 1.4, 3));
      }
      if (k >= 1 && k < 4 && i % 3 === 0) spark(x + 2, 40, 6);
    }
  }
  return finish(N, bg, dyn);

})();
return pastel_box_mono;
}
]);
