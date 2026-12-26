window.pixelBatch("5221-16bit",[
function(){
const step_stool_16bit = (() => {
  // 折りたたみ踏み台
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
    const R = ["#6a1020", "#a81c2c", "#e03a36", "#ff6a50", "#ffa888"];
    const S1 = ["#5a5470", "#b7b9d2", "#e4e8f4", "#ffffff"];
    const LIT = ["#a86a12", "#ffb830", "#ffe452", "#fffbd0"];
    // 0 で畳み、1 で開く
    const t = (f + 4) % 48;
    const o = t < 28 ? 1 : t < 34 ? 1 - sm(t, 27, 34) : t < 38 ? 0 : sm(t, 37, 43);
    const lit = f < 8 ? 0 : f < 16 ? 1 : f < 22 ? 2 : -1;
    const top = [34, 14 - (1 - o) * 4];
    const spread = 4 + 14 * o;
    const floor = 58;
    const frame = (dx, dy, c) => {
      const a = [top[0] - 6 + dx, top[1] + dy], b = [top[0] + 6 + dx, top[1] + dy];
      layer(() => path([b, [34 + spread + dx, floor + dy]], 2.2, c));
      layer(() => path([a, [34 - spread + dx, floor + dy]], 2.4, c));
      layer(() => path([[34 - spread * 0.5 + dx, 40 + dy], [34 + spread * 0.62 + dx, 40 + dy]], 1.2, c));
      for (const x of [34 - spread, 34 + spread]) {
        layer(() => ell(x + dx, floor + dy + 2, 3, 1.8, ["#1c1828", "#332e46", "#504a68", "#787296"]));
      }
    };
    frame(8, -4, [R[0], R[0], R[1], R[2]]);
    // 踏み板（手前の脚の高さに合わせる）
    const step = (k, n) => {
      const h = k;
      const x = top[0] - 6 + (34 - spread - (top[0] - 6)) * h;
      const y = top[1] + (floor - top[1]) * h;
      const w = 4 + 15 * o, d = 1 - o;
      const c = lit === n ? LIT : S1;
      const rise = d * 11;
      layer(() => {
        poly([[x - 3, y], [x + w, y - rise], [x + w + 8, y - 4 - rise], [x + 5, y - 4]], (px0, py0) => c[2]);
        line(x + 5, y - 4, x + w + 8, y - 4 - rise, c[3]);
        for (let i = 2; i < w; i += 4) line(x + i, y - 1 - rise * i / w, x + i + 4, y - 3 - rise * i / w, c[1]);
      });
      layer(() => poly([[x - 3, y], [x + w, y - rise], [x + w, y + 3 - rise], [x - 3, y + 3]], (px0, py0) => py0 < y - rise / 2 + 1 ? R[3] : R[2]));
      if (lit === n) {
        spark(x + w + 10, y - 7, 1 + (f % 4 < 2 ? 1 : 0), "#ffb830", "#fffbd0");
        spark(x - 6, y - 3, 1, "#ffb830", "#fffbd0");
      }
    };
    step(0.7, 0);
    step(0.36, 1);
    frame(0, 0, R);
    // 天板
    layer(() => {
      poly([[top[0] - 10, top[1] - 1], [top[0] + 7, top[1] - 1], [top[0] + 16, top[1] - 6], [top[0] - 1, top[1] - 6]], lit === 2 ? LIT[2] : S1[2]);
      line(top[0] - 1, top[1] - 6, top[0] + 16, top[1] - 6, lit === 2 ? LIT[3] : S1[3]);
    });
    layer(() => {
      poly([[top[0] - 10, top[1] - 1], [top[0] + 7, top[1] - 1], [top[0] + 7, top[1] + 3], [top[0] - 10, top[1] + 3]], (x, y) => y < top[1] + 1 ? R[3] : R[2]);
      poly([[top[0] + 7, top[1] - 1], [top[0] + 16, top[1] - 6], [top[0] + 16, top[1] - 2], [top[0] + 7, top[1] + 3]], R[1]);
    });
    layer(() => ell(top[0] - 4, top[1] + 6, 2, 2, ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa"]));
    if (lit === 2) { spark(top[0] - 12, top[1] - 6, 2, "#ffb830", "#fffbd0"); spark(top[0] + 19, top[1] - 8, 2, "#ffb830", "#fffbd0"); }
    // ぱたんと開いた合図
    if (t >= 42 || t < 2) {
      const k = t >= 42 ? t - 42 : t + 6;
      for (const s of [-1, 1]) {
        const x = 34 + s * (spread + 6 + k * 0.6);
        for (let j = 0; j < 3; j++) { fx(x + s * j, 60 - j, "#8fa0c8"); fx(x + s * j, 55 - j * 2, "#8fa0c8"); }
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
return step_stool_16bit;
},
function(){
const technical_pen_16bit = (() => {
  // 製図用の極細ペン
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
    const B = ["#0c0c18", "#1c1c30", "#34344e", "#5a5a7c", "#9a9ac0"];
    const M = ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
    const INK = "#1a1440";
    // 紙
    layer(() => poly([[5, 26], [42, 21], [47, 60], [10, 64]], (x, y) => x + y > 100 ? "#d5d9e8" : "#f8f6ee"));
    layer(() => poly([[40, 60], [47, 60], [46, 53]], "#b7b9d2"), "#7d7a9a");
    const t = (f + 30) % 48;
    const prog = Math.min(1, t / 40);
    const spiral = u => {
      const a = u * TAU * 2.6, r = 1 + 14.5 * u;
      return [25 + r * Math.cos(a), 43 + r * Math.sin(a) * 0.93];
    };
    const fade = sm(t, 44, 48);
    let prev = spiral(0);
    for (let i = 1; i <= 160; i++) {
      const u = prog * i / 160, p = spiral(u);
      if (i / 160 >= fade) {
        line(prev[0], prev[1], p[0], p[1], INK);
        px(Math.round(p[0]), Math.round(p[1]) + 1, "#4a3c90");
        px(Math.round(p[0]), Math.round(p[1]), INK);
      }
      prev = p;
    }
    const lift = sm(t, 40, 44) - sm(t, 45, 48);
    const end = spiral(prog), start = spiral(0);
    const back = sm(t, 41, 48);
    const x = end[0] + (start[0] - end[0]) * back, y = end[1] + (start[1] - end[1]) * back - lift * 3;
    const at = d => [x + d * 0.7, y - d * 0.72];
    layer(() => path([at(0), at(6)], 0.6, M));
    layer(() => path([at(6), at(11)], [1.6, 3], M));
    layer(() => path([at(11), at(15)], 3.4, M));
    layer(() => path([at(15), at(32)], 4.2, B));
    // 色帯
    layer(() => path([at(19), at(23)], 4.3, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]), null);
    layer(() => path([at(25), at(26)], 4.3, ["#7a1426", "#c02a38", "#f2554a", "#ffa184"]), null);
    layer(() => path([at(32), at(35)], 3.2, M));
    const a = at(16), b = at(30);
    line(a[0] - 2, a[1] - 2, b[0] - 2, b[1] - 2, "#b8b8e0");
    const g = at(12);
    px(g[0] - 1, g[1] - 2, "#ffffff"); px(g[0], g[1] - 3, "#ffffff");
    for (let d = 13; d <= 14; d++) { const q = at(d); line(q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2, M[0]); }
    spark(at(28)[0] - 3, at(28)[1] - 4, f % 24 < 8 ? [1, 2, 2, 1][(f % 8) >> 1] : -1, "#72b4f5");
    if (t < 40) { fx(x - 2, y + 1, "#4a3c90"); if (f % 4 < 2) fx(x - 2, y - 1, "#4a3c90"); }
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
return technical_pen_16bit;
},
function(){
const watoji_book_16bit = (() => {
  // 和綴じの帳面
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
    const N = ["#10163a", "#1c2a62", "#2c408c", "#4460b8", "#7e9ae0"];
    const P = ["#a89878", "#d8c8a4", "#f2e6c8", "#fffaea"];
    const tight = f < 20 ? sm(f, 3, 8) - sm(f, 12, 18) : 0;
    // 本文の小口と裏表紙
    layer(() => poly([[10, 22], [52, 17], [60, 56], [18, 62]], (x, y) => N[1]));
    layer(() => poly([[10, 20], [52, 15], [59, 54], [17, 60]], (x, y) => (Math.floor(y - x * 0.13) % 2 ? P[2] : P[1])));
    // 表紙
    const C = [[9, 15], [50, 9], [57, 50], [16, 56]];
    layer(() => {
      poly(C, (x, y) => {
        if ((Math.floor(x) * 3 + Math.floor(y) * 5) % 17 === 0) return N[3];
        return x + y < 40 ? N[3] : N[2];
      });
      line(9, 15, 50, 9, N[4]);
      line(9, 15, 16, 56, N[3]);
    });
    // 題簽
    layer(() => poly([[15, 18], [24, 16.6], [28.5, 41], [19.5, 42.4]], P[3]), N[0]);
    line(17, 20, 22.5, 19, "#c02a38"); line(17, 20, 20.5, 40, "#c02a38");
    line(22.5, 19, 26.5, 39.5, "#c02a38"); line(20.5, 40, 26.5, 39.5, "#c02a38");
    ell(23.5, 33, 1.6, 1.6, "#e8b0a8");
    // 綴じ糸
    const spine = u => [44.5 + 7 * u, 10 + 40.8 * u];
    const out = u => [50 + 7 * u, 9 + 41 * u];
    const pull = tight * 1.4;
    const thread = tight > 0.6 ? "#ffffff" : "#f2e2c0";
    const stitch = (a, b) => {
      line(a[0], a[1] + 1, b[0], b[1] + 1, N[0]);
      line(a[0], a[1], b[0], b[1], thread);
    };
    const holes = [0.1, 0.36, 0.64, 0.9];
    stitch(spine(0), [spine(0.5)[0] - pull, spine(0.5)[1]]);
    stitch([spine(0.5)[0] - pull, spine(0.5)[1]], spine(1));
    for (const u of holes) {
      stitch(spine(u), out(u));
      const h = spine(u);
      px(h[0] - pull, h[1], N[0]);
    }
    if (tight > 0.8) {
      spark(spine(0.36)[0] - 2, spine(0.36)[1], 2, "#ffcb3d", "#fffbd0");
      spark(out(0.64)[0] + 3, out(0.64)[1], 2, "#ffcb3d", "#fffbd0");
    }
    // 糸の端
    const sw = Math.sin(f / 48 * TAU * 2) * 1.5;
    layer(() => path([spine(1), [53 + sw, 57], [51 + sw * 2, 62]], 0.7, "#f2e2c0"));
    // ぱらぱらめくれる頁
    if (f >= 20 && f < 46) {
      for (let k = 2; k >= 0; k--) {
        const u = (f - 20 - k * 4) / 16;
        if (u <= 0 || u >= 1) continue;
        const th = u * Math.PI * 0.55;
        const c = Math.cos(th), s = Math.sin(th);
        const top = [44 - 35 * c, 10 + 5 * c - 5 * s];
        const bot = [51 - 35 * c, 51 + 5 * c - 12 * s];
        layer(() => {
          poly([[44, 10], [(44 + top[0]) / 2, (10 + top[1]) / 2 - 4 * s], top, bot, [(51 + bot[0]) / 2, (51 + bot[1]) / 2 - 5 * s], [51, 51]], (x, y) =>
            x > 42 - 8 * c ? P[1] : x < top[0] + 7 ? P[3] : P[2]);
          for (let i = 1; i < 5; i++) {
            const v = i / 5.5;
            const x = top[0] + (44 - top[0]) * v, y = top[1] + (10 - top[1]) * v;
            line(x + 1, y + 6 - 4 * s * (1 - v), x + 5, y + 30 - 6 * s * (1 - v), "#8a7a9a");
          }
        }, "#6a5a48");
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
return watoji_book_16bit;
},
function(){
const wax_tablet_16bit = (() => {
  // 蝋板と尖筆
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
    const X = ["#14121e", "#24202e", "#363040"];
    const M = ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa"];
    const S1 = "#e8d8a8";
    for (const x of [5, 35]) {
      layer(() => bev(x, 12, 29, 42, [W[1], W[3], W[4]]));
      for (let y = 16; y < 52; y += 9) line(x + 1, y, x + 2, y + 4, W[2]);
      layer(() => rect(x + 4, 16, 21, 34, X[1]), W[0]);
      line(x + 4, 16, x + 24, 16, X[0]); line(x + 4, 16, x + 4, 49, X[0]);
      line(x + 5, 49, x + 24, 49, X[2]); line(x + 24, 17, x + 24, 49, X[2]);
    }
    // 革ひもの蝶番
    for (const y of [19, 43]) layer(() => bev(30, y, 9, 4, ["#4a2018", "#8a3a28", "#c06a48"]));
    const wavy = (x0, y, len, seed, c) => {
      let prev = y;
      for (let i = 0; i <= len; i++) {
        const gap = (i + seed) % 7 === 5;
        const yy = y + Math.round(Math.sin((i + seed) * 1.7) * 1.2);
        if (!gap) line(x0 + i, i ? prev : yy, x0 + i, yy, c);
        prev = yy;
      }
    };
    for (let i = 0; i < 5; i++) wavy(11, 21 + i * 6, i === 4 ? 9 : 15, i * 3, "#b0a080");
    const t = (f + 16) % 48;
    const rows = [22, 29, 36, 43];
    const written = Math.min(4, t / 7);
    const wipe = sm(t, 32, 45);
    const edge = 17 + 33 * wipe;
    for (let i = 0; i < 4; i++) {
      const q = Math.max(0, Math.min(1, written - i));
      if (q <= 0 || rows[i] < edge - 1 && t >= 32) continue;
      wavy(40, rows[i], Math.round(q * 14), i * 5 + 1, S1);
    }
    let tx, ty, flat = false;
    if (t < 28) {
      const i = Math.min(3, Math.floor(t / 7));
      const q = (t % 7) / 7;
      tx = 40 + q * 14; ty = rows[i] + Math.round(Math.sin((q * 14 + i * 5 + 1) * 1.7) * 1.2);
    } else if (t < 32) {
      tx = 54 - (t - 28) * 1.5; ty = 43 - (t - 28) * 6;
    } else if (t < 45) {
      tx = 48 + Math.round(Math.sin(t * TAU / 4) * 4); ty = edge; flat = true;
    } else {
      tx = 46 - (t - 45) * 1.6; ty = 47 - (t - 45) * 8;
    }
    if (flat && wipe > 0.02) {
      for (let x = 41; x <= 57; x += 3) px(x, ty - 2, X[2]);
    }
    const at = d => [tx + d * 0.55, ty - d * 0.84];
    if (flat) {
      layer(() => path([at(5), at(17)], 1.5, M));
      layer(() => poly([[tx - 5, ty - 1], [tx + 4, ty - 1], [tx + 5, ty - 5], [tx + 1, ty - 7], [tx - 2, ty - 5]], (x, y) => y > ty - 3 ? M[3] : M[2]));
      layer(() => ell(at(18)[0], at(18)[1], 2, 2, M));
    } else {
      layer(() => path([at(0), at(6)], [0.3, 1.5], M));
      layer(() => path([at(6), at(16)], 1.5, M));
      layer(() => poly([at(15), [at(18)[0] - 3, at(18)[1] - 2], at(20), [at(17)[0] + 2, at(17)[1] + 1]], M[2]));
      line(at(9)[0] - 1, at(9)[1] - 1, at(15)[0] - 1, at(15)[1] - 1, "#ffffff");
      if (t < 28 && f % 4 < 2) { fx(tx - 2, ty - 1, "#fff0c0"); fx(tx + 2, ty + 2, "#fff0c0"); }
    }
    if (t >= 45) spark(52, 23, t - 45 < 2 ? 1 : 2, "#ffcb3d", "#fffbd0");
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
return wax_tablet_16bit;
},
function(){
const library_card_stamp_16bit = (() => {
  // 図書の貸出票と日付印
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
    const G = ["#143c34", "#1f5c4a", "#2e8264", "#4aaa80"];
    const P = ["#a89878", "#d8c8a4", "#f2e6c8", "#fffaea"];
    const C = ["#8a5a30", "#b8854a", "#d8ac6c", "#efcc90"];
    const W = ["#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477"];
    const RED = "#d8283c";
    // 開いた見返し
    layer(() => poly([[5, 27], [63, 27], [63, 62], [34, 60], [5, 62]], (x, y) => y > 58 ? G[1] : G[2]));
    layer(() => poly([[8, 29], [60, 29], [60, 59], [34, 57], [8, 59]], (x, y) => x > 34 && x < 37 ? P[1] : P[2]));
    line(34, 30, 34, 56, P[0]);
    for (let y = 34; y < 54; y += 4) line(11, y, 14, y, P[1]);
    // 貸出票（下がるとポケットに隠れる）
    const down = sm(f, 30, 38) - sm(f, 39, 46);
    const top = Math.round(14 + 28 * down);
    layer(() => {
      poly([[18, top], [50, top], [50, 58], [18, 58]], (x, y) => y < top + 1 || x < 19 ? "#ffffff" : x > 48 ? "#e4dcc0" : "#fff8e0");
      line(19, top + 5, 49, top + 5, "#d85060");
      for (let y = top + 11; y < 56; y += 6) line(19, y, 49, y, "#8ab0d8");
      line(28, top + 6, 28, 56, "#8ab0d8"); line(39, top + 6, 39, 56, "#8ab0d8");
      for (let x = 24; x < 45; x += 3) rect(x, top + 2, 2, 2, "#6a6480");
    });
    const mark = (cx, cy, fresh) => {
      if (cy > 40 && down > 0.5) return;
      for (let a = 0; a < TAU; a += 0.12) {
        px(cx + 4.6 * Math.cos(a), cy + 4.6 * Math.sin(a), RED);
        if (fresh) px(cx + 3.9 * Math.cos(a), cy + 3.9 * Math.sin(a), RED);
      }
      line(cx - 3, cy - 1, cx + 3, cy - 1, RED);
      line(cx - 3, cy + 2, cx + 3, cy + 2, RED);
      px(cx, cy + 1, RED);
    };
    mark(23, top + 14, false);
    if (f >= 14 && f < 39) mark(43, top + 14, true);
    // ポケット
    layer(() => {
      poly([[14, 42], [23, 42], [28, 46], [40, 46], [45, 42], [54, 42], [52, 61], [16, 61]], (x, y) => y < 47 && (x < 24 || x > 44) && y < 44 ? C[3] : x > 48 ? C[1] : C[2]);
      line(18, 58, 50, 58, C[1]);
      for (let x = 19; x < 50; x += 4) px(x, 55, C[0]);
    });
    // 日付印
    const press = sm(f, 6, 12) - sm(f, 18, 25);
    const hover = Math.sin(f / 48 * TAU * 3) * 1.2 * (1 - press);
    const away = sm(f, 24, 31) - sm(f, 43, 48);
    const x = 43 + 9 * away + 4 * (1 - press) * (1 - away);
    const y = top * 0 + 28 - (1 - press) * 13 + hover - away * 1;
    layer(() => ell(x, y - 15, 5.5, 5, W));
    layer(() => cyl(Math.round(x) - 2, Math.round(y) - 11, 5, 6, W));
    layer(() => bev(Math.round(x) - 6, Math.round(y) - 6, 13, 6, [W[0], W[2], W[4]]));
    layer(() => rect(Math.round(x) - 6, Math.round(y), 13, 3, "#c02a38"));
    rect(Math.round(x) - 6, Math.round(y), 13, 1, "#f2554a");
    px(x - 2, y - 17, "#fff0d0"); px(x - 3, y - 16, "#fff0d0");
    if (f >= 12 && f < 17) {
      const k = f - 12;
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) { fx(x + s * (8 + k + j), y + 1 - j, "#ff8a1e"); fx(x + s * (8 + k + j), y + 5 + j, "#ff8a1e"); }
      }
    }
    if (f >= 20 && f < 28) spark(52, top + 10, Math.min(2, (f - 20) >> 1, (27 - f) >> 1), "#ffcb3d", "#fffbd0");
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
return library_card_stamp_16bit;
},
function(){
const rain_gauge_16bit = (() => {
  // 雨量観測の転倒ます
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const half = Math.floor(f / 24), k = f % 24, sign = half ? -1 : 1;
    // 台座
    ell(34, 58, 24, 5, "12345");
    // 円筒
    rect(14, 14, 41, 43, (x) => tone((x - 14) / 40, "345WW"));
    ell(34, 56, 20.4, 3.5, "345");
    for (const bx of [15, 53]) { px(bx, 58, "1"); px(bx, 59, "5"); }
    // 上の受水口（じょうご）
    part(() => {
      ell(34, 14, 22, 6, "345W");
      ell(34, 13, 19, 4.2, "2");
      ell(34, 14, 17, 3, "1");
      ell(34, 15, 5, 1.6, "3");
    });
    // 切り欠き（中が見える窓）
    part(() => {
      rect(18, 25, 33, 27, "A");
      rect(19, 24, 31, 1, "A");
      rect(19, 52, 31, 1, "A");
      rect(20, 26, 29, 25, "1");
      rect(20, 49, 29, 3, "B");
      for (let x = 20; x < 49; x++) if ((x + Math.floor(f / 2)) % 5 < 2) px(x, 49, "D");
    });
    rect(31, 21, 7, 4, (x) => tone((x - 31) / 6, "234"));
    rect(33, 25, 3, 2, "3");
    // ます
    const th = sign * 0.3 * (k < 19 ? 1 : Math.max(-1, 1 - (k - 18) * 0.4));
    const cs = Math.cos(th), sn = Math.sin(th);
    const R = (x, y) => [34 + x * cs - y * sn, 39 + x * sn + y * cs];
    part(() => {
      for (const s of [-1, 1]) {
        poly([R(s * 13, -5), R(s * 0.5, -3), R(s * 0.5, 4), R(s * 8, 4)], s < 0 ? "o" : "n");
      }
      const a = R(-13, -5), b = R(-8, 4), c = R(8, 4), d = R(13, -5), m = R(0, 4), t = R(0, -8);
      line(a[0], a[1], b[0], b[1], "p");
      line(b[0], b[1], c[0], c[1], "m");
      line(c[0], c[1], d[0], d[1], "p");
      line(t[0], t[1], m[0], m[1], "p");
    });
    // ます内の水
    if (k < 19) {
      const lv = 4 - Math.floor(k / 3);
      const s = half ? 1 : -1;
      poly([R(s * 11, Math.max(-4, lv - 4)), R(s * 1.5, Math.max(-3, lv - 4)), R(s * 1.5, 3), R(s * 7, 3)], (x, y) => (at(x, y) && at(x, y) !== "K" ? "D" : ""));
      const a = R(s * 10, Math.max(-4, lv - 4)), b = R(s * 2, Math.max(-3, lv - 4));
      line(a[0], a[1], b[0], b[1], "E");
    }
    px(34, 43, "4"); px(34, 44, "3"); rect(33, 45, 3, 4, "3");
    ell(34, 41, 2, 2, "345");
    // 落ちる雨つぶ（じょうご → ます）
    if (k < 19) {
      const s = half ? 1 : -1;
      const yy = 27 + (f % 4) * 2;
      px(34 + s * 2, yy, "E"); px(34 + s * 2, yy + 1, "D");
    }
    // 流れ出る水
    if (k >= 20 || (f % 24 < 5 && f >= 1)) {
      const s = k >= 20 ? (half ? 1 : -1) : (half ? -1 : 1);
      for (let y = 43; y < 50; y++) {
        px(34 + s * 11, y, (y + f) % 3 ? "D" : "E");
        px(34 + s * 12, y + 1, (y + f) % 3 === 1 ? "W" : "C");
      }
      px(34 + s * 13, 48 - (f % 2), "E"); px(34 + s * 9, 48 - ((f + 1) % 2), "E");
    }
    // 空からの雨
    for (let i = 0; i < 7; i++) {
      const x = [9, 19, 27, 40, 49, 59, 61][i];
      const y = 6 + ((i * 7 + f) % 12) * (i === 0 || i > 4 ? 3.5 : 0.5);
      dust(x, y, "D"); dust(x, y + 1, "C");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rain_gauge_16bit;
},
function(){
const snowmelt_nozzle_16bit = (() => {
  // 道路の融雪ノズル
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const melt = 0.5 - 0.5 * Math.cos(ph);
    // 道路（手前ほど広い）と厚み
    poly([[6, 54], [62, 54], [62, 60], [6, 60]], "2");
    rect(6, 58, 57, 3, "u");
    const edge = (y) => 15 + (y - 16) * 0.33;
    poly([[19, 16], [49, 16], [62.4, 55], [5.6, 55]], (x, y) => {
      const d = Math.abs(x - 34), wob = Math.sin(y * 0.7) * 1.5 + Math.sin(y * 1.9 + x * 0.3);
      const clear = 4 + (y - 16) * 0.2 + melt * 6 + wob;
      if (d < clear - 1) return (x * 7 + y * 13) % 19 === 0 ? "2" : "1";
      if (d < clear + 0.6) return "3";
      if (d > edge(y) - 1) return "4";
      if ((x * 5 + y * 11) % 23 === 0) return "E";
      return d < clear + 2.5 ? "5" : "W";
    });
    // 路肩の雪山
    part(() => {
      for (const s of [-1, 1]) {
        poly([[34 + s * 14, 17], [34 + s * 18, 18], [34 + s * 19, 24], [34 + s * 22, 27], [34 + s * 23, 35], [34 + s * 27, 40], [34 + s * 28.4, 53], [34 + s * 23, 50], [34 + s * 20, 38], [34 + s * 17, 30]], (x, y) => ((x * s + y) % 9 < 2 ? "5" : x * s > 34 * s + 22 ? "4" : "W"));
        ell(34 + s * 18, 22, 4, 3, "45WW");
        ell(34 + s * 23, 36, 4, 3, "45WW");
      }
    });
    // ノズルと扇形の噴水
    const nz = [[34, 25, 0.62], [34, 37, 0.82], [34, 50, 1]];
    nz.forEach((p, n) => {
      const [x, y, k] = p;
      part(() => {
        ell(x, y + 1, 5 * k + 0.5, 2.6 * k + 0.4, "12");
        ell(x, y, 3.6 * k, 2 * k + 0.2, "mnop");
      });
      px(x, y, "t");
      for (const side of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          const len = (15 + j * 7) * k, hi = (14 - j * 7) * k;
          for (let i = 3; i <= 36; i++) {
            const t = i / 36;
            const flow = (i + 96 - f * 2 + j * 5 + n * 3) % 12;
            if (flow > 8) continue;
            const wx = x + side * t * len, wy = y - 1 - hi * 4 * t * (1 - t * 0.8) * 0.9 + t * j * 2;
            dust(wx, wy, flow < 2 ? "E" : "D");
            dust(wx, wy + 1, flow < 2 ? "D" : "C");
          }
          if ((f + j * 2 + n) % 4 < 2) { dust(x + side * (len + 1), y + 3 + j, "D"); dust(x + side * (len - 2), y + 4 + j, "C"); }
        }
      }
    });
    // 舞う雪
    for (let i = 0; i < 9; i++) {
      const x = 7 + (i * 23) % 55 + Math.round(Math.sin(ph + i) * 2);
      const y = 4 + (i * 17 + f) % 24;
      dust(x, y, i % 3 ? "W" : "E");
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowmelt_nozzle_16bit;
},
function(){
const fish_ladder_16bit = (() => {
  // 川の魚道
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const tops = [50, 41, 32, 23];
    // 奥の側壁
    poly([[5, 40], [20, 40], [20, 31], [34, 31], [34, 22], [48, 22], [48, 13], [62, 13], [62, 30], [5, 58]], (x, y) => (x % 14 === 6 ? "3" : y % 9 === 4 ? "3" : "4"));
    for (let i = 0; i < 4; i++) rect(5 + i * 14, 39 - i * 9 - 1, 15, 2, "5");
    // 段
    for (let i = 0; i < 4; i++) {
      const x0 = 5 + i * 14, t = tops[i];
      part(() => {
        rect(x0, t, 15, 62 - t, (x, y) => ((x * 3 + y * 7) % 17 === 0 ? "2" : x < x0 + 2 ? "4" : x > x0 + 12 ? "2" : "3"));
        rect(x0, t + 5, 15, 2, "4");
        rect(x0, t + 7, 15, 1, "2");
        // 水面
        rect(x0, t - 3, 15, 5, (x, y) => {
          if (y === t - 3) return (x + Math.floor(f / 2)) % 6 < 3 ? "E" : "D";
          return (x + y * 2 + Math.floor(f / 2)) % 9 < 2 ? "D" : "C";
        });
      });
    }
    // 落水
    for (let i = 1; i < 4; i++) {
      const x0 = 5 + i * 14, t = tops[i];
      rect(x0 - 2, t - 2, 5, 12, (x, y) => {
        if (x < x0 - 1 && y < t) return "";
        const v = (y - f + (x * 5) % 7 + 96) % 6;
        return v < 2 ? "W" : v < 4 ? "E" : "D";
      });
      for (let k = 0; k < 4; k++) {
        const a = (f + k * 3 + i) % 6;
        dust(x0 - 4 + k * 2, t + 7 - (a < 3 ? a : 6 - a), k % 2 ? "W" : "E");
      }
    }
    rect(5, 53, 57, 9, (x, y) => ((x - Math.floor(f / 2) + y * 3 + 60) % 11 < 3 ? "D" : y > 58 ? "B" : "C"));
    // 跳ねる銀の魚（1段ずつ順番に）
    for (let j = 0; j < 3; j++) {
      const k = (f - j * 16 + 48) % 48;
      const x0 = 11 + j * 14, x1 = x0 + 15, y0 = tops[j] - 2, y1 = tops[j + 1] - 2;
      if (k >= 16) continue;
      const pos = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 44 * t * (1 - t)];
      const t = (k + 0.5) / 16;
      const [fx, fy] = pos(t), [gx, gy] = pos(t + 0.02);
      const a = Math.atan2(gy - fy, gx - fx), c = Math.cos(a), s = Math.sin(a);
      const R = (u, v) => [fx + (u * c - v * s) * 1.15, fy + (u * s + v * c) * 1.15];
      part(() => {
        const tail = R(-4, 0), mid = R(1, 0), head = R(5, 0);
        poly([R(-4, 0), R(-9, -4), R(-7, 0), R(-9, 4)], "3");
        seg(tail[0], tail[1], mid[0], mid[1], 1.2, 3.3, (x, y) => ((x + y) % 3 === 0 ? "W" : "5"));
        seg(mid[0], mid[1], head[0], head[1], 3.3, 1.4, "5");
        const b0 = R(-3, -1.5), b1 = R(3, -2);
        line(b0[0], b0[1], b1[0], b1[1], "C");
        const l0 = R(-2, 1), l1 = R(3, 1.5);
        line(l0[0], l0[1], l1[0], l1[1], "W");
        const e = R(4, -0.5);
        px(e[0], e[1], "K");
      });
      if (k < 5) {
        for (let n = -2; n <= 2; n++) dust(x0 + n * 3, y0 - 1 - k + Math.abs(n), "E");
      }
      if (k > 11) {
        for (let n = -2; n <= 2; n++) dust(x1 + n * 3, y1 - 1 - (15 - k) + Math.abs(n) - 1, "W");
      }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fish_ladder_16bit;
},
function(){
const garbage_net_16bit = (() => {
  // ごみ集積所の防鳥ネット
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 地面
    ell(31, 58, 25, 4, "123");
    const hit = f >= 14 && f < 20;
    const bulge = hit ? [3, 4, 3, 2, 1, 1][f - 14] : 0;
    // 白いごみ袋
    const bag = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, "345WW");
      poly([[cx - 3, cy - ry + 1], [cx - 4, cy - ry - 3], [cx, cy - ry - 1], [cx + 4, cy - ry - 3], [cx + 3, cy - ry + 1]], "5");
      px(cx - 1, cy - ry, "3"); px(cx + 1, cy - ry, "3");
      line(cx - rx + 4, cy + 2, cx - rx + 7, cy + 5, "4");
      line(cx + 2, cy - 3, cx + 5, cy + 1, "4");
    });
    bag(25, 34, 11, 10);
    bag(15, 47, 10, 11);
    bag(36 - bulge, 47, 10, 11);
    bag(25, 51, 9, 9);
    // 青い網
    const inNet = (x, y) => {
      const nx = (x - 26) / (21 + (x > 26 && y > 34 && y < 56 ? bulge * 0.6 : 0)), ny = (y - 58) / 36;
      return nx * nx * nx * nx + ny * ny <= 1 && y <= 59;
    };
    area(2, 18, 52, 59, (x, y) => {
      if (!inNet(x, y)) return "";
      const rim = !inNet(x - 1, y) || !inNet(x + 1, y) || !inNet(x, y - 1) || y === 59;
      if (rim) return "B";
      const a = (x + y) % 9, b = (x - y + 72) % 9;
      if (a === 0 && b === 0) return "D";
      return a === 0 || b === 0 ? "C" : "";
    });
    for (const wx of [7, 17, 27, 37, 46]) part(() => ell(wx, 59, 2.4, 2, "123"));
    // 烏
    let dx = 0, dy = 0, lean = 0, flap = 0;
    if (f < 10) { dx = 3; lean = 0; }
    else if (f < 14) { dx = 3 - (f - 9); lean = (f - 9); }
    else if (f < 18) { dx = -1; lean = 5; }
    else if (f < 36) {
      const t = (f - 18) / 18;
      dx = Math.round(-1 + 7 * Math.sin(t * Math.PI * 0.75)); dy = -Math.round(15 * Math.sin(t * Math.PI)); flap = 1;
    } else { dx = Math.round(3 + 1.2 * (1 - (f - 36) / 12)); }
    const bx = 48 + dx, by = 45 + dy;
    if (!flap) {
      for (const lx of [bx - 1, bx + 3]) {
        line(lx, by + 5, lx, 57, "n");
        line(lx - 2, 58, lx + 1, 58, "n");
      }
    } else {
      line(bx - 1, by + 6, bx - 3, by + 10, "n");
      line(bx + 2, by + 6, bx + 2, by + 10, "n");
    }
    const up = flap && (f % 4 < 2);
    if (flap) part(() => poly([[bx + 1, by - 1], [bx + 4, by + (up ? -13 : 9)], [bx + 9, by + (up ? -9 : 10)], [bx + 7, by + 2]], "1"));
    part(() => {
      poly([[bx + 3, by], [bx + 10, by + 5 - lean], [bx + 9, by + 8 - lean], [bx + 1, by + 5]], "1");
      ell(bx + 1, by + 2, 7, 5.5, "11AB");
    });
    part(() => {
      const hx = bx - 4 - Math.round(lean * 0.9), hy = by - 4 + lean;
      seg(bx - 1, by, hx, hy, 3.5, 3.5, "1");
      ell(hx, hy, 4.5, 4.2, "11AB");
      poly([[hx - 3, hy - 2], [hx - 10, hy + 2 + lean * 0.4], [hx - 3, hy + 2]], "2");
      line(hx - 8, hy + 1, hx - 4, hy, "3");
      rect(hx - 2, hy - 2, 2, 2, "W");
      px(hx - 2, hy - 1, "K");
    });
    if (!flap) {
      part(() => {
        poly([[bx - 1, by], [bx + 5, by - 1], [bx + 11, by + 6 - lean], [bx + 3, by + 5]], "1");
        line(bx + 1, by + 1, bx + 8, by + 4 - lean, "B");
      });
    } else {
      part(() => {
        poly([[bx - 1, by + 1], [bx + 3, by + (up ? -11 : 8)], [bx + 9, by + (up ? -7 : 11)], [bx + 6, by + 3]], "A");
        line(bx + 1, by + 1, bx + 4, by + (up ? -8 : 7), "B");
      });
    }
    // 当たった衝撃と抜け羽
    if (hit) {
      spark(36 - bulge + 7, 47, f < 17 ? 3 : 2, "p");
    }
    if (f >= 18 && f < 40) {
      const t = f - 18;
      for (const [ox, oy] of [[43, 36], [54, 44]]) {
        const x = ox + Math.round(Math.sin(t * 0.5) * 2), y = oy + Math.floor(t * 0.7);
        dust(x, y, "1"); dust(x + 1, y - 1, "A"); dust(x + 2, y - 1, "1");
      }
    }
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return garbage_net_16bit;
},
function(){
const bunad_16bit = (() => {
  // 北欧の刺繍民族衣装
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const N = 48, TAU = Math.PI * 2;
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? grid[y * S + x] : "";
  }
  // 範囲内の各ピクセルに fn(x, y) の色を置く（空文字なら何もしない）
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) grid[y * S + x] = c;
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return "";
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r) return "";
      return typeof c === "function" ? c(x, y, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return "";
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 円筒の陰影（左寄りにハイライト）
  function tone(t, ramp) {
    const n = ramp.length, k = Math.floor((1 - Math.abs(t - 0.32) * 1.45) * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  // 輪郭処理の後に載せる粒・きらめき
  function dust(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dust(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      dust(x - k, y, col); dust(x + k, y, col); dust(x, y - k, col); dust(x, y + k, col);
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && ((x > 0 && grid[i - 1]) || (x < S - 1 && grid[i + 1]) || (y > 0 && grid[i - S]) || (y < S - 1 && grid[i + S]))) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = rgb[q[2]], o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const sway = Math.round(2 * Math.sin(f / N * TAU));
    const flower = (x, y, petal, mid) => {
      px(x - 1, y, petal); px(x + 1, y, petal); px(x, y - 1, petal); px(x, y + 1, petal); px(x, y, mid);
      px(x - 2, y + 1, "h"); px(x + 2, y + 1, "h");
    };
    // スカート
    part(() => {
      poly([[26, 31], [42, 31], [55 + sway, 61], [13 + sway, 61]], (x, y) => {
        const t = (y - 31) / 30, u = (x - 34 - sway * t) / (8 + 13 * t);
        const fold = Math.sin(u * 11);
        if (y > 58) return fold > 0.3 ? "c" : "b";
        return fold > 0.6 ? "B" : fold < -0.5 ? "1" : "A";
      });
      for (let i = -3; i <= 3; i++) {
        const x = 34 + sway + i * 6;
        flower(x, 53, i % 2 ? "M" : "d", "o");
        px(x + 3, 55, "o"); px(x, 50, "h"); px(x, 56, "n");
      }
    });
    // 袖（白いパフスリーブ）
    for (const s of [-1, 1]) {
      part(() => {
        ell(34 + s * 13, 20, 7, 7, "45WW");
        seg(34 + s * 15, 23, 34 + s * 19, 36, 5, 3.5, (x) => (s < 0 ? (x < 18 ? "W" : "5") : x > 52 ? "4" : "5"));
        line(34 + s * 13, 17, 34 + s * 17, 24, "4");
        line(34 + s * 16, 26, 34 + s * 18, 33, "W");
      });
      part(() => {
        seg(34 + s * 17, 37, 34 + s * 21, 36, 2, 2, "c");
        px(34 + s * 18, 37, "o"); px(34 + s * 20, 36, "o");
      });
    }
    // 白い襟と胴衣
    part(() => {
      poly([[25, 14], [43, 14], [44, 32], [24, 32]], (x) => (x < 28 ? "B" : x > 40 ? "1" : "A"));
      poly([[28, 13], [40, 13], [36, 22], [32, 22]], "W");
      line(28, 14, 32, 23, "c"); line(40, 14, 36, 23, "c");
      line(27, 14, 31, 24, "o"); line(41, 14, 37, 24, "o");
      rect(32, 22, 5, 9, "c");
      flower(27, 26, "d", "o");
      flower(41, 26, "M", "p");
      px(27, 21, "j"); px(41, 21, "j"); px(27, 22, "h"); px(41, 22, "h");
    });
    // 首まわりのレースと銀の留め具
    part(() => ell(34, 9, 3.6, 3.5, "vxy"));
    part(() => {
      poly([[28, 11], [33, 12], [35, 12], [40, 11], [40, 15], [28, 15]], "W");
      for (let x = 29; x <= 39; x += 2) px(x, 14, "4");
    });
    const brooch = [[34, 18], [34, 24], [34, 28], [28, 32], [34, 32], [40, 32]];
    part(() => {
      rect(24, 31, 21, 3, "a");
      for (let x = 25; x < 44; x += 4) { rect(x, 31, 3, 3, "4"); px(x, 31, "W"); px(x + 2, 33, "2"); }
      ell(34, 18, 3.4, 3.4, "345W");
      px(34, 18, "o");
      px(31, 21, "5"); px(34, 22, "W"); px(37, 21, "4");
      for (const y of [24, 28]) { rect(33, y - 1, 3, 3, "4"); px(33, y - 1, "W"); px(32, y, "3"); px(36, y, "3"); }
    });
    const idx = Math.floor(f / 8);
    const [sx, sy] = brooch[idx];
    spark(sx, sy, [1, 2, 3, 3, 2, 1, 1, 0][f % 8], "E");
  }

  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bunad_16bit;
}
]);
