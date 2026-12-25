window.pixelBatch("4731-16bit",[
function(){
const stroopwafel_16bit = (() => {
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
  // 湯気
  for (let i = 0; i < 3; i++) {
    const x = 21 + i * 12;
    for (let k = 0; k < 14; k++) {
      const u = (k / 14 + t * 2 + i * 0.33) % 1;
      const y = 21 - u * 17;
      const sx = x + Math.round(Math.sin(u * 7 - ph + i) * 2);
      fx(sx, y, u > 0.65 ? "#b6bcd6" : "#d8def0");
      if (u < 0.55) fx(sx + 1, y, "#ffffff");
    }
  }
  // カップ
  group(() => {
    for (let a = -1.5; a <= 1.5; a += 0.1) ell(49 + Math.cos(a) * 9, 46 + Math.sin(a) * 9, 2.4, 2.4, C.teal);
  });
  group(() => {
    poly([[13, 32], [51, 32], [48, 54], [42, 61], [22, 61], [16, 54]], (x) => pick(C.teal, 1.05 - Math.abs((x - 13) / 38 - 0.28) * 1.3));
    ell(32, 32, 19, 5, C.teal[3]);
  });
  ell(32, 33, 16, 3.5, "#5a2a14");
  rect(15, 46, 34, 2, (x) => (x < 30 ? "#fffaec" : "#d4b494"));
  rect(17, 36, 2, 9, C.teal[4]);
  // ワッフル二枚と蜜
  const waffle = (cy) => {
    group(() => {
      ell(31, cy + 3, 22, 7, C.orange[0]);
      ell(31, cy, 22, 7, (x, y, nx, ny) => {
        if (nx * nx + ny * ny > 0.76) return ny < 0 ? C.sand[4] : C.sand[2];
        const a = ((x + (y - cy) * 2 + 100) % 6), b = ((x - (y - cy) * 2 + 100) % 6);
        if (a === 0 || b === 0) return "#a5602a";
        return nx + ny < -0.3 ? "#ffd27a" : "#e8a448";
      });
    });
  };
  waffle(28);
  group(() => {
    ell(31, 27.5, 21, 6, "#e87d1e");
    const stretch = 0.5 - 0.5 * Math.cos(ph);
    for (const [x, base2, amp] of [[15, 30, 7], [42, 32, 13], [28, 33, 4]]) {
      const l = base2 + amp * stretch;
      seg(x, 29, x, l, 1.4, 1, C.orange.slice(1));
      ell(x, l + 1, 1.8, 2.2, C.orange.slice(1));
    }
  });
  px(16, 30, "#fff09a"); px(41, 33, "#fff09a");
  waffle(22);
  px(17, 19, "#ffffff"); px(18, 18, "#ffffff"); px(19, 18, "#fff0ae");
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
return stroopwafel_16bit;
},
function(){
const naked_mole_rat_16bit = (() => {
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
  const skin = ["#8a3e54", "#b8606e", "#dc868c", "#f4a8a4", "#ffc8be", "#ffe2d8"];
  const dig = Math.sin(ph * 4);
  const tw = f % 12 < 6 ? 0 : 1;
  group(() => {
    curve(bez([14, 42], [6, 40], [4, 32], [9, 27 + Math.sin(ph * 2)], 8), 2.2, 1, skin.slice(1));
    seg(19, 46, 16, 54, 4, 2.6, skin.slice(0, 4));
  });
  group(() => {
    ell(27, 39, 18, 13, skin);
    ell(38, 38, 12, 12, skin);
  });
  for (const [x, y, l] of [[19, 31, 9], [24, 29, 11], [31, 28, 9], [15, 36, 7]]) {
    for (let k = 0; k < l; k++) px(x + Math.round(Math.sin(k / (l - 1) * Math.PI) * 2), y + k, skin[1]);
  }
  // 頭
  group(() => {
    ell(46, 34, 12, 11, skin);
    ell(55, 37 - tw * 0.5, 7, 6, skin.slice(1));
  });
  group(() => { ell(41, 24, 3, 3, skin.slice(1)); });
  px(41, 24, skin[0]);
  if (f % 48 > 44) line(47, 31, 50, 31, K);
  else { ell(48.5, 31, 1.8, 1.8, K); px(48, 30, "#ffffff"); }
  px(46, 28, skin[1]); px(47, 27, skin[1]); px(49, 27, skin[1]);
  ell(59, 34 - tw, 2.8, 2.4, skin.slice(0, 4));
  px(58, 34 - tw, skin[0]); px(61, 34 - tw, skin[0]);
  group(() => {
    rect(52, 41, 4, 9, (x, y) => (x > 54 || y > 48 ? "#d8def0" : "#ffffff"));
    rect(57, 41, 3, 8, (x, y) => (x > 58 || y > 47 ? "#d8def0" : "#ffffff"));
  });
  line(48, 41, 58, 40, skin[0]);
  for (let k = 0; k < 3; k++) {
    fxLine(56, 37 + k, 63, 33 + k * 4 + tw * (k - 1), "#fff0e8");
  }
  // 前足
  const hx = 40 + dig * 4, hy = 53 - Math.max(0, Math.cos(ph * 4)) * 3;
  group(() => {
    seg(37, 44, hx, hy, 4, 2.8, skin.slice(1));
    for (let k = 0; k < 3; k++) seg(hx, hy, hx + 3 + k, hy + 1 + k, 1, 0.8, skin.slice(2));
  });
  // 土
  group(() => {
    ell(33, 61, 27, 7, (x, y, nx, ny) => (y > 62 ? null : (x * 7 + y * 13) % 11 < 2 ? "#a5602a" : ny < -0.45 ? "#8c5230" : "#6a3822"));
    ell(12, 55, 8, 5, C.wood.slice(0, 3));
  });
  px(20, 58, C.sand[2]); px(47, 59, C.sand[2]); px(10, 53, C.sand[2]);
  for (let i = 0; i < 6; i++) {
    const u = (t * 4 + i / 6) % 1;
    const x = 36 - u * (16 + i * 2), y = 54 - Math.sin(u * Math.PI) * (6 + i % 3 * 3);
    fx(x, y, "#a5602a"); fx(x + 1, y, "#6a3822");
    if (i % 2) fx(x, y + 1, "#6a3822");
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
return naked_mole_rat_16bit;
},
function(){
const rokurokubi_16bit = (() => {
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
  const s = Math.sin(ph), ext = 0.5 - 0.5 * Math.cos(ph);
  const hx = 38 + Math.round(Math.sin(ph) * 8), hy = 23 - Math.round(ext * 5);
  // 着物
  group(() => {
    poly([[17, 46], [27, 43], [37, 43], [47, 46], [52, 63], [12, 63]], C.pink);
  });
  group(() => {
    poly([[17, 46], [10, 57], [15, 61], [22, 53]], C.pink.slice(0, 4));
    poly([[47, 46], [55, 57], [50, 61], [42, 53]], C.pink.slice(0, 4));
  });
  for (const [x, y] of [[17, 57], [23, 49], [44, 58], [40, 48], [47, 51]]) {
    px(x, y, "#ffffff"); px(x - 1, y, "#fff09a"); px(x + 1, y, "#fff09a"); px(x, y - 1, "#fff09a"); px(x, y + 1, "#fff09a");
  }
  group(() => { rect(21, 54, 22, 7, C.indigo.slice(2)); });
  line(21, 57, 42, 57, C.gold[3]);
  poly([[26, 43], [29, 43], [36, 53], [33, 53]], "#fffaec");
  poly([[38, 43], [35, 43], [28, 53], [31, 53]], C.red[2]);
  // 首
  const neck = bez([32, 45], [50 - s * 6, 38], [12 + s * 6, 30 - ext * 3], [hx - 2, hy + 9], 14);
  group(() => { curve(neck, 3.4, 3.2, C.skin.slice(1)); });
  // 頭
  group(() => {
    ell(hx, hy - 1, 14, 12.5, C.black);
    ell(hx - 3, hy - 13, 6.5, 4.5, C.black);
    seg(hx - 11, hy, hx - 12, hy + 9, 3, 2, C.black);
    seg(hx + 11, hy, hx + 12, hy + 9, 3, 2, C.black);
  });
  group(() => {
    ell(hx, hy + 2, 10.5, 9.5, C.skin.slice(1));
  });
  group(() => {
    poly([[hx - 11, hy - 3], [hx - 8, hy - 8], [hx, hy - 10], [hx + 8, hy - 8], [hx + 11, hy - 3], [hx + 7, hy - 3], [hx + 3, hy - 5], [hx - 1, hy - 3], [hx - 6, hy - 4]], C.black.slice(0, 4));
  });
  line(hx - 7, hy - 8, hx - 2, hy - 10, C.black[4]);
  for (const ex of [-5, 5]) {
    if (f % 24 > 17) { px(hx + ex - 1, hy + 2, K); px(hx + ex, hy + 1, K); px(hx + ex + 1, hy + 2, K); }
    else { rect(hx + ex - 1, hy, 3, 4, K); px(hx + ex - 1, hy, "#ffffff"); px(hx + ex, hy + 3, C.pink[1]); }
    rect(hx + ex + (ex < 0 ? -3 : 0), hy + 5, 3, 2, C.pink[2]);
  }
  px(hx - 2, hy + 6, C.red[1]); px(hx - 1, hy + 7, C.red[1]); px(hx, hy + 7, C.red[1]); px(hx + 1, hy + 7, C.red[1]); px(hx + 2, hy + 6, C.red[1]);
  // かんざし
  group(() => {
    seg(hx + 3, hy - 9, hx + 14, hy - 14, 0.8, 0.8, C.gold.slice(2));
    ell(hx + 7, hy - 10, 3, 3, C.red);
    seg(hx + 14, hy - 13, hx + 14 + s, hy - 8, 0.7, 0.7, C.gold.slice(2));
  });
  px(hx + 7, hy - 10, C.gold[4]);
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
return rokurokubi_16bit;
},
function(){
const mongolian_deel_16bit = (() => {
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
  const wv = (x) => Math.round(Math.sin(ph * 2 - x * 0.22) * 2.2 * Math.max(0, (x - 14) / 40));
  const robe = C.blue;
  // 袖
  group(() => {
    poly([[24, 13], [13, 20], [5, 40 + wv(8)], [13, 44 + wv(8)], [24, 27]], robe);
    poly([[42, 13], [53, 20], [62, 39 + wv(56)], [54, 44 + wv(56)], [42, 27]], robe.slice(0, 4));
  });
  group(() => {
    poly([[5, 40 + wv(8)], [13, 44 + wv(8)], [12, 48 + wv(8)], [4, 44 + wv(8)]], C.gold);
    poly([[54, 44 + wv(56)], [62, 39 + wv(56)], [63, 43 + wv(56)], [55, 48 + wv(56)]], C.gold);
  });
  // 身頃（裾がなびく）
  group(() => {
    for (let x = 15; x <= 55; x++) {
      const bottom = 60 + wv(x) + (x % 11 > 7 ? -1 : 0);
      let top = 11;
      if (x < 24) top = 13 + Math.round((24 - x) * 0.4);
      if (x > 43) top = 13 + Math.round((x - 43) * 0.8);
      const side = y => {
        const k = Math.max(0, y - 30);
        return x >= 23 - k * 0.3 && x <= 43 + k * 0.42;
      };
      for (let y = top; y <= bottom; y++) {
        if (!side(y)) continue;
        const fold = Math.sin((x - y * 0.25) * 0.55 + (y > 36 ? Math.sin(ph) : 0));
        let c = x < 27 ? robe[3] : x > 40 ? robe[1] : robe[2];
        if (y > 37 && fold > 0.55) c = robe[3];
        if (y > 37 && fold < -0.7) c = robe[1];
        if (y >= bottom - 2) c = y === bottom - 2 ? C.gold[4] : C.gold[x > 40 ? 1 : 2];
        px(x, y, c);
      }
    }
  });
  // 合わせ
  curve([[34, 13], [38, 18], [42, 22], [43, 28], [43, 33]], 1.7, 1.7, C.gold);
  line(35, 16, 40, 22, C.red[2]);
  for (const [x, y] of [[37, 17], [42, 23], [43, 29]]) { ell(x, y, 1.6, 1.6, C.red); px(x - 1, y - 1, "#ffffff"); }
  // 高い襟
  group(() => {
    poly([[27, 6], [39, 6], [41, 14], [33, 17], [25, 14]], robe.slice(1));
  });
  poly([[29, 7], [37, 7], [35, 11], [31, 11]], robe[0]);
  line(27, 6, 39, 6, C.gold[3]);
  line(26, 13, 32, 16, C.gold[3]); line(34, 16, 40, 13, C.gold[2]);
  // 帯
  group(() => {
    poly([[21, 33], [45, 33], [46, 40], [20, 40]], C.orange);
  });
  line(21, 36, 45, 36, C.orange[1]);
  group(() => {
    ell(28, 37, 3, 3, C.gold);
    seg(28, 40, 25 + Math.sin(ph * 2) * 2, 50, 1.8, 2.2, C.orange);
    seg(30, 40, 32 + Math.sin(ph * 2 - 1) * 2, 48, 1.6, 2, C.orange);
  });
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i / 3) % 1;
    const x = 3 + u * 12, y = [10, 55, 62][i];
    for (let k = 0; k < 7; k++) fx(x + k, y + Math.round(Math.sin((k + u * 12) * 0.6)), k > 3 ? "#a6e070" : "#62b84e");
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
return mongolian_deel_16bit;
},
function(){
const jambalaya_16bit = (() => {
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
  // 取っ手
  group(() => {
    seg(50, 42, 61, 31, 3.4, 3, C.black.slice(1));
  });
  ell(60.5, 31.5, 1.3, 1.3, K);
  // 鍋
  group(() => {
    ell(31, 46, 28, 15, C.black);
  });
  group(() => {
    ell(31, 41, 28, 14, (x, y, nx, ny) => (nx + ny < -0.4 ? C.black[4] : nx + ny > 0.6 ? C.black[2] : C.black[3]));
  });
  ell(31, 42, 24, 11.5, C.black[0]);
  // 飯の山
  const rice = ["#8c2c14", "#bd4a18", "#e26c1e", "#f8922c", "#ffba50"];
  group(() => {
    ell(31, 40, 23, 11, (x, y, nx, ny) => {
      const h = (x * 13 + y * 29 + (x * y) % 7) % 17;
      let v = 0.55 - 0.3 * nx - 0.4 * ny;
      if (h < 3) v += 0.3;
      if (h > 13) v -= 0.25;
      return pick(rice, v);
    });
    ell(30, 35, 14, 8, (x, y, nx, ny) => {
      const h = (x * 11 + y * 31) % 13;
      return pick(rice, 0.6 - 0.3 * nx - 0.4 * ny + (h < 2 ? 0.3 : h > 10 ? -0.25 : 0));
    });
  });
  // 腸詰
  const saus = (x, y) => {
    group(() => { ell(x, y + 1, 5, 3.6, C.red[0]); ell(x, y, 5, 3.2, C.red.slice(1)); });
    ell(x, y, 3, 1.8, C.pink[1]);
    px(x - 1, y - 1, C.cream[4]); px(x + 1, y, C.cream[3]); px(x, y + 1, C.red[2]);
  };
  // 海老
  const shrimp = (x, y, dir) => {
    group(() => {
      const p = [];
      for (let i = 0; i <= 7; i++) {
        const a = -0.2 - i * 0.5;
        p.push([x + dir * Math.cos(a) * 6, y + Math.sin(a) * 5]);
      }
      curve(p, 3.2, 1.6, ["#c8402c", "#f0683c", "#ff925c", "#ffba8a", "#ffe0c4"]);
      poly([[p[7][0], p[7][1]], [p[7][0] + dir * 5, p[7][1] - 1], [p[7][0] + dir * 3, p[7][1] + 4]], C.red.slice(1));
    });
    for (let i = 1; i < 6; i += 2) {
      const a = -0.2 - i * 0.5;
      line(x + dir * Math.cos(a) * 4, y + Math.sin(a) * 3, x + dir * Math.cos(a) * 8, y + Math.sin(a) * 7, "#d8482c");
    }
  };
  saus(14, 40);
  shrimp(26, 34, 1);
  saus(43, 36);
  shrimp(39, 46, -1);
  saus(24, 46);
  for (const [x, y] of [[15, 34], [34, 29], [33, 40], [48, 43], [32, 50], [19, 49]]) {
    group(() => { poly([[x - 2.5, y], [x, y - 2.5], [x + 3, y - 1], [x + 1, y + 2.5]], C.green.slice(1)); });
  }
  // ふつふつ
  for (let i = 0; i < 6; i++) {
    const u = (f + i * 8) % 16;
    const [x, y] = [[11, 44], [21, 30], [35, 36], [50, 39], [42, 51], [30, 43]][i];
    if (u < 4) { fx(x, y, "#ffba50"); fx(x + 1, y, "#fff09a"); }
    else if (u < 8) { fx(x, y - 1, "#fff09a"); fx(x - 1, y, "#ffba50"); fx(x + 2, y, "#ffba50"); fx(x + 1, y - 2, "#ffcb3d"); }
  }
  // 湯気
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 15; k++) {
      const u = (k / 15 + t * 2 + i * 0.33) % 1;
      const x = 16 + i * 14 + Math.round(Math.sin(u * 7 - ph + i * 2) * 2), y = 25 - u * 20;
      fx(x, y, u > 0.6 ? "#b6bcd6" : "#d8def0");
      if (u < 0.5) fx(x + 1, y, "#ffffff");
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
return jambalaya_16bit;
},
function(){
const dyer_indigo_16bit = (() => {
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
  // 布の色: 緑から藍へ
  const tones = [
    ["#1d5a3c", "#2f8450", "#4fae64", "#80d07c"],
    ["#16545a", "#1f7a76", "#34a090", "#66c4aa"],
    ["#163c68", "#1f5890", "#3078b4", "#58a0d4"],
    ["#1a2868", "#263c94", "#3454b8", "#5478d8"],
    ["#121a48", "#1c286c", "#283a90", "#3c54b0"]
  ];
  let lift, tone;
  if (t < 0.25) { lift = t / 0.25; tone = 0; }
  else if (t < 0.85) { lift = 1; tone = Math.min(4, Math.floor((t - 0.25) / 0.11)); }
  else { lift = 1 - (t - 0.85) / 0.15; tone = 4; }
  const L = tones[tone];
  const hy = Math.round(42 - lift * 14);
  const tw = lift > 0.99 ? Math.round(Math.sin(ph * 4)) : 0;
  // 職人
  group(() => {
    poly([[20, 24], [44, 24], [50, 48], [14, 48]], C.cream.slice(0, 4));
  });
  poly([[27, 24], [37, 24], [32, 33]], C.skin[2]);
  line(26, 24, 32, 34, C.indigo[2]); line(38, 24, 32, 34, C.indigo[2]);
  group(() => { ell(32, 15, 9.5, 9, C.skin); });
  group(() => {
    ell(32, 9.5, 10.5, 5.5, C.indigo.slice(1));
    poly([[22, 10], [42, 10], [42, 13], [22, 13]], C.indigo[2]);
    seg(41, 11, 46, 14, 2, 1, C.indigo.slice(1));
  });
  for (const x of [27, 33, 39]) { px(x - 2, 8, "#ffffff"); px(x - 1, 9, "#ffffff"); }
  for (const ex of [28, 36]) { rect(ex, 16, 2, 3, K); px(ex, 16, "#ffffff"); px(ex < 32 ? 25 : 39, 20, C.pink[2]); px(ex < 32 ? 26 : 38, 20, C.pink[2]); }
  line(30, 21, 34, 21, C.red[1]);
  // 甕
  group(() => {
    ell(32, 54, 21, 11, ["#2c1410", "#4a2418", "#6e3820", "#96512a", "#bd7438"]);
  });
  group(() => { ell(32, 45, 19, 5.5, C.wood.slice(1)); });
  ell(32, 45.5, 15.5, 3.6, C.indigo[1]);
  for (let i = 0; i < 3; i++) {
    const u = (t * 3 + i / 3) % 1;
    for (let k = -1; k <= 1; k++) px(22 + i * 10 + k * (1 + u * 3), 45 + (i % 2), C.indigo[4]);
  }
  line(17, 55, 22, 60, C.wood[4]);
  // 引き上げる布
  group(() => {
    for (let y = hy; y <= 45; y++) {
      const u = (y - hy) / (46 - hy);
      const half = 9 - 4 * Math.sin(u * Math.PI) + u;
      for (let x = Math.round(32 - half); x <= Math.round(32 + half); x++) {
        const v = Math.sin((x - 32) * 1.1 + u * 5 + tw);
        px(x, y, v > 0.5 ? L[3] : v > -0.1 ? L[2] : v > -0.7 ? L[1] : L[0]);
      }
    }
  });
  // 青く染まった腕と手
  group(() => {
    seg(19, 28, 14, 36, 3.6, 3, C.cream.slice(1));
    seg(45, 28, 50, 36, 3.6, 3, C.cream.slice(1));
  });
  group(() => {
    seg(14, 36, 23 + tw, hy + 1, 2.6, 2.4, C.blue.slice(1));
    seg(50, 36, 41 - tw, hy + 1, 2.6, 2.4, C.blue.slice(1));
    ell(23 + tw, hy, 3.6, 3.4, C.blue);
    ell(41 - tw, hy, 3.6, 3.4, C.blue);
  });
  // 滴
  if (lift > 0.3) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 6 + i * 0.27) % 1;
      const x = [24, 39, 28, 43][i], y = hy + 4 + u * u * (43 - hy - 4);
      fx(x, y, L[3]); fx(x, y - 1, L[2]); fx(x + 1, y, L[1]);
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
return dyer_indigo_16bit;
},
function(){
const elephant_toothpaste_16bit = (() => {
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
  const rainbow = [
    ["#c8324a", "#f4607a", "#ffb0b8"], ["#d0701c", "#ffa030", "#ffd890"], ["#c8a018", "#ffd83c", "#fff6a0"],
    ["#2c944a", "#5cd068", "#b8f4a8"], ["#2470b8", "#48acec", "#b0e4ff"], ["#7844b0", "#b074e4", "#e4c0ff"]
  ];
  const puff = (x, y, r, k) => {
    const c = rainbow[((k % 6) + 6) % 6];
    group(() => { ell(x, y, r, r * 0.9, c); }, "#6a3a6e");
    px(x - r * 0.4, y - r * 0.45, "#ffffff");
  };
  // 泡の柱（下から上へ流れる）
  const flow = t * 6;
  const step = Math.floor(flow), frac = flow - step;
  for (let i = 6; i >= 0; i--) {
    const h = i + frac;
    const y = 33 - h * 3.9;
    const sw = Math.sin(h * 1.9) * (1 + h * 0.4);
    puff(32 + sw, y, 6.5 + Math.min(h, 3) * 0.5 - Math.max(0, h - 5) * 1.6, i - step);
  }
  puff(21 - frac, 17 + frac * 4, 3.8, 1 - step);
  puff(44 + frac, 14 + frac * 5, 3.4, 4 - step);
  // フラスコ
  group(() => {
    poly([[27, 33], [38, 33], [38, 42], [52, 61], [13, 61], [27, 42]], (x, y) => (y > 46 ? (x < 25 ? "#d0f0ff" : x > 42 ? "#70a8d8" : "#98ccf0") : (x < 30 ? "#e4f6ff" : "#aedcf8")));
  });
  group(() => { rect(25, 31, 16, 3, C.sky.slice(2)); }, "#3d6ea8");
  // 中の虹色の泡
  for (let y = 36; y <= 59; y++) {
    const half = y < 42 ? 4 : 4 + (y - 42) * 0.68;
    for (let x = Math.ceil(32.5 - half); x <= Math.floor(32.5 + half); x++) {
      const b = (((y + step * 4 + Math.floor(frac * 4) + Math.round(Math.sin(x * 0.5) * 1.5)) / 4) | 0) % 6;
      px(x, y, rainbow[b][x > 32 + half * 0.5 ? 0 : (x + y) % 5 === 0 ? 2 : 1]);
    }
  }
  line(28, 36, 28, 43, "#ffffff"); line(27, 44, 18, 57, "#ffffff");
  for (const y of [47, 52, 56]) line(38, y, 42, y, "#ffffff");
  // あふれて垂れる泡
  const d = 0.5 - 0.5 * Math.cos(ph);
  group(() => {
    seg(27, 33, 24, 41 + d * 6, 3, 2, rainbow[0]);
    seg(39, 33, 43, 39 + (1 - d) * 7, 3, 2, rainbow[4]);
  }, "#6a3a6e");
  // 台にたまる泡
  const pool = [[9, 60, 4.5], [57, 60, 4.5], [16, 59, 5.5], [50, 59, 5.5], [23, 61, 4], [43, 61, 4]];
  pool.forEach(([x, y, r], i) => puff(x, y - Math.round(Math.sin(ph * 2 + i)), r, i + 2));
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i / 4) % 1;
    const x = 32 + (i % 2 ? 1 : -1) * (10 + u * 16), y = 18 - Math.sin(u * Math.PI) * 10 + u * 16;
    fx(x, y, rainbow[i][1]); fx(x + 1, y, rainbow[i][2]); fx(x, y + 1, rainbow[i][0]); fx(x + 1, y + 1, rainbow[i][1]);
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
return elephant_toothpaste_16bit;
},
function(){
const powder_medicine_paper_16bit = (() => {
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
  t = (t + 0.45) % 1;
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  const open = ease(t / 0.25) * (1 - ease((t - 0.82) / 0.16));
  const paper = ["#9a9cc0", "#c4c8e0", "#e2e6f4", "#f6f7fe", "#ffffff"];
  // 土台の紙（五角）
  group(() => {
    poly([[34, 17], [62, 37], [51, 61], [17, 61], [6, 37]], paper.slice(1));
  });
  line(34, 20, 34, 40, paper[1]);
  line(10, 38, 30, 46, paper[1]); line(58, 38, 38, 46, paper[1]);
  line(19, 58, 30, 48, paper[1]); line(49, 58, 38, 48, paper[1]);
  // 粉の小山
  const gold = ["#c89c30", "#e8c450", "#fbe176", "#fff2a8", "#fffbd8"];
  const slump = open * (0.5 - 0.5 * Math.cos(ph * 3));
  group(() => {
    ell(34, 49, 17 + slump * 1.5, 7, gold.slice(0, 4));
    poly([[19, 48], [28, 39 + slump * 2], [32, 33 + slump * 2], [36, 33 + slump * 2], [41, 40 + slump], [49, 48]], (x, y) => {
      const h = (x * 17 + y * 23) % 11;
      return pick(gold, 0.95 - (x - 22) / 34 + (h < 2 ? 0.2 : h > 8 ? -0.15 : 0));
    });
  }, "#8a6418");
  for (const [x, y] of [[26, 49], [33, 53], [42, 50], [38, 44], [29, 44]]) px(x, y, gold[1]);
  for (const [x, y] of [[29, 40], [33, 38], [25, 50], [32, 46]]) px(x, y, gold[4]);
  // さらりと崩れる粒
  if (open > 0.8) {
    for (let i = 0; i < 5; i++) {
      const u = (t * 4 + i / 5) % 1;
      const s = i % 2 ? 1 : -1;
      const x = 34 + s * (3 + u * (10 + i * 1.5)), y = 37 + u * u * (15 + i % 3 * 2);
      fx(x, y, "#c89c30"); fx(x, y - 1, "#fbe176");
    }
  }
  // 開く折り返し（上・左右）
  const tip = 40 - open * 33;
  group(() => {
    if (tip > 17) poly([[34, 17], [62, 37], [34, tip + 10], [6, 37]], paper.slice(1, 4));
    else poly([[34, 17], [23, 25], [34, tip], [45, 25]], paper.slice(2));
  });
  if (tip <= 17) line(24, 25, 44, 25, paper[1]);
  const side = (1 - open);
  group(() => {
    poly([[6, 37], [17, 61], [10 + side * 27, 60 - side * 10], [3 + side * 30, 45 - side * 5]], paper.slice(2));
    poly([[62, 37], [51, 61], [58 - side * 27, 60 - side * 10], [65 - side * 30, 45 - side * 5]], paper.slice(1, 4));
  });
  if (open > 0.9 && f % 16 < 8) spark(52, 24, f % 16 < 4 ? 2 : 1, "#ffcb3d");
  if (open > 0.9 && (f + 8) % 16 < 8) spark(13, 18, 2, "#ffcb3d");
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
return powder_medicine_paper_16bit;
},
function(){
const fang_smile_16bit = (() => {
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
  const o = 0.5 - 0.5 * Math.cos(ph * 2);
  const h = 15 + Math.round(o * 7);
  const top = 24 - Math.round(o * 2);
  const up = x => top - Math.pow(Math.abs(x - 34) / 27, 2) * 8;
  const lo = x => top - 8 + (h + 12) * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2)));
  // 唇
  group(() => {
    for (let x = 7; x <= 61; x++) {
      const a = up(x) - 3 - (Math.abs(x - 34) < 12 ? Math.round(2 * Math.sin((Math.abs(x - 34) / 12) * Math.PI)) : 0);
      const b = lo(x) + 4;
      for (let y = Math.round(a); y <= Math.round(b); y++) {
        px(x, y, y < a + 2 ? C.pink[3] : y > b - 2 ? "#b84860" : x > 48 ? "#c85470" : "#e4707e");
      }
    }
  });
  group(() => {
    for (let x = 10; x <= 58; x++) {
      for (let y = Math.round(up(x)); y <= Math.round(lo(x)); y++) px(x, y, y < up(x) + 3 ? "#3a0c20" : "#6e1830");
    }
  });
  // 舌
  const inside = (x, y) => y <= lo(x) - 0.5 && y >= up(x);
  ell(34, top + h - 1, 16, 8 + o * 2, (x, y, nx, ny) => (!inside(x, y) ? null : ny < -0.6 ? C.pink[3] : nx > 0.4 ? C.pink[1] : C.pink[2]));
  line(34, top + h - 6, 34, top + h - 1, C.pink[1]);
  // 上の歯
  for (let x = 11; x <= 57; x++) {
    const a = Math.round(up(x));
    const len = Math.abs(x - 34) > 20 ? 4 : 7;
    for (let y = a; y < a + len; y++) {
      if (!inside(x, y)) continue;
      const sep = (x - 34 + 70) % 7 === 0;
      px(x, y, sep ? "#b6bcd6" : y === a + len - 1 ? "#d8def0" : "#ffffff");
    }
  }
  // 八重歯
  const fy = Math.round(up(45)) + 5;
  group(() => {
    poly([[41, fy - 1], [49, fy - 2], [46.5, fy + 7], [45, fy + 8]], x => (x > 46 ? "#d8def0" : "#ffffff"));
  }, "#6a5a86");
  // 下の歯
  for (let x = 19; x <= 49; x++) {
    const b = Math.round(lo(x));
    px(x, b, "#d8def0"); px(x, b - 1, (x % 6 === 0) ? "#b6bcd6" : "#f2f4fc");
  }
  // 口角とほっぺ
  for (const s of [-1, 1]) {
    line(34 + s * 27, up(61) - 1, 34 + s * 29, up(61) - 5, "#99465e");
    const bx = 34 + s * 22, by = top + h + 7;
    for (let k = -1; k <= 1; k++) fxLine(bx + k * 4, by - 2, bx + k * 4 - 2, by + 2, "#ff8a9a");
  }
  // きらり
  if (f % 24 < 12) spark(49, fy + 2, f % 24 < 3 || f % 24 > 8 ? 2 : 4, "#ffd83c");
  if ((f + 12) % 24 < 8) spark(17, top - 1, 2, "#ffd83c");
  px(14, top - 9, "#ffffff"); px(15, top - 9, "#ffffff");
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
return fang_smile_16bit;
},
function(){
const rubber_band_gun_16bit = (() => {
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
  const stick = C.sand;
  const fire = t >= 0.35 && t < 0.75;
  const kick = t >= 0.35 && t < 0.45 ? 2 : 0;
  const bar = (x0, y0, x1, y1, r) => group(() => {
    seg(x0 - kick, y0, x1 - kick, y1, r, r, stick.slice(1));
    line(x0 - kick, y0 - 1, x1 - kick, y1 - 1, stick[4]);
  });
  // グリップ
  group(() => {
    poly([[11 - kick, 31], [27 - kick, 31], [19 - kick, 58], [5 - kick, 56]], stick.slice(1, 4));
  });
  line(19 - kick, 33, 12 - kick, 56, stick[0]);
  line(14 - kick, 35, 9 - kick, 53, stick[4]);
  // 引き金
  const pull = t >= 0.28 && t < 0.5 ? 3 : 0;
  group(() => {
    seg(30 - kick - pull, 34, 27 - kick - pull, 44, 1.8, 1.8, C.wood.slice(1));
  });
  // 銃身（割り箸二段）
  bar(9, 27, 56, 27, 2.6);
  bar(9, 33, 48, 33, 2.6);
  // 束ねる輪ゴム
  const band = (x, y, h, c) => group(() => {
    for (let k = 0; k < 2; k++) seg(x - kick + k * 3, y, x - kick + k * 3 + 1, y + h, 1, 1, c);
  });
  band(14, 24, 13, C.red.slice(1));
  band(40, 24, 12, C.blue.slice(1));
  group(() => {
    seg(8 - kick, 46, 21 - kick, 49, 1.2, 1.2, C.green.slice(1));
    seg(8 - kick, 49, 20 - kick, 52, 1.2, 1.2, C.green.slice(1));
  });
  const loop = (cx, cy, rx, ry, c) => {
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      ell(x, y, 1.15, 1.15, c);
    }
  };
  // 装填済みの輪（銃身の先から後ろへ掛かる）
  if (!fire) {
    const load = t >= 0.75 ? (t - 0.75) / 0.25 : 1;
    const dy = Math.round((1 - load) * -10);
    group(() => {
      seg(10 - kick, 20 + dy, 57 - kick, 23 + dy, 1.1, 1.1, C.gold.slice(2));
      seg(57 - kick, 23 + dy, 58 - kick, 30 + dy, 1.1, 1.1, C.gold.slice(2));
    });
    group(() => { rect(8 - kick, 19 + dy, 4, 6, C.wood.slice(1)); });
  } else {
    const u = (t - 0.35) / 0.4;
    group(() => { loop(54 + u * 4, 24 - u * 9, 3 + u * 2.5, 9 - u * 2, C.gold.slice(1)); });
    for (let k = 0; k < 3; k++) fxLine(40 + u * 8, 11 + k * 4 - u * 8, 47 + u * 8, 11 + k * 4 - u * 8, "#4f93e6");
    if (u < 0.3) spark(60, 33, 3, "#ffa030");
  }
  // 予備の色の輪
  group(() => { loop(39, 52, 9, 4.5, C.red.slice(1)); });
  group(() => { loop(52, 49, 8, 4.5, C.blue.slice(1)); });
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
return rubber_band_gun_16bit;
}
]);
