window.pixelBatch("5041-16bit",[
function(){
const egg_coffee_16bit = (() => {
  // ベトナムのたまごコーヒー
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#5c7098","b":"#94acd0","c":"#d0e0f4","w":"#ffffff","k":"#1c0c0c","m":"#3a1a10","n":"#5e2e18","o":"#c07a14","p":"#eaa822","q":"#ffd038","r":"#ffe874","s":"#fff8c4","t":"#8890a8","u":"#c4cce0","v":"#eef2fc"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 立体的な棒（ramp は暗→明、左上から光）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    seg(x0, y0, x1, y1, r0, r1, (x, y, t) => {
      const r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / 48;
    const wob = Math.sin(ph * 2);
    const sink = Math.round(2.5 - 2.5 * Math.cos(ph));
    // 受け皿
    begin();
    ell(36, 60, 27, 6, "abbcw");
    ell(36, 59, 18, 3, "b");
    end();
    // グラス
    begin();
    poly([[20, 25], [52, 25], [48, 60], [45, 62], [27, 62], [24, 60]], "c");
    poly([[23, 36], [49, 36], [46, 56], [26, 56]], (x, y) => (y < 39 ? "n" : x < 28 ? "n" : x > 44 ? "k" : y > 50 ? "k" : "m"));
    line(26, 42, 28, 53, "o");
    poly([[24, 57], [48, 57], [46, 60], [26, 60]], "b");
    line(27, 58, 34, 58, "w");
    end();
    // ふわふわの卵クリーム
    begin();
    const top = [];
    for (let i = 0; i <= 8; i++) top.push([21 + i * 3.75, 23 - 8 * Math.sin(i / 8 * Math.PI) + 1.3 * Math.sin(i * 1.9 + ph * 2)]);
    const cream = spline(top, false, 6).concat([[51, 28], [50, 37], [44, 39 + wob], [37, 37 - wob], [30, 39 + wob], [22, 37], [21, 28]]);
    poly(cream, (x, y) => {
      const v = 0.66 - (x - 36) / 40 - (y - 25) / 30 + 0.08 * Math.sin(x * 0.7 + y * 0.9 + ph);
      return pick("opqr", v, x, y);
    });
    path(spline([[28, 24], [34, 19 + wob], [43, 20], [44, 25], [37, 27], [34, 24], [38, 22]], false, 10), "s");
    path(spline([[24, 33], [31, 31 + wob], [38, 33], [47, 31]], false, 10), "r");
    end("o");
    for (let k = 0; k < 6; k++) {
      const x = 24 + (k * 11) % 24, y = 30 + (k * 5) % 8;
      if ((f + k * 8) % 24 < 14) { put(x, y, "s"); put(x + 1, y + 1, "o"); }
    }
    // グラスの口と反射
    for (let y = 26; y < 57; y++) {
      const x = Math.round(22 + (y - 25) * 0.11);
      put(x, y, y > 37 ? "b" : "s");
      if (y > 28 && y < 46) put(x + 1, y, "w");
    }
    path([[52, 25], [48, 59]], "a");
    path([[20, 25], [24, 60], [27, 62]], "a");
    // 沈む匙
    begin();
    tube(58, 4 + 3 + sink, 45, 18 + sink, 1.9, 1.4, "tuvw");
    ell(58.5, 8 + sink, 3.6, 3.6, "tuvw");
    ell(44, 19 + sink, 2.8, 2.2, "tuv");
    end();
    glint(42, 21 + sink, "s"); glint(46, 21 + sink, "s");
    // 湯気
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 12; k++) {
        const y = 14 - ((k + f / 2) % 12);
        const x = 20 + j * 10 + Math.sin(y * 0.6 + j * 2) * 2;
        if (k % 6 < 4 && y > 2) { glint(x, y, "c"); glint(x + 1, y, "u"); }
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_coffee_16bit;
},
function(){
const tequila_sunrise_16bit = (() => {
  // 朝焼けカクテル
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#6a7ca8","b":"#a4bcdc","c":"#dcecfa","w":"#ffffff","m":"#7c0c24","n":"#b81428","o":"#e83024","p":"#ff6018","q":"#ff8c14","r":"#ffb420","s":"#ffd838","t":"#fff088","g":"#2c8434","h":"#5cc444","x":"#e86c0c","y":"#ff9c1c","z":"#ffd060"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), N0 = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * N0 + (dx || 0), cy + (q[0] - cx) * N0 + (q[1] - cy) * C + (dy || 0)]);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    // ストロー
    begin();
    seg(34, 40, 21, 5, 1.6, 1.6, (x, y) => ((x + y) % 7 < 3 ? "g" : "h"));
    end();
    begin();
    poly([[20, 15], [50, 15], [47, 62], [44, 65], [26, 65], [23, 62]], "c");
    poly([[22, 20], [48, 20], [46, 59], [24, 59]], (x, y) => {
      const wave = Math.sin(x * 0.35 + ph * 2) * 1.6 + Math.sin(x * 0.8 - ph) * 0.8;
      const d = y + wave;
      let v = (59 - d) / 37;
      for (let k = 0; k < 3; k++) {
        const t = ((f + k * 16) % 48) / 48;
        const bx = 28 + k * 7 + Math.sin(t * 5 + k) * 2, by = 30 + t * 26;
        const dx = (x - bx) / (2.6 - t), dy = (y - by) / 7;
        if (dx * dx + dy * dy < 1) v -= 0.34 * (1 - t * 0.6);
      }
      return pick("mnopqrs", v * 1.05, x, y);
    });
    rect(22, 19, 27, 2, "t", "pqrs");
    poly([[24, 60], [46, 60], [44, 63], [26, 63]], "b");
    line(27, 61, 34, 61, "w");
    end();
    // 氷
    const ice = (x, y, a) => {
      const dy = Math.sin(ph + a * 3) * 1.2;
      const p = rot([[x - 5, y - 5 + dy], [x + 5, y - 5 + dy], [x + 5, y + 5 + dy], [x - 5, y + 5 + dy]], x, y + dy, a);
      path(p.concat([p[0]]), "t", "opqrs");
      path([p[0], p[1]], "w", "opqrst");
      path([p[0], p[3]], "w", "opqrst");
    };
    ice(30, 25, 0.35);
    ice(40, 33, -0.3);
    line(23, 18, 25, 56, "c"); line(24, 18, 26, 50, "w"); line(46, 22, 44, 55, "z", "mnopqrs");
    path([[20, 15], [23, 62], [26, 65]], "a");
    path([[50, 15], [47, 62], [44, 65]], "a");
    path([[21, 15], [49, 15]], "w");
    // 縁の輪切り果実
    begin();
    ell(50, 17, 11, 11, "x");
    ell(50, 17, 9.4, 9.4, "z");
    ell(50, 17, 8, 8, "yyz");
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.3;
      line(50, 17, 50 + Math.cos(a) * 8, 17 + Math.sin(a) * 8, "t");
    }
    ell(50, 17, 1.6, 1.6, "t");
    end();
    // 気泡と水滴
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 10) % 48) / 48;
      const y = 56 - t * 34, x = 27 + (k * 7) % 18 + Math.sin(t * 9) * 1;
      glint(x, y, "t"); if (k % 2) glint(x + 1, y, "w");
    }
    const d = (f % 48) / 48;
    glint(48, 40 + d * 16, "w"); glint(48, 41 + d * 16, "b");
    if (f % 24 < 6) sparkle(58, 8, 1 + (f % 3 === 0 ? 2 : 1), "s", "w");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tequila_sunrise_16bit;
},
function(){
const baobab_dusk_16bit = (() => {
  // バオバブ並木の夕暮れ
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#2c1c54","b":"#56286c","c":"#8c3474","d":"#c4486c","e":"#ec6c54","f":"#ff9c48","g":"#ffc854","h":"#fff0a0","m":"#2a1024","n":"#4c1c28","r":"#7c2c24","s":"#a84428","t":"#cc6430","u":"#e8904c","v":"#5c3438","x":"#f0a0a0","y":"#fcd0b0"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // 背景カード用: 角丸の外側を消す
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
        if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r + 1) g[y * S + x] = "";
      }
    }
  }

  function scene(f) {
    rect(5, 5, 62, 62, (x, y) => pick("abcdefg", (y - 5) / 42, x, y));
    // 沈む太陽
    ell(36, 43, 11, 11, "g");
    ell(36, 44, 8, 8, "h");
    // 流れる雲
    const cloud = (x0, y, w, c, hi, speed) => {
      const x = ((x0 + f * speed) % 96 + 96) % 96 - 14;
      ell(x, y, w, 2.2, c);
      ell(x + w * 0.4, y - 1.5, w * 0.5, 2, c);
      ell(x - w * 0.4, y - 0.8, w * 0.35, 1.5, c);
      line(x - w * 0.6, y + 2, x + w * 0.6, y + 2, hi);
    };
    cloud(20, 13, 11, "c", "d", 1);
    cloud(68, 21, 9, "d", "x", 1);
    cloud(44, 30, 13, "e", "y", 1);
    // 鳥の影
    for (let k = 0; k < 3; k++) {
      const x = Math.round(((f * 2 + 34 - k * 7) % 96 + 96) % 96 - 8), y = 18 + [0, 4, -4][k] + Math.round(Math.sin((f + k * 4) * TAU / 16));
      const w = (f + k * 3) % 8 < 4 ? -1 : 1;
      put(x, y, "m"); put(x - 1, y + w * 0, "m"); put(x + 1, y, "m");
      put(x - 2, y + w, "m"); put(x + 2, y + w, "m"); put(x - 3, y + w, "m"); put(x + 3, y + w, "m");
    }
    // 大地と赤土の道
    rect(5, 46, 62, 21, (x, y) => pick("mnr", 1 - (y - 46) / 16, x, y));
    line(5, 46, 66, 46, "v");
    poly([[33, 46], [39, 46], [60, 67], [12, 67]], (x, y) => pick("rstu", 1 - (y - 46) / 24, x, y));
    path([[34, 47], [22, 66]], "r"); path([[38, 47], [50, 66]], "r");
    path([[35, 47], [26, 66]], "u", "st"); path([[37, 47], [46, 66]], "u", "st");
    for (let k = 0; k < 12; k++) put(24 + (k * 17) % 27, 52 + (k * 7) % 14, k % 2 ? "u" : "r");
    // バオバブ
    const tree = (x, base, s, side) => {
      const top = base - 30 * s;
      poly(spline([[x - 6 * s, base], [x - 5 * s, base - 9 * s], [x - 5.5 * s, base - 19 * s], [x - 2.5 * s, top], [x + 2.5 * s, top], [x + 5.5 * s, base - 19 * s], [x + 5 * s, base - 9 * s], [x + 6.5 * s, base]], true, 5), "m");
      const br = [[-12, -7], [-7, -10], [0, -11], [7, -10], [12, -6]];
      br.forEach((q, i) => {
        const ex = x + q[0] * s, ey = top + q[1] * s;
        seg(x + q[0] * s * 0.15, top + 2 * s, ex, ey, 2.2 * s, 0.8 * s, "m");
        ell(ex, ey - 1, 4.2 * s, 2 * s, "m");
        line(ex - 2 * s, ey - 2 * s - 1, ex + 2 * s, ey - 2 * s - 1, "n");
      });
      line(x + side * 4.5 * s, base - 4 * s, x + side * 4.5 * s, base - 18 * s, "s");
      line(x - 2 * s, base - 8 * s, x - 2 * s, base - 14 * s, "n");
    };
    tree(27, 48, 0.42, 1);
    tree(46, 48, 0.42, -1);
    tree(20, 53, 0.68, 1);
    tree(54, 53, 0.68, -1);
    tree(11, 63, 1, 1);
    tree(62, 63, 1, -1);
    mask(5, 5, 66, 66, 5);
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baobab_dusk_16bit;
},
function(){
const glow_shroom_forest_16bit = (() => {
  // 光るキノコの幻想林
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#110c30","b":"#1e1650","c":"#332472","d":"#503698","e":"#7454bc","m":"#0c6470","n":"#14a4a4","o":"#38dcc8","p":"#90fce0","q":"#e8fff4","r":"#8c1c80","s":"#d038ac","t":"#ff70cc","u":"#ffb8e8","v":"#2c508c","w":"#ffffff","x":"#b8a8d8","y":"#e4dcf4","g":"#104c48","h":"#1c7860"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 0..1 の明るさをディザ付きで階調文字列に変換
  function pick(ramp, v, x, y) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 - 0.47;
    const k = Math.floor(v * (ramp.length - 1) + 0.5 + b * 0.7);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 背景カード用: 角丸の外側を消す
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
        if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r + 1) g[y * S + x] = "";
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / 48;
    rect(5, 5, 62, 62, (x, y) => pick("abcd", (y - 5) / 56 + 0.15 * Math.sin(x * 0.13), x, y));
    // 遠くの幹
    for (const t of [[13, 4], [28, 2], [47, 3], [61, 4]]) {
      seg(t[0], 4, t[0] + 1, 52, t[1] * 0.8, t[1], "b");
      line(t[0] - t[1] + 1, 6, t[0] - t[1] + 2, 46, "c");
      seg(t[0], 22, t[0] + 8, 13, 1.4, 0.6, "b");
    }
    rect(5, 58, 62, 9, (x, y) => (y - 58 + Math.sin(x * 0.4) * 2 > 3 ? "a" : "g"));
    for (let x = 7; x < 66; x += 4) { line(x, 60, x - 1, 56 + (x % 3), "h"); line(x + 1, 60, x + 2, 57, "g"); }
    const shroom = (cx, cy, rx, ry, base, ramp, beat) => {
      const glow = Math.max(0, Math.sin(ph * 2 - beat));
      const hr = rx + 3 + glow * 3, hy = ry + 3 + glow * 2;
      area(cx - hr, cy - hy, cx + hr, cy + hy, (x, y) => {
        const d = Math.pow((x - cx) / hr, 2) + Math.pow((y - cy) / hy, 2);
        if (d > 1 || (x + y) % 2) return null;
        return glow > 0.3 ? ramp[0] : "e";
      });
      begin();
      poly(spline([[cx - rx * 0.22, cy], [cx + rx * 0.22, cy], [cx + rx * 0.18, (cy + base) / 2], [cx + rx * 0.34, base], [cx - rx * 0.34, base], [cx - rx * 0.12, (cy + base) / 2]], true, 5), (x) => (x < cx ? "y" : "x"));
      end();
      begin();
      ell(cx, cy + 1, rx * 0.85, ry * 0.34, "x");
      for (let x = Math.round(cx - rx * 0.7); x < cx + rx * 0.7; x += 2) put(x, cy + 2, "e");
      area(cx - rx, cy - ry, cx + rx, cy + 1, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy - 0.5) / ry;
        if (nx * nx + ny * ny > 1) return null;
        if (ny > -0.14) return ramp[3];
        return pick(ramp.slice(0, 4), 0.42 - nx * 0.4 - ny * 0.35 + glow * 0.4, x, y);
      });
      for (let k = 0; k < 5; k++) {
        const x = cx + [-0.55, -0.15, 0.35, 0.62, 0.05][k] * rx, y = cy - [0.3, 0.72, 0.55, 0.22, 0.34][k] * ry;
        ell(x, y, Math.max(0.6, rx * 0.09), Math.max(0.6, ry * 0.09), glow > 0.5 ? "w" : "q");
      }
      end();
    };
    shroom(52, 25, 11, 10, 60, "mnopq", 0);
    shroom(12, 34, 7, 7, 58, "rstuw", 1.3);
    shroom(30, 31, 18, 16, 62, "rstuq", 2.6);
    shroom(56, 48, 8, 8, 62, "rstuw", 3.9);
    shroom(44, 53, 6, 6, 63, "mnopq", 5.2);
    shroom(15, 55, 6, 6, 64, "mnopq", 4.4);
    shroom(24, 60, 3.5, 3.5, 65, "rstuw", 0.8);
    // 舞う胞子
    for (let k = 0; k < 18; k++) {
      const t = ((f + k * 8) % 48) / 48;
      const x = 8 + (k * 23) % 56 + Math.sin(t * TAU + k) * 3;
      const y = 8 + (((k * 17) % 56 - t * 56) % 56 + 56) % 56;
      put(x, y, k % 3 === 0 ? "p" : k % 3 === 1 ? "u" : "q");
      if (k % 5 === 0) { put(x - 1, y, "n"); put(x + 1, y, "n"); put(x, y - 1, "n"); put(x, y + 1, "n"); }
    }
    mask(5, 5, 66, 66, 5);
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glow_shroom_forest_16bit;
},
function(){
const witch_study_16bit = (() => {
  // 魔女の調合部屋
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#1e1a30","b":"#35304a","c":"#4c4662","d":"#66607c","e":"#88829a","h":"#4a2418","i":"#7a4024","j":"#a86434","k":"#d4924c","m":"#0c4c28","n":"#178a34","o":"#38c83c","p":"#90f450","q":"#e4ffa0","r":"#c42c40","s":"#ff6c24","t":"#ffb430","u":"#fff29a","v":"#7c3ca8","x":"#c478e8","y":"#2c78c4","z":"#8cd4f4","w":"#ffffff","l":"#141020","f":"#5c7a34","g":"#8ca448"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 背景カード用: 角丸の外側を消す
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
        if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r + 1) g[y * S + x] = "";
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / 48;
    // 石壁
    rect(5, 5, 62, 62, (x, y) => {
      const row = Math.floor(y / 7), sx = (x + (row % 2) * 6) % 12;
      if (y % 7 === 0 || sx === 0) return "a";
      if (y % 7 === 1) return "d";
      return (Math.floor((x + (row % 2) * 6) / 12) + row) % 3 === 0 ? "b" : "c";
    });
    // 梁と吊るした薬草
    rect(5, 5, 62, 5, (x, y) => (y === 5 ? "j" : y === 9 ? "h" : "i"));
    const herb = (x, len, k) => {
      const sw = Math.sin(ph + k) * 1.4;
      line(x, 10, x + sw * 0.4, 14, "k");
      begin();
      for (let i = -3; i <= 3; i++) seg(x + sw * 0.4, 14, x + sw + i * 1.5, 14 + len - Math.abs(i), 1.2, 0.8, i % 2 ? "f" : "g");
      if (k === 1) for (let i = -2; i <= 2; i += 2) ell(x + sw + i * 1.6, 13 + len - Math.abs(i), 1.6, 1.6, "vx");
      if (k === 3) for (let i = -2; i <= 2; i += 2) ell(x + sw + i * 1.6, 13 + len - Math.abs(i), 1.5, 1.5, "rs");
      rect(x - 1 + Math.round(sw * 0.4), 13, 3, 2, "k");
      end();
    };
    herb(12, 10, 1); herb(23, 8, 2); herb(50, 8, 3); herb(61, 10, 4);
    // 棚と瓶
    const bottle = (x, y, w, h, c, hi) => {
      begin();
      if (w > 5) ell(x + w / 2 - 0.5, y - h / 2, w / 2, h / 2, c);
      else rect(x, y - h, w, h, c);
      rect(x + Math.floor(w / 2) - 1, y - h - 3, 3, 4, "z");
      rect(x + Math.floor(w / 2) - 1, y - h - 4, 3, 2, "j");
      put(x + 1, y - h + 2, "w"); put(x + 1, y - h + 3, hi);
      end();
    };
    const shelf = (x0, x1, y) => {
      begin();
      rect(x0, y, x1 - x0, 3, (px, py) => (py === y ? "k" : py === y + 2 ? "h" : "j"));
      end();
    };
    shelf(5, 27, 36); shelf(45, 67, 36);
    bottle(7, 36, 7, 7, "v", "x"); bottle(15, 36, 4, 8, "y", "z"); bottle(20, 36, 6, 6, "r", "s");
    bottle(46, 36, 6, 6, "n", "p"); bottle(54, 36, 4, 9, "t", "u"); bottle(59, 36, 7, 7, "y", "z");
    shelf(29, 43, 24);
    bottle(30, 24, 6, 6, "r", "s"); bottle(37, 24, 4, 7, "v", "x");
    // 床
    rect(5, 60, 62, 7, (x, y) => (y === 60 ? "e" : (x + (y > 63 ? 8 : 0)) % 16 === 0 || y === 63 ? "a" : "b"));
    // ろうそく
    const candle = (x, y, k) => {
      const fl = [0, 1, 1, 0, -1, 0, 1, -1][(f + k) % 8];
      area(x - 6, y - 14, x + 8, y + 1, (px, py) => {
        const d = Math.pow(px - x - 1, 2) + Math.pow(py - y + 5, 2);
        return d < 34 + fl * 6 && (px + py) % 2 === 0 ? "j" : null;
      });
      begin();
      rect(x, y, 3, 60 - y, (px) => (px === x ? "w" : "u"));
      rect(x - 1, 59, 5, 2, "t");
      end();
      poly([[x - 1, y - 2], [x + 1 + fl, y - 8 - (k % 2)], [x + 3.4, y - 2], [x + 1, y]], "s");
      rect(x, y - 4, 3, 3, "t");
      put(x + 1, y - 2, "u"); put(x + 1, y - 3, "u"); put(x + 1 + fl, y - 6, "t");
    };
    candle(9, 48, 0); candle(60, 45, 3);
    // 大鍋
    for (let k = 0; k < 4; k++) {
      const x = 26 + k * 7, hgt = 4 + ((f + k * 3) % 6 < 3 ? 2 : 0);
      poly([[x - 3, 63], [x, 63 - hgt - 2], [x + 3, 63]], "s");
      poly([[x - 1.5, 63], [x, 63 - hgt + 1], [x + 1.5, 63]], "u");
    }
    begin();
    ell(36, 49, 19, 13, "llabc");
    rect(23, 59, 4, 4, "a"); rect(45, 59, 4, 4, "a");
    ell(36, 40, 18, 4.6, "abcde");
    ell(36, 40.5, 15, 3, "n");
    ell(34, 40.5, 10, 2, "o");
    path(spline([[20, 48], [28, 52], [36, 53], [44, 52], [52, 48]], false, 8), "d");
    for (const q of [[24, 51], [36, 54], [48, 51]]) put(q[0], q[1], "e");
    ell(26, 46, 2, 3, "d");
    end();
    // 緑の泡と湯気
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = 25 + (k * 9) % 23 + Math.sin(t * 6 + k) * 1.5, y = 40 - t * 13;
      const r = k % 3 === 0 ? 2.4 : 1.6;
      if (t < 0.75) { ell(x, y, r, r, "o"); put(x - 0.6, y - 0.8, "q"); if (r > 2) put(x + 1, y + 1, "n"); }
      else for (const d of [[-2, -1], [2, -1], [0, -3], [-2, 2], [2, 2]]) put(x + d[0], y + d[1], "p");
    }
    for (let k = 0; k < 22; k++) {
      const y = 38 - ((k * 3 + f) % 24), x = 28 + (k * 11) % 17 + Math.sin(y * 0.3 + k) * 2;
      put(x, y, k % 2 ? "p" : "m");
    }
    mask(5, 5, 66, 66, 4);
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return witch_study_16bit;
},
function(){
const rainbow_mountain_16bit = (() => {
  // 虹色の縞模様の山
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#7c1c24","b":"#c0342c","c":"#ee5c3c","d":"#a8681c","e":"#e8a424","f":"#ffd444","g":"#2c6440","h":"#489c50","i":"#80cc60","j":"#1c646c","k":"#2c989c","l":"#54c8c0","m":"#5c2c64","n":"#94448c","o":"#c86cac","p":"#8c5434","q":"#c0844c","r":"#e8b474","s":"#ffffff","t":"#dce8fc","u":"#a8b8dc","y":"#fff6b0"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const ramps = ["abc", "def", "ghi", "mno", "pqr", "jkl"];
    const hot = Math.floor(f / 8);
    const ridge = [[5, 56], [10, 47], [15, 43], [21, 30], [25, 31], [33, 17], [37, 14], [41, 20], [46, 24], [50, 33], [56, 35], [61, 47], [66, 56]];
    const shadowX = ((f * 2) % 96) - 12;
    begin();
    poly(ridge.concat([[64, 61], [56, 64], [36, 65], [16, 64], [7, 61]]), (x, y) => {
      const v = y + (x - 36) * 0.55 + Math.sin(x * 0.24 + y * 0.09) * 2.4;
      const band = Math.floor((v + 40) / 6);
      const idx = ((band % 6) + 6) % 6;
      const spur = x - 37 - (y - 14) * 0.18 - Math.sin(y * 0.33) * 2.5;
      let lv = spur < 0 ? 1 : 0;
      const gully = Math.sin((x - 36) * 0.9 / (1 + (y - 14) * 0.045) + Math.sin(y * 0.4) * 0.5);
      if (gully > 0.82) lv = Math.max(0, lv - 1);
      else if (gully < -0.86) lv++;
      if (idx === hot % 6) lv++;
      if (((v + 40) % 6) < 1) lv = Math.min(2, lv + 1);
      const sx = x - shadowX + (y - 40) * 0.3, sy = y - 36;
      if (sx * sx / 190 + sy * sy / 300 < 1) lv -= 1;
      return ramps[idx][lv < 0 ? 0 : lv > 2 ? 2 : lv];
    });
    path(ridge.slice(0, 7), "y");
    end();
    // ふもとの岩
    for (const q of [[11, 61, 5, 3], [23, 64, 4, 2.4], [52, 63, 6, 3], [62, 60, 3.5, 2.6]]) {
      begin();
      ell(q[0], q[1], q[2], q[3], "ppqr");
      end();
    }
    // 雲
    const cloud = (x0, y, s) => {
      const x = x0 + Math.round(Math.sin(ph + x0) * 2);
      begin();
      ell(x, y, 8 * s, 3.4 * s, "uttss");
      ell(x - 1, y - 2.5 * s, 4.4 * s, 3.6 * s, "uttss");
      ell(x + 5 * s, y - 1 * s, 3.6 * s, 2.8 * s, "uttss");
      rect(Math.round(x - 7 * s), y + 1, Math.round(14 * s), 2, "t");
      end("u");
    };
    cloud(17, 17, 1);
    cloud(54, 13, 0.85);
    if (f % 16 < 5) sparkle(37, 9, f % 16 === 2 ? 3 : 2, "f", "s");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rainbow_mountain_16bit;
},
function(){
const chain_platform_16bit = (() => {
  // 鎖で吊られた足場
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#3c3848","b":"#5c586a","c":"#827e8c","d":"#a8a4ac","e":"#d0ccc8","m":"#2c2c3c","n":"#50546c","o":"#8890a8","p":"#c8d0e0","g":"#2c5c30","h":"#4c8c38","i":"#88bc48","y":"#ffe468","w":"#ffffff"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), N0 = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * N0 + (dx || 0), cy + (q[0] - cx) * N0 + (q[1] - cy) * C + (dy || 0)]);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const a = 0.1 * Math.sin(ph);
    const P = (x, y) => rot([[36 + x, 8 + y]], 36, 8, a)[0];
    const top = P(0, 0);
    const BL = P(-14, 33), BR = P(14, 33), FL = P(-22, 45), FR = P(22, 45);
    const down = (q, h) => [q[0] - Math.sin(a) * h, q[1] + h];
    const chain = (to, dim) => {
      const dx = to[0] - top[0], dy = to[1] - top[1], len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len, n = Math.round(len / 5.4);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.6) * len / n;
        const cx = top[0] + ux * t, cy = top[1] + uy * t;
        begin();
        if (k % 2 === 0) {
          seg(cx - ux * 1.8, cy - uy * 1.8, cx + ux * 1.8, cy + uy * 1.8, 2.4, 2.4, dim ? "n" : "o");
          seg(cx - ux * 1.2, cy - uy * 1.2, cx + ux * 1.2, cy + uy * 1.2, 0.8, 0.8, "K");
          put(cx - 2, cy - 1, dim ? "o" : "p");
        } else {
          seg(cx - ux * 2.8, cy - uy * 2.8, cx + ux * 2.8, cy + uy * 2.8, 1.1, 1.1, dim ? "n" : "p");
        }
        end();
      }
    };
    const staple = (q) => {
      begin();
      ell(q[0], q[1], 3.2, 2.4, "mnop");
      put(q[0], q[1], "m");
      end();
    };
    // 石板
    begin();
    poly([FL, FR, down(FR, 10), down(FL, 10)], (x, y) => ((x * 3 + y * 7) % 17 === 0 ? "a" : (x * 5 + y * 3) % 23 === 0 ? "d" : "b"));
    poly([BL, BR, FR, FL], (x, y) => ((x * 7 + y * 5) % 23 === 0 ? "c" : (x * 3 + y * 11) % 29 === 0 ? "e" : "d"));
    path([FL, FR], "e");
    path([down(FL, 1), down(FR, 1)], "c");
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (const t of [0.34, 0.68]) {
      path([mid(BL, BR, t), mid(FL, FR, t)], "c");
      path([down(mid(FL, FR, t), 2), down(mid(FL, FR, t), 10)], "a");
    }
    path([mid(BL, FL, 0.5), mid(BR, FR, 0.5)], "c");
    path([down(mid(FL, FR, 0.34), 6), down(mid(FL, FR, 0.68), 6)], "a");
    path([mid(BL, FR, 0.45), mid(BL, FR, 0.56), mid(BR, FR, 0.62)], "a");
    end();
    staple(BL); staple(BR);
    chain(BL, true); chain(BR, true);
    // 苔
    for (const q of [mid(FL, FR, 0.18), mid(FL, FR, 0.55), mid(FL, FR, 0.86), mid(BL, BR, 0.42)]) {
      ell(q[0], q[1], 3.8, 1.6, "h");
      ell(q[0] - 1, q[1] - 0.5, 1.6, 0.8, "i");
      line(q[0] - 1, q[1] + 1, q[0] - 1, q[1] + 4, "g");
      line(q[0] + 2, q[1] + 1, q[0] + 2, q[1] + 2, "h");
    }
    staple(FL); staple(FR);
    chain(FL); chain(FR);
    begin();
    ell(top[0], top[1], 4.4, 4.4, "mnop");
    ell(top[0], top[1], 1.6, 1.6, "m");
    end();
    // きしみと落ちる小石
    if (Math.abs(Math.sin(ph)) > 0.88) {
      const s = Math.sin(ph) > 0 ? 1 : -1;
      const x = top[0] + s * 9, y = top[1] + 4;
      glint(x, y, "y"); glint(x + s, y - 1, "y"); glint(x + s * 2, y - 2, "y");
      glint(x + s, y + 3, "w"); glint(x + s * 2, y + 3, "y"); glint(x + s * 3, y + 3, "y");
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 17) % 48) / 16;
      if (t > 1) continue;
      const x = [17, 33, 55][k], y = 57 + t * t * 7;
      glint(x, y, "d"); glint(x + 1, y, "c"); glint(x, y + 1, "b");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chain_platform_16bit;
},
function(){
const nixie_clock_16bit = (() => {
  // ニキシー管時計
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#46200f","b":"#6e3618","c":"#9a5224","d":"#c47634","e":"#e8a454","g":"#2c2430","h":"#4a3840","i":"#74606c","j":"#b0a0b0","k":"#ece4f0","m":"#8c3008","n":"#e05c08","o":"#ff9420","p":"#ffd464","q":"#fff8d0","y":"#c89c3c","z":"#ffe08c","w":"#ffffff"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }

  function scene(f) {
    const GL = {
      0: [[1, 0], [4, 0], [5, 2], [5, 10], [4, 12], [1, 12], [0, 10], [0, 2], [1, 0]],
      1: [[1, 2], [3, 0], [3, 12]],
      2: [[0, 2], [1, 0], [4, 0], [5, 2], [5, 4], [0, 12], [5, 12]],
      3: [[0, 0], [5, 0], [2, 5], [4, 5], [5, 7], [5, 10], [4, 12], [1, 12], [0, 10]],
      4: [[4, 12], [4, 0], [0, 8], [5, 8]],
      5: [[5, 0], [0, 0], [0, 5], [4, 5], [5, 7], [5, 10], [4, 12], [0, 12]],
      7: [[0, 0], [5, 0], [2, 12]],
      8: [[1, 0], [4, 0], [5, 2], [4, 5], [1, 5], [0, 2], [1, 0], [1, 5], [0, 8], [0, 10], [1, 12], [4, 12], [5, 10], [5, 8], [4, 5]],
      9: [[5, 4], [4, 6], [1, 6], [0, 4], [0, 2], [1, 0], [4, 0], [5, 2], [5, 8], [3, 12]]
    };
    const sets = [[1, 0], [2, 9], [4, 3], [7, 8]];
    // 木の台
    begin();
    poly([[9, 45], [63, 45], [66, 50], [6, 50]], "d");
    line(9, 45, 63, 45, "e");
    rect(6, 50, 61, 12, (x, y) => (y === 50 ? "e" : y > 59 ? "a" : (y + Math.round(Math.sin(x * 0.2) * 2)) % 4 === 0 ? "b" : x < 9 ? "d" : "c"));
    rect(9, 62, 8, 3, "a"); rect(55, 62, 8, 3, "a");
    end();
    begin();
    rect(24, 53, 24, 6, "y");
    line(24, 53, 47, 53, "z");
    for (let i = 0; i < 4; i++) { put(28 + i * 5, 56, (f + i * 12) % 48 < 24 ? "n" : "a"); put(29 + i * 5, 56, (f + i * 12) % 48 < 24 ? "p" : "a"); }
    end();
    for (const x of [14, 57]) { begin(); ell(x, 56, 3.4, 3.4, "gijk"); put(x, 54, "g"); end(); }
    // 四本の管
    for (let k = 0; k < 4; k++) {
      const x = 8 + k * 15;
      const since = (f - k * 6 + 48) % 24;
      const d = sets[k][Math.floor((f - k * 6 + 48) / 24) % 2];
      begin();
      rect(x, 17, 12, 27, "g");
      ell(x + 5.5, 17, 5.6, 7, "g");
      rect(x + 4, 7, 4, 5, "i");
      put(x + 5, 6, "j"); put(x + 6, 6, "j");
      end();
      area(x + 1, 17, x + 10, 40, (px, py) => {
        const dx = (px - x - 5.5) / 5.2, dy = (py - 28) / 11;
        return dx * dx + dy * dy < 1 && (px + py) % 2 === 0 ? (since < 2 ? "g" : dx * dx + dy * dy < 0.5 ? "m" : "h") : null;
      });
      for (let y = 16; y < 42; y += 5) line(x + 2, y, x + 9, y, "h", "g");
      const q = GL[d].map((v) => [x + 3 + v[0], 22 + v[1]]);
      const col = since < 2 ? "n" : "o";
      for (const off of [[1, 0], [-1, 0], [0, 1]]) path(q.map((v) => [v[0] + off[0], v[1] + off[1]]), "n", "ghm");
      path(q, col);
      if (since >= 2) for (let i = 0; i < q.length; i++) put(q[i][0], q[i][1], "p");
      if (since >= 2 && (f + k * 5) % 12 < 6) put(q[0][0], q[0][1], "q");
      line(x + 1, 17, x + 1, 39, "j"); line(x + 2, 14, x + 2, 16, "k"); line(x + 3, 12, x + 4, 12, "w");
      line(x + 10, 18, x + 10, 36, "i");
      begin();
      rect(x - 1, 42, 14, 4, (px, py) => (py === 42 ? "j" : px > x + 9 ? "h" : "i"));
      end();
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nixie_clock_16bit;
},
function(){
const telegraph_key_16bit = (() => {
  // モールス電鍵
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#16121e","b":"#2c2838","c":"#46425a","d":"#6c6884","e":"#a09cb4","m":"#6c440c","n":"#a87418","o":"#dca828","p":"#ffd85c","q":"#fff6b8","r":"#b42c24","s":"#ec5434","y":"#ffe84c","w":"#ffffff","u":"#4cc8ff"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 円筒状の陰影（左寄りに光）
  function cyl(x0, y0, w, h, ramp, over) {
    const n = ramp.length;
    rect(x0, y0, w, h, (x) => {
      const v = 1 - Math.abs((x - x0 + 0.5) / w - 0.3) / 0.7;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 立体的な棒（ramp は暗→明、左上から光）
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    seg(x0, y0, x1, y1, r0, r1, (x, y, t) => {
      const r = r0 + (r1 - r0) * t;
      const nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
      const v = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  function path(p, c, over) {
    for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], c, over);
  }
  // 制御点を通るなめらかな曲線の点列
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const marks = [[0, 3], [6, 3], [12, 9], [24, 3], [30, 9], [42, 3]];
    let down = false;
    for (const m of marks) if (f >= m[0] && f < m[0] + m[1]) down = true;
    const dy = down ? 4 : 0;
    // 導線
    const wire = spline([[14, 53], [8, 46], [7, 32], [10, 18], [20, 10], [34, 9], [48, 11], [60, 8], [64, 14]], false, 16);
    begin();
    for (let i = 1; i < wire.length; i++) seg(wire[i - 1][0], wire[i - 1][1], wire[i][0], wire[i][1], 1.2, 1.2, "r");
    path(wire.map((v) => [v[0], v[1] - 1]), "s", "r");
    end();
    // 台座
    begin();
    poly([[13, 45], [60, 45], [66, 54], [7, 54]], "c");
    line(13, 45, 60, 45, "e");
    line(13, 46, 58, 46, "d");
    rect(7, 54, 60, 9, (x, y) => (y === 54 ? "d" : y > 60 ? "a" : x < 10 ? "c" : "b"));
    line(12, 57, 30, 57, "c");
    end();
    const post = (x, y, h) => {
      begin();
      cyl(x - 3, y - h, 7, h, "mnopqon");
      rect(x - 4, y - 2, 9, 3, "n");
      ell(x, y - h, 3.4, 2, "nopq");
      end();
    };
    // 接点と端子
    post(14, 52, 6);
    post(56, 51, 3 + (down ? 0 : 0));
    // ばね
    begin();
    for (let y = 34 + Math.round(dy / 2); y < 48; y++) {
      const x = 41 + ((y % 3) - 1) * 2;
      rect(x - 1, y, 3, 1, y % 3 === 0 ? "d" : "e");
    }
    end();
    post(28, 51, 15);
    // 真鍮のレバー
    const piv = 29, Y = (x) => 33 + (x - piv) * dy / (56 - piv);
    begin();
    tube(12, Y(12), 56, Y(56), 2.8, 2.8, "mnopq");
    end();
    begin();
    tube(17, Y(17) - 6, 17, Y(17) + 6, 1.8, 1.8, "mnop");
    ell(17, Y(17) - 7, 3, 2.4, "nopq");
    ell(29, 34, 4.4, 4.4, "mnopq");
    ell(29, 34, 1.6, 1.6, "m");
    end();
    // 丸いつまみ
    const ky = Y(54);
    begin();
    tube(54, ky - 7, 54, ky - 1, 2.2, 2.6, "mnop");
    ell(54, ky - 8, 9, 3.6, "abcd");
    ell(54, ky - 11, 7, 4.6, "abcde");
    end();
    glint(50, ky - 13, "w"); glint(51, ky - 14, "w"); glint(52, ky - 14, "e");
    if (down) {
      const t = marks.filter((m) => f >= m[0]).pop();
      if (f - t[0] < 2) { sparkle(56, 46, 2, "y", "w"); glint(64, 43, "y"); glint(62, 41, "y"); }
    }
    // 導線を走る点と線の光
    for (const m of marks) {
      const age = (f - m[0] + 48) % 48;
      if (age >= 24) continue;
      const head = Math.round(age / 24 * (wire.length - 1));
      const len = m[1] > 3 ? 12 : 2;
      for (let i = Math.max(0, head - len); i <= head; i++) {
        const v = wire[i];
        glint(v[0], v[1], "w"); glint(v[0], v[1] - 1, "y"); glint(v[0] + 1, v[1], "y"); glint(v[0] - 1, v[1], "y"); glint(v[0], v[1] + 1, "y");
      }
    }
    if (f % 24 < 6) sparkle(64, 14, 3, "u", "w");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return telegraph_key_16bit;
},
function(){
const tlr_camera_16bit = (() => {
  // 二眼レフカメラ
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const tmp = new Array(S * S).fill("");
  let g = base;
  const post = [];
  const N = 48;
  const TAU = Math.PI * 2;
  const PAL = {"K":"#251728","a":"#14101c","b":"#2a2634","c":"#423e50","d":"#605c70","e":"#8884a0","m":"#585e74","n":"#8c94a8","o":"#c0c8d8","p":"#eef2fa","q":"#0c1438","r":"#1c3470","s":"#2c68b0","t":"#64b4e4","u":"#c4f0ff","v":"#7c3c90","w":"#ffffff","y":"#ffe468","h":"#6e3c20","i":"#a0602c"};
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 範囲内の各ピクセルに fn の色を置く（over 指定時はその色の上だけ）
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(x, y);
        if (c !== null) g[i] = c;
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 太さが変化する線分（両端は丸い）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const i = y * S + x;
      if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
      g[i] = c;
    }
  }
  // begin〜end で描いた部品は、下の絵との境目に輪郭が付く
  function begin() { tmp.fill(""); g = tmp; }
  function end(edge) {
    g = base;
    const oc = edge === undefined ? "K" : edge;
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) base[i] = tmp[i];
      else if (oc && base[i]) {
        const x = i % S;
        if ((x > 0 && tmp[i - 1]) || (x < S - 1 && tmp[i + 1]) || (i >= S && tmp[i - S]) || (i < S * S - S && tmp[i + S])) base[i] = oc;
      }
    }
  }
  // 輪郭を付けずに最前面へ置くピクセル
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f * TAU / 48;
    // 上蓋の覗き窓
    begin();
    poly([[22, 16], [20, 6], [27, 5], [27, 16]], "c");
    poly([[45, 16], [52, 6], [45, 5], [45, 16]], "b");
    poly([[26, 5], [46, 5], [44, 16], [28, 16]], "a");
    rect(29, 8, 14, 7, (x, y) => ((x - y + 40) % 13 < 3 ? "u" : y < 11 ? "s" : "r"));
    line(20, 6, 27, 5, "o"); line(45, 5, 52, 6, "n"); line(27, 5, 45, 5, "p");
    end();
    // 吊り金具と革紐
    begin();
    seg(14, 23, 9, 30, 1.6, 1.6, "h"); seg(9, 30, 10, 48, 1.6, 1.6, "i"); seg(10, 48, 15, 55, 1.6, 1.6, "h");
    ell(15, 22, 2.4, 2.4, "mnop");
    end();
    // 本体
    begin();
    rect(16, 17, 38, 48, (x, y) => (x < 19 ? "d" : x > 50 ? "a" : (x * 3 + y * 5) % 7 === 0 ? "c" : "b"));
    rect(16, 15, 38, 6, (x, y) => (y === 15 ? "p" : y > 18 ? "n" : "o"));
    rect(16, 60, 38, 5, (x, y) => (y === 60 ? "p" : y > 62 ? "m" : "n"));
    end();
    begin();
    poly([[25, 19], [45, 19], [48, 25], [48, 57], [44, 61], [26, 61], [22, 57], [22, 25]], (x) => (x < 25 ? "e" : x > 45 ? "b" : "c"));
    end();
    const lens = (cx, cy, r, k) => {
      begin();
      ell(cx, cy, r, r, "mnop");
      ell(cx, cy, r - 2, r - 2, "a");
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + ph * k;
        put(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), i % 2 ? "d" : "a");
      }
      ell(cx, cy, r - 3.4, r - 3.4, "qqrst");
      ell(cx + 1.5, cy + 1.5, r * 0.22, r * 0.22, "v");
      const a = -2.3 + Math.sin(ph + k) * 0.5;
      const gx = cx + Math.cos(a) * (r - 5), gy = cy + Math.sin(a) * (r - 5);
      put(gx, gy, "w"); put(gx + 1, gy, "u"); put(gx, gy + 1, "u"); put(gx - 1, gy + 1, "u");
      put(cx - Math.cos(a) * (r - 5), cy - Math.sin(a) * (r - 5), "t");
      end();
    };
    lens(35, 29, 9, 1);
    lens(35, 48, 11.5, -1);
    put(19, 24, "o"); put(19, 56, "o");
    begin();
    ell(19, 40, 2.6, 2.6, "mnop");
    end();
    // 巻き上げ把手
    begin();
    rect(54, 32, 4, 16, (x, y) => (y < 35 ? "o" : x > 55 ? "m" : "n"));
    ell(58, 40, 5, 6, "mnop");
    end();
    const a = f * TAU / 24;
    const hx = 58 + Math.cos(a) * 5, hy = 40 + Math.sin(a) * 9;
    begin();
    seg(58, 40, hx, hy, 1.7, 1.4, "o");
    ell(hx, hy, 2.8, 2.8, "abcde");
    end();
    put(58, 40, "a"); put(57, 39, "w");
    // 前面の無地の銘板とシャッター
    begin();
    rect(29, 21 - 1, 13, 1, "p");
    end(null);
    const sh = f % 24;
    if (sh < 6) sparkle(31, 44, sh < 3 ? 2 + sh : 7 - sh, "u", "w");
    else if (sh >= 12 && sh < 17) sparkle(31, 26, sh === 14 ? 3 : 2, "u", "w");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (i >= S && g[i - S]) || (i < S * S - S && g[i + S]))) c = "K";
      if (!c) continue;
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g = base;
    base.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tlr_camera_16bit;
}
]);
