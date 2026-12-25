window.pixelBatch("4191-hi",[
function(){
const morin_khuur_hi = (() => {
  // 馬頭琴　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }

  const green = ramp("0a2c24 14503c 1e7450 30a066 7cd894 c4f4cc", 18);
  const wood = ramp("2a1410 4a2418 7a3e22 a85e30 d8925a f4bc84", 16);
  const ivory = ramp("8c7ca0 b4a8c0 d8d0e0 f2ecf4 ffffff", 14);
  const gold = ramp("6a4008 b47814 e0a424 ffcb3d fff09a", 12);
  const bowW = ramp("5a2c18 9a5428 d8924c f4c080", 10);
  const K = hex("#251728"), white = hex("#ffffff"), cream = hex("#fff0c8"), under = hex("#4a2a30"), hair = hex("#fff8e4"), rose = hex("#c4808c"), eyeC = hex("#5a3a50");
  const violin = bake(() => {
    part(() => rr(31, 16, 38.4, 38, 0.6, (lx, ly, x, y) => {
      const u = (lx - 31) / 7.4;
      return pick(wood, 0.82 - Math.abs(u - 0.32) * 1.1 + (vn(lx * 2.2, ly * 0.16) - 0.5) * 0.3, x, y);
    }));
    part(() => {
      poly([[35, 5.6], [38.4, 2.4], [39.6, 8.6]], (lx, ly, x, y) => pick(ivory, 0.66, x, y));
      poly([[29, 20.5], [30, 11.5], [27, 10.4], [20, 16.4], [16, 15.4], [15.6, 11], [19, 8.4], [24, 6], [30, 5], [31.2, 2.4], [34.6, 6], [39.4, 9], [41.6, 15], [40.4, 21.5]], (lx, ly, x, y) => {
        let v = 0.98 - Math.max(0, lx + ly - 34) / 46 + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.12;
        if (lx < 26 && ly > 13.6) v -= 0.16;
        return pick(ivory, v, x, y);
      });
    });
    for (let k = 0; k < 4; k++) cap(35.4 + k * 0.9, 6.6 + k * 2.6, 39 + k * 0.35, 10.6 + k * 2.9, 0.85, 0.3, (nx, ny, nz, t, s, lx, ly, x, y) => pick(ivory, 0.3 - s * 0.24 + t * 0.14, x, y));
    cap(34.4, 8.6, 36.6, 12.6, 0.55, 0.3, ivory[3]);
    ell(28.3, 9.8, 1.4, 1.7, K);
    blk(27.5, 8.8, white);
    cap(26.2, 7.8, 30.2, 7.6, 0.4, 0.3, ivory[1]);
    ell(18, 12.4, 0.8, 0.6, eyeC);
    cap(16.8, 14.2, 21.4, 13.2, 0.45, 0.3, rose);
    cap(23, 15.4, 27, 11.6, 0.3, 0.3, ivory[4]);
    for (const q of [[23.5, 24.5, 31.5, 25.5], [45.5, 29.5, 38.5, 30.5]]) {
      part(() => {
        cap(q[0], q[1], q[2], q[3], 1.25, 1.1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(bowW, lt(nx, ny, nz), x, y));
        ell(q[0], q[1], 2.6, 3.1, (nx, ny, nz, lx, ly, x, y, d) => pick(wood, d > 0.3 && d < 0.5 ? 0.14 : lt(nx, ny, nz) * 0.9 + 0.05, x, y));
      });
    }
    part(() => poly([[19, 34], [49.5, 34], [55.5, 62], [13, 62]], (lx, ly, x, y) => {
      const left = 19 - (ly - 34) * 0.214, right = 49.5 + (ly - 34) * 0.214;
      const d = Math.min(lx - left, right - lx, ly - 34, 62 - ly);
      if (d < 2.6) {
        const lit = lx - left === d || ly - 34 === d;
        return pick(gold, (lit ? 0.84 : 0.34) + (d > 1.9 ? -0.24 : 0) + (d < 0.7 ? -0.1 : 0), x, y);
      }
      const t = (lx - left) / (right - left) + (ly - 34) / 70;
      let v = 1.05 - t * 0.82 + (vn(lx * 1.4, ly * 0.18) - 0.5) * 0.16;
      if (d < 3.4) v -= 0.14;
      return pick(green, v, x, y);
    }));
    for (const s of [-1, 1]) {
      const cx = 34.5 + s * 10;
      cap(cx, 39, cx + s * 2, 42, 0.75, 0.75, K);
      cap(cx + s * 2, 42, cx, 46.5, 0.75, 0.75, K);
      ell(cx - s * 0.2, 38.8, 1, 1, K); ell(cx - s * 0.2, 46.7, 1, 1, K);
      cap(cx + s * 2.9, 40.5, cx + s * 2.9, 43.5, 0.3, 0.3, green[13]);
    }
    part(() => rr(29, 54, 40.4, 57, 1.2, (lx, ly, x, y) => pick(ivory, ly < 55.2 ? 0.95 : 0.6, x, y)));
    part(() => rr(31, 59, 38.4, 62, 1.2, (lx, ly, x, y) => pick(wood, ly < 60.2 ? 0.7 : 0.34, x, y)));
  });
  const bow = bake(() => {
    part(() => cap(14.5, 52.5, 55.5, 47.5, 1.1, 1.1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(wood, lt(nx, ny, nz) + (t < 0.3 ? 0 : 0.2), x, y)));
    cap(16.5, 54.5, 53.5, 50.5, 0.45, 0.45, hair);
    part(() => rr(11, 50, 16.2, 56.2, 1.4, (lx, ly, x, y, d, gx, gy) => pick(bowW, 0.45 - gy * 0.35 - gx * 0.2, x, y)));
    ell(13.5, 53, 1.1, 1.1, gold[9]);
  });
  const notes = ["#4ab8e8", "#ff76ac"].map((h, i) => bake(() => {
    const c = hex(h), x = 12, y = 20;
    part(() => {
      ell(x, y, 2.5, 1.9, (nx, ny, nz) => (ny + nx < -0.55 ? mix(c, white, 0.55) : c));
      rr(x + 1.1, y - 7.5, x + 2.6, y, 0.3, c);
      cap(x + 2, y - 7, x + 5.2, y - 4, 0.95, 0.5, c);
    });
  }));
  function render(f, ph) {
    blit(violin);
    for (const s of [[32.6, white], [36.4, cream]]) {
      const off = s[0] < 34 ? 0 : 2;
      for (let y = Math.round(22 * Z); y <= Math.round(54.5 * Z); y++) {
        const ly = (y + 0.5) / Z;
        const v = Math.sin((ly - 22) / 32.5 * Math.PI) * Math.sin(ph * 8 + off) * 1.3;
        const x = Math.round((s[0] + v) * Z);
        dot(x, y, s[1]); dot(x + 1, y, under);
      }
    }
    blit(bow, Math.round(5 * Math.sin(ph * 2) * Z), 0);
    blit(notes[0], Math.round(-2.6 * Z), Math.round((13.5 - (f % 24) / 3) * Z));
    blit(notes[1], Math.round(40.4 * Z), Math.round((0.5 - ((f + 12) % 24) / 3) * Z));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return morin_khuur_hi;
},
function(){
const wind_chime_bars_hi = (() => {
  // ウインドチャイム　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const gold = ramp("5e3608 9a6010 d8961e ffcf3c fff6b4 ffffff", 18);
  const wood = ramp("3a1c10 7a3e22 a85e30 c4783c e8b070 ffd8a0", 16);
  const edge = hex("#4a2410"), cordC = hex("#c8c0dc"), rope = hex("#8a6a4a"), ropeL = hex("#c4a478"), knot = hex("#5a3418"), hole = hex("#4a2418"), spk = hex("#ffcf3c"), dust = hex("#ffb81e"), dustL = hex("#fff09a");
  const beam = bake(() => {
    part(() => rr(5, 12, 63, 19, 3, (lx, ly, x, y, d, gx, gy) => {
      const grain = Math.sin(ly * 3.6 + vn(lx * 0.16, ly * 0.5) * 6);
      let v = 0.82 - (ly - 12) * 0.095 - (lx - 34) / 300 + (grain > 0.75 ? -0.18 : 0) + (h2(x, y) - 0.5) * 0.07;
      if (d < 1 && gy < 0) v += 0.16;
      if (lx < 8 || lx > 60) v -= Math.abs(Math.hypot((lx < 8 ? lx - 7 : lx - 61) * 1.3, ly - 15.5) % 1.3 - 0.6) < 0.25 ? 0.16 : 0;
      return pick(wood, v, x, y);
    }));
    for (let i = 0; i < 10; i++) ell(10.5 + i * 5.4, 16.5, 0.75, 0.75, hole);
  });
  function render(f) {
    part(() => {
      for (const x of [14.5, 54.5]) cap(x, 13, 34.5, 6.5, 0.6, 0.6, (nx, ny, nz, t, s, lx, ly, px, py) => ((px + py) % 5 < 2 ? ropeL : rope));
    }, 0.3, knot);
    part(() => ell(34.5, 7.3, 2.8, 2.8, (nx, ny, nz, lx, ly, x, y, d) => (d < 0.18 ? knot : pick(gold, lt(nx, ny, nz), x, y))));
    for (let i = 0; i < 10; i++) {
      const x0 = 9 + i * 5.4, len = 36 - i * 2.1;
      const d = ((f - i * 3) % N + N) % N;
      const env = d < 20 ? 1 - d / 20 : 0;
      const sw = Math.sin(d * 0.8) * 3.2 * env;
      const top = 22, bot = top + len;
      cap(x0 + 1.6, 18.5, x0 + 1.6 + sw * 0.2, top + 1, 0.28, 0.28, cordC);
      part(() => poly([[x0 + sw * 0.2, top], [x0 + 3.5 + sw * 0.2, top], [x0 + 3.5 + sw, bot], [x0 + sw, bot]], (lx, ly, x, y) => {
        const k = (ly - top) / len, u = (lx - x0 - sw * (0.2 + 0.8 * k)) / 3.5;
        let v = 0.96 - u * 0.82 + (u > 0.82 ? 0.12 : 0) + (vn(u * 7 + i, ly * 0.06) - 0.5) * 0.12;
        if (Math.abs(u - 0.28) < 0.09) v += 0.16;
        if (ly < top + 0.8 || ly > bot - 0.8) v += ly < top + 0.8 ? 0.1 : -0.28;
        if (d < 6) { const g = (ly - top - d * 5 + 68) % 17; if (g < 5) v += 0.45 - Math.abs(g - 2.5) * 0.08; }
        return pick(gold, v, x, y);
      }), 0.3, edge);
      ell(x0 + 1.75 + sw * 0.22, top + 1.8, 0.65, 0.65, knot);
      if (d < 8) spark(x0 + 1.8 + sw, bot + 2.4, d < 4 ? 6 : 3, spk);
    }
    blit(beam);
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % N) / N;
      const x = 7 + p * 53, y = 60.5 - p * 12 + Math.sin(p * 12 + k) * 2;
      spark(x, y, k % 2 ? 4 : 2, dust, dustL);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wind_chime_bars_hi;
},
function(){
const boombox_hi = (() => {
  // ラジカセ　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }

  const silver = ramp("464a68 6a6e90 989ebc c8cee4 f2f5ff ffffff", 20);
  const dark = ramp("14101f 1c1830 2e2846 48406a 7a70a0 a89ed0", 16);
  const red = ramp("7a0c24 b81a30 e83440 ff8a74", 8);
  const cass = ramp("b09c74 d8c494 f4e4c0 fffbe8", 8);
  const orange = hex("#e8703c"), reel = hex("#3a3450"), white = hex("#ffffff"), lcd = hex("#20283c"), green = hex("#54e88a"), greenD = hex("#2a8c5c"), yel = hex("#ffd23c"), yelD = hex("#c08c14");
  const spkCx = [18.5, 49.5];
  const shell = bake(() => {
    part(() => cap(52.5, 26.5, 59.5, 12.5, 0.75, 0.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(silver, 0.7 - s * 0.3, x, y)));
    part(() => ell(59.5, 12.5, 1.9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(nx, ny, nz) + 0.1, x, y)));
    part(() => {
      for (const bx of [15, 49]) rr(bx, 17, bx + 4.4, 28, 1, (lx, ly, x, y) => pick(silver, 0.9 - Math.abs((lx - bx) / 4.4 - 0.32) * 1.2, x, y));
      rr(15, 15, 53.4, 21, 2.4, (lx, ly, x, y) => pick(dark, ly < 16.2 ? 0.82 : ly < 17.4 ? 0.62 : 0.42 - ((x % 4 < 2 && lx > 24 && lx < 45 && ly > 18) ? 0.2 : 0), x, y));
    });
    part(() => { rr(10, 58, 19, 62, 1, (lx, ly, x, y) => pick(dark, ly < 60.5 ? 0.45 : 0.25, x, y)); rr(49, 58, 58, 62, 1, (lx, ly, x, y) => pick(dark, ly < 60.5 ? 0.45 : 0.25, x, y)); });
    part(() => rr(5, 25, 63.4, 59.5, 5.4, (lx, ly, x, y, d, gx, gy) => {
      let v = ly < 33.4 ? 0.74 : ly > 48.5 ? 0.46 : 0.6;
      if (d < 2.4) v += (-gx * 0.5 - gy * 0.8) * (1 - d / 2.4) * 0.4;
      if (Math.abs(ly - 33.4) < 0.3 || Math.abs(ly - 55.6) < 0.3) v -= 0.22;
      v += (vn(x * 0.07, y * 1.2) - 0.5) * 0.12 - (lx - 34) / 320;
      return pick(silver, v, x, y);
    }));
    for (const q of [[9, 29], [59.5, 29], [9, 55.5], [59.5, 55.5]]) { ell(q[0], q[1], 0.9, 0.9, silver[3]); blk(q[0] - 0.3, q[1] - 0.3, silver[17], 1, 1); }
    part(() => rr(30, 33.5, 39.4, 47, 1.4, (lx, ly, x, y, d) => pick(dark, d < 0.8 ? 0.5 : 0.24, x, y)));
    rr(31, 35, 38.4, 45.6, 0.6, (lx, ly, x, y) => (ly < 37 ? (ly < 36 ? mix(orange, white, 0.3) : orange) : pick(cass, 0.75 - (lx - 31) * 0.04, x, y)));
    part(() => rr(29, 50, 40.4, 55.6, 1, lcd));
  });
  const speakers = [0, 1, 2].map(beat => bake(() => {
    for (const cx of spkCx) {
      part(() => ell(cx, 44.5, 11.8, 11.8, (nx, ny, nz, lx, ly, x, y, d) => {
        if (d > 0.8) return pick(silver, 0.45 + (nx + ny) * -0.3, x, y);
        return pick(dark, 0.5 + (nx + ny) * 0.16 - ((x % 3 === 0 && y % 3 === 0) ? 0.2 : 0), x, y);
      }));
      const R = 8.6 + beat * 0.6;
      part(() => ell(cx, 44.5, R, R, (nx, ny, nz, lx, ly, x, y, d) => {
        const r = Math.sqrt(d);
        let v = 0.3 + (nx + ny) * 0.3 * (r > 0.8 ? -1 : 1) + (r > 0.8 ? 0.14 : 0);
        if (Math.abs(r - 0.68) < 0.05) v += 0.2;
        return pick(dark, v + (h2(x, y) - 0.5) * 0.06, x, y);
      }));
      const c = 3.6 + beat * 0.5;
      part(() => ell(cx, 44.5, c, c, (nx, ny, nz, lx, ly, x, y) => pick(silver, lt(nx, ny, nz) * 0.95 + 0.06, x, y)));
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU;
        blk(cx + Math.cos(a) * 6.6 - 0.4, 44.5 + Math.sin(a) * 6.6 - 0.4, k >= 6 && k < 10 ? dark[15] : dark[11]);
      }
    }
  }));
  const notes = [["#ff76ac", 8.5, 21.5, 0], ["#4ab8e8", 28.5, 13.5, 1.6], ["#ffc41e", 41.5, 13.5, 3.1]].map(n => [bake(() => {
    const c = hex(n[0]), x = n[1], y = n[2];
    part(() => {
      ell(x, y, 2.7, 2.1, (nx, ny) => (ny + nx < -0.55 ? mix(c, white, 0.55) : c));
      rr(x + 1.2, y - 7.2, x + 2.8, y, 0.3, c);
      cap(x + 2, y - 7, x + 5.4, y - 4, 0.95, 0.5, c);
    });
  }), n[3]]);
  function render(f, ph) {
    const beat = f % 8 < 2 ? 2 : f % 8 < 4 ? 1 : 0;
    blit(shell);
    for (let i = 0; i < 5; i++) {
      const down = Math.floor(f / 12) % 5 === i ? 1 : 0;
      part(() => rr(21 + i * 6, 27 + down, 25.4 + i * 6, 30.4, 0.8, (lx, ly, x, y) => (i === 0 ? pick(red, ly < 28.2 + down ? 0.95 : 0.55, x, y) : pick(dark, ly < 28.2 + down ? 0.84 : 0.55, x, y))));
    }
    blit(speakers[beat]);
    const rot = f * TAU / 12;
    for (const cy of [39.5, 43.5]) {
      part(() => ell(34.7, cy, 1.85, 1.85, reel), 0.3, cass[0]);
      for (let k = 0; k < 3; k++) blk(34.7 + Math.cos(rot + k * TAU / 3) * 1.05 - 0.4, cy + Math.sin(rot + k * TAU / 3) * 1.05 - 0.4, white);
    }
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.round(1.4 + 1.4 * Math.sin(ph * 6 + i * 2));
      for (let j = 0; j < h; j++) blk(29.8 + i * 2.1, 54 - j * 1.1, i > 2 ? (j === h - 1 ? yel : yelD) : (j === h - 1 ? green : greenD), 4, 2);
    }
    for (const n of notes) blit(n[0], 0, -Math.round(Math.abs(Math.sin(ph * 3 + n[1])) * 3 * Z));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boombox_hi;
},
function(){
const pager_beeper_hi = (() => {
  // ポケットベル　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const blue = ramp("0c1e56 14327c 2058b4 3684e0 78c0ff d0f0ff ffffff", 20);
  const silver = ramp("5c648c 8890b0 b8c0dc e0e6fa ffffff", 12);
  const bez = ramp("181a30 2c3050 484e74 6c749c", 10);
  const lcdOff = ramp("306444 4c9460 70b878 90d098 b8ecb8", 12);
  const lcdOn = ramp("5cb064 8ce878 c4ff9c f0ffd8", 12);
  const ink2 = hex("#1c4a34"), led = hex("#ff5a4a"), ledOff = hex("#8c1830"), white = hex("#ffffff"), o1 = hex("#f0a020"), o2 = hex("#ffd23c"), circ = hex("#1c4c9c");
  const pager = bake(() => {
    part(() => rr(20, 11, 48.4, 19, 3, (lx, ly, x, y) => pick(silver, ly < 12.4 ? 0.95 : ly < 14.2 ? 0.7 : 0.34 - ((x % 6 < 2) ? 0.14 : 0), x, y)));
    part(() => rr(11, 16, 57.4, 56.5, 10.4, (lx, ly, x, y, d, gx, gy) => {
      let v = 0.56 - (ly - 36) / 190 - (lx - 34) / 200;
      if (d < 4.6) v += (-gx * 0.55 - gy * 0.75) * (1 - d / 4.6) * 0.5;
      if (Math.abs(d - 5) < 0.35) v += (gx + gy) * 0.1 + 0.05;
      const trace = (lx > 18 && lx < 27 && Math.abs(ly - 49) < 0.45) || (Math.abs(lx - 27) < 0.45 && ly > 45 && ly < 49.4) || (((lx - ly + 40) % 11 < 0.7) && ly > 43 && d > 5);
      if (trace) v -= 0.13;
      if (Math.hypot(lx - 20.5, ly - 52) < 1.2 || Math.hypot(lx - 48, ly - 50) < 1) v -= 0.16;
      return pick(blue, v + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09, x, y);
    }));
    cap(15.4, 30, 15.4, 42, 0.5, 0.5, blue[17]);
    cap(17.5, 20.5, 26.5, 18.2, 0.6, 0.45, blue[18]);
    part(() => rr(17, 22, 51.4, 41.4, 3.2, (lx, ly, x, y, d, gx, gy) => pick(bez, d < 1.1 ? 0.62 + (gx + gy) * 0.3 : 0.24, x, y)));
    part(() => { cap(48.5, 56.5, 52.5, 60.5, 0.8, 0.8, silver[7]); cap(52.5, 60.5, 56.5, 59.5, 0.8, 0.8, silver[8]); ell(56.8, 59.4, 1.4, 1.4, silver[9]); });
  });
  const screens = [false, true].map(glow => bake(() => {
    rr(19, 24, 49.4, 39.4, 1, (lx, ly, x, y) => {
      const r = glow ? lcdOn : lcdOff;
      let v = ly < 25.6 ? 0.22 : 0.6 + (y % 3 === 0 ? -0.08 : 0) + (x % 3 === 0 ? -0.04 : 0);
      const g = lx - (45.5 - (ly - 24));
      if (g > 0 && g < 3.6) v += 0.28;
      return pick(r, v, x, y, 0.04);
    });
  }));
  const buttons = [0, 1].map(down => bake(() => {
    for (const bx of [22, 36]) {
      const d0 = bx === 36 ? down : 0;
      part(() => rr(bx, 45 + d0, bx + 11.4, 51.4, 2.2, (lx, ly, x, y, d, gx, gy) => pick(silver, 0.7 - gy * 0.36 - gx * 0.14 + (d > 1.2 ? 0.06 : 0), x, y)));
      cap(bx + 3.6, 48.2 + d0 * 0.6, bx + 7.8, 48.2 + d0 * 0.6, 0.45, 0.45, silver[2]);
    }
  }));
  function render(f) {
    const buzz = f % 32 < 24;
    const dx = buzz ? [-2, 0, 2, 0][f % 4] : 0, px = Math.round(dx * Z), d = px / Z;
    blit(pager, px, 0);
    const glow = buzz && f % 8 < 5;
    blit(screens[glow ? 1 : 0], px, 0);
    let lx0 = 0, ly0 = 0;
    for (let x = 21; x <= 46.5; x += 0.5) {
      const u = x + f * 2;
      const y = 31.5 + (buzz ? Math.sin(u * 0.7) * 4 * (0.5 + 0.5 * Math.sin((x - 21) / 25 * Math.PI)) : 0);
      if (x > 21) cap(lx0, ly0, x + d + 0.5, y, 0.55, 0.55, ink2);
      lx0 = x + d + 0.5; ly0 = y;
    }
    for (let k = 0; k < 3; k++) rr(21.3 + d + k * 3, 36, 23.6 + d + k * 3, 38.2, 0.3, ink2);
    blit(buttons[!buzz && f % 8 < 4 ? 1 : 0], px, 0);
    const on = buzz && f % 4 < 2;
    part(() => ell(50.5 + d, 45.5, 2.3, 2.3, (nx, ny, nz) => (nx + ny < -0.6 ? white : on ? led : nx + ny > 0.6 ? bez[2] : ledOff)));
    if (on) spark(50.5 + d, 45.5, 5, led);
    if (buzz) {
      const out = Math.floor(f / 3) % 2;
      for (const s of [-1, 1]) {
        for (let y = 24; y <= 46; y += 0.4) {
          const x = 34.5 + s * (27 + out + Math.sin(y * 0.9 + f) * 1.2);
          blk(x - 0.4, y, o1);
          blk(x - 0.4 + s * 0.8, y, o2);
        }
      }
      cap(12.5, 14.5, 8.5, 9.5, 0.9, 0.45, o1);
      cap(56.5, 14.5, 60.5, 9.5, 0.9, 0.45, o1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pager_beeper_hi;
},
function(){
const roof_tiles_kawara_hi = (() => {
  // 屋根瓦　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const ibushi = ramp("20223a 2c3048 444a68 60698a 828cac aab4d0 d8e0f4 ffffff", 29);
  const flash = hex("#d8f4ff"), line = hex("#14162a");
  const lv = new Int8Array(size * size).fill(-1);
  const enc = new Uint32Array(33);
  for (let i = 0; i < 33; i++) enc[i] = pack(i + 1, 0, 0);
  const put = (k, x, y) => enc[cl(Math.round(k * 4 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2), 0, 28)];
  const map = bake(() => {
    const tile = (x0, y0, w, phase) => {
      const top = x => y0 + Math.sin((x - x0) / 15 * TAU + phase) * 3.4;
      part(() => area(x0, y0 - 5, x0 + w, y0 + 16.5, (lx, ly, x, y) => {
        const r = ly - top(lx);
        if (r < 0 || r > 12.6) return 0;
        const slope = Math.cos((lx - x0) / 15 * TAU + phase);
        let k = r > 8.8 ? (r > 10.8 ? 1 : 2.2) : r > 8 ? 0 : r < 1 ? 4.4 : 3.1 - (r - 4) * 0.08;
        if (k > 0) k -= slope * 1.5;
        k += (vn(lx * 0.6, ly * 0.6) - 0.5) * 0.9 + (h2(x, y) - 0.5) * 0.5;
        return put(k, x, y);
      }), 0, enc[0]);
    };
    tile(12, 13, 49, 0.6);
    tile(8, 25, 51.5, 0.6);
    tile(14, 38, 49.5, 0.6);
    part(() => rr(10, 51, 62, 60.5, 3.4, (lx, ly, x, y, d, gx, gy) => {
      let k = ly < 53 ? 4.2 : ly > 57.5 ? 1.3 : 2.4;
      if (d < 1.4) k -= (gx * 0.6 + gy * 0.8) * 1.2;
      if (Math.abs(ly - 55.6) < 0.3 || (lx % 13) < 0.5) k -= 1.1;
      return put(k + (vn(lx * 0.7, ly * 0.9) - 0.5) * 0.9, x, y);
    }), 0, enc[0]);
    part(() => ell(19.5, 48.5, 14.2, 14.2, (nx, ny, nz, lx, ly, x, y, dd) => {
      const d = Math.sqrt(dd) * 14.2;
      let k = d > 11.2 ? 3 : d > 9.2 ? 1 : d > 7.6 ? 4 : 2.2;
      k += (-nx - ny) * (d > 11.2 || d < 7.6 ? 1.1 : d > 9.2 ? -0.7 : 0.8);
      return put(k + (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.9 + (h2(x, y) - 0.5) * 0.4, x, y);
    }), 0, enc[0]);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 - 0.5, hx = 19.5 + Math.cos(a) * 3.4, hy = 48.5 + Math.sin(a) * 3.4;
      for (let k = 0; k < 9; k++) {
        const q = a + k * 0.21, q2 = q + 0.21;
        cap(19.5 + Math.cos(q) * (3.6 + k * 0.28), 48.5 + Math.sin(q) * (3.6 + k * 0.28), 19.5 + Math.cos(q2) * (3.9 + k * 0.28), 48.5 + Math.sin(q2) * (3.9 + k * 0.28), 1.1 - k * 0.09, 1 - k * 0.09, enc[20]);
      }
      ell(hx, hy, 2.3, 2.3, (nx, ny, nz, lx, ly, x, y) => put(3.2 + lt(nx, ny, nz) * 2.8, x, y));
    }
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      ell(19.5 + Math.cos(a) * 10.2, 48.5 + Math.sin(a) * 10.2, 1, 1, enc[21]);
      blk(19.3 + Math.cos(a) * 10.2, 48.3 + Math.sin(a) * 10.2, enc[27], 1, 1);
    }
  });
  for (let i = 0; i < size * size; i++) if (map.d[i]) lv[i] = (map.d[i] & 255) - 1;
  const q = [[30.5, 11.5], [50.5, 23.5], [23.5, 35.5], [46.5, 38.5], [14.5, 41.5], [55.5, 52.5]];
  function render(f) {
    const sweep = f / N * 96 - 14, b = map.bb;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * size + x, k = lv[i];
        if (k < 0) continue;
        const d = Math.abs((x + 0.5) / Z + ((y + 0.5) / Z - 40) * 0.6 - sweep);
        const boost = k === 0 ? 0 : d < 1.4 ? 9 : d < 3 ? 6 : d < 5.4 ? (B4[(y & 3) * 4 + (x & 3)] < 16 - d * 2.6 ? 6 : 3) : 0;
        tg[i] = k === 0 ? line : ibushi[k + boost > 28 ? 28 : k + boost];
      }
    }
    for (const p of q) {
      const d = Math.abs(p[0] + (p[1] - 40) * 0.6 - sweep);
      if (d < 8) spark(p[0], p[1], d < 3 ? 8 : 3, flash);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roof_tiles_kawara_hi;
},
function(){
const rock_salt_block_hi = (() => {
  // 岩塩の塊　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const salt = ramp("8c3850 b4546a d8786c f09c7c ffbe98 ffdcbc fff0dc ffffff", 36);
  const e1 = hex("#fff0dc"), e2 = hex("#ffdcbc"), e3 = hex("#f09c7c"), white = hex("#ffffff"), star = hex("#fff6e0"), moteC = hex("#ffbe78");
  const lv = new Float32Array(size * size), dist = new Float32Array(size * size), mask = new Uint8Array(size * size);
  const marks = [white];
  const facet = (pts, base, seed) => poly(pts, (lx, ly, x, y) => {
    const i = y * size + x;
    const crystal = vn((lx + ly * 0.6) * 0.3 + seed, (ly - lx * 0.4) * 0.55) - 0.5;
    lv[i] = base + crystal * 1.3 + (h2(x, y) - 0.5) * 0.35 + (vn(lx * 1.1, ly * 1.1 + seed) > 0.8 ? 0.6 : 0) - (ly - 32) / 60;
    dist[i] = Math.hypot(lx - 33, (ly - 38) * 1.15) + (vn(lx * 0.35, ly * 0.35) - 0.5) * 5;
    mask[i] = 1;
    return marks[0];
  });
  const block = bake(() => {
    part(() => {
      facet([[13, 24], [28.5, 27.5], [27.5, 56.5], [12, 49.5], [9, 36]], 2.1, 1);
      facet([[28.5, 27.5], [48.5, 23], [51.5, 53], [27.5, 56.5]], 1.3, 2);
      facet([[48.5, 23], [58.5, 32], [56.5, 47], [51.5, 53]], 0.5, 3);
      facet([[13, 24], [23, 10], [35.5, 14], [28.5, 27.5]], 3, 4);
      facet([[35.5, 14], [44.5, 8], [48.5, 23], [28.5, 27.5]], 3.9, 5);
      facet([[44.5, 8], [58.5, 32], [48.5, 23]], 2.2, 6);
    });
  });
  const edges = bake(() => {
    const E = (a, b, c, d, col, w = 0.45) => cap(a, b, c, d, w, w, (nx, ny, nz, t, s, lx, ly, x, y) => (h2(x, y) > 0.14 ? col : 0));
    E(13.5, 24.5, 28.5, 27.5, e1); E(28.5, 27.5, 48.5, 23.3, e2); E(28.5, 27.5, 27.7, 55.5, e2, 0.55); E(28.5, 27.5, 35.5, 14.4, e1);
    E(48.5, 23.3, 51.4, 52.5, e3); E(35.5, 14.4, 48.5, 23, white);
    E(32.5, 38.5, 38.5, 46.5, e2, 0.3); E(38.5, 46.5, 46.5, 43.5, e2, 0.3); E(16.5, 32.5, 18.5, 44.5, e2, 0.3);
    E(33, 39.5, 36, 34, e1, 0.22); E(40, 30, 45, 36, e2, 0.22); E(22, 40, 26, 49, e2, 0.22);
    const chunks = [[[5, 56.5], [10, 49], [17.5, 53], [18.5, 60], [8, 61.5]], [[45, 54.5], [53, 49], [59.5, 55], [55.5, 62], [47, 60.5]], [[22, 58.5], [27.5, 55], [31.5, 59], [28.5, 63], [23, 62]]];
    for (const c of chunks) {
      part(() => poly(c, (lx, ly, x, y) => {
        let v = ly < c[1][1] + 4 ? 0.74 : lx < c[2][0] - 3 ? 0.46 : 0.28;
        v += (vn(lx * 0.8, ly * 0.9) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.06;
        return pick(salt, v, x, y);
      }));
      cap(c[0][0] + 0.8, c[0][1], c[1][0], c[1][1] + 0.9, 0.45, 0.45, e1);
      cap(c[1][0], c[1][1] + 0.9, c[2][0] - 3, c[2][1] + 1.4, 0.35, 0.35, e2);
    }
    for (const q of [[37, 62], [41.5, 59], [61.5, 61], [33.5, 63]]) part(() => poly([[q[0], q[1]], [q[0] + 1.4, q[1] - 1.4], [q[0] + 2.8, q[1] - 0.2], [q[0] + 1.8, q[1] + 1.2]], (lx, ly) => (ly < q[1] ? salt[24] : salt[14])));
  });
  function render(f, ph) {
    const pulse = 0.5 + 0.5 * Math.sin(ph), b = block.bb;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * size + x, c = block.d[i];
        if (!c) continue;
        if (!mask[i] || c !== marks[0]) { tg[i] = c; continue; }
        const near = 1 - cl((dist[i] - 3 - pulse * 4) / (10 + pulse * 3), 0, 1);
        tg[i] = pick(salt, (lv[i] + near * near * (1.6 + pulse * 0.9)) / 6.2 + 0.06, x, y, 0.05);
      }
    }
    blit(edges);
    const stars = [[23, 12], [44, 10], [13, 25], [48.5, 24], [56, 33], [28.5, 28], [11, 50], [53, 51]];
    stars.forEach((p, i) => {
      const d = (f + i * 17) % 24;
      if (d < 9) spark(p[0], p[1], d < 3 || d > 5 ? 3 : 7, star);
    });
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16) % N) / N;
      const a = i * 0.7 + 3.3;
      blk(33.5 + Math.cos(a) * (24 + p * 6), 34.5 + Math.sin(a) * (24 + p * 4), moteC);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rock_salt_block_hi;
},
function(){
const auto_battle_toggle_hi = (() => {
  // オート戦闘ボタン　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function turn(cx, cy, a, u0, v0, u1, v1, sh) {
    const co = Math.cos(a), si = Math.sin(a);
    const xs = [u0 * co - v0 * si, u1 * co - v0 * si, u0 * co - v1 * si, u1 * co - v1 * si];
    const ys = [u0 * si + v0 * co, u1 * si + v0 * co, u0 * si + v1 * co, u1 * si + v1 * co];
    area(cx + Math.min(...xs), cy + Math.min(...ys), cx + Math.max(...xs), cy + Math.max(...ys), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, u = dx * co + dy * si, v = dy * co - dx * si;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : sh(u, v, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const gold = ramp("5a340a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 20);
  const blue = ramp("0e2460 14327c 1a3e8c 2258b4 2e78d8 4ca0f4 78c0ff d0ecff", 24);
  const steel = ramp("586490 8890b4 aab4d0 d0d8ee ffffff", 14);
  const grip = ramp("5c1420 a0342c d8584a ff9080", 8);
  const teal = ramp("1c8c78 4ad8b0 8cf4d4 c4fff0 ffffff", 14);
  const navy = hex("#0e2460"), white = hex("#ffffff"), sparkC = hex("#ffcb3d"), sparkW = hex("#fff6b4");
  const C = 34.5;
  function sword(dir) {
    part(() => turn(C, C, dir * 0.72, -6.4, -18.4, 6.4, 17.2, (u, v, x, y) => {
      if (v < 5) {
        if (v < -17.6) return 0;
        const hw = v < -12 ? (v + 18) * 0.47 : 2.8;
        if (Math.abs(u) > hw) return 0;
        let k = u < -0.5 ? 0.96 : u < 0.5 ? 0.3 : 0.68;
        if (hw - Math.abs(u) < 0.6) k += u < 0 ? 0.1 : -0.3;
        if ((v + 40 - dir * 3) % 14 < 1.6) k += 0.2;
        return pick(steel, k, x, y);
      }
      if (v < 8) return Math.abs(u) <= 6.2 - (v > 7.2 || v < 5.7 ? 0.5 : 0) ? pick(gold, 0.84 - (v - 5) * 0.18 - u * 0.02, x, y) : 0;
      if (v < 13) return Math.abs(u) <= 1.7 ? pick(grip, 0.62 - u * 0.2 + ((v + u * 0.7) % 1.6 < 0.65 ? -0.34 : 0.08), x, y) : 0;
      const nx = u / 2.5, ny = (v - 14.6) / 2.5, d = nx * nx + ny * ny;
      return d <= 1 ? pick(gold, lt(nx, ny, Math.sqrt(1 - d)), x, y) : 0;
    }));
  }
  const faces = [14, 4, 0].map((shine, idx) => bake(() => {
    const R = 28 + (idx === 0 ? 0.6 : 0);
    part(() => ell(C, C, R, R, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d) * R;
      let v = (C - lx + C - ly + shine) / 84 + 0.5;
      if (r > R - 1.5) v = (-nx - ny) * 0.3 + 0.56 + shine / 90;
      else if (r > 25.2 && r < 26) v -= 0.28;
      else if (r < 24.8) v = (nx + ny) * 0.34 + 0.55 + shine / 90;
      return pick(gold, v + (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.08, x, y);
    }), 0.24);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16;
      ell(C + Math.cos(a) * 25.6, C + Math.sin(a) * 25.6, 1.05, 1.05, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz) + 0.08, x, y));
    }
    part(() => ell(C, C, 23.6, 23.6, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d) * 23.6;
      if (r > 21.4) return pick(blue, ny < 0 ? 0.08 + (ny + 1) * 0.1 : 0.4 + ny * 0.44, x, y);
      const v = Math.hypot(lx - 27.5, ly - 24.5);
      let k = 0.72 - v * 0.0135 + (vn(lx * 0.25, ly * 0.25) - 0.5) * 0.06;
      if (Math.abs(r - 11.5) < 0.3) k -= 0.1;
      return pick(blue, k, x, y);
    }), 0.3, navy);
    sword(-1);
    sword(1);
  }));
  const ring = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const dx = (x + 0.5) / Z - C, dy = (y + 0.5) / Z - C, d = Math.hypot(dx, dy);
      if (d >= 16.3 && d <= 20.7) ring.push([y * size + x, x, y, d, Math.atan2(dy, dx)]);
    }
  }
  function render(f) {
    blit(faces[f % 24 < 8 ? 0 : f % 24 < 16 ? 1 : 2]);
    const rot = f / N * TAU;
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI - 0.3;
      part(() => {
        grow(13, 13, 56, 56);
        for (const p of ring) {
          let q = (p[4] - a0) % TAU;
          if (q < 0) q += TAU;
          if (q > 1.9) continue;
          const across = (p[3] - 16.3) / 4.4;
          tg[p[0]] = pick(teal, 0.14 + q * 0.3 + (across > 0.66 ? 0.2 : across < 0.22 ? -0.14 : 0), p[1], p[2], 0.05);
        }
        const a1 = a0 + 1.85, P = (r, a) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
        poly([P(13, a1), P(24, a1), P(18.5, a1 + 0.5)], (lx, ly) => (Math.hypot(lx - C, ly - C) > 18.5 ? teal[11] : teal[9]));
      }, 0.3, navy);
    }
    if (f % 24 < 8) {
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2;
        spark(C + Math.cos(a) * 29, C + Math.sin(a) * 29, f % 8 < 4 ? 6 : 3, sparkC);
      }
    }
    const s = (f % 24) - 12;
    if (s >= 0 && s < 8) spark(C, C, s < 4 ? 8 : 3, sparkW);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return auto_battle_toggle_hi;
},
function(){
const soap_bubble_swarm_hi = (() => {
  // シャボン玉の群れ　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }

  const hues = ["#ff9ad8", "#c49cff", "#80c4ff", "#7cf0d8", "#c8f48c", "#ffe68c", "#ffb09c"].map(hex);
  const film = [hex("#e8f8ff"), hex("#d8f0ff"), hex("#c4e4ff")];
  const rimC = hex("#4a5494"), white = hex("#ffffff"), starA = hex("#ffe25a"), starB = hex("#ffb428"), starEdge = hex("#b4641e");
  const hue2 = [];
  for (let i = 0; i < 56; i++) hue2.push(mix(hues[(i / 8) | 0], hues[(((i / 8) | 0) + 1) % 7], (i % 8) / 8));
  const soft = hue2.map(c => mix(c, film[1], 0.55));
  const list = [[20, 10, 0.34], [46, 9, 0.62], [36, 7, 0.06], [50, 6.5, 0.2], [16, 6, 0.74], [32, 8.5, 0.48], [45, 5, 0.88], [24, 5, 0.14]];
  function render(f, ph) {
    list.forEach((b, i) => {
      const p = (b[2] + f / N) % 1;
      const x = b[0] + 0.5 + Math.sin(p * TAU * 2 + i) * 3, y = 52.5 - p * 37;
      if (p < 0.84) {
        const r = b[1] * Math.min(1, 0.4 + p * 2.2);
        const rx = r + Math.sin(ph * 4 + i) * 0.6, ry = r - Math.sin(ph * 4 + i) * 0.6;
        part(() => ell(x, y, rx, ry, (nx, ny, nz, lx, ly, px, py, d) => {
          const lvl = B4[(py & 3) * 4 + (px & 3)];
          if (d < 0.34) return nx + ny > 0.36 ? film[2] : nx + ny > -0.2 ? (lvl < 5 ? film[1] : film[0]) : film[0];
          const a = Math.atan2(ny, nx) / TAU + 1 + f / N + i * 0.17 + d * 0.22;
          const k = Math.floor(a * 56) % 56;
          if (d > 0.72) return d > 0.9 && nx + ny > 0.5 ? rimC : hue2[k];
          if (d > 0.52) return soft[k];
          return lvl < (d - 0.34) * 70 ? soft[(k + 14) % 56] : film[nx + ny > 0.3 ? 2 : 1];
        }), 0.3, rimC);
        const hx = x - r * 0.45, hy = y - r * 0.48;
        ell(hx, hy, r * 0.2 + 0.2, r * 0.15 + 0.2, white);
        ell(hx - r * 0.24, hy + r * 0.34, r * 0.06 + 0.25, r * 0.1 + 0.25, white);
        ell(x + r * 0.48, y + r * 0.46, r * 0.08 + 0.3, r * 0.08 + 0.3, white);
        for (let q = 0.45; q < 1.3; q += 0.08) blk(x + Math.cos(q) * rx * 0.68 - 0.3, y + Math.sin(q) * ry * 0.68 - 0.3, white, 1, 1);
      } else {
        const k = (p - 0.84) / 0.16, reach = 3 + k * 7;
        for (let q = 0; q < 8; q++) {
          const a = q * TAU / 8 + 0.3;
          const sx = x + Math.cos(a) * reach, sy = y + Math.sin(a) * reach;
          if (sy > 1.5) {
            cap(sx, sy, sx + Math.cos(a) * 1.3, sy + Math.sin(a) * 1.3, 0.55, 0.3, rimC);
            ell(sx, sy, 0.75, 0.75, hues[(q + i) % 7]);
          }
        }
        const r = k < 0.5 ? 4 : 2.3;
        part(() => poly([[x, y - r - 1], [x + r * 0.34, y - r * 0.34], [x + r + 1, y], [x + r * 0.34, y + r * 0.36], [x, y + r + 1], [x - r * 0.34, y + r * 0.36], [x - r - 1, y], [x - r * 0.34, y - r * 0.34]], (lx, ly) => (lx - x + ly - y > 0.6 ? starB : starA)), 0.3, starEdge);
        ell(x, y, 0.9, 0.9, white);
      }
    });
    for (let i = 0; i < 5; i++) {
      const p = (f / N + i * 0.2) % 1;
      const x = 10 + i * 12, y = 60.5 - p * 30;
      ell(x, y, 1.1, 1.1, (nx, ny) => (nx + ny < -0.4 ? white : hues[(i + 2) % 7]));
      blk(x + 1.3, y + 0.8, hues[(i + 4) % 7]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soap_bubble_swarm_hi;
},
function(){
const ruyi_staff_hi = (() => {
  // 如意棒　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function turn(cx, cy, a, u0, v0, u1, v1, sh) {
    const co = Math.cos(a), si = Math.sin(a);
    const xs = [u0 * co - v0 * si, u1 * co - v0 * si, u0 * co - v1 * si, u1 * co - v1 * si];
    const ys = [u0 * si + v0 * co, u1 * si + v0 * co, u0 * si + v1 * co, u1 * si + v1 * co];
    area(cx + Math.min(...xs), cy + Math.min(...ys), cx + Math.max(...xs), cy + Math.max(...ys), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, u = dx * co + dy * si, v = dy * co - dx * si;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : sh(u, v, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const red = ramp("3a0818 60102c 8c1230 c01c38 e8485a ff9a80 ffd4c4", 22);
  const gold = ramp("4a2806 8a5412 cf8d1e ffcb3d fff09a ffffff", 20);
  const star = hex("#fff09a"), wind = hex("#f0a020"), ember = hex("#ff8a3c"), emberL = hex("#ffd080");
  function render(f, ph) {
    const L = 30 + 6 * Math.sin(ph), a = Math.PI / 4, C = 34.5;
    const glint = -L + ((f % 24) / 24) * L * 2;
    part(() => turn(C, C, a, -3.8, -L + 3, 3.8, L - 3, (u, v, x, y) => {
      const n = u / 3.8;
      let k = lt(n, -0.15, Math.sqrt(Math.max(0, 1 - n * n))) * 0.74 + 0.04 + (vn(u * 2.6, v * 0.2) - 0.5) * 0.12;
      if (Math.abs(n + 0.42) < 0.1) k += 0.2;
      if (n > 0.76) k += 0.08;
      const g = Math.abs(v - glint - u * 0.6);
      if (g < 2.2 && u < 1.2) k += 0.3 - g * 0.08;
      return pick(red, k, x, y);
    }));
    for (const s of [-1, 1]) {
      part(() => turn(C, C, a, -5.7, s > 0 ? L - 11 : -L, 5.7, s > 0 ? L : -L + 11, (u, v, x, y) => {
        const w = v * s - (L - 11);
        const flange = w < 2.2 || (w > 8 && w < 10.8);
        const hw = flange ? 5.6 : 4.3;
        if (Math.abs(u) > hw) return 0;
        const n = u / hw;
        let k = lt(n, 0, Math.sqrt(Math.max(0, 1 - n * n))) * 0.82 + 0.1;
        if (flange) {
          if (Math.abs(w - 2.2) < 0.4 || Math.abs(w - 8) < 0.4 || w > 10.2) k -= 0.3;
          else if (Math.abs(w - 1) < 0.35 || Math.abs(w - 9.2) < 0.35) k += 0.16;
        } else {
          const swirl = Math.abs(Math.abs(u) - 1.7 - Math.sin(w * 1.5) * 1.1);
          if (swirl < 0.42) k -= 0.34; else if (swirl < 0.85) k += 0.12;
          if (w > 10.8) k -= 0.1;
        }
        const g = Math.abs(v - glint - u * 0.6);
        if (g < 3) k += 0.34 - g * 0.08;
        return pick(gold, k, x, y);
      }));
    }
    for (const s of [-1, 1]) {
      const ex = C - Math.sin(a) * L * s, ey = C + Math.cos(a) * L * s;
      const d = (f + (s > 0 ? 12 : 0)) % 24;
      if (d < 9) spark(ex, ey, d < 3 || d > 5 ? 5 : 10, star);
      const growing = Math.cos(ph);
      if (Math.abs(growing) > 0.5) {
        const dir = growing > 0 ? -1 : 1;
        for (const off of [-9, 9]) {
          const bx = C - Math.sin(a) * (L - 7) * s + Math.cos(a) * off, by = C + Math.cos(a) * (L - 7) * s + Math.sin(a) * off;
          const vx = -Math.sin(a) * s * dir, vy = Math.cos(a) * s * dir;
          cap(bx, by, bx + vx * 6, by + vy * 6, 0.75, 0.3, wind);
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const y = -L + p * L * 2, off = (i % 2 ? 1 : -1) * (7 + Math.sin(p * TAU) * 2);
      const qx = C + Math.cos(a) * off - Math.sin(a) * y, qy = C + Math.sin(a) * off + Math.cos(a) * y;
      blk(qx, qy, ember);
      blk(qx, qy, emberL, 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ruyi_staff_hi;
},
function(){
const mosquito_net_hi = (() => {
  // 蚊帳　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }

  const net = ramp("245c34 3c7c44 4c9a54 72bc66 a4e084 d4f8ac f0ffd8", 24);
  const red = ramp("5a1428 a81c34 c82c3c e8444c ff7a70 ffc0b4", 14);
  const sheet = ramp("7c9c94 b4d0c4 d8ecdc eef8ee ffffff", 16);
  const gold = ramp("8a5412 cf8d1e ffcb3d fff09a", 8);
  const edge = hex("#245c34"), dk = hex("#5a1428"), cordC = hex("#b4343c"), breeze = hex("#8fd8ff");
  const SW = new Float32Array(size);
  function render(f, ph) {
    const sway = x => Math.sin(x * 0.17 - ph) * 1.8;
    for (let i = 0; i < size; i++) SW[i] = sway((i + 0.5) / Z);
    for (const q of [[12.5, 17.5, 6.5, 5.5], [56.5, 17.5, 62.5, 5.5], [20.5, 11.5, 17.5, 4.5], [48.5, 11.5, 51.5, 4.5]]) {
      cap(q[0], q[1], q[2], q[3], 0.45, 0.45, cordC);
      part(() => ell(q[2], q[3], 1.5, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz), x, y)), 0.3, dk);
    }
    part(() => {
      grow(5, 16, 63, 61);
      for (let y = Math.round(17 * Z); y <= Math.round(60.5 * Z); y++) {
        const ly = (y + 0.5) / Z, k = (ly - 17) / 40, sx = sway(ly * 0.9) * k;
        const xa = Math.ceil((12 - k * 4 + sx) * Z), xb = Math.floor((56.5 + k * 4 + sx) * Z);
        const shift = Math.round(sx * 1.5 * Z), bedRow = ly > 45.5 && ly < 57.2;
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          if (ly > 58.5 + SW[x]) continue;
          const u = x - shift;
          const fold = Math.sin(u / Z * 0.42 + SW[x] * 0.4);
          const mesh = ((u % 4) + 4) % 4 === 0 || (y + Math.round(SW[x] * k * 2)) % 4 === 0;
          const i = y * size + x;
          const px0 = (lx - 22.5) / 7.2, py0 = (ly - 45.5) / 3.8, pd = px0 * px0 + py0 * py0;
          if (pd < 1) {
            tg[i] = mesh ? net[18] : pick(sheet, 1 - pd * 0.3 - py0 * 0.16, x, y);
            continue;
          }
          if (bedRow && lx > 14.5 && lx < 54.5) {
            const quilt = ly > 49 && lx > 18.5;
            const crease = Math.sin(lx * 0.55 + ly * 0.2 + Math.sin(ly * 0.5) * 1.5);
            let v = quilt ? 0.9 - (ly - 49) * 0.035 + crease * 0.1 + (ly < 50 ? 0.1 : 0) : 0.66 + crease * 0.06;
            tg[i] = mesh ? net[quilt ? 17 : 15] : pick(sheet, v, x, y);
            continue;
          }
          let v = 0.58 + fold * 0.27 - k * 0.08 - (lx - 34) / 260;
          if (mesh) v -= 0.17;
          tg[i] = pick(net, v, x, y, 0.08);
        }
      }
    }, 0.3, edge);
    part(() => poly([[20, 10], [48.5, 10], [56.5, 17.5], [12, 17.5]], (lx, ly, x, y) => {
      const mesh = x % 4 === 0 || y % 4 === 0;
      return pick(net, 0.82 - (lx - 34) / 180 - (mesh ? 0.18 : 0) + Math.sin(lx * 0.4) * 0.05, x, y);
    }), 0.3, edge);
    part(() => {
      cap(20.5, 10.5, 48.5, 10.5, 1.1, 1.1, red[8]);
      cap(20.5, 10.5, 12.5, 17.5, 1.1, 1.1, red[10]);
      cap(48.5, 10.5, 56.5, 17.5, 1.1, 1.1, red[7]);
      cap(20.5, 10, 48.5, 10, 0.4, 0.4, red[11]);
      rr(11, 16, 58, 19.4, 0.6, (lx, ly, x, y) => pick(red, (ly < 17 ? 0.84 : ly < 18.4 ? 0.62 : 0.34) + (x % 9 < 2 ? -0.1 : 0), x, y));
    });
    for (const s of [0, 1]) {
      part(() => {
        grow(5, 19, 63, 57);
        for (let y = Math.round(19.4 * Z); y <= Math.round(57 * Z); y++) {
          const ly = (y + 0.5) / Z, k = (ly - 17) / 40, sx = sway(ly * 0.9) * k;
          const x = Math.round(((s ? 56.5 + k * 4 : 12 - k * 4) + sx) * Z);
          for (let j = -2; j <= 2; j++) dot(x + j, y, red[(s ? 7 : 9) - (j > 0 ? 3 : j < -1 ? -2 : 0)]);
        }
      });
    }
    part(() => {
      const off = sway(52), xa = Math.ceil((8 + off) * Z), xb = Math.floor((60.5 + off) * Z);
      grow(5, 55, 63, 63);
      for (let x = xa; x <= xb; x++) {
        const y0 = Math.round((58.5 + SW[x]) * Z);
        for (let j = -3; j <= 3; j++) dot(x, y0 + j, j < -1 ? red[11] : j < 2 ? red[8] : red[3]);
      }
    }, 0.3, dk);
    for (let i = 0; i < 3; i++) {
      const d = (f + i * 16) % 48;
      const x = 6 + d * 0.3 + i * 2, y = 30.5 + i * 9 + Math.sin(d * 0.4) * 2;
      if (d < 14) cap(x - 1.4, y, x + 2.4, y, 0.25, 0.6, breeze);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mosquito_net_hi;
}
]);
