window.pixelBatch("5731-hi",[
function(){
const survey_total_station_hi = (() => {
  // 測量用の光波測距儀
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
  const wood = mat(C.wood, "woodv", 0.14);
  const yellow = mat(["#4e2c0a", "#8a5412", "#cf8d1e", "#f5b020", "#ffd040", "#ffe98a", "#fff6c8"], "grain", 0.05);
  const metal = mat(C.steel, "brush", 0.07);
  const dark = mat(C.night, "grain", 0.08);
  const lcd = mat(["#14503a", "#3f9ce0", "#83cdf5", "#d4f3ff"]);
  const glass = mat(C.blue);
  const w = hex("#fffbe8"), k1 = hex("#3a3f55"), o1 = hex("#8a5412"), gr = hex("#3fa64b"), gr2 = hex("#c4ec7a"), beam = hex("#f0668a"), beam2 = hex("#d02432"), navy = hex("#1d3a7a"), seam = hex("#4a2418");
  const base = bake(() => {
    seg(28, 41, 29, 57, 1.8, 1.4, wood, 0.4); done();
    seg(26, 40, 13, 61, 2.3, 1.6, wood, 0.66); done();
    seg(32, 40, 45, 61, 2.3, 1.6, wood, 0.5); done();
    stroke(25.4, 41, 13.4, 60, hex("#ffd9a0"), 1, true);
    stroke(32.6, 41, 44.6, 60, hex("#eab373"), 1, true);
    stroke(26.6, 41, 15, 60, seam, 1, true);
    stroke(31.6, 41.5, 43.4, 60.5, seam, 1, true);
    for (const p of [[19.5, 50.4], [38.5, 50.4]]) { disc(p[0], p[1], 1.5, hex("#5b6684")); dot(p[0] - 0.3, p[1] - 0.3, w, 2); }
    for (const p of [[13, 61, -1], [45, 61, 1], [29, 57.4, 0]]) { poly([[p[0] - 1.8, p[1] - 2], [p[0] + 1.8, p[1] - 2], [p[0] + p[2], p[1] + 1.6]], metal, 0.6); done(); }
    cylr(20, 38, 19, 5, metal, 0.95); done();
    cylr(24, 42.4, 11, 2.2, metal, 0.7); done();
    for (let x = 22; x < 38; x += 2.4) stroke(x, 39, x, 42, k1, 1, true);
    poly([[18, 17], [23, 15], [23, 32], [35, 32], [35, 15], [40, 17], [41, 35], [38, 38], [20, 38], [17, 35]], yellow, 0.66); done();
    rbox(19, 12.6, 4.4, 3.4, 1, yellow, 0.74); done();
    rbox(35.6, 12.6, 4.4, 3.4, 1, yellow, 0.58); done();
    stroke(19, 19, 19, 34, w, 1, true);
    stroke(20, 35.6, 39, 35.6, o1, 1, true);
    rect(23, 33.2, 12, 4.4, dark, 0.4); done(o1);
    rect(23.8, 33.8, 8, 3.2, lcd, 0.65); done(false);
    stroke(24.6, 34.8, 29.8, 34.8, navy, 1); stroke(24.6, 36, 28, 36, navy, 1);
    disc(33.3, 35.4, 0.9, gr); dot(33, 35.1, gr2, 1);
    for (const p of [[20.4, 30], [38.4, 30]]) { disc(p[0], p[1], 0.8, o1); dot(p[0] - 0.2, p[1] - 0.2, w, 1); }
    disc(34.5, 16.8, 0.1, o1);
  });

  function scene(f, t, ph) {
    const tilt = -0.12 + 0.4 * Math.sin(ph);
    const yaw = Math.cos(ph * 2);
    const px = 29, py = 24;
    stamp(base);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const half = 8 + 4 * Math.abs(yaw);
    const dir = yaw >= -0.3 ? 1 : -1;
    const R = (u, v) => [px + (u * cs - v * sn) * dir, py + u * sn + v * cs];
    const lineR = (a, b, c, d, col, wd) => { const p = R(a, b), q = R(c, d); stroke(p[0], p[1], q[0], q[1], col, wd, true); };
    const a = R(-half, 0), b = R(-half + 2.4, 0);
    seg(a[0], a[1], b[0], b[1], 2.7, 2.7, dark, 0.55); done();
    poly([R(-half + 2, -5), R(half - 3, -5), R(half - 3, -6), R(half + 1, -6), R(half + 1, 6), R(half - 3, 6), R(half - 3, 5), R(-half + 2, 5)], (x, y) => {
      const u = (x - px) * dir * cs + (y - py) * sn;
      return u > half - 3 ? metal : yellow;
    }, 0.64);
    done(null, px * Z, py * Z);
    lineR(-half + 3, -4, half - 4, -4, w, 2);
    lineR(-half + 3, 3.6, half - 4, 3.6, o1, 2);
    lineR(half - 3, -5.4, half - 3, 5.4, k1, 1);
    lineR(-half + 4.4, -4.6, -half + 4.4, 4.6, o1, 1);
    const s0 = R(-half * 0.45, -5.6), s1 = R(half * 0.3, -5.6);
    seg(s0[0], s0[1], s1[0], s1[1], 1, 1, dark, 0.6); done();
    const lens = R(half + 1, 0);
    ell(lens[0] - dir * 0.5, lens[1], 2, 3.8, glass, 0.6, 0.9); done(navy);
    dot(lens[0] - dir * 1, lens[1] - 1.8, WHITE, 2);
    ell(px, py, 3, 3, metal, 0.6); done();
    disc(px, py, 1.1, k1); dot(px - 0.7, py - 0.7, WHITE, 2);
    for (let k = 0; k < 8; k++) dot(px + Math.cos(k * 0.785 + tilt * 3) * 2.2, py + Math.sin(k * 0.785 + tilt * 3) * 2.2, k1, 1);
    const ux = cs * dir, uy = sn;
    const len = Math.min(26, dir > 0 ? (61 - lens[0]) / cs : (lens[0] - 7) / cs);
    for (let k = 1.6; k < len; k += 0.4) {
      const on = (k - f * 2 + 960) % 8;
      const x = lens[0] + ux * k, y = lens[1] + uy * k;
      glint(x, y, on < 3 ? (on < 1.5 ? WHITE : beam) : beam2, on < 3 ? 2 : 1);
    }
    const ex = lens[0] + ux * len, ey = lens[1] + uy * len;
    spark(ex, ey, f % 8 < 4 ? 3.2 : 2.2, beam);
    const rr = 1.2 + (f % 8) * 0.35;
    for (let j = 0; j < 20; j++) if (j % 5 < 3) glint(ex + Math.cos(j * 0.314) * rr, ey + Math.sin(j * 0.314) * rr, beam2, 1);
    const u = (t * 3) % 1;
    const rx = ex + (lens[0] - ex) * u, ry = ey + (lens[1] - ey) * u;
    glint(rx, ry - 2, gr, 3); glint(rx - 0.2, ry - 2.2, gr2, 1);
    glint(rx + 1.6, ry - 2, gr, 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return survey_total_station_hi;
},
function(){
const frozen_pond_rink_hi = (() => {
  // 凍った池の冬景色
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
  const sky = [mat(["#101d4a", "#1d3a7a", "#24437f"], "grain", 0.08), mat(["#24437f", "#4c4a70"], "grain", 0.1), mat(["#4c4a70", "#73739e"], "grain", 0.1), mat(["#73739e", "#9a7ab0"], "grain", 0.1)];
  const snow = mat(["#8893b0", "#bcc6dc", "#d8deee", "#eef2fb", "#ffffff"], "soft", 0.12);
  const pine = mat(C.green, "grain", 0.17);
  const trunk = mat(C.wood, "woodv", 0.15);
  const ice = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#bfe4fa"], "soft", 0.13);
  const bank = mat(["#73739e", "#bcc6dc", "#e8eefa", "#ffffff"], "soft", 0.12);
  const post1 = mat(C.night);
  const flame = mat(["#e2621a", "#ff9427", "#ffc163", "#ffe25a", "#fff6ae"]);
  const snowW = hex("#ffffff"), snowS = hex("#a5a8d0"), snowQ = hex("#d4f3ff"), cut = hex("#2767b8"), y1 = hex("#ff9427"), y2 = hex("#ffc163"), star = hex("#bfe4fa");
  const trees = [[20, 31, 14], [30, 29, 11], [52, 33, 18], [43, 30, 12], [13, 37, 19]];
  const lamps = [[10, 43, 0], [57, 41, 2]];
  const bg = bake(() => {
    poly([[6, 14], [12, 8], [56, 8], [62, 14], [62, 55], [56, 61], [12, 61], [6, 55]], (x, y) => {
      const j = (hash(x * 9, y * 9) - 0.5) * 2.5;
      return y + j < 17 ? sky[0] : y + j < 22 ? sky[1] : y + j < 27 ? sky[2] : y + j < 33 ? sky[3] : snow;
    }, 0.55);
    done(null, 0, 0, 0.4);
    disc(49, 14.5, 2.6, hex("#fff6ae")); disc(50.2, 13.8, 2.1, mats[sky[0]].r[14]);
    ell(16, 35, 16, 7, (x) => x < 7 ? 0 : snow, 0.62); done(hex("#73739e"));
    ell(54, 35, 17, 8, (x) => x > 61 ? 0 : snow, 0.58); done(hex("#73739e"));
    for (const tr of trees) {
      const x = tr[0], y = tr[1], h = tr[2];
      rect(x - 0.9, y - 2.5, 1.8, 4.5, trunk, 0.45); done();
      for (let i = 2; i >= 0; i--) {
        const top = y - h + i * h * 0.24, bot = top + h * 0.45, wd = 2.8 + i * 1.6;
        poly([[x, top], [x + wd * 0.55, top + (bot - top) * 0.6], [x + wd + 0.7, bot], [x + wd * 0.4, bot - 0.9], [x, bot + 0.3], [x - wd * 0.4, bot - 0.9], [x - wd - 0.7, bot], [x - wd * 0.55, top + (bot - top) * 0.6]], pine, 0.45);
        done();
        stroke(x, top, x - wd * 0.7, bot - 1.2, snowW, 2, true);
        stroke(x - wd * 0.7, bot - 1.2, x - wd * 0.2, bot - 2, snowW, 1, true);
        stroke(x, top, x + wd * 0.45, top + (bot - top) * 0.55, snowS, 1, true);
        dot(x + wd * 0.5, bot - 1, snowQ, 2, true);
      }
    }
    ell(34, 47.4, 25, 12.2, bank, 0.66); done(hex("#5b6684"));
    ell(34, 48, 22.4, 10.2, ice, 0.66, 0.35); done(cut);
    for (let k = 0; k < 70; k++) {
      const a = k * 0.0898, x = 34 + Math.cos(a) * 23.8, y = 47.6 + Math.sin(a) * 11.3;
      if (hash(k, 4) > 0.45) disc(x, y - 0.3, 0.7 + hash(k, 5) * 0.6, mats[bank].r[20]);
    }
    stroke(18, 45, 27, 41, snowQ, 2, true); stroke(21, 46.6, 26, 44.4, snowW, 1, true); stroke(43, 55, 52, 51, snowQ, 2, true);
    for (let k = 0; k < 24; k++) {
      const x = 15 + hash(k, 8) * 36, y = 41 + hash(k, 9) * 14;
      stroke(x, y, x + 1.5 + hash(k, 1) * 3, y - 0.6 + hash(k, 2) * 1.2, mats[ice].r[19], 1, true);
    }
    for (const l of lamps) {
      const lx = l[0], ly = l[1];
      rect(lx - 0.9, ly + 3, 1.8, 11, post1, 0.55); done();
      ell(lx, ly + 14, 2.4, 1, snow, 0.7); done(false);
    }
  });

  function scene(f, t, ph) {
    stamp(bg);
    for (let k = 0; k < 16; k++) {
      const x = 9 + hash(k, 1) * 50, y = 9.5 + hash(k, 2) * 10, q = (f + k * 5) % 24;
      if (q < 16) dot(x, y, q < 4 ? snowW : star, q < 4 ? 2 : 1);
    }
    for (let k = 0; k < 220; k++) {
      const a = k / 220 * Math.PI * 2;
      const x = 34 + 17 * Math.sin(a), y = 49 + 5.6 * Math.sin(a * 2);
      const d = (k - f * 220 / 48 + 440) % 220;
      dot(x, y, d > 195 ? snowW : d > 150 ? snowQ : mats[ice].r[20], d > 195 ? 2 : 1, true);
      if (d > 120) dot(x, y + 0.5, cut, 1, true);
    }
    const a = t * Math.PI * 2;
    spark(34 + 17 * Math.sin(a), 49 + 5.6 * Math.sin(a * 2), 2.4, snowQ);
    for (const l of lamps) {
      const lx = l[0], ly = l[1], g = Math.sin(ph * 3 + l[2]);
      halo(lx, ly, 2.5, 6.5 + g * 0.8, y1, true);
      halo(lx, ly, 2.5, 4.2 + g * 0.5, y2, true);
      rbox(lx - 2.3, ly - 2.3, 4.6, 5.6, 0.8, flame, 0.6 + g * 0.06); done(hex("#322e4a"));
      poly([[lx - 3.6, ly - 2], [lx, ly - 5], [lx + 3.6, ly - 2]], post1, 0.55); done();
      stroke(lx, ly - 2, lx, ly + 3, hex("#4c4a70"), 1);
      disc(lx - 0.7, ly, 0.7, WHITE);
      stroke(lx - 2, ly - 5 + 2, lx, ly - 4.8, snowW, 2);
    }
    for (let k = 0; k < 40; k++) {
      const fall = (t + hash(k, 7)) % 1;
      const x = 9 + hash(k, 3) * 49 + Math.sin(ph * 2 + k) * 1.8, y = 10 + fall * 48;
      if (k % 5 === 0) { glint(x, y, WHITE, 2); glint(x + 0.6, y, snowQ, 1); glint(x - 0.6, y, snowQ, 1); glint(x, y - 0.6, snowQ, 1); glint(x, y + 0.6, snowQ, 1); }
      else glint(x, y, k % 3 ? WHITE : snowQ, k % 3 ? 2 : 1);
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
return frozen_pond_rink_hi;
},
function(){
const lava_tube_hi = (() => {
  // 溶岩が抜けた洞道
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
  const shell = mat(["#151222", "#27233c", "#403c5e", "#5c5a80", "#8582aa", "#b0b0d4"], "stone", 0.2);
  const rings = [
    mat(["#0f0b18", "#1e1b2e", "#322e4a", "#4c4a70"], "stone", 0.16),
    mat(["#1a0e18", "#322233", "#4c3448", "#6e4a58"], "stone", 0.15),
    mat(["#1e0c0a", "#4a2418", "#73391f", "#94502c"], "stone", 0.14),
    mat(["#0f0b18", "#27203a", "#403456", "#5c4a70"], "stone", 0.12),
    mat(["#07040b", "#140e1c", "#251728"], "stone", 0.1)
  ];
  const floor = mat(["#1e0c0a", "#3a1c14", "#5e3420", "#8a5a3c", "#a5806a"], "stone", 0.2);
  const rock = mat(C.night, "stone", 0.18);
  const pool = mat(["#8a5412", "#b8a27c", "#f6ecca", "#fff6ae", "#ffffff"], "soft", 0.2);
  const sky = mat(C.blue, "soft", 0.15);
  const mossG = [hex("#14503a"), hex("#1f7a43"), hex("#3fa64b"), hex("#7fcb52"), hex("#c4ec7a")];
  const lQ = hex("#d4f3ff"), lE = hex("#83cdf5"), lD = hex("#3f9ce0"), lip = hex("#9d5a2c"), crack = hex("#151222"), hi = hex("#8582aa");
  const RIM = [[7, 40], [8, 26], [15, 15], [26, 8], [40, 7], [52, 13], [60, 25], [61, 42], [59, 58], [48, 61], [20, 61], [9, 56]];
  const bg = bake(() => {
    poly(RIM, shell, 0.55); done();
    for (let k = 0; k < 30; k++) {
      let x = 9 + hash(k, 1) * 50, y = 9 + hash(k, 2) * 50;
      for (let j = 0; j < 4; j++) {
        const nx = x + (hash(k, j + 3) - 0.3) * 3, ny = y + (hash(j, k) - 0.3) * 3;
        stroke(x, y, nx, ny, crack, 1, true); stroke(x, y + 0.45, nx, ny + 0.45, hi, 1, true);
        x = nx; y = ny;
      }
    }
    const list = [[34, 37, 22, 23], [34, 36, 19, 20], [35, 35, 15.5, 17], [35, 34, 12.5, 14], [36, 33, 9, 10.5]];
    list.forEach((r, n) => {
      const cx = r[0], cy = r[1], rx = r[2], ry = r[3];
      ell(cx, cy, rx, ry, rings[n], 0.55, -0.3); done(crack);
      for (let k = 0; k <= 90; k++) {
        const a = Math.PI + k / 90 * Math.PI * 0.95;
        if (hash(n, k >> 3) > 0.2) dot(cx + Math.cos(a) * (rx - 0.4), cy + Math.sin(a) * (ry - 0.4), n < 4 ? lip : hex("#4c4a70"), 1, true);
        dot(cx - Math.cos(a) * (rx - 0.3), cy - Math.sin(a) * (ry - 0.3), mats[rings[n]].r[22], n < 2 ? 2 : 1, true);
        if (n < 4) dot(cx - Math.cos(a) * (rx - 1.6), cy - Math.sin(a) * (ry - 1.6), crack, 1, true);
      }
    });
    poly([[13, 53], [19, 49], [24, 47], [33, 45], [45, 48], [51, 50], [55, 54], [52, 59], [18, 59]], floor, 0.55); done();
    for (let k = 0; k < 5; k++) {
      const y = 48 + k * 2.4;
      for (let x = 17; x < 52; x += 0.5) dot(x, y + Math.sin(x * 0.3 + k) * 0.7, crack, 1, true);
    }
    ell(39, 14, 7.4, 4.2, sky, 0.75, 0.4); done(hex("#322e4a"));
    ell(40, 13.6, 4.2, 2.3, sky, 0.95, 0.2); done(false);
    for (let k = 0; k < 14; k++) {
      const a = k * 0.45, x = 39 + Math.cos(a) * 7.6, y = 14 + Math.sin(a) * 4.4;
      poly([[x - 1.2, y - 0.6], [x + 1.2, y - 0.6], [x + (39 - x) * 0.2, y + (14 - y) * 0.3 + 1]], shell, 0.5); done();
    }
    ell(16, 55, 7.2, 5.2, rock, 0.55); done();
    ell(52, 56, 8.2, 5.2, rock, 0.55); done();
    ell(21, 58, 3, 2.4, rock, 0.5); done();
    ell(46, 58.6, 2.6, 2, rock, 0.5); done();
    for (const p of [[16, 51, 6], [51, 52, 7], [14, 22, 5], [55, 28, 4], [28, 11, 4]]) {
      for (let k = 0; k < 60; k++) {
        const dx = (hash(p[0], k) - 0.5) * p[2] * 2, dy = (hash(k, p[1]) - 0.5) * 4 * (1 - Math.abs(dx) / p[2] * 0.6);
        const g = dy < -1 ? 4 : dy < 0 ? 3 : dy < 1 ? 2 : 1;
        disc(p[0] + dx, p[1] + dy, 0.55, mossG[g - (k % 4 === 0 ? 1 : 0)]);
      }
    }
  });

  function scene(f, t, ph) {
    stamp(bg);
    const x0 = Math.floor(19 * Z), x1 = Math.ceil(46 * Z), y0 = Math.ceil(15 * Z), y1 = Math.floor(55 * Z);
    for (let y = y0; y <= y1; y++) {
      const ly = y / Z, u = (ly - 15) / 40;
      const mid = 39.5 - (ly - 15) * 0.36, half = 5.5 + u * 4.5;
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x / Z - mid) / half;
        if (d >= 1) continue;
        const band = Math.sin((x / Z + ly * 0.36) * 2.1 + Math.sin(ph) * 1.2) * 0.18;
        const v = (1 - d) * (1 - u * 0.35) + band;
        const th = (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
        if (v > 0.72 + th * 0.35) block(x, y, lQ, 1, false);
        else if (v > 0.35 + th * 0.45) block(x, y, lE, 1, false);
        else if (v > th * 0.7) block(x, y, lD, 1, false);
      }
    }
    ell(30, 54, 11, 3.5, pool, 0.66 + Math.sin(ph * 2) * 0.04, 0.3); done(hex("#73391f"));
    for (let k = 0; k < 3; k++) {
      const rr = ((t * 2 + k / 3) % 1) * 9 + 1;
      for (let j = 0; j < 48; j++) if (j % 8 < 5) dot(30 + Math.cos(j * 0.131) * rr, 54 + Math.sin(j * 0.131) * rr * 0.3, WHITE, 1, true);
    }
    for (const d of [[21, 17, 50, 0], [50, 20, 49, 0.5]]) {
      const x = d[0], a = (t * 2 + d[3]) % 1;
      poly([[x - 1.3, d[1] - 4.5], [x + 1.3, d[1] - 4.5], [x, d[1] - 0.6]], rock, 0.7); done();
      if (a < 0.75) {
        const y = d[1] + (d[2] - d[1]) * (a / 0.75) * (a / 0.75);
        glint(x, y - 1.4, lQ, 1); glint(x, y - 0.7, lE, 2); glint(x, y + 0.2, lD, 3); glint(x - 0.3, y - 0.1, WHITE, 1);
      } else {
        const e = (a - 0.75) * 12;
        for (const s of [-1, 1]) { glint(x + s * (1 + e), d[2] - Math.sin(e / 3 * Math.PI) * 2.4, lQ, 2); glint(x + s * (0.5 + e * 0.5), d[2] - e * 0.8, lE, 1); }
      }
    }
    for (let k = 0; k < 14; k++) {
      const a = (t + k / 14) % 1;
      const y = 18 + a * 32;
      glint(39.5 - (y - 15) * 0.36 + Math.sin(k * 5 + ph) * 3.6, y, k % 3 ? WHITE : lQ, k % 3 === 0 ? 2 : 1);
    }
    if (f % 24 < 8) spark(48, 53, f % 24 < 4 ? 2.6 : 1.4, mossG[4]);
    if ((f + 12) % 24 < 8) spark(15, 21, 2.2, mossG[4]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return lava_tube_hi;
},
function(){
const cuckoo_clock_hi = (() => {
  // からくり鳩時計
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
  const wall = mat(C.wood, "woodv", 0.14);
  const frameW = mat(C.wood, "wood", 0.14);
  const roof = mat(["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373"], "grain", 0.1);
  const cone = mat(C.wood, "grain", 0.08);
  const brass = mat(C.gold, "brush", 0.06);
  const face = mat(C.straw, "soft", 0.08);
  const leafA = mat(C.green, "grain", 0.08), leafB = mat(["#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a", "#e8fbb0"], "grain", 0.08);
  const bird1 = mat(C.orange, "grain", 0.1), bird2 = mat(C.gold, "grain", 0.08);
  const hole = mat(["#07040b", "#1e1b2e", "#322e4a"]);
  const dk = hex("#4a2418"), vd = hex("#2c120c"), lt = hex("#eab373"), chain = hex("#cf8d1e"), chain2 = hex("#ffe25a"), k0 = hex("#251728"), red = hex("#d02432"), note = hex("#ffe25a"), note2 = hex("#ff9427");
  function leaf(x, y, a, m) {
    const c = Math.cos(a), s = Math.sin(a);
    poly([[x, y], [x + c * 2.5 - s * 2.6, y + s * 2.5 + c * 2.6], [x + c * 6 - s * 2.6, y + s * 6 + c * 2.6], [x + c * 9.4, y + s * 9.4], [x + c * 6 + s * 2.6, y + s * 6 - c * 2.6], [x + c * 2.5 + s * 2.6, y + s * 2.5 - c * 2.6]], m, 0.55);
    done();
    stroke(x, y, x + c * 7.6, y + s * 7.6, mats[m].r[5], 1, true);
    for (let k = 2; k < 7; k += 2) {
      for (const d of [-1, 1]) stroke(x + c * k, y + s * k, x + c * (k + 1.6) - s * d * 1.6, y + s * (k + 1.6) + c * d * 1.6, mats[m].r[8], 1, true);
    }
  }
  const house = bake(() => {
    rect(19, 20, 31, 22, wall, 0.55); done();
    for (let x = 23; x < 49; x += 5) { stroke(x, 20, x, 41, vd, 1, true); stroke(x + 0.5, 20, x + 0.5, 41, lt, 1, true); }
    rbox(16, 41, 37, 4.4, 1, frameW, 0.66); done();
    for (let x = 19; x < 51; x += 4) { disc(x, 43.4, 0.9, dk); dot(x - 0.3, 43.1, lt, 1); }
    ell(34, 33, 8.4, 8.4, frameW, 0.6); done(vd);
    ell(34, 33, 6.8, 6.8, face, 0.72, 0.25); done(dk);
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, r = k % 3 === 0 ? 4.4 : 5.2;
      stroke(34 + Math.cos(a) * r, 33 + Math.sin(a) * r, 34 + Math.cos(a) * 5.7, 33 + Math.sin(a) * 5.7, dk, 1);
    }
  });
  const top = bake(() => {
    poly([[34, 12], [50, 23], [18, 23]], wall, 0.48); done(false);
    poly([[34, 6], [56, 23], [53, 26.4], [34, 12], [15, 26.4], [12, 23]], roof, 0.62); done();
    for (const d of [-1, 1]) {
      for (let k = 1; k < 9; k++) {
        const u = k / 9, x = 34 + d * u * 20.5, y = 6 + u * 17;
        stroke(x + d * 0.6, y, x - d * 0.8, y + 5, vd, 1, true);
        stroke(x + d * 1.2, y + 0.3, x - d * 0.2, y + 5.3, lt, 1, true);
      }
      stroke(34, 6.6, 34 + d * 21, 23.2, lt, 1, true);
    }
  });

  function scene(f, t, ph) {
    const sw = Math.sin(ph * 4);
    const openA = ease((f - 8) / 4) * (1 - ease((f - 34) / 4));
    const bird = ease((f - 11) / 5) * (1 - ease((f - 30) / 5));
    const bx = 34 + sw * 9, by = 55 - Math.abs(sw) * 2;
    for (const w of [[23, 50 + Math.sin(ph) * 2], [45, 53 - Math.sin(ph) * 2]]) {
      const x = w[0], len = w[1];
      for (let y = 43; y < len - 4; y += 1.8) { disc(x, y, 0.8, chain); dot(x - 0.3, y - 0.3, chain2, 1); dot(x, y + 0.9, vd, 1); }
      ell(x, len + 1, 3.8, 6.2, cone, 0.55); done();
      for (let j = -4; j <= 5; j += 2.2) {
        const half = 3.4 * Math.sqrt(Math.max(0, 1 - (j / 6.2) * (j / 6.2)));
        for (let i = -half; i < half - 1; i += 2.3) {
          stroke(x + i, len + 1 + j - 0.8, x + i + 1.1, len + 1 + j + 0.5, vd, 1, true);
          stroke(x + i + 1.1, len + 1 + j + 0.5, x + i + 2.2, len + 1 + j - 0.8, vd, 1, true);
          dot(x + i + 1.1, len + 1 + j - 0.5, lt, 2, true);
        }
      }
    }
    seg(34, 40, bx, by, 0.9, 0.9, frameW, 0.55); done();
    ell(bx, by, 5.2, 5.2, brass, 0.62, 0.8); done();
    for (let k = 0; k < 24; k++) dot(bx + Math.cos(k * 0.262) * 3.2, by + Math.sin(k * 0.262) * 3.2, k > 9 && k < 19 ? chain2 : chain, 1);
    disc(bx - 1.8, by - 1.8, 0.8, WHITE);
    stamp(house);
    stroke(34, 33, 34 + Math.sin(ph) * 5, 33 - Math.cos(ph) * 5, hex("#3a3f55"), 1);
    stroke(34, 33, 37.2, 30.9, k0, 2);
    disc(34, 33, 0.9, red); dot(33.7, 32.7, WHITE, 1);
    stamp(top);
    rect(28, 14, 13, 11, hole, 0.3); done(dk);
    const half = 6.5 * (1 - openA);
    if (openA < 0.95) {
      const hw = Math.max(1, half);
      rect(28, 14, hw, 11, wall, 0.7); done(vd);
      rect(41 - hw, 14, hw, 11, wall, 0.58); done(vd);
      if (half > 3) {
        for (const x of [28, 41 - hw]) { stroke(x + 1, 15.4, x + hw - 1, 15.4, lt, 1); stroke(x + 1, 23.4, x + hw - 1, 23.4, vd, 1); }
        disc(32.8, 19.5, 0.8, chain2); disc(36.2, 19.5, 0.8, chain2);
      }
    } else {
      rect(24.6, 14, 3.4, 11, wall, 0.72); done(vd);
      rect(41, 14, 3.4, 11, wall, 0.55); done(vd);
    }
    if (bird > 0.05) {
      const y = 22 - bird * 3, x = 34 - bird, r = 2 + bird * 3;
      poly([[x + 2, y - 1], [x + 7.5, y - 2], [x + 8, y + 1.5], [x + 3, y + 2]], bird1, 0.45); done();
      ell(x + 1, y, r, r * 0.85, bird1, 0.62); done();
      ell(x - 1, y - 2 - bird, r * 0.72, r * 0.72, bird2, 0.6); done();
      if (bird > 0.7) {
        const sing = f % 6 < 3;
        poly([[x - 4, y - 5.4], [x - 9.4, y - 4.6 - (sing ? 1 : 0)], [x - 4, y - 3.4]], brass, 0.75); done();
        if (sing) { poly([[x - 4, y - 3], [x - 7.6, y - 1.4], [x - 3.4, y - 1.6]], brass, 0.5); done(); }
        disc(x - 2, y - 4.6, 0.9, k0); dot(x - 2.3, y - 4.9, WHITE, 1);
        const flap = sing ? 2 : 0;
        poly([[x, y - 1], [x + 4, y - 2 - flap], [x + 7.4, y - 3 - flap], [x + 5, y], [x + 4, y + 2]], bird1, 0.78); done();
        stroke(x + 1.6, y - 0.4, x + 5.4, y - 1.8 - flap, chain2, 1, true);
      }
      if (bird > 0.9 && f % 8 < 5) {
        const n = (f % 8) * 0.55;
        for (const d of [-1, 1]) {
          gline(34 + d * (11 + n), 15, 34 + d * (14 + n), 13, note, 2);
          gline(34 + d * (11 + n), 19, 34 + d * (15 + n), 19, note2, 2);
        }
      }
    }
    leaf(19, 27, 2.7, leafA); leaf(19, 37, 2.5, leafB); leaf(49, 27, 0.45, leafA); leaf(49, 37, 0.65, leafB);
    leaf(34, 11, -2.65, leafB); leaf(34, 11, -0.5, leafA);
    ell(34, 10, 2.7, 2.7, brass, 0.65, 0.8); done();
    dot(33.2, 9.2, WHITE, 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return cuckoo_clock_hi;
},
function(){
const vuvuzela_hi = (() => {
  // 応援のブブゼラ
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
  const plas = mat(["#5c3008", "#a06410", "#d99a14", "#ffc822", "#ffe148", "#fff39a", "#fffbe0"], "grain", 0.03);
  const inner = mat(["#3a1a04", "#8a5412", "#cf8d1e", "#f5b020"], "soft", 0.08);
  const grip = mat(C.gold, "brush", 0.1);
  const dk = hex("#8a5412"), md = hex("#cf8d1e"), pale = hex("#fff6ae"), o1 = hex("#e2621a"), o2 = hex("#ff9427"), o3 = hex("#ffc163"), y3 = hex("#ffe25a");
  const n1 = hex("#9650b8"), n2 = hex("#663089"), n3 = hex("#c98ae0");

  function scene(f, t, ph) {
    const jit = f % 2 ? 0.7 : 0;
    const x0 = 9, y0 = 56, x1 = 41 + jit * 0.7, y1 = 27 + jit;
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
    const P = (u, v) => [x0 + ux * u + nx * v, y0 + uy * u + ny * v];
    const width = (u) => 2.2 + u / L * 2 + Math.pow(Math.max(0, (u - L * 0.7) / (L * 0.3)), 2.2) * 6.5;
    const top = [], bot = [];
    for (let k = 0; k <= 24; k++) {
      const u = L * k / 24;
      top.push(P(u, -width(u))); bot.push(P(u, width(u)));
    }
    fill(top.concat(bot.reverse()), plas, (x, y) => {
      const u = (x - x0) * ux + (y - y0) * uy, v = (x - x0) * nx + (y - y0) * ny;
      const q = Math.max(-1, Math.min(1, v / width(u)));
      return 0.62 - q * 0.26 + Math.sqrt(1 - q * q) * 0.14;
    });
    done();
    const band = (u, col, wd, inset) => {
      const a = P(u, -width(u) + inset), b = P(u, width(u) - inset);
      stroke(a[0], a[1], b[0], b[1], col, wd, true);
    };
    for (const u of [9, 24]) { band(u, dk, 2, 0.2); band(u + 0.9, pale, 1, 0.4); band(u - 0.8, md, 1, 0.4); }
    for (let k = 3; k < 40; k++) {
      const u = L * k / 42, a = P(u, -width(u) * 0.45), b = P(u + 1, -width(u + 1) * 0.45);
      stroke(a[0], a[1], b[0], b[1], k % 17 < 12 ? WHITE : pale, k % 17 < 9 ? 2 : 1, true);
    }
    const rimW = width(L), c = P(L, 0);
    const ring = (rw, depth) => {
      const p = [];
      for (let k = 0; k < 32; k++) {
        const a = k * Math.PI / 16;
        p.push([c[0] + nx * Math.cos(a) * rw + ux * Math.sin(a) * depth, c[1] + ny * Math.cos(a) * rw + uy * Math.sin(a) * depth]);
      }
      return p;
    };
    poly(ring(rimW, 3.8), plas, 0.72); done(dk);
    poly(ring(rimW - 1.9, 2.4), inner, 0.5); done(dk);
    poly(ring((rimW - 1.9) * 0.45, 1), inner, 0.12); done(false);
    for (let k = 0; k < 10; k++) {
      const a = 3.5 + k * 0.1;
      dot(c[0] + nx * Math.cos(a) * (rimW - 0.9) + ux * Math.sin(a) * 3, c[1] + ny * Math.cos(a) * (rimW - 0.9) + uy * Math.sin(a) * 3, WHITE, 2, true);
    }
    const a = P(-1, 0), b = P(3.4, 0), d = P(-2.2, 0);
    seg(a[0], a[1], b[0], b[1], 2.7, 2.7, grip, 0.66); done();
    seg(d[0], d[1], a[0], a[1], 3.4, 3.4, grip, 0.48); done();
    band(1.2, dk, 1, 0.3); band(2.4, dk, 1, 0.3);
    const m = P(-0.6, -1.6); dot(m[0], m[1], WHITE, 2);
    const dir = Math.atan2(uy, ux);
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      const r = 7 + q * 17;
      const span = 0.85 - q * 0.25;
      for (let i = -60; i <= 60; i++) {
        const ang = dir + i / 60 * span, edge = Math.abs(i) > 48;
        const x = c[0] + Math.cos(ang) * r, y = c[1] + Math.sin(ang) * r;
        glint(x, y, q < 0.4 ? o2 : q < 0.75 ? o3 : y3, edge ? 1 : q < 0.4 ? 3 : 2);
        if (q < 0.65 && !edge) glint(x - Math.cos(ang) * 0.9, y - Math.sin(ang) * 0.9, q < 0.3 ? o1 : o2, 1);
        if (!edge) glint(x + Math.cos(ang) * 0.7, y + Math.sin(ang) * 0.7, q < 0.5 ? y3 : pale, 1);
      }
    }
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k * 0.5) % 1;
      const x = 14 + k * 30 + Math.sin(q * 7) * 2, y = k ? 58 - q * 10 : 34 - q * 20;
      ell(x, y + 0.4, 1.3, 1, mat1); done(n2);
      gline(x + 1.1, y, x + 1.1, y - 4.4, n1, 2);
      gline(x + 1.1, y - 4.4, x + 2.8, y - 3, n3, 2);
      gline(x + 2.8, y - 3, x + 2.6, y - 1.8, n3, 1);
    }
  }
  const mat1 = mat(C.purple);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return vuvuzela_hi;
},
function(){
const expressive_brows_hi = (() => {
  // 表情ゆたかな眉毛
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
  const skin = mat(C.skin, "soft", 0.07);
  const hair = mat(["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445"], "woodv", 0.2);
  const brow = mat(["#1a0a08", "#3a1a10", "#5a2c18", "#8a4a24"], "brush", 0.16);
  const eyeW = mat(C.white), iris = mat(["#140a10", "#251728", "#5a3428", "#8a5a3a"]);
  const lip = mat(C.pink, "soft", 0.1), dark = mat(["#3c0715", "#6e0f1e", "#a3162a"]);
  const veinM = mat(C.red), drop = mat(C.blue);
  const blush = hex("#ffa8a0"), sh = hex("#b9805f"), sh2 = hex("#e3a67c"), hi = hex("#fff6ea"), k0 = hex("#251728"), hairL = hex("#c98445"), tongue = hex("#f0668a"), tooth = hex("#ffffff"), dk = hex("#3c0715");
  const poses = [
    { in: 24, out: 25, mid: 20, gap: 5 },
    { in: 32, out: 21, mid: 26, gap: 2 },
    { in: 22, out: 31, mid: 25, gap: 4 }
  ];
  const head = bake(() => {
    ell(10.5, 39, 3.6, 5.2, skin, 0.55); done();
    ell(57.5, 39, 3.6, 5.2, skin, 0.45); done();
    ell(34, 37, 24, 24, skin, 0.68, 0.45); done();
    for (const d of [-1, 1]) {
      for (let k = 0; k <= 10; k++) {
        const a = -1.2 + k * 0.24;
        dot(34 + d * (23.6 + Math.cos(a) * 1.8), 39 + Math.sin(a) * 3, sh, 1, true);
      }
    }
    poly([[11, 31], [11.8, 24], [13, 19], [17, 15], [22, 12], [28, 10.4], [34, 10], [41, 10.6], [48, 13], [52.6, 16], [55, 20], [56.8, 25], [57, 31], [54, 23], [51, 17], [47, 14.6], [42, 13], [38, 14], [34, 13], [29, 14], [24, 13], [20, 15], [17, 17], [13.6, 23]], hair, 0.55);
    done();
    for (let k = 0; k < 24; k++) {
      const a = 3.5 + k * 0.102;
      stroke(34 + Math.cos(a) * 23, 35 + Math.sin(a) * 24, 34 + Math.cos(a + 0.09) * 21.4, 35 + Math.sin(a + 0.09) * 22.4, hairL, 1, true);
    }
    for (let k = 0; k < 9; k++) dot(27 + k * 1.6, 17 + Math.abs(k - 4) * 0.25, hi, 1, true);
  });

  function scene(f, t, ph) {
    const g2 = (f + 4) % 48;
    const i = Math.floor(g2 / 16), u = ease((g2 % 16) / 4);
    const a = poses[(i + 2) % 3], b = poses[i];
    const m = (k) => a[k] + (b[k] - a[k]) * u;
    const bounce = g2 % 16 < 4 ? 0 : Math.round(Math.sin(f * Math.PI / 4) * 0.6);
    const inY = m("in"), outY = m("out"), midY = m("mid"), gap = m("gap");
    stamp(head);
    const blink = g2 % 16 === 10;
    for (const d of [-1, 1]) {
      const ex = 34 + d * 11;
      if (blink) {
        for (let x = -3.2; x <= 3.2; x += 0.3) dot(ex + x, 41.2 + (1 - x * x / 10) * 0.8, k0, 2);
      } else {
        const big = i === 0 ? u : 0;
        ell(ex, 41, 3.6 + big, 3.8 + big, eyeW, 0.82, 0.4); done(hex("#73391f"));
        const px = ex - d * (i === 1 ? 1 : 0), py = 41 + (i === 2 ? 1 : 0);
        ell(px, py, 2.2, 2.7, iris, 0.35, 0.5); done(k0);
        disc(px, py + 0.2, 1.1, k0);
        disc(px - 0.8, py - 1, 0.7, WHITE);
        dot(px + 0.9, py + 1.3, WHITE, 1);
        for (let x = -3.4 - big; x <= 3.4 + big; x += 0.3) {
          const q = x / (3.9 + big);
          dot(ex + x, 41 - (3.9 + big) * Math.sqrt(1 - q * q), k0, 2);
        }
      }
      halo(34 + d * 16, 48, 0.6, 4, blush, true);
      for (let k = -1; k <= 1; k++) stroke(34 + d * 16 + k * 1.8, 47.4, 34 + d * 16 + k * 1.8 - 0.8, 49, tongue, 1, true);
    }
    stroke(32.8, 46, 35, 47.2, sh, 1); stroke(33.2, 47.5, 34.4, 47.5, sh, 1);
    dot(33, 45, hi, 2);
    if (i === 0) {
      const ry = 3 * u + 1.5;
      ell(34, 53.2, 3.6, ry, dark, 0.3); done(dk);
      ell(34, 53.6 + ry * 0.45, 2.4, ry * 0.4, lip, 0.55); done(false);
      stroke(32.4, 53.4 - ry * 0.8, 35.6, 53.4 - ry * 0.8, tooth, 2, true);
    } else if (i === 1) {
      poly([[27.6, 54.4], [30.6, 50.6], [37.4, 50.6], [40.4, 54.4], [37, 52.8], [31, 52.8]], dark, 0.4); done(dk);
      stroke(31, 51.6, 37, 51.6, tooth, 2, true);
      stroke(34, 51, 34, 52.4, sh2, 1, true);
    } else {
      for (let x = 27.6; x <= 40.4; x += 0.3) {
        const y = 52.4 + Math.sin(x * 0.9) * 1.2;
        dot(x, y, dk, 2); dot(x, y + 0.9, tongue, 1);
      }
    }
    for (const d of [-1, 1]) {
      const X = (v) => 34 + d * v;
      const iy = inY + bounce, oy = outY + bounce, my = midY + bounce;
      seg(X(gap), iy + 1, X(gap + 7), my + 1, 2.8, 3.1, brow, 0.55);
      seg(X(gap + 7), my + 1, X(gap + 18), oy + 1, 3.1, 1.2, brow, 0.55);
      done();
      for (let k = 0; k < 18; k++) {
        const v = k + 0.3;
        const y = v < 7 ? iy + (my - iy) * v / 7 : my + (oy - my) * (v - 7) / 11;
        stroke(X(gap + v), y + 2 - (k % 3) * 0.5, X(gap + v + 1.6), y - 0.8 + (k % 3) * 0.4, k % 4 === 0 ? mats[brow].r[20] : mats[brow].r[8], 1, true);
      }
    }
    if (i === 1 && u > 0.6) {
      const x = 56, y = 12;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        seg(x + d[0] * 1.4, y + d[1] * 1.4, x + d[0] * 4.4, y + d[1] * 1.4, 0.8, 0.6, veinM, 0.65);
        seg(x + d[0] * 1.4, y + d[1] * 1.4, x + d[0] * 1.4, y + d[1] * 4.4, 0.8, 0.6, veinM, 0.65);
        done();
      }
    }
    const k = (f % 16) / 16;
    if (k < 0.85) {
      for (const d of [-1, 1]) {
        const x = 34 + d * (20 + k * 8), y = 20 - Math.sin(k * 3.14) * 9 + k * 8;
        poly([[x, y - 3.4], [x + 1, y - 1.4], [x + 2.2, y + 0.2], [x + 1.8, y + 1.8], [x, y + 2.6], [x - 1.8, y + 1.8], [x - 2.2, y + 0.2], [x - 1, y - 1.4]], drop, 0.66);
        done(hex("#2767b8"));
        disc(x - 0.7, y + 0.2, 0.55, WHITE);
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
return expressive_brows_hi;
},
function(){
const hide_and_seek_hi = (() => {
  // 木陰のかくれんぼ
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
  const grass = mat(C.green, "grain", 0.2);
  const bark = mat(C.wood, "woodv", 0.22);
  const knot = mat(C.wood, "stone", 0.1);
  const leaves = mat(C.green, "stone", 0.14);
  const skin = mat(C.skin, "soft", 0.05);
  const hairB = mat(C.wood, "brush", 0.2);
  const hairK = mat(C.night, "brush", 0.2);
  const shoe = mat(C.red), jeans = mat(C.blue, "cloth", 0.09);
  const shirt = mat(C.gold, "cloth", 0.07), band = mat(C.orange, "cloth", 0.08);
  const gold = mat(C.gold);
  const red = mat(C.red), lace = hex("#ffffff");
  const sh = hex("#b9805f"), k0 = hex("#251728"), blush = hex("#ff9a9a"), barkD = hex("#2c120c"), barkL = hex("#eab373"), leafL = hex("#c4ec7a"), leafM = hex("#7fcb52"), leafD = hex("#14503a"), mouth = hex("#a3162a"), blue = hex("#2767b8"), blueL = hex("#83cdf5");
  const ground = bake(() => {
    ell(33, 58, 26.5, 4.2, grass, 0.56, 0.5); done();
    for (let k = 0; k < 90; k++) {
      const a = hash(k, 1) * 6.28, r = Math.sqrt(hash(k, 2));
      const x = 33 + Math.cos(a) * r * 24, y = 58 + Math.sin(a) * r * 3;
      stroke(x, y, x + hash(k, 3) - 0.5, y - 1.2, k % 3 ? leafM : leafD, 1);
    }
  });

  function scene(f, t, ph) {
    const counting = f < 26;
    const look = f < 28 ? 0 : f < 36 ? -1 : f < 44 ? 1 : 0;
    const peek = Math.sin(ph * 3);
    stamp(ground);
    const hxp = 55 + peek;
    ell(hxp, 28, 6.6, 7.2, skin, 0.62); done();
    ell(hxp - 1, 22.5, 7.6, 4.4, hairB, 0.58); done();
    poly([[hxp + 1, 19.5], [hxp + 3.4, 16.4], [hxp + 5.4, 14.8], [hxp + 4.6, 18], [hxp + 4, 21]], hairB, 0.55); done();
    stroke(hxp - 6, 22, hxp + 3, 19.4, mats[hairB].r[20], 1, true);
    disc(hxp + 3.2, 28, 1.35, k0); disc(hxp + 2.8, 27.4, 0.5, WHITE);
    stroke(hxp + 1.6, 25.6, hxp + 4.6, 25.2, k0, 1, true);
    halo(hxp + 4.4, 31.6, 0.3, 2.2, blush, true);
    const trunk = [[37, 14], [53, 14], [52.4, 30], [52, 42], [53.4, 49], [55.4, 54], [59.4, 59.2], [54, 57.4], [50, 58.4], [45.4, 61], [42.6, 57], [39, 57.6], [33, 59.2], [37, 52], [38, 46], [38, 40], [37.6, 26]];
    cylp(trunk, bark, 36, 54, 0.82); done();
    for (let k = 0; k < 26; k++) {
      const x = 39 + hash(k, 5) * 12, y = 18 + hash(k, 6) * 34, l = 2 + hash(k, 7) * 4;
      stroke(x, y, x + hash(k, 8) - 0.5, y + l, barkD, 1, true);
      stroke(x + 0.45, y, x + hash(k, 8), y + l, barkL, 1, true);
    }
    ell(46, 36, 2.4, 3.2, knot, 0.2); done(barkD);
    for (let k = 0; k < 20; k++) dot(46 + Math.cos(k * 0.314) * 3.2, 36 + Math.sin(k * 0.314) * 4.2, barkL, 1, true);
    const s = Math.sin(ph) * 0.8;
    for (const c of [[31, 14, 8], [54, 13, 6.4], [41, 13, 9], [51, 13, 8], [46, 17, 8]]) {
      const x = c[0] + s, y = c[1], r = c[2];
      ell(x, y, r, r * 0.75, leaves, 0.54);
      for (let j = 0; j < 11; j++) {
        const a = j * 0.571;
        ell(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.64, r * 0.24, r * 0.2, leaves, 0.52);
      }
      done(null, s * Z, 0);
    }
    for (let k = 0; k < 80; k++) {
      const x = 26 + hash(k, 1) * 34 + s, y = 6.6 + hash(k, 2) * 14;
      const c = y < 12 ? (k % 3 ? leafM : leafL) : (k % 3 ? leafM : leafD);
      dot(x, y, c, 2, true); dot(x + 0.8, y - 0.4, c, 1, true);
    }
    for (const p of [[53, 0], [58, 1]]) {
      const x = p[0], up = p[1] && f % 24 < 6 ? 1 : 0;
      cylr(x - 2, 50, 3.4, 6, jeans, 0.9); done();
      ell(x - 0.4, 56 - up, 4, 2.9, shoe, 0.6); done();
      stroke(x - 3.4, 58.2 - up, x + 2.6, 58.2 - up, lace, 2, true);
      stroke(x - 1.8, 54.4 - up, x + 0.8, 54.8 - up, lace, 1, true);
      dot(x - 2.2, 55.2 - up, WHITE, 2);
    }
    const hop = !counting && f % 8 < 4 ? 1 : 0;
    cylr(13, 49, 4.2, 9, jeans, 0.88); done();
    cylr(19.8, 49, 4.2, 9, jeans, 0.8); done();
    ell(14.5, 58, 3.7, 2.3, hairB, 0.55); done();
    ell(22.5, 58, 3.7, 2.3, hairB, 0.5); done();
    poly([[13, 38 - hop], [24, 38 - hop], [25.6, 45], [27, 51], [10, 51], [11.4, 45]], shirt, 0.6); done(null, 0, -hop * Z);
    cylr(11.6, 46, 14, 2.2, band, 0.85); done(false);
    stroke(14, 50, 23, 50, hex("#8a5412"), 1, true);
    stroke(18.5, 39 - hop, 18.5, 45.6, hex("#cf8d1e"), 1, true);
    const hx = 18 + look, hy = 30 - hop + (counting ? 2 : 0);
    ell(hx, hy, 9.6, 9.1, skin, 0.65, 0.45); done(null, hx * Z, hy * Z);
    poly([[hx - 10, hy - 0.6], [hx - 9.4, hy - 5], [hx - 7, hy - 8.8], [hx - 3, hy - 10.8], [hx + 1, hy - 11.2], [hx + 6, hy - 9.6], [hx + 9, hy - 6], [hx + 10, hy + 0.4], [hx + 7.6, hy - 2.6], [hx + 6, hy - 4], [hx + 4, hy - 2.6], [hx + 2, hy - 4], [hx - 1, hy - 3], [hx - 3, hy - 5], [hx - 5, hy - 2.6], [hx - 7.4, hy - 3]], hairK, 0.55);
    done(null, hx * Z, hy * Z);
    for (let k = 0; k < 9; k++) dot(hx - 5.4 + k * 1.1, hy - 8 + Math.abs(k - 3) * 0.28, hex("#a5a8d0"), 1, true);
    if (counting) {
      seg(11, 43, 14, hy + 3, 2.1, 2.1, shirt, 0.7); done();
      seg(26, 43, 23, hy + 3, 2.1, 2.1, band, 0.6); done();
      for (const d of [-1, 1]) {
        ell(hx + d * 4.5, hy + 1, 3.9, 4.1, skin, 0.66); done(hex("#7d4632"));
        for (let k = -1; k <= 1; k++) stroke(hx + d * 4.5 + k * 1.7, hy - 2.4, hx + d * 4.5 + k * 1.7, hy + 0.6, sh, 1, true);
        stroke(hx + d * 3, hy + 3.4, hx + d * 6, hy + 2.8, sh, 1, true);
      }
      stroke(hx - 1.2, hy + 6.2, hx + 1.2, hy + 6.2, mouth, 2);
      const n = Math.floor(f / 8) + 1;
      for (let k = 0; k < n && k < 3; k++) {
        const x = 9 + k * 8, y = 13 - (f % 8 < 3 && k === n - 1 ? 2 : 0);
        ell(x + 1, y, 2.7, 2.7, gold, 0.64, 0.8); done();
        disc(x + 0.1, y - 0.9, 0.7, WHITE);
        if (f % 8 < 3 && k === n - 1) for (let j = 0; j < 8; j++) glint(x + 1 + Math.cos(j * 0.785) * 4.2, y + Math.sin(j * 0.785) * 4.2, hex("#ffc22f"), 2);
      }
    } else {
      seg(12, 41 - hop, 8, 46, 2.1, 2, shirt, 0.7); done();
      seg(25, 41 - hop, 29, 46, 2.1, 2, band, 0.6); done();
      ell(8, 47, 2.3, 2.3, skin, 0.65); done();
      ell(29, 47, 2.3, 2.3, skin, 0.55); done();
      for (const d of [-1, 1]) {
        const ex = hx + d * 4 + look * 2;
        ell(ex, hy + 1, 1.9, 2.4, hairK, 0.2); done(false);
        disc(ex - 0.6, hy + 0.1, 0.65, WHITE); dot(ex + 0.5, hy + 2.1, hex("#a5a8d0"), 1);
        stroke(ex - 1.8, hy - 2.6, ex + 1.8, hy - 2.8, k0, 1);
        halo(hx + d * 6 + look, hy + 4.4, 0.3, 2, blush, true);
      }
      ell(hx + look * 2, hy + 5.4, 1.6, 1.5, red, 0.3); done(hex("#3c0715"));
      if (f < 34) {
        poly([[16.4, 6.4], [20.6, 6.4], [19.6, 13.6], [17.4, 13.6]], red, 0.62); done();
        ell(18.5, 16.6, 1.6, 1.6, red, 0.62); done();
      } else {
        const q = [[15, 9], [17, 7], [21, 7], [22, 10], [19, 12.4], [19, 13.6]];
        for (let k = 0; k + 1 < q.length; k++) seg(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], 1.2, 1.2, jeans, 0.62);
        done();
        ell(19, 17, 1.4, 1.4, jeans, 0.66); done();
        dot(16.6, 7.2, blueL, 2);
        dot(18.6, 16.4, blue, 1);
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
return hide_and_seek_hi;
},
function(){
const ladder_shelf_hi = (() => {
  // はしご型の飾り棚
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
  const rail = mat(C.wood, "woodv", 0.14), plank = mat(C.wood, "wood", 0.17);
  const terra = mat(C.orange, "stone", 0.08);
  const leafA = mat(C.green, "soft", 0.1), leafB = mat(["#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a", "#e8fbb0"], "soft", 0.1);
  const glass = mat(C.blue), cork = mat(C.wood, "stone", 0.2);
  const bRed = mat(C.red, "cloth", 0.05), bGreen = mat(C.green, "cloth", 0.05), bBlue = mat(C.blue, "cloth", 0.05), bGold = mat(C.gold, "cloth", 0.05), bPur = mat(C.purple, "cloth", 0.06);
  const pages = mat(C.straw, "wood", 0.12);
  const china = mat(C.white), band = mat(C.blue);
  const dk = hex("#4a2418"), lt = hex("#eab373"), gold = hex("#ffe25a"), cream = hex("#f6ecca"), vein = hex("#14503a"), stem = hex("#1f7a43"), stemL = hex("#3fa64b"), soil = hex("#2c120c"), shineW = hex("#ffffff"), sh = hex("#73739e"), liq = hex("#663089"), rim = hex("#ffc163");
  const lx = (y) => 18 - (y - 8) / 51 * 8;
  const rx = (y) => 49 + (y - 8) / 51 * 8;
  function leaflet(x, y, r, a, m) {
    const c = Math.cos(a), s = Math.sin(a);
    poly([[x - c * r, y - s * r], [x - c * r * 0.3 - s * r * 0.68, y - s * r * 0.3 + c * r * 0.68], [x + c * r * 0.6 - s * r * 0.45, y + s * r * 0.6 + c * r * 0.45], [x + c * r * 1.15, y + s * r * 1.15], [x + c * r * 0.6 + s * r * 0.45, y + s * r * 0.6 - c * r * 0.45], [x - c * r * 0.3 + s * r * 0.68, y - s * r * 0.3 - c * r * 0.68]], m, 0.56);
    done();
    stroke(x - c * r * 0.8, y - s * r * 0.8, x + c * r * 0.7, y + s * r * 0.7, vein, 1, true);
  }
  const bg = bake(() => {
    seg(lx(8), 8, lx(59), 59, 2, 2.3, rail, 0.66); done();
    seg(rx(8), 8, rx(59), 59, 2, 2.3, rail, 0.52); done();
    for (const y of [22, 38, 54]) {
      const a = lx(y) - 3, b = rx(y) + 3;
      rect(a, y, b - a + 1, 2, plank, 0.78); done(false);
      cylr(a, y + 1.8, b - a + 1, 2.4, plank, 0.6); done();
      stroke(a, y + 0.2, b + 0.8, y + 0.2, lt, 1, true);
      for (const x of [lx(y), rx(y)]) { disc(x, y + 2.9, 0.8, dk); dot(x - 0.3, y + 2.6, lt, 1); }
    }
    poly([[35.4, 14.6], [44.6, 14.6], [43, 21.6], [37, 21.6]], terra, 0.62); done();
    cylr(34, 13, 12.6, 2.4, terra, 0.95); done();
    stroke(36, 17.4, 44, 17.4, rim, 1, true);
    for (const p of [[36.4, 10.6, 3.2, -2.6, leafA], [43.4, 9.6, 3.6, -0.5, leafA], [39.6, 8.4, 3.4, -1.7, leafB], [37.6, 12, 2.4, 3, leafB], [43, 12.4, 2.4, 0.2, leafB]]) leaflet(p[0], p[1], p[2], p[3], p[4]);
    rbox(22, 14.8, 7.2, 7.4, 1.6, glass, 0.72); done(hex("#1d3a7a"));
    rect(24, 12.2, 3.2, 3, glass, 0.8); done(hex("#1d3a7a"));
    cylr(23.4, 10.6, 4.4, 2.2, cork, 0.85); done();
    stroke(23.4, 16.6, 23.4, 20.6, shineW, 2, true); dot(27.6, 20.4, shineW, 1, true);
    stroke(22.8, 18, 28.4, 18, hex("#d4f3ff"), 1, true);
    const books = [[16, 26, 4, bRed], [20, 28, 4, bGreen], [24, 25, 5, bBlue], [29, 29, 3, bGold]];
    for (const bk of books) {
      const x = bk[0], y = bk[1], w = bk[2];
      cylr(x, y, w, 38 - y, bk[3], 0.88); done();
      stroke(x + 0.3, y + 1.6, x + w - 0.5, y + 1.6, gold, 1, true);
      stroke(x + 0.3, y + 2.6, x + w - 0.5, y + 2.6, gold, 1, true);
      stroke(x + 0.3, 34.6, x + w - 0.5, 34.6, cream, 2, true);
      for (let k = 30; k < 33; k += 0.9) dot(x + w / 2, k, cream, 1, true);
    }
    seg(35, 36, 40, 28.6, 2.1, 2.1, bPur, 0.6); done();
    stroke(35.8, 34.8, 37, 33, cream, 2, true); stroke(38.6, 30.6, 39.4, 29.4, gold, 1, true);
    ell(47, 33, 4.6, 4.8, china, 0.64, 0.8); done();
    cylr(45, 26.8, 4.2, 2.6, china, 0.9); done();
    for (let x = 43; x <= 51; x += 0.4) dot(x, 33.4 + (1 - (x - 47) * (x - 47) / 16) * 0.8, hex("#3f9ce0"), 2, true);
    for (let x = 43.6; x <= 50.4; x += 1.7) dot(x, 35.6, hex("#2767b8"), 2, true);
    disc(45.2, 31.2, 0.8, shineW);
    rbox(14, 50, 16, 4.2, 0.8, bRed, 0.64); done();
    rect(16.4, 51.4, 13, 1.6, pages, 0.8); done(false);
    rbox(16, 45.8, 13, 4.2, 0.8, bGreen, 0.66); done();
    rect(18.4, 47.2, 10, 1.6, pages, 0.8); done(false);
    stroke(15, 50.8, 15, 53.2, gold, 1, true); stroke(17, 46.6, 17, 49.2, gold, 1, true);
    ell(22, 43, 3.1, 3.1, bPur, 0.64, 0.8); done();
    cylr(20.8, 38.8, 2.6, 1.8, cork, 0.85); done();
    stroke(19.6, 43.4, 24.4, 43.4, liq, 1, true); disc(20.8, 41.8, 0.6, shineW);
    poly([[38, 45], [50, 45], [48, 53.6], [40, 53.6]], china, 0.66); done();
    cylr(38.8, 48, 10.6, 2.4, band, 0.85); done(false);
    stroke(39.4, 45.8, 48.8, 45.8, sh, 1, true);
    for (const p of [[39.6, 43, 3, -2.7, leafA], [48.6, 42.8, 3, -0.4, leafA], [42.2, 41.4, 3.2, -2, leafB], [46, 41, 3.2, -1.2, leafB], [44, 43.6, 2.6, -1.6, leafA]]) leaflet(p[0], p[1], p[2], p[3], p[4]);
  });

  function scene(f, t, ph) {
    stamp(bg);
    function vine(x, y, len, amp, off) {
      const pos = (k) => x + Math.sin(k * 0.28 + off) * 1.5 + Math.sin(ph * 2 - k * 0.15 + off) * amp * k / len;
      for (let k = 0; k < len; k++) {
        stroke(pos(k), y + k, pos(k + 1), y + k + 1, stem, 2);
        stroke(pos(k) + 0.5, y + k, pos(k + 1) + 0.5, y + k + 1, stemL, 1);
      }
      for (let k = 3; k <= len; k += 5) {
        const d = (k % 10 === 3) ? -1 : 1;
        const flap = Math.sin(ph * 4 + k + off) * 0.8;
        leaflet(pos(k) + d * 3, y + k + flap, 2.5, d > 0 ? 0.35 : 2.8, k % 2 ? leafB : leafA);
      }
    }
    vine(46, 14, 22, 3, 0);
    vine(34, 14, 14, 2, 2);
    vine(50, 46, 12, 2, 4);
    if (f % 24 < 8) spark(23.4, 16, f % 24 < 4 ? 2.4 : 1.4, hex("#d4f3ff"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return ladder_shelf_hi;
},
function(){
const kompot_hi = (() => {
  // 果実ごと煮たコンポート水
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
  const handle = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff"]);
  const glass = mat(["#83cdf5", "#bfe4fa", "#d4f3ff", "#e8f8ff", "#ffffff"]);
  const juice = mat(["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"], "soft", 0.09);
  const plum = mat(C.purple, "soft", 0.1), apricot = mat(C.orange, "soft", 0.09);
  const ink = hex("#1d3a7a"), surfC = hex("#ffb0bd"), surfD = hex("#ff7a62"), mid = hex("#83cdf5"), pale = hex("#d4f3ff"), jA = hex("#d02432"), jB = hex("#a3162a"), jC = hex("#f0668a"), fr = hex("#6e0f1e");

  function scene(f, t, ph) {
    const a = -0.62 - 0.07 * Math.sin(ph);
    const cs = Math.cos(a), sn = Math.sin(a);
    const R = (u, v) => [42 + u * cs - v * sn, 27 + u * sn + v * cs];
    const lineR = (u0, v0, u1, v1, c, w) => { const p = R(u0, v0), q = R(u1, v1); stroke(p[0], p[1], q[0], q[1], c, w, true); };
    const hp = [R(9, -13), R(17, -11.4), R(19.4, -8), R(19.4, 4), R(17, 8.6), R(9, 12)];
    for (let k = 0; k + 1 < hp.length; k++) seg(hp[k][0], hp[k][1], hp[k + 1][0], hp[k + 1][1], 2.2, 2.2, handle, 0.66);
    done(ink);
    lineR(19, -8, 19, 3, pale, 1);
    const body = [R(-15, -18), R(-9, -16), R(9, -16), R(11, -10), R(12, -4), R(13, 10), R(11.4, 14.4), R(8, 17), R(-8, 17), R(-11.4, 14.6), R(-13, 10), R(-11, -4), R(-10, -13)];
    poly(body, glass, 0.7); done(ink);
    const surf = (x) => 23 + Math.sin(x * 0.45 + ph * 4) * 0.8;
    fill(body, (x, y) => y < surf(x) ? 0 : juice, (x, y) => {
      const v = (x - 42) * cs + (y - 27) * sn, u = -(x - 42) * sn + (y - 27) * cs;
      return 0.62 - v * 0.022 - u * 0.006;
    });
    done(false, 0, 0, 0.7);
    for (let x = 24; x < 60; x += 0.4) {
      const y = surf(x);
      const u = (x - 42) * cs + (y - 27) * sn;
      if (u < -12 || u > 13) continue;
      dot(x, y + 0.3, surfC, 2, true); dot(x, y + 1.1, surfD, 1, true);
    }
    const fruit = [[38, 34, 4.6, plum, 0], [48, 30, 4.3, apricot, 2], [45, 39, 4.1, apricot, 4], [36, 26, 3.6, plum, 1]];
    for (const p of fruit) {
      const x = p[0], y = p[1] + Math.sin(ph * 2 + p[4]) * 2.2, r = p[2];
      ell(x, y, r, r, p[3], 0.6, 0.8); done(fr);
      for (let k = 0; k <= 10; k++) {
        const q = k / 10;
        dot(x - Math.sin(q * 3.1) * 1.2, y - r + 0.8 + q * r, mats[p[3]].r[5], 1, true);
      }
      disc(x - r * 0.45, y - r * 0.4, 0.7, WHITE);
      stroke(x, y - r + 0.2, x + 1.2, y - r - 1, hex("#73391f"), 1);
      for (let k = 0; k < 7; k++) dot(x - r * 0.6 + hash(k, p[4]) * r * 1.2, y + hash(p[4], k) * r * 0.6, mats[p[3]].r[19], 1, true);
    }
    lineR(-7.6, -12, -9.6, 8, WHITE, 2);
    lineR(-5.6, -12, -6.6, -4, pale, 1);
    lineR(9.6, -2, 10.4, 10, surfC, 1);
    lineR(-7, 15, 7, 15, surfD, 1);
    const r0 = R(-15, -18), r1 = R(9, -16);
    seg(r0[0], r0[1], r1[0], r1[1], 1.5, 1.5, glass, 0.82); done(ink);
    const lip = R(-15, -17);
    const gx = 17, sy = 49 - 3 * (0.5 - 0.5 * Math.cos(ph));
    poly([[8, 38], [27, 38], [25.6, 48], [24, 59], [11, 59], [9.4, 48]], glass, 0.72); done(ink);
    poly([[9.6, sy], [25.6, sy], [23.4, 57], [11.6, 57]], juice, 0.62); done(false);
    for (let x = 10; x < 25.6; x += 0.4) {
      const y = sy + Math.sin(x * 0.8 + ph * 6) * 0.35;
      dot(x, y, surfC, 2, true); dot(x, y + 0.9, surfD, 1, true);
    }
    cylr(10, 57.6, 16, 3.4, handle, 1.0); done(ink);
    ell(17 + Math.sin(ph) * 2, sy + 5, 3.1, 3.1, plum, 0.58, 0.8); done(fr);
    disc(15.8 + Math.sin(ph) * 2, sy + 3.8, 0.6, WHITE);
    const ex = gx + 1, ey = sy;
    for (let k = 0; k <= 70; k++) {
      const u = k / 70;
      const x = lip[0] + (ex - lip[0]) * u, y = lip[1] + (ey - lip[1]) * u * u;
      const w = Math.sin(k * 0.4 - ph * 8);
      dot(x - 0.8, y, w > 0 ? jC : jA, 2); dot(x, y, w > 0.5 ? surfC : jA, 2); dot(x + 0.8, y, jB, 2);
      dot(x + 1.3, y, fr, 1);
    }
    for (let k = 0; k < 6; k++) {
      const u = (t * 4 + k / 6) % 1;
      const d = k % 2 ? 1 : -1;
      glint(ex + d * (2 + u * 6 + k * 0.3), ey - Math.sin(u * 3.14) * (4 + k % 3), u < 0.5 ? jC : surfC, u < 0.5 ? 3 : 2);
    }
    stroke(10.4, 40, 12.6, 55, WHITE, 2, true);
    stroke(24.4, 41, 22.8, 52, mid, 1, true);
    if (f % 24 < 12) spark(11.4, 43, f % 24 < 6 ? 2.2 : 1.4, pale);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return kompot_hi;
},
function(){
const rag_doll_hi = (() => {
  // 手縫いの布人形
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
  const yarn = mat(C.red, "grain", 0.09), yarnD = mat(["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c"], "brush", 0.15);
  const tie = mat(C.gold, "cloth", 0.05);
  const cloth = mat(["#a86848", "#e3a67c", "#ffcc9e", "#ffe0bc", "#ffefd8", "#fff8ea"], "cloth", 0.035);
  const dress = mat(C.blue, "cloth", 0.08), dressL = mat(["#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff"], "cloth", 0.08);
  const patch = mat(C.gold, "cloth", 0.13), collar = mat(C.white, "cloth", 0.06);
  const stripe = mat(C.pink, "cloth", 0.07), stripeW = mat(C.straw, "cloth", 0.07);
  const shoe = mat(C.wood, "stone", 0.09);
  const bk = mat(C.night), bb = mat(C.blue);
  const thread = hex("#73391f"), stitch = hex("#f6ecca"), mouth = hex("#a3162a"), blush = hex("#ff8a9a"), dotC = hex("#d4f3ff"), pink = hex("#ffb0bd"), gold = hex("#ffe25a"), yd = hex("#6e0f1e"), yl = hex("#ff7a62"), px = hex("#8a5412");

  function scene(f, t, ph) {
    const tilt = 0.17 * Math.sin(ph);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [34 + x * cs - (y - 36) * sn, 36 + x * sn + (y - 36) * cs];
    const RP = (list) => list.map((p) => R(p[0], p[1]));
    const E = (x, y, rx, ry, m, base) => { const p = R(x, y); ell(p[0], p[1], rx, ry, m, base); };
    const L = (a, b, c, d, col, w) => { const p = R(a, b), q = R(c, d); stroke(p[0], p[1], q[0], q[1], col, w, true); };
    const D = (x, y, col, w) => { const p = R(x, y); dot(p[0], p[1], col, w, true); };
    for (const d of [-1, 1]) {
      const swing = Math.sin(ph * 2 + d) * 1.2;
      for (let k = 0; k < 4; k++) {
        const x = d * (16 + k * 1.3) + swing * k / 3, y = 23 + k * 5, r = 4.3 - k * 0.35;
        for (const s of [-1, 1]) {
          const a = R(x + s * r * 0.75, y - 2.6), b = R(x - s * r * 0.2, y + 2);
          seg(a[0], a[1], b[0], b[1], r * 0.52, r * 0.46, yarn, s * d < 0 ? 0.62 : 0.52);
          done(yd);
        }
        L(x + r * 0.55, y - 2.4, x - r * 0.1, y + 1.2, yl, 1);
        L(x - r * 0.75, y - 1.6, x - r * 0.1, y + 1.4, yd, 1);
      }
      E(d * 20 + swing, 43, 3.3, 1.9, tie, 0.65); done();
      for (let k = -2; k <= 2; k++) {
        const a = R(d * 20 + swing + k * 0.6, 44), b = R(d * 20.5 + swing + k * 1.4, 48.6 - Math.abs(k) * 0.6);
        seg(a[0], a[1], b[0], b[1], 0.9, 0.6, yarn, 0.6);
      }
      done(yd);
    }
    for (const d of [-1, 1]) {
      const flap = Math.max(0, Math.sin(ph * 4) * d) * 4;
      const fx = 34 + d * 18, fy = 55 - flap;
      seg(34 + d * 7, 52, fx, fy, 3.6, 3.4, (x, y, u) => Math.floor(u * 8) % 2 ? stripeW : stripe, 0.6);
      done();
      ell(fx + d * 2, fy + 1 - flap * 0.3, 4.6, 5.1, shoe, 0.55); done();
      for (let k = 0; k < 20; k++) {
        const a = k * 0.314;
        if (k % 2 === 0) dot(fx + d * 2 + Math.cos(a) * 3.4, fy + 1 - flap * 0.3 + Math.sin(a) * 3.8, stitch, 1, true);
      }
      for (const j of [-1.6, 0.8]) {
        stroke(fx + d * 2 - 1, fy + j - 1, fx + d * 2 + 1, fy + j + 1, stitch, 1, true);
        stroke(fx + d * 2 + 1, fy + j - 1, fx + d * 2 - 1, fy + j + 1, stitch, 1, true);
      }
    }
    for (const d of [-1, 1]) {
      const s = R(d * 7, 37);
      const hx = 34 + d * 19, hy = 47 + Math.sin(ph * 2 + d * 1.5) * 1.5;
      seg(s[0], s[1], hx, hy, 3.3, 2.7, dress, d < 0 ? 0.62 : 0.46); done();
      ell(hx + d, hy + 1, 3.3, 3.3, cloth, 0.66); done();
      stroke(hx + d * 0.2, hy + 2.2, hx + d * 2.2, hy + 3.4, thread, 1, true);
    }
    poly(RP([[-7, 34], [7, 34], [10.6, 43], [15, 54], [6, 56], [-6, 56], [-15, 54], [-10.6, 43]]), dress, 0.6);
    done(null, tilt * 40, 0);
    for (let k = 0; k < 16; k++) {
      const x = -10 + (k % 6) * 4 + (k > 5 ? 2 : 0), y = 41 + Math.floor(k / 6) * 5;
      D(x, y, dotC, 2); D(x + 0.8, y, dotC, 1); D(x, y + 0.8, dotC, 1);
    }
    for (const x of [-9, -3, 3, 9]) L(x * 0.5, 40, x, 54.4, mats[dress].r[6], 1);
    for (let x = -13; x <= 13; x += 1.6) D(x, 53.2 + (Math.abs(x) < 6 ? 1.4 : (15 - Math.abs(x)) * 0.14), dotC, 1);
    poly(RP([[4, 45], [11, 46], [10, 53], [3, 52]]), patch, 0.64); done(px);
    L(5, 47, 9, 51, thread, 2); L(9, 47, 5, 51, thread, 2);
    for (let k = 0; k < 5; k++) { D(4.2 + k * 1.5, 45.6 + k * 0.2, stitch, 1); D(3.6 + k * 1.5, 51.6 + k * 0.2, stitch, 1); }
    E(-4, 37, 4.6, 3.1, collar, 0.68); done();
    E(4, 37, 4.6, 3.1, collar, 0.6); done();
    E(0, 38, 1.9, 1.9, yarn, 0.6); done();
    D(-0.6, 37.4, WHITE, 2);
    E(0, 22, 15.6, 13.6, cloth, 0.68); done(null, tilt * 40, 0);
    poly(RP([[-16, 23], [-16.4, 18], [-14, 11.4], [-9, 7], [0, 5.6], [5, 6], [10, 8], [14.6, 11.6], [16.4, 17], [16, 23], [12, 17], [7, 15], [4, 18], [0, 14], [-6, 17], [-12, 17]]), yarnD, 0.58);
    done(yd, tilt * 40, 0);
    for (let k = -5; k <= 5; k++) {
      L(k * 0.6, 6.4 + Math.abs(k) * 0.2, k * 2.7, 12.6 + Math.abs(k) * 0.8, k % 2 ? yl : yd, 1);
    }
    L(0, 6, 0, 13.6, yd, 1);
    for (const d of [-1, 1]) {
      const r = d < 0 ? 3.3 : 2.9;
      E(d * 6, 23, r, r, d < 0 ? bk : bb, 0.55); done(mats[bk].ink);
      for (let k = 0; k < 18; k++) {
        const a = k * 0.349;
        D(d * 6 + Math.cos(a) * r * 0.66, 23 + Math.sin(a) * r * 0.66, a > 3.1 && a < 5.5 ? mats[bb].r[18] : mats[bk].r[9], 1);
      }
      for (const ox of [-0.85, 0.85]) D(d * 6 + ox, 23, mats[bk].r[0], 2);
      L(d * 6 - 0.9, 23, d * 6 + 0.9, 23, stitch, 1);
      D(d * 6 - r * 0.4, 23 - r * 0.45, WHITE, 2);
      const q = R(d * 10, 28);
      halo(q[0], q[1], 0.4, 3, blush, true);
    }
    D(0, 26, mats[cloth].r[6], 2);
    L(-4, 29, -1, 31, mouth, 2); L(-1, 31, 1, 31, mouth, 2); L(1, 31, 4, 29, mouth, 2);
    for (const x of [-3, 0, 3]) L(x, 29.4, x, 31.8, thread, 1);
    if (f % 24 < 8) spark(55, 15, f % 24 < 4 ? 2.6 : 1.4, pink);
    if ((f + 12) % 24 < 8) spark(12, 14, f % 24 < 16 ? 1.4 : 2.6, gold);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return rag_doll_hi;
}
]);
