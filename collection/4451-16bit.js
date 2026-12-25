window.pixelBatch("4451-16bit",[
function(){
const ushanka_hat_16bit = (() => {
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
    const FUR = ["#3b1c14", "#5e2f1c", "#874826", "#ab6634", "#d08c4c"];
    const CREAM = ["#7a5138", "#a87750", "#cfa274", "#ebc694", "#ffe4ba"];
    const flap = Math.sin(ph * 2);
    // 耳当て
    for (const s of [-1, 1]) {
      const hx = 34 + s * 17, a = -s * (0.12 + 0.24 * (flap + 1) / 2);
      const P = (x, y) => rot(hx + s * x, 33 + y, hx, 33, a);
      part(() => {
        poly([P(-7, -4), P(6, -3), P(8, 9), P(6, 19), P(1, 23), P(-4, 20), P(-7, 10)], FUR, true);
      });
      part(() => poly([P(-4, 1), P(3, 2), P(5, 10), P(3, 17), P(0, 19), P(-3, 16), P(-4, 9)], CREAM, true));
      const e = P(1, 23), sw = Math.round(2 * Math.sin(ph * 2 + s));
      path([e, [e[0] + sw * 0.5, e[1] + 4], [e[0] + sw, e[1] + 8]], TAN[1], 2);
      part(() => ell(e[0] + sw, e[1] + 8, 2, 2, TAN));
    }
    part(() => ell(34, 27, 21, 18, FUR, true));
    // 折り返しの毛皮
    part(() => {
      ell(34, 33, 20, 8, CREAM, true);
      rect(16, 33, 37, 6, CREAM[2]);
      for (let x = 16; x < 53; x++) for (let y = 33; y < 39; y++) {
        const n = noise(x, y);
        dot(x, y, CREAM[n === 0 ? 1 : n === 1 ? 4 : x < 30 ? 3 : 2]);
      }
      ell(34, 39, 18, 3, CREAM[1]);
    });
    path([[20, 29], [26, 26], [34, 25]], CREAM[4], 1);
    // てっぺんの結び目
    part(() => {
      ell(27, 9, 6, 3.5, TAN); ell(41, 9, 6, 3.5, TAN);
      ell(27, 9, 2.5, 1, BROWN[1]); ell(41, 9, 2.5, 1, BROWN[1]);
      path([[33, 11], [30, 15], [28, 17]], TAN[2], 2);
      path([[35, 11], [39, 15], [41, 16]], TAN[2], 2);
      ell(34, 10, 3, 3, TAN);
    });
    // 雪
    const flakes = [[7, 2], [15, 20], [24, 34], [46, 8], [56, 26], [61, 40], [10, 40], [52, 45], [34, 30]];
    flakes.forEach(([x, y0], i) => {
      const y = 3 + ((y0 + f) % 48) * 1.25;
      const px = x + Math.round(2 * Math.sin(ph * 2 + i));
      const py = Math.round(y);
      glow(px, py, "#ffffff");
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) glow(px + dx, py + dy, i % 3 ? "#8fb6ee" : "#c4dcff");
    });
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
return ushanka_hat_16bit;
},
function(){
const kappogi_apron_16bit = (() => {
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
    const sw = Math.sin(ph), s2 = Math.round(2 * sw);
    const CL = ["#8793b8", "#b9c3dc", "#dde4f2", "#f3f6fd", "#ffffff"];
    // 腰紐
    for (const s of [-1, 1]) {
      const w = Math.round(2 * Math.sin(ph * 2 + s));
      part(() => {
        path([[34 + s * 13, 40], [34 + s * 20, 46 + w], [34 + s * (22 + w * s * 0.5), 54 + w]], CL[2], 3);
        path([[34 + s * 13, 41], [34 + s * 16, 50 - w], [34 + s * 18 + s2, 57]], CL[1], 3);
      });
    }
    // 袖
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(8), 19], [X(16), 22], [X(25), 34], [X(28), 42], [X(19), 45], [X(12), 34], [X(8), 30]], CL);
        path([[X(15), 26], [X(20), 34], [X(21), 40]], CL[1], 1);
        path([[X(19), 29], [X(24), 37]], CL[4], 1);
      });
      part(() => {
        poly([[X(19), 43], [X(28), 40], [X(28), 44], [X(21), 47]], CL);
        for (let k = 0; k < 4; k++) dot(X(21 + k * 2), 44 - k * 0.7, CL[0]);
      });
    }
    // 身ごろ
    part(() => {
      poly([[25, 17], [30, 18], [34, 22], [38, 18], [43, 17], [46, 30], [48, 44], [51 + s2, 61], [42 + s2, 63], [34, 61], [26 - s2, 63], [17 + s2, 61], [20, 44], [22, 30]], CL);
      path([[28, 42], [26 + s2 * 0.5, 61]], CL[1], 1);
      path([[40, 42], [43 + s2, 61]], CL[1], 1);
      path([[34, 45], [34 + s2 * 0.5, 59]], CL[2], 1);
      path([[30, 18], [34, 22], [38, 18]], CL[0], 1);
      rect(21, 38, 27, 3, CL[1]); rect(21, 38, 27, 1, CL[4]);
    });
    part(() => { bev(26, 44, 16, 9, CL); path([[28, 46], [39, 46]], "#7fb0e8", 1); });
    // 三角巾
    part(() => {
      poly([[20, 13], [23, 6], [29, 3], [39, 3], [45, 6], [48, 13], [40, 11], [34, 10], [28, 11]], CL);
      path([[24, 9], [30, 6], [38, 6], [44, 9]], "#7fb0e8", 1);
    });
    part(() => { ell(47, 14, 2.5, 2.5, CL); path([[48, 15], [52 + s2 * 0.5, 19]], CL[2], 2); path([[47, 16], [47, 21 + s2 * 0.5]], CL[1], 2); });
    const tw = [[10, 13, 0], [57, 22, 16], [9, 53, 32], [58, 57, 8]];
    for (const [x, y, o] of tw) {
      const t = (f + o) % 24;
      if (t < 12) spark(x, y, t < 3 || t > 8 ? 1 : t < 5 || t > 6 ? 2 : 4, "#66b8ee");
    }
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
return kappogi_apron_16bit;
},
function(){
const leg_warmers_16bit = (() => {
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
    const GRY = ["#4d5068", "#75788f", "#9fa2b5", "#c4c6d6", "#e8e9f2"];
    function warmer(cx, bottom, hgt, lean, odd) {
      const n = 7, step = hgt / n, top = bottom - hgt;
      part(() => {
        for (let i = n - 1; i >= 0; i--) {
          const y = top + step * (i + 0.5), x = cx + lean * (1 - i / n);
          const bulge = (25 / Math.max(3, step) - 4) * 0.5;
          const w = (i === 0 || i === n - 1 ? 10 : 11.5) + Math.max(0, bulge);
          const r = (i + odd) % 2 ? GRY : PINK;
          ell(x, y, w, step * 0.5 + 1.6, r);
          for (let k = -8; k <= 8; k += 4) {
            line(x + k, y - step * 0.25, x + k + 1, y + 1, r[1], 1);
            dot(x + k + 1, y - step * 0.25, r[4]);
          }
        }
      });
      part(() => {
        ell(cx + lean, top + 1, 10.5, 4, PINK);
        ell(cx + lean, top + 1, 7.5, 2.2, "#5a2444");
        ell(cx + lean, top + 2, 5.5, 1.2, "#3a1830");
      });
      for (let i = 0; i < 9; i++) {
        const y = top + 4 + i * (hgt - 6) / 9, s = i % 2 ? 1 : -1;
        const wob = Math.round(Math.sin(ph * 3 + i * 2));
        const x = cx + lean * (1 - (y - top) / hgt) + s * 13.5;
        dot(x + wob * s * 0.5, y, i % 3 ? PINK[3] : GRY[3]);
      }
    }
    const sq = (1 - Math.cos(ph)) / 2;
    warmer(20, 60, 49 + Math.round(Math.sin(ph * 2)), Math.round(Math.sin(ph)), 0);
    warmer(48, 60, 49 - Math.round(sq * 18), Math.round(-2 * sq), 1);
    if (sq > 0.6) { spark(58, 12, 2, "#ff7fb0"); spark(38, 8, 1, "#ff7fb0"); }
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
return leg_warmers_16bit;
},
function(){
const kataminuki_candy_16bit = (() => {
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
    const CANDY = ["#c7627c", "#e58a9e", "#f8afbc", "#ffcbd2", "#ffe9ec"];
    part(() => {
      poly([[7, 17], [49, 12], [55, 52], [12, 59]], CANDY[1]);
    });
    part(() => {
      poly([[7, 14], [49, 9], [55, 48], [12, 55]], CANDY);
    });
    path([[10, 16], [47, 12]], CANDY[4], 1);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 17;
      star.push([30 + r * Math.cos(a), 33 + r * Math.sin(a)]);
    }
    star.push(star[0]);
    const out = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
    if (out > 0) {
      poly(star, "#a8486a");
      poly(star.map(([x, y]) => [x + 1, y + 1]), "#8a3456");
      part(() => {
        const m = star.map(([x, y]) => {
          const p = rot(x, y, 30, 33, out * 0.45);
          return [p[0] + out * 3, p[1] + out * 7];
        });
        poly(m, CANDY);
        path([m[9], m[0], m[1]], CANDY[4], 1);
      });
      if (f >= 34 && f < 44) { spark(13, 25, 2 + (f % 2), "#ff8fb0"); spark(48, 19, 3 - (f % 2), "#ffc930"); spark(50, 46, 2, "#ff8fb0"); }
    } else {
      path(star, "#b85674", 2);
      path(star, CANDY[1], 1);
    }
    const prog = Math.min(1, f / 30) * 10, seg = Math.min(9, Math.floor(prog)), t = prog - seg;
    const nx = star[seg][0] + (star[seg + 1][0] - star[seg][0]) * t;
    const ny = star[seg][1] + (star[seg + 1][1] - star[seg][1]) * t;
    for (let i = 0; i < seg && !out; i++) path([star[i], star[i + 1]], "#8a3456", 1);
    if (!out) path([star[seg], [nx, ny]], "#8a3456", 1);
    const back = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
    const lift = f < 30 ? Math.abs(Math.sin(f * Math.PI / 3)) * 2 : 0;
    const tx = nx + (48 - nx) * back, ty = ny + (30 - ny) * back - lift;
    part(() => {
      line(tx, ty, tx + 8, ty - 11, SILVER[3], 1.8);
      line(tx + 1, ty, tx + 8, ty - 10, SILVER[1], 1);
    });
    part(() => {
      line(tx + 7, ty - 10, tx + 10, ty - 14, RED[2], 4);
      ell(tx + 11, ty - 15, 4, 4, RED);
    });
    if (f < 30 && f % 4 < 2) { glow(nx - 3, ny - 1, "#ffffff"); glow(nx - 2, ny - 4, "#e5708f"); glow(nx + 3, ny + 2, "#e5708f"); }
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
return kataminuki_candy_16bit;
},
function(){
const karom_board_16bit = (() => {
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
    part(() => bev(5, 5, 58, 58, WOOD));
    for (let x = 7; x < 61; x += 9) { line(x, 7, x + 4, 7, WOOD[1], 1); line(x + 2, 60, x + 6, 60, WOOD[1], 1); }
    part(() => { bev(10, 10, 48, 48, TAN); });
    path([[16, 17], [52, 17]], WOOD[2], 1); path([[16, 51], [52, 51]], WOOD[2], 1);
    path([[17, 16], [17, 52]], WOOD[2], 1); path([[51, 16], [51, 52]], WOOD[2], 1);
    for (const [x, y] of [[17, 17], [51, 17], [17, 51], [51, 51]]) { ell(x, y, 2, 2, RED[3]); }
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44;
      dot(34 + 11 * Math.cos(a), 34 + 11 * Math.sin(a), RED[2]);
    }
    const holes = [[13, 13], [55, 13], [13, 55], [55, 55]];
    for (const [x, y] of holes) { ell(x, y, 5, 5, WOOD[0]); ell(x, y, 3.8, 3.8, BLACK[0]); }
    function disc(x, y, r, ramp) {
      part(() => {
        ell(x, y + 1, r, r, ramp[0]);
        ell(x, y, r, r, ramp);
        if (r > 2.5) ell(x, y, r - 2, r - 2, ramp[2]);
      });
    }
    const DARK = ["#141018", "#241e2e", "#3b3350", "#5a5074", "#9a90b4"];
    const scatter = Math.max(0, Math.min(1, (f - 13) / 17));
    const ease = 1 - (1 - scatter) * (1 - scatter);
    const men = [[34, 34, RED, 34, 45], [34, 27, WHITE, 55, 13], [40, 31, DARK, 45, 22], [40, 38, WHITE, 55, 55], [34, 41, DARK, 24, 47], [28, 38, WHITE, 13, 55], [28, 31, DARK, 13, 13]];
    men.forEach(([sx, sy, ramp, ex, ey], i) => {
      const sunk = (ex === 13 || ex === 55) && (ey === 13 || ey === 55);
      if (f < 38) {
        let r = 3.6;
        if (sunk && scatter > 0.85) r = 3.6 * (1 - scatter) / 0.15;
        if (r >= 1) disc(sx + (ex - sx) * ease, sy + (ey - sy) * ease, r, ramp);
      } else {
        const k = Math.min(1, (f - 37) / 8);
        if (sunk) disc(sx, sy - Math.round((1 - k) * 2), 1.2 + 2.4 * k, ramp);
        else disc(ex + (sx - ex) * k, ey + (sy - ey) * k, 3.6, ramp);
      }
    });
    let px = 34, py = 51;
    if (f >= 4 && f < 10) py = 51 + (f - 4) * 0.5;
    else if (f >= 10 && f < 14) py = 54 - (f - 9) * 3.6;
    else if (f >= 14 && f < 34) { const k = (f - 14) / 20; px = 34 + 9 * Math.sin(k * 2); py = 39.6 + 5 * k; }
    else if (f >= 34) { const k = Math.min(1, (f - 34) / 12); px = 34 + 9 * Math.sin(2) * (1 - k); py = 44.6 + 6.4 * k; }
    disc(px, py, 5, BLUE);
    if (f >= 13 && f < 19) { spark(34, 34, 7 - (f - 13), "#ffc930"); spark(23, 28, 2, "#ff9f38"); spark(46, 41, 2, "#ff9f38"); }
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
return karom_board_16bit;
},
function(){
const kamishibai_stage_16bit = (() => {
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
    // 自転車の後輪と荷台
    part(() => { ell(34, 54, 12.5, 12.5, BLACK[2]); });
    ell(34, 54, 10, 10, SILVER[3]);
    ell(34, 54, 8.5, 8.5, "#dee5f0");
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * TAU / 8 / 48; line(34, 54, 34 + 8.5 * Math.cos(a), 54 + 8.5 * Math.sin(a), SILVER[1], 1); }
    part(() => { ell(34, 54, 2.5, 2.5, GOLD); });
    part(() => { line(13, 52, 55, 52, SILVER[2], 2); line(19, 52, 33, 55, RED[2], 2.4); });
    // 荷台箱
    part(() => { bev(16, 41, 36, 11, BROWN); rect(18, 45, 32, 1, BROWN[1]); });
    part(() => { ell(34, 46, 2.5, 2.5, GOLD); });
    // 観音開きの扉
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(19), 9], [X(29), 5], [X(29), 39], [X(19), 40]], WOOD);
        path([[X(21), 12], [X(27), 10], [X(27), 34], [X(21), 36], [X(21), 12]], WOOD[1], 1);
        ell(X(22), 24, 1.2, 1.2, GOLD[3]);
      });
    }
    part(() => bev(14, 8, 41, 33, WOOD));
    part(() => { poly([[13, 9], [20, 4], [48, 4], [56, 9]], RED); });
    part(() => ell(34, 4, 3, 2, GOLD));
    rect(17, 11, 35, 27, BROWN[0]);
    function picture(k, dx) {
      const x0 = 18 + dx;
      const P = (x, y, c) => { if (x <= 62 && x >= 18) dot(x, y, c); };
      for (let y = 12; y <= 36; y++) for (let i = 0; i < 33; i++) {
        let c;
        if (k === 0) {
          c = y < 22 ? "#8fd4ff" : "#c4ebff";
          if ((i - 25) * (i - 25) + (y - 18) * (y - 18) <= 18) c = "#ff6a3c";
          const m = Math.abs(i - 12);
          if (y >= 19 + m) c = y < 23 + (i % 3) ? "#ffffff" : "#3f6fb0";
          if (y > 31 + ((i >> 2) % 2)) c = "#4fae4a";
        } else {
          c = y < 24 ? "#2c2f6e" : "#3d418c";
          if ((i - 8) * (i - 8) + (y - 19) * (y - 19) <= 30) c = "#ffe466";
          if (noise(i, y) === 3 && y < 26 && (i + y) % 4 === 0) c = "#ffffff";
          if (y > 30 - Math.round(2 * Math.sin(i / 6))) c = "#1f7a58";
          const bx = i - 22, by = y - 27;
          if (bx * bx / 30 + by * by / 18 <= 1 || (bx + 4) * (bx + 4) + (by + 5) * (by + 5) <= 9 || (Math.abs(bx + 3) <= 1 && by < -6 && by > -13) || (Math.abs(bx + 7) <= 1 && by < -6 && by > -12)) c = "#ffffff";
          if (bx === -5 && by === -5) c = "#d02c38";
        }
        if (i === 0 || i === 32 || y === 12 || y === 36) c = "#fff3d6";
        if (i === 32) c = "#8a5c3c";
        P(x0 + i, y, c);
      }
    }
    const cur = f < 24 ? 0 : 1, lt = f % 24;
    if (lt < 14) picture(cur, 0);
    else {
      const k = (lt - 13) / 11;
      picture(1 - cur, 0);
      picture(cur, Math.round(k * k * 44));
    }
    if (lt < 6) { spark(9, 46, lt < 2 || lt > 3 ? 1 : 3, "#ffc930"); spark(60, 46, 2, "#ff9f38"); }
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
return kamishibai_stage_16bit;
},
function(){
const yogurt_maker_16bit = (() => {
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
    const GLASS = ["#7da3c4", "#9fc4de", "#bfdcef", "#d8ecf8", "#ffffff"];
    // 透明蓋
    part(() => {
      ell(34, 22, 18, 17, GLASS[2]);
      rect(16, 22, 37, 17, GLASS[2]);
    });
    rect(17, 30, 2, 8, GLASS[1]); rect(49, 24, 3, 14, GLASS[1]);
    part(() => ell(34, 5, 6, 3, WHITE));
    const puff = Math.max(0, Math.sin(ph * 2));
    // 木の匙
    part(() => {
      line(40, 25, 46, 11, WOOD[3], 3);
      line(41, 25, 47, 12, WOOD[1], 1);
      ell(46, 11, 3, 4, WOOD);
    });
    // 瓶
    part(() => {
      cyl(23, 22, 22, 17, ["#9aa4c4", "#c9d1e6", "#e8edf8", "#ffffff", "#ffffff"]);
    });
    part(() => {
      ell(34, 21, 11, 4, GLASS);
      ell(34, 21, 9, 2.8, "#fff9ea");
      ell(32, 21 - puff, 4 + puff * 2, 1.4 + puff * 1.6, ["#e8dcc0", "#f5ecd6", "#fff9ea", "#ffffff", "#ffffff"]);
    });
    rect(23, 27, 22, 6, "#7fc4ee"); rect(27, 27, 4, 6, "#b4e6ff"); rect(41, 27, 4, 6, "#4d8fcc");
    ell(34, 30, 2.5, 2.5, WHITE);
    const b = (f % 16) / 16;
    if (b < 0.7) { const bx = f < 16 ? 37 : f < 32 ? 30 : 35; ell(bx, 21 - b * 2, 1 + b * 2, 1 + b, "#ffffff"); glow(bx - 1, Math.round(20 - b * 2), "#b8c2da"); }
    line(20, 12, 19, 26, GLASS[4], 2); line(23, 9, 26, 8, GLASS[4], 1); line(49, 16, 50, 22, GLASS[3], 1);
    // 本体
    part(() => {
      cyl(13, 38, 43, 20, WHITE);
      ell(34, 57, 21, 5, WHITE[1]);
      rect(13, 55, 43, 2, WHITE[1]);
    });
    part(() => { cyl(12, 36, 45, 5, SILVER); });
    part(() => { bev(24, 45, 21, 10, ["#2a2f48", "#3b4262", "#4d5578", "#6a739a", "#9aa4c4"]); });
    const on = f % 12 < 7;
    ell(30, 49, 2.6, 2.6, on ? "#ff9f38" : "#8a4a20");
    if (on) { glow(29, 48, "#fff2a0"); glow(30, 48, "#ffd045"); if (f % 12 > 1) spark(30, 49, 4, "#ffb040", "#ffe466"); }
    for (let k = 0; k < 3; k++) rect(36 + k * 3, 48, 2, 3, k <= Math.floor(f / 16) ? "#7ef0a0" : "#2a2f48");
    part(() => { rect(17, 62, 8, 2, BLACK[2]); rect(44, 62, 8, 2, BLACK[2]); });
    if (f % 24 < 12) spark(10, 17, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "#ffc930");
    if ((f + 12) % 24 < 12) spark(59, 30, 2, "#66b8ee");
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
return yogurt_maker_16bit;
},
function(){
const foot_warmer_16bit = (() => {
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
    const FLUF = ["#4a2a20", "#6e3f2a", "#96592f", "#bb7a42", "#dfa466"];
    const pulse = (Math.sin(ph * 2) + 1) / 2;
    part(() => {
      path([[57, 54], [63, 56], [62, 62], [50, 63]], BLACK[2], 2);
    });
    part(() => {
      ell(34, 34, 25, 10, FLUF, true);
      poly([[9, 34], [59, 34], [61, 54], [56, 61], [12, 61], [7, 54]], FLUF, true);
      ell(12, 55, 6, 7, FLUF, true); ell(56, 55, 6, 7, FLUF, true);
      ell(34, 33, 22, 7, ["#8a5230", "#a96a3a", "#c4854a", "#dfa466", "#f4c488"], true);
    });
    // 毛の縁
    for (let x = 10; x <= 58; x += 4) { dot(x, 40 + ((x >> 2) % 2), FLUF[4]); dot(x + 1, 59, FLUF[1]); }
    for (const cx of [21, 47]) {
      part(() => ell(cx, 49, 11.5, 9.5, TAN, true));
      part(() => {
        ell(cx, 49.5, 8.5, 6.8, "#5a2014");
        ell(cx, 50.5, 7.5, 5.4, "#b8421a");
        ell(cx, 51.5, 5.8 + pulse, 3.8 + pulse * 0.6, "#f57a1e");
        ell(cx, 52.5, 3.4 + pulse * 1.4, 2.2 + pulse, "#ffb030");
        ell(cx, 53.5, 1.6 + pulse * 1.6, 1 + pulse * 0.6, "#ffe466");
      });
    }
    part(() => ell(34, 40, 4, 2.6, WHITE));
    dot(33, 40, "#ff9f38"); dot(34, 40, "#ff9f38"); dot(35, 40, pulse > 0.5 ? "#ffe466" : "#c25216");
    // 温かい波線
    [[18, 0], [34, 5], [50, 10]].forEach(([x, o]) => {
      for (let i = 0; i < 19; i++) {
        const m = (i + o - f + 96) % 16;
        if (m > 11) continue;
        const px = x + Math.round(2.4 * Math.sin((i - f) * TAU / 12)), py = 25 - i;
        if (py < 4) continue;
        glow(px, py, "#ff9f38"); glow(px + 1, py, "#e85a20"); glow(px - 1, py, "#ffd070");
      }
    });
    steam(26, 23, 15, f, 3); steam(42, 23, 17, f, 11);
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
return foot_warmer_16bit;
},
function(){
const chocolate_fountain_16bit = (() => {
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
    const CHOC = ["#2e130e", "#4c2114", "#72351c", "#9b5128", "#d18a52"];
    function fall(y0, y1, w0, w1) {
      part(() => {
        for (let x = Math.round(34 - w1); x <= Math.round(34 + w1); x++) {
          const i = x - Math.round(34 - w1), lane = Math.floor(i / 4), in4 = i % 4, u = (x - 34) / w1;
          const end = y1 - (in4 === 0 || in4 === 3 ? 2 : 0) - (lane % 2) + Math.round(Math.sin(f * TAU / 16 + lane * 2));
          for (let y = y0; y <= end; y++) {
            if (Math.abs(x - 34) > w0 + (w1 - w0) * Math.sqrt((y - y0) / (y1 - y0))) continue;
            const m = (((y - f + lane * 5) % 16) + 16) % 16;
            let c = in4 === 0 ? 1 : in4 === 1 ? 3 : 2;
            if (u > 0.55) c--;
            if (in4 === 1 && m < 5) c = 4;
            if (in4 === 2 && m < 3) c = 3;
            dot(x, y, CHOC[Math.max(0, c)]);
          }
        }
      });
    }
    function tray(y, rx) {
      part(() => { ell(34, y + 1.5, rx, 3, SILVER[1]); ell(34, y, rx, 3, SILVER); });
      ell(34, y - 0.5, rx - 3, 1.6, CHOC[3]);
      line(34 - rx + 2, y + 2, 34 - rx + 7, y + 3, SILVER[4], 1);
    }
    // 台座の受け皿
    part(() => { poly([[12, 51], [56, 51], [50, 62], [18, 62]], SILVER); });
    part(() => { ell(34, 51, 23, 4.5, SILVER); ell(34, 51, 20, 3, CHOC[2]); });
    rect(31, 12, 7, 38, SILVER[2]);
    fall(42, 51, 14, 16);
    tray(40, 18);
    fall(30, 38, 9, 11);
    tray(27, 13);
    fall(15, 25, 4.5, 6.5);
    part(() => { ell(34, 13, 6, 3.5, CHOC); });
    part(() => ell(34, 8, 2.5, 3, SILVER));
    dot(32, 12, CHOC[4]); dot(33, 11, CHOC[4]);
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 8, t = ((f + i * 5) % 16) / 16;
      ell(x, 51 + (i % 2), 1 + t * 3, 0.6 + t, t < 0.5 ? CHOC[4] : CHOC[3]);
    }
    line(30, 57, 38, 57, SILVER[4], 1);
    // 串の苺
    for (const s of [-1, 1]) {
      const bob = Math.round(Math.sin(ph * 2 + s));
      const X = (x) => 34 + s * x;
      part(() => line(X(19), 34 + bob, X(29), 10 + bob, TAN[2], 2));
      part(() => {
        poly([[X(17), 28 + bob], [X(23), 25 + bob], [X(28), 29 + bob], [X(25), 36 + bob], [X(20), 40 + bob], [X(17), 35 + bob]], RED);
        if (s > 0) { poly([[X(16), 34 + bob], [X(20), 33 + bob], [X(25), 35 + bob], [X(21), 40 + bob]], CHOC); dot(X(19), 36 + bob, CHOC[4]); }
      });
      part(() => { poly([[X(19), 27 + bob], [X(23), 22 + bob], [X(25), 25 + bob], [X(29), 24 + bob], [X(27), 29 + bob]], GREEN); });
      dot(X(21), 30 + bob, YELLOW[3]); dot(X(24), 31 + bob, YELLOW[3]); dot(X(22), 33 + bob, YELLOW[3]); dot(X(19), 31 + bob, RED[4]);
    }
    if (f % 24 < 8) spark(21, 9, f % 24 < 3 ? 2 : 3, "#ffc930");
    if ((f + 12) % 24 < 8) spark(46, 16, 2, "#ffc930");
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
return chocolate_fountain_16bit;
},
function(){
const lemon_sour_16bit = (() => {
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
    part(() => {
      path([[45, 22], [57, 23], [60, 29], [60, 42], [56, 49], [45, 51]], GL[2], 6);
      path([[46, 21], [57, 22], [60, 28]], GL[4], 1);
      path([[60, 34], [60, 42], [56, 48]], GL[1], 1);
    });
    part(() => {
      cyl(9, 14, 40, 45, GL);
      ell(29, 58, 20, 5, GL[1]);
    });
    // 中の炭酸
    for (let y = 21; y <= 55; y++) for (let x = 13; x <= 44; x++) {
      const u = (x - 13) / 31;
      dot(x, y, u < 0.12 ? "#fdf6bc" : u < 0.3 ? "#fffbd8" : u < 0.82 ? "#f8ec9c" : "#e6d26a");
    }
    for (let x = 13; x <= 44; x++) { const w = Math.round(Math.sin(x / 4 + ph * 2) * 0.8); dot(x, 20 + w, "#ffffff"); dot(x, 21 + w, "#fffbd8"); }
    function slice(cx, cy, a) {
      part(() => { ell(cx, cy, 9, 9, YELLOW[2]); ell(cx, cy, 7.4, 7.4, "#fffbe0"); ell(cx, cy, 6, 6, "#ffe466"); });
      for (let k = 0; k < 6; k++) { const t = a + k * TAU / 6; line(cx, cy, cx + 6 * Math.cos(t), cy + 6 * Math.sin(t), "#fffbe0", 1); }
      ell(cx, cy, 1.3, 1.3, "#ffffff");
    }
    slice(23, 46, ph / 3);
    slice(36, 30, -ph / 3 + 0.5);
    function ice(cx, cy, s, a) {
      const p = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => rot(cx + x, cy + y, cx, cy, a));
      part(() => {
        poly(p, ["#8ec4e4", "#aed8f0", "#cdeafa", "#e6f6ff", "#ffffff"]);
        path([p[3], p[0], p[1]], "#ffffff", 1);
      });
    }
    ice(22, 27 + Math.round(Math.sin(ph)), 5.5, 0.25 + 0.3 * Math.sin(ph));
    ice(37, 45 + Math.round(Math.sin(ph + 2)), 5.5, -0.35 + 0.3 * Math.sin(ph + 2));
    for (let i = 0; i < 13; i++) {
      const x = 15 + (i * 11) % 29 + Math.round(Math.sin(ph * 4 + i));
      const y = 54 - ((i * 7 + f * (i % 2 ? 2 : 1) * 0.6875 * 1) % 33);
      const yy = 54 - ((i * 7 + f * (i % 2 ? 33 : 66) / 48) % 33);
      dot(x, yy, "#ffffff");
      if (i % 3 === 0) { dot(x + 1, yy, "#ffffff"); dot(x, yy + 1, "#d8c458"); dot(x + 1, yy + 1, "#ffffff"); }
    }
    line(11, 18, 11, 52, "#ffffff", 2);
    line(45, 26, 45, 50, GL[3], 1);
    part(() => { ell(29, 14, 21, 4.5, GL); ell(29, 14, 17.5, 2.6, GL[1]); ell(29, 15, 15, 1.6, "#fffbd8"); });
    part(() => { ell(42, 11, 8, 8, YELLOW); ell(42, 11, 6, 6, "#fff3a0"); });
    for (let k = 0; k < 6; k++) { const t = k * TAU / 6 + 0.3; line(42, 11, 42 + 5 * Math.cos(t), 11 + 5 * Math.sin(t), "#ffffff", 1); }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 24;
      if (t < 12) { const x = 17 + i * 6, y = 10 - Math.floor(t / 2); glow(x, y, "#5db4ee"); glow(x, y - 1, "#b4e6ff"); }
    }
    if (f % 24 < 10) spark(7, 10, f % 24 < 3 || f % 24 > 6 ? 1 : 3, "#ffc930");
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
return lemon_sour_16bit;
}
]);
