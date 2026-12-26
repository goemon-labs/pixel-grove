window.pixelBatch("5741-hi",[
function(){
const finish_tape_hi = (() => {
  // 歓喜のゴールテープ
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const skin = mat(C.skin, "soft", 0.04), skinB = mat(C.skin, "soft", 0.04);
  const jersey = mat(C.red, "cloth", 0.07), shorts = mat(C.blue, "cloth", 0.07);
  const shoe = mat(C.gold), sole = mat(C.white);
  const hair = mat(C.wood, "brush", 0.2), head = mat(C.gold, "cloth", 0.08);
  const bib = mat(C.white, "cloth", 0.04);
  const tape = mat(C.white, "cloth", 0.08);
  const num = hex("#251728"), red = hex("#d02432"), blush = hex("#ff8a8a"), k0 = hex("#251728"), mouth = hex("#6e0f1e"), tongue = hex("#f0668a"), flash = hex("#ffe25a"), shadeT = hex("#8893b0");
  const conf = ["#ec3d3c", "#ffc22f", "#3f9ce0", "#3fa64b", "#f0668a", "#9650b8"].map(hex);
  const confL = ["#ff7a62", "#fff6ae", "#83cdf5", "#c4ec7a", "#ffb0bd", "#c98ae0"].map(hex);

  function scene(f, t, ph) {
    const run = Math.sin(ph * 6);
    const bob = Math.abs(run) * 2;
    const cut = f >= 12 && f < 44;
    const u = cut ? ease((f - 12) / 16) : 0;
    const hy = 17 - bob;
    for (const d of [-1, 1]) {
      const lift = Math.max(0, run * d) * 7;
      const kx = 34 + d * (7 + lift * 0.3), ky = 50 - lift;
      seg(34 + d * 4, 43 - bob, kx, ky, 3.7, 3, skin, 0.66);
      seg(kx, ky, 34 + d * 8, 57 - lift, 2.9, 2.3, skin, 0.58);
      done();
      cylr(34 + d * 8 - 2.4, 54.6 - lift, 4.8, 2.6, sole, 0.9); done();
      ell(34 + d * 9, 58.4 - lift, 4.6, 2.7, shoe, 0.66); done();
      stroke(34 + d * 5.4, 60 - lift, 34 + d * 12.6, 60 - lift, WHITE, 2, true);
      stroke(34 + d * 7.4, 56.8 - lift, 34 + d * 10, 58 - lift, red, 2, true);
    }
    for (const d of [-1, 1]) {
      const ex = 34 + d * 16, ey = 24 - bob;
      seg(34 + d * 8, 30 - bob, ex, ey, 3.3, 2.8, skinB, 0.64);
      seg(ex, ey, 34 + d * 18, 12 - bob + run * d, 2.7, 2.3, skinB, 0.64);
      done();
      const hx = 34 + d * 18.5, yy = 10 - bob + run * d;
      ell(hx, yy, 3.1, 3.3, skin, 0.66);
      seg(hx - d * 2, yy, hx - d * 3.6, yy - 1.8, 1.2, 0.9, skin, 0.62);
      done();
      for (let k = -1; k <= 1; k++) stroke(hx + k * 1.4, yy - 3, hx + k * 1.3, yy - 0.8, mats[skin].r[5], 1, true);
      stroke(34 + d * 9.6, 27.6 - bob, 34 + d * 11.6, 30 - bob, red, 2, true);
    }
    poly([[24, 27 - bob], [28, 26.4 - bob], [34, 28.4 - bob], [40, 26.4 - bob], [44, 27 - bob], [42, 33 - bob], [42, 40 - bob], [26, 40 - bob], [26, 33 - bob]], jersey, 0.62);
    done(null, 0, -bob * Z);
    poly([[26, 39 - bob], [42, 39 - bob], [42.8, 45.6 - bob], [35.4, 46 - bob], [34, 43 - bob], [32.6, 46 - bob], [25.2, 45.6 - bob]], shorts, 0.6);
    done(null, 0, -bob * Z);
    stroke(27, 40 - bob, 41, 40 - bob, WHITE, 1, true);
    stroke(26.6, 41 - bob, 26, 45 - bob, WHITE, 2, true); stroke(41.4, 41 - bob, 42, 45 - bob, WHITE, 2, true);
    rbox(28.6, 31.8 - bob, 11.4, 6.6, 0.8, bib, 0.72); done();
    ell(34.3, 35.1 - bob, 2.2, 2.2, shorts, 0.68); done(num);
    stroke(29.4, 36.8 - bob, 39.2, 36.8 - bob, red, 2);
    disc(33.6, 34.4 - bob, 0.6, WHITE);
    for (const x of [29.4, 39.2]) dot(x, 32.6 - bob, shadeT, 1);
    ell(34, hy, 9.1, 9.1, skin, 0.68, 0.45); done(null, 0, -bob * Z);
    poly([[24, hy + 0.4], [24.2, hy - 4], [25.4, hy - 7], [28, hy - 9.2], [31, hy - 10.2], [34, hy - 9.4], [37, hy - 10.4], [40, hy - 9.2], [43, hy - 6.4], [44.2, hy - 3], [43, hy + 1], [40.6, hy - 4], [36, hy - 3], [32, hy - 3.4], [27, hy - 4]], hair, 0.55);
    done(null, 0, -bob * Z);
    stroke(28, hy - 7.6, 34, hy - 8.2, mats[hair].r[20], 1, true);
    cylr(24.6, hy - 5.6, 19, 2.4, head, 0.95); done();
    for (const d of [-1, 1]) {
      stroke(34 + d * 5.6, hy + 1.2, 34 + d * 4, hy - 0.2, k0, 2);
      stroke(34 + d * 4, hy - 0.2, 34 + d * 2, hy + 1.2, k0, 2);
      halo(34 + d * 6, hy + 3.2, 0.3, 2.4, blush, true);
    }
    ell(34, hy + 5, 2.9, 2.2, hair, 0.12, 0.1); done(mouth);
    disc(34, hy + 5.9, 1.2, tongue);
    stroke(32.4, hy + 3.6, 35.6, hy + 3.6, WHITE, 2);
    const ty = 33 - bob;
    const ribbon = (pts) => {
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1];
        poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 4.6], [a[0], a[1] + 4.6]], tape, 0.66 + Math.sin(k * 0.9 - ph * 8) * 0.14);
      }
      done(null, 0, -bob * Z, 0.6);
      for (let k = 0; k + 1 < pts.length; k++) {
        stroke(pts[k][0], pts[k][1] + 1, pts[k + 1][0], pts[k + 1][1] + 1, red, 1, true);
        stroke(pts[k][0], pts[k][1] + 3.6, pts[k + 1][0], pts[k + 1][1] + 3.6, shadeT, 1, true);
      }
    };
    if (!cut) {
      const slide = f >= 44 ? 1 - ease((f - 43) / 4) : 0;
      for (const d of [-1, 1]) {
        const x0 = 34 + d * (slide * 22), x1 = 34 + d * 27;
        if (Math.abs(x1 - x0) <= 1) continue;
        const pts = [];
        const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
        for (let k = 0; k <= 12; k++) {
          const x = lo + (hi - lo) * k / 12;
          pts.push([x, ty + Math.abs(x - 34) / 28 * 2 + Math.sin(x * 0.4 + ph * 8) * 0.4]);
        }
        ribbon(pts);
      }
    } else {
      for (const d of [-1, 1]) {
        const pts = [[34 + d * 26, ty + 1]];
        for (let k = 1; k <= 12; k++) {
          const q = k / 12;
          pts.push([34 + d * (26 - q * (25 - u * 15)), ty + 1 + q * u * 18 + Math.sin(q * 7 - ph * 8 + d) * 3.5 * q * u]);
        }
        ribbon(pts);
      }
      if (f < 18) {
        spark(34, ty + 3, 8 - (f - 12), flash);
        for (const d of [-1, 1]) gline(34 + d * 3, ty - 2, 34 + d * 8, ty - 7, flash, 2);
      }
    }
    for (let k = 0; k < 34; k++) {
      const a = (t * 2 + hash(k, 1)) % 1;
      const x = 9 + hash(k, 2) * 49 + Math.sin(ph * 3 + k) * 2, y = 6 + a * 53;
      const c = k % 6, flip = (f + k * 3) % 8 < 4;
      if (flip) { gline(x, y, x + 1.2, y + 0.5, conf[c], 2); glint(x, y - 0.2, confL[c], 1); }
      else { gline(x, y, x + 0.3, y + 1.4, conf[c], 2); glint(x - 0.2, y, confL[c], 1); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return finish_tape_hi;
},
function(){
const rosti_hi = (() => {
  // かりかり芋のレシュティ
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const iron = mat(C.night, "stone", 0.07), ironL = mat(["#1e1b2e", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc"], "brush", 0.07);
  const pan = mat(["#0f0b18", "#1e1b2e", "#2c2940", "#3a3f55"], "stone", 0.1);
  const side = mat(["#4a2418", "#8a5412", "#b06c18", "#d99420"], "stone", 0.2);
  const brown = mat(["#5c2a08", "#8a4a12", "#b8701c", "#dc9a26", "#f5bc38", "#ffd860"], "stone", 0.18);
  const gold = mat(["#b06c18", "#dc9a26", "#f5bc38", "#ffd860", "#ffec98", "#fff6c8"], "stone", 0.17);
  const sB = ["#8a4a12", "#f5bc38", "#73391f", "#ffd860", "#a85c14"].map(hex);
  const sG = ["#f5bc38", "#fff6ae", "#ffe884", "#cf8d1e", "#fff8dc"].map(hex);
  const fatA = hex("#fff6ae"), fatB = hex("#ffc22f"), fatC = hex("#8a5412"), shine = hex("#bcc6dc"), y1 = hex("#ff9427"), s1 = hex("#bcc6dc"), s2 = hex("#a5a8d0"), flash = hex("#ffe25a");
  const base = bake(() => {
    seg(48, 44, 60, 33, 3.2, 2.9, ironL, 0.42); done();
    ell(59, 34.2, 1.2, 1.2, pan, 0.2); done();
    stroke(50, 40.6, 57.4, 33.8, shine, 1, true);
    ell(31, 49, 24, 12.6, iron, 0.4); done();
    ell(31, 46, 24, 12.6, ironL, 0.45, 0.4); done();
    ell(31, 46, 22.2, 11.2, ironL, 0.68, 0.3); done(false);
    ell(31, 47, 21.6, 10.6, iron, 0.36, -0.3); done(false);
    ell(31, 48, 19.2, 8.6, pan, 0.55, -0.2); done(false);
    stroke(12.6, 43, 17, 38.6, shine, 2, true); stroke(17, 38.6, 24, 35.8, shine, 1, true);
    stroke(40, 57.4, 49, 53.4, hex("#73739e"), 1, true);
    for (const p of [[46.6, 44.4], [49.4, 47.4]]) { disc(p[0], p[1], 0.8, shine); dot(p[0] + 0.2, p[1] + 0.3, mats[pan].r[2], 2); }
  });

  function scene(f, t, ph) {
    const half = f % 24;
    const second = f >= 24;
    const u = clamp((half - 8) / 12);
    const jump = Math.sin(u * Math.PI);
    const rot = Math.cos(u * Math.PI);
    const faceBrown = (rot > 0) !== second;
    stamp(base);
    for (let k = 0; k < 30; k++) {
      const x = 14 + hash(k, 5) * 34, y = 42 + hash(k, 9) * 13;
      const q = ((f >> 1) + k) % 5;
      if (q === 0) { disc(x, y, 0.65, fatB, true); dot(x - 0.3, y - 0.3, fatA, 1, true); }
      else if (q === 1) dot(x, y, fatC, 1, true);
    }
    const cy = 46 - jump * 27;
    const ry = Math.max(1.5, 9.6 * Math.abs(rot));
    const thick = 3;
    const oy = cy * Z;
    ell(31, cy + thick, 18, ry, side, 0.45);
    rect(13.4, cy, 35.2, thick, side, 0.5);
    ell(31, cy, 18, ry, brown, 0.5, 0.2);
    done(hex("#4a2418"), 0, oy);
    for (let k = 0; k < 70; k++) {
      const x = 14 + k * 0.5;
      const q = (x - 31) / 18, e = ry * Math.sqrt(Math.max(0, 1 - q * q));
      stroke(x, cy + e + 0.4, x + hash(k, 1) - 0.5, cy + e + 2.6, k % 3 ? fatC : sB[1], 1, true);
    }
    ell(31, cy, 16.8, Math.max(1, ry - 1), faceBrown ? brown : gold, 0.62, 0.3);
    done(false, 0, oy);
    const pal = faceBrown ? sB : sG;
    for (let k = 0; k < 170; k++) {
      const a = hash(k, 2) * 6.283, r = Math.sqrt(hash(k, 3));
      const x = 31 + Math.cos(a) * r * 17.4, y = cy + Math.sin(a) * r * ry * 0.95;
      const dir = hash(k, 4) * 3.14, l = 1.2 + hash(k, 6) * 2;
      const x1 = x + Math.cos(dir) * l, y1b = y + Math.sin(dir) * l * ry / 17;
      stroke(x, y + 0.5, x1, y1b + 0.5, fatC, 1, true);
      stroke(x, y, x1, y1b, pal[k % 5], 1, true);
    }
    for (let k = 0; k <= 60; k++) {
      const a = Math.PI + k / 60 * Math.PI;
      if (hash(k, 12) > 0.3) dot(31 + Math.cos(a) * 17.2, cy + Math.sin(a) * ry * 0.96, faceBrown ? sB[1] : sG[1], 1, true);
    }
    for (let k = 0; k < 12; k++) {
      const a = (t * 6 + hash(k, 11)) % 1;
      const x = 31 + (k - 5.5) * 3.6 + (k - 5.5) * a, y = 54 - Math.sin(a * 3.14) * (6 + k % 3 * 3.5);
      if (a < 0.7) {
        glint(x, y, k % 2 ? fatA : flash, a < 0.35 ? 3 : 2);
        if (a < 0.35) glint(x, y + 1.2, y1, 2);
      }
    }
    for (const p of [[18, 0], [34, 0.4], [44, 0.7]]) {
      const a = (t * 2 + p[1]) % 1;
      if (jump >= 0.2) continue;
      for (let k = 0; k < 24; k++) {
        const y = 32 - a * 16 - k * 0.35;
        const x = p[0] + Math.sin((y + f) * 0.6) * 1.8;
        glint(x, y, a < 0.5 ? s1 : s2, k > 4 && k < 20 ? 2 : 1);
      }
    }
    if (u >= 1 && half < 23) {
      spark(17, 39, half % 4 < 2 ? 2.8 : 1.6, flash);
      spark(45, 43, 1.6, flash);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return rosti_hi;
},
function(){
const artificial_heart_hi = (() => {
  // 人工心臓ポンプ
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const metal = mat(C.steel, "brush", 0.08), silver = mat(C.steel);
  const glass = mat(["#3f9ce0", "#83cdf5", "#bfe4fa", "#d4f3ff", "#ffffff"]);
  const glassIn = mat(["#83cdf5", "#bfe4fa", "#d4f3ff", "#e8f8ff"], "soft", 0.05);
  const bloodA = mat(["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"], "soft", 0.1);
  const bloodB = mat(["#3c0715", "#6e0f1e", "#a3162a", "#a8324f", "#f0668a", "#ffb0bd"], "soft", 0.1);
  const pinkS = hex("#ffb0bd"), red = hex("#d02432"), mag = hex("#a8324f"), ink = hex("#1d3a7a"), onA = hex("#c4ec7a"), onB = hex("#3fa64b"), off = hex("#14503a"), dk = hex("#3a3f55"), lt = hex("#e8eefa"), ecg = hex("#3fa64b"), ecgL = hex("#c4ec7a");
  const base = bake(() => {
    poly([[12, 52], [56, 52], [57, 54.4], [11, 54.4]], silver, 0.8); done();
    poly([[11, 54], [57, 54], [60, 61], [8, 61]], metal, 0.55); done();
    stroke(11, 59, 57, 59, dk, 1, true); stroke(11, 59.5, 57, 59.5, lt, 1, true);
    for (const x of [13, 55]) { disc(x, 57, 1, dk); dot(x - 0.3, 56.7, lt, 2); }
    rbox(25.6, 54.6, 16.8, 4.4, 1, silver, 0.3); done();
    for (const x of [18, 45]) for (let k = 0; k < 3; k++) stroke(x + k * 1.5, 55.6, x + k * 1.5, 57.8, dk, 1, true);
  });
  const tubes = [
    [[[22, 27], [20.4, 20], [18, 14], [11, 9]], red, 0],
    [[[30, 27], [31, 19], [33, 13], [37, 10], [43, 8]], red, 4],
    [[[46, 27], [47.4, 20], [50, 15], [58, 14]], mag, 2],
    [[[39, 28], [39, 20], [34, 15.6], [24, 9]], mag, 6]
  ];

  function scene(f, t, ph) {
    const beat = Math.sin(ph * 3);
    const L = 0.5 + 0.5 * Math.tanh(beat * 2.5), R = 1 - L;
    stamp(base);
    for (let k = 0; k < 3; k++) {
      const on = (f % 16) / 4 > k;
      disc(29 + k * 5, 56.8, 1.4, on ? onB : off);
      if (on) disc(28.6 + k * 5, 56.4, 0.7, onA);
    }
    for (const tb of tubes) {
      const pts = tb[0];
      path(pts, 3.6, silver, 0.66);
      done();
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1];
        stroke(a[0] - 1.6, a[1] - 1, b[0] - 1.6, b[1] - 1, WHITE, 2, true);
        stroke(a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, tb[1], 3, true);
      }
      let d = -((f + tb[2]) % 8);
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        for (let s = d + 8; s < len; s += 8) if (s >= 0) disc(a[0] + dx * s / len + 1, a[1] + dy * s / len + 1, 0.9, pinkS, true);
        for (let s = 2; s < len; s += 3.2) {
          const x = a[0] + dx * s / len, y = a[1] + dy * s / len, nx = -dy / len * 3, ny = dx / len * 3;
          stroke(x - nx, y - ny, x + nx, y + ny, mats[silver].r[9], 1, true);
        }
        d += len % 8; if (d > 0) d -= 8;
      }
    }
    function chamber(cx, amt, m, phase) {
      const rx = 10.5 + amt * 3, ry = 12 + amt * 2.5, cy = 41 - amt * 0.5;
      ell(cx, cy, rx, ry, glass, 0.55, 0.8); done(ink, cx * Z, 0);
      ell(cx - 0.4, cy - 0.4, rx - 1.6, ry - 1.6, glassIn, 0.7, 0.35); done(false, cx * Z, 0);
      const level = cy - ry * 0.55 + (1 - amt) * 3;
      const surf = (x) => level + Math.sin(x * 0.6 + ph * 6 + phase) * 1.2;
      ell(cx, cy, rx - 2, ry - 2, (x, y) => y < surf(x) ? 0 : m, 0.55, 0.8);
      done(false, cx * Z, 0);
      for (let x = cx - rx + 2; x < cx + rx - 2; x += 0.4) {
        const y = surf(x), q = (x - cx) / (rx - 2), e = (ry - 2) * Math.sqrt(Math.max(0, 1 - q * q));
        if (y < cy - e) continue;
        dot(x, y + 0.3, pinkS, 2, true); dot(x, y + 1.2, mats[m].r[19], 1, true);
      }
      for (let k = 0; k < 6; k++) {
        const a = (t * 3 + k / 6 + phase) % 1;
        const x = cx - 5 + k * 2 + Math.sin(a * 7 + k), y = cy + ry - 4 - a * ry;
        if (y > surf(x) + 1) { disc(x, y, k % 2 ? 0.8 : 0.5, pinkS, true); dot(x + 0.2, y + 0.2, mats[m].r[10], 1, true); }
      }
      for (let k = 0; k <= 40; k++) {
        const a = Math.PI * (1.05 + k / 40 * 0.4);
        dot(cx + Math.cos(a) * (rx - 2.6), cy + Math.sin(a) * (ry - 2.6), WHITE, k > 8 && k < 32 ? 2 : 1, true);
      }
      disc(cx + rx * 0.5, cy + ry * 0.55, 0.9, WHITE, true); dot(cx + rx * 0.5 - 1.4, cy + ry * 0.55 + 1.2, WHITE, 2, true);
      stroke(cx - rx * 0.55, cy + ry * 0.62, cx + rx * 0.1, cy + ry * 0.8, mats[m].r[20], 1, true);
    }
    chamber(22, L, bloodA, 0);
    chamber(45, R, bloodB, 2);
    for (const x of [22, 45]) {
      cylr(x - 6, 26, 13, 5, metal, 0.95); done();
      stroke(x - 5.6, 28.4, x + 6.4, 28.4, dk, 1, true); stroke(x - 5.6, 29, x + 6.4, 29, lt, 1, true);
      for (const bx of [-4, 0.4, 4.8]) dot(x + bx, 27, dk, 2);
    }
    cylr(31, 42, 6, 5, metal, 0.85); done();
    cylr(18.6, 51.6, 7.6, 2.4, silver, 0.9); done();
    cylr(41.6, 51.6, 7.6, 2.4, silver, 0.9); done();
    const wave = (k) => k === 4 ? -3 : k === 5 ? -6 : k === 6 ? 3 : k === 7 ? 1 : 0;
    for (let x = 7; x < 24; x++) {
      const y = 21 + wave((x + f) % 16), y2 = 21 + wave((x - 1 + f) % 16);
      gline(x - 1, y2, x, y, x > 18 ? ecgL : ecg, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return artificial_heart_hi;
},
function(){
const bath_bubbler_hi = (() => {
  // お風呂の泡ジェット器
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const tub = mat(["#73739e", "#a5a8d0", "#d8deee", "#eef2fb", "#ffffff"], "grain", 0.03);
  const water = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#6ac0ee", "#83cdf5", "#bfe4fa"], "soft", 0.09);
  const body = mat(C.steel, "brush", 0.07), deck = mat(C.white, "grain", 0.04);
  const foam = mat(["#83cdf5", "#bfe4fa", "#d4f3ff", "#ffffff"]);
  const cQ = hex("#d4f3ff"), cE = hex("#83cdf5"), cD = hex("#3f9ce0"), cC = hex("#2767b8"), slot = hex("#3a3f55"), slotL = hex("#ffffff"), on = hex("#c4ec7a"), onD = hex("#3fa64b"), grout = hex("#bcc6dc");
  const back = bake(() => {
    poly([[6, 17], [12, 17], [12, 51], [18, 55], [50, 55], [56, 51], [56, 17], [62, 17], [61, 53], [57, 57.4], [54, 61], [14, 61], [11, 57.4], [7, 53]], tub, 0.72);
    done();
    rbox(5.4, 15.6, 7.4, 3.4, 1.4, tub, 0.88); done();
    rbox(55.2, 15.6, 7.4, 3.4, 1.4, tub, 0.82); done();
    stroke(8.4, 20, 8.6, 50, WHITE, 2, true); stroke(60, 21, 59.4, 50, grout, 2, true);
    stroke(16, 58.4, 52, 58.4, grout, 1, true);
  });
  function bubble(x, y, r) {
    if (r < 0.8) { dot(x, y, cQ, 2); return; }
    const n = Math.max(12, Math.round(r * 12));
    disc(x, y, r, cE);
    disc(x + r * 0.08, y + r * 0.08, r * 0.62, mats[water].r[18]);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      dot(x + Math.cos(a) * r, y + Math.sin(a) * r, a > 2.4 && a < 5.6 ? WHITE : cQ, 1);
    }
    disc(x - r * 0.38, y - r * 0.38, Math.max(0.3, r * 0.24), WHITE);
    dot(x + r * 0.35, y + r * 0.45, cQ, r > 2 ? 2 : 1);
  }

  function scene(f, t, ph) {
    const bulge = Math.sin(ph * 4);
    const surf = (x) => 24 - Math.exp(-Math.pow((x - 34) / 11, 2)) * (7 + bulge * 1.5) + Math.sin(x * 0.35 - ph * 3) * 1.4;
    stamp(back);
    fill([[12.6, 12], [55.4, 12], [55.4, 51], [50, 54.6], [18, 54.6], [12.6, 51]], (x, y) => y < surf(x) ? 0 : water, (x, y) => {
      const d = y - surf(x);
      const caus = Math.sin(x * 0.55 + Math.sin(y * 0.3 + ph * 2) * 2) * Math.sin(y * 0.5 - ph * 2);
      return 0.9 - clamp(d / 30) * 0.62 + (caus > 0.55 && d > 3 ? 0.14 : 0) - (x > 50 ? 0.08 : 0);
    });
    done(false, 0, 0, 0.5);
    for (let x = 12.8; x < 55.2; x += 0.4) {
      const y = surf(x);
      dot(x, y, WHITE, 1); dot(x, y + 0.5, cQ, 2); dot(x, y + 1.4, cE, 1);
    }
    ell(34, 52, 19.2, 5.6, body, 0.5, 0.6); done();
    ell(34, 50, 17.2, 4.1, deck, 0.72, 0.4); done();
    for (let k = -3; k <= 3; k++) { disc(34 + k * 4 + 0.5, 50.2, 1.05, slot); dot(34 + k * 4 + 1, 50.7, slotL, 1); }
    for (let k = -2; k <= 2; k++) disc(34 + k * 4 + 2.5, 52.2, 0.6, slot);
    for (let x = 20; x < 48; x += 0.5) dot(x, 54.6 + (1 - Math.pow((x - 34) / 15, 2)) * 1.2, mats[body].r[19], 1, true);
    disc(19, 52.4, 1.2, f % 12 < 6 ? on : onD); dot(18.6, 52, WHITE, 1);
    for (let k = 0; k < 40; k++) {
      const a = (t * (2 + (k % 3 === 0 ? 1 : 0)) + hash(k, 1)) % 1;
      const x0 = 22 + hash(k, 2) * 24;
      const x = x0 + (x0 - 34) * a * 0.7 + Math.sin(a * 12 + k) * 1.5;
      const y = 48 - (48 - surf(x) - 1) * a;
      const r = (k % 5 === 0 ? 3.4 : k % 3 === 0 ? 2.2 : 1.05) * (0.6 + a * 0.5);
      bubble(x, y, r);
    }
    for (let k = 0; k < 6; k++) {
      const a = (t * 4 + k / 6) % 1;
      const x = 20 + ((k * 17) % 29), y = surf(x) - 2;
      if (a < 0.55) {
        const r = 1.8 + a * 2.5;
        ell(x, y, r, r, foam, 0.62, 0.8); done(cC);
        disc(x + 0.2, y + 0.2, r * 0.5, cE);
        disc(x - r * 0.38, y - r * 0.38, r * 0.24, WHITE);
      } else {
        const d = (a - 0.55) * 14;
        glint(x - d - 1, y - d * 0.5, cD, 2); glint(x + d + 1, y - d * 0.5, cD, 2); glint(x, y - d - 2, cE, 2); glint(x - d * 0.6, y - d - 1, cC, 2); glint(x + d * 0.6, y - d - 1, cC, 2);
        glint(x - d * 1.2 - 1, y - d * 0.2, cE, 1); glint(x + d * 1.2 + 1, y - d * 0.2, cE, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return bath_bubbler_hi;
},
function(){
const board_magnets_hi = (() => {
  // 黒板の丸マグネット
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const frameW = mat(C.wood, "wood", 0.16), frameV = mat(C.wood, "woodv", 0.16);
  const board = mat(["#0a2e22", "#10402f", "#14503a", "#1c6344", "#2a7a50"], "soft", 0.12);
  const chalkW = mat(C.white, "grain", 0.12), chalkP = mat(C.pink, "grain", 0.12);
  const red = mat(C.red), blue = mat(C.blue), yellow = mat(C.gold);
  const c1 = hex("#8893b0"), c2 = hex("#bcc6dc"), c3 = hex("#3fa64b"), dust = hex("#2a7a50"), shadow = hex("#07201a"), dk = hex("#2c120c"), lt = hex("#eab373"), line5 = hex("#e8eefa"), q = hex("#fff6ae"), flash = hex("#ffe25a");
  const bg = bake(() => {
    rect(7, 14, 52, 45, frameW, 0.55); done();
    poly([[7, 14], [11, 18], [11, 55], [7, 59]], frameV, 0.66); done(false);
    poly([[59, 14], [59, 59], [55, 55], [55, 18]], frameV, 0.42); done(false);
    rect(11, 18, 44, 37, board, 0.55); done(dk, 0, 0, 1.4);
    for (const p of [[7, 14, 11, 18], [59, 14, 55, 18], [7, 59, 11, 55], [59, 59, 55, 55]]) stroke(p[0] + 0.3, p[1] + 0.3, p[2], p[3], dk, 1, true);
    stroke(7.6, 14.4, 58, 14.4, lt, 1, true);
    for (const p of [[9, 16], [57, 16], [9, 57], [57, 57]]) { disc(p[0], p[1], 0.7, dk); dot(p[0] - 0.3, p[1] - 0.3, lt, 1); }
    for (let k = 0; k < 120; k++) {
      const x = 12 + hash(k, 1) * 42, y = 19 + hash(k, 2) * 35;
      dot(x, y, dust, 1, true);
      if (k % 9 === 0) stroke(x, y, x + 2 + hash(k, 3) * 3, y - 1 - hash(k, 4) * 2, dust, 1, true);
    }
    for (let x = 14; x < 25; x += 0.4) dot(x, 50 + (hash(x * 10, 1) - 0.5) * 0.3, c1, hash(x * 10, 2) > 0.3 ? 2 : 1);
    stroke(15, 52, 20, 52, c2, 1); stroke(14, 22, 14, 27.4, c3, 1); stroke(15, 21, 19.4, 21, c3, 1);
    stroke(46, 49, 49, 46, c1, 1); stroke(49, 46, 52, 49, c1, 1); stroke(46, 49, 52, 49, c1, 1);
    cylr(38, 55, 10, 2.8, chalkW, 0.95); done(hex("#5b6684"));
    cylr(16, 55, 7, 2.8, chalkP, 0.9); done(hex("#5a1a34"));
  });
  function magnet(x, y, m, rx, ry) {
    ell(x + 1.8, y + 3, rx, ry, board, 0.05, 0); done(false);
    ell(x, y + 2, rx, ry, m, 0.22, 0.5); done();
    ell(x, y, rx, ry, m, 0.56, 0.75); done();
    ell(x - 0.3, y - 0.3, rx - 1.6, ry - 1.6, m, 0.64, 0.8); done(mats[m].r[6]);
    for (let k = 0; k <= 16; k++) {
      const a = 3.3 + k * 0.095;
      dot(x + Math.cos(a) * (rx - 2.6), y + Math.sin(a) * (ry - 2.6), WHITE, k > 4 && k < 13 ? 2 : 1, true);
    }
    disc(x - rx * 0.4, y - ry * 0.4, rx * 0.14, WHITE);
    for (let k = 0; k <= 10; k++) {
      const a = 0.4 + k * 0.1;
      dot(x + Math.cos(a) * (rx - 2.2), y + Math.sin(a) * (ry - 2.2), mats[m].r[19], 1, true);
    }
  }

  function scene(f, t, ph) {
    stamp(bg);
    magnet(21, 29, red, 7, 7);
    magnet(25, 43, blue, 7, 7);
    let x = 43, y = 37, rx = 8, ry = 8;
    if (f < 12) {
      const u = (f / 12) * (f / 12);
      x = 55 + (43 - 55) * u; y = 10 + 27 * u - Math.sin(u * 3.14) * 3;
    } else if (f < 24) {
      const k = f - 12;
      const sq = Math.cos(k * 1.3) * Math.exp(-k * 0.28);
      rx = 8 + sq * 2.6; ry = 8 - sq * 2.6;
    } else if (f >= 38) {
      const u = ease((f - 38) / 10);
      x = 43 + 12 * u; y = 37 - 27 * u;
    }
    magnet(x, y, yellow, rx, ry);
    if (f < 12 && f > 2) for (let k = 0; k < 3; k++) gline(x + 4 + k * 3, y - 9 + k * 4, x + 8 + k * 3, y - 13 + k * 4, line5, 2);
    if (f >= 12 && f < 18) {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3, r = 10 + (f - 12);
        gline(43 + Math.cos(a) * r, 37 + Math.sin(a) * r, 43 + Math.cos(a) * (r + 3), 37 + Math.sin(a) * (r + 3), k % 2 ? q : WHITE, 2);
      }
    }
    if (f >= 24 && f < 38 && f % 8 < 5) spark(48, 25, f % 8 < 3 ? 3 : 1.8, flash);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return board_magnets_hi;
},
function(){
const klein_bottle_hi = (() => {
  // 裏表のないクラインの壺
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const rimG = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#bfe4fa"]);
  const body = mat(["#3f9ce0", "#83cdf5", "#bfe4fa", "#d4f3ff", "#eefbff", "#ffffff"], "soft", 0.06);
  const inner = mat(["#2767b8", "#3f9ce0", "#83cdf5", "#bfe4fa", "#d4f3ff"], "soft", 0.05);
  const orbA = mat(["#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"]), orbB = mat(C.pink);
  const ink = hex("#1d3a7a"), mid = hex("#3f9ce0"), pale = hex("#d4f3ff"), lite = hex("#83cdf5"), o1 = hex("#ffc22f"), o2 = hex("#f0668a"), h1 = hex("#fff6ae"), h2 = hex("#ffb0bd"), deep = hex("#2767b8");
  function bez(p, u) {
    const v = 1 - u;
    return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]);
  }
  const curves = [
    [[31, 29], [31, 18], [31, 9], [43, 10]],
    [[43, 10], [57, 11], [61, 30], [50, 37]],
    [[50, 37], [42, 42], [33, 41], [31, 55]]
  ];
  const way = [];
  curves.forEach((c) => { for (let k = 0; k < 24; k++) way.push(bez(c, k / 24)); });
  way.push([31, 56]);
  const radius = (i) => i < 48 ? 4.6 : 4.6 + Math.pow((i - 48) / 24, 3) * 6;
  const route = way.slice();
  [[31, 57], [21, 55], [16, 47], [21, 38], [28, 33], [31, 29]].forEach((p, k, a) => {
    const from = k ? a[k - 1] : way[way.length - 1];
    for (let j = 1; j <= 8; j++) route.push([from[0] + (p[0] - from[0]) * j / 8, from[1] + (p[1] - from[1]) * j / 8]);
  });
  const glass = bake(() => {
    function tube(from, to, fillM, liteC) {
      for (let i = from; i < to; i++) seg(way[i][0], way[i][1], way[i + 1][0], way[i + 1][1], radius(i), radius(i + 1), (x, y) => y > 59.8 ? 0 : rimG, 0.55);
      done(ink, 0, 0, 0.5);
      for (let i = from; i < to; i++) seg(way[i][0], way[i][1], way[i + 1][0], way[i + 1][1], radius(i) - 1.3, radius(i + 1) - 1.3, (x, y) => y > 58.6 ? 0 : fillM, 0.66);
      done(false, 0, 0, 0.5);
      for (let i = from + 1; i < to - 1; i++) {
        const r = radius(i) - 2.4;
        stroke(way[i][0] - r * 0.7, way[i][1] - r * 0.6, way[i + 1][0] - r * 0.7, way[i + 1][1] - r * 0.6, liteC, 2, true);
        const r2 = radius(i) - 1.8;
        stroke(way[i][0] + r2 * 0.7, way[i][1] + r2 * 0.6, way[i + 1][0] + r2 * 0.7, way[i + 1][1] + r2 * 0.6, mid, 1, true);
      }
    }
    const shell = [[26, 26], [36, 26], [37, 31], [41, 33.4], [45, 36], [50, 40], [52, 43], [53.4, 47], [53, 51], [51, 54.4], [48, 57], [44, 59], [39, 60], [23, 60], [18, 59], [14, 57], [11, 54.4], [9, 51], [8.8, 47], [10, 43], [13, 39.4], [17, 36], [21, 33.6], [25, 31]];
    poly(shell, body, 0.6); done(ink);
    fill(shell, (x, y) => Math.hypot((x - 31) / 22, (y - 47) / 15) > 0.82 ? inner : 0, (x, y) => 0.72 - ((x - 31) + (y - 47)) * 0.012);
    done(false, 0, 0, 0.4);
    tube(0, 48, body, WHITE);
    tube(48, way.length - 1, inner, pale);
    for (let k = 0; k < 60; k++) {
      const a = k / 60 * Math.PI * 2;
      dot(47 + Math.cos(a) * 2.6, 38.5 + Math.sin(a) * 5.6, ink, 2);
      dot(47 + Math.cos(a) * 3.3, 38.5 + Math.sin(a) * 6.3, pale, 1, true);
    }
    ell(31, 57, 9.6, 3.1, rimG, 0.45); done(ink);
    ell(31, 56.5, 7.6, 2.1, rimG, 0.72); done(false);
    ell(31, 56.2, 5.2, 1.1, body, 0.45); done(false);
    stroke(14, 46.4, 17, 40, WHITE, 2, true); stroke(12.8, 48, 12.8, 50.6, WHITE, 2, true);
    stroke(18, 39, 22.4, 34.8, WHITE, 2, true); stroke(46, 53.4, 48.4, 48.6, WHITE, 2, true);
    stroke(28, 24, 28, 31, WHITE, 2, true); stroke(34.4, 14.6, 40, 12.4, WHITE, 1, true);
    for (let x = 17; x < 45; x += 0.5) dot(x, 58.4 - Math.pow((x - 31) / 16, 2) * 2, lite, 1, true);
  });

  function scene(f, t, ph) {
    stamp(glass);
    for (let k = 0; k < 8; k++) {
      const a = (t + k / 8) % 1;
      const x = 14 + k * 4.8 + Math.sin(ph + k) * 1.4;
      if (Math.abs(x - 31) > 6) dot(x, 54 - a * 12 - (k % 3), k % 2 ? WHITE : pale, k % 3 ? 1 : 2, true);
    }
    for (let n = 0; n < 2; n++) {
      const head = Math.floor((t + n * 0.5) * route.length);
      for (let k = 14; k > 0; k--) {
        const p = route[(head - k + route.length) % route.length];
        glint(p[0], p[1], n ? (k > 7 ? o2 : h2) : (k > 7 ? o1 : h1), k < 5 ? 4 : k < 10 ? 3 : 2);
      }
      const p = route[head % route.length];
      halo(p[0], p[1], 2, 4.4, n ? h2 : h1, true);
      ell(p[0], p[1], 2.3, 2.3, n ? orbB : orbA, 0.66, 0.6); done(n ? hex("#a8324f") : hex("#8a5412"));
      spark(p[0], p[1], 2, n ? h2 : h1);
    }
    if (f % 24 < 8) spark(14, 43, f % 24 < 4 ? 2.4 : 1.4, pale);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return klein_bottle_hi;
},
function(){
const park_bbq_hearth_hi = (() => {
  // 公園の共同かまど
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const smoke = mat(["#73739e", "#8893b0", "#a5a8d0", "#bcc6dc", "#e8eefa"], "soft", 0.14);
  const soot = mat(["#0f0b18", "#1e1b2e", "#322e4a"], "stone", 0.16);
  const stones = [mat(C.straw, "stone", 0.14), mat(C.steel, "stone", 0.12), mat(["#27233c", "#4c4a70", "#73739e", "#a5a8d0", "#cdd0ee"], "stone", 0.13)];
  const logA = mat(C.wood, "wood", 0.24), logB = mat(["#1a0a06", "#2c120c", "#4a2418", "#73391f", "#9d5a2c"], "wood", 0.26);
  const cut = mat(C.wood, "stone", 0.08);
  const fA = mat(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"], "soft", 0.12), fB = mat(C.orange, "soft", 0.1), fC = mat(["#ff9427", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"], "soft", 0.08);
  const iron = mat(C.night, "brush", 0.1), ironL = mat(C.steel);
  const mortar = mat(["#1e1b2e", "#3a3f55", "#5b6684"], "grain", 0.2);
  const sA = hex("#ffe25a"), sB = hex("#ff9427"), sC = hex("#e2621a"), white = hex("#fff6ae"), ember = hex("#ff7a62"), ringC = hex("#73391f"), crack = hex("#251728");
  const back = bake(() => {
    rect(11, 37, 46, 22, soot, 0.45); done();
    for (let y = 40; y < 54; y += 4) for (let x = 13 + (y % 8 ? 3 : 0); x < 55; x += 7) stroke(x, y, x + 5, y, hex("#3d1b52"), 1, true);
  });
  const front = bake(() => {
    function stone(x, y, w, h, k) {
      const m = stones[k % 3];
      poly([[x + 1.4, y], [x + w - 1.6, y + hash(k, 3) * 0.6], [x + w, y + 1.6], [x + w - hash(k, 4) * 0.6, y + h - 1.4], [x + w - 1.6, y + h], [x + 1.4, y + h - hash(k, 5) * 0.5], [x, y + h - 1.6], [x + hash(k, 6) * 0.5, y + 1.4]], m, 0.58);
      done(null, 0, 0, 1.3);
      let px = x + 2 + hash(k, 1) * (w - 4), py = y + 1.4;
      for (let j = 0; j < 3; j++) {
        const nx = px + (hash(k, j + 7) - 0.5) * 2.4, ny = py + 0.8 + hash(j, k);
        stroke(px, py, nx, ny, mats[m].r[4], 1, true); stroke(px + 0.45, py, nx + 0.45, ny, mats[m].r[19], 1, true);
        px = nx; py = ny;
      }
      if (k % 3 === 1) for (let j = 0; j < 8; j++) disc(x + 1 + hash(j, k) * 3, y + 0.8 + hash(k, j) * 1.2, 0.45, hex("#3fa64b"), true);
    }
    rect(7, 38.6, 11, 15, mortar, 0.45); rect(50, 38.6, 11, 15, mortar, 0.45); done();
    let k = 0;
    for (const p of [[38, 7], [46, 8]]) {
      stone(p[1], p[0], 11, 8, k++);
      stone(68 - p[1] - 11, p[0], 11, 8, k++);
    }
    stone(7, 54, 14, 7, k++); stone(21, 54, 13, 7, k++); stone(34, 54, 14, 7, k++); stone(48, 54, 13, 7, k++);
  });
  const grill = bake(() => {
    cylr(7, 34, 3.2, 4.4, ironL, 0.6); done();
    cylr(57.8, 34, 3.2, 4.4, ironL, 0.55); done();
    for (let x = 14; x < 56; x += 5) {
      cylr(x, 31, 2, 7, iron, 1.0); done();
      dot(x + 0.5, 31.5, hex("#bcc6dc"), 2);
    }
    rect(9, 33, 50, 2.2, iron, 0.7); done();
    stroke(9.4, 33.4, 58.4, 33.4, hex("#8893b0"), 1, true);
    for (let x = 15; x < 56; x += 5) { disc(x, 34.2, 0.55, hex("#a5a8d0")); }
  });

  function scene(f, t, ph) {
    for (let k = 0; k < 6; k++) {
      const a = (t * 2 + k / 6) % 1;
      const x = 34 + (k % 2 ? 7 : -7) * (1 - a * 0.3) + Math.sin(a * 6 + k) * 5;
      const y = 30 - a * 20;
      const r = (2 + a * 4) * (a > 0.75 ? (1 - a) * 4 : 1);
      if (r > 1.2) {
        const base = 0.5 + a * 0.28;
        ell(x, y, r * 0.9, r * 0.78, smoke, base);
        ell(x - r * 0.5, y + r * 0.22, r * 0.56, r * 0.52, smoke, base);
        ell(x + r * 0.5, y + r * 0.1, r * 0.6, r * 0.56, smoke, base - 0.05);
        ell(x + r * 0.1, y - r * 0.44, r * 0.58, r * 0.5, smoke, base + 0.05);
        done(hex("#5b6684"), x * Z, y * Z, 0.7);
      }
    }
    stamp(back);
    seg(20, 53, 46, 49, 3, 3, logA, 0.55); done();
    ell(20, 53, 2.6, 3.1, cut, 0.72, 0.3); done();
    disc(20, 53, 1.5, ringC); disc(20, 53, 0.8, mats[cut].r[18]);
    seg(23, 48, 47, 54, 3, 3, logB, 0.55); done();
    ell(47, 54, 2.6, 3.1, cut, 0.62, 0.3); done();
    disc(47, 54, 1.5, ringC); disc(47, 54, 0.8, mats[cut].r[14]);
    for (let k = 0; k < 14; k++) {
      const x = 22 + k * 1.8, lit = ((f >> 2) + k * 3) % 7 < 3;
      disc(x, 50.4 + Math.sin(k * 2.2) * 1.4, lit ? 0.7 : 0.4, lit ? sB : sC, true);
    }
    const flames = [[24, 14, 0], [34, 20, 2], [44, 15, 4], [29, 10, 1], [39, 11, 5]];
    for (const L of [[1, fA, 0.55], [0.72, fB, 0.62], [0.45, fC, 0.66]]) {
      const layer = L[0];
      for (const fl of flames) {
        const x = fl[0], off = fl[2];
        const hh = (fl[1] + Math.sin(ph * 5 + off) * 3) * layer;
        const sway = Math.sin(ph * 4 + off * 2) * 2.5;
        const w = 5.5 * layer;
        poly([[x - w, 51], [x - w * 1.05, 51 - hh * 0.22], [x - w * 0.8, 51 - hh * 0.45], [x - w * 0.2 + sway * 0.4, 51 - hh * 0.68], [x + sway, 51 - hh], [x + w * 0.2 + sway * 0.4, 51 - hh * 0.74], [x + w * 0.4, 51 - hh * 0.55], [x + w * 0.8, 51 - hh * 0.5], [x + w, 51 - hh * 0.3], [x + w * 0.8, 51]], L[1], L[2]);
      }
      done(layer === 1 ? hex("#6e0f1e") : false, 0, f * 6, 0.4);
    }
    stroke(28, 50.4, 40, 50.4, white, 2);
    stamp(front);
    stamp(grill);
    for (let n = 0; n < 14; n++) {
      const a = (t * 3 + hash(n, 4)) % 1;
      const x = 22 + hash(n, 6) * 24 + Math.sin(a * 8 + n) * 3, y = 34 - a * 26;
      if (a < 0.8) {
        glint(x, y, a < 0.4 ? sA : sB, a < 0.5 ? 2 : 1);
        if (a < 0.3) glint(x, y + 0.9, sC, 1);
      }
    }
    if (f % 24 >= 18 && f % 24 < 22) spark(f < 24 ? 47 : 21, 26, f % 24 < 20 ? 3.4 : 2.2, sB);
    dot(33, 56 - 19, ember, 1, true);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return park_bbq_hearth_hi;
},
function(){
const platform_boots_hi = (() => {
  // 超厚底ブーツ
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const leather = mat(C.purple, "stone", 0.05), leatherD = mat(["#12061c", "#1f0b30", "#3d1b52", "#663089", "#9650b8"], "stone", 0.06);
  const toe = mat(["#12061c", "#241238", "#3d1b52", "#663089", "#c98ae0"], "soft", 0.05);
  const tongue = mat(["#0f0b18", "#1e1b2e", "#322e4a", "#4c4a70"], "cloth", 0.1);
  const soleA = mat(C.night, "grain", 0.07), soleB = mat(["#12061c", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e"], "stone", 0.1);
  const stud = mat(C.steel), gold = mat(C.gold);
  const dust = mat(C.white, "soft", 0.1);
  const lace = hex("#bcc6dc"), lace2 = hex("#e8eefa"), stitch = hex("#c98ae0"), deep = hex("#1f0b30"), hi = hex("#efd0fb"), groove = hex("#07040b"), tread = hex("#73739e"), s5 = hex("#e8eefa"), eye = hex("#3a3f55");
  function boot(x, lift, k) {
    const y = 1 - lift;
    const draw = (p) => p.map((q) => [x + q[0], q[1] + y]);
    poly(draw([[0, 10], [15, 10], [14.6, 20], [15, 30], [17, 35], [20.4, 37.4], [23.4, 39.4], [25.2, 43], [25, 47], [-1, 47], [-1.2, 36], [1, 28], [0.4, 19]]), leather, 0.58);
    done(null, x * Z, y * Z);
    poly(draw([[0, 12], [3.4, 12], [4.4, 24], [3.6, 34], [3.6, 46], [-0.4, 46], [-0.4, 36], [1.8, 28], [0.8, 19]]), leatherD, 0.55); done(false, x * Z, y * Z);
    poly(draw([[17, 38], [20.4, 37.6], [23.4, 39.6], [25.2, 43], [25, 46.6], [18, 46.6]]), toe, 0.6); done(deep, x * Z, y * Z);
    stroke(x + 19, 39.4 + y, x + 23, 42 + y, hi, 2, true);
    for (let j = 0; j < 9; j++) dot(x + 16.6, 38 + j + y, stitch, 1, true);
    for (let j = 0; j < 16; j += 1.3) dot(x + 1 + j, 45.4 + y, stitch, 1, true);
    cylr(x - 1, 9 + y, 17.4, 4.2, leather, 0.98); done();
    stroke(x, 12 + y, x + 15.4, 12 + y, stitch, 1, true);
    stroke(x + 1, 9.6 + y, x + 14, 9.6 + y, hi, 1, true);
    rect(x + 7.6, 13.4 + y, 7.6, 23, tongue, 0.5); done(deep, x * Z, y * Z);
    for (let j = 0; j < 4; j++) {
      const yy = 15 + j * 5 + y;
      stroke(x + 8, yy, x + 14.6, yy + 4, hex("#73739e"), 2);
      stroke(x + 14.6, yy, x + 8, yy + 4, lace, 2);
      stroke(x + 14.2, yy, x + 8.4, yy + 3.5, lace2, 1);
      for (const ex of [7.6, 15]) { disc(x + ex, yy + 0.4, 1.25, eye); disc(x + ex, yy + 0.4, 0.8, lace2); dot(x + ex, yy + 0.4, eye, 1); }
    }
    stroke(x + 10.6, 14 + y, x + 6.8, 10.6 + y, lace, 2); stroke(x + 12, 14 + y, x + 16, 10.6 + y, lace, 2);
    stroke(x + 10.6, 14 + y, x + 8, 17 + y, lace, 1); stroke(x + 12, 14 + y, x + 15, 17.4 + y, lace, 1);
    disc(x + 11.4, 13.8 + y, 1.1, lace2);
    cylr(x - 1, 32.8 + y, 9.4, 3.4, leatherD, 0.8); done();
    rbox(x + 1.6, 32 + y, 4.8, 5, 0.8, gold, 0.68); done();
    rect(x + 3.1, 33.4 + y, 1.9, 2.2, leatherD, 0.3); done(false);
    stroke(x + 3, 34.5 + y, x + 6, 34.5 + y, hex("#fff6ae"), 1);
    stroke(x + 2.2, 14 + y, x + 2.2, 24 + y, hi, 1, true);
    stroke(x + 5.8, 22 + y, x + 6, 31 + y, stitch, 1, true);
    cylr(x - 2, 47 + y, 29, 4.2, soleB, 0.98); done(groove);
    cylr(x - 2, 51 + y, 29, 4.2, soleA, 0.9); done(groove);
    poly(draw([[-2, 55], [27, 55], [27, 58], [26, 60], [-1, 60], [-2, 58]]), soleB, 0.45); done(groove);
    for (let xx = x; xx < x + 26; xx += 5) {
      rect(xx, 58 + y, 3, 2.2, soleA, 0.3); done(groove);
      stroke(xx + 0.4, 57.4 + y, xx + 2.6, 57.4 + y, tread, 1, true);
    }
    stroke(x - 1.4, 51.2 + y, x + 26, 51.2 + y, tread, 1, true);
    for (let j = 0; j < 5; j++) {
      const sx = x + 2 + j * 5.5, sy = 49 + y;
      ell(sx, sy, 1.5, 1.5, stud, 0.66, 0.9); done(groove);
      dot(sx - 0.4, sy - 0.4, WHITE, 2);
      if ((Math.floor(k) * 12 + j * 2 + frameNo) % 24 < 3) spark(sx, sy, 2.6, s5);
    }
  }
  let frameNo = 0;

  function scene(f, t, ph) {
    frameNo = f;
    const step = (p) => {
      const q = p % 24;
      return q < 8 ? ease(q / 8) * 4 : q < 12 ? 4 : q < 15 ? 4 * (1 - (q - 12) / 3) : 0;
    };
    boot(8, step(f), 0);
    boot(34, step(f + 12), 1);
    for (const w of [[f % 24, 8], [(f + 12) % 24, 34]]) {
      const p = w[0], x = w[1];
      if (p >= 15 && p < 22) {
        const d = p - 15;
        for (const e of [[x - 1, -1], [x + 25, 1]]) {
          const px = e[0] + e[1] * d * 0.4, py = 59 - d * 0.6;
          if (d < 5) {
            const r = 2.7 - d * 0.3;
            ell(px, py, r, r * 0.82, dust, 0.66);
            ell(px - r * 0.6, py + 0.3, r * 0.6, r * 0.5, dust, 0.6);
            ell(px + r * 0.6, py + 0.3, r * 0.6, r * 0.5, dust, 0.6);
            done(hex("#73739e"));
          }
          glint(px + e[1] * 2, py - 3 - d * 0.4, lace, 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return platform_boots_hi;
},
function(){
const luffa_fiber_hi = (() => {
  // 乾いたへちまの繊維
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const cord = mat(C.straw, "grain", 0.09);
  const gap = mat(["#2c2018", "#4f4032", "#7d6a52", "#b8a27c"], "stone", 0.14);
  const flesh = mat(C.straw, "stone", 0.14);
  const hole = mat(["#1a100a", "#3a2a1c", "#5e4a38", "#7d6a52"], "stone", 0.1);
  const seed = mat(["#07040b", "#151222", "#322e4a", "#5c5a80", "#a5a8d0"]);
  const k0 = hex("#251728"), hi = hex("#fffbe8"), lo = hex("#7d6a52"), gold = hex("#ffe25a"), mid = hex("#dfcda2");
  function net(x, y, shift) {
    const a = (x * 2 + y * 2 + Math.sin(y * 0.5) * 3 + shift + 900) % 6.4;
    const b = (x * 2 - y * 2 + Math.sin(x * 0.45) * 3 + 900) % 6.4;
    return a < 1.7 || b < 1.7;
  }

  function scene(f, t, ph) {
    const hop = Math.max(0, Math.sin(ph * 2));
    const sq = Math.max(0, -Math.sin(ph * 2)) * 1.5;
    const dy = -hop * 3;
    const ax = 13, ay = 50 + dy, bx = 45, by = 16 + dy;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const top = [], bot = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20, w = 7.5 + Math.sin(u * 2.6) * 3.5 + sq * Math.sin(u * 3.14);
      const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      top.push([x + uy * w, y - ux * w]); bot.push([x - uy * w, y + ux * w]);
    }
    seg(ax, ay, ax - 4, ay + 4, 3, 1.4, cord, 0.5); done();
    const tubeShape = top.concat(bot.reverse());
    const shadeT = (x, y) => {
      const v = (x - ax) * -uy + (y - ay) * ux;
      const q = Math.max(-1, Math.min(1, v / 10));
      return 0.58 - q * 0.24 + Math.sqrt(1 - q * q) * 0.14;
    };
    fill(tubeShape, gap, (x, y) => shadeT(x, y) - 0.1);
    done(hex("#4f4032"), 0, dy * Z, 0.6);
    fill(tubeShape, (x, y) => net(x, y - dy, 0) ? cord : 0, (x, y) => shadeT(x, y) + 0.12);
    done(false, 0, dy * Z, 0.8);
    for (let k = 0; k < 40; k++) {
      const u = hash(k, 1), v = (hash(k, 2) - 0.5) * 16;
      const x = ax + (bx - ax) * u - uy * v, y = ay + (by - ay) * u + ux * v;
      stroke(x, y, x + ux * 2.4 + hash(k, 3) - 0.5, y + uy * 2.4 + hash(k, 4) - 0.5, k % 3 ? hi : lo, 1, true);
    }
    for (const off of [-5, 4]) stroke(ax - uy * off + ux * 2, ay + ux * off + uy * 2, bx - uy * off - ux * 3, by + ux * off - uy * 3, hi, 2, true);
    ell(bx, by, 7.6, 7.6, flesh, 0.72, 0.3); done(hex("#4f4032"), bx * Z, by * Z);
    ell(bx, by, 6.1, 6.1, flesh, 0.55, -0.2); done(false, bx * Z, by * Z);
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.5, x = bx + Math.cos(a) * 3, y = by + Math.sin(a) * 3;
      ell(x, y, 2.1, 2.1, hole, 0.42, -0.4); done(mid);
      disc(x + 0.2, y + 0.2, 0.55, k0);
    }
    for (let k = 0; k < 30; k++) {
      const a = k * 0.21;
      stroke(bx + Math.cos(a) * 5, by + Math.sin(a) * 5, bx + Math.cos(a + 0.1) * 6.8, by + Math.sin(a + 0.1) * 6.8, k % 2 ? lo : hi, 1, true);
    }
    const cy = 47 - Math.max(0, Math.sin(ph * 2 - 1)) * 2;
    ell(46, cy + 4, 14, 10, gap, 0.6);
    rect(32, cy, 28, 4, gap, 0.6);
    done(k0, 0, cy * Z);
    for (let y = cy + 4; y <= cy + 14; y += 0.42) {
      for (let x = 32.4; x < 60; x += 0.42) {
        const q = (x - 46) / 13.6, e = Math.sqrt(Math.max(0, 1 - q * q)) * 9.7;
        if (y < cy + e + 3.8 && y > cy + e && net(x, y - cy, 3)) dot(x, y, x < 40 ? mid : x < 52 ? mats[cord].r[11] : lo, 1, true);
      }
    }
    ell(46, cy, 14, 10, flesh, 0.76, 0.25); done(hex("#7d6a52"), 0, cy * Z);
    ell(46, cy, 12, 8.5, gap, 0.72, 0.15); done(false, 0, cy * Z);
    fill([[34, cy - 9], [58, cy - 9], [58, cy + 9], [34, cy + 9]], (x, y) => {
      const q = (x - 46) / 12, r = (y - cy) / 8.5;
      return q * q + r * r < 1 && net(x, y - cy, 5) ? flesh : 0;
    }, () => 0.68);
    done(false, 0, cy * Z, 0.7);
    for (const p of [[-5, -2], [5, -2], [0, 4]]) {
      ell(46 + p[0], cy + p[1], 4.1, 3.1, flesh, 0.66, 0.4); done(hex("#7d6a52"));
      ell(46 + p[0], cy + p[1] + 0.4, 3, 2.1, hole, 0.45, -0.4); done(false);
    }
    for (const p of [[-6, -2], [4, -2], [0.6, 4.2]]) {
      ell(46 + p[0], cy + p[1], 1.6, 1.3, seed, 0.42, 0.7); done(k0);
      dot(45.6 + p[0], cy + p[1] - 0.5, hex("#a5a8d0"), 2);
    }
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const x = 24 + k * 4 - a * 14 + k * a * 3;
      const y = a < 0.6 ? 40 + 19 * Math.pow(a / 0.6, 2) : 59 - Math.sin((a - 0.6) / 0.4 * Math.PI) * 5;
      const flip = Math.floor(a * 16) % 2;
      ell(x, y, flip ? 2.8 : 2, flip ? 2 : 2.8, seed, 0.46, 0.8); done(k0);
      disc(x - 0.8, y - 0.8, 0.55, hex("#bcc6dc"));
    }
    if (f % 24 < 8) spark(18, 22, f % 24 < 4 ? 2.6 : 1.4, gold);
    if ((f + 12) % 24 < 8) spark(56, 29, f % 24 < 16 ? 1.4 : 2.6, gold);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return luffa_fiber_hi;
},
function(){
const bucket_wheel_excavator_hi = (() => {
  // 巨大な回転バケット掘削機
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const soil = mat(C.wood, "stone", 0.22);
  const track = mat(C.night, "stone", 0.08), wheelM = mat(C.steel);
  const yel = mat(["#4e2c0a", "#8a5412", "#cf8d1e", "#f5b020", "#ffd040", "#ffe98a", "#fff6c8"], "stone", 0.05);
  const steel = mat(C.steel, "brush", 0.08);
  const belt = mat(C.night, "brush", 0.1);
  const win = mat(C.blue);
  const hub = mat(C.gold), inner = mat(["#4e2c0a", "#8a5412", "#cf8d1e"], "stone", 0.12);
  const lampOn = mat(C.red), lampOff = mat(["#3c0715", "#6e0f1e", "#a3162a"]);
  const o1 = hex("#8a5412"), oq = hex("#fff6ae"), k0 = hex("#251728"), g3 = hex("#3a3f55"), lt = hex("#e8eefa"), cab = hex("#bcc6dc"), cab2 = hex("#8893b0"), dj = hex("#9d5a2c"), dk2 = hex("#c98445"), di = hex("#73391f"), blink1 = hex("#ff9427");
  const wx = 19, wy = 35;
  const pile = bake(() => {
    poly([[6, 61], [9, 52], [11, 49], [13, 46], [18, 44], [21, 46.4], [23, 50], [27, 56], [31, 61]], soil, 0.5); done();
    for (let k = 0; k < 50; k++) {
      const x = 8 + hash(k, 1) * 21, y = 46 + hash(k, 2) * 14;
      disc(x, y, 0.5 + hash(k, 3) * 0.7, k % 3 ? dj : dk2, true);
      dot(x + 0.4, y + 0.6, hex("#2c120c"), 2, true);
    }
  });
  const tower = bake(() => {
    seg(42, 45, 46, 12, 1.6, 1.3, yel, 0.66); seg(53, 45, 46, 12, 1.6, 1.3, yel, 0.45); done();
    const braces = [[43, 37, 51.8, 37], [43, 37, 51, 29], [44, 29, 51.8, 37], [44, 29, 50, 29], [44, 29, 49.4, 22], [45, 22, 50, 29], [45, 22, 48.6, 22]];
    for (const b of braces) { seg(b[0], b[1], b[2], b[3], 0.55, 0.55, yel, 0.6); }
    done();
    for (const c of [[46, 12, 20, 33], [46, 12, 32, 34], [46, 13, 59, 42]]) {
      stroke(c[0], c[1], c[2], c[3], g3, 2); stroke(c[0], c[1] - 0.3, c[2], c[3] - 0.3, cab, 1);
    }
    disc(46, 12.6, 1.6, g3); disc(46, 12.6, 0.8, lt);
    rect(34, 45, 26, 8, yel, 0.64); done();
    stroke(34.6, 47, 59.6, 47, oq, 1, true); stroke(34.6, 50.6, 59.6, 50.6, o1, 2, true);
    for (let x = 36; x < 46; x += 1.6) stroke(x, 48, x - 1.4, 50, k0, 2, true);
    for (let x = 36; x < 59; x += 3.4) dot(x, 45.8, o1, 1, true);
    poly([[48, 34], [59, 34], [61, 36], [61, 45], [48, 45]], yel, 0.66); done();
    rect(50, 37, 8, 5, win, 0.5); done(k0);
    stroke(50.6, 37.6, 57.4, 37.6, mats[win].r[19], 1, true);
    stroke(51, 40.8, 53.4, 38, mats[win].r[21], 2, true); stroke(53.6, 41, 55, 39.4, mats[win].r[18], 1, true);
    for (let k = 0; k < 8; k++) disc(50.4 + k * 1.2, 43.2, 0.45, k % 2 ? k0 : oq);
  });

  function scene(f, t, ph) {
    stamp(pile);
    rbox(27, 53, 33.6, 8.4, 4, track, 0.55); done();
    for (let x = 29; x < 58; x += 2.8) {
      const top = x + (f % 4) * 0.7, bot = x + 2.8 - (f % 4) * 0.7;
      stroke(top, 53.4, top + 1.2, 53.4, mats[wheelM].r[12], 2, true);
      stroke(bot, 60.6, bot + 1.2, 60.6, mats[wheelM].r[9], 2, true);
    }
    for (const x of [32, 40, 48, 55.4]) {
      ell(x, 57, 2.9, 2.9, wheelM, 0.55, 0.7); done(k0);
      disc(x, 57, 1.1, g3);
      for (let j = 0; j < 3; j++) {
        const a = ph * 4 + j * 2.094;
        dot(x + Math.cos(a) * 1.9, 57 + Math.sin(a) * 1.9, k0, 2);
      }
      dot(x - 0.5, 56.5, lt, 1);
    }
    stamp(tower);
    seg(wx, wy, 44, 42, 2.8, 3.6, yel, 0.66); done();
    stroke(wx + 2, wy - 2, 44, 39, oq, 1, true); stroke(wx + 2, wy + 3, 42, 46, o1, 2, true);
    for (let k = 1; k < 7; k++) {
      const x = wx + k * 3.6, y = wy + k * 1.01;
      stroke(x, y - 2.4, x + 1.8, y + 3, o1, 1, true);
      dot(x + 0.6, y - 1.4, oq, 1, true);
    }
    seg(22, 39, 45, 49, 1.9, 1.9, belt, 0.6); done();
    for (let x = 23; x < 45; x += 2.6) {
      const q = x + (f % 6) * 0.44;
      stroke(q, 39 + (q - 22) * 0.435 - 1.2, q - 0.8, 39 + (q - 22) * 0.435 + 1, mats[wheelM].r[9], 1, true);
    }
    for (let k = 0; k < 4; k++) {
      const u = (k / 4 + t * 4) % 1;
      const x = 23 + 21 * u, y = 37.5 + 9.7 * u;
      ell(x, y, 2.7, 2, soil, 0.62); ell(x + 1.2, y - 0.8, 1.4, 1.2, soil, 0.66); done(hex("#2c120c"));
    }
    const rot = -t * Math.PI * 2;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (r, v) => [wx + c * r - s * v, wy + s * r + c * v];
      poly([P(9, -2), P(13.5, -4), P(14.8, -0.6), P(14.2, 1.6), P(10, 3.5)], steel, 0.55 + (c * -0.5 + s * -0.8) * 0.2);
      done(k0, wx * Z, wy * Z);
      poly([P(13.5, -4), P(12, -7.6), P(11.5, -3.5)], wheelM, 0.82); done(k0);
      const b0 = P(10.4, 2.4), b1 = P(13.8, 0.8);
      stroke(b0[0], b0[1], b1[0], b1[1], g3, 1, true);
      const r0 = P(13, -2.6); dot(r0[0], r0[1], lt, 2, true);
      if (Math.sin(a) < 0.3 && Math.cos(a) < 0.5) {
        const d = P(11.5, -1);
        ell(d[0], d[1], 2.3, 2.3, soil, 0.6); done(false);
      }
    }
    ell(wx, wy, 10.2, 10.2, hub, 0.62, 0.7); done();
    ell(wx, wy, 7.2, 7.2, inner, 0.42, -0.3); done(o1);
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      seg(wx, wy, wx + Math.cos(a) * 7.6, wy + Math.sin(a) * 7.6, 1.1, 0.9, hub, 0.7);
    }
    done(o1);
    for (let k = 0; k < 16; k++) {
      const a = rot + k * Math.PI / 8;
      dot(wx + Math.cos(a) * 8.8, wy + Math.sin(a) * 8.8, k % 2 ? o1 : oq, 2);
    }
    ell(wx, wy, 3.2, 3.2, wheelM, 0.62, 0.9); done(k0);
    disc(wx, wy, 1, g3); disc(wx - 1.1, wy - 1.1, 0.7, WHITE);
    for (let k = 0; k < 20; k++) {
      const a = (t * 4 + hash(k, 2)) % 1;
      const x = 13 - a * 7 + hash(k, 3) * 10, y = 46 - Math.sin(a * 3.14) * 7 + a * 8;
      glint(x, y, k % 2 ? dj : dk2, k % 3 === 0 ? 3 : 2);
      if (k % 3 === 0) glint(x + 0.7, y + 0.7, di, 2);
    }
    const blink = f % 12 < 6;
    rbox(44, 8.6, 5, 3.4, 1.2, blink ? lampOn : lampOff, 0.66); done(k0);
    dot(45.2, 9.6, blink ? oq : cab2, 2);
    if (blink) {
      gline(42.4, 7.4, 43.4, 8.2, blink1, 2); gline(46.5, 5.4, 46.5, 7, blink1, 2); gline(50.6, 7.4, 49.6, 8.2, blink1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return bucket_wheel_excavator_hi;
}
]);
