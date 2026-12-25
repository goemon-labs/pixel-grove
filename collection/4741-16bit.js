window.pixelBatch("4741-16bit",[
function(){
const neck_fan_16bit = (() => {
  const P = 2, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const body = ["#4a7ca8", "#6ea8cc", "#98cce4", "#c4e8f4", "#ecfbff"];
  const bob = Math.round(Math.sin(ph));
  // U字の本体
  const path = bez([14, 30], [5, 68], [63, 68], [54, 30], 26);
  group(() => {
    curve(path.map(p => [p[0], p[1] + bob]), 6.6, 6.6, body);
  });
  for (let i = 2; i <= 24; i++) {
    const p = path[i];
    const nx = 34 - p[0], ny = 34 - p[1], l = Math.hypot(nx, ny) || 1;
    px(p[0] + nx / l * 3, p[1] + ny / l * 3 + bob, i % 2 ? body[1] : body[2]);
  }
  // 送風口
  for (const [x, s] of [[14, -1], [54, 1]]) {
    group(() => {
      ell(x, 29 + bob, 9, 9.5, body);
    });
    ell(x, 27.5 + bob, 6.5, 5.5, body[0]);
    ell(x, 27.5 + bob, 5.5, 4.5, "#243a5c");
    for (let k = 0; k < 3; k++) {
      const a = t * Math.PI * 2 * 4 + k * Math.PI * 2 / 3;
      line(x, 27.5 + bob, x + Math.cos(a) * 4.6, 27.5 + bob + Math.sin(a) * 3.6, body[3]);
    }
    ell(x, 27.5 + bob, 1.6, 1.4, body[4]);
    line(x - 5, 28 + bob, x + 5, 28 + bob, body[1]);
    // 灯
    const on = (f + (s > 0 ? 6 : 0)) % 12 < 7;
    px(x + s * 2, 36 + bob, on ? "#a6ff70" : "#2c6a3a");
    px(x + s * 2 + 1, 36 + bob, on ? "#e8ffc8" : "#2c6a3a");
    // 風
    for (let j = 0; j < 3; j++) {
      const u = (t * 3 + j / 3 + (s > 0 ? 0.15 : 0)) % 1;
      const y0 = 19 - u * 10;
      for (let k = 0; k < 7; k++) {
        const xx = x + (j - 1) * 5 + Math.round(Math.sin(k * 0.8 + j + (s > 0 ? 2 : 0)) * 1.3) + s * Math.round(u * 2);
        fx(xx, y0 - k * (j === 1 ? 1 : 0.7), k > 3 ? "#aedcf8" : "#5b95cc");
      }
    }
  }
  // 操作ボタン
  group(() => { ell(34, 57 + bob, 4, 2.6, C.white.slice(1)); }, "#3d6ea8");
  px(34, 57 + bob, "#3465c4");
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return neck_fan_16bit;
},
function(){
const fruit_punch_bowl_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const bowlHalf = y => 27 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 30) / 27, 2)));
  // 脚
  group(() => {
    ell(33, 61, 13, 3, C.sky.slice(1));
    rect(29, 53, 9, 8, C.sky.slice(1));
  });
  // 器
  group(() => {
    for (let y = 27; y <= 55; y++) {
      const w = bowlHalf(y);
      for (let x = Math.ceil(33 - w); x <= Math.floor(33 + w); x++) px(x, y, x < 33 - w + 3 ? "#e4f6ff" : x > 33 + w - 3 ? "#82bce8" : "#aedcf8");
    }
  });
  // 果汁
  for (let y = 31; y <= 52; y++) {
    const w = bowlHalf(y) - 3;
    for (let x = Math.ceil(33 - w); x <= Math.floor(33 + w); x++) {
      px(x, y, x < 33 - w * 0.6 ? "#f4485a" : x > 33 + w * 0.6 || y > 48 ? "#a81634" : "#d8283e");
    }
  }
  ell(33, 31, bowlHalf(31) - 3, 4, (x, y, nx, ny) => (ny < 0 ? "#f4485a" : "#ff6a70"));
  // 掬い杓子
  group(() => {
    seg(40, 36, 55, 9, 1.6, 1.6, C.gray.slice(2));
    seg(55, 9, 61, 11, 1.6, 1.4, C.gray.slice(2));
  });
  // 果物の角切り
  const fruit = [
    [16, 31, ["#d8a018", "#ffcb3d", "#fff09a"]], [26, 34, ["#3a8f45", "#8cd050", "#d4f490"]],
    [42, 32, ["#d0701c", "#ffa030", "#ffd890"]], [20, 43, ["#c4b490", "#f4ecd0", "#ffffff"]],
    [35, 45, ["#d8a018", "#ffcb3d", "#fff09a"]], [46, 41, ["#3a8f45", "#8cd050", "#d4f490"]],
    [30, 27, ["#c4b490", "#f4ecd0", "#ffffff"]]
  ];
  fruit.forEach(([x, y, c], i) => {
    const b = Math.round(Math.sin(ph * 2 + i * 1.7) * 1.6);
    const yy = y + b;
    group(() => {
      poly([[x - 4, yy - 1], [x, yy - 4], [x + 4, yy - 2], [x, yy + 1]], c[2]);
      poly([[x - 4, yy - 1], [x, yy + 1], [x, yy + 5], [x - 4, yy + 3]], c[1]);
      poly([[x, yy + 1], [x + 4, yy - 2], [x + 4, yy + 2], [x, yy + 5]], c[0]);
      rect(x - 3, yy - 1, 7, 4, (i2, j) => (i2 < x ? c[1] : c[0]));
      rect(x - 2, yy - 3, 5, 2, c[2]);
    }, "#6a0c24");
    if (i === 1 || i === 5) { px(x - 2, yy + 1, K); px(x + 2, yy + 1, K); px(x, yy - 1, "#ffffff"); }
  });
  // 泡
  for (let i = 0; i < 6; i++) {
    const u = (t * 2 + i / 6) % 1;
    const x = 14 + i * 7 + Math.round(Math.sin(u * 8 + i)), y = 49 - u * 17;
    fx(x, y, "#ffc0c8");
    if (i % 2) { fx(x + 1, y, "#ffffff"); fx(x, y - 1, "#ffc0c8"); }
  }
  // 縁とつや
  group(() => {
    for (let x = 5; x <= 61; x++) {
      const nx = (x - 33) / 28.5;
      const y = 30 + Math.round(4.5 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      rect(x, y - 1, 1, 2, x < 30 ? "#ffffff" : "#aedcf8");
    }
  }, "#3d6ea8");
  curve([[10, 39], [13, 45], [18, 50]], 1, 0.6, "#ffffff");
  px(21, 52, "#ffffff");
  group(() => { ell(61, 13, 2.4, 3.4, C.gray.slice(1)); });
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return fruit_punch_bowl_16bit;
},
function(){
const moss_terrarium_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const A = [34, 5], L = [8, 24], R = [60, 24], BL = [13, 52], BR = [55, 52], M = [24, 30], N2 = [44, 30];
  // ガラス面
  group(() => {
    poly([A, R, BR, BL, L], (x, y) => ((x + y) % 31 < 4 ? "#e4f6ff" : x > 46 ? "#a0d0e8" : "#c4e8f4"));
  });
  poly([A, M, N2], "#d8f4fc");
  // 土と苔の丘
  group(() => {
    poly([[14, 46], [54, 46], [53, 51], [15, 51]], (x, y) => ((x * 5 + y * 3) % 7 < 2 ? C.wood[2] : C.wood[1]));
    for (let x = 12; x <= 56; x++) {
      const y = 47 - Math.max(0, 1 - Math.pow((x - 28) / 18, 2)) * 13 - Math.max(0, 1 - Math.pow((x - 46) / 11, 2)) * 7;
      for (let j = Math.round(y); j <= 47; j++) {
        if (x < 13 || x > 55) continue;
        const h = (x * 11 + j * 7) % 13;
        px(x, j, j < y + 2 ? (h < 6 ? "#a6e070" : "#62b84e") : h < 3 ? "#62b84e" : h > 9 ? "#23653a" : "#3a8f45");
      }
    }
  });
  // 草
  for (const [x, y, l, k] of [[22, 37, 13, 0], [26, 35, 17, 1], [30, 36, 11, 2], [45, 41, 12, 3], [49, 42, 8, 4]]) {
    const s = Math.sin(ph + k * 0.9) * 3;
    group(() => {
      curve([[x, y], [x + s * 0.3, y - l * 0.6], [x + s + (k % 2 ? 3 : -3), y - l]], 1.3, 0.6, C.green.slice(2));
    }, "#163f2c");
  }
  // 白石
  group(() => { ell(39, 45, 5, 3.6, C.white); });
  group(() => { ell(46, 47, 3, 2.4, C.white); });
  group(() => { ell(19, 46, 3.4, 2.6, C.cream.slice(1)); });
  // 小さなきのこ
  group(() => { rect(34, 36, 3, 6, C.cream.slice(2)); ell(35, 36, 4, 2.6, C.red); });
  px(34, 35, "#ffffff"); px(37, 36, "#ffffff");
  // 黒枠
  group(() => {
    const E = [[A, L], [A, R], [L, BL], [R, BR], [BL, BR], [A, M], [A, N2], [L, M], [R, N2], [M, N2]];
    for (const [p, q] of E.slice(0, 7)) seg(p[0], p[1], q[0], q[1], 1.3, 1.3, C.black.slice(2));
    line(L[0], L[1], M[0], M[1], C.black[2]); line(R[0], R[1], N2[0], N2[1], C.black[2]);
    seg(M[0], M[1], BL[0], BL[1], 0.6, 0.6, C.black.slice(2));
    seg(N2[0], N2[1], BR[0], BR[1], 0.6, 0.6, C.black.slice(2));
    line(M[0], M[1], N2[0], N2[1], C.black[2]);
  });
  group(() => {
    poly([[11, 51], [57, 51], [54, 59], [14, 59]], C.black);
  });
  rect(14, 53, 40, 1, C.black[4]);
  rect(29, 55, 10, 2, C.gold[2]);
  ell(34, 5, 2.5, 2.5, C.gold);
  // 水滴
  for (const [x0, y0, x1, y1, o] of [[14, 24, 17, 46, 0], [52, 22, 49, 40, 0.5]]) {
    const u = (t + o) % 1;
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u * u;
    fx(x, y - 2, "#ffffff"); fx(x, y - 1, "#aedcf8"); fx(x, y, "#4f93e6"); fx(x + 1, y, "#4f93e6"); fx(x, y + 1, "#2a3f98");
    for (let k = 3; k < 7; k += 2) if (u > 0.2) fx(x, y - k, "#ffffff");
  }
  fxLine(12, 27, 18, 27, "#ffffff"); fxLine(29, 11, 20, 18, "#ffffff");
  if (f % 24 < 8) spark(52, 19, 2, "#aedcf8");
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return moss_terrarium_16bit;
},
function(){
const fencing_mask_16bit = (() => {
  const P = 1, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const hit = t >= 0.4 && t < 0.72;
  const shake = t >= 0.4 && t < 0.5 ? (f % 2 ? 1 : 0) : 0;
  const cx = 28 - shake;
  // 首覆い
  group(() => {
    poly([[cx - 15, 40], [cx + 15, 40], [cx + 19, 54], [cx + 8, 62], [cx - 8, 62], [cx - 19, 54]], C.white.slice(1));
  });
  line(cx - 14, 52, cx, 58, C.white[1]); line(cx + 14, 52, cx, 58, C.white[1]);
  line(cx, 46, cx, 61, C.white[2]);
  // 外枠
  group(() => {
    ell(cx, 28, 21, 23, C.gray);
  });
  // 網面
  group(() => {
    ell(cx, 29, 16.5, 19.5, (x, y, nx, ny) => {
      const light = -0.5 * nx - 0.55 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const mesh = ((x - cx + 40 + Math.round(ny * ny * 2)) % 3 === 0) || ((y + Math.round(nx * nx * 3)) % 3 === 0);
      if (mesh) return pick(["#585874", "#7d8098", "#a7abc0", "#d2d6e4", "#ffffff"], light);
      return pick(["#120c1c", "#221a30", "#362c48", "#504664"], light);
    });
  });
  // 中央の補強とつまみ
  group(() => { seg(cx, 8, cx, 16, 2.2, 2, C.gray.slice(1)); });
  group(() => {
    ell(cx - 19, 31, 3.4, 4.5, C.gray);
    ell(cx + 19, 31, 3.4, 4.5, C.gray.slice(0, 4));
  });
  group(() => { rect(cx - 14, 46, 29, 4, C.blue.slice(1)); });
  rect(cx - 3, 47, 7, 2, "#ffffff"); px(cx, 47, C.red[2]); px(cx, 48, C.red[2]);
  // 判定灯
  group(() => {
    rect(47, 8, 15, 10, C.black.slice(1));
    rect(52, 18, 5, 4, C.black.slice(1));
  });
  ell(54, 12.5, 4.6, 3.2, hit ? ["#2c9a44", "#54e05c", "#a8ff8c", "#e8ffd8"] : ["#0e2a1a", "#1c4428", "#2c5c36", "#4a7a52"]);
  if (hit) {
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) {
      const r = f % 4 < 2 ? 0 : 1;
      fxLine(54 + dx * (8 + r), 13 + dy * 7, 54 + dx * (9 + r), 13 + dy * (8), "#54e05c");
    }
  }
  // 剣
  let u;
  if (t < 0.4) u = Math.pow(t / 0.4, 2);
  else if (t < 0.55) u = 1;
  else u = Math.max(0, 1 - (t - 0.55) / 0.3);
  const tx = 52 - u * 13, ty = 39 - u * 6;
  group(() => {
    seg(tx, ty, tx + 9, ty + 9, 0.8, 1.2, C.white.slice(1));
    ell(tx, ty, 1.6, 1.6, C.gold);
    ell(tx + 9.5, ty + 9.5, 3, 3, C.gold);
    seg(tx + 10, ty + 10, tx + 12, ty + 14, 1.6, 1.6, C.black.slice(2));
  });
  if (hit && t < 0.58) spark(tx - 1, ty - 1, f % 4 < 2 ? 4 : 3, "#ffd83c");
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return fencing_mask_16bit;
},
function(){
const saiga_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const coat = ["#7a4a30", "#a46c42", "#c89058", "#e4b474", "#f6d49c"];
  const p = ph * 2;
  const bob = Math.round(Math.sin(p * 1) * 1.4);
  const leg = (hx, hy, off, far) => {
    const a = p + off;
    const fx0 = hx + Math.sin(a) * 8, fy = 59 - Math.max(0, Math.cos(a)) * 7;
    const kx = (hx + fx0) / 2 + (hx < 30 ? -2 : 2), ky = (hy + fy) / 2;
    const ramp = far ? coat.slice(0, 3) : coat.slice(1);
    group(() => {
      seg(hx, hy, kx, ky, 3, 1.8, ramp);
      seg(kx, ky, fx0, fy, 1.7, 1.3, ramp);
      rect(Math.round(fx0) - 1, Math.round(fy), 4, 3, C.black[2]);
    });
  };
  leg(18, 41 + bob, 1.2, true);
  leg(36, 42 + bob, 3.9, true);
  group(() => {
    ell(8.5, 31 + bob, 3.6, 4.4, C.cream.slice(1));
    ell(25, 36 + bob, 17, 11, coat);
    seg(35, 34 + bob, 42, 24 + bob, 8, 6, coat);
  });
  ell(26, 42 + bob, 11, 4.5, (x, y, nx, ny) => (ny < -0.2 ? coat[4] : C.cream[3]));
  ell(11, 34 + bob, 3.5, 5, C.cream[3]);
  leg(15, 41 + bob, 0, false);
  leg(33, 42 + bob, 2.7, false);
  // 角
  const amber = ["#8a4a0c", "#c87814", "#f0a828", "#ffd060", "#fff0a8"];
  const horn = (x, far) => {
    group(() => {
      curve([[x, 17 + bob], [x - 1, 12 + bob], [x - 3, 8 + bob], [x - 2, 4 + bob]], 2.3, 0.9, far ? amber.slice(0, 3) : amber.slice(1));
    });
    if (!far) for (const y of [9, 12, 15]) line(x - (y < 11 ? 4 : 2), y + bob, x - (y < 11 ? 1 : -1), y + bob, amber[0]);
  };
  horn(49, true);
  horn(42, false);
  // 頭と垂れた大きな鼻
  const puff = 0.5 - 0.5 * Math.cos(ph * 4);
  group(() => {
    ell(45, 23 + bob, 9.5, 8.5, coat);
  });
  group(() => {
    seg(48, 23 + bob, 55, 29 + bob, 5.5, 5 + puff, coat.slice(1));
    ell(55.5, 33 + bob, 5.6 + puff * 1.2, 6 + puff * 0.8, coat.slice(1));
  });
  for (const k of [0, 3, 6]) line(50 + k * 0.6, 23 + k + bob, 55 + k * 0.5, 22 + k + bob, coat[2]);
  ell(54, 36.5 + bob, 1.6, 1.8 + puff * 0.6, "#4a2418");
  ell(58.5, 35.5 + bob, 1.1, 1.6, "#4a2418");
  line(48, 33 + bob, 50, 35 + bob, coat[0]);
  group(() => { seg(39, 19 + bob, 32, 15 + bob, 2.6, 1, coat.slice(1)); });
  line(38, 18 + bob, 34, 16 + bob, C.pink[2]);
  ell(47, 21 + bob, 2.6, 2.4, "#fff0cc");
  rect(46, 20 + bob, 3, 3, K); px(46, 20 + bob, "#ffffff");
  // 土煙
  for (let i = 0; i < 5; i++) {
    const u = (t * 3 + i / 5) % 1;
    const x = 18 - u * 14, y = 61 - u * 4 - (i % 2) * 2;
    fx(x, y, C.sand[1]); fx(x + 1, y, C.sand[3]);
    if (u < 0.5) { fx(x, y - 1, C.sand[3]); fx(x + 1, y - 1, C.sand[4]); }
  }
  for (let i = 0; i < 2; i++) {
    const u = (t * 2 + i / 2) % 1;
    fxLine(3 + (1 - u) * 6, 22 + i * 7, 9 + (1 - u) * 6, 22 + i * 7, "#aedcf8");
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return saiga_16bit;
},
function(){
const kicho_screen_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  // 柱
  group(() => {
    cyl(31, 8, 6, 50, C.black.slice(1));
  });
  // 台
  group(() => {
    poly([[14, 56], [54, 56], [58, 62], [10, 62]], C.black.slice(1));
  });
  line(15, 57, 53, 57, C.black[4]); line(11, 61, 57, 61, C.gold[2]);
  // 帳（五枚の薄絹）
  const silk = [
    ["#a8688c", "#d494ac", "#f4bcc8", "#ffe0e2"],
    ["#b89a70", "#e0c894", "#fae8b8", "#fffbe4"]
  ];
  for (let p = 0; p < 5; p++) {
    group(() => {
      const c = silk[p % 2 ? 1 : 0];
      for (let y = 13; y <= 56; y++) {
        const u = (y - 13) / 43;
        const sway = Math.sin(ph - u * 2.4 - p * 0.55) * 3.4 * u * u;
        const belly = 1.2 * Math.sin(u * Math.PI) * Math.max(0, Math.sin(ph - p * 0.55));
        const x0 = Math.round(9 + p * 10 + sway - belly), x1 = Math.round(9 + p * 10 + 9 + sway + belly);
        const hem = 53 + Math.round(Math.sin(ph - p * 1.1) * 2) + 2;
        if (y > hem) continue;
        for (let x = x0; x <= x1; x++) {
          const v = Math.sin((x - x0) / (x1 - x0 + 1) * Math.PI * 2 + u * 2 + ph);
          let col = v > 0.55 ? c[3] : v > -0.2 ? c[2] : v > -0.75 ? c[1] : c[0];
          if (y > hem - 9 && y < hem - 2 && (x - x0 + y) % 6 === 0) col = c[0];
          if (y >= hem - 1) col = y === hem ? C.teal[1] : C.teal[3];
          px(x, y, col);
        }
      }
    }, "#5a2a48");
    // 赤い飾り紐
    const sw = u => Math.sin(ph - u * 2.4 - p * 0.55) * 3.4 * u * u;
    for (let y = 13; y <= 42; y++) {
      const u = (y - 13) / 43;
      const x = Math.round(13 + p * 10 + sw(u) + Math.sin(ph * 2 - u * 6 + p) * u * 2);
      const tip = y > 40;
      px(x, y, C.red[3]); px(x + 1, y, tip ? C.red[2] : C.red[1]);
      if (tip) px(x + (y - 40 > 1 ? 2 : -1), y, C.red[2]);
      if (y === 26 || y === 27) { px(x, y, C.gold[3]); px(x + 1, y, C.gold[1]); }
    }
    for (const [dx, y] of [[2, 34], [6, 45], [3, 22]]) {
      const yy = y + (p % 2) * 3, u = (yy - 13) / 43, x = Math.round(9 + p * 10 + dx + sw(u));
      const c = p % 2 ? "#3a8f45" : "#ffffff";
      px(x, yy - 1, c); px(x - 1, yy, c); px(x + 1, yy, c); px(x, yy + 1, c); px(x, yy, C.gold[3]);
    }
  }
  // 横木
  group(() => {
    rect(5, 9, 58, 5, (x, y) => (y === 9 ? C.black[4] : y === 13 ? C.black[0] : C.black[2]));
  });
  group(() => {
    for (const x of [5, 58]) rect(x, 8, 5, 7, C.gold.slice(1));
    ell(34, 7, 3.6, 3, C.gold);
  });
  for (let x = 14; x < 56; x += 10) { px(x, 11, C.gold[3]); px(x + 1, 11, C.gold[2]); }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return kicho_screen_16bit;
},
function(){
const mist_cooler_16bit = (() => {
  const P = 3, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  // 台座と柱
  group(() => { ell(33, 59, 14, 4, C.gray); });
  group(() => { rect(28, 53, 11, 6, C.gray.slice(1)); });
  group(() => { cyl(30, 17, 7, 38, C.gray.concat("#ffffff")); });
  rect(30, 45, 7, 2, C.blue[3]); rect(30, 49, 7, 1, C.blue[2]);
  px(33, 41, f % 16 < 8 ? "#a6ff70" : "#2c6a3a");
  // 輪
  group(() => {
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2;
      const x = 33 + Math.cos(a) * 15, y = 17 + Math.sin(a) * 5;
      ell(x, y, 2.2, 2.2, C.gray.slice(1).concat("#ffffff"));
    }
    seg(19, 17, 47, 17, 1, 1, C.gray.slice(1));
    ell(33, 16, 5, 4, C.gray.slice(1).concat("#ffffff"));
  });
  // 噴出口
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.3;
    px(33 + Math.cos(a) * 15, 17 + Math.sin(a) * 5 + 1, C.blue[1]);
  }
  // 小さな虹
  const rain = ["#ff6a70", "#ffa030", "#ffe03c", "#62d06a", "#48acec", "#9a6ce0"];
  const grow = 0.75 + 0.25 * Math.sin(ph);
  rain.forEach((c, k) => {
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      if (u > grow) break;
      const a = Math.PI * (1 + u);
      fx(47 + Math.cos(a) * (15 - k), 49 + Math.sin(a) * (15 - k), c);
    }
  });
  // 霧
  for (let i = 0; i < 28; i++) {
    const u = (t * 2 + i * 0.137) % 1;
    const s = i % 2 ? 1 : -1;
    const x = 33 + s * (13 + u * (8 + (i % 5) * 2.4));
    const y = 19 + u * (6 + (i % 7) * 4) - Math.sin(u * Math.PI) * 5;
    const r = 0.6 + u * 2.6;
    const col = i % 3 ? "#e4f6ff" : "#aedcf8";
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        if (u > 0.55 && (dx + dy + 8) % 2) continue;
        fx(x + dx, y + dy, dy < 0 && dx <= 0 ? "#ffffff" : col);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 3 + i / 6) % 1;
    const x = 33 + (i - 2.5) * (3 + u * 3), y = 13 - u * 8 + u * u * 4;
    fx(x, y, "#82bce8"); fx(x, y - 1, "#ffffff");
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return mist_cooler_16bit;
},
function(){
const ginkgo_avenue_16bit = (() => {
  const P = 0, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const yl = ["#8a5a0c", "#c48a10", "#eab81c", "#ffda38", "#fff184"];
  // 空と地面
  group(() => {
    rect(5, 5, 58, 30, (x, y) => (y < 14 ? "#5b95cc" : y < 21 ? "#82bce8" : y < 28 ? "#aedcf8" : "#e4f6ff"));
    rect(5, 33, 58, 30, (x, y) => ((x * 7 + y * 11) % 13 < 3 ? yl[3] : (x * 5 + y * 3) % 11 < 3 ? yl[1] : yl[2]));
  });
  ell(34, 13, 7, 3, C.white.slice(2)); ell(39, 12, 4, 3, C.white.slice(2));
  // 道
  poly([[32, 32], [36, 32], [56, 62], [12, 62]], (x, y) => ((x * 13 + y * 7) % 17 < 2 ? yl[2] : (x + y * 2) % 9 === 0 ? "#8f8a9c" : y < 40 ? "#c8c0c8" : "#aaa2b2"));
  line(31, 32, 11, 62, "#e8dcc4"); line(36, 32, 57, 62, "#e8dcc4");
  for (const [y, h] of [[36, 2], [41, 3], [48, 4], [56, 5]]) rect(34, y, 1, h, "#fffaec");
  // 並木（奥から手前へ）
  const trees = [[28, 33, 3.4], [23, 36, 5], [17, 43, 7.5], [8, 53, 11]];
  for (const side of [-1, 1]) {
    trees.forEach(([x, y, r], k) => {
      const cx = side < 0 ? x : 68 - x;
      const sw = Math.round(Math.sin(ph + k + side) * (k > 1 ? 0.8 : 0));
      const clip = (i, j, c) => (i < 5 || i > 62 || j < 5 ? null : c);
      group(() => {
        rect(Math.round(cx - r * 0.18), Math.round(y - r * 0.9), Math.max(1, Math.round(r * 0.36)), Math.round(r * 1.1) + 1, (i, j) => clip(i, j, i < cx ? C.wood[1] : C.wood[0]));
        const cy = y - r * 2.1;
        for (const [dx, dy, s] of [[0, -0.7, 0.8], [-0.45, 0.2, 0.75], [0.45, 0.25, 0.75], [0, 0.45, 0.85]]) {
          ell(cx + dx * r + sw, cy + dy * r, r * s, r * s * 1.05, (i, j, nx, ny) => {
            const h = (i * 17 + j * 31 + (i * j) % 5) % 11;
            const v = 0.62 - 0.3 * nx - 0.42 * ny + (h < 2 ? 0.25 : h > 8 ? -0.22 : 0);
            return clip(i, j, pick(yl, v));
          });
        }
      }, "#6a3c10");
    });
  }
  // 舞い落ちる扇形の葉
  for (let i = 0; i < 14; i++) {
    const u = (t + i * 0.618) % 1;
    const x = 9 + (i * 37) % 48 + Math.round(Math.sin(ph * 2 + i * 2) * 3);
    const y = 8 + u * 51;
    const flip = (Math.floor(t * 8 + i) % 2);
    const c = i % 3 ? yl[3] : yl[4];
    if (flip) {
      fx(x - 1, y - 1, c); fx(x, y - 1, c); fx(x + 1, y - 1, c); fx(x, y, yl[2]); fx(x - 1, y, c); fx(x + 1, y, yl[2]); fx(x, y + 1, "#8a5a0c");
    } else {
      fx(x - 1, y - 1, c); fx(x - 1, y, c); fx(x, y, yl[2]); fx(x - 1, y + 1, c); fx(x, y - 1, yl[3]); fx(x + 1, y, "#8a5a0c");
    }
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return ginkgo_avenue_16bit;
},
function(){
const oxbow_lake_16bit = (() => {
  const P = 2, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const grass = ["#2c6a34", "#439040", "#66b448", "#8ccc58", "#b8e474"];
  const top = [[18, 9], [50, 9], [62, 20], [62, 42], [50, 53], [18, 53], [6, 42], [6, 20]];
  // 土の断面
  group(() => {
    poly([[6, 42], [18, 53], [50, 53], [62, 42], [62, 50], [50, 61], [18, 61], [6, 50]], (x, y) => ((x * 3 + y * 7) % 11 < 2 ? C.wood[3] : x > 48 ? C.wood[0] : y > 57 ? C.wood[1] : C.wood[2]));
  });
  group(() => {
    poly(top, (x, y) => {
      const h = (x * 13 + y * 29) % 19;
      const v = 0.75 - (x - 6) / 140 - (y - 9) / 130;
      return h < 2 ? pick(grass, v - 0.25) : h > 16 ? pick(grass, v + 0.2) : pick(grass, v);
    });
  });
  // 蛇行する川
  const river = bez([7, 45], [16, 33], [27, 59], [37, 46], 14).concat(bez([37, 46], [46, 34], [48, 52], [61, 37], 14).slice(1));
  curve(river, 4.4, 4.4, C.sand[3]);
  curve(river, 2.9, 2.9, "#3888d8");
  // 三日月湖
  const lake = [];
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI * (0.86 + 1.28 * i / 22);
    lake.push([33 + Math.cos(a) * 18, 34 + Math.sin(a) * 18]);
  }
  const wid = (k, ex) => {
    for (let i = 0; i < 22; i++) {
      const r0 = 1.2 + 3.6 * Math.sin(Math.PI * i / 22), r1 = 1.2 + 3.6 * Math.sin(Math.PI * (i + 1) / 22);
      seg(lake[i][0], lake[i][1], lake[i + 1][0], lake[i + 1][1], r0 + ex, r1 + ex, k);
    }
  };
  wid(C.sand[3], 1.5);
  wid("#2866b8", 0);
  wid((x, y) => (y < 22 ? "#58a8ec" : "#3888d8"), -1.1);
  // 水面に映る雲
  const cx = 33 + Math.round(Math.sin(ph) * 6);
  for (const [dx, dy, r] of [[0, 0, 3], [4, 0, 2.2], [-4, 1, 2]]) {
    ell(cx + dx, 17 + dy, r + 0.6, r * 0.7, (x, y) => {
      const d = Math.hypot(x - 33, y - 34);
      return d > 15 && d < 21 ? (y > 17 + dy ? "#aedcf8" : "#ffffff") : null;
    });
  }
  // 川の流れの光
  for (let i = 0; i < 6; i++) {
    const u = (t + i / 6) % 1;
    const k = u * (river.length - 1), j = Math.floor(k), m = k - j;
    const a = river[j], b = river[Math.min(river.length - 1, j + 1)];
    const x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m;
    if (x > 8 && x < 60) { fx(x, y, "#ffffff"); fx(x - 1, y, "#aedcf8"); }
  }
  // 木立
  for (const [x, y] of [[30, 30], [35, 33], [40, 29], [13, 49], [55, 27], [11, 17], [54, 15], [46, 58 - 10]]) {
    group(() => {
      rect(x, y + 1, 1, 3, C.wood[1]);
      ell(x, y - 1, 3, 3.2, C.green);
    }, "#163f2c");
  }
  group(() => { rect(22, 36, 6, 4, C.cream.slice(2)); poly([[20, 36], [25, 31], [30, 36]], C.red.slice(1)); });
  px(24, 38, C.wood[0]); px(24, 39, C.wood[0]);
  if (f % 24 < 10) spark(20, 24, f % 24 < 5 ? 2 : 1, "#aedcf8");
  if ((f + 12) % 24 < 10) spark(48, 25, 1, "#aedcf8");
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return oxbow_lake_16bit;
},
function(){
const kazoo_16bit = (() => {
  const P = 3, S = 68 + P * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let g = base;
  const K = "#251728";
  const C = {
    red: ["#7a1426", "#a81e2e", "#d4323a", "#ee5146", "#ff8a6a"],
    orange: ["#8c3a14", "#bd5a18", "#e87d1e", "#ffa030", "#ffc860"],
    gold: ["#8a5412", "#b87a18", "#e2a526", "#ffcb3d", "#fff09a"],
    green: ["#163f2c", "#23653a", "#3a8f45", "#62b84e", "#a6e070"],
    teal: ["#11454d", "#1b6b6c", "#2b968a", "#55c2a8", "#a2e8cc"],
    blue: ["#1c2466", "#2a3f98", "#3465c4", "#4f93e6", "#92c8ff"],
    indigo: ["#121437", "#1d2257", "#2b347c", "#3f4ea3", "#6877c8"],
    sky: ["#3d6ea8", "#5b95cc", "#82bce8", "#aedcf8", "#e4f6ff"],
    wood: ["#4a2418", "#75401f", "#a5602a", "#cf8840", "#efb468"],
    sand: ["#8a5c3c", "#b07e50", "#d2a46a", "#eac68a", "#fae4b0"],
    skin: ["#a85a48", "#d08064", "#eea882", "#ffc9a0", "#ffe4c6"],
    pink: ["#99465e", "#c86478", "#ec8b98", "#ffb2b8", "#ffd8d6"],
    white: ["#8f93b4", "#b6bcd6", "#d8def0", "#f2f4fc", "#ffffff"],
    cream: ["#b08c70", "#d4b494", "#ecd6b4", "#fcecd0", "#fffaec"],
    gray: ["#3a3850", "#585874", "#7d8098", "#a7abc0", "#d2d6e4"],
    black: ["#120c1c", "#221a30", "#362c48", "#504664", "#766c8c"]
  };
  function pick(r, v) {
    if (typeof r === "string") return r;
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(-P, Math.floor(x0)), xb = Math.min(S - 1 - P, Math.ceil(x1));
    const ya = Math.max(-P, Math.floor(y0)), yb = Math.min(S - 1 - P, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[(y + P) * S + x + P] = c;
      }
    }
  }
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, r) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof r === "function") return r(x, y, nx, ny);
      return pick(r, 0.12 - 0.4 * nx - 0.5 * ny + 0.62 * Math.sqrt(1 - d));
    });
  }
  // 多角形（色・関数・階調のいずれか。階調は左上が明るい）
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const yy = y + 0.01, xx = x + 0.01;
        if ((yi > yy) !== (yj > yy) && xx < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "function") return c(x, y);
      return pick(c, 1.02 - 0.5 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1));
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (typeof c === "function") return c(i, j);
      return pick(c, 1.02 - 0.5 * (i - x) / w - 0.55 * (j - y) / h);
    });
  }
  // 縦向き円柱の陰影
  function cyl(x, y, w, h, r) {
    shape(x, y, x + w - 1, y + h - 1, i => pick(r, 1 - Math.abs((i - x + 0.5) / w - 0.32) * 1.4));
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof c === "function") return c(x, y, t);
      return pick(c, 0.56 - (0.5 * ex + 0.65 * ey) / (r + 0.3) * 0.62);
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 内側の輪郭線つきで重ねる
  function group(fn, oc) {
    layer.fill("");
    g = layer;
    fn();
    g = base;
    const o = oc || K;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) continue;
        if (base[i] && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S]))) base[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭処理の後に載せる効果用ピクセル
  function fx(x, y, c) { post.push([Math.round(x) + P, Math.round(y) + P, c]); }
  function fxLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  const rgb = {};
  function flush() {
    const d = img.data;
    d.fill(0);
    const put = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (base[i]) put(i, base[i]);
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const scene = function (f, t, ph) {
  const red = ["#6a0c20", "#9c1a2c", "#cc2c36", "#ec4a42", "#ff7a62", "#ffc0ac"];
  const bob = Math.round(Math.sin(ph * 2));
  // 舟形の筒
  group(() => {
    for (let x = 6; x <= 58; x++) {
      const u = (x - 6) / 52;
      const cy = 45 - u * 7 + bob;
      const h = 4.5 + 5 * Math.sin(Math.min(1, u * 1.05) * Math.PI);
      for (let y = Math.round(cy - h * 0.8); y <= Math.round(cy + h); y++) {
        const v = (y - (cy - h * 0.8)) / (h * 1.8);
        px(x, y, v < 0.12 ? red[3] : v < 0.26 ? red[5] : v < 0.4 ? red[4] : v < 0.62 ? red[3] : v < 0.78 ? red[2] : v < 0.9 ? red[1] : red[0]);
      }
    }
  });
  // 吹き口と先端
  group(() => { ell(8, 45 + bob, 3.6, 5.6, red.slice(1)); });
  ell(7.5, 45 + bob, 1.8, 3.6, "#2a0610");
  group(() => { ell(58, 38 + bob, 3, 5.4, C.gold); });
  ell(58.5, 38 + bob, 1.2, 3.2, "#2a0610");
  // 金の帯
  for (const x of [17, 49]) {
    const u = (x - 6) / 52, cy = 45 - u * 7 + bob, h = 4.5 + 5 * Math.sin(u * 1.05 * Math.PI);
    rect(x, Math.round(cy - h * 0.8), 2, Math.round(h * 1.8), (i, j) => (j < cy - h * 0.3 ? C.gold[4] : j < cy + h * 0.4 ? C.gold[3] : C.gold[1]));
  }
  // 響き膜の蓋
  const buzz = f % 2;
  group(() => {
    cyl(26, 27 + bob, 17, 9, C.gray.concat("#ffffff"));
    ell(34, 35 + bob, 8.5, 3, C.gray.slice(0, 4));
  });
  group(() => { ell(34, 27 + bob, 10, 4.6, C.gold); });
  ell(34, 27 + bob, 7, 3, "#8a5412");
  ell(34, 27 + bob - buzz * 0.8, 6, 2.4, C.cream.slice(1));
  line(30, 27 + bob - buzz, 33, 26 + bob - buzz, "#ffffff");
  px(37, 27 + bob + buzz, C.cream[0]);
  // 振動線
  if (f % 4 < 2) {
    fxLine(20, 24, 22, 27, "#ffa030"); fxLine(48, 24, 46, 27, "#ffa030"); fxLine(34, 17, 34, 20, "#ffa030");
  } else {
    fxLine(19, 29, 22, 30, "#ffcb3d"); fxLine(49, 29, 46, 30, "#ffcb3d"); fxLine(27, 19, 29, 21, "#ffcb3d"); fxLine(41, 19, 39, 21, "#ffcb3d");
  }
  // 跳ね出る音符
  const cols = ["#8244b4", "#2b968a", "#d4323a"];
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i / 3) % 1;
    const x = Math.round(49 - i * 2 + u * 4 + Math.sin(u * 6 + i) * 2 - (i === 2 ? 38 : 0) - (i === 2 ? u * 12 : 0));
    const y = Math.round(29 - Math.sin(u * Math.PI * 0.6) * 19);
    const c = cols[i];
    group(() => {
      ell(x, y, 2.6, 2.1, c);
      rect(x + 2, y - 8, 1, 9, c);
      if (i === 1) { ell(x + 7, y - 1, 2.6, 2.1, c); rect(x + 9, y - 9, 1, 9, c); seg(x + 2, y - 8, x + 9, y - 9, 1, 1, c); }
      else { seg(x + 3, y - 8, x + 6, y - 4, 1, 0.7, c); }
    });
    px(x - 1, y - 1, "#ffffff");
  }
};
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    g = base;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return kazoo_16bit;
}
]);
