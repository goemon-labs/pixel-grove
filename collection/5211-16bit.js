window.pixelBatch("5211-16bit",[
function(){
const soxhlet_extractor_16bit = (() => {
  // ソックスレー抽出器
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
    const Q = ["#1d5a36", "#2e8a46", "#4fc04e", "#9ae45c", "#e0ffb0"];
    const M = ["#3c4260", "#636c90", "#98a2c0", "#d6def0"];
    const edge = "#35507e";
    const level = f < 34 ? sm(f, 0, 34) : 1 - sm(f, 34, 40);
    const ly = Math.round(40 - 13 * (0.15 + 0.85 * level));
    const dump = f >= 34 && f < 42;
    // スタンド
    layer(() => cyl(54, 5, 4, 56, M));
    layer(() => bev(38, 60, 24, 4, [M[0], M[1], M[2]]));
    layer(() => rect(41, 24, 14, 3, M[2]));
    // 蒸気の側管
    layer(() => path([[24, 46], [17, 42], [17, 23], [24, 20]], 2.4, "#d4e8fc"), edge);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const y = 42 - 20 * u;
      ell(17 + Math.sin(u * 9) * 0.8, y, 1.3, 1.3, i % 2 ? "#ffffff" : "#98b4e0");
    }
    // 丸底瓶
    layer(() => {
      cyl(27, 40, 11, 10, G);
      ell(32, 52, 12, 11, G);
    }, edge);
    area(20, 50, 44, 63, (x, y) => {
      const nx = (x - 32) / 10, ny = (y - 52) / 9;
      return nx * nx + ny * ny <= 1 && y >= 52 + Math.round(Math.sin(x * 0.7 + f * TAU / 12) * 0.6) ? pick(Q, 0.62 - 0.3 * nx - 0.2 * ny) : null;
    });
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 3) % 12) / 12;
      px(25 + i * 4, 60 - u * 7, Q[4]);
    }
    line(23, 48, 22, 54, "#ffffff"); px(24, 46, "#ffffff");
    // 抽出筒
    layer(() => cyl(23, 19, 19, 23, G), edge);
    rect(25, 27, 15, 14, "#f4ead2");
    rect(37, 27, 3, 14, "#d8c4a0");
    rect(25, 27, 15, 1, "#fffaf0");
    for (const [x, y] of [[28, 33], [33, 36], [30, 38], [35, 31], [27, 29]]) { px(x, y, "#8a6a3a"); px(x + 1, y, "#b0925a"); }
    for (let y = ly; y <= 40; y++) {
      for (let x = 24; x <= 40; x++) {
        const paper = x >= 27 && x <= 37 && y >= 29;
        if (!paper || (x + y) % 2 === 0) px(x, y, y === ly ? Q[4] : x < 28 ? Q[3] : x > 36 ? Q[1] : Q[2]);
      }
    }
    line(24, 21, 24, 39, "#ffffff");
    layer(() => ell(32, 42, 7, 2.4, G), edge);
    // サイフォン管
    const sip = [[40, 40], [45, 39], [47, 30], [50, 31], [49, 44], [43, 49], [37, 48]];
    layer(() => path(sip, 1.6, "#d4e8fc"), edge);
    if (dump || level > 0.75) {
      for (let i = 0; i < sip.length - 1; i++) line(sip[i][0], sip[i][1], sip[i + 1][0], sip[i + 1][1], (i + f) % 3 ? Q[2] : Q[3]);
    }
    if (dump) {
      for (let i = 0; i < 3; i++) {
        const y = 50 + ((f + i * 2) % 6);
        fx(36 - i, y, Q[3]); fx(36 - i, y + 1, Q[2]);
      }
    }
    // 冷却管
    layer(() => cyl(25, 4, 15, 15, G), edge);
    layer(() => {
      for (let y = 6; y <= 16; y += 4) line(28, y + 2, 36, y, "#4580dc");
      cyl(31, 5, 3, 14, ["#98b4e0", "#c8ddf8", "#ffffff"]);
    }, null);
    for (let y = 6; y <= 16; y += 4) { px(28 + (f % 9), y + 2 - Math.round((f % 9) / 4), "#b6e4ff"); }
    layer(() => path([[39, 15], [45, 15]], 1.6, "#a8c8ec"), edge);
    layer(() => path([[39, 7], [45, 7]], 1.6, "#a8c8ec"), edge);
    layer(() => ell(32, 4.5, 5, 2, G), edge);
    layer(() => ell(32, 19.5, 9, 2, G), edge);
    line(27, 7, 27, 15, "#ffffff");
    // 雫
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 6) % 12) / 12;
      const y = 21 + u * u * Math.max(2, ly - 23);
      px(32 + i, y, Q[2]); px(32 + i, y + 1, Q[3]);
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
return soxhlet_extractor_16bit;
},
function(){
const fullerene_16bit = (() => {
  // 球状の炭素分子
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
    const P = (1 + Math.sqrt(5)) / 2;
    const V = [];
    const seeds = [[0, 1, 3 * P], [1, 2 + P, 2 * P], [P, 2, 2 * P + 1]];
    for (const s of seeds) {
      for (let m = 0; m < 8; m++) {
        const q = s.map((v, i) => (m >> i) & 1 ? -v : v);
        if (s[0] === 0 && (m & 1)) continue;
        for (let k = 0; k < 3; k++) V.push([q[k % 3], q[(k + 1) % 3], q[(k + 2) % 3]]);
      }
    }
    const E = [];
    for (let i = 0; i < V.length; i++) {
      for (let j = i + 1; j < V.length; j++) {
        const d = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]);
        if (d < 2.1) E.push([i, j]);
      }
    }
    // 五回対称の軸（0,1,φ）を縦にして 72 度回すと元の形に戻る
    const t = Math.atan2(P, 1);
    const spin = f / 48 * TAU / 5;
    const tilt = 0.45;
    const R = 27 / Math.sqrt(9 * P * P + 1);
    const Q = V.map(([x, y, z]) => {
      const y1 = y * Math.cos(t) + z * Math.sin(t), z1 = -y * Math.sin(t) + z * Math.cos(t);
      const x2 = x * Math.cos(spin) + z1 * Math.sin(spin), z2 = -x * Math.sin(spin) + z1 * Math.cos(spin);
      const y3 = y1 * Math.cos(tilt) - z2 * Math.sin(tilt), z3 = y1 * Math.sin(tilt) + z2 * Math.cos(tilt);
      return [34 + x2 * R, 33 + y3 * R, z3 * R];
    });
    const wave = (f % 24) / 24;
    const lit = (a, b) => {
      const v = ((a[1] + b[1]) / 2 - 6) / 54;
      return Math.abs(v - (wave * 1.4 - 0.2)) < 0.1;
    };
    const order = E.map(([i, j]) => [Q[i], Q[j], (Q[i][2] + Q[j][2]) / 2]).sort((a, b) => a[2] - b[2]);
    // 奥側
    for (const [a, b, z] of order) {
      if (z < -2) line(a[0], a[1], b[0], b[1], lit(a, b) ? "#4aa0d0" : "#6a7096");
    }
    for (const p of Q) if (p[2] < -8) rect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, "#4a4a70");
    // 手前側
    for (const [a, b, z] of order) {
      if (z < -2) continue;
      const on = lit(a, b);
      layer(() => {
        path([[a[0], a[1]], [b[0], b[1]]], 0.8, on ? "#7ce4ff" : z > 14 ? "#d6def0" : "#98a2c0");
        if (on) line(a[0], a[1], b[0], b[1], "#e6ffff");
      });
    }
    const atoms = Q.filter(p => p[2] >= -2).sort((a, b) => a[2] - b[2]);
    for (const p of atoms) {
      const r = p[2] > 14 ? 2.7 : 2.2;
      const x = Math.round(p[0]), y = Math.round(p[1]);
      layer(() => ell(x, y, r, r, ["#141424", "#262640", "#3e3e64", "#6a6a98"]));
      px(x - 1, y - 1, "#c8d0f0");
    }
    const k = Math.floor(f / 12);
    const sp = [[8, 12], [61, 50], [58, 9], [10, 55]][k % 4];
    spark(sp[0], sp[1], [0, 1, 2, 3, 2, 1][Math.floor((f % 12) / 2)], "#38a8f0", "#e6ffff");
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
return fullerene_16bit;
},
function(){
const thumb_wrestling_16bit = (() => {
  // 指相撲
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
    const A = ["#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8"];
    const B = ["#6e3a28", "#9a5636", "#bd7548", "#da9862", "#f0bc88"];
    const t = f % 48;
    const pin = sm(t, 24, 30) - sm(t, 42, 47);
    const free = 1 - pin;
    const w = f / 48 * TAU;
    const shake = pin > 0.9 ? (f % 2) : 0;
    // 袖と手首
    layer(() => path([[10, 57], [21, 44]], 6, ["#1e2f6a", "#2c4fa8", "#4580dc", "#72b4f5"]));
    layer(() => path([[57, 57], [46, 44]], 6, ["#7a1426", "#b32034", "#e03a3e", "#ff6a55"]));
    line(13, 46, 23, 52, "#ffffff"); line(14, 45, 24, 51, "#ffffff"); line(54, 46, 44, 52, "#ffffff"); line(53, 45, 43, 51, "#ffffff");
    // 拳と指は袖より少し上へ
    rot(0, 0, 0, 0, -5);
    layer(() => path([[21, 50], [25, 47]], 5, A));
    layer(() => path([[47, 50], [43, 47]], 5, B));
    // 握り合う拳
    layer(() => ell(27, 45, 11, 10, A));
    layer(() => ell(41, 45, 11, 10, B));
    // 組んだ四本指
    for (let i = 0; i < 4; i++) {
      const y = 41 + i * 5;
      layer(() => path([[41, y + 1], [30 - (i === 3 ? -2 : 0), y]], 2.4, B), "#4a2018");
      layer(() => path([[24, y + 3], [36 - (i === 3 ? 2 : 0), y + 3]], 2.4, A), "#8a4030");
      px(34, y + 2, "#ffe6c8");
    }
    // 親指
    const lx = 30 + 7 * Math.sin(w * 3), ly = 20 + 5 * Math.cos(w * 4);
    const rx = 39 + 7 * Math.sin(w * 3 + 2.2), ry = 19 + 5 * Math.cos(w * 4 + 2);
    const aTip = [lx * free + 43 * pin, ly * free + 29 * pin + shake];
    const bTip = [rx * free + 38 * pin, ry * free + 34 * pin + shake];
    const thumbB = () => {
      layer(() => path([[47, 40], [48 - 2 * pin, 31 + 4 * pin], bTip], [5.2, 3.8], B));
      ell(bTip[0] - 0.5, bTip[1] - 0.5, 2, 2.4, "#f8d0b0");
      px(bTip[0] - 1, bTip[1] - 2, "#fff0e0");
    };
    const thumbA = () => {
      layer(() => path([[21, 40], [22 + 6 * pin, 30 - 7 * pin], aTip], [5.2, 3.8], A));
      ell(aTip[0] + 0.5, aTip[1] - 0.5, 2, 2.4, "#ffc4bc");
      px(aTip[0], aTip[1] - 2, "#fff6f0");
    };
    thumbB();
    thumbA();
    rot();
    if (pin > 0.9) {
      const k = (t >> 1) % 2;
      for (const [x, y, dx, dy] of [[52, 27, 1, -0.4], [50, 19, 0.8, -1], [56, 33, 1, 0.2]]) {
        for (let j = k; j < 4 + k; j++) { fx(x + dx * j, y + dy * j, "#ff8a1e"); fx(x + dx * j, y + dy * j + 1, "#ffcb3d"); }
      }
      spark(36, 16, 2 + k, "#ffcb3d", "#fff09a");
    } else if (pin < 0.1) {
      for (let j = 0; j < 7; j++) {
        const a = -2.3 + j * 0.12;
        fx(30 + 22 * Math.cos(a) - (f % 4), 30 + 22 * Math.sin(a), "#8fa0c8");
        fx(39 + 22 * Math.cos(-a - Math.PI) + (f % 4), 30 + 22 * Math.sin(a), "#8fa0c8");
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
return thumb_wrestling_16bit;
},
function(){
const chalk_art_16bit = (() => {
  // 地面のチョーク落書き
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
    const S0 = ["#4a4e62", "#63687e", "#7a8096", "#949ab0", "#b4bace"];
    layer(() => poly([[5, 56], [63, 56], [63, 62], [5, 62]], (x, y) => y > 60 ? S0[0] : S0[1]));
    layer(() => poly([[11, 6], [57, 6], [63, 56], [5, 56]], (x, y) => {
      const n = (Math.floor(x) * 37 + Math.floor(y) * 91 + Math.floor(x) * Math.floor(y) * 7) % 23;
      if (y < 7) return S0[4];
      return n === 0 ? S0[3] : n === 5 ? S0[1] : S0[2];
    }));
    line(8, 31, 61, 31, S0[1]); line(8, 32, 61, 32, S0[3]);
    line(34, 32, 34, 55, S0[1]); line(33, 7, 34, 30, S0[1]);
    line(10, 58, 14, 60, S0[2]); line(40, 58, 41, 61, S0[0]);
    // 太陽
    const sun = "#ffe040";
    for (let a = 0; a < TAU; a += 0.12) { px(18 + 5 * Math.cos(a), 16 + 5 * Math.sin(a), sun); px(18 + 4 * Math.cos(a), 16 + 4 * Math.sin(a), "#ffb830"); }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + (f % 24 < 12 ? 0 : 0.39);
      line(18 + 7 * Math.cos(a), 16 + 7 * Math.sin(a), 18 + 9 * Math.cos(a), 16 + 9 * Math.sin(a), sun);
    }
    px(16, 15, sun); px(20, 15, sun); line(16, 18, 18, 19, sun); line(18, 19, 20, 18, sun);
    // 花
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.57;
      for (let b = 0; b < TAU; b += 0.25) px(18 + 5 * Math.cos(a) + 3 * Math.cos(b), 40 + 5 * Math.sin(a) + 3 * Math.sin(b), "#ff8cc4");
    }
    rect(16, 39, 4, 3, "#ffe040");
    line(18, 48, 18, 54, "#7ce870"); line(19, 48, 19, 54, "#4cc860");
    line(18, 52, 13, 49, "#7ce870"); line(19, 52, 24, 49, "#7ce870");
    // 家
    const W = "#ffffff";
    line(39, 41, 39, 53, W); line(58, 41, 58, 53, W); line(39, 53, 58, 53, W);
    line(36, 43, 48, 34, "#ff7a60"); line(48, 34, 61, 43, "#ff7a60");
    line(36, 44, 48, 35, "#ff7a60"); line(48, 35, 61, 44, "#ff7a60");
    line(39, 42, 58, 42, W);
    line(45, 53, 45, 46, "#ffc060"); line(45, 46, 50, 46, "#ffc060"); line(50, 46, 50, 53, "#ffc060");
    line(52, 45, 56, 45, "#80d8ff"); line(56, 45, 56, 49, "#80d8ff"); line(56, 49, 52, 49, "#80d8ff"); line(52, 49, 52, 45, "#80d8ff");
    line(54, 45, 54, 49, "#80d8ff"); line(52, 47, 56, 47, "#80d8ff");
    line(54, 36, 54, 33, W); line(54, 33, 57, 33, W); line(57, 33, 57, 39, W);
    // 描き足される虹
    const t = (f + 22) % 48;
    const prog = sm(t, 0, 36);
    const fade = sm(t, 42, 48);
    const cols = ["#ff5a5a", "#ffa040", "#ffe850", "#6ce870", "#58c0ff", "#c088ff"];
    const cx = 43, cy = 28;
    cols.forEach((c, i) => {
      const r = 17 - i * 2;
      const end = Math.PI + Math.PI * sm(prog, i * 0.06, 0.7 + i * 0.06);
      for (let a = Math.PI; a < end; a += 0.035) {
        for (const d of [0, 0.7]) {
          const x = Math.round(cx + (r + d) * Math.cos(a)), y = Math.round(cy + (r + d) * Math.sin(a));
          const n = (x * 7 + y * 13) % 11;
          if (n / 11 >= fade) px(x, y, n === 3 ? "#ffffff" : c);
        }
      }
    });
    // チョーク
    const lead = Math.PI + Math.PI * sm(prog, 0, 0.7);
    const tail = Math.PI + Math.PI * prog;
    const tip = t < 36 ? [cx + 16 * Math.cos(prog < 0.7 ? lead : tail), cy + 16 * Math.sin(prog < 0.7 ? lead : tail)] : [56, 28];
    layer(() => path([[tip[0] + 1, tip[1] - 1], [tip[0] + 3, tip[1] - 7]], 2.2, ["#2a68cc", "#38a8f0", "#7ce4ff", "#e6ffff"]));
    if (t < 36 && f % 4 < 2) { fx(tip[0] - 2, tip[1] + 2, "#ffffff"); fx(tip[0] + 2, tip[1] + 3, "#ffffff"); }
    // 置いてあるチョーク
    layer(() => path([[26, 52], [31, 54]], 1.6, ["#a8385c", "#f5809a", "#ffadbb"]));
    layer(() => path([[9, 53], [13, 51]], 1.4, ["#2e7a46", "#4fae4e", "#85d45c"]));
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
return chalk_art_16bit;
},
function(){
const trouser_press_16bit = (() => {
  // ズボンプレッサー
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
    const N = ["#141a3a", "#212c5c", "#334486", "#4c64ad", "#7890d0"];
    const M = ["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa"];
    const c = -0.5 + 1.5 * (sm(f, 14, 21) - sm(f, 36, 43));
    // 脚
    layer(() => path([[25, 52], [19, 61]], 2, M));
    layer(() => path([[47, 52], [53, 61]], 2, M));
    layer(() => rect(22, 56, 29, 3, M[1]));
    // 背板
    layer(() => {
      poly([[24, 5], [50, 5], [53, 8], [53, 53], [50, 55], [24, 55], [21, 53], [21, 8]], (x, y) =>
        x > 50 ? W[1] : y < 7 || x < 23 ? W[4] : W[3]);
      for (const x of [28, 37, 45]) for (let y = 8; y < 53; y += 2) px(x + (y % 14 < 6 ? 1 : 0), y, W[2]);
    });
    // ズボン
    layer(() => {
      poly([[27, 12], [47, 12], [48, 24], [46, 52], [39, 52], [37, 28], [35, 52], [28, 52], [26, 24]], (x, y) =>
        x < 29 ? N[3] : x > 45 ? N[1] : N[2]);
      rect(27, 12, 21, 3, N[1]);
      line(27, 12, 47, 12, N[3]);
      rect(36, 12, 3, 3, "#ffcb3d");
      line(37, 16, 37, 27, N[0]);
      line(30, 16, 27, 20, N[0]); line(44, 16, 47, 20, N[0]);
    });
    // 折り目
    line(31, 20, 31, 50, N[4]); line(42, 20, 43, 50, N[4]);
    line(32, 21, 32, 50, N[1]); line(43, 21, 44, 50, N[1]);
    if (c < 0) {
      const t = f < 14 ? f : f - 42;
      const gy = 20 + ((t + 8) % 20) * 1.6;
      spark(31, gy, 2, "#b6e4ff");
      spark(42, 58 - gy + 12, 1 + (f % 4 < 2 ? 1 : 0), "#b6e4ff");
    }
    // 開閉する押さえ板（左の蝶番）
    const ex = 22 + 30 * c;
    const lift = Math.round((1 - Math.abs(c)) * 4);
    layer(() => {
      poly([[21, 16], [ex, 16 - lift], [ex, 46 + lift], [21, 46]], (x, y) => {
        if (c < 0) return x < ex + 2 ? W[0] : W[2];
        return x > ex - 2 ? W[1] : y < 18 - lift * (x - 21) / Math.max(1, ex - 21) ? W[4] : W[3];
      });
      if (c > 0.5) {
        for (const y of [23, 31, 39]) line(24, y, ex - 4, y, W[2]);
        line(23, 17 - lift, 23, 45, W[4]);
      }
    });
    if (Math.abs(c) > 0.3) layer(() => {
      const hx = c > 0 ? ex - 4 : ex + 2;
      rect(Math.round(hx), 27, 3, 9, M[2]);
      rect(Math.round(hx), 27, 1, 9, M[3]);
    });
    layer(() => { rect(20, 19, 3, 6, M[2]); rect(20, 37, 3, 6, M[2]); });
    // 操作つまみ
    layer(() => ell(48, 9, 2, 2, ["#7a1426", "#e03a3e", "#ff6a55", "#ffa184"]));
    // 湯気
    if (f >= 20 && f < 42) {
      for (let i = 0; i < 6; i++) {
        const u = ((f - 20 + i * 4) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        const x = 37 + side * (17 + u * 6) + Math.sin(u * TAU + i) * 1.5;
        const y = 34 - (i >> 1) * 9 + 8 - u * 12;
        const r = u < 0.3 ? 2 : u < 0.7 ? 3 : 2;
        layer(() => ell(x, y, r, r - 0.5, ["#a8b4d8", "#cdd8f0", "#eef4ff", "#ffffff"]), "#8a94bc");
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
return trouser_press_16bit;
},
function(){
const sensor_light_16bit = (() => {
  // 人感センサーライト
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
    const t = (f + 20) % 48;
    const near = sm(t, 4, 16) - sm(t, 32, 44);
    const L = Math.round(4 * (sm(t, 10, 14) - sm(t, 34, 46)));
    const G = [
      ["#5c6484", "#78809e", "#969eba", "#b4bcd2"],
      ["#7a6470", "#a08884", "#c4ac98", "#e0ccb0"],
      ["#a86a44", "#d09a58", "#ecc474", "#fce4a0"],
      ["#e08a2a", "#ffb840", "#ffdc6c", "#fff4b0"],
      ["#ff9c28", "#ffcc40", "#ffee78", "#fffbe0"]
    ][L];
    // 台座と灯具
    layer(() => ell(42, 26, 19, 19, M));
    layer(() => ell(42, 26, 16, 16, M[1]));
    layer(() => ell(42, 26, 14.5, 14.5, G));
    for (let a = 3.5; a < 4.4; a += 0.06) px(42 + 12 * Math.cos(a), 26 + 12 * Math.sin(a), "#ffffff");
    if (L >= 3) { ell(42, 27, 6, 6, G[3]); ell(42, 27, 3, 3, "#ffffff"); }
    for (const [x, y] of [[42, 9], [25, 26], [59, 26]]) { px(x, y, M[0]); px(x, y - 1, M[4]); }
    // 感知窓
    layer(() => {
      poly([[35, 47], [49, 47], [50, 55], [46, 60], [38, 60], [34, 55]], (x, y) => x > 46 ? M[1] : x < 38 ? M[3] : M[2]);
    });
    layer(() => ell(42, 53, 5, 4.5, ["#141428", "#2a2a50", "#44447a", "#6a6aa8"]));
    px(40, 51, "#ffffff"); px(41, 51, "#c8d0ff");
    px(46, 58, L ? "#5cf07a" : "#e03a3e"); px(45, 58, L ? "#2e9a46" : "#8a1426");
    // 近づく人影
    const x = 10 + 8 * near;
    const step = near > 0.02 && near < 0.98 ? Math.round(Math.sin(f * TAU / 8) * 3) : 0;
    const P = L >= 2 ? ["#2a2450", "#3e3670", "#5a4e92", "#ffb860"] : ["#1c1c3c", "#2c2c54", "#40406c", "#6a6a98"];
    layer(() => {
      path([[x - 1, 53], [x - 2 - step, 61]], 2.2, P[1]);
      path([[x + 2, 53], [x + 3 + step, 61]], 2.2, P[0]);
      path([[x, 44], [x + 1, 53]], [5.2, 4.4], P[1]);
      path([[x, 44], [x + 6, 49 - step / 2]], 1.8, P[2]);
      ell(x + 1, 35, 6, 6, [P[0], P[1], P[2], P[2]]);
    });
    for (let y = 31; y <= 39; y++) px(x + 6 - Math.abs(y - 35) / 2, y, P[3]);
    line(x + 4, 43, x + 5, 50, P[3]);
    // 光の筋
    if (L >= 3) {
      const pulse = f % 8 < 4 ? 0 : 1;
      for (const a of [-2.75, -2.2, -1.57, -0.94, -0.39, 0.2, 2.6]) {
        for (let r = 21 + pulse; r < 23 + pulse; r++) {
          fx(42 + r * Math.cos(a), 26 + r * Math.sin(a), "#ffcb3d");
          fx(42 + r * Math.cos(a) + 1, 26 + r * Math.sin(a), "#fff09a");
        }
      }
    }
    if (near > 0.3 && near < 0.99 && t < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 8 + k * 4 + (f % 4);
        for (let a = 2.7; a < 3.5; a += 0.08) fx(38 + r * Math.cos(a), 53 + r * Math.sin(a), "#58c0ff");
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
return sensor_light_16bit;
},
function(){
const robot_mower_16bit = (() => {
  // ロボット芝刈り機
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
    const G = ["#1d4a36", "#2e7a46", "#4fae4e", "#85d45c", "#c4f08a"];
    const R = ["#14442c", "#1e7a40", "#32b450", "#72de64", "#d0ffb0"];
    const D = ["#1c1828", "#332e46", "#504a68", "#787296"];
    const bob = f % 8 < 4 ? 0 : 1;
    // 芝生の帯
    layer(() => {
      poly([[5, 52], [63, 52], [63, 61], [60, 63], [8, 63], [5, 61]], (x, y) => {
        if (y > 59) return y > 61 ? "#5a3420" : "#8a5430";
        const stripe = x > 40 && y < 58;
        return stripe ? (y < 54 ? G[4] : G[3]) : G[2];
      });
    });
    for (let x = 42; x < 62; x += 6) { const sx = 42 + (x - 42 + f % 6) % 20; line(sx, 55, sx + 2, 55, G[2]); }
    // 刈る前の背の高い草
    for (let i = 0; i < 6; i++) {
      const x = 6 + ((i * 4 + f / 2) % 24);
      if (x > 16) continue;
      const h = 9 + (i * 5) % 5;
      const s = Math.sin(f * TAU / 24 + i) * 1.5;
      layer(() => {
        path([[x, 55], [x + s, 55 - h]], [1.4, 0.3], G[3]);
        path([[x + 1, 55], [x - 2 + s, 57 - h]], [1.2, 0.3], G[2]);
      }, G[0]);
    }
    // 車輪
    const wheel = (x, y, r) => {
      layer(() => ell(x, y, r, r, D));
      ell(x, y, r - 3, r - 3, "#b4bed6");
      const a = -f * TAU / 16;
      for (let k = 0; k < 3; k++) px(x + (r - 1.5) * Math.cos(a + k * TAU / 3), y + (r - 1.5) * Math.sin(a + k * TAU / 3), D[3]);
      px(x, y, D[1]);
    };
    // 本体
    layer(() => {
      poly([[13, 47], [14, 37], [19, 29], [28, 24], [42, 23], [52, 27], [58, 34], [60, 44], [57, 50], [18, 51]].map(p => [p[0], p[1] + bob]), (x, y) => {
        const v = 1 - Math.hypot(x - 28, y - 25 - bob) / 40;
        return pick(R, v);
      });
    });
    line(20, 31 + bob, 29, 26 + bob, R[4]); line(31, 25 + bob, 36, 25 + bob, R[4]);
    line(15, 44 + bob, 58, 43 + bob, R[0]); line(15, 45 + bob, 58, 44 + bob, R[3]);
    layer(() => poly([[15, 46], [59, 45], [57, 50], [18, 51]].map(p => [p[0], p[1] + bob]), D[2]));
    wheel(48, 51, 8);
    wheel(21, 53, 5);
    // 停止ボタンと取っ手
    layer(() => ell(40, 24 + bob, 7, 3.4, D));
    layer(() => ell(40, 21.5 + bob, 4, 2.6, ["#7a1426", "#c02a38", "#f2554a", "#ffa184"]));
    // 目灯
    layer(() => poly([[15, 36], [34, 33], [36, 42], [15, 43]].map(p => [p[0], p[1] + bob]), D[0]));
    const blink = f % 48 >= 40 && f % 48 < 42;
    for (const [x, y] of [[20, 39], [29, 38]]) {
      if (blink) line(x - 2, y + bob, x + 2, y + bob, "#ffcb3d");
      else {
        ell(x, y + bob, 3, 3, "#ffcb3d");
        ell(x, y + bob, 2, 2, "#ffee58");
        px(x - 1, y - 1 + bob, "#ffffff");
      }
    }
    // アンテナ
    const sway = Math.round(Math.sin(f * TAU / 16) * 1.5);
    layer(() => path([[50, 27 + bob], [53 + sway, 14 + bob]], 0.6, "#b4bed6"));
    layer(() => ell(53 + sway, 13 + bob, 2.4, 2.4, f % 12 < 6 ? ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"] : D));
    // 草の切れ端
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 3) % 24) / 24;
      const x = 55 + u * 8 + (i % 3);
      const y = 50 - Math.sin(u * Math.PI) * (10 + (i % 4) * 5) + u * 4;
      if (x > 63) continue;
      const c = [G[1], G[2], G[3]][i % 3];
      if ((i + (f >> 1)) % 2) { fx(x, y, c); fx(x + 1, y - 1, c); fx(x + 1, y, G[4]); }
      else { fx(x, y, c); fx(x + 1, y + 1, c); fx(x, y + 1, G[4]); }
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
return robot_mower_16bit;
},
function(){
const kamidana_16bit = (() => {
  // 白木の神棚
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
    const H = ["#9a7048", "#c49a6a", "#e6c696", "#f8e6c0", "#fff8e4"];
    const L = ["#143c2c", "#1f6a3a", "#32964a", "#62c25a"];
    const W = ["#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
    // 吊り棚
    for (const x of [13, 52]) layer(() => poly([[x, 52], [x + 4, 52], [x + 4, 62], [x + 2, 62]], H[1]));
    layer(() => bev(5, 48, 59, 7, [H[0], H[1], H[3]]));
    for (let x = 9; x < 60; x += 11) line(x, 51, x + 5, 51, H[0]);
    // 社
    layer(() => bev(23, 43, 23, 5, [H[0], H[2], H[4]]));
    layer(() => bev(25, 24, 19, 19, [H[1], H[2], H[3]]));
    rect(29, 29, 11, 14, H[1]);
    layer(() => { bev(30, 30, 4, 13, [H[1], H[3], H[4]]); bev(35, 30, 4, 13, [H[1], H[3], H[4]]); });
    px(33, 36, "#cf8d1e"); px(35, 36, "#cf8d1e");
    layer(() => { cyl(25, 27, 3, 18, H); cyl(41, 27, 3, 18, H); });
    // 千木と鰹木
    layer(() => { path([[28, 15], [21, 5]], 1.2, H[3]); path([[41, 15], [48, 5]], 1.2, H[3]); });
    layer(() => { path([[30, 13], [27, 7]], 0.9, H[2]); path([[39, 13], [42, 7]], 0.9, H[2]); });
    layer(() => {
      poly([[34.5, 11], [46, 18], [52, 26], [44, 25], [34.5, 19], [25, 25], [17, 26], [23, 18]], (x, y) => x < 34 ? (y < 18 ? H[4] : H[3]) : H[2]);
    });
    line(34, 12, 19, 25, H[1]); line(35, 12, 50, 25, H[0]);
    layer(() => bev(28, 11, 14, 4, [H[1], H[2], H[4]]));
    for (const x of [30, 34, 38]) layer(() => ell(x + 0.5, 10, 1.4, 2.2, H));
    // 注連縄と紙垂
    layer(() => path([[24, 24], [29, 27], [34.5, 28], [40, 27], [45, 24]], 1.3, ["#8a5412", "#cf9a3e", "#ecc86a", "#fff0a8"]));
    const sw = Math.round(Math.sin(f * TAU / 24));
    for (const x of [29, 39]) {
      layer(() => poly([[x, 28], [x + 3, 28], [x + 1 + sw, 31], [x + 3 + sw, 31], [x + 1 + sw, 36], [x - 1 + sw, 36], [x + sw, 33], [x - 2 + sw, 33]], "#ffffff"), "#8a86a8");
    }
    // 榊
    const sakaki = (cx, phase) => {
      const s = Math.sin(f * TAU / 24 + phase) * 1.5;
      line(cx, 38, cx + s * 0.6, 22, "#5a3a20");
      const leaves = [[-3, 35, -1], [3, 33, 1], [-3, 29, -1], [3, 27, 1], [-2, 23, -1], [2, 21, 1], [0, 18, 0]];
      for (const [dx, y, side] of leaves) {
        const k = s * (38 - y) / 18;
        layer(() => path([[cx + k + dx * 0.3, y + 1.5], [cx + k + dx * 1.4 + side, y - 2]], [2.3, 1], L), L[0]);
        px(cx + k + dx * 0.7, y, L[3]);
      }
      layer(() => {
        cyl(cx - 3, 40, 7, 8, W);
        cyl(cx - 2, 36, 5, 5, W);
        rect(cx - 3, 36, 7, 2, W[3]);
      });
      line(cx - 2, 43, cx + 2, 43, "#4580dc");
    };
    sakaki(11, 0);
    sakaki(57, 2);
    // 灯明
    const flame = (cx, ph) => {
      layer(() => { rect(cx - 2, 46, 5, 2, "#cf8d1e"); rect(cx - 1, 40, 3, 6, "#fff0de"); });
      const fl = [0, 1, 1, 0, 2, 1][Math.floor((f + ph) / 2) % 6];
      const sway = [0, 0, 1, 0, -1, 0][Math.floor((f + ph) / 4) % 6];
      layer(() => {
        ell(cx, 36.5, 2, 2.6, "#ff9c28");
        path([[cx, 36], [cx + sway, 33 - fl]], [1.6, 0.3], "#ff9c28");
      }, "#a8381c");
      rect(cx - 1, 36, 2, 2, "#ffee78"); px(cx, 35, "#ffee78"); px(cx, 37, "#ffffff");
      if (fl === 2) { fx(cx - 4, 36, "#ffcb3d"); fx(cx + 4, 36, "#ffcb3d"); }
      fx(cx + ((f + ph) % 12 < 6 ? -3 : 3), 32, "#fff09a");
    };
    flame(19, 0);
    flame(49, 5);
    // 白い器
    for (const [x, kind] of [[27, 0], [34, 1], [42, 2]]) {
      layer(() => {
        ell(x, 49.5, 3.6, 1.8, W);
        rect(x - 1, 50, 3, 2, W[2]);
      }, "#7a5a48");
      if (kind === 0) ell(x, 47.8, 2.4, 1.5, "#fffdf4");
      else if (kind === 1) { layer(() => ell(x, 46.8, 2.4, 2.4, W)); rect(x - 1, 44, 3, 1, W[1]); }
      else poly([[x - 2, 49], [x, 45], [x + 2, 49]], "#eef4ff");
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
return kamidana_16bit;
},
function(){
const kitchen_island_16bit = (() => {
  // キッチンアイランド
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
    const C = ["#4e7a86", "#6ea4a8", "#96c8c4", "#c4e8de"];
    const ph = f / 48 * TAU;
    // 本体
    layer(() => bev(12, 43, 45, 19, [C[0], C[1], C[3]]));
    rect(12, 59, 45, 3, C[0]);
    for (const x of [15, 36]) {
      layer(() => bev(x, 46, 18, 12, [C[3], C[2], C[0]]), C[0]);
    }
    layer(() => { rect(28, 50, 3, 2, "#ffcb3d"); rect(38, 50, 3, 2, "#ffcb3d"); });
    layer(() => bev(5, 38, 59, 6, [W[1], W[3], W[4]]));
    for (let x = 8; x < 60; x += 9) line(x, 41, x + 4, 41, W[2]);
    // 吊りランプ
    const a = 0.2 * Math.sin(ph);
    const bx = 34 + 19 * Math.sin(a), by = 4 + 19 * Math.cos(a);
    layer(() => path([[34, 4], [bx, by - 6]], 0.6, "#504a68"));
    layer(() => rect(30, 3, 9, 2, "#787296"));
    rot(-a, bx, by);
    layer(() => {
      ell(bx, by + 4, 3.5, 3.5, ["#ffb830", "#ffdc50", "#fff09a", "#ffffff"]);
    });
    layer(() => {
      poly([[bx - 4, by - 6], [bx + 4, by - 6], [bx + 6, by - 2], [bx + 11, by + 3], [bx - 11, by + 3], [bx - 6, by - 2]], (x, y) =>
        pick(["#7a1426", "#b32034", "#e03a3e", "#ff6a55", "#ffa184"], 0.9 - Math.abs(x - bx + 4) / 16));
    });
    layer(() => rect(Math.round(bx) - 2, Math.round(by) - 9, 5, 3, "#cf8d1e"));
    rect(Math.round(bx) - 10, Math.round(by) + 2, 21, 1, "#ffcb3d");
    rot();
    // 灯りの粒
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 7) % 24) / 24;
      const x = bx + (k - 3) * (2.2 + u * 2.6), y = by + 9 + u * 7;
      if (y < 34) { fx(x, y, "#ffe466"); if (u < 0.5) fx(x, y + 1, "#ffcb3d"); }
    }
    // 果物かご
    layer(() => ell(14, 30, 4.5, 4.5, ["#8a3a10", "#d06a18", "#ff9a28", "#ffc860"]));
    layer(() => ell(23, 31, 4.5, 4.2, ["#1d4a36", "#4fae4e", "#85d45c", "#c4f08a"]));
    layer(() => path([[13, 27], [18, 23], [24, 24]], [1.6, 2.6], ["#a87a22", "#e8bc34", "#ffe052", "#fff6a0"]));
    for (const [x, y] of [[19, 28], [17, 31], [22, 28]]) layer(() => ell(x, y, 2.6, 2.6, ["#3a1450", "#6a2a86", "#9a4ab4", "#d08ae0"]));
    layer(() => {
      poly([[8, 31], [29, 31], [26, 38], [11, 38]], (x, y) => {
        const weave = (Math.floor(x / 2) + Math.floor(y / 2)) % 2;
        return y < 33 ? W[4] : weave ? W[2] : W[1];
      });
    });
    // 転がる林檎
    const roll = (1 - Math.cos(ph)) / 2;
    const x = 38 + 19 * roll;
    const th = (x - 38) / 5;
    layer(() => ell(x, 33, 5.2, 5, ["#7a1426", "#b32034", "#e03a3e", "#ff6a55", "#ffa184"]));
    const sx = Math.sin(th), sy = -Math.cos(th);
    layer(() => path([[x + sx * 4, 33 + sy * 4], [x + sx * 7, 33 + sy * 7]], 0.6, "#6a3a18"));
    layer(() => path([[x + sx * 6 - sy, 33 + sy * 6 + sx], [x + sx * 7 - sy * 4, 33 + sy * 7 + sx * 4]], [1.6, 0.6], "#62c25a"), "#1d4a36");
    px(x + Math.cos(th + 2.4) * 2.5, 33 + Math.sin(th + 2.4) * 2.5, "#ffd0b0");
    px(x - 2, 31, "#ffffff");
    const v = Math.sin(ph);
    if (Math.abs(v) > 0.6) {
      const d = v > 0 ? -1 : 1;
      for (let k = 0; k < 4; k++) { fx(x + d * (7 + k), 31, "#8fa0c8"); fx(x + d * (8 + k), 35, "#8fa0c8"); }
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
return kitchen_island_16bit;
},
function(){
const drafting_table_16bit = (() => {
  // 傾斜式の製図台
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
    const M = ["#3c4260", "#636c90", "#98a2c0", "#d6def0"];
    const t = (f + 20) % 48;
    // 脚
    layer(() => { path([[20, 42], [12, 62]], 2, M); path([[48, 42], [56, 62]], 2, M); });
    layer(() => path([[16, 54], [52, 54]], 1.4, M));
    layer(() => path([[34, 40], [34, 54]], 2.4, M));
    layer(() => ell(34, 54, 3.5, 3.5, ["#7a1426", "#e03a3e", "#ff6a55", "#ffa184"]));
    // 天板
    layer(() => poly([[12, 7], [58, 7], [63, 44], [7, 44]], (x, y) => y < 9 ? W[4] : x > 52 + y / 5 ? W[2] : W[3]));
    layer(() => bev(6, 44, 58, 4, ["#5a2c1c", "#b76e34", "#f5c477"]));
    // 青焼き図面
    layer(() => poly([[15, 10], [54, 10], [57, 41], [13, 41]], (x, y) => y < 12 ? "#c4e4ff" : "#a8d0f8"), "#4a6aa8");
    for (let x = 19; x < 54; x += 7) line(x, 12, x - 1, 39, "#94bcec");
    for (let y = 17; y < 40; y += 7) line(16, y, 54, y, "#94bcec");
    const B = "#1e4aa8";
    line(20, 14, 34, 14, B); line(20, 14, 19, 26, B); line(34, 14, 34, 26, B); line(19, 26, 34, 26, B);
    line(27, 14, 27, 20, B); line(19, 20, 27, 20, B);
    for (let a = 0; a < TAU; a += 0.15) px(45 + 6 * Math.cos(a), 19 + 6 * Math.sin(a), B);
    line(37, 19, 53, 19, "#5a80c8"); line(45, 11, 45, 27, "#5a80c8");
    // 定規が下へ滑る
    const slide = sm(t, 0, 14) - sm(t, 40, 48);
    const ry = Math.round(24 + 9 * slide);
    // 引かれていく線
    const draw = sm(t, 16, 34);
    const hold = t < 42;
    const lx = 19 + 32 * draw;
    if (draw > 0 && hold) { line(19, 31, lx, 31, "#1450d8"); line(19, 32, lx, 32, "#1450d8"); }
    if (t >= 34 && hold) { line(19, 36, 40, 36, B); line(19, 34, 19, 38, B); line(40, 34, 40, 38, B); }
    layer(() => {
      poly([[9, ry], [60, ry], [60, ry + 5], [9, ry + 5]], (x, y) => y < ry + 1 ? "#fff09a" : y > ry + 3 ? "#cf8d1e" : "#ffcb3d");
      for (let x = 13; x < 57; x += 3) line(x, ry + 1, x, ry + (x % 9 === 4 ? 3 : 2), "#8a5412");
    });
    layer(() => bev(7, ry - 3, 5, 11, ["#332e46", "#504a68", "#aaa4c4"]));
    // ペン
    const rest = t < 14 || t >= 36;
    const tx = rest ? 52 : lx, ty = rest ? 25 : 31;
    layer(() => path([[tx + 2, ty - 3], [tx + 7, ty - 12]], 1.8, ["#141a3a", "#2c4fa8", "#4580dc", "#b6e4ff"]));
    layer(() => path([[tx, ty], [tx + 2, ty - 3]], [0.4, 1.4], M));
    if (!rest && draw < 1 && f % 4 < 2) { fx(lx + 1, 33, "#58c0ff"); fx(lx + 2, 34, "#58c0ff"); }
    if (t >= 35 && t < 41) spark(51, 31, Math.min(2, t - 35, 40 - t), "#58c0ff");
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
return drafting_table_16bit;
}
]);
