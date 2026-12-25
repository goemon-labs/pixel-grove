window.pixelBatch("4471-16bit",[
function(){
const polo_mallet_16bit = (() => {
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
    const HIT = 24;
    const keys = [[0, 0.12], [6, 0.1], [18, -0.44], [21, -0.44], [24, -0.1], [29, 0.44], [33, 0.44], [42, 0.12], [48, 0.12]];
    function angle(t) {
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [t0, a0] = keys[i - 1], [t1, a1] = keys[i];
        const k = (t - t0) / (t1 - t0);
        return a0 + (a1 - a0) * k * k * (3 - 2 * k);
      }
      return keys[0][1];
    }
    const a = angle(f);
    const vel = angle(Math.min(48, f + 1)) - angle(Math.max(0, f - 1));
    const bend = Math.max(-4, Math.min(4, -vel * 12));
    const O = [33, 8], L = 46;
    const at = (r, off) => [O[0] + Math.sin(a) * r + Math.cos(a) * off, O[1] + Math.cos(a) * r - Math.sin(a) * off];
    // 芝と土
    part(() => { rect(5, 61, 58, 3, GREEN[2]); });
    for (let x = 6; x < 62; x += 3) { dot(x, 60, GREEN[3]); dot(x + 1, 62, GREEN[4]); dot(x + 2, 63, GREEN[1]); }
    // 球
    let bx = 43, by = 57;
    if (f >= HIT && f < 34) { const t = f - HIT; bx = 43 + t * 2.4; by = 57 - t * 3.2 + t * t * 0.16; }
    else if (f >= 34 && f < 46) { bx = 43 + (46 - f) * 1.4; }
    if (!(f >= HIT + 6 && f < 34)) part(() => { ell(bx, by, 4, 4, WHITE); dot(bx + 1, by + 1, WHITE[1]); });
    // 柄
    const shaft = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; shaft.push(at(L * t, bend * t * t)); }
    part(() => { path(shaft, TAN[2], 2.4); path(shaft, TAN[3], 1); });
    for (let i = 3; i < 10; i += 2) dot(shaft[i][0], shaft[i][1], TAN[0]);
    // 握り
    part(() => { line(at(-3, 0)[0], at(-3, 0)[1], at(10, 0)[0], at(10, 0)[1], RED[2], 4); });
    for (let r = -1; r <= 9; r += 3) line(at(r, -1.5)[0], at(r, -1.5)[1], at(r + 1.5, 1.5)[0], at(r + 1.5, 1.5)[1], RED[0], 1);
    part(() => { path([at(-2, -1), at(1, -5), at(8, -5), at(10, -1)], BROWN[2], 1.6); });
    // 木の槌頭
    part(() => {
      poly([at(L - 5, bend - 10.5), at(L - 5, bend + 10.5), at(L + 5, bend + 10.5), at(L + 5, bend - 10.5)], WOOD);
    });
    line(at(L - 2, bend - 7)[0], at(L - 2, bend - 7)[1], at(L - 2, bend + 7)[0], at(L - 2, bend + 7)[1], WOOD[4], 1);
    for (const s of [-8, 8]) line(at(L - 4, bend + s)[0], at(L - 4, bend + s)[1], at(L + 4, bend + s)[0], at(L + 4, bend + s)[1], GOLD[3], 2);
    line(at(L + 2, bend - 6)[0], at(L + 2, bend - 6)[1], at(L + 2, bend + 6)[0], at(L + 2, bend + 6)[1], WOOD[1], 1);
    if (f >= HIT && f < 34) {
      const t = f - HIT;
      if (t < 4) spark(47, 54, 5 - t, "#ffc930");
      for (let i = 0; i < 9; i++) {
        const x = 40 + (i - 4) * t * 0.7, y = 59 - (5 + (i * 3) % 7) * t * 0.5 + t * t * 0.45;
        if (y < 61) { glow(x, y, BROWN[2]); glow(x + 1, y, BROWN[3]); if (i % 2) glow(x, y + 1, BROWN[1]); }
      }
    }
    if (f >= 21 && f < 28) for (let k = 1; k <= 3; k++) { const p = at(L - k * 4, -13 - k); glow(p[0], p[1], "#8fa0c8"); glow(p[0] - 2, p[1], "#8fa0c8"); }
  }

  return function(frame = 0) {
    const f = (((frame + 16) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return polo_mallet_16bit;
},
function(){
const swim_start_block_lane_16bit = (() => {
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
    // プールサイド
    part(() => { poly([[8, 19], [60, 19], [61, 26], [7, 26]], STONE); });
    for (let x = 14; x < 58; x += 9) line(x, 20, x - 1, 25, STONE[2], 1);
    part(() => { poly([[7, 27], [61, 27], [65, 62], [3, 62]], BLUE[2]); });
    for (let y = 28; y <= 61; y++) {
      const k = (y - 27) / 35, x0 = Math.round(7 - 4 * k), x1 = Math.round(61 + 4 * k);
      for (let x = x0; x <= x1; x++) {
        const w = Math.sin(x * 0.35 + y * 0.7 - ph * 2) + Math.sin(x * 0.22 - y * 0.55 + ph);
        let c = y < 33 ? BLUE[1] : BLUE[2];
        if (w > 1.25) c = BLUE[3];
        if (w > 1.75) c = BLUE[4];
        if (w < -1.4) c = BLUE[1];
        dot(x, y, c);
      }
    }
    // コースロープ
    for (const [a, b] of [[[17, 28], [8, 61]], [[50, 28], [59, 61]]]) {
      let n = 0;
      for (let t = 0; t < 1.01; t += 0.105, n++) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.round(Math.sin(ph * 2 + n * 0.9));
        part(() => ell(x, y, 1.8 + t * 1.2, 1.6 + t * 0.8, n % 2 ? WHITE : RED));
      }
    }
    // 飛び込み台
    part(() => { poly([[26, 14], [42, 14], [41, 28], [27, 28]], SILVER); });
    path([[29, 17], [29, 27]], SILVER[4], 1); path([[38, 17], [38, 27]], SILVER[1], 1);
    part(() => { poly([[23, 6], [45, 6], [48, 13], [20, 13]], SILVER); rect(20, 13, 29, 3, SILVER[1]); });
    for (let x = 26; x <= 42; x += 4) line(x, 8, x - 1, 11, SILVER[1], 1);
    line(24, 7, 43, 7, "#ffffff", 1);
    rect(31, 19, 7, 5, RED[2]); rect(32, 20, 5, 1, RED[4]);
    part(() => { path([[21, 18], [21, 22], [25, 23]], SILVER[3], 2); path([[47, 18], [47, 22], [43, 23]], SILVER[3], 2); });
    // 水しぶき
    const t = f - 8, cx = 34, cy = 49;
    if (t >= 0 && t < 30) {
      const k = t / 30;
      for (let i = 0; i < 3; i++) {
        const rr = k * 30 - i * 6;
        if (rr > 2 && rr < 23) for (let q = 0; q < 70; q++) { const a = q * TAU / 70; dot(cx + rr * Math.cos(a), cy + rr * 0.34 * Math.sin(a), i ? BLUE[4] : "#ffffff"); }
      }
      const h = Math.sin(Math.min(1, t / 20) * Math.PI);
      if (h > 0.05) {
        part(() => {
          for (const [dx, m] of [[-8, 0.55], [-4, 0.85], [0, 1.25], [4, 0.9], [8, 0.6]])
            poly([[cx + dx - 3.5, cy + 2], [cx + dx * (1 + k), cy - h * 17 * m], [cx + dx + 3.5, cy + 2]], ["#7cc8f0", "#a4dcfa", "#cdefff", "#eafaff", "#ffffff"]);
          ell(cx, cy + 1, 7 + h * 6, 2.5 + h, WHITE);
        });
      }
      for (let i = 0; i < 12; i++) {
        const vx = (i - 5.5) * 0.19, vy = 2 + ((i * 5) % 7) * 0.27;
        const u = t * 0.75, x = cx + vx * u * 1.7, y = cy - 4 - vy * u * 1.5 + u * u * 0.22;
        if (y < 56 && y > 14 && x > 8 && x < 58) { glow(x, y, "#ffffff"); glow(x + 1, y, "#b4e6ff"); glow(x, y + 1, "#b4e6ff"); glow(x + 1, y + 1, "#2555a8"); }
      }
    }
    if ((f + 4) % 24 < 8) spark(54, 10, 2, "#66b8ee");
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
return swim_start_block_lane_16bit;
},
function(){
const pole_vault_16bit = (() => {
  const W = 72, S = 76, N = 48;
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
    const MAT = ["#14286a", "#1e42a0", "#2e66d0", "#4c92ee", "#9cccff"];
    part(() => { rect(4, 64, 62, 3, ORANGE[1]); });
    line(5, 65, 66, 65, ORANGE[3], 1);
    // マット
    part(() => { poly([[30, 50], [60, 48], [66, 53], [36, 56]], MAT); });
    part(() => { poly([[30, 51], [36, 56], [36, 66], [30, 61]], MAT[1]); });
    part(() => { bev(36, 55, 30, 11, MAT); });
    for (const x of [46, 57]) line(x, 56, x, 64, MAT[0], 1);
    line(38, 61, 63, 61, "#ffffff", 1);
    // 支柱と横木
    const shake = f >= 28 && f < 33 ? (f % 2) : 0;
    part(() => { line(47, 9, 47, 50, SILVER[2], 2.4); rect(44, 49, 7, 3, SILVER[1]); });
    part(() => { line(47, 22 + shake, 36, 29 + shake, YELLOW[2], 2.2); });
    for (let k = 0; k < 4; k++) line(45 - k * 3, 23 + k * 2 + shake, 44 - k * 3, 24 + k * 2 + shake, RED[2], 2);
    part(() => { line(35, 16, 35, 58, SILVER[3], 2.6); rect(32, 57, 7, 3, SILVER[1]); });
    // 選手
    const keys = [
      [0, 15, 48, 0], [6, 20, 47, 0.15], [13, 27, 38, 1.3], [19, 32, 19, 2.6], [24, 42, 14, 1.6],
      [29, 52, 22, 0.4], [34, 50, 45, -1.2], [36, 50, 49, -1.5], [38, 50, 46, -1.4], [41, 50, 48, -1.3], [48, 15, 48, 0]
    ];
    let x = 15, y = 48, a = 0;
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const p = keys[i - 1], q = keys[i], k = (f - p[0]) / (q[0] - p[0]);
      x = p[1] + (q[1] - p[1]) * k; y = p[2] + (q[2] - p[2]) * k; a = p[3] + (q[3] - p[3]) * k;
      break;
    }
    const B = (dx, dy) => rot(x + dx, y + dy, x, y, a);
    const run = f < 8 ? Math.sin(f * Math.PI / 2) * 4 : 0;
    // 棒
    let pole;
    if (f < 8) pole = [[x - 7, y + 4], [x + 6, y - 1], [x + 22, y - 6 + f]];
    else if (f < 22) {
      const hand = B(3, -8), k = Math.sin((f - 8) / 14 * Math.PI);
      pole = [[31, 62], [(31 + hand[0]) / 2 - 12 * k, (62 + hand[1]) / 2 - 2], hand];
    } else if (f < 40) {
      const k = Math.min(1, (f - 22) / 12);
      pole = [[31, 62], [31 - 10 * k, 46], [31 - 22 * k, 30 + 31 * k]];
    } else {
      const k = (f - 40) / 8;
      pole = [[31 + (4 - 31) * k, 62 - 6 * k], [9 + 8 * k, 46 + 5 * k], [9 + 24 * k, 61 - 15 * k]];
    }
    const curve = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      curve.push([u * u * pole[0][0] + 2 * u * t * pole[1][0] + t * t * pole[2][0], u * u * pole[0][1] + 2 * u * t * pole[1][1] + t * t * pole[2][1]]);
    }
    part(() => path(curve, "#e8e2c8", 2));
    dot(curve[4][0], curve[4][1], RED[2]); dot(curve[5][0], curve[5][1], RED[2]);
    const SKIN = "#f2b890";
    part(() => {
      path([B(-1, 4), B(-3 - run * 0.5, 9), B(-4 - run, 14)], SKIN, 3);
    });
    part(() => {
      path([B(1, 4), B(3 + run * 0.5, 9), B(1 + run, 14)], SKIN, 3);
    });
    part(() => { const p = B(-4 - run, 14), q = B(1 + run, 14); ell(p[0], p[1], 2.2, 2, WHITE); ell(q[0], q[1], 2.2, 2, WHITE); });
    part(() => { poly([B(-3.5, -5), B(3.5, -5), B(3, 3), B(-3, 3)], RED[2]); line(B(-1, -4)[0], B(-1, -4)[1], B(-1, 2)[0], B(-1, 2)[1], RED[4], 1); });
    part(() => poly([B(-3.5, 2), B(3.5, 2), B(3.5, 6), B(-3.5, 6)], BLACK[2]));
    part(() => { const h = B(0, -10); ell(h[0], h[1], 4, 4, ["#b8735c", "#dc9a7c", "#f2b890", "#ffd8bc", "#fff0e0"]); });
    const h = B(0, -12), eye = B(2, -9);
    ell(h[0], h[1], 4, 2.4, BROWN); dot(eye[0], eye[1], K);
    part(() => path([B(2, -4), B(6, -5), B(f < 22 ? 4 : 8, f < 22 ? -8 : -1)], SKIN, 2.2));
    if (f >= 35 && f < 40) { const t = f - 35; for (const s of [-1, 1]) { spark(50 + s * (9 + t * 1.5), 49 - t, 2, "#5db4ee"); glow(50 + s * (13 + t), 52 - t * 2, "#2e66d0"); } }
    if (f >= 23 && f < 31) spark(58, 10, f < 25 || f > 28 ? 2 : 3, "#ffc930");
  }

  return function(frame = 0) {
    const f = (((frame + 17) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return pole_vault_16bit;
},
function(){
const punching_mitts_16bit = (() => {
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
    const DARK = ["#100c14", "#201a28", "#342c42", "#4e4462", "#847a9e"];
    function pop(t) { return t < 0 || t > 10 ? 0 : t < 3 ? t / 3 : t < 6 ? 1 : (10 - t) / 4; }
    const lk = pop(f % 24 - 2), rk = pop((f + 12) % 24 - 2);
    function mitt(s, ramp, other, k, hit) {
      const cx = 34 + s * (16 - k * 2), cy = 29 + Math.round(k * 3) + Math.round(Math.sin(ph * 2 + s));
      const z = 1 + k * 0.14;
      part(() => {
        poly([[cx - 6, cy + 12], [cx + 6, cy + 12], [cx + s * 3 + 6, 61], [cx + s * 3 - 6, 61]], other);
      });
      part(() => {
        poly([[cx + s * 3 - 7, 54], [cx + s * 3 + 7, 54], [cx + s * 3 + 7, 61], [cx + s * 3 - 7, 61]], ramp);
        line(cx + s * 3 - 5, 57, cx + s * 3 + 5, 57, WHITE[2], 1);
      });
      part(() => ell(cx - s * 10 * z, cy + 7, 4 * z, 7 * z, ramp));
      part(() => ell(cx, cy, 13 * z, 16 * z, ramp));
      for (let i = 0; i < 40; i++) {
        const a = i * TAU / 40;
        if (i % 2) dot(cx + 10.5 * z * Math.cos(a), cy + 13 * z * Math.sin(a), ramp[4]);
      }
      part(() => { ell(cx, cy - 2, 7 * z, 7.5 * z, WHITE); });
      ell(cx, cy - 2, 4.5 * z, 5 * z, RED[2]);
      ell(cx, cy - 2, 2.4 * z, 2.7 * z, "#ffffff");
      path([[cx - 9, cy - 8], [cx - 6, cy - 12], [cx - 2, cy - 13]], ramp[4], 2);
    }
    if (lk >= rk) { mitt(1, DARK, DARK, rk); mitt(-1, RED, DARK, lk); }
    else { mitt(-1, RED, DARK, lk); mitt(1, DARK, DARK, rk); }
    function impact(x, y, t) {
      if (t < 3 || t > 9) return;
      const r = 4 + (t - 3);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        for (let q = r; q < r + 4; q++) { glow(x + q * Math.cos(a), y + q * Math.sin(a), q < r + 2 ? "#ffc930" : "#f06a1e"); }
      }
      if (t < 6) spark(x, y, 5, "#ffc930");
    }
    impact(23, 14, f % 24);
    impact(45, 14, (f + 12) % 24);
  }

  return function(frame = 0) {
    const f = (((frame + 5) % N) + N) % N;
    g.fill("");
    fx.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return punching_mitts_16bit;
},
function(){
const dosojin_statue_16bit = (() => {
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
    const MOSS = ["#24482a", "#356b30", "#549238", "#82b842", "#bade68"];
    const ROCK = ["#4c4e58", "#6e7078", "#93959a", "#b6b7b6", "#d8d8d0"];
    // 台座
    part(() => { ell(31, 59, 25, 4.5, ROCK, true); });
    part(() => {
      poly([[9, 58], [8, 34], [11, 20], [18, 10], [28, 5], [38, 7], [46, 15], [51, 28], [52, 45], [50, 58]], ROCK, true);
    });
    part(() => {
      poly([[13, 54], [13, 30], [17, 19], [25, 13], [37, 13], [44, 21], [47, 32], [47, 54]], ["#5c5e68", "#74767e", "#8a8c92", "#a2a4a6", "#bcbdbc"], true);
    });
    // 寄り添う二体
    function figure(cx, hy, lean) {
      const R = ["#6a6c74", "#8c8e94", "#b0b1b2", "#cfcfc9", "#ecebe2"];
      part(() => { poly([[cx - 6, hy + 8], [cx + 6, hy + 8], [cx + 8, 54], [cx - 8, 54]], R); });
      part(() => ell(cx + lean, hy, 7.5, 7.5, R));
      const hx = cx + lean;
      path([[hx - 4, hy], [hx - 3, hy - 1], [hx - 1, hy]], K, 1);
      path([[hx + 1, hy], [hx + 3, hy - 1], [hx + 4, hy]], K, 1);
      path([[hx - 2, hy + 3], [hx, hy + 4], [hx + 2, hy + 3]], "#5a4a54", 1);
      dot(hx - 4, hy + 2, "#e8a0a0"); dot(hx + 4, hy + 2, "#e8a0a0");
      part(() => { poly([[cx - 6, hy + 7], [cx + 6, hy + 7], [cx + 5, hy + 15], [cx, hy + 18], [cx - 5, hy + 15]], RED); });
      path([[cx - 4, hy + 9], [cx + 4, hy + 9]], RED[4], 1);
      path([[cx - 4, 47], [cx, 44], [cx + 4, 47]], R[1], 2);
    }
    figure(22, 26, 1);
    figure(38, 25, -1);
    path([[29, 38], [31, 36]], ROCK[0], 2);
    // 烏帽子と髷
    part(() => ell(23, 18, 5, 2.8, ROCK));
    part(() => { ell(37, 17, 3.5, 3, ROCK); });
    // 苔
    for (const [x, y, rx, ry] of [[24, 7, 8, 3], [34, 8, 6, 2.6], [10, 36, 3, 6], [49, 41, 3, 8], [13, 55, 7, 3], [45, 56, 6, 3], [15, 19, 3, 3]]) ell(x, y, rx, ry, MOSS, true);
    // 風車
    part(() => { line(56, 62, 56, 27, WOOD[3], 2); });
    const spin = f * TAU / 4 / 12;
    part(() => {
      [RED, YELLOW, BLUE, GREEN].forEach((r, k) => {
        const a = spin + k * TAU / 4;
        poly([[56, 26], [56 + 9 * Math.cos(a), 26 + 9 * Math.sin(a)], [56 + 7.5 * Math.cos(a + 1.05), 26 + 7.5 * Math.sin(a + 1.05)]], r[2]);
        line(56, 26, 56 + 7.5 * Math.cos(a), 26 + 8 * Math.sin(a), r[4], 1);
      });
    });
    part(() => ell(56, 26, 2, 2, GOLD));
    // 草
    [[7, 0], [11, 1], [29, 2], [34, 3], [51, 4], [61, 5]].forEach(([x, i]) => {
      const w = Math.round(2 * Math.sin(ph * 2 + i * 1.3));
      part(() => {
        path([[x, 63], [x - 1, 58], [x - 3 + w, 54]], MOSS[2], 1.6);
        path([[x, 63], [x + 1, 57], [x + 1 + w, 51 + (i % 2) * 2]], MOSS[3], 1.6);
        path([[x + 1, 63], [x + 3, 59], [x + 4 + w, 56]], MOSS[1], 1.6);
      });
    });
    part(() => { ell(30, 61, 3.5, 2.5, WHITE); });
    ell(30, 61, 1.5, 1, YELLOW[2]);
    if ((f + 6) % 24 < 8) spark(56, 8, 2, "#ffc930");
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
return dosojin_statue_16bit;
},
function(){
const moving_walkway_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const silver = ["#6d7896", "#a9b4cc", "#d6deee", "#ffffff"];
    const at = (u, v) => [6 + 38 * u + 20 * v, 42 - 24 * u + 20 * v];
    put(P(...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 1)), "#59607e");
    for (let y = 10; y < 66; y++) for (let x = 6; x < 66; x++) {
      const u = (20 * (x - 6) - 20 * (y - 42)) / 1240, v = (24 * (x - 6) + 38 * (y - 42)) / 1240;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      let c;
      if (v < 0.13 || v > 0.87) c = v < 0.05 || (v > 0.87 && v < 0.93) ? "#fff08a" : "#f2b51f";
      else if (u < 0.09 || u > 0.91) c = (x + y) % 3 === 0 ? "#8d99b6" : "#cfd8ea";
      else {
        const p = (((u * 9 - t / 10) % 1) + 1) % 1;
        c = p < 0.34 ? "#3a3f5a" : p < 0.56 ? "#a5aeca" : "#6b7393";
      }
      dot(x, y, c);
    }
    put(P(...at(0, 1), ...at(1, 1), 64, 43, 26, 67), silver);
    put(P(...at(0, 0), ...at(0, 1), 26, 67, 6, 47), ["#4b536f", "#6d7896", "#a9b4cc", "#d6deee"]);
    for (const v of [0.02, 0.98]) {
      const a = at(0.02, v), b = at(0.98, v);
      for (const u of [0.04, 0.5, 0.96]) {
        const p = at(u, v);
        put(R(Math.round(p[0]) - 1, Math.round(p[1]) - 10, 3, 11), silver, "v");
      }
      put(L(a[0], a[1] - 11, b[0], b[1] - 11, 4.4), ["#141019", "#2e2b3f", "#4b4a66", "#6f7090"]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = (t % 10) * 1.0; k < len; k += 10) {
        const q = k / len;
        line(a[0] + (b[0] - a[0]) * q, a[1] - 12 + (b[1] - a[1]) * q, a[0] + (b[0] - a[0]) * q + 2, a[1] - 13.3 + (b[1] - a[1]) * q, "#b9bddc");
      }
    }
    outer();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return moving_walkway_16bit;
},
function(){
const car_wash_machine_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const blue = ["#20509c", "#2f7ad8", "#5aa8f5", "#b9e3ff"];
    put(R(7, 59, 58, 7, 2), ["#4a5070", "#737b9c", "#9aa2c0", "#c8cee0"]);
    put(R(8, 14, 10, 46, 1), blue, "v");
    put(R(54, 14, 10, 46, 1), blue, "v");
    put(R(7, 7, 58, 12, 4), blue);
    for (let i = 0; i < 5; i++) {
      const on = (Math.floor(t / 5) + i) % 3 === 0;
      put(E(21 + i * 7.5, 13, 2, 2), on ? "#fff27a" : "#e8892a");
    }
    const cx = 36 + Math.round(3 * Math.sin(TAU * t / 60));
    const red = ["#99142c", "#e32f3c", "#ff6a5c", "#ffc2ae"];
    put(P(cx - 11, 44, cx - 7, 32, cx + 7, 32, cx + 13, 44), red);
    put(P(cx - 8, 42, cx - 5, 35, cx - 1, 35, cx - 1, 42), ["#3b79b0", "#7cc9ee", "#b8ecff", "#ffffff"]);
    put(P(cx + 2, 42, cx + 2, 35, cx + 6, 35, cx + 9, 42), ["#3b79b0", "#7cc9ee", "#b8ecff", "#ffffff"]);
    put(R(cx - 17, 42, 35, 12, 5), red);
    box(cx + 14, 45, 3, 3, "#fff6a0");
    box(cx - 16, 45, 2, 3, "#ffb14a");
    box(cx - 2, 46, 4, 1, "#ffc2ae");
    for (const side of [-1, 1]) {
      const bx = 36 + side * 18 - side * Math.round(Math.abs(Math.sin(TAU * t / 30)) * 2);
      const m = mk(bx - 8, 20, bx + 8, 56, (x, y) => {
        const w = 4.5 + ((y + Math.floor(t / 2) * 2) % 4 < 2 ? 1.2 : 0);
        return y >= 21 && y <= 55 && Math.abs(x - bx) <= w;
      });
      put(m, "#35c9c0");
      for (let y = 21; y <= 55; y++) for (let x = bx - 7; x <= bx + 7; x++) {
        if (!m[y * S + x]) continue;
        const k = (((y + side * (x - bx) - t * 2 * 1) % 10) + 10) % 10;
        const shade = x - bx > 3 ? 0 : x - bx < -2 ? 2 : 1;
        dot(x, y, k < 5 ? ["#177f8c", "#35c9c0", "#9af3e2"][shade] : ["#c4761c", "#ffc22e", "#fff08a"][shade]);
      }
      put(R(bx - 2, 19, 5, 3), "#c8cee0");
    }
    for (const wx of [cx - 9, cx + 10]) {
      put(E(wx, 55, 5, 5), ["#16121f", "#332d45", "#554e6c", "#80799a"], "ball");
      put(E(wx, 55, 2, 2), "#d6deee");
      dot(wx + Math.round(Math.cos(t * TAU / 12)), 55 + Math.round(Math.sin(t * TAU / 12)), "#59607e");
    }
    outer();
    for (let i = 0; i < 11; i++) {
      const p = ((t + i * 11) % 30) / 30;
      const side = i % 2 ? 1 : -1;
      const x = 36 + side * (8 + rnd(i) * 8 + p * 6);
      const y = 28 + rnd(i + 20) * 24 - Math.sin(p * Math.PI) * 9;
      if (i % 3 === 0) { line(x, y, x, y + 2, "#48aef0"); dot(x, y, "#d8f4ff"); }
      else {
        const r = i % 3 === 1 ? 2.2 : 1.4;
        put(E(Math.round(x), Math.round(y), r, r), "#f4fdff", "flat", "#4b8fc4");
        dot(x + 1, y + 1, "#b5e2f8");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return car_wash_machine_16bit;
},
function(){
const glow_spin_top_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const ang = 0.13 * Math.sin(TAU * t / 30), ca = Math.cos(ang), sa = Math.sin(ang);
    const px = 36, py = 63;
    const local = (x, y) => [px + (x - px) * ca + (y - py) * sa, py - (x - px) * sa + (y - py) * ca];
    const shape = (fn) => mk(1, 1, 70, 70, (x, y) => { const q = local(x, y); return fn(q[0], q[1]); });
    const ell = (cx, cy, rx, ry) => shape((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
    const silver = ["#68718f", "#a9b4cc", "#dbe3f2", "#ffffff"];
    const hues = ["#ff4f62", "#ff9d2e", "#ffe84a", "#4fe06a", "#3fc4ff", "#a878ff"];
    put(shape((x, y) => y >= 45 && y <= 63 && Math.abs(x - 36) <= (63 - y) * 0.55 + 0.6), silver, "v");
    put(shape((x, y) => ((x - 36) / 27) ** 2 + ((y - 43) / 13) ** 2 <= 1), ["#3d79a8", "#6fb6d8", "#a8e4f2", "#ffffff"]);
    put(ell(36, 39, 27, 13), ["#62a9cf", "#b4e9f4", "#dffaff", "#ffffff"]);
    for (let y = 20; y < 62; y++) for (let x = 3; x < 69; x++) {
      const q = local(x, y), dx = (q[0] - 36) / 27, dy = (q[1] - 39) / 13;
      const r = Math.hypot(dx, dy);
      let ring = -1;
      if (r > 0.68 && r < 0.88) ring = 0; else if (r > 0.34 && r < 0.52) ring = 1;
      if (ring < 0) continue;
      const a = Math.atan2(dy, dx) / TAU;
      const k = Math.floor((a * 12 + (ring ? -t / 2.5 : t / 2.5)) + 120);
      const i = (k + Math.floor(t / 10)) % 6;
      dot(x, y, (k % 2 === 0) ? hues[i] : (ring ? "#ffffff" : hues[(i + 1) % 6]));
    }
    put(ell(36, 36, 8, 4.5), silver, "ball");
    put(shape((x, y) => y >= 13 && y <= 36 && Math.abs(x - 36) <= 2.2), silver, "v");
    put(ell(36, 12, 5, 4), ["#a81f4a", "#ec3f66", "#ff7f98", "#ffe0e6"], "ball");
    outer();
    for (let i = 0; i < 4; i++) {
      const base = t * TAU / 20 + i * TAU / 4;
      for (let k = 0; k < 7; k++) {
        const a = base - k * 0.07;
        const x = 36 + Math.cos(a) * 31, y = 41 + Math.sin(a) * 18;
        if (Math.abs(Math.sin(a)) > 0.35 || k < 3) dot(x, y, hues[(i + Math.floor(t / 5)) % 6]);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 7) % 20;
      if (p < 10) spark([13, 57, 52][i], [23, 20, 62][i], hues[(i * 2 + Math.floor(t / 6)) % 6], p > 2 && p < 7 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return glow_spin_top_16bit;
},
function(){
const bouncing_head_clown_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const sw = Math.sin(TAU * t / 30);
    const dx = Math.round(8 * sw);
    const dy = Math.round(1.4 * Math.cos(TAU * t / 15));
    const cx = 36 + dx, cy = 27 + dy;
    put(R(17, 55, 39, 11, 2), ["#1f4a96", "#2f73d0", "#58a4f0", "#bfe4ff"]);
    put(E(36, 56, 19, 3), ["#8a4a12", "#e0a020", "#ffd84a", "#fff6b0"]);
    for (const sx of [23, 36, 49]) { box(sx - 1, 61, 3, 1, "#ffe66a"); box(sx, 60, 1, 3, "#ffe66a"); }
    for (let i = 0; i < 5; i++) {
      const k = (i + 0.5) / 5;
      const x = Math.round(36 + dx * k * k), y = Math.round(54 + (cy + 14 - 54) * k);
      const ring = mk(x - 9, y - 4, x + 9, y + 4, (a, b) => {
        const o = ((a - x) / 8) ** 2 + ((b - y) / 2.4) ** 2;
        return o <= 1.15 && o >= 0.34;
      });
      put(ring, ["#68718f", "#b4bed6", "#e4eaf7", "#ffffff"], "v");
    }
    const hair = ["#b8451a", "#f47a24", "#ffa23c", "#ffd27a"];
    for (const d of [-1, 1]) {
      put(E(cx + d * 12, cy - 1, 5, 5), hair, "ball");
      put(E(cx + d * 13, cy + 4, 3.5, 3.5), hair, "ball");
    }
    put(E(cx, cy, 12, 11), ["#dfa587", "#ffe3c6", "#fff1de", "#ffffff"], "ball");
    const collar = ["#a87ac0", "#e8d8f8", "#ffffff", "#ffffff"];
    for (let i = -2; i <= 2; i++) put(E(cx + i * 4, cy + 11, 3, 2.3), i % 2 ? ["#c28a10", "#ffcc32", "#fff08a", "#ffffff"] : collar, "ball");
    const blink = t % 30 >= 27;
    for (const d of [-1, 1]) {
      line(cx + d * 3, cy - 5, cx + d * 7, cy - 5, "#3f8fe0");
      if (blink) box(cx + d * 5 - 1, cy - 1, 3, 1, K);
      else { box(cx + d * 5 - 1, cy - 3, 3, 4, K); dot(cx + d * 5 - 1, cy - 3, "#ffffff"); }
      box(cx + d * 8 - 1, cy + 3, 3, 2, "#ff8f8f");
    }
    line(cx - 6, cy + 5, cx - 3, cy + 8, "#c92338");
    line(cx - 3, cy + 8, cx + 3, cy + 8, "#c92338");
    line(cx + 3, cy + 8, cx + 6, cy + 5, "#c92338");
    box(cx - 2, cy + 7, 5, 1, "#ffffff");
    put(E(cx, cy + 2, 3.6, 3.4), ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"], "ball");
    const tip = cx + Math.round(4 * Math.sin(TAU * t / 30 - 1.1));
    put(P(cx - 11, cy - 9, tip, cy - 18, cx + 11, cy - 9), ["#1d7a68", "#2fbb8e", "#62e0ae", "#c8ffe4"]);
    for (const [a, b] of [[-4, -12], [3, -13], [0, -15]]) box(cx + a + Math.round((tip - cx) * (-b - 9) / 16), cy + b, 2, 2, "#fff6b0");
    put(R(cx - 12, cy - 10, 25, 3, 1), ["#a81f4a", "#ec3f66", "#ff7f98", "#ffe0e6"]);
    put(E(tip, cy - 18, 3, 3), ["#c28a10", "#ffcc32", "#fff08a", "#ffffff"], "ball");
    outer();
    if (Math.abs(sw) > 0.75) {
      const d = sw > 0 ? -1 : 1;
      
      for (let i = 0; i < 3; i++) line(cx + d * 21, cy - 5 + i * 6, cx + d * 24, cy - 5 + i * 6, "#7fa0d8");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return bouncing_head_clown_16bit;
},
function(){
const windup_marching_soldier_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const G = new Array(S * S);
  const TAU = Math.PI * 2;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) box(Math.round(x0 + (x1 - x0) * k / n - o), Math.round(y0 + (y1 - y0) * k / n - o), w, w, c);
  }
  function mk(x0, y0, x1, y1, test) {
    const m = new Uint8Array(S * S);
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++)
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++)
        if (test(x, y)) m[y * S + x] = 1;
    return m;
  }
  function E(cx, cy, rx, ry) {
    return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.04);
  }
  function R(x, y, w, h, r = 0) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0);
      const dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    });
  }
  function P(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return mk(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const px = x + 0.013, py = y + 0.021;
      let inside = false;
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
        if ((ys[i] > py) !== (ys[j] > py) && px < (xs[j] - xs[i]) * (py - ys[i]) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
      }
      return inside;
    });
  }
  function L(x0, y0, x1, y1, w) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1;
    return mk(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / len));
      return Math.hypot(x - x0 - vx * u, y - y0 - vy * u) <= w / 2;
    });
  }
  function put(m, ramp, mode, edge = K) {
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < m.length; i++) if (m[i]) {
      const x = i % S, y = (i / S) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x] === 1;
    if (edge) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++)
      if (!has(x, y) && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) dot(x, y, edge);
    const w = c - a || 1, h = d - b || 1;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!has(x, y)) continue;
      let col = ramp;
      if (typeof ramp !== "string") {
        if (mode === "ball") {
          const nx = (x - a - w / 2) / (w / 2 + 0.5), ny = (y - b - h / 2) / (h / 2 + 0.5);
          const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          col = l > 0.9 ? ramp[3] : l > 0.55 ? ramp[2] : l > 0.04 ? ramp[1] : ramp[0];
        } else if (mode === "v" || mode === "h") {
          const u = mode === "v" ? (x - a) / w : (y - b) / h;
          col = u < 0.1 ? ramp[1] : u < 0.24 ? ramp[3] : u < 0.46 ? ramp[2] : u < 0.74 ? ramp[1] : ramp[0];
        } else if (mode === "flat") {
          col = ramp[1];
        } else {
          if (!has(x + 1, y) || !has(x, y + 1) || !has(x + 2, y) || !has(x, y + 2)) col = ramp[0];
          else if (!has(x - 1, y) || !has(x, y - 1)) col = ramp[3];
          else if (!has(x - 3, y) || !has(x, y - 3) || !has(x - 2, y - 2)) col = ramp[2];
          else col = ramp[1];
        }
      }
      dot(x, y, col);
    }
  }
  function outer() {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) G[i] = K;
    }
  }
  function spark(x, y, c, r = 1) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function rnd(n) { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
      const c = G[y * S + x];
      let e = x + 1;
      while (e < S && G[y * S + e] === c) e++;
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
      x = e;
    }
  }

  function paint(t) {
    const step = Math.sin(TAU * t / 20);
    const bob = Math.abs(step) > 0.7 ? -1 : 0;
    const blue = ["#1b3a85", "#2a5cc4", "#4c8ae8", "#a8d0ff"];
    const wood = ["#b9784a", "#eab27a", "#ffd9a8", "#fff0d8"];
    const gold = ["#a86a12", "#f0b428", "#ffdf5a", "#fff8c0"];
    const kw = Math.abs(Math.cos(TAU * t / 15));
    put(R(46, 37 + bob, 10, 4), gold, "h");
    for (const d of [-1, 1]) {
      const ry = 2 + 4 * kw;
      put(E(58, 39 + bob + d * ry, 4.5, Math.max(1.5, ry)), gold, "ball");
      if (kw > 0.3) put(E(58, 39 + bob + d * Math.round(ry), 1.6, Math.max(1, ry - 2.4)), "#dee5f0", "flat", "#7a470c");
    }
    [[28, step], [39, -step]].forEach(([x, v]) => {
      const lift = Math.max(0, Math.round(v * 5));
      put(R(x, 49, 7, 12 - lift, 1), ["#9c9cb8", "#e4e4f2", "#ffffff", "#ffffff"], "v");
      put(R(x - 2, 59 - lift, 10, 6, 2), ["#141019", "#2e2b3f", "#4b4a66", "#9a9ac0"]);
    });
    put(P(26, 31 + bob, 46, 31 + bob, 48, 52 + bob, 24, 52 + bob), blue);
    box(27, 45 + bob, 19, 2, "#ffffff");
    for (const d of [-1, 1]) put(E(36 + d * 11, 32 + bob, 4, 2.6), gold, "ball");
    put(R(30, 7 + bob, 13, 15, 3), ["#141019", "#35304a", "#545074", "#9a9ac0"], "v");
    put(E(36, 7 + bob, 3, 2.4), ["#99142c", "#e32f3c", "#ff6a5c", "#ffd0c4"], "ball");
    box(31, 17 + bob, 11, 2, "#f0b428");
    put(E(36, 14 + bob, 2.4, 2.4), gold, "ball");
    put(R(28, 20 + bob, 17, 12, 4), wood);
    for (const x of [31, 39]) { box(x, 23 + bob, 2, 3, K); dot(x, 23 + bob, "#ffffff"); }
    for (const x of [29, 42]) box(x, 27 + bob, 2, 2, "#ff8170");
    line(32, 28 + bob, 36, 29 + bob, "#5a2e22");
    line(36, 29 + bob, 40, 28 + bob, "#5a2e22");
    put(R(25, 40 + bob, 23, 12, 2), ["#99142c", "#e32f3c", "#ff6a5c", "#ffc2ae"], "v");
    put(E(36, 40 + bob, 11.5, 3), ["#b8b0a0", "#f4eede", "#ffffff", "#ffffff"]);
    box(25, 51 + bob, 23, 1, "#f0b428");
    for (let x = 26; x < 48; x += 6) { line(x, 43 + bob, x + 3, 49 + bob, "#ffdf5a"); line(x + 3, 49 + bob, x + 6, 43 + bob, "#ffdf5a"); }
    [[-1, step], [1, -step]].forEach(([d, v]) => {
      const hx = 36 + d * 14, hy = 39 + bob - Math.round(v * 5);
      put(L(36 + d * 11, 33 + bob, hx, hy, 5), blue);
      put(E(hx, hy, 2.6, 2.6), wood, "ball");
      put(L(hx - d, hy, 36 + d * 4, 38 + bob - Math.max(0, Math.round(v * 5)), 1.8), wood, "flat");
    });
    outer();
    if (Math.abs(step) < 0.35) for (const d of [-1, 1]) line(36 + d * 4, 35, 36 + d * 6, 33, "#f0a020");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(null);
    paint(t);
    flush();
    return canvas;
  };
})();
return windup_marching_soldier_16bit;
}
]);
