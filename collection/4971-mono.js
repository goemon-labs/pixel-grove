window.pixelBatch("4971-mono",[
function(){
const rice_bin_mono = (() => {
  const S = 156, N = 48, TAU = Math.PI * 2, Z = S / 74, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DX = x => (x + 3.5) * Z, UX = i => (i + 0.5) / Z - 3.5;
  const base = new Uint8Array(NN), fin = new Uint8Array(NN), pg = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const disc = r => { const o = [], n = Math.ceil(r); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]); return o; };
  const DISCS = [disc(0), disc(1), disc(2), disc(3)];
  // 塗り: "k"=黒 "w"=白 数値=黒の濃さ(網点) 関数=模様
  function put(i, j, p, x, y, clip) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clip && !g[n]) return;
    while (typeof p === "function") p = p(x, y, i, j);
    if (p === null) return;
    g[n] = p === "k" ? 1 : p === "w" ? 2 : p > BM[(j & 7) * 8 + (i & 7)] ? 1 : 2;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function shape(x0, y0, x1, y1, fn, clip) {
    const ia = Math.max(1, Math.floor(DX(x0)) - 1), ib = Math.min(S - 2, Math.ceil(DX(x1)) + 1);
    const ja = Math.max(1, Math.floor(DX(y0)) - 1), jb = Math.min(S - 2, Math.ceil(DX(y1)) + 1);
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      for (let i = ia; i <= ib; i++) {
        const x = UX(i), p = fn(x, y);
        if (p !== null) put(i, j, p, x, y, clip);
      }
    }
  }
  // [明るい側の濃さ, 影側の濃さ] は自動で陰影
  function ell(cx, cy, rx, ry, p, clip) {
    const ball = Array.isArray(p);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return p;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return p[0] + (p[1] - p[0]) * clamp((0.7 - lit) / 1.0, 0, 1);
    }, clip);
  }
  function rect(x, y, w, h, p, clip) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, gr = Array.isArray(p);
    shape(x0, y0, x1, y1, (px, py) => px < x0 || py < y0 || px >= x1 || py >= y1 ? null : gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (px - x0) / w + 0.6 * (py - y0) / h - 0.1, 0, 1) : p, clip);
  }
  function poly(pts, p, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const gr = Array.isArray(p);
    const ja = Math.max(1, Math.floor(DX(b))), jb = Math.min(S - 2, Math.ceil(DX(f)));
    const xs = [];
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      xs.length = 0;
      for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
        const xi = pts[k][0], yi = pts[k][1], xj = pts[m][0], yj = pts[m][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ia = Math.ceil(DX(xs[k]) - 0.5), ib = Math.floor(DX(xs[k + 1]) - 0.5);
        for (let i = ia; i <= ib; i++) {
          const x = UX(i);
          put(i, j, gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (x - a) / (e - a + 1) + 0.6 * (y - b) / (f - b + 1) - 0.1, 0, 1) : p, x, y, clip);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, p, clip) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, gr = Array.isArray(p);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      return gr ? p[0] + (p[1] - p[0]) * clamp(0.45 + (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.7, 0, 1) : p;
    }, clip);
  }
  // 画面上の太さ(px)を指定する線
  function ln(x0, y0, x1, y1, w, p, clip) { seg(x0, y0, x1, y1, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function curve(x0, y0, x1, y1, x2, y2, fn) {
    let px = x0, py = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      fn(px, py, x, y, (k - 1) / 10, t);
      px = x; py = y;
    }
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, p, clip) {
    curve(x0, y0, x1, y1, x2, y2, (a, b, c, d, s, t) => seg(a, b, c, d, r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, p, clip));
  }
  function bln(x0, y0, x1, y1, x2, y2, w, p, clip) { bez(x0, y0, x1, y1, x2, y2, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function dot(x, y, r, p, clip) { ell(x, y, r / Z, r / Z, p || "k", clip); }
  // 部品ごとに境界線を付けて重ねる
  function part(fn, line, lw) {
    const under = g, o = [bx0, by0, bx1, by1];
    const top = pool[depth++];
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const ink = line === "w" ? 2 : 1, ds = DISCS[lw === undefined ? 2 : lw];
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (!top[n] || (top[n - 1] && top[n + 1] && top[n - S] && top[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const m = n + ds[k][1] * S + ds[k][0];
        if (m >= 0 && m < NN && !top[m] && under[m]) under[m] = ink;
      }
    }
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (top[n]) { under[n] = top[n]; top[n] = 0; }
    }
    g = under; depth--;
    bx0 = Math.min(o[0], bx0); by0 = Math.min(o[1], by0); bx1 = Math.max(o[2], bx1); by1 = Math.max(o[3], by1);
  }
  // ---- 前面の粒子・光（反対色の縁取り付き） ----
  function pset(i, j, c, halo) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (!halo || !pg[n]) pg[n] = c;
  }
  function stroke(x0, y0, x1, y1, w, c) {
    c = c === "w" ? 2 : 1;
    const a = DX(x0) - 0.5, b = DX(y0) - 0.5, e = DX(x1) - 0.5, f = DX(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b))), r = w / 2;
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass ? r : r + 1.3, m = Math.ceil(rr);
      for (let k = 0; k <= n; k++) {
        const cx = a + (e - a) * k / n, cy = b + (f - b) * k / n;
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) {
          if ((ix + u - cx) * (ix + u - cx) + (iy + v - cy) * (iy + v - cy) <= rr * rr) pset(ix + u, iy + v, pass ? c : 3 - c, !pass);
        }
      }
    }
  }
  function pt(x, y, r, c) { stroke(x, y, x, y, r * 2, c || "k"); }
  function spark(x, y, r) {
    if (r < 0.5) return;
    const cx = Math.round(DX(x) - 0.5), cy = Math.round(DX(y) - 0.5), a = Math.max(2, Math.round(r * Z));
    for (let k = -a - 1; k <= a + 1; k++) for (let s = -1; s <= 1; s++) { pset(cx + k, cy + s, 1, true); pset(cx + s, cy + k, 1, true); }
    for (let k = -2; k <= 2; k++) for (let s = -2; s <= 2; s++) if (Math.abs(k) + Math.abs(s) <= 3) pset(cx + k, cy + s, 1, true);
    for (let k = -a; k <= a; k++) { pset(cx + k, cy, 2); pset(cx, cy + k, 2); }
    for (let k = -1; k <= 1; k++) for (let s = -1; s <= 1; s++) pset(cx + k, cy + s, 2);
  }
  function flush() {
    fin.set(base);
    const ds = DISCS[2];
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) {
      const n = j * S + i;
      if (!base[n] || (base[n - 1] && base[n + 1] && base[n - S] && base[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const x = i + ds[k][0], y = j + ds[k][1], m = y * S + x;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !base[m]) fin[m] = 1;
      }
    }
    for (let n = 0; n < NN; n++) {
      const v = pg[n] || fin[n];
      out[n] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const kiri = d => (x, y, i, j) => (i % 7 === 0 && (j + i) % 9 < 5) ? "k" : d;
    const rice = (x, y, i, j) => {
      const a = (i + 2 * Math.floor(j / 3)) % 5;
      return a === 0 && j % 3 === 0 ? "k" : "w";
    };
    part(() => {
      poly([[7, 14], [42, 7], [44, 29], [9, 34]], 0.5);
      poly([[10, 16], [40, 10], [41, 26], [12, 31]], 0.18);
      for (const k of [0, 6, 12]) ln(13, 19 + k * 0.8, 38, 14 + k * 0.8, 1.2);
      poly([[21, 11], [29, 9], [30, 12], [22, 14]], 0.8);
    });
    part(() => {
      poly([[5, 38], [13, 29], [45, 29], [45, 38]], 0.75);
      poly([[9, 38], [14, 32], [42, 32], [43, 38]], 0.35);
      ell(24, 37, 16, 6, rice);
      ln(10, 34, 17, 31.6, 1.2, "w");
    });
    part(() => {
      rect(5, 39, 41, 21, kiri(0.1));
      rect(5, 39, 41, 2, "w");
      rect(42, 41, 4, 19, 0.55);
      ln(5, 41.2, 45, 41.2, 1.6);
      for (const x of [8, 40]) { rect(x, 43, 2, 2, "k"); rect(x, 55, 2, 2, "k"); }
    });
    part(() => { rect(7, 60, 7, 3, 0.65); rect(37, 60, 7, 3, 0.65); });
    const s = Math.sin(ph), mx = 48 + Math.round(4 * s), my = 29 - Math.round(3 * Math.cos(ph));
    const pour = f >= 8 && f < 36;
    const tilt = pour ? Math.round(3 * Math.sin((f - 8) / 28 * Math.PI)) : 0;
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx - 2, my - 7], [mx + 11, my - 5 - tilt], [mx + 4, my - 1]], 0.8);
      ell(mx + 1, my - 5, 7, 3.6, rice);
    });
    part(() => {
      poly([[mx - 9, my - 3 + tilt], [mx + 4, my - 1], [mx + 4, my + 10], [mx - 9, my + 8 + tilt]], 0.2);
      poly([[mx + 4, my - 1], [mx + 11, my - 5 - tilt], [mx + 11, my + 5 - tilt], [mx + 4, my + 10]], 0.62);
      ln(mx - 9, my - 3 + tilt, mx + 3.4, my - 1, 2, "w");
      ln(mx + 4, my - 1, mx + 4, my + 9.6, 1.6);
      for (const [a, b, c, d] of [[-7, 1 + tilt, -5, 6], [2, 1, 0, 7]]) ln(mx + a, my + b, mx + c, my + d, 1.2);
    }, "k", 3);
    if (pour) for (let k = 0; k < 22; k++) {
      const t = ((f * 2 + k * 3) % 22) / 22;
      const x = mx - 9 - 5 * t + (k % 3) - 1, y = my - 1 + tilt + t * t * (37 - my);
      stroke(x, y, x + 0.4, y + 0.6, 2.2, "w");
    }
    part(() => ell(56, 61, 8, 3, rice));
    for (let k = 0; k < 4; k++) { pt(51 + k * 3.4, 57.4 - (k % 2), 1.1, "w"); }
    if (f % 24 < 6) spark(18, 35, f % 24 < 2 || f % 24 > 3 ? 1.2 : 2.2);
  }

  return function(frame = 0) {
    base.fill(0); pg.fill(0);
    g = base; depth = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rice_bin_mono;
},
function(){
const durability_break_mono = (() => {
  const S = 156, N = 48, TAU = Math.PI * 2, Z = S / 74, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DX = x => (x + 3.5) * Z, UX = i => (i + 0.5) / Z - 3.5;
  const base = new Uint8Array(NN), fin = new Uint8Array(NN), pg = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const disc = r => { const o = [], n = Math.ceil(r); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]); return o; };
  const DISCS = [disc(0), disc(1), disc(2), disc(3)];
  // 塗り: "k"=黒 "w"=白 数値=黒の濃さ(網点) 関数=模様
  function put(i, j, p, x, y, clip) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clip && !g[n]) return;
    while (typeof p === "function") p = p(x, y, i, j);
    if (p === null) return;
    g[n] = p === "k" ? 1 : p === "w" ? 2 : p > BM[(j & 7) * 8 + (i & 7)] ? 1 : 2;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function shape(x0, y0, x1, y1, fn, clip) {
    const ia = Math.max(1, Math.floor(DX(x0)) - 1), ib = Math.min(S - 2, Math.ceil(DX(x1)) + 1);
    const ja = Math.max(1, Math.floor(DX(y0)) - 1), jb = Math.min(S - 2, Math.ceil(DX(y1)) + 1);
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      for (let i = ia; i <= ib; i++) {
        const x = UX(i), p = fn(x, y);
        if (p !== null) put(i, j, p, x, y, clip);
      }
    }
  }
  // [明るい側の濃さ, 影側の濃さ] は自動で陰影
  function ell(cx, cy, rx, ry, p, clip) {
    const ball = Array.isArray(p);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return p;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return p[0] + (p[1] - p[0]) * clamp((0.7 - lit) / 1.0, 0, 1);
    }, clip);
  }
  function rect(x, y, w, h, p, clip) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, gr = Array.isArray(p);
    shape(x0, y0, x1, y1, (px, py) => px < x0 || py < y0 || px >= x1 || py >= y1 ? null : gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (px - x0) / w + 0.6 * (py - y0) / h - 0.1, 0, 1) : p, clip);
  }
  function poly(pts, p, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const gr = Array.isArray(p);
    const ja = Math.max(1, Math.floor(DX(b))), jb = Math.min(S - 2, Math.ceil(DX(f)));
    const xs = [];
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      xs.length = 0;
      for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
        const xi = pts[k][0], yi = pts[k][1], xj = pts[m][0], yj = pts[m][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ia = Math.ceil(DX(xs[k]) - 0.5), ib = Math.floor(DX(xs[k + 1]) - 0.5);
        for (let i = ia; i <= ib; i++) {
          const x = UX(i);
          put(i, j, gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (x - a) / (e - a + 1) + 0.6 * (y - b) / (f - b + 1) - 0.1, 0, 1) : p, x, y, clip);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, p, clip) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, gr = Array.isArray(p);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      return gr ? p[0] + (p[1] - p[0]) * clamp(0.45 + (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.7, 0, 1) : p;
    }, clip);
  }
  // 画面上の太さ(px)を指定する線
  function ln(x0, y0, x1, y1, w, p, clip) { seg(x0, y0, x1, y1, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function curve(x0, y0, x1, y1, x2, y2, fn) {
    let px = x0, py = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      fn(px, py, x, y, (k - 1) / 10, t);
      px = x; py = y;
    }
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, p, clip) {
    curve(x0, y0, x1, y1, x2, y2, (a, b, c, d, s, t) => seg(a, b, c, d, r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, p, clip));
  }
  function bln(x0, y0, x1, y1, x2, y2, w, p, clip) { bez(x0, y0, x1, y1, x2, y2, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function dot(x, y, r, p, clip) { ell(x, y, r / Z, r / Z, p || "k", clip); }
  // 部品ごとに境界線を付けて重ねる
  function part(fn, line, lw) {
    const under = g, o = [bx0, by0, bx1, by1];
    const top = pool[depth++];
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const ink = line === "w" ? 2 : 1, ds = DISCS[lw === undefined ? 2 : lw];
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (!top[n] || (top[n - 1] && top[n + 1] && top[n - S] && top[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const m = n + ds[k][1] * S + ds[k][0];
        if (m >= 0 && m < NN && !top[m] && under[m]) under[m] = ink;
      }
    }
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (top[n]) { under[n] = top[n]; top[n] = 0; }
    }
    g = under; depth--;
    bx0 = Math.min(o[0], bx0); by0 = Math.min(o[1], by0); bx1 = Math.max(o[2], bx1); by1 = Math.max(o[3], by1);
  }
  // ---- 前面の粒子・光（反対色の縁取り付き） ----
  function pset(i, j, c, halo) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (!halo || !pg[n]) pg[n] = c;
  }
  function stroke(x0, y0, x1, y1, w, c) {
    c = c === "w" ? 2 : 1;
    const a = DX(x0) - 0.5, b = DX(y0) - 0.5, e = DX(x1) - 0.5, f = DX(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b))), r = w / 2;
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass ? r : r + 1.3, m = Math.ceil(rr);
      for (let k = 0; k <= n; k++) {
        const cx = a + (e - a) * k / n, cy = b + (f - b) * k / n;
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) {
          if ((ix + u - cx) * (ix + u - cx) + (iy + v - cy) * (iy + v - cy) <= rr * rr) pset(ix + u, iy + v, pass ? c : 3 - c, !pass);
        }
      }
    }
  }
  function pt(x, y, r, c) { stroke(x, y, x, y, r * 2, c || "k"); }
  function spark(x, y, r) {
    if (r < 0.5) return;
    const cx = Math.round(DX(x) - 0.5), cy = Math.round(DX(y) - 0.5), a = Math.max(2, Math.round(r * Z));
    for (let k = -a - 1; k <= a + 1; k++) for (let s = -1; s <= 1; s++) { pset(cx + k, cy + s, 1, true); pset(cx + s, cy + k, 1, true); }
    for (let k = -2; k <= 2; k++) for (let s = -2; s <= 2; s++) if (Math.abs(k) + Math.abs(s) <= 3) pset(cx + k, cy + s, 1, true);
    for (let k = -a; k <= a; k++) { pset(cx + k, cy, 2); pset(cx, cy + k, 2); }
    for (let k = -1; k <= 1; k++) for (let s = -1; s <= 1; s++) pset(cx + k, cy + s, 2);
  }
  function flush() {
    fin.set(base);
    const ds = DISCS[2];
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) {
      const n = j * S + i;
      if (!base[n] || (base[n - 1] && base[n + 1] && base[n - S] && base[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const x = i + ds[k][0], y = j + ds[k][1], m = y * S + x;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !base[m]) fin[m] = 1;
      }
    }
    for (let n = 0; n < NN; n++) {
      const v = pg[n] || fin[n];
      out[n] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const on = f % 12 < 6 && f >= 16;
    const grow = clamp(f / 24, 0, 1);
    const shake = f >= 16 && f < 24 ? (f % 2 ? 1 : -1) : 0;
    const ox = 34 + shake;
    part(() => {
      rect(ox - 28, 9, 57, 50, 0.4);
      rect(ox - 28, 9, 57, 2, "w"); rect(ox - 28, 9, 2, 50, 0.1);
      rect(ox - 28, 57, 57, 2, 0.85); rect(ox + 27, 11, 2, 48, 0.7);
    });
    part(() => rect(ox - 23, 14, 47, 40, (x, y, i, j) => on ? ((i + j) % 6 < 3 ? "k" : "w") : ((i % 4 === 0 && j % 4 === 0) ? "w" : 0.86)));
    for (const [x, y] of [[-26, 11], [25, 11], [-26, 55], [25, 55]]) { ell(ox + x + 0.5, y + 0.5, 1.6, 1.6, "k"); dot(ox + x + 0.2, y + 0.2, 1, "w"); }
    part(() => {
      seg(ox - 16, 47, ox - 9, 40, 1.8, 1.8, 0.35);
      ell(ox - 17, 48, 2.7, 2.7, [0, 0.55]);
    }, "w", 2);
    part(() => {
      poly([[ox - 11, 39], [ox + 14, 14], [ox + 21, 16], [ox + 19, 21], [ox - 6, 45]], "w");
      poly([[ox - 8, 42], [ox + 19, 16], [ox + 19, 21], [ox - 6, 45]], 0.3);
      ln(ox - 8, 42, ox + 19, 16, 1.2);
    }, "k", 3);
    part(() => seg(ox - 14, 35, ox - 3, 47, 2, 2, [0, 0.5]), "w", 2);
    part(() => {
      poly([[ox - 5, 28], [ox + 20, 28], [ox + 20, 39], [ox + 15, 47], [ox + 7.5, 53], [ox, 47], [ox - 5, 39]], [0, 0.45]);
      poly([[ox - 2, 31], [ox + 17, 31], [ox + 17, 39], [ox + 13, 45], [ox + 7.5, 49], [ox + 2, 45], [ox - 2, 39]], "k");
      poly([[ox - 1, 32], [ox + 16, 32], [ox + 16, 39], [ox + 12.4, 44], [ox + 7.5, 47.8], [ox + 2.6, 44], [ox - 1, 39]], 0.68);
      rect(ox + 5.4, 33, 5.2, 14, "k"); rect(ox + 1, 36.4, 14, 5.2, "k");
      rect(ox + 6, 33, 4, 13, "w"); rect(ox + 1, 37, 14, 4, "w");
    }, "k", 3);
    function crack(pts, amt, w) {
      let total = (pts.length - 1) * amt;
      for (let k = 0; k < pts.length - 1 && total > 0; k++, total--) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], u = Math.min(1, total);
        const ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
        stroke(ox + x0, y0, ox + ex, ey, w, "k");
      }
    }
    crack([[2, 10], [-2, 19], [4, 25], [-1, 34], [5, 40], [1, 49], [4, 58]], 0.35 + grow * 0.65, 3);
    crack([[-1, 34], [-10, 29], [-14, 32], [-23, 27]], clamp(grow * 1.6 - 0.4, 0, 1), 2);
    crack([[4, 25], [12, 22], [15, 26], [25, 23]], clamp(grow * 1.6 - 0.6, 0, 1), 2);
    if (on) {
      for (const [a, b, c, d] of [[-27.4, 9.6, 27.4, 9.6], [-27.4, 57.4, 27.4, 57.4], [-27.4, 9.6, -27.4, 57.4], [27.4, 9.6, 27.4, 57.4]]) ln(ox + a, b, ox + c, d, 3, "w");
    }
    part(() => poly([[ox - 16, 10], [ox - 7, 26], [ox - 25, 26]], on ? "w" : 0.3), "k", 3);
    poly([[ox - 17.2, 15], [ox - 14.8, 15], [ox - 15.4, 21], [ox - 16.6, 21]], "k");
    ell(ox - 16, 23.2, 1.3, 1.3, "k");
    if (f >= 18) {
      const t = f - 18;
      for (const [x, y, vx, d, c] of [[-20, 50, -0.2, 0, 0.15], [-6, 55, -0.1, 5, 0.45], [14, 55, 0.2, 2, 0.15], [24, 45, 0.25, 8, 0.65]]) {
        const u = t - d;
        if (u < 0) continue;
        const py = y + 0.08 * u * u, px = ox + x + vx * u;
        if (py > 61) continue;
        part(() => poly([[px - 2.5, py - 1], [px + 1, py - 3], [px + 3, py + 1], [px - 1, py + 3]], c), "k", 3);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0); pg.fill(0);
    g = base; depth = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return durability_break_mono;
},
function(){
const feather_star_mono = (() => {
  const S = 156, N = 48, TAU = Math.PI * 2, Z = S / 74, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DX = x => (x + 3.5) * Z, UX = i => (i + 0.5) / Z - 3.5;
  const base = new Uint8Array(NN), fin = new Uint8Array(NN), pg = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const disc = r => { const o = [], n = Math.ceil(r); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]); return o; };
  const DISCS = [disc(0), disc(1), disc(2), disc(3)];
  // 塗り: "k"=黒 "w"=白 数値=黒の濃さ(網点) 関数=模様
  function put(i, j, p, x, y, clip) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clip && !g[n]) return;
    while (typeof p === "function") p = p(x, y, i, j);
    if (p === null) return;
    g[n] = p === "k" ? 1 : p === "w" ? 2 : p > BM[(j & 7) * 8 + (i & 7)] ? 1 : 2;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function shape(x0, y0, x1, y1, fn, clip) {
    const ia = Math.max(1, Math.floor(DX(x0)) - 1), ib = Math.min(S - 2, Math.ceil(DX(x1)) + 1);
    const ja = Math.max(1, Math.floor(DX(y0)) - 1), jb = Math.min(S - 2, Math.ceil(DX(y1)) + 1);
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      for (let i = ia; i <= ib; i++) {
        const x = UX(i), p = fn(x, y);
        if (p !== null) put(i, j, p, x, y, clip);
      }
    }
  }
  // [明るい側の濃さ, 影側の濃さ] は自動で陰影
  function ell(cx, cy, rx, ry, p, clip) {
    const ball = Array.isArray(p);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return p;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return p[0] + (p[1] - p[0]) * clamp((0.7 - lit) / 1.0, 0, 1);
    }, clip);
  }
  function rect(x, y, w, h, p, clip) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, gr = Array.isArray(p);
    shape(x0, y0, x1, y1, (px, py) => px < x0 || py < y0 || px >= x1 || py >= y1 ? null : gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (px - x0) / w + 0.6 * (py - y0) / h - 0.1, 0, 1) : p, clip);
  }
  function poly(pts, p, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const gr = Array.isArray(p);
    const ja = Math.max(1, Math.floor(DX(b))), jb = Math.min(S - 2, Math.ceil(DX(f)));
    const xs = [];
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      xs.length = 0;
      for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
        const xi = pts[k][0], yi = pts[k][1], xj = pts[m][0], yj = pts[m][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ia = Math.ceil(DX(xs[k]) - 0.5), ib = Math.floor(DX(xs[k + 1]) - 0.5);
        for (let i = ia; i <= ib; i++) {
          const x = UX(i);
          put(i, j, gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (x - a) / (e - a + 1) + 0.6 * (y - b) / (f - b + 1) - 0.1, 0, 1) : p, x, y, clip);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, p, clip) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, gr = Array.isArray(p);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      return gr ? p[0] + (p[1] - p[0]) * clamp(0.45 + (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.7, 0, 1) : p;
    }, clip);
  }
  // 画面上の太さ(px)を指定する線
  function ln(x0, y0, x1, y1, w, p, clip) { seg(x0, y0, x1, y1, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function curve(x0, y0, x1, y1, x2, y2, fn) {
    let px = x0, py = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      fn(px, py, x, y, (k - 1) / 10, t);
      px = x; py = y;
    }
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, p, clip) {
    curve(x0, y0, x1, y1, x2, y2, (a, b, c, d, s, t) => seg(a, b, c, d, r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, p, clip));
  }
  function bln(x0, y0, x1, y1, x2, y2, w, p, clip) { bez(x0, y0, x1, y1, x2, y2, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function dot(x, y, r, p, clip) { ell(x, y, r / Z, r / Z, p || "k", clip); }
  // 部品ごとに境界線を付けて重ねる
  function part(fn, line, lw) {
    const under = g, o = [bx0, by0, bx1, by1];
    const top = pool[depth++];
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const ink = line === "w" ? 2 : 1, ds = DISCS[lw === undefined ? 2 : lw];
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (!top[n] || (top[n - 1] && top[n + 1] && top[n - S] && top[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const m = n + ds[k][1] * S + ds[k][0];
        if (m >= 0 && m < NN && !top[m] && under[m]) under[m] = ink;
      }
    }
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (top[n]) { under[n] = top[n]; top[n] = 0; }
    }
    g = under; depth--;
    bx0 = Math.min(o[0], bx0); by0 = Math.min(o[1], by0); bx1 = Math.max(o[2], bx1); by1 = Math.max(o[3], by1);
  }
  // ---- 前面の粒子・光（反対色の縁取り付き） ----
  function pset(i, j, c, halo) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (!halo || !pg[n]) pg[n] = c;
  }
  function stroke(x0, y0, x1, y1, w, c) {
    c = c === "w" ? 2 : 1;
    const a = DX(x0) - 0.5, b = DX(y0) - 0.5, e = DX(x1) - 0.5, f = DX(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b))), r = w / 2;
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass ? r : r + 1.3, m = Math.ceil(rr);
      for (let k = 0; k <= n; k++) {
        const cx = a + (e - a) * k / n, cy = b + (f - b) * k / n;
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) {
          if ((ix + u - cx) * (ix + u - cx) + (iy + v - cy) * (iy + v - cy) <= rr * rr) pset(ix + u, iy + v, pass ? c : 3 - c, !pass);
        }
      }
    }
  }
  function pt(x, y, r, c) { stroke(x, y, x, y, r * 2, c || "k"); }
  function spark(x, y, r) {
    if (r < 0.5) return;
    const cx = Math.round(DX(x) - 0.5), cy = Math.round(DX(y) - 0.5), a = Math.max(2, Math.round(r * Z));
    for (let k = -a - 1; k <= a + 1; k++) for (let s = -1; s <= 1; s++) { pset(cx + k, cy + s, 1, true); pset(cx + s, cy + k, 1, true); }
    for (let k = -2; k <= 2; k++) for (let s = -2; s <= 2; s++) if (Math.abs(k) + Math.abs(s) <= 3) pset(cx + k, cy + s, 1, true);
    for (let k = -a; k <= a; k++) { pset(cx + k, cy, 2); pset(cx, cy + k, 2); }
    for (let k = -1; k <= 1; k++) for (let s = -1; s <= 1; s++) pset(cx + k, cy + s, 2);
  }
  function flush() {
    fin.set(base);
    const ds = DISCS[2];
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) {
      const n = j * S + i;
      if (!base[n] || (base[n - 1] && base[n + 1] && base[n - S] && base[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const x = i + ds[k][0], y = j + ds[k][1], m = y * S + x;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !base[m]) fin[m] = 1;
      }
    }
    for (let n = 0; n < NN; n++) {
      const v = pg[n] || fin[n];
      out[n] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const cx = 34, cy = 38;
    part(() => ell(34, 58, 15, 6, [0.6, 1]));
    part(() => { ell(27, 58, 6, 4, [0.15, 0.75]); ell(42, 59, 5, 3.5, [0.15, 0.75]); });
    for (const s of [-1, 1]) for (const k of [0, 1]) part(() => bez(cx, cy + 5, cx + s * (10 + k * 6), cy + 8 + k * 3, cx + s * (5 + k * 7), 56 - k, 1.7, 0.8, 0.4), "k", 1);
    function arm(a, len, i, dark) {
      const wave = Math.sin(ph * 2 + (i % 2 ? Math.PI : 0) + i * 0.25) * 0.28;
      const mx = cx + Math.cos(a - wave) * len * 0.6, my = cy + Math.sin(a - wave) * len * 0.6;
      const tx = cx + Math.cos(a + wave) * len, ty = cy + Math.sin(a + wave) * len;
      part(() => {
        for (let k = 2; k <= 9; k++) {
          const t = k / 10, u = 1 - t;
          const x = u * u * cx + 2 * u * t * mx + t * t * tx, y = u * u * cy + 2 * u * t * my + t * t * ty;
          const dx = u * (mx - cx) + t * (tx - mx), dy = u * (my - cy) + t * (ty - my), d = Math.hypot(dx, dy) || 1;
          const nx = -dy / d, ny = dx / d, fx = dx / d, fy = dy / d, L = 6.2 * (1 - t * 0.55);
          for (const s of [-1, 1]) seg(x, y, x + (nx * s + fx * 0.7) * L, y + (ny * s + fy * 0.7) * L, 1, 0.5, dark ? 0.88 : "w");
        }
        bez(cx, cy, mx, my, tx, ty, 1.9, 0.9, dark ? "w" : "k");
      }, "k", 2);
    }
    const A = [-3.34, -2.8, -2.25, -1.8, -1.34, -0.89, -0.34, 0.2];
    [1, 3, 4, 6].forEach(i => arm(A[i], i === 3 || i === 4 ? 27 : 26, i, true));
    [0, 2, 5, 7].forEach(i => arm(A[i], i === 0 || i === 7 ? 25 : 28, i, false));
    part(() => ell(cx, cy + 2, 7, 6, [0.1, 0.75]), "k", 3);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; const x = cx + 3.8 * Math.cos(a), y = cy + 2 + 3.2 * Math.sin(a); ell(x, y, 1.1, 1.1, "k"); dot(x, y, 0.9, "w"); }
    ell(cx, cy + 2, 1.6, 1.5, "k");
    for (const [x, p] of [[8, 0], [60, 20], [53, 36]]) {
      const y = 58 - ((f + p) % 48) * 1.1;
      const bx = x + Math.round(Math.sin(ph * 3 + p));
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10, b = (k + 1) * TAU / 10; stroke(bx + 2 * Math.cos(a), y + 2 * Math.sin(a), bx + 2 * Math.cos(b), y + 2 * Math.sin(b), 1.6, "k"); }
    }
  }

  return function(frame = 0) {
    base.fill(0); pg.fill(0);
    g = base; depth = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return feather_star_mono;
},
function(){
const jormungandr_mono = (() => {
  const S = 156, N = 48, TAU = Math.PI * 2, Z = S / 74, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DX = x => (x + 3.5) * Z, UX = i => (i + 0.5) / Z - 3.5;
  const base = new Uint8Array(NN), fin = new Uint8Array(NN), pg = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const disc = r => { const o = [], n = Math.ceil(r); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]); return o; };
  const DISCS = [disc(0), disc(1), disc(2), disc(3)];
  // 塗り: "k"=黒 "w"=白 数値=黒の濃さ(網点) 関数=模様
  function put(i, j, p, x, y, clip) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clip && !g[n]) return;
    while (typeof p === "function") p = p(x, y, i, j);
    if (p === null) return;
    g[n] = p === "k" ? 1 : p === "w" ? 2 : p > BM[(j & 7) * 8 + (i & 7)] ? 1 : 2;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function shape(x0, y0, x1, y1, fn, clip) {
    const ia = Math.max(1, Math.floor(DX(x0)) - 1), ib = Math.min(S - 2, Math.ceil(DX(x1)) + 1);
    const ja = Math.max(1, Math.floor(DX(y0)) - 1), jb = Math.min(S - 2, Math.ceil(DX(y1)) + 1);
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      for (let i = ia; i <= ib; i++) {
        const x = UX(i), p = fn(x, y);
        if (p !== null) put(i, j, p, x, y, clip);
      }
    }
  }
  // [明るい側の濃さ, 影側の濃さ] は自動で陰影
  function ell(cx, cy, rx, ry, p, clip) {
    const ball = Array.isArray(p);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return p;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return p[0] + (p[1] - p[0]) * clamp((0.7 - lit) / 1.0, 0, 1);
    }, clip);
  }
  function rect(x, y, w, h, p, clip) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, gr = Array.isArray(p);
    shape(x0, y0, x1, y1, (px, py) => px < x0 || py < y0 || px >= x1 || py >= y1 ? null : gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (px - x0) / w + 0.6 * (py - y0) / h - 0.1, 0, 1) : p, clip);
  }
  function poly(pts, p, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const gr = Array.isArray(p);
    const ja = Math.max(1, Math.floor(DX(b))), jb = Math.min(S - 2, Math.ceil(DX(f)));
    const xs = [];
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      xs.length = 0;
      for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
        const xi = pts[k][0], yi = pts[k][1], xj = pts[m][0], yj = pts[m][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ia = Math.ceil(DX(xs[k]) - 0.5), ib = Math.floor(DX(xs[k + 1]) - 0.5);
        for (let i = ia; i <= ib; i++) {
          const x = UX(i);
          put(i, j, gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (x - a) / (e - a + 1) + 0.6 * (y - b) / (f - b + 1) - 0.1, 0, 1) : p, x, y, clip);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, p, clip) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, gr = Array.isArray(p);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      return gr ? p[0] + (p[1] - p[0]) * clamp(0.45 + (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.7, 0, 1) : p;
    }, clip);
  }
  // 画面上の太さ(px)を指定する線
  function ln(x0, y0, x1, y1, w, p, clip) { seg(x0, y0, x1, y1, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function curve(x0, y0, x1, y1, x2, y2, fn) {
    let px = x0, py = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      fn(px, py, x, y, (k - 1) / 10, t);
      px = x; py = y;
    }
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, p, clip) {
    curve(x0, y0, x1, y1, x2, y2, (a, b, c, d, s, t) => seg(a, b, c, d, r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, p, clip));
  }
  function bln(x0, y0, x1, y1, x2, y2, w, p, clip) { bez(x0, y0, x1, y1, x2, y2, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function dot(x, y, r, p, clip) { ell(x, y, r / Z, r / Z, p || "k", clip); }
  // 部品ごとに境界線を付けて重ねる
  function part(fn, line, lw) {
    const under = g, o = [bx0, by0, bx1, by1];
    const top = pool[depth++];
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const ink = line === "w" ? 2 : 1, ds = DISCS[lw === undefined ? 2 : lw];
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (!top[n] || (top[n - 1] && top[n + 1] && top[n - S] && top[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const m = n + ds[k][1] * S + ds[k][0];
        if (m >= 0 && m < NN && !top[m] && under[m]) under[m] = ink;
      }
    }
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (top[n]) { under[n] = top[n]; top[n] = 0; }
    }
    g = under; depth--;
    bx0 = Math.min(o[0], bx0); by0 = Math.min(o[1], by0); bx1 = Math.max(o[2], bx1); by1 = Math.max(o[3], by1);
  }
  // ---- 前面の粒子・光（反対色の縁取り付き） ----
  function pset(i, j, c, halo) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (!halo || !pg[n]) pg[n] = c;
  }
  function stroke(x0, y0, x1, y1, w, c) {
    c = c === "w" ? 2 : 1;
    const a = DX(x0) - 0.5, b = DX(y0) - 0.5, e = DX(x1) - 0.5, f = DX(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b))), r = w / 2;
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass ? r : r + 1.3, m = Math.ceil(rr);
      for (let k = 0; k <= n; k++) {
        const cx = a + (e - a) * k / n, cy = b + (f - b) * k / n;
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) {
          if ((ix + u - cx) * (ix + u - cx) + (iy + v - cy) * (iy + v - cy) <= rr * rr) pset(ix + u, iy + v, pass ? c : 3 - c, !pass);
        }
      }
    }
  }
  function pt(x, y, r, c) { stroke(x, y, x, y, r * 2, c || "k"); }
  function spark(x, y, r) {
    if (r < 0.5) return;
    const cx = Math.round(DX(x) - 0.5), cy = Math.round(DX(y) - 0.5), a = Math.max(2, Math.round(r * Z));
    for (let k = -a - 1; k <= a + 1; k++) for (let s = -1; s <= 1; s++) { pset(cx + k, cy + s, 1, true); pset(cx + s, cy + k, 1, true); }
    for (let k = -2; k <= 2; k++) for (let s = -2; s <= 2; s++) if (Math.abs(k) + Math.abs(s) <= 3) pset(cx + k, cy + s, 1, true);
    for (let k = -a; k <= a; k++) { pset(cx + k, cy, 2); pset(cx, cy + k, 2); }
    for (let k = -1; k <= 1; k++) for (let s = -1; s <= 1; s++) pset(cx + k, cy + s, 2);
  }
  function flush() {
    fin.set(base);
    const ds = DISCS[2];
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) {
      const n = j * S + i;
      if (!base[n] || (base[n - 1] && base[n + 1] && base[n - S] && base[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const x = i + ds[k][0], y = j + ds[k][1], m = y * S + x;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !base[m]) fin[m] = 1;
      }
    }
    for (let n = 0; n < NN; n++) {
      const v = pg[n] || fin[n];
      out[n] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sway = Math.round(2 * Math.sin(ph));
    function swell(y, amp, shift, tone, gap) {
      part(() => {
        const p = [];
        for (let x = 6; x <= 62; x += 2) p.push([x, y + amp * Math.sin(x * 0.28 + shift)]);
        p.push([62, 57], [58, 61], [10, 61], [6, 57]);
        poly(p, (px, py) => Math.abs((py - y - amp * Math.sin(px * 0.28 + shift) + 40) % gap - gap / 2) < 0.4 ? "w" : tone);
        for (let x = 7; x <= 59; x += 2) {
          const yy = v => y + amp * Math.sin(v * 0.28 + shift);
          ln(x, yy(x) + 1, x + 2, yy(x + 2) + 1, Math.sin(x * 0.28 + shift) < -0.6 ? 4.6 : 2.4, "w", true);
        }
      });
    }
    swell(46, 3, -ph * 2, 0.72, 4.5);
    const scales = [];
    function body(x0, y0, x1, y1, x2, y2, r0, r1) {
      part(() => {
        let px = x0, py = y0;
        for (let k = 1; k <= 6; k++) {
          const t = k / 6, u = 1 - t;
          const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
          seg(px, py, x, y, r0 + (r1 - r0) * (k - 1) / 6, r0 + (r1 - r0) * t, [0.35, 0.95]);
          px = x; py = y;
        }
      }, "k", 3);
      for (let k = 1; k < 8; k++) {
        const t = k / 8, u = 1 - t;
        scales.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2, r0 + (r1 - r0) * t]);
      }
    }
    body(55, 52, 63, 30, 55 - sway, 24, 4, 1);
    body(38, 56, 50, 21, 60, 54, 6, 4.5);
    body(14, 55, 24, 34, 40, 55, 7.5, 6.5);
    body(15, 55, 5, 44, 14 + sway, 32, 7.5, 7);
    body(14 + sway, 32, 26 + sway, 24, 27 + sway, 16, 7, 6);
    scales.forEach(([x, y, r], i) => {
      const lit = (i - Math.floor(f * 35 / 48) + 70) % 12 < 2;
      if (r < 2.5) return;
      const yy = y - r * 0.3;
      bln(x - 2, yy - 0.6, x, yy + 2, x + 2, yy - 0.6, lit ? 2.8 : 1.3, "w");
      if (lit) dot(x, yy - 1, 1.8, "w");
    });
    bez(19 + sway, 34, 30 + sway, 28, 31 + sway, 20, 2, 1.7, "w", true);
    for (let k = 0; k < 5; k++) ln(20 + sway + k * 2.6, 34.4 - k * 3, 23.4 + sway + k * 2.6, 34.4 - k * 3, 1.4, "k", true);
    const hx = 30 + sway * 1.5, hy = 15 + Math.round(Math.sin(ph * 2));
    const open = f >= 12 && f < 36 ? 3 : 1;
    part(() => {
      poly([[hx - 4, hy - 4], [hx - 19, hy - 9], [hx - 12, hy - 2], [hx - 20, hy + 3], [hx - 5, hy + 5]], 0.3);
      ln(hx - 16, hy - 7.6, hx - 6, hy - 1, 1.6); ln(hx - 17, hy + 2, hx - 6, hy + 1, 1.6);
    });
    part(() => poly([[hx, hy + 4], [hx + 17, hy + 5 + open], [hx + 15, hy + 8 + open], [hx + 1, hy + 10]], 0.45));
    if (open > 1) rect(hx + 4, hy + 4, 11, open + 1, "k");
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 3, hy - 8], [hx + 7, hy - 7], [hx + 19, hy - 1], [hx + 19, hy + 3], [hx + 7, hy + 5], [hx - 4, hy + 6]], [0.2, 0.75]);
      ln(hx - 2, hy - 6, hx + 6, hy - 6, 1.8, "w");
    }, "k", 3);
    part(() => seg(hx - 1, hy - 7, hx - 8, hy - 11, 2, 0.5, "w"));
    part(() => ell(hx + 4, hy - 2, 3.4, 2.8, "w"));
    ell(hx + 4.4, hy - 2, 0.9, 2.3, "k");
    ln(hx, hy - 6, hx + 8.6, hy - 3.8, 3);
    dot(hx + 16, hy - 1, 2);
    for (const x of [8, 14]) poly([[hx + x - 1.4, hy + 4.4], [hx + x + 1.4, hy + 4.6], [hx + x, hy + 7.2]], "w");
    if (open > 1) {
      const t = f % 8 < 4 ? 1 : 0;
      stroke(hx + 15, hy + 5.6, hx + 22, hy + 6.4 + t, 2, "k");
      stroke(hx + 22, hy + 6.4 + t, hx + 23.4, hy + 5 + t, 1.6, "k");
      stroke(hx + 22, hy + 6.4 + t, hx + 23.4, hy + 8 + t, 1.6, "k");
    }
    swell(54, 2.6, ph * 2, 0.45, 3.6);
    for (const [x, p] of [[16, 0], [33, 16], [52, 32]]) {
      const t = (f + p) % 24;
      if (t < 14) for (let k = -3; k <= 3; k++) {
        const px = x + k * (0.8 + t * 0.2), py = 53 - t * (1.6 - Math.abs(k) * 0.2) + t * t * 0.09;
        if (py < 62) pt(px, py, t < 8 ? 1.5 : 1, "w");
      }
    }
  }

  return function(frame = 0) {
    base.fill(0); pg.fill(0);
    g = base; depth = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return jormungandr_mono;
},
function(){
const baby_rompers_mono = (() => {
  const S = 156, N = 48, TAU = Math.PI * 2, Z = S / 74, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DX = x => (x + 3.5) * Z, UX = i => (i + 0.5) / Z - 3.5;
  const base = new Uint8Array(NN), fin = new Uint8Array(NN), pg = new Uint8Array(NN);
  const pool = [new Uint8Array(NN), new Uint8Array(NN)];
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const disc = r => { const o = [], n = Math.ceil(r); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]); return o; };
  const DISCS = [disc(0), disc(1), disc(2), disc(3)];
  // 塗り: "k"=黒 "w"=白 数値=黒の濃さ(網点) 関数=模様
  function put(i, j, p, x, y, clip) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (clip && !g[n]) return;
    while (typeof p === "function") p = p(x, y, i, j);
    if (p === null) return;
    g[n] = p === "k" ? 1 : p === "w" ? 2 : p > BM[(j & 7) * 8 + (i & 7)] ? 1 : 2;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function shape(x0, y0, x1, y1, fn, clip) {
    const ia = Math.max(1, Math.floor(DX(x0)) - 1), ib = Math.min(S - 2, Math.ceil(DX(x1)) + 1);
    const ja = Math.max(1, Math.floor(DX(y0)) - 1), jb = Math.min(S - 2, Math.ceil(DX(y1)) + 1);
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      for (let i = ia; i <= ib; i++) {
        const x = UX(i), p = fn(x, y);
        if (p !== null) put(i, j, p, x, y, clip);
      }
    }
  }
  // [明るい側の濃さ, 影側の濃さ] は自動で陰影
  function ell(cx, cy, rx, ry, p, clip) {
    const ball = Array.isArray(p);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return p;
      const lit = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return p[0] + (p[1] - p[0]) * clamp((0.7 - lit) / 1.0, 0, 1);
    }, clip);
  }
  function rect(x, y, w, h, p, clip) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, gr = Array.isArray(p);
    shape(x0, y0, x1, y1, (px, py) => px < x0 || py < y0 || px >= x1 || py >= y1 ? null : gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (px - x0) / w + 0.6 * (py - y0) / h - 0.1, 0, 1) : p, clip);
  }
  function poly(pts, p, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const gr = Array.isArray(p);
    const ja = Math.max(1, Math.floor(DX(b))), jb = Math.min(S - 2, Math.ceil(DX(f)));
    const xs = [];
    for (let j = ja; j <= jb; j++) {
      const y = UX(j);
      xs.length = 0;
      for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
        const xi = pts[k][0], yi = pts[k][1], xj = pts[m][0], yj = pts[m][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ia = Math.ceil(DX(xs[k]) - 0.5), ib = Math.floor(DX(xs[k + 1]) - 0.5);
        for (let i = ia; i <= ib; i++) {
          const x = UX(i);
          put(i, j, gr ? p[0] + (p[1] - p[0]) * clamp(0.6 * (x - a) / (e - a + 1) + 0.6 * (y - b) / (f - b + 1) - 0.1, 0, 1) : p, x, y, clip);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, p, clip) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, gr = Array.isArray(p);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1), r = r0 + (r1 - r0) * t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy;
      if (ox * ox + oy * oy > r * r) return null;
      return gr ? p[0] + (p[1] - p[0]) * clamp(0.45 + (ox * 0.6 + oy * 0.8) / (r + 0.01) * 0.7, 0, 1) : p;
    }, clip);
  }
  // 画面上の太さ(px)を指定する線
  function ln(x0, y0, x1, y1, w, p, clip) { seg(x0, y0, x1, y1, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function curve(x0, y0, x1, y1, x2, y2, fn) {
    let px = x0, py = y0;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      fn(px, py, x, y, (k - 1) / 10, t);
      px = x; py = y;
    }
  }
  function bez(x0, y0, x1, y1, x2, y2, r0, r1, p, clip) {
    curve(x0, y0, x1, y1, x2, y2, (a, b, c, d, s, t) => seg(a, b, c, d, r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, p, clip));
  }
  function bln(x0, y0, x1, y1, x2, y2, w, p, clip) { bez(x0, y0, x1, y1, x2, y2, w / 2 / Z, w / 2 / Z, p || "k", clip); }
  function dot(x, y, r, p, clip) { ell(x, y, r / Z, r / Z, p || "k", clip); }
  // 部品ごとに境界線を付けて重ねる
  function part(fn, line, lw) {
    const under = g, o = [bx0, by0, bx1, by1];
    const top = pool[depth++];
    g = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const ink = line === "w" ? 2 : 1, ds = DISCS[lw === undefined ? 2 : lw];
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (!top[n] || (top[n - 1] && top[n + 1] && top[n - S] && top[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const m = n + ds[k][1] * S + ds[k][0];
        if (m >= 0 && m < NN && !top[m] && under[m]) under[m] = ink;
      }
    }
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
      const n = j * S + i;
      if (top[n]) { under[n] = top[n]; top[n] = 0; }
    }
    g = under; depth--;
    bx0 = Math.min(o[0], bx0); by0 = Math.min(o[1], by0); bx1 = Math.max(o[2], bx1); by1 = Math.max(o[3], by1);
  }
  // ---- 前面の粒子・光（反対色の縁取り付き） ----
  function pset(i, j, c, halo) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    const n = j * S + i;
    if (!halo || !pg[n]) pg[n] = c;
  }
  function stroke(x0, y0, x1, y1, w, c) {
    c = c === "w" ? 2 : 1;
    const a = DX(x0) - 0.5, b = DX(y0) - 0.5, e = DX(x1) - 0.5, f = DX(y1) - 0.5;
    const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b))), r = w / 2;
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass ? r : r + 1.3, m = Math.ceil(rr);
      for (let k = 0; k <= n; k++) {
        const cx = a + (e - a) * k / n, cy = b + (f - b) * k / n;
        const ix = Math.round(cx), iy = Math.round(cy);
        for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) {
          if ((ix + u - cx) * (ix + u - cx) + (iy + v - cy) * (iy + v - cy) <= rr * rr) pset(ix + u, iy + v, pass ? c : 3 - c, !pass);
        }
      }
    }
  }
  function pt(x, y, r, c) { stroke(x, y, x, y, r * 2, c || "k"); }
  function spark(x, y, r) {
    if (r < 0.5) return;
    const cx = Math.round(DX(x) - 0.5), cy = Math.round(DX(y) - 0.5), a = Math.max(2, Math.round(r * Z));
    for (let k = -a - 1; k <= a + 1; k++) for (let s = -1; s <= 1; s++) { pset(cx + k, cy + s, 1, true); pset(cx + s, cy + k, 1, true); }
    for (let k = -2; k <= 2; k++) for (let s = -2; s <= 2; s++) if (Math.abs(k) + Math.abs(s) <= 3) pset(cx + k, cy + s, 1, true);
    for (let k = -a; k <= a; k++) { pset(cx + k, cy, 2); pset(cx, cy + k, 2); }
    for (let k = -1; k <= 1; k++) for (let s = -1; s <= 1; s++) pset(cx + k, cy + s, 2);
  }
  function flush() {
    fin.set(base);
    const ds = DISCS[2];
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) {
      const n = j * S + i;
      if (!base[n] || (base[n - 1] && base[n + 1] && base[n - S] && base[n + S])) continue;
      for (let k = 0; k < ds.length; k++) {
        const x = i + ds[k][0], y = j + ds[k][1], m = y * S + x;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !base[m]) fin[m] = 1;
      }
    }
    for (let n = 0; n < NN; n++) {
      const v = pg[n] || fin[n];
      out[n] = v === 1 ? BLACK : v === 2 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const cloth = (x, y, i, j) => {
      const u = (i % 8), v = (j % 8);
      return (u === 1 && v === 1) || (u === 5 && v === 5) ? "k" : clamp(0.04 + (x - 34) * 0.006 + (y - 30) * 0.004, 0, 0.3);
    };
    const k1 = Math.sin(ph * 4), k2 = -k1;
    function leg(s, k) {
      const x = 34 + s * 11, ex = x + s * (6 + 3 * k), ey = 54 - 4 * Math.max(0, k);
      part(() => seg(x - s * 1, 43, ex, ey, 8, 6, cloth));
      part(() => seg(ex - s * 0.5, ey + 1, ex + s * 1.5, ey + 4, 5.8, 5.4, (px, py, i, j) => i % 3 === 0 ? 0.6 : "w"));
      part(() => ell(ex + s * 2, ey + 6, 5, 3.6, [0.3, 0.85]));
      ell(ex + s * 2 - 1.4, ey + 4.8, 1.1, 0.8, "w");
    }
    leg(-1, k1); leg(1, k2);
    for (const s of [-1, 1]) {
      part(() => seg(34 + s * 11, 22, 34 + s * 23, 31 + Math.round(k1 * s), 6.5, 5, cloth));
      part(() => seg(34 + s * 21, 30 + Math.round(k1 * s), 34 + s * 24, 33 + Math.round(k1 * s), 5.2, 5, (px, py, i, j) => i % 3 === 0 ? 0.6 : "w"));
    }
    part(() => {
      poly([[22, 14], [46, 14], [50, 25], [48, 40], [51, 46], [42, 51], [34, 47], [26, 51], [17, 46], [20, 40], [18, 25]], cloth);
      ln(22, 39, 46, 39, 1.6);
      bln(21, 27, 20.6, 32, 23, 37, 2.4, "w");
      ln(29, 48, 34, 44, 1.4);
      ln(34, 44, 39, 48, 1.4);
    }, "k", 3);
    for (const x of [29, 34, 39]) { ell(x, 45, 1.5, 1.5, "k"); ell(x, 45, 0.9, 0.9, "w"); }
    part(() => ell(34, 14, 8, 4, 0.55));
    for (const d of [-1, 1]) {
      const X = x => 34 + d * (x - 34);
      part(() => poly([[X(33.5), 15], [X(27), 12.6], [X(21.5), 15], [X(20.5), 19], [X(23.5), 22], [X(28), 22.6], [X(32), 20.6]], "w"), "k", 3);
      bln(X(22.6), 18.4, X(25.5), 22.4, X(31.4), 19.4, 1.3);
    }
    const p = [], sc = 7.6 + 0.6 * Math.sin(ph * 4);
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - Math.PI / 2, r = k % 2 ? sc * 0.5 : sc;
      p.push([34 + r * Math.cos(a), 31 + r * Math.sin(a)]);
    }
    part(() => poly(p, 0.7), "k", 3);
    ell(34, 31.4, 2.4, 2.4, "w");
    if (f % 24 < 12) spark(40, 26, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 24]);
    if (f % 24 >= 12) { spark(9, 13, f % 24 < 16 || f % 24 > 20 ? 1.2 : 2.2); spark(59, 11, f % 24 < 18 ? 2.2 : 1.2); }
    if (Math.abs(k1) > 0.7) {
      const s = k1 > 0 ? -1 : 1, x = 34 + s * 27;
      stroke(x, 52, x + s, 55, 2, "k"); stroke(x + s * 3, 55, x + s * 3.6, 58, 2, "k");
    }
  }

  return function(frame = 0) {
    base.fill(0); pg.fill(0);
    g = base; depth = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return baby_rompers_mono;
},
function(){
const meat_pie_mono = (() => {
  // 手のひらミートパイ　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // tapered tube: c is a tone, a function (x, y, along), or [dark, light]
  function T(pts, r0, r1, c) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1, m = Math.max(r0, r1) + 0.5;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, (x, y, px, py) => {
      let best = 99, bx = 0, by = 0, bt = 0, br = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
        let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ox = x - a[0] - dx * u, oy = y - a[1] - dy * u;
        const t = (len[i - 1] + (len[i] - len[i - 1]) * u) / total;
        const r = r0 + (r1 - r0) * t, q = Math.sqrt(ox * ox + oy * oy) - r;
        if (q < best) { best = q; bx = ox; by = oy; bt = t; br = r; }
      }
      if (best > 0.15) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, bt, px, py);
      return c[0] + (c[1] - c[0]) * clamp(0.55 - 0.6 * (bx * 0.55 + by * 0.83) / (br || 1));
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }
  function steam(x, y, f, rise, n) {
    for (let i = 0; i < n; i++) {
      const p = ((f / 24) + i / n) % 1;
      puff(x + Math.sin(p * 6.3 + i * 2) * 2.4, y - p * rise, p < 0.65 ? 0.9 + p * 2 : (1 - p) * 6 + 0.2);
    }
  }

  function scene(f, ph) {
    P([[7, 41], [65, 41], [59, 59], [52, 63], [20, 63], [13, 59]], cyl(7, 58, 0.12, 0.78));
    for (let x = 14; x < 60; x += 6) {
      L(x, 49, x + (x - 36) * -0.08, 61, 0, 2);
      L(x + 1.5, 49, x + 1.5 + (x - 36) * -0.08, 60, 1, 1);
    }
    G(() => E(36, 40, 30, 8, [0.25, 0.85]));
    G(() => E(36, 34, 25, 14, [0.25, 0.95]));
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2;
      G(() => E(36 + Math.cos(a) * 27, 40 + Math.sin(a) * 7, 3.2, 2.4, [0.4, 1.1]));
    }
    G(() => T([[18, 31], [24, 26], [30, 31], [37, 25], [43, 30], [50, 26], [54, 31]], 1.9, 1.9, 0), 1);
    for (const [a, b] of [[20, 29], [32, 29], [39, 26], [45, 29]]) D(a, b, 1);
    G(() => P([[30, 36], [35, 38], [39, 35], [44, 39], [48, 37], [46, 41], [42, 42], [38, 39], [34, 41]], 0), 1);
    const len = 3 + Math.min(14, (f % 24) * 0.8);
    G(() => T([[41, 41], [42, 41 + len]], 1.2, 1.8, 0.45));
    D(41, 40 + len, 1); L(40.5, 42, 41, 39 + len, 1, 1);
    G(() => T([[33, 40], [33, 44 + Math.round(2 * Math.sin(ph * 2))]], 1, 1.3, 0.4));
    E(25, 27, 3.4, 1.6, 1);
    D(30, 23, 1); D(19, 34, 1); D(47, 33, 0); D(25, 36, 0); D(16, 37, 0); D(55, 36, 0);
    steam(24, 18, f, 13, 3);
    steam(38, 17, f + 11, 13, 3);
    steam(50, 19, f + 5, 12, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return meat_pie_mono;
},
function(){
const piano_bench_mono = (() => {
  // ピアノ椅子　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.02 - Math.abs((x - x0) / w - 0.32) * 1.45);
  }
  function spark(x, y, r) {
    const k = r * 0.28 + 0.35;
    G(() => P([[x, y - r - 0.6], [x + k, y - k], [x + r + 0.6, y], [x + k, y + k], [x, y + r + 0.6], [x - k, y + k], [x - r - 0.6, y], [x - k, y - k]], 1));
  }

  function scene(f, ph) {
    const h = Math.round(4 * Math.sin(ph));
    for (const x of [18, 50]) {
      G(() => R(x, 33 + h, 5, 20 - h, cyl(x, 5, 0.25, 1.1)));
      for (let y = 36 + h; y < 46; y += 3) L(x, y, x + 4, y, 0, 2);
    }
    for (const [pts, hx] of [[[[14, 48], [20, 48], [18, 65], [12, 65]], 14], [[[52, 48], [58, 48], [60, 65], [54, 65]], 55]]) {
      G(() => P(pts, 0.06));
      L(hx + 1, 51, hx - (hx < 36 ? 0.8 : -1.6), 63, 1, 2);
    }
    G(() => R(19, 58, 34, 3, 0.1));
    L(20, 58, 50, 58, 0.85, 2);
    G(() => R(11, 46, 50, 7, 0.08));
    L(12, 46.5, 59, 46.5, 1, 2); L(14, 50, 57, 50, 0.45, 2);
    for (const cx of [8, 64]) {
      G(() => E(cx, 50, 5, 5, [0.3, 1.1]));
      const a = h * 0.55 + (cx > 36 ? 0.5 : 0);
      for (let k = 0; k < 3; k++) {
        const q = a + k * Math.PI * 2 / 3;
        L(cx, 50, cx + Math.cos(q) * 3.6, 50 + Math.sin(q) * 3.6, 0, 2);
      }
      D(cx, 50, 1);
    }
    G(() => P([[14, 19 + h], [58, 19 + h], [65, 29 + h], [7, 29 + h]], (x, y) => 0.34 - (y - h - 19) * 0.025));
    L(15, 19.5 + h, 57, 19.5 + h, 1, 2);
    G(() => R(7, 29 + h, 59, 8, (x, y) => y > 34.5 + h ? 0 : 0.1));
    L(8, 30 + h, 64, 30 + h, 1, 2); L(9, 35 + h, 62, 35 + h, 0.4, 1);
    for (let k = 0; k < 4; k++) {
      L(18 + k * 10, 21 + h, 12 + k * 12, 28 + h, 0, 1);
      L(24 + k * 10, 21 + h, 24 + k * 12, 28 + h, 0, 1);
    }
    for (const [x, y] of [[22, 23], [36, 23], [50, 23], [17, 27], [29, 27], [43, 27], [55, 27]]) {
      D(x, y + h, 1); D(x + 1, y + 1 + h, 0);
    }
    for (let x = 10; x <= 62; x += 4) { D(x, 32.5 + h, 1); D(x + 0.5, 33.5 + h, 0.5); }
    const s = f % 48;
    if (s < 20) L(14 + s * 2, 30 + h, 11 + s * 2, 34 + h, 1, 3);
    if (f % 24 < 8) spark(56, 15 + h, 2.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return piano_bench_mono;
},
function(){
const tire_hopping_mono = (() => {
  // 半分埋めタイヤ遊具　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function puff(x, y, r, c = 1) {
    G(() => E(x, y, r, r, (u, v) => (u - x) + (v - y) > r * 0.45 ? c * 0.68 : c));
  }

  function scene(f, ph) {
    const hop = i => {
      const t = (f - i * 16 + 48) % 48;
      if (t < 10) return -Math.round(7 * Math.sin(t / 10 * Math.PI));
      return t < 13 ? 2 : 0;
    };
    // 赤は濃い斜線、黄は白地、青は横縞で塗り分ける
    const paint = [
      () => 0.2,
      null,
      (x, y, px, py) => py % 4 < 2 ? 1 : 0.3
    ];
    [15, 36, 57].forEach((cx, i) => {
      const cy = 47 + hop(i);
      G(() => fill(cx - 12, cy - 12, cx + 12, 54, (x, y, px, py) => {
        const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 11.4 || r < 4.4) return null;
        const light = (-dx * 0.55 - dy * 0.83) / r;
        if (r > 8.8) {
          const a = Math.atan2(dy, dx);
          if (Math.floor((a + 3.2) * 4.2) % 2 === 0) return 0;
          return light > 0.35 ? 0.35 : 0.08;
        }
        if (r > 8) return 0;
        if (r < 5.4) return light > 0 ? 0 : 0.9;
        return paint[i] ? paint[i](x, y, px, py) : 0.98 + Math.min(0, light) * 0.25;
      }));
      L(cx - 6, cy - 3, cx - 3, cy - 6, 1, 2);
      D(cx - 7, cy - 1, 1);
    });
    G(() => P([[4, 54], [6, 50], [12, 52], [20, 49], [27, 53], [33, 50], [40, 52], [48, 49], [56, 53], [63, 50], [67, 54], [66, 62], [5, 62]], (x, y) => y < 53 ? 0.8 : y < 57 ? 0.55 : y < 60 ? 0.35 : 0.15));
    for (const [x, y] of [[10, 56], [19, 59], [28, 55], [37, 58], [46, 56], [53, 60], [61, 55], [31, 60], [15, 54]]) {
      D(x, y, 1); D(x + 1, y + 1, 0);
    }
    for (const [x, y] of [[5, 49], [26, 50], [47, 49], [66, 50]]) G(() => {
      L(x, y, x - 1, y - 4, 0, 2); L(x + 1, y, x + 3, y - 3, 0, 2);
    }, 1);
    [15, 36, 57].forEach((cx, i) => {
      const t = (f - i * 16 + 48) % 48;
      if (t >= 10 && t < 17) {
        const d = t - 10;
        for (const s of [-1, 1]) puff(cx + s * (8 + d * 0.6), 50 - d * 0.7, Math.max(0.8, 2.6 - d * 0.3), 0.9);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tire_hopping_mono;
},
function(){
const powerline_sunset_mono = (() => {
  // 夕焼けの電線と鉄塔　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }
  function R(x, y, w, h, c) {
    fill(x, y, x + w - 1, y + h - 1, (u, v, px, py) =>
      u < x - 0.5 || v < y - 0.5 || u >= x + w - 0.5 || v >= y + h - 0.5 ? null : typeof c === "function" ? c(u, v, px, py) : c);
  }

  function scene(f, ph) {
    G(() => R(5, 7, 62, 58, (x, y) => 0.14 + Math.floor(Math.max(0, Math.min(44, y - 7)) / 5.6) * 0.105));
    G(() => E(45, 47, 9, 9, (x, y) => y > 46 && Math.floor(y) % 3 === 0 ? 0.3 : 1));
    const drift = Math.round(2 * Math.sin(ph));
    for (const [x, y, w] of [[34, 15, 20], [46, 24, 16], [7, 33, 14]]) {
      L(x + drift, y, x + w + drift - 1, y, 0, 3); L(x + 4 + drift, y - 1, x + w - 6 + drift, y - 1, 0, 2);
      L(x + 2 + drift, y + 1.5, x + w - 5 + drift, y + 1.5, 1, 2);
    }
    for (const s of [-1, 1]) L(19 + s * 3, 14, 19 + s * 10, 58, 0, 3);
    L(19, 9, 16, 14, 0, 2); L(19, 9, 22, 14, 0, 2);
    for (let y = 16; y < 54; y += 8) {
      const a = 3 + (y - 14) * 0.16, b = 3 + (y + 8 - 14) * 0.16;
      L(19 - a, y, 19 + b, y + 8, 0, 1); L(19 + a, y, 19 - b, y + 8, 0, 1); L(19 - a, y, 19 + a, y, 0, 1);
    }
    L(9, 17, 29, 17, 0, 2); L(7, 25, 31, 25, 0, 2);
    for (const x of [9, 29]) L(x, 18, x, 19, 0, 2);
    for (const x of [7, 31]) L(x, 26, x, 27, 0, 2);
    const sag = (x0, y0, x1, y1, d) => {
      let px = x0, py = y0;
      for (let k = 1; k <= 8; k++) {
        const u = k / 8, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + 4 * d * u * (1 - u);
        L(px, py, x, y, 0, 1);
        px = x; py = y;
      }
    };
    sag(29, 19, 66, 25, 6); sag(31, 27, 66, 36, 6); sag(5, 22, 9, 19, 1); sag(5, 31, 7, 27, 1);
    L(58.5, 20, 58.5, 55, 0, 3); L(54, 24, 63, 24, 0, 2);
    const houses = [[5, 56, 11], [16, 53, 12], [28, 57, 10], [38, 54, 13], [51, 56, 9], [60, 52, 7]];
    houses.forEach(([x, y, w], i) => {
      G(() => {
        P([[x, y], [x + w / 2, y - 5], [x + w, y]], 0);
        R(x, y, w, 65 - y, 0);
      }, 0.9);
      if ((f + i * 7) % 48 < 36) R(x + 2, y + 2, 2, 3, 1);
      else R(x + 2, y + 2, 2, 3, 0.25);
      if (w > 10) R(x + w - 4, y + 3, 2, 2, 1);
    });
    const bird = (x, y, fly, flap) => {
      G(() => {
        E(x + 0.5, y - 2, 2.6, 1.9, 0); E(x + 2.6, y - 4, 1.6, 1.6, 0);
        L(x + 3, y - 4, x + 5, y - 3.6, 0, 2); L(x - 1, y - 2, x - 3, y - 0.5, 0, 2);
        if (fly) {
          const d = flap ? -4 : 2;
          L(x, y - 2, x - 3, y - 2 + d, 0, 3); L(x + 1, y - 2, x - 1, y - 2 + d, 0, 2);
        } else { L(x, y - 1, x, y, 0, 1); L(x + 2, y - 1, x + 2, y, 0, 1); }
      }, 1);
      D(x + 2.6, y - 4.4, 1);
    };
    bird(38, 24, false);
    if (f < 18 || f >= 42) bird(48, 26 + (f % 12 < 2 ? -1 : 0), false);
    else {
      const u = (f - 18) / 24;
      bird(48 - 6 * Math.sin(u * Math.PI * 2), 26 - 14 * Math.sin(u * Math.PI), true, f % 4 < 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return powerline_sunset_mono;
},
function(){
const badland_pillars_mono = (() => {
  // 土の柱の谷　1bit 12fps 48コマ
  const S = 156, O = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const RING = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [layer()];
  let cur = pool[0], depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function grow(l, x0, y0, x1, y1) {
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }
  // fn(x, y, px, py) returns a tone from 0 (black) to 1 (white), or null
  function fill(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(O + 2 * x0)), b = Math.max(3, Math.floor(O + 2 * y0));
    const c = Math.min(S - 4, Math.ceil(O + 2 * x1 + 2)), d = Math.min(S - 4, Math.ceil(O + 2 * y1 + 2));
    if (c < a || d < b) return;
    const t = cur.t, flat = typeof fn === "number";
    for (let py = b; py <= d; py++) {
      const y = (py - O - 0.5) / 2;
      for (let px = a; px <= c; px++) {
        const v = flat ? fn : fn((px - O - 0.5) / 2, y, px, py);
        if (v !== null) t[py * S + px] = v < 0 ? 0 : v > 1 ? 1 : v;
      }
    }
    grow(cur, a, b, c, d);
  }
  function edgeAt(t, i) {
    return t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0;
  }
  // group drawn on top with a separating outline
  function G(fn, tone = 0) {
    const base = cur;
    depth++;
    const top = pool[depth] || (pool[depth] = layer());
    cur = top;
    fn();
    cur = base;
    depth--;
    const s = top.t, d = base.t;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !edgeAt(s, i)) continue;
        for (const k of RING) if (s[i + k] < 0 && d[i + k] >= 0) d[i + k] = tone;
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { d[i] = s[i]; s[i] = -1; }
      }
    }
    if (top.x1 >= 0) grow(base, top.x0, top.y0, top.x1, top.y1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  function flush() {
    const t = cur.t;
    out.fill(0);
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
        if (edgeAt(t, i)) for (const k of RING) if (t[i + k] < 0) out[i + k] = BLACK;
      }
    }
    t.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    ctx.putImageData(img, 0, 0);
  }
  // ellipse: c is a tone, a function, or [dark, light] for round shading
  function E(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = typeof c === "function";
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1.05) return null;
      if (fn) return c(x, y, px, py);
      if (!ball) return c;
      const v = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(d < 1 ? 1 - d : 0);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // line: w is the thickness in screen pixels
  function L(x0, y0, x1, y1, c, w = 2) {
    const ax = O + 2 * x0 + 1 - w / 2, ay = O + 2 * y0 + 1 - w / 2;
    const dx = 2 * (x1 - x0), dy = 2 * (y1 - y0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const t = cur.t;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n), py = Math.round(ay + dy * i / n);
      if (px < 3 || py < 3 || px + w > S - 3 || py + w > S - 3) continue;
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) t[(py + j) * S + px + k] = c;
      grow(cur, px, py, px + w - 1, py + w - 1);
    }
  }
  function D(x, y, c) { L(x, y, x, y, c, 2); }

  function scene(f, ph) {
    G(() => E(36, 61, 31, 6, [0.4, 0.95]));
    const list = [[20, 24, 3.4, 55], [50, 17, 3.8, 57], [35, 9, 4.2, 59], [11, 40, 3, 61], [61, 37, 3, 61], [43, 43, 2.8, 63], [26, 46, 2.6, 64]];
    const sh = Math.round(6 * Math.sin(ph));
    for (const [x, , w, b] of list) P([[x - w, b], [x + w, b - 1], [Math.min(66, x + w + sh / 2 + 2), b + 2], [x + sh / 2, b + 3]], 0.2);
    for (const [x, top, w, b] of list) {
      G(() => fill(x - w * 2 - 1, top + 3, x + w * 2 + 1, b, (px, y, sx, sy) => {
        if (y < top + 2.5 || y > b) return null;
        const u = (y - top) / (b - top);
        const half = w * (0.6 + 0.65 * u * u) + (Math.sin(y * 0.9 + x) > 0.4 ? 0.9 : 0);
        const s = (px - x) / half;
        if (s < -1 || s > 1) return null;
        if ((y + (s > 0 ? 0.8 : 0) + x) % 7 < 0.8) return 0.1;
        return 0.76 - s * (0.45 + 0.1 * Math.sin(ph)) - Math.max(0, s - 0.3 - sh * 0.06) * 0.7;
      }));
      L(x - 1, top + 9, x - 1, top + 13, 0, 1);
      G(() => E(x + 0.5, top + 1, w + 2.6, w * 0.8 + 0.6, [0.12, 0.85]));
      L(x - w, top + 3, x + w, top + 3, 0, 2);
      L(x - w + 1, top - 0.5, x, top - 1.5, 1, 2);
    }
    for (const [x, y] of [[16, 61], [55, 62], [33, 63]]) G(() => E(x, y, 2.5, 1.8, [0.3, 1]));
    for (let i = 0; i < 9; i++) {
      const x = (i * 23 + f * 62 / 48 * (i % 2 ? 2 : 1)) % 58 + 6;
      const y = 16 + (i * 13) % 45 + Math.round(Math.sin(ph + i));
      G(() => L(x, y, x + 2.5, y, 1, 2));
      if (i % 3 === 0) G(() => D(x - 3, y + 1, 1));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return badland_pillars_mono;
}
]);
