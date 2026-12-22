window.pixelBatch("3091-hi",[
function(){
const stone_grain_mill_hi = (() => {
  // 石臼
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const MCX = 82, LRX = 58, LRY = 19, URX = 52, URY = 18, LT = 100, LB = 128, UB = 94, UT = 68;
  const gran = ramp(["#2a2e34", "#444a52", "#626972", "#838a92", "#a6adb4", "#c8cdd2"], 6);
  const wd = ramp(["#2e1808", "#4e2c12", "#744420", "#a2682e", "#cc9048", "#e8b870"], 6);
  const tea = ramp(["#3a7a2a", "#62b03c", "#98dc5a", "#d4f890", "#f4ffd0"], 5);
  const tmp = new Uint32Array(S * S);
  function stoneSide(cx, rx, ry, yt, yb, spk) {
    area(cx - rx - 1, yt - ry - 1, cx + rx + 2, yb + ry + 2, (x, y) => {
      const dx = (x + 0.5 - cx) / rx;
      if (Math.abs(dx) > 1) return 0;
      const e = ry * Math.sqrt(1 - dx * dx);
      if (y + 0.5 < yt || y + 0.5 > yb + e) return 0;
      let v = 0.6 - 0.5 * dx + 0.06 * Math.cos(dx * 3) + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.32;
      if (hash2(x, y) > 0.955) v += 0.2; else if (hash2(x + 9, y) > 0.96) v -= 0.22;
      const dyb = (yb + e) - (y + 0.5);
      if (dyb < 4) v -= 0.18 - dyb * 0.03;
      if (Math.abs(dx) > 0.9) v -= 0.15;
      return shade(gran, v, x, y, 0.1);
    });
  }
  function paint() {
    // 下の臼
    ell(MCX, LB + 1, LRX, LRY, gran[0]);
    stoneSide(MCX, LRX, LRY, LT, LB, 1);
    ell(MCX, LT, LRX, LRY, (nx, ny, x, y, d2) => {
      const v = 0.55 - 0.22 * ny - 0.16 * nx + (fbm(x * 0.15, y * 0.2) - 0.5) * 0.3 + (hash2(x, y) > 0.95 ? 0.18 : 0);
      return shade(gran, d2 > 0.9 ? v - 0.12 : v, x, y, 0.1);
    });
    // 臼の隙間と茶粉
    ell(MCX, UB + 2, URX + 3, URY + 2, (nx, ny, x, y, d2) => (ny > 0.0 ? tea[clamp(Math.floor(1.2 + (hash2(x, y) > 0.8 ? 1 : 0) - nx * 0.4), 0, 3)] : gran[0]));
    // 上の臼（側面）
    stoneSide(MCX, URX, URY, UT, UB, 0);
    outline(base, 0.84);
  }
  function top(th) {
    // 上面：目の溝と供給口が回る
    ell(MCX, UT, URX, URY, (nx, ny, x, y, d2) => {
      const d = Math.sqrt(d2), a = Math.atan2(ny * 1.0, nx) - th;
      let v = 0.62 - 0.2 * ny - 0.14 * nx + (fbm(x * 0.15, y * 0.2) - 0.5) * 0.26 + (hash2(x, y) > 0.95 ? 0.16 : 0);
      const wedge = Math.abs(Math.sin(a * 4));
      if (wedge < 0.08 && d > 0.28 && d < 0.9) v -= 0.22;
      if (d > 0.9) v -= 0.1;
      if (d < 0.16) return gran[0];
      // 供給口
      const px = Math.cos(th + 0.6) * 0.5, py = Math.sin(th + 0.6) * 0.5;
      const q = Math.hypot(nx - px, (ny - py) * 1.3);
      if (q < 0.17) return q < 0.11 ? gran[0] : gran[1];
      return shade(gran, v, x, y, 0.1);
    });
  }
  function anim(f) {
    const o = 0.5 - 0.5 * Math.cos((f * TAU) / NF);
    const th = Math.PI * o;
    // 上面を再描画
    use(work); top(th);
    // 回し棒
    const hx = MCX + Math.cos(th + 0.25) * (URX + 0), hy = (UT + UB) / 2 + Math.sin(th + 0.25) * URY * 0.9 + 2;
    const sinT = Math.sin(th + 0.25), cosT = Math.cos(th + 0.25);
    tmp.fill(0);
    use(tmp);
    const ex = hx + cosT * 14, ey = hy + sinT * 6 + 3;
    cap(hx, hy, ex, ey, 5.2, 4.6, (t, s, x, y) => shade(wd, 0.55 - 0.45 * s + (fbm(x * 0.2, y * 0.4) - 0.5) * 0.18 - t * 0.04, x, y, 0.1));
    ell(ex, ey, 4.8, 4.4, (nx, ny) => wd[2 + (ny < 0 ? 1 : 0)]);
    outline(tmp, 0.84);
    use(work);
    const front = sinT > -0.05;
    for (let i = 0; i < tmp.length; i++) if (tmp[i] && (front || !work[i] || work[i] === 0)) work[i] = tmp[i];
    // 隙間の茶粉のきらめき
    for (let k = 0; k < 3; k++) {
      const a = ((f / NF) * TAU) + k * 2.1;
      const px = Math.round(MCX + Math.cos(a) * (URX + 1)), py = Math.round(UB + 2 + Math.sin(a) * (URY + 1));
      if (Math.sin(a) > 0) { put(px, py, tea[4]); put(px + 1, py, tea[3]); put(px, py - 1, tea[3]); }
    }
    outline(work, 0.84, 6, 40, 158, 156);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_grain_mill_hi;
},
function(){
const konpeito_candy_hi = (() => {
  // 金平糖
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const cols = [
    ramp(["#a83a66", "#d4648c", "#f48cb0", "#ffb4cc", "#ffdce8"], 5),
    ramp(["#3a78b4", "#5ca4dc", "#88c8f4", "#b4e0ff", "#e0f4ff"], 5),
    ramp(["#c49414", "#e8c230", "#ffe45c", "#fff084", "#fffac0"], 5),
    ramp(["#4a9a54", "#74c474", "#9ee094", "#c4f4b8", "#eaffe0"], 5)
  ];
  const rows = [[130, [32, 57, 82, 107, 132]], [108, [44.5, 69.5, 94.5, 119.5]], [86, [57, 82, 107]], [64, [69.5, 94.5]], [42, [82]]];
  const candies = [];
  rows.forEach((r, ri) => r[1].forEach((x, i) => candies.push({ x, y: r[0] + (hash2(ri, i) - 0.5) * 3, ph: hash2(i, ri + 5) * TAU, c: (i + ri * 2) % 4, R: 14.5 + hash2(i, ri) * 1.6 })));
  function candy(cd) {
    const R = cd.R, cr = cols[cd.c];
    area(cd.x - R * 1.4, cd.y - R * 1.4, cd.x + R * 1.4, cd.y + R * 1.4, (x, y) => {
      const dx = x + 0.5 - cd.x, dy = y + 0.5 - cd.y, d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const spike = Math.pow(Math.abs(Math.cos(a * 4.5 + cd.ph)), 1.3);
      const rb = R * (0.8 + 0.22 * spike);
      if (d > rb) return 0;
      const nx = dx / R, ny = dy / R;
      let v = 0.55 - 0.34 * nx - 0.4 * ny + 0.22 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + (spike - 0.5) * -0.12;
      // 突起の陰影：突起の向きによる明暗
      v += 0.16 * Math.cos(a - (-2.3)) * clamp(d / rb, 0, 1) * (spike > 0.5 ? 1 : 0.4);
      if (d > rb - 1.4) v -= 0.18;
      v += (hash2(x, y) - 0.5) * 0.06;
      return shade(cr, v, x, y, 0.1);
    });
  }
  const glint = [];
  function paint() {
    for (let i = candies.length - 1; i >= 0; i--) candy(candies[i]);
    outline(base, 0.82);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    // 全体がわずかに弾む
    const b = Math.max(0, Math.sin(ph * 2 - 0.5));
    const dy = -Math.round(b * b * 3);
    work.fill(0);
    for (let y = 0; y < S; y++) { const sy = y - dy; if (sy < 0 || sy >= S) continue; for (let x = 0; x < S; x++) { const c = base[sy * S + x]; if (c) work[y * S + x] = c; } }
    // 順番にきらめく
    candies.forEach((cd, i) => {
      const t = (f - i * 3 + NF * 4) % NF;
      if (t < 8) {
        const a = Math.sin((t / 8) * Math.PI);
        tint(cd.x - 20, cd.y + dy - 20, cd.x + 20, cd.y + dy + 20, hex("#ffffff"), (x, y) => {
          const d = Math.hypot(x - cd.x + 5, y - cd.y - dy + 5);
          return d < cd.R * 0.9 ? a * 0.55 * (1 - d / (cd.R * 0.9)) : 0;
        });
        if (t > 1 && t < 7) sparkle(Math.round(cd.x - 6), Math.round(cd.y + dy - 6), t < 4 ? 3 : 2, hex("#ffffff"), hex("#fff4c8"));
      }
    });
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return konpeito_candy_hi;
},
function(){
const nerikiri_sweet_hi = (() => {
  // 練り切り
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const NCX = 82, NCY = 76, NR = 62, TH = 12;
  const pinkD = hex("#e0607e"), pinkM = hex("#f890aa"), pinkL = hex("#ffc0d0"), whiteC = hex("#fff8f8");
  const yel = ramp(["#b87a0c", "#e8b020", "#ffd648", "#ffee88", "#fffac8"], 5);
  const lobeR = (th) => {
    const c = Math.abs(Math.cos(2.5 * (th + 0.0)));
    let r = NR * (0.74 + 0.26 * Math.pow(c, 0.55));
    // 花びらの先の切れ込み
    const ph = (((th * 2.5 / Math.PI) % 1) + 1) % 1; // 0..1 per half period
    const k = Math.abs(Math.cos(2.5 * th));
    if (k > 0.985) r -= NR * 0.07 * (k - 0.985) / 0.015;
    return r;
  };
  function surf(x, y, dy) {
    const dx = x + 0.5 - NCX, dyy = y + 0.5 - (NCY + dy);
    const d = Math.hypot(dx, dyy), th = Math.atan2(dyy, dx) + Math.PI * 0.5;
    const rb = lobeR(th);
    return { d, th, rb, dx, dyy };
  }
  function paint() {
    // 厚み（側面）
    area(NCX - NR - 2, NCY - NR, NCX + NR + 3, NCY + NR + TH + 3, (x, y) => {
      for (let k = TH; k >= 1; k -= 1) {
        const s = surf(x, y, k);
        if (s.d < s.rb * 0.985) {
          const v = 0.3 + (k / TH) * -0.1 + (hash2(x, y) - 0.5) * 0.04 + (s.dx < 0 ? 0.06 : 0);
          return mix(pinkM, hex("#a8405a"), clamp(0.7 - v + (TH - k) * 0.02, 0, 1));
        }
      }
      return 0;
    });
    area(NCX - NR - 2, NCY - NR - 2, NCX + NR + 3, NCY + NR + 3, (x, y) => {
      const s = surf(x, y, 0);
      if (s.d >= s.rb) return 0;
      const t = s.d / s.rb;
      const nx = s.dx / NR, ny = s.dyy / NR;
      // 花びらごとの丸み
      const lc = Math.abs(Math.cos(2.5 * s.th)); // 1=花弁中心
      const dome = clamp(1 - Math.pow(t, 2.4), 0, 1);
      const bulge = 0.55 + 0.45 * Math.pow(lc, 1.5);
      let L = 0.55 - 0.3 * nx * 1.0 - 0.34 * ny + 0.3 * dome * bulge + (hash2(x, y) - 0.5) * 0.03 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.05;
      // ぼかし：外側ほど桃色
      const pinkAmt = clamp((t - 0.32) / 0.6, 0, 1) * (0.7 + 0.3 * lc);
      let c = mix(whiteC, pinkM, pinkAmt);
      if (pinkAmt > 0.75) c = mix(c, pinkD, (pinkAmt - 0.75) * 1.6);
      // 花びらの筋（繊細な細工）
      const sl = Math.abs(Math.sin(2.5 * s.th * 1.0));
      const vein = Math.min(Math.abs(Math.sin(2.5 * s.th * 3.0 + 1.57)), 9);
      if (t > 0.28 && t < 0.86 && vein < 0.07 && lc > 0.4) c = mix(c, pinkD, 0.45);
      // 花びらの境目の谷
      if (lc < 0.1 && t > 0.2) c = mix(c, pinkD, 0.55);
      if (t > 0.94) c = mix(c, pinkD, 0.5);
      const sh = clamp(L - 0.55, -0.5, 0.5);
      c = sh > 0 ? mix(c, hex("#ffffff"), Math.round(sh * 2 * 6) / 6 * 0.7) : mix(c, hex("#b0486a"), Math.round(-sh * 2 * 6) / 6 * 0.7);
      return c;
    });
    outline(base, 0.78);
  }
  const stam = [];
  for (let k = 0; k < 7; k++) stam.push([Math.cos(k * TAU / 7) * 7.5, Math.sin(k * TAU / 7) * 7.5]);
  function anim(f) {
    const ph = (f * TAU) / NF;
    // 花びらに沿って光沢が回る
    const a0 = ph;
    tint(NCX - NR, NCY - NR, NCX + NR + 1, NCY + NR + 1, hex("#ffffff"), (x, y) => {
      const dx = x + 0.5 - NCX, dy = y + 0.5 - NCY, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx) + Math.PI * 0.5;
      if (d < 22 || d > NR * 0.88) return 0;
      let da = Math.abs(((th - a0 + Math.PI * 3) % TAU) - Math.PI);
      da = Math.min(da, Math.abs(TAU - da));
      const lobe = Math.abs(Math.cos(2.5 * th));
      const g = Math.exp(-Math.pow((((th - a0 + TAU * 10) % (TAU / 5)) - TAU / 10) / 0.22, 2));
      return g * lobe * 0.5 * (0.6 + 0.4 * Math.sin(ph * 5 + 1));
    });
    // 中央の黄色い芯
    const g = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(NCX, NCY, 11, 11, (nx, ny, x, y, d2) => (d2 > 0.8 ? hex("#e0907a") : mix(hex("#e8a050"), hex("#fff0a0"), 0.2 + 0.3 * g)));
    for (let i = 0; i < stam.length; i++) {
      const sx = Math.round(NCX + stam[i][0]), sy = Math.round(NCY + stam[i][1]);
      ell(sx, sy, 2.8, 2.8, (nx, ny, x, y, d2) => yel[clamp(Math.floor(lit(nx, ny, d2) * 4.2 + g * 0.5), 0, 4)]);
    }
    ell(NCX, NCY, 6, 6, (nx, ny, x, y, d2) => yel[clamp(Math.floor(lit(nx, ny, d2) * 4 + 0.8 + g * 0.9), 0, 4)]);
    if (g > 0.6) sparkle(NCX - 3, NCY - 3, 2, hex("#ffffff"), hex("#fffac8"));
    outline(work, 0.78, NCX - NR - 4, NCY - NR - 4, NCX + NR + 4, NCY + NR + TH + 4);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nerikiri_sweet_hi;
},
function(){
const osechi_jubako_hi = (() => {
  // おせちの重箱
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const LX = 16, RX = 148, CYJ = 72, TOPY = 30, BOTY = 114, WALL = 26;
  const lac = ramp(["#06040a", "#120c1a", "#221830", "#382a50", "#54447a"], 5);
  const gold = ramp(["#7a5410", "#b88a22", "#e8b840", "#ffe27a", "#fff6c4"], 5);
  const egg = ramp(["#b4680c", "#e0980e", "#ffc626", "#ffe05a", "#fff3a0"], 5);
  const red = ramp(["#7a0c18", "#b8182a", "#e83648", "#ff6a74", "#ffb0b0"], 5);
  const wht = ramp(["#c4bcc8", "#e4e0e8", "#f6f4f8", "#ffffff"], 4);
  const bean = ramp(["#06040a", "#140c1a", "#2a1c34", "#4a3a5a", "#8a7aa0", "#f0e8ff"], 6);
  const shr = ramp(["#6a0a10", "#a8141c", "#d8301e", "#ff6034", "#ff9a64", "#ffd0a0"], 6);
  const inRh = (x, y, cx, cy, hw, hh) => Math.abs(x + 0.5 - cx) / hw + Math.abs(y + 0.5 - cy) / hh <= 1;
  function paint() {
    const cx = 82, cy = CYJ;
    // 外側の壁
    area(LX - 2, TOPY - 2, RX + 3, BOTY + WALL + 3, (x, y) => {
      const lx = (x + 0.5 - cx);
      // 下の菱形の輪郭
      const hwB = 66, hhB = 42;
      const topY = TOPY + 36 + 0, bandY = cy + 0;
      const yt = cy - hhB * (1 - Math.abs(lx) / hwB); // 上辺の縁
      const yb = cy + hhB * (1 - Math.abs(lx) / hwB) + WALL;
      if (Math.abs(lx) > hwB || y + 0.5 < yt || y + 0.5 > yb) return 0;
      const left = lx < 0;
      const u = y + 0.5 - (cy + hhB * (1 - Math.abs(lx) / hwB));
      if (u < 0) return 0;
      let v = left ? 0.62 : 0.36;
      v += 0.14 * Math.sin((u + lx * 0.5) * 0.15) - (hash2(x, y) - 0.5) * 0.04;
      if (u > WALL - 3) v -= 0.18;
      if (u < 4) return gold[u < 1.5 ? 3 : u < 3 ? 2 : 1];
      if (u > WALL - 2) return gold[1];
      // 金の細線
      if (Math.abs(u - 12) < 1) return gold[left ? 2 : 1];
      return shade(lac, v, x, y, 0.1);
    });
    // 縁（金）とふちの内側
    area(LX - 2, TOPY - 6, RX + 3, BOTY + 3, (x, y) => {
      const d = Math.abs(x + 0.5 - cx) / 66 + Math.abs(y + 0.5 - cy) / 42;
      if (d > 1) return 0;
      const din = Math.abs(x + 0.5 - cx) / 58 + Math.abs(y + 0.5 - cy) / 36;
      if (din > 1) return gold[clamp(Math.floor(3.4 - (d - 0.88) * 8 + (x < cx ? 0.6 : -0.4) + (y < cy ? 0.5 : -0.2)), 1, 4)];
      // 内壁（奥2面）と底
      const wall = (y + 0.5 - cy) < -((58 - Math.abs(x + 0.5 - cx)) * 36 / 58) + 14;
      if (wall) return shade(lac, (x < cx ? 0.35 : 0.22) + (hash2(x, y) - 0.5) * 0.05, x, y, 0.1);
      return shade(lac, 0.12 + (hash2(x, y) - 0.5) * 0.05, x, y, 0.1);
    });
    // 伊達巻（左）
    for (const [ex, ey] of [[46, 70], [57, 79], [68, 88]]) {
      ell(ex, ey + 4, 12, 9, (nx, ny, x, y, d2) => egg[0]);
      ell(ex, ey, 12, 9, (nx, ny, x, y, d2) => {
        const rr2 = Math.hypot(nx, ny * 1.0), a = Math.atan2(ny, nx);
        const sp = rr2 * 3.2 - a / TAU * 1.0; const fr = sp - Math.floor(sp);
        let v = 0.62 + 0.2 * (1 - rr2) + 0.15 * -ny * 0.5;
        if (fr < 0.13) v = 0.18; else if (fr > 0.45 && fr < 0.6) v += 0.12;
        return shade(egg, d2 > 0.84 ? v - 0.2 : v, x, y, 0.12);
      });
    }
    // 紅白かまぼこ（奥右）
    for (let i = 0; i < 4; i++) {
      const kx = 90 + i * 10, ky = 52 + i * 7;
      const isR = i % 2 === 0;
      ell(kx, ky + 3, 8.5, 6, wht[0]);
      ell(kx, ky, 8.5, 6, (nx, ny, x, y, d2) => (ny < -0.15 + (nx * 0.0) ? (isR ? red[clamp(Math.floor(lit(nx, ny, d2) * 4), 1, 3)] : wht[clamp(Math.floor(lit(nx, ny, d2) * 4), 1, 3)]) : (isR ? wht[2 + (nx < 0 ? 1 : 0)] : red[2])));
    }
    // 黒豆（右手前）
    const beans = [[92, 82], [100, 80], [107, 78], [95, 89], [103, 87], [110, 85], [99, 95], [107, 93], [114, 91]];
    for (const [bx, by] of beans) ell(bx, by, 4.8, 4, (nx, ny, x, y, d2) => {
      const v = lit(nx, ny, d2);
      if (nx < -0.2 && nx > -0.7 && ny < -0.2 && ny > -0.7) return bean[5];
      return bean[clamp(Math.floor(v * 4.2), 0, 4)];
    });
    // 海老（手前）
    const shrimp = (sx, sy, flip) => {
      for (let k = 0; k < 7; k++) {
        const t = k / 6, x = sx + flip * (t * 28), y = sy - Math.sin(t * Math.PI) * 10 + t * 2;
        const r = 5.6 - t * 2.6;
        ell(x, y, r, r * 0.86, (nx, ny, X, Y, d2) => {
          let v = lit(nx, ny, d2) * 0.9 + 0.1;
          if (nx * flip > 0.45) v = 0.12 + (nx * flip - 0.45) * 0.1;
          return shade(shr, d2 > 0.82 ? v - 0.12 : v, X, Y, 0.1);
        });
      }
      const tx = sx + flip * 30, ty = sy + 1;
      for (const a of [-0.5, 0, 0.5]) cap(tx, ty, tx + flip * 7, ty + a * 9, 1.8, 0.9, (t, s) => shr[clamp(3 - Math.floor(t * 2), 0, 5)]);
      ell(sx - flip * 4, sy - 3, 3.6, 3.2, (nx, ny, X, Y, d2) => shr[clamp(Math.floor(lit(nx, ny, d2) * 4 + 1), 0, 5)]);
      cap(sx - flip * 5, sy - 6, sx - flip * 12, sy - 15, 0.8, 0.4, shr[2]);
      cap(sx - flip * 3, sy - 7, sx - flip * 6, sy - 16, 0.8, 0.4, shr[1]);
    };
    shrimp(58, 96, 1);
    shrimp(80, 104, 1);
    outline(base, 0.84);
  }
  const SP = [[110, 86], [103, 87], [62, 80], [86, 96], [66, 92], [100, 80]];
  function anim(f) {
    // 黒豆と海老が順にきらりと光る
    SP.forEach((p, i) => {
      const t = (f - i * 6 + NF * 4) % NF;
      if (t < 9) {
        const a = Math.sin((t / 9) * Math.PI);
        tint(p[0] - 14, p[1] - 14, p[0] + 14, p[1] + 14, hex("#ffffff"), (x, y) => {
          const d = Math.hypot(x - p[0], y - p[1]);
          return d < 9 ? (1 - d / 9) * a * 0.5 : 0;
        });
        if (t > 1 && t < 8) sparkle(p[0] - 2, p[1] - 2, t < 5 ? 3 : 2, hex("#ffffff"), hex("#fff4c8"));
      }
    });
    // 金縁のきらめき
    const gp = (f * 5) % 132;
    tint(LX, TOPY - 6, RX + 3, BOTY + 3, hex("#fff6c4"), (x, y) => {
      const c = work[y * S + x];
      if (rr(c) < 200 || bb(c) > 160 && rr(c) > 250) return 0;
      const d = Math.abs((x - LX) - gp);
      return d < 9 && gg(c) > 150 ? (1 - d / 9) * 0.7 : 0;
    });
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return osechi_jubako_hi;
},
function(){
const ozoni_soup_hi = (() => {
  // お雑煮
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const BCXO = 82, MY = 72, MRX = 58, MRY = 19;
  const lac = ramp(["#06040a", "#140e1c", "#261c34", "#3c2e52", "#5a4a7c", "#9a8ac0"], 6);
  const vm = ramp(["#6a0c10", "#a8141a", "#d82a22", "#ff5a3a", "#ff9070"], 5);
  const brt = ramp(["#9a5a10", "#d08c20", "#f0b83c", "#ffd868", "#fff0a8"], 5);
  const moch = ramp(["#b8a490", "#e0d2c0", "#f4ece0", "#fffaf2", "#ffffff"], 5);
  const toast = ramp(["#6a3410", "#a86020", "#d08c38", "#e8b868"], 4);
  const car = ramp(["#b84a0a", "#e8741a", "#ff9a3a", "#ffc070"], 4);
  const mit = ramp(["#18501e", "#2a8a34", "#52bc4e", "#8ae878"], 4);
  const stm = ramp(["#b0bcd4", "#d4dcea", "#eef2f8", "#ffffff"], 4);
  function paint() {
    // 高台
    ell(BCXO, 136, 28, 7, (nx, ny, x, y, d2) => (ny > 0.2 ? vm[0] : ny > -0.4 ? vm[1] : vm[3]));
    rect(BCXO - 26, 126, 52, 10, (x, y, u, v) => shade(vm, 0.5 - 0.4 * ((u - 26) / 26) + (v > 7 ? -0.2 : 0), x, y, 0.08));
    // 椀の胴
    area(BCXO - MRX - 2, MY, BCXO + MRX + 3, 140, (x, y) => {
      const t = (y + 0.5 - MY) / 62;
      if (t < 0 || t > 1) return 0;
      const hw = MRX * (1 - 0.34 * Math.pow(t, 1.7)) + 0.0;
      const dx = (x + 0.5 - BCXO) / hw;
      if (Math.abs(dx) > 1) return 0;
      const bot = 0.0;
      let v = 0.56 - 0.5 * dx + 0.06 * Math.cos(dx * 2.6) - t * 0.12;
      // 朱の帯
      if (t > 0.22 && t < 0.32) return shade(vm, 0.55 - 0.45 * dx - (Math.abs(t - 0.27) > 0.04 ? 0.15 : 0), x, y, 0.1);
      if (t > 0.9) v -= 0.12;
      if (Math.abs(dx) > 0.9) v -= 0.14;
      // 艶のハイライト
      if (dx < -0.55 && dx > -0.72 && t > 0.06 && t < 0.8) v += 0.2;
      return shade(lac, v, x, y, 0.08);
    });
    // 口縁の朱と内側
    ell(BCXO, MY, MRX + 1, MRY + 1, (nx, ny, x, y, d2) => shade(vm, 0.55 - 0.3 * ny - 0.2 * nx, x, y, 0.08));
    ell(BCXO, MY + 1, MRX - 5, MRY - 4, (nx, ny, x, y, d2) => shade(brt, 0.66 + 0.16 * ny * -1 + (fbm(x * 0.1, y * 0.2) - 0.5) * 0.14 + (d2 > 0.85 ? -0.22 : 0), x, y, 0.1));
    outline(base, 0.84);
  }
  function steam(x0, yb, h, amp, ph0, wm, f) {
    const ph = (f * TAU) / NF;
    for (let j = 0; j < h; j++) {
      const t = j / h, y = yb - j;
      const x = x0 + amp * Math.sin(j * 0.11 - ph + ph0) * (0.3 + t);
      const w = 1.6 + wm * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * t);
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const px = Math.round(x + i);
        if (t > 0.5 && BY[((y & 3) * 4) + (px & 3)] / 16 < (t - 0.5) * 2.0) continue;
        const e = Math.abs(i) / (w + 0.01);
        put(px, y, stm[e > 0.8 ? 0 : e > 0.5 ? 1 : e > 0.2 ? 2 : 3]);
      }
    }
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const bob = Math.sin(ph);
    // 汁の波紋
    // 丸餅
    const my = 69 + Math.round(bob * 2.2);
    ell(82, my + 4, 25, 14, (nx, ny) => moch[1]);
    ell(82, my, 25, 15, (nx, ny, x, y, d2) => {
      const v = lit(nx, ny, d2) * 0.8 + 0.18 + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.12;
      let c = shade(moch, d2 > 0.84 ? v - 0.12 : v, x, y, 0.1);
      const ts = fbm(x * 0.1 + 4, y * 0.1);
      if (ts > 0.66 && d2 < 0.8 && ny < 0.5 && hash2(x >> 1, y >> 1) > 0.35) c = toast[clamp(Math.floor((ts - 0.66) * 14) + 1, 1, 3)];
      return c;
    });
    // 花形にんじん
    const cx = 50, cy = 80 - Math.round(bob * 0.8);
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.2; ell(cx + Math.cos(a) * 5.4, cy + Math.sin(a) * 3.8, 5.4, 4.2, (nx, ny, x, y, d2) => car[clamp(Math.floor(lit(nx, ny, d2) * 4), 0, 3)]); }
    ell(cx, cy, 2.8, 2.2, car[3]);
    // 三つ葉
    const mx = 112, my2 = 82 + Math.round(bob * 0.6);
    for (const [dx, dy, r] of [[0, -4, 5.4], [-7, 2, 5], [7, 2, 5]]) ell(mx + dx, my2 + dy, r, r * 0.75, (nx, ny, x, y, d2) => mit[clamp(Math.floor(lit(nx, ny, d2) * 3.6), 0, 3)]);
    cap(mx, my2 + 2, mx + 6, my2 + 9, 1.2, 0.8, mit[1]);
    outline(work, 0.84, 18, 44, 148, 150);
    // 湯気
    steam(66, 52, 44, 5, 0, 6, f);
    steam(94, 54, 40, 5, 2.4, 6, f);
    steam(82, 48, 36, 4, 4.4, 5, f);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ozoni_soup_hi;
},
function(){
const oshiruko_bowl_hi = (() => {
  // おしるこ
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const BCXO = 82, MY = 76, MRX = 56, MRY = 18;
  const vm = ramp(["#4a0608", "#7a0e10", "#b0181a", "#d8302a", "#f85a40", "#ffa080"], 6);
  const gold = ramp(["#8a6014", "#c4982c", "#f0cc50", "#fff2a0"], 4);
  const az = ramp(["#2a0c10", "#481820", "#6a2630", "#8c3a42", "#b25a5c", "#d89090"], 6);
  const moch = ramp(["#b8a490", "#e0d2c0", "#f4ece0", "#fffaf2", "#ffffff"], 5);
  const toast = ramp(["#6a3410", "#a86020", "#d08c38", "#ecc078"], 4);
  const stm = ramp(["#b0bcd4", "#d4dcea", "#eef2f8", "#ffffff"], 4);
  function steam(x0, yb, h, amp, ph0, wm, f) {
    const ph = (f * TAU) / NF;
    for (let j = 0; j < h; j++) {
      const t = j / h, y = yb - j;
      const x = x0 + amp * Math.sin(j * 0.11 - ph + ph0) * (0.3 + t);
      const w = 1.6 + wm * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * t);
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const px = Math.round(x + i);
        if (t > 0.5 && BY[((y & 3) * 4) + (px & 3)] / 16 < (t - 0.5) * 2.0) continue;
        const e = Math.abs(i) / (w + 0.01);
        put(px, y, stm[e > 0.8 ? 0 : e > 0.5 ? 1 : e > 0.2 ? 2 : 3]);
      }
    }
  }
  function paint() {
    // 高台
    ell(BCXO, 138, 26, 6.5, (nx, ny, x, y, d2) => (ny > 0.2 ? vm[0] : vm[2]));
    rect(BCXO - 24, 130, 48, 8, (x, y, u, v) => shade(vm, 0.5 - 0.42 * ((u - 24) / 24) - (v > 5 ? 0.15 : 0), x, y, 0.08));
    // 椀の胴（丸い朱）
    area(BCXO - MRX - 2, MY, BCXO + MRX + 3, 142, (x, y) => {
      const t = (y + 0.5 - MY) / 60;
      if (t < 0 || t > 1) return 0;
      const hw = MRX * Math.sqrt(Math.max(0, 1 - Math.pow(t * 0.96, 2.2) * 0.55)) * (1 - 0.22 * Math.pow(t, 3));
      const dx = (x + 0.5 - BCXO) / hw;
      if (Math.abs(dx) > 1) return 0;
      let v = 0.6 - 0.56 * dx + 0.06 * Math.cos(dx * 2.6) - t * 0.2;
      if (dx < -0.52 && dx > -0.7 && t > 0.08 && t < 0.78) v += 0.26;
      if (Math.abs(dx) > 0.9) v -= 0.16;
      if (t > 0.9) v -= 0.1;
      // 金の細い線
      if (Math.abs(t - 0.5) < 0.012) return gold[1 + (dx < 0 ? 1 : 0)];
      return shade(vm, v, x, y, 0.08);
    });
    ell(BCXO, MY, MRX + 1, MRY + 1, (nx, ny, x, y, d2) => shade(vm, 0.7 - 0.3 * ny - 0.2 * nx + (d2 > 0.93 ? 0.15 : 0), x, y, 0.08));
    ell(BCXO, MY + 1, MRX - 4, MRY - 3, (nx, ny, x, y, d2) => shade(az, 0.4 + 0.2 * -ny + (fbm(x * 0.1, y * 0.2) - 0.5) * 0.3 + (d2 > 0.85 ? -0.14 : 0), x, y, 0.1));
    outline(base, 0.84);
  }
  const bubbles = [[52, 78], [112, 80], [66, 86], [100, 87], [88, 70]];
  function anim(f) {
    const ph = (f * TAU) / NF;
    const sink = 0.5 - 0.5 * Math.cos(ph);
    const my = 71 + Math.round(sink * 5);
    // 餅の周りの小さな波
    ell(82, MY + 3, 33 + Math.round(sink * 2), 12, (nx, ny, x, y, d2) => { const c = get(x, y); return c && d2 > 0.82 ? mix(c, az[5], 0.5) : 0; });
    // 四角い焼き餅
    const hw = 24, hh = 12, th = 11 - Math.round(sink * 3);
    // 側面（丸みのある四角を下へ押し出す）
    const sqf = (x, y, cyy) => Math.pow(Math.abs((x + 0.5 - 82) / hw), 2.8) + Math.pow(Math.abs((y + 0.5 - cyy) / hh), 2.8);
    area(82 - hw - 2, my - hh, 82 + hw + 3, my + hh + th + 3, (x, y) => {
      for (let k = th; k >= 1; k--) {
        if (sqf(x, y, my + k) < 1) {
          const v2 = 0.52 + (hash2(x, y) - 0.5) * 0.06 - (k / th) * 0.06 - (x > 82 + hw * 0.7 ? 0.14 : 0);
          return shade(moch, v2, x, y, 0.1);
        }
      }
      return 0;
    });
    // 上面（ふくらんだ四角）
    area(82 - hw - 2, my - hh - 2, 82 + hw + 3, my + hh + 3, (x, y) => {
      const nx = (x + 0.5 - 82) / hw, ny = (y + 0.5 - my) / hh;
      const sq = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
      if (sq >= 1) return 0;
      const d2 = nx * nx + ny * ny;
      let v = lit(nx * 0.8, ny * 0.8, d2 * 0.6) * 0.78 + 0.2 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.14;
      let c = shade(moch, sq > 0.8 ? v - 0.12 : v, x, y, 0.1);
      const ts = fbm(x * 0.09 + 3, y * 0.09);
      if (ts > 0.68 && sq < 0.86) c = toast[clamp(Math.floor((ts - 0.68) * 10) + (hash2(x, y) > 0.6 ? 1 : 0), 0, 3)];
      return c;
    });
    // 焼き目の網目
    for (let i = -2; i <= 2; i++) { const x0 = 82 + i * 9; for (let k = -6; k <= 6; k++) { const px = x0 + k, py = my - 4 + k; if (Math.abs(i) < 2 && get(px, py) && rr(get(px, py)) > 170 && hash2(px, py) > 0.55) put(px, py, toast[1]); } }
    // 泡
    bubbles.forEach((b, i) => {
      const t = (f + i * 9) % 24;
      if (t < 10) { const r = 1 + Math.floor(t / 2.5); ell(b[0], b[1], r + 1, r * 0.6 + 0.6, (nx, ny, x, y, d2) => (d2 > 0.5 ? az[5] : az[3])); if (t > 6) put(b[0], b[1], az[0]); }
    });
    outline(work, 0.84, 18, 40, 148, 150);
    steam(70, 56, 42, 5, 0.5, 6, f);
    steam(96, 58, 38, 5, 2.7, 6, f);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oshiruko_bowl_hi;
},
function(){
const roasted_sweet_potato_hi = (() => {
  // 石焼き芋
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const skin = ramp(["#1e0818", "#3c1230", "#5e1e44", "#842e58", "#aa4a6c", "#cc7088"], 6);
  const flesh = ramp(["#b66a06", "#e09a12", "#ffc426", "#ffe05a", "#fff09a", "#fffacc"], 6);
  const stm = ramp(["#b0bcd4", "#d4dcea", "#eef2f8", "#ffffff"], 4);
  function steam(x0, yb, h, amp, ph0, wm, f) {
    const ph = (f * TAU) / NF;
    for (let j = 0; j < h; j++) {
      const t = j / h, y = yb - j;
      const x = x0 + amp * Math.sin(j * 0.11 - ph + ph0) * (0.3 + t);
      const w = 1.6 + wm * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * t);
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const px = Math.round(x + i);
        if (t > 0.5 && BY[((y & 3) * 4) + (px & 3)] / 16 < (t - 0.5) * 2.0) continue;
        const e = Math.abs(i) / (w + 0.01);
        put(px, y, stm[e > 0.8 ? 0 : e > 0.5 ? 1 : e > 0.2 ? 2 : 3]);
      }
    }
  }
  // 一つの半割り：rot は長軸の傾き、(cx,cy) は断面の中心
  const halves = [{ cx: 64, cy: 88, rx: 46, ry: 22, rot: -0.12, k: 1 }, { cx: 100, cy: 120, rx: 46, ry: 20, rot: -0.07, k: 2 }];
  function hwid(h, u) { return h.ry * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.2 * u); }
  function half(h) {
    const cs = Math.cos(h.rot), sn = Math.sin(h.rot), TH2 = 13;
    const uv = (x, y, dy) => { const dx = x + 0.5 - h.cx, d2 = y + 0.5 - h.cy - dy; return [(dx * cs + d2 * sn) / h.rx, -dx * sn + d2 * cs]; };
    // 皮の厚み（下へ押し出し）
    area(h.cx - h.rx - 6, h.cy - h.ry - 8, h.cx + h.rx + 7, h.cy + h.ry + TH2 + 8, (x, y) => {
      for (let k = TH2; k >= 0; k--) {
        const [u, v] = uv(x, y, k);
        if (Math.abs(u) < 1 && Math.abs(v) < hwid(h, u) * 1.02) {
          const nx = v / (hwid(h, u) + 0.01);
          let val = 0.68 - 0.12 * (k / TH2) + (nx > 0 ? -0.12 : 0.04) + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.3 + (u * -0.06);
          if (k === TH2) val -= 0.18;
          if (hash2(x, y) > 0.965) val += 0.24; else if (hash2(x + 5, y + 2) > 0.97) val -= 0.2;
          if (Math.sin(u * 14 + fbm(x * 0.05, y * 0.05) * 3) > 0.86) val -= 0.1;
          return shade(skin, val, x, y, 0.1);
        }
      }
      return 0;
    });
    // 断面の縁（めくれた皮）
    area(h.cx - h.rx - 6, h.cy - h.ry - 8, h.cx + h.rx + 7, h.cy + h.ry + 8, (x, y) => {
      const [u, v] = uv(x, y, 0);
      if (Math.abs(u) >= 1) return 0;
      const hw = hwid(h, u);
      const a = Math.abs(v) / hw;
      if (a > 1.0) return 0;
      if (a > 0.84) return shade(skin, 0.64 + (v < 0 ? 0.1 : -0.04) + (hash2(x, y) - 0.5) * 0.08, x, y, 0.1);
      if (a > 0.78) return flesh[0];
      // 黄金色の身（ほくほく）
      const fibre = fbm(u * 5.5 + h.k * 3, v * 0.45) ;
      const dome = Math.sqrt(Math.max(0, 1 - a * a));
      let val = 0.46 + 0.22 * dome + (fibre - 0.5) * 0.4 - (v > 0 ? 0.1 * a : 0) - 0.06 * (u + 1);
      if (Math.sin(v * 0.3 + fibre * 6) > 0.9) val -= 0.09;
      if (hash2(x, y) > 0.975) val += 0.2;
      return shade(flesh, val, x, y, 0.12);
    });
  }
  function paint() {
    half(halves[0]);
    half(halves[1]);
    outline(base, 0.84);
  }
  const hl = [[48, 82], [74, 88], [84, 112], [112, 118], [100, 124]];
  function anim(f) {
    // 蜜のつやがきらりと走る
    hl.forEach((p, i) => {
      const t = (f - i * 8 + NF * 4) % NF;
      if (t < 10) {
        const a = Math.sin((t / 10) * Math.PI);
        tint(p[0] - 12, p[1] - 8, p[0] + 12, p[1] + 8, hex("#fffbe0"), (x, y) => {
          const c = work[y * S + x];
          if (rr(c) < 200 || bb(c) > 200 && gg(c) < 200) return 0;
          const d = Math.hypot((x - p[0]) / 10, (y - p[1]) / 5);
          return d < 1 ? (1 - d) * a * 0.9 : 0;
        });
        if (t > 2 && t < 8) sparkle(p[0] - 2, p[1] - 1, t < 5 ? 3 : 2, hex("#ffffff"), hex("#fff4b8"));
      }
    });
    steam(50, 70, 56, 6, 0.0, 7, f);
    steam(76, 72, 48, 6, 2.2, 7, f);
    steam(108, 100, 44, 6, 4.0, 7, f);
    steam(132, 104, 36, 5, 1.2, 5, f);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_sweet_potato_hi;
},
function(){
const nagashi_somen_hi = (() => {
  // 流しそうめん
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const P0 = [34, 46], P1 = [132, 120];
  const AX = P1[0] - P0[0], AY = P1[1] - P0[1], AL = Math.hypot(AX, AY), UX = AX / AL, UY = AY / AL;
  const bam = ramp(["#0c3a1a", "#16602a", "#24902e", "#3cc044", "#70e468", "#b4f6a0"], 6);
  const inner = ramp(["#2a8a54", "#58b878", "#8ad8a0", "#c4f0c0"], 4);
  const wat = ramp(["#2a78b8", "#4aa4d8", "#7cd0ee", "#b4eefa", "#eafcff"], 5);
  const nod = ramp(["#2e5a14", "#5a8a20", "#9ac040", "#d8ec7c"], 4);
  const noo = ramp(["#98acc8", "#c4d2e8", "#e8f0fa", "#ffffff"], 4);
  const mask = new Uint8Array(S * S);
  // 樋のローカル座標 (u: 軸方向 0..AL, v: 垂直方向)
  const loc = (x, y) => { const dx = x + 0.5 - P0[0], dy = y + 0.5 - P0[1]; return [dx * UX + dy * UY, -dx * UY + dy * UX]; };
  const TR = 21, IR = 14;
  function paint() {
    // 竹の外側（円筒）
    cap(P0[0], P0[1], P1[0], P1[1], TR, TR, (t, s, x, y) => {
      const [u, v] = loc(x, y);
      let val = 0.5 + 0.38 * (-s) * 0.8 + 0.12 * Math.cos(s * 2.2) + (hash2(x >> 2, y >> 2) - 0.5) * 0.06 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.1;
      for (const nu of [AL * 0.34, AL * 0.7]) if (Math.abs(u - nu) < 1.5) val = Math.abs(u - nu) < 0.6 ? 0.95 : 0.1;
      if (Math.abs(s - 0.0) > 0.93) val -= 0.15;
      return shade(bam, val, x, y, 0.08);
    });
    // 開いた側（内側）。法線方向に少し持ち上げた位置
    const ox = UY * 1.0 * 0, oy = 0;
    cap(P0[0], P0[1] - 3, P1[0], P1[1] - 3, IR, IR, (t, s, x, y) => {
      mask[y * S + x] = 1;
      const [u, v] = loc(x, y + 3);
      const e = Math.abs(s);
      let val = 0.62 + 0.16 * s - (e > 0.82 ? 0.2 : 0);
      return shade(wat, val + (fbm(u * 0.08, v * 0.2) - 0.5) * 0.14, x, y, 0.12);
    });
    // 縁の竹の肉厚
    cap(P0[0], P0[1] - 3, P1[0], P1[1] - 3, IR + 3, IR + 3, (t, s, x, y) => (mask[y * S + x] ? 0 : inner[clamp(Math.floor(2.4 + (s < 0 ? 0.9 : -0.6)), 0, 3)]));
    // 上端の切り口（斜め）
    ell(P0[0] - 2, P0[1] - 2, 7, TR - 1, (nx, ny, x, y, d2) => (d2 > 0.5 ? nod[1] : nod[ny < 0 ? 3 : 2]));
    outline(base, 0.84);
  }
  function bundle(u0, f) {
    // u0 は樋に沿った位置（先頭）。長さ 34、幅 ±9 の麺の束
    for (let du = 0; du < 36; du++) {
      const u = u0 - du;
      const taper = du < 5 ? du / 5 : du > 28 ? (36 - du) / 8 : 1;
      const hw = 9.2 * Math.sqrt(Math.max(0, taper));
      for (let v = -Math.ceil(hw); v <= Math.ceil(hw); v++) {
        const wob = 1.6 * Math.sin(u * 0.3 + v * 0.1);
        const vv = v + wob;
        if (Math.abs(vv) > hw) continue;
        const x = Math.round(P0[0] + UX * u - UY * vv), y = Math.round(P0[1] - 3 + UY * u + UX * vv);
        if (!mask[y * S + x]) continue;
        const strand = Math.sin((v + 0.3 * Math.sin(u * 0.12)) * 1.45);
        let val = 0.7 + 0.2 * strand - (Math.abs(v) > hw - 1.3 ? 0.25 : 0) + (v < 0 ? 0.08 : 0);
        work[y * S + x] = shade(noo, val, x, y, 0.0);
      }
    }
  }
  function anim(f) {
    const L = AL;
    const t = f / NF;
    // 麺の束が循環
    for (let i = 0; i < 3; i++) {
      const p = (t + i / 3) % 1;
      const u0 = p * (L + 50) - 10;
      bundle(u0, f);
    }
    // 水の流れ（筋が流れる）
    for (let k = 0; k < 7; k++) {
      const p = (t * 2 + k / 7) % 1;
      const u = p * L;
      for (let dv = -3; dv <= 3; dv++) {
        const v = -9 + k * 3 + dv * 0.0;
        const x = Math.round(P0[0] + UX * u - UY * v), y = Math.round(P0[1] - 3 + UY * u + UX * v);
        if (mask[y * S + x] && ((work[y * S + x] & 255) < 235)) put(x, y, wat[3 + (k & 1)]);
        if (dv > 1) break;
      }
    }
    // 水面のきらめき
    for (let k = 0; k < 4; k++) {
      const tt = (f + k * 12) % NF;
      if (tt < 8) {
        const u = ((k * 0.27 + t * 0.5) % 1) * L;
        const v = (k % 2 ? 5 : -5);
        const x = Math.round(P0[0] + UX * u - UY * v), y = Math.round(P0[1] - 3 + UY * u + UX * v);
        if (mask[y * S + x]) sparkle(x, y, tt < 4 ? 2 : 1, hex("#ffffff"), wat[3]);
      }
    }
    outline(work, 0.84, 4, 20, 160, 148);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nagashi_somen_hi;
},
function(){
const sukiyaki_pot_hi = (() => {
  // すき焼き鍋
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const PCX = 82, PCY = 98, PRX = 62, PRY = 29;
  const iron = ramp(["#04030a", "#0e0c16", "#1c1a28", "#2e2c40", "#4a4862", "#7a7898"], 6);
  const brth = ramp(["#2e1208", "#521e0c", "#7a3010", "#a84a18", "#d07424", "#f0a444"], 6);
  const beef = ramp(["#7a2030", "#a83048", "#d8506a", "#f08098", "#ffb0be", "#ffe0e4"], 6);
  const fat = ramp(["#e8c8c0", "#fff0ec", "#ffffff"], 3);
  const tofu = ramp(["#8a5a28", "#b8843c", "#e0b468", "#f4d896", "#fff0c4"], 5);
  const negi = ramp(["#6a8a3a", "#a4c860", "#d8ec9c", "#f4ffd4", "#ffffff"], 5);
  const shii = ramp(["#2a1408", "#4e2a10", "#76461c", "#a2682c", "#c8904c"], 5);
  const stm = ramp(["#b0bcd4", "#d4dcea", "#eef2f8", "#ffffff"], 4);
  function steam(x0, yb, h, amp, ph0, wm, f) {
    const ph = (f * TAU) / NF;
    for (let j = 0; j < h; j++) {
      const t = j / h, y = yb - j;
      const x = x0 + amp * Math.sin(j * 0.11 - ph + ph0) * (0.3 + t);
      const w = 1.6 + wm * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * t);
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const px = Math.round(x + i);
        if (t > 0.5 && BY[((y & 3) * 4) + (px & 3)] / 16 < (t - 0.5) * 2.0) continue;
        const e = Math.abs(i) / (w + 0.01);
        put(px, y, stm[e > 0.8 ? 0 : e > 0.5 ? 1 : e > 0.2 ? 2 : 3]);
      }
    }
  }
  function slab(cx, cy, rx, ry, flip, isBeef) {}
  function paint() {
    // 取っ手
    for (const sx of [-1, 1]) {
      cap(PCX + sx * (PRX - 4), PCY + 2, PCX + sx * (PRX + 5), PCY - 3, 6, 5, (t, s, x, y) => shade(iron, 0.4 - 0.3 * s + (sx < 0 ? 0.1 : 0), x, y, 0.1));
      ell(PCX + sx * (PRX + 5), PCY - 3, 4, 5, (nx, ny, x, y, d2) => iron[d2 > 0.5 ? 1 : 3]);
    }
    // 鍋の胴
    area(PCX - PRX - 2, PCY, PCX + PRX + 3, PCY + 56, (x, y) => {
      const dx = (x + 0.5 - PCX) / PRX;
      if (Math.abs(dx) > 1) return 0;
      const e = PRY * Math.sqrt(1 - dx * dx);
      const bottom = PCY + 28 + e * 0.7 - Math.abs(dx) * 4;
      if (y + 0.5 < PCY || y + 0.5 > bottom) return 0;
      let v = 0.4 - 0.34 * dx + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.14 - ((y - PCY) / 56) * 0.1;
      if (dx < -0.6 && dx > -0.76 && y < PCY + 24) v += 0.2;
      return shade(iron, v, x, y, 0.08);
    });
    // 縁
    ell(PCX, PCY, PRX + 1, PRY + 1, (nx, ny, x, y, d2) => shade(iron, 0.55 - 0.3 * ny - 0.3 * nx + (d2 > 0.95 ? 0.0 : 0), x, y, 0.1));
    // 割り下
    ell(PCX, PCY + 2, PRX - 6, PRY - 5, (nx, ny, x, y, d2) => {
      let v = 0.42 + 0.16 * -ny + 0.08 * -nx + (fbm(x * 0.1, y * 0.2) - 0.5) * 0.2 + (d2 > 0.86 ? -0.2 : 0);
      return shade(brth, v, x, y, 0.12);
    });
    // 具材（奥から手前）
    // しいたけ
    const shiitake = (cx, cy, r) => {
      ell(cx, cy + 3, r, r * 0.62, (nx, ny) => shii[0]);
      ell(cx, cy, r, r * 0.62, (nx, ny, x, y, d2) => {
        const a = Math.atan2(ny, nx);
        let v = lit(nx, ny, d2) * 0.7 + 0.12 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.18;
        const star = Math.abs(Math.sin(a * 3 + 0.4)) < 0.1 && Math.sqrt(d2) < 0.72;
        if (star) return hex("#e8d4a8");
        if (Math.sqrt(d2) < 0.74 && Math.sin(a * 3 + 0.4) * 0 === 0 && fbm(nx * 5, ny * 5) > 0.62) v += 0.12;
        return shade(shii, d2 > 0.8 ? v - 0.16 : v, x, y, 0.1);
      });
    };
    shiitake(112, 90, 13);
    shiitake(60, 94, 12);
    // 焼き豆腐
    const tf = (cx, cy) => {
      area(cx - 15, cy - 12, cx + 17, cy + 14, (x, y) => {
        const u = x + 0.5 - cx, v = y + 0.5 - cy;
        // 上面（菱形に近い平行四辺形）と側面
        if (Math.abs(u) + Math.abs(v) * 1.5 < 15 && v < 3) {
          let val = 0.7 - 0.2 * (u / 15) + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.3;
          if (fbm(x * 0.12 + 5, y * 0.12) > 0.55) val -= 0.34;
          if (Math.abs(u) + Math.abs(v) * 1.5 > 13.5) val -= 0.18;
          return shade(tofu, val, x, y, 0.12);
        }
        if (v >= 3 && v < 12 && Math.abs(u) < 15 - (v - 3) * 0.0 && Math.abs(u) + (v - 3) * 0 < 15) {
          return shade(tofu, (u < 0 ? 0.55 : 0.32) + (hash2(x, y) - 0.5) * 0.08, x, y, 0.1);
        }
        return 0;
      });
    };
    tf(96, 106); tf(122, 104);
    // 牛肉（折りたたんだ霜降り）
    const meat = (cx, cy, rx, ry, rot) => {
      const cs = Math.cos(rot), sn = Math.sin(rot);
      area(cx - rx - 2, cy - rx - 2, cx + rx + 2, cy + rx + 2, (x, y) => {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
        const wave = 0.12 * Math.sin(u * 5.5 + 1);
        if (u * u + (v - wave) * (v - wave) >= 1) return 0;
        const mar = Math.sin(u * 9 + v * 6 + fbm(x * 0.15, y * 0.15) * 6);
        let val = 0.5 + 0.18 * -v + 0.12 * Math.cos(u * 5.5 + 1);
        if (mar > 0.62) return shade(fat, 0.5 + 0.3 * (mar - 0.62) * 3 + (hash2(x, y) - 0.5) * 0.1, x, y, 0.1);
        return shade(beef, val + (hash2(x, y) - 0.5) * 0.05, x, y, 0.1);
      });
    };
    meat(52, 78, 22, 11, -0.2);
    meat(74, 76, 22, 11, 0.12);
    // 長ねぎ
    for (const [nx, ny, r] of [[44, 106, 0], [58, 112, 1], [72, 110, 2]]) {
      const cs = [-0.3, 0.2, -0.1][r];
      area(nx - 16, ny - 12, nx + 17, ny + 14, (x, y) => {
        const dx = x + 0.5 - nx, dy = y + 0.5 - ny, u = dx * Math.cos(cs) + dy * Math.sin(cs), v = -dx * Math.sin(cs) + dy * Math.cos(cs);
        if (Math.abs(u) > 14 || Math.abs(v) > 7.4) return 0;
        const s = v / 7.4;
        let val = 0.64 - 0.34 * s * 0.8 + 0.1 * Math.cos(s * 2.2) + (r === 1 ? -0.0 : 0);
        if (u > 3 && r !== 1) return shade(negi, val - 0.12, x, y, 0.1);
        if (Math.abs(Math.abs(u) - 14) < 1.2) return negi[2];
        if (hash2(x, y) > 0.9) val -= 0.14;
        return shade(negi, val, x, y, 0.1);
      });
    }
    outline(base, 0.84);
  }
  const bub = [];
  for (let i = 0; i < 9; i++) bub.push([PCX - 52 + hash2(i, 31) * 104, PCY - 8 + hash2(i, 32) * 22, Math.floor(hash2(i, 33) * 40)]);
  function anim(f) {
    // 割り下の泡
    bub.forEach((b, i) => {
      const x = Math.round(b[0]), y = Math.round(b[1]);
      const nx = (x - PCX) / (PRX - 8), ny = (y - PCY - 2) / (PRY - 6);
      if (nx * nx + ny * ny > 0.85) return;
      const c = work[y * S + x];
      if (!c || gg(c) > 150 || rr(c) < 70 || rr(c) > 190) return;
      const t = (f + b[2]) % 20;
      if (t < 12) {
        const r = 1 + Math.floor(t / 3.2);
        ell(x, y, r + 1, r * 0.7 + 0.7, (qx, qy, X, Y, d2) => (d2 > 0.55 ? brth[5] : brth[3]));
        if (t > 8) put(x, y, brth[0]);
        if (t < 4) put(x, y - 1, brth[5]);
      }
    });
    outline(work, 0.84, 6, 50, 158, 160);
    steam(60, 66, 50, 6, 0.4, 7, f);
    steam(88, 68, 46, 6, 3.0, 7, f);
    steam(112, 70, 40, 5, 5.0, 6, f);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sukiyaki_pot_hi;
},
function(){
const amazake_cup_hi = (() => {
  // 甘酒
  const S = 164, NF = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  let T = base;
  const use = (b) => { T = b; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const col = (c) => (typeof c === "string" ? hex(c) : c);
  const ramp = (stops, n) => {
    const cs = stops.map(col), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t));
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const pick = (r, v) => r[clamp(Math.floor(v * r.length), 0, r.length - 1)];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const shade = (r, v, x, y, a) => pick(r, v + dth(x, y) * (a === undefined ? 0.12 : a));
  const hash2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < S && y < S ? T[y * S + x] : 0);
  const area = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y);
      if (c) T[y * S + x] = c;
    }
  };
  const rect = (x, y, w, h, c) => area(x, y, x + w, y + h, typeof c === "function" ? (px, py) => c(px, py, px - x, py - y) : () => c);
  // 楕円: fn(nx, ny, x, y, d2)  nx,ny は -1..1 の正規化座標
  const ell = (cx, cy, rx, ry, fn) => area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d2 = nx * nx + ny * ny;
    if (d2 >= 1) return 0;
    return typeof fn === "function" ? fn(nx, ny, x, y, d2) : fn;
  });
  // 球の明るさ 0..1（左上から光）
  const lit = (nx, ny, d2) => clamp(0.5 - 0.38 * nx - 0.46 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d2)), 0, 1);
  const inPoly = (p, x, y) => {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const poly = (p, fn) => {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e + 1, f + 1, (x, y) => (inPoly(p, x + 0.5, y + 0.5) ? (typeof fn === "function" ? fn(x, y) : fn) : 0));
  };
  // カプセル: fn(t, s, x, y)  t=軸方向0..1, s=左右-1..1
  const cap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
      const qx = x0 + t * dx - px, qy = y0 + t * dy - py, r = r0 + (r1 - r0) * t;
      const d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const s = ((px - x0) * -dy + (py - y0) * dx) / L / (r || 1);
      return typeof fn === "function" ? fn(t, clamp(s, -1, 1), x, y) : fn;
    });
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 周囲に隣接色を暗くした輪郭を付ける（選択的アウトライン）
  const INK = hex("#1f1320");
  const outline = (buf, k, x0, y0, x1, y1) => {
    const list = [];
    const a = Math.max(1, x0 === undefined ? 1 : x0), b = Math.max(1, y0 === undefined ? 1 : y0);
    const c = Math.min(S - 1, x1 === undefined ? S - 1 : x1), d = Math.min(S - 1, y1 === undefined ? S - 1 : y1);
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      const n = buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S];
      if (n) list.push(i, mix(n, INK, k === undefined ? 0.82 : k));
    }
    for (let j = 0; j < list.length; j += 2) buf[list[j]] = list[j + 1];
  };
  // 既存ピクセルの色を指定色へ寄せる（輝き・影・光の帯）
  const tint = (x0, y0, x1, y1, to, fn) => area(x0, y0, x1, y1, (x, y) => {
    const c = T[y * S + x];
    if (!c) return 0;
    const a = fn(x, y);
    return a > 0.04 ? mix(c, to, Math.round(clamp(a, 0, 1) * 6) / 6) : 0;
  });
  const sparkle = (x, y, r, c1, c2) => {
    put(x, y, c1);
    for (let k = 1; k <= r; k++) { const c = k === r ? c2 : c1; put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
  };
  // 湯気・煙など：丸い粒を連ねる（透明度なし、段階色で表現）
  const puff = (cx, cy, r, c1, c2) => ell(cx, cy, r, r, (nx, ny, x, y, d2) => (d2 > 0.55 ? c2 : c1));
  const CXA = 82, MYA = 82, MRXA = 46, MRYA = 15;
  const clay = ramp(["#3e1e10", "#68341c", "#92502c", "#b87040", "#d89058", "#f0b27c"], 6);
  const milk = ramp(["#bcb09c", "#d8cfbd", "#ece6d8", "#f8f4ea", "#ffffff"], 5);
  const ging = ramp(["#a88a38", "#d0b252", "#ecd478", "#fcee9e", "#fffad0"], 5);
  const stm = ramp(["#b0bcd4", "#d4dcea", "#eef2f8", "#ffffff"], 4);
  function steam(x0, yb, h, amp, ph0, wm, f) {
    const ph = (f * TAU) / NF;
    for (let j = 0; j < h; j++) {
      const t = j / h, y = yb - j;
      const x = x0 + amp * Math.sin(j * 0.11 - ph + ph0) * (0.3 + t);
      const w = 1.6 + wm * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - 0.3 * t);
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const px = Math.round(x + i);
        if (t > 0.5 && BY[((y & 3) * 4) + (px & 3)] / 16 < (t - 0.5) * 2.0) continue;
        const e = Math.abs(i) / (w + 0.01);
        put(px, y, stm[e > 0.8 ? 0 : e > 0.5 ? 1 : e > 0.2 ? 2 : 3]);
      }
    }
  }
  function paint() {
    // 高台
    ell(CXA, 142, 30, 7, (nx, ny, x, y, d2) => clay[ny > 0.3 ? 0 : 1]);
    rect(CXA - 28, 132, 56, 10, (x, y, u, v) => shade(clay, 0.4 - 0.34 * ((u - 28) / 28) - (v > 6 ? 0.1 : 0), x, y, 0.1));
    // 湯飲みの胴（素焼き）
    area(CXA - MRXA - 3, MYA, CXA + MRXA + 4, 142, (x, y) => {
      const t = (y + 0.5 - MYA) / 56;
      if (t < 0 || t > 1) return 0;
      const hw = MRXA * (1 - 0.14 * t) + (t > 0.88 ? -4 * (t - 0.88) / 0.12 : 0);
      const dx = (x + 0.5 - CXA) / hw;
      if (Math.abs(dx) > 1) return 0;
      let v = 0.62 - 0.54 * dx + 0.06 * Math.cos(dx * 2.6) - t * 0.14 + (fbm(x * 0.18, y * 0.22) - 0.5) * 0.3;
      if (hash2(x, y) > 0.94) v -= 0.18; else if (hash2(x + 3, y + 1) > 0.965) v += 0.16;
      if (Math.abs(dx) > 0.88) v -= 0.14;
      // ろくろ目
      if (Math.sin(y * 0.9 + fbm(x * 0.05, 2) * 4) > 0.8) v -= 0.06;
      return shade(clay, v, x, y, 0.1);
    });
    // 口縁
    ell(CXA, MYA, MRXA + 1, MRYA + 1, (nx, ny, x, y, d2) => shade(clay, 0.62 - 0.3 * ny - 0.3 * nx + (hash2(x, y) - 0.5) * 0.12, x, y, 0.1));
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    // 甘酒の液面（ゆるく波打つ）
    ell(CXA, MYA + 1, MRXA - 4, MRYA - 3, (nx, ny, x, y, d2) => {
      const ring = Math.sin(Math.sqrt(d2) * 7 - ph * 2 + fbm(x * 0.06, y * 0.1) * 2) * 0.5 + 0.5;
      let v = 0.66 + 0.14 * -ny + 0.08 * -nx + (ring - 0.5) * 0.22 + (fbm(x * 0.12, y * 0.2) - 0.5) * 0.12;
      if (d2 > 0.86) v -= 0.2;
      // 液面を横切るつや
      const s = Math.sin(ph) * 0.5;
      if (Math.abs(nx * 0.9 + ny * 0.5 - s) < 0.07 && d2 < 0.75) v += 0.18;
      return shade(milk, v, x, y, 0.1);
    });
    // おろし生姜
    const bob = Math.round(Math.sin(ph * 2) * 1.2);
    for (const [gx, gy, r] of [[82, 82, 9], [74, 84, 6], [90, 85, 6.4], [84, 77, 5]]) {
      ell(gx, gy + bob, r, r * 0.62, (nx, ny, x, y, d2) => {
        const v = lit(nx, ny, d2) * 0.8 + 0.12 + (hash2(x, y) - 0.5) * 0.28;
        return shade(ging, d2 > 0.8 ? v - 0.2 : v, x, y, 0.2);
      });
    }
    outline(work, 0.84, 20, 60, 144, 150);
    steam(66, 66, 50, 6, 0.3, 7, f);
    steam(92, 68, 46, 6, 2.8, 7, f);
    steam(80, 62, 40, 5, 5.0, 6, f);
  }
  use(base);
  paint();
  return function(frame = 0) {
    const f = ((frame % NF) + NF) % NF;
    work.set(base);
    use(work);
    anim(f);
    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amazake_cup_hi;
}
]);
