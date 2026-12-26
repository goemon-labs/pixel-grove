window.pixelBatch("5401-16bit",[
function(){
const rakugan_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    // 塗り盆
    poly([[9, 12], [58, 12], [63, 54], [4, 54]], "#3a1420");
    poly([[4, 54], [63, 54], [61, 60], [6, 60]], "#6e1522");
    rect(8, 56, 52, 1, "#a82a2e");
    poly([[11, 15], [56, 15], [59, 51], [8, 51]], "#8e1e28");
    poly([[13, 17], [54, 17], [57, 49], [10, 49]], "#b42c30");
    ln(10, 12, 57, 12, "#e8605a");
    ln(12, 20, 11, 40, "#e8605a");
    ln(15, 19, 24, 19, "#f08a70");
    // 菊(薄黄)
    const kiku = (cx, cy) => {
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10;
        ell(cx + Math.cos(a) * 6.5, cy + 3 + Math.sin(a) * 5.2, 2.6, 2.4, "#c99a3c");
      }
      ell(cx, cy + 3, 7, 6, "#c99a3c");
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10;
        ell(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 5.2, 2.6, 2.4, ["#f2c95c", "#ffe38a", "#fff3b8"]);
      }
      ell(cx, cy, 6, 5, ["#f2c95c", "#ffe38a", "#fff3b8"]);
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.31;
        ln(cx + Math.cos(a) * 3, cy + Math.sin(a) * 2.4, cx + Math.cos(a) * 6, cy + Math.sin(a) * 4.8, "#d9a640");
      }
      ell(cx, cy, 2, 1.6, "#e09a30");
      put(cx - 1, cy - 1, "#fff3b8");
    };
    // 紅葉(橙)
    const momiji = (cx, cy) => {
      const p = [[0, -10], [2, -4], [8, -7], [7, -1], [11, 1], [5, 3], [7, 8], [1, 5], [0, 9], [-1, 5], [-7, 8], [-5, 3], [-11, 1], [-7, -1], [-8, -7], [-2, -4]];
      poly(p.map(q => [cx + q[0], cy + q[1] * 0.85 + 3]), "#b4502a");
      poly(p.map(q => [cx + q[0], cy + q[1] * 0.85]), (x, y) => (x - cx + y - cy < -4 ? "#ffc08a" : x - cx + y - cy > 6 ? "#e8753c" : "#ff9a5a"));
      ln(cx, cy + 5, cx, cy - 6, "#c95a2c");
      ln(cx, cy + 1, cx - 6, cy - 3, "#c95a2c");
      ln(cx, cy + 1, cx + 6, cy - 3, "#c95a2c");
      ln(cx, cy + 2, cx - 6, cy + 2, "#c95a2c");
      ln(cx, cy + 2, cx + 6, cy + 2, "#c95a2c");
    };
    // 梅(桃)
    const ume = (cx, cy, ramp, side) => {
      for (const layer of [[3, side], [0, ramp]]) {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - Math.PI / 2;
          ell(cx + Math.cos(a) * 5.4, cy + layer[0] + Math.sin(a) * 4.6, 4.4, 3.8, layer[1]);
        }
        ell(cx, cy + layer[0], 5, 4, layer[1]);
      }
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        ln(cx, cy, cx + Math.cos(a) * 4, cy + Math.sin(a) * 3.4, "#d9648a");
        put(cx + Math.cos(a) * 4, cy + Math.sin(a) * 3.4, "#fff6c0");
      }
      ell(cx, cy, 1.6, 1.4, "#ffe066");
    };
    part(() => kiku(21, 24));
    part(() => momiji(46, 25));
    part(() => ume(21, 39, ["#f08aa8", "#ffb4c8", "#ffdce4"], "#c45a7c"));
    // 割れる一つ
    const open = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? 1 - (f - 36) / 8 : 0;
    const gap = Math.round(open * 3);
    const half = (s) => part(() => {
      const cx = 45, cy = 39;
      const clip = (x, y) => (s < 0 ? x <= cx + ((y >> 1) & 1) - 1 : x > cx + ((y >> 1) & 1) - 1);
      const tmp = g; g = new Array(S * S).fill("");
      ume(cx, cy, ["#8ccf9a", "#b8e8b4", "#e4fadc"], "#5c9a6e");
      const lay = g; g = tmp;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const c = lay[y * S + x];
        if (c && clip(x, y)) put(x + s * gap, y + (s > 0 ? Math.round(open) : 0), c);
      }
      if (gap) for (let y = cy - 8; y <= cy + 7; y++) {
        const x = cx + ((y >> 1) & 1) - 1 + (s > 0 ? 1 : 0) + s * gap;
        if (g[y * S + x]) put(x, y + (s > 0 ? 1 : 0), "#fffbe8");
      }
    });
    half(-1); half(1);
    // 粉
    if (f >= 10 && f < 40) {
      for (let k = 0; k < 9; k++) {
        const q = Math.min(1, Math.max(0, (f - 10 - k) / 10));
        const x = 45 + ((k * 7) % 9) - 4, y = 42 + q * (6 + (k % 3) * 2);
        if (f - 10 >= k) { dot(x, y, k % 2 ? "#e4fadc" : "#ffffff"); if (k % 3 === 0) dot(x + 1, y, "#b8e8b4"); }
      }
    }
    const s = f % 16;
    const spots = [[17, 20], [50, 20], [17, 36]];
    if (s < 6) sparkle(spots[Math.floor(f / 16)][0], spots[Math.floor(f / 16)][1], [1, 2, 3, 2, 1, 1][s]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rakugan_16bit;
},
function(){
const sawachi_platter_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    // 藍の大皿
    ell(34, 45, 29, 17, "#14204a");
    ell(34, 42, 29, 17, ["#1c2e6e", "#2a449a", "#3e62c4", "#6c92e4"]);
    ell(34, 42, 24, 13.5, ["#b8c4e0", "#dde6f6", "#f4f8ff", "#ffffff"]);
    for (let k = 0; k < 20; k++) {
      const a = k * TAU / 20;
      const x = 34 + Math.cos(a) * 26.5, y = 42 + Math.sin(a) * 15.2;
      put(x, y, "#e8f0ff"); put(x + 1, y, "#e8f0ff"); put(x, y + 1, "#8cb0f0");
    }
    // 大葉と大根のつま
    part(() => {
      ell(22, 33, 8, 6, ["#1e5a34", "#2f8a44", "#58b858"]);
      ell(45, 31, 8, 6, ["#1e5a34", "#2f8a44", "#58b858"]);
    });
    // 揚げ物
    const fry = (x, y, r) => part(() => {
      ell(x, y, r, r - 1, ["#9a5214", "#cc7a1e", "#ee9e30", "#ffc456"]);
      put(x - 2, y - 2, "#ffe490"); put(x + 1, y + 1, "#a85c18"); put(x + 2, y - 1, "#ffd470"); put(x - 2, y + 2, "#a85c18");
    });
    fry(30, 25, 6); fry(40, 24, 6); fry(35, 19, 6);
    part(() => { seg(27, 20, 21, 13, 2.5, 2, "#eea030"); seg(26, 18, 23, 15, 1, 1, "#ffd470"); });
    part(() => poly([[21, 14], [15, 13], [19, 10], [17, 6], [23, 11]], "#e8402c"));
    // 果物
    part(() => {
      ell(48, 26, 7, 7, "#e8781c"); ell(48, 26, 5.6, 5.6, "#ffd470"); ell(48, 26, 4.6, 4.6, "#ffa828");
      for (let k = 0; k < 6; k++) ln(48, 26, 48 + Math.cos(k * TAU / 6) * 4, 26 + Math.sin(k * TAU / 6) * 4, "#ffe6a0");
    });
    part(() => { ell(52, 34, 4, 4.5, ["#8e1426", "#d02434", "#ff5a50", "#ff9a80"]); put(51, 34, "#ffe466"); put(53, 36, "#ffe466"); rect(50, 29, 5, 1, "#3c9a3c"); });
    part(() => { ell(15, 37, 4.5, 4, ["#3a7a24", "#62aa2c", "#96d444", "#d0f47a"]); });
    // 鰹のたたき
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 5, y = 42 + k * 2.2;
      part(() => {
        poly([[x, y - 2], [x + 5, y - 6], [x + 10, y + 1], [x + 4, y + 7]], "#5a1c20");
        poly([[x + 1.5, y - 1.5], [x + 5, y - 4], [x + 8.5, y + 1], [x + 4, y + 5]], "#d8404c");
        ln(x + 3, y, x + 6, y - 2, "#ff8a88");
        ln(x + 4, y + 3, x + 6, y + 1, "#a82434");
      });
    }
    // 寿司
    const sushi = (x, y, a, b) => part(() => {
      ell(x, y + 2, 5.5, 3.5, ["#c8c0ac", "#e8e2d0", "#fffdf0"]);
      ell(x, y - 1, 6, 3, a);
      ln(x - 3, y - 1, x - 1, y - 3, b); ln(x + 1, y, x + 3, y - 2, b);
    });
    sushi(44, 40, "#ff7a3c", "#ffd4a8");
    sushi(53, 44, "#c4243c", "#ff7a80");
    sushi(46, 50, "#ffcc30", "#fff09a");
    part(() => { rect(45, 48, 3, 5, "#1c3424"); });
    // 湯気
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const x = 28 + k * 9, y = 16 - q * 11;
      for (let j = 0; j < 6; j++) {
        if (q > 0.75 && j % 2) continue;
        const sx = x + Math.round(Math.sin(j * 1.1 + ph * 2 + k) * 1.6);
        dot(sx, y + j, "#ffffff"); dot(sx + 1, y + j, "#c8d4ea");
      }
    }
    const spots = [[21, 41], [48, 23], [44, 38], [33, 17]];
    const s = f % 12;
    if (s < 6) sparkle(spots[Math.floor(f / 12)][0], spots[Math.floor(f / 12)][1], [1, 2, 3, 3, 2, 1][s]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sawachi_platter_16bit;
},
function(){
const traction_frame_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    const steel = ["#5c6a86", "#8fa0bc", "#d8e4f4"];
    const sw = Math.sin(ph * 2) * 2.4;
    const bob = Math.round(Math.sin(ph * 2 + 1) * 0.8);
    // 支柱
    part(() => { cyl(7, 8, 4, 53, steel); cyl(55, 8, 4, 53, steel); box(6, 6, 54, 4, steel); });
    // ベッド
    part(() => {
      box(8, 46, 44, 8, ["#9ab4d8", "#d4e4f8", "#ffffff"], 2);
      box(8, 54, 44, 3, ["#46567a", "#6c80a6", "#a8bcd8"]);
      rect(14, 57, 3, 5, "#6c80a6"); rect(44, 57, 3, 5, "#6c80a6");
    });
    part(() => ell(16, 44, 7, 4, ["#b8c8e8", "#e4ecfa", "#ffffff"]));
    // 病衣の腰
    part(() => { ell(22, 44, 8, 5, ["#3a7a90", "#58a4b4", "#8ed0d8", "#c4eef0"]); });
    // 吊られた脚
    const ky = 32 + bob, fy = 28 + bob;
    part(() => {
      seg(24, 43, 34, ky, 5, 4.2, "#d8c8b0");
      seg(34, ky, 46, fy, 4.2, 3.4, "#d8c8b0");
      seg(24, 42, 34, ky - 1, 3.8, 3, "#fff6e4");
      seg(34, ky - 1, 46, fy - 1, 3, 2.4, "#fff6e4");
      for (let k = 0; k < 6; k++) {
        const q = k / 6 + 0.07;
        const x = q < 0.45 ? 24 + 10 * q / 0.45 : 34 + 12 * (q - 0.45) / 0.55;
        const y = q < 0.45 ? 43 + (ky - 43) * q / 0.45 : ky + (fy - ky) * (q - 0.45) / 0.55;
        ln(x - 2, y - 3, x + 1, y + 3, "#c4b094");
      }
    });
    part(() => {
      ell(49, fy - 3, 3.2, 5.5, ["#c8825c", "#eaa87c", "#ffcda4"]);
      for (let k = 0; k < 3; k++) put(50, fy - 7 + k * 2, "#a86444");
    });
    // 吊り帯
    part(() => { box(36, ky - 4, 6, 9, ["#24508a", "#3a7cc4", "#74b4ee"]); });
    // 滑車と紐
    ln(39, ky - 5, 35, 14, "#8a6a3c");
    ln(38, 10, 51, 10, "#8a6a3c");
    ln(49, fy - 9, 48, 14, "#8a6a3c");
    const wx = 62 - 8 + sw, wy = 40 - bob * 2;
    ln(54, 14, wx, wy - 8, "#8a6a3c");
    for (const px of [39, 51]) part(() => {
      rect(px, 10, 1, 2, "#8fa0bc");
      ell(px, 14, 4, 4, ["#46567a", "#8fa0bc", "#d8e4f4"]);
      put(px, 14, K);
      put(px + Math.round(Math.cos(ph * 3) * 2), 14 + Math.round(Math.sin(ph * 3) * 2), "#ffffff");
    });
    // 重り
    part(() => {
      rect(wx - 1, wy - 8, 3, 3, "#8fa0bc");
      box(wx - 5, wy - 5, 11, 7, ["#7a5010", "#c89022", "#ffd45a"], 2);
      box(wx - 4, wy + 3, 9, 6, ["#7a5010", "#c89022", "#ffd45a"], 2);
    });
    if (f % 24 < 5) sparkle(wx - 2, wy - 3, [1, 2, 2, 1, 1][f % 24]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return traction_frame_16bit;
},
function(){
const infrared_lamp_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    const steel = ["#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff"];
    // 台座と支柱
    part(() => {
      ell(15, 56, 10, 4.5, steel);
      cyl(12, 28, 4, 27, steel);
      box(11, 40, 6, 5, ["#4a5474", "#7c8aaa", "#b8c6de"]);
    });
    // 首
    part(() => {
      const pts = [[14, 28], [13, 21], [15, 15], [20, 11], [26, 11]];
      for (let i = 0; i < 4; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 2, "#7c8aaa");
      for (let i = 0; i < 5; i++) put(pts[i][0], pts[i][1], "#eef4ff");
    });
    // 肩
    part(() => {
      ell(51, 51, 10, 9, ["#b8684c", "#de9270", "#f8b890", "#ffd8b4"]);
      rect(42, 52, 18, 8, "#f8b890");
      rect(52, 42, 8, 6, "#f8b890");
      ell(54, 40, 6, 5, ["#b8684c", "#de9270", "#f8b890", "#ffd8b4"]);
      ln(45, 50, 49, 45, "#ffd8b4");
    });
    part(() => { poly([[40, 55], [48, 53], [56, 55], [61, 52], [61, 60], [40, 60]], "#e8eefc"); ln(42, 57, 59, 56, "#a8b8dc"); });
    // ランプ
    const pulse = f % 12 < 6 ? 1 : 0;
    part(() => {
      ell(30, 16, 12, 11, ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"]);
      ell(23, 11, 3, 3, ["#4a5474", "#7c8aaa", "#b8c6de"]);
    });
    part(() => {
      const c = Math.cos(0.75), s = Math.sin(0.75);
      const oval = (rx, ry, col) => shape(22, 10, 52, 40, (x, y) => {
        const dx = x - 36, dy = y - 23, u = dx * c + dy * s, v = -dx * s + dy * c;
        return (u * u) / (ry * ry) + (v * v) / (rx * rx) <= 1 ? col : null;
      });
      oval(12, 6, "#b8c6de");
      oval(10, 4.6, "#c12d18");
      oval(8, 3.4, pulse ? "#ff6a2a" : "#f75218");
      oval(5, 2.2, pulse ? "#ffd45a" : "#ff9c32");
      oval(2.5, 1.2, "#fff6c0");
    });
    // 光の波
    for (let k = 0; k < 3; k++) {
      const q = (t * 3 + k / 3) % 1;
      const r = 7 + q * 17;
      for (let a = 0.3; a <= 1.25; a += 0.045) {
        const wob = Math.sin(a * 22) * 1.1;
        const x = 36 + Math.cos(a) * (r + wob), y = 23 + Math.sin(a) * (r + wob);
        dot(x, y, q < 0.35 ? "#ff5a1e" : q < 0.7 ? "#ff8a2a" : "#ffb45a");
        if (q < 0.7) dot(x + 1, y, "#ffd45a");
      }
    }
    if (f % 24 < 5) sparkle(27, 10, [1, 2, 3, 2, 1][f % 24]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return infrared_lamp_16bit;
},
function(){
const medicine_handbook_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    // 処方袋
    part(() => {
      poly([[33, 10], [57, 8], [60, 42], [36, 44]], "#e8dcc0");
      poly([[35, 12], [55, 10], [58, 40], [38, 42]], "#fff6e0");
      poly([[33, 10], [57, 8], [57, 14], [33, 16]], "#d4c098");
      // カプセルと錠剤
      seg(42, 26, 48, 20, 3.6, 3.6, K);
      seg(42, 26, 45, 23, 2.6, 2.6, "#e8444c");
      seg(45, 23, 48, 20, 2.6, 2.6, "#4a9ae0");
      put(43, 24, "#ffb0a8"); put(47, 19, "#c4e4ff");
      ell(52, 29, 4.6, 4.6, K);
      ell(52, 29, 3.6, 3.6, ["#d89020", "#ffc83c", "#fff09a"]);
      ln(50, 31, 54, 27, "#b87414");
      ln(42, 33, 55, 32, "#b4a484"); ln(42, 36, 51, 35, "#b4a484");
    });
    part(() => { ell(46, 12, 2, 2, "#8a7a5c"); });
    // 手帳(開いた状態)
    part(() => {
      poly([[5, 36], [29, 33], [31, 36], [33, 33], [57, 36], [59, 58], [33, 56], [31, 59], [29, 56], [4, 58]], "#1e7a48");
      ln(5, 37, 28, 34, "#5ac47c"); ln(34, 34, 56, 37, "#5ac47c");
    });
    part(() => {
      poly([[8, 37], [29, 35], [31, 38], [31, 55], [29, 53], [7, 55]], "#fffcf0");
      poly([[31, 38], [33, 35], [54, 37], [56, 55], [33, 53], [31, 55]], "#f4ecd8");
      ln(31, 38, 31, 55, "#c8b890");
      for (let k = 0; k < 4; k++) {
        ln(35, 40 + k * 4, 52, 41 + k * 4, "#90b8c8");
        ln(10, 41 + k * 4, 14, 41 + k * 4, "#90b8c8");
      }
    });
    // 頁めくり
    if (f < 14) {
      const a = (f / 14) * Math.PI;
      const ex = 31 + Math.cos(a) * 23, lift = Math.sin(a) * 9;
      part(() => {
        poly([[31, 37], [ex, 36 - lift], [ex + 2, 54 - lift], [31, 55]], Math.cos(a) > 0 ? "#ffffff" : "#e8dcc0");
        ln(31 + (ex - 31) * 0.3, 43 - lift * 0.3, 31 + (ex - 31) * 0.8, 42 - lift * 0.8, "#90b8c8");
        ln(31 + (ex - 31) * 0.3, 48 - lift * 0.3, 31 + (ex - 31) * 0.8, 47 - lift * 0.8, "#90b8c8");
      });
    }
    // シール
    if (f >= 16) {
      const q = Math.min(1, (f - 16) / 8);
      const x = 22, y = 24 + q * q * 23;
      const squash = f >= 24 && f < 28 ? 1.3 : 1;
      const out = f >= 44 ? (f - 43) * 0.18 : 0;
      part(() => {
        ell(x, y, 6 * squash - out * 4, 6 / squash - out * 4, "#ffffff");
        ell(x, y, 4.6 * squash - out * 4, 4.6 / squash - out * 4, ["#c83c6c", "#f0609a", "#ff9ac0"]);
        if (!out) { ln(x - 2, y, x, y + 2, "#ffffff"); ln(x, y + 2, x + 3, y - 2, "#ffffff"); }
      });
      if (f >= 27 && f < 40) {
        sparkle(14, 42, f % 6 < 3 ? 3 : 2);
        sparkle(29, 50, f % 6 < 3 ? 1 : 2);
        sparkle(28, 39, f % 4 < 2 ? 2 : 1);
      }
    }
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return medicine_handbook_16bit;
},
function(){
const fundus_camera_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    const white = ["#98a8c8", "#dce6f6", "#ffffff"];
    // 台
    part(() => {
      box(6, 54, 55, 6, ["#46567a", "#6c80a6", "#a8bcd8"], 2);
    });
    // 顎乗せ台
    part(() => {
      cyl(7, 15, 3, 40, ["#5c6a86", "#8fa0bc", "#e4eefc"]);
      cyl(19, 15, 3, 40, ["#5c6a86", "#8fa0bc", "#e4eefc"]);
      box(6, 13, 17, 4, ["#2c3654", "#4a5878", "#8090b4"], 1);
    });
    part(() => { poly([[8, 40], [11, 44], [18, 44], [21, 40], [21, 46], [18, 48], [11, 48], [8, 46]], "#58b4c8"); ln(11, 45, 17, 45, "#b4ecf4"); });
    // 本体
    part(() => { box(35, 46, 17, 10, white, 2); ell(44, 51, 2, 2, "#6c80a6"); });
    part(() => {
      box(29, 27, 32, 20, white, 6);
      rect(34, 40, 23, 1, "#98a8c8"); rect(34, 42, 23, 1, "#b8c6e0");
      ell(55, 34, 2.2, 2.2, f % 16 < 8 ? "#58e878" : "#2a9a4c");
    });
    // 対物レンズ筒
    part(() => {
      box(22, 30, 9, 12, ["#2c3654", "#4a5878", "#8090b4"], 2);
      box(19, 32, 4, 8, ["#1c2238", "#2c3654", "#4a5878"], 1);
    });
    const lit = 0.5 + 0.5 * Math.sin(ph * 3);
    rect(19, 34, 2, 4, lit > 0.5 ? "#a0ffb0" : "#3cc864");
    if (lit > 0.3) { dot(17, 35, "#58e878"); dot(17, 36, "#58e878"); }
    if (lit > 0.6) { dot(15, 33, "#58e878"); dot(14, 36, "#a0ffb0"); dot(15, 39, "#58e878"); }
    // 丸い表示窓
    part(() => {
      cyl(44, 25, 7, 4, ["#5c6a86", "#8fa0bc", "#e4eefc"]);
      ell(47, 17, 12, 12, ["#7888ac", "#b4c2dc", "#eef4ff"]);
    });
    part(() => {
      ell(47, 16, 10, 10, "#7a1c10");
      ell(47, 16, 9, 9, ["#b4381a", "#dc581e", "#f47a24", "#ff9c32"]);
    });
    ell(51, 16, 2.6, 2.8, "#ffe08a"); put(51, 15, "#fff6c8");
    const v = "#a3201a";
    const vessels = [[51, 16, 48, 11], [48, 11, 43, 9], [48, 11, 45, 13], [51, 16, 48, 21], [48, 21, 42, 23], [48, 21, 45, 19], [51, 16, 55, 12], [51, 16, 55, 21], [43, 9, 40, 12], [42, 23, 40, 20]];
    for (const s of vessels) ln(s[0], s[1], s[2], s[3], v);
    ell(43, 16, 1.5, 1.5, "#a3300f");
    const scan = 7 + (f % 24);
    if (scan <= 25) for (let x = 38; x <= 56; x++) {
      if ((x - 47) ** 2 + (scan - 16) ** 2 <= 80 && x % 2 === 0) dot(x, scan, "#ffd470");
    }
    if (f % 24 < 5) sparkle(41, 10, [1, 2, 3, 2, 1][f % 24]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return fundus_camera_16bit;
},
function(){
const gallbladder_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    const squeeze = f >= 12 && f < 32 ? Math.sin((f - 12) / 20 * Math.PI) : 0;
    const rx = 11 - squeeze * 2.6, ry = 13.5 - squeeze * 2.2;
    // 腸の一部
    part(() => {
      seg(10, 55, 18, 57, 4, 4, "#e8907c");
      seg(18, 57, 28, 54, 4, 4, "#e8907c");
      seg(10, 54, 18, 56, 2.6, 2.6, "#ffb8a0");
      seg(18, 56, 28, 53, 2.6, 2.6, "#ffb8a0");
      ln(10, 52, 16, 54, "#ffdcc8");
    });
    // 胆管
    const duct = [[27, 24], [28, 34], [23, 44], [20, 54]];
    part(() => {
      for (let i = 0; i < 3; i++) seg(duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1], 2.4, 2.4, "#5c9a3c");
      seg(40, 30, 34, 36, 2, 2, "#5c9a3c");
      seg(34, 36, 27, 35, 2, 2, "#5c9a3c");
      for (let i = 0; i < 3; i++) ln(duct[i][0] - 1, duct[i][1], duct[i + 1][0] - 1, duct[i + 1][1], "#b4dc78");
    });
    // 肝臓
    part(() => {
      poly([[5, 18], [9, 10], [20, 6], [36, 7], [51, 10], [59, 17], [58, 23], [50, 26], [40, 31], [30, 30], [20, 34], [10, 31], [5, 25]], (x, y) => {
        const v = (x - 24) * 0.5 + (y - 14) * 1.4;
        return v < -8 ? "#d8685a" : v < 2 ? "#b4443c" : v < 16 ? "#923030" : "#6e1e28";
      });
      ln(11, 13, 19, 9, "#f4a08c"); ln(20, 9, 26, 9, "#f4a08c"); put(9, 16, "#f4a08c");
      ln(33, 8, 30, 20, "#6e1e28"); ln(30, 20, 31, 29, "#6e1e28");
    });
    // 胆のう
    const cx = 44, top = 27;
    part(() => {
      seg(40, 29, cx, top + 8, 2.4, 3.4 - squeeze, "#2e7a40");
      ell(cx + 2, top + 11 + (13.5 - ry) * 0.3, rx * 0.7, ry * 0.7, "#1c5c34");
      ell(cx + 4, top + 26 - ry, rx, ry, ["#0e3a24", "#1c5c34", "#2e7e40", "#48a44c", "#7cc860"]);
      seg(41, 30, cx + 2, top + 12, 2.2, rx * 0.45, "#2e7e40");
      ell(cx + 4 - rx * 0.45, top + 24 - ry, 2, 3.4 - squeeze, "#b8ec90");
      put(cx + 4 - rx * 0.45, top + 30 - ry, "#e4ffc8");
    });
    if (squeeze > 0.5) {
      for (const s of [-1, 1]) {
        const x = cx + 4 + s * (rx + 4);
        for (let k = -1; k <= 1; k++) { dot(x + s * Math.abs(k), 40 + k * 5, "#2e7e40"); dot(x + s * (1 + Math.abs(k)), 40 + k * 5, "#7cc860"); }
      }
    }
    // 緑の雫
    if (f >= 16 && f < 40) {
      const q = (f - 16) / 24;
      const pts = [[40, 30], [34, 36], [28, 35], [23, 44], [20, 54]];
      const s = q * 4, i = Math.min(3, Math.floor(s)), u = s - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
      part(() => { ell(x, y, 2.6, 2.6, "#8ce040"); put(x - 1, y - 1, "#f0ffc0"); });
    }
    if (f >= 40) sparkle(20, 54, [2, 3, 3, 2, 2, 1, 1, 1][f - 40], "#8ce040", "#f0ffc0");
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gallbladder_16bit;
},
function(){
const ear_ossicles_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    const wave = (lag) => Math.round(Math.sin(ph * 4 - lag) * 1.6);
    const bone = ["#a8825a", "#d4b484", "#f0d8a8", "#fff2d0", "#fffdf0"];
    // 奥の壁と内耳の渦
    part(() => {
      poly([[52, 20], [60, 24], [61, 58], [52, 58], [50, 50], [54, 42]], "#b45a68");
      ln(53, 22, 59, 25, "#e8909c");
    });
    part(() => {
      ell(53, 50, 8, 8, ["#8a3a5c", "#b4547a", "#d8749a", "#f4a0ba"]);
      for (let k = 0; k < 40; k++) {
        const a = k * 0.34, r = 6 - k * 0.14;
        put(53 + Math.cos(a) * r, 50 + Math.sin(a) * r, "#ffd4e0");
      }
    });
    // 鼓膜
    const m = wave(0);
    part(() => {
      ell(19, 36, 8, 22, "#8a3a48");
      ell(19 + m * 0.5, 36, 6, 19.5, ["#d8707c", "#ee949a", "#ffb4b0", "#ffd4c8"]);
      ln(16 + m * 0.5, 23, 15 + m * 0.5, 34, "#ffe8e0");
      ln(19 + m, 36, 22 + m, 50, "#d8707c"); ln(19 + m, 36, 23 + m, 24, "#d8707c");
    });
    // 槌骨
    const a = wave(0.6), b = wave(1.3), c = wave(2.0);
    part(() => {
      seg(20 + m, 39, 26 + a, 25, 1.8, 2.4, "#f0d8a8");
      ell(28 + a, 19, 6, 6.5, bone);
      seg(27 + a, 25, 31 + a, 30, 1.8, 1.2, "#f0d8a8");
    });
    // 砧骨
    part(() => {
      ell(38 + b, 21, 6.5, 6, bone);
      seg(42 + b, 19, 52 + b, 14, 3, 1.2, "#f0d8a8");
      seg(39 + b, 24, 41 + b, 40, 3, 1.8, "#f0d8a8");
      seg(38 + b, 25, 40 + b, 39, 0.8, 0.6, "#fffdf0");
      ell(40 + b, 42, 2.2, 2.2, bone);
      ln(33 + b, 20, 33 + b, 24, "#a8825a");
    });
    // 鐙骨
    part(() => {
      const x = 40 + c;
      seg(x + 1, 46, x + 9, 43, 1.6, 1.6, "#f0d8a8");
      seg(x + 1, 46, x + 9, 54, 1.6, 1.6, "#f0d8a8");
      seg(x + 9, 43, x + 10, 54, 2, 2, "#fff2d0");
      ell(x + 1, 46, 2.6, 2.6, bone);
    });
    // 音の波
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      const x = 6 + q * 4;
      const h = 5 + k * 0 + q * 5;
      for (let j = -h; j <= h; j++) {
        const bend = Math.round((j * j) / (h * h) * 3);
        dot(x - bend + 1, 36 + j, q < 0.5 ? "#3a8ae8" : "#6cc0ff");
      }
    }
    const s = f % 12;
    if (s < 6) sparkle([28, 38, 50, 28][Math.floor(f / 12)], [17, 19, 45, 17][Math.floor(f / 12)], [1, 2, 3, 2, 1, 1][s]);
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return ear_ossicles_16bit;
},
function(){
const sneeze_face_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    let dy = 0, open = 0, burst = -1;
    if (f < 18) { const q = f / 18; dy = -Math.round(q * 3); open = 2 + q * 5; }
    else if (f < 24) { dy = -3 - (f % 2); open = 7; }
    else if (f < 36) { dy = f < 27 ? 3 : f < 31 ? 2 : 1; open = f < 31 ? 9 : 6; burst = (f - 24) / 12; }
    else { const q = (f - 36) / 12; dy = Math.round((1 - q) * 1); open = 6 - q * 4; }
    const Y = 31 + dy;
    const skin = ["#b8684c", "#d88a68", "#f4ac84", "#ffc8a0", "#ffe0c0"];
    part(() => {
      ell(13, Y + 2, 4, 5, skin); ell(55, Y + 2, 4, 5, skin);
    });
    part(() => { ell(34, Y, 21, 21, skin); });
    // 髪
    part(() => {
      poly([[13, Y - 2], [12, Y - 13], [20, Y - 21], [30, Y - 23], [35, Y - 21], [40, Y - 23], [50, Y - 20], [56, Y - 12], [55, Y - 2], [49, Y - 13], [42, Y - 11], [39, Y - 15], [32, Y - 11], [24, Y - 15], [19, Y - 9], [17, Y - 12]], "#6e3820");
      seg(20, Y - 17, 30, Y - 21, 1.2, 1.2, "#a86038");
      seg(41, Y - 20, 49, Y - 17, 1.2, 1.2, "#a86038");
    });
    // 固く閉じた目と眉
    const tight = f >= 14 && f < 40;
    for (const s of [-1, 1]) {
      const x = 34 + s * 10;
      if (tight) {
        seg(x + s * 4, Y - 8, x - s * 2, Y - 4, 1.1, 1.1, K);
        seg(x - s * 2, Y - 4, x + s * 4, Y - 1, 1.1, 1.1, K);
      } else {
        seg(x - 4, Y - 5, x, Y - 3, 0.9, 0.9, K);
        seg(x, Y - 3, x + 4, Y - 5, 0.9, 0.9, K);
      }
      seg(x - s * 3, Y - 10 + (tight ? 1 : 0), x + s * 4, Y - 12 - (tight ? 0 : 1), 1.2, 0.8, "#6e3820");
      ell(34 + s * 15, Y + 6, 3.6, 2.4, "#ff9488");
    }
    // 赤い鼻
    part(() => {
      ell(34, Y + 3, 6, 5, ["#b42c34", "#dc4c48", "#f87868", "#ffaa94"]);
      put(31, Y + 6, "#6e0f1e"); put(32, Y + 6, "#6e0f1e"); put(36, Y + 6, "#6e0f1e"); put(37, Y + 6, "#6e0f1e");
      put(31, Y + 1, "#ffe0d4"); put(32, Y + 1, "#ffe0d4");
    });
    // 口
    const my = Y + 14;
    part(() => {
      ell(34, my, 4 + open * 0.75, Math.max(1.6, open * 0.75), "#6e1424");
      if (open > 3) {
        rect(Math.round(31 - open * 0.3), Math.round(my - open * 0.75 + 1), Math.round(7 + open * 0.6), 2, "#ffffff");
        ell(34, my + open * 0.4, 2 + open * 0.35, open * 0.25, "#ff7080");
      }
    });
    // 吸い込み線
    if (f >= 4 && f < 18) {
      for (const s of [-1, 1]) {
        const q = ((f - 4) % 7) / 7;
        const x = 34 + s * (20 - q * 8), y = my + 6 - q * 4;
        ln(x, y, x + s * 3, y + 1, "#8ab8e8");
        ln(x - s, y + 4, x + s * 2, y + 6, "#8ab8e8");
      }
    }
    // しぶき
    if (burst >= 0) {
      for (let k = 0; k < 17; k++) {
        const a = 0.12 + (k / 16) * (Math.PI - 0.24);
        const r = 7 + burst * (15 + (k % 3) * 5);
        const x = Math.max(7, Math.min(59, 34 + Math.cos(a) * r * 1.5));
        const y = Math.min(60, my + 1 + Math.sin(a) * r * 0.72);
        const c = k % 2 ? "#6cc0ff" : "#b8e8ff";
        dot(x, y, c); dot(x + 1, y, c);
        if (burst < 0.75) { dot(x, y - 1, "#ffffff"); dot(x, y + 1, "#3a8ae8"); dot(x + 1, y + 1, c); }
      }
    }
    if (burst >= 0 && burst < 0.5) {
      sparkle(10, 46, 3, "#ffb020", "#fff09a");
      sparkle(58, 46, 3, "#ffb020", "#fff09a");
    }
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sneeze_face_16bit;
},
function(){
const salute_hand_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const rgb = {}, pool = [];
  let x0 = S, y0 = S, x1 = -1, y1 = -1;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 楕円。配列(暗→明)なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v + 0.15) / 1.1 * c.length);
      return c[Math.max(0, Math.min(c.length - 1, k))];
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱 r = [暗, 中, 明]
  function box(x, y, w, h, r, round = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
        if (ex + ey < round) continue;
        let c = r[1];
        if (j >= h - 2 || i >= w - 2) c = r[0];
        else if (j < 2 || i < 1) c = r[2];
        put(x + i, y + j, c);
      }
    }
  }
  // 縦置き円柱の陰影
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const t = w > 1 ? i / (w - 1) : 0;
      const v = Math.max(0, 1 - Math.abs(t - 0.3) * 1.45);
      const c = r[Math.min(r.length - 1, Math.floor(v * r.length))];
      for (let j = 0; j < h; j++) put(x + i, y + j, c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      return px * px + py * py <= r * r ? c : null;
    });
  }
  function ln(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 独立した輪郭線を持つパーツとして重ねる
  function part(fn) {
    const base = g, o0 = x0, o1 = y0, o2 = x1, o3 = y1;
    const layer = g = pool.pop() || new Array(S * S);
    layer.fill("");
    x0 = y0 = S; x1 = y1 = -1;
    fn();
    for (let y = Math.max(0, y0 - 1); y <= Math.min(S - 1, y1 + 1); y++) {
      for (let x = Math.max(0, x0 - 1); x <= Math.min(S - 1, x1 + 1); x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    pool.push(layer);
    g = base;
    x0 = Math.min(x0, o0); y0 = Math.min(y0, o1); x1 = Math.max(x1, o2); y1 = Math.max(y1, o3);
  }
  // 輪郭を付けない光・湯気・しぶき
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c = "#ffe466", core = "#ffffff") {
    if (r < 1) return;
    dot(x, y, core);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : core;
      dot(x - k, y, q); dot(x + k, y, q); dot(x, y - k, q); dot(x, y + k, q);
    }
  }

  function scene(f, t, ph) {
    let q;
    if (f < 8) q = 0;
    else if (f < 14) { const u = (f - 8) / 6; q = 1 - (1 - u) * (1 - u); }
    else if (f < 38) q = 1;
    else q = 1 - (f - 38) / 10;
    const dx = Math.round((1 - q) * 4), dy = Math.round((1 - q) * 18);
    // 首と肩
    part(() => { rect(19, 40, 10, 10, "#e8a078"); });
    part(() => {
      poly([[6, 60], [8, 51], [17, 46], [24, 52], [31, 46], [41, 51], [43, 60]], "#2c4478");
      poly([[17, 46], [24, 54], [31, 46], [28, 45], [24, 49], [20, 45]], "#eef4ff");
      ln(8, 52, 16, 48, "#5c7cc0");
      rect(12, 55, 5, 2, "#ffcb3d");
      put(24, 56, "#ffcb3d"); put(24, 60, "#ffcb3d");
    });
    // 顔
    part(() => {
      ell(10, 32, 3, 4, "#f4ac84");
      ell(23, 31, 13, 14, ["#c8785a", "#e89c78", "#f8bc94", "#ffd8b8"]);
      for (const x of [18, 29]) {
        rect(x - 1, 29, 3, 4, K); put(x - 1, 29, "#ffffff");
        ln(x - 3, 26, x + 2, 25, "#4a2c24");
      }
      ln(23, 33, 23, 35, "#c8785a");
      ln(20, 39, 26, 39, "#8a3a30");
      ell(14, 36, 2, 1.4, "#ff9488"); ell(32, 36, 2, 1.4, "#ff9488");
    });
    // 制帽
    part(() => {
      poly([[5, 16], [10, 7], [23, 4], [37, 7], [42, 16], [36, 21], [10, 21]], "#2c4478");
      ln(11, 9, 22, 6, "#5c7cc0"); ln(8, 14, 12, 9, "#5c7cc0");
      rect(10, 18, 27, 4, "#c8202c");
      ell(23, 14, 3.6, 3.6, ["#a86a12", "#e8a828", "#ffe070"]);
      put(23, 14, "#c8202c");
    });
    part(() => { poly([[9, 22], [37, 22], [34, 25], [12, 25]], "#1c1c30"); ln(14, 23, 24, 23, "#7080b0"); });
    // 腕(そで)
    const hx = 37 + dx, hy = 22 + dy;
    part(() => {
      const ex = 54, ey = 47 + Math.round((1 - q) * 2);
      seg(43, 54, ex, ey, 6, 6.5, "#2c4478");
      seg(ex, ey, hx + 14, hy + 10, 6, 4.4, "#2c4478");
      seg(ex - 1, ey - 4, hx + 14, hy + 6, 1.4, 1, "#5c7cc0");
      seg(hx + 14, hy + 9, hx + 15, hy + 12, 4.4, 4.6, "#ffcb3d");
    });
    // 白手袋(指をそろえて額の横へ)
    part(() => {
      poly([[hx - 2, hy - 2], [hx + 1, hy - 4], [hx + 10, hy - 1], [hx + 17, hy + 4], [hx + 17, hy + 9], [hx + 12, hy + 12], [hx + 6, hy + 8], [hx - 1, hy + 2]], "#f4f8ff");
      ln(hx, hy - 3, hx + 10, hy, "#ffffff");
      ln(hx - 1, hy, hx + 9, hy + 3, "#a8b8d8");
      ln(hx + 1, hy + 2, hx + 8, hy + 5, "#a8b8d8");
      ln(hx + 7, hy + 8, hx + 12, hy + 11, "#c4d0ec");
      ln(hx + 10, hy + 3, hx + 13, hy + 6, "#c4d0ec");
    });
    if (f >= 14 && f < 30) {
      const s = (f - 14) % 8;
      sparkle(47, 14, [3, 4, 4, 3, 2, 1, 2, 3][s]);
      sparkle(58, 25, [1, 1, 2, 2, 3, 2, 1, 1][s]);
    }
    if (f >= 10 && f < 16) { ln(52, 44, 57, 36, "#8ab8e8"); ln(58, 42, 61, 37, "#8ab8e8"); }
  }

  function flush() {
    const d = img.data;
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    d.fill(0);
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    flush();
    return canvas;
  };
})();
return salute_hand_16bit;
}
]);
