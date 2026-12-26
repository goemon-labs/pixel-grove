window.pixelBatch("5411-16bit",[
function(){
const rotary_evaporator_16bit = (() => {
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
    const glass = "#d4f0fc", rim = "#7ab0d4";
    const steel = ["#4a5474", "#7c8aaa", "#b8c6de", "#eef4ff"];
    // 支柱
    part(() => { cyl(33, 20, 4, 40, steel); box(24, 58, 22, 4, ["#46567a", "#6c80a6", "#a8bcd8"]); });
    // 蒸気の首
    part(() => {
      seg(19, 39, 34, 23, 3, 3, rim);
      seg(19, 39, 34, 23, 1.8, 1.8, glass);
    });
    // 丸底フラスコ
    part(() => {
      ell(17, 42, 11, 11, rim);
      ell(17, 42, 9.6, 9.6, glass);
      shape(8, 42, 27, 52, (x, y) => ((x - 17) ** 2 + (y - 42) ** 2 <= 90 && y >= 42 + (x - 17) * 0.1 + Math.sin(ph * 3 + x * 0.5) ? (y > 47 ? "#d87818" : "#ffac30") : null));
      for (let k = 0; k < 3; k++) {
        const a = ph * 4 + k * TAU / 3;
        const c = Math.cos(a);
        if (Math.sin(a) > 0) ln(17 + c * 8, 45, 17 + c * 6, 49, "#ffe490");
      }
      ell(13, 37, 2, 3, "#ffffff");
    });
    // 湯浴
    part(() => {
      box(5, 47, 26, 13, ["#46567a", "#8fa0bc", "#d8e4f4"], 2);
      rect(6, 48, 23, 3, "#4aa8e8");
      for (let x = 6; x < 29; x++) if ((x + Math.floor(f / 3)) % 6 < 2) put(x, 48, "#c4ecff");
      rect(8, 54, 10, 3, "#1c2a48"); rect(9, 55, 4, 1, "#ff6a3a");
      ell(24, 55, 2, 2, "#ffcb3d");
    });
    // モーター
    part(() => { box(29, 17, 13, 10, ["#46567a", "#6c80a6", "#a8bcd8"], 2); rect(31, 20, 4, 3, "#58e878"); });
    // 冷却管
    part(() => {
      seg(40, 21, 47, 21, 2.4, 2.4, rim);
      box(45, 6, 15, 33, ["#7ab0d4", "#b8e0f4", "#eafaff"], 4);
      for (let y = 10; y < 35; y++) {
        const a = y * 0.9 - ph * 4;
        const x = 52 + Math.sin(a) * 4.5;
        const c = Math.cos(a) > 0 ? "#2a78c4" : "#6cb0e4";
        put(x, y, c); put(x + 1, y, c);
      }
      rect(48, 8, 2, 8, "#ffffff");
    });
    // 受けフラスコ
    part(() => {
      seg(52, 39, 52, 45, 1.8, 1.8, glass);
      ell(52, 52, 9, 9, rim);
      ell(52, 52, 7.8, 7.8, glass);
      const lv = 56 - Math.round(Math.sin(ph) * 1);
      shape(44, lv, 60, 60, (x, y) => ((x - 52) ** 2 + (y - 52) ** 2 <= 58 ? (y === lv ? "#c4ecff" : "#4aa8e8") : null));
      ell(49, 48, 1.6, 2.4, "#ffffff");
    });
    // 蒸気の泡と雫
    for (let k = 0; k < 3; k++) {
      const q = (t * 3 + k / 3) % 1;
      const x = 19 + q * 15, y = 39 - q * 16;
      dot(x, y, "#ffffff"); dot(x + 1, y, "#8ab8d8"); dot(x, y - 1, "#8ab8d8");
    }
    const d = (f % 16) / 16;
    const y = 40 + d * d * 15;
    dot(52, y, "#1c6cc4"); dot(52, y - 1, "#6cc0ff"); dot(53, y, "#4aa8e8");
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
return rotary_evaporator_16bit;
},
function(){
const gel_electrophoresis_16bit = (() => {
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
    // 槽の外側
    part(() => {
      poly([[13, 16], [55, 16], [61, 52], [7, 52]], "#c4d8ec");
      poly([[7, 52], [61, 52], [59, 60], [9, 60]], "#8fa8cc");
      rect(11, 54, 46, 1, "#dcecfc");
      poly([[15, 18], [53, 18], [58, 50], [10, 50]], "#4ab0e8");
      ln(14, 19, 53, 19, "#2a7cc0");
    });
    // ゲル板
    part(() => {
      poly([[18, 22], [50, 22], [54, 47], [14, 47]], "#bce8f8");
      poly([[14, 47], [54, 47], [54, 49], [14, 49]], "#6cb4d8");
      ln(19, 22, 49, 22, "#eefcff");
    });
    const cols = ["#f0407c", "#8a4ae0", "#2a9a54", "#f07818", "#2a5ad8"];
    for (let k = 0; k < 5; k++) {
      const u = (k - 2);
      const xat = (y) => 34 + u * (6 + (y - 22) / 25 * 1.6);
      rect(xat(24) - 2, 24, 5, 2, "#2c4a70");
      const phase = [0, 0.37, 0.16, 0.55, 0.28][k];
      for (let j = 0; j < 3; j++) {
        const q = (t + phase + j / 3) % 1;
        const y = Math.round(27 + q * 18);
        const x = Math.round(xat(y));
        if (q > 0.9 || q < 0.05) rect(x - 1, y, 3, 1, cols[k]);
        else { rect(x - 2, y, 5, 2, cols[k]); put(x - 1, y, "#ffd8ec"); }
      }
    }
    // 液面の光
    for (let k = 0; k < 3; k++) {
      const x = 11 + ((k * 17 + f) % 48);
      if (x < 54) dot(x, 48 + (k % 2), "#e8fcff");
    }
    // 電極
    part(() => { box(8, 10, 9, 8, ["#1c1c2c", "#3a3a54", "#7c7c9c"], 2); box(51, 10, 9, 8, ["#8a0c1c", "#d8202c", "#ff7a70"], 2); });
    part(() => {
      seg(12, 9, 14, 6, 1.2, 1.2, "#3a3a54"); seg(14, 6, 24, 5, 1.2, 1.2, "#3a3a54"); seg(24, 5, 28, 10, 1.2, 1.2, "#3a3a54");
      seg(55, 9, 53, 6, 1.2, 1.2, "#d8202c"); seg(53, 6, 43, 5, 1.2, 1.2, "#d8202c"); seg(43, 5, 39, 10, 1.2, 1.2, "#d8202c");
    });
    part(() => { box(25, 8, 7, 6, ["#1c1c2c", "#3a3a54", "#7c7c9c"]); box(36, 8, 7, 6, ["#8a0c1c", "#d8202c", "#ff7a70"]); });
    if (f % 12 < 6) { dot(34, 9, "#ffcb3d"); dot(33, 11, "#ffe466"); dot(34, 11, "#ffe466"); dot(33, 13, "#ffcb3d"); }
    // 泡
    for (let k = 0; k < 4; k++) {
      const q = (t * 2 + k / 4) % 1;
      dot(9 + k % 2 * 2 + k, 46 - q * 18, "#ffffff");
      dot(59 - k % 2 * 2 - k, 46 - q * 14, "#ffffff");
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
return gel_electrophoresis_16bit;
},
function(){
const polarizer_rainbow_16bit = (() => {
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
    const rot = (x, y, a) => [34 + (x - 34) * Math.cos(a) - (y - 34) * Math.sin(a), 34 + (x - 34) * Math.sin(a) + (y - 34) * Math.cos(a)];
    const a = (f / 48) * Math.PI / 2;
    const dark = (1 - Math.cos(4 * a)) / 2;
    // 下の偏光板
    part(() => {
      box(11, 11, 46, 46, ["#4a5470", "#8c96b0", "#c4cce0"], 4);
      for (let k = 0; k < 8; k++) ln(14 + k * 6, 13, 13, 14 + k * 6, "#9ca6c0");
    });
    const hues = ["#f0384c", "#ff8c20", "#ffe030", "#40d058", "#28c0e8", "#3864e8", "#a048e0", "#f060b0"];
    const dim = ["#8a1c38", "#94501c", "#8c7a1c", "#1c7440", "#186c8c", "#203a8c", "#5c2484", "#8c2c68"];
    // 透明定規
    const ruler = [[7, 45], [52, 11], [61, 23], [16, 57]];
    const colorAt = (x, y, set) => {
      const u = (x - 34) * 0.8 - (y - 34) * 0.6, v = (x - 34) * 0.6 + (y - 34) * 0.8;
      const s = u / 4.2 + Math.sin(v * 0.22) * 1.3 + (v * v) * 0.015 + t * 8;
      return set[((Math.floor(s) % 8) + 8) % 8];
    };
    part(() => {
      poly(ruler, (x, y) => colorAt(x, y, hues));
      ln(8, 45, 52, 12, "#ffffff");
      for (let k = 1; k < 16; k++) {
        const x = 16 + k * 2.8, y = 56 - k * 2.12;
        const n = k % 4 === 0 ? 4 : 2;
        ln(x, y, x - 0.6 * n, y - 0.8 * n, K);
      }
    });
    // 上の偏光板(回転)
    const p = [[16, 16], [52, 16], [52, 52], [16, 52]].map(q => rot(q[0], q[1], a));
    poly(p, (x, y) => {
      const base = g[y * S + x];
      const i = hues.indexOf(base);
      const d = dark > 0.66 ? (x + y) % 4 !== 0 : dark > 0.33 ? (x + y) % 2 === 0 : x % 3 === 0 && y % 3 === 0;
      if (i >= 0) return dark > 0.5 ? (d ? dim[i] : colorAt(x + 6, y, dim)) : (d ? dim[i] : null);
      return d ? (dark > 0.5 ? "#2c3450" : "#66708c") : null;
    });
    for (let i = 0; i < 4; i++) {
      const u = p[i], v = p[(i + 1) % 4];
      ln(u[0], u[1], v[0], v[1], "#2c3450");
    }
    const m = rot(34, 17, a), n = rot(34, 21, a);
    ln(m[0], m[1], n[0], n[1], "#ffffff");
    const g1 = rot(19, 26, a), g2 = rot(26, 19, a);
    ln(g1[0], g1[1], g2[0], g2[1], "#eef4ff");
    if (f % 24 < 5) sparkle(52, 14, [1, 2, 3, 2, 1][f % 24]);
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
return polarizer_rainbow_16bit;
},
function(){
const spot_the_difference_16bit = (() => {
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
    const flash = f >= 30 && f < 42 && (f - 30) % 6 < 3;
    const card = (top, second) => {
      part(() => {
        box(6, top, 56, 27, ["#c8a060", flash ? "#fff09a" : "#f4e4c0", "#fffcee"], 2);
      });
      const y = top + 3;
      rect(9, y, 50, 21, "#8cd4fc");
      rect(9, y, 50, 3, "#6cc0f4");
      rect(9, y + 15, 50, 6, "#6cc444");
      rect(9, y + 20, 50, 1, "#3c9a34");
      // 太陽か雲
      if (!second) { ell(52, y + 6, 4, 4, "#ffcb3d"); put(51, y + 5, "#fff6c0"); }
      else { ell(51, y + 6, 4, 2.6, "#ffffff"); ell(54, y + 5, 2.6, 2.6, "#ffffff"); ell(48, y + 7, 2.4, 1.8, "#ffffff"); }
      // 家
      part(() => {
        rect(15, y + 9, 17, 10, "#ffe4b8"); rect(29, y + 9, 3, 10, "#e0b888");
        rect(27, y + 2, 3, 6, "#a85c30");
        poly([[12, y + 10], [23, y + 1], [35, y + 10]], "#e0383c");
        ln(14, y + 8, 22, y + 2, "#ff8070");
        rect(18, y + 12, 4, 7, "#8a4a24"); put(21, y + 15, "#ffcb3d");
        rect(25, y + 11, 5, 4, "#3a8ae0"); ln(27, y + 11, 27, y + 14, "#ffffff");
      });
      // 木
      part(() => {
        rect(38, y + 12, 3, 7, "#8a4a24");
        ell(39, y + 9, 6.5, 6.5, ["#1e6a34", "#2f8a3c", "#48ac44", "#80d058"]);
      });
    };
    card(5, false);
    card(35, true);
    // 赤い丸が順に描かれる
    const circle = (cx, cy, r, q) => {
      const n = Math.round(48 * Math.min(1, Math.max(0, q)));
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + k * TAU / 48;
        for (const rr of [r, r - 1]) dot(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, "#f0142c");
        dot(cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), K);
      }
    };
    const fade = f >= 45 ? 0 : 1;
    circle(52, 14, 6, (f - 4) / 10 * fade);
    circle(51, 44, 6, (f - 16) / 10 * fade);
    if (f >= 30 && f < 42) {
      const s = [2, 3, 4, 3, 2, 1][(f - 30) % 6];
      sparkle(12, 9, s); sparkle(56, 27, s); sparkle(12, 39, s); sparkle(56, 57, s);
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
return spot_the_difference_16bit;
},
function(){
const bread_eating_race_16bit = (() => {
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
    let jump, sw;
    if (f < 10) jump = 0;
    else if (f < 34) jump = Math.sin((f - 10) / 24 * Math.PI);
    else jump = 0;
    const hit = f >= 22 ? f - 22 : f + 26;
    sw = Math.sin(hit * TAU / 24) * 5 * Math.max(0, 1 - hit / 44);
    const bounce = Math.sin(hit * TAU / 8) * 2.6 * Math.max(0, 1 - hit / 26);
    // 地面
    part(() => { box(8, 57, 52, 4, ["#a86c34", "#d89c58", "#f0c080"]); });
    // 柱と紐
    part(() => {
      cyl(8, 7, 4, 51, ["#8a4a24", "#b8703c", "#e0a060"]);
      cyl(56, 7, 4, 51, ["#8a4a24", "#b8703c", "#e0a060"]);
      ell(10, 6, 2.6, 2.6, "#e0383c"); ell(58, 6, 2.6, 2.6, "#e0383c");
    });
    const ry = (x) => 9 + Math.sin((x - 11) / 46 * Math.PI) * (5 + bounce);
    for (let x = 11; x <= 56; x++) { put(x, ry(x), "#fff0c8"); put(x, ry(x) + 1, "#a8844c"); }
    // あんパン
    const bun = (x, y) => {
      part(() => {
        ell(x, y, 7, 6, ["#8a4214", "#b86420", "#dc8c30", "#f4b04c", "#ffd484"]);
        put(x - 1, y - 2, K); put(x + 1, y - 3, K); put(x + 1, y - 1, K); put(x - 2, y - 4, "#fff0c0"); put(x - 3, y - 3, "#fff0c0");
      });
    };
    const b1x = 35 + sw, b1y = 24 + bounce, b2x = 50 - sw * 0.6, b2y = 25 - bounce * 0.6;
    ln(34, ry(34) + 1, b1x, b1y - 6, "#e8d4a0");
    ln(50, ry(50) + 1, b2x, b2y - 6, "#e8d4a0");
    bun(b2x, b2y);
    bun(b1x, b1y);
    // 走者
    const dy = -Math.round(jump * 11);
    const x = 26, y = 41 + dy;
    const air = jump > 0.05;
    part(() => {
      if (air) { seg(x - 2, y + 9, x - 8, y + 12, 2.2, 2, "#f4ac84"); seg(x + 2, y + 9, x + 5, y + 15, 2.2, 2, "#f4ac84"); ell(x - 10, y + 13, 3, 2.2, "#e0383c"); ell(x + 6, y + 16, 2.4, 3, "#e0383c"); }
      else { seg(x - 3, y + 10, x - 4, y + 15, 2.2, 2, "#f4ac84"); seg(x + 3, y + 10, x + 4, y + 15, 2.2, 2, "#f4ac84"); ell(x - 5, y + 15.5, 3.4, 1.8, "#e0383c"); ell(x + 5, y + 15.5, 3.4, 1.8, "#e0383c"); }
    });
    part(() => {
      seg(x - 4, y + 3, x - 11, y + (air ? -1 : 8), 2, 2, "#f4ac84");
      box(x - 5, y + 1, 11, 9, ["#b8c4e0", "#f0f4ff", "#ffffff"], 2);
      rect(x - 4, y + 8, 9, 3, "#2a5ac8");
      rect(x - 2, y + 3, 5, 3, "#e0383c");
      seg(x + 4, y + 3, x + 10, y + (air ? 4 : 8), 2, 2, "#f4ac84");
    });
    part(() => {
      ell(x + 1, y - 7, 9, 8.5, ["#c8785a", "#e89c78", "#f8bc94", "#ffd8b8"]);
      poly([[x - 9, y - 6], [x - 8, y - 13], [x, y - 17], [x + 7, y - 15], [x + 10, y - 11], [x + 3, y - 12], [x - 3, y - 10], [x - 5, y - 2]], "#4a2c24");
      ln(x - 7, y - 11, x + 9, y - 11, "#e0383c"); ln(x - 7, y - 10, x + 8, y - 10, "#e0383c");
      rect(x + 2, y - 8, 2, 3, K); rect(x + 7, y - 8, 2, 3, K);
      ell(x + 1, y - 3, 1.6, 1.2, "#ff8888");
      if (air || f >= 34) ell(x + 6, y - 2, 2.2, 2.2, "#8a1c2c");
      else ln(x + 4, y - 2, x + 7, y - 2, "#8a3a30");
    });
    if (!air && f < 10) { dot(x - 14, 55 - (f % 3), "#c8a070"); dot(x - 12, 56, "#c8a070"); }
    if (f >= 20 && f < 28) sparkle(Math.round(b1x - 7), Math.round(b1y + 5), [2, 3, 4, 3, 3, 2, 1, 1][f - 20]);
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
return bread_eating_race_16bit;
},
function(){
const catan_like_tiles_16bit = (() => {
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
    const r = 11, q = 0.84;
    const centers = [[25, 14], [43, 14], [16, 30], [34, 30], [52, 30], [25, 46], [43, 46]];
    const kinds = [0, 1, 2, 0, 1, 1, 2];
    const hex = (cx, cy, rr) => [0, 1, 2, 3, 4, 5].map(k => {
      const a = k * TAU / 6 - Math.PI / 2;
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * q];
    });
    const order = [3, 0, 4, 5, 1, 6, 2];
    const lit = order[Math.floor(f / 48 * 7) % 7];
    part(() => { for (const c of centers) poly(hex(c[0], c[1] + 3, r), "#8a5a2c"); });
    centers.forEach((c, i) => {
      const cx = c[0], cy = c[1], on = i === lit && f % 6 < 5;
      part(() => {
        poly(hex(cx, cy, r), on ? "#fff09a" : "#e8d0a0");
        const k = kinds[i];
        poly(hex(cx, cy, r - 2), k === 0 ? "#3c9a44" : k === 1 ? "#f0c434" : "#9aa0b4");
        if (k === 0) {
          for (const p of [[-4, -1], [4, -2], [0, 3]]) {
            const x = Math.round(cx + p[0]), y = Math.round(cy + p[1]);
            poly([[x - 4, y + 2], [x, y - 5], [x + 4, y + 2]], "#14522c");
            ln(x - 1, y - 2, x - 2, y, "#6cc85c"); put(x, y + 3, "#8a4a24");
          }
        } else if (k === 1) {
          for (let n = -5; n <= 5; n += 3) {
            ln(cx + n, cy - 4, cx + n, cy + 5, "#c88a14");
            for (let m = -4; m <= 3; m += 3) { put(cx + n - 1, cy + m, "#fff0a0"); put(cx + n + 1, cy + m + 1, "#fff0a0"); }
          }
        } else {
          poly([[cx - 8, cy + 5], [cx - 2, cy - 7], [cx + 4, cy + 5]], "#5c6078");
          poly([[cx - 1, cy + 5], [cx + 4, cy - 3], [cx + 9, cy + 5]], "#70748c");
          poly([[cx - 4.5, cy - 2], [cx - 2, cy - 7], [cx + 0.5, cy - 2]], "#ffffff");
          ln(cx + 3, cy - 2, cx + 4, cy - 3, "#ffffff");
        }
      });
      if (i === lit) {
        const p = hex(cx, cy, r);
        for (let k = 0; k < 6; k++) {
          const a = p[k], b = p[(k + 1) % 6];
          for (let n = 0; n < 8; n++) dot(a[0] + (b[0] - a[0]) * n / 8, a[1] + (b[1] - a[1]) * n / 8, f % 6 < 3 ? "#ffffff" : "#ffe030");
        }
      }
    });
    // 家の駒
    const house = (x, y, c, d) => part(() => {
      rect(x - 3, y, 7, 5, c);
      poly([[x - 5, y + 1], [x, y - 5], [x + 5, y + 1]], d);
      rect(x - 1, y + 2, 2, 3, K);
    });
    house(25, 29, "#f0504c", "#a3162a");
    house(43, 30, "#4a90e8", "#1c3c9a");
    house(34, 46, "#ffffff", "#b8c4e0");
    // 賽
    const rolling = f < 14;
    const dx = rolling ? Math.round(Math.sin(f / 14 * Math.PI) * -3) : 0;
    const dy = rolling ? -Math.round(Math.abs(Math.sin(f / 14 * Math.PI * 2)) * 5) : 0;
    const n = rolling ? (Math.floor(f / 2) % 6) + 1 : 5;
    part(() => {
      const x = 49 + dx, y = 48 + dy;
      box(x, y, 12, 12, ["#c4b89c", "#fff8e8", "#ffffff"], 2);
      const pips = [[], [[5, 5]], [[2, 2], [8, 8]], [[2, 2], [5, 5], [8, 8]], [[2, 2], [8, 2], [2, 8], [8, 8]], [[2, 2], [8, 2], [5, 5], [2, 8], [8, 8]], [[2, 2], [8, 2], [2, 5], [8, 5], [2, 8], [8, 8]]][n];
      for (const p of pips) rect(x + p[0] - (p[0] > 5 ? 1 : 0), y + p[1] - (p[1] > 5 ? 1 : 0), 2, 2, "#c8142c");
    });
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
return catan_like_tiles_16bit;
},
function(){
const thread_window_game_16bit = (() => {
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
    const jump = Math.abs(Math.sin(ph * 2));
    const dy = -Math.round(jump * 9);
    const cross = Math.floor(f / 12) % 2;
    part(() => { box(6, 57, 56, 5, ["#a86c34", "#d89c58", "#f0c080"]); });
    const kid = (x, y, shirt, pants, hair, face, girl) => {
      part(() => {
        seg(x - 3, y + 9, x - 3, y + 17, 2, 1.8, "#f4ac84");
        seg(x + 3, y + 9, x + 3, y + 17, 2, 1.8, "#f4ac84");
        ell(x - 3.5, y + 18, 3, 1.8, pants); ell(x + 3.5, y + 18, 3, 1.8, pants);
      });
      part(() => {
        poly([[x - 4, y], [x + 4, y], [x + 6, y + 12], [x - 6, y + 12]], shirt);
        rect(x - 5, y + 9, 11, 3, pants);
        ln(x - 3, y + 2, x - 4, y + 7, "#ffffff");
      });
      part(() => {
        if (girl) { ell(x - 8, y - 6, 3, 4, hair); ell(x + 8, y - 6, 3, 4, hair); }
        ell(x, y - 7, 8, 7.5, ["#d88a68", "#f4ac84", "#ffc8a0", "#ffe0c0"]);
        poly([[x - 8, y - 7], [x - 7, y - 12], [x, y - 15], [x + 7, y - 12], [x + 8, y - 7], [x + 4, y - 11], [x - 2, y - 10], [x - 6, y - 9]], hair);
        rect(x - 4 + face, y - 7, 2, 3, K); rect(x + 2 + face, y - 7, 2, 3, K);
        ln(x - 1 + face, y - 2, x + 1 + face, y - 2, "#a3342c");
        put(x - 6 + face, y - 3, "#ff8888"); put(x + 5 + face, y - 3, "#ff8888");
      });
    };
    // 奥の紐
    const mid = 34, footY = 53 + dy;
    const band = (yo, c, hi, k) => {
      const pts = [[15, 52 + yo], [mid - 8 - k, footY + yo - (cross ? 4 : -1)], [mid + 8 + k, footY + yo + (cross ? 2 : -2)], [51, 52 + yo]];
      for (let i = 0; i < 3; i++) {
        ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c);
        ln(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, hi);
      }
    };
    band(-4, "#8a1c78", "#c040a8", cross * 3);
    kid(15, 37, "#48ac44", "#2c4478", "#4a2c24", 1, false);
    kid(51, 37, "#f0a020", "#a3162a", "#6e3820", -1, true);
    kid(34, 34 + dy, "#f0609a", "#3a7cc4", "#241c30", 0, true);
    // 手前の紐(跳ぶ子の足に絡む)
    part(() => {
      const k = cross * 4;
      const pts = [[13, 54], [mid - 6 + k, footY + 2 - (cross ? 6 : 0)], [mid + 6 - k, footY + 2], [53, 54]];
      for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.8, 0.8, "#ffd420");
    });
    if (jump > 0.8) {
      for (const x of [27, 34, 41]) ln(x, footY + 3, x, footY + 6, "#4a90e8");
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
return thread_window_game_16bit;
},
function(){
const meat_slicer_16bit = (() => {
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
    const u = (f % 24) / 24;
    const stroke = (1 - Math.cos(u * TAU)) / 2;
    const cx = Math.round(stroke * 6);
    // 本体
    part(() => {
      box(9, 47, 45, 12, ["#5c6a86", "#a8b6d0", "#e4eefc"], 3);
      rect(12, 59, 6, 3, "#2c3654"); rect(45, 59, 6, 3, "#2c3654");
      ell(17, 53, 3, 3, ["#8a0c1c", "#d8202c", "#ff7a70"]);
      rect(24, 52, 16, 2, "#7888ac");
    });
    // 丸刃
    part(() => {
      ell(22, 30, 17, 17, steel);
      ell(22, 30, 13, 13, ["#7c8aaa", "#a8b6d0", "#d4dff0", "#ffffff"]);
      ell(22, 30, 5, 5, steel);
      put(22, 30, K);
      for (let k = 0; k < 3; k++) {
        const a = ph * 6 + k * TAU / 3;
        for (let r = 7; r <= 11; r++) put(22 + Math.cos(a + r * 0.04) * r, 30 + Math.sin(a + r * 0.04) * r, "#ffffff");
      }
    });
    // 滑り台と肉
    part(() => {
      box(32 + cx, 38, 20, 6, ["#4a5474", "#8fa0bc", "#d8e4f4"], 1);
      box(46 + cx, 24, 6, 15, ["#4a5474", "#8fa0bc", "#d8e4f4"], 2);
      rect(40, 44, 6, 3, "#4a5474");
    });
    part(() => {
      box(32 + cx, 23, 15, 15, ["#a83848", "#e8707c", "#ffa4a4"], 4);
      ln(36 + cx, 26, 43 + cx, 27, "#fff0e4"); ln(35 + cx, 31, 40 + cx, 33, "#fff0e4"); ln(41 + cx, 34, 45 + cx, 33, "#fff0e4");
      rect(34 + cx, 23, 11, 2, "#ffe0c8");
    });
    part(() => { box(48 + cx, 18, 8, 7, ["#1c1c2c", "#3a3a54", "#7c7c9c"], 2); });
    // 切り落とし皿
    const slice = (x, y, s) => part(() => {
      ell(x, y, 9, 4 * s, "#f07884");
      ell(x, y, 7.4, 2.8 * s, "#ffb0b0");
      ln(x - 5, y, x - 1, y - 1, "#fff0ec"); ln(x, y + 1, x + 5, y, "#fff0ec");
    });
    part(() => { ell(44, 56, 17, 5, ["#8fa0bc", "#c8d4ec", "#f4f8ff"]); });
    slice(45, 56, 1);
    slice(43, 53, 1);
    const q = Math.min(1, u / 0.75);
    if (u < 0.75) {
      const flip = 0.45 + Math.abs(Math.cos(q * Math.PI * 1.5)) * 0.8;
      slice(36 + q * 9 + Math.sin(q * TAU) * 3, 40 + q * q * 10, flip);
    } else slice(45, 50, 1);
    if (f % 24 >= 8 && f % 24 < 14) sparkle(33, 19, [1, 2, 3, 3, 2, 1][f % 24 - 8]);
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
return meat_slicer_16bit;
},
function(){
const companion_robot_home_16bit = (() => {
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
    const white = ["#8c9cc0", "#b8c8e4", "#e4ecfc", "#ffffff"];
    const tilt = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const lean = tilt * 0.22;
    const bob = Math.round(Math.sin(ph * 2) * 1);
    const R = (x, y) => [34 + (x - 34) * Math.cos(lean) - (y - 40) * Math.sin(lean), 40 + bob + (x - 34) * Math.sin(lean) + (y - 40) * Math.cos(lean)];
    const inv = (x, y) => {
      const dx = x - 34, dy = y - 40 - bob;
      return [34 + dx * Math.cos(lean) + dy * Math.sin(lean), 40 - dx * Math.sin(lean) + dy * Math.cos(lean)];
    };
    // 頭の輪
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      shape(10, 0, 58, 22, (x, y) => {
        const p = inv(x, y), nx = (p[0] - 34) / 15, ny = (p[1] - 10) / 4.6, d = nx * nx + ny * ny;
        return d <= 1 && d >= 0.42 ? (ny < 0 ? "#b4f4ff" : glow > 0.5 ? "#40d0ff" : "#1c94e8") : null;
      });
    });
    if (glow > 0.6) { dot(14, 8, "#6ce0ff"); dot(54, 8, "#6ce0ff"); dot(16, 4, "#6ce0ff"); dot(52, 4, "#6ce0ff"); }
    // 胴体
    part(() => {
      ell(34, 59, 14, 2.4, ["#4a5474", "#7c8aaa", "#b8c6de"]);
    });
    part(() => {
      shape(10, 10, 58, 62, (x, y) => {
        const p = inv(x, y), lx = p[0], ly = p[1];
        const ry = ly < 40 ? 25 : 18.6, nx = (lx - 34) / (20 - (ly < 40 ? (40 - ly) * 0.09 : 0)), ny = (ly - 40) / ry, d = nx * nx + ny * ny;
        if (d > 1) return null;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
        return white[v > 0.72 ? 3 : v > 0.3 ? 2 : v > -0.05 ? 1 : 0];
      });
    });
    // 画面
    const screen = (rx, ry, c) => shape(10, 14, 58, 54, (x, y) => {
      const p = inv(x, y), nx = (p[0] - 34) / rx, ny = (p[1] - 31) / ry;
      return nx * nx * nx * nx + ny * ny * ny * ny <= 1 ? c : null;
    });
    screen(16, 12, "#46567a");
    screen(14.6, 10.6, "#141c3c");
    const blink = (f >= 20 && f < 23) || (f >= 42 && f < 44);
    for (const s of [-1, 1]) {
      const e = R(34 + s * 6.5, 30);
      if (blink) { const a = R(34 + s * 6.5 - 3, 30), b = R(34 + s * 6.5 + 3, 30); ln(a[0], a[1], b[0], b[1], "#60f0ff"); }
      else { ell(e[0], e[1], 3, 4.4, "#30d8ff"); ell(e[0], e[1] - 1, 2, 2.4, "#a0f8ff"); put(e[0] - 1, e[1] - 2, "#ffffff"); }
      const c = R(34 + s * 11, 36); rect(c[0] - 1, c[1], 3, 2, "#ff6a9a");
    }
    const m = R(34, 37);
    ln(m[0] - 2, m[1], m[0] - 1, m[1] + 1, "#60f0ff"); ln(m[0] - 1, m[1] + 1, m[0] + 1, m[1] + 1, "#60f0ff"); ln(m[0] + 1, m[1] + 1, m[0] + 2, m[1], "#60f0ff");
    const g1 = R(23, 24), g2 = R(27, 22);
    ln(g1[0], g1[1], g2[0], g2[1], "#5c70a8");
    const core = R(34, 51);
    ell(core[0], core[1], 3, 3, "#1c94e8"); put(core[0] - 1, core[1] - 1, "#c4f8ff");
    // 丸い手
    const wave = tilt * 9;
    part(() => { ell(12, 46 + bob, 5.6, 5.6, white); });
    part(() => { ell(56, 46 + bob - wave, 5.6, 5.6, white); });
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
return companion_robot_home_16bit;
},
function(){
const nail_dryer_16bit = (() => {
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
    const white = ["#98a8c8", "#c8d4ec", "#eef2fc", "#ffffff"];
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    // 本体アーチ
    const dome = (rx, ry, cy, c) => shape(34 - rx, cy - ry, 34 + rx, 53, (x, y) => {
      const nx = (x - 34) / rx, ny = Math.min(0, y - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "string") return c;
      const v = -0.5 * nx - 0.6 * ny + 0.5 * Math.sqrt(1 - d);
      return c[v > 0.75 ? 3 : v > 0.3 ? 2 : v > -0.1 ? 1 : 0];
    });
    part(() => { box(7, 50, 55, 10, white, 3); });
    part(() => { dome(27, 29, 37, white); });
    part(() => { dome(21, 21, 39, "#4a1c78"); });
    dome(19, 19, 39, "#6a28a8");
    dome(15, 14, 41, pulse > 0.33 ? "#8c3cd8" : "#7a32c0");
    dome(10, 8, 43, pulse > 0.66 ? "#c474ff" : "#a454ec");
    // 内側の灯
    for (const p of [[21, 29], [27, 23], [34, 21], [41, 23], [47, 29]]) {
      rect(p[0] - 1, p[1], 3, 2, "#f0d0ff");
      put(p[0], p[1], "#ffffff");
      if (pulse > 0.4) { dot(p[0], p[1] + 3, "#d8a0ff"); dot(p[0], p[1] + 5, "#b878f0"); }
    }
    // 台のボタン
    ell(11, 55, 2.4, 2.4, ["#1c94e8", "#40d0ff", "#b4f4ff"]);
    rect(52, 54, 7, 3, "#3a2458"); rect(53, 55, 1 + Math.floor(t * 5), 1, "#60f0a0");
    rect(12, 15, 4, 2, "#ffffff");
    // 手
    const skin = ["#c8785a", "#e89c78", "#f8bc94", "#ffd8b8"];
    const inY = Math.round(Math.max(0, f < 8 ? 1 - f / 8 : f >= 42 ? (f - 42) / 6 : 0) * 6);
    const fingers = [[24, 38, 2.6], [30, 33, 2.8], [37, 32, 2.8], [44, 36, 2.6]];
    part(() => {
      ell(34, 51 + inY * 0.5, 13, 7, skin);
      rect(27, 53 + inY, 15, 8 - inY, "#f8bc94");
    });
    for (const p of fingers) part(() => {
      seg(34 + (p[0] - 34) * 0.7, 50 + inY * 0.5, p[0], p[1] + inY, 3.2, p[2], "#f8bc94");
      ln(p[0] - 1, p[1] + 6 + inY, p[0] - 1, p[1] + 9 + inY, "#ffd8b8");
    });
    part(() => { seg(44, 53 + inY * 0.5, 52, 45 + inY, 3.6, 2.8, "#f8bc94"); });
    const nails = fingers.concat([[52, 45, 2.6]]);
    const set = f >= 24;
    for (const p of nails) {
      ell(p[0], p[1] + inY, 1.8, 2.6, set ? "#f0206c" : "#e8609c");
      put(p[0] - 1, p[1] - 1 + inY, set ? "#ffffff" : "#ffb0d0");
    }
    nails.forEach((p, i) => {
      const s = f - 24 - i * 3;
      if (s >= 0 && s < 6) sparkle(p[0] - 1, p[1] - 1 + inY, [1, 2, 3, 3, 2, 1][s]);
    });
    part(() => { box(22, 58, 25, 4, ["#98a8c8", "#eef2fc", "#ffffff"]); });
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
return nail_dryer_16bit;
}
]);
