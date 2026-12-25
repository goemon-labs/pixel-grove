window.pixelBatch("4661-16bit",[
function(){
const surgical_robot_16bit = (() => {
  // 手術支援ロボット
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#3a4258","#596582","#8290ac","#b4c0d6","#e6eefa"];
  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const DARK = ["#14101c","#251c30","#382c48","#50426a","#8676a8"];

  const SHELL = ["#7c84a8", "#a8b0cc", "#d2d8ea", "#eef2fa", "#ffffff"];
  const DRAPE = ["#0e4648", "#166464", "#228882", "#38aca0", "#6cd4c4"];
  function joint(x, y, r, lit) {
    layer(() => ell(x, y, r, r, SHELL));
    ell(x, y, r * 0.5, r * 0.5, lit ? "#8ef0ff" : "#2b79c4");
    put(x - 1, y - 1, "#ffffff");
  }
  function scene(f, p) {
    // 支柱と天板
    layer(() => box(29, 7, 10, 18, SHELL, 2));
    layer(() => box(15, 5, 38, 9, SHELL, 4));
    layer(() => box(25, 7, 18, 5, DARK, 1));
    for (let i = 0; i < 4; i++) rect(27 + i * 4, 9, 2, 2, (f + i * 6) % 24 < 12 ? "#8ef0ff" : "#2b79c4");
    // 手術台
    layer(() => box(8, 53, 53, 8, DRAPE, 3));
    layer(() => ell(34, 53, 19, 5, DRAPE));
    layer(() => ell(34, 53, 7, 2.6, ["#d4856a", "#efac86", "#fdcca4"]), "#0e4648");
    layer(() => box(20, 61, 29, 3, STEEL));
    const d1 = Math.sin(p), d2 = Math.sin(p + 2.1), d3 = Math.sin(p + 4.2);
    const arms = [
      { s: [18, 11], e: [R(12 + 2 * d1), R(27 + 2 * d1)], w: [R(19 + 3 * d1), R(39 + 2 * d2)], tip: [R(29 + 2 * d1), R(50 + d2)] },
      { s: [50, 11], e: [R(56 + 2 * d3), R(27 + 2 * d2)], w: [R(49 + 3 * d3), R(39 + 2 * d3)], tip: [R(39 + 2 * d3), R(50 + d1)] },
      { s: [34, 14], e: [R(40 + 3 * d2), R(23 + d2)], w: [R(34 + 2 * d2), R(33 + 3 * d3)], tip: [R(34 + 2 * d2), R(43 + 3 * d3)] }
    ];
    arms.forEach((a, i) => {
      layer(() => curve([a.s, a.e], 3.4, 3, SHELL));
      layer(() => curve([a.e, a.w], 2.8, 2.4, SHELL));
      layer(() => seg(a.w[0], a.w[1], a.tip[0], a.tip[1], 1, 0.9, STEEL));
      joint(a.s[0], a.s[1], 3.6, (f + i * 8) % 24 < 12);
      joint(a.e[0], a.e[1], 4.2, (f + i * 8 + 6) % 24 < 12);
      joint(a.w[0], a.w[1], 3.4, (f + i * 8 + 12) % 24 < 12);
    });
    const open = R(1.5 + 1.5 * Math.sin(p * 3));
    // はさみ・鉗子・内視鏡
    const s = arms[0].tip, t = arms[1].tip, c = arms[2].tip;
    layer(() => { seg(s[0], s[1], s[0] + 4, s[1] + 2 - open, 1, 0.6, STEEL); seg(s[0], s[1], s[0] + 2 - open, s[1] + 4, 1, 0.6, STEEL); });
    layer(() => { seg(t[0], t[1], t[0] - 4, t[1] + 2 - open, 0.9, 0.9, GOLD); seg(t[0], t[1], t[0] - 2 + open, t[1] + 4, 0.9, 0.9, GOLD); });
    layer(() => box(c[0] - 3, c[1], 7, 6, DARK, 2));
    rect(c[0] - 1, c[1] + 4, 3, 2, "#d8fbff");
    for (let k = 1; k < 5; k++) if (c[1] + 6 + k < 52) { dot(c[0] - k, c[1] + 6 + k, "#8ef0ff"); dot(c[0] + k, c[1] + 6 + k, "#8ef0ff"); }
    put(12, 57, "#8ef0ff"); put(56, 57, "#8ef0ff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return surgical_robot_16bit;
},
function(){
const afro_hair_16bit = (() => {
  // アフロヘア
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const SKIN = ["#a85a4a","#d4856a","#efac86","#fdcca4","#ffe6c8"];

  const HAIR = ["#1e0e0c", "#361a12", "#52281a", "#743a22", "#9c5630"];
  function scene(f, p) {
    const b = Math.sin(p * 2) * Math.exp(-((f % 24) / 14));
    const sq = b * 0.12, cy = R(28 + sq * 14), rx = 21.8 * (1 + sq), ry = 21 * (1 - sq);
    // 肩
    layer(() => ell(34, 65, 19, 10, ["#1c6a7a", "#2a92a0", "#44b8c0", "#80dcd8"]));
    for (let y = 63; y < S; y++) for (let x = 0; x < S; x++) g[y * S + x] = "";
    layer(() => box(30, 49, 9, 8, SKIN));
    // アフロ
    layer(() => {
      for (let i = 0; i < 18; i++) {
        const a = i * TAU / 18 + 0.1;
        ell(34 + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * ry * 0.86, 6, 6, HAIR);
      }
      ell(34, cy, rx * 0.95, ry * 0.95, HAIR);
    });
    // 巻き毛の模様
    for (let i = 0; i < 70; i++) {
      const a = hash(i + 2) * TAU, d = Math.sqrt(hash(i + 80)) * 0.92;
      const x = R(34 + Math.cos(a) * rx * d), y = R(cy + Math.sin(a) * ry * d);
      const lit = (x - 34) / rx + (y - cy) / ry;
      const hi = lit < -0.5 ? "#c87a44" : lit < 0.3 ? "#9c5630" : "#52281a";
      put(x, y - 1, hi); put(x + 1, y - 1, hi); put(x - 1, y, hi);
      put(x - 1, y + 1, "#1e0e0c"); put(x, y + 2, "#1e0e0c"); put(x + 1, y + 1, "#1e0e0c");
    }
    // 顔
    const fy = R(41 + sq * 8);
    layer(() => { ell(21, fy + 1, 3, 4, SKIN); ell(47, fy + 1, 3, 4, SKIN); });
    layer(() => ell(34, fy, 13, 13, SKIN));
    layer(() => {
      for (let i = 0; i < 6; i++) ell(23.5 + i * 4.2, fy - 11 + (i === 0 || i === 5 ? 2 : 0), 3.8, 3.4, HAIR);
    }, "#1e0e0c");
    const blink = (f + 12) % 24 < 3;
    for (const x of [28, 38]) {
      if (blink) line(x, fy + 1, x + 2, fy + 1, K);
      else { rect(x, fy - 1, 3, 4, K); put(x, fy - 1, "#ffffff"); put(x + 1, fy - 1, "#ffffff"); }
      line(x - 1, fy - 4, x + 3, fy - 4, "#52281a");
    }
    put(34, fy + 4, "#d4856a");
    line(31, fy + 7, 37, fy + 7, "#6e1020"); line(32, fy + 8, 36, fy + 8, "#f4524a"); line(33, fy + 9, 35, fy + 9, "#a31a2c");
    rect(24, fy + 4, 3, 2, "#ff8a72"); rect(42, fy + 4, 3, 2, "#ff8a72");
    // 黄色い櫛
    const kx = R(34 + rx * 0.52), ky = R(cy - ry * 0.72);
    layer(() => {
      for (let i = 0; i < 6; i++) seg(kx - 6 + i * 2.6, ky - 1 + i * 1.5, kx - 10 + i * 2.6, ky + 5 + i * 1.5, 0.7, 0.7, GOLD);
    });
    layer(() => curve([[kx - 7, ky - 3], [kx + 9, ky + 6]], 2.4, 2.4, GOLD));
    if (f % 24 < 10) spark(9, 12, 2, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return afro_hair_16bit;
},
function(){
const chinese_ring_puzzle_16bit = (() => {
  // 知恵の輪
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const SILVER = ["#3a4464", "#63709a", "#97a6c8", "#cdd8ee", "#ffffff"];
  const PEWTER = ["#4c3a50", "#7a627a", "#ab909c", "#dcc4c0", "#fff4e4"];
  function piece(cx, cy, ang, dir, ramp, from, to) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tr = q => [cx + q[0] * cs - q[1] * sn, cy + q[0] * sn + q[1] * cs];
    const pts = [];
    for (let i = from; i <= to; i++) {
      const a = 0.55 + i / 32 * (TAU - 1.1);
      pts.push(tr([dir * Math.cos(a) * 13, Math.sin(a) * 17]));
    }
    layer(() => {
      curve(pts, 3.2, 3.2, ramp);
      if (from === 0) {
        const s = 0.55;
        const p0 = [dir * Math.cos(s) * 13, Math.sin(s) * 17];
        curve([tr(p0), tr([dir * 5, 8]), tr([dir * 9, 3])], 2.6, 2.4, ramp);
        const q = tr([dir * 9, 3]);
        ell(q[0], q[1], 3.8, 3.8, ramp);
      }
      if (to === 32) {
        const e = TAU - 0.55;
        const p0 = [dir * Math.cos(e) * 13, Math.sin(e) * 17];
        curve([tr(p0), tr([dir * 5, -8]), tr([dir * 9, -3])], 2.6, 2.4, ramp);
        const q = tr([dir * 9, -3]);
        ell(q[0], q[1], 3.8, 3.8, ramp);
      }
    });
  }
  function scene(f, p, t) {
    const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
    const twist = ease((t - 0.18) / 0.2) - ease((t - 0.78) / 0.18);
    const sep = ease((t - 0.36) / 0.16) - ease((t - 0.66) / 0.16);
    const wig = t < 0.18 ? 0.12 * Math.sin(t / 0.18 * TAU * 2) : 0;
    const d = 7 + sep * 4, a1 = wig - twist * 0.65, a2 = -wig + twist * 0.65, dy = R(3 * twist);
    const A = [34 - d, 33 - dy], B = [34 + d, 35 + dy];
    piece(A[0], A[1], a1, 1, SILVER, 0, 32);
    piece(B[0], B[1], a2, -1, PEWTER, 0, 32);
    if (sep < 0.35) {
      const cs = Math.cos(a1), sn = Math.sin(a1);
      const pts = [];
      for (let i = 2; i <= 9; i++) {
        const a = 0.55 + i / 32 * (TAU - 1.1);
        pts.push([A[0] + Math.cos(a) * 13 * cs - Math.sin(a) * 17 * sn, A[1] + Math.cos(a) * 13 * sn + Math.sin(a) * 17 * cs]);
      }
      layer(() => curve(pts, 3.2, 3.2, SILVER));
    }
    if (sep > 0.9) { spark(34, 14, f % 8 < 4 ? 3 : 2, "#ffd54a"); spark(34, 54, f % 8 < 4 ? 1 : 2, "#ffd54a"); }
    else if (twist > 0.3 && f % 6 < 3) { spark(34, 9, 1, "#cdd8ee"); spark(34, 59, 1, "#cdd8ee"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return chinese_ring_puzzle_16bit;
},
function(){
const home_beer_server_16bit = (() => {
  // 家庭用ビールサーバー
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#3a4258","#596582","#8290ac","#b4c0d6","#e6eefa"];
  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const DARK = ["#14101c","#251c30","#382c48","#50426a","#8676a8"];

  const GLOSS = ["#0c0a14", "#181424", "#282236", "#433a58", "#8c84ac"];
  const BEER = ["#9a5208", "#cc7a0c", "#eea418", "#ffc830", "#ffe878"];
  function scene(f, p, t) {
    const fill = t < 0.84 ? t / 0.84 : 1 - (t - 0.84) / 0.16;
    const pour = t < 0.84;
    const level = R(50 - 13 * fill);
    // 本体
    layer(() => box(6, 57, 55, 6, DARK, 2));
    layer(() => box(7, 9, 27, 49, GLOSS, 6));
    layer(() => ell(20, 11, 11, 5, STEEL));
    line(11, 17, 11, 52, "#8c84ac"); line(12, 16, 12, 30, "#dadfee");
    layer(() => box(16, 26, 13, 15, STEEL, 3));
    layer(() => ell(22.5, 33.5, 4.5, 4.5, GOLD));
    put(21, 31, "#ffffff"); put(20, 32, "#ffffff");
    rect(17, 47, 3, 2, pour ? "#8ef0ff" : "#2b79c4"); rect(23, 47, 3, 2, "#f4524a");
    // 注ぎ口とレバー
    layer(() => curve([[32, 20], [42, 20], [46, 23], [46, 29]], 3.4, 2.4, STEEL));
    const lv = pour ? 3 : -2;
    layer(() => seg(40, 18, 40 + lv, 8, 1.6, 1.6, STEEL));
    layer(() => ell(40 + lv, 8, 3, 4, ["#14101c", "#382c48", "#50426a", "#8676a8"]));
    // ジョッキ
    layer(() => curve([[55, 39], [62, 41], [62, 49], [55, 53]], 2.6, 2.6, ["#7aa0c4", "#b8d8ee", "#e4f6ff", "#ffffff"]), "#2b3a66");
    layer(() => box(36, 32, 21, 27, ["#9cc0e0", "#d0ecfc", "#e8f8ff", "#c0e0f4", "#8ab0d4"], 3), "#2b3a66");
    for (let y = level; y <= 55; y++) for (let x = 39; x <= 53; x++) put(x, y, pick(BEER, 1 - Math.abs((x - 39) / 14 - 0.3) * 1.1));
    for (let i = 0; i < 9; i++) {
      const u = (f / 24 + hash(i + 4)) % 1;
      const y = 54 - u * (54 - level);
      if (y > level + 1) put(40 + hash(i) * 12, y, "#fff6c0");
    }
    line(39, 36, 39, 54, "#ffffff"); line(51, 40, 51, 52, "#ffe878");
    if (pour) {
      for (let y = 29; y < level; y++) {
        put(45, y, "#ffc830"); put(46, y, (y + f) % 5 < 2 ? "#fff6c0" : "#eea418"); put(47, y, "#cc7a0c");
      }
    }
    // 泡
    const foam = 0.35 + 0.65 * fill;
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const w = Math.sin(p * 3 + i * 2) * 0.5;
        ell(40 + i * 3.3, level - 1 - (i % 2) * 2 * foam + w, 3.4, 2 + 2.4 * foam, ["#c8b48c", "#e8dcc0", "#fff6e0", "#ffffff"]);
      }
      rect(39, level - 1, 15, 2, "#fff6e0");
    }, "#8a6a3c");
    if (fill > 0.75) { layer(() => ell(55, level + 1, 2.4, 3.4, ["#e8dcc0", "#fff6e0", "#ffffff"]), "#8a6a3c"); }
    line(36, 32, 56, 32, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return home_beer_server_16bit;
},
function(){
const root_beer_float_16bit = (() => {
  // ルートビアフロート
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = ["#6e1020","#a31a2c","#d42e36","#f4524a","#ff8a72"];

  const SODA = ["#1e0a0c", "#3a1410", "#5c2416", "#84381c", "#b85c2a"];
  const VANILLA = ["#c89a5c", "#e8c884", "#fbe4ac", "#fff4d0", "#fffdf0"];
  const FOAM = ["#b88458", "#d8ac7c", "#f0d0a4", "#fce8c8", "#fff8ea"];
  const ICE = ["#6a90b8", "#9cc4e0", "#cce8f8", "#e8f8ff", "#ffffff"];
  function scene(f, p, t) {
    // ストロー
    layer(() => curve([[37, 40], [46, 9], [54, 6]], 2.3, 2.3, RED));
    for (let k = 0; k < 6; k++) line(37 + k * 1.5, 34 - k * 5, 41 + k * 1.5, 33 - k * 5, "#ffffff");
    // 取っ手とジョッキ
    layer(() => curve([[46, 34], [57, 35], [60, 45], [56, 53], [46, 55]], 4, 4, ICE), "#2b3a66");
    layer(() => box(9, 29, 39, 34, ICE, 5), "#2b3a66");
    for (let y = 36; y <= 58; y++) for (let x = 13; x <= 43; x++) {
      const u = (x - 13) / 30;
      put(x, y, pick(SODA, 0.95 - Math.abs(u - 0.3) * 1.15 - (y - 36) / 90));
    }
    for (const x of [20, 29, 38]) { line(x, 39, x, 57, "#84381c"); line(x + 1, 40, x + 1, 56, "#5c2416"); }
    line(15, 39, 15, 55, "#ffffff"); line(16, 41, 16, 50, "#e8b080");
    for (let i = 0; i < 16; i++) {
      const u = (f / (i % 2 ? 24 : 48) + hash(i + 11)) % 1;
      const x = 17 + hash(i + 2) * 24, y = 57 - u * 20;
      put(x, y, "#e8a868");
      if (i % 3 === 0) put(x, y - 1, "#fff0d0");
    }
    for (let i = 0; i < 22; i++) {
      const x = 10 + hash(i + 31) * 36, y = hash(i + 61) < 0.5 ? 58 + hash(i) * 4 : 31 + hash(i) * 28;
      if (x < 17 || x > 41 || y > 57) { put(x, y, "#ffffff"); put(x + 1, y, "#cce8f8"); }
    }
    // アイス
    const bob = R(Math.sin(p));
    layer(() => {
      ell(27, 23 + bob, 13, 12, VANILLA);
      for (let i = 0; i < 6; i++) ell(17 + i * 4, 31 + bob + (i % 2), 3.2, 2.8, VANILLA);
    }, "#6e4420");
    for (const s of [[22, 21], [31, 19], [28, 27], [34, 25], [20, 27], [25, 16]]) put(s[0], s[1] + bob, "#c89a5c");
    put(21, 16 + bob, "#ffffff"); put(22, 15 + bob, "#ffffff"); put(23, 15 + bob, "#ffffff");
    // 盛り上がる泡
    layer(() => {
      for (let i = 0; i < 8; i++) {
        const g2 = 0.5 + 0.5 * Math.sin(p * 2 + i * 1.9);
        ell(13 + i * 4.4, 35 - g2 * 2, 3 + g2 * 1.6, 2.8 + g2 * 1.5, FOAM);
      }
    }, "#6e4420");
    layer(() => { ell(11, 40, 2.6, 4 + Math.sin(p), FOAM); ell(32, 40, 2.2, 3 + Math.sin(p + 2), FOAM); }, "#6e4420");
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i / 6) % 1;
      if (u < 0.7) dot(5 + (i % 3) * 3 + (i > 2 ? 38 : 0), 24 - u * 14 + (i % 2) * 3, "#f0d0a4");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return root_beer_float_16bit;
},
function(){
const herbarium_bottle_16bit = (() => {
  // ハーバリウム
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const WOOD = ["#4a2618","#6e3b20","#97562b","#bd7a3c","#e0a45c"];
  const BLUE = ["#1c2a66","#2b479c","#3f70cc","#62a2ec","#a8d6ff"];
  const ORANGE = ["#8a2e14","#c04a18","#ea7020","#ff9c32","#ffc86a"];

  const GLASS = ["#c89a3c", "#e8c468", "#f8e090", "#fff0b4", "#f0d478"];
  const LEAFY = ["#2c5a30", "#478a3c", "#74b450"];
  function bloom(x, y, ramp, center, n) {
    layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + n;
        ell(x + Math.cos(a) * 2.8, y + Math.sin(a) * 2.8, 2.5, 2.5, ramp);
      }
    }, "#5c3a18");
    rect(x - 1, y - 1, 2, 2, center);
  }
  function scene(f, p, t) {
    // 瓶
    layer(() => {
      box(27, 9, 15, 10, ["#9cc0e0", "#e4f6ff", "#ffffff", "#b8d8ee"]);
      box(19, 16, 31, 47, ["#9cc0e0", "#d0ecfc", "#ffffff", "#c0e0f4", "#8ab0d4"], 7);
    }, "#2b3a66");
    for (let y = 18; y <= 60; y++) for (let x = 21; x <= 47; x++) {
      const dx = Math.max(26 - x, x - 42, 0), dy = Math.max(23 - y, y - 55, 0);
      if (dx * dx + dy * dy <= 30) put(x, y, pick(GLASS, 1 - Math.abs((x - 21) / 26 - 0.35) * 1.1));
    }
    line(23, 19, 45, 19, "#ffffff");
    // 茎と葉
    const d = k => R(1.6 * Math.sin(p + k));
    const stems = [[30, 59, 28, 22], [34, 60, 40, 28], [38, 58, 30, 36]];
    stems.forEach((s, i) => {
      const path = bez([s[0], s[1]], [(s[0] + s[2]) / 2 + 7 * (i === 1 ? -1 : 1), (s[1] + s[3]) / 2], [s[2] + d(i), s[3]], 10);
      for (let k = 0; k < 10; k++) line(path[k][0], path[k][1], path[k + 1][0], path[k + 1][1], "#2c5a30");
      for (let k = 2; k < 9; k += 2) {
        const side = k % 4 ? 1 : -1;
        ell(path[k][0] + side * 3, path[k][1] - 1, 3, 1.4, LEAFY, -side * 0.6);
      }
    });
    const flowers = [[28, 25, BLUE, "#fff3a8", 0], [40, 31, ORANGE, "#6e1020", 1.4], [30, 39, ORANGE, "#6e1020", 2.6], [39, 47, BLUE, "#fff3a8", 4], [27, 52, BLUE, "#fff3a8", 5]];
    flowers.forEach((q, i) => bloom(q[0] + d(q[4]), q[1] + R(1.5 * Math.sin(p + i * 2)), q[2], q[3], i));
    for (let i = 0; i < 7; i++) {
      const u = (t + hash(i + 7)) % 1;
      put(23 + hash(i) * 22 + Math.sin(u * TAU), 58 - u * 38, "#ffffff");
    }
    // ガラスの光
    line(22, 24, 22, 52, "#ffffff"); line(23, 24, 23, 34, "#ffffff");
    line(46, 30, 46, 54, "#fff0b4");
    const sx = R(-18 + t * 66);
    for (let y = 18; y <= 60; y++) for (let k = 0; k < 3; k++) {
      const x = sx + R(y * 0.45) + k;
      if (x >= 21 && x <= 47 && GLASS.indexOf(g[y * S + x]) >= 0) put(x, y, k === 1 ? "#ffffff" : "#fffbe0");
    }
    // 栓
    layer(() => box(25, 8, 19, 4, GOLD, 1));
    layer(() => box(27, 4, 15, 5, WOOD, 2));
    put(31, 5, "#e0a45c"); put(36, 6, "#4a2618"); put(33, 4, "#f4c47c");
    if (f % 24 < 8) spark(54, 22, 2, "#fff3a8"); else spark(13, 44, 2, "#fff3a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return herbarium_bottle_16bit;
},
function(){
const memorize_sheet_16bit = (() => {
  // 暗記ペンと赤シート
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = ["#3a4258","#596582","#8290ac","#b4c0d6","#e6eefa"];
  const GREEN = ["#143d2c","#1f6238","#348c42","#5cb84c","#a0e06a"];
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];
  const DARK = ["#14101c","#251c30","#382c48","#50426a","#8676a8"];

  const PAPER = ["#d8ccb4", "#ece4d0", "#fbf6e8", "#fffdf6"];
  const MARK = ["#1e8c4c", "#2cb45c"];
  function scene(f, p) {
    // 帳面
    layer(() => poly([[9, 12], [59, 12], [62, 53], [6, 53]], ["#1c2a66", "#2b479c", "#3f70cc"]));
    layer(() => { poly([[10, 10], [33, 12], [33, 50], [9, 49]], PAPER); poly([[35, 12], [58, 10], [59, 49], [35, 50]], PAPER); }, "#8a7a68");
    line(34, 12, 34, 50, "#a9805e");
    // 罫線と書き込み（線だけ）と緑の塗り
    for (let r = 0; r < 6; r++) {
      const y = 16 + r * 6;
      for (const col of [0, 1]) {
        const x0 = col ? 38 : 11, w = 19;
        line(x0, y + 3, x0 + w, y + 3, "#b8d4ec");
        let x = x0;
        for (let k = 0; x < x0 + w - 1; k++) {
          const len = 2 + Math.floor(hash(r * 7 + col * 31 + k) * 4);
          const marked = (r + col * 2 + k) % 3 === 1;
          const x1 = Math.min(x0 + w, x + len);
          if (marked) rect(x, y - 1, x1 - x, 4, MARK[k % 2]);
          for (let i = x; i < x1; i++) { put(i, y, "#382c48"); if (i % 2) put(i, y + 1, "#382c48"); }
          x = x1 + 2;
        }
      }
    }
    // 赤シート
    const sx = R(22 - 15 * Math.cos(p));
    const hide = { "#1e8c4c": "#8c1624", "#2cb45c": "#8c1624", "#382c48": "#4a0c1c", "#b8d4ec": "#c83448" };
    layer(() => {
      for (let y = 7; y <= 45; y++) for (let x = sx; x < sx + 26; x++) {
        if ((x === sx || x === sx + 25) && (y === 7 || y === 45)) continue;
        const under = g[y * S + x];
        const base = y * S + x;
        put(x, y, "#e8485a");
      }
    }, "#8c1624");
    // 下の模様を赤越しに描き直す
    for (let r = 0; r < 6; r++) {
      const y = 16 + r * 6;
      for (const col of [0, 1]) {
        const x0 = col ? 38 : 11, w = 19;
        for (let i = x0; i <= x0 + w; i++) if (i > sx && i < sx + 25) put(i, y + 3, hide["#b8d4ec"]);
        let x = x0;
        for (let k = 0; x < x0 + w - 1; k++) {
          const len = 2 + Math.floor(hash(r * 7 + col * 31 + k) * 4);
          const marked = (r + col * 2 + k) % 3 === 1;
          const x1 = Math.min(x0 + w, x + len);
          if (!marked) for (let i = x; i < x1; i++) if (i > sx && i < sx + 25) { put(i, y, hide["#382c48"]); if (i % 2) put(i, y + 1, hide["#382c48"]); }
          x = x1 + 2;
        }
      }
    }
    for (let y = 13; y <= 45; y++) if (sx < 34 && sx + 25 > 34) put(34, y, "#b02238");
    line(sx + 17, 43, sx + 22, 36, "#ff8290"); line(sx + 14, 43, sx + 22, 31, "#ff8290");
    line(sx + 2, 10, sx + 2, 38, "#ffaab6"); line(sx + 4, 9, sx + 11, 9, "#ffaab6");
    line(sx + 24, 14, sx + 24, 43, "#c02a40");
    // 緑の太ペン
    layer(() => seg(22, 59, 50, 52, 4.4, 4.4, GREEN));
    layer(() => seg(20, 59.5, 14, 60, 3, 1.4, DARK));
    layer(() => seg(50, 52, 57, 50, 4.8, 4.8, ["#14401c", "#1f6238", "#2c7c40", "#3f9a4c"]));
    layer(() => seg(51, 48, 59, 46, 0.9, 0.9, STEEL));
    line(25, 56, 45, 51, "#d2ffb0");
    layer(() => seg(33, 56, 39, 55, 2.4, 2.4, WHITE));
    if (f % 24 < 8) spark(sx + 20, 13, 2, "#ffd6da");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return memorize_sheet_16bit;
},
function(){
const kite_surf_16bit = (() => {
  // カイトサーフィン
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const WOOD = ["#4a2618","#6e3b20","#97562b","#bd7a3c","#e0a45c"];
  const RED = ["#6e1020","#a31a2c","#d42e36","#f4524a","#ff8a72"];
  const BLUE = ["#1c2a66","#2b479c","#3f70cc","#62a2ec","#a8d6ff"];
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];
  const SKIN = ["#a85a4a","#d4856a","#efac86","#fdcca4","#ffe6c8"];
  const DARK = ["#14101c","#251c30","#382c48","#50426a","#8676a8"];
  const ORANGE = ["#8a2e14","#c04a18","#ea7020","#ff9c32","#ffc86a"];

  const SEA = ["#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4"];
  const SUIT = ["#14101c", "#251c30", "#382c48", "#50426a", "#726292"];
  function scene(f, p) {
    const jump = Math.max(0, Math.sin(p));
    const h = R(8 * jump), sway = R(2 * Math.sin(p));
    // 凧
    const top = q => [38 + 22 * q + sway, 5 + q * q * 18];
    const bot = q => [38 + 20 * q + sway, 17 + q * q * 9];
    const bands = [RED, ORANGE, GOLD, BLUE, GOLD, ORANGE, RED];
    layer(() => {
      for (let i = 0; i < 7; i++) {
        const a = -1 + i * 2 / 7, b = a + 2 / 7, m = a + 1 / 7;
        poly([top(a), top(m), top(b), bot(b), bot(m), bot(a)], bands[i].slice(1, 4));
      }
    });
    layer(() => { const pts = []; for (let i = 0; i <= 20; i++) pts.push(top(-1 + i / 10)); curve(pts, 1.6, 1.6, WHITE); });
    for (let i = 1; i < 7; i++) { const q = -1 + i * 2 / 7; line(top(q)[0], top(q)[1] + 1, bot(q)[0], bot(q)[1], K); }
    // 糸
    const rx = 23, ry = 43 - h;
    const bx = rx + 13, by = ry - 2;
    line(bot(-1)[0], bot(-1)[1] + 1, bx - 2, by - 3, "#596582");
    line(bot(1)[0], bot(1)[1] + 1, bx + 2, by + 3, "#596582");
    line(bot(-0.3)[0], bot(-0.3)[1] + 1, bx, by, "#8290ac");
    // 乗り手
    layer(() => { curve([[rx - 1, ry + 3], [rx - 8, ry + 7], [rx - 8, ry + 13]], 3.2, 2.2, SUIT); curve([[rx + 1, ry + 4], [rx + 7, ry + 8], [rx + 4, ry + 14]], 3.2, 2.2, SUIT); });
    layer(() => seg(rx + 1, ry - 5, rx - 2, ry + 3, 4.6, 4, ["#8a2e14", "#c04a18", "#ea7020", "#ff9c32"]));
    layer(() => ell(rx + 2, ry - 13, 5.2, 5.2, SKIN));
    layer(() => { ell(rx + 1, ry - 16, 5.8, 3.4, ["#4a2618", "#6e3b20", "#97562b", "#bd7a3c"]); seg(rx - 3, ry - 15, rx - 8, ry - 12 - R(jump * 3), 2.2, 0.8, WOOD); });
    rect(rx + 4, ry - 13, 2, 2, K); line(rx + 3, ry - 10, rx + 5, ry - 10, "#a85a4a");
    layer(() => curve([[rx + 1, ry - 6], [rx + 7, ry - 1], [bx, by]], 2.2, 1.6, SKIN));
    layer(() => seg(bx - 2, by - 4, bx + 2, by + 4, 1.2, 1.2, DARK));
    layer(() => ell(bx, by, 2, 2, SKIN));
    // 板
    const tilt = R(3 * jump);
    layer(() => curve([[rx - 16, ry + 15 + tilt], [rx - 10, ry + 17 + R(tilt / 2)], [rx + 7, ry + 17 - R(tilt / 2)], [rx + 14, ry + 14 - tilt]], 2.4, 2.4, ["#166464", "#38aca0", "#a0f0e0", "#e0fff8"]));
    // 波
    const wy = x => 55 + R(2 * Math.sin(x * 0.28 - p * 2) + Math.pow((x - 34) / 30, 4) * 3);
    layer(() => {
      for (let x = 6; x <= 62; x++) {
        const y0 = wy(x), y1 = 62 - R(Math.pow((x - 34) / 28, 6) * 4);
        for (let y = y0; y <= y1; y++) put(x, y, y === y0 ? "#ffffff" : y === y0 + 1 ? SEA[4] : y < y0 + 4 ? SEA[3] : y < y0 + 6 ? SEA[2] : SEA[1]);
      }
    }, "#12407c");
    for (let i = 0; i < 8; i++) { const x = 9 + (i * 7 + f % 24 * 7 / 24) % 50; line(x, 60 + (i % 2), x + 2, 60 + (i % 2), "#86d6f4"); }
    // しぶき
    const power = 1 - jump;
    for (let i = 0; i < 18; i++) {
      const u = (f / 16 + hash(i)) % 1;
      const x = rx - 6 - u * 10 + hash(i + 5) * (i % 3 === 0 ? 26 : 6), y = 54 - Math.sin(u * Math.PI) * (3 + hash(i + 9) * 9) * (0.4 + power * 0.6);
      dot(x, y, "#ffffff"); if (u < 0.5) { dot(x + 1, y, "#86d6f4"); dot(x, y + 1, "#86d6f4"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return kite_surf_16bit;
},
function(){
const washi_stack_16bit = (() => {
  // 手漉き和紙の束
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }


  const WASHI = ["#c4a882", "#dcc49c", "#eedcb8", "#f8ecd0", "#fff8e6"];
  function sheet(pts, seed, ramp) {
    layer(() => {
      poly(pts, ramp);
      for (let e = 0; e < pts.length; e++) {
        const a = pts[e], b = pts[(e + 1) % pts.length];
        const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 1; i < len; i += 2) {
          const x = a[0] + (b[0] - a[0]) * i / len, y = a[1] + (b[1] - a[1]) * i / len;
          const d = hash(seed + e * 40 + i);
          const horizontal = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
          const out = e < 2 ? -1 : 1;
          if (d > 0.35) put(x + (horizontal ? 0 : -out), y + (horizontal ? out : 0), ramp[ramp.length - 2]);
        }
      }
    }, "#8c6c4a");
  }
  function maple(cx, cy, r, ramp) {
    const pts = [];
    const lens = [1, 0.45, 0.9, 0.4, 0.7, 0.25, 0.25, 0.25, 0.7, 0.4, 0.9, 0.45];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * TAU / 12 + 0.25;
      pts.push([cx + Math.cos(a) * r * lens[i], cy + Math.sin(a) * r * lens[i] * 0.85]);
    }
    poly(pts, ramp);
    for (const i of [0, 2, 10, 4, 8]) line(cx, cy, cx + (pts[i][0] - cx) * 0.65, cy + (pts[i][1] - cy) * 0.65, "#ff9c6a");
    line(cx, cy, cx - 3, cy + r * 0.8, "#8a2e14");
  }
  function scene(f, p) {
    for (let i = 4; i >= 1; i--) {
      const j = (i % 2) * 2 - 1, y = i * 4;
      sheet([[16 + j, 22 + y], [56 + j, 20 + y], [61 + j, 40 + y], [7 + j, 42 + y]], i * 100, i % 2 ? ["#c4a882", "#d8c098", "#e8d4ae", "#f4e6c6"] : WASHI.slice(1));
    }
    const lift = 0.5 - 0.5 * Math.cos(p);
    const a = R(lift * 11), flutter = R(Math.sin(p * 3) * lift * 2);
    sheet([[16, 22], [56 - R(a * 0.5), 20 - a], [61 - a, 40 - a - flutter], [7, 42]], 7, WASHI);
    for (let i = 0; i < 50; i++) {
      const u = hash(i + 3), v = hash(i + 77);
      const x = R(17 - 7 * v + u * 38), y = R(24 + v * 15 - u * u * a * (1 - v * 0.3));
      if (WASHI.indexOf(g[y * S + x]) >= 0) { put(x, y, i % 3 ? "#d3ac83" : "#fffdf4"); if (i % 4 === 0) put(x + 1, y, "#d3ac83"); }
    }
    maple(23, 33, 11, ["#a31a2c", "#d42e36", "#f4524a", "#ff8a72"]);
    maple(46 - R(a * 0.45), 34 - R(a * 0.75), 9, ["#c04a18", "#ea7020", "#ff9c32", "#ffc86a"]);
    if (a > 7) { layer(() => maple(56, 10 + R(Math.sin(p * 2) * 2), 5, ["#a31a2c", "#d42e36", "#f4524a"])); }
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 3, y = 12 + i * 4 + R(Math.sin(p + i) * 2);
      if (lift > 0.3) { dot(x, y, "#dcc49c"); dot(x + 1, y, "#eedcb8"); dot(x + 2, y - 1, "#eedcb8"); }
    }
    if (f % 24 < 8) spark(60, 25, 2, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return washi_stack_16bit;
},
function(){
const sunscreen_tube_16bit = (() => {
  // 日焼け止め
  const S = 68, N = 48, TAU = Math.PI * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  const R = Math.round;

  const pick = (r, v) => typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  function put(x, y, c) {
    x = R(x); y = R(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = R(x); y = R(y);
    area(x, y, x + R(w) - 1, y + R(h) - 1, () => c);
  }
  // 球面陰影つき楕円
  function ell(cx, cy, rx, ry, r, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), m = Math.max(rx, ry);
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(r, -0.45 * (nx * cs - ny * sn) - 0.55 * (nx * sn + ny * cs) + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 多角形（配列色なら左上が明るいグラデーション）
  function poly(p, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (x, y) => {
      const sx = x + 0.013, sy = y + 0.017;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(r, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1)) : null;
    });
  }
  // 角丸の円筒面
  function box(x, y, w, h, r, rad) {
    x = R(x); y = R(y); w = R(w); h = R(h);
    const q = rad || 0;
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + q - px, px - (x + w - 1 - q), 0), dy = Math.max(y + q - py, py - (y + h - 1 - q), 0);
      if (dx * dx + dy * dy > q * q + 0.5) return null;
      const u = (px - x) / (w - 1 || 1);
      return pick(r, 1 - Math.abs(u - 0.28) * 1.2 - (py - y) / h * 0.12);
    });
  }
  // 太さが変化する曲線（管・腕・尾）
  function curve(p, r0, r1, r) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const m = Math.max(r0, r1) + 1, n = p.length - 1;
    area(a - m, b - m, e + m, f + m, (x, y) => {
      let best = 0, ox = 0, oy = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const rad = r0 + (r1 - r0) * (i + t) / n;
        const k = 1 - Math.sqrt(ex * ex + ey * ey) / rad;
        if (k >= 0 && (k > best || !ox && !oy)) { best = k; ox = ex / rad || 0.001; oy = ey / rad; }
      }
      return ox || oy ? pick(r, 0.56 - 0.35 * ox - 0.45 * oy) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, r) { curve([[x0, y0], [x1, y1]], r0, r1, r); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭線を引きながら重ね描き
  function layer(fn, edge) {
    const base = g, top = new Array(S * S).fill("");
    g = top;
    fn();
    g = base;
    const c = edge || K;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) continue;
      const x = i % S;
      if (base[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) base[i] = c;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭の外に置く光や粒
  function dot(x, y, c) { post.push([R(x), R(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function color(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
      if (!c) continue;
      const p = color(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#8a4a14","#c07a1c","#eaa92a","#ffd54a","#fff3a8"];
  const ORANGE = ["#8a2e14","#c04a18","#ea7020","#ff9c32","#ffc86a"];

  const BODY = ["#a8a0b4", "#d4ccd8", "#f4eee8", "#fffaf2", "#ffffff"];
  const CREAMY = ["#d8c8b0", "#efe4d0", "#fff8ea", "#ffffff"];
  function scene(f, p, t) {
    const out = 0.5 - 0.5 * Math.cos(p);
    // 太陽
    const sx = 51, sy = 16;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + t * TAU / 8;
      layer(() => seg(sx + Math.cos(a) * 8, sy + Math.sin(a) * 8, sx + Math.cos(a) * 11, sy + Math.sin(a) * 11, 1.4, 0.6, GOLD), "#8a4a14");
    }
    layer(() => ell(sx, sy, 6.5, 6.5, GOLD), "#8a4a14");
    // ボトル
    layer(() => box(10, 24, 26, 38, BODY, 8));
    layer(() => box(10, 42, 26, 16, ORANGE, 1));
    layer(() => box(13, 59, 20, 4, ORANGE, 2));
    layer(() => box(16, 18, 14, 8, ORANGE, 2));
    for (let x = 18; x < 29; x += 3) line(x, 19, x, 24, "#c04a18");
    layer(() => box(19, 13, 8, 6, BODY, 1));
    // 太陽の飾り
    layer(() => ell(23, 41, 7, 7, ["#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]), "#c04a18");
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(23 + Math.cos(a) * 9, 41 + Math.sin(a) * 9, 23 + Math.cos(a) * 10, 41 + Math.sin(a) * 10, "#ffd54a");
    }
    put(21, 40, "#6e3408"); put(25, 40, "#6e3408"); line(21, 43, 22, 44, "#6e3408"); line(22, 44, 24, 44, "#6e3408"); line(24, 44, 25, 43, "#6e3408");
    line(14, 29, 14, 39, "#ffffff"); line(15, 27, 15, 30, "#ffffff");
    // クリーム
    const len = out;
    layer(() => {
      curve(bez([23, 12], [23, 12 - 9 * len], [23 + 11 * len, 10 - 2 * len], 8), 2.8, 2.2 + len, CREAMY);
      ell(23 + 11 * len, 11 - 3 * len, 2 + 2.2 * len, 1.8 + 1.8 * len, CREAMY);
    }, "#a9805e");
    // 膜と日差し
    const glow = f % 12 < 6;
    layer(() => {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * 0.5 + i / 14 * Math.PI * 0.52; pts.push([54 + Math.cos(a) * 16, 13 + Math.sin(a) * 26]); }
      pts.reverse();
      curve(pts, 2, 2, glow ? ["#38aca0", "#8ef0ff", "#d8fbff", "#ffffff"] : ["#2b79c4", "#4eb4e4", "#8ef0ff", "#d8fbff"]);
    }, "#1d64a8");
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1;
      const hx = 41 + i * 4, hy = 33 + i * 4;
      const x = sx - 1 + (hx - sx + 1) * u, y = sy + 9 + (hy - sy - 9) * u;
      if (u < 0.7) { line(x, y, x - 1, y + 2, "#ffc62c"); dot(x + 1, y, "#fff3a8"); }
      else { const v = (u - 0.7) / 0.3; dot(hx + 4 + v * 9, hy + 3 - v * 2, "#ffc62c"); dot(hx + 5 + v * 9, hy + 3 - v * 2, "#fff3a8"); spark(hx + 2, hy + 3, 1, "#8ef0ff"); }
    }
    if (f % 24 < 8) spark(7, 18, 2, "#fff3a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill("");
    post.length = 0;
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return sunscreen_tube_16bit;
}
]);
