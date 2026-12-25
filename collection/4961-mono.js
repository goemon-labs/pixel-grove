window.pixelBatch("4961-mono",[
function(){
const liebig_condenser_mono = (() => {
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
    part(() => { rect(29, 29, 3, 31, 0.55); ln(29, 29, 29, 59, 1.6, "w"); rect(21, 60, 20, 3, "k"); ln(23, 60.6, 38, 60.6, 1.4, "w"); });
    part(() => { rect(6, 58, 16, 4, 0.7); rect(11, 52, 6, 6, 0.25); rect(9, 51, 10, 2, "k"); });
    const fl = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    part(() => { poly([[9.5, 51], [12, 44.5 - fl], [14, 47], [16, 43.5 + fl], [18.5, 51]], 0.62); poly([[12, 51], [14, 46 - fl], [16, 51]], "w"); }, "k", 1);
    part(() => { rect(11, 16, 6, 16, "w"); ell(14, 36, 10.5, 10.5, "w"); });
    part(() => {
      shape(5, 35, 23, 45, (x, y) => Math.hypot(x - 14, y - 36) <= 9 && y >= 34.6 ? 0.55 : null);
      ln(5.6, 35, 22.4, 35, 2.4);
    }, "k", 0);
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 16;
      const bx = 8 + (k * 7) % 13, by = 43 - t * 0.6;
      if (by > 35.5) { ell(bx, by, 1.2, 1.2, "k"); ell(bx, by, 0.75, 0.75, "w"); }
    }
    bln(8, 31, 4.8, 35, 7, 41, 1.6);
    part(() => rect(10, 12, 8, 5, (x, y, i, j) => i % 3 === 0 && j % 2 === 0 ? "k" : 0.4));
    for (let k = 0; k < 4; k++) {
      const y = 34 - ((f + k * 6) % 24);
      if (y > 17) { const x = 13 + Math.round(Math.sin(y * 0.8 + k)); ell(x, y, 1.1, 1.1, "k"); ell(x, y, 0.5, 0.5, "w"); }
    }
    part(() => { seg(27, 25, 32, 15, 1.8, 1.8, 0.3); seg(43, 31, 39, 40, 1.8, 1.8, 0.3); });
    part(() => seg(14, 14, 22, 17, 2.6, 2.6, "w"));
    part(() => seg(22, 17, 49, 35, 6.4, 6.4, [0.15, 0.75]));
    seg(21, 17, 51, 36, 2.8, 2.8, "k");
    seg(21, 17, 51, 36, 2.1, 2.1, "w");
    ln(25, 13.6, 45, 26.6, 1.8, "w");
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 48 / 7) % 24) / 24;
      const x = 47 - 23 * t, y = 34 - 15.5 * t;
      ln(x + 2, y - 3, x + 3.2, y - 2.2, 2.2, "w"); ln(x - 3.4, y + 1.8, x - 2.2, y + 2.6, 2.2, "w");
    }
    for (const t0 of [0, 12]) {
      const t = ((f + t0) % 24) / 24;
      ell(22 + 28 * t, 17 + 18.6 * t, 1.5, 1.3, "k");
    }
    part(() => seg(49, 35, 54, 39, 2.4, 1.8, "w"));
    part(() => {
      rect(51, 44, 8, 4, "w");
      poly([[51, 47], [59, 47], [63, 54], [63, 62], [47, 62], [47, 54]], "w");
    });
    const lv = 55 - (f % 24 > 12 ? 1 : 0);
    rect(48.6, lv, 13.6, 7, 0.55);
    ln(48.6, lv, 61.4, lv, 2.2);
    bln(49.2, 53, 49, 55, 49.2, 58, 1.8, "w");
    const d = f % 12;
    const y = d < 5 ? 40 + (d > 2 ? 1 : 0) : 41 + (d - 5) * 2.2;
    ell(54, y + 0.4, 1.3, 1.7, "k"); dot(53.6, y, 0.8, "w");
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
return liebig_condenser_mono;
},
function(){
const eye_patch_medical_mono = (() => {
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
    const t = f % 48;
    const lift = t < 10 ? Math.round((10 - t) * 0.8) : t > 40 ? Math.round((t - 40) * 1.0) : 0;
    const sq = t >= 10 && t < 16 ? [3, 2, 1, -1, -1, 0][t - 10] : 0;
    const cx = 29, cy = 35 - lift;
    function tape(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), nx = -dy / d * 3.4, ny = dx / d * 3.4;
      part(() => {
        poly([[cx + x0 + nx, cy + y0 + ny], [cx + x1 + nx, cy + y1 + ny], [cx + x1 - nx, cy + y1 - ny], [cx + x0 - nx, cy + y0 - ny]], (x, y, i, j) => i % 4 === 0 && j % 4 === 0 ? "k" : "w");
        ln(cx + x0 - nx * 0.6, cy + y0 - ny * 0.6, cx + x1 - nx * 0.6, cy + y1 - ny * 0.6, 1.2);
      });
    }
    tape(-22, -15, -8, -7); tape(22, -15, 8, -7); tape(-20, 17, -8, 9); tape(20, 17, 8, 9);
    part(() => ell(cx, cy, 22 + sq, 17 - sq, [0.08, 0.6]), "k", 3);
    for (let a = 0; a < 44; a += 2) {
      const p = a * TAU / 44, q = (a + 0.9) * TAU / 44;
      ln(cx + (18.5 + sq) * Math.cos(p), cy + (13.5 - sq) * Math.sin(p), cx + (18.5 + sq) * Math.cos(q), cy + (13.5 - sq) * Math.sin(q), 1.6);
    }
    part(() => {
      ell(cx, cy, 14 + sq, 10 - sq, (x, y) => ((x - cx + (y - cy)) > 10 ? 0.18 : "w"));
      for (let y = -8; y <= 8; y += 2.5) for (let x = -12; x <= 12; x += 2.5) if (x * x / 144 + y * y / 64 < 1) dot(cx + x, cy + y, 0.8);
    });
    bln(cx - 9, cy - 3, cx - 7, cy - 7, cx - 2, cy - 8, 2.4, "w");
    const tw = t >= 16 && t < 40 ? Math.sin((t - 16) / 24 * Math.PI * 3) : 0;
    const sx = 53, sy = 49;
    function star(r, c) {
      const p = [];
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 - Math.PI / 2, rr = k % 2 ? r * 0.48 : r;
        p.push([sx + rr * Math.cos(a), sy + rr * Math.sin(a)]);
      }
      poly(p, c);
    }
    part(() => star(13.5, "w"), "k", 3);
    part(() => star(10, (x, y) => (x - sx) + (y - sy) > 1 ? 0.35 : 0.06), "k", 2);
    ell(sx - 2.8, sy + 0.6, 0.9, 1.3, "k"); ell(sx + 2.8, sy + 0.6, 0.9, 1.3, "k");
    bln(sx - 2, sy + 3, sx, sy + 5.4, sx + 2, sy + 3, 1.6);
    if (tw > 0.2) spark(61, 37, 1 + tw * 3);
    if (tw < -0.2) spark(43, 59, 1 - tw * 3);
    if (t >= 10 && t < 16) {
      const d = t - 10;
      for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1], [-1, 0]]) stroke(cx + dx * (20 + d), cy + dy * (15 + d), cx + dx * (23 + d), cy + dy * (18 + d), 2.2, "k");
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
return eye_patch_medical_mono;
},
function(){
const counting_fingers_mono = (() => {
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
    const step = Math.floor(f / 4.8);
    const skin = [0, 0.4];
    function bend(i) {
      const s = f / 4.8;
      return clamp(s - i, 0, 1) - clamp(s - 5 - i, 0, 1);
    }
    part(() => seg(34, 49, 34, 54, 10, 9.5, skin));
    part(() => { rect(22, 57, 25, 7, (x, y, i, j) => i % 4 < 2 ? 0.85 : 0.6); rect(22, 57, 25, 2.4, "w"); ln(22, 59.2, 46, 59.2, 1.6); });
    part(() => {
      poly([[19, 35], [50, 35], [50, 46], [44, 55], [25, 55], [19, 47]], 0.08);
      ell(34, 44, 15, 12, skin);
    });
    bln(24, 43, 29, 44, 33, 47, 1.4);
    bln(26, 40, 34, 41.6, 43, 39.4, 1.4);
    const tips = [];
    const F = [[23.5, 37, 17, 11], [31.5, 36, 31, 6], [39.5, 36, 42, 8], [47, 38, 53, 16]];
    F.forEach(([bx, by, tx, ty], j) => {
      const b = bend(j + 1);
      const w = j === 3 ? 3.2 : 3.9;
      const ex = bx + (tx - bx) * (1 - b * 0.9), ey = by + (ty - by) * (1 - b) + 7 * b;
      part(() => {
        if (b < 0.5) {
          seg(bx, by, ex, ey, w + 0.2, w - 0.3, skin);
          const mx = bx + (ex - bx) * 0.55, my = by + (ey - by) * 0.55;
          ln(mx - 2, my, mx + 1.4, my + 0.3, 1.4);
          ell(ex, ey + 1, 1.8, 2.4, "k"); ell(ex, ey + 1, 1.2, 1.8, "w");
        } else {
          ell(bx, 37, w + 0.5, 4.5 + (1 - b) * 4, skin);
          ell(bx, 41, w - 0.2, 3.4, [0.1, 0.55]);
          ln(bx - 1.8, 39, bx + 1.8, 39, 1.4);
        }
      });
      tips[j + 1] = [ex, ey - 4];
      if (b >= 0.5) tips[j + 1] = [bx, 33];
    });
    const b0 = bend(0);
    const ex = 9 + 23 * b0, ey = 31 + 13 * b0;
    part(() => {
      seg(22, 49, 18 + 6 * b0, 43 + 3 * b0, 5.6, 4.6, skin);
      seg(18 + 6 * b0, 43 + 3 * b0, ex, ey, 4.4, 3.5, skin);
      ell(ex, ey, 2, 2.2, "k"); ell(ex, ey, 1.4, 1.6, "w");
    }, "k", 3);
    tips[0] = b0 < 0.5 ? [ex - 1, ey - 6] : [ex, ey - 1];
    for (let i = 0; i < 5; i++) {
      if (bend(i) < 0.6) continue;
      const fresh = step === i + 1;
      const [x, y] = tips[i];
      spark(x, Math.max(y, 5.4), fresh ? 2.6 : (f + i * 3) % 12 < 6 ? 2 : 1.3);
    }
    if (f >= 26 && f < 34) { spark(8, 14, f < 29 ? 2.2 : 1.3); spark(61, 27, f > 29 ? 2.2 : 1.3); }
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
return counting_fingers_mono;
},
function(){
const rodeo_machine_mono = (() => {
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
    const a = 0.3 * Math.sin(ph * 2), lift = Math.round(2 * Math.cos(ph * 4));
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [34 + (x - 34) * c - (y - 33) * s, 33 + (x - 34) * s + (y - 33) * c + lift];
    const P = pts => pts.map(p => R(p[0], p[1]));
    const sg = (x0, y0, x1, y1, r0, r1, col) => { const p = R(x0, y0), q = R(x1, y1); seg(p[0], p[1], q[0], q[1], r0, r1, col); };
    const el = (x, y, rx, ry, col) => { const p = R(x, y); ell(p[0], p[1], rx, ry, col); };
    const hide = [0.5, 0.95];
    part(() => { ell(34, 58, 30, 7, 0.7); rect(4, 58, 61, 3, 0.7, true); ell(34, 56, 27, 5, [0.05, 0.45]); });
    for (const x of [15, 34, 53]) ln(x, 52, x + (x - 34) * 0.15, 60, 1.4);
    part(() => ell(34, 55, 9, 3, "k"));
    part(() => {
      const p = R(34, 40);
      seg(34, 54, p[0], p[1], 4.5, 4, [0.05, 0.65]);
      for (let k = 0.25; k < 0.8; k += 0.25) {
        const x = 34 + (p[0] - 34) * k, y = 54 + (p[1] - 54) * k;
        ln(x - 4, y, x + 4, y, 2.6);
      }
    });
    const tw = 4 * Math.sin(ph * 4);
    part(() => { sg(15, 27, 8, 29 + tw / 2, 1.4, 1.2, 0.75); sg(8, 29 + tw / 2, 7, 38 + tw, 1.2, 1, 0.75); el(7, 40 + tw, 2.8, 3.6, "k"); });
    part(() => { sg(22, 32, 45, 32, 11.5, 10.5, hide); el(23, 30, 9, 9, hide); }, "k", 3);
    el(27, 37, 5, 3.6, "w");
    el(21, 29, 3, 2.6, "w");
    part(() => { sg(53, 27, 57, 21, 2.2, 1.6, 0.25); sg(57, 21, 55, 15, 1.6, 0.5, 0.25); });
    part(() => {
      poly(P([[44, 27], [52, 23], [60, 27], [63, 37], [61, 43], [54, 43], [47, 37]]), 0.62);
      el(59, 40, 5.6, 4.6, [0, 0.3]);
    }, "k", 3);
    part(() => { sg(47, 27, 43, 20, 2.4, 1.8, "w"); sg(43, 20, 46, 13, 1.8, 0.5, "w"); });
    part(() => { poly(P([[46, 28], [40, 29], [37, 34], [43, 35], [48, 32]]), 0.85); el(42, 32, 2.6, 1.4, 0.2); }, "w", 1);
    {
      for (const q of [R(53, 31), R(61, 31)]) { ell(q[0], q[1] + 0.5, 2.3, 2.7, "w"); ell(q[0], q[1] + 0.8, 1.5, 1.9, "k"); dot(q[0] - 0.6, q[1], 0.9, "w"); }
      for (const q of [R(57, 40), R(62, 40)]) ell(q[0] + 0.3, q[1] + 0.3, 1, 1.2, "k");
      const m = R(56, 43), n = R(61, 43);
      ln(m[0], m[1], n[0], n[1], 1.4);
      sg(50, 27.4, 55, 28.4, 0.7, 0.7, "k");
    }
    part(() => {
      poly(P([[24, 19], [29, 22], [38, 22], [42, 18], [44, 27], [40, 33], [27, 33], [23, 26]]), (x, y, i, j) => (i + j) % 6 < 1 || (i - j + 600) % 6 < 1 ? "k" : "w");
      sg(26, 31, 40, 31, 1.1, 1.1, "k");
      sg(30, 33, 30, 42, 1, 1, "k");
      const q = R(30, 43); ell(q[0], q[1], 2.4, 2.4, "k"); ell(q[0], q[1], 1.1, 1.1, "w");
    }, "k", 3);
    part(() => { sg(39, 20, 40, 14, 1.2, 1.2, 0.3); sg(37, 14, 43, 13, 1.7, 1.7, 0.85); });
    if (Math.abs(a) > 0.2) {
      const sx = a > 0 ? 1 : -1;
      const x = a > 0 ? 8 : 61, y = a > 0 ? 14 : 45;
      stroke(x - sx * 2, y, x + sx * 0.5, y - 5, 2.2, "k");
      stroke(x + sx * 2, y - 3, x + sx * 4.5, y - 8, 2.2, "k");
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
return rodeo_machine_mono;
},
function(){
const bottle_warmer_mono = (() => {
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
    const ready = f >= 24;
    const jig = Math.round(Math.sin(ph * 2) * 0.6);
    const tube = (x0, w, d) => x => { const u = (x - x0) / w; return u < 0.12 ? d + 0.2 : u < 0.28 ? 0 : u < 0.62 ? d : u < 0.85 ? d + 0.22 : d + 0.45; };
    part(() => ell(33 + jig, 9, 4.6, 6, [0.15, 0.75]));
    part(() => { rect(25 + jig, 13, 17, 6, tube(25 + jig, 17, 0.45)); for (let x = 27; x < 41; x += 2.6) ln(x + jig, 13.4, x + jig, 17.6, 1.2); });
    function scalemarks(y0, y1) {
      for (let y = y0; y < y1; y += 3) ln(36.6 + jig, y, (y % 2 ? 39.6 : 41.6) + jig, y, 1.6);
    }
    part(() => {
      rect(23 + jig, 18, 21, 24, tube(23 + jig, 21, 0.06));
      rect(24 + jig, 25, 19, 17, (x) => x < 27 + jig ? "w" : x > 39 + jig ? 0.3 : 0.06);
      ln(24 + jig, 25, 42 + jig, 25, 1.4);
      scalemarks(22, 36);
      ln(26 + jig, 20, 26 + jig, 34, 2, "w");
    });
    part(() => {
      rect(14, 34, 39, 25, tube(14, 39, 0.14));
      ell(33, 58, 19.4, 4, tube(14, 39, 0.14));
      ln(14.5, 53.4, 51.5, 53.4, 1.6);
    });
    part(() => ell(33, 34, 20, 5, [0, 0.3]));
    ell(33, 34, 15.4, 3.6, "k");
    ell(33, 34.4, 14, 2.6, 0.55);
    part(() => {
      rect(23 + jig, 26, 21, 9, (x) => x < 27 + jig ? "w" : x > 39 + jig ? 0.3 : 0.06);
      scalemarks(28, 35);
      ln(26 + jig, 26, 26 + jig, 33, 2, "w");
    });
    {
      const yy = x => 34 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 20, 2)));
      for (let x = 13; x < 53; x++) {
        ln(x, yy(x) + 1.3, x + 1, yy(x + 1) + 1.3, 1.8, "k");
        ln(x, yy(x), x + 1, yy(x + 1), 2.6, "w");
      }
    }
    part(() => ell(33, 48, 6, 6, [0.2, 0.8]));
    part(() => ell(33, 48, 4, 4, ready ? "w" : 0.6));
    ell(31.6, 46.6, 1.1, 1.1, "w");
    const glow = (f % 24) % 12 < 6;
    if (glow) for (const [dx, dy] of [[-9, 0], [9, 0], [-7, -5], [7, -5], [-7, 5], [7, 5]]) stroke(33 + dx * 0.95, 48 + dy * 0.95, 33 + dx * 1.2, 48 + dy * 1.2, 2, ready ? "w" : "k");
    part(() => { rect(10, 45, 5, 8, 0.2); rect(52, 45, 5, 8, 0.6); });
    part(() => { rect(18, 61, 7, 3, "k"); rect(42, 61, 7, 3, "k"); });
    for (const [sx, p] of [[15, 0], [20, 9], [47, 4], [53, 13]]) {
      const t = (f + p) % 16;
      const y = 29 - t;
      for (let k = 0; k < 7; k++) {
        const yy = y - k;
        if (yy < 5) continue;
        pt(sx + Math.round(2 * Math.sin(yy * 0.5 + p)), yy, k > 1 && k < 5 ? 1.4 : 1, "k");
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
return bottle_warmer_mono;
},
function(){
const ayran_mono = (() => {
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
    const copper = x => { const u = (x - 14) / 35; return u < 0.1 ? 0.7 : u < 0.26 ? 0.1 : u < 0.55 ? 0.45 : u < 0.8 ? 0.65 : 0.9; };
    part(() => { bez(46, 30, 63, 29, 58, 43, 3, 3, [0.15, 0.85]); bez(58, 43, 54, 52, 44, 50, 3, 2.6, [0.15, 0.85]); });
    part(() => { rect(14, 25, 35, 27, copper); ell(31, 51, 17.3, 6, copper); });
    part(() => { rect(22, 56, 19, 4, copper); ell(31, 60, 13, 3, copper); });
    for (const y of [32.4, 49.4]) { ln(14, y, 48, y, 2, "w"); ln(14, y + 1.4, 48, y + 1.4, 2.2); }
    for (let j = 0; j < 3; j++) for (let x = 17 + (j % 2) * 3; x < 47; x += 6) {
      const y = 37 + j * 4;
      const lit = Math.abs(x - 14 - ((f * 1.2) % 48)) < 4;
      ell(x + 0.3, y + 0.4, 2.1, 1.9, "k");
      ell(x - 0.1, y - 0.1, lit ? 1.8 : 1.3, lit ? 1.6 : 1.1, "w");
    }
    part(() => ell(31, 25, 19, 4.5, [0.05, 0.7]));
    const s = Math.sin(ph * 2);
    const foam = (x, y) => y > 22 && x > 27 ? 0.14 : y > 24 ? 0.12 : "w";
    part(() => {
      ell(31, 23, 16.5, 4.5, foam);
      ell(22, 19 - s, 8, 7, foam);
      ell(33, 15 + s, 10, 8.5, foam);
      ell(42, 20 - s * 0.5, 7, 6, foam);
      ell(16, 23, 5, 3.5, foam);
    });
    bln(15.5, 19 - s, 17, 13 - s, 24, 13.6 - s, 1.2);
    bln(37, 9 + s, 44, 11 + s, 42.6, 17, 1.2);
    part(() => {
      const d = Math.round(3 + 3 * Math.sin(ph));
      seg(17, 24, 16, 34 + d, 3.2, 2.6, "w");
      ell(16, 34 + d, 3.2, 3.6, (x, y) => x > 16.6 ? 0.15 : "w");
      seg(40, 26, 40, 33 - d / 2, 2.4, 2, "w");
    });
    for (const [x, y, p] of [[20, 20, 0], [28, 15, 9], [38, 13, 17], [44, 20, 25], [31, 22, 33], [24, 24, 41]]) {
      const t = (f + p) % 24;
      if (t < 9) { const r = 1 + t / 5; ell(x, y, r + 0.45, r + 0.45, "k"); ell(x, y, r - 0.25, r - 0.25, "w"); }
      else if (t < 12) { pt(x - 3, y - 2, 1, "k"); pt(x + 3, y - 2, 1, "k"); pt(x, y - 4, 1, "k"); }
    }
    const w = Math.round(Math.sin(ph));
    for (const [x0, y0, x1, y1] of [[40, 13, 53 + w, 6], [41, 14, 55, 17 + w], [39, 12, 41 + w, 4]]) part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = (x1 - x0) * 0.32, dy = (y1 - y0) * 0.32;
      poly([[x0, y0], [mx + dy, my - dx], [x1, y1], [mx - dy, my + dx]], 0.78);
      ln(x0, y0, mx + dx, my + dy, 1.8, "w");
    });
    const d = f % 24;
    ell(47.6, 36.5 + d * 0.8, 1.4, 2, "k"); ell(47.6, 36.6 + d * 0.8, 0.8, 1.3, "w");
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
return ayran_mono;
},
function(){
const shell_necklace_mono = (() => {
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
    const sway = Math.sin(ph * 2);
    const P = t => {
      const a = Math.PI * (1 - t);
      return [34 + 25 * Math.cos(a) + sway * 1.5 * Math.sin(t * Math.PI), 13 + 40 * Math.pow(Math.sin(a), 0.85)];
    };
    let q = P(0);
    for (let k = 1; k <= 30; k++) { const p = P(k / 30); ln(q[0], q[1], p[0], p[1], 2.6); q = p; }
    for (const x of [9, 59]) { part(() => ell(x, 11, 3.2, 3.2, [0, 0.55])); ell(x, 11, 1.2, 1.2, "k"); }
    for (const t of [0.07, 0.19, 0.31, 0.43, 0.57, 0.69, 0.81, 0.93]) {
      const [x, y] = P(t);
      part(() => { ell(x, y, 3.4, 3.4, [0.65, 1]); ell(x - 1.1, y - 1.1, 1, 1, "w"); });
    }
    function fan(x, y, r, tilt, pink) {
      part(() => {
        const p = [[x - 2, y - 3]];
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI * (0.12 + 0.76 * k / 8) + tilt, rr = r + (k % 2 ? 0 : 1.2);
          p.push([x + rr * Math.cos(a) * 1.15, y - 2 + rr * Math.sin(a)]);
        }
        p.splice(1, 0, [x + 2, y - 3]);
        poly(p, pink ? [0.2, 0.62] : [0, 0.22]);
        for (const k of [-2, -1, 0, 1, 2]) {
          const a = Math.PI / 2 + tilt + k * 0.42;
          ln(x, y - 2, x + r * Math.cos(a), y - 2 + r * Math.sin(a), 1.2, pink ? "w" : "k");
        }
        ell(x, y - 2, 3, 2, "w");
        ln(x - 2, y - 1, x + 2, y - 1, 1);
      }, "k", 3);
    }
    const list = [[0.13, 6, false], [0.25, 7.5, true], [0.37, 8, false], [0.63, 8, false], [0.75, 7.5, true], [0.87, 6, false], [0.5, 10, true]];
    list.forEach(([t, r, pink], i) => {
      const [x, y] = P(t);
      const clack = Math.sin(ph * 4 + (i % 2 ? Math.PI : 0)) * 0.16 + (0.5 - t) * 0.9;
      fan(x, y + 2, r, clack, pink);
    });
    if (f % 12 < 3) {
      const [x, y] = P(f % 24 < 12 ? 0.31 : 0.69);
      for (const dx of [-1, 0, 1]) stroke(x + dx * 6, y + 6, x + dx * 8, y + 8, 2, "k");
    }
    const i = Math.floor(f / 6) % 7;
    const [gx, gy] = P([0.13, 0.25, 0.37, 0.5, 0.63, 0.75, 0.87][i]);
    spark(gx - 2, gy + 3, [1, 2, 3, 3, 2, 1][f % 6]);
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
return shell_necklace_mono;
},
function(){
const roll_paper_dispenser_mono = (() => {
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
    const wood = d => (x, y) => Math.abs(((y + 1.2 * Math.sin(x * 0.3) + 100) % 4) - 2) < 0.22 ? "k" : d;
    part(() => poly([[5, 16], [13, 14], [16, 52], [4, 52]], 0.55));
    part(() => poly([[50, 14], [58, 16], [59, 52], [47, 52]], 0.55));
    part(() => {
      rect(12, 11, 40, 20, (x, y) => y < 13 ? 0.08 : y < 19 ? "w" : y < 23 ? 0.06 : y < 27 ? 0.2 : 0.42);
      ell(52, 20.5, 5, 10, [0, 0.3]);
      for (let x = 18; x < 48; x += 11) ln(x, 12, x, 14.6, 1.4);
    });
    ell(52, 20.5, 3.6, 7.6, "k"); ell(52, 20.5, 3, 6.9, "w"); ell(52, 20.5, 2.2, 4.8, "k"); ell(52, 20.5, 1.6, 4, 0.2); ell(52, 20.5, 1.1, 2.4, "k");
    const a = f * TAU / 24;
    dot(52 + 3.8 * Math.cos(a), 20.5 + 7.8 * Math.sin(a), 2);
    part(() => { for (const x of [10, 59]) { ell(x, 20, 3.4, 3.4, [0.1, 0.8]); dot(x, 20, 1.3); } });
    part(() => {
      rect(4, 52, 57, 5, 0.16);
      rect(4, 57, 57, 6, wood(0.55));
      for (let x = 9; x < 56; x += 13) ln(x, 54.4, x + 6, 54.4, 1.2);
      ln(4, 56.6, 60, 56.6, 1.8);
    });
    const len = f < 30 ? 2 + Math.round(f / 30 * 22) : 2;
    part(() => {
      rect(15, 29, 34, 6 + len, (x, y) => x < 18 ? "w" : x > 45 ? 0.3 : (y - 29) % 9 >= 8 ? 0.2 : "w");
    });
    part(() => { rect(9, 32, 47, 5, wood(0.3)); ln(10, 32.4, 54, 32.4, 2, "w"); });
    part(() => {
      for (let x = 13; x < 52; x += 3) poly([[x, 39], [x + 3, 39], [x + 1.5, 43.4]], 0.3);
      rect(12, 37, 41, 3, 0.55); ln(12, 37.2, 52, 37.2, 2, "w");
    });
    if (f >= 30) {
      const t = f - 30, y = 42 + Math.min(t * 1.1, 7), dx = -Math.min(t, 6), tilt = Math.min(t * 0.5, 4);
      part(() => {
        const p = [[15 + dx, y + tilt], [18 + dx, y - 2 + tilt]];
        for (let k = 1; k <= 8; k++) p.push([18 + dx + k * 3.8, y + tilt - k + (k % 2 ? 1.5 : -1)]);
        p.push([49 + dx, y + 13 - tilt], [15 + dx, y + 15 + tilt]);
        poly(p, [0, 0.14]);
        ln(18 + dx, y + 6 + tilt, 45 + dx, y + 4 - tilt, 1.2);
        ln(20 + dx, y + 10 + tilt, 36 + dx, y + 9 - tilt, 1.2);
      }, "k", 3);
    }
    if (f >= 28 && f < 36) spark(16 + (f - 28) * 5, 41, f % 2 ? 3 : 2);
    if (f < 30 && f % 8 < 4) for (const x of [8, 60]) { stroke(x, 42, x, 43.2, 2, "k"); stroke(x, 45, x, 46.2, 2, "k"); }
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
return roll_paper_dispenser_mono;
},
function(){
const squash_ball_racket_mono = (() => {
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
      poly([[37, 5], [63, 10], [63, 58], [37, 50]], (x, y, i, j) => x < 39 ? "w" : y > 45 && y > 30 + (x - 37) * 0.2 ? 0.22 : (i % 6 === 0 && j % 6 === 0) ? "k" : "w");
      poly([[37, 34], [63, 40], [63, 44], [37, 38]], 0.82);
      ln(37, 34.6, 63, 40.6, 1.6, "w");
      ln(37, 13, 63, 18, 2.6);
    });
    part(() => poly([[37, 50], [63, 58], [52, 64], [26, 55]], 0.4));
    ln(33, 54, 56, 61, 1.4);
    ln(44, 53, 34, 58, 1.2); ln(54, 56, 45, 61, 1.2);
    const t = f % 24;
    const hit = [48, 24], racket = [26, 27];
    const ballAt = s => {
      if (s < 12) { const u = s / 12; return [racket[0] + (hit[0] - racket[0]) * u, racket[1] + (hit[1] - racket[1]) * u - 12 * Math.sin(u * Math.PI)]; }
      const u = (s - 12) / 12;
      return [hit[0] + (racket[0] - hit[0]) * u, hit[1] + (racket[1] - hit[1]) * u + 18 * Math.sin(u * Math.PI)];
    };
    const swing = t < 4 ? 0.3 - t * 0.075 : t > 18 ? (t - 18) * 0.05 : 0;
    const hx = 7, hy = 60, ang = -1.02 + swing;
    const R = (u, v) => [hx + u * Math.cos(ang) - v * Math.sin(ang), hy + u * Math.sin(ang) + v * Math.cos(ang)];
    part(() => {
      const p0 = R(0, 0), p1 = R(14, 0);
      seg(p0[0], p0[1], p1[0], p1[1], 2.8, 2.4, "k");
      for (let k = 2; k < 13; k += 3) { const a = R(k, -2), b = R(k + 2, 2); ln(a[0], a[1], b[0], b[1], 1.6, "w"); }
    });
    const loop = [];
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24, u = Math.cos(a), w = Math.sin(a);
      loop.push(R(31 + u * 14, w * (11 + 2.5 * u)));
    }
    poly(loop, "w");
    for (let v = -9; v <= 9; v += 3.6) { const a = R(20, v * 0.9), b = R(42, v * 1.05); ln(a[0], a[1], b[0], b[1], 1.1); }
    for (let u = 21; u <= 43; u += 3.6) { const a = R(u, -10), b = R(u, 10); ln(a[0], a[1], b[0], b[1], 1.1); }
    part(() => {
      const a = R(12, 0), b = R(19, -5), c = R(19, 5);
      seg(a[0], a[1], b[0], b[1], 1.4, 1.4, 0.7); seg(a[0], a[1], c[0], c[1], 1.4, 1.4, 0.7);
      for (let k = 0; k < 24; k++) { const q = loop[k], r = loop[(k + 1) % 24]; seg(q[0], q[1], r[0], r[1], 1.7, 1.7, 0.72); }
    });
    for (const [d, r] of [[3, 1], [2, 1.5], [1, 2.1]]) { const p = ballAt((t - d + 24) % 24); pt(p[0], p[1], r, "k"); }
    const b = ballAt(t);
    part(() => ell(b[0], b[1], 3.7, 3.7, "k"), "w", 2);
    ell(b[0] - 1, b[1] - 1, 1, 0.9, "w");
    if (t >= 11 && t <= 14) {
      const r = 5 + (t - 11);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.3; stroke(hit[0] + r * Math.cos(a), hit[1] + r * Math.sin(a), hit[0] + (r + 2) * Math.cos(a), hit[1] + (r + 2) * Math.sin(a), 2.2, "k"); }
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
return squash_ball_racket_mono;
},
function(){
const cement_bags_mono = (() => {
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
    const paper = (x, y, i, j) => (i * 5 + j * 3) % 17 === 0 ? 0.6 : 0.14;
    const dust = (x, y, i, j) => ((i * 13 + j * 7) % 11 < 2) ? "w" : 0.6;
    function bag(x, y, w, h) {
      part(() => {
        poly([[x + 2, y], [x + w - 3, y + 1], [x + w, y + 3], [x + w - 2, y + h / 2], [x + w, y + h - 1], [x + w - 4, y + h], [x + 3, y + h - 1], [x, y + h - 2], [x + 1, y + h / 2], [x, y + 1]], paper);
        ln(x + 4, y + 2, x + w - 5, y + 3, 2, "w");
        ln(x + 5, y + 1, x + 5, y + h - 2, 1.4);
        ln(x + w - 6, y + 2, x + w - 6, y + h - 1, 1.4);
        rect(x + 10, y + 5, w - 21, h - 9, "k");
        rect(x + 11, y + 6, w - 23, h - 11, 0.55);
        ln(x + 11, y + 6.4, x + w - 12, y + 6.4, 1.4, "w");
        for (let k = x + 7; k < x + w - 6; k += 3) dot(k, y + h - 2, 1.2);
      }, "k", 3);
    }
    bag(4, 46, 27, 14);
    bag(22, 48, 27, 14);
    bag(9, 32, 31, 15);
    part(() => {
      poly([[34, 32], [41, 34], [39, 41], [36, 37], [33, 38]], "k");
      seg(38, 37, 45, 50, 1.6, 2.4, dust);
    });
    part(() => { ell(53, 59, 11, 5, dust); ell(52, 55, 7, 4.5, dust); ell(51, 52, 3.6, 3, dust); });
    for (let k = 0; k < 6; k++) { const t = (f + k * 4) % 24; const y = 37 + t * 0.55; pt(38 + (y - 37) * 0.55 + (k % 3) - 1, y, 1.1, "w"); }
    const s = Math.max(0, Math.sin(ph * 2)), lift = Math.round(s * 13), tx = 50 + Math.round(2 * s), ty = 50 - lift;
    part(() => {
      ln(tx + 1, ty - 5, tx + 3, ty - 11, 5);
      seg(tx + 4, ty - 13, tx + 8, ty - 21, 2.8, 2.8, [0.15, 0.7]);
      ell(tx + 8, ty - 21, 2.4, 2.4, 0.75);
    });
    part(() => {
      poly([[tx - 5, ty + 9], [tx - 6, ty - 2], [tx - 2, ty - 6], [tx + 5, ty - 4], [tx + 6, ty + 1]], [0, 0.5]);
      ln(tx - 4, ty - 2, tx - 4, ty + 6, 2, "w");
      ln(tx + 1, ty - 4, tx - 3, ty + 5, 1.6);
    }, "k", 3);
    if (s > 0.25) {
      part(() => { ell(tx, ty - 2, 4.6, 3.2, dust); ell(tx + 1, ty - 4, 2.8, 2.4, dust); });
      for (let k = 0; k < 5; k++) { const t = (f * 2 + k * 5) % 14; if (ty + 8 + t < 56) pt(tx - 6 + k, ty + 8 + t, 1.1, "k"); }
    }
    for (const [cx, cy, p] of [[10, 27, 0], [55, 17, 16], [21, 20, 32]]) {
      const t = ((f + p) % 48) / 48, r = 2 + 6 * t;
      if (t < 0.6) for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + p;
        pt(cx + r * Math.cos(a), cy + r * 0.6 * Math.sin(a) - 6 * t, t < 0.3 ? 1.6 : 1, "k");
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
return cement_bags_mono;
}
]);
