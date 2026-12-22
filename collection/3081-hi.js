window.pixelBatch("3081-hi",[
function(){
const chabudai_table_hi = (() => {
  // ちゃぶ台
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
  const CXT = 82, CYT = 66, RXT = 66, RYT = 30, TH2 = 14;
  const wood = ramp(["#2e0e08", "#4a190d", "#6f2616", "#933a22", "#b4522f", "#d46f45", "#f09a6c", "#ffc9a0"], 8);
  const brass = ramp(["#6a4a14", "#a87a22", "#e0b040", "#fff0a0"], 4);
  function leg(x0, y0, x1, y1, r0, r1, back) {
    cap(x0, y0, x1, y1, r0, r1, (t, s, x, y) => {
      const v = back ? 0.25 + 0.2 * (0.5 - s * 0.5) : 0.45 + 0.4 * (-s * 0.5) - 0.12 * t;
      return shade(wood, v + (hash2(x >> 1, y) - 0.5) * 0.06, x, y, 0.1);
    });
    ell(x1, y1 + 1, r1 * 0.95, r1 * 0.5, (nx, ny) => wood[ny < 0 ? 1 : 0]);
  }
  function paint() {
    leg(58, 96, 50, 134, 5.2, 4.2, true); leg(106, 96, 114, 134, 5.2, 4.2, true);
    leg(38, 92, 22, 148, 7.5, 6.2, false); leg(126, 92, 142, 148, 7.5, 6.2, false);
    // 脚の金具
    for (const bx of [36, 122]) { rect(bx, 94, 10, 5, (x, y, u, v) => brass[v === 0 ? 3 : v < 3 ? 2 : 0]); put(bx + 2, 96, brass[3]); put(bx + 7, 96, brass[3]); }
    // 天板の側面（厚み）
    area(CXT - RXT - 1, CYT, CXT + RXT + 1, CYT + RYT + TH2 + 2, (x, y) => {
      const nx = (x + 0.5 - CXT) / RXT;
      if (Math.abs(nx) > 1) return 0;
      const yb = CYT + RYT * Math.sqrt(1 - nx * nx) + TH2;
      const yt = CYT + RYT * Math.sqrt(1 - nx * nx);
      if (y + 0.5 < yt - 1 || y + 0.5 > yb) return 0;
      const v = 0.5 - 0.5 * nx + (y + 0.5 - yt) * -0.015 - 0.08 * Math.max(0, nx);
      return shade(wood, v * 0.8 + Math.sin(x * 0.7 + fbm(x * 0.05, 3) * 9) * 0.04, x, y, 0.1);
    });
    // 天板
    ell(CXT, CYT, RXT, RYT, (nx, ny, x, y, d2) => {
      const d = Math.sqrt(d2);
      if (d > 0.945) {
        const l = -0.5 * nx - 0.7 * ny;
        return wood[l > 0.2 ? 7 : l > -0.2 ? 5 : 3];
      }
      if (d > 0.915) return wood[2];
      const lt = 0.5 - 0.22 * nx - 0.3 * ny;
      const ring = d * 9.5 + 1.6 * fbm(nx * 2.2 + 3, ny * 3.4 - 1) + 0.5 * Math.sin(nx * 3 + ny * 2);
      const fr = ring - Math.floor(ring);
      let v = lt * 0.62 + 0.2;
      if (fr < 0.14) v -= 0.12; else if (fr > 0.5 && fr < 0.62) v += 0.05;
      v += (hash2(x * 3, y) - 0.5) * 0.05;
      if (fbm(nx * 8, ny * 14) > 0.62) v -= 0.05;
      return shade(wood, v, x, y, 0.1);
    });
    outline(base, 0.85);
  }
  function anim(f) {
    const sweep = -60 + (260 * f) / NF;
    const pulse = 0.5 + 0.5 * Math.sin((f * TAU) / NF);
    tint(CXT - RXT, CYT - RYT, CXT + RXT + 1, CYT + RYT + 1, hex("#fff0dc"), (x, y) => {
      const nx = (x + 0.5 - CXT) / RXT, ny = (y + 0.5 - CYT) / RYT, d2 = nx * nx + ny * ny;
      if (d2 > 0.84) return 0;
      const d = (x - CXT) * 0.9 + (y - CYT) * 1.7 - sweep + 40;
      const a = Math.abs(d);
      let g = a < 5 ? 0.75 : a < 11 ? 0.38 : 0;
      return g + (1 - d2) * 0.14 * pulse;
    });
    // 脚元の鈍い反射
    const k = (f % 24);
    if (k < 8) { sparkle(CXT + 28, CYT - 6, k < 4 ? 2 : 3, wood[7], wood[6]); }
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
return chabudai_table_hi;
},
function(){
const hanging_scroll_hi = (() => {
  // 掛け軸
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
  const SX0 = 50, SX1 = 114, SYT = 44, SYB = 138, PAX0 = 58, PAX1 = 106, PAY0 = 58, PAY1 = 126, PIV = 150;
  const silk = ramp(["#3e5a3c", "#5a7c52", "#7fa476", "#a4c89a", "#c6e2b8", "#e4f4d6"], 6);
  const pap = ramp(["#bfae82", "#d8c79e", "#efe2c0", "#fbf4dc", "#fffdf0"], 5);
  const ink = ramp(["#1a1a24", "#34343f", "#5a5a68", "#8a8a98", "#b4b4c0"], 5);
  const wd = ramp(["#2a1608", "#4e2c14", "#774420", "#a5682e", "#d09050", "#e8b878"], 6);
  const rd = ramp(["#7a0a0c", "#b8141a", "#e0302a", "#ff6a52"], 4);
  const gld = ramp(["#8a6a14", "#c4982a", "#f0d050", "#fff2a0"], 4);
  const kind = new Uint8Array(S * S); // 1=裂地 2=和紙
  function paint() {
    // 吊り紐
    cap(82, 14, 62, 36, 1.8, 1.8, (t, s) => wd[2 + (s > 0 ? 0 : 1)]);
    cap(82, 14, 102, 36, 1.8, 1.8, (t, s) => wd[2 + (s > 0 ? 0 : 1)]);
    ell(82, 13, 4, 4, (nx, ny, x, y, d2) => gld[clamp(Math.floor(lit(nx, ny, d2) * 4), 0, 3)]);
    // 天の軸（上の棒）
    rect(SX0 - 6, 36, SX1 - SX0 + 12, 8, (x, y, u, v) => wd[v === 0 ? 5 : v < 3 ? 4 : v < 6 ? 3 : 1]);
    // 裂地
    rect(SX0, SYT, SX1 - SX0, SYB - SYT, (x, y, u, v) => {
      const w = u < 3 ? 4 : u < 8 ? 3 : u < 54 ? 3 : u < 60 ? 2 : 1;
      const weave = ((x ^ y) & 1) ? 0.4 : -0.4;
      let s = w + (hash2(x, y) - 0.5) * 0.7 + weave * 0.3;
      if (v < 3) s += 1;
      kind[y * S + x] = 1;
      return silk[clamp(Math.round(s), 0, 5)];
    });
    // 和紙の絵（一文字廻しの縁）
    rect(PAX0 - 2, PAY0 - 2, PAX1 - PAX0 + 4, PAY1 - PAY0 + 4, (x, y) => { kind[y * S + x] = 2; return silk[1]; });
    rect(PAX0, PAY0, PAX1 - PAX0, PAY1 - PAY0, (x, y, u, v) => {
      kind[y * S + x] = 2;
      const fib = fbm(x * 0.35, y * 0.12);
      let s = 3 + (fib - 0.5) * 2.2 + (u < 3 ? -0.8 : 0) + (v > 62 ? -0.5 : 0);
      return pap[clamp(Math.round(s), 0, 4)];
    });
    // 墨の山並み（遠・中・近）
    const ridge = (x, y0, amp, f1, f2, ph) => y0 - amp * (Math.sin(x * f1 + ph) * 0.55 + Math.sin(x * f2 + ph * 2) * 0.35 + fbm(x * 0.08 + ph, 5) * 0.4);
    for (let x = PAX0; x < PAX1; x++) {
      const yf = ridge(x, 88, 12, 0.13, 0.31, 0.5), ym = ridge(x, 102, 14, 0.09, 0.27, 2.1), yn = ridge(x, 118, 9, 0.17, 0.4, 4.2);
      for (let y = PAY0; y < PAY1; y++) {
        const i = y * S + x;
        let c = 0;
        if (y >= yn) c = ink[clamp(1 + Math.floor((y - yn) / 8) + (hash2(x, y) > 0.85 ? 1 : 0), 0, 3)];
        else if (y >= ym) c = ink[clamp(2 + (y - ym > 12 ? 1 : 0) - (hash2(x, y * 2) > 0.9 ? 1 : 0), 1, 4)];
        else if (y >= yf) c = ink[clamp(3 + (hash2(x * 2, y) > 0.8 ? 1 : 0), 3, 4)];
        // 靄
        if (c && y > ym - 3 && y < ym + 5 && y < yn - 5 && ((x + y) & 1)) c = pap[2];
        if (c) base[i] = c;
      }
    }
    // 赤い丸印
    ell(94, 72, 6, 6, (nx, ny, x, y, d2) => rd[clamp(Math.floor((0.7 - 0.35 * nx - 0.4 * ny) * 3.4), 0, 3)]);
    // 下の軸木
    rect(SX0 - 6, SYB, SX1 - SX0 + 12, 12, (x, y, u, v) => wd[v === 0 ? 5 : v < 3 ? 4 : v < 7 ? 3 : v < 10 ? 2 : 1]);
    for (const ex of [SX0 - 7, SX1 + 7]) ell(ex, SYB + 6, 5.5, 8, (nx, ny, x, y, d2) => gld[clamp(Math.floor(lit(nx, ny, d2) * 4.4), 0, 3)]);
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const th = 0.04 * Math.sin(ph);
    work.fill(0);
    for (let y = 0; y < PIV; y++) {
      const off = Math.round(th * (PIV - y));
      for (let x = 20; x < 144; x++) {
        let c = base[y * S + x];
        if (!c) continue;
        const k = kind[y * S + x];
        if (k === 2 && c !== 0) {
          const wr = Math.round((y - PAY0) * 0.55 + x * 0.12 + 3 * Math.sin(ph)) % 8;
          if (wr === 0 && rr(c) > 150) c = mix(c, pap[0], 0.55);
        } else if (k === 1) {
          const wr = Math.round((y - SYT) * 0.5 + x * 0.2 + 2 * Math.sin(ph + 1)) % 9;
          if (wr === 0) c = mix(c, silk[0], 0.3);
        }
        const nx = x + off;
        work[y * S + nx] = c;
      }
    }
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
return hanging_scroll_hi;
},
function(){
const ikebana_vase_hi = (() => {
  // 生け花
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
  const bk = ramp(["#050308", "#0e0916", "#1a1224", "#2a2038", "#463a5e", "#8478a4"], 6);
  const wat = ramp(["#1a4a70", "#2a74a0", "#4fa8cc", "#8adaea", "#d4f6fa"], 5);
  const lf = ramp(["#0e3016", "#1a5426", "#2e8a3c", "#52bc58", "#8ce48a"], 5);
  const br = ramp(["#2e180a", "#5a3416", "#8a5a2a", "#b88444"], 4);
  const rose = ramp(["#5a0818", "#8e0e24", "#c8182e", "#ee3446", "#ff6a74", "#ffb0b0"], 6);
  const stam = ramp(["#a86a0c", "#e0a820", "#ffe050", "#fff6a0"], 4);
  const FX = 66, FY = 54;
  function petal(cx, cy, rx, ry, rot, ramp0, bias) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    area(cx - rx - ry, cy - rx - ry, cx + rx + ry, cy + rx + ry, (x, y) => {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
      const d2 = u * u + v * v;
      if (d2 >= 1) return 0;
      const l = lit(u, v, d2) * 0.85 + bias + (hash2(x, y) - 0.5) * 0.05;
      return shade(ramp0, d2 > 0.8 ? l - 0.14 : l, x, y, 0.1);
    });
  }
  function paint() {
    // 水盤
    ell(82, 128, 64, 19, (nx, ny, x, y, d2) => shade(bk, 0.16 + 0.1 * ny, x, y, 0.06));
    rect(18, 116, 128, 12, (x, y, u, v) => {
      const nx = (x + 0.5 - 82) / 64;
      if (Math.abs(nx) > 1) return 0;
      return shade(bk, 0.5 - 0.42 * nx - 0.2 * nx * nx, x, y, 0.08);
    });
    ell(82, 126, 64, 19, (nx, ny, x, y, d2) => shade(bk, 0.5 - 0.35 * nx + 0.18 * ny, x, y, 0.08));
    ell(82, 118, 60, 15, (nx, ny, x, y, d2) => (d2 > 0.8 ? bk[5] : bk[4]));
    ell(82, 119, 56, 13, (nx, ny, x, y, d2) => shade(wat, 0.55 + 0.3 * ny * -0.8 + (d2 > 0.8 ? -0.15 : 0.0) + Math.sin(nx * 9 + ny * 3) * 0.04, x, y, 0.1));
    // 水盤の釉薬の艶
    for (let k = 0; k < 18; k++) { const t = k / 17; put(Math.round(26 + t * 22), Math.round(131 + 5 * Math.sin(t * 2)), bk[5]); }
    // 剣山の根元
    ell(70, 121, 6, 2.6, (nx, ny) => lf[ny < 0 ? 2 : 1]);
    // 枝：椿の幹
    cap(72, 121, 68, 82, 3.4, 2.6, (t, s) => br[2 + (s < -0.2 ? 1 : 0) - (s > 0.5 ? 1 : 0)]);
    cap(68, 82, FX, FY + 10, 2.6, 2.2, (t, s) => br[2 + (s < -0.2 ? 1 : 0)]);
    // 葉のつく斜めの枝
    cap(76, 121, 96, 84, 3, 2.1, (t, s) => br[2 + (s < -0.2 ? 1 : 0) - (s > 0.5 ? 1 : 0)]);
    cap(96, 84, 122, 54, 2.1, 1.3, (t, s) => br[2 + (s < -0.2 ? 1 : 0)]);
    cap(96, 84, 106, 46, 1.6, 1, br[2]);
    // 椿の花
    ell(FX, FY, 26, 23, (nx, ny, x, y, d2) => rose[d2 > 0.8 ? 0 : 1]);
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5 - 1.2;
      petal(FX + Math.cos(a) * 12.5, FY + Math.sin(a) * 11, 13, 12, a, rose, 0.04);
    }
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5 - 0.4;
      petal(FX + Math.cos(a) * 7.5, FY + Math.sin(a) * 6.8, 9.4, 8.8, a, rose, 0.2);
    }
    ell(FX, FY, 7.4, 6.8, (nx, ny, x, y, d2) => stam[clamp(Math.floor(lit(nx, ny, d2) * 4), 0, 3)]);
    for (let k = 0; k < 16; k++) { const a = k * 0.78, rad = 3 + (k % 3); put(FX + Math.round(Math.cos(a) * rad), FY + Math.round(Math.sin(a) * rad), k % 2 ? stam[0] : stam[3]); }
    outline(base, 0.84);
  }
  function leaf(x0, y0, x1, y1, wdt) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    const pts = [[x0, y0]];
    const N2 = 6;
    for (let i = 1; i < N2; i++) { const t = i / N2, w = wdt * Math.sin(Math.PI * Math.pow(t, 0.8)); pts.push([x0 + dx * t - uy * w, y0 + dy * t + ux * w]); }
    pts.push([x1, y1]);
    for (let i = N2 - 1; i >= 1; i--) { const t = i / N2, w = wdt * Math.sin(Math.PI * Math.pow(t, 0.8)); pts.push([x0 + dx * t + uy * w, y0 + dy * t - ux * w]); }
    poly(pts, (x, y) => {
      const px = x + 0.5 - x0, py = y + 0.5 - y0;
      const t = (px * ux + py * uy) / L, s = (-px * uy + py * ux) / wdt;
      let v = s > 0.1 ? 0.3 : 0.62 + 0.12 * -s;
      v += 0.1 * (1 - t);
      if (Math.abs(s) < 0.12) v = 0.82;
      if (Math.abs(s) > 0.85) v -= 0.12;
      return shade(lf, v, x, y, 0.1);
    });
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 1.6), s3 = Math.sin(ph + 3.1);
    const r = Math.round;
    leaf(98, 82, 132 + r(s1 * 2), 74 + r(s2 * 2), 9);
    leaf(110, 62, 126 + r(s1 * 3), 38 + r(s2 * 2), 9);
    leaf(100, 72, 82 + r(s3 * 3), 52 + r(s1 * 2), 8.5);
    leaf(106, 52, 108 + r(s2 * 4), 20 + r(s3 * 2), 8.5);
    leaf(74, 100, 40 + r(s3 * 2), 96 + r(s1 * 2), 8.5);
    leaf(80, 108, 108, 108 + r(s1 * 2), 7.5);
    outline(work, 0.84, 14, 8, 150, 118);
    // 水面のきらめき
    const sp = [[48, 119], [108, 121], [76, 126], [124, 116], [62, 113]];
    sp.forEach((p, i) => {
      const t = (f + i * 10) % 48;
      if (t < 12) { const q = t < 6 ? wat[3] : wat[4]; put(p[0], p[1], q); if (t > 3 && t < 9) { put(p[0] - 1, p[1], wat[3]); put(p[0] + 1, p[1], wat[3]); put(p[0], p[1] - 1, wat[4]); } }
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
return ikebana_vase_hi;
},
function(){
const karesansui_tile_hi = (() => {
  // 枯山水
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
  const CXK = 82, CYK = 76, HWK = 66, HHK = 34, THK = 20;
  const sand = ramp(["#8d96a8", "#b2bac8", "#d4dae4", "#eceff5", "#ffffff"], 5);
  const slate = ramp(["#1c222c", "#2e3644", "#44505e", "#5e6c7a", "#7e8c98"], 5);
  const rim = ramp(["#3a4250", "#5c6878", "#8a96a4", "#b4bec8"], 4);
  const stone = ramp(["#14171c", "#262b32", "#3c424a", "#585f68", "#7a828a", "#a2aab0"], 6);
  const moss = ramp(["#0e2a0c", "#1a4214", "#2c6a24", "#44923a", "#68b850", "#94d874"], 6);
  const rocks = [{ x: -0.4, y: 0.15, rx: 23, ry: 15, h: 17, s: 1 }, { x: 0.5, y: -0.2, rx: 13, ry: 9, h: 10, s: 2 }];
  // 平面座標(u,v)を画面へ
  const toScr = (u, v) => [CXK + (u - v) * HWK * 0.5 * 1.0, CYK + (u + v) * HHK * 0.5];
  function paint() {
    // 側面（石の縁と地層）
    for (let y = CYK; y < CYK + HHK + THK + 2; y++) for (let x = CXK - HWK; x <= CXK + HWK; x++) {
      const dx = (x + 0.5 - CXK) / HWK;
      const yt = CYK + HHK * (1 - Math.abs(dx));
      if (y + 0.5 < yt || y + 0.5 > yt + THK) continue;
      const left = dx < 0;
      let v = (left ? 0.55 : 0.28) + Math.sin((y - yt) * 0.9 + fbm(x * 0.1, 2) * 6) * 0.08 + (hash2(x, y) - 0.5) * 0.1;
      if (y - yt < 3) v += 0.2;
      if (y - yt > THK - 3) v -= 0.15;
      base[y * S + x] = shade(slate, v, x, y, 0.1);
    }
    // 砂紋の面
    const inside = (x, y) => Math.abs((x + 0.5 - CXK) / (HWK)) + Math.abs((y + 0.5 - CYK) / HHK) <= 1;
    for (let y = CYK - HHK; y <= CYK + HHK; y++) for (let x = CXK - HWK; x <= CXK + HWK; x++) {
      if (!inside(x, y)) continue;
      const a = (x + 0.5 - CXK) / (HWK * 0.5), b = (y + 0.5 - CYK) / (HHK * 0.5);
      const u = (a + b) * 0.5, v = (b - a) * 0.5; // -1..1
      const edge = Math.abs((x + 0.5 - CXK) / HWK) + Math.abs((y + 0.5 - CYK) / HHK);
      if (edge > 0.93) { base[y * S + x] = rim[clamp(Math.floor(2.4 + (x < CXK ? 0.9 : -0.4) + (y < CYK ? 0.7 : 0) + (hash2(x, y) - 0.5)), 0, 3)]; continue; }
      let dmin = 9, rk = 0;
      rocks.forEach((r, i) => { const d = Math.hypot(u - r.x, v - r.y) - (i ? 0.26 : 0.36); if (d < dmin) dmin = d; });
      const ring = dmin * 9.5;
      const lineP = (v + 0.12 * Math.sin(u * 3.2)) * 9.5 + 3.3;
      const w = clamp((dmin - 0.55) / 0.5, 0, 1);
      const ph = ring * (1 - w) + lineP * w + 0.6 * fbm(u * 3, v * 3);
      const fr = ph - Math.floor(ph);
      let s;
      if (fr < 0.2) s = 1; else if (fr < 0.3) s = 2; else if (fr < 0.62) s = 4; else if (fr < 0.8) s = 3; else s = 2;
      s += (hash2(x * 5, y * 3) - 0.5) * 1.0;
      base[y * S + x] = sand[clamp(Math.round(s), 0, 4)];
    }
    // 石の影と石
    rocks.forEach((r) => {
      const [sx, sy] = toScr(r.x, r.y);
      ell(sx + 10, sy + 6, r.rx * 1.05, r.ry * 0.6, (nx, ny, x, y) => { const c = get(x, y); return c ? mix(c, hex("#4a5870"), 0.55) : 0; });
    });
    rocks.forEach((r, i) => {
      const [sx, sy] = toScr(r.x, r.y);
      const cy = sy - r.h * 0.35;
      area(sx - r.rx - 3, cy - r.h - r.ry, sx + r.rx + 3, cy + r.ry + 3, (x, y) => {
        const ang = Math.atan2(y + 0.5 - cy, x + 0.5 - sx);
        const wob = 1 + 0.1 * vn(Math.cos(ang) * 2 + i * 7, Math.sin(ang) * 2);
        const nx = (x + 0.5 - sx) / (r.rx * wob), ny = (y + 0.5 - cy) / ((r.ry + r.h * 0.5) * wob);
        const d2 = nx * nx + ny * ny;
        if (d2 >= 1) return 0;
        const lv = lit(nx, ny, d2);
        const mo = fbm(x * 0.14 + i * 5, y * 0.16) + (-ny) * 0.32 - 0.04;
        if (mo > 0.5) {
          return shade(moss, lv * 0.92 + (mo - 0.55) * 0.5 - 0.03 + (hash2(x, y) - 0.5) * 0.06, x, y, 0.14);
        }
        let v = lv * 0.85 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.3;
        return shade(stone, v, x, y, 0.1);
      });
    });
    outline(base, 0.84);
  }
  function anim(f) {
    const sweep = -90 + (300 * f) / NF;
    tint(CXK - HWK, CYK - HHK, CXK + HWK + 1, CYK + HHK + 1, hex("#fffbe8"), (x, y) => {
      const c = work[y * S + x];
      if (rr(c) < 150 || bb(c) > 250 && rr(c) > 250) return 0;
      const d = (x - CXK) * 0.8 + (y - CYK) * 1.4 - sweep + 120;
      const a = Math.abs(d);
      return a < 14 ? 0.8 - a / 20 : 0;
    });
    tint(CXK - HWK, CYK - HHK, CXK + HWK + 1, CYK + HHK + 1, hex("#e4ffc8"), (x, y) => {
      const c = work[y * S + x];
      if (gg(c) < rr(c) + 25) return 0;
      const d = (x - CXK) * 0.8 + (y - CYK) * 1.4 - sweep + 120;
      return Math.abs(d) < 12 ? 0.5 : 0;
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
return karesansui_tile_hi;
},
function(){
const bamboo_fence_hi = (() => {
  // 竹垣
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
  const bam = ramp(["#0c3014", "#16501e", "#22802c", "#38b040", "#66d860", "#a8f090"], 6);
  const cut = ramp(["#2a4a1a", "#5a7a2a", "#b4c864", "#e8f2a8"], 4);
  const rope = ramp(["#0a0806", "#1e1810", "#3a2e1e", "#5e4c34"], 4);
  const VX = [28, 64, 100, 136], VY0 = 12, VY1 = 150, HY = [46, 82, 118], HX0 = 14, HX1 = 150, RV = 6.4;
  function culm(x0, y0, x1, y1, r, vertical) {
    cap(x0, y0, x1, y1, r, r, (t, s, x, y) => {
      let v = 0.5 - 0.42 * s + 0.1 * Math.cos(s * 2.4) + (hash2(x >> 1, y >> 1) - 0.5) * 0.06;
      if (s > 0.8) v = 0.12;
      return shade(bam, v + (Math.abs(s + 0.55) < 0.18 ? 0.18 : 0), x, y, 0.08);
    });
  }
  function node(cx, cy, vertical) {
    for (let k = -1; k <= 1; k++) {
      if (vertical) rect(cx - RV, cy + k, RV * 2, 1, (x, y) => { const c = get(x, y); return c ? (k === 0 ? bam[5 - (x > cx ? 2 : 0)] : bam[0]) : 0; });
      else rect(cx + k, cy - RV, 1, RV * 2, (x, y) => { const c = get(x, y); return c ? (k === 0 ? bam[4 - (y > cy ? 2 : 0)] : bam[0]) : 0; });
    }
  }
  function paint() {
    // 縦竹
    VX.forEach((x, i) => {
      const lean = (i % 2 ? 1 : -1) * 0.6;
      culm(x + lean, VY0 + 4, x - lean, VY1 - 4, RV, true);
      ell(x + lean, VY0 + 4, RV, 3, (nx, ny, X, Y, d2) => (d2 > 0.55 ? cut[1] : ny < 0 ? cut[3] : cut[2]));
      ell(x + lean, VY0 + 4, RV * 0.55, 1.5, cut[0]);
      for (const ny of [34, 70, 104, 134]) node(x, ny + i * 3, true);
    });
    // 横竹（手前）
    HY.forEach((y, i) => {
      culm(HX0 + 4, y, HX1 - 4, y + (i - 1) * 0.6, RV, false);
      ell(HX1 - 4, y + (i - 1) * 0.6, 3.2, RV, (nx, ny, X, Y, d2) => (d2 > 0.55 ? cut[1] : cut[2 + (nx < 0 ? 1 : 0)]));
      ell(HX1 - 4, y + (i - 1) * 0.6, 1.4, RV * 0.55, cut[0]);
      ell(HX0 + 4, y, 3.2, RV, (nx, ny, X, Y, d2) => (d2 > 0.55 ? cut[0] : cut[1]));
      for (const nx of [52, 98, 132]) node(nx + i * 4, y, false);
    });
    // しゅろ縄の結び目（交差点）
    for (const hy of HY) for (const vx of VX) {
      const cx = vx, cy = hy;
      rect(cx - 8, cy - 8, 16, 16, (x, y, u, v) => {
        const a = Math.abs(u - v) < 3, b = Math.abs(u + v - 15) < 3;
        const edge = u === 0 || v === 0 || u === 15 || v === 15;
        if ((u < 2 || u > 13) && (v < 2 || v > 13)) return 0;
        const k = a || b ? (hash2(x, y) > 0.5 ? 3 : 2) : (u + v) % 4 < 2 ? 1 : 2;
        return rope[edge ? 0 : k];
      });
      rect(cx - 7, cy - 7, 14, 1, rope[3]);
    }
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    // 竹の丸みを滑る白い光沢
    VX.forEach((x, i) => {
      const pos = VY0 + ((f / NF + i * 0.21) % 1) * (VY1 - VY0 + 60) - 30;
      tint(x - 7, VY0, x + 7, VY1, hex("#f2ffe0"), (X, Y) => {
        const s = (X + 0.5 - x) / RV;
        if (s > -0.3 || s < -0.78) return 0;
        const d = Math.abs(Y - pos);
        return d < 15 ? (d < 6 ? 0.8 : 0.4) : 0;
      });
    });
    HY.forEach((y, i) => {
      const pos = HX0 + ((f / NF + i * 0.31) % 1) * (HX1 - HX0 + 60) - 30;
      tint(HX0, y - 7, HX1, y + 7, hex("#f2ffe0"), (X, Y) => {
        const s = (Y + 0.5 - y) / RV;
        if (s > -0.2 || s < -0.78) return 0;
        const d = Math.abs(X - pos);
        return d < 15 ? (d < 6 ? 0.8 : 0.4) : 0;
      });
    });
    // 結び目の縄端
    HY.forEach((y, i) => VX.forEach((x, j) => {
      if ((i + j) % 2) return;
      const sw = Math.round(2 * Math.sin(ph + i + j));
      cap(x + 6, y + 6, x + 10 + sw, y + 14, 1.3, 0.9, (t, s) => rope[t > 0.5 ? 3 : 2]);
    }));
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
return bamboo_fence_hi;
},
function(){
const engawa_veranda_hi = (() => {
  // 縁側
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
  const X0 = 14, X1 = 150, Y0 = 14, Y1 = 150, GX0 = 28, GX1 = 136, GY0 = 32, GY1 = 100, VPX = 82, VPY = 40;
  const wood = ramp(["#1c0e08", "#3a2012", "#5e3a20", "#855830", "#b0824a", "#d8b078", "#f4d8a0", "#fff0c8"], 8);
  const dkw = ramp(["#120804", "#241208", "#3e2210", "#5a3418", "#7a4a24"], 5);
  const sky = ramp(["#9ad0f0", "#c4e4f6", "#e8f4fa", "#fff8e0"], 4);
  const grn = ramp(["#0e2e16", "#1c4e22", "#2e7a32", "#4ea43e", "#7ccc58", "#b4ee8a"], 6);
  const pnk = ramp(["#c85a82", "#e888a8", "#ffb4cc", "#ffe4ee"], 4);
  const gry = ramp(["#586068", "#8a929a", "#b4bcc2", "#dde2e6"], 4);
  const inScene = (x, y) => x >= X0 && x < X1 && y >= Y0 && y < Y1;
  function paint() {
    // 庭（奥）
    area(GX0, GY0, GX1, GY1, (x, y) => {
      const t = (y - GY0) / (GY1 - GY0);
      if (y < GY0 + 16) return shade(sky, 1 - t * 2.5 + (fbm(x * 0.05, y * 0.1) - 0.5) * 0.3, x, y, 0.2);
      // 遠景の木々
      const hill = GY0 + 26 + 8 * Math.sin(x * 0.09) + 5 * Math.sin(x * 0.2 + 1);
      if (y < hill) return shade(sky, 0.55 + (fbm(x * 0.05, y * 0.1) - 0.5) * 0.3, x, y, 0.2);
      const leafN = fbm(x * 0.22, y * 0.26);
      let v = 0.45 + (leafN - 0.5) * 0.9 - (y - hill) * 0.004 + (hash2(x, y) - 0.5) * 0.14;
      // 桜の木（右）
      const bx = x - 108, by = y - 62;
      if (bx * bx / 520 + by * by / 330 < 1) {
        const pv = 0.55 + (fbm(x * 0.3, y * 0.3) - 0.5) * 1.0 + (hash2(x, y) - 0.5) * 0.2 - by * 0.008;
        return shade(pnk, pv, x, y, 0.2);
      }
      // 手前の生け垣
      if (y > GY0 + 48) { v = 0.36 + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.8 + (y - GY0 - 48) * -0.004; }
      return shade(grn, v + (y > GY0 + 58 ? 0.0 : 0.12), x, y, 0.2);
    });
    // 飛び石と砂利の小径
    area(GX0, GY1 - 12, GX1, GY1, (x, y) => (hash2(x, y) > 0.5 ? gry[2] : gry[3]));
    for (const sx of [44, 72, 108]) ell(sx, GY1 - 6, 11, 4.4, (nx, ny, x, y, d2) => gry[d2 > 0.7 ? 0 : ny < 0 ? 2 : 1]);
    // 床（遠近の板張り）
    area(X0 + 14, GY1, X1 - 14, Y1, (x, y) => {
      const k = (y - VPY) / (150 - VPY), lane = (x - VPX) / Math.max(0.2, y - VPY);
      const pl = lane * 6.5;
      const idx = Math.floor(pl / 1.0);
      const fr = pl - idx;
      const gy = y * 0.06 + idx * 7.3;
      let v = 0.34 + 0.35 * (1 - k) + (hash2(idx, 3) - 0.5) * 0.14 + (fbm(lane * 22 + idx, gy) - 0.5) * 0.22;
      if (fr < 0.07) v -= 0.3;
      // 板の継ぎ目
      if (((y * 0.1 + idx * 13) % 9.5) < 0.12 && ((idx % 2) === 0)) v -= 0.2;
      return shade(wood, v, x, y, 0.1);
    });
    // 梁（上）
    rect(X0, Y0, X1 - X0, 14, (x, y, u, v) => dkw[v === 0 ? 4 : v < 3 ? 3 : v < 10 ? 2 : v < 12 ? 1 : 0]);
    rect(X0, Y0 + 14, X1 - X0, 5, (x, y, u, v) => { const g = (hash2(x >> 3, 1) - 0.5) * 0.1; return shade(wood, 0.3 + g - v * 0.04 + Math.sin(x * 0.2 + v) * 0.04, x, y, 0.1); });
    // 柱（左右）
    rect(X0, Y0 + 19, 14, Y1 - Y0 - 19, (x, y, u) => shade(dkw, 0.85 - u * 0.05 + (fbm(x * 0.3, y * 0.04) - 0.5) * 0.18, x, y, 0.1));
    rect(X1 - 14, Y0 + 19, 14, Y1 - Y0 - 19, (x, y, u) => shade(dkw, 0.2 + u * 0.04 + (fbm(x * 0.3, y * 0.04) - 0.5) * 0.18, x, y, 0.1));
    // 軒先の影（上辺）
    area(GX0, GY0, GX1, GY0 + 4, (x, y) => { const c = get(x, y); return c ? mix(c, hex("#1a1008"), 0.35 - (y - GY0) * 0.08) : 0; });
    outline(base, 0.85);
  }
  const motes = [];
  for (let i = 0; i < 12; i++) motes.push({ x0: 40 + hash2(i, 1) * 90, y0: 40 + hash2(i, 2) * 90, ax: 3 + hash2(i, 3) * 5, ay: 4 + hash2(i, 4) * 6, p: hash2(i, 5) * TAU, sz: hash2(i, 6) > 0.5 ? 2 : 1 });
  function anim(f) {
    const ph = (f * TAU) / NF;
    const sh = 0.55 + 0.1 * Math.sin(ph);
    // 斜めに差す光の帯（床と庭を温める）
    const bands = [[0, 22], [46, 30], [96, 18]];
    for (const [off, wd] of bands) {
      tint(GX0 - 8, GY0, GX1 + 8, Y1, hex("#fff2b0"), (x, y) => {
        const d = x + (y - GY0) * 0.62 - 44 - off - Math.sin(ph + off) * 2;
        if (d < 0 || d > wd) return 0;
        const e = Math.min(d, wd - d);
        return (e < 3 ? 0.18 : 0.34) * sh * 1.5 * (y > GY1 ? 1.25 : 0.8);
      });
    }
    // 光の粒
    for (const m of motes) {
      const x = Math.round(m.x0 + m.ax * Math.sin(ph + m.p)), y = Math.round(m.y0 + m.ay * Math.sin(ph * 1 + m.p * 2) - ((f * m.sz) % 8) * 0);
      const tw = 0.5 + 0.5 * Math.sin(ph * 2 + m.p);
      if (x > GX0 && x < GX1 && y > GY0 && y < Y1 - 4) {
        const c = tw > 0.5 ? hex("#ffffff") : hex("#fff0b8");
        put(x, y, c); if (m.sz > 1) { put(x + 1, y, c); put(x, y + 1, c); put(x + 1, y + 1, hex("#ffe48a")); }
      }
    }
    // 葉のゆらぎ
    tint(GX0, GY0 + 28, GX1, GY1 - 14, hex("#d8ff98"), (x, y) => (Math.sin(x * 0.17 + y * 0.11 + ph * 2) > 0.92 ? 0.5 : 0));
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
return engawa_veranda_hi;
},
function(){
const mt_fuji_dawn_hi = (() => {
  // 赤富士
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
  const X0 = 13, X1 = 151, Y0 = 13, Y1 = 151, PCX = 82, PEAK = 50, BASEY = 116;
  const skyR = ramp(["#241448", "#4a2478", "#8a2a7c", "#c8386a", "#f0603c", "#ff9440", "#ffc660", "#ffe8a0"], 8);
  const mtn = ramp(["#3a0c1c", "#661226", "#98202a", "#c63a30", "#e85a38", "#ff8248", "#ffb070"], 7);
  const snow = ramp(["#b88aa8", "#e4b8c4", "#ffd8d0", "#fff0e0", "#ffffff"], 5);
  const cl1 = ramp(["#c86a58", "#e08a68", "#f4aa78", "#ffcc8c", "#ffe8b4"], 5);
  const cl2 = ramp(["#b4561c", "#d8801e", "#f4a830", "#ffd052", "#fff0a0"], 5);
  const cl3 = ramp(["#8a3414", "#b85a14", "#e08418", "#ffb030", "#ffdc70"], 5);
  const inRR = (x, y) => {
    if (x < X0 || x >= X1 || y < Y0 || y >= Y1) return false;
    const cx = Math.min(x - X0, X1 - 1 - x), cy = Math.min(y - Y0, Y1 - 1 - y);
    if (cx < 8 && cy < 8) { const dx = 8 - cx, dy = 8 - cy; return dx * dx + dy * dy <= 64; }
    return true;
  };
  const halfW = (y) => { const t = (y - PEAK) / (BASEY + 20 - PEAK); return 9 + 80 * Math.pow(Math.max(0, t), 1.3); };
  function paint() {
    area(X0, Y0, X1, Y1, (x, y) => {
      if (!inRR(x, y)) return 0;
      const t = (y - Y0) / (BASEY + 6 - Y0);
      const gx = (x - PCX) / 90, glow = Math.max(0, 0.55 - Math.hypot(gx, (y - 70) / 90)) * 0.9;
      let v = clamp(t * 0.95 + glow * 0.35 + (hash2(x, y) < 0.0 ? 0 : 0), 0, 1);
      // 雲のたなびき（空）
      const stripe = Math.sin(x * 0.045 + y * 0.35) * 0.5 + Math.sin(x * 0.11 - y * 0.2) * 0.3;
      if (y > 40 && y < 96 && stripe > 0.78 + (y - 40) * 0.003) v += 0.14;
      return shade(skyR, v, x, y, 0.2);
    });
    // 太陽の光輪（山の背面）
    ell(PCX, PEAK + 8, 38, 30, (nx, ny, x, y, d2) => { const c = get(x, y); return c && d2 > 0.0 ? mix(c, hex("#ffe8a0"), clamp(0.55 - d2 * 0.5, 0, 0.5)) : 0; });
    // 富士山
    for (let y = PEAK; y <= BASEY + 24; y++) {
      const hw = halfW(y);
      for (let x = Math.floor(PCX - hw); x <= PCX + hw; x++) {
        if (!inRR(x, y)) continue;
        const nx = (x + 0.5 - PCX) / hw;
        const rid = Math.sin(nx * 11 + fbm(x * 0.05, y * 0.04) * 5) * 0.5 + 0.5;
        const up = (y - PEAK) / 74;
        const snowLine = 22 + 9 * Math.sin(nx * 7.5 + 0.8) + 6 * Math.sin(nx * 15) + Math.abs(nx) * 14;
        let c;
        if (y - PEAK < snowLine) {
          const sv = 0.78 - 0.22 * nx + (rid - 0.5) * 0.28 - (y - PEAK) * 0.01 + (nx > 0.4 ? -0.1 : 0);
          c = shade(snow, sv, x, y, 0.1);
        } else {
          let v = 0.52 + 0.3 * -nx * 0.0 + (rid - 0.5) * 0.36 - 0.3 * Math.max(0, nx - 0.2) + 0.25 * Math.max(0, -nx - 0.1) - up * 0.12;
          c = shade(mtn, v + (hash2(x, y) - 0.5) * 0.04, x, y, 0.12);
          if (rid < 0.12) c = shade(mtn, 0.22 + (nx < 0 ? 0.1 : 0), x, y, 0.1);
        }
        base[y * S + x] = c;
      }
    }
    outline(base, 0.84);
  }
  // 雲海を流れる層
  function cloudRow(y0, amp, per, spd, rampC, f, tilt) {
    const sh = Math.round((f / NF) * per * spd);
    for (let x = X0; x < X1; x++) {
      const px = (x + sh) % per;
      const k = (px / per) * TAU;
      const top = y0 - amp * (Math.sin(k * 3 + tilt) * 0.5 + Math.sin(k * 7 + tilt * 2) * 0.3 + Math.sin(k * 11 + 1) * 0.2 + 0.4) - 0;
      for (let y = Math.floor(top); y < Y1; y++) {
        if (!inRR(x, y)) continue;
        const d = y - top;
        const lumps = fbm(Math.cos(k) * 7 + 10 + tilt, Math.sin(k) * 7 + y * 0.09);
        let v = 0.9 - d * 0.02 + (lumps - 0.5) * 0.55 + (hash2(x, y) - 0.5) * 0.08;
        if (d < 2) v = 1;
        work[y * S + x] = shade(rampC, v, x, y, 0.14);
      }
    }
  }
  function anim(f) {
    cloudRow(110, 6, 276, 1, cl1, f, 0.0);
    cloudRow(122, 7, 138, 1, cl2, f, 1.7);
    cloudRow(136, 6, 138, 2, cl3, f, 3.4);
    // 山頂の朝日の輝き
    const pulse = 0.5 + 0.5 * Math.sin((f * TAU) / NF);
    tint(PCX - 30, PEAK - 2, PCX + 30, PEAK + 42, hex("#fff6d0"), (x, y) => {
      const c = work[y * S + x];
      if (bb(c) < 150 && rr(c) < 220) return 0;
      const d = Math.hypot((x - PCX - 6) / 26, (y - PEAK - 4) / 22);
      return d < 1 ? (1 - d) * (0.35 + 0.5 * pulse) : 0;
    });
    tint(PCX - 40, PEAK, PCX + 40, PEAK + 70, hex("#ffd070"), (x, y) => {
      const c = work[y * S + x];
      if (rr(c) < 140 || gg(c) > 190) return 0;
      const d = Math.hypot((x - PCX - 6) / 30, (y - PEAK - 4) / 40);
      return d < 1 ? (1 - d) * (0.2 + 0.4 * pulse) : 0;
    });
    outline(work, 0.84, X0 - 2, Y0 - 2, X1 + 2, Y1 + 2);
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
return mt_fuji_dawn_hi;
},
function(){
const bamboo_lantern_hi = (() => {
  // 竹灯籠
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
  const BX0 = 46, BX1 = 118, BCX = 82, BR = 36, BYB = 148;
  const bam = ramp(["#0c3014", "#16501e", "#22802c", "#3aae42", "#6ad460", "#a8f090"], 6);
  const cutc = ramp(["#3a4a1a", "#6a7a2a", "#b4c460", "#e8f0a0"], 4);
  const fire = ramp(["#4a1a06", "#a8440c", "#ff8a1c", "#ffc43c", "#fff08a", "#ffffff"], 6);
  const cutY = (x) => 46 - (x - BX0) * 0.36;
  const HOLES = [[0, 0]];
  for (let k = 0; k < 6; k++) HOLES.push([Math.cos((k * TAU) / 6 - 1.57) * 15, Math.sin((k * TAU) / 6 - 1.57) * 15]);
  const HCX = 82, HCY = 100;
  const holeAt = (x, y) => {
    for (let i = 0; i < HOLES.length; i++) { const dx = x + 0.5 - HCX - HOLES[i][0], dy = y + 0.5 - HCY - HOLES[i][1]; const r = i ? 5.8 : 6.6; if (dx * dx + dy * dy < r * r) return i + 1; }
    return 0;
  };
  // 切り口の楕円（斜め）
  const ang = Math.atan(-0.36), ca = Math.cos(ang), sa = Math.sin(ang), OCY = cutY(BCX);
  const openAt = (x, y, rx, ry) => { const dx = x + 0.5 - BCX, dy = y + 0.5 - OCY; const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v; };
  function paint() {
    // 胴体
    area(BX0, 4, BX1, BYB + 1, (x, y) => {
      const dx = (x + 0.5 - BCX) / BR;
      const inBody = y >= cutY(x + 0.5) && y < BYB && Math.abs(dx) <= 1;
      const rim = openAt(x, y, BR + 0.5, 15.5) < 1;
      if (!inBody && !rim) return 0;
      if (!inBody && rim && Math.abs(dx) > 1) return 0;
      const s = dx;
      let v = 0.5 - 0.42 * s + 0.1 * Math.cos(s * 2.4) + (hash2(x >> 1, y >> 3) - 0.5) * 0.08 + (fbm(x * 0.5, y * 0.05) - 0.5) * 0.12;
      if (s > 0.82) v = 0.1 + (1 - s) * 0.4;
      if (Math.abs(s + 0.55) < 0.14) v += 0.16;
      // 節（段）
      for (const ny of [66, 134]) { const yy = ny - dx * dx * 0; if (y >= yy - 1 && y <= yy + 1) v = y === yy ? 0.95 - (s > 0 ? 0.25 : 0) : 0.06; if (y === yy + 2) v = Math.min(v, 0.35); }
      return shade(bam, v, x, y, 0.08);
    });
    // 切り口の開口（内側は暗い灯り）
    area(BX0 - 1, 4, BX1 + 1, 70, (x, y) => {
      const d = openAt(x, y, BR + 0.5, 15.5);
      if (d >= 1) return 0;
      const inner = openAt(x, y, BR - 5, 11);
      if (inner < 1) return 1; // 後で炎色に塗る
      return cutc[clamp(Math.floor(2.4 + (x - BCX) * -0.03 + (y < OCY ? 1 : -0.4) + (hash2(x, y) - 0.5)), 0, 3)];
    });
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF;
    const g = clamp(0.58 + 0.2 * Math.sin(ph * 2) + 0.12 * Math.sin(ph * 3 + 1) + 0.15 * Math.sin(ph), 0.2, 1);
    // 切り口の中の灯り
    for (let y = 4; y < 70; y++) for (let x = BX0 - 1; x <= BX1; x++) {
      if (base[y * S + x] !== 1) continue;
      const d = openAt(x, y, BR - 5, 11);
      const v = clamp((1 - d) * 1.5 * g + 0.25 * g + (y > OCY ? 0.12 : -0.14), 0, 1);
      work[y * S + x] = shade(fire, v, x, y, 0.2);
    }
    // 花形の透かし穴の灯り
    for (let y = HCY - 24; y < HCY + 24; y++) for (let x = HCX - 24; x < HCX + 24; x++) {
      const h = holeAt(x, y);
      const dxx = x + 0.5 - HCX, dyy = y + 0.5 - HCY;
      if (h) {
        const c = HOLES[h - 1], dd = Math.hypot(x + 0.5 - HCX - c[0], y + 0.5 - HCY - c[1]) / (h > 1 ? 5.8 : 6.6);
        const v = clamp((1.05 - dd * 0.8) * (0.55 + 0.65 * g) + (h === 1 ? 0.12 : 0), 0, 1);
        work[y * S + x] = dd > 0.86 ? fire[0] : shade(fire, v, x, y, 0.16);
      } else {
        const c = work[y * S + x];
        if (c && c !== 0) {
          const dd = Math.hypot(dxx, dyy);
          // 穴の縁の影と周囲の暖かい反射
          if (dd < 28) {
            let near = 99;
            for (let i = 0; i < HOLES.length; i++) near = Math.min(near, Math.hypot(dxx - HOLES[i][0], dyy - HOLES[i][1]) - (i ? 5.8 : 6.6));
            if (near < 1.6) work[y * S + x] = bam[0];
            else if (near < 7) {
              const a = (1 - near / 7) * g * 0.6;
              work[y * S + x] = mix(c, fire[2], Math.round(a * 5) / 5);
            }
          }
        }
      }
    }
    // 切り口の縁の温かい輝き
    tint(BX0, 4, BX1, 70, fire[3], (x, y) => {
      const d = openAt(x, y, BR + 0.5, 15.5), d2 = openAt(x, y, BR - 5, 11);
      return d < 1 && d2 >= 1 && d2 < 1.45 ? 0.5 * g : 0;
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
return bamboo_lantern_hi;
},
function(){
const tanuki_ceramic_hi = (() => {
  // 信楽焼のたぬき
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
  const CXN = 82, PIVN = 148;
  const glz = ramp(["#2a1408", "#4a2810", "#6e4018", "#94602a", "#b8803c", "#d8a458", "#f0c880"], 7);
  const buf = ramp(["#7a5a38", "#a8825a", "#cca878", "#e4c898", "#f6e2b8", "#fff4d8"], 6);
  const strw = ramp(["#6a4a14", "#9a7424", "#c8a040", "#e8c868", "#fff0a0"], 5);
  const dk = ramp(["#0c0806", "#1c1410", "#3a2a20"], 3);
  const wht = hex("#ffffff");
  function ceramic(r, nx, ny, d2, x, y, bias) {
    const spk = hash2(x, y) > 0.965 ? -0.18 : 0;
    const flow = (fbm(x * 0.06, y * 0.1) - 0.5) * 0.26;
    let v = lit(nx, ny, d2) * 0.9 + 0.04 + flow + spk + (bias || 0);
    if (d2 > 0.88) v -= 0.12;
    return shade(r, v, x, y, 0.1);
  }
  function paint() {
    // 足
    for (const fx of [62, 102]) ell(fx, 142, 17, 8.5, (nx, ny, x, y, d2) => ceramic(glz, nx, ny, d2, x, y, -0.02));
    // 胴
    ell(CXN, 106, 50, 44, (nx, ny, x, y, d2) => ceramic(glz, nx, ny, d2, x, y, 0));
    // 腕と持ち物（左：徳利、右：通い帳）
    cap(46, 96, 36, 112, 9, 8, (t, s, x, y) => ceramic(glz, s, 0.2 - t * 0.5, s * s + 0.2, x, y, 0.02));
    cap(118, 96, 128, 112, 9, 8, (t, s, x, y) => ceramic(glz, s, 0.2 - t * 0.5, s * s + 0.2, x, y, 0.02));
    // 徳利（左手、地面へ垂らす）
    const bx = 34, by = 118;
    ell(bx, by + 18, 14, 16, (nx, ny, x, y, d2) => ceramic(glz, nx, ny, d2, x, y, -0.12));
    rect(bx - 5, by - 4, 10, 10, (x, y, u) => shade(glz, 0.3 + (u < 3 ? 0.24 : u > 7 ? -0.1 : 0.05), x, y, 0.1));
    ell(bx, by - 4, 6, 2.6, (nx, ny) => glz[ny < 0 ? 4 : 2]);
    ell(bx, by + 18, 8, 5, (nx, ny, x, y, d2) => (d2 > 0.6 ? buf[1] : buf[3]));
    rect(bx - 12, by + 14, 24, 2, strw[1]);
    ell(bx + 2, by - 6, 9, 9, (nx, ny, x, y, d2) => ceramic(glz, nx, ny, d2, x, y, 0.05));
    cap(bx + 2, by - 6, bx + 2, by + 4, 5, 5, (t, s, x, y) => shade(glz, 0.25 + 0.3 * (0.5 - s * 0.5), x, y, 0.1));
    // 通い帳（右手）
    const lx = 128, ly = 112;
    rect(lx - 12, ly - 16, 24, 32, (x, y, u, v) => {
      const e = u < 2 || u > 21 || v < 2 || v > 29;
      return e ? shade(buf, 0.18 + (u < 2 ? 0.1 : 0), x, y, 0.1) : shade(buf, 0.78 - v * 0.01 + (hash2(x, y) - 0.5) * 0.1, x, y, 0.12);
    });
    rect(lx - 8, ly - 11, 16, 10, (x, y, u, v) => (u === 0 || u === 15 || v === 0 || v === 9 ? glz[1] : strw[3]));
    rect(lx - 10, ly - 17, 20, 2, glz[1]);
    // 腹（淡い釉）
    ell(CXN, 112, 34, 32, (nx, ny, x, y, d2) => {
      const v = lit(nx, ny, d2) * 0.88 + 0.1 + (fbm(x * 0.08, y * 0.12) - 0.5) * 0.2 + (hash2(x, y) > 0.97 ? -0.16 : 0);
      return shade(buf, d2 > 0.86 ? v - 0.16 : v, x, y, 0.1);
    });
    ell(CXN, 126, 3.2, 3.2, (nx, ny, x, y, d2) => buf[d2 > 0.5 ? 1 : 0]);
    // 頭
    ell(CXN, 62, 33, 29, (nx, ny, x, y, d2) => ceramic(glz, nx, ny, d2, x, y, 0.03));
    // 耳
    for (const ex of [-1, 1]) ell(CXN + ex * 30, 40, 10, 10, (nx, ny, x, y, d2) => (d2 > 0.55 ? ceramic(glz, nx, ny, d2, x, y, -0.05) : shade(buf, 0.35 + 0.2 * ny * -0.5, x, y, 0.1)));
    // 顔の淡い部分
    ell(CXN, 74, 24, 17, (nx, ny, x, y, d2) => shade(buf, lit(nx, ny, d2) * 0.7 + 0.28 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.14, x, y, 0.1));
    // 目（大きくまるい）
    for (const ex of [-1, 1]) {
      ell(CXN + ex * 14, 62, 8.6, 9.4, (nx, ny, x, y, d2) => (d2 > 0.82 ? dk[0] : dk[1]));
      ell(CXN + ex * 14, 62, 6.6, 7.2, (nx, ny, x, y, d2) => (d2 < 0.12 ? dk[0] : shade(dk, 0.2 + 0.3 * (d2), x, y, 0.1)));
      rect(CXN + ex * 14 - 4, 57, 3, 3, wht); rect(CXN + ex * 14 + 1, 65, 2, 2, wht);
      cap(CXN + ex * 14 - 8, 49, CXN + ex * 14 + 6 * ex, 47, 1.4, 1.4, dk[1]);
    }
    // 鼻と口
    ell(CXN, 74, 5.2, 3.8, (nx, ny, x, y, d2) => (ny < -0.2 && nx < 0 ? dk[2] : dk[0]));
    for (let t = 0; t <= 16; t++) { const a = t / 16 * Math.PI; put(Math.round(CXN - 12 + 24 * t / 16), Math.round(80 + 6 * Math.sin(a)), dk[0]); put(Math.round(CXN - 12 + 24 * t / 16), Math.round(81 + 6 * Math.sin(a)), dk[0]); }
    for (const ex of [-1, 1]) ell(CXN + ex * 22, 76, 4, 3, (nx, ny) => mix(buf[2], hex("#e8907a"), 0.5));
    // 編み笠
    ell(CXN, 40, 52, 11, (nx, ny, x, y, d2) => { const k = Math.sin(Math.atan2(ny, nx) * 22) > 0 ? 0.02 : -0.06; return shade(strw, 0.62 - ny * 0.32 + k - (d2 > 0.9 ? 0.18 : 0), x, y, 0.1); });
    poly([[CXN - 36, 38], [CXN + 36, 38], [CXN + 8, 12], [CXN - 8, 12]], (x, y) => {
      const t = (y - 12) / 26, hw = 8 + 28 * t, dxx = (x + 0.5 - CXN) / hw;
      const weave = (Math.floor((x + y * 0.7) / 3) + y) % 2 ? 0.05 : -0.05;
      return shade(strw, 0.74 - 0.38 * dxx + weave - Math.abs(dxx) * 0.1 + (hash2(x >> 1, y) - 0.5) * 0.16 + (Math.abs(((y - 12) % 6)) < 1 ? -0.14 : 0), x, y, 0.1);
    });
    ell(CXN, 12, 8, 2.6, (nx, ny) => strw[ny < 0 ? 4 : 3]);
    // 帽子の紐
    outline(base, 0.84);
  }
  function anim(f) {
    const ph = (f * TAU) / NF, th = 0.045 * Math.sin(ph);
    work.fill(0);
    const sh = Math.round(((f % NF) / NF) * 0);
    for (let y = 4; y < PIVN + 2; y++) {
      const off = Math.round(th * (PIVN - y));
      for (let x = 12; x < 152; x++) {
        const c = base[y * S + x];
        if (c) work[y * S + x + off] = c;
      }
    }
    // おなかのつや（光がゆっくり往復）
    const g = 0.5 + 0.5 * Math.sin(ph);
    tint(CXN - 36, 80, CXN + 36, 146, hex("#fffbe8"), (x, y) => {
      const c = work[y * S + x];
      if (rr(c) < 190 || gg(c) < 150) return 0;
      const off = Math.round(th * (PIVN - y));
      const d = Math.hypot((x - off - (CXN - 14 + 6 * g)) / 10, (y - (96 + 4 * g)) / 13);
      return d < 1 ? (1 - d) * 0.9 : 0;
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
return tanuki_ceramic_hi;
},
function(){
const komodaru_barrel_hi = (() => {
  // 菰樽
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
  const BCX2 = 78, LIDY = 52, RXB = 46, RYB = 14, YB = 134;
  const strw = ramp(["#5a3c14", "#8a6424", "#b88a38", "#dcb258", "#f4d888", "#fff0b8"], 6);
  const red = ramp(["#4a0810", "#841018", "#bc1c24", "#e83a34", "#ff7458", "#ffb090"], 6);
  const rope = ramp(["#4a3414", "#7a5a24", "#a88038", "#d4aa58", "#f0d488"], 5);
  const wd = ramp(["#3a200c", "#5e3818", "#865424", "#b27a38", "#d8a458", "#f2cc88"], 6);
  const hw = (y) => 42 + 8 * Math.sin(Math.PI * clamp((y - LIDY) / (YB - LIDY), 0, 1));
  const bandQ = (x, y) => { const nx = (x + 0.5 - BCX2) / 50; return y - 12 * Math.sqrt(Math.max(0, 1 - nx * nx)); };
  function body(yShift) {
    area(BCX2 - 54, LIDY - 2, BCX2 + 55, YB + RYB + 3, (x, y) => {
      const w = hw(y - yShift * 0.0);
      const dx = (x + 0.5 - BCX2) / w;
      if (Math.abs(dx) > 1 || y < LIDY) return 0;
      // 下端は楕円で丸く
      const bot = YB + RYB * Math.sqrt(1 - dx * dx);
      if (y > bot) return 0;
      const q = bandQ(x, y);
      let v = 0.56 - 0.5 * dx + 0.1 * Math.cos(dx * 2.6);
      // わら筋
      const st = hash2(x >> 1, 7), st2 = hash2(x, Math.floor(y / 5) + (x >> 2));
      v += (st - 0.5) * 0.2 + (st2 - 0.5) * 0.12;
      if (hash2(x, Math.floor(y / 3)) > 0.93) v -= 0.14;
      let rmp = strw;
      // 赤い帯（二本）
      if ((q > 82 && q < 103) || (q > 108 && q < 118)) { rmp = red; v += 0.05; }
      // 縄の帯（三か所）
      const rq = [60, 124];
      for (const r0 of rq) if (q > r0 - 4 && q < r0 + 4) {
        const tw = Math.sin((x + q * 0.0) * 0.9 + (q - r0) * 1.2);
        return shade(rope, 0.56 - 0.45 * dx + (tw > 0 ? 0.14 : -0.06) - (Math.abs(q - r0) > 3 ? 0.2 : 0), x, y, 0.1);
      }
      if (Math.abs(dx) > 0.9) v -= 0.18;
      return shade(rmp, v, x, y, 0.12);
    });
  }
  function lid() {
    ell(BCX2, LIDY, RXB + 4, RYB + 1, (nx, ny, x, y, d2) => shade(strw, 0.55 - nx * 0.25 - ny * 0.1 + (hash2(x >> 1, y >> 1) - 0.5) * 0.2, x, y, 0.1));
    ell(BCX2, LIDY - 1, RXB - 4, RYB - 3, (nx, ny, x, y, d2) => {
      const d = Math.sqrt(d2);
      const ring = d * 8 + 0.9 * fbm(nx * 2 + 2, ny * 2);
      const fr = ring - Math.floor(ring);
      let v = 0.5 + 0.22 * -ny - 0.2 * nx * 0.4 + (fr < 0.12 ? -0.1 : 0);
      if (d > 0.92) v = 0.9;
      return shade(wd, v, x, y, 0.1);
    });
  }
  function paint() {
    body(0);
    lid();
    outline(base, 0.84);
  }
  function mallet(dy, rot) {
    const cx = 100, cy = 44 + dy, cs = Math.cos(rot), sn = Math.sin(rot);
    // 柄
    cap(cx, cy, cx + 26 * Math.cos(-0.9 + rot), cy + 26 * Math.sin(-0.9 + rot), 3.4, 3, (t, s, x, y) => shade(wd, 0.55 - 0.4 * s + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.2, x, y, 0.1));
    // 頭（円筒）
    area(cx - 22, cy - 22, cx + 22, cy + 22, (x, y) => {
      const dx = x + 0.5 - cx, dy2 = y + 0.5 - cy;
      const u = dx * cs + dy2 * sn, v = -dx * sn + dy2 * cs;
      const hx = 16, hy = 9;
      if (Math.abs(v) <= hy && Math.abs(u) <= hx) {
        const s = v / hy;
        return shade(wd, 0.55 - 0.45 * s + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.16 + (u < -hx + 2 ? -0.12 : 0), x, y, 0.1);
      }
      // 打面の楕円
      const e = (u - hx) / 3.2, e2 = v / hy;
      if (u > hx - 0.5 && e * e + e2 * e2 < 1.6) return wd[1 + (hash2(x, y) > 0.7 ? 1 : 0)];
      const e3 = (u + hx) / 3.2;
      if (u < -hx + 0.5 && e3 * e3 + e2 * e2 < 1.6) return wd[2];
      return 0;
    });
  }
  function anim(f) {
    // 0..5 静止、6..11 振り上げ、12 打撃、13..16 反動、以後静止
    let dy = 0, rot = 0, hit = 0;
    if (f >= 4 && f < 12) { const t = (f - 4) / 8; dy = -Math.round(12 * Math.sin(t * Math.PI * 0.5)); rot = -0.25 * Math.sin(t * Math.PI * 0.5); }
    else if (f === 12) { dy = 2; hit = 1; }
    else if (f >= 13 && f < 20) { const t = (f - 13) / 7; dy = -Math.round(6 * Math.sin(t * Math.PI)); rot = -0.1 * Math.sin(t * Math.PI); }
    const sq = f === 12 ? 2 : f === 13 ? 1 : 0;
    if (sq) {
      work.fill(0); use(work);
      const src = base;
      for (let y = LIDY - 16; y < YB + RYB + 6; y++) {
        const ty = Math.round(LIDY - 16 + (y - (LIDY - 16)) * ((YB + RYB + 6 - (LIDY - 16) - sq) / (YB + RYB + 6 - (LIDY - 16)))) ;
        for (let x = 20; x < 144; x++) { const c = src[y * S + x]; if (c) work[(y + sq) * S + x] = c; }
      }
    }
    // 打撃時のきらめきと赤い帯の輝き
    const glow = f >= 12 && f < 17 ? 1 - (f - 12) / 5 : 0;
    if (glow > 0) tint(BCX2 - 54, LIDY, BCX2 + 55, YB + RYB + 4, hex("#ffb8a0"), (x, y) => { const c = work[y * S + x]; return rr(c) > 150 && gg(c) < 100 ? glow * 0.7 : 0; });
    if (f === 12 || f === 13) { sparkle(BCX2 + 30, LIDY - 8, f === 12 ? 4 : 2, hex("#ffffff"), hex("#fff0b8")); sparkle(BCX2 + 52, LIDY - 2, 2, hex("#fff0b8"), hex("#ffd070")); }
    mallet(dy, rot);
    outline(work, 0.84, 16, 4, 150, 100);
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
return komodaru_barrel_hi;
}
]);
