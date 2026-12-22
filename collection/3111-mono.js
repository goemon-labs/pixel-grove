window.pixelBatch("3111-mono",[
function(){
const clear_folder_mono = (() => {
  // クリアファイル 1bit 12fps 48コマ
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
    const s = Math.round(11 * env(p, .1, .35, .55, .8));
    const inPaper = (lx, ly) => lx >= 21 && lx <= 46 && ly >= 13 && ly <= 55;
    shape(14, 8, 51, 60, (lx, ly) => {
      const u = 51 - lx, v = ly - 8;
      if (s > 0 && u + v < s) return inPaper(lx, ly) ? "Z" : null;
      if (inPaper(lx, ly)) {
        if (lx > 43 || ly > 52) return "Y";
        return (lx - ly + 64) % 17 < 2 ? "6" : "Z";
      }
      if (lx < 17) return "k";
      if (lx < 19) return "l";
      if (ly > 58 || lx > 49) return "l";
      return (lx - ly + 64) % 17 < 2 ? "o" : ((lx + ly) % 13 === 0 ? "n" : "m");
    });
    // 折れ曲がった角
    if (s > 0) {
      poly([[51 - s, 8], [51, 8 + s], [51 - s, 8 + s]], (lx, ly) => {
        const u = 51 - lx, v = ly - 8, dist = u + v - s;
        if (dist < 1.2) return "k";
        if (dist < s * 0.5) return "m";
        return u > s - 1 || v > s - 1 ? "l" : "n";
      });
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
return clear_folder_mono;
},
function(){
const daily_planner_mono = (() => {
  // 手帳 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = true;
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
    const op = env(p, .1, .3, .5, .7), wd = 33 - Math.round(10 * op), tilt = Math.round(2 * op);
    const dx = Math.round(2 * Math.sin(p * Math.PI * 2));
    // ページ
    rr(18, 8, 50, 55, 2, "WXYZ");
    for (let y = 10; y < 54; y += 3) rect(46, y, 4, 1, "W", "XYZ");
    // しおりひも
    seg(41, 53, 41 + dx, 61, 1.8, 1.8, (lx, ly, x, y, t) => (lx < 41 + dx * t ? "d" : "b"));
    dot(41 + dx, 61, ""); dot(41 + dx, 60, "");
    // 革の表紙
    const R = 16 + wd - 1;
    poly([[16, 6], [R + 1, 6 + tilt], [R + 1, 52 - tilt], [16, 52]], (lx, ly) => {
      if (lx < 21) return lx < 18 ? "Q" : "R";
      if (lx > R - 2) return "R";
      if (((lx === 19 || lx === R - 4) && ly > 9 && ly < 49 && ly % 2 === 0) ||
          ((ly === 9 || ly === 49) && lx % 2 === 0 && lx > 19 && lx < R - 4)) return "U";
      if ((lx - ly + 80) % 19 < 2 && ly < 30) return "T";
      return ly < 22 ? "T" : (ly > 44 ? "R" : "S");
    });
    // ベルトと金具
    rect(R - 9, 27, 11, 7, shy(27, 33, "QRS"));
    ell(R - 3, 30, 2.6, 2.6, "vwxy");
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
return daily_planner_mono;
},
function(){
const memo_pad_mono = (() => {
  // メモ帳 1bit 12fps 48コマ
  const S = 156, K = 2.3, OFF = 0, QUANT = true;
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
    const s = Math.round(24 * env(p, .1, .4, .55, .8));
    const X1 = 53, Y1 = 49;
    // 厚みの側面
    rect(8, Y1, 45, 8, (lx, ly) => (((ly | 0) & 1) ? "W" : "x"));
    poly([[X1, 15], [58, 18], [58, 55], [X1, 57]], shx(X1, 58, "uvw"));
    rect(8, 56, 45, 1, "v");
    // 一番上のメモ
    rect(8, 15, 45, 34, (lx, ly) => {
      const d = (lx - 8) / 44 + (ly - 15) / 33;
      return d < 0.35 ? "y" : d < 1.4 ? "x" : "w";
    });
    for (const y of [24, 30, 36, 42]) rect(10, y, 41, 1, "w", "xy");
    rect(7, 7, 47, 8, shy(7, 14, "fghij"));
    rect(9, 9, 43, 1, "i", "ghij");
    // めくれる右下の角
    if (s > 0) {
      poly([[X1 - s, Y1], [X1, Y1 - s], [X1, Y1]], (lx, ly) => {
        const u = X1 - lx, v = Y1 - ly;
        return u + v > s - 2 ? "v" : "w";
      });
      poly([[X1 - s, Y1], [X1, Y1 - s], [X1 - s, Y1 - s]], (lx, ly) => {
        const u = X1 - lx, v = Y1 - ly, dist = u + v - s;
        if (dist < 1.3) return "u";
        if (u > s - 0.5 || v > s - 0.5) return "v";
        return dist < s * 0.2 ? "w" : dist < s * 0.55 ? "x" : "Z";
      });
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
return memo_pad_mono;
},
function(){
const vocab_cards_mono = (() => {
  // 単語帳 1bit 12fps 48コマ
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
  function card(x, y, c) {
    rect(x, y, 42, 25, c || "Z");
    rect(x, y + 24, 42, 1, "W");
    rect(x + 41, y, 1, 25, "W");
    rect(x + 5, y + 6, 34, 1, "m");
    rect(x + 5, y + 12, 34, 1, "m");
    rect(x + 5, y + 18, 34, 1, "m");
    ell(x + 6, y + 13, 2.2, 2.2, "8");
  }
  function scene(f, p) {
    const e = env(p, .1, .35, .5, .75), e2 = env(p, .16, .4, .52, .78);
    // 表紙とカード
    rect(14, 28, 46, 24, shy(28, 51, "qrs"));
    rect(14, 51, 46, 1, "p");
    card(17, 24, "Y");
    card(16, 22);
    xf(-0.2 * e2, 17, 35, 0, 0);
    card(16, 21);
    xf(-0.42 * e, 17, 35, 0, 0);
    card(16, 20);
    xf(0, 0, 0, 0, 0);
    // 銀のリング
    shape(7, 25, 28, 46, (lx, ly) => {
      const dx = lx - 17, dy = ly - 35, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 11 || d < 7.9) return null;
      const v = (-dx - dy) / (d * 1.414 + 0.001);
      return v > 0.7 ? "6" : v > 0.25 ? "5" : v > -0.3 ? "4" : v > -0.7 ? "3" : "2";
    });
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
return vocab_cards_mono;
},
function(){
const letter_set_mono = (() => {
  // レターセット 1bit 12fps 48コマ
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
    const ru = Math.round(7 * env(p, .12, .3, .55, .78));
    // 封筒の中と開いたふた
    rect(10, 28, 47, 31, "V");
    poly([[10, 28], [56, 28], [33, 9]], (lx, ly) => (ly > 22 ? "V" : "W"));
    ln(10, 28, 33, 9, "X"); ln(56, 28, 33, 9, "X");
    // 便箋
    const top = 14 - ru;
    rect(17, top, 33, 42 - top, (lx, ly) => (lx < 19 || lx > 47 ? "H" : ((ly - top) % 5 === 4 ? "H" : (lx < 24 && ly < top + 12 ? "J" : "I"))));
    ell(33.5, top + 8, 2.6, 2.3, "G");
    // 手前のポケット
    poly([[10, 28], [33, 44], [56, 28], [56, 58], [10, 58]], shy(28, 58, "WXYZ"));
    ln(10, 58, 31, 44, "W"); ln(56, 58, 35, 44, "W");
    ln(10, 28, 33, 44, "V"); ln(56, 28, 33, 44, "V");
    ln(11, 57, 55, 57, "V");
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
return letter_set_mono;
},
function(){
const wax_seal_mono = (() => {
  // シーリングスタンプ 1bit 12fps 48コマ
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
    const d = Math.round(5 * env(p, .08, .22, .34, .5));
    // 封蝋
    ell(34, 54, 17, 6.5, "abc");
    ell(34, 51, 17, 6.5, "bcde");
    shape(17, 44, 51, 58, (lx, ly) => {
      const nx = (lx - 34) / 17, ny = (ly - 51) / 6.5, r = Math.sqrt(nx * nx + ny * ny);
      if (r >= 1) return null;
      if (Math.abs(r - 0.62) < 0.07) return "a";
      if (Math.abs(r - 0.7) < 0.05) return "e";
      if (r < 0.4 && (Math.abs(lx - 34) < 1.6 || Math.abs(ly - 51) < 0.9)) return "e";
      if (r < 0.4 && Math.abs(Math.abs(lx - 34) - Math.abs(ly - 51) * 2.6) < 1.2) return "d";
      return null;
    }, "bcde");
    // 縁のつや
    const q = env(p, .56, .66, .72, .9);
    if (q > 0.3) {
      const a = 2.4 + (p - 0.56) * 5;
      dot(34 + 16 * Math.cos(a), 51 + 6 * Math.sin(a), "I");
      dot(34 + 16 * Math.cos(a + 0.2), 51 + 6 * Math.sin(a + 0.2), "e");
    }
    // 持ち手
    rect(30, 16 + d, 9, 18, shx(30, 38, "QRSTU"));
    ell(34, 12 + d, 9, 6.5, "QRSTU");
    rr(27, 33 + d, 41, 37 + d, 2, shy(33 + d, 37 + d, "uvwxy"));
    rr(23, 37 + d, 45, 46 + d, 3, "uvwxy");
    rect(25, 39 + d, 17, 1, "y", "vwx");
    rect(24, 45 + d, 21, 1, "u", "uvwxy");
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
return wax_seal_mono;
},
function(){
const paper_knife_mono = (() => {
  // ペーパーナイフ 1bit 12fps 48コマ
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
    const sl = 3 * env(p, .1, .35, .55, .8), a = -0.62;
    xf(a, 34, 34, sl * Math.cos(a), sl * Math.sin(a));
    // 刃
    poly([[26, 29], [52, 29], [64, 33], [52, 38], [26, 38]], (lx, ly) =>
      ly < 30.5 ? "4" : ly < 32 ? "6" : ly < 35 ? "5" : ly < 37 ? "4" : "3");
    ln(27, 37.5, 52, 37.5, "2", "3");
    const gp = (p - 0.3) / 0.4;
    if (gp > 0 && gp < 1) {
      const gx = 28 + 32 * gp;
      rect(gx - 1, 30, 3, 5, "6", "456");
      const q = tp(gx, 30);
      if (gp > 0.2 && gp < 0.8) sparkle(q[0], q[1] - 1, 2, "6", "5");
    }
    // 鍔と柄
    rr(22, 27, 26, 39, 1, shy(27, 39, "uvwxy"));
    rr(6, 28, 22, 38, 4, shy(28, 38, "QRSTU"));
    ln(9, 31, 20, 31, "R", "QRSTU");
    ln(9, 35, 20, 35, "Q", "QRSTU");
    rect(8, 30, 1, 4, "U", "QRST");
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
return paper_knife_mono;
},
function(){
const hanko_seal_mono = (() => {
  // 印鑑 1bit 12fps 48コマ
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
    const d = Math.round(4 * env(p, .1, .2, .3, .45));
    const y0 = 8 + d, am = prof(23, 44, "uvwxy"), ink = prof(23, 44, "bcdd");
    shape(23, y0, 44, 56 + d, (lx, ly) => {
      const nx = (lx - 33.5) / 11;
      if (Math.abs(nx) > 1) return null;
      if (ly > 49 + d + 3.3 * Math.sqrt(1 - nx * nx)) return null;
      const jit = ((lx | 0) % 3 === 0 ? 1 : 0) + ((lx | 0) % 5 === 0 ? 1 : 0);
      if (ly > 44 + d - jit) return ink(lx);
      return am(lx);
    });
    // 溝
    for (const o of [8, 36]) {
      shape(23, y0 + o - 1, 44, y0 + o + 4, (lx, ly) => {
        const nx = (lx - 33.5) / 11;
        if (Math.abs(nx) > 1) return null;
        const yc = y0 + o + 2.4 * Math.sqrt(1 - nx * nx);
        return Math.abs(ly - yc) < 0.7 ? "u" : null;
      }, "uvwxy");
    }
    rect(27, y0 + 10, 1, 24, "y", "wx");
    ell(33.5, y0, 11, 3.8, "vwxy");
    ell(33.5, y0, 5, 1.6, "y");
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
return hanko_seal_mono;
},
function(){
const book_clip_mono = (() => {
  // ブッククリップ 1bit 12fps 48コマ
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
    const op = env(p, .1, .25, .5, .65), d = Math.round(3 * op), ph = 0.22 * op, G = "!@@#$";
    // バネ
    for (let k = 0; k < 5; k++) {
      const y0 = 23 + d * 0.5 + k * 4, y1 = 23 + d * 0.5 + (k + 1) * 4;
      seg(k % 2 ? 41 : 27, y0, k % 2 ? 27 : 41, y1, 1, 1, "4");
    }
    // 左右の爪
    xf(ph, 22, 22, 0, 0);
    rr(15, 18, 23, 50, 3, shx(15, 23, G));
    rr(15, 44, 33, 54, 3, shy(44, 54, G));
    rect(17, 23, 1, 15, "%", "#$%");
    rect(18, 46, 10, 1, "%", "#$%");
    xf(-ph, 46, 22, 0, 0);
    rr(45, 18, 53, 50, 3, shx(45, 53, G));
    rr(35, 44, 53, 54, 3, shy(44, 54, G));
    rect(47, 23, 1, 15, "%", "#$%");
    rect(40, 46, 10, 1, "%", "#$%");
    xf(0, 0, 0, 0, 0);
    // 上の押し手
    rr(22, 9 + d, 46, 19 + d, 3, shy(9 + d, 19 + d, G));
    rect(25, 11 + d, 18, 1, "%", "#$%");
    rect(25, 17 + d, 18, 1, "@", "!@#$%");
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
return book_clip_mono;
},
function(){
const pen_stand_mono = (() => {
  // ペン立て 1bit 12fps 48コマ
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
  function pencil(px, ang, body, bodyW, top, cone, leadRamp, woodTone) {
    xf(ang, px, 38, 0, 0);
    const h = bodyW >> 1;
    rect(px - h, top + cone, bodyW, 39 - top - cone, shx(px - h, px + h, body));
    const wood = shx(px - h, px + h, woodTone), lead = shx(px - h, px + h, leadRamp);
    poly([[px + 0.5, top], [px - h, top + cone], [px + h + 1, top + cone]], (lx, ly) => (ly < top + 5 ? lead(lx) : wood(lx)));
  }
  function scene(f, p) {
    const th = p * Math.PI * 2, s = 0.5 + 0.5 * Math.sin(th);
    // 縁の奥側と内側
    ell(34, 36, 16, 5.5, "456");
    ell(34, 36, 13.5, 3.8, "09");
    // ペン類
    // 青いペン
    xf(0.04 * Math.sin(th + 1), 34, 38, 0, 0);
    rect(32, 18, 5, 21, shx(32, 36, "ghij"));
    poly([[34.5, 9], [32, 18], [37, 18]], shx(32, 36, "2345"));
    rect(37, 19, 1, 10, "4");
    pencil(26, -0.2 + 0.16 * s, "bcde", 7, 11, 11, "bcde", "RSTU");
    pencil(42, 0.22 - 0.16 * s, "uvwxy", 7, 12, 11, "89", "RSTU");
    xf(0, 0, 0, 0, 0);
    // 手前の胴
    const hx = 10 + 50 * p;
    shape(17, 34, 51, 60, (lx, ly) => {
      const nx = (lx - 34) / 16.5;
      if (Math.abs(nx) > 1) return null;
      const yf = 36 + 5.5 * Math.sqrt(1 - nx * nx) - 1.5;
      if (ly < yf) return null;
      const e = Math.max(0, Math.abs(lx - 34) - 11);
      if (ly > 60 - e * e * 0.18) return null;
      if (ly < yf + 2.2) return "6";
      if (Math.abs(lx - hx) < 1.6 && ly > yf + 3) return "6";
      if (ly > 47 && ly < 50) return lx < 28 ? "j" : "i";
      return shx(17, 51, "3445")(lx);
    });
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
return pen_stand_mono;
}
]);
