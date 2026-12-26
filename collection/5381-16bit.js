window.pixelBatch("5381-16bit",[
function(){
const balsam_pods_16bit = (() => {
  // はじけるホウセンカの実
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
    const a = f / N * TAU, sw = Math.round(Math.sin(a) * 1.2);
    const burst = f >= 20 && f < 42;
    function leaf(x, y, x2, y2, w) {
      const mx = (x + x2) / 2, my = (y + y2) / 2, dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy);
      const nx = -dy / L * w, ny = dx / L * w;
      part(() => {
        poly([[x, y], [mx + nx - dx * 0.12, my + ny - dy * 0.12], [x2, y2], [mx - nx - dx * 0.12, my - ny - dy * 0.12]], GRN.slice(1));
        line(x, y, x + dx * 0.8, y + dy * 0.8, GRN[1]);
      }, GRN[0]);
    }
    part(() => { path(bez([30, 61], [34, 46], [26, 30], [29 + sw, 17], 12), 2.6, 1.4, LIME.slice(0, 4)); }, GRN[0]);
    leaf(30, 52, 8, 43, 6);
    leaf(32, 55, 56, 50, 6);
    leaf(29, 29, 10, 20, 4.5);
    leaf(29, 24, 50, 13, 4.5);
    for (const [x, y] of [[29 + sw, 14], [20 + sw, 13]]) {
      if (x < 25) line(28 + sw, 21, x, y + 3, GRN[2]);
      part(() => {
        for (let i = 0; i < 5; i++) {
          const q = -Math.PI / 2 + i * TAU / 5;
          ell(x + Math.cos(q) * 4, y + Math.sin(q) * 3.4, 3.9, 3.4, RED.slice(1));
        }
      }, RED[0]);
      ell(x, y, 2, 1.8, GOLD.slice(2));
      px(x - 1, y - 1, W);
    }
    function pod(x, y, s, j) {
      part(() => {
        const X = x + j;
        poly([[X - 1, y - 9 * s], [X + 4 * s, y - 4 * s], [X + 5.5 * s, y + 3 * s], [X + 2 * s, y + 8 * s], [X - 1, y + 11 * s], [X - 4 * s, y + 7 * s], [X - 6 * s, y + 2 * s], [X - 4 * s, y - 5 * s]], LIME);
        path([[X - 1, y - 8 * s], [X - 2 * s, y], [X - 1, y + 9 * s]], 0.6, 0.6, LIME[1], true);
        path([[X + 2 * s, y - 5 * s], [X + 2 * s, y + 6 * s]], 0.6, 0.6, LIME[1], true);
        px(X - 3 * s, y - 2 * s, W); px(X - 3 * s, y - s, LIME[4]);
      }, GRN[0]);
    }
    line(30, 34, 17, 29, GRN[2]); line(30, 33, 17, 28, GRN[3]);
    pod(16, 36, 0.8, 0);
    line(29, 33, 43, 27, GRN[2]); line(29, 32, 43, 26, GRN[3]);
    const cx = 44, cy = 36;
    if (!burst) {
      const s = f >= 42 ? 0.35 + (f - 42) * 0.12 : f < 6 ? 0.95 + f * 0.015 : 1.05 + (f - 6) * 0.012;
      const j = f > 11 && f < 20 ? (f % 2 ? 1 : -1) : 0;
      pod(cx, cy, Math.min(s, 1.2), j);
    } else {
      const t = f - 20, c = Math.min(1, (t + 1) / 4);
      for (const [dir, ang] of [[-1, 2.4], [1, 0.75], [-1, 3.6], [1, -0.4], [1, 1.75]]) {
        const p = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, th = ang + dir * u * u * 5 * c, r = 1.15 * (1 - u * 0.45);
          const last = p.length ? p[p.length - 1] : [cx, cy - 4];
          p.push([last[0] + Math.cos(th) * r, last[1] + Math.sin(th) * r]);
        }
        part(() => { path(p, 1.9, 0.9, LIME.slice(1)); }, GRN[0]);
      }
      if (t < 17) {
        for (let i = 0; i < 10; i++) {
          const q = i * TAU / 10 + 0.3, r = 7 + t * (1.5 + (i % 3) * 0.4);
          const x = cx + Math.cos(q) * r, y = cy - 4 + Math.sin(q) * r + t * t * 0.04;
          if (x > 7 && x < 59 && y > 7 && y < 59) {
            part(() => { ell(x, y, 1.8, 1.6, BRN.slice(1)); });
            px(x - 1, y - 1, TAN[3]);
            if (t < 6) line(x - Math.cos(q) * 5, y - Math.sin(q) * 5, x - Math.cos(q) * 3, y - Math.sin(q) * 3, GOLD[2]);
          }
        }
      }
      if (t < 4) spark(cx, cy - 3, 5 - t, GOLD[2], GOLD[4]);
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
return balsam_pods_16bit;
},
function(){
const mirage_oasis_16bit = (() => {
  // 揺らぐ蜃気楼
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
    const fade = Math.max(0, Math.sin(a - 1.6));
    ell(10, 27, 4.5, 4.5, GOLD.slice(2));
    const base = g;
    g = new Array(S * S).fill("");
    part(() => {
      ell(34, 13, 25, 5, BLUE.slice(2));
      ell(34, 11, 19, 3, BLUE[4]);
      for (let i = 0; i < 5; i++) rect(14 + i * 9 + Math.round(Math.sin(a + i)), 14 - (i % 2), 5, 1, W, true);
    }, BLUE[1]);
    function palm(x, y, len, sc) {
      const tx = x + 4 * sc, ty = y + len;
      part(() => {
        path(bez([x, y], [x - 2, y + len * 0.4], [x + 2, y + len * 0.7], [tx, ty], 8), 2.4 * sc, 1.4 * sc, BRN.slice(1));
        for (let i = 1; i < 5; i++) rect(x - 4, y + i * len / 5, 12, 1, BRN[1], true);
      });
      for (const [dx, dy] of [[-12, -5], [-10, 4], [-3, 8], [7, 7], [12, 0], [9, -7]]) {
        part(() => {
          const p = bez([tx, ty], [tx + dx * sc * 0.3, ty + (dy + 5) * sc * 0.6], [tx + dx * sc * 0.8, ty + (dy + 4) * sc], [tx + dx * sc, ty + dy * sc * 0.6], 8);
          path(p, 2.3 * sc, 0.5, GRN.slice(1));
        }, GRN[0]);
      }
      part(() => { ell(tx - 1, ty, 2 * sc, 2 * sc, BRN); ell(tx + 2, ty + 1, 2 * sc, 2 * sc, ORG); });
    }
    palm(21, 15, 13, 0.85);
    palm(43, 14, 18, 0.95);
    const top = g;
    g = base;
    for (let y = 4; y <= 46; y++) {
      const amp = (y > 14 ? 1 : 0.4) + fade * 2.6 + (y > 34 ? 1 : 0);
      const dx = Math.round(Math.sin(y * 0.75 - a * 3) * amp);
      const cut = fade > 0.2 && ((y + Math.floor(f / 2)) % 5) < fade * 3.2;
      if (cut) continue;
      for (let x = LO; x <= HI; x++) {
        const c = top[y * S + x], nx = x + dx;
        if (c && nx >= LO && nx <= HI) g[y * S + nx] = c;
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = 40 + i * 3, x = 18 + i * 13 + Math.round(Math.sin(a * 2 + i * 2) * 3);
      for (let k = 0; k < 11; k++) px(x + k, y + Math.round(Math.sin(k * 0.9 + a * 4) * 0.8), i === 1 ? BLUE[3] : GOLD[3]);
    }
    part(() => {
      poly([[5, 55], [12, 50], [22, 48], [32, 51], [43, 47], [53, 49], [61, 55], [58, 60], [8, 60]], TAN.slice(1));
      poly([[7, 57], [20, 53], [34, 57], [46, 54], [59, 57], [57, 60], [9, 60]], [ORG[2], TAN[2], TAN[3]]);
      line(22, 49, 30, 53, TAN[4]); line(43, 48, 52, 52, TAN[4]);
      for (let i = 0; i < 16; i++) px(10 + (i * 19) % 47, 53 + (i * 7) % 7, i % 2 ? TAN[4] : TAN[1], true);
    });
    part(() => { seg(14, 50, 14, 43, 1.6, 1.6, GRN); seg(14, 47, 11, 46, 1, 1, GRN); seg(11, 46, 11, 44, 1, 1, GRN); seg(14, 48, 17, 47, 1, 1, GRN); seg(17, 47, 17, 45, 1, 1, GRN); }, GRN[0]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mirage_oasis_16bit;
},
function(){
const lichen_rock_16bit = (() => {
  // 岩を彩る地衣類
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
    const a = f / N * TAU, grow = (1 - Math.cos(a)) / 2;
    const rock = () => {
      poly([[5, 57], [7, 42], [14, 30], [23, 23], [36, 20], [48, 25], [56, 35], [61, 48], [59, 57], [50, 60], [15, 60]], GRY.slice(1));
      poly([[14, 30], [23, 23], [36, 20], [48, 25], [38, 31], [24, 32]], GRY[4], true);
      poly([[48, 25], [56, 35], [61, 48], [59, 57], [47, 59], [45, 43], [38, 31]], GRY[2], true);
      path([[24, 32], [21, 43], [25, 49], [23, 57]], 0.6, 0.6, GRY[1], true);
      path([[45, 43], [39, 47], [40, 52]], 0.6, 0.6, GRY[1], true);
      for (let i = 0; i < 60; i++) px(8 + (i * 23) % 51, 24 + (i * 17) % 35, i % 3 ? GRY[1] : GRY[4], true);
    };
    part(() => {
      rock();
      function patch(x, y, r, ramp, seed) {
        const R = r * (0.68 + 0.42 * grow);
        area(x - R - 2, y - R - 2, x + R + 2, y + R + 2, (i, j) => {
          const q = Math.atan2(j - y, i - x), d = Math.hypot(i - x, (j - y) * 1.15);
          const e = R + Math.sin(q * 7 + seed) * 0.5 + Math.sin(q * 11 + seed * 2) * 0.35;
          if (d > e + 1) return null;
          if (d > e) return GRY[0];
          if (d > e - 1.6) return ramp[3];
          if (d > e * 0.55) return ((i + j + seed) % 4) ? ramp[2] : ramp[1];
          if (d > e * 0.3) return ramp[1];
          return ((i * 3 + j) % 5) ? ramp[2] : ramp[4];
        }, true);
      }
      const sage = ["#3c6458", "#5e8c76", "#90bc98", "#c8e4b8", "#eef8d8"];
      patch(19, 40, 9, ORG, 1);
      patch(39, 30, 8, sage, 3);
      patch(32, 49, 9.5, sage, 5);
      patch(50, 46, 8, ORG, 2);
      patch(29, 28, 5, ORG, 4);
      patch(13, 53, 5.5, sage, 2);
    });
    function cup(x, y, h) {
      const H = h * (0.3 + 0.7 * grow), sage = ["#3c6458", "#5e8c76", "#90bc98", "#c8e4b8"];
      part(() => {
        seg(x, y, x, y - H, 1.2, 1.4, sage);
        poly([[x - 1, y - H + 2], [x - 4, y - H - 2], [x + 4, y - H - 2], [x + 1, y - H + 2]], sage);
        ell(x, y - H - 2, 4, 1.8, sage[3]);
        ell(x, y - H - 2, 2.4, 1, sage[0]);
      }, "#24403c");
      if (grow > 0.6) { px(x - 3, y - H - 3, RED[2]); px(x + 3, y - H - 3, RED[2]); }
    }
    cup(20, 29, 10);
    cup(27, 25, 13);
    cup(46, 28, 11);
    cup(53, 34, 7);
    part(() => {
      for (const [x, y, r] of [[9, 59, 3], [14, 60, 2.2], [54, 59, 3.4], [58, 60, 2]]) ell(x, y, r, r * 0.8, GRN);
    }, GRN[0]);
    if (f % 24 < 8) spark(34, 22, 2 - Math.floor((f % 24) / 4), GOLD[3]);
    if ((f + 12) % 24 < 8) spark(57, 20, 2 - Math.floor(((f + 12) % 24) / 4), LIME[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lichen_rock_16bit;
},
function(){
const shotel_blade_16bit = (() => {
  // 三日月形の曲剣ショーテル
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
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 1.4);
    const cx = 34, cy = 31 + bob, R = 23, a0 = 150 * Math.PI / 180, span = 200 * Math.PI / 180;
    function at(s, off) {
      const q = a0 + span * s;
      return [cx + Math.cos(q) * (R + off), cy + Math.sin(q) * (R + off)];
    }
    const width = s => 4.6 * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.75) + 0.3;
    const outer = [], inner = [], mid = [];
    for (let i = 0; i <= 28; i++) {
      const s = i / 28;
      outer.push(at(s, width(s))); inner.push(at(s, -width(s))); mid.push(at(s, 0));
    }
    part(() => {
      poly(outer.concat(inner.slice().reverse()), GRY[3]);
      for (let i = 0; i < 28; i++) {
        const s = i / 28, t = (i + 1) / 28;
        poly([at(s, width(s)), at(t, width(t)), at(t, 0), at(s, 0)], GRY[4], true);
        poly([at(s, -width(s) * 0.45), at(t, -width(t) * 0.45), at(t, -width(t)), at(s, -width(s))], GRY[2], true);
      }
      path(mid.slice(0, 25), 0.7, 0.5, GRY[1], true);
      path(outer, 0.6, 0.6, WHT[3], true);
      path(inner, 0.6, 0.6, WHT[2], true);
      const g0 = (f % 24) / 24;
      for (let j = -3; j <= 3; j++) {
        const s = g0 * 1.15 - 0.07 + j * 0.012;
        if (s > 0 && s < 0.98) seg(at(s, width(s))[0], at(s, width(s))[1], at(s - 0.03, -width(s))[0], at(s - 0.03, -width(s))[1], 0.9, 0.9, Math.abs(j) < 2 ? W : BLUE[4], true);
      }
    });
    const g0 = (f % 24) / 24, sp = at(Math.min(0.97, g0 * 1.15), width(Math.min(0.97, g0 * 1.15)));
    spark(sp[0], sp[1], 3, BLUE[3], BLUE[4]);
    const h = at(0, 0), dx = 0.5, dy = 0.866;
    const E = [h[0] + dx * 14, h[1] + dy * 14];
    part(() => {
      seg(h[0], h[1], E[0], E[1], 2.8, 2.6, BRN);
      for (let i = 2; i < 13; i += 3) seg(h[0] + dx * i - 3, h[1] + dy * i + 1.6, h[0] + dx * i + 3, h[1] + dy * i - 1.6, 0.6, 0.6, TAN[3], true);
    });
    part(() => { seg(h[0] - 6, h[1] + 3.6, h[0] + 6, h[1] - 3.6, 2, 2, GOLD); ell(h[0] + 0.5, h[1] + 0.5, 1.6, 1.6, RED); });
    part(() => { ell(E[0] + 0.5, E[1] + 0.8, 3.4, 3.2, GOLD); });
    const t = (f + 24) % 48;
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (let k = 0; k < 3; k++) {
        const p = bez([42 + k * 5, 33 + k * 2], [52 + k * 3, 39], [51 + k * 2, 50], [34 + k * 5, 58 - k], 20);
        const from = Math.floor(Math.max(0, u - 0.5) * 2 * 20), to = Math.floor(Math.min(1, u * 2) * 20);
        for (let i = from; i < to; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], i > to - 5 ? W : BLUE[3]);
      }
    } else {
      line(48, 46, 52, 50, BLUE[3]); line(52, 44, 55, 47, BLUE[4]);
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
return shotel_blade_16bit;
},
function(){
const speargun_16bit = (() => {
  // 水中銃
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
    const ux = 0.866, uy = -0.5, vx = 0.5, vy = 0.866;
    const bob = Math.round(Math.sin(a) * 1);
    const P = (s, n) => [9 + s * ux + n * vx, 40 + bob + s * uy + n * vy];
    const Q = (list, c) => poly(list.map(q => P(q[0], q[1])), c);
    const fired = f >= 12 && f < 36;
    let shift = 0;
    if (f >= 12 && f < 18) shift = (f - 11) * 3;
    else if (f >= 18 && f < 24) shift = 18;
    else if (f >= 24 && f < 36) shift = Math.round(18 * (36 - f) / 12);
    // 銃床・グリップ
    part(() => {
      Q([[-3, -1], [9, -2], [9, 4], [1, 5], [-3, 9]], DRK.slice(1));
      Q([[9, 2], [16, 2], [12, 17], [5, 16]], DRK.slice(1));
      for (let i = 0; i < 4; i++) { const q = P(10 - i, 7 + i * 2.5), r = P(13 - i, 7 + i * 2.5); line(q[0], q[1], r[0], r[1], DRK[4], true); }
    });
    const tr = f >= 10 && f < 16 ? 1.5 : 0;
    path([P(15, 4), P(22, 6), P(19, 11), P(13, 11)], 1, 1, GRY[2]);
    path([P(17, 4), P(17 - tr, 8)], 1.2, 0.8, ORG[2]);
    // 銃身
    part(() => {
      const p = P(5, 1.5), q = P(41, 1.5);
      seg(p[0], p[1], q[0], q[1], 3.6, 3.2, DRK);
      const r = P(8, 0), s = P(39, 0);
      line(r[0], r[1], s[0], s[1], DRK[4], true);
    });
    part(() => { Q([[38, -3], [44, -2], [44, 5], [38, 6]], GRY); });
    // ゴム紐
    part(() => {
      if (!fired) {
        for (const n of [-4.5, 5]) {
          const p = P(42, n < 0 ? -2 : 4), q = P(13, -3);
          seg(p[0], p[1], q[0], q[1], 0.9, 0.9, ORG.slice(1));
        }
        const q = P(13, -3);
        ell(q[0], q[1], 2, 2, DRK);
      } else {
        const w = Math.sin(f * 2.2) * Math.max(0, 20 - f) * 0.4;
        path([P(42, -2), P(40 + w, -8), P(37, -2)], 1.1, 1.1, ORG.slice(1));
        path([P(42, 4), P(38 - w, 10), P(34, 5)], 1.1, 1.1, ORG.slice(1));
      }
    }, ORG[0]);
    // 銛
    const tail = 9 + shift, tip = 47 + shift;
    if (shift > 2) {
      const p = P(41, -3.6), q = P(tail, -3.6);
      if (tail > 41) line(p[0], p[1], q[0], q[1], TAN[3]);
    }
    part(() => {
      const p = P(tail, -3.6), q = P(tip - 4, -3.6);
      seg(p[0], p[1], q[0], q[1], 1.2, 1.2, WHT.slice(0, 4));
      Q([[tip + 5, -3], [tip - 4, -7], [tip - 2, -3], [tip - 4, 1]], WHT.slice(1));
      Q([[tip - 7, -3], [tip - 12, 1], [tip - 9, -3]], GRY[3]);
    });
    // 泡
    if (f >= 12) {
      const t = f - 12;
      for (let i = 0; i < 11; i++) {
        const s = 26 + i * 3.4;
        if (s > 45 + shift || t > 20 + i) continue;
        const q = P(s, -3 + Math.sin(i * 2.1 + t * 0.6) * 4);
        const y = q[1] - t * 0.5 - (i % 3), r = 1.2 + (i % 3) * 0.6;
        part(() => { ell(q[0], y, r, r, BLUE[4]); }, BLUE[1]);
        px(q[0] - 0.5, y - 0.5, W);
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      const x = 40 + i * 6 + Math.round(Math.sin(a * 3 + i * 2)), y = 60 - t * 0.55;
      part(() => { ell(x, y, 1.4, 1.4, BLUE[4]); }, BLUE[1]);
    }
    if (f >= 12 && f < 15) { const q = P(45, -3); spark(q[0], q[1], 4, BLUE[3], BLUE[4]); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speargun_16bit;
},
function(){
const taotie_16bit = (() => {
  // 青銅に宿る饕餮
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
    const open = f < 16 ? 0 : f < 22 ? (f - 15) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const o = Math.round(open * 9);
    const glow = f >= 10 && f < 40;
    const rise = Math.round(Math.sin(a) * 1);
    const DV = ["#0e2a2c", "#163e3e", "#215450", "#306c60", "#4c8c74"];
    const BZ = ["#4a3418", "#765624", "#a47c30", "#cca444", "#ecd070"];
    part(() => {
      poly([[9, 8], [57, 8], [60, 11], [60, 57], [57, 60], [9, 60], [6, 57], [6, 11]], DV.slice(1));
      rect(8, 10, 51, 1, DV[4], true); rect(8, 58, 51, 1, DV[0], true);
      for (let x = 9; x < 56; x += 8) {
        for (const y of [12, 53]) {
          for (const [dx, dy, w, h] of [[0, 0, 6, 1], [0, 0, 1, 5], [0, 4, 6, 1], [5, 2, 1, 3], [2, 2, 4, 1]]) rect(x + dx, y + dy, w, h, DV[0], true);
        }
      }
      for (let i = 0; i < 40; i++) px(8 + (i * 29) % 50, 10 + (i * 13) % 48, i % 4 ? DV[4] : BZ[2], true);
    });
    const Y = rise;
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        const p = bez([X(24), 24 + Y], [X(20), 11 + Y], [X(5), 9 + Y], [X(8), 23 + Y], 12);
        path(p, 4, 1.4, BZ);
        path(bez([X(8), 23 + Y], [X(9), 29 + Y], [X(16), 27 + Y], [X(14), 22 + Y], 8), 1.6, 0.8, BZ);
        for (let i = 2; i < 10; i += 2) seg(p[i][0] - 2, p[i][1] + 3, p[i][0] + 2, p[i][1] - 3, 0.5, 0.5, BZ[0], true);
      });
      part(() => {
        poly([[X(14), 32 + Y], [X(7), 30 + Y], [X(9), 38 + Y], [X(7), 43 + Y], [X(16), 42 + Y]], VERD.slice(1));
        line(X(10), 33 + Y, X(14), 38 + Y, VERD[1], true);
      });
    }
    // 下あご
    part(() => {
      poly([[18, 40 + Y + o], [48, 40 + Y + o], [45, 50 + Y + o * 0.7], [38, 54 + Y + o * 0.6], [28, 54 + Y + o * 0.6], [21, 50 + Y + o * 0.7]], VERD.slice(0, 4));
      rect(27, 50 + Y + Math.round(o * 0.65), 13, 1, VERD[4], true);
    });
    if (o > 0) {
      part(() => {
        rect(20, 42 + Y, 27, o + 2, "#2c0c14");
        ell(33, 43 + Y + o, 8, Math.max(1, o * 0.35), RED);
      });
    }
    for (const x of [22, 41]) part(() => { poly([[x, 45 + Y + o], [x + 4, 45 + Y + o], [x + 2, 39 + Y + o]], TAN.slice(2)); });
    // 顔
    part(() => {
      poly([[16, 21 + Y], [27, 17 + Y], [33, 20 + Y], [39, 17 + Y], [50, 21 + Y], [54, 31 + Y], [49, 43 + Y], [42, 45 + Y], [33, 43 + Y], [24, 45 + Y], [17, 43 + Y], [12, 31 + Y]], VERD);
      path([[33, 20 + Y], [33, 27 + Y]], 1.2, 1.2, BZ[3], true);
      poly([[33, 19 + Y], [37, 23 + Y], [33, 27 + Y], [29, 23 + Y]], BZ.slice(1), true);
    });
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => { path(bez([X(29), 29 + Y], [X(24), 22 + Y], [X(17), 23 + Y], [X(14), 27 + Y], 10), 2.6, 1.2, BZ); });
      part(() => { ell(X(22), 32 + Y, 6.2, 4.6, glow ? (f % 6 < 3 ? RED[2] : RED[3]) : TAN[3]); });
      ell(X(22), 32 + Y, 3, 3.2, glow ? GOLD[3] : "#2c1810");
      rect(X(22), 30 + Y, 1, 5, glow ? RED[0] : "#2c1810");
      px(X(22) - 2, 30 + Y, W);
      if (glow && f % 12 < 6) spark(X(22), 32 + Y, 5, RED[2], RED[4]);
      line(X(16), 38 + Y, X(21), 40 + Y, VERD[1]);
    }
    part(() => {
      poly([[30, 29 + Y], [36, 29 + Y], [37, 35 + Y], [42, 38 + Y], [39, 42 + Y], [33, 40 + Y], [27, 42 + Y], [24, 38 + Y], [29, 35 + Y]], VERD.slice(1));
      px(29, 39 + Y, VERD[0]); px(28, 39 + Y, VERD[0]); px(37, 39 + Y, VERD[0]); px(38, 39 + Y, VERD[0]);
      seg(32, 31 + Y, 32, 36 + Y, 0.6, 0.6, VERD[4], true);
    });
    part(() => {
      rect(20, 42 + Y, 27, 2, TAN[3]);
      for (let x = 22; x < 46; x += 4) rect(x, 43 + Y, 1, 1, TAN[1]);
      for (const x of [19, 43]) poly([[x, 43 + Y], [x + 5, 43 + Y], [x + 2.5, 51 + Y]], TAN.slice(2));
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return taotie_16bit;
},
function(){
const homunculus_16bit = (() => {
  // フラスコの中の小人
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
    const a = f / N * TAU, bob = Math.round(Math.sin(a) * 2);
    const GLASS = "#c4e8f4", LIQ = ["#3c8ca0", "#56acb8", "#74c8c8", "#9ce0d4"];
    part(() => {
      ell(33, 39, 22.5, 21.5, GLASS);
      rect(26, 11, 15, 10, GLASS);
    });
    area(10, 17, 56, 59, (x, y) => {
      const d = Math.hypot((x - 33) / 20.5, (y - 39) / 19.5);
      if (d > 1 || y < 22 + Math.sin(x * 0.4 + a * 2)) return null;
      if (y < 24 + Math.sin(x * 0.4 + a * 2)) return "#d4f8ec";
      return pick(LIQ, 1.05 - d * 0.55 - (y - 22) / 70);
    }, true);
    rect(28, 13, 2, 9, W);
    part(() => { rect(24, 9, 19, 4, ["#86b8d4", "#b4dcec", "#e8faff"]); });
    part(() => { poly([[28, 4], [39, 4], [37, 9], [29, 9]], BRN.slice(2)); px(31, 6, TAN[2]); px(35, 5, TAN[2]); });
    // 小人
    const tap = f % 12 < 6, hx = tap ? 51 : 47, y = bob;
    const SKW = ["#9c98b8", "#c8c4dc", "#e8e4f0", "#fbf8ff"];
    part(() => {
      path([[29, 44 + y], [26, 50 + y], [23, 52 + y + Math.round(Math.sin(a * 2))]], 2.4, 1.6, SKW);
      path([[34, 45 + y], [35, 51 + y], [32, 54 + y - Math.round(Math.sin(a * 2))]], 2.4, 1.6, SKW);
      path([[27, 39 + y], [21, 42 + y], [19, 38 + y]], 2, 1.5, SKW);
    }, "#3c4c78");
    part(() => { ell(31, 42 + y, 6, 6.5, SKW); }, "#3c4c78");
    part(() => { path([[35, 39 + y], [42, 42 + y], [hx, 36 + y]], 2, 1.6, SKW); ell(hx, 35 + y, 2.6, 2.8, SKW.slice(1)); }, "#3c4c78");
    part(() => {
      ell(32, 30 + y, 10, 9, SKW);
      path([[32, 22 + y], [34, 18 + y], [37, 19 + y]], 1.3, 0.6, SKW[2]);
    }, "#3c4c78");
    const blink = f % 24 >= 20 && f % 24 < 23;
    for (const x of [29, 37]) {
      if (blink) rect(x - 1, 31 + y, 4, 1, K);
      else { rect(x - 1, 29 + y, 3, 4, K); px(x - 1, 29 + y, W); }
    }
    ell(26, 34 + y, 1.8, 1, PINK[3]); ell(40, 34 + y, 1.8, 1, PINK[3]);
    rect(32, 35 + y, 3, 1, "#8c4860");
    // 叩いた波紋と泡
    if (tap) {
      const r = (f % 12) * 0.5;
      line(54 + r * 0.3, 30 + y - r, 55 + r * 0.6, 28 + y - r, W);
      line(55 + r * 0.6, 35 + y, 57 + r * 0.6, 35 + y, W);
      line(54 + r * 0.3, 40 + y + r, 55 + r * 0.6, 42 + y + r, W);
    }
    [[18, 0, 1.8], [45, 13, 1.4], [23, 27, 1.2], [43, 34, 2], [38, 8, 1], [16, 40, 1.2]].forEach(b => {
      const t = (f + b[1]) % 48, by = 55 - t * 0.64, bx = b[0] + Math.round(Math.sin(a * 3 + b[1]));
      if (by > 25) { ell(bx, by, b[2], b[2], "#d4f8ec", true); px(bx - 0.5, by - 0.5, W, true); }
    });
    path(bez([16, 38], [16, 29], [21, 25], [25, 23], 8), 0.6, 0.6, W, true);
    px(16, 42, W); px(17, 44, W);
    line(50, 49, 45, 55, "#9ce0d4", true);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homunculus_16bit;
},
function(){
const amphisbaena_16bit = (() => {
  // 双頭蛇アンフィスバエナ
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
    const spin = f / N * TAU, cx = 33, cy = 33, R = 19;
    const SN = ["#244a1c", "#3e7424", "#66a62a", "#96d034", "#d4f264"];
    const at = (q, r) => [cx + Math.cos(q + spin) * r, cy + Math.sin(q + spin) * r];
    const h0 = -Math.PI / 2 - 0.66, h1 = -Math.PI / 2 + 0.66, len = TAU - (h1 - h0);
    const pts = [];
    for (let i = 0; i <= 36; i++) pts.push(at(h1 + len * i / 36, R));
    part(() => {
      for (let i = 0; i < 36; i++) {
        const u = (i + 0.5) / 36, r = 4 + Math.sin(u * Math.PI) * 2.4;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, SN);
      }
      for (let i = 1; i < 36; i++) {
        const q = h1 + len * i / 36, p = at(q, R - 3.4), s = at(q, R - 1.8);
        line(p[0], p[1], s[0], s[1], i % 2 ? GOLD[3] : GOLD[4], true);
        if (i % 3 === 0) {
          const d = at(q, R + 2);
          ell(d[0], d[1], 1.6, 1.6, SN[1], true);
          px(d[0] - 0.5, d[1] - 0.5, SN[4], true);
        }
      }
    });
    const phase = f % 16 < 8;
    [[h0, 1, phase], [h1, -1, !phase]].forEach(([q, dir, out]) => {
      const H = (along, side) => at(q + dir * along / R, R + side);
      if (out) {
        const a = H(7, 0), b = H(11, 0), c = H(13.5, -2.4), d = H(13.5, 2.4);
        line(a[0], a[1], b[0], b[1], RED[2]);
        line(b[0], b[1], c[0], c[1], RED[2]);
        line(b[0], b[1], d[0], d[1], RED[2]);
      }
      part(() => {
        const p = H(0, 0), s = H(5, 0);
        seg(p[0], p[1], s[0], s[1], 6.6, 4.4, SN);
      });
      const e = H(3, 3), e2 = H(3, -3);
      for (const p of [e, e2]) {
        part(() => { ell(p[0], p[1], 2, 2, GOLD[3]); });
        px(p[0], p[1], K);
      }
      const n1 = H(8, 1.4), n2 = H(8, -1.4);
      px(n1[0], n1[1], SN[0]); px(n2[0], n2[1], SN[0]);
      const b0 = H(-2, 4), b1 = H(3, 5.5);
      line(b0[0], b0[1], b1[0], b1[1], SN[0], true);
    });
    if (f % 16 === 8 || f % 16 === 9) spark(cx, cy, 3, GOLD[2], GOLD[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amphisbaena_16bit;
},
function(){
const krampus_16bit = (() => {
  // 鎖を鳴らすクランプス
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
    const bob = Math.round(Math.sin(a * 2) * 0.8), sw = Math.sin(a * 2);
    const FUR = ["#161020", "#2a2034", "#40324a", "#5c4a66", "#86708c"];
    const fur = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, FUR);
      const n = Math.round((rx + ry) * 0.9);
      for (let i = 0; i < n; i++) {
        const q = i * TAU / n, x = cx + Math.cos(q) * rx, y = cy + Math.sin(q) * ry;
        seg(x, y, x + Math.cos(q) * 2, y + Math.sin(q) * 2 + 1.5, 1.3, 0.3, FUR[1 + (Math.sin(q) < 0 ? 1 : 0)]);
      }
      for (let i = 0; i < rx * 2; i++) {
        const x = cx - rx * 0.75 + (i * 7) % (rx * 1.5), y = cy - ry * 0.7 + (i * 5) % (ry * 1.4);
        line(x, y, x - 1, y + 2, i % 2 ? FUR[3] : FUR[0], true);
      }
    };
    // 背の籠
    part(() => {
      poly([[41, 24 + bob], [60, 22 + bob], [57, 46 + bob], [45, 48 + bob]], TAN.slice(0, 4));
      for (let y = 27; y < 47; y += 4) rect(40, y + bob, 22, 1, BRN[1], true);
      for (let x = 43; x < 60; x += 4) line(x, 23 + bob, x - 1, 47 + bob, BRN[2], true);
      seg(41, 24 + bob, 60, 22 + bob, 1.6, 1.6, BRN.slice(1));
    });
    part(() => { seg(52, 22 + bob, 56, 14 + bob, 1.2, 0.8, BRN); seg(48, 23 + bob, 48, 16 + bob, 1.4, 0.8, BRN); });
    // 脚とひづめ
    for (const x of [25, 41]) {
      part(() => { seg(x, 46, x + (x < 33 ? -2 : 2), 55, 4.5, 3, FUR); });
      part(() => { const X = x + (x < 33 ? -2 : 2); poly([[X - 3, 54], [X + 3, 54], [X + 4, 60], [X - 4, 60]], GRY.slice(1, 4)); line(X, 57, X, 60, K); });
    }
    part(() => { fur(33, 39 + bob, 13, 12); });
    part(() => { path([[43, 33 + bob], [50, 40 + bob], [46, 47 + bob]], 3.8, 3, FUR); ell(46, 48 + bob, 3, 3, GRY.slice(1, 4)); });
    // 角
    for (const m of [1, -1]) {
      const X = x => 31 + (x - 31) * m;
      part(() => {
        const p = bez([X(24), 16 + bob], [X(20), 5 + bob], [X(7), 6 + bob], [X(11), 18 + bob], 14);
        path(p, 3.6, 0.8, TAN.slice(0, 4));
        for (let i = 2; i < 12; i += 3) seg(p[i][0] - 2, p[i][1] + 2.4, p[i][0] + 2, p[i][1] - 2.4, 0.5, 0.5, BRN[1], true);
      });
      part(() => { poly([[X(21), 23 + bob], [X(14), 21 + bob], [X(21), 29 + bob]], FUR.slice(2)); });
    }
    part(() => { fur(31, 23 + bob, 11, 10); });
    part(() => { ell(31, 26 + bob, 8, 8, ["#4a2438", "#70384c", "#985058", "#c07468"]); });
    for (const m of [1, -1]) {
      const X = x => 31 + (x - 31) * m;
      rect(X(27) - 1, 23 + bob, 3, 2, GOLD[3]); px(X(27), 24 + bob, K);
      seg(X(23), 19 + bob, X(29), 22 + bob, 1.4, 0.8, FUR[0]);
    }
    part(() => { ell(31, 27 + bob, 2.6, 2, ["#70384c", "#985058", "#c07468"]); });
    rect(26, 30 + bob, 11, 3, "#24060e");
    px(27, 30 + bob, W); px(27, 31 + bob, W); px(35, 30 + bob, W); px(35, 31 + bob, W);
    const tx = Math.round(Math.sin(a * 3) * 2);
    part(() => {
      path([[31, 32 + bob], [31, 38 + bob], [31 + tx, 43 + bob]], 2.8, 2, RED.slice(1));
      line(31, 33 + bob, 31 + tx * 0.6, 41 + bob, RED[1], true);
    }, RED[0]);
    // 腕と鎖
    const hx = 14 + Math.round(sw * 1), hy = 35 + bob - Math.round(Math.abs(sw) * 2);
    part(() => { path([[23, 34 + bob], [15, 41 + bob], [hx, hy]], 3.8, 3, FUR); });
    let x = hx, y = hy + 3;
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI / 2 + Math.sin(a * 2 - i * 0.45) * 0.55 * (i / 6 + 0.3);
      const X = x, Y = y;
      part(() => {
        if (i % 2) seg(X, Y - 0.5, X + Math.cos(ang) * 2.5, Y + Math.sin(ang) * 2.5, 1, 1, GRY[3]);
        else { ell(X, Y + 1, 2.3, 2.6, GRY.slice(2)); px(X, Y + 1, K); }
      });
      x += Math.cos(ang) * 3; y += Math.sin(ang) * 3;
      if (y > 57) break;
    }
    part(() => { ell(hx, hy, 3.4, 3.2, GRY.slice(1, 4)); });
    if (f % 12 < 3) { line(8, 52, 6, 50, GOLD[3]); line(8, 56, 5, 57, GOLD[3]); }
    // 白い息
    const t = f % 24;
    if (t < 18) {
      const bx = 22 - t * 0.8, by = 30 + bob - t * 0.15;
      part(() => {
        ell(bx, by, 1.5 + t * 0.14, 1.3 + t * 0.12, WHT.slice(2));
        if (t > 5) ell(bx - 3, by - 2, 1 + t * 0.08, 1 + t * 0.07, WHT.slice(2));
      }, WHT[0]);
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
return krampus_16bit;
},
function(){
const tea_stone_mill_16bit = (() => {
  // 抹茶を挽く茶臼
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
    const ST = ["#1c1a28", "#2e2c3e", "#454458", "#62627a", "#8c8ea4"];
    const MT = ["#3c6418", "#5c9020", "#88c02c", "#b4e04c", "#e0f890"];
    function drum(cy, rx, ry, h) {
      part(() => {
        area(33 - rx, cy, 33 + rx, cy + h + ry, (x, y) => {
          const nx = (x - 33) / rx;
          if (Math.abs(nx) > 1) return null;
          if (y > cy + h + ry * Math.sqrt(1 - nx * nx)) return null;
          return pick(ST, 0.62 - nx * 0.42 - Math.max(0, nx * nx - 0.6) * 0.5);
        });
        ell(33, cy, rx, ry, ST[3]);
        ell(33, cy, rx - 2.5, ry - 1.4, ST[2]);
        for (let i = 0; i < 30; i++) px(33 - rx + (i * 11) % (rx * 2), cy + (i * 7) % (h + 2), i % 3 ? ST[1] : ST[4], true);
      });
    }
    part(() => {
      ell(33, 53, 28, 7.5, BRN.slice(1));
      ell(33, 51.5, 24.5, 5, BRN[1]);
    });
    drum(41, 21, 6, 8);
    part(() => {
      ell(33, 40, 18.5, 5.2, MT.slice(1));
      for (let i = 0; i < 26; i++) px(16 + (i * 13) % 35, 38 + (i * 3) % 7, i % 2 ? MT[4] : MT[1], true);
    }, MT[0]);
    drum(27, 16, 6, 10);
    for (let x = 20; x < 48; x += 4) rect(x, 36, 1, 4, ST[0], true);
    part(() => { ell(29, 26, 4, 1.8, ST[0]); });
    ell(29, 26, 2.5, 1, MT[2]);
    // 横柄
    const hx = 33 + Math.cos(a) * 21, hy = 25 + Math.sin(a) * 7;
    const sx = 33 + Math.cos(a) * 9, sy = 26 + Math.sin(a) * 3;
    const front = () => {
      part(() => { seg(sx, sy, hx, hy, 2.2, 2.2, BRN.slice(1)); });
      part(() => { seg(hx, hy + 1, hx, hy - 10, 2.6, 2.6, TAN); ell(hx, hy - 10, 2.6, 1.4, TAN[4]); });
    };
    part(() => { ell(33, 26, 3, 1.5, ST[1]); });
    front();
    // 舞い落ちる粉
    for (let i = 0; i < 18; i++) {
      const t = (f * 2 + i * 11) % 48 / 48;
      const q = 0.15 + ((i * 7) % 18) / 18 * (Math.PI - 0.3);
      const x = 33 + Math.cos(q) * (17 + t * 5), y = 33 + Math.sin(q) * 6 + t * t * 14;
      px(x, y, i % 3 ? MT[3] : MT[4]);
      if (i % 4 === 0) px(x, y - 1, MT[2]);
    }
    const grow = 0.7 + 0.3 * (1 - Math.cos(a)) / 2;
    for (const [x, y, r] of [[12, 52, 6], [54, 53, 5.5], [25, 56, 5], [43, 57, 4.5]]) {
      part(() => {
        const R = r * grow;
        poly([[x - R, y + 2], [x - R * 0.4, y - R * 0.45], [x, y - R * 0.7], [x + R * 0.5, y - R * 0.35], [x + R, y + 2], [x + R * 0.4, y + 3], [x - R * 0.4, y + 3]], MT.slice(1));
      }, MT[0]);
    }
    if (f % 16 < 6) spark(49, 45, 2 - Math.floor(f % 16 / 2), MT[3]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tea_stone_mill_16bit;
}
]);
