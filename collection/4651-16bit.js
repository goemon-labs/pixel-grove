window.pixelBatch("4651-16bit",[
function(){
const bathysphere_16bit = (() => {
  // 深海潜水球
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

  const SHELL = ["#1e2a40", "#324866", "#4e6c8c", "#7a9ab4", "#b8d2e0"];
  const GLASS = ["#0f2a54", "#17508a", "#2486bc", "#62c8dc", "#d8fbff"];
  function scene(f, p) {
    const y = R(2 * Math.sin(p)), cx = 29, cy = 37 + y;
    // 吊り鎖
    for (let i = 0; i < 4; i++) {
      const ly = 6 + i * 3.5 + (i * y) / 4;
      layer(() => {
        if (i % 2 === 0) { ell(cx, ly + 1, 3, 3, STEEL); rect(cx - 1, ly, 2, 3, K); }
        else seg(cx, ly - 1, cx, ly + 3, 1.3, 1.3, STEEL);
      });
    }
    // 探照灯の光
    const a = 0.32 + 0.3 * Math.sin(p * 2);
    const lx = 50, ly = 43 + y;
    area(lx, 14, 62, 62, (x, py) => {
      const dx = x - lx, dy = py - ly, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 4 || dist > 14) return null;
      const diff = Math.abs(Math.atan2(dy, dx) - a);
      if (diff > 0.48) return null;
      if (dist > 11 && (x + py) % 2) return null;
      return diff < 0.22 ? "#fff8b8" : "#ffdc6a";
    });
    // 脚
    layer(() => { seg(18, cy + 15, 14, cy + 21, 2.2, 2.2, STEEL); seg(40, cy + 15, 44, cy + 21, 2.2, 2.2, STEEL); });
    layer(() => { seg(10, cy + 22, 18, cy + 22, 1.6, 1.6, STEEL); seg(40, cy + 22, 48, cy + 22, 1.6, 1.6, STEEL); });
    layer(() => box(cx - 6, cy - 24, 13, 6, STEEL, 2));
    layer(() => ell(cx, cy, 20, 20, SHELL));
    // 帯と鋲
    for (let x = -19; x <= 19; x++) {
      const bend = R(4 * Math.sqrt(1 - x * x / 400));
      put(cx + x, cy + 9 + bend, K); put(cx + x, cy + 10 + bend, x < -6 ? "#b8d2e0" : "#7a9ab4");
      put(cx + x, cy + 11 + bend, "#324866"); put(cx + x, cy + 12 + bend, K);
      if ((x + 19) % 6 === 2) put(cx + x, cy + 10 + bend, "#fff3a8");
    }
    layer(() => ell(cx, cy - 2, 12, 12, GOLD));
    layer(() => ell(cx, cy - 2, 8, 8, GLASS));
    line(cx - 5, cy - 4, cx - 2, cy - 7, "#d8fbff");
    put(cx - 5, cy - 2, "#d8fbff");
    put(cx + 3, cy + 2, "#62c8dc");
    for (let k = 0; k < 8; k++) {
      const q = k * TAU / 8 + 0.39;
      put(cx + 10 * Math.cos(q), cy - 2 + 10 * Math.sin(q), "#8a4a14");
    }
    layer(() => { box(44, ly - 3, 6, 7, STEEL, 1); ell(50, ly, 3, 4.5, GOLD); });
    ell(51, ly, 1.3, 2.5, "#fffde0");
    // 泡
    for (let i = 0; i < 6; i++) {
      const u = ((f / N) * (i % 2 + 1) + hash(i + 3)) % 1;
      const bx = [7, 11, 53, 58, 47, 14][i] + Math.sin(u * TAU * 2 + i) * 2;
      const by = 58 - u * 50;
      dot(bx, by - 1, "#a8e8ff"); dot(bx - 1, by, "#ffffff"); dot(bx + 1, by, "#62c8dc"); dot(bx, by + 1, "#62c8dc");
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
return bathysphere_16bit;
},
function(){
const noh_stage_16bit = (() => {
  // 能舞台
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
  const WOOD = ["#4a2618","#6e3b20","#97562b","#bd7a3c","#e0a45c"];

  const BARK = ["#2c1a20", "#452a2a", "#63402f", "#85593a", "#a9794a"];
  const PINE = ["#0f3326", "#19523a", "#287044", "#45944a", "#7cba58"];
  function pine(x, y, rx, ry) {
    layer(() => { ell(x, y, rx, ry, PINE); ell(x - rx * 0.6, y + 1, rx * 0.55, ry * 0.8, PINE); ell(x + rx * 0.6, y + 1, rx * 0.55, ry * 0.8, PINE); }, "#143d2c");
  }
  function scene(f, p) {
    const lift = R(6 * Math.max(0, Math.sin(p)));
    // 鏡板と松
    layer(() => box(26, 20, 32, 29, ["#b98a4e", "#d6aa66", "#ecc87e", "#f8dc98", "#d6aa66"]));
    for (let x = 30; x < 58; x += 5) line(x, 21, x, 47, "#c59a5a");
    layer(() => curve([[39, 48], [40, 41], [45, 36], [42, 30], [43, 25]], 3.2, 1.2, WOOD));
    seg(43, 36, 50, 33, 1.2, 0.8, WOOD);
    pine(42, 25, 8, 4);
    pine(51, 33, 5, 3);
    pine(34, 34, 6, 3);
    pine(49, 41, 5, 2.6);
    // 橋掛かり
    layer(() => box(5, 30, 17, 19, ["#6b3f28", "#855236", "#9c6642"]));
    layer(() => poly([[5, 23], [22, 25], [23, 30], [5, 29]], BARK));
    line(5, 23, 21, 25, "#ffd54a");
    // 揚幕
    layer(() => {
      const cols = ["#3fa25a", "#f4c232", "#d42e36", "#f2f4fb", "#6a46a8"];
      const bottom = 47 - lift;
      for (let x = 6; x <= 15; x++) {
        const c = cols[Math.floor((x - 6) / 2)];
        const wob = R(Math.sin(p * 2 + x * 0.8) * (lift ? 1 : 0));
        for (let y = 31; y <= bottom + wob; y++) put(x, y, (x - 6) % 2 && c !== "#f2f4fb" ? c : (x - 6) % 2 ? "#b8bdd6" : c);
      }
      rect(6, 31, 10, 1, "#ffd54a");
    });
    layer(() => box(5, 47, 20, 4, WOOD));
    for (const x of [6, 13, 20]) layer(() => rect(x, 43, 2, 5, "#bd7a3c"));
    layer(() => rect(5, 42, 18, 2, "#e0a45c"));
    // 舞台床
    layer(() => poly([[22, 47], [60, 47], [63, 52], [20, 52]], ["#97562b", "#bd7a3c", "#e0a45c", "#f4c47c"]));
    for (let x = 26; x < 60; x += 6) line(x, 48, x - 1, 51, "#97562b");
    layer(() => box(21, 53, 42, 6, WOOD));
    for (let x = 25; x < 61; x += 6) rect(x, 54, 2, 4, "#4a2618");
    layer(() => box(6, 52, 3, 8, WOOD));
    layer(() => box(14, 52, 3, 8, WOOD));
    layer(() => box(30, 59, 24, 4, STEEL, 1));
    // 柱
    for (const x of [23, 57]) layer(() => box(x, 20, 4, 31, ["#97562b", "#bd7a3c", "#e0a45c", "#f8cc86"]));
    // 屋根
    layer(() => poly([[30, 7], [53, 7], [57, 14], [63, 16], [62, 21], [52, 20], [31, 20], [21, 21], [20, 16], [26, 14]], BARK));
    for (let x = 27; x <= 57; x += 4) line(x + R((x - 41) * -0.15), 10, x, 19, "#452a2a");
    layer(() => box(29, 5, 26, 4, GOLD, 1));
    put(29, 4, "#ffd54a"); put(54, 4, "#ffd54a");
    line(22, 20, 61, 20, "#eaa92a");
    layer(() => box(24, 22, 36, 3, WOOD));
    // 灯り
    [27, 55].forEach((x, i) => {
      const hot = Math.sin(p * 3 + i * 2) > 0;
      layer(() => {
        box(x - 2, 40, 6, 7, hot ? ["#ffc83a", "#ffe466", "#fffad0"] : ["#ea9c22", "#ffc83a", "#ffe466"], 2);
        rect(x - 2, 39, 6, 2, "#4a2618"); rect(x, 47, 2, 3, "#4a2618"); rect(x - 2, 49, 6, 2, "#4a2618");
      });
      if (hot) { dot(x - 4, 43, "#ffe466"); dot(x + 5, 43, "#ffe466"); }
    });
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
return noh_stage_16bit;
},
function(){
const nemophila_16bit = (() => {
  // ネモフィラの花群れ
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

  const WOOD = ["#4a2618","#6e3b20","#97562b","#bd7a3c","#e0a45c"];

  const LEAF = ["#17472e", "#24703a", "#3c9a42", "#68c24c", "#a8e468"];
  const PETAL = ["#3f70cc", "#58a0ea", "#7cc4fa", "#a8dcff", "#d2f0ff"];
  function scene(f, p) {
    const sway = (x, k) => R(2 * k * Math.sin(p - x * 0.11));
    layer(() => ell(34, 57, 22, 5, WOOD));
    // 葉の株
    const leaves = [];
    for (let i = 0; i < 46; i++) {
      const u = hash(i + 1), v = hash(i + 101);
      const x = 10 + u * 48, top = 33 + Math.pow((x - 34) / 25, 2) * 16;
      leaves.push([x, top + v * (56 - top), (x - 34) / 30 + (hash(i + 7) - 0.5) * 1.4]);
    }
    leaves.sort((a, b) => a[1] - b[1]);
    ell(34, 50, 22, 10, ["#17472e", "#24703a"]);
    leaves.forEach((l, i) => {
      const d = sway(l[0], (60 - l[1]) / 40);
      layer(() => {
        const ang = l[2];
        ell(l[0] + d, l[1], 2.2, 5, LEAF, ang);
        ell(l[0] + d - 3, l[1] + 2, 3.4, 1.6, LEAF, ang);
      }, "#17472e");
    });
    // 花
    const flowers = [[20, 20, 7], [45, 16, 7], [33, 27, 7.5], [13, 35, 6], [55, 30, 6.5], [24, 41, 6.5], [46, 39, 7], [35, 12, 5.5], [56, 46, 5], [13, 49, 5], [36, 49, 6]];
    flowers.forEach((q, n) => {
      const d = sway(q[0], 1), x = 34 + (q[0] - 34) * 0.95 + d, y = q[1] + R(Math.sin(p - q[0] * 0.11 + 1.3)), r = q[2];
      line(q[0] * 0.6 + 14, 54, x, y, "#3c9a42");
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + k * TAU / 5 + n * 0.35 + d * 0.06;
          ell(x + Math.cos(a) * r * 0.54, y + Math.sin(a) * r * 0.54, r * 0.5, r * 0.5, PETAL);
        }
      }, "#1c2a66");
      ell(x, y, r * 0.45, r * 0.45, "#ffffff");
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + k * TAU / 5 + n * 0.35;
        put(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, "#3f70cc");
      }
      put(x, y, "#ffd54a");
      put(x - 1, y - 1, "#1c2a66"); put(x + 1, y, "#1c2a66"); put(x, y + 1, "#1c2a66");
    });
    spark(8, 18 + R(Math.sin(p) * 2), f % 24 < 12 ? 2 : 1, "#a8dcff");
    spark(60, 16, f % 24 < 12 ? 1 : 2, "#a8dcff");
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
return nemophila_16bit;
},
function(){
const temari_sushi_16bit = (() => {
  // 手まり寿司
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

  const GREEN = ["#143d2c","#1f6238","#348c42","#5cb84c","#a0e06a"];
  const PINK = ["#a23a5e","#d45a7c","#f48098","#ffaab6","#ffd6da"];

  const RICE = ["#b4aab8", "#d6ccd0", "#efe8e2", "#fdf9f0", "#ffffff"];
  const SALMON = ["#b83c2c", "#e0603c", "#fa8656", "#ffa878", "#ffd0ac"];
  const TUNA = ["#5e0c24", "#8c142c", "#b82236", "#dc3c46", "#ff7a72"];
  const EGG = ["#b06c12", "#e09a1c", "#ffc62c", "#ffde58", "#fff6b0"];
  function ball(x, y, kind, hop) {
    const up = R(hop), squash = hop > 0.5 ? 0 : 0;
    y -= up;
    layer(() => ell(x, y + 1, 8.6, 8.2 - squash, RICE));
    const top = [SALMON, TUNA, GREEN, EGG, PINK][kind];
    layer(() => {
      area(x - 10, y - 9, x + 10, y + 5, (px, py) => {
        const nx = (px - x) / 9.2, ny = (py - y) / 8.6, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const edge = y + 2 - Math.pow((px - x) / 9, 2) * 4 + (kind === 2 ? (px & 2 ? 1 : -1) : 0);
        if (py > edge) return null;
        return pick(top, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d));
      });
    });
    if (kind === 0) for (let k = -1; k <= 1; k++) line(x + k * 4 - 2, y - 6 + Math.abs(k), x + k * 4 + 2, y - 1, "#ffe4d0");
    if (kind === 1) { line(x - 6, y - 1, x - 2, y - 6, "#ff9a90"); line(x, y, x + 4, y - 5, "#dc3c46"); }
    if (kind === 2) {
      line(x - 6, y - 1, x + 5, y - 6, "#a0e06a");
      line(x - 3, y - 2, x - 3, y - 5, "#a0e06a"); line(x + 1, y - 4, x + 4, y - 2, "#a0e06a");
      layer(() => { ell(x, y - 7, 2.4, 2, PINK); }, "#143d2c");
    }
    if (kind === 3) {
      layer(() => poly([[x - 2, y - 8], [x + 3, y - 8], [x + 3, y + 3], [x - 2, y + 3]], ["#14241c", "#1f3a2a", "#32503a"]));
    }
    if (kind === 4) {
      for (let k = -1; k <= 1; k++) line(x + k * 4 - 1, y - 6 + Math.abs(k), x + k * 4 + 1, y, "#ffffff");
      put(x, y - 7, "#348c42"); put(x + 1, y - 8, "#5cb84c"); put(x - 1, y - 8, "#5cb84c");
    }
    put(x - 4, y - 5, "#ffffff"); put(x - 3, y - 6, "#ffffff");
  }
  function scene(f) {
    layer(() => ell(34, 47, 29, 16, ["#14101c", "#251c30", "#382c48"]));
    layer(() => ell(34, 45, 29, 15, ["#8a1424", "#b8202e", "#e04038"]));
    layer(() => ell(34, 45, 26, 12.5, ["#14101c", "#1c1626", "#2a2038", "#3a2e4c"]));
    for (let a = 0; a < TAU; a += 0.3) put(34 + 27.5 * Math.cos(a), 45 + 13.8 * Math.sin(a), "#ffd54a");
    const spots = [[18, 33, 0], [34, 29, 2], [50, 33, 3], [23, 46, 1], [43, 46, 4]];
    spots.forEach((s, i) => {
      const k = (f - i * 8 + N) % N;
      ball(s[0], s[1], s[2], k < 12 ? 7 * Math.sin(k / 12 * Math.PI) : 0);
    });
    layer(() => { ell(52, 49, 4, 2.6, PINK); ell(55, 46, 3.4, 2.4, PINK, 0.5); }, "#a23a5e");
    layer(() => poly([[7, 46], [14, 41], [12, 46], [16, 49], [9, 50]], GREEN));
    if (f % 16 < 8) spark(58, 24, 2, "#ffd54a"); else spark(9, 22, 2, "#ffd54a");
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
return temari_sushi_16bit;
},
function(){
const yamata_orochi_16bit = (() => {
  // 八岐大蛇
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

  const CREAM = ["#a9805e","#d3ac83","#ecd2a8","#fbeaca","#fffaea"];

  const SCALE = ["#0c2c28", "#144434", "#20603e", "#358448", "#64ac58"];
  const BELLY = ["#8a7a34", "#b8a448", "#dccc68"];
  function head(x, y, dir, i, f, p) {
    layer(() => {
      // 角
      seg(x - dir * 2, y - 3, x - dir * 5, y - 7, 1.5, 0.6, CREAM);
      ell(x, y, 5, 4.6, SCALE);
      ell(x + dir * 4, y + 1, 4, 3, SCALE);
    });
    line(x + dir * 2, y + 2, x + dir * 7, y + 2, K);
    put(x + dir * 6, y + 3, "#ffffff"); put(x + dir * 3, y + 3, "#ffffff");
    put(x + dir * 7, y, "#0c2c28");
    const blink = (f + i * 11) % N < 2;
    if (blink) line(x, y - 1, x + dir * 2, y - 1, K);
    else {
      put(x + dir, y - 2, "#ff3a30"); put(x + dir * 2, y - 2, "#ff3a30");
      put(x + dir, y - 1, "#ffd54a"); put(x + dir * 2, y - 1, "#ff3a30");
      line(x, y - 3, x + dir * 3, y - 3, K);
    }
    if ((f + i * 7) % 16 < 6) {
      const tx = x + dir * 7, ty = y + 3;
      put(tx, ty, "#ff5a6a"); put(tx + dir, ty + 1, "#ff5a6a"); put(tx + dir * 2, ty, "#ff5a6a"); put(tx + dir * 2, ty + 2, "#ff5a6a");
    }
  }
  function scene(f, p) {
    const heads = [[22, 15, -1], [42, 14, 1], [15, 28, -1], [51, 23, 1], [31, 23, -1], [16, 43, -1], [42, 33, 1], [51, 41, 1]];
    layer(() => curve([[46, 55], [54, 58], [59, 54], [57, 49]], 4, 1, SCALE));
    heads.forEach((h, i) => {
      const x = h[0] + R(2 * Math.sin(p + i * 1.7)), y = h[1] + R(2 * Math.cos(p * (i % 2 ? 1 : 2) + i * 2.3));
      const bx = 34 + (h[0] - 34) * 0.28, mx = 34 + (h[0] - 34) * 0.35 - h[2] * 5 + 3 * Math.sin(p + i * 2.1);
      const path = bez([bx, 52], [mx, (y + 52) / 2 - 4], [x - h[2] * 2, y + 1], 8);
      layer(() => curve(path, 4.6, 2.8, SCALE));
      for (let k = 1; k < 8; k++) put(path[k][0] + h[2], path[k][1] + 1, BELLY[1]);
      head(x, y, h[2], i, f, p);
    });
    layer(() => ell(33, 54, 19, 9, SCALE));
    layer(() => ell(33, 57, 12, 5.5, BELLY));
    for (let y = 54; y <= 61; y += 3) line(25, y, 41, y, "#8a7a34");
    for (const s of [[18, 53], [21, 57], [46, 52], [49, 56], [20, 49], [44, 58], [29, 48], [38, 49]]) {
      put(s[0], s[1], "#64ac58"); put(s[0] + 1, s[1] + 1, "#144434"); put(s[0] - 1, s[1] + 1, "#144434");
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
return yamata_orochi_16bit;
},
function(){
const lederhosen_16bit = (() => {
  // 革の半ズボン民族服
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
  const RED = ["#6e1020","#a31a2c","#d42e36","#f4524a","#ff8a72"];
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];
  const SKIN = ["#a85a4a","#d4856a","#efac86","#fdcca4","#ffe6c8"];

  const LEATHER = ["#3c1e16", "#5c301c", "#804624", "#a46232", "#c8864a"];
  const HAT = ["#14382c", "#1f523a", "#2e6e48", "#468c56", "#6cac68"];
  function edelweiss(x, y) {
    for (const d of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + d[0], y + d[1], "#f2f4fb");
    put(x, y, "#ffd54a");
  }
  function scene(f, p) {
    const hy = R(Math.sin(p)), sw = Math.sin(p * 2);
    // シャツ
    layer(() => { ell(17, 27, 8, 6.5, WHITE, -0.5); ell(51, 27, 8, 6.5, WHITE, 0.5); });
    layer(() => { seg(13, 30, 11, 37, 3, 2.6, SKIN); seg(55, 30, 57, 37, 3, 2.6, SKIN); });
    layer(() => { ell(11, 39, 3, 3, SKIN); ell(57, 39, 3, 3, SKIN); });
    layer(() => { seg(15, 30, 13, 32, 3.5, 3.5, WHITE); seg(53, 30, 55, 32, 3.5, 3.5, WHITE); });
    layer(() => poly([[19, 22], [28, 20], [40, 20], [49, 22], [47, 41], [21, 41]], WHITE));
    layer(() => { poly([[27, 19], [34, 24], [29, 27]], "#ffffff"); poly([[41, 19], [34, 24], [39, 27]], "#dadfee"); }, "#8f93b4");
    put(34, 28, "#8f93b4"); put(34, 30, "#8f93b4");
    // 半ズボン
    layer(() => poly([[20, 40], [48, 40], [52, 58], [37, 59], [34, 49], [31, 59], [16, 58]], LEATHER));
    layer(() => { poly([[16, 55], [31, 56], [31, 61], [16, 60]], LEATHER); }, "#3c1e16");
    layer(() => { poly([[37, 56], [52, 55], [52, 60], [37, 61]], LEATHER); }, "#3c1e16");
    for (let x = 18; x <= 30; x += 3) { put(x, 58, "#ecd2a8"); put(x + 21, 58, "#ecd2a8"); }
    layer(() => box(20, 39, 29, 4, LEATHER));
    // 吊り帯
    layer(() => { seg(24, 21, 26, 39, 2, 2, LEATHER); seg(44, 21, 42, 39, 2, 2, LEATHER); });
    layer(() => box(23, 30, 23, 8, LEATHER, 2));
    line(25, 31, 43, 31, "#ffd54a"); line(25, 36, 43, 36, "#ffd54a");
    edelweiss(34, 33);
    for (const x of [27, 41]) { put(x, 33, "#5cb84c"); put(x + 1, 34, "#5cb84c"); put(x - 1, 34, "#5cb84c"); put(x, 34, "#ff8a72"); }
    for (const x of [25, 43]) layer(() => ell(x, 40, 1.6, 1.6, GOLD));
    // 前当て
    line(25, 44, 25, 48, "#ecd2a8"); line(43, 44, 43, 48, "#ecd2a8"); line(25, 48, 43, 48, "#ecd2a8");
    put(29, 45, "#ffd54a"); put(39, 45, "#ffd54a"); put(34, 45, "#ffd54a");
    // 帽子
    layer(() => curve(bez([40, 10 + hy], [46 + sw * 2, 5 + hy], [52 + sw * 3, 4 + hy - sw], 8), 2.6, 0.8, ["#a31a2c", "#d42e36", "#f2f4fb", "#ffffff"]));
    layer(() => ell(34, 10 + hy, 11, 7, HAT));
    layer(() => ell(34, 15 + hy, 18, 3.5, HAT));
    layer(() => box(24, 11 + hy, 21, 3, GOLD));
    layer(() => ell(42, 11 + hy, 2.2, 2.2, RED));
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
return lederhosen_16bit;
},
function(){
const gecko_yamori_16bit = (() => {
  // ヤモリ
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

  const PINK = ["#a23a5e","#d45a7c","#f48098","#ffaab6","#ffd6da"];

  const SKINY = ["#6a5650", "#8c766a", "#ac9684", "#cab6a0", "#e8dac4"];
  function hand(x, y, dir) {
    layer(() => {
      for (let k = 0; k < 4; k++) {
        const a = dir + (k - 1.5) * 0.75, ex = x + Math.cos(a) * 6, ey = y + Math.sin(a) * 6;
        seg(x, y, ex, ey, 1.2, 1, SKINY);
        ell(ex, ey, 2, 2, SKINY);
      }
      ell(x, y, 3, 3, SKINY);
    });
  }
  function scene(f, p) {
    const w = Math.sin(p);
    // 尾
    const tail = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      tail.push([33 + Math.sin(u * 3.2) * 13 + Math.sin(p - u * 4) * 5 * u, 43 + u * 19 - u * u * 6 * (1 + 0.4 * Math.cos(p - 1))]);
    }
    layer(() => curve(tail, 5.5, 1.1, SKINY));
    for (let k = 3; k < 13; k += 3) { put(tail[k][0], tail[k][1], "#6a5650"); put(tail[k][0] - 1, tail[k][1], "#6a5650"); }
    // 脚
    layer(() => { curve([[28, 29], [18, 31], [13, 24]], 3.6, 2.2, SKINY); curve([[40, 29], [50, 31], [54, 24]], 3.6, 2.2, SKINY); });
    layer(() => { curve([[28, 42], [17, 41], [15, 50]], 4, 2.4, SKINY); curve([[40, 42], [50, 40], [53, 48]], 4, 2.4, SKINY); });
    hand(12, 22, -2.1);
    hand(55, 22, -1.0);
    hand(13, 52, 2.3);
    hand(55, 50, 0.7);
    layer(() => ell(34, 35, 10, 14, SKINY));
    for (const s of [[30, 29], [37, 31], [32, 37], [39, 39], [31, 43], [35, 46], [35, 34]]) {
      put(s[0], s[1], "#8c766a"); put(s[0] + 1, s[1], "#6a5650"); put(s[0], s[1] + 1, "#8c766a");
    }
    // 頭
    layer(() => { ell(34, 17, 14, 11, SKINY); });
    layer(() => { ell(22, 13, 7.5, 7.5, SKINY); ell(46, 13, 7.5, 7.5, SKINY); });
    const k = (f + 12) % N;
    const lick = k < 16 ? Math.sin(k / 16 * Math.PI) : 0;
    for (const e of [22, 46]) {
      layer(() => ell(e, 13, 5.6, 5.6, ["#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"]));
      ell(e, 13, 1.6, 4.2, "#14101c");
      put(e - 2, 10, "#ffffff"); put(e - 3, 11, "#ffffff"); put(e - 2, 11, "#ffffff"); put(e + 2, 15, "#fff3a8");
    }
    // 口と鼻
    line(27, 22, 34, 24, K); line(34, 24, 41, 22, K);
    put(31, 17, "#4a3a38"); put(37, 17, "#4a3a38");
    put(27, 20, "#f48098"); put(28, 20, "#f48098"); put(40, 20, "#f48098"); put(41, 20, "#f48098");
    if (lick > 0.05) {
      const end = [34 + 14 * lick, 23 - 13 * lick];
      layer(() => curve(bez([35, 23], [35 + 16 * lick, 25], end, 8), 2, 2.4, PINK), "#6e1020");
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
return gecko_yamori_16bit;
},
function(){
const poutine_16bit = (() => {
  // チーズがけポテトのプーティン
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
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];

  const FRY = ["#9a5410", "#cc8018", "#f0ac2c", "#ffd250", "#ffee94"];
  const CURD = ["#c8a46c", "#e8cc90", "#fce8b4", "#fff6d8", "#ffffff"];
  const GRAVY = ["#3a1a12", "#5c2c16", "#82431e", "#aa622c", "#d49050"];
  function steam(x, y, i, f) {
    for (let k = 0; k < 9; k++) {
      const u = (k + (f % 12) / 3) / 12;
      const sx = x + Math.sin(u * 8 + i * 2) * 2.2, sy = y - u * 14;
      if ((k + i) % 4 !== 3) { dot(sx, sy, "#b8bdd6"); dot(sx + 1, sy, "#dadfee"); }
    }
  }
  function curd(x, y, r) {
    layer(() => { ell(x, y, r, r * 0.8, CURD); ell(x + r * 0.6, y + 1, r * 0.6, r * 0.55, CURD); }, "#5c2c16");
  }
  function scene(f, p) {
    // 紙皿の奥
    layer(() => ell(30, 43, 25, 7, ["#b8bdd6", "#dadfee", "#f2f4fb"]));
    // ポテト
    const fries = [[10, 44, 8, 28], [17, 40, 14, 22], [24, 40, 26, 20], [31, 40, 29, 24], [37, 40, 44, 22], [45, 42, 51, 27], [52, 46, 57, 34], [15, 46, 30, 30], [40, 44, 24, 28], [48, 46, 36, 29], [7, 47, 20, 37], [33, 46, 50, 34], [12, 48, 27, 44], [50, 48, 33, 40]];
    for (const q of fries) layer(() => seg(q[0], q[1], q[2], q[3], 2.6, 2.6, FRY), "#6e3408");
    // ソース
    layer(() => {
      ell(29, 36, 13, 5.5, GRAVY);
      ell(19, 40, 7, 4, GRAVY);
      ell(40, 41, 9, 4.5, GRAVY);
      [[20, 41, 49], [31, 38, 47], [44, 43, 50]].forEach((d, i) => {
        const len = d[2] - d[1] + R(1.5 * Math.sin(p + i * 2));
        seg(d[0], d[1], d[0], d[1] + len, 1.8, 1.5, GRAVY);
      });
    }, "#3a1a12");
    line(24, 34, 30, 32, "#d49050"); line(38, 40, 43, 39, "#d49050"); put(18, 39, "#d49050");
    curd(17, 36, 4.5); curd(30, 31, 5); curd(42, 37, 4.6); curd(25, 43, 4); curd(36, 45, 4); curd(50, 44, 3.6); curd(13, 45, 3.5);
    // 持ち上げたチーズと伸びる糸
    const lift = R(4 * Math.sin(p));
    const fx = 47, fy = 19 - lift;
    layer(() => curve(bez([33, 31], [fx - 7 + lift * 0.5, 29], [fx - 1, fy + 3], 9), 2.4, 1.1, CURD), "#8a5a1c");
    layer(() => curve(bez([36, 32], [fx + 2, 30 - lift * 0.3], [fx + 2, fy + 3], 9), 1.3, 0.8, CURD), "#8a5a1c");
    layer(() => { seg(fx + 3, fy - 3, fx + 11, fy - 9, 1.6, 2.2, STEEL); });
    curd(fx, fy + 1, 5);
    layer(() => { seg(fx - 2, fy + 1, fx + 4, fy - 3, 0.8, 1.4, STEEL); seg(fx + 1, fy + 3, fx + 5, fy - 2, 0.8, 1.4, STEEL); });
    // 紙皿の手前
    layer(() => poly([[5, 45], [14, 49], [30, 50], [46, 49], [56, 45], [50, 60], [42, 62], [18, 62], [11, 60]], WHITE));
    for (let y = 48; y < 62; y++) {
      for (let x = 7; x < 55; x++) {
        const c = g[y * S + x];
        if (WHITE.indexOf(c) < 0) continue;
        const u = x + R((y - 54) * (x - 30) * 0.012);
        if (Math.floor((u + 40) / 5) % 2 === 0) put(x, y, x < 22 ? "#f4524a" : x < 40 ? "#d42e36" : "#a31a2c");
      }
    }
    line(6, 46, 14, 50, "#ffffff"); line(14, 50, 46, 50, "#ffffff"); line(46, 50, 55, 46, "#dadfee");
    steam(12, 26, 0, f); steam(24, 22, 1, f); steam(58, 36, 2, f);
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
return poutine_16bit;
},
function(){
const soba_master_16bit = (() => {
  // 蕎麦打ち職人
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

  const WOOD = ["#4a2618","#6e3b20","#97562b","#bd7a3c","#e0a45c"];
  const WHITE = ["#8f93b4","#b8bdd6","#dadfee","#f2f4fb","#ffffff"];
  const SKIN = ["#a85a4a","#d4856a","#efac86","#fdcca4","#ffe6c8"];

  const SAMUE = ["#131a3c", "#1f2c5e", "#2e4284", "#4660aa", "#7090d0"];
  const DOUGH = ["#8c7a6c", "#ab9886", "#c8b6a0", "#ded0b8", "#f2e8d4"];
  function scene(f, p) {
    const roll = Math.sin(p * 2), ry = R(46 + 4 * roll), lean = R(1.2 * roll);
    // 体
    layer(() => poly([[22, 27 + lean], [46, 27 + lean], [50, 46], [18, 46]], SAMUE));
    layer(() => { poly([[28, 26 + lean], [34, 36 + lean], [40, 26 + lean]], ["#dadfee", "#f2f4fb"]); }, "#131a3c");
    line(29, 27 + lean, 37, 40 + lean, "#7090d0"); line(39, 27 + lean, 34, 36 + lean, "#131a3c");
    // 頭
    const hy = 17 + lean;
    layer(() => box(31, hy + 7, 7, 5, SKIN));
    layer(() => ell(34, hy, 11, 10.5, SKIN));
    layer(() => { ell(34, hy - 6, 11.5, 5.5, ["#14101c", "#251c30", "#382c48"]); rect(23, hy - 5, 3, 7, "#251c30"); rect(43, hy - 5, 3, 7, "#251c30"); });
    layer(() => box(23, hy - 6, 23, 4, WHITE, 1));
    layer(() => { ell(46, hy - 4, 2.5, 2, WHITE); seg(47, hy - 3, 51, hy, 1.5, 1, WHITE); });
    line(28, hy - 1, 31, hy, "#382c48"); line(37, hy, 40, hy - 1, "#382c48");
    rect(29, hy + 1, 2, 2, K); rect(38, hy + 1, 2, 2, K);
    put(29, hy + 1, "#ffffff"); put(38, hy + 1, "#ffffff");
    put(34, hy + 3, "#d4856a"); line(32, hy + 6, 36, hy + 6, "#a85a4a");
    put(26, hy + 4, "#ff8a72"); put(27, hy + 4, "#ff8a72"); put(41, hy + 4, "#ff8a72"); put(42, hy + 4, "#ff8a72");
    // 台
    layer(() => poly([[10, 41], [58, 41], [63, 56], [5, 56]], ["#bd7a3c", "#e0a45c", "#f4c47c"]));
    layer(() => box(5, 56, 59, 5, WOOD));
    layer(() => { box(8, 61, 6, 3, WOOD); box(54, 61, 6, 3, WOOD); });
    const wide = 16 + 5 * (0.5 - 0.5 * Math.cos(p));
    layer(() => ell(34, 48, wide, 6.8, DOUGH), "#6e3b20");
    for (let i = 0; i < 40; i++) {
      const x = 9 + hash(i) * 50, y = 43 + hash(i + 50) * 12;
      put(x, y, i % 3 ? "#fff6e0" : "#ffffff");
    }
    // 麺棒と腕
    layer(() => box(13, ry - 2, 43, 5, ["#97562b", "#d89a54", "#f4c47c", "#ffe0a4"], 2));
    layer(() => { box(8, ry - 1, 6, 3, WOOD, 1); box(55, ry - 1, 6, 3, WOOD, 1); });
    layer(() => { curve([[23, 30 + lean], [14, 36], [17, ry - 2]], 4.6, 3, SAMUE); curve([[45, 30 + lean], [54, 36], [51, ry - 2]], 4.6, 3, SAMUE); });
    for (const x of [18, 50]) {
      layer(() => ell(x, ry, 4.2, 3.6, SKIN));
      line(x - 1, ry + 1, x - 1, ry + 3, "#a85a4a"); line(x + 1, ry + 1, x + 1, ry + 3, "#a85a4a");
    }
    // 打ち粉
    for (let i = 0; i < 16; i++) {
      const u = (f / 24 + hash(i + 9)) % 1, side = i % 2 ? 1 : -1;
      const x = 34 + side * (16 + hash(i) * 8 + u * 6), y = 50 - Math.sin(u * Math.PI) * (6 + hash(i + 3) * 14);
      dot(x, y, u < 0.5 ? "#ffffff" : "#dadfee");
      if (u < 0.3) dot(x + 1, y, "#dadfee");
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
return soba_master_16bit;
},
function(){
const water_electrolysis_16bit = (() => {
  // 水の電気分解装置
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
  const RED = ["#6e1020","#a31a2c","#d42e36","#f4524a","#ff8a72"];
  const DARK = ["#14101c","#251c30","#382c48","#50426a","#8676a8"];

  const WATER = ["#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4"];
  function tube(x, level, f, rate, seed) {
    layer(() => box(x, 8, 11, 45, ["#7aa0c4", "#b8d8ee", "#e4f6ff", "#d0ecfc", "#9cc0e0"], 4), "#2b3a66");
    for (let y = level; y <= 50; y++) for (let i = 2; i <= 8; i++) put(x + i, y, WATER[i < 4 ? 2 : i < 7 ? 1 : 0]);
    line(x + 2, level, x + 8, level, "#d8fbff");
    for (let y = 12; y < 50; y += 5) line(x + 7, y, x + 8, y, "#2b3a66");
    line(x + 2, 12, x + 2, level - 2, "#ffffff");
    // 電極
    layer(() => box(x + 4, 44, 3, 9, STEEL), "#14101c");
    for (let i = 0; i < rate; i++) {
      const u = (f / 24 * 1 + i / rate + hash(seed + i) * 0.1) % 1;
      const by = 46 - u * (44 - level);
      const bx = x + 5 + R(Math.sin(u * TAU * 2 + i) * 2);
      if (by > level + 1) {
        put(bx, by, "#ffffff");
        if (i % 2 === 0) { put(bx - 1, by, "#d8fbff"); put(bx, by - 1, "#d8fbff"); put(bx + 1, by, "#d8fbff"); put(bx, by + 1, "#d8fbff"); put(bx, by, "#4eb4e4"); }
      }
    }
    layer(() => box(x - 1, 51, 13, 4, DARK, 1));
    layer(() => { box(x + 2, 5, 7, 4, STEEL, 1); box(x, 6, 11, 2, RED); });
  }
  function scene(f, p, t) {
    const u = t < 0.82 ? t / 0.82 : 1 - (t - 0.82) / 0.18;
    const lv1 = R(17 + 18 * u), lv2 = R(17 + 9 * u);
    // 中央の水だめ
    layer(() => box(31, 16, 6, 28, ["#7aa0c4", "#b8d8ee", "#e4f6ff", "#9cc0e0"]), "#2b3a66");
    for (let y = R(27 - 7 * u); y < 42; y++) for (let x = 33; x <= 35; x++) put(x, y, WATER[x === 33 ? 2 : 1]);
    layer(() => ell(34, 13, 8, 7, ["#7aa0c4", "#9cc0e0", "#c8e8fa", "#f4fdff"]), "#2b3a66");
    layer(() => ell(34, 15, 5.5, 3.5, WATER), "#2b3a66");
    // 連結管
    layer(() => box(18, 38, 32, 6, ["#9cc0e0", "#e4f6ff", "#b8d8ee"]), "#2b3a66");
    rect(19, 40, 30, 3, "#2e8ccc"); line(19, 40, 48, 40, "#86d6f4");
    tube(11, lv1, f, 8, 3);
    tube(46, lv2, f, 4, 17);
    // 導線
    layer(() => curve([[16, 54], [10, 58], [14, 60], [21, 60]], 1.2, 1.2, RED));
    layer(() => curve([[52, 54], [58, 58], [54, 60], [47, 60]], 1.2, 1.2, DARK));
    // 乾電池
    layer(() => box(21, 54, 27, 9, ["#8a4a14", "#eaa92a", "#ffd54a", "#c07a1c"], 2));
    layer(() => box(36, 54, 12, 9, ["#14101c", "#50426a", "#382c48", "#251c30"], 1));
    layer(() => box(18, 57, 3, 4, STEEL));
    line(26, 58, 30, 58, "#4a2618"); line(28, 56, 28, 60, "#4a2618");
    line(40, 58, 44, 58, "#e6eefa");
    if (f % 8 < 4) { dot(8, 44, "#ffd54a"); dot(7, 45, "#ffd54a"); dot(8, 46, "#ffd54a"); }
    else { dot(60, 44, "#ffd54a"); dot(61, 45, "#ffd54a"); dot(60, 46, "#ffd54a"); }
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
return water_electrolysis_16bit;
}
]);
