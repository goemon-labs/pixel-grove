window.pixelBatch("5421-16bit",[
function(){
const bath_stool_set_16bit = (() => {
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
    const wood = ["#8a4a20", "#b87030", "#dc9c4c", "#f8c474"];
    const yellow = ["#b86c0c", "#e89c18", "#ffc828", "#ffe458", "#fff6a8"];
    // 腰掛け
    part(() => {
      box(8, 41, 6, 20, ["#8a4a20", "#b87030", "#dc9c4c"]);
      box(25, 41, 6, 20, ["#8a4a20", "#b87030", "#dc9c4c"]);
      rect(13, 50, 13, 3, "#b87030");
    });
    part(() => { box(5, 35, 30, 9, wood, 3); ln(8, 38, 22, 38, "#b87030"); ln(17, 41, 31, 41, "#b87030"); });
    // 手ぬぐい
    part(() => {
      poly([[8, 33], [23, 31], [25, 36], [22, 37], [23, 54], [13, 55], [11, 37], [7, 36]], "#f4f8ff");
      ln(9, 34, 22, 32, "#ffffff");
      ln(13, 48, 22, 47, "#2a5ac8"); ln(13, 51, 22, 50, "#2a5ac8");
      ln(14, 38, 15, 53, "#c4d0ec"); ln(19, 38, 20, 44, "#c4d0ec");
    });
    // 黄色い桶
    part(() => {
      for (let y = 43; y <= 56; y++) {
        const hw = 16 - (y - 43) * 0.22;
        cyl(45 - hw, y, hw * 2 + 1, 1, yellow);
      }
      ell(45, 56, 13, 5, ["#b86c0c", "#e89c18", "#ffc828"]);
    });
    part(() => {
      ell(45, 43, 16, 6.5, yellow);
      ell(45, 43, 13.5, 4.8, "#c87c10");
      ell(45, 44, 13, 4, "#58b8ec");
    });
    ln(36, 44, 42, 46, "#c4ecff");
    ln(31, 50, 33, 55, "#fff6a8");
    // 波紋
    for (let k = 0; k < 2; k++) {
      const q = (t * 4 + k / 2) % 1;
      const rx = 3 + q * 10;
      for (let a = 0; a < TAU; a += 0.12) {
        const x = 47 + Math.cos(a) * rx, y = 44 + Math.sin(a) * rx * 0.28;
        if (((x - 45) / 13) ** 2 + ((y - 44) / 4) ** 2 < 1) put(x, y, q < 0.5 ? "#e8faff" : "#a4dcfc");
      }
    }
    // 蛇口と湯
    part(() => {
      seg(58, 14, 49, 14, 3, 3, "#b8c6de");
      seg(49, 14, 47, 19, 3, 3, "#b8c6de");
      ln(50, 12, 57, 12, "#ffffff");
      rect(53, 7, 3, 5, "#7c8aaa"); rect(50, 6, 9, 3, "#e0383c");
    });
    for (let y = 22; y <= 44; y++) {
      const w = Math.round(Math.sin(y * 0.6 - ph * 6) * 0.7);
      put(46 + w, y, "#e8faff"); put(47 + w, y, "#6cc8f8"); put(48 + w, y, "#3a94e0");
    }
    // 跳ねる雫
    const q = (f % 12) / 12;
    for (const s of [-1, 1]) {
      const x = 47 + s * (3 + q * 9), y = 42 - Math.sin(q * Math.PI) * 8;
      dot(x, y, "#c4ecff"); dot(x, y - 1, "#ffffff"); dot(x + 1, y, "#3a94e0");
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = (t * 2 + k / 3) % 1;
      const x = [31, 38, 58][k], y = 35 - u * 18;
      for (let j = 0; j < 7; j++) {
        if (u > 0.7 && j % 2) continue;
        const sx = x + Math.round(Math.sin(j * 0.9 + ph * 3 + k * 2) * 1.8);
        dot(sx, y + j, "#c8d8f0"); dot(sx + 1, y + j, "#eef6ff");
      }
    }
    if (f % 24 < 5) sparkle(33, 46, [1, 2, 3, 2, 1][f % 24]);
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
return bath_stool_set_16bit;
},
function(){
const papyrus_reed_pen_16bit = (() => {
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
    const paper = "#ecca84";
    const roll = ["#9a6c2c", "#c89848", "#ecca84", "#fff0c0"];
    part(() => {
      poly([[10, 13], [52, 11], [55, 52], [12, 55]], paper);
      for (let y = 16; y < 52; y += 4) for (let x = 14; x < 51; x += 7) ln(x + (y % 3), y, x + 4 + (y % 3), y, "#d8b064");
      for (let x = 16; x < 52; x += 6) for (let y = 15; y < 50; y += 8) ln(x, y + (x % 4), x, y + 4 + (x % 4), "#f8dea0");
    });
    const rod = (y) => part(() => {
      for (let x = 8; x <= 56; x++) {
        for (let j = -4; j <= 4; j++) put(x, y + j, roll[j < -2 ? 2 : j < 0 ? 3 : j < 2 ? 2 : j < 4 ? 1 : 0]);
      }
      ell(8, y, 2.6, 4.4, "#c89848"); ell(8, y, 1.2, 2, "#6e4418");
      ell(56, y, 2.6, 4.4, "#c89848"); ell(56, y, 1.2, 2, "#6e4418");
    });
    rod(11);
    rod(55);
    // 絵記号の筆順
    const strokes = [
      [[15, 25], [19, 21], [25, 20], [31, 23], [35, 27]],
      [[15, 25], [19, 29], [25, 30], [31, 27], [35, 23]],
      [[35, 27], [35, 23]],
      [[21, 24], [22, 24]],
      [[27, 22], [29, 25], [27, 28]],
      [[22, 41], [28, 36], [36, 36], [44, 41]],
      [[22, 41], [29, 44], [37, 44], [44, 41]],
      [[32, 39], [34, 40], [32, 42], [31, 40], [32, 39]],
      [[31, 45], [30, 49]],
      [[23, 37], [30, 33], [37, 33], [44, 36]],
      [[36, 45], [40, 49], [45, 46]]
    ];
    const segs = [];
    for (const s of strokes) for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]]);
    const lens = segs.map(s => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    let left = f >= 46 ? 0 : Math.min(1, f / 36) * total;
    let tip = [15, 25];
    for (let i = 0; i < segs.length && left > 0; i++) {
      const a = segs[i][0], b = segs[i][1], u = Math.min(1, left / lens[i]);
      tip = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      ln(a[0], a[1], tip[0], tip[1], "#2a1c24");
      ln(a[0], a[1] + 1, tip[0], tip[1] + 1, "#2a1c24");
      left -= lens[i];
    }
    if (f >= 36) {
      const u = Math.min(1, (f - 36) / 10);
      tip = [tip[0] + (15 - tip[0]) * u, tip[1] + (25 - tip[1]) * u - Math.sin(u * Math.PI) * 5];
    }
    // 葦のペン
    const x = tip[0], y = tip[1];
    part(() => {
      poly([[x, y], [x + 2, y - 7], [x + 8, y - 4]], "#d8b870");
      poly([[x, y], [x + 1.5, y - 3], [x + 3.5, y - 2]], "#2a1c24");
      seg(x + 5, y - 5, x + 14, y - 12, 3, 2.8, "#8aa034");
      seg(x + 5, y - 6, x + 13, y - 12, 1, 1, "#d0e074");
      seg(x + 10, y - 9, x + 11, y - 10, 3.2, 3.2, "#5c6c20");
      ln(x + 1, y - 2, x + 5, y - 5, "#8a6428");
    });
    if (f >= 36 && f < 44) {
      const s = [1, 2, 3, 3, 2, 2, 1, 1][f - 36];
      sparkle(14, 20, s); sparkle(47, 37, s);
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
return papyrus_reed_pen_16bit;
},
function(){
const finger_moistener_16bit = (() => {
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
    const green = ["#14522c", "#1e7a40", "#2ea454", "#60cc70", "#b0f0a8"];
    const flip = f >= 24 && f < 40 ? (f - 24) / 16 : -1;
    // 紙の束
    part(() => {
      for (let k = 5; k >= 0; k--) {
        const d = k * 2;
        poly([[32, 30 + d], [53, 26 + d], [61, 45 + d], [39, 50 + d]], k % 2 ? "#c4cce0" : "#e8ecf8");
      }
      poly([[32, 30], [53, 26], [61, 45], [39, 50]], "#fffef4");
      for (let j = 0; j < 4; j++) ln(37 + j * 1.6, 33 + j * 4, 51 + j * 1.6, 30 + j * 4, "#90a8d0");
    });
    if (flip >= 0) {
      const a = flip * Math.PI;
      const c = Math.cos(a), s = Math.sin(a);
      part(() => {
        poly([[32, 30], [32 + 21 * c, 30 - 4 * c - s * 17], [40 + 21 * c, 49 - 4 * c - s * 17], [39, 50]], c > 0 ? "#ffffff" : "#dce4f4");
        ln(34 + 8 * c, 36 - s * 8, 34 + 17 * c, 34 - s * 14, "#90a8d0");
        ln(36 + 8 * c, 42 - s * 8, 36 + 17 * c, 40 - s * 14, "#90a8d0");
      });
    }
    // 容器
    part(() => {
      for (let y = 43; y <= 53; y++) cyl(4, y, 31, 1, green);
      ell(19, 53, 15, 6, ["#14522c", "#1e7a40", "#2ea454"]);
    });
    part(() => {
      ell(19, 43, 15.5, 7, green);
      ell(19, 43, 12.5, 5.2, "#14522c");
    });
    const press = f >= 10 && f < 18 ? 1 : 0;
    part(() => {
      ell(19, 43 + press, 11.5, 4.4, ["#c89c1c", "#e8c438", "#ffe468", "#fff6a8"]);
      for (const p of [[12, 42], [16, 45], [22, 41], [26, 44], [20, 44], [14, 44], [24, 42]]) put(p[0], p[1] + press, "#c89c1c");
    });
    ln(7, 48, 8, 54, "#b0f0a8");
    // にじむ水
    if (f >= 10 && f < 28) {
      const q = (f - 10) / 18;
      const rx = 3 + q * 9;
      for (let a = 0; a < TAU; a += 0.16) dot(19 + Math.cos(a) * rx, 43 + Math.sin(a) * rx * 0.4, q < 0.5 ? "#40c0ff" : "#a0e4ff");
      if (q < 0.5) for (const s of [-1, 1]) {
        const x = 19 + s * (6 + q * 12), y = 39 - Math.sin(q * 2 * Math.PI) * 7;
        dot(x, y, "#40c0ff"); dot(x, y - 1, "#e8faff"); dot(x + 1, y, "#1c80d8");
      }
    }
    // 指
    let h;
    if (f < 10) h = 1 - f / 10;
    else if (f < 18) h = 0;
    else if (f < 26) h = (f - 18) / 8;
    else h = 1;
    const hx = 19 + h * 1.5, hy = 40 - h * 9 + press;
    part(() => {
      seg(hx, hy, hx + 7, hy - 14, 3.6, 4.2, "#f8bc94");
      seg(hx + 7, hy - 14, hx + 13, hy - 21, 4.2, 6, "#f8bc94");
      ell(hx + 14, hy - 19, 6, 5.4, "#f8bc94");
      seg(hx - 1, hy - 2, hx + 7, hy - 16, 1.2, 1.4, "#ffd8b8");
      ell(hx + 0.6, hy - 2.4, 1.6, 2.4, "#ffd8d0");
      ln(hx + 6, hy - 12, hx + 9, hy - 10, "#c8785a");
    });
    part(() => { ell(hx + 9, hy - 14, 3, 3.6, "#e89c78"); });
    if (f >= 10 && f < 16) sparkle(9, 35, [2, 3, 3, 2, 2, 1][f - 10], "#40c0ff", "#ffffff");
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
return finger_moistener_16bit;
},
function(){
const name_badge_clip_16bit = (() => {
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
    let a = 0;
    if (f >= 16 && f < 24) a = (f - 16) / 8 * Math.PI;
    else if (f >= 24 && f < 40) a = Math.PI;
    else if (f >= 40) a = Math.PI + (f - 40) / 8 * Math.PI;
    const c = Math.cos(a);
    const s = Math.max(0.14, Math.abs(c));
    const back = c < 0;
    const art = () => {
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 - Math.PI / 2;
        part(() => ell(34 + Math.cos(q) * 18, 34 + Math.sin(q) * 18, 10, 10, back ? ["#a83868", "#c85484", "#e070a0"] : ["#d8487c", "#f870a0", "#ff98bc", "#ffc8dc"]));
      }
      part(() => ell(34, 34, 19, 19, back ? ["#b8406c", "#d8608c", "#f080a8"] : ["#e85890", "#ff84ac", "#ffacc8"]));
      if (!back) {
        part(() => { box(17, 24, 35, 22, ["#8ca8d0", "#d4ecfc", "#f4fcff"], 3); });
        rect(20, 27, 29, 16, "#ffffff");
        rect(20, 27, 29, 4, "#58b4f0");
        ln(24, 35, 45, 35, "#7c8aaa"); ln(27, 39, 42, 39, "#b8c6de");
        ln(40, 44, 49, 30, "#e8f8ff"); ln(43, 44, 50, 34, "#e8f8ff");
        part(() => { box(29, 19, 11, 7, ["#4a5474", "#b8c6de", "#ffffff"], 2); rect(32, 22, 5, 1, "#4a5474"); });
      } else {
        part(() => {
          seg(22, 34, 45, 28, 1, 1, "#ffffff");
          seg(22, 35, 45, 41, 1, 1, "#d4e0f4");
          ell(22, 34.5, 4, 4, "#d4e0f4"); ell(22, 34.5, 1.6, 1.6, "#a83868");
        });
        part(() => { box(42, 25, 8, 8, ["#7c5010", "#e8a828", "#ffe070"], 2); });
      }
    };
    const tmp = g;
    g = new Array(S * S).fill("");
    art();
    const layer = g;
    g = tmp;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const sx = Math.round(34 + (x - 34) / s);
      if (sx >= 0 && sx < S && layer[y * S + sx]) put(x, y, layer[y * S + sx]);
    }
    if (f < 14) {
      const spots = [[34, 8], [53, 19], [55, 47], [14, 47], [14, 20]];
      const i = Math.floor(f / 3) % 5;
      sparkle(spots[i][0], spots[i][1], [2, 4, 3][f % 3]);
    }
    if (f >= 26 && f < 38) sparkle(47, 30, [1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 1][f - 26]);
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
return name_badge_clip_16bit;
},
function(){
const departure_bell_16bit = (() => {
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
    const ringing = f < 36;
    const shake = ringing ? [0, 1, 0, -1][f % 4] : 0;
    // ホーム柱
    part(() => {
      cyl(10, 5, 13, 53, ["#2c4a5c", "#3c6c80", "#5c94a8", "#98c8d4"]);
      rect(10, 46, 13, 3, "#ffcb3d");
      rect(10, 49, 13, 2, "#241c30");
    });
    part(() => { box(7, 57, 20, 4, ["#46567a", "#6c80a6", "#a8bcd8"]); });
    // 腕金具
    part(() => { box(20, 15, 17, 5, ["#4a5474", "#7c8aaa", "#b8c6de"]); });
    // 操作箱
    part(() => { box(17, 36, 29, 21, ["#6c7c9c", "#c8d4e8", "#f4f8ff"], 3); });
    part(() => { rect(21, 40, 21, 7, "#1c2438"); });
    const lamp = Math.floor(f / 8) % 3;
    for (let k = 0; k < 3; k++) {
      const x = 24 + k * 7;
      ell(x, 43, 2.2, 2.2, k === lamp ? "#60ff80" : "#1e5c34");
      if (k === lamp) { put(x - 1, 42, "#e8ffe8"); dot(x, 39, "#58e878"); dot(x, 47, "#58e878"); }
    }
    part(() => {
      const down = f % 24 < 6 ? 1 : 0;
      ell(27, 52, 3.4, 3, "#46567a");
      ell(27, 51 + down, 2.6, 2.4, ["#8a0c1c", "#d8202c", "#ff7a70"]);
    });
    ln(33, 50, 41, 50, "#7888ac"); ln(33, 53, 39, 53, "#7888ac");
    // 赤い丸鐘
    const cx = 43 + shake, cy = 20;
    part(() => {
      ell(cx, cy, 14, 14, ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"]);
    });
    part(() => {
      ell(cx, cy, 9, 9, ["#8a0c1c", "#b81c2c", "#e0343c", "#ff6458"]);
    });
    part(() => {
      ell(cx, cy, 3.6, 3.6, ["#4a5474", "#98a8c8", "#e4eefc", "#ffffff"]);
    });
    ln(cx - 10, cy - 5, cx - 6, cy - 10, "#ffb0a0");
    put(cx - 11, cy - 2, "#ffb0a0");
    part(() => {
      const hit = ringing && f % 2 ? 1 : 0;
      seg(44, 37, 52, 32 - hit, 1, 1, "#7c8aaa");
      ell(53, 32 - hit * 2, 2.4, 2.4, "#ffcb3d");
    });
    // 音の輪
    if (ringing) {
      for (let k = 0; k < 2; k++) {
        const q = (f / 12 + k / 2) % 1;
        const r = 17.5 + q * 3;
        const col = q < 0.5 ? "#ff8a20" : "#ffc040";
        for (const mid of [-1.95, -0.35, 2.85]) {
          for (let d = -0.32; d <= 0.32; d += 0.06) {
            const x = 43 + Math.cos(mid + d) * r, y = 20 + Math.sin(mid + d) * r;
            if (x >= 2 && x <= 62 && y >= 3) { dot(x, y, col); dot(x + Math.cos(mid), y + Math.sin(mid), col); }
          }
        }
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
return departure_bell_16bit;
},
function(){
const milestone_stone_16bit = (() => {
  // 旅の道しるべ石
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const STONE = ["#57586a", "#74768a", "#9597a8", "#b7b9c4", "#d8d9de"];
    const MOSS = ["#2f5b32", "#46823a", "#6fae45", "#a5d45a"];
    ell(34, 56, 26, 6, ["#3d5a2c", "#55803a", "#76a648", "#9cc85c"]);
    poly([[42, 17], [49, 13], [49, 52], [42, 57]], STONE.slice(0, 3), 0);
    poly([[20, 17], [42, 17], [42, 57], [20, 57]], STONE.slice(1, 5));
    poly([[20, 17], [31, 8], [42, 17]], STONE.slice(2, 5));
    poly([[31, 8], [38, 6], [49, 13], [42, 17]], STONE.slice(1, 4));
    path([[22, 18], [40, 18]], STONE[4]);
    path([[38, 48], [36, 51], [37, 53]], STONE[0]);
    path([[24, 36], [23, 38]], STONE[0]);
    dot(45, 30, STONE[0]); dot(46, 31, STONE[0]); dot(27, 50, STONE[1]); dot(39, 22, STONE[1]);
    // 苔
    ell(23, 19, 5, 3, MOSS, 0); dot(21, 23, MOSS[1]); dot(22, 22, MOSS[2]); dot(25, 22, MOSS[1]);
    ell(36, 9, 4, 2, MOSS, 0); ell(46, 49, 3, 4, MOSS, 0); ell(22, 54, 5, 3, MOSS, 0);
    // 指差す手と矢印の彫り
    const step = Math.floor(f / 12) % 4;
    const carve = (on) => on ? "#ffd65a" : "#4a4a5e";
    const hand = carve(step === 0 || step === 3);
    box(27, 26, 2, 8, hand, 0);
    box(29, 27, 5, 7, hand, 0);
    box(34, 27, 6, 2, hand, 0);
    box(31, 24, 2, 3, hand, 0);
    path([[34, 31], [36, 31]], hand); path([[34, 33], [35, 33]], hand);
    path([[29, 35], [34, 35]], STONE[4]); path([[35, 30], [40, 30]], STONE[4]);
    const arrow = carve(step === 1 || step === 3);
    box(24, 42, 11, 3, arrow, 0);
    poly([[33, 38], [40, 43], [33, 49]], arrow, 0);
    path([[24, 46], [32, 46]], STONE[4]);
    if (step < 2) {
      const sy = step === 0 ? 25 : 40;
      if (f % 12 > 2 && f % 12 < 9) star(39, sy, 2, "#fff09a");
    }
    // 野花
    const flower = (x, y, len, phase, petal) => {
      const sw = Math.round(2 * Math.sin(t * 2 + phase));
      path([[x, y], [x, y - len / 2], [x + sw, y - len]], "#3f7a34");
      dot(x - 1, y - 3, "#6fae45"); dot(x - 2, y - 4, "#6fae45"); dot(x + 1, y - 2, "#6fae45");
      const hx = x + sw, hy = y - len;
      ell(hx - 2, hy, 1.5, 1.5, petal, 0); ell(hx + 2, hy, 1.5, 1.5, petal, 0);
      ell(hx, hy - 2, 1.5, 1.5, petal, 0); ell(hx, hy + 2, 1.5, 1.5, petal, 0);
      dot(hx, hy, "#ffcb3d");
    };
    flower(12, 57, 17, 0, "#ff8fb0");
    flower(17, 59, 9, 2, "#fffaf2");
    flower(54, 57, 14, 1.4, "#8fb6ff");
    flower(49, 60, 6, 3, "#fffaf2");
    for (const x of [8, 25, 33, 45, 57]) { path([[x, 57], [x - 1, 54]], "#6fae45"); path([[x + 1, 57], [x + 2, 55]], "#9cc85c"); }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return milestone_stone_16bit;
},
function(){
const rail_turntable_16bit = (() => {
  // 機関車の転車台
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const cx = 34, cy = 33, k = 0.72;
    const STONE = ["#5b5566", "#7d7787", "#a29ca8", "#c6c0c6"];
    ell(cx, cy + 6, 28, 21, ["#3f3a4c", "#57525f", "#6d6774"]);
    ell(cx, cy, 28, 21, STONE);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.1;
      path([[cx + Math.cos(a) * 24, cy + Math.sin(a) * 18], [cx + Math.cos(a) * 28, cy + Math.sin(a) * 21]], "#6d6774");
    }
    ell(cx, cy, 24, 17.5, "#3a2f38");
    ell(cx, cy + 3, 22, 14, ["#4a3d3c", "#5e4e48", "#6f5d52"], 0);
    for (let i = 0; i < 80; i++) {
      const a = i * TAU / 80;
      dot(cx + Math.cos(a) * 19, cy + 2 + Math.sin(a) * 12.5, "#c9ccd8");
      dot(cx + Math.cos(a) * 19, cy + 3 + Math.sin(a) * 12.5, "#6b6e80");
    }
    const a = t + 0.35;
    const P = (u, v, h) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + (u * Math.sin(a) + v * Math.cos(a)) * k - (h || 0)];
    const quad = (u0, u1, v0, v1, h) => [P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h)];
    // 端の車輪
    const wheels = front => {
      for (const u of [-20, 20]) for (const v of [-6, 6]) {
        const p = P(u, v, -1);
        if ((p[1] > cy) === front) { ell(p[0], p[1] + 1, 3, 3, ["#2c2a3a", "#4c4a60", "#7a7890"]); dot(p[0], p[1] + 1, "#ffcb3d"); }
      }
    };
    wheels(false);
    ell(cx, cy + 3, 5, 4, ["#4c4a60", "#6b6e80", "#9a9db0"]);
    for (let h = -1; h < 3; h++) poly(quad(-24, 24, -7, 7, h), h < 1 ? "#6e2a24" : "#8e382c", h < 0 ? undefined : 0);
    poly(quad(-24, 24, -7, 7, 3), ["#9c4a32", "#b85c3a", "#cf744a"], 0);
    for (let u = -22; u <= 22; u += 4) path([P(u, -5, 3), P(u, 5, 3)], "#4a2c22");
    for (const v of [-3, 3]) {
      path([P(-23, v, 4), P(23, v, 4)], "#e8ecf6");
      path([P(-23, v, 3), P(23, v, 3)], "#6b6e80");
    }
    wheels(true);
    // 操作小屋
    const c = P(-18, 8, 3);
    box(c[0] - 4, c[1] - 9, 8, 10, ["#2e6a62", "#3f8a7c", "#5cab96"], undefined, "h");
    box(c[0] - 2, c[1] - 7, 4, 4, f % 24 < 12 ? "#ffe466" : "#ffcb3d", 0);
    poly([[c[0] - 6, c[1] - 9], [c[0], c[1] - 14], [c[0] + 6, c[1] - 9]], ["#a3162a", "#d02432", "#ff6a58"]);
    const m = P(22, 0, 4);
    box(m[0] - 1, m[1] - 5, 2, 5, "#c9ccd8");
    ell(m[0], m[1] - 6, 2.2, 2.2, f % 12 < 6 ? ["#c12d18", "#f75218", "#ffbd5d"] : ["#1f7a4a", "#2fb56a", "#9cf0b0"]);
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rail_turntable_16bit;
},
function(){
const crossing_flag_stand_16bit = (() => {
  // 横断旗の設置箱
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const YEL = ["#b0720e", "#dc9a14", "#ffc21f", "#ffdc48", "#fff09a"];
    const ramp = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    const lift = ramp(6, 15, f) * (1 - ramp(36, 45, f));
    const wave = f >= 15 && f < 36 ? Math.sin((f - 15) / 21 * TAU * 3) : 0;
    ell(31, 56, 21, 5, ["#6b6a7a", "#8b8a99", "#aaa9b6", "#c8c7d0"]);
    const flag = (bx, by, ang, len, dir, ph) => {
      const tx = bx + Math.sin(ang) * len, ty = by - Math.cos(ang) * len;
      seg(bx, by, tx, ty, 1.1, ["#7a4a24", "#a86a32", "#d29a54"]);
      ell(tx, ty, 1.6, 1.6, "#d8d9de");
      const at = (u, v) => [
        tx - Math.sin(ang) * v + Math.cos(ang) * u * dir,
        ty + Math.cos(ang) * v + Math.sin(ang) * u * dir + Math.sin(ph - u * 0.45) * u * 0.14
      ];
      const pts = [at(1, 0), at(5, 0), at(9, 0), at(13, 0), at(13, 9), at(9, 9), at(5, 9), at(1, 9)];
      poly(pts, YEL.slice(1));
      path([at(3, 6), at(11, 6)], "#2c2a3a");
      path([at(3, 7), at(11, 7)], "#2c2a3a");
    };
    flag(27, 38, -0.4, 18, -1, t * 2);
    flag(30, 38, -0.04, 28, -1, t * 2 + 2);
    const bx = 37 + lift * 6, by = 37 - lift * 8;
    const ang = 0.45 - lift * 0.1 + wave * 0.28;
    if (lift < 0.5) flag(bx, by, ang, 19, 1, t * 3);
    // 筒の箱
    ell(31, 37, 14, 5, ["#8a5412", "#cf8d1e", "#ffcb3d"]);
    ell(31, 37, 11, 3, "#4a2c18", 0);
    if (lift < 0.5) seg(bx, by - 2, bx + Math.sin(ang) * 8, by - Math.cos(ang) * 8, 1, "#d29a54", 0);
    poly([[17, 38], [20, 41], [26, 42.5], [36, 42.5], [42, 41], [45, 38], [45, 56], [42, 58.5], [36, 59.5], [26, 59.5], [20, 58], [17, 56]], YEL.slice(0, 4), undefined, "h");
    path([[18, 46], [22, 48], [31, 49], [40, 48], [44, 46]], "#8a5412");
    path([[18, 45], [22, 47], [31, 48], [40, 47], [44, 45]], YEL[4]);
    // 横断の絵記号
    box(25, 50, 12, 9, "#fffaf2");
    ell(31, 51.6, 1.3, 1.3, "#2b5fb8", 0);
    path([[31, 53], [30, 55], [32, 56]], "#2b5fb8");
    path([[30, 55], [28, 56]], "#2b5fb8");
    path([[31, 54], [33, 55]], "#2b5fb8");
    for (let x = 26; x < 36; x += 3) box(x, 58, 1, 1, "#2c2a3a", 0);
    if (lift >= 0.5) {
      flag(bx, by, ang, 17, 1, t * 6);
      // 握る手
      ell(bx + 1, by - 3, 3.4, 3, ["#c98a64", "#f0b890", "#ffd8b4"]);
      path([[bx - 1, by - 3], [bx + 2, by - 3]], "#c98a64");
      box(bx - 1, by, 5, 4, ["#1f4a86", "#2b5fb8", "#4d8ae0"]);
      if (wave > 0.7 || wave < -0.7) { fx(bx - 7, by - 16, "#ffffff"); fx(bx - 8, by - 13, "#ffffff"); fx(bx - 8, by - 12, "#ffffff"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return crossing_flag_stand_16bit;
},
function(){
const sarafan_16bit = (() => {
  // 刺繍のサラファン衣装
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const RED = ["#6e0f1e", "#a3162a", "#d02432", "#ec4a3c", "#ff7a62"];
    const WHT = ["#a9a4c4", "#cfcbe0", "#eeeaf4", "#fffefd"];
    const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const sway = Math.round(Math.sin(t));
    // 袖と胸
    for (const s of [-1, 1]) {
      seg(34 + s * 9, 25, 34 + s * 19, 36, 4.5, WHT, undefined, 3);
      ell(34 + s * 13, 27, 8, 7, WHT);
      path([[34 + s * 14, 22], [34 + s * 18, 27], [34 + s * 17, 31]], "#a9a4c4");
      ell(34 + s * 19.5, 37, 3.6, 3, RED);
      dot(34 + s * 19, 36, GOLD[2]); dot(34 + s * 21, 37, GOLD[2]);
      dot(34 + s * 15, 26, "#d02432"); dot(34 + s * 16, 27, "#d02432"); dot(34 + s * 14, 27, "#d02432"); dot(34 + s * 15, 28, "#d02432"); dot(34 + s * 15, 27, "#ffcb3d");
    }
    box(27, 21, 14, 12, WHT, undefined, "h");
    path([[30, 21], [34, 24], [38, 21]], "#d02432");
    // スカート
    poly([[25, 31], [43, 31], [47, 40], [53 + sway, 59], [44, 61], [34, 60], [24, 61], [15 + sway, 59], [21, 40]], RED);
    for (const [a, b] of [[28, 22], [40, 46]]) { path([[a, 36], [b + sway, 50]], RED[1]); path([[a + 1, 36], [b + 1 + sway, 50]], RED[4]); }
    // 肩紐
    seg(28, 22, 27, 32, 1.6, RED);
    seg(40, 22, 41, 32, 1.6, RED);
    box(25, 30, 18, 2, GOLD);
    // 前立て
    poly([[31, 32], [37, 32], [38 + sway, 52], [30 + sway, 52]], GOLD, undefined, "h");
    for (let y = 35; y < 52; y += 4) { dot(34, y, "#2b5fb8"); dot(34, y + 1, "#8fc4ff"); dot(32, y + 2, "#a3162a"); dot(36, y + 2, "#a3162a"); }
    // 裾の模様
    const lit = Math.floor(f / 4) % 12;
    poly([[17, 52], [51, 52], [53 + sway, 58], [44, 60], [34, 59], [24, 60], [15 + sway, 58]], "#2a2f6e");
    path([[18, 52], [50, 52]], GOLD[2]);
    path([[16 + sway, 58], [24, 60], [34, 59], [44, 60], [52 + sway, 58]], GOLD[1]);
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 6 + Math.round(sway / 2), on = (lit % 6) === i;
      const c = on ? "#fff09a" : i % 2 ? "#5ad0b0" : "#ff8a4a";
      dot(x, 54, c); dot(x - 1, 55, c); dot(x + 1, 55, c); dot(x, 56, c); dot(x, 55, on ? "#ffffff" : GOLD[2]);
      dot(x + 3, 55, on ? "#ffffff" : "#cfcbe0");
      if (on) star(x, 55, 2, "#fff09a");
    }
    // 頭飾り
    poly([[22, 19], [21, 13], [25, 8], [30, 5], [34, 4], [38, 5], [43, 8], [47, 13], [46, 19], [40, 15], [34, 14], [28, 15]], RED);
    path([[23, 16], [23, 13], [26, 10], [30, 7], [34, 6], [38, 7], [42, 10], [45, 13], [45, 16]], GOLD[2]);
    ell(34, 10, 2.6, 2.6, ["#1f4a86", "#2b7fd8", "#8fd8ff"], GOLD[0]);
    for (const [x, y] of [[27, 12], [41, 12], [30, 10], [38, 10]]) dot(x, y, "#fffefd");
    for (let i = 0; i < 9; i++) dot(27 + i * 1.75, 15.5 - Math.sin(i / 8 * Math.PI) * 1.5, i % 2 ? "#fffefd" : GOLD[2]);
    if (f % 24 < 8) star(34, 9, f % 24 < 4 ? 1 : 2, "#8fd8ff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sarafan_16bit;
},
function(){
const fustanella_16bit = (() => {
  // 白ひだスカートの衛兵服
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const WHT = ["#9d99bc", "#c6c2da", "#ebe8f2", "#fffefd"];
    const NAVY = ["#141a3c", "#202a5e", "#2f3f86", "#4a5cb0"];
    const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const RED = ["#7a1220", "#b01c2c", "#dc3038", "#ff6a58"];
    const sw = Math.sin(t * 2);
    const hop = Math.round(Math.abs(Math.sin(t * 2)) * 2);
    // 脚
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      seg(x, 40, x, 54, 3.4, WHT, undefined, 2.8);
      box(x - 3, 45, 6, 2, "#2c2a3a", 0);
      dot(x - 1, 46, GOLD[2]); dot(x + 1, 46, GOLD[2]);
      // 房付きの靴
      poly([[x - 4, 54], [x + 3, 54], [x + 5 * s + 1, 58], [x + 7 * s, 57], [x + 6 * s, 61], [x - 4 * s, 61], [x - 4 * s, 57]], RED);
      path([[x - 3, 59], [x + 3, 59]], "#2c2a3a");
      ell(x + 5 * s, 56 - hop, 3.3, 3.3, ["#141020", "#2c2a3a", "#4c4a60", "#7a7890"]);
      dot(x + 5 * s - 1, 55 - hop, "#c9ccd8");
    }
    // 袖
    for (const s of [-1, 1]) {
      poly([[34 + s * 7, 16], [34 + s * 13, 17], [34 + s * 23, 32 + sw * s], [34 + s * 17, 36 + sw * s], [34 + s * 9, 26]], WHT);
      path([[34 + s * 12, 21], [34 + s * 19, 32]], WHT[0]);
      ell(34 + s * 20, 35 + sw * s, 2.4, 2.4, ["#c98a64", "#f0b890", "#ffd8b4"]);
    }
    // ひだスカート
    const hem = [];
    for (let i = 8; i >= 0; i--) hem.push([13 + i * 5.25 + sw, 43 + (i % 2 ? 2.5 : 0) + Math.sin(t * 2 + i * 0.8)]);
    poly([[26, 29], [42, 29]].concat(hem), (x, y) => {
      const u = (x - 34 - sw * (y - 29) / 14) / (8 + (y - 29) * 0.95);
      const stripe = ((Math.floor((u + 1) * 11 + Math.sin(t * 2) * 0.6) % 3) + 3) % 3;
      const base = u > 0.55 ? 0 : u > 0.2 ? 1 : 2;
      return WHT[Math.min(3, Math.max(0, stripe === 0 ? base - 1 : stripe === 1 ? base + 1 : base))];
    });
    // 胴衣
    poly([[25, 15], [43, 15], [42, 29], [26, 29]], WHT, undefined, "h");
    for (const s of [-1, 1]) {
      poly([[34 + s * 2, 15], [34 + s * 10, 15], [34 + s * 9, 29], [34 + s * 3, 29], [34 + s * 5, 22]], NAVY);
      path([[34 + s * 2, 16], [34 + s * 5, 22], [34 + s * 3, 28]], GOLD[2]);
      dot(34 + s * 7, 19, GOLD[3]); dot(34 + s * 8, 20, GOLD[1]); dot(34 + s * 6, 20, GOLD[1]); dot(34 + s * 7, 21, GOLD[1]);
      path([[34 + s * 4, 27], [34 + s * 8, 26]], GOLD[1]);
    }
    for (let y = 18; y < 28; y += 3) dot(34, y, GOLD[2]);
    box(26, 28, 16, 3, RED);
    path([[28, 29], [40, 29]], GOLD[2]);
    // 帽子
    poly([[27, 14], [28, 7], [31, 5], [37, 5], [40, 7], [41, 14], [34, 13]], RED);
    path([[29, 12], [39, 12]], "#7a1220");
    const tx = 42 + Math.round(sw * 1.5);
    seg(37, 6, 43, 8, 0.8, "#2c2a3a");
    seg(43, 8, tx + 1, 18, 1.8, ["#141020", "#2c2a3a", "#4c4a60"], undefined, 2.2);
    dot(tx + 1, 12, GOLD[2]); dot(tx + 2, 12, GOLD[2]);
    if (f % 16 < 6) star(27, 19, f % 16 < 3 ? 1 : 2, "#fff09a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fustanella_16bit;
}
]);
