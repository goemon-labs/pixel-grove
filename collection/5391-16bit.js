window.pixelBatch("5391-16bit",[
function(){
const cotton_bow_16bit = (() => {
  // 綿打ちの弓と槌
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 4 && k < 9;
    const amp = hit ? (9 - k) * 0.7 * (k % 2 ? -1 : 1) : 0;
    const A = [8, 39], B = [56, 17];
    const bow = bez(A, [4, 13], [30, 2], B, 24);
    part(() => {
      path(bow, 2.6, 2, BRN.slice(1));
      for (let i = 9; i < 16; i++) ell(bow[i][0], bow[i][1], 2.6, 2.6, RED[i % 2 + 1], true);
      for (const i of [2, 22]) ell(bow[i][0], bow[i][1], 2.8, 2.8, GOLD[2], true);
    });
    const nx = 0.42, ny = 0.91;
    const str = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, d = Math.sin(u * Math.PI) * amp;
      str.push([A[0] + (B[0] - A[0]) * u + nx * d, A[1] + (B[1] - A[1]) * u + ny * d]);
    }
    part(() => { path(str, 0.6, 0.6, TAN[4]); }, BRN[0]);
    if (hit) {
      for (let i = 1; i < 24; i++) px(A[0] + (B[0] - A[0]) * i / 24 - nx * amp, A[1] + (B[1] - A[1]) * i / 24 - ny * amp, TAN[2]);
    }
    function fluff(x, y, r) {
      part(() => {
        ell(x, y, r, r * 0.85, WHT.slice(1));
        ell(x - r * 0.8, y + r * 0.35, r * 0.7, r * 0.6, WHT.slice(1));
        ell(x + r * 0.8, y + r * 0.3, r * 0.72, r * 0.62, WHT.slice(1));
        ell(x + r * 0.2, y - r * 0.55, r * 0.65, r * 0.55, WHT.slice(2));
      }, WHT[0]);
    }
    fluff(13, 55, 5.5);
    fluff(28, 52, 7);
    fluff(43, 55, 6);
    fluff(22, 57, 4.5);
    fluff(36, 57, 4.5);
    [[18, 0, 3.4], [34, 16, 3], [26, 32, 2.6], [47, 8, 2.4], [12, 24, 2], [40, 40, 2]].forEach(p => {
      const t = (f + p[1]) % 48 / 48;
      const x = p[0] + Math.sin(a * 2 + p[1]) * 3 + (t - 0.5) * 6, y = 49 - t * 30;
      fluff(x, y, p[2] * (1 - t * 0.4));
    });
    // 木槌
    const ang = k < 4 ? -0.75 + k * 0.04 : k < 6 ? 0 : -0.15 - (k - 6) * 0.1;
    const piv = [58, 52], head = [38, 28];
    const h = rot(head[0], head[1], piv[0], piv[1], -ang);
    part(() => { seg(piv[0], piv[1], h[0], h[1], 2, 1.8, TAN); });
    const dx = h[0] - piv[0], dy = h[1] - piv[1], L = Math.hypot(dx, dy);
    const ex = -dy / L, ey = dx / L;
    part(() => {
      seg(h[0] - ex * 6, h[1] - ey * 6, h[0] + ex * 6, h[1] + ey * 6, 4.4, 4.4, BRN.slice(1));
      for (const s of [-4, 4]) seg(h[0] + ex * s - dx / L * 4, h[1] + ey * s - dy / L * 4, h[0] + ex * s + dx / L * 4, h[1] + ey * s + dy / L * 4, 0.6, 0.6, GRY[2], true);
    });
    if (k >= 4 && k < 7) spark(32, 26, 7 - k, GOLD[3], GOLD[4]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cotton_bow_16bit;
},
function(){
const noh_actor_16bit = (() => {
  // 能面をかけた能楽師
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const X = Math.round(Math.sin(a) * 2.4), step = Math.sin(a * 2);
    const tilt = Math.round(Math.sin(a * 2 + 0.6) * 1.4);
    const R = ["#4a0c2c", "#781434", "#a82038", "#d03c40", "#ee6a50"];
    const G = ["#1c2448", "#283866", "#385488", "#5878a8", "#88a8c8"];
    // 足袋
    for (const [x, s] of [[26, step], [39, -step]]) {
      const dx = Math.round(s * 2);
      part(() => { ell(x + X + dx, 58, 4.4, 2.6, WHT.slice(1)); px(x + X + dx - 1, 59, GRY[2]); });
    }
    // 袴
    part(() => {
      poly([[21 + X, 40], [45 + X, 40], [50 + X, 56], [34 + X, 57], [33 + X, 52], [32 + X, 57], [16 + X, 56]], G);
      for (const x of [23, 28, 38, 43]) line(x + X, 43, x + X + (x < 33 ? -3 : 3), 55, G[0], true);
    });
    // 奥の袖
    part(() => {
      poly([[24 + X, 25], [13 + X, 29], [6 + X, 45], [19 + X, 48], [25 + X, 40]], R);
    });
    // 胴
    part(() => {
      poly([[23 + X, 25], [43 + X, 25], [46 + X, 46], [20 + X, 46]], R);
      poly([[27 + X, 25], [39 + X, 25], [33 + X, 35]], WHT[2], true);
      poly([[29 + X, 25], [37 + X, 25], [33 + X, 32]], G[2], true);
      rect(20 + X, 39, 27, 5, GOLD[2], true);
      for (let x = 22; x < 46; x += 6) { rect(x + X, 40, 2, 3, GOLD[4], true); rect(x + X + 3, 41, 1, 1, GOLD[0], true); }
    });
    function crest(x, y) {
      px(x, y, GOLD[4], true); px(x - 1, y, GOLD[3], true); px(x + 1, y, GOLD[3], true); px(x, y - 1, GOLD[3], true); px(x, y + 1, GOLD[3], true);
      px(x - 2, y - 2, GOLD[2], true); px(x + 2, y - 2, GOLD[2], true); px(x - 2, y + 2, GOLD[2], true); px(x + 2, y + 2, GOLD[2], true);
    }
    for (const [x, y] of [[12, 40], [18, 33], [25, 34], [42, 34], [25, 50], [41, 50]]) crest(x + X, y);
    // 手前の袖と扇
    const fy = Math.round(Math.sin(a) * 1.5);
    part(() => {
      poly([[41 + X, 25], [49 + X, 30 + fy], [54 + X, 34 + fy], [52 + X, 46 + fy], [42 + X, 44], [39 + X, 33]], R);
      crest(47 + X, 38 + fy);
    });
    part(() => {
      const cx = 52 + X, cy = 34 + fy;
      const p = [[cx, cy]];
      for (let i = 0; i <= 8; i++) {
        const q = -2.25 + i * 0.22 + Math.sin(a) * 0.1;
        p.push([cx + Math.cos(q) * 12, cy + Math.sin(q) * 14]);
      }
      poly(p, GOLD.slice(1));
      for (let i = 1; i < 9; i += 2) line(cx, cy, p[i + 1][0], p[i + 1][1], GOLD[1], true);
      ell(cx - 1, cy - 9, 2.8, 2.8, RED[2], true);
    }, BRN[0]);
    part(() => { ell(52 + X, 35 + fy, 2.4, 2.4, SKIN.slice(2)); });
    // 頭
    part(() => {
      ell(33 + X, 14, 11.5, 10.5, DRK);
      poly([[22 + X, 14], [25 + X, 28], [29 + X, 25], [37 + X, 25], [41 + X, 28], [44 + X, 14]], DRK.slice(0, 4));
      rect(30 + X, 4, 7, 3, DRK[1]);
      rect(29 + X, 7, 9, 1, RED[2]);
    });
    const M = ["#b89c88", "#dcc4ac", "#f4e4cc", "#fffaec"];
    const mx = 33 + X + Math.round(tilt * 0.4);
    part(() => {
      poly([[mx - 7, 11 + tilt * 0.5], [mx - 3, 9 + tilt * 0.5], [mx + 3, 9 + tilt * 0.5], [mx + 7, 11 + tilt * 0.5], [mx + 7, 20 + tilt * 0.5], [mx + 3, 25 + tilt * 0.6], [mx - 3, 25 + tilt * 0.6], [mx - 7, 20 + tilt * 0.5]], M.slice(1));
    });
    const y = 15 + tilt;
    for (const m of [-1, 1]) {
      rect(mx + m * 3 - 1, y - 4, 3, 1, "#605060");
      rect(mx + m * 3 - 1, y, 3, 1, K);
      if (tilt < 0) px(mx + m * 3 - m * 2, y + 1, K);
      if (tilt > 0) px(mx + m * 3 + m * 2, y - 1, K);
    }
    px(mx, y + 2, M[0]); px(mx, y + 3, M[0]);
    rect(mx - 2, y + 6, 5, 1, RED[1]);
    if (tilt < 0) { px(mx - 3, y + 5, RED[1]); px(mx + 3, y + 5, RED[1]); }
    else if (tilt > 0) { px(mx - 3, y + 7, RED[1]); px(mx + 3, y + 7, RED[1]); }
    else rect(mx - 1, y + 7, 3, 1, RED[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return noh_actor_16bit;
},
function(){
const window_cleaner_16bit = (() => {
  // 高層の窓拭き職人
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const p = 0.5 - 0.5 * Math.cos(a + 1.5);
    const bob = Math.round(Math.sin(a * 2) * 0.8);
    const sx = Math.round(28 + p * 24), sy = 20 + Math.round(Math.sin(a * 4) * 6);
    const SKY = ["#3c84d8", "#5cacf0", "#88ccfc", "#bce6ff"];
    part(() => { rect(9, 8, 49, 36, GRY.slice(2)); });
    part(() => {
      rect(12, 11, 43, 30, "#b4bac4");
      for (let i = 0; i < 90; i++) px(12 + (i * 17) % 43, 11 + (i * 11) % 30, i % 2 ? "#9ca2b0" : "#c8ccd4", true);
      area(12, 11, sx, 40, (x, y) => pick(SKY, (y - 9) / 34), true);
      for (const [x, y, r] of [[19, 17, 3], [23, 16, 4], [27, 18, 3], [43, 31, 3], [47, 30, 3.6]]) {
        area(x - r - 1, y - r, Math.min(sx, x + r + 1), y + r, (i, j) => Math.hypot((i - x) * 0.8, j - y) <= r && j <= y + 1 ? W : null, true);
      }
      for (let y = 11; y < 41; y++) {
        px(sx - 10 + Math.round((40 - y) * 0.4), y, sx - 10 + (40 - y) * 0.4 < sx ? "#e8f8ff" : null, true);
      }
    });
    rect(33, 11, 2, 30, GRY[3]); rect(33, 11, 1, 30, GRY[1]);
    // 命綱
    for (const x of [8, 59]) { line(x, 5, x, 48 + bob, TAN[1]); for (let y = 6; y < 48; y += 3) px(x, y + bob % 2, TAN[3]); }
    // 作業員
    const bx = sx - 13;
    part(() => {
      poly([[bx - 7, 37 + bob], [bx + 7, 37 + bob], [bx + 8, 52 + bob], [bx - 8, 52 + bob]], BLUE.slice(0, 4));
      line(bx, 39 + bob, bx, 49 + bob, BLUE[0], true);
      line(bx - 5, 38 + bob, bx - 3, 49 + bob, GOLD[2], true); line(bx + 5, 38 + bob, bx + 3, 49 + bob, GOLD[2], true);
    });
    part(() => { ell(bx, 32 + bob, 6, 6, SKIN.slice(1)); ell(bx - 5, 33 + bob, 1.6, 2, SKIN[2]); });
    px(bx + 1, 32 + bob, K); px(bx + 4, 32 + bob, K); px(bx + 1, 33 + bob, K); px(bx + 4, 33 + bob, K);
    px(bx - 1, 34 + bob, PINK[3]); rect(bx + 2, 35 + bob, 2, 1, "#8c3c3c");
    part(() => {
      ell(bx, 28 + bob, 7, 5, GOLD.slice(1)); area(bx - 8, 30 + bob, bx + 8, 36 + bob, () => "", true);
    });
    part(() => { rect(bx - 7, 29 + bob, 16, 2, GOLD[2]); });
    // 腕とへら
    part(() => {
      path([[bx + 5, 40 + bob], [sx + 6, 34 + bob * 0.5], [sx + 1, sy + 7]], 2.6, 2, BLUE.slice(1));
    });
    part(() => { seg(sx, sy + 2, sx + 1, sy + 7, 1.2, 1.2, GRY.slice(2)); });
    part(() => { rect(sx - 1, sy - 6, 3, 13, ORG.slice(1)); rect(sx + 2, sy - 7, 1, 15, DRK[1]); });
    part(() => { ell(sx + 1, sy + 7, 2.4, 2.2, WHT.slice(1)); });
    if (p > 0.15) {
      const u = f % 16;
      if (u < 8) spark(sx - 7, 25, 3 - Math.floor(u / 3), SKY[3], W);
      if (u >= 8) spark(sx - 13, 16, 3 - Math.floor((u - 8) / 3), SKY[3], W);
    }
    // ゴンドラ
    part(() => {
      rect(7, 48 + bob, 54, 3, GRY.slice(2));
      for (const x of [9, 21, 33, 45, 57]) rect(x, 50 + bob, 2, 6, GRY[3]);
      rect(7, 55 + bob, 54, 5, RED.slice(1));
      for (let x = 11; x < 58; x += 8) rect(x, 57 + bob, 4, 1, GOLD[3], true);
    });
    part(() => { poly([[47, 51 + bob], [56, 51 + bob], [54, 56 + bob], [49, 56 + bob]], GRN.slice(1)); });
    path([[48, 51 + bob], [51, 48 + bob], [55, 51 + bob]], 0.6, 0.6, GRY[4]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return window_cleaner_16bit;
},
function(){
const cooper_16bit = (() => {
  // 樽づくりの職人
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 5 && k < 8;
    const sq = hit ? 1 : 0;
    const bx = 43, top = 25 + (hit ? 1 : 0), bot = 58;
    const half = y => 12 + Math.sin((y - 25) / 33 * Math.PI) * (5 - sq);
    // 樽
    part(() => {
      area(bx - 20, top, bx + 20, bot, (x, y) => {
        const h = half(y), n = (x - bx) / h;
        if (Math.abs(n) > 1) return null;
        return pick(BRN.slice(1), 0.72 - n * 0.4 - n * n * 0.3);
      });
      for (let i = 0; i < 14; i++) {
        const q = i * TAU / 14 + f / N * TAU * 2 / 14 * 3;
        if (Math.cos(q) <= 0.05) continue;
        for (let y = top; y <= bot; y++) px(bx + Math.sin(q) * half(y), y, BRN[0], true);
      }
      for (const [y, th] of [[top + 3, 3], [36, 3], [50, 3], [bot - 3, 3]]) {
        area(bx - 20, y, bx + 20, y + th, (x, j) => {
          const n = (x - bx) / half(j), yy = j - Math.round((1 - n * n) * 1.4);
          return yy >= y - 1 && yy < y + th - 1 ? pick(GRY.slice(1), 0.75 - n * 0.45) : null;
        }, true);
      }
      for (let i = 0; i < 5; i++) {
        const q = i * TAU / 5 + f / N * TAU;
        if (Math.cos(q) > 0.3) { px(bx + Math.sin(q) * 15, 38, GRY[4], true); px(bx + Math.sin(q) * 15, 52, GRY[4], true); }
      }
    });
    part(() => { ell(bx, top, 12.5, 3.6, TAN.slice(1)); ell(bx, top + 0.5, 9.5, 2.2, BRN[1]); });
    // 打ち込み中の輪
    const hy = hit ? top + 1 : top - 1;
    part(() => {
      area(bx - 14, hy - 4, bx + 14, hy + 4, (x, y) => {
        const d = Math.hypot((x - bx) / 13.6, (y - hy) / 4);
        return d <= 1 && d > 0.74 && y >= hy - 1 ? pick(GRY.slice(2), 0.8 - (x - bx) / 26) : null;
      });
    });
    // 職人
    part(() => {
      seg(14, 45, 11, 56, 4, 3, DRK.slice(1));
      seg(21, 45, 24, 56, 4, 3, DRK.slice(1));
    });
    part(() => { ell(10, 58, 4.6, 2.6, BRN); ell(25, 58, 4.6, 2.6, BRN); });
    part(() => { poly([[10, 29], [23, 28], [27, 36], [24, 48], [10, 48], [8, 38]], WHT.slice(1)); });
    part(() => {
      poly([[15, 33], [24, 33], [27, 51], [12, 51]], BRN.slice(2));
      line(16, 33, 13, 28, BRN[1]); line(23, 33, 22, 28, BRN[1]);
      rect(16, 40, 8, 5, BRN[1], true); rect(17, 41, 6, 3, BRN[2], true);
    });
    part(() => { ell(18, 20 + (hit ? 1 : 0), 8, 8, SKIN.slice(1)); });
    const d = hit ? 1 : 0;
    part(() => {
      ell(17, 15 + d, 9, 5.5, DRK.slice(1));
      rect(8, 17 + d, 19, 2, BLUE[2]);
      path([[9, 18 + d], [6, 21 + d], [6, 24 + d]], 1.4, 0.8, BLUE[2]);
    });
    rect(20, 21 + d, 2, 2, K); rect(24, 21 + d, 1, 2, K);
    px(18, 24 + d, PINK[3]);
    rect(19, 25 + d, 6, 2, "#4a2c24"); px(23, 23 + d, SKIN[0]);
    // 腕と槌
    const ang = k < 4 ? -1.3 - k * 0.03 : k === 4 ? -0.8 : hit ? -0.12 : -0.3 - (k - 8) * 0.25;
    const sh = [20, 33], hand = [29 + Math.cos(ang) * 3, 33 + Math.sin(ang) * 7];
    const head = [hand[0] + Math.cos(ang) * 10, hand[1] + Math.sin(ang) * 10];
    part(() => { seg(hand[0] - Math.cos(ang) * 2, hand[1] - Math.sin(ang) * 2, head[0], head[1], 1.4, 1.4, TAN); });
    part(() => {
      const ex = -Math.sin(ang), ey = Math.cos(ang);
      seg(head[0] - ex * 3.6, head[1] - ey * 3.6, head[0] + ex * 3.6, head[1] + ey * 3.6, 3.4, 3.4, GRY);
    });
    part(() => { path([sh, [19, 41], hand], 3.2, 2.4, WHT.slice(1)); });
    part(() => { ell(hand[0], hand[1], 2.8, 2.6, SKIN.slice(1)); });
    if (hit) {
      spark(head[0] + 3, head[1] + 1, 4 - (k - 5), GOLD[2], GOLD[4]);
      const r = (k - 5) * 3;
      line(48 + r, 19 - r * 0.5, 51 + r, 17 - r * 0.5, GOLD[3]);
      line(52 + r, 24, 55 + r, 23, GOLD[3]);
      line(44 + r, 16 - r, 45 + r, 13 - r, GOLD[3]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cooper_16bit;
},
function(){
const raise_hand_button_16bit = (() => {
  // 会議の挙手ボタン
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const press = f >= 8 && f < 13;
    const jump = f >= 13 && f < 25 ? Math.round(Math.sin((f - 13) / 12 * Math.PI) * 5) : f >= 25 && f < 29 ? Math.round(Math.sin((f - 25) / 4 * Math.PI) * 2) : 0;
    const d = press ? 2 : 0;
    part(() => { rect(12, 25, 43, 34, BRN[2]); rect(9, 28, 49, 28, BRN[2]); ell(14, 31, 6, 6, BRN[2]); ell(52, 31, 6, 6, BRN[2]); ell(14, 53, 6, 6, BRN[2]); ell(52, 53, 6, 6, BRN[2]); });
    function round(y, c) {
      rect(12, y, 43, 32, c); rect(9, y + 3, 49, 26, c);
      for (const x of [14, 52]) for (const yy of [y + 5, y + 26]) ell(x, yy, 5.4, 5.4, c);
    }
    part(() => { round(22 + d, GOLD[1]); });
    part(() => {
      round(20 + d, GOLD[2]);
      area(9, 20 + d, 57, 52 + d, (x, y) => y < 23 + d ? GOLD[4] : y < 34 + d ? GOLD[3] : null, true);
      rect(13, 23 + d, 6, 2, W, true); rect(12, 26 + d, 2, 4, W, true);
    }, GOLD[0]);
    const Y = 3 + d - jump + (press ? 1 : 0);
    const wave = f >= 25 && f < 44 ? Math.sin((f - 25) * 0.9) * 0.16 : 0;
    const R = (x, y) => rot(x, y + Y, 33, 46 + Y, wave);
    part(() => {
      for (const [x0, y0, x1, y1] of [[27, 36, 25, 23], [32, 35, 32, 19], [37, 36, 39, 21], [41, 39, 45, 27]]) {
        const p = R(x0, y0), q = R(x1, y1);
        part(() => { seg(p[0], p[1], q[0], q[1], 2.9, 2.6, WHT.slice(1)); }, GOLD[0]);
      }
      const t0 = R(28, 43), t1 = R(19, 35);
      part(() => { seg(t0[0], t0[1], t1[0], t1[1], 3.4, 2.6, WHT.slice(1)); }, GOLD[0]);
      const c = R(34, 41);
      ell(c[0], c[1], 10, 9, WHT.slice(1));
      poly([R(27, 45), R(41, 45), R(39, 49), R(29, 49)], WHT.slice(1));
    }, GOLD[0]);
    for (let i = 0; i < 3; i++) {
      const on = f >= 15 + i * 7 || f < 4;
      const x = 18 + i * 15, pop = f >= 15 + i * 7 && f < 18 + i * 7 ? 1.4 : 0;
      part(() => {
        ell(x, 10, 5 + pop, 5 + pop, on ? GRN.slice(1) : GRY.slice(2));
      });
      if (on) { px(x - 2, 8, W); px(x - 1, 8, W); }
      ell(x, 10, 1.6, 1.6, on ? GRN[4] : GRY[2], true);
      if (pop) spark(x + 5, 6, 2, GOLD[2], GOLD[3]);
    }
    if (jump > 3) {
      line(14, 16, 17, 20, ORG[2]); line(52, 16, 49, 20, ORG[2]); line(10, 22, 14, 23, ORG[2]); line(56, 22, 52, 23, ORG[2]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return raise_hand_button_16bit;
},
function(){
const elephant_shrew_16bit = (() => {
  // ハネジネズミ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const c = a * 4, hop = Math.round(Math.max(0, Math.sin(c)) * 4), y = -hop;
    const FU = ["#4a3434", "#6c5048", "#927060", "#b8947c", "#d8b898"];
    const swing = Math.sin(c + 0.8);
    // 尾
    part(() => {
      path(bez([20, 38 + y], [6, 40 + y], [5, 30 + y + swing * 4], [9 + swing * 2, 16 + y + swing * 3], 14), 1.7, 0.7, SKIN.slice(0, 4));
    });
    function hind(dx, col, ph) {
      const s = Math.sin(c + ph);
      const hip = [23 + dx, 41 + y], knee = [31 + dx + s * 2, 47 + y * 0.8], ankle = [20 + dx - s * 4, 52 + y * 0.4], toe = [28 + dx - s * 6, 56 - hop * 0.3 * (1 + s)];
      part(() => {
        seg(hip[0], hip[1], knee[0], knee[1], 4.4, 2, col);
        seg(knee[0], knee[1], ankle[0], ankle[1], 1.6, 1.2, col);
        seg(ankle[0], ankle[1], toe[0], toe[1], 1.2, 1.4, SKIN.slice(1));
      });
    }
    function fore(x, col, ph) {
      const s = Math.sin(c + ph);
      part(() => { path([[x, 40 + y], [x + s * 3, 48 + y * 0.6], [x + 2 + s * 4, 55 - hop * 0.4]], 2, 1.1, col); });
    }
    hind(5, FU.slice(0, 3), 1.2);
    fore(39, FU.slice(0, 3), 2.6);
    part(() => {
      ell(28, 36 + y, 13, 10.5, FU);
      ell(35, 37 + y, 9, 8.5, FU);
      ell(31, 43 + y, 10, 4, TAN[4], true);
      for (let i = 0; i < 26; i++) {
        const x = 18 + (i * 11) % 22, Y = 29 + (i * 7) % 12;
        line(x, Y + y, x - 2, Y + 1 + y, i % 2 ? FU[1] : FU[4], true);
      }
      line(19, 34 + y, 36, 29 + y, FU[1], true);
    });
    hind(0, FU.slice(1, 5), 0);
    fore(35, FU.slice(1, 5), 3.4);
    const hy = y + Math.round(Math.sin(c + 0.5));
    part(() => { ell(38, 18 + hy, 4.4, 6.4, FU); ell(38, 19 + hy, 2.4, 4.2, PINK.slice(1, 4)); });
    const q = a * 6, tx = 56 + Math.cos(q) * 3, ty = 30 + hy + Math.sin(q) * 3.4;
    part(() => {
      path(bez([46, 31 + hy], [52, 33 + hy], [54, 28 + hy + Math.sin(q - 1) * 3], [tx, ty], 12), 3.6, 1.4, FU.slice(1));
      ell(42, 28 + hy, 9.5, 8.5, FU.slice(1));
    });
    part(() => { ell(tx + 0.5, ty, 1.8, 1.8, PINK.slice(0, 3)); });
    part(() => { ell(45, 19 + hy, 4, 5.6, FU); ell(45, 20 + hy, 2.2, 3.6, PINK.slice(1, 4)); });
    ell(43.5, 27 + hy, 4.2, 4, TAN[4]);
    ell(44, 27 + hy, 2.8, 2.8, K);
    px(43, 26 + hy, W); px(45, 28 + hy, "#8c8cb0");
    ell(42, 33 + hy, 2, 1.2, PINK[3], true);
    line(50, 32 + hy, 56, 36 + hy, FU[0]); line(49, 33 + hy, 53, 39 + hy, FU[0]);
    for (let i = 0; i < 3; i++) {
      const x = 56 - ((f * 3 + i * 17) % 48);
      if (x > 8) rect(x, 60 + (i % 2), 4, 1, TAN[1]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return elephant_shrew_16bit;
},
function(){
const ribbon_eel_16bit = (() => {
  // ハナヒゲウツボ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const EB = ["#141c64", "#1c34a8", "#245ce0", "#3c94f8", "#8cd0ff"];
    function spine(u) {
      const amp = 10 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2);
      return [30 + Math.sin(u * 7.4 - a * 2) * amp + u * 5, 54 - u * 37];
    }
    part(() => { ell(31, 56, 24, 5, TAN.slice(1)); });
    ell(30, 53.5, 7.5, 2.4, BRN[0], true);
    const pts = [];
    for (let i = 0; i <= 34; i++) pts.push(spine(i / 34));
    // 背びれ
    part(() => {
      for (let i = 2; i < 33; i++) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const nx = dy / L, ny = -dx / L;
        seg(p[0] + nx * 4, p[1] + ny * 4, q[0] + nx * 4, q[1] + ny * 4, 2, 2, GOLD.slice(2));
      }
    }, GOLD[0]);
    part(() => {
      for (let i = 0; i < 34; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.6 + i / 34 * 0.6, 3.6 + (i + 1) / 34 * 0.6, EB);
      for (let i = 3; i < 32; i += 1) px(pts[i][0] - 1, pts[i][1], EB[4], true);
    });
    const h = pts[34];
    const hx = h[0] + 2, hy = h[1] - 1;
    const gape = 1.6 + Math.sin(a * 4) * 1.2;
    part(() => {
      poly([[hx, hy + 1 + gape * 0.4], [hx + 12, hy + 1 + gape], [hx + 10, hy + 4 + gape], [hx, hy + 5]], GOLD.slice(1));
    });
    if (gape > 1) line(hx + 3, hy + 2, hx + 10, hy + 2, RED[0]);
    part(() => {
      ell(hx, hy, 6.4, 5.6, EB);
      poly([[hx - 1, hy - 5], [hx + 6, hy - 4], [hx + 14, hy - 1], [hx + 13, hy + 2], [hx + 2, hy + 2], [hx - 2, hy]], GOLD.slice(1));
    });
    part(() => { ell(hx + 1, hy - 2, 2.6, 2.6, W); });
    ell(hx + 1.6, hy - 2, 1.4, 1.6, K);
    px(hx + 1, hy - 3, W);
    const fl = Math.round(Math.sin(a * 3));
    part(() => {
      ell(hx + 14, hy - 4 + fl, 2.2, 2.2, GOLD.slice(2));
      ell(hx + 16, hy - 1, 1.8, 1.8, GOLD.slice(2));
      ell(hx + 11, hy - 5 - fl, 1.8, 2.2, GOLD.slice(2));
      seg(hx + 11, hy - 1, hx + 14, hy - 3 + fl, 0.8, 0.8, GOLD[3]);
    }, GOLD[0]);
    path([[hx + 10, hy + 4 + gape], [hx + 12, hy + 7 + gape + fl]], 0.6, 0.6, GOLD[2]);
    part(() => {
      poly([[9, 57], [18, 54], [24, 52.5], [27, 55], [34, 55.5], [39, 53], [48, 55], [54, 57], [46, 60], [18, 60]], TAN.slice(1));
      for (let i = 0; i < 18; i++) px(13 + (i * 13) % 37, 55 + (i * 3) % 5, i % 2 ? TAN[4] : TAN[1], true);
    });
    part(() => { ell(11, 56, 3.4, 2.6, GRY.slice(1)); ell(52, 57, 4, 3, GRY.slice(1)); });
    part(() => { path([[52, 54], [54, 49], [52 + Math.sin(a) * 1.5, 43]], 1.4, 0.8, GRN.slice(1)); path([[53, 50], [58, 46 + Math.sin(a)]], 1.2, 0.6, GRN.slice(1)); }, GRN[0]);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, x = 11 + i * 3 + Math.round(Math.sin(a * 3 + i * 2)), y = 46 - t * 0.7;
      part(() => { ell(x, y, 1.6, 1.6, BLUE[4]); }, BLUE[1]);
      px(x - 0.5, y - 0.5, W);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ribbon_eel_16bit;
},
function(){
const bee_eater_16bit = (() => {
  // 虹色のハチクイ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const PX = 24, PY = 36, CX = 40, CY = 21;
    const ease = t => t * t * (3 - 2 * t);
    let x = PX, y = PY, fly = false;
    if (f >= 16 && f < 24) { const t = ease((f - 15) / 9); x = PX + (CX - PX) * t; y = PY + (CY - PY) * t; fly = true; }
    else if (f >= 24 && f < 27) { x = CX; y = CY; fly = true; }
    else if (f >= 27 && f < 36) { const t = ease((f - 26) / 10); x = CX + (PX - CX) * t; y = CY + (PY - CY) * t; fly = true; }
    x = Math.round(x); y = Math.round(y);
    const shake = f >= 24 && f < 27;
    // 枝
    part(() => {
      path([[6, 53], [20, 50], [36, 51], [60, 46]], 2.8, 2, BRN.slice(1));
      path([[42, 50], [50, 56], [58, 57]], 1.6, 0.8, BRN.slice(1));
      for (let i = 0; i < 10; i++) line(9 + i * 5, 51, 12 + i * 5, 50, BRN[1], true);
    });
    for (const [lx, ly, dx, dy] of [[10, 53, -2, 5], [56, 46, 3, -5], [51, 56, -3, 3], [15, 50, 1, 7]]) {
      part(() => { seg(lx, ly, lx + dx, ly + dy, 2.4, 0.6, GRN.slice(1)); }, GRN[0]);
    }
    const flap = fly ? Math.sin(f * Math.PI * 0.5) : 0;
    const hb = !fly && f < 16 ? Math.round(Math.sin(a * 6) * 0.8) : 0;
    const caught = f >= 24 && f < 46;
    function wing(dir, ramp) {
      part(() => {
        const tipY = y - 2 - dir * 16;
        poly([[x + 4, y - 3], [x + 2, tipY + 2], [x - 5, tipY], [x - 9, tipY + 7 * dir], [x - 6, y + 2]], ramp);
        line(x - 1, y - 2, x - 4, tipY + 4 * dir, ramp[0] === ORG[1] ? ORG[0] : GRN[1], true);
      });
    }
    if (fly) wing(flap * 0.8 + 0.2, ORG.slice(1));
    // 尾
    part(() => {
      poly([[x - 6, y + 3], [x - 2, y + 8], [x - 11, y + 17], [x - 14, y + 14]], GRN.slice(1));
      seg(x - 10, y + 13, x - 17, y + 22, 1.3, 0.5, BLUE.slice(0, 4));
    });
    if (!fly) {
      line(x - 1, y + 9, x - 1, 49, GRY[0]); line(x + 4, y + 9, x + 4, 49, GRY[0]);
      line(x - 3, 49, x + 1, 49, GRY[0]); line(x + 2, 49, x + 6, 49, GRY[0]);
    }
    part(() => {
      poly([[x + 2, y - 8], [x + 8, y - 5], [x + 9, y + 3], [x + 5, y + 10], [x - 2, y + 11], [x - 7, y + 6], [x - 5, y - 2]], GRN.slice(1));
      ell(x + 5, y + 5, 4.5, 6, ["#1c8c9c", "#2cbcc0", "#68e0d0", "#b4f4e4"], true);
    });
    const hx = x + 6, hy = y - 8 + hb + (shake ? (f % 2) : 0);
    part(() => {
      ell(hx, hy, 6.4, 5.8, GRN.slice(1));
      ell(hx - 1, hy - 4, 6, 3, ORG.slice(1), true);
      poly([[hx - 1, hy + 2], [hx + 6, hy + 1], [hx + 4, hy + 6], [hx, hy + 6]], GOLD.slice(2), true);
    });
    rect(hx - 4, hy - 1, 10, 2, K);
    rect(hx - 3, hy + 1, 9, 1, BLUE[3]);
    px(hx + 1, hy - 1, RED[3]); px(hx + 2, hy - 1, RED[2]); px(hx + 1, hy - 2, W);
    part(() => { path(bez([hx + 5, hy], [hx + 9, hy - 1], [hx + 13, hy], [hx + 15, hy + 4], 8), 1.6, 0.5, DRK.slice(1)); });
    if (!fly) {
      part(() => {
        poly([[x - 2, y - 2], [x + 4, y + 1], [x + 1, y + 6], [x - 10, y + 12], [x - 8, y + 4]], GRN.slice(1));
        poly([[x - 4, y + 4], [x + 1, y + 6], [x - 10, y + 12]], ORG.slice(1), true);
        line(x - 2, y + 1, x - 8, y + 8, GRN[1], true); line(x + 1, y + 3, x - 6, y + 9, GRN[1], true);
      });
    } else wing(flap, ORG.slice(1).map((c, i) => i > 1 ? GRN[i] : c));
    function bee(bx, by) {
      const w = f % 2;
      part(() => { seg(bx, by - 2, bx - 2 + w, by - 7 + w, 1.2, 2.2, WHT.slice(2)); seg(bx + 2, by - 2, bx + 5 - w, by - 6, 1.2, 2, WHT.slice(2)); }, "#6478a8");
      part(() => {
        ell(bx + 1, by, 4.2, 3, GOLD.slice(2));
        line(bx + 1, by - 3, bx + 1, by + 3, K, true); line(bx + 3, by - 3, bx + 3, by + 3, K, true);
        px(bx + 6, by, DRK[0]);
      });
      part(() => { ell(bx - 3, by, 2, 2, DRK.slice(1)); });
      px(bx - 3, by - 1, W);
      line(bx - 3, by - 2, bx - 5, by - 4, K);
    }
    if (caught) bee(Math.min(55, hx + 15), hy + 3);
    else if (f < 24) {
      const t = f / 24;
      bee(53 + Math.round(Math.sin(a * 6) * 2 * (1 - t)), 19 + Math.round(Math.sin(a * 4) * 3 * (1 - t)) - Math.round(t * 1));
    } else bee(53, 12);
    if (f >= 24 && f < 28) spark(56, 14, 28 - f, GOLD[2], GOLD[4]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bee_eater_16bit;
},
function(){
const larb_salad_16bit = (() => {
  // ひき肉のハーブ和えラープ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const lift = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
    const CAB = ["#4c7c30", "#76a83c", "#a4d054", "#cce87c", "#f0fab4"];
    const MEAT = ["#4c2418", "#763820", "#a0582c", "#c47c40", "#e4a860"];
    const vein = (x0, y0, list) => { for (const [x, y] of list) { path([[x0, y0], [(x0 + x) / 2 + 1, (y0 + y) / 2], [x, y]], 0.8, 0.5, CAB[4], true); } };
    // 皿
    part(() => { ell(33, 48, 28.5, 12, WHT.slice(1)); ell(33, 47.5, 24, 9, WHT[2]); });
    // 奥のキャベツ葉
    part(() => {
      poly([[7, 40], [8, 29], [13, 31], [16, 22], [24, 26], [31, 20], [38, 25], [46, 19], [51, 28], [58, 27], [59, 40], [53, 50], [33, 55], [13, 50]], CAB.slice(1));
      vein(33, 52, [[11, 33], [19, 26], [32, 24], [46, 23], [55, 31]]);
    }, CAB[0]);
    function meat(x, y, rx, ry, seed) {
      part(() => {
        ell(x, y, rx, ry, MEAT);
        const n = Math.round(rx * ry / 5);
        for (let i = 0; i < n; i++) {
          const q = i * 2.4 + seed, d = Math.sqrt((i + 0.5) / n) * 0.92;
          const X = x + Math.cos(q) * rx * d, Y = y + Math.sin(q) * ry * d;
          ell(X, Y, 2.2, 1.8, MEAT.slice(i % 3 === 0 ? 2 : 1), true);
          if (i % 4 === 1) rect(X, Y, 2, 2, TAN[3], true);
          if (i % 9 === 3) px(X, Y, RED[3], true);
        }
      }, MEAT[0]);
    }
    meat(31, 40, 18, 10.5, 0);
    function onion(x, y, r, q0) {
      part(() => {
        const p = [];
        for (let i = 0; i <= 8; i++) { const q = q0 + i * 0.36; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.8]); }
        path(p, 1.3, 0.8, [PUR[2], PINK[1], PINK[2], PINK[4]]);
      }, PUR[1]);
    }
    function herb(x, y, q) {
      const c = Math.cos(q), s = Math.sin(q);
      part(() => {
        poly([[x - c * 5, y - s * 5], [x - s * 2.8, y + c * 2.8], [x + c * 5, y + s * 5], [x + s * 2.8, y - c * 2.8]], GRN.slice(1));
        line(x - c * 3, y - s * 3, x + c * 3, y + s * 3, GRN[4], true);
      }, GRN[0]);
    }
    onion(23, 37, 6, 2.6);
    onion(39, 41, 6.5, 0.2);
    onion(32, 34, 5, 3.6);
    herb(30, 31, -0.5);
    herb(36, 32, 0.6);
    herb(17, 41, 1.0);
    herb(44, 36, -0.9);
    herb(31, 45, 0.1);
    part(() => { path([[40, 34], [44, 32], [47, 33]], 1.4, 0.7, RED.slice(1)); }, RED[0]);
    // 手前の葉
    part(() => {
      poly([[7, 46], [13, 44], [20, 50], [28, 48], [34, 52], [30, 58], [18, 59], [10, 55]], CAB.slice(1));
      vein(28, 56, [[11, 47], [18, 51], [27, 50]]);
    }, CAB[0]);
    // すくう葉
    const lx = Math.round(48 - lift * 2), ly = Math.round(50 - lift * 27);
    if (lift > 0.1) meat(lx - 2, ly - 1, 8, 5.5, 2);
    part(() => {
      poly([[lx - 13, ly - 1], [lx - 8, ly + 1], [lx - 3, ly + 3], [lx + 4, ly + 1], [lx + 11, ly - 5], [lx + 12, ly + 2], [lx + 7, ly + 8], [lx - 3, ly + 10], [lx - 10, ly + 6]], CAB.slice(1));
      vein(lx + 10, ly, [[lx - 9, ly + 4], [lx - 2, ly + 7]]);
    }, CAB[0]);
    if (lift > 0.1) {
      herb(lx - 3, ly - 5, -0.3);
      const t = f % 8;
      if (lift >= 1) {
        part(() => { ell(lx - 8, ly + 9 + t * 1.6, 1.4, 1.8, ["#c07818", "#eeb030", "#ffe478"]); }, "#8c5414");
      }
    }
    const gl = [[22, 39], [34, 38], [42, 43], [28, 43], [17, 52], [lx + 7, ly + 4]];
    for (let i = 0; i < gl.length; i++) {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(gl[i][0], gl[i][1], t < 2 || t > 5 ? 1 : 2, GOLD[3], W);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return larb_salad_16bit;
},
function(){
const pupusa_16bit = (() => {
  // 具入り厚焼きププサ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const s = Math.max(0, Math.min(1, 0.55 - 0.75 * Math.cos(a + 1.4)));
    const sep = Math.round(s * 9);
    const DO = ["#8c5420", "#c4863c", "#e8b45c", "#f8d484", "#fff0b4"];
    const cx = 33, cy = 29;
    part(() => { ell(33, 48, 28.5, 12, ["#6c3020", "#984830", "#c46c44", "#e49468"]); ell(33, 47, 24, 8.5, "#d8845c"); });
    function half(m) {
      const ox = m * sep, lean = Math.round(m * s * 1);
      part(() => {
        for (let t = 6; t >= 0; t--) {
          area(cx - 22 + ox, cy - 16, cx + 22 + ox, cy + 26, (x, y) => {
            const X = x - cx - ox, Y = y - cy - t - lean;
            if (m < 0 ? X > 0 : X < 0) return null;
            if ((X / 20) * (X / 20) + (Y / 10) * (Y / 10) > 1) return null;
            if (t === 0) return pick(DO.slice(1), 0.68 - X / 55 - Y / 30);
            return t > 4 ? DO[0] : pick([DO[0], DO[1], DO[2]], 0.6 - X / 40);
          });
        }
        for (const [dx, dy, rx, ry] of [[-10, -3, 4.5, 2.4], [-4, 4, 3.6, 1.8], [8, -4, 4, 2.2], [11, 3, 4.5, 2.2], [1, -2, 2.4, 1.4], [-14, 2, 2.4, 1.4]]) {
          const X = cx + dx + ox, Y = cy + dy + lean;
          if ((m < 0) !== (dx < 0) && s > 0.05) continue;
          ell(X, Y, rx, ry, DO[1], true);
          ell(X, Y, rx * 0.55, ry * 0.55, DO[0], true);
        }
        if (s > 0.05) {
          const fx = cx + ox;
          area(fx - 3, cy - 10, fx + 3, cy + 16, (x, y) => {
            const d = (x - fx) * m, yy = y - cy - lean, edge = 2 + Math.round(Math.sin(y * 1.1) * 0.7);
            if (d < 0 || d > edge || yy < -8 || yy > 15) return null;
            return yy < -6 || yy > 12 ? DO[3] : d < 1 ? WHT[3] : W;
          }, true);
        }
      }, BRN[0]);
    }
    // 伸びるチーズ
    if (sep > 0) {
      part(() => {
        for (const [y, th, sag] of [[26, 2.2, 3], [32, 1.8, 4], [37, 1.4, 3]]) {
          const w = Math.max(0.6, th * (1 - s * 0.55));
          path(bez([cx - sep - 1, y], [cx - sep / 3, y + sag * s + 1], [cx + sep / 3, y + sag * s + 1], [cx + sep + 1, y], 10), w, w, [WHT[2], GOLD[4], W]);
        }
      }, TAN[1]);
    }
    half(-1);
    half(1);
    if (sep === 0) path([[33, 20], [31, 24], [34, 29], [32, 33], [33, 38]], 0.6, 0.6, DO[0], true);
    // 酢漬けキャベツ
    const CU = ["#8c9c68", "#b8cc90", "#dce8b4", "#f4fadc"];
    part(() => {
      ell(20, 50, 12, 7, CU);
      ell(12, 52, 6, 5, CU);
      for (let i = 0; i < 24; i++) {
        const x = 9 + (i * 7) % 20, y = 45 + (i * 5) % 11;
        const c = i % 5 === 0 ? ORG[2] : i % 7 === 0 ? RED[2] : i % 2 ? CU[3] : CU[0];
        line(x, y, x + 3 + (i % 2), y + (i % 3) - 1, c, true);
      }
    }, "#4c5c38");
    part(() => { path([[41, 55], [47, 52], [53, 53]], 2.4, 1, RED.slice(1)); path([[41, 55], [38, 54]], 1, 0.8, GRN[2]); }, RED[0]);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (s < 0.2) continue;
      const x = 22 + i * 11 + Math.round(Math.sin(t * 0.3 + i) * 2), y = 17 - t * 0.22;
      for (let k = 0; k < 5; k++) glint(x + Math.round(Math.sin(k * 1.4 + a * 2)), y - k, "#b8bcd4");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pupusa_16bit;
}
]);
