window.pixelBatch("5441-16bit",[
function(){
const quarry_steps_16bit = (() => {
  // 段々に削られた石切り場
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
    const TOP = "#ecebe4", FRONT = ["#a8a8b4", "#c2c1c8", "#d6d4d6"], SIDE = ["#6e7086", "#85879a", "#9c9daa"], SEAM = "#5c5e74";
    const block = (x, y, w, h, d, warm) => {
      poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], TOP, SEAM);
      poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], SIDE, SEAM);
      box(x, y, w, h, warm ? ["#c8a870", "#e8cc94", "#f8e4b4"] : FRONT, warm ? K : SEAM);
      path([[x + 1, y + 1], [x + w - 1, y + 1]], "#f4f2ea");
      for (let yy = y + 5; yy < y + h - 1; yy += 6) {
        path([[x + 1, yy], [x + w - 1, yy]], "#8e8fa0");
        for (let xx = x + 4 + (yy % 4) * 2; xx < x + w - 2; xx += 9) path([[xx, yy + 1], [xx, Math.min(yy + 5, y + h - 1)]], "#8e8fa0");
      }
    };
    // 奥壁
    block(13, 24, 36, 16, 4);
    // 左の段
    block(6, 18, 9, 32, 4);
    block(14, 31, 8, 19, 4);
    block(21, 41, 7, 10, 4);
    // 右の段
    block(50, 27, 8, 25, 4);
    block(43, 37, 8, 15, 3);
    // 床
    poly([[6, 50], [21, 50], [27, 45], [45, 45], [50, 52], [58, 52], [62, 48], [62, 54], [56, 61], [12, 61], [6, 56]], ["#8e8c96", "#aaa7ac", "#c6c2c0"], SEAM);
    path([[14, 55], [30, 55], [33, 57]], "#8e8c96"); path([[40, 50], [48, 56]], "#8e8c96");
    for (const [x, y] of [[9, 17], [13, 15], [56, 25]]) { ell(x, y, 3, 2, ["#2f5b32", "#46823a", "#6fae45"]); }
    // 切り出した石
    block(12, 53, 7, 5, 2); block(46, 54, 6, 5, 2);
    // クレーン
    const WOOD = ["#6e3a1c", "#9c5a2a", "#c98440"];
    seg(55, 24, 55, 6, 1.4, WOOD);
    seg(55, 7, 32, 7, 1.3, WOOD);
    seg(55, 15, 47, 7, 0.9, WOOD);
    seg(55, 6, 60, 22, 0.7, "#c98440");
    ell(34, 8, 2.2, 2.2, ["#3c3e52", "#8a90a8", "#c4cadc"]);
    const lift = (1 - Math.cos(t)) / 2;
    const by = Math.round(40 - lift * 22), bx = 30 + Math.round(Math.sin(t * 2) * 1.2);
    path([[34, 10], [bx + 5, by - 6]], "#4a3a30");
    path([[bx + 5, by - 6], [bx, by]], "#8a6a48"); path([[bx + 5, by - 6], [bx + 10, by - 3]], "#8a6a48");
    dot(bx + 5, by - 6, "#ffcb3d");
    block(bx, by, 10, 8, 3, true);
    // 粉じん
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 24) / 24;
      const x = 25 + (i * 11) % 22 + Math.sin(i + u * 4) * 3, y = 53 - u * 12;
      fx(x, y, "#f4f2ea");
      if (u < 0.5) { fx(x + 1, y, "#d6d4d6"); fx(x, y + 1, "#c2c1c8"); }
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
return quarry_steps_16bit;
},
function(){
const spike_needle_mountain_16bit = (() => {
  // 鋭い針の山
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
    const HILL = ["#1a1024", "#2a1a3a", "#3e2854", "#543a70"];
    ell(34, 54, 27, 8, HILL);
    const spike = (x, tip, base, w, tone) => {
      const L = [["#2a1a3c", "#3c2a56"], ["#3e2a5c", "#584080"], ["#553a80", "#7a58a8"]][tone];
      const D = ["#140c20", "#1e1230", "#2a1a42"][tone];
      poly([[x - w, base], [x - w * 0.4, tip + (base - tip) * 0.45], [x, tip], [x + 1, base + 2]], (px, py) => py < tip + 10 ? L[1] : L[0]);
      poly([[x, tip], [x + w * 0.45, tip + (base - tip) * 0.4], [x + w, base], [x + 1, base + 2]], D, 0);
      path([[x, tip], [x - w * 0.4, tip + (base - tip) * 0.45], [x - w + 2, base - 2]], tone === 0 ? "#6a4c94" : "#a888d8");
      path([[x - 1, tip + 12], [x - 2, tip + 18]], L[1]);
    };
    spike(18, 18, 46, 6, 0); spike(48, 13, 46, 6, 0); spike(28, 14, 46, 5, 0); spike(57, 30, 52, 4, 0);
    spike(10, 30, 54, 5, 1); spike(36, 8, 52, 8, 1); spike(52, 22, 54, 6, 1);
    spike(23, 23, 56, 7, 2); spike(44, 28, 58, 6, 2); spike(15, 40, 58, 4, 2); spike(34, 37, 59, 5, 2); spike(54, 42, 58, 4, 2);
    // 先端の光
    const tips = [[10, 30], [18, 18], [23, 23], [28, 14], [36, 8], [44, 28], [48, 13], [52, 22], [57, 30]];
    for (let i = 0; i < tips.length; i++) {
      const u = (f - i * 5 + 48) % 48;
      const p = tips[i];
      if (u < 8) {
        const r = [1, 2, 3, 3, 3, 2, 1, 1][u];
        star(p[0], Math.max(p[1], 8), r, "#e8b8ff");
        fx(p[0], p[1] + 1, "#ffffff"); fx(p[0], p[1] + 2, "#f0d8ff");
      }
    }
    // 黒い霧
    for (let i = 0; i < 9; i++) {
      const x = 13 + ((i * 5 + f * (i % 2 ? 1 : -1) + 480) % 48) * 0.875;
      const y = 54 + Math.sin(t + i * 1.7) * 2 + (i % 3) * 2;
      ell(x, y, 5 + (i % 3), 2.4, ["#0e0818", "#1c1230", "#33224e"], 0);
      path([[x - 3, y - 2], [x + 1, y - 2]], "#5a4280");
    }
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const x = 9 + i * 7 + Math.sin(u * 5 + i) * 3, y = 52 - u * 16;
      fx(x, y, "#2a1a42"); fx(x + 1, y, "#3e2854"); if (u < 0.6) fx(x + 1, y - 1, "#2a1a42");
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
return spike_needle_mountain_16bit;
},
function(){
const spring_water_16bit = (() => {
  // 岩間の湧き水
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
    const ROCK = ["#41445a", "#5c6076", "#7c8094", "#a0a3b2", "#c4c6d0"];
    const MOSS = ["#24502c", "#39743a", "#5ca23e", "#94cc4a"];
    const WATER = ["#14607e", "#1e88ac", "#36b4d0", "#74dcea", "#d0faff"];
    // 岩
    poly([[10, 36], [9, 23], [15, 14], [26, 9], [31, 14], [31, 40]], ROCK.slice(1));
    poly([[36, 14], [42, 8], [53, 13], [59, 24], [57, 37], [36, 40]], ROCK);
    poly([[29, 17], [39, 17], [40, 38], [29, 38]], ["#20222e", "#2c2e40", "#41445a"]);
    poly([[6, 40], [9, 30], [18, 28], [23, 36], [21, 46], [9, 48]], ROCK.slice(1));
    poly([[47, 33], [55, 29], [62, 37], [60, 47], [49, 47]], ROCK);
    path([[17, 17], [20, 22], [18, 27]], ROCK[0]); path([[50, 17], [47, 23], [49, 28]], ROCK[0]);
    // 苔
    for (const [x, y, rx, ry] of [[19, 12, 8, 3.5], [27, 12, 4, 3], [45, 11, 8, 3.5], [55, 19, 3, 5], [12, 22, 3, 5], [13, 30, 5, 2.5], [54, 31, 5, 2.5]]) {
      ell(x, y, rx, ry, MOSS, "#24502c");
    }
    for (const [x, y] of [[15, 16], [16, 17], [23, 15], [42, 14], [43, 15], [50, 15], [11, 27], [57, 34]]) { dot(x, y, MOSS[2]); dot(x, y + 1, MOSS[1]); }
    // 草
    for (const [x, y, p] of [[14, 10, 0], [50, 9, 2], [8, 31, 4]]) {
      const s = Math.round(Math.sin(t + p));
      path([[x, y], [x - 2 + s, y - 4]], "#5ca23e"); path([[x + 1, y], [x + 1 + s, y - 5]], "#94cc4a"); path([[x + 2, y], [x + 4 + s, y - 3]], "#5ca23e");
    }
    // 池
    ell(34, 49, 25, 12, ROCK.slice(1));
    ell(34, 48.5, 21.5, 9, WATER.slice(0, 4), "#41445a");
    ell(34, 51, 14, 5, ["#8a8a6a", "#b0a880", "#cfc498"], 0);
    for (const [x, y] of [[25, 52], [29, 54], [41, 53], [45, 50], [22, 50]]) { dot(x, y, "#5c6076"); dot(x + 1, y, "#a0a3b2"); }
    // 砂がぽこぽこ
    for (const [bx, p] of [[27, 0], [40, 8], [34, 16]]) {
      const u = (f + p) % 24;
      if (u < 12) {
        for (const s of [-2, -1, 1, 2]) dot(bx + s * (1 + u / 5), 53 - Math.sin(u / 12 * Math.PI) * (4 - Math.abs(s)), "#e8dcae");
        dot(bx, 53 - u * 0.6, "#d0faff");
      }
    }
    // 湧き水
    paint(28, 24, 41, 46, (x, y) => {
      const half = 3 + (y - 24) * 0.14 + Math.sin(y * 0.7 - t * 4) * 0.5;
      const dx = x - 34.5;
      if (y < 25 || y > 45 || Math.abs(dx) > half) return null;
      const s = (y - f + Math.floor(dx * 3.7) + 480) % 8;
      return s < 2 ? WATER[4] : s < 4 || dx < -half + 1.5 ? WATER[3] : dx > half - 1.5 ? WATER[1] : WATER[2];
    }, "#1e88ac");
    ell(34.5, 25, 4, 1.8, ["#36b4d0", "#74dcea", "#d0faff"], "#14607e");
    // 波紋
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const rx = 5 + u * 15, ry = 2 + u * 6;
      for (let i = 0; i < 44; i++) {
        const a = i * TAU / 44;
        if (Math.sin(a) < -0.35 && rx < 9) continue;
        const x = 34.5 + Math.cos(a) * rx, y = 46.5 + Math.sin(a) * ry;
        if (((x - 34) / 20.5) ** 2 + ((y - 48.5) / 8.2) ** 2 < 1 && (u < 0.6 || i % 2)) dot(x, y, u < 0.45 ? WATER[4] : WATER[3]);
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 4) % 12) / 12, s = i % 2 ? 1 : -1;
      fx(34.5 + s * (4 + u * (4 + i)), 45 - Math.sin(u * Math.PI) * (3 + i % 3), WATER[4]);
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
return spring_water_16bit;
},
function(){
const dashcam_16bit = (() => {
  // ドライブレコーダー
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
    const BODY = ["#141422", "#24263a", "#3a3e58", "#585e7e", "#868eac"];
    // 吸盤と腕
    poly([[23, 8], [45, 8], [42, 13], [37, 16], [31, 16], [26, 13]], BODY.slice(1), undefined, "h");
    ell(34, 8, 15, 3.6, ["#6c7696", "#98a4c4", "#ccd6ee", "#eef2ff"]);
    ell(34, 7.8, 9, 1.6, "#98a4c4", 0);
    seg(34, 15, 34, 25, 2, BODY.slice(2));
    ell(34, 19.5, 3.6, 3.6, BODY.slice(2));
    dot(34, 19, "#141422"); dot(33, 18, "#e8ecf8");
    seg(41, 11, 49, 14, 1.3, ["#c12d18", "#f75218", "#ffbd5d"]);
    // 本体
    const body = [[10, 27], [13, 24], [56, 24], [60, 28], [60, 52], [56, 56], [11, 56], [8, 53], [8, 30]];
    poly(body, BODY.slice(1, 4));
    path([[13, 26], [55, 26]], BODY[4]);
    path([[10, 30], [10, 52]], BODY[3]);
    for (let x = 40; x < 54; x += 3) path([[x, 53], [x + 1, 53]], BODY[0]);
    // レンズ
    ell(22, 41, 12.5, 12.5, ["#585e7e", "#868eac", "#b8c0da", "#e8ecf8"]);
    ell(22, 41, 9.5, 9.5, "#141422", "#24263a");
    ell(22, 41, 7, 7, ["#0c1440", "#1c2c6e", "#2c50a8", "#4c84d8"], "#3a3e58");
    ell(22, 41, 3, 3, "#0a0c24", 0);
    const gl = Math.round(Math.sin(t) * 2);
    path([[18 + gl, 38], [19 + gl, 37], [21 + gl, 36]], "#c4f0ff");
    dot(18 + gl, 39, "#ffffff"); dot(25 - gl, 45, "#8cc8ff");
    // 小窓の道路
    box(36, 30, 21, 19, "#0a0c18", "#868eac");
    paint(38, 32, 55, 47, (x, y) => {
      const h = y - 37;
      if (h < 0) return y < 34 ? "#4c84d8" : y < 36 ? "#8cc0f0" : (x + y) % 9 < 5 && y > 35 ? "#4a7a5a" : "#c8e4fa";
      const half = 1 + h * 0.85, dx = x - 46.5;
      if (Math.abs(dx) > half + 1) return (y + Math.floor(f / 2)) % 4 < 2 ? "#3c8a3c" : "#52a446";
      if (Math.abs(dx) > half) return "#e8ecf8";
      const phase = (Math.sqrt(h + 1) * 8 - f) % 8;
      if (Math.abs(dx) < 0.7 && (phase + 8) % 8 < 4) return "#ffe466";
      return "#55586c";
    }, 0);
    // 街路樹が近づく
    for (const s of [-1, 1]) {
      const u = ((f + (s > 0 ? 8 : 0)) % 16) / 16;
      const x = 46.5 + s * (3 + u * u * 7), y = 36 + u * u * 6;
      path([[x, y], [x, y - 1 - u * 3]], "#6e3a1c");
      ell(x, y - 2 - u * 3, 0.6 + u * 1.6, 0.8 + u * 1.8, "#1f6a3c", 0);
    }
    // 録画灯
    const on = f % 16 < 9;
    ell(38, 53, 2.2, 2, on ? "#ff3028" : "#5a1418", "#141422");
    if (on) { dot(37, 52, "#ffc4b4"); fx(34, 53, "#ff6a58"); fx(42, 53, "#ff6a58"); fx(40, 33, "#ff3028"); fx(41, 33, "#ff3028"); fx(40, 34, "#ff3028"); fx(41, 34, "#ff3028"); }
    box(12, 24, 6, 1, "#f75218", 0);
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
return dashcam_16bit;
},
function(){
const bauble_ornament_16bit = (() => {
  // 硝子の飾り玉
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
    const BLUE = ["#0a1448", "#122470", "#1c3ca0", "#2c60d0", "#54a0f4", "#a8dcff"];
    const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const cx = 34, cy = 39, R = 21;
    // 吊り輪と金具
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      dot(34 + Math.cos(a) * 4, 9.5 + Math.sin(a) * 4, a > 2 && a < 5 ? GOLD[3] : GOLD[2]);
      dot(34 + Math.cos(a) * 3, 9.5 + Math.sin(a) * 3, GOLD[1]);
    }
    const spin = f / N * TAU / 5;
    paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const nx = (x - cx) / R, ny = (y - cy) / R, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const nz = Math.sqrt(1 - d);
      let v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      if (d > 0.78 && nx + ny > 0.35) v = 0.55 + (nx + ny - 0.35) * 0.4;
      const lv = Math.max(0, Math.min(4, Math.floor((v + 0.3) * 3.6)));
      const lat = Math.asin(ny), lon = Math.asin(Math.max(-1, Math.min(1, nx / (Math.sqrt(1 - ny * ny) || 1)))) + spin;
      let silver = false;
      const step = TAU / 5;
      const du = ((lon % step) + step * 1.5) % step - step / 2;
      const a = du * Math.cos(lat) * R, b = (lat + 0.04) * R;
      const r = Math.hypot(a, b);
      if (r < 8) {
        const th = Math.atan2(b, a);
        const k = Math.abs((((th % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6);
        const off = (Math.PI / 6 - k) * r;
        if (off < 0.8 || r < 1.8 || (Math.abs(r - 4.5) < 0.7 && off < 2.2)) silver = true;
      }
      const zig = 0.64 + Math.abs(((lon * 9 / Math.PI) % 2 + 2) % 2 - 1) * 0.09;
      if (Math.abs(lat - zig) < 0.05 || Math.abs(lat + zig) < 0.05) silver = true;
      const dl = (((lon + step / 2) % step) + step) % step - step / 2;
      if (Math.hypot(dl * Math.cos(lat) * R, (lat - 0.38) * R) < 1.3 || Math.hypot(dl * Math.cos(lat) * R, (lat + 0.46) * R) < 1.3) silver = true;
      if (silver) return v > 0.55 ? "#ffffff" : v > 0.1 ? "#c8d4f0" : "#8090c0";
      return BLUE[lv];
    });
    // 映り込み
    ell(25, 29, 3.6, 5, "#a8dcff", 0);
    ell(24, 28, 1.8, 2.6, "#ffffff", 0);
    dot(29, 24, "#ffffff"); dot(21, 36, "#a8dcff"); dot(21, 37, "#a8dcff");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const a = u * Math.PI;
      const x = cx - Math.cos(a) * 16, y = cy + 8 + Math.sin(a) * 6 + k * 2;
      if (u > 0.08 && u < 0.92) { fx(x, y, "#ffffff"); fx(x + 1, y, "#a8dcff"); }
    }
    // 金具
    box(28, 13, 12, 7, GOLD, undefined, "h");
    for (let x = 30; x < 39; x += 2) path([[x, 15], [x, 18]], GOLD[0]);
    path([[28, 13], [39, 13]], GOLD[3]);
    for (let x = 28; x <= 40; x += 3) ell(x, 20, 1.6, 1.5, GOLD.slice(1), GOLD[0]);
    if (f % 24 < 10) star(46, 27, [1, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 24], "#a8dcff");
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
return bauble_ornament_16bit;
},
function(){
const gingerbread_house_16bit = (() => {
  // お菓子の家の置き飾り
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
    const BREAD = ["#6e3410", "#96501a", "#b86c28", "#d48a3c"];
    const ICE = ["#a8b4dc", "#cfd8f4", "#eef2ff", "#ffffff"];
    // 雪の台
    ell(34, 57, 26, 5, ICE);
    // 煙突
    box(44, 13, 7, 17, BREAD, undefined, "h");
    box(43, 11, 9, 4, ICE);
    // 壁と破風
    poly([[14, 33], [34, 14], [54, 33], [54, 57], [14, 57]], BREAD.slice(1));
    for (const [x, y] of [[19, 36], [49, 37], [21, 52], [47, 54], [34, 22], [28, 28], [42, 30]]) { dot(x, y, BREAD[0]); dot(x + 1, y + 1, BREAD[3]); }
    // 屋根の糖衣
    for (const s of [-1, 1]) {
      poly([[34, 7], [34 + s * 27, 32], [34 + s * 23, 37], [34, 16]], s < 0 ? ICE.slice(2) : ICE.slice(1, 3));
      for (let i = 1; i < 9; i++) {
        const x = 34 + s * i * 2.7, y = 15.5 + i * 2.3;
        ell(x, y, 1.6, 2.2, s < 0 ? "#ffffff" : "#cfd8f4", "#a8b4dc");
      }
      for (let i = 0; i < 4; i++) {
        const x = 34 + s * (4 + i * 6), y = 13 + i * 5.3;
        const c = [["#c12d18", "#f75218", "#ffbd5d"], ["#1f7a4a", "#2fb56a", "#9cf0b0"], ["#8a46c8", "#b476ee", "#dcb0ff"], ["#e8a418", "#ffd84a", "#fff6b0"]][(i + (s > 0 ? 2 : 0)) % 4];
        ell(x, y, 2.3, 2.3, c);
      }
    }
    ell(34, 9, 3.6, 3.6, ["#a3162a", "#d02432", "#ff6a58"]);
    dot(33, 8, "#ffffff");
    // 丸窓
    const glow = f % 24 < 12;
    ell(34, 27, 5, 5, "#ffffff");
    ell(34, 27, 3.6, 3.6, glow ? "#ffe466" : "#ffc52e", "#cf8d1e");
    path([[34, 24], [34, 30]], "#96501a"); path([[31, 27], [37, 27]], "#96501a");
    // 窓
    for (const x of [17, 43]) {
      box(x, 39, 8, 9, glow ? "#ffe466" : "#ffc52e", "#ffffff");
      box(x, 45, 8, 3, "#ffa81e", 0);
      path([[x + 4, 39], [x + 4, 47]], "#96501a"); path([[x, 43], [x + 7, 43]], "#96501a");
      path([[x - 1, 49], [x + 8, 49]], "#ffffff");
      dot(x + 1, 50, "#ffffff"); dot(x + 6, 50, "#ffffff");
    }
    // 扉
    poly([[29, 57], [29, 43], [31, 40], [34, 39], [37, 40], [39, 43], [39, 57]], ["#6e1424", "#a3162a", "#d02432"], "#ffffff", "h");
    dot(37, 49, "#ffcb3d"); dot(37, 50, "#cf8d1e");
    ell(34, 44, 1.8, 1.8, "#ffcb3d", 0);
    // 飴の杖
    for (const s of [-1, 1]) {
      const x = 34 + s * 23;
      for (let y = 43; y < 57; y++) for (let i = 0; i < 3; i++) dot(x - 1 + i, y, (y + i) % 5 < 2 ? "#d02432" : i === 2 ? "#cfd8f4" : "#ffffff");
      for (const [dx, dy] of [[0, -1], [-s, -2], [-s * 2, -2], [-s * 3, -1], [-s * 3, 0]]) { dot(x + dx, 43 + dy, "#d02432"); dot(x + dx, 44 + dy, "#ffffff"); }
    }
    // 飴玉
    for (const [x, c] of [[19, "#2fb56a"], [24, "#f75218"], [45, "#b476ee"], [50, "#ffd84a"]]) ell(x, 57, 2, 2, c);
    // 煙突の白い粉
    for (let i = 0; i < 5; i++) {
      const u = ((f * 1 + i * 9.6) % 48) / 48;
      const x = 47.5 + Math.sin(u * 6 + i) * 2 + u * 9, y = 9 - u * 5;
      const r = u < 0.6 ? 1.8 : 1;
      ell(x, y, r + 0.3, r, "#ffffff", 0);
      fx(x + 2, y + 1, "#cfd8f4");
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
return gingerbread_house_16bit;
},
function(){
const tiki_statue_16bit = (() => {
  // 南の島の木彫り神像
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
    const WOOD = ["#3c1c0c", "#602e14", "#85461e", "#aa642c", "#cc8a44"];
    const STONE = ["#4a4456", "#6a6478", "#8c869a"];
    ell(34, 58.5, 26, 3.5, STONE);
    // 松明
    for (const s of [-1, 1]) {
      const x = 34 + s * 21;
      seg(x, 28, x, 58, 1.8, ["#8a5a1c", "#c0892e", "#e4b454"]);
      for (let y = 36; y < 56; y += 7) box(x - 2, y, 4, 1, "#6e3a1c", 0);
      poly([[x - 5, 24], [x + 5, 24], [x + 3, 31], [x - 3, 31]], WOOD.slice(1, 4), undefined, "h");
      path([[x - 4, 25], [x + 4, 25]], "#ffcb3d");
      const ph = t * 4 + (s > 0 ? 2 : 0);
      const sw = Math.sin(ph) * 2.2, h = 12 + Math.sin(t * 3 + s) * 2;
      poly([[x - 5, 22], [x - 4, 18], [x - 1 + sw * 0.5, 17], [x + sw, 23 - h], [x + 2 + sw * 0.4, 16], [x + 4, 14 + Math.cos(ph)], [x + 5, 21], [x + 3, 24], [x - 3, 24]], ["#c12d18", "#f75218", "#ff8e17"], "#8a2410");
      ell(x + sw * 0.3, 20, 2.8, 4, "#ffbf2f", 0);
      ell(x + sw * 0.2, 21.5, 1.6, 2.4, "#fff09a", 0);
      const u = (f + (s > 0 ? 12 : 0)) % 24;
      fx(x + Math.sin(u * 0.5) * 3, 14 - u * 0.4, u < 12 ? "#ffbf2f" : "#f75218");
    }
    // 像
    poly([[24, 9], [28, 6], [40, 6], [44, 9], [46, 20], [44, 56], [47, 60], [21, 60], [24, 56], [22, 20]], WOOD.slice(1), undefined, "h");
    // 頭の飾り
    poly([[23, 9], [27, 4], [30, 9], [34, 4], [38, 9], [41, 4], [45, 9], [44, 13], [24, 13]], WOOD.slice(1, 4));
    path([[24, 14], [44, 14]], WOOD[0]); path([[24, 15], [44, 15]], WOOD[4]);
    // 太い眉
    poly([[23, 17], [33, 20], [33, 23], [23, 20]], WOOD.slice(2, 5), WOOD[0]);
    poly([[45, 17], [35, 20], [35, 23], [45, 20]], WOOD.slice(1, 4), WOOD[0]);
    // 渦彫りの目
    const gold = f % 24 >= 8 && f % 24 < 20;
    for (const x of [28, 40]) {
      ell(x, 26, 5, 4.6, gold ? "#ffcb3d" : "#d8b078", WOOD[0]);
      const spiral = [[x, 26], [x + 1, 26], [x + 1, 27], [x - 1, 27], [x - 2, 26], [x - 2, 24], [x, 23], [x + 2, 23], [x + 3, 25], [x + 3, 28], [x + 1, 29], [x - 2, 29]];
      path(spiral, gold ? "#8a4a0c" : WOOD[0]);
      if (gold) dot(x, 26, "#ffffff");
    }
    if (gold && f % 24 < 14) { star(24, 23, 2, "#fff09a"); star(44, 23, 2, "#fff09a"); }
    // 鼻
    poly([[32, 23], [36, 23], [38, 36], [36, 38], [32, 38], [30, 36]], WOOD.slice(2, 5), WOOD[0], "h");
    dot(31, 36, WOOD[0]); dot(37, 36, WOOD[0]);
    // 大きな口
    poly([[24, 40], [30, 39], [38, 39], [44, 40], [42, 48], [37, 51], [31, 51], [26, 48]], "#2a0c08", WOOD[4]);
    for (let x = 27; x < 42; x += 4) {
      poly([[x, 40], [x + 3, 40], [x + 3, 43], [x, 43]], "#f4e4c0", "#8a6a48");
      poly([[x, 46], [x + 3, 46], [x + 3, 49], [x, 49]], "#e0caa0", "#8a6a48");
    }
    path([[30, 45], [38, 45]], "#a3242a");
    // 腹の彫り
    path([[24, 53], [44, 53]], WOOD[0]); path([[24, 54], [44, 54]], WOOD[4]);
    for (let x = 24; x < 43; x += 5) path([[x, 59], [x + 2, 55], [x + 5, 59]], WOOD[0]);
    path([[23, 33], [27, 37]], WOOD[0]); path([[45, 33], [41, 37]], WOOD[0]);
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
return tiki_statue_16bit;
},
function(){
const onigawara_16bit = (() => {
  // 屋根の鬼瓦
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
    const SILVER = ["#2e3448", "#465066", "#647088", "#8a96ac", "#b4c0d2", "#e4ecf8"];
    const sheen = (f / N) * 110 - 25;
    const sil = (lo) => (x, y, v) => {
      const k = Math.floor(Math.max(0, Math.min(0.99, v)) * 3) + lo;
      const d = x + y * 0.6 - sheen;
      return SILVER[Math.min(5, k + (d > 0 && d < 7 ? 1 : 0) + (d > 2 && d < 4 ? 1 : 0))];
    };
    // 屋根の丸瓦
    poly([[8, 54], [60, 54], [62, 58], [6, 58]], sil(1));
    for (let x = 11; x <= 57; x += 9.2) ell(x, 58.5, 4.2, 3.6, sil(1));
    for (let x = 11; x <= 57; x += 9.2) ell(x, 58.5, 1.6, 1.4, SILVER[1], 0);
    // 瓦の本体
    poly([[12, 55], [8, 46], [13, 42], [9, 34], [14, 29], [13, 18], [22, 12], [34, 9], [46, 12], [55, 18], [54, 29], [59, 34], [55, 42], [60, 46], [56, 55]], sil(1));
    for (const s of [-1, 1]) {
      // 渦
      const x = 34 + s * 20;
      path([[x, 46], [x + s * 2, 47], [x + s * 2, 50], [x - s, 51], [x - s * 3, 49], [x - s * 3, 45], [x, 43], [x + s * 3, 45]], SILVER[0]);
      // 角
      poly([[34 + s * 5, 20], [34 + s * 9, 11], [34 + s * 17, 7], [34 + s * 23, 6], [34 + s * 18, 11], [34 + s * 16, 17], [34 + s * 13, 22]], ["#8a96ac", "#b4c0d2", "#e4ecf8", "#ffffff"], SILVER[0]);
      path([[34 + s * 9, 15], [34 + s * 13, 17]], SILVER[1]); path([[34 + s * 12, 11], [34 + s * 15, 13]], SILVER[1]);
      // 眉
      poly([[34 + s * 2, 27], [34 + s * 6, 21], [34 + s * 15, 20], [34 + s * 20, 25], [34 + s * 14, 24], [34 + s * 7, 26], [34 + s * 3, 30]], sil(3), SILVER[0]);
      // 頬と耳
      ell(34 + s * 15, 39, 6.5, 6, sil(2), SILVER[0]);
    }
    // 目
    const glance = f < 12 ? 0 : f < 22 ? -2 : f < 34 ? 2 : f < 40 ? 0 : 0;
    const flash = f >= 38 && f < 45;
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      ell(x, 31, 6, 5.2, sil(2), SILVER[0]);
      ell(x, 31, 4.2, 3.6, flash ? "#ffe466" : "#eef2fc", SILVER[0]);
      ell(x + glance, 31.3, 2, 2.3, "#1c2030", 0);
      dot(x + glance - 1, 30, "#ffffff");
      if (flash) star(x + 4, 27, f % 2 ? 2 : 3, "#ffe466");
    }
    // 鼻
    ell(34, 36, 5.5, 5, sil(3), SILVER[0]);
    ell(30.5, 38, 2.2, 2, sil(2), SILVER[0]); ell(37.5, 38, 2.2, 2, sil(2), SILVER[0]);
    dot(30, 39, SILVER[0]); dot(31, 39, SILVER[0]); dot(37, 39, SILVER[0]); dot(38, 39, SILVER[0]);
    path([[34, 25], [34, 29]], SILVER[1]);
    // 口と牙
    poly([[20, 43], [27, 42], [34, 43], [41, 42], [48, 43], [45, 50], [39, 53], [29, 53], [23, 50]], "#161826", SILVER[4]);
    for (let x = 25; x < 43; x += 4) { box(x, 43, 3, 3, sil(3), SILVER[1]); box(x, 50, 3, 2, sil(3), SILVER[1]); }
    poly([[22, 43], [26, 43], [24, 50]], "#f4f8ff", SILVER[0]);
    poly([[42, 43], [46, 43], [44, 50]], "#f4f8ff", SILVER[0]);
    poly([[27, 52], [30, 52], [28, 46]], "#f4f8ff", SILVER[0]);
    poly([[38, 52], [41, 52], [40, 46]], "#f4f8ff", SILVER[0]);
    ell(34, 49, 4, 2, ["#5a2a3a", "#8a3c4c"], 0);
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
return onigawara_16bit;
},
function(){
const african_wood_mask_16bit = (() => {
  // 彫刻の祭礼仮面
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
    const WOOD = ["#3a1a0c", "#5e2c14", "#844420", "#a86030", "#c88448"];
    const tilt = Math.sin(t) * 0.11;
    const cx = 34, cy = 32;
    const R = p => rot(p, cx, cy, tilt);
    const one = (x, y) => R([[x, y]])[0];
    const lit = Math.floor(f / 8) % 6;
    const hl = (i, c, h) => lit === i ? h : c;
    // 繊維の房
    const RAFFIA = [["#8a5a1c", "#c0892e", "#e8bc5c"], ["#9c6a24", "#d29c3c", "#f8d478"]];
    for (let i = 0; i < 15; i++) {
      const a = 0.12 + i / 14 * (Math.PI - 0.24);
      const p = one(34 + Math.cos(a) * 13, 39 + Math.sin(a) * 11);
      const sway = Math.sin(t + i * 0.4) * 2.2 - Math.cos(t) * 1.5;
      const len = 9 + (i % 3);
      const ex = p[0] + Math.cos(a) * 7 + sway, ey = Math.min(61, p[1] + len);
      seg(p[0], p[1], ex, ey, 1.3, RAFFIA[i % 2]);
      dot(ex, ey - 2, "#a3162a"); dot(ex - 1, ey - 2, "#a3162a");
    }
    // 頭頂の櫛飾り
    poly(R([[28, 13], [27, 6], [31, 9], [34, 4], [37, 9], [41, 6], [40, 13]]), WOOD.slice(1, 4));
    // 面
    poly(R([[24, 13], [29, 10], [39, 10], [44, 13], [48, 23], [47, 34], [43, 45], [39, 53], [34, 55], [29, 53], [25, 45], [21, 34], [20, 23]]), WOOD.slice(1), undefined, "h");
    // 耳
    for (const s of [-1, 1]) poly(R([[34 + s * 14, 23], [34 + s * 19, 26], [34 + s * 18, 35], [34 + s * 13, 34]]), WOOD.slice(1, 4));
    for (const s of [-1, 1]) { const p = one(34 + s * 17, 36); ell(p[0], p[1], 2, 2, ["#cf8d1e", "#ffcb3d", "#fff09a"]); }
    // 額の三角模様
    for (let i = 0; i < 5; i++) {
      const x = 25 + i * 4;
      poly(R([[x, 14], [x + 4, 14], [x + 2, 19]]), hl(0, i % 2 ? "#d02432" : "#f4e8c8", i % 2 ? "#ff6a58" : "#ffffff"), WOOD[0]);
    }
    path(R([[23, 21], [45, 21]]), hl(1, "#e8a418", "#fff09a"));
    path(R([[23, 22], [45, 22]]), hl(1, "#cf8d1e", "#ffcb3d"));
    // 目
    for (const s of [-1, 1]) {
      poly(R([[34 + s * 2, 28], [34 + s * 7, 24], [34 + s * 12, 27], [34 + s * 8, 31], [34 + s * 3, 30]]), hl(2, "#f4e8c8", "#fff09a"), WOOD[0]);
      path(R([[34 + s * 4, 28], [34 + s * 9, 28]]), "#1a0c08");
      path(R([[34 + s * 5, 27], [34 + s * 7, 27]]), "#1a0c08");
      // 頬の縞
      for (let k = 0; k < 3; k++) {
        path(R([[34 + s * 12, 33 + k * 3], [34 + s * 6, 36 + k * 3]]), hl(3, ["#f4e8c8", "#2b6fc0", "#f4e8c8"][k], ["#ffffff", "#8fd8ff", "#ffffff"][k]));
        path(R([[34 + s * 12, 34 + k * 3], [34 + s * 6, 37 + k * 3]]), WOOD[0]);
      }
    }
    // 鼻筋
    poly(R([[32, 22], [36, 22], [37, 39], [34, 41], [31, 39]]), hl(4, "#d02432", "#ff6a58"), WOOD[0], "h");
    for (let y = 24; y < 38; y += 4) { const p = one(34, y); dot(p[0], p[1], hl(4, "#f4e8c8", "#ffffff")); dot(p[0], p[1] + 1, "#f4e8c8"); }
    // 口
    poly(R([[29, 45], [34, 43], [39, 45], [34, 49]]), "#f4e8c8", WOOD[0]);
    path(R([[30, 45], [34, 46], [38, 45]]), "#1a0c08");
    path(R([[32, 44], [32, 48]]), "#8a6a48"); path(R([[36, 44], [36, 48]]), "#8a6a48");
    // 顎の点
    for (let i = 0; i < 3; i++) { const p = one(31 + i * 3, 52); ell(p[0], p[1], 1.2, 1.2, hl(5, "#e8a418", "#fff09a"), WOOD[0]); }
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
return african_wood_mask_16bit;
},
function(){
const carillon_bells_16bit = (() => {
  // 鐘を連ねたカリヨン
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
    const WOOD = ["#4a2410", "#743c1a", "#9c5a2a", "#c88440"];
    const BRONZE = ["#4a2c0c", "#7a4a12", "#a86c1c", "#d0982c", "#f4c850", "#fff0a0"];
    const PAT = ["#2e7a6a", "#4cac90"];
    // 屋根
    poly([[6, 15], [34, 5], [62, 15], [59, 18], [9, 18]], ["#1f4a56", "#2e6e78", "#46969c", "#70bcb8"]);
    path([[10, 15], [34, 7], [58, 15]], "#a8e0d8");
    ell(34, 5.5, 2, 2, ["#cf8d1e", "#ffcb3d", "#fff09a"]);
    // 柱と梁
    for (const x of [9, 55]) box(x, 17, 4, 42, WOOD, undefined, "h");
    box(12, 19, 44, 3, WOOD, undefined, "v");
    box(12, 36, 44, 3, WOOD, undefined, "v");
    box(6, 57, 56, 5, WOOD.slice(1), undefined, "v");
    for (const x of [12, 55]) { dot(x, 20, "#ffcb3d"); dot(x, 37, "#ffcb3d"); }
    const bells = [[19, 22, 4.5, 11, 0], [34, 22, 4.5, 11, 24], [49, 22, 4.5, 11, 8], [24, 39, 7.5, 15, 32], [44, 39, 7.5, 15, 16]];
    const rings = [];
    for (const [x, y, w, h, start] of bells) {
      const u = (f - start + 48) % 48;
      const ang = u < 24 ? Math.sin(u * Math.PI / 5) * 0.34 * (1 - u / 24) : 0;
      const R = p => rot(p, x, y, ang);
      const k = w / 7.5;
      seg(x, y - 1, x, y + 2, 0.8, "#2c2a3a", 0);
      poly(R([[x - w * 0.45, y + 3], [x - w * 0.25, y + 1], [x + w * 0.25, y + 1], [x + w * 0.45, y + 3], [x + w * 0.62, y + h * 0.65], [x + w, y + h - 1], [x + w, y + h], [x - w, y + h], [x - w, y + h - 1], [x - w * 0.62, y + h * 0.65]]), BRONZE.slice(1), undefined, "h");
      path(R([[x - w * 0.85, y + h - 2], [x + w * 0.85, y + h - 2]]), BRONZE[0]);
      path(R([[x - w * 0.55, y + h * 0.45], [x + w * 0.55, y + h * 0.45]]), PAT[0]);
      path(R([[x - w * 0.55, y + h * 0.45 + 1], [x - w * 0.1, y + h * 0.45 + 1]]), PAT[1]);
      path(R([[x - w * 0.3, y + 4], [x - w * 0.45, y + h * 0.7]]), BRONZE[5]);
      // 撞木
      const side = x < 34 ? -1 : 1;
      const gap = u < 3 ? 0 : u < 8 ? (u - 3) * 0.7 : u < 44 ? 3.5 : (48 - u) * 0.8;
      const hx = x + side * (w + 1.5 + gap * (k < 1 ? 0.7 : 1)), hy = y + h - 3;
      seg(hx + side * 2.5, hy - 5, hx, hy, 0.6, "#8a90a8", "#2c2a3a");
      ell(hx, hy, 1.8, 1.8, ["#3c3e52", "#8a90a8", "#c4cadc"]);
      if (u < 16) rings.push([x, y + h * 0.6, w, u, side]);
      if (u < 3) star(x + side * w, y + h - 3, 2, "#fff09a");
    }
    // 金の輪
    for (const [x, y, w, u, side] of rings) {
      const r = w + 1 + u * 0.55;
      for (let i = 0; i < 48; i++) {
        const a = i * TAU / 48;
        if (Math.abs(Math.sin(a)) > 0.72 || (u > 9 && i % 2)) continue;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (px > 6 && px < 62) fx(px, py, u < 7 ? "#ffe466" : "#f0a830");
      }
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
return carillon_bells_16bit;
}
]);
