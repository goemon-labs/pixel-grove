window.pixelBatch("5141-hi",[
function(){
const chapel_light_hi = (() => {
  // 光さす石の礼拝堂内　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const stone = ramp("1c1830 2e2a44 454060 5e5a7a 807c98 a8a4bc ccc8da", 18);
  const lead = hex("#1c0f22");
  const glassR = ["6e0f1e d02432 ff7a62", "8a5412 ffc63a fff7bd", "1c2a5e 3a86d8 bdeaff", "14432f 359a45 b4e86a", "3a1f5c 8a52c4 e2c4fa", "8a2e10 f47a24 ffc46a"].map(s => ramp(s, 10));
  const wax = ramp("a8927e d2bca4 fbf2e2 ffffff", 8);
  const brass = ramp("5a3008 8a5412 cf8d1e ffc63a ffe466", 8);
  const bands = ["#d02432", "#ff9c32", "#ffe466", "#6cc74e", "#6cc0f0", "#3a86d8", "#b884e6"].map(hex);
  const cx = 30;
  function blocks(lx, ly, x, y, off0) {
    const row = Math.floor(ly / 5.4), off = (row & 1) * 4.6;
    const bx = (lx + off) % 9.2, by = ly % 5.4;
    let v = 0.36 + (h2(Math.floor((lx + off) / 9.2), row) - 0.5) * 0.2 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.28 + off0;
    v += Math.max(0, 1 - Math.hypot(lx - 30, ly - 24) / 24) * 0.22;
    if (by < 0.55 || bx < 0.55) v -= 0.2; else if (by < 1.2 || bx < 1.1) v += 0.1;
    return pick(stone, v, x, y);
  }
  const room = layer(() => {
    ell(34.5, 32, 27, 26, (nx, ny, nz, lx, ly, x, y) => (ly <= 32 ? blocks(lx, ly, x, y, nx * nx + ny * ny > 0.82 ? 0.2 : 0) : 0));
    rect(8, 32, 54, 32, (lx, ly, x, y) => blocks(lx, ly, x, y, 0));
    rect(8, 49, 54, 15, (lx, ly, x, y) => {
      if (ly < 50) return pick(stone, 0.86, x, y);
      const dx = (lx - 35) / (ly - 40);
      const g = ((dx * 2.2) % 1 + 1) % 1;
      let v = 0.46 + (fbm(x * 0.14, y * 0.26) - 0.5) * 0.34 - (ly - 50) * 0.008;
      if (g < 0.09 || Math.abs(ly - 54.4) < 0.35 || Math.abs(ly - 60.4) < 0.45) v -= 0.2;
      return pick(stone, v, x, y);
    });
    for (const x of [9, 55]) {
      rect(x, 22, 6, 33, (lx, ly, px, py) => pick(stone, cyl(lx, x, x + 6) * 0.95 + (vn(px * 0.6, py * 0.12) - 0.5) * 0.2, px, py));
      rect(x - 1, 19.6, 8, 3.4, (lx, ly, px, py) => pick(stone, cyl(lx, x - 1, x + 7) + (ly < 21 ? 0.14 : -0.1), px, py));
      rect(x - 1, 54, 8, 4.2, (lx, ly, px, py) => pick(stone, cyl(lx, x - 1, x + 7) + (ly < 55.2 ? 0.14 : -0.14), px, py));
    }
  });
  const frame = layer(() => {
    const c = (lx, ly, x, y) => pick(stone, 0.82 - (lx - cx) * 0.016 + (h2(x, y) - 0.5) * 0.14 - (Math.abs(((Math.atan2(ly - 19, lx - cx) * 3) % 1 + 1) % 1) < 0.08 && ly < 19 ? 0.2 : 0), x, y);
    ell(cx, 19, 11.4, 11.4, (nx, ny, nz, lx, ly, x, y) => (ly <= 19 ? c(lx, ly, x, y) : 0));
    rect(cx - 11.4, 19, 22.8, 19, c);
    ell(cx, 19, 9.4, 9.4, (nx, ny, nz, lx, ly) => (ly <= 19 ? lead : 0));
    rect(cx - 9.4, 19, 18.8, 17.6, lead);
    rect(cx - 12, 36.8, 24, 3, (lx, ly, x, y) => pick(stone, ly < 38 ? 0.95 : 0.5, x, y));
  });
  const PX = [], PC = [], PD = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
    const inArch = ly <= 19 ? Math.hypot(lx - cx, ly - 19) < 8.8 : ly < 36 && Math.abs(lx - cx) < 8.8;
    if (!inArch) continue;
    const u = lx - cx, vy = (((ly - 19) % 5.6) + 5.6) % 5.6;
    if (Math.abs(u) < 0.45 || Math.abs(Math.abs(u) - 4.6) < 0.4 || vy < 0.55) continue;
    if (Math.hypot(u, ly - 16) < 4.6) continue;
    const col = u < -4.6 ? 0 : u < 0 ? 1 : u < 4.6 ? 2 : 3, row = Math.floor((ly - 19) / 5.6);
    PX.push(x, y);
    PC.push((col + row * 2 + 6) % 6);
    PD.push(lx * 0.4 + ly * 0.3, (vn(x * 0.25, y * 0.25) - 0.5) * 0.3 + (vy < 1.4 ? 0.2 : 0));
  }
  const rose = layer(() => {
    ell(cx, 16, 4.6, 4.6, (nx, ny, nz, lx, ly, x, y, d) => {
      const a = Math.atan2(ny, nx), k = Math.floor((a / TAU + 0.5) * 8), f = (((a / TAU + 0.5) * 8) % 1);
      if (d > 0.74 || (f < 0.14 && d > 0.1)) return lead;
      if (d < 0.1) return brass[7];
      return pick(glassR[k % 2 ? 1 : 2], 0.62 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.4 + (0.4 - d) * 0.4, x, y);
    });
  });
  const sticks = layer(() => {
    for (const x of [16, 52]) {
      rect(x, 42, 2.2, 8, (lx, ly, px, py) => pick(wax, cyl(lx, x, x + 2.2) + (ly < 43 ? 0.2 : 0), px, py));
      rect(x - 1.2, 50, 4.6, 2.2, (lx, ly, px, py) => pick(brass, cyl(lx, x - 1.2, x + 3.4) + (ly < 51 ? 0.14 : -0.1), px, py));
      line(x + 1.1, 41, x + 1.1, 42, lead);
    }
  });
  const FL1 = hex("#f47a24"), FL2 = hex("#ffc63a"), FL3 = hex("#fff7bd");
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(room);
    stamp(frame);
    for (let k = 0; k < PC.length; k++) {
      const x = PX[k * 2], y = PX[k * 2 + 1];
      const s = Math.sin(PD[k * 2] - ph * 2);
      fb[y * S + x] = pick(glassR[PC[k]], 0.52 + s * 0.3 + PD[k * 2 + 1], x, y);
    }
    stamp(rose, 0, 0, true);
    const shift = 2 * Math.sin(ph);
    const ya = Math.floor(40 * Z), yb = Math.ceil(62 * Z), p3 = ph * 3;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z, u = (ly - 40) / 22;
      const left = cx - 9 + u * 7 + shift * u, width = 19 + u * 8;
      const floor = ly >= 50;
      for (let x = Math.ceil(left * Z); x < (left + width) * Z && x <= 150; x++) {
        const f = (x / Z - left) / width * 7, b = Math.min(6, Math.max(0, Math.floor(f)));
        const i = y * S + x;
        if (!fb[i]) continue;
        const edge = Math.min(1, Math.min(f, 7 - f));
        const a = (floor ? 0.62 + 0.2 * Math.sin(ly * 0.8 - p3 + b) : 0.3 + 0.08 * Math.sin(ly * 0.5 - p3 + b * 2)) * (0.45 + edge * 0.55);
        fb[i] = mix(fb[i], bands[b], a + ((x + y) & 1 ? 0.05 : -0.03));
      }
    }
    stamp(sticks);
    for (let i = 0; i < 14; i++) {
      const u = (t + i * 17) % 48;
      const x = 24 + (i * 7) % 24 + 2 * Math.sin(ph + i), y = 56 - ((i * 5) % 16) - u / 4;
      if (u % 24 < 14) glint(x, y, u % 24 < 6 ? WHITE : FL3, u % 24 < 9 ? 2 : 1);
      if (u % 24 < 3 && i % 3 === 0) spark(x, y, 3);
    }
    const flick = t % 6 < 3 ? 0 : 1;
    for (const x of [17.1, 53.1]) {
      obj(() => {
        const h = 2.4 + flick * 0.5;
        ell(x, 39.6 - flick * 0.6, 1.5, h, FL1);
        ell(x, 40 - flick * 0.4, 1, h * 0.68, FL2);
        ell(x, 40.6, 0.55, h * 0.36, FL3);
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return chapel_light_hi;
},
function(){
const switchback_road_hi = (() => {
  // つづら折りの峠道　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const grass = ramp("0c2c22 14432f 1f6b3c 2f8a40 4cac44 7cc84c b4e86a", 24);
  const road = ramp("2e2a3e 4a4560 6b6684 8a95ad aab2c6 ccd4e2", 14);
  const dirt = ramp("24100c 45221a 6a3a22 93582e bd7a40", 10);
  const red = ramp("6e0f1e d02432 ff7a62", 8), blue = ramp("1c2a5e 3a86d8 bdeaff", 8), yel = ramp("8a5412 ffc63a fff7bd", 8);
  const CARS = [red, blue, yel];
  const path = [[14, 59], [52, 52], [17, 42], [49, 33], [23, 24], [43, 18], [34, 11]];
  const lens = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    lens.push(d); total += d;
  }
  const mountain = layer(() => {
    poly([[5, 61], [9, 48], [16, 34], [25, 18], [33, 8], [39, 12], [45, 9], [52, 22], [58, 38], [63, 61]], (lx, ly, x, y) => {
      const ridge = 34 + (ly - 8) * 0.12 + 3 * Math.sin(ly * 0.35) + (vn(lx * 0.3, ly * 0.3) - 0.5) * 3;
      let v = (lx > ridge ? 0.32 : 0.62) + (fbm(x * 0.09, y * 0.11) - 0.5) * 0.45 + (h2(x, y >> 1) - 0.5) * 0.18 - (ly - 34) * 0.003;
      if (ly < 16 + vn(lx * 0.5, 4) * 3) v += 0.24;
      if (Math.abs(lx - ridge) < 0.6) v += 0.14;
      return pick(grass, v, x, y);
    });
    rect(5, 60.6, 58.4, 2.6, (lx, ly, x, y) => pick(dirt, 0.6 - (ly - 61) * 0.14 + (vn(x * 0.3, y * 0.5) - 0.5) * 0.8, x, y));
  });
  const roads = layer(() => {
    for (let i = 1; i < path.length; i++) cap(path[i - 1][0], path[i - 1][1] + 1.3, path[i][0], path[i][1] + 1.3, 2.6 - i * 0.15, 2.45 - i * 0.15, (nx, ny, nz, u, s, lx, ly, x, y) => pick(dirt, 0.3 + (h2(x, y) - 0.5) * 0.2, x, y));
    for (let i = 1; i < path.length; i++) cap(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], 2.8 - i * 0.18, 2.62 - i * 0.18, (nx, ny, nz, u, s, lx, ly, x, y) => pick(road, 0.46 + (Math.abs(s) > 0.76 ? 0.3 : 0) + (h2(x, y) - 0.5) * 0.14, x, y));
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      for (let k = 0.08; k < 0.95; k += 0.12) line(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[0] + (b[0] - a[0]) * (k + 0.05), a[1] + (b[1] - a[1]) * (k + 0.05), WHITE);
    }
  });
  function tree(x, y, s) {
    rect(x, y + s, 1.2, 2.2, dirt[5]);
    for (const [top, half, base] of [[y - s, s + 1.1, y + s + 0.4], [y - s - 2, s + 0.1, y + 0.6]]) {
      poly([[x + 0.5 - half, base], [x + 0.5, top], [x + 0.5 + half, base]], (lx, ly, px, py) => pick(grass, (lx < x + 0.5 ? 0.56 : 0.2) + ((px + py * 2) % 4 === 0 ? 0.2 : 0) - (ly > base - 0.7 ? 0.16 : 0), px, py));
    }
  }
  const trees = [[14, 50, 3], [23, 34, 2], [51, 43, 3], [56, 56, 3], [39, 26, 2], [28, 51, 2], [33, 37, 2], [18, 56, 1], [44, 58, 2], [30, 15, 1], [47, 25, 2]].sort((a, b) => a[1] - b[1]).map(q => layer(() => tree(q[0], q[1], q[2])));
  const pole = layer(() => { rect(36, 5, 1.1, 6.4, dirt[7]); ball(36.5, 4.8, 0.9, 0.9, yel); });
  const BEAM = hex("#fff7bd"), BEAM2 = hex("#ffe466"), TAIL = hex("#ff7a62"), WHEEL = hex("#17121f"), WIN = hex("#bdeaff"), HUB = hex("#8a95ad");
  function render(t) {
    stamp(mountain);
    stamp(roads, 0, 0, true);
    for (const tr of trees) stamp(tr);
    stamp(pole);
    const wv = Math.floor(t / 4) % 2;
    obj(() => poly([[37, 4.6], [40, 4.8 + wv], [43.4, 6.2 + wv * 0.8], [40, 7.8 + wv], [37, 9]], (lx, ly, x, y) => pick(red, 0.55 + Math.sin(lx * 1.4 - t * TAU / 8) * 0.3, x, y)));
    for (let c = 0; c < 3; c++) {
      let d = ((t / 48 + c / 3) % 1) * total, i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const a = path[i], b = path[i + 1], u = Math.min(1, d / lens[i]);
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      const dir = b[0] > a[0] ? 1 : -1, r = CARS[c];
      obj(() => {
        poly([[x - 1.4, y - 2], [x - 0.6, y - 4.2], [x + 2.6, y - 4.2], [x + 3.4, y - 2]], (lx, ly, px, py) => pick(r, ly < y - 3.4 ? 0.82 : 0.6, px, py));
        rect(x - 2.2, y - 2.2, 6.4, 3, (lx, ly, px, py) => pick(r, ly < y - 1.4 ? 0.74 : ly > y ? 0.2 : 0.46, px, py));
        rect(dir > 0 ? x + 1.2 : x - 0.6, y - 3.5, 1.6, 1.3, WIN);
        for (const wx of [x - 0.8, x + 2.8]) { ell(wx, y + 1, 1.05, 1.05, WHEEL); dot(wx, y + 1, HUB, 1); }
      });
      const front = dir > 0 ? x + 4.6 : x - 2.8;
      for (let k = 0; k < 7; k++) {
        const gx = front + dir * k * 0.5, sp = k * 0.2;
        glint(gx, y - 1, k < 3 ? BEAM : BEAM2, k < 4 ? 2 : 1);
        if (k > 2) { glint(gx, y - 1 - sp, BEAM2, 1); glint(gx, y - 1 + sp, BEAM2, 1); }
      }
      glint(dir > 0 ? x - 1.9 : x + 3.9, y - 1, TAIL, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return switchback_road_hi;
},
function(){
const ice_fishing_hole_hi = (() => {
  // 氷上の釣り穴　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const snow = ramp("5a86b8 82b0d8 aed2ee d4ecfa eef9ff ffffff", 16);
  const water = ramp("0a1030 131d48 1c2a5e 2850a0 3a86d8", 12);
  const wood = ramp("2e140c 562a14 86461e b86e2e dc9a4c f4c678", 14);
  const steel = ramp("1c2038 3a3f55 5d6680 8a95ad bcc6d8 eef3fa", 14);
  const red = ramp("4a0614 8a1026 c01c30 ec3d3c ff7a62 ffc4b0", 12);
  const lake = layer(() => {
    const side = (lx, ly, x, y) => {
      const u = (lx - 34) / 29;
      return pick(snow, 0.3 - u * 0.16 - (ly - 46) * 0.008 + (vn(x * 0.22, y * 0.05) - 0.5) * 0.45, x, y);
    };
    ell(34, 46, 29, 15, (nx, ny, nz, lx, ly, x, y) => side(lx, ly, x, y));
    rect(5, 39, 58, 7, side);
    ell(34, 39, 29, 15, (nx, ny, nz, lx, ly, x, y, d) => {
      let v = 0.83 + (fbm(x * 0.07, y * 0.13) - 0.5) * 0.4 - nx * 0.06 - ny * 0.04;
      if (d > 0.86) v = 0.7 - nx * 0.25 - ny * 0.2;
      else if (h2(x, y) > 0.975) v = 1;
      else if (ly > 46 && lx > 36) v -= 0.12;
      return pick(snow, v, x, y);
    });
    for (const [a, b, c, d] of [[10, 36, 15, 38], [15, 38, 17, 42], [48, 48, 55, 45], [39, 27, 44, 30], [12, 46, 18, 48], [15, 38, 19, 36.6], [55, 45, 56.6, 42]]) {
      line(a, b, c, d, snow[6]); line(a, b + 0.45, c, d + 0.45, WHITE);
    }
    ell(31, 41, 17, 9, (nx, ny, nz, lx, ly, x, y) => pick(snow, 0.46 - ny * 0.3 + (vn(x * 0.25, y * 0.4) - 0.5) * 0.35, x, y));
    ell(31, 41.5, 15, 7.5, (nx, ny, nz, lx, ly, x, y) => {
      if (ny < -0.66) return pick(snow, 0.3 + (vn(x * 0.6, y * 0.2) - 0.5) * 0.3, x, y);
      return pick(water, 0.14 + (ny + 0.66) * 0.34 + Math.sin(ly * 2.6 + Math.sin(lx * 0.5) * 2) * 0.05, x, y, 0.08);
    });
  });
  const gear = layer(() => {
    ell(12, 30, 4.2, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(steel, lt(nx, ny, nz), x, y));
    rod(12, 28, 14, 23, 1.2, 1, wood);
    rect(6, 49, 10, 6.2, (lx, ly, x, y) => pick(red, cyl(lx, 5, 17) * 0.8 + (ly < 50 ? 0.25 : 0) - (ly > 54 ? 0.15 : 0) + (Math.abs(ly - 52) < 0.45 ? 0.3 : 0), x, y));
    rect(5, 47.8, 12, 2.2, (lx, ly, x, y) => pick(steel, cyl(lx, 5, 17) + (ly < 48.8 ? 0.2 : -0.1), x, y));
    line(6, 47, 8, 44, steel[5], 2); line(8, 44, 13, 44, steel[8], 2); line(13, 44, 15, 47, steel[5], 2);
  });
  const chair = layer(() => {
    rod(50, 40, 47, 47, 1.1, 1, steel); rod(52, 39, 59, 45, 1.1, 1, steel, -0.1);
  });
  const F = hex("#d4ecfa"), F2 = hex("#82b0d8"), ORB = hex("#ffc63a"), EYE = hex("#6cc0f0");
  function inWater(x, y) { return ((x - 31) / 14.4) * ((x - 31) / 14.4) + ((y - 41.5) / 6.8) * ((y - 41.5) / 6.8) < 1; }
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(lake);
    const bite = t >= 28 && t < 38;
    const fx = -14 + ((t + 6) % 48) * 1.6, fy = 43 + Math.sin(ph * 3), sx = 14 + fx;
    const shadow = (lx, ly, x, y) => { if (inWater(lx, ly)) fb[y * S + x] = mix(fb[y * S + x], water[0], 0.72); return 0; };
    ell(sx, fy, 6, 2.5, (nx, ny, nz, lx, ly, x, y) => shadow(lx, ly, x, y));
    const wag = t % 4 < 2 ? 0 : 1;
    poly([[sx - 5, fy], [sx - 10, fy - 3 + wag], [sx - 8.6, fy], [sx - 10, fy + 3 - wag]], shadow);
    if (inWater(sx + 3, fy - 1)) glint(sx + 3, fy - 0.8, EYE);
    const bobY = bite ? 40 + (t % 4 < 2 ? 2 : 3) : 38 + Math.sin(ph * 4);
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 8) % 16;
      const rx = 3 + u * (bite ? 0.65 : 0.4), ry = rx * 0.42;
      for (let a = 0; a < 100; a++) {
        const an = a / 100 * TAU, x = 29 + Math.cos(an) * rx, y = 41 + Math.sin(an) * ry;
        if (inWater(x, y) && (u < 10 || (a >> 2) % 2)) glint(x, y, u < 8 ? F : F2, u < 5 ? 2 : 1);
      }
    }
    stamp(gear);
    stamp(chair);
    const bend = bite ? 5 : 0;
    obj(() => {
      rod(57, 42, 50, 27, 1.8, 1.4, wood, -0.05);
      rod(50, 27, 41, 17 + bend * 0.4, 1.1, 0.85, wood, 0.12);
      rod(41, 17 + bend * 0.4, 30, 14 + bend, 0.75, 0.55, wood, 0.3);
      ball(53, 36, 3.1, 3.1, steel);
      ell(53, 36, 1.5, 1.5, steel[3]);
      dot(53, 36, red[8], 2);
      line(53, 36, 55.6, 38.2, steel[11]);
      for (let k = 0; k < 5; k++) { const u = k / 5; line(52.4 + u * 3.4, 32 + u * 7.4, 54 + u * 3.4, 31.4 + u * 7.4, steel[2]); }
    });
    line(30, 14 + bend, 29, bobY - 4, steel[4]);
    obj(() => {
      const y = bobY - (bite ? 1.6 : 2.6);
      ell(29.4, y, 1.8, bite ? 1.9 : 2, (nx, ny, nz, lx, ly, x, py) => pick(red, lt(nx, ny, nz) + 0.1, x, py));
      if (!bite) ell(29.4, y + 1.9, 1.7, 1.2, (nx, ny, nz, lx, ly, x, py) => pick(snow, lt(nx, ny, nz) + 0.2, x, py));
      line(29.4, y - 2, 29.4, y - 3.2, ORB, 2);
    });
    if (bite) {
      const k = (t - 28) % 5;
      for (const [a, b, c] of [[25 - k, 38 - k, WHITE], [33 + k, 38 - k, WHITE], [26, 34 - k, F2], [33, 34 - k, F2], [23 - k, 40 - k * 0.5, F], [35 + k, 40 - k * 0.5, F]]) glint(a, b, c);
      spark(36, 9, t % 4 < 2 ? 7 : 5, ORB);
    }
    for (const [x, o] of [[10, 2], [20, 20], [52, 7], [60, 31], [44, 40], [33, 12], [15, 34]]) {
      const u = (t + o) % 48, gx = x + 2 * Math.sin(u / 6 * 1.0), gy = 4 + u * 0.5;
      glint(gx, gy, WHITE, 2);
      for (const [a, b] of [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) glint(gx + a, gy + b, F2, 1);
    }
    for (const [x, y, o] of [[20, 29, 0], [50, 51, 18], [58, 36, 33]]) if ((t + o) % 48 < 8) spark(x, y, (t + o) % 48 < 4 ? 5 : 3, EYE);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return ice_fishing_hole_hi;
},
function(){
const blink_platform_hi = (() => {
  // 点滅して消える足場　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const topR = ramp("2850a0 3a86d8 6cc0f0 bdeaff ffffff", 12);
  const face = ramp("101c48 1c2a5e 2850a0 2e86c0 3fc4c8 a8f4ee", 18);
  const AQ = hex("#a8f4ee"), T1 = hex("#3fc4c8"), BL = hex("#bdeaff"), B2 = hex("#6cc0f0"), B3 = hex("#3a86d8"), DK = hex("#1c2a5e");
  const pads = [[19, 44, 32], [34, 28, 16], [48, 12, 0]];
  function padShape(cx, y) {
    const x = cx - 12;
    poly([[x + 4, y], [x + 25, y], [x + 22, y + 5], [x, y + 5]], (a, b, px, py) => {
      let v = 0.62 - (b - y) * 0.05 + (vn(px * 0.18, py * 0.3) - 0.5) * 0.3;
      if (b <= y + 0.9) v = 0.95;
      if (Math.abs(((a + (b - y) * 0.7) % 6 + 6) % 6 - 3) < 0.35) v += 0.28;
      return pick(topR, v, px, py);
    });
    rect(x, y + 5, 22, 9, (a, b, px, py) => {
      const u = a - x, v = b - y - 5;
      let l = 0.54 - v * 0.035 + (vn(px * 0.5, py * 0.08) - 0.5) * 0.14;
      if (v < 0.9) l = 0.98;
      else if (u < 1.6 || u > 20.4) l = 0.72 - v * 0.02;
      else if (v > 7.4) l = 0.76;
      else if (v > 5.6) l = 0.3;
      else if (u < 2.4 || u > 19.6 || v < 1.6) l += 0.2;
      return pick(face, l, px, py);
    });
    poly([[x + 22, y + 5], [x + 25, y], [x + 25, y + 9], [x + 22, y + 14]], (a, b, px, py) => pick(face, 0.3 - (b - y) * 0.012 + (a > x + 24.2 ? 0.2 : 0), px, py));
    rect(x + 4, y + 8, 14, 3.2, (a, b, px, py) => (a < x + 4.6 || a > x + 17.4 || b < y + 8.6 || b > y + 10.6 ? face[13] : face[1]));
  }
  const bodies = pads.map(([cx, y]) => layer(() => padShape(cx, y)));
  const OUT = pads.map(([cx, y]) => {
    const x = cx - 12, pts = [[x + 4, y], [x + 25, y], [x + 25, y + 9], [x + 22, y + 14], [x, y + 14], [x, y + 5], [x + 4, y]], o = [];
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], len = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 2.4);
      for (let j = 0; j < len; j++) o.push([a[0] + (b[0] - a[0]) * j / len, a[1] + (b[1] - a[1]) * j / len]);
    }
    return o;
  });
  function render(t) {
    pads.forEach(([cx, y, off], i) => {
      const p = (t + off) % 48, x = cx - 12;
      const body = () => {
        stamp(bodies[i]);
        const run = (t * 2 + i * 7) % 26;
        rect(x + 5 + Math.min(10, run), y + 8.7, 3, 1.8, (a, b, px, py) => (fb[py * S + px] = a < x + 6 + Math.min(10, run) ? WHITE : AQ));
        for (const [a, b, c] of [[2.6, 7, WHITE], [3.6, 7, BL], [2.6, 8.2, BL]]) glint(x + a, y + b, c);
      };
      const outline = (step, c, w) => {
        const o = OUT[i];
        for (let n = 0; n < o.length; n++) if (((n >> 1) + t) % step < 2) glint(o[n][0], o[n][1], c, w || 2);
      };
      const bits = (spread, keep) => {
        for (let k = 0; k < 54; k++) {
          if (k % 6 >= keep) continue;
          const bx = x + 1 + (k % 9) * 2.7, by = y + 1 + Math.floor(k / 9) * 2.4, h = (k * 37) % 11;
          const gx = bx + (bx - cx) * spread * 0.04 + (h % 3 - 1) * spread * 0.4;
          const gy = by - spread * (h % 4) * 0.35 + (by - y - 7) * spread * 0.05;
          const c = [AQ, B2, T1, BL][k % 4];
          const qx = cl(gx, 6, 60), qy = cl(gy, 7, 59);
          const w = spread < 3 ? 5 : spread < 7 ? 4 : 3;
          glint(qx + 0.5, qy + 0.5, c, w);
          glint(qx + 0.3, qy + 0.3, WHITE, 1);
          if (spread < 4) glint(qx + 0.7, qy + 1.4, k % 2 ? B3 : DK, 3);
        }
      };
      if (p < 6) {
        outline(3, AQ);
        if (p < 4) bits(7 - p, 3 + p);
        else { body(); spark(cx, y + 6, (8 - p) * 2 + 1, AQ); }
      } else if (p < 38) {
        body();
        outline(12, WHITE);
        if (p > 33 && p % 2) outline(3, WHITE);
      } else if (p < 46) {
        outline(4, B2);
        bits(p - 37, Math.max(1, 6 - Math.floor((p - 38) / 1.5)));
      } else {
        outline(6, B3);
        if (p % 4 < 2) { glint(cx - 3, y - 2, B2, 3); glint(cx + 6, y + 8, B3, 3); }
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return blink_platform_hi;
},
function(){
const curta_calculator_hi = (() => {
  // 手回し筒形計算機　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const black = ramp("0a0610 17121f 2e2a3e 4a4560 6b6684 9a97b4 d0d0e4", 18);
  const steel = ramp("1c2038 3a3f55 5d6680 8a95ad bcc6d8 eef3fa ffffff", 16);
  const red = ramp("4a0614 8a1026 c01c30 ec3d3c ff7a62 ffc4b0", 12);
  const paper = ramp("a8927e d2bca4 ecdcc4 fbf2e2", 8);
  const metalV = (r, x0, x1, b) => (lx, ly, x, y) => pick(r, cyl(lx, x0, x1) + b + (vn(x * 0.9, y * 0.06) - 0.5) * 0.14, x, y);
  const body = layer(() => {
    rect(17, 27, 34, 28.4, metalV(black, 15, 53, 0.02));
    ell(34, 55, 17, 5, (nx, ny, nz, lx, ly, x, y) => (ly >= 55 ? pick(black, cyl(lx, 15, 53) - ny * 0.18, x, y) : 0));
    rect(17, 46, 34, 8.2, (lx, ly, x, y) => {
      if (ly < 46.8 || ly > 53.3) return pick(black, cyl(lx, 15, 53) + 0.24, x, y);
      const k = ((lx - 17) % 2.4) / 2.4;
      return pick(black, cyl(lx, 15, 53) + (k < 0.4 ? 0.24 : k > 0.75 ? -0.24 : 0), x, y);
    });
    rect(17, 33, 34, 10.2, metalV(steel, 15, 53, 0));
    rect(17, 33, 34, 0.8, steel[13]); rect(17, 42.4, 34, 0.8, steel[2]);
    for (let i = 0; i < 5; i++) {
      const x = 19 + i * 6;
      rect(x - 0.1, 34.6, 5.2, 6.8, black[0]);
      rect(x + 0.6, 35.4, 3.8, 5.2, (lx, ly, px, py) => pick(paper, ly < 36.2 || ly > 39.8 ? 0.35 : cyl(lx, x - 1, x + 6) + 0.2, px, py));
    }
    for (const x of [20, 24]) rect(x, 27, 2.2, 5, metalV(steel, x, x + 2.2, 0));
    rect(19, 29, 1.2, 2, WHITE); line(22, 44, 22, 46, black[11], 2); line(23, 54, 23, 56, black[10], 2);
  });
  const crown = layer(() => {
    ell(34, 26, 18, 6, (nx, ny, nz, lx, ly, x, y) => pick(steel, 0.54 - nx * 0.26 - ny * 0.16 + Math.sin(Math.atan2(ny, nx) * 3) * 0.1, x, y));
    ell(34, 25, 14, 4, (nx, ny, nz, lx, ly, x, y) => pick(black, 0.4 - nx * 0.16 + ny * 0.1 + (Math.sin(Math.hypot(nx, ny) * 22) > 0.6 ? 0.14 : 0), x, y));
  });
  const hub = layer(() => {
    rect(30, 16, 9, 9.4, metalV(steel, 29, 40, 0));
    ell(34.5, 16, 4.5, 2.1, (nx, ny, nz, lx, ly, x, y) => pick(steel, 0.74 - nx * 0.2 + ny * 0.1, x, y));
  });
  const cap0 = layer(() => ball(34, 14.2, 2.6, 1.9, steel));
  const DIG = ["1111101101101111", "010110010010111", "111001111100111", "111001111001111"];
  const GLYPH = [[1,1,1,1,0,1,1,0,1,1,0,1,1,1,1], [0,1,0,1,1,0,0,1,0,0,1,0,1,1,1], [1,1,1,0,0,1,1,1,1,1,0,0,1,1,1], [1,1,1,0,0,1,1,1,1,0,0,1,1,1,1]];
  const MK = hex("#ffc63a"), MK2 = hex("#fff7bd");
  function render(t) {
    const ph = t / 48 * TAU, step = Math.floor(t / 4);
    stamp(body);
    for (let i = 0; i < 5; i++) {
      const x = 19 + i * 6;
      const v = i === 4 ? step % 4 : i === 3 ? Math.floor(step / 3) % 4 : (i + Math.floor(step / 4)) % 4;
      const off = i === 4 && t % 4 === 0 ? 0.5 : 0;
      const g = GLYPH[v];
      for (let k = 0; k < 15; k++) if (g[k]) rect(x + 1.25 + (k % 3) * 0.84, 35.9 + off + Math.floor(k / 3) * 0.84, 0.86, 0.86, (lx, ly, px, py) => (fb[py * S + px] = black[1]));
    }
    stamp(crown);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU + ph / 2, x = 34 + Math.cos(a) * 15.8, y = 26 + Math.sin(a) * 4.9;
      obj(() => ell(x, y, 0.8, 0.8, k % 2 ? steel[15] : steel[2]));
    }
    stamp(hub);
    const a = ph * 2, kx = 34 + Math.cos(a) * 14, ky = 15 + Math.sin(a) * 3;
    obj(() => rod(34, 15, kx, ky, 1.9, 1.7, steel, 0.02));
    obj(() => {
      rect(kx - 2.4, ky - 7, 5, 7.2, (lx, ly, x, y) => pick(red, cyl(lx, kx - 2.8, kx + 3.2) + ((ly - ky + 20) % 1.6 < 0.5 ? -0.2 : 0.04), x, y));
      ell(kx + 0.1, ky - 7, 2.9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(red, 0.8 - nx * 0.2 - ny * 0.2, x, y));
      rect(kx - 1.4, ky - 0.6, 3, 2.6, (lx, ly, x, y) => pick(steel, cyl(lx, kx - 1.6, kx + 1.8), x, y));
    });
    stamp(cap0);
    if (t % 4 === 0) for (const [a0, b, c, d] of [[54, 34, 57, 33], [54, 38, 58, 38], [54, 42, 57, 43]]) for (let i = 0; i <= 8; i++) glint(a0 + (c - a0) * i / 8, b + (d - b) * i / 8, i > 5 ? MK2 : MK);
    if (t % 24 < 6) spark(24, 24, t % 24 < 3 ? 5 : 3, hex("#bdeaff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return curta_calculator_hi;
},
function(){
const fish_finder_hi = (() => {
  // 魚群探知機　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const shell = ramp("1c2038 3a3f55 5d6680 8a95ad aab4c8 d0d8e8 f4f7fc", 18);
  const sea = ramp("0e1640 16245a 1c3478 2850a0 3a86d8 6cc0f0", 20);
  const sand = ramp("2a140c 4a2418 763a20 a65a2a d08a44 ffc46a", 12);
  const fishR = ramp("8a5412 cf8d1e ffc63a ffe466 fff7bd", 10);
  const red = ramp("6e0f1e d02432 ff7a62 ffd0c0", 8);
  const AQ = hex("#a8f4ee"), T1 = hex("#3fc4c8"), EYE = hex("#17121f"), FIN = hex("#cf8d1e");
  const mount = layer(() => {
    rect(25, 52, 18, 6.4, (lx, ly, x, y) => pick(shell, cyl(lx, 24, 44) * 0.8 - (ly < 54 ? 0.2 : 0), x, y));
    rect(17, 58, 34, 4.2, (lx, ly, x, y) => pick(shell, (ly < 59 ? 0.7 : 0.36) - (lx - 34) * 0.009, x, y));
  });
  const casing = layer(() => {
    rect(8, 9, 52, 44, (lx, ly, x, y) => {
      const qx = Math.max(Math.abs(lx - 34) - 23.6, 0), qy = Math.max(Math.abs(ly - 31) - 19.6, 0);
      const d = Math.hypot(qx, qy);
      if (d > 2.4) return 0;
      let v = 0.56 - (lx - 8) * 0.0028 - (ly - 9) * 0.0026 + (h2(x, y) - 0.5) * 0.06;
      if (ly < 10.6 || lx < 9.4) v += 0.3; else if (ly > 51.2 || lx > 58.6) v -= 0.22;
      return pick(shell, v, x, y);
    });
    rect(5, 24, 3.2, 14, (lx, ly, x, y) => pick(shell, (lx < 6 ? 0.74 : 0.4) + ((ly - 24) % 2.4 < 0.8 ? -0.2 : 0), x, y));
    rect(60, 24, 3.2, 14, (lx, ly, x, y) => pick(shell, (lx < 61 ? 0.5 : 0.22) + ((ly - 24) % 2.4 < 0.8 ? -0.14 : 0), x, y));
    rect(10.4, 11.4, 39.2, 37.2, (lx, ly, x, y) => pick(shell, ly < 12.4 || lx < 11.4 ? 0.04 : ly > 47.6 || lx > 48.6 ? 0.5 : 0.1, x, y));
    rect(12, 13, 36, 34, (lx, ly, x, y) => pick(sea, 0.86 - (ly - 13) * 0.024 + (vn(x * 0.07, y * 0.3) - 0.5) * 0.14, x, y, 0.05));
    for (let gy = 21; gy < 42; gy += 6) for (let gx = 12.4; gx < 48; gx += 1.3) dot(gx, gy, sea[9], 1);
    rect(12, 38, 36, 9, (lx, ly, x, y) => {
      const b = 41 + 2 * Math.sin(lx * 0.3) + Math.sin(lx * 0.8);
      if (ly < b) return 0;
      let v = 0.58 - (ly - b) * 0.09 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.45;
      if (ly < b + 0.8) v = 0.98;
      return pick(sand, v, x, y);
    });
    poly([[25.6, 13], [34.6, 13], [33, 15.6], [27.2, 15.6]], (lx, ly, x, y) => pick(shell, 0.95 - (ly - 13) * 0.14, x, y));
    rect(50.6, 12.6, 7, 6, shell[2]);
    for (let i = 0; i < 3; i++) {
      ell(54, 24 + i * 8, 3.1, 3.1, shell[3]);
      ball(54, 24 + i * 8, 2.6, 2.6, i === 0 ? red : shell, i === 0 ? 0.04 : 0);
      if (i) line(52.8, 24 + i * 8, 55.2, 24 + i * 8, shell[2]);
      if (i === 1) line(54, 30.8, 54, 33.2, shell[2]);
    }
    line(12, 50, 22, 50, shell[2], 2); line(12, 51.2, 22, 51.2, shell[14]);
    for (let k = 0; k < 4; k++) { ell(31 + k * 4, 50.8, 1.2, 1.1, shell[2]); dot(30.6 + k * 4, 50.3, shell[12], 1); }
    for (const [x, y] of [[10.4, 49.6], [57.4, 49.6]]) ball(x, y, 1, 1, shell, -0.1);
  });
  const PT = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
    if (lx < 12 || lx >= 48 || ly < 17 || ly >= 41) continue;
    const half = (ly - 15) * 0.55, dx = lx - 30;
    if (Math.abs(dx) > half) continue;
    PT.push(y * S + x, x, y, Math.hypot(dx, ly - 15), half - Math.abs(dx));
  }
  function fish(x, y, dir, big, t) {
    const hit = Math.abs(x - 30) < (y - 15) * 0.55;
    const bright = hit && t % 4 < 2;
    const L = 3.6 + big, H = 1.6 + big * 0.8;
    const inS = lx => lx >= 12 && lx < 48;
    ell(x, y, L, H, (nx, ny, nz, lx, ly, px, py) => (inS(lx) ? (fb[py * S + px] = pick(fishR, (bright ? 0.9 : 0.64) - ny * 0.34 + ((px + py * 2) % 5 === 0 ? -0.14 : 0), px, py)) : 0));
    const wag = (t % 8 < 4 ? 0.4 : -0.4);
    poly([[x - (L - 0.6) * dir, y], [x - (L + 2.8) * dir, y - 2.4 + wag], [x - (L + 1.6) * dir, y + wag * 0.3], [x - (L + 2.8) * dir, y + 2.4 + wag]], (lx, ly, px, py) => (inS(lx) ? (fb[py * S + px] = bright ? fishR[6] : FIN) : 0));
    const ex = x + (L - 1.7) * dir;
    if (inS(ex)) glint(ex, y - 0.5, EYE);
  }
  function render(t) {
    stamp(mount);
    stamp(casing);
    const sweep = (t % 16) * 2.2, sweep2 = (sweep + 17) % 35.2;
    for (let k = 0; k < PT.length; k += 5) {
      const i = PT[k], x = PT[k + 1], y = PT[k + 2], d = PT[k + 3];
      const w = Math.min(Math.abs(d - sweep), Math.abs(d - sweep2));
      if (w < 0.55) fb[i] = AQ;
      else if (w < 2.4) fb[i] = mix(fb[i], T1, (2.4 - w) * 0.34 + ((x + y) & 1 ? 0.08 : -0.08));
      else if (PT[k + 4] < 0.5 && (y >> 2) % 2) fb[i] = T1;
    }
    fish(6 + ((t + 10) % 48), 26, 1, 1, t);
    fish(54 - ((t + 30) % 48), 35, -1, 0, t);
    fish(6 + ((t + 34) % 48), 37, 1, 0, t);
    const on = t % 16 < 8;
    rect(51.6, 13.6, 5, 4, (lx, ly, x, y) => (fb[y * S + x] = on ? (ly < 14.8 ? hex("#b4e86a") : hex("#6cc74e")) : hex("#1f6b3c")));
    line(13, 14, 13, 22, hex("#bdeaff")); line(14, 14, 16, 14, hex("#bdeaff"));
    if (t % 24 < 4) spark(10, 11, 3, hex("#bdeaff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return fish_finder_hi;
},
function(){
const smart_glasses_hi = (() => {
  // 拡張現実スマートグラス　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const frameR = ramp("0e0a14 1c1824 2e2a3e 4a4560 6b6684 a8a6c4", 14);
  const lensR = ramp("14305e 1c4478 2a649c 3a86b8 6cc0d8 bdeaff", 20);
  const AQ = hex("#a8f4ee"), T1 = hex("#3fc4c8"), T2 = hex("#1f7c86"), BL = hex("#bdeaff");
  function temples(top) {
    rod(8, top + 3, 16, top - 12, 1.7, 1.6, frameR, 0.04);
    rod(16, top - 12, 21, top - 13, 1.6, 1.5, frameR, 0.14);
    rod(60, top + 3, 52, top - 12, 1.7, 1.6, frameR, -0.02);
    rod(52, top - 12, 47, top - 13, 1.6, 1.5, frameR, 0.08);
  }
  function lens(x0, top) {
    const x1 = x0 + 24;
    poly([[x0 + 2, top], [x1 - 2, top], [x1 + 1, top + 4], [x1 - 2, top + 17], [x1 - 7, top + 21], [x0 + 7, top + 21], [x0 + 2, top + 17], [x0 - 1, top + 4]], (lx, ly, x, y) => {
      let v = 0.34 - (lx - x0 - 12) * 0.008 - (ly - top) * 0.009;
      if (ly < top + 1.2) v = 0.78; else if (ly < top + 2.2) v += 0.1;
      return pick(frameR, v, x, y);
    });
    poly([[x0 + 3, top + 2.6], [x1 - 3, top + 2.6], [x1 - 1.6, top + 5], [x1 - 4, top + 16.2], [x1 - 8, top + 19.2], [x0 + 8, top + 19.2], [x0 + 4, top + 16.2], [x0 + 1.8, top + 5]], (lx, ly, x, y) => {
      const d = (lx - x0) + (ly - top);
      let v = 0.62 - (ly - top) * 0.022 + (d > 15 && d < 19 ? 0.2 : d > 21 && d < 23 ? 0.16 : 0);
      if (ly < top + 3.6) v -= 0.2;
      return pick(lensR, v, x, y, 0.05);
    });
  }
  function bridge(top) {
    rect(30, top + 3, 8.2, 2.2, (lx, ly, x, y) => pick(frameR, ly < top + 4 ? 0.7 : 0.24, x, y));
    rect(5, top + 2, 4.2, 4.2, (lx, ly, x, y) => pick(frameR, ly < top + 3 ? 0.76 : 0.44, x, y));
    rect(59.8, top + 2, 4.2, 4.2, (lx, ly, x, y) => pick(frameR, ly < top + 3 ? 0.66 : 0.34, x, y));
    line(31, top + 2.4, 37, top + 2.4, frameR[11]);
  }
  const TOP = 24;
  const templeL = layer(() => temples(TOP));
  const lensL = layer(() => { lens(7, TOP); lens(37, TOP); });
  const bridgeL = layer(() => bridge(TOP));
  function render(t) {
    const ph = t / 48 * TAU;
    const bob = Math.round(Math.sin(ph)), top = TOP + bob;
    stamp(templeL, 0, bob);
    stamp(lensL, 0, bob);
    stamp(bridgeL, 0, bob);
    glint(6.6, top + 3.6, t % 16 < 8 ? hex("#b4e86a") : hex("#1f6b3c"), 3);
    glint(61.8, top + 3.6, hex("#6cc0f0"), 3);
    const inLens = (x, y, x0) => x >= x0 + 3.6 && x <= x0 + 20.4 && y >= top + 3.6 && y <= top + 18.6;
    const u = t % 48;
    const ringR = u < 6 ? u : u < 40 ? 6 : Math.max(0, 6 - (u - 39));
    if (ringR > 0) {
      for (let a = 0; a < 110; a++) {
        const an = a / 110 * TAU, gap = ((a / 2.5 + t) % 22) < 5;
        const x = 19 + Math.cos(an) * ringR, y = top + 11 + Math.sin(an) * ringR;
        if (!gap && inLens(x, y, 7)) glint(x, y, AQ, 2);
        if (ringR > 3 && ((a / 2.5 + t * 2) % 11) < 6) glint(19 + Math.cos(-an) * (ringR - 2.6), top + 11 + Math.sin(-an) * (ringR - 2.6), BL, 1);
      }
      if (ringR > 2) { glint(19, top + 11, WHITE, 3); for (const [a, b] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) glint(19 + a, top + 11 + b, AQ, 2); }
    }
    const v = (t + 36) % 48;
    if (v < 40) {
      const slide = v % 8;
      for (let k = 0; k < 2; k++) {
        const x = 42 + slide * 0.5 + k * 5;
        for (let i = 0; i < 4.2; i += 0.45) {
          for (const [w, c] of [[0, WHITE], [0.7, AQ], [1.4, T1]]) {
            const a = x + i + w;
            if (inLens(a, top + 8 + i, 37)) glint(a, top + 8 + i, c);
            if (inLens(a, top + 15 - i, 37)) glint(a, top + 15 - i, c);
          }
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const h = 2 + Math.round(2 + 2 * Math.sin(ph * 3 + i * 1.7));
      obj(() => rect(23.8 + i * 7, 57 - h, 2.2, h, (lx, ly, x, y) => (ly < 58 - h ? AQ : lx < 24.8 + i * 7 ? T1 : T2)));
    }
    obj(() => rect(20, 57.8, 31, 1, (lx, ly, x, y) => ((x >> 1) % 2 ? T2 : T1)));
    if (u >= 8 && u < 40) {
      const s = u % 8 < 4 ? 0 : 1;
      obj(() => poly([[30, 9 + s], [34.5, 12.6 + s], [39, 9 + s], [39, 11.4 + s], [34.5, 15 + s], [30, 11.4 + s]], (lx, ly, x, y) => (ly < 10.2 + s + (4.5 - Math.abs(lx - 34.5)) * 0.8 ? AQ : T1)));
    }
    if (t % 24 < 6) spark(11, top + 6, t % 24 < 3 ? 5 : 3, BL);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return smart_glasses_hi;
},
function(){
const sand_mandala_hi = (() => {
  // 彩色の砂曼荼羅　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const COL = [
    "8a5412 cf8d1e ffc63a ffe466",
    "6e0f1e a3162a d02432 ff5a48",
    "a89aa4 e8dcca fbf2e2 ffffff",
    "14285e 2850a0 3a86d8 7cc8f4",
    "14432f 1f6b3c 359a45 7cd05a"
  ].map(s => ramp(s, 10));
  const GOLD = 0, RED = 1, WHT = 2, BLU = 3, GRN = 4;
  const sand = ramp("7a5a48 a8846a c8a888 e2c8a4 f4e2c0", 12);
  const wood = ramp("3a1c10 63301a 8e4c22 bd7634 dda050 f5c87c", 14);
  const tray = layer(() => {
    ell(34, 34, 29.2, 29.2, (nx, ny, nz, lx, ly, x, y, d) => {
      const s = -(nx * 0.6 + ny * 0.75);
      let v = 0.55 + s * 0.3 * (d > 0.93 ? 1 : -0.6) + Math.sin(Math.sqrt(d) * 260 + vn(x * 0.1, y * 0.1) * 5) * 0.08 + (h2(x, y) - 0.5) * 0.08;
      return pick(wood, v, x, y);
    });
  });
  const PT = [], PV = [], RAD = 27.5;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x + 0.5) / Z - 34, dy = (y + 0.5) / Z - 34, r = Math.hypot(dx, dy);
    if (r >= RAD) continue;
    const a = Math.atan2(dy, dx);
    const k = Math.abs((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * 2;
    let c, v = 0.64;
    if (r < 2.5) { c = GOLD; v = 0.8 - r * 0.1; }
    else if (r < 4) c = RED;
    else if (r < 6 + 4 * k) { c = GOLD; v = k > 0.5 ? 0.9 : 0.6; }
    else if (r < 7.2 + 4 * k) c = WHT;
    else if (r < 13) { c = k < 0.3 ? RED : BLU; if (k >= 0.3 && Math.hypot(r - 11.2, (k - 0.66) * 8) < 0.9) c = WHT; }
    else if (r < 14.2) { c = GOLD; v = Math.floor(a * 14 + 60) % 2 ? 0.85 : 0.55; }
    else if (r < 15.4) c = RED;
    else if (r < 15.5 + 7 * (1 - k * k)) {
      if (r < 15.5 + 3.5 * (1 - k)) { c = GRN; v = 0.92; }
      else if (r < 16.8 + 7 * (1 - k * k) - 2.4) { c = GRN; v = 0.6 + (k < 0.08 ? 0.3 : 0); }
      else c = WHT;
    } else if (r < 22.5) { const d = Math.hypot(r - 20, (1 - k) * 12); if (k > 0.6 && d < 2.2) { c = GOLD; v = d < 1 ? 0.95 : 0.66; } else c = BLU; }
    else if (r < 23.6) c = WHT;
    else if (r < 26) c = Math.floor(a / (Math.PI / 16) + 32) % 2 ? RED : GOLD;
    else c = Math.floor(a / (Math.PI / 24) + 48) % 2 ? BLU : GRN;
    if (Math.abs(r - 13) < 0.3 || Math.abs(r - 23.6) < 0.3 || Math.abs(r - 26) < 0.35) v -= 0.3;
    const n = h2(x, y);
    v += (n - 0.5) * 0.34 - (dx + dy) * 0.0024 + (n > 0.94 ? 0.26 : 0);
    PT.push(y * S + x, x, y);
    PV.push(r, c, v, pick(sand, 0.55 + (h2(x + 7, y) - 0.5) * 0.7 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.4, x, y));
  }
  function render(frame) {
    const t = (frame + 28) % 48;
    const reveal = t < 28 ? 2 + t * 1.05 : 40;
    const wave = t >= 24 ? (t - 24) * 1.5 : -9;
    stamp(tray);
    for (let k = 0, j = 0; k < PT.length; k += 3, j += 4) {
      const r = PV[j];
      if (r > reveal) { fb[PT[k]] = PV[j + 3]; continue; }
      const c = PV[j + 1];
      let v = PV[j + 2];
      if (t < 28 && reveal - r < 1.6) { fb[PT[k]] = COL[GOLD][9]; continue; }
      const w = Math.abs(r - wave);
      if (w < 2.4) v += 0.34 * (1 - w / 2.4) + 0.1;
      fb[PT[k]] = pick(COL[c], v, PT[k + 1], PT[k + 2]);
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + Math.PI / 8, u = (t + i * 6) % 24, r = Math.min(reveal, 27);
      if (t < 28) glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, WHITE, 3);
      else if (u < 6) spark(34 + Math.cos(a) * 19, 34 + Math.sin(a) * 19, u < 3 ? 5 : 3, COL[GOLD][9]);
    }
    if (t % 16 < 8) spark(34, 34, t % 16 < 4 ? 7 : 5, COL[GOLD][8]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return sand_mandala_hi;
},
function(){
const flower_chozu_hi = (() => {
  // 花手水の水盤　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const stone = ramp("1e1c2a 383446 565264 787486 9e9aaa c8c4cc e8e4e8", 18);
  const water = ramp("0c1c48 16306c 2850a0 3a86d8 6cc0f0 bdeaff", 16);
  const leaf = ramp("0e3c24 1f6b3c 359a45 6cc74e b4e86a", 10);
  const moss = ramp("14432f 2a7c3c 6cc74e a8e260", 8);
  const gold = ramp("8a5412 cf8d1e ffc63a ffe466 fff7bd", 8);
  const HY = [ramp("1c2a5e 2850a0 3a86d8 6cc0f0 bdeaff ffffff", 12), ramp("3a1f5c 5e3390 8a52c4 b884e6 e2c4fa ffffff", 12), ramp("8e2a5a c8487e ee74a0 ffa6c0 ffd8e0 ffffff", 12)];
  const MUM = [ramp("8a5412 cf8d1e ffc63a ffe466 fff7bd", 12), ramp("6e0f1e a3162a d02432 ec3d3c ff9a82", 12), ramp("9a8a96 c8bcc4 ecdfe0 fbf6ee ffffff", 12)];
  const grit = (base) => (x, y) => base + (fbm(x * 0.14, y * 0.14) - 0.5) * 0.45 + (h2(x, y) > 0.92 ? 0.18 : h2(x, y) < 0.08 ? -0.18 : 0);
  const basin = layer(() => {
    const side = (lx, ly, x, y) => pick(stone, grit(cyl(lx, 2, 66) * 0.82 - (ly - 46) * 0.01)(x, y), x, y);
    ell(34, 46, 28, 16, (nx, ny, nz, lx, ly, x, y) => side(lx, ly, x, y));
    rect(6, 36, 56, 10, side);
    for (const [x, y, rx] of [[13, 52, 5.2], [19, 56, 4.2], [52, 50, 4.2], [9, 46, 3.2]]) {
      ell(x, y, rx, 2.4, (nx, ny, nz, lx, ly, px, py) => pick(moss, lt(nx, ny, nz) + (h2(px, py) - 0.5) * 0.6, px, py));
    }
    ell(34, 34, 28.5, 18, (nx, ny, nz, lx, ly, x, y, d) => pick(stone, grit(0.7 - nx * 0.14 - ny * 0.12 + (d > 0.93 ? -0.16 : 0))(x, y), x, y));
    ell(34, 34.5, 24.6, 15, (nx, ny, nz, lx, ly, x, y) => pick(stone, grit(0.3 + ny * 0.24)(x, y), x, y));
    ell(34, 34.8, 23.4, 14, (nx, ny, nz, lx, ly, x, y) => pick(water, 0.34 + ny * 0.3 + Math.sin(ly * 1.7 + Math.sin(lx * 0.4) * 2) * 0.06 - (ny < -0.7 ? 0.18 : 0), x, y, 0.05));
  });
  function hydrangea(cx, cy, r) {
    ell(cx - 6, cy + 2, 4.2, 2.7, (nx, ny, nz, lx, ly, x, y) => pick(leaf, lt(nx, ny, nz) + (Math.abs(ny + nx * 0.3) < 0.14 ? 0.25 : 0), x, y));
    ell(cx, cy, 7.6, 6.1, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) * 0.6 + 0.08, x, y));
    for (const [dx, dy] of [[-4.6, -1.8], [0.6, -3.8], [4.2, -1.6], [-1.6, 0.4], [2.6, 1.8], [-4.4, 2.2], [5, 2.6], [0.2, 3.6], [-2.4, -3.2], [1.4, -0.8]]) {
      const b = 0.6 - dx * 0.025 - dy * 0.055;
      for (const [px, py] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) {
        ell(cx + dx + px * 0.86, cy + dy + py * 0.86, 1.15, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(r, b - (nx * px + ny * py) * -0.14 - ny * 0.14, x, y));
      }
      dot(cx + dx, cy + dy, r[11], 2);
    }
  }
  function mum(cx, cy, r) {
    ell(cx + 6, cy + 2, 3.6, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(leaf, lt(nx, ny, nz) + (Math.abs(ny - nx * 0.3) < 0.14 ? 0.25 : 0), x, y));
    for (const [n, rx, ry, dy, b, w] of [[16, 6.6, 4.9, 0, 0.4, 1.15], [12, 5, 3.6, -0.6, 0.58, 1.05], [9, 3.2, 2.3, -1.1, 0.74, 0.9]]) {
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + n, ex = cx + Math.cos(a) * rx, ey = cy + dy + Math.sin(a) * ry;
        cap(cx, cy + dy, ex, ey, 0.5, w, (nx, ny, nz, u, s, lx, ly, x, y) => pick(r, b + u * 0.24 - s * 0.14 - Math.sin(a) * 0.08 + (Math.abs(s) > 0.72 ? -0.26 : 0), x, y));
      }
    }
    ell(cx, cy - 1.3, 1.9, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz) + ((x ^ y) & 1 ? 0.14 : -0.1), x, y));
  }
  const FL = [[hydrangea, HY[0]], [mum, MUM[0]], [hydrangea, HY[1]], [mum, MUM[1]], [hydrangea, HY[2]], [mum, MUM[2]]].map(([f, r]) => layer(() => f(34, 34, r)));
  const W1 = hex("#bdeaff"), W2 = hex("#6cc0f0"), W3 = hex("#3a86d8");
  function inWater(x, y) { return ((x - 34) / 23) * ((x - 34) / 23) + ((y - 34.8) / 13.6) * ((y - 34.8) / 13.6) < 1; }
  function render(t) {
    const ph = t / 48 * TAU;
    stamp(basin);
    for (let k = 0; k < 3; k++) {
      const r = 4 + ((t + k * 8) % 24) * 0.85;
      for (let a = 0; a < 190; a++) {
        const an = a / 190 * TAU, x = 34 + Math.cos(an) * r, y = 34.5 + Math.sin(an) * r * 0.6;
        if (inWater(x, y)) glint(x, y, r < 15 ? W1 : W2, r < 19 ? 2 : 1);
      }
    }
    const list = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.sin(ph) * 0.3;
      list.push([34 + Math.cos(a) * 17, 31.5 + Math.sin(a) * 10, i]);
    }
    list.push([34, 32 + Math.sin(ph * 2), 5]);
    list.sort((a, b) => a[1] - b[1]);
    list.forEach(([x, y, i]) => {
      const centre = Math.abs(x - 34) < 0.01 && Math.abs(y - 32) < 2;
      const d = Math.sin(ph * 2 + i * 1.8);
      stamp(FL[centre ? 1 : i], x - 34, y + d - 34);
    });
    const u = t % 24;
    if (u < 10) {
      const y = 6 + u * u * 0.22;
      obj(() => { ell(51.4, y + 0.6, 1.1, 1.4, W2); poly([[50.4, y + 0.2], [51.4, y - 2.6], [52.4, y + 0.2]], W3); dot(51, y + 0.2, WHITE, 2); });
    } else if (u < 15) {
      const k = u - 9;
      for (const [a, b, c] of [[-1, -1, W1], [1, -1, W1], [0, -1.4, WHITE], [-1.4, -0.2, W2], [1.4, -0.2, W2]]) glint(51 + a * k, 27 + b * k, c);
    }
    for (const [x, y, o] of [[19, 22, 0], [47, 40, 8], [27, 44, 16], [41, 21, 4]]) if ((t + o) % 24 < 6) spark(x, y, (t + o) % 24 < 3 ? 5 : 3, W1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return flower_chozu_hi;
},
function(){
const calavera_hi = (() => {
  // 花飾りの祝祭ドクロ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const bone = ramp("7a6676 a8929a cdbab4 e8dcca f8f0e2 ffffff", 20);
  const dk = ramp("0e0814 1c1224 34203c 503456", 8);
  const teal = ramp("0e3c48 1f7c86 3fc4c8 a8f4ee", 8);
  const EYE = [ramp("6e0f1e a3162a d02432 ec3d3c ff9a82", 10), ramp("3a1f5c 5e3390 8a52c4 b884e6 e2c4fa", 10)];
  const orange = ramp("6a200c a83c10 e0641a ff9c32 ffc46a ffe8a8", 14);
  const pink = ramp("5a1438 8e2a5a c8487e ee74a0 ffa6c0 ffd8e0", 14);
  const gold = ramp("8a5412 cf8d1e ffc63a ffe466 fff7bd", 8);
  const green = ramp("0e3c24 1f6b3c 359a45 6cc74e b4e86a", 10);
  const skull = layer(() => {
    const paint = (lx, ly, x, y) => {
      const nx = (lx - 34) / 26, ny = (ly - 34) / 32;
      let v = 0.86 - nx * 0.24 - Math.max(0, ny) * 0.2 - (nx * nx + ny * ny) * 0.14 + (h2(x, y) - 0.5) * 0.06;
      if (h2(x + 3, y + 5) > 0.975) v = 1;
      return pick(bone, v + 0.08, x, y);
    };
    ell(34, 31, 23, 21, (nx, ny, nz, lx, ly, x, y) => paint(lx, ly, x, y));
    poly([[20, 40], [48, 40], [46, 56], [41, 61], [27, 61], [22, 56]], paint);
    line(16, 41, 20, 46, bone[5], 2); line(20, 46, 22, 46, bone[5], 2); line(52, 41, 48, 46, bone[4], 2); line(48, 46, 46, 46, bone[3], 2);
    for (const ex of [23, 45]) {
      ell(ex, 34, 9.2, 8.7, (nx, ny, nz, lx, ly, x, y) => pick(teal, 0.6 - ny * 0.3 - nx * 0.2, x, y));
      ell(ex, 34, 8, 7.5, (nx, ny, nz, lx, ly, x, y) => pick(dk, 0.2 + ny * 0.34 + nx * 0.14, x, y));
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU;
        ball(ex + Math.cos(a) * 9.8, 34 + Math.sin(a) * 9.3, 1.1, 1.1, pink, k % 2 ? -0.1 : 0.14);
      }
    }
    poly([[34, 39], [38, 46], [35, 47], [34, 45], [33, 47], [30, 46]], (lx, ly, x, y) => pick(dk, 0.1 + (ly - 39) * 0.06, x, y));
    for (let i = 0; i <= 44; i++) {
      const x = 25 + i * 18 / 44;
      dot(x, 52 + 1.5 * (1 - Math.pow((x - 34) / 9, 2)), dk[4], 2);
    }
    for (let x = 27; x <= 41; x += 3.5) { line(x, 50, x, 56, dk[4], 2); line(x + 0.8, 50.6, x + 0.8, 55.4, bone[19]); }
    ell(34, 58.5, 3.2, 1.6, (nx, ny, nz, lx, ly, x, y) => pick(teal, lt(nx, ny, nz) + 0.1, x, y));
    for (const [dx, dir] of [[18, -1], [50, 1]]) {
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; ell(dx + Math.cos(a) * 1.5, 49 + Math.sin(a) * 1.5, 1.1, 1.1, pink[8]); }
      dot(dx, 49, gold[5], 3);
      line(dx, 47, dx + dir * 1.4, 44.6, green[6], 2);
      ell(dx - dir * 3, 51.4, 1.7, 0.9, teal[3]); ell(dx - dir * 2, 52.8, 1, 0.8, teal[5]);
    }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU - Math.PI / 2; ball(34 + Math.cos(a) * 3.2, 22.4 + Math.sin(a) * 3.2, 1.8, 1.8, teal, 0.1); }
    ball(34, 22.4, 1.8, 1.8, gold);
    for (const s of [-1, 1]) {
      line(34 + s * 10, 22.4, 34 + s * 8, 20.6, pink[7], 2); line(34 + s * 8, 20.6, 34 + s * 5.6, 20.6, pink[7], 2);
      dot(34 + s * 11, 23.6, pink[9], 3); ell(34 + s * 7, 23.4, 1.6, 0.9, green[7]);
    }
    ell(34, 28, 0.9, 1.4, pink[7]); dot(32.6, 27, pink[9], 2); dot(35.4, 27, pink[9], 2);
  });
  function eyeFlower(ex, r, spin) {
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + spin - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      ell(ex + ca * 3.8, 34 + sa * 3.6, 2.5, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(r, 0.56 + (nx * ca + ny * sa) * 0.22 - ny * 0.2, x, y));
      line(ex + ca * 2, 34 + sa * 2, ex + ca * 4.8, 34 + sa * 4.6, r[2]);
    }
    ball(ex, 34, 2.4, 2.4, gold);
    dot(ex - 0.3, 33.6, WHITE, 2);
  }
  function marigold(cx, cy, r, p) {
    ell(cx, cy, r, r * 0.85, (nx, ny, nz, lx, ly, x, y) => pick(p, 0.24 - ny * 0.14 + (h2(x, y) - 0.5) * 0.2, x, y));
    for (const [n, rr, pr, b] of [[11, r - 1.4, 1.75, 0.5], [8, r - 2.8, 1.65, 0.66], [5, r - 4.4, 1.5, 0.78]]) {
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + n * 0.7, px = cx + Math.cos(a) * rr, py = cy - (11 - n) * 0.1 + Math.sin(a) * rr * 0.85;
        ell(px, py, pr, pr * 0.92, (nx, ny, nz, lx, ly, x, y) => pick(p, b - ny * 0.26 - nx * 0.1 - Math.sin(a) * 0.06, x, y));
      }
    }
    dot(cx, cy - 0.8, gold[5], 3);
  }
  const crownL = layer(() => {
    for (const [cx, cy, rx] of [[9, 24, 4.2], [59, 24, 4.2], [19, 11, 3.2], [49, 11, 3.2]]) {
      ell(cx, cy, rx, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(green, lt(nx, ny, nz) + (Math.abs(ny) < 0.14 ? -0.25 : 0), x, y));
    }
  });
  const flowers = [[12, 20, 6, orange], [56, 20, 6, orange], [17, 14, 6, pink], [51, 14, 6, pink], [25, 11, 7, orange], [43, 11, 7, orange], [34, 10, 7.5, orange]].map(q => layer(() => marigold(q[0], q[1], q[2], q[3])));
  function render(t) {
    stamp(skull);
    const spin = t / 48 * Math.PI * 4 / 5;
    obj(() => eyeFlower(23, EYE[0], spin));
    obj(() => eyeFlower(45, EYE[1], -spin));
    stamp(crownL);
    for (const f of flowers) stamp(f);
    for (let i = 0; i < 6; i++) {
      const u = (t + i * 8) % 48;
      const x = [9, 57, 12, 55, 9, 57][i] + 1.5 * Math.sin(u / 5 + i), y = 18 + u * 0.85;
      const flip = Math.sin(u * Math.PI / 4), r = i % 3 === 2 ? pink : orange;
      obj(() => ell(x + 0.6, y + 0.6, 0.6 + Math.abs(flip) * 1.3, 1.7 - Math.abs(flip) * 0.5, (nx, ny, nz, lx, ly, px, py) => pick(r, 0.66 - ny * 0.24 + flip * 0.14, px, py)));
    }
    if (t % 24 < 6) spark(19, 26, t % 24 < 3 ? 5 : 3, hex("#bdeaff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return calavera_hi;
}
]);
