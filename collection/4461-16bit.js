window.pixelBatch("4461-16bit",[
function(){
const sahlep_drink_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const CER = ["#7d2a3c", "#a93c4c", "#d35a5e", "#ec8478", "#ffb8a4"];
    const open = (1 - Math.cos(ph + 2.2)) / 2;
    // 受け皿
    part(() => { ell(32, 57, 27, 6, WHITE); ell(32, 56, 22, 3.6, WHITE[1]); });
    ell(32, 57, 25, 4, WHITE[2]);
    part(() => {
      path([[48, 40], [56, 40], [57, 46], [52, 51], [45, 52]], CER[2], 4);
      path([[49, 39], [56, 39]], CER[4], 1);
    });
    part(() => {
      poly([[14, 35], [50, 35], [47, 49], [41, 57], [23, 57], [17, 49]], CER);
    });
    path([[18, 40], [20, 49], [24, 54]], CER[4], 2);
    path([[16, 41], [48, 41]], GOLD[3], 1); path([[21, 52], [43, 52]], GOLD[3], 1);
    for (let k = 0; k < 4; k++) { const x = 20 + k * 8; ell(x, 46, 2, 2, GOLD); dot(x + 4, 46, GOLD[4]); dot(x + 4, 44, GOLD[2]); dot(x + 4, 48, GOLD[2]); }
    part(() => {
      ell(32, 35, 19, 6.5, GOLD);
      ell(32, 35, 16.5, 4.8, "#fff5e2");
    });
    ell(32, 36, 14, 3.4, "#fffaf0");
    // 肉桂の模様
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      line(32, 35, 32 + 11 * Math.cos(a), 35 + 3.2 * Math.sin(a), "#b86a30", 1);
    }
    for (let i = 0; i < 26; i++) { const a = i * TAU / 26; if (i % 2) dot(32 + 13 * Math.cos(a), 35 + 3.8 * Math.sin(a), "#d29560"); }
    ell(32, 35, 2.4, 1.2, "#8a4a20");
    steam(24, 30, 8 + Math.round(open * 17), f, 0, 2);
    steam(33, 31, 9 + Math.round(open * 19), f, 7, 3);
    steam(41, 30, 7 + Math.round(open * 15), f, 12, 2);
    // 真鍮の蓋
    const ly = 30 - open * 17, la = -open * 0.42, lx = 32 + open * 5;
    const L = (x, y) => rot(lx + x, ly + y, lx, ly, la);
    part(() => {
      poly([L(-19, 3), L(-17, -1), L(-12, -5), L(-4, -7), L(4, -7), L(12, -5), L(17, -1), L(19, 3), L(12, 5), L(0, 6), L(-12, 5)], GOLD);
    });
    path([L(-16, 1), L(-8, 3), L(0, 4), L(8, 3), L(16, 1)], GOLD[1], 1);
    path([L(-14, -1), L(-9, -4), L(-3, -5)], GOLD[4], 2);
    part(() => { const k = L(0, -9); ell(k[0], k[1], 3.5, 3, GOLD); });
    if (open > 0.7) { spark(9, 19, f % 4 < 2 ? 2 : 3, "#ffc930"); spark(57, 30, 2, "#ffc930"); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sahlep_drink_16bit;
},
function(){
const aojiru_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const GL = ["#6c92b8", "#93b9d8", "#bcdcf0", "#def0fb", "#ffffff"];
    const KALE = ["#0f3a30", "#1c5a38", "#2e8040", "#4fa748", "#8fd066"];
    const sw = Math.sin(ph) * 0.09;
    // ケール
    part(() => {
      const P = (x, y) => rot(x, y, 24, 58, sw - 0.12);
      const pts = [[22, 56], [14, 49], [6, 46], [9, 40], [4, 34], [11, 30], [7, 22], [15, 20], [15, 11], [23, 12], [27, 5], [33, 11], [40, 9], [39, 18], [46, 22], [40, 28], [43, 36], [35, 40], [34, 49], [27, 56]].map(([x, y]) => P(x, y));
      poly(pts, KALE);
      for (let i = 1; i < pts.length - 1; i += 2) line(pts[i][0], pts[i][1], P(24, 33)[0], P(24, 33)[1], KALE[1], 1);
      path([P(25, 60), P(22, 44), P(23, 28), P(27, 12)], "#c6ee9a", 2);
      for (const [x, y] of [[10, 25], [13, 37], [32, 17], [34, 31], [20, 16]]) { const a = P(x, y), b = P(24, y + 6); line(a[0], a[1], b[0], b[1], "#a4dc78", 1); }
    });
    // グラス
    part(() => {
      poly([[24, 18], [52, 18], [50, 58], [48, 62], [28, 62], [26, 58]], GL);
    });
    for (let x = 27; x <= 49; x++) {
      const top = 27 + Math.round(2 * Math.sin(ph * 2) * (x - 38) / 11 + Math.sin(x / 3 + ph * 2) * 0.7);
      const u = (x - 27) / 22;
      for (let y = top; y <= 56; y++) {
        let c = u < 0.14 ? "#2e8a3c" : u < 0.3 ? "#3f9e44" : u < 0.75 ? "#236e34" : "#17522c";
        if (y < top + 2) c = "#9ad862";
        else if (noise(x, y) === 0) c = u < 0.5 ? "#2e8a3c" : "#236e34";
        dot(x, y, c);
      }
    }
    for (let i = 0; i < 6; i++) { const y = 54 - ((i * 9 + f * 24 / 48) % 24); dot(31 + (i * 7) % 16, y, "#9ad862"); }
    line(28, 21, 29, 55, "#ffffff", 2);
    line(48, 22, 47, 40, GL[4], 1);
    part(() => { ell(38, 18, 14.5, 3.5, GL); ell(38, 18, 12, 1.8, GL[1]); });
    rect(28, 59, 21, 2, GL[3]);
    // 粉の小袋
    part(() => {
      poly([[48, 40], [61, 43], [58, 62], [44, 59]], ["#7d9a4a", "#a8c466", "#d4e89a", "#eaf6c0", "#fbffe4"]);
      line(48, 43, 60, 46, "#6f8c3c", 1);
      for (let i = 0; i < 6; i++) dot(49 + i * 2, 41 + (i % 2) + i * 0.3, "#6f8c3c");
    });
    part(() => { poly([[47, 53], [50, 48], [56, 48], [55, 54], [51, 56]], GREEN); });
    line(48, 55, 55, 49, GREEN[4], 1);
    if (f % 24 < 12) spark(55, 13, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "#66c255");
    if ((f + 12) % 24 < 8) spark(58, 30, 2, "#66c255");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return aojiru_16bit;
},
function(){
const hibiscus_tea_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const GL = ["#6c92b8", "#93b9d8", "#bcdcf0", "#def0fb", "#ffffff"];
    const RUBY = ["#5a0820", "#8a0e2e", "#c0163c", "#e8304c", "#ff6a70"];
    part(() => {
      path([[44, 34], [55, 33], [59, 39], [57, 47], [50, 52], [42, 53]], GL[2], 5);
      path([[45, 32], [55, 31]], GL[4], 1);
    });
    part(() => {
      poly([[9, 29], [48, 29], [47, 45], [41, 55], [35, 58], [22, 58], [15, 55], [10, 45]], GL);
    });
    for (let y = 34; y <= 54; y++) {
      const hw = y < 44 ? 16.5 : 16.5 - (y - 44) * (y - 44) / 13;
      for (let x = Math.round(28.5 - hw); x <= Math.round(28.5 + hw); x++) {
        const u = (x - 28.5) / 17;
        let k = u < -0.62 ? 3 : u < 0.4 ? 2 : 1;
        const w = Math.sin(x / 3.2 + y / 4 - ph * 2) + Math.sin(x / 5 - y / 3 + ph);
        if (w > 1.2) k++; else if (w < -1.3) k--;
        dot(x, y, RUBY[k]);
      }
    }
    part(() => { ell(28.5, 30, 20, 4.5, GL); ell(28.5, 30.5, 17, 2.8, RUBY[2]); ell(24, 30, 8, 1.2, RUBY[4]); });
    line(13, 37, 15, 50, "#ffffff", 2);
    function flower(x, y, r, a) {
      part(() => {
        for (let k = 0; k < 5; k++) { const t = a + k * TAU / 5; ell(x + r * 0.65 * Math.cos(t), y + r * 0.55 * Math.sin(t), r * 0.62, r * 0.55, RUBY); }
        ell(x, y, r * 0.38, r * 0.34, "#5a0820");
        dot(x, y, YELLOW[3]);
      });
    }
    flower(22, 45 + Math.round(Math.sin(ph)), 5.5, 0.4 + 0.2 * Math.sin(ph));
    flower(35, 49 - Math.round(Math.sin(ph)), 4.5, 1.6);
    part(() => { ell(29, 61, 23, 2.6, WOOD); });
    flower(54, 57, 6, -0.5);
    part(() => poly([[46, 62], [50, 57], [53, 61]], GREEN));
    // 蜂蜜の匙
    part(() => { line(33, 12, 59, 5, SILVER[3], 3); line(36, 12, 59, 6, SILVER[1], 1); });
    part(() => { ell(27, 14, 9, 5.5, SILVER); ell(27, 13, 7, 3.6, GOLD[3]); ell(25, 12, 3, 1.4, GOLD[4]); });
    const t = f % 24;
    const len = t < 16 ? t : 16;
    part(() => {
      if (t < 16) {
        line(23, 17, 23, 17 + len * 0.55, GOLD[3], 2);
        ell(23, 18 + len * 0.7, 2.4, 3, GOLD);
      } else {
        const k = (t - 16) / 8;
        line(23, 17, 23, 26 - k * 8, GOLD[3], 2);
        if (t < 20) ell(23, 29 + (t - 16) * 0.6, 2.2, 2.6, GOLD);
      }
    });
    if (t >= 19) { glow(19, 29, GOLD[3]); glow(27, 29, GOLD[3]); glow(17, 27, GOLD[2]); glow(29, 27, GOLD[2]); }
    if (f % 24 < 12) spark(52, 20, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "#ff6a70");
    if ((f + 12) % 24 < 10) spark(9, 13, 2, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hibiscus_tea_16bit;
},
function(){
const music_box_ballerina_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const VELVET = ["#4a0d24", "#6e1532", "#942040", "#b8304c", "#d8586a"];
    // 開いた蓋と鏡
    part(() => { bev(10, 4, 48, 38, RED); });
    part(() => { bev(14, 8, 40, 30, GOLD); });
    part(() => { poly([[17, 11], [51, 11], [51, 35], [17, 35]], ["#86aed0", "#a0c6e4", "#bcdcf2", "#d4ecfa", "#f0fbff"]); });
    line(20, 26, 29, 14, "#ffffff", 2); line(23, 30, 27, 25, "#ffffff", 1); line(42, 32, 49, 23, "#ffffff", 1);
    // 箱の上面と前面
    part(() => { poly([[9, 42], [59, 42], [62, 50], [6, 50]], VELVET); });
    part(() => { bev(6, 50, 57, 13, RED); });
    path([[9, 53], [59, 53]], GOLD[3], 1); path([[9, 60], [59, 60]], GOLD[2], 1);
    part(() => { ell(34, 56, 4, 3.4, GOLD); dot(34, 56, K); dot(34, 57, K); });
    for (const x of [11, 57]) { ell(x, 56, 2, 2, GOLD); }
    part(() => { ell(34, 46, 9, 2.6, GOLD); });
    // 踊り子
    const c = Math.cos(ph * 2), s = Math.sin(ph * 2);
    const X = (x) => 34 + x;
    const DRESS = ["#9aa4cc", "#c6cee8", "#e6ebf8", "#ffffff", "#ffffff"];
    const SKIN = ["#b8735c", "#dc9a7c", "#f6c4a2", "#ffdcc0", "#fff0e0"];
    part(() => { line(X(0), 34, X(0), 45, SKIN[2], 2.4); ell(X(0), 45, 1.4, 1.8, PINK); });
    part(() => { path([[X(1), 33], [X(Math.round(8 * c)), 37 + s], [X(Math.round(3 * c)), 40]], SKIN[2], 2.4); });
    part(() => {
      const a = Math.round(10 * Math.abs(c) + 4 * Math.abs(s));
      path([[X(-2), 24], [X(-a * 0.8), 21], [X(-a * 0.5), 14]], SKIN[3], 2);
      path([[X(2), 24], [X(a * 0.8), 21], [X(a * 0.5), 14]], SKIN[2], 2);
    });
    part(() => {
      poly([[X(-2.6), 22], [X(2.6), 22], [X(2), 31], [X(-2), 31]], DRESS);
    });
    part(() => {
      ell(X(0), 32, 11, 4, DRESS);
      for (let k = 0; k < 8; k++) {
        const t = ph * 2 + k * TAU / 8;
        line(X(0), 31, X(10 * Math.cos(t)), 32 + 3 * Math.sin(t), DRESS[1], 1);
        if (Math.sin(t) > 0) dot(X(9 * Math.cos(t)), 33 + 3 * Math.sin(t), PINK[3]);
      }
    });
    part(() => { ell(X(0), 17, 4.6, 4.8, SKIN); });
    part(() => {
      ell(X(0), 14.5, 4.8, 3, BROWN); ell(X(-Math.round(2 * s)), 11.5, 2.6, 2.4, BROWN);
      if (c < -0.3) ell(X(0), 17, 4.6, 4.8, BROWN);
    });
    if (c >= -0.3) {
      const fc = Math.round(2 * s);
      if (c > 0.2 || s < 0) dot(X(fc - 2), 18, K);
      if (c > 0.2 || s > 0) dot(X(fc + 2), 18, K);
      dot(X(fc), 20, RED[3]); dot(X(fc - 3), 19, PINK[2]); dot(X(fc + 3), 19, PINK[2]);
    }
    dot(X(0), 12, GOLD[3]); dot(X(0), 27, PINK[2]);
    // 音符
    [[8, 0, "#d02c38"], [59, 16, "#2555a8"], [8, 32, "#8a3ab0"]].forEach(([x, o, col]) => {
      const t = (f + o) % 48;
      if (t > 40) return;
      const px = x + Math.round(2 * Math.sin(t * TAU / 16)), py = 40 - Math.round(t * 0.8);
      for (const [dx, dy] of [[0, 4], [1, 4], [0, 5], [1, 5], [-1, 5], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [4, 2], [3, 0]]) glow(px + dx - 1, py + dy, col);
      glow(px - 1, py + 4, "#ffffff");
    });
    if (f % 24 < 8) spark(48, 15, f % 24 < 3 ? 2 : 3, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return music_box_ballerina_16bit;
},
function(){
const flower_crown_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph);
    // リボン
    [[22, PINK, -1, 0], [28, BLUE, -0.4, 2], [44, PINK, 0.6, 4], [49, YELLOW, 1, 1]].forEach(([x, ramp, dir, o]) => {
      part(() => {
        let prev = [x, 40];
        for (let i = 1; i <= 8; i++) {
          const p = [x + dir * i * 0.8 + Math.sin(i * 0.8 - ph * 2 + o) * i * 0.34, 40 + i * 2.7];
          line(prev[0], prev[1], p[0], p[1], ramp[(i + o) % 3 === 0 ? 3 : 2], 4);
          line(prev[0] - 1, prev[1], p[0] - 1, p[1], ramp[4], 1);
          prev = p;
        }
      });
    });
    // 蔓の輪
    const ring = (a, dx = 0, dy = 0) => [34 + 22 * Math.cos(a) + dx, 27 + 14 * Math.sin(a) + dy];
    part(() => {
      for (let i = 0; i <= 80; i++) {
        const a = i * TAU / 80;
        const p = ring(a, Math.cos(a) * Math.sin(a * 9) * 1.6, Math.sin(a * 9) * 1.6);
        const q = ring(a, -Math.cos(a) * Math.sin(a * 9) * 1.6, -Math.sin(a * 9) * 1.6);
        line(p[0], p[1], p[0], p[1], GREEN[2], 3.6);
        line(q[0], q[1], q[0], q[1], GREEN[1], 3);
      }
    });
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + 0.22, p = ring(a), s = i % 2 ? 1 : -1;
      const w = Math.sin(ph * 2 + i);
      part(() => {
        const e = [p[0] + Math.cos(a + s * 0.5) * s * 8, p[1] + Math.sin(a + s * 0.5) * s * 7 + w];
        const m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2];
        poly([p, [m[0] - 2.5, m[1] + 1], e, [m[0] + 2.5, m[1] - 1]], GREEN);
        line(p[0], p[1], e[0], e[1], GREEN[4], 1);
      });
    }
    function flower(x, y, kind, a) {
      part(() => {
        if (kind === 0) {
          ell(x, y, 5.5, 5, WHITE);
          for (let k = 0; k < 10; k++) { const t = a + k * TAU / 10; line(x + 2 * Math.cos(t), y + 2 * Math.sin(t), x + 4.6 * Math.cos(t), y + 4.2 * Math.sin(t), k % 2 ? WHITE[1] : WHITE[4], 1); }
          ell(x, y, 1.5, 1.5, "#cfe89a");
        } else {
          const r = kind === 1 ? PINK : BLUE;
          for (let k = 0; k < 5; k++) { const t = a + k * TAU / 5; ell(x + 3.4 * Math.cos(t), y + 3.2 * Math.sin(t), 3, 2.8, r); }
          ell(x, y, 2, 2, YELLOW);
        }
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, p = ring(a);
      flower(p[0] + Math.round(Math.sin(ph + i)), p[1] + Math.round(0.7 * Math.sin(ph * 2 + i * 2)), [1, 0, 2][i % 3], i + 0.15 * sway);
    }
    if (f % 24 < 12) spark(34, 27, f % 24 < 4 || f % 24 > 8 ? 1 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) spark(59, 8, 2, "#ff8fb0");
    if ((f + 6) % 24 < 10) spark(8, 10, 2, "#66b8ee");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flower_crown_16bit;
},
function(){
const noh_mask_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const FACE = ["#a89a92", "#d2c4b4", "#ece0cc", "#f9f0de", "#fffaf0"];
    const HAIR = ["#100c14", "#1c1624", "#2a2236", "#423858", "#6c6288"];
    const t = Math.sin(ph);
    const dy = Math.round(t * 2.2);
    // 朱の結び紐
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 2 + s) * 2;
      part(() => {
        path([[34 + s * 19, 30 + dy * 0.5], [34 + s * 26, 33], [34 + s * 24 + w, 46], [34 + s * 27 + w, 60]], "#e8481e", 3);
        path([[34 + s * 26, 33], [34 + s * 29 + w * 0.5, 42], [34 + s * 28 + w, 49]], "#b83214", 2);
        ell(34 + s * 25, 33, 3, 3, ORANGE);
      });
    }
    const outline = [[21, 7], [28, 4], [40, 4], [47, 7], [53, 16], [55, 28], [53, 40], [48, 51], [41, 60], [34, 63], [27, 60], [20, 51], [15, 40], [13, 28], [15, 16]];
    part(() => {
      poly(outline, FACE[2]);
      ell(31, 30 - dy, 16, 24 - Math.abs(dy), FACE[3]);
      ell(28, 24 - dy * 2, 9, 10, FACE[4]);
    });
    path([[53, 26], [52, 40], [47, 51], [41, 59]], FACE[1], 2);
    // 面の傾きで移る影
    if (t > 0.25) {
      for (const x of [25, 43]) ell(x, 29 + dy, 6.5, 2, FACE[1]);
      path([[22, 55], [28, 60], [34, 62], [40, 60], [46, 55]], FACE[3], 1);
    } else if (t < -0.25) {
      path([[21, 52], [28, 59], [34, 61], [40, 59], [47, 52]], FACE[1], 2);
      for (const x of [21, 47]) ell(x, 40 + dy, 4, 2.4, "#f6c8b8");
    }
    // 髪
    part(() => {
      poly([[15, 17], [19, 9], [27, 4], [41, 4], [49, 9], [53, 17], [55, 29], [50, 20], [43, 13], [35, 11 + dy * 0.4], [34, 8], [33, 11 + dy * 0.4], [25, 13], [18, 20], [13, 29]], HAIR);
    });
    path([[34, 4], [34, 10]], FACE[1], 1);
    for (const s of [-1, 1]) {
      path([[34 + s * 4, 10 + dy * 0.4], [34 + s * 12, 14], [34 + s * 18, 24], [34 + s * 19, 40 + dy]], HAIR[1], 1);
      path([[34 + s * 5, 9], [34 + s * 13, 12], [34 + s * 17, 18]], HAIR[3], 1);
      // 高い位置のぼかし眉
      ell(34 + s * 9, 19 + dy, 4.5, 2, "#8d8090");
      ell(34 + s * 9, 18.6 + dy, 3.4, 1.3, HAIR[2]);
      // 目
      const ex = 34 + s * 9, ey = 29 + dy;
      path([[ex - 5, ey], [ex - 2, ey - 2], [ex + 2, ey - 2], [ex + 5, ey]], HAIR[1], 1);
      path([[ex - 4, ey + 1], [ex - 1, ey + 1], [ex + 4, ey]], "#ffffff", 1);
      rect(ex - 1, ey - 1, 3, 3, HAIR[0]);
      path([[ex - 4, ey + 2], [ex + 4, ey + 1]], FACE[1], 1);
    }
    path([[33, 32 + dy], [32, 39 + dy]], FACE[1], 1);
    path([[31, 40 + dy], [34, 41 + dy], [37, 40 + dy]], FACE[0], 1);
    dot(32, 37 + dy, "#ffffff");
    // 唇
    const corner = Math.round(-t * 1.8), my = 48 + dy;
    poly([[27, my + corner], [31, my - 2], [34, my - 1], [37, my - 2], [41, my + corner], [37, my + 4], [31, my + 4]], "#c8242c");
    path([[27, my + corner], [31, my + 1], [34, my + 1], [37, my + 1], [41, my + corner]], "#4a0c18", 1);
    path([[31, my + 3], [37, my + 3]], "#ff6a62", 1);
    if (f % 24 < 10) spark(8, 9, f % 24 < 3 || f % 24 > 6 ? 1 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) spark(60, 12, 2, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return noh_mask_16bit;
},
function(){
const mizuhiki_ornament_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const flap = Math.sin(ph);
    const WH = "#ffffff";
    function cord(p, main, hi) {
      path(p, main, 2);
      path(p.map(([x, y]) => [x, y - 1]), hi, 1);
    }
    function bez(a, b, c) {
      const out = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
      }
      return out;
    }
    const golds = [];
    // 翼
    function wing(s) {
      const cols = [[RED[2], RED[4]], [WH, WH], [GOLD[3], GOLD[4]], [RED[2], RED[4]], [WH, WH]];
      for (let k = 4; k >= 0; k--) {
        const tip = [34 + s * (28 - k * 3.2), 7 + k * 5.5 - flap * (5 - k * 0.7)];
        const p = bez([34, 34], [34 + s * (8 + k), 14 + k * 6 - flap * 2], tip);
        part(() => cord(p, cols[k][0], cols[k][1]));
        if (k === 2) golds.push(p);
      }
    }
    wing(-1); wing(1);
    // 尾
    [[26, 48], [34, 50], [42, 48]].forEach(([x, y], i) => part(() => cord(bez([34, 36], [x, 40], [x + (i - 1) * 6, y]), i === 1 ? GOLD[3] : RED[2], i === 1 ? GOLD[4] : RED[4])));
    // 胴と首
    part(() => { ell(34, 36, 7, 8, RED); });
    path(bez([29, 33], [34, 40], [39, 33]), WH, 1); path(bez([29, 37], [34, 44], [39, 37]), GOLD[3], 1);
    part(() => cord(bez([33, 32], [42, 24], [35, 13]), WH, WH));
    part(() => cord(bez([36, 32], [45, 23], [37, 13]), RED[2], RED[4]));
    part(() => { ell(35, 11, 4, 3.6, WHITE); ell(35, 9, 2.5, 1.6, RED[2]); });
    part(() => poly([[32, 10], [24, 14], [33, 14]], GOLD));
    dot(34, 11, K);
    // 白い台
    part(() => { poly([[14, 49], [54, 49], [58, 53], [10, 53]], WHITE); });
    part(() => { poly([[17, 54], [51, 54], [49, 63], [19, 63]], WHITE); });
    part(() => bev(10, 52, 49, 4, WHITE));
    path([[20, 61], [48, 61]], GOLD[3], 1);
    // 梅結び
    part(() => {
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; ell(34 + 5 * Math.cos(a), 55 + 4.6 * Math.sin(a), 3.2, 3, RED); }
    });
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; dot(34 + 5 * Math.cos(a), 55 + 4.6 * Math.sin(a), WH); }
    part(() => ell(34, 55, 2.4, 2.4, GOLD));
    // 金の紐に走る光
    golds.forEach((p) => {
      const i = Math.floor((f % 24) / 24 * 13);
      const q = p[i];
      spark(Math.round(q[0]), Math.round(q[1]) - 1, 2, "#ffc930");
    });
    if ((f + 8) % 24 < 8) spark(48, 52, 2, "#ffc930");
    if ((f + 16) % 24 < 8) spark(13, 46, 2, "#ff8a74");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return mizuhiki_ornament_16bit;
},
function(){
const bureau_desk_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const AMB = ["#4e230e", "#7c3b14", "#ab5a1c", "#d3812c", "#f3b255"];
    const o = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 34 ? 1 : f < 46 ? (46 - f) / 12 : 0;
    const lit = o > 0.7;
    // 脚
    part(() => {
      for (const s of [-1, 1]) poly([[34 + s * 24, 55], [34 + s * 18, 55], [34 + s * 22, 63], [34 + s * 25, 63]], AMB);
    });
    // 上部の箱
    part(() => poly([[13, 9], [55, 9], [61, 42], [7, 42]], AMB));
    part(() => bev(11, 6, 47, 5, AMB));
    rect(13, 13, 43, 27, "#3a1608");
    if (lit) { ell(34, 22, 17, 10, "#8a4a14"); ell(34, 19, 9, 6, "#c47a20"); }
    // 棚と小引き出し
    rect(13, 27, 43, 2, AMB[3]);
    for (const x of [24, 44]) rect(x, 13, 2, 14, AMB[2]);
    [[15, RED], [18, BLUE], [21, GREEN]].forEach(([x, r], i) => { rect(x, 16 + i, 3, 11 - i, r[2]); rect(x, 16 + i, 1, 11 - i, r[4]); rect(x, 19 + i, 3, 1, GOLD[3]); });
    part(() => { bev(47, 21, 7, 6, WHITE); line(48, 20, 52, 15, WHITE[3], 1); line(50, 20, 54, 16, BLUE[3], 1); });
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 14;
      part(() => bev(x, 30, 13, 9, AMB));
      ell(x + 6, 34, 1.4, 1.4, GOLD[3]);
    }
    // 小灯り
    part(() => { rect(33, 23, 3, 4, GOLD[2]); rect(30, 26, 9, 1, GOLD[3]); });
    part(() => poly([[31, 16], [38, 16], [41, 23], [28, 23]], lit ? YELLOW : ["#5a5248", "#736a5c", "#8c8272", "#a69c8a", "#c4baa4"]));
    // 斜めの蓋
    if (o < 0.6) {
      const k = o / 0.6, top = 13 + k * 26;
      part(() => {
        poly([[16 - k * 3, top], [52 + k * 3, top], [61, 42], [7, 42]], AMB);
        if (top < 34) {
          path([[18, top + 3], [50, top + 3], [55, 38], [13, 38], [18, top + 3]], AMB[1], 1);
          path([[19, top + 4], [49, top + 4]], AMB[4], 1);
          path([[20, 34], [33, top + 8]], AMB[3], 2);
          ell(34, top + 4, 2, 2, GOLD);
        }
        line(16 - k * 3, top, 52 + k * 3, top, AMB[4], 2);
      });
    } else {
      const k = (o - 0.6) / 0.4, bot = 40 + k * 9;
      part(() => {
        poly([[10, 39], [59, 39], [62, bot], [7, bot]], AMB);
        if (k > 0.5) {
          poly([[15, 41], [54, 41], [56, bot - 2], [13, bot - 2]], "#2f6e4a");
          poly([[24, 42], [36, 42], [36, bot - 3], [23, bot - 3]], "#fff6de");
          line(40, bot - 3, 48, 42, BLACK[2], 1);
        }
      });
      part(() => rect(7, bot + 1, 56, 2, AMB[3]));
    }
    // 下の引き出し
    if (o < 0.6) {
      part(() => bev(9, 42, 51, 14, AMB));
      part(() => bev(13, 45, 43, 8, AMB));
      for (const x of [23, 45]) { ell(x, 49, 2, 1.6, GOLD); }
      dot(34, 49, K);
    } else {
      part(() => bev(9, 52, 51, 5, AMB));
      ell(34, 54, 3, 1.2, GOLD[3]);
    }
    if (lit) {
      spark(34, 13, f % 4 < 2 ? 2 : 3, "#ffc930");
      glow(26, 20, "#ffe466"); glow(43, 20, "#ffe466"); glow(27, 24, "#ffc930"); glow(42, 24, "#ffc930");
    }
    if (f < 6) spark(59, 4, f < 2 || f > 3 ? 1 : 2, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 20) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bureau_desk_16bit;
},
function(){
const goemon_bath_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const IRON = ["#16141e", "#262433", "#3b3a50", "#5a5a74", "#9a9cb8"];
    // 石のかまど
    part(() => { poly([[12, 40], [56, 40], [61, 62], [7, 62]], STONE[1]); });
    const stones = [[14, 45, 6, 4], [13, 54, 6, 5], [23, 43, 6, 3.5], [34, 42, 7, 3], [45, 43, 6, 3.5], [54, 45, 6, 4], [55, 54, 6, 5], [12, 61, 5, 2.6], [56, 61, 5, 2.6], [21, 57, 4, 5], [47, 57, 4, 5]];
    for (const [x, y, rx, ry] of stones) part(() => ell(x, y, rx, ry, STONE, true));
    part(() => { ell(34, 55, 10, 9, "#1c0c10"); rect(24, 55, 21, 8, "#1c0c10"); });
    // 薪と火
    for (let i = 0; i < 5; i++) {
      const x = 27 + i * 3.5, h = 6 + (i === 2 ? 3 : i % 2 ? 1 : 0) + Math.round(2.5 * Math.sin(ph * 4 + i * 2.1));
      const w = Math.round(Math.sin(ph * 3 + i));
      poly([[x - 3, 60], [x + w, 59 - h - 2], [x + 3, 60]], "#e8481e");
      poly([[x - 2, 60], [x + w * 0.5, 61 - h], [x + 2, 60]], "#ff9f38");
      poly([[x - 1, 60], [x, 64 - h], [x + 1.5, 60]], "#ffe466");
    }
    part(() => { line(24, 62, 40, 59, WOOD[2], 3); line(30, 59, 45, 62, WOOD[1], 3); ell(24, 62, 1.6, 1.6, TAN); ell(45, 62, 1.6, 1.6, TAN); });
    // 鉄の湯桶
    part(() => {
      poly([[10, 20], [58, 20], [55, 34], [49, 41], [19, 41], [13, 34]], IRON);
    });
    path([[14, 26], [16, 33], [21, 38]], IRON[4], 2);
    path([[12, 27], [56, 27]], IRON[3], 2);
    for (let x = 17; x <= 51; x += 7) dot(x, 27, IRON[4]);
    part(() => {
      ell(34, 20, 26, 7.5, IRON);
      ell(34, 20.5, 22, 5.4, "#4a9ac8");
    });
    ell(34, 22, 19, 3.6, "#6cc0e4");
    for (let i = 0; i < 4; i++) { const x = 16 + i * 12 + Math.round(2 * Math.sin(ph * 2 + i)); line(x, 24 - (i % 3 === 0 ? 2 : 0), x + 3, 24 - (i % 3 === 0 ? 2 : 0), "#d6f4ff", 1); }
    // 浮かぶ底板
    const bob = Math.round(Math.sin(ph * 2));
    part(() => {
      ell(34, 21 + bob, 15, 4.6, WOOD[1]);
      ell(34, 19.5 + bob, 15, 4.4, TAN[2]);
    });
    for (const x of [27, 34, 41]) line(x, 16 + bob, x, 23 + bob, TAN[0], 1);
    line(23, 18 + bob, 30, 16 + bob, TAN[4], 1);
    part(() => { rect(25, 18 + bob, 19, 2, WOOD[2]); });
    steam(14, 17, 13, f, 2); steam(25, 15, 11, f, 9, 3); steam(40, 14, 11, f, 14, 3); steam(52, 17, 13, f, 6);
    for (let i = 0; i < 4; i++) { const t = (f + i * 12) % 24; if (t < 10) glow(30 + i * 3 + (i % 2), 52 - t, t < 5 ? "#ffe466" : "#ff9f38"); }
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return goemon_bath_16bit;
},
function(){
const magazine_rack_16bit = (() => {
  const W = 68, S = 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const TAU = Math.PI * 2, K = "#251728";
  let g = new Array(W * W).fill("");
  const fx = [], cache = {};

  const RED = ["#6e0f1e", "#a3162a", "#d02c38", "#ee4b45", "#ff8a74"];
  const PINK = ["#8e3560", "#c75386", "#ee7fa8", "#ffa9c4", "#ffd8e4"];
  const ORANGE = ["#8a3410", "#c25216", "#ee7a1e", "#ff9f38", "#ffcb74"];
  const YELLOW = ["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"];
  const GOLD = ["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"];
  const WOOD = ["#4a2418", "#72391f", "#9c5528", "#c47a38", "#e8a85a"];
  const BROWN = ["#3a1d1c", "#5c2f23", "#85472c", "#ad6a3c", "#d29560"];
  const TAN = ["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#ffebc6"];
  const GREEN = ["#123f32", "#1d6b3c", "#35984a", "#66c255", "#b2e57a"];
  const BLUE = ["#1c2f6b", "#2555a8", "#3484d4", "#5db4ee", "#b4e6ff"];
  const WHITE = ["#8d98ba", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#454d6c", "#6f7a9c", "#9fabc6", "#cdd7e8", "#f6fbff"];
  const STONE = ["#3f4352", "#5f6473", "#848996", "#a8acb4", "#cdd0d3"];
  const BLACK = ["#141018", "#241e2e", "#383046", "#534a68", "#817899"];

  function noise(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 7;
  }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < W; }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inb(x, y)) g[y * W + x] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(W - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * W + x] = c;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    each(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 楕円。色が配列なら左上光源の球面陰影、fur を指定すると毛並みのざらつき
  function ell(cx, cy, rx, ry, c, fur) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      let k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.22) / 1.22 * c.length);
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const band = [1, 2, 3, 4, 3, 2, 2, 2, 1, 0];
    each(x, y, x + w - 1, y + h - 1, (px) => r[band[Math.min(9, Math.floor((px - x) * 10 / w))]]);
  }
  // 面取りした箱
  function bev(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]); rect(x, y, 1, h, r[3]);
    rect(x, y + h - 2, w, 2, r[1]); rect(x + w - 2, y + 1, 2, h - 1, r[1]);
  }
  // 多角形。色が配列なら左上が明るいグラデーション
  function poly(p, c, fur) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]);
      b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    each(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      const t = ((x - a) / (e - a + 1)) * 0.55 + ((y - b) / (f - b + 1)) * 0.45;
      let k = t < 0.14 ? 4 : t < 0.34 ? 3 : t < 0.68 ? 2 : t < 0.86 ? 1 : 0;
      if (fur) { const n = noise(x, y); if (n === 0) k--; if (n === 1) k++; }
      return c[Math.max(0, Math.min(4, k))];
    });
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * (w > 1 ? 2 : 1)));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else each(x - r, y - r, x + r, y + r, (px, py) => (px - x) * (px - x) + (py - y) * (py - y) <= r * r ? c : null);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに濃いアウトラインを付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(W * W).fill("");
    fn();
    const layer = g;
    g = base;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (layer[i]) g[i] = layer[i];
      else if ((x > 0 && layer[i - 1]) || (x < W - 1 && layer[i + 1]) || (y > 0 && layer[i - W]) || (y < W - 1 && layer[i + W])) g[i] = K;
    }
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function glow(x, y, c) { fx.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffc930", core = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
    glow(x, y, core);
    if (r > 1) { glow(x - 1, y - 1, c); glow(x + 1, y + 1, c); glow(x + 1, y - 1, c); glow(x - 1, y + 1, c); }
  }
  // 立ちのぼる湯気
  function steam(x, y, len, f, seed, amp = 2) {
    for (let i = 0; i < len; i++) {
      const m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 10) continue;
      const px = x + Math.round(amp * Math.sin((i - f + seed) * TAU / 16)), py = y - i;
      const thick = m > 1 && m < 9;
      glow(px, py, "#ffffff");
      glow(px + 1, py, thick ? "#e4eaf7" : "#8f9bc0");
      if (thick) { glow(px - 1, py, "#8f9bc0"); glow(px + 2, py, "#8f9bc0"); }
    }
  }
  function flush() {
    const d = img.data, P = (S - W) / 2;
    d.fill(0);
    function put(x, y, c) {
      x += P; y += P;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
      let p = cache[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = cache[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = (y * S + x) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    const at = (x, y) => inb(x, y) ? g[y * W + x] : "";
    for (let y = -1; y <= W; y++) for (let x = -1; x <= W; x++) {
      const c = at(x, y);
      if (c) put(x, y, c);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, K);
    }
    for (const q of fx) put(q[0], q[1], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const PLY = ["#6e431f", "#9c6730", "#c99048", "#e8b566", "#ffdc98"];
    const up = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    // 奥の板
    part(() => { poly([[5, 19], [11, 16], [36, 53], [32, 58]], PLY); poly([[63, 19], [57, 16], [32, 53], [36, 58]], PLY); });
    function mag(x, y, w, h, a, ramp, art) {
      const P = (dx, dy) => rot(x + dx, y + dy, x + w / 2, y + h, a);
      part(() => {
        poly([P(0, 0), P(w, 0), P(w, h), P(0, h)], ramp);
        path([P(1, 1), P(1, h - 1)], ramp[4], 1);
        path([P(3, 4), P(w - 3, 4)], "#ffffff", 2);
        path([P(3, 8), P(w - 6, 8)], ramp[4], 1);
        const c = P(w / 2, 16);
        ell(c[0], c[1], 4, 4.5, art);
      });
    }
    mag(12, 14, 14, 36, -0.22, BLUE, YELLOW);
    mag(22, 10, 15, 40, -0.08, GREEN, PINK);
    // 新聞筒
    part(() => {
      poly([[46, 10], [55, 13], [44, 46], [36, 43]], ["#8a8674", "#b4b09c", "#dcd8c4", "#f0ecda", "#fffcee"]);
      for (let i = 0; i < 6; i++) line(46 - i * 1.6, 16 + i * 5, 51 - i * 1.6, 18 + i * 5, "#8a8674", 1);
    });
    part(() => { ell(50.5, 11.5, 5, 2.8, WHITE); ell(50.5, 11.5, 2.4, 1.2, "#8a8674"); });
    const lift = Math.round(up * 9);
    if (up < 1) mag(33, 17 - lift, 16, 35, 0.14 * (1 - up), RED, WHITE);
    else {
      const flip = (f - 16) / 18, k = Math.cos(((flip * 2) % 1) * Math.PI);
      part(() => {
        poly([[24, 9], [40, 12], [40, 39], [24, 36]], WHITE);
        poly([[56, 9], [40, 12], [40, 39], [56, 36]], WHITE);
      });
      path([[40, 12], [40, 39]], WHITE[0], 1);
      ell(32, 20, 5, 4, BLUE); rect(43, 17, 10, 6, ORANGE[3]);
      for (let i = 0; i < 4; i++) { line(27, 27 + i * 3, 37, 29 + i * 3, WHITE[0], 1); line(43, 29 + i * 3, 53, 27 + i * 3, WHITE[0], 1); }
      part(() => {
        const ex = 40 + 16 * k, lf = (1 - Math.abs(k)) * 6;
        poly([[40, 12], [ex, 9 - lf], [ex, 36 - lf], [40, 39]], k > 0 ? PINK : WHITE);
      });
    }
    // 手前のV字の合板
    part(() => {
      path([[6, 34], [10, 41], [18, 50], [27, 56], [34, 58], [41, 56], [50, 50], [58, 41], [62, 34]], PLY[2], 8);
    });
    path([[6, 31], [10, 39], [19, 47], [27, 53], [34, 55], [41, 53], [49, 47], [58, 39], [62, 31]], PLY[4], 1);
    path([[6, 39], [17, 52], [28, 60], [40, 60], [51, 52], [62, 39]], PLY[1], 1);
    path([[10, 42], [22, 52]], PLY[3], 1); path([[46, 55], [58, 43]], PLY[3], 1);
    part(() => { poly([[17, 58], [23, 60], [18, 63], [14, 63]], PLY); poly([[51, 58], [45, 60], [50, 63], [54, 63]], PLY); });
    if (f >= 16 && f < 34 && f % 6 < 3) { spark(14, 9, 2, "#ffc930"); spark(60, 22, 2, "#ffc930"); }
    if (f < 8) spark(61, 9, f < 3 || f > 5 ? 1 : 3, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return magazine_rack_16bit;
}
]);
