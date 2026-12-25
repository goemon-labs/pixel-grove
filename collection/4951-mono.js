window.pixelBatch("4951-mono",[
function(){
const wooden_phone_toy_mono = (() => {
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
    const bob = Math.round(Math.max(0, Math.sin(ph * 2)));
    const hop = Math.round(4 * Math.max(0, Math.sin(ph * 2 - 0.6)));
    const grain = d => (x, y) => Math.abs(((y + bob + 1.3 * Math.sin(x * 0.22)) % 4.2) - 2) < 0.24 ? "k" : d;
    bln(52, 44, 60, 40 + 3 * Math.sin(ph * 2), 59, 54, 2);
    part(() => ell(59, 57, 3.4, 3.4, [0, 0.55]));
    part(() => {
      poly([[17, 28 - bob], [47, 28 - bob], [55, 49 - bob], [9, 49 - bob]], grain(0.16));
      ln(19, 29.5 - bob, 45, 29.5 - bob, 2, "w");
      rect(9, 48 - bob, 47, 5, 0.62);
      ln(10, 48 - bob, 54, 48 - bob, 2, "k");
    });
    part(() => {
      ell(32, 39 - bob, 12, 10.5, [0.55, 0.95]);
      ell(32, 39 - bob, 9.8, 8.5, "k");
      ell(32, 39 - bob, 9.2, 7.9, [0, 0.3]);
      const spin = Math.sin(ph) * 0.9, fill = ["k", 0.25, 0.6, "k", 0.4, 0.75, "k", 0.2];
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + spin, x = 32 + 6.3 * Math.cos(a), y = 39 - bob + 5.5 * Math.sin(a);
        ell(x, y, 1.9, 1.8, "k"); ell(x, y, 1.15, 1.05, fill[k]);
      }
      ell(32, 39 - bob, 3, 2.8, "k"); ell(32, 39 - bob, 2.1, 1.9, [0, 0.5]);
    });
    for (const [ex, off] of [[23, 0], [41, 2.2]]) part(() => {
      ell(ex, 27 - bob, 5.6, 5.6, [0, 0.3]);
      const px = ex + 2.2 * Math.cos(ph * 2 + off), py = 27 - bob + 2.2 * Math.sin(ph * 2 + off);
      ell(px, py, 2.6, 2.6, "k");
      ell(px - 0.9, py - 0.9, 0.8, 0.8, "w");
    });
    const ry = 15 - hop - bob;
    bln(30, ry + 9, 26, ry + 13, 33, 27 - bob, 2);
    part(() => {
      bez(16, ry + 4, 32, ry - 6, 48, ry + 4, 3, 3, 0.82);
      ell(15, ry + 5, 5.5, 4.2, [0.5, 1]);
      ell(49, ry + 5, 5.5, 4.2, [0.5, 1]);
      bln(19, ry + 1, 32, ry - 6.6, 45, ry + 1, 2, "w");
      ln(11.5, ry + 4, 14, ry + 2.5, 2, "w"); ln(45.5, ry + 4, 48, ry + 2.5, 2, "w");
    });
    for (const wx of [17, 48]) part(() => {
      ell(wx, 53, 8, 8, [0.55, 1]);
      ell(wx, 53, 5.2, 5.2, "k");
      ell(wx, 53, 4.5, 4.5, [0, 0.35]);
      for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + ph * 2;
        ln(wx, 53, wx + 4 * Math.cos(a), 53 + 4 * Math.sin(a), 2.4);
      }
      ell(wx, 53, 2, 2, "k"); ell(wx, 53, 1, 1, "w");
    });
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
return wooden_phone_toy_mono;
},
function(){
const parade_open_car_mono = (() => {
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
    const b = Math.round(Math.sin(ph * 2) * 0.8), wave = Math.sin(ph * 3);
    part(() => {
      seg(25, 33 + b, 25, 27 + b, 5.5, 5, [0.3, 0.75]);
      rect(24, 25 + b, 3, 3, 0.1);
    });
    part(() => {
      ell(26, 19 + b, 6.5, 6.5, [0, 0.25]);
      ell(24, 15.6 + b, 7, 4.4, [0.75, 1]);
      ell(20.5, 20 + b, 2.8, 4.8, [0.75, 1]);
      bln(20, 15 + b, 23, 12.5 + b, 28, 13.5 + b, 1.6, "w");
      dot(28, 19.5 + b, 1.7); dot(31, 19.5 + b, 1.7);
      bln(28.3, 22.5 + b, 29.6, 24 + b, 31, 22.5 + b, 1.6);
    });
    part(() => {
      const hx = 39 + Math.round(3 * wave), hy = 14 + b;
      seg(28, 30 + b, 36, 25 + b, 2.3, 2, [0.3, 0.75]);
      seg(36, 25 + b, hx, hy + 3, 1.7, 1.5, [0, 0.25]);
      ell(hx, hy, 3, 3.3, [0, 0.2]);
      ln(hx - 1, hy - 2.6, hx - 1, hy - 0.4, 1.2); ln(hx + 0.8, hy - 2.6, hx + 0.8, hy - 0.4, 1.2);
    });
    part(() => {
      ell(38, 30 + b, 4.5, 4.5, [0, 0.3]);
      ell(38, 27 + b, 5.2, 2.6, "k");
      ln(34, 26.2 + b, 40, 25.6 + b, 1.4, "w");
      dot(40.3, 30.5 + b, 1.6);
    });
    part(() => {
      seg(44, 36 + b, 48, 24 + b, 1.2, 1.2, "k");
      poly([[43, 36 + b], [47, 25 + b], [49, 26 + b], [48, 36 + b]], 0.12);
      ln(44.5, 33 + b, 47, 27 + b, 2, "w");
    });
    part(() => {
      poly([[6, 35 + b], [14, 32 + b], [20, 35 + b], [45, 36 + b], [48, 34 + b], [58, 37 + b], [63, 43 + b], [63, 51 + b], [5, 51 + b]], (x, y) => y > 45 + b ? 0.22 : 0);
      ln(6, 46.5 + b, 63, 46.5 + b, 2);
      rect(5, 49 + b, 59, 2.4, 0.6);
      ell(61, 42 + b, 2.4, 3, "k"); ell(61, 42 + b, 1.5, 2, "w");
      rect(6, 40 + b, 2.5, 4, "k");
      bln(31.5, 39 + b, 32, 43 + b, 31.5, 46.5 + b, 1.4);
      ln(34, 41 + b, 37, 41 + b, 2.4);
    });
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 16;
      bez(x, 37 + b, x + 8, 47 + b, x + 16, 37 + b, 1.7, 1.7, "k");
      bez(x, 37 + b, x + 8, 47 + b, x + 16, 37 + b, 0.9, 0.9, k % 2 ? 0.8 : 0.4);
    }
    [[10, 36, 0.55], [26, 37, 0], [42, 38, 0.8], [56, 39, 0.25]].forEach(([x, y, d], n) => part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        part(() => ell(x + 2.6 * Math.cos(a), y + b + 2.6 * Math.sin(a), 2, 2, d), "k", 1);
      }
      ell(x, y + b, 1.7, 1.7, "k"); ell(x, y + b, 0.9, 0.9, n === 1 ? 0.5 : "w");
    }));
    for (const x of [18, 34, 49]) part(() => { ell(x, 37 + b, 2.4, 1.7, 0.7); ln(x - 2, 37 + b, x + 2, 37 + b, 1, "w"); });
    for (const wx of [17, 50]) part(() => {
      ell(wx, 52, 8, 8, "k");
      ell(wx, 52, 6.7, 6.7, 0.8);
      ell(wx, 52, 5, 5, "k");
      ell(wx, 52, 4.3, 4.3, [0, 0.35]);
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 + ph;
        ln(wx, 52, wx + 3.8 * Math.cos(a), 52 + 3.8 * Math.sin(a), 2.2);
      }
      ell(wx, 52, 1.9, 1.9, "k"); ell(wx, 52, 0.9, 0.9, "w");
    }, "w", 1);
    for (let k = 0; k < 18; k++) {
      const y = 3 + ((k * 23 + f) % 48) * 0.7;
      const x = 4 + (k * 37) % 60 + Math.round(1.6 * Math.sin(ph * 2 + k));
      if (y > 9 && x > 18 && x < 34 && y < 26) continue;
      const flip = (f + k) % 8 < 4;
      stroke(x, y, x + (flip ? 1.1 : 0), y + (flip ? 0 : 1.1), 2.2, k % 3 ? "k" : "w");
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
return parade_open_car_mono;
},
function(){
const barber_shop_bldg_mono = (() => {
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
    part(() => {
      rect(8, 14, 50, 47, (x, y) => ((y - 19 + 50) % 5) < 0.5 ? "k" : x > 54 ? 0.45 : x < 10 ? 0 : 0.16);
    });
    part(() => {
      poly([[9, 6], [56, 6], [61, 14], [5, 14]], 0.82);
      for (let x = 12; x < 56; x += 6) ln(x, 8, x - 1.4, 13, 1.4, "w");
      ln(10, 6.6, 55, 6.6, 1.6, "w");
      rect(5, 14, 57, 3, "w"); rect(5, 16, 57, 1, 0.5);
    });
    part(() => {
      ell(31, 14, 8.2, 8.2, "w");
      ell(31, 14, 7, 7, "k"); ell(31, 14, 6.3, 6.3, "w");
      const open = 1.4 + Math.sin(ph * 2) * 1.1;
      ln(28 - open, 9.5, 33, 16, 3); ln(34 + open, 9.5, 29, 16, 3);
      for (const x of [28, 34]) { ell(x, 17.8, 2.4, 2.2, "k"); ell(x, 17.8, 0.9, 0.8, "w"); }
      dot(31, 13.6, 1.2, "w");
    });
    if (f % 24 < 8) spark(27 + Math.floor((f % 24) / 2), 10 + Math.floor((f % 24) / 4), f % 24 < 3 || f % 24 > 5 ? 1.2 : 3);
    part(() => {
      rect(11, 27, 27, 26, "k");
      rect(13, 29, 23, 22, (x, y) => y > 46 ? ((Math.floor(x / 4) + Math.floor(y / 2)) % 2 ? 0.55 : 0) : (x + y) % 22 < 4 ? "w" : 0.1);
      part(() => {
        seg(29, 34, 30, 41, 2.6, 2.6, [0.6, 0.95]);
        ell(28.5, 32, 2.4, 2, [0.6, 0.95]);
        seg(22, 43, 30, 43, 2, 2, [0.6, 0.95]);
        ln(23, 39, 28, 39, 4);
        seg(26, 45, 26, 48, 1.4, 1.4, 0.5);
        seg(21, 49, 31, 49, 1.1, 1.1, "k");
        ln(22, 44, 19, 47, 3);
      }, "w", 1);
    });
    part(() => rect(10, 53, 29, 3, [0, 0.4]));
    part(() => {
      rect(42, 32, 13, 29, (x, y) => (x % 3.2) < 0.45 ? "k" : 0.4);
      rect(44, 36, 9, 12, "k"); rect(45, 37, 7, 10, 0.12);
      ln(46, 45, 50, 39, 2.4, "w");
      rect(44, 51, 9, 7, "k"); rect(45, 52, 7, 5, 0.55);
      ell(44.6, 49.3, 1.4, 1.4, "k"); dot(44.4, 49.1, 1.2, "w");
    });
    part(() => {
      poly([[41, 24], [56, 24], [60, 31], [39, 31]], 0.8);
      for (let x = 44; x < 58; x += 6) poly([[x, 24], [x + 3, 24], [x + 4, 31], [x + 1, 31]], "w");
      for (let x = 41; x <= 58; x += 4) part(() => ell(x + 0.5, 31, 2.1, 1.9, ((x - 41) >> 2) % 2 ? "w" : 0.8), "k", 1);
    });
    const sw = Math.round(2 * Math.sin(ph * 4));
    ln(53, 33, 53 + sw, 36, 2);
    part(() => { ell(53 + sw, 37.2, 2.7, 2.7, [0, 0.7]); rect(50 + sw, 38, 7, 1.4, "k"); });
    dot(53 + sw * 2, 40.6, 2);
    if (f % 12 < 6) { stroke(58, 35, 60, 33.4, 2, "k"); stroke(58.4, 39, 60.4, 40.4, 2, "k"); }
    part(() => {
      rect(4, 33, 5, 19, (x, y) => { const k = Math.floor((((y + x - f / 3 + 160) % 16) + 16) % 16 / 4); return k === 0 ? "k" : k === 2 ? 0.5 : "w"; });
      ell(6.5, 32, 3.2, 2.4, [0.2, 0.9]);
      ell(6.5, 53, 3.2, 2.4, [0.2, 0.9]);
    });
    part(() => { rect(6, 59, 55, 4, (x, y) => y > 60.6 ? 0.55 : 0.1); });
    part(() => {
      poly([[56, 52], [63, 52], [62, 59], [57, 59]], [0.4, 0.9]);
      rect(56, 52, 8, 1.6, "k");
      part(() => { ell(59.5, 49, 4, 4, [0.45, 0.95]); for (const [x, y] of [[57.5, 48], [60, 46.6], [61.4, 49.4], [59, 50]]) dot(x, y, 1.3, "w"); });
    });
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
return barber_shop_bldg_mono;
},
function(){
const skunk_cabbage_mono = (() => {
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
    const s = Math.round(Math.sin(ph));
    part(() => ell(34, 53, 29, 9.5, (x, y) => (Math.floor(y * 0.9 + 0.5 * Math.sin(x * 0.5)) % 2) ? 0.55 : 0.3));
    for (let y = 53; y < 61; y++) {
      const off = Math.round(1.6 * Math.sin(ph * 2 + y * 1.1));
      if (y % 2) { ln(22 + off, y, 30 + off - (y - 53), y, 2, "w", true); ln(44 - off, y, 49 - off - ((y - 53) >> 1), y, 2, "w", true); }
      else ln(12 + off, y, 18 + off, y, 2, "k", true);
    }
    function leaf(bx, by, mx, my, tx, ty, w) {
      part(() => {
        const L = [], R = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10, u = 1 - t;
          const x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * by + 2 * u * t * my + t * t * ty;
          const dx = 2 * u * (mx - bx) + 2 * t * (tx - mx), dy = 2 * u * (my - by) + 2 * t * (ty - my);
          const len = Math.hypot(dx, dy) || 1, hw = w * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08));
          L.push([x - dy / len * hw, y + dx / len * hw]);
          R.push([x + dy / len * hw, y - dx / len * hw]);
        }
        const spine = L.map((p, k) => [(p[0] + R[k][0]) / 2, (p[1] + R[k][1]) / 2]);
        poly(L.concat(R.slice().reverse()), 0.6);
        poly(L.concat(spine.slice().reverse()), 0.85);
        bln(bx, by, mx, my, tx, ty, 2.4, "w");
        for (const t of [0.3, 0.48, 0.66, 0.8]) {
          const u = 1 - t;
          const x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * by + 2 * u * t * my + t * t * ty;
          for (const d of [-1, 1]) ln(x, y, x + (tx - bx) * 0.13 + d * w * 0.55, y + (ty - by) * 0.11, 1.4, "w", true);
        }
      }, "k", 3);
    }
    leaf(27, 52, 9, 38, 10 + s, 12, 8);
    leaf(40, 52, 58, 36, 56 + s, 10, 8);
    leaf(34, 52, 36, 28, 27 - s, 8, 6);
    function flower(x, y, k, lean) {
      part(() => {
        poly([[x - 2 * k, y + 14 * k], [x - 9 * k, y + 4 * k], [x - 10 * k, y - 8 * k], [x - 5 * k, y - 17 * k], [x + lean, y - 23 * k], [x + 6 * k, y - 16 * k], [x + 10 * k, y - 6 * k], [x + 9 * k, y + 5 * k], [x + 2 * k, y + 14 * k]], "w");
        ell(x + 1, y - 2 * k, 6.4 * k, 11.4 * k, (px, py) => clamp(0.55 - (px - x + 3) * 0.06, 0.05, 0.55));
        bln(x + lean, y - 22 * k, x - 6 * k, y - 10 * k, x - 4 * k, y + 8 * k, 1.2);
      }, "k", 3);
      part(() => {
        seg(x + 1, y - 7 * k, x + 1, y + 7 * k, 2.7 * k, 3.1 * k, [0, 0.45]);
        for (let j = -7; j <= 6; j += 2) for (let i = -1; i <= 2; i += 2) dot(x + i * k * 0.9 + ((j >> 1) & 1), y + j * k, 1.2);
      });
      part(() => {
        poly([[x - 9 * k, y + 2 * k], [x - 3 * k, y + 7 * k], [x + 1, y + 8 * k], [x + 9 * k, y + 1], [x + 6 * k, y + 11 * k], [x + 1, y + 16 * k], [x - 6 * k, y + 11 * k]], [0, 0.25]);
        ln(x + 1, y + 9 * k, x + 1, y + 15 * k, 1.4);
      });
    }
    flower(25 + s, 37, 1, -2);
    flower(46 - s, 42, 0.72, 2);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, rx = 8 + 17 * t, ry = 2 + 5 * t;
      for (let a = 0; a < 40; a++) {
        if ((a % 10) > 6) continue;
        const p = a * TAU / 40, q = (a + 1) * TAU / 40;
        if (Math.sin(p) < -0.2) continue;
        ln(34 + rx * Math.cos(p), 54 + ry * Math.sin(p), 34 + rx * Math.cos(q), 54 + ry * Math.sin(q), 1.8, "w", true);
      }
    }
    if (f % 24 < 10) spark(53, 56, f % 24 < 3 || f % 24 > 6 ? 1.2 : 2.2);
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
return skunk_cabbage_mono;
},
function(){
const ceviche_mono = (() => {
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
    part(() => {
      ell(33, 59, 15, 3.6, [0, 0.45]);
      seg(33, 48, 33, 57, 2.6, 2.6, [0, 0.45]);
      ell(33, 50, 4, 2.4, [0, 0.45]);
      ln(31.5, 49, 31.5, 57, 2, "w");
    });
    part(() => {
      poly([[9, 32], [57, 32], [54, 40], [47, 46], [39, 49], [27, 49], [19, 46], [12, 40]], [0, 0.4]);
      ell(33, 45, 14, 3.4, (x, y, i, j) => (i % 4 === 0 && j % 3 === 0) ? "k" : 0.12);
      bln(13.5, 35, 15, 41, 20, 44, 2.4, "w");
      ln(22, 45.5, 25, 46.5, 2, "w");
      for (const x of [22, 33, 44]) bln(x, 37, x + (x - 33) * 0.02, 43, x - (x - 33) * 0.22, 48, 1.2);
    });
    part(() => ell(33, 32, 24, 5, 0.3));
    function cube(x, y, s) {
      part(() => {
        poly([[x, y - s], [x + s + 1, y - s / 2], [x, y], [x - s - 1, y - s / 2]], "w");
        poly([[x - s - 1, y - s / 2], [x, y], [x, y + s], [x - s - 1, y + s / 2]], 0.12);
        poly([[x, y], [x + s + 1, y - s / 2], [x + s + 1, y + s / 2], [x, y + s]], 0.42);
        ln(x - s - 1, y - s / 2, x, y, 1); ln(x, y, x + s + 1, y - s / 2, 1); ln(x, y, x, y + s, 1);
      });
    }
    function onion(x, y, dx, dy) {
      part(() => {
        bez(x, y, x + dx, y - dy, x + dx * 2, y + 1, 1.5, 1.5, 0.82);
        bln(x + 1, y, x + dx, y - dy + 2, x + dx * 2 - 1, y + 1, 1.2, "w");
      }, "k", 1);
    }
    part(() => ell(33, 31, 20, 6, (x, y, i, j) => ((i * 3 + j * 5) % 11 < 2) ? "k" : 0.2));
    cube(22, 27, 5); cube(34, 23, 5); cube(45, 27, 5);
    onion(13, 30, 6, 8);
    cube(29, 31, 5); cube(40, 32, 5); cube(17, 33, 4);
    onion(34, 27, 6, 7); onion(43, 34, 5, 6); onion(21, 35, 5, 4);
    for (const [x, y] of [[28, 25], [47, 30], [34, 35]]) part(() => { ell(x, y, 2.8, 2.3, [0.75, 1]); ell(x - 0.9, y - 0.8, 0.8, 0.6, "w"); dot(x + 0.7, y + 0.3, 1, "w"); });
    for (const [x, y] of [[20, 29], [40, 25], [50, 33], [27, 36]]) { ln(x - 0.3, y + 0.4, x + 1.6, y - 1.2, 3.4, "k"); dot(x + 0.6, y - 0.4, 0.8, "w"); }
    curve(10, 32, 33, 43, 56, 32, () => {});
    for (let x = 10; x < 56; x++) {
      const yy = u => 32 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 33) / 24, 2)));
      ln(x, yy(x) + 1.3, x + 1, yy(x + 1) + 1.3, 2, "k");
      ln(x, yy(x), x + 1, yy(x + 1), 2.6, "w");
    }
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : f >= 24 && f < 40 ? Math.sin((f - 24) / 16 * Math.PI) : 0;
    const ly = 12 + Math.round(sq * 2), h = 9 - sq * 2.5;
    part(() => {
      poly([[34, ly - 1], [56, ly - 8], [57, ly - 4], [53, ly + 4], [46, ly + h - 1], [39, ly + 5]], 0.65);
      poly([[35, ly], [55, ly - 6], [53, ly + 2], [46, ly + h - 2], [39, ly + 4]], 0.08);
      for (const [x, y] of [[40, 4], [46, 6], [51, 1]]) ln(45, ly - 1, x, ly + y - 1, 1.6);
      for (const [x, y] of [[42, 2], [44, 5], [50, 3], [52, -2]]) dot(x, ly + y - 1, 1.1);
    });
    for (const st of [6, 30]) {
      const d = (f - st + 48) % 48;
      if (d < 8) {
        const y = ly + 8 + d * 1.5;
        stroke(42, y - 1, 42, y + 0.8, 2.6, "w");
      } else if (d < 16) {
        const k = d - 8;
        pt(42 - k, 24 - k + k * k / 5, 1.3, "w"); pt(42 + k, 24 - k + k * k / 5, 1.3, "w");
        pt(42 - k / 2, 22 - k + k * k / 6, 1, "w"); pt(43 + k / 2, 22 - k + k * k / 6, 1, "w");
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
return ceviche_mono;
},
function(){
const sunekosuri_mono = (() => {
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
    const rub = Math.sin(ph * 2);
    const x = 30 + Math.round(5 * rub), lean = Math.round(3 * rub);
    const sq = Math.round(Math.abs(rub) * 1.5);
    const tw = Math.sin(ph * 4);
    part(() => {
      bez(x + 14, 46, x + 29, 46 - 4 * tw, x + 22 - lean, 25 - 3 * tw, 4, 6.5, [0.15, 0.7]);
      part(() => ell(x + 22 - lean, 24 - 3 * tw, 5.5, 5.5, [0, 0.25]), "k", 0);
      bln(x + 20, 44, x + 27, 40, x + 23 - lean, 31 - 3 * tw, 1.3);
    });
    part(() => {
      poly([[x - 18 + lean, 31 + sq], [x - 17 + lean * 2, 10 + sq], [x - 4 + lean, 22 + sq]], [0.2, 0.55]);
      poly([[x - 15 + lean, 27 + sq], [x - 15 + lean * 2, 15 + sq], [x - 7 + lean, 23 + sq]], 0.65);
      poly([[x + 4 + lean, 21 + sq], [x + 16 + lean * 2, 11 + sq], [x + 17 + lean, 31 + sq]], [0.2, 0.55]);
      poly([[x + 7 + lean, 22 + sq], [x + 14 + lean * 2, 15 + sq], [x + 14 + lean, 27 + sq]], 0.65);
    });
    part(() => {
      ell(x, 40 + sq, 21 + sq, 20 - sq, [0.06, 0.62]);
      for (let k = 0; k < 18; k++) {
        const a = k * TAU / 18;
        const cx = x + (19.5 + sq) * Math.cos(a), cy = 40 + sq + (18.5 - sq) * Math.sin(a);
        seg(cx, cy, cx + 2.5 * Math.cos(a) - rub * 1.5, cy + 2.5 * Math.sin(a), 2, 0.4, Math.sin(a) + Math.cos(a) > 0.3 ? 0.55 : 0.14);
      }
      ell(x + lean, 50, 13, 9, (px, py) => py > 55 ? 0.2 : "w", true);
      for (const [dx, dy] of [[-13, -9], [-10, -12], [-4, -14], [3, -13], [9, -11], [14, -5], [16, 3], [-17, -1], [-16, 8], [15, 10]]) ln(x + dx + lean, 40 + sq + dy, x + dx + lean + 1.8 - rub, 40 + sq + dy + 2.8, 1.4);
    }, "k", 3);
    const fx = x + lean * 2, fy = 37 + sq;
    const blink = f % 24 > 8 && f % 24 < 16;
    ell(fx, fy + 3, 14, 9, (px, py) => Math.hypot((px - fx) / 14, (py - fy - 3) / 9) < 0.82 ? 0.08 : null, true);
    for (const s of [-1, 1]) {
      const ex = fx + s * 8;
      if (blink) {
        ln(ex - 3, fy + 1, ex, fy - 2, 3); ln(ex, fy - 2, ex + 3, fy + 1, 3);
      } else {
        ell(ex, fy, 3.3, 4.1, "k"); ell(ex - 1, fy - 1.5, 1.25, 1.4, "w"); dot(ex + 1.2, fy + 1.8, 1.3, "w");
      }
      for (let k = -1; k <= 1; k++) ln(fx + s * 12 + k * 1.8 - 0.5, fy + 7.2, fx + s * 12 + k * 1.8 + 0.5, fy + 5, 1.4);
    }
    part(() => ell(fx, fy + 7, 6, 4.2, [0, 0.2]), "k", 1);
    poly([[fx - 1.8, fy + 3.6], [fx + 1.8, fy + 3.6], [fx, fy + 6]], "k");
    ln(fx, fy + 6, fx - 2.2, fy + 8, 1.6); ln(fx, fy + 6, fx + 2.2, fy + 8, 1.6);
    ell(fx, fy + 9, 1.3, 1.1, 0.7);
    for (const s of [-1, 1]) part(() => {
      ell(x + s * 9 - lean, 58, 6, 4, [0, 0.3]);
      ln(x + s * 9 - lean - 2, 59, x + s * 9 - lean - 2, 62, 1.6); ln(x + s * 9 - lean + 2, 59, x + s * 9 - lean + 2, 62, 1.6);
    });
    if (Math.abs(rub) > 0.6) {
      const s = rub > 0 ? -1 : 1, bx = x + s * 25;
      for (const [dy, l] of [[-4, 4], [2, 6], [8, 3]]) stroke(bx, 40 + dy, bx + s * l, 40 + dy, 2, "k");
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
return sunekosuri_mono;
},
function(){
const jikatabi_mono = (() => {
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
    const up1 = Math.max(0, Math.sin(ph * 2)), up2 = Math.max(0, -Math.sin(ph * 2));
    const weave = (x, y, i, j) => (i % 4 === 0 && j % 4 === 0) || (i % 4 === 2 && j % 4 === 2) ? 0.3 : 0.84;
    function boot(cx, lift, m) {
      const l = Math.round(lift * 5);
      const P = pts => pts.map(([x, y]) => [cx + x * m, y - l]);
      part(() => {
        poly(P([[-8, 10], [8, 10], [9, 32], [13, 44], [14, 52], [-13, 52], [-12, 42], [-8, 32]]), weave);
        poly(P([[-8, 10], [8, 10], [8, 14], [-8, 14]]), 0.25);
        ln(cx - 8 * m, 14.4 - l, cx + 8 * m, 14.4 - l, 2);
        bln(cx - 5 * m, 17 - l, cx - 7 * m, 26 - l, cx - 6 * m, 33 - l, 2.4, "w");
        bln(cx - 9 * m, 41 - l, cx - 4 * m, 44 - l, cx + 2 * m, 42 - l, 1.6, "w");
        for (let y = 17; y < 40; y += 2.6) ln(cx + 3 * m, y - l, cx + 3 * m, y + 1.2 - l, 1.6, "w");
      }, "w", 1);
      for (let k = 0; k < 4; k++) part(() => {
        rect(cx + (m > 0 ? -9 : 6), 17 + k * 5 - l, 4, 2.6, "w");
        dot(cx + (m > 0 ? -5.8 : 5.8), 18.2 + k * 5 - l, 1.2);
      });
      for (const toe of [
        [[-13, 49], [-8, 46], [-2, 47], [0, 52], [0, 56], [-13, 56]],
        [[3, 51], [6, 46], [11, 47], [14, 52], [14, 56], [3, 56]]
      ]) {
        const xs = toe.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
        part(() => {
          poly(P(toe), weave);
          ln(cx + (lo + 3) * m, 49.4 - l, cx + (lo + 6.5) * m, 48 - l, 2.2, "w");
        }, "w", 1);
        part(() => {
          poly(P([[lo - 1, 54], [hi + 1, 54], [hi + 1, 58], [hi - 1, 61], [lo + 1, 61], [lo - 1, 58]]), "k");
          ln(cx + (lo + 0.4) * m, 55.6 - l, cx + (hi - 0.4) * m, 55.6 - l, 2, "w");
          for (let x = lo + 2; x < hi; x += 3) ln(cx + x * m, 58.6 - l, cx + x * m, 60 - l, 1.6, "w");
        });
      }
    }
    boot(19, up1, 1);
    boot(48, up2, -1);
    for (const [st, x] of [[24, 19], [0, 48]]) {
      const d = (f - st + 48) % 48;
      if (d < 11) {
        for (const s of [-1, 1]) {
          const cx = x + s * (12 + d * 0.3), cy = 59 - d * 0.6, r = 1.3 + d * 0.16;
          if (d < 7) part(() => ell(cx, cy, r + 0.6, r, [0, 0.35]));
          else { pt(cx, cy, 1.6, "w"); pt(cx + s, cy - 2, 1.1, "w"); pt(cx - 1, cy - 3, 1.1, "k"); }
        }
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
return jikatabi_mono;
},
function(){
const tenrec_mono = (() => {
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
    const nose = Math.round(2.2 * Math.max(0, Math.sin(ph * 2)));
    const vib = f % 24 < 14 ? (f % 2 ? 1 : -1) : 0;
    for (const x of [19, 41]) part(() => seg(x + 4, 47, x + 5, 56, 2.6, 2.2, 0.45));
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (1.05 + k * 0.062);
      const x = 27 + 18 * Math.cos(a), y = 41 + 14 * Math.sin(a);
      part(() => seg(x, y, x + 7 * Math.cos(a) - 3, y + 7 * Math.sin(a), 1.8, 0.4, k % 2 ? "w" : "k"), "k", 1);
    }
    for (let k = 0; k < 7; k++) {
      const a = -2.25 + k * 0.23;
      const x = 38 + 5 * Math.cos(a), y = 34 + 5 * Math.sin(a), L = 13 + (k % 2) * 3, j = k % 2 ? vib : -vib;
      part(() => {
        seg(x, y, x + L * Math.cos(a) + j, y + L * Math.sin(a), 1.8, 0.5, "w");
        seg(x, y, x + 5 * Math.cos(a), y + 5 * Math.sin(a), 1.2, 1, "k");
      }, "k", 2);
    }
    part(() => {
      ell(27, 42, 20, 14, (x, y, i, j) => (i + j * 2) % 7 === 0 && y < 38 ? 0.45 : 0.88);
      poly([[36, 32], [48, 33], [55, 40], [61, 47 + nose], [58, 51 + nose], [48, 51], [37, 50]], 0.86);
      const stripe = (a, b, c, d, e, h, w) => { bez(a, b, c, d, e, h, w + 0.5, w + 0.5, "k", true); bez(a, b, c, d, e, h, w, w, "w", true); };
      stripe(9, 38, 24, 27, 42, 33, 1.7);
      stripe(9, 46, 25, 39, 43, 43, 1.5);
      stripe(14, 53, 28, 49, 40, 51, 1.1);
      bez(40, 34, 49, 38, 60, 48 + nose, 1.4, 0.7, "w", true);
      for (let k = 0; k < 60; k++) {
        const x = 9 + (k * 17) % 37, y = 31 + (k * 11) % 23;
        ln(x, y, x - 1.3, y + 1.1, 1.3, k % 2 ? "w" : "k", true);
      }
    });
    poly([[46, 45], [54, 45], [59, 50 + nose], [50, 51], [44, 49]], 0.1);
    part(() => { ell(41, 36, 3.6, 4.2, [0, 0.35]); ell(41, 37, 1.7, 2.3, 0.65); });
    part(() => ell(49, 42, 2.8, 3, "k"), "w", 2);
    if (f % 48 >= 40 && f % 48 < 43) { rect(46.5, 39.5, 6, 5, "k"); ln(47, 42, 51.5, 42, 2, "w"); }
    else ell(48.2, 41, 0.9, 0.9, "w");
    part(() => { ell(60, 49 + nose, 2.4, 2.4, "k"); dot(59.4, 48.4 + nose, 1.1, "w"); }, "w", 1);
    bln(54, 46, 56, 43, 59.5, 42, 1.2);
    bln(55, 49, 57.5, 52, 58, 55, 1.2);
    for (const x of [16, 36]) part(() => {
      seg(x, 50, x + 1, 57, 3.2, 2.6, [0, 0.45]);
      seg(x + 1, 58, x + 4, 58, 1.9, 1.7, [0, 0.35]);
      ln(x + 2.6, 57.4, x + 2.6, 59.6, 1.2); ln(x + 4.4, 57.4, x + 4.4, 59.6, 1.2);
    });
    if (f % 24 < 14) {
      const r = 4 + (f % 8);
      for (let a = -1.9; a <= -0.82; a += 0.12) {
        if (Math.abs(a + 1.3) < 0.12) continue;
        stroke(43 + (14 + r) * Math.cos(a), 33 + (14 + r) * Math.sin(a), 43 + (14 + r) * Math.cos(a + 0.05), 33 + (14 + r) * Math.sin(a + 0.05), 2, "k");
      }
    }
    if (nose >= 2) { pt(61, 56, 1.4, "k"); pt(58, 58, 1.1, "k"); pt(63, 53, 1.1, "k"); }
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
return tenrec_mono;
},
function(){
const injera_platter_mono = (() => {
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
    const bubbles = (x, y, i, j) => {
      const a = (i + 3 * Math.floor(j / 4)) % 6, b = j % 4;
      return (a === 0 && b === 0) || (a === 1 && b === 0) ? "k" : 0.16;
    };
    part(() => { ell(33, 44, 31, 17, [0.55, 1]); ell(33, 42, 30, 15.5, 0.62); ell(33, 42, 29, 14.6, "k"); });
    part(() => ell(33, 41, 28, 14, bubbles));
    function stew(x, y, rx, ry, tone, bits) {
      part(() => {
        ell(x, y, rx, ry, [Math.max(0, tone - 0.2), Math.min(1, tone + 0.25)]);
        ell(x - 2, y - 2, rx * 0.55, ry * 0.6, tone);
        for (let k = 0; k < bits.length; k++) {
          const bx = x + Math.round((k % 3 - 1) * rx * 0.45), by = y + ((k * 3) % 5) - 2;
          ell(bx, by, 2, 1.6, "k"); ell(bx, by, 1.4, 1.05, bits[k]);
          dot(bx - 0.6, by - 0.5, 0.8, "w");
        }
      });
    }
    stew(33, 32, 9, 5, 0.72, [0.6, 0.3, 0.8, 0.45]);
    stew(17, 38, 8, 5, 0.15, [0.1, 0.45, "w"]);
    stew(49, 38, 8, 5, 0.6, [0.4, 0.15, 0.8]);
    stew(21, 49, 8, 5, 0.42, [0.65, 0.9, 0.2]);
    stew(33, 41, 7, 4.5, 0.05, ["w", 0.55, 0.8]);
    stew(45, 49, 8, 5, 0.85, [0.7, 0.55, 0.25]);
    stew(33, 50, 6, 3.6, 0.92, [0.6, 0.75]);
    const up = Math.round(9 * Math.max(0, Math.sin(ph - 0.3)));
    const x = 49, y = 22 - up;
    part(() => poly([[x - 9, y - 1], [x - 3, y - 5], [x + 3, y - 3], [x + 10, y - 5], [x + 11, y + 3], [x + 5, y + 10], [x - 4, y + 9], [x - 10, y + 5]], bubbles), "k", 3);
    part(() => { ell(x, y - 1, 6, 3.6, 0.72); ell(x - 2, y - 2, 2, 1.6, 0.25); ell(x + 3, y, 2, 1.6, "k"); dot(x + 2.4, y - 0.5, 1, "w"); dot(x - 2.5, y - 2.5, 1, "w"); });
    part(() => {
      poly([[x - 10, y + 2], [x - 4, y], [x + 4, y + 3], [x + 8, y + 8], [x + 3, y + 11], [x - 5, y + 10]], bubbles);
      bln(x - 8, y + 3, x - 1, y + 3, x + 5, y + 9, 1.4);
    });
    for (const [sx, p] of [[11, 0], [27, 2.2], [39, 4]]) {
      for (let k = 0; k < 9; k++) {
        const yy = 25 - k - ((f + Math.round(p * 7)) % 12);
        if (yy > 6 && k % 4 !== 3) pt(sx + Math.round(2 * Math.sin(yy * 0.45 + ph + p)), yy, 1, "k");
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
return injera_platter_mono;
},
function(){
const welder_mono = (() => {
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
    const flash = f % 6 < 3, hx = 47, hy = 50;
    const denim = [0.45, 0.85];
    part(() => {
      rect(34, 52, 30, 5, 0.3);
      rect(34, 57, 30, 4, 0.72);
      ln(34, 52, 63, 52, 2, "w");
      ln(47.5, 52, 47.5, 60, 2.6);
      for (const x of [38, 57, 61]) dot(x, 59, 1.2, "w");
    });
    ln(42, 52.4, 48, 52.4, 3, "w");
    part(() => { rect(37, 61, 4, 4, 0.85); rect(58, 61, 4, 4, 0.85); });
    part(() => {
      seg(18, 46, 9, 53, 4.5, 3.6, denim);
      seg(9, 53, 10, 60, 3.4, 3, denim);
      seg(20, 46, 29, 50, 5, 4, denim);
      seg(29, 50, 28, 60, 3.8, 3.2, denim);
    });
    part(() => { ell(12, 62, 6, 3, "k"); ell(31, 62, 6, 3, "k"); ln(8, 61, 12, 60.4, 1.8, "w"); ln(27, 61, 31, 60.4, 1.8, "w"); });
    part(() => seg(16, 43, 26, 29, 8.5, 9, [0.3, 0.8]));
    part(() => {
      poly([[22, 27], [33, 31], [31, 44], [33, 54], [20, 55], [17, 44]], (x, y, i, j) => (i * 7 + j * 3) % 13 === 0 ? 0.75 : 0.2);
      ln(23, 31, 29, 33, 2);
      ln(20, 45.5, 30, 45.5, 2.4);
      for (let y = 35; y < 53; y += 3) dot(29.6, y, 1.2);
    }, "k", 3);
    part(() => { ell(29, 19, 8.5, 8.5, [0, 0.35]); ell(25, 16, 8, 6, [0.75, 1]); });
    part(() => {
      poly([[28, 10], [38, 12], [43, 21], [40, 31], [30, 29], [27, 19]], (x, y) => x + y < 50 ? 0.6 : 0.9);
      poly([[31, 16], [42, 18.4], [42, 24], [31, 23]], "k");
      poly([[32, 17], [41, 19], [41, 23], [32, 22]], flash ? 0.05 : 0.6);
      ln(33, 18.4, 36, 19.2, 2, flash ? "k" : "w");
      ell(30, 19, 1.8, 1.8, "w"); dot(30, 19, 1.2);
      bln(29, 11.6, 34, 11.2, 37.6, 13.4, 1.8, "w");
    }, "k", 3);
    part(() => {
      seg(26, 32, 30, 42, 3.8, 3.2, [0.2, 0.75]);
      seg(30, 42, 38, 42, 3.2, 2.8, [0.2, 0.75]);
      part(() => { ell(40, 43, 3.8, 3.6, [0.55, 0.95]); ln(38, 42, 42, 41.6, 1.4, "w"); });
    }, "k", 3);
    part(() => { seg(40, 43, 44, 47, 1.6, 1.4, 0.55); seg(44, 47, hx, hy, 0.8, 0.8, "k"); }, "k", 1);
    const r = [7, 5, 8, 4, 6, 3][f % 6];
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + (f % 2) * 0.4, len = k % 2 ? r * 0.6 : r;
      stroke(hx + 2 * Math.cos(a), hy + 2 * Math.sin(a), hx + len * Math.cos(a), hy + len * Math.sin(a), 2.2, "w");
    }
    pt(hx, hy, flash ? 5 : 3.4, "w");
    for (let k = 0; k < 14; k++) {
      const t = (f + k * 7) % 16;
      const a = -2.5 + ((k * 5) % 14) * 0.155, v = 1.2 + (k % 4) * 0.35;
      const x = hx + Math.cos(a) * v * t, y = hy + Math.sin(a) * v * t + 0.11 * t * t;
      if (y > 64 || x > 65 || t < 2) continue;
      stroke(x, y, x - Math.cos(a) * (t < 8 ? 1.6 : 0.6), y - (Math.sin(a) + 0.1 * t) * (t < 8 ? 1.6 : 0.6), t < 11 ? 2 : 1.6, t < 8 ? "w" : "k");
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
return welder_mono;
}
]);
