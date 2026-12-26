window.pixelBatch("5201-16bit",[
function(){
const neti_pot_16bit = (() => {
  // 鼻うがいポット
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const W = ["#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
    const A = ["#2a63a8", "#3f8fd0", "#86cbf2", "#dff5ff"];
    const t = (f + 14) % 48;
    const tilt = sm(t, 0, 10) - sm(t, 36, 46);
    const a = -0.08 - 0.32 * tilt;
    rot(a, 40, 34);
    layer(() => {
      path([[50, 27], [56, 25], [59, 31], [57, 38], [50, 41]], 2.8, W);
    });
    layer(() => path([[36, 40], [27, 37], [20, 30], [13, 25]], [4.6, 2], W));
    layer(() => {
      ell(41, 46, 9, 3, W);
      ell(41, 34, 15, 13, W);
    });
    // 藍の帯模様
    for (let x = 28; x <= 54; x++) {
      const dy = Math.round(2.4 * Math.sin((x - 27) / 28 * Math.PI));
      px(x, 35 + dy, "#3f6fc0");
      px(x, 36 + dy, "#2a478c");
      if (x % 6 === 1) { px(x, 39 + dy, "#3f6fc0"); px(x - 1, 40 + dy, "#3f6fc0"); px(x + 1, 40 + dy, "#3f6fc0"); px(x, 41 + dy, "#3f6fc0"); }
    }
    layer(() => ell(41, 21.5, 9.5, 3.4, W));
    ell(41, 21.5, 7, 2, "#5a5478");
    ell(41, 22.4, 5.5, 1, "#3f8fd0");
    line(31, 28, 33, 25, "#ffffff");
    px(30, 31, "#ffffff");
    const tip = fwd(12, 24.5);
    rot();
    const flow = sm(t, 7, 12) - sm(t, 36, 42);
    if (flow > 0.05) {
      const x0 = tip[0] - 1, y0 = tip[1] + 1, H = 59 - y0;
      const head = t < 20 ? sm(t, 7, 13) : 1;
      const start = t > 36 ? sm(t, 36, 42) : 0;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = start + (head - start) * i / 10;
        pts.push([x0 - 5.5 * Math.sqrt(u), y0 + H * u]);
      }
      layer(() => {
        path(pts, [1.6 * flow + 0.3, 1.2], "#86cbf2");
        for (let i = 0; i < 10; i++) if ((i * 3 - f % 3 * 3 + 30) % 9 < 3) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#ffffff");
      }, "#2a63a8");
    }
    if (flow > 0.5) {
      for (let i = 0; i < 4; i++) {
        const u = ((f + i * 3) % 12) / 12, dir = i % 2 ? 1 : -1;
        const x = tip[0] - 4 + dir * (2 + (i > 1 ? 6 : 4) * u), y = 59 - 9 * Math.sin(u * Math.PI);
        fx(x, y, A[2]); fx(x, y + 1, A[1]);
      }
      const w = 5.5 + (f % 6 > 2 ? 1 : 0);
      layer(() => ell(tip[0] - 3, 60, w, 1.6, A[1]), "#2a478c");
      rect(Math.round(tip[0]) - 6, 59, 5, 1, A[3]);
    } else {
      const u = (f % 12) / 12;
      fx(tip[0] - 1, tip[1] + 2 + 12 * u * u, A[2]);
      fx(tip[0] - 1, tip[1] + 3 + 12 * u * u, A[1]);
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return neti_pot_16bit;
},
function(){
const dental_tray_16bit = (() => {
  // 歯型取りのトレー
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const M = ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
    const P = ["#a8385c", "#cf5478", "#ee7a98", "#ffa6b8", "#ffd5da"];
    const down = sm(f, 10, 18) - sm(f, 26, 34);
    const press = f >= 17 && f < 28 ? 1 : 0;
    const U = (cy, rx, ry) => {
      const p = [[34 - rx - 1, cy - 4]];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI - Math.PI * i / 12;
        p.push([34 + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      p.push([34 + rx + 1, cy - 4]);
      return p;
    };
    const spot = (cy, i) => {
      const a = Math.PI - Math.PI * (i + 0.15) / 8.3;
      return [34 + 21 * Math.cos(a), cy + 14 * Math.sin(a)];
    };
    layer(() => {
      path([[34, 54], [34, 60]], 4, M);
      ell(34, 59.5, 6, 2.8, M);
    });
    px(32, 59, M[0]); px(34, 59, M[0]); px(36, 59, M[0]);
    layer(() => path(U(41, 22, 15), 7.2, M));
    layer(() => path(U(40, 21.5, 14.5), 4.6 + press * 0.8, P), "#7d2a4a");
    const printed = f >= 26 || f < 12;
    if (printed) {
      for (let i = 0; i < 9; i++) {
        const [x, y] = spot(39.5, i);
        const w = i >= 3 && i <= 5 ? 1.7 : 2.3;
        ell(x, y, w, 2.3, P[0]);
        ell(x + 0.5, y + 0.6, w - 0.9, 1.3, "#c04a70");
        px(x - 1, y + 3, P[4]); px(x, y + 3, P[4]); px(x + 1, y + 3, P[4]);
      }
    }
    // 上から下りる歯の模型
    const oy = 12 + down * 26;
    layer(() => path(U(oy + 0.5, 21, 13), 4.3, ["#a8385c", "#d9587a", "#f5809a", "#ffadbb"]));
    for (let i = 0; i < 9; i++) {
      const [x, y] = spot(oy + 1.5, i);
      const front = i >= 3 && i <= 5;
      layer(() => ell(x, y, front ? 2.3 : 2.9, front ? 3.6 : 3, ["#a9a6c4", "#d5d6e8", "#f4f2ee", "#fffdf4", "#ffffff"]), "#8a5a78");
    }
    if (f >= 17 && f < 23) {
      const r = (f - 17) >> 1;
      for (const [x, y, dx] of [[6, 38, -1], [61, 38, 1], [9, 52, -1], [58, 52, 1]]) {
        fx(x + dx * r, y + r, "#ffcb3d"); fx(x + dx * (r + 1), y + r + 1, "#ffcb3d");
      }
    }
    if (f >= 34 && f < 46) spark(52, 45, Math.min(2, (f - 34) >> 1, (45 - f) >> 1), "#ffd5da");
    if (f < 9) spark(13, 44, Math.min(2, f >> 1, (8 - f) >> 1), "#ffd5da");
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dental_tray_16bit;
},
function(){
const fetal_doppler_16bit = (() => {
  // 胎児心音の聴取器
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const SK = ["#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8"];
    const W = ["#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
    const C = ["#1e5a6a", "#2c8a92", "#43b8b4", "#86e0d0"];
    const beat = f % 12;
    const thump = beat < 3 ? 1 : 0;
    layer(() => {
      poly([[5, 62], [5, 50], [9, 41], [16, 35], [25, 32], [35, 34], [43, 40], [48, 48], [50, 62]], (x, y) => {
        const v = 0.9 - Math.hypot(x - 21, y - 40) / 38;
        return pick(SK, v + 0.1);
      });
    });
    px(20, 50, SK[0]); px(21, 51, SK[0]); px(22, 51, SK[0]); px(23, 50, SK[0]); px(21, 50, "#c97a5c");
    line(24, 53, 25, 60, SK[1]);
    layer(() => {
      poly([[5, 57], [20, 60], [36, 59], [50, 55], [50, 62], [5, 62]], "#8fa6e8");
      line(5, 57, 20, 60, "#c4d4ff"); line(20, 60, 36, 59, "#c4d4ff"); line(36, 59, 50, 55, "#c4d4ff");
    });
    // コード
    const sway = Math.sin(f / 48 * TAU * 2);
    layer(() => path([[44, 30], [50, 37 + sway], [56, 40 + sway], [60, 36], [57, 30], [54, 27]], 1.3, C));
    layer(() => {
      poly([[44, 5], [60, 5], [62, 7], [62, 27], [60, 29], [44, 29], [42, 27], [42, 7]], (x, y) =>
        x < 44 || y < 7 ? W[4] : x > 59 || y > 26 ? W[1] : W[3]);
    });
    layer(() => rect(45, 8, 14, 11, "#1f3a52"));
    const heart = thump
      ? ["..###.###..", ".#########.", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."]
      : ["...........", "...##.##...", "..#######..", "..#######..", "...#####...", "....###....", ".....#....."];
    heart.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") px(46 + i, 10 + j, j < 3 ? "#ff9ab4" : "#f25a82");
    });
    px(49, 11, "#ffffff");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) px(46 + i * 2, 22 + j * 2, W[0]);
    ell(56, 23, 2.5, 2.5, C);
    // 探触子
    const push = thump ? 1 : 0;
    rot(0.7, 39, 35, -push, push);
    layer(() => {
      cyl(35, 22, 9, 11, W);
      rect(35, 27, 9, 2, C[2]);
      ell(39.5, 34, 7.5, 3.8, W);
    });
    rect(34, 35, 12, 1, C[1]);
    rot();
    // 鼓動の波
    for (let k = 0; k < 2; k++) {
      const r = 6 + ((beat + k * 6) % 12) * 1.25;
      if (r > 17) continue;
      for (let a = 2.95; a <= 4.3; a += 0.045) {
        const x = 35 + r * Math.cos(a), y = 39 + r * Math.sin(a);
        fx(x, y, "#ff5c8e");
        if (r < 14) fx(x + 1, y + 1, "#ffb0c8");
      }
    }
    // 心拍の線
    const wave = [0, 0, 0, -1, 0, 2, -7, 4, 0, 0, -2, -2];
    let last = null;
    for (let x = 5; x <= 37; x++) {
      const y = 16 + wave[(x + f) % 12];
      if (last !== null) {
        const lo = Math.min(y, last), hi = Math.max(y, last);
        for (let yy = lo; yy <= hi; yy++) { fx(x, yy, x > 30 ? "#ffd0dc" : "#ff5c8e"); }
      }
      fx(x, y, x > 30 ? "#ffd0dc" : "#ff5c8e");
      last = y;
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return fetal_doppler_16bit;
},
function(){
const thyroid_gland_16bit = (() => {
  // 甲状腺
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const C = ["#7a8ab0", "#a9bcd8", "#d3e0ee", "#eef6fc", "#ffffff"];
    const O = ["#8a1e2c", "#c23a2e", "#ec6434", "#ff9444", "#ffc070"];
    const p = Math.sin(f / 48 * TAU * 2);
    layer(() => {
      cyl(27, 17, 15, 43, ["#9a6a84", "#c79aa8", "#e9c3c6", "#ffe0da", "#fff0e8"]);
      ell(34, 59, 7, 3, "#c79aa8");
    });
    for (let y = 46; y <= 58; y += 5) {
      layer(() => {
        for (let x = 27; x <= 41; x++) {
          const d = Math.round(1.6 * Math.sin((x - 27) / 14 * Math.PI));
          px(x, y + d, C[x < 31 ? 3 : x < 36 ? 4 : x < 39 ? 2 : 1]);
          px(x, y + d + 1, C[x < 39 ? 2 : 1]);
        }
      });
    }
    layer(() => {
      poly([[24, 7], [30, 6], [34, 10], [38, 6], [44, 7], [42, 17], [40, 22], [28, 22], [26, 17]], (x, y) =>
        pick(C, 0.95 - Math.abs(x - 30) / 18 - (y - 6) / 60));
    });
    line(34, 11, 34, 19, C[1]);
    line(28, 23, 40, 23, C[0]);
    ell(34, 4.6, 8, 1.4, C[2]);
    for (const s of [-1, 1]) {
      const k = 1 + 0.07 * p;
      const X = d => 34 + s * d * k;
      const Y = v => 37 + (v - 37) * k;
      layer(() => {
        poly([[X(3), Y(36)], [X(7), Y(26)], [X(13), Y(16)], [X(18), Y(15)], [X(22), Y(20)], [X(24), Y(29)], [X(23), Y(40)],
          [X(19), Y(48)], [X(13), Y(53)], [X(8), Y(50)], [X(5), Y(44)], [X(2), Y(42)]], (x, y) => {
          const nx = (x - X(13)) / 13, ny = (y - Y(33)) / 20;
          return pick(O, 0.72 - 0.3 * nx - 0.35 * ny - 0.28 * (nx * nx + ny * ny));
        });
      });
      // 血管と小葉の凹凸
      line(X(15), Y(17), X(14), Y(26), "#b02a3a");
      line(X(14), Y(26), X(9), Y(33), "#b02a3a");
      line(X(14), Y(26), X(18), Y(32), "#b02a3a");
      for (const [dx, y] of [[18, 25], [11, 40], [17, 41], [13, 47], [8, 45], [20, 35]]) {
        px(X(dx), Y(y), O[4]); px(X(dx) + 1, Y(y), O[3]); px(X(dx), Y(y) + 2, O[1]); px(X(dx) + 1, Y(y) + 2, O[1]);
      }
      ell(X(17) - (s > 0 ? 2 : 0), Y(20), 1.5, 2, "#ffd89a");
    }
    layer(() => path([[28, 39], [34, 41], [40, 39]], 3.4 + 0.4 * p, O), "#8a1e2c");
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 14) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const a = [-0.9, -0.35, 0.15, 0.65, 1.0][i >> 1];
      const x = 34 + side * (18 + 11 * u * Math.cos(a)), y = 35 + (12 + 14 * u) * Math.sin(a) * 1.3;
      if (u < 0.3) spark(x, y, 1, "#ffcb3d", "#fff9d0");
      else if (u < 0.75) spark(x, y, 2 - (u > 0.55 ? 1 : 0), "#ffb13d", "#fff09a");
      else fx(x, y, "#ffcb3d");
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return thyroid_gland_16bit;
},
function(){
const dreadlocks_16bit = (() => {
  // 束ねたドレッドヘア
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const H = ["#35170f", "#56291a", "#7e4224", "#a96032", "#d08a4a"];
    const B = ["#6a3418", "#a4602a", "#d6974a", "#f7cd80"];
    const swing = Math.sin(f / 48 * TAU * 2);
    const lock = (x0, y0, x1, y1, r, lag, bead) => {
      const s = Math.sin(f / 48 * TAU * 2 - lag);
      const hop = Math.abs(Math.cos(f / 48 * TAU * 2 - lag)) * 1.6;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const bow = Math.sin(u * Math.PI) * (x1 - x0) * 0.22;
        pts.push([x0 + (x1 - x0) * u + bow + s * 4.2 * u * u, y0 + (y1 - y0) * u - hop * u * u]);
      }
      layer(() => {
        path(pts, [r, r - 0.7], H);
        // ねじれ目
        for (let i = 1; i < 8; i++) {
          const [x, y] = pts[i];
          line(x - r + 1, y - 1.5, x, y + 0.5, H[0]);
          line(x, y + 0.5, x + r - 1.5, y + 1.5, H[0]);
          px(x - 1, y - 2, H[4]); px(x - 2, y - 2.5, H[3]);
        }
      });
      for (const [i, col] of bead) {
        const [x, y] = pts[i];
        layer(() => ell(x, y, r + 0.6, 2.9, col === 1 ? B : col === 2 ? ["#7a1426", "#c02a38", "#f2554a", "#ffa184"] : ["#1d4a58", "#2c8a8a", "#4cc2ac", "#b0f0d0"]));
        px(x - 2, y - 1, "#fff6d8");
      }
      return pts[8];
    };
    const ends = [];
    ends.push(lock(27, 22, 11, 48, 4.2, 0.9, [[6, 1]]));
    ends.push(lock(41, 22, 57, 48, 4.2, 0.9, [[5, 2]]));
    ends.push(lock(30, 23, 22, 55, 4.6, 0.6, [[5, 3], [7, 1]]));
    ends.push(lock(38, 23, 46, 55, 4.6, 0.6, [[4, 1]]));
    ends.push(lock(34, 24, 34, 59, 5, 0.3, [[6, 2]]));
    // 結い上げた根元
    layer(() => ell(34 + swing, 12, 12, 8.5, H));
    for (let k = -2; k <= 2; k++) {
      line(34 + swing + k * 4, 6 + Math.abs(k), 34 + swing + k * 3, 12, H[0]);
      line(34 + swing + k * 3, 12, 34 + swing + k * 2.2, 18, H[0]);
      px(33 + swing + k * 4, 7 + Math.abs(k), H[4]);
    }
    const cords = [["#c02a38", "#ff6a55"], ["#cf8d1e", "#ffe466"], ["#2e7a46", "#85d45c"]];
    layer(() => {
      cords.forEach(([d, l], i) => {
        path([[24 + i * 0.5, 18 + i * 3], [34, 19.5 + i * 3], [44 - i * 0.5, 18 + i * 3]], 1.4, d);
        line(25, 17 + i * 3, 33, 18 + i * 3, l);
      });
    });
    layer(() => {
      path([[43, 21], [48 + swing * 2, 27], [49 + swing * 3, 32]], 0.9, "#f2554a");
      ell(49 + swing * 3, 34, 2.6, 2.6, B);
    });
    // 玉の鳴る合図
    const hit = f % 12;
    if (hit < 5) {
      const s = swing > 0 || (f % 24) < 12 ? 1 : -1;
      const x = 34 + s * 26, y = 36;
      for (let k = 0; k < 3; k++) {
        const d = hit > 2 ? 1 : 0;
        const vy = (k - 1) * 5;
        fx(x + s * (d + 0), y + vy, "#ffcb3d");
        fx(x + s * (d + 1), y + vy + (k - 1), "#ffcb3d");
        fx(x + s * (d + 2), y + vy + (k - 1), "#fff09a");
      }
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dreadlocks_16bit;
},
function(){
const shush_finger_16bit = (() => {
  // しーっの人差し指
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const SK = ["#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8"];
    const H = ["#2e1a2c", "#4c2a40", "#744058", "#a86078"];
    const near = sm(f, 4, 12) - sm(f, 34, 44);
    const wink = f >= 14 && f < 32;
    const bob = Math.round(near);
    layer(() => ell(34, 30.5, 27, 25.5, H));
    layer(() => {
      ell(9.5, 34, 4, 5.5, SK);
      ell(58.5, 34, 4, 5.5, SK);
    });
    layer(() => ell(34, 33, 23, 24, ["#d98d6a", "#f2b48c", "#ffd0a8", "#ffd0a8", "#ffe6c8"]));
    layer(() => {
      poly([[9, 30], [8, 18], [16, 8], [28, 4], [44, 5], [55, 12], [60, 26], [59, 32], [53, 22], [49, 17], [46, 22], [42, 15], [36, 20], [30, 14], [23, 21], [19, 17], [14, 26], [11, 33]], (x, y) =>
        pick(H, 0.85 - Math.hypot(x - 24, y - 8) / 45));
    });
    line(18, 11, 26, 7, H[3]); line(30, 7, 36, 7, H[3]); line(44, 9, 50, 13, H[3]);
    // 眉
    line(17, 24, 25, 22 + bob, H[1]);
    line(43, 22 + bob, 51, 24, H[1]);
    const eye = x => {
      layer(() => ell(x, 31, 3.6, 4.6, "#3a2040"));
      rect(x - 2, 28, 2, 3, "#ffffff");
      px(x + 1, 33, "#c890c0"); px(x + 2, 32, "#c890c0");
      line(x - 4, 26, x + 3, 26, K);
    };
    eye(22);
    if (wink) {
      line(42, 30, 45, 33, K); line(45, 33, 49, 31, K); line(42, 31, 45, 34, K); line(45, 34, 49, 32, K);
      line(49, 31, 51, 29, K);
      if (f < 22) spark(56, 24, Math.min(2, (f - 14) >> 1, (21 - f) >> 1), "#ffcb3d");
    } else eye(46);
    for (const x of [16, 52]) {
      ell(x, 39, 4, 2, "#ff9a94");
      line(x - 2, 40, x - 1, 38, "#f2706e"); line(x + 1, 40, x + 2, 38, "#f2706e");
    }
    // すぼめた唇
    layer(() => ell(34, 43, 6.5 - near, 4.4, ["#a8344e", "#d94a62", "#f26c78", "#ff9a98"]), "#8a3a48");
    line(29, 43, 39, 43, "#8a2a44");
    // 人差し指と手
    const y = 60 - 4 - near * 2.5;
    const dy = Math.round(y - 56);
    layer(() => path([[36, 57 + dy], [37, 54 + dy]], 6.8, SK));
    layer(() => path([[34, 53 + dy], [34, 38 + dy]], [3.9, 3.3], SK));
    ell(34, 37.6 + dy, 1.9, 2.3, "#ffc4bc");
    px(33, 36 + dy, "#fff0e8");
    line(32, 46 + dy, 35, 46 + dy, SK[1]);
    for (let i = 0; i < 3; i++) {
      layer(() => path([[38, 52 + dy + i * 3.6], [45 - i, 52 + dy + i * 3.6]], 2.3, SK), "#9a5040");
    }
    layer(() => path([[28, 58 + dy], [33, 54 + dy], [39, 56 + dy]], [3.2, 2.6], SK), "#9a5040");
    // 息の線
    if (near > 0.4) {
      const k = (f % 8) >> 1;
      for (let i = 0; i < 3; i++) {
        const vy = (i - 1) * 4;
        const x0 = 25 - k * 2 - 3;
        for (let j = 0; j < 4; j++) {
          fx(x0 - j, 45 + vy + Math.round((i - 1) * j * 0.5), j < 2 ? "#4580dc" : "#72b4f5");
        }
      }
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return shush_finger_16bit;
},
function(){
const forked_tongue_16bit = (() => {
  // 二又の蛇の舌
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const G = ["#1d4a36", "#2a7240", "#43a047", "#72c84c", "#b4e86a"];
    const Y = ["#a87a22", "#d8ac34", "#f7d65a", "#fff09a"];
    const R = ["#8a1230", "#c42038", "#ee3c48", "#ff7a70"];
    const c = (f + 7) % 24;
    const out = c < 18 ? sm(c, 0, 4) * (1 - sm(c, 14, 18)) : 0;
    const ext = 0.25 + 0.75 * (f % 48 < 24 ? out : out * 0.9);
    const wob = Math.sin(f * TAU / 4) * 2.6 * out;
    const gape = Math.round(out);
    // 首
    layer(() => path([[50, 30], [55, 40], [52, 51], [42, 56], [30, 57]], [10, 6], G));
    layer(() => path([[48, 42], [47, 50], [40, 54], [31, 56]], [3.4, 2.4], Y));
    for (let x = 33; x <= 46; x += 4) line(x, 53 - (x - 33) / 5, x + 1, 59 - (x - 33) / 3, Y[0]);
    // 口の中
    layer(() => poly([[18, 33], [46, 30], [48, 40], [22, 45 + gape]], (x, y) => x > 40 ? "#4a1030" : "#7a1c3c"));
    // 下あご
    layer(() => {
      poly([[21, 43 + gape], [30, 42 + gape], [40, 39], [50, 34], [53, 42], [46, 48], [34, 50 + gape], [25, 48 + gape]], (x, y) =>
        y > 45 + gape ? pick(Y, 1.05 - x / 80) : pick(G, 0.85 - x / 110));
    });
    line(22, 43 + gape, 30, 42 + gape, "#e88a9a");
    line(30, 42 + gape, 42, 38, "#e88a9a");
    // 舌
    const x0 = 42, y0 = 38, fork = 40 - 35 * ext - 3;
    const bx = Math.max(12, fork + 7);
    const by = 39 + wob * 0.5;
    layer(() => {
      path([[x0, y0], [30, 39], [bx, by]], [2.8, 1.8], R);
      path([[bx, by - 0.5], [bx - 4, by - 2], [bx - 8, by - 5 + wob]], [1.6, 0.6], R);
      path([[bx, by + 0.5], [bx - 4, by + 2], [bx - 8, by + 5 + wob]], [1.6, 0.6], R);
    }, "#4a0c24");
    line(bx + 1, Math.round(by), 34, 39, "#ff9a88");
    // 上あごと頭
    layer(() => {
      poly([[15, 29], [17, 23], [24, 19], [32, 17], [38, 11], [48, 9], [57, 13], [62, 22], [61, 32], [54, 37], [46, 34], [38, 33], [26, 35], [18, 34]], (x, y) => {
        const v = 1.02 - Math.hypot(x - 32, y - 12) / 42;
        return pick(G, v);
      });
    });
    line(17, 33, 26, 34, G[4]); line(26, 34, 40, 32, G[3]); line(40, 32, 52, 36, G[1]);
    // うろこ
    for (const [x, y] of [[40, 14], [46, 13], [52, 16], [44, 17], [56, 21], [50, 27], [55, 29], [44, 28], [30, 21], [25, 24]]) {
      px(x - 1, y, G[1]); px(x, y + 1, G[1]); px(x + 1, y, G[1]); px(x, y - 1, G[4]);
    }
    // 牙
    for (const x of [20, 27]) {
      layer(() => poly([[x, 34], [x + 3, 34], [x + 1, 39]], "#fffaf0"), "#4a1030");
    }
    // 目
    layer(() => ell(37, 21, 5.5, 5, Y));
    line(29, 15, 42, 15, G[0]); line(30, 14, 41, 14, G[1]);
    const blink = f >= 34 && f < 36;
    if (blink) {
      ell(37, 21, 5.5, 5, G[2]);
      line(32, 22, 42, 22, K);
    } else {
      rect(36, 18, 2, 7, "#1a0c18");
      px(35, 19, "#ffffff"); px(35, 20, "#ffffff");
    }
    px(19, 25, K); px(20, 25, K); px(19, 24, G[0]);
    line(21, 21, 25, 20, G[4]);
    ell(43, 25, 2.2, 1.3, "#e8805a");
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return forked_tongue_16bit;
},
function(){
const luminol_glow_16bit = (() => {
  // ルミノール発光実験
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const D = ["#141430", "#24244c", "#3a3c70"];
    const E = ["#1c3a8a", "#2a68cc", "#38a8f0", "#7ce4ff", "#e6ffff"];
    const ph = f / 48 * TAU;
    const half = y => y < 29 ? 6.5 : 6.5 + (y - 29) * 0.66;
    const body = [[27, 19], [39, 19], [39, 29], [59, 56], [57, 60], [53, 62], [13, 62], [9, 60], [7, 56], [27, 29]];
    layer(() => poly(body, (x, y) => (x < 33 - half(y) * 0.55 ? D[2] : x > 33 + half(y) * 0.6 ? D[0] : D[1])));
    // 渦を巻く発光
    const top = 34 + Math.round(Math.sin(ph * 2));
    for (let y = top; y <= 60; y++) {
      const w = half(y) - 3;
      for (let x = Math.ceil(33 - w); x <= 33 + w; x++) {
        const dx = x - 33, dy = (y - 50) * 1.45;
        const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const s = Math.sin(a * 2 + r * 0.42 - ph * 4);
        let v = 0.5 + 0.3 * s + 0.32 * (1 - r / 24);
        if (y === top + 0 || (y === top + 1 && (x + f) % 7 < 4)) v = 0.95;
        px(x, y, pick(E, v - 0.05));
      }
    }
    // ガラスの反射
    line(29, 22, 29, 29, "#8fa0e0");
    line(28, 31, 12, 55, "#8fa0e0");
    line(29, 33, 24, 40, "#c8d4ff");
    px(11, 57, "#c8d4ff");
    for (let y = 42; y <= 56; y += 7) line(Math.round(33 + half(y) - 6), y, Math.round(33 + half(y) - 3), y, "#c8d4ff");
    layer(() => ell(33, 19, 9, 2.6, D[2]));
    ell(33, 19, 6.5, 1.4, E[3]);
    // 注ぐ試験管
    rot(-0.95, 49, 9);
    layer(() => {
      cyl(45, 1, 9, 17, ["#4a5890", "#7c8cc0", "#b4c4e8", "#e6f0ff"]);
      ell(49, 1.5, 4, 2.5, "#b4c4e8");
      rect(46, 7, 7, 11, E[2]);
      rect(46, 7, 7, 1, E[4]);
      rect(47, 8, 1, 9, E[3]);
      ell(49, 18, 5.5, 1.6, "#e6f0ff");
    });
    const tip = fwd(46, 18);
    rot();
    layer(() => {
      path([[tip[0], tip[1] + 1], [35.5, 14], [33, 20]], 1.2, E[3]);
      for (let i = 0; i < 3; i++) {
        const u = ((f + i * 4) % 12) / 12;
        px(tip[0] + (33 - tip[0]) * u, tip[1] + 1 + (19 - tip[1]) * u * u, E[4]);
      }
    }, E[1]);
    // こぼれる光の粒
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 33 + s * (9 + 17 * u + 2 * Math.sin(ph * 3 + i));
      const y = 19 - 9 * Math.sin(u * Math.PI) + 16 * u * u + (i % 3) * 2;
      if (i % 3 === 0) spark(x, y, u < 0.6 ? 2 : 1, E[2], E[4]);
      else if (u < 0.7) { fx(x, y, E[3]); fx(x + 1, y, E[2]); fx(x, y + 1, E[2]); fx(x + 1, y + 1, E[1]); }
      else fx(x, y, E[2]);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((f + i * 10) % 24) / 24;
      const x = 24 + i * 4.6 + Math.sin(u * TAU) * 2, y = 58 - u * 20;
      if (y > top + 2) { px(x, y, E[4]); }
    }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return luminol_glow_16bit;
},
function(){
const newton_disc_16bit = (() => {
  // ニュートンの色円盤
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const W = ["#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477"];
    const M = ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa"];
    const cols = ["#e8283c", "#ff8a1e", "#ffe030", "#38c050", "#20b4d8", "#3858d8", "#9a40c8"];
    const u = f / 48;
    const speed = (1 - Math.cos(u * TAU)) / 2;
    const ang = TAU * 3 * (u - Math.sin(u * TAU) / TAU) + 0.25;
    const blur = Math.round(sm(speed, 0.25, 0.95) * 4);
    const mix = (c, k) => {
      const n = parseInt(c.slice(1), 16);
      return "#" + [16, 8, 0].map(s => {
        const v = (n >> s) & 255;
        return Math.round(v + (248 - v) * k).toString(16).padStart(2, "0");
      }).join("");
    };
    const tint = cols.map(c => mix(c, blur * 0.21));
    layer(() => {
      cyl(30, 40, 9, 18, M);
    });
    layer(() => {
      poly([[15, 56], [53, 56], [57, 60], [57, 63], [11, 63], [11, 60]], (x, y) => y < 58 ? W[4] : y < 61 ? W[2] : W[1]);
    });
    layer(() => ell(34, 27, 25, 25, M));
    layer(() => {
      area(12, 5, 56, 49, (x, y) => {
        const dx = x - 34, dy = y - 27, r = Math.hypot(dx, dy);
        if (r > 21.8) return null;
        let a = (Math.atan2(dy, dx) - ang) / TAU * 7;
        a = ((a % 7) + 7) % 7;
        const i = Math.floor(a);
        let c = tint[i];
        if (blur < 2 && a - i < 0.09 * 7 / Math.max(3, r / 3)) c = mix(cols[i], 0.5);
        if (blur >= 2) {
          const ring = (r + 0.5) % 6;
          if (ring < 1 && blur < 4) c = mix(cols[(Math.floor(r / 6) + i) % 7], 0.45);
          else if (ring < 1) c = "#dfe4f4";
        }
        if (r > 19.6 && dx + dy > 4) c = mix(c, 0) === c && blur < 3 ? c : "#cfd6ea";
        return c;
      });
    });
    layer(() => ell(34, 27, 4.5, 4.5, M));
    px(33, 26, "#ffffff"); px(34, 27, M[0]);
    // 光沢
    for (let a = 3.5; a <= 4.5; a += 0.05) px(34 + 18 * Math.cos(a), 27 + 18 * Math.sin(a), "#ffffff");
    px(34 + 18 * Math.cos(4.75), 27 + 18 * Math.sin(4.75), "#ffffff");
    // 手回しハンドル
    const h = ang / 3;
    layer(() => ell(48, 53, 6, 6, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]));
    line(34, 50, 46, 52, "#3a3050"); line(34, 51, 46, 53, "#3a3050");
    const kx = 48 + 6.5 * Math.cos(h * 2), ky = 53 + 6.5 * Math.sin(h * 2);
    layer(() => path([[48, 53], [kx, ky]], 1.4, M));
    layer(() => ell(kx, ky, 2.8, 2.8, ["#7a1426", "#c02a38", "#f2554a", "#ffa184"]));
    px(48, 53, K);
    if (speed > 0.55) {
      const k = (f % 4);
      for (let a = -0.5; a <= 0.3; a += 0.07) {
        fx(34 + 29 * Math.cos(a + k * 0.12), 27 + 29 * Math.sin(a + k * 0.12), "#8fa0c8");
        fx(34 + 29 * Math.cos(a + Math.PI + k * 0.12), 27 + 29 * Math.sin(a + Math.PI + k * 0.12), "#8fa0c8");
      }
    }
    if (speed > 0.9) spark(55, 8, f % 2 + 1, "#ffcb3d", "#fff09a");
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return newton_disc_16bit;
},
function(){
const capillary_tubes_16bit = (() => {
  // 毛細管現象の実験
  const S = 68, D = 72, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const base = new Array(S * S).fill("");
  const post = [];
  const RGB = {};
  let g = base, T = null;

  const sm = (t, a, b) => {
    let u = (t - a) / (b - a);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    return u * u * (3 - 2 * u);
  };
  // 回転と平行移動（引数なしで解除）
  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function px(x, y, c) {
    const p = fwd(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    if (c && X >= 0 && Y >= 0 && X < S && Y < S) g[Y * S + X] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(S - 1, Math.ceil(e) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let lx = x, ly = y;
        if (T) {
          const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
          lx = T.ox + dx * T.c + dy * T.s;
          ly = T.oy - dx * T.s + dy * T.c;
        }
        if (lx < x0 - 0.49 || lx > x1 + 0.49 || ly < y0 - 0.49 || ly > y1 + 0.49) continue;
        const c = fn(lx, ly, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function pick(r, v) {
    const n = r.length, k = Math.floor(v * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 面取りした板（r = [影, 地, 光]）
  function bev(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, (lx, ly) =>
      ly > y + h - 1.6 || lx > x + w - 1.6 ? r[0] : ly < y + 0.6 || lx < x + 0.6 ? r[2] : r[1]);
  }
  // 縦向きの円筒
  function cyl(x, y, w, h, r) {
    area(x, y, x + w - 1, y + h - 1, lx => pick(r, 0.96 - Math.abs((lx - x) / Math.max(1, w - 1) - 0.3) * 1.3));
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.04) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - d)));
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    });
  }
  // 太さのある折れ線。r は数値か [始点, 終点]
  function path(p, r, c) {
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const R = Math.max(r0, r1), n = p.length - 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 0.25, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - ax - dx * t, oy = y - ay - dy * t, rr = r0 + (r1 - r0) * (i + t) / n;
        const d = Math.sqrt(ox * ox + oy * oy) - rr;
        if (d < best) { best = d; nx = ox / (rr || 1); ny = oy / (rr || 1); }
      }
      if (best >= 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに輪郭をつけて重ねる
  function layer(fn, oc = K) {
    const prev = g, L = new Array(S * S).fill("");
    g = L;
    fn();
    g = prev;
    for (let i = 0; i < S * S; i++) {
      if (L[i]) prev[i] = L[i];
      else if (oc && ((i % S > 0 && L[i - 1]) || (i % S < S - 1 && L[i + 1]) || (i >= S && L[i - S]) || (i < S * S - S && L[i + S]))) prev[i] = oc;
    }
  }
  // 輪郭の後に載せる光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    fx(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function put(i, c) {
    let p = RGB[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = RGB[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const d = img.data, o = i * 4;
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  // 68px の作画面を 72px の中央へ（周囲 2px は余白）
  function flush() {
    img.data.fill(0);
    const at = (x, y) => x >= 0 && y >= 0 && x < S && y < S ? base[y * S + x] : "";
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const u = x - 2, v = y - 2, c = at(u, v);
        if (c) put(y * D + x, c);
        else if (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1)) put(y * D + x, K);
      }
    }
    for (const q of post) {
      const x = q[0] + 2, y = q[1] + 2;
      if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) put(y * D + x, q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function (f) {
    const G = ["#6e90c0", "#a8c8ec", "#d4e8fc", "#ffffff"];
    const L = ["#8a1858", "#c4287a", "#ee4c9c", "#ff8cc4", "#ffd0e8"];
    const ph = f / 48 * TAU;
    layer(() => {
      ell(34, 57, 29, 6.5, G);
      rect(5, 50, 59, 8, G[1]);
      rect(5, 50, 3, 8, G[2]);
      rect(61, 50, 3, 8, G[0]);
    });
    layer(() => ell(34, 50.5, 29, 6, G[2]));
    ell(34, 51, 26, 4.4, L[2]);
    for (let x = 10; x <= 58; x++) {
      const y = 55 + Math.round(2.5 * Math.sin((x - 6) / 57 * Math.PI));
      px(x, y, L[1]); px(x, y + 1, L[2]); px(x, y - 1, L[3]);
    }
    const tubes = [[9, 13, 44], [27, 9, 33], [41, 7, 22], [53, 5, 11]];
    tubes.forEach(([x, w, top], i) => {
      const lv = top + Math.round(1.4 * Math.sin(ph * 2 + i * 1.4));
      layer(() => {
        rect(x, 5, w, 48, "#d4e8fc");
        rect(x, 5, 1, 48, G[1]);
        rect(x + w - 2, 5, 2, 48, G[1]);
        cyl(x + 1, lv + 1, w - 2, 52 - lv, L);
        // 凹んだ液面
        for (let k = 1; k < w - 1; k++) {
          const t = (k - 1) / Math.max(1, w - 3) * 2 - 1;
          const d = Math.round(t * t * (w > 8 ? 1.4 : 2));
          for (let y = lv + 1 - d; y <= lv + 1; y++) px(x + k, y, L[2]);
          px(x + k, lv + 1 - d, L[4]);
          px(x + k, lv + 2 - d, L[3]);
        }
        ell(x + (w - 1) / 2, 5, w / 2 - 0.5, 1.6, G[3]);
        if (w > 5) ell(x + (w - 1) / 2, 5, w / 2 - 2, 0.6, G[1]);
      }, "#35507e");
      line(x + 2, 9, x + 2, Math.max(9, lv - 4), "#ffffff");
      // 管の中を昇る光
      const gy = 48 - ((f + i * 12) % 24) / 24 * (48 - lv - 4);
      px(x + Math.floor(w / 2), gy, L[4]); px(x + Math.floor(w / 2), gy + 1, L[3]);
      ell(x + (w - 1) / 2, 52.5, w / 2 + 1.2 + (f % 12 > 5 ? 0.5 : 0), 1.4, L[3]);
      spark(x + 2, lv - 1, (f + i * 12) % 48 < 4 ? 2 : (f + i * 12) % 48 < 8 ? 1 : -1, L[3], "#ffffff");
    });
    line(12, 55, 18, 57, "#ffffff");
    line(22, 58, 24, 58, "#ffffff");
    const sx = 8 + (f % 48);
    if (sx < 58) { px(sx, 52, L[4]); px(sx + 1, 52, L[4]); }
  };

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    g = base;
    T = null;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return capillary_tubes_16bit;
}
]);
