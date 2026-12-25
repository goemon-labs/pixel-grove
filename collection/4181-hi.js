window.pixelBatch("4181-hi",[
function(){
const string_telephone_hi = (() => {
  // 糸電話　12fps・48コマ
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

  const redCup = ramp("4a0618 8c1230 c01e36 ea3a40 ff7a66 ffc0ac", 16);
  const blueCup = ramp("0c1c50 1c3a8c 2458bc 3a82e4 7cc0ff d0ecff", 16);
  const paper = ramp("8a80a0 c4bcd0 f2eef4 ffffff", 10);
  const inside = ramp("3e2c4c 6c5a78 8f7c98 c4b4c4 e8dce4", 12);
  const orb = ramp("c0640c e8981a ffd02e fff6a0 ffffff", 10);
  const string = hex("#ffffff"), shade = hex("#b8c0e0"), edge = hex("#4a4668");
  const ang = -0.62, co = Math.cos(ang), si = Math.sin(ang);
  const cups = bake(() => {
    const cup = (cx, cy, dir, r) => {
      part(() => turn(cx, cy, ang, -8.6, -10.6, 8.6, 10.6, (a, v, x, y) => {
        const u = a * dir;
        if (u < -8 || u > 8.4) return 0;
        const hw = 8.1 - u * 0.3;
        if (Math.abs(v) > hw) return 0;
        const n = v / hw, light = lt(0, n, Math.sqrt(Math.max(0, 1 - n * n))) * 0.86 + 0.08 + (vn(u * 2.2, v * 2.2) - 0.5) * 0.08;
        if (u > -4.2 && u < 0.2) return pick(paper, light + 0.14 + (u < -3.5 || u > -0.5 ? -0.24 : 0) + (((v + 40) % 2.4) < 0.5 ? -0.1 : 0), x, y);
        if (u > 7) return pick(r, light - (u < 7.5 ? 0.3 : 0.12), x, y);
        return pick(r, light, x, y);
      }));
      part(() => turn(cx - 8 * dir * co, cy - 8 * dir * si, ang, -4, -11.2, 4, 11.2, (u, v, x, y) => {
        const d = (u / 3.8) ** 2 + (v / 11.1) ** 2;
        if (d > 1) return 0;
        if (d > 0.64) return pick(paper, 0.72 - v / 30 + (d > 0.86 ? -0.18 : 0.2), x, y);
        return pick(inside, 0.45 + v / 16 + u * dir / 12 + (h2(x, y) - 0.5) * 0.05, x, y);
      }), 0.3);
    };
    cup(18.5, 47.5, 1, redCup);
    cup(50.5, 21.5, -1, blueCup);
  });
  function render(f, ph) {
    const x0 = 18.5 + 8 * co, y0 = 47.5 + 8 * si, x1 = 50.5 - 8 * co, y1 = 21.5 - 8 * si;
    const wob = s => Math.sin(s * Math.PI) * Math.sin(s * TAU * 2 - ph * 4) * 4;
    const at = s => [x0 + (x1 - x0) * s - si * wob(s), y0 + (y1 - y0) * s + co * wob(s)];
    part(() => {
      for (let i = 0; i < 40; i++) {
        const p = at(i / 40), q = at((i + 1) / 40);
        cap(p[0], p[1], q[0], q[1], 0.72, 0.72, (nx, ny, nz, t, s, lx, ly, x, y) => (s > 0.35 ? shade : (x + y) % 7 === 0 ? shade : string));
      }
    }, 0.3, edge);
    blit(cups);
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 12) % 24) / 24, p = at(0.08 + s * 0.84);
      part(() => ell(p[0], p[1], 2.5, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(orb, lt(nx, ny, nz) + 0.08, x, y)), 0.3, hex("#8a4a12"));
    }
    const gold = hex("#f0a020"), blue = hex("#8fa4d8");
    const phase = Math.floor(f / 4) % 3;
    for (let k = 0; k <= phase; k++) {
      const r = 8 + k * 4;
      for (let q = -0.5; q <= 0.5; q += 0.03) blk(50.5 - r * Math.sin(q - 0.2) * 0.9 - 2, 16.5 - r * Math.cos(q - 0.2) * 0.45 - 3 + k, gold);
      for (let q = -0.55; q <= 0.55; q += 0.04) blk(30 - r * Math.cos(q) * 0.9, 56 + r * Math.sin(q) * 0.35 + k - 2, blue);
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
return string_telephone_hi;
},
function(){
const tulip_windmill_field_hi = (() => {
  // 風車とチューリップ畑　12fps・48コマ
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
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }

  const sky = ramp("3a82d8 4a9ae6 68b4f0 90cef8 c4e8fc e8f8ff", 24);
  const grass = ramp("1c4a24 2f6e30 479a3a 6cb848 9cd860", 14);
  const rows = [ramp("8c0c24 c81e34 ee3c40 ff7a66 ffc0a8", 10), ramp("a86008 e09a10 ffcc2a fff08a fffcd0", 10), ramp("8c2460 d24a86 ff76ac ffb6d4 ffe8f2", 10)];
  const wall = ramp("8c8098 c4b8ae f2eadc ffffff", 14);
  const roof = ramp("5a1a1c 842a26 b4402e d8604a f49068", 12);
  const wood = ramp("3a2014 5a3420 8a5430 c48a50 ecc080", 12);
  const sail = ramp("b08a60 e4cca0 fbf0d4 ffffff", 10);
  const cloudTop = hex("#ffffff"), cloudMid = hex("#eaf4ff"), cloudLow = hex("#d2e6fa"), K = hex("#251728");
  const inFrame = (x, y) => {
    const dx = Math.max(10.5 - x, 0, x - 57.5), dy = Math.max(11.5 - y, 0, y - 56.5);
    return dx * dx + dy * dy <= 27;
  };
  function field(sway) {
    return bake(() => {
      part(() => rr(5, 6, 63, 62, 5.5, (lx, ly, x, y) => {
        if (ly < 32) return pick(sky, (ly - 6) / 27, x, y, 0.06);
        const hill = 33.4 + Math.sin(lx * 0.23) * 1.2 + (vn(lx * 0.9, 3) - 0.5) * 1.4;
        if (ly < 35.4) return ly < hill ? pick(sky, 0.82, x, y) : pick(grass, 0.62 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.5 - (ly - hill) * 0.14, x, y, 0.15);
        const depth = ly - 29, u = (lx - 34) / depth * 5.2 + 30, k = Math.floor(u), fr = u - k;
        if (fr > 0.74) return pick(grass, 0.38 + (vn(x * 0.5, y * 0.9) - 0.5) * 0.6 + (fr > 0.94 ? -0.16 : 0), x, y, 0.1);
        const r = rows[k % 3], cell = 1.2 + depth * 0.085;
        const gy = Math.floor(depth / (cell * 0.92));
        const gx = (lx + sway * 0.5 + (gy & 1) * cell * 0.5 + 68) / cell;
        const ax = gx - Math.floor(gx) - 0.5, ay = depth / (cell * 0.92) - gy - 0.5;
        const d = ax * ax * 1.15 + ay * ay;
        if (d > 0.26) return ay > 0.2 ? pick(grass, 0.34, x, y) : r[1];
        let v = 0.62 - ax * 0.45 - ay * 0.6;
        if (depth > 13 && ay < -0.18 && Math.abs(ax) < 0.09) v = 0.2;
        return pick(r, v, x, y, 0.08);
      }), 0.25);
    });
  }
  const fields = [field(-1), field(0), field(1)];
  const tower = bake(() => {
    part(() => poly([[27, 45.5], [30, 24], [40.5, 24], [44.5, 45.5]], (lx, ly, x, y) => {
      const u = (lx - 27) / 17.5;
      let v = 0.96 - u * 0.78 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.1;
      if (ly % 2.6 < 0.42 || (lx + (Math.floor(ly / 2.6) % 2) * 2) % 4 < 0.42) v -= 0.12;
      return pick(wall, v, x, y);
    }));
    part(() => poly([[28, 25.5], [31, 18], [35.5, 15.5], [40, 18], [43, 25.5]], (lx, ly, x, y) => {
      let v = 0.86 - (lx - 28) / 19;
      if ((ly + Math.abs(lx - 35.5) * 0.3) % 1.9 < 0.5) v -= 0.22;
      return pick(roof, v, x, y);
    }));
    part(() => rr(33, 37.5, 38.2, 46, 2.4, (lx, ly, x, y) => pick(wood, 0.55 - (lx - 35.5) * 0.08 + ((lx - 33) % 1.7 < 0.4 ? -0.2 : 0), x, y)));
    blk(36.7, 42, wood[11], 2, 2);
    part(() => rr(33.6, 29.5, 37.4, 33.5, 1.6, (lx, ly, x, y) => (Math.abs(lx - 35.5) < 0.28 || Math.abs(ly - 31.5) < 0.28 ? wall[13] : lx + ly < 66 ? hex("#9fd4ff") : hex("#3a5a8c"))));
  });
  function render(f, ph) {
    const b = fields[1].bb, sh = [];
    for (let y = b[1]; y <= b[3]; y++) {
      const s = Math.round(Math.sin(ph * 2 + y * 0.12) * 0.8);
      const d = fields[s + 1].d;
      for (let x = b[0]; x <= b[2]; x++) { const c = d[y * size + x]; if (c) tg[y * size + x] = c; }
    }
    for (const c of [[14, 13.5, 1], [44, 22, 0.8]]) {
      const x = ((c[0] + f * (58 / N) - 5) % 58) + 5;
      for (const o of [0, -58]) {
        const s = c[2];
        for (const q of [[0, 0, 7.2, 3.1], [3, -2, 4.2, 3.1], [-4, 1, 4.2, 2.6], [5.4, 0.8, 3, 2.2]]) {
          const cx = x + o + q[0] * s, cy = c[1] + q[1] * s;
          if (cx + q[2] * s < 6 || cx - q[2] * s > 62) continue;
          ell(cx, cy, q[2] * s, q[3] * s, (nx, ny, nz, lx, ly, px, py) => (inFrame(lx, ly) ? (ny > 0.38 ? cloudLow : ny + nx * 0.3 < -0.35 ? cloudTop : cloudMid) : 0));
        }
      }
    }
    blit(tower);
    const hx = 35.5, hy = 23.5;
    for (let k = 0; k < 4; k++) {
      const a = f / N * Math.PI + k * Math.PI / 2 + 0.55;
      part(() => {
        turn(hx, hy, a, 4.6, -0.3, 18.6, 6, (u, v, x, y) => {
          if (v < 0.5) return 0;
          const lattice = (u - 4.6) % 3.4 < 0.7 || Math.abs(v - 3.1) < 0.35 || v > 5.3 || u > 17.9;
          return lattice ? pick(wood, 0.6, x, y) : pick(sail, 0.82 - v * 0.07 + (h2(x, y) - 0.5) * 0.08, x, y);
        });
        turn(hx, hy, a, 0, -0.95, 18.8, 0.95, (u, v, x, y) => pick(wood, 0.55 - v * 0.35, x, y));
      });
    }
    part(() => ell(hx, hy, 2.7, 2.7, (nx, ny, nz, lx, ly, x, y) => pick(wood, lt(nx, ny, nz), x, y)));
    blk(hx - 0.9, hy - 0.9, sail[9]);
    for (let i = 0; i < 9; i++) {
      const x = 8.5 + i * 6 + (i % 2), y = 55.5 + (i * 3) % 5;
      const r = rows[i % 3], sw = Math.round(Math.sin(ph * 2 + i) * 0.8 * Z) / Z;
      cap(x, y + 3, x + sw, y - 1, 0.45, 0.45, grass[5]);
      cap(x, y + 3, x - 2, y + 0.4, 0.8, 0.2, grass[8]);
      part(() => poly([[x + sw - 2.6, y - 5.2], [x + sw - 1.1, y - 3.2], [x + sw, y - 5.6], [x + sw + 1.1, y - 3.2], [x + sw + 2.8, y - 5.2], [x + sw + 2.2, y - 1.6], [x + sw + 0.9, y - 0.5], [x + sw - 0.9, y - 0.5], [x + sw - 2, y - 1.6]], (lx, ly, px, py) => pick(r, 0.56 - (lx - x - sw) * 0.14 - (ly - y + 3) * 0.08, px, py)));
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
return tulip_windmill_field_hi;
},
function(){
const pyramid_sunset_view_hi = (() => {
  // ピラミッドの夕景　12fps・48コマ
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

  const sky = ramp("2c1a4c 3b2260 5c2c78 8a3a80 b84a70 de6254 f48440 ffa93c ffcb52", 30);
  const sun = ramp("ff9a3c ffc23c ffe468 fff7b8 fffdec", 12);
  const lit = ramp("5c2038 8a3450 a84250 c8604e e88a54", 14);
  const dark = ramp("261030 3f1c42 4e2249 662c54", 10);
  const sand = ramp("4a1c30 74303c a84c3a d8743c ffb052 ffd880", 18);
  const ink2 = hex("#2c1438"), camelInk = hex("#2c1030"), rim = hex("#8c3c54"), red = hex("#c8344a"), gold = hex("#ffcb52");
  const star = hex("#ffe9ff");
  const skyL = bake(() => {
    part(() => rr(5, 7, 63, 62, 5.5, (lx, ly, x, y) => {
      let v = (ly - 7) / 41;
      const band = vn(lx * 0.09, ly * 0.55);
      if (band > 0.66 && ly < 34) v += 0.09;
      return pick(sky, v, x, y, 0.05);
    }), 0.25);
  });
  const sunL = bake(() => ell(34.5, 33.5, 13.4, 13.4, (nx, ny, nz, lx, ly, x, y, d) => pick(sun, d > 0.82 ? 0.14 : 1.12 - d * 1.05 - ny * 0.1, x, y)));
  const land = bake(() => {
    const inX = x => x >= 5.6 && x <= 62.4;
    const pyramid = (l, peakX, peakY, r) => part(() => poly([[l, 47.5], [peakX, peakY], [r, 47.5]], (lx, ly, x, y) => {
      if (!inX(lx)) return 0;
      const ridge = peakX + (ly - peakY) * 0.14, left = lx < ridge;
      const course = Math.floor((ly - peakY) / 1.7), joint = (ly - peakY) % 1.7 < 0.42;
      const block = (lx + course * 1.7) % 3.6 < 0.4;
      let v = 0.55 + (h2(Math.floor((lx + course * 1.7) / 3.6), course) - 0.5) * 0.34 - (joint ? 0.24 : 0) - (block ? 0.14 : 0);
      if (Math.abs(lx - ridge) < 0.5) v += 0.3;
      return left ? pick(lit, v, x, y) : pick(dark, v, x, y);
    }), 0.2, ink2);
    pyramid(34, 49.5, 26, 66);
    pyramid(3, 19.5, 30, 36);
    area(5, 44, 63, 62, (lx, ly, x, y) => {
      const ridge = 46.3 + Math.sin(lx * 0.13) * 1.5;
      if (ly < ridge) return 0;
      const dx = Math.max(10.5 - lx, 0, lx - 57.5), dy = Math.max(ly - 56.5, 0);
      if (dx * dx + dy * dy > 30) return 0;
      const d = ly - ridge + Math.sin(lx * 0.2 + 1) * 3;
      let v = d < 1.2 ? 0.88 : d < 6 ? 0.66 - d * 0.02 : d < 10 ? 0.42 : 0.24;
      const wave = Math.sin(ly * 2.6 + Math.sin(lx * 0.45) * 2.2);
      if (wave > 0.86) v += 0.09; else if (wave < -0.9) v -= 0.08;
      return pick(sand, v + (h2(x, y) - 0.5) * 0.07, x, y);
    });
  });
  function camel(step) {
    return bake(() => {
      const P = (x, y) => [x + 20, y];
      const E = (x, y, rx, ry) => ell(x + 20, y, rx, ry, camelInk);
      const S = (x0, y0, x1, y1, r0, r1 = r0) => cap(x0 + 20, y0, x1 + 20, y1, r0, r1, camelInk);
      E(10.4, 49.4, 5, 2.7);
      poly([P(6.4, 49), P(8.6, 44.9), P(10.2, 44.6), P(12.6, 48.4)], camelInk);
      S(6.6, 49.6, 4.6, 46.6, 1.5, 1.1); S(4.7, 47, 4.8, 45, 1.1, 1);
      E(4, 44.7, 2, 1.3); S(5.4, 44.2, 5.9, 43, 0.5, 0.3);
      S(15.2, 49, 16.3, 52.5, 0.5, 0.35);
      const legs = step ? [[7, -0.7], [9, 1.2], [12, -1.2], [14, 0.7]] : [[7, 0.9], [9, -0.5], [12, 0.6], [14, 1]];
      for (const l of legs) { S(l[0], 50.5, l[0] + l[1] * 0.4, 53.8, 0.85, 0.55); S(l[0] + l[1] * 0.4, 53.8, l[0] + l[1], 57, 0.55, 0.5); }
      S(7, 48.2, 9.4, 45.4, 0.22); S(10.2, 45.2, 13.4, 47.6, 0.22);
      ell(30.6, 47.7, 1.9, 1.7, red);
      cap(29, 48.6, 32.4, 48.6, 0.55, 0.55, gold);
      blk(29.8, 46.4, rim, 3, 1);
    });
  }
  const camels = [camel(0), camel(1)];
  function render(f, ph) {
    blit(skyL);
    for (let i = 0; i < 6; i++) {
      const x = 9 + (i * 23) % 50, y = 10 + (i * 5) % 9;
      if ((f + i * 8) % 24 < 16) spark(x, y, (f + i * 8) % 24 < 6 ? 3 : 1, sky[12], star);
    }
    const b = sunL.bb;
    for (let y = b[1]; y <= b[3]; y++) {
      const ly = (y + 0.5) / Z, off = ly > 33 ? Math.round(Math.sin(ly * 0.9 - ph * 3) * 1.2 * Z) : 0;
      const stripe = ly > 36 && (Math.floor(ly) + Math.floor(f / 4)) % 4 === 0 && ly % 1 < 0.6;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = sunL.d[y * size + x];
        if (c) tg[y * size + x + off] = stripe ? sun[0] : c;
      }
    }
    blit(land);
    for (let k = -1; k < 4; k++) {
      const ox = 9 + k * 20 - f / N * 20, bob = Math.round(((Math.floor(f / 3) + k + 4) % 2) * 0.8);
      const step = (Math.floor(f / 3) + k + 4) % 2;
      blit(camels[step], Math.round((ox - 20) * Z), bob, 15, 146);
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
return pyramid_sunset_view_hi;
},
function(){
const spaceship_cockpit_hi = (() => {
  // 宇宙船の操縦窓　12fps・48コマ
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
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const hull = ramp("26284a 3a3c60 51557c 6c7199 8d93b8 b4bad8 e0e4f8", 20);
  const space = ramp("0a0920 100f2e 1d1c48 2c2a66", 12);
  const ocean = ramp("0c1c50 1a3a84 2870cc 4cb4f0 c4f0ff", 16);
  const soil = ramp("10303c 1f5a5c 3fa86a 8ce07a d8ffb0", 12);
  const red = ramp("4a0a1c 8c1830 d02c3a ff6a58 ffc0b0", 10);
  const lamps = ["#ff5a5a", "#ffd23c", "#54e88a", "#4cc8ff", "#d478ff"].map(hex);
  const off = hex("#33355a"), white = hex("#ffffff"), dim = hex("#7c8ae0"), pale = hex("#aab4f0"), teal = hex("#54e8c0"), tealD = hex("#2a8c84"), amber = hex("#ffb03c"), screen = hex("#14243a"), grid = hex("#223a58"), glint = hex("#6c78b8");
  const inGlass = (x, y) => y > 10.8 && y < 39.6 && x > 10 + Math.max(0, 19 - y) * 0.6 && x < 58.6 - Math.max(0, 19 - y) * 0.6;
  const metal = (lx, ly, x, y, base) => base + (vn(x * 0.6, y * 0.08) - 0.5) * 0.08 + (h2(x, y) - 0.5) * 0.03;
  const back = bake(() => {
    part(() => rr(5, 6, 63, 62, 8.5, (lx, ly, x, y, d, gx, gy) => {
      let v = 0.46 - (ly - 34) / 160 - (lx - 34) / 180;
      if (d < 1.6) v += (-gx * 0.6 - gy * 0.8) * 0.36;
      if (Math.abs(lx - 20) < 0.3 && ly < 10 || Math.abs(lx - 48) < 0.3 && ly < 10) v -= 0.24;
      return pick(hull, metal(lx, ly, x, y, v), x, y);
    }));
    for (const q of [[9, 12], [59.5, 12], [8, 25], [61, 25], [8, 36], [61, 36]]) part(() => ell(q[0], q[1], 0.85, 0.85, (nx, ny, nz, lx, ly, x, y) => pick(hull, lt(nx, ny, nz), x, y)));
    part(() => poly([[14, 10], [54.5, 10], [59.5, 19], [57.5, 40.5], [11, 40.5], [9, 19]], (lx, ly, x, y) => {
      const neb = vn(lx * 0.12, ly * 0.16) * 0.7 + vn(lx * 0.4, ly * 0.4) * 0.3;
      const g = Math.max(0, 1 - Math.hypot(lx - 24, (ly - 20) * 1.2) / 16);
      if (h2(x, y) > 0.993) return pale;
      return pick(space, 0.16 + g * neb * 1.3, x, y, 0.1);
    }), 0.3, hull[16]);
  });
  const planet = bake(() => {
    part(() => ell(45.5, 27.5, 9.2, 9.2, (nx, ny, nz, lx, ly, x, y, d) => {
      const v = cl(-0.5 * nx - 0.5 * ny + 0.66 * nz, 0, 1);
      const land = vn(lx * 0.34 + 2, ly * 0.34) * 0.7 + vn(lx * 0.9, ly * 0.9) * 0.3;
      const cloud = vn(lx * 0.22 + 9, ly * 0.75 + lx * 0.1);
      if (cloud > 0.68) return pick(ocean, v * 0.5 + 0.55, x, y);
      if (land > 0.56) return pick(soil, v * 0.9 + (land - 0.56) * 0.6, x, y);
      return pick(ocean, d > 0.86 && nx + ny < 0.2 ? 0.86 : v * 0.82 + 0.06, x, y);
    }), 0.3, ocean[6]);
  });
  const front = bake(() => {
    part(() => {
      cap(32.5, 10, 34.5, 13.5, 1, 1, hull[5]);
      poly([[30, 10], [39, 10], [36.5, 13.4], [32.5, 13.4]], (lx, ly, x, y) => pick(hull, 0.62 - (ly - 10) * 0.06, x, y));
    });
    part(() => poly([[7, 40], [61.5, 40], [63, 56], [58.5, 62], [10, 62], [5, 56]], (lx, ly, x, y) => {
      let v = ly < 41 ? 0.92 : ly < 43 ? 0.78 : ly < 52.5 ? 0.5 - (ly - 43) * 0.008 : ly < 53.3 ? 0.66 : 0.28;
      if (Math.abs(lx - 23) < 0.3 && ly > 43 || Math.abs(lx - 46) < 0.3 && ly > 43) v -= 0.22;
      return pick(hull, metal(lx, ly, x, y, v - (lx - 34) / 240), x, y);
    }));
    part(() => rr(25, 44, 43.5, 55.5, 2, (lx, ly, x, y, d) => (d < 0.8 ? hull[2] : x % 5 === 0 || y % 5 === 0 ? grid : screen)));
    part(() => cap(34.5, 58.5, 34.5, 62, 1.6, 1.6, (nx, ny, nz, t, s, lx, ly, x, y) => pick(hull, lt(nx, ny, nz), x, y)));
    part(() => ell(34.5, 57.5, 4.3, 2.8, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(nx, ny, nz), x, y)));
  });
  function render(f) {
    blit(back);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, p = ((i * 0.618) % 1 + f / N) % 1;
      const r = 3 + p * p * 34;
      const len = p > 0.7 ? 3.4 : p > 0.45 ? 1.8 : 0.4;
      for (let k = 0; k <= len * 2; k++) {
        const q = r - k * 0.5, x = 30 + Math.cos(a) * q, y = 24 + Math.sin(a) * q * 0.7;
        if (inGlass(x, y)) blk(x, y, k ? (k > 3 ? glint : dim) : p > 0.5 ? white : pale, p > 0.7 && !k ? 2 : 1, p > 0.7 && !k ? 2 : 1);
      }
    }
    blit(planet);
    blit(front);
    for (let i = 0; i < 7; i++) {
      const h = 2 + Math.round(3 + 3 * Math.sin(f / N * TAU * 2 + i * 1.7));
      for (let j = 0; j < h; j++) blk(27.2 + i * 2.1, 53.5 - j, j === h - 1 ? white : j > 3 ? teal : tealD, 3, 2);
    }
    for (let i = 0; i < 10; i++) {
      const left = i < 5, x = left ? 10 + (i % 3) * 5 : 47 + ((i - 5) % 3) * 5, y = 45 + Math.floor((i % 5) / 3) * 5;
      const on = Math.floor(f / 4) % 6 === i % 6, c = lamps[i % 5];
      part(() => rr(x, y, x + 3.2, y + 3.2, 0.9, (lx, ly, px, py, d, gx, gy) => (on ? (d > 1 ? mix(c, white, 0.35) : c) : d > 0.8 ? mix(off, c, 0.28) : gx + gy < 0 ? mix(off, c, 0.55) : off)));
      if (on) spark(x + 1, y + 1, 4, c, white);
    }
    for (const s of [[15, 56], [45, 56]]) {
      part(() => rr(s[0], s[1], s[0] + 8.4, s[1] + 3.2, 1, hull[1]));
      const kx = s[0] + 1 + Math.floor(f / 6) % 5;
      rr(kx, s[1] + 0.7, kx + 3, s[1] + 2.5, 0.6, (lx, ly) => (ly < s[1] + 1.5 ? mix(amber, white, 0.4) : amber));
    }
    cap(13.5, 18.5, 20.5, 11.5, 0.45, 0.45, glint);
    cap(15.5, 22.5, 18.5, 19.5, 0.35, 0.35, glint);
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
return spaceship_cockpit_hi;
},
function(){
const moving_lift_platform_hi = (() => {
  // 動く昇降床　12fps・48コマ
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

  const rock = ramp("332c44 4a4258 625a74 857d94 a49cae d8d2dc f0ecf4", 20);
  const steel = ramp("22263c 383c58 5c6284 9aa2c4 e0e6fa ffffff", 16);
  const yellow = ramp("7a4a08 b47814 d8920c ffc81e fff06a fffcc0", 14);
  const black = ramp("1c1430 2c2440 454058 66607c", 8);
  const moss = ramp("2f6e30 6cb848 b8e468", 6);
  const flame = ramp("1c3a8c 2a86e8 4cc0ff 6ee4ff c4f8ff ffffff", 14);
  const crackC = hex("#4a4258"), spk = hex("#fff6c8"), pA = hex("#c4f8ff"), pB = hex("#3a9cf0");
  const platform = bake(() => {
    part(() => poly([[10, 30], [58.5, 30], [53.5, 39.5], [42.5, 43.5], [26.5, 43.5], [15.5, 39.5]], (lx, ly, x, y) => {
      const n = vn(lx * 0.34, ly * 0.34) * 0.65 + vn(lx * 0.95, ly * 0.95) * 0.35;
      let v = 0.72 - (lx - 10) / 100 - (ly - 34) / 42 + (n - 0.5) * 0.55;
      if (Math.abs(vn(lx * 0.22 + 5, ly * 0.3) - 0.5) < 0.025) v -= 0.32;
      return pick(rock, v, x, y);
    }));
    for (const cx of [21.5, 34.5, 47.5]) part(() => rr(cx - 5.5, 39, cx + 5.5, 45, 2, (lx, ly, x, y, d) => {
      const u = (lx - cx + 5.5) / 11;
      let v = 0.94 - Math.abs(u - 0.32) * 1.3;
      if (Math.abs(ly - 42.6) < 0.35) v -= 0.3;
      if (ly > 43.6) v -= 0.2;
      return pick(steel, v, x, y);
    }));
    part(() => poly([[11, 16], [57.5, 16], [63.5, 25.5], [5, 25.5]], (lx, ly, x, y) => {
      const row = ly < 20.5 ? 0 : 1, seamX = (lx + (row ? 10 : 3)) % 14;
      let v = 0.82 - row * 0.06 - (lx - 34) / 200;
      v += (vn(lx * 0.3, ly * 0.45) - 0.5) * 0.26 + (h2(x, y) - 0.5) * 0.08;
      if (Math.abs(ly - 20.5) < 0.3 || seamX < 0.55) v -= 0.3;
      else if (seamX < 1.1 || Math.abs(ly - 21.2) < 0.3 || ly < 16.8) v += 0.16;
      if (Math.abs(vn(lx * 0.28 + 9, ly * 0.4) - 0.5) < 0.02) v -= 0.2;
      return pick(rock, v, x, y);
    }));
    for (const q of [[15, 17.6, 3.4], [50, 23.2, 2.8], [33, 24.4, 2]]) ell(q[0], q[1], q[2], 1.1, (nx, ny, nz, lx, ly, x, y) => (h2(x, y) > 0.3 ? pick(moss, 0.5 - ny * 0.4 + (h2(y, x) - 0.5) * 0.4, x, y) : 0));
    part(() => rr(5, 26, 64, 29.6, 0.6, (lx, ly, x, y) => pick(steel, (ly < 27 ? 0.95 : ly < 28.6 ? 0.68 : 0.42) - (x % 41 < 2 ? 0.2 : 0), x, y)));
    part(() => rr(6, 30, 63, 36.5, 0.5, (lx, ly, x, y) => {
      const s = (lx + ly) % 12;
      const lv = ly < 31.6 ? 0.2 : ly < 34.4 ? 0 : -0.2;
      const wear = h2(x >> 1, y >> 1) > 0.94 ? -0.14 : 0;
      if (s < 6) return pick(yellow, 0.68 + lv + wear + (s < 0.8 ? 0.16 : 0), x, y);
      return pick(black, 0.4 + lv - wear + (s < 6.8 ? 0.24 : 0), x, y);
    }));
    part(() => {
      for (const bx of [5, 60]) rr(bx, 29, bx + 4.4, 38.4, 1, (lx, ly, x, y) => pick(steel, 0.9 - Math.abs((lx - bx) / 4.4 - 0.32) * 1.2 - (ly > 37 ? 0.2 : 0), x, y));
    });
    for (const q of [[7.2, 31.6], [7.2, 35.6], [62.2, 31.6], [62.2, 35.6]]) {
      ell(q[0], q[1], 0.95, 0.95, steel[2]);
      blk(q[0] - 0.6, q[1] - 0.6, steel[14]);
    }
  });
  function render(f, ph) {
    const dy = Math.round(4 * Math.sin(ph) * Z), d = dy / Z;
    for (const cx of [21.5, 34.5, 47.5]) {
      const len = 10 + ((f + Math.floor(cx)) % 4 < 2 ? 2 : 0) - (cx === 34.5 ? -2 : 0);
      const top = 42 + d;
      part(() => poly([[cx - 4.6, top], [cx + 4.6, top], [cx + 1.2, top + len], [cx, top + len + 3.4], [cx - 1.2, top + len]], (lx, ly, x, y) => {
        const v = (ly - top) / (len + 3.4), e = Math.abs(lx - cx) / (4.6 * (1 - v * 0.75));
        return pick(flame, 1.14 - e * 0.85 - v * 0.6 + Math.sin(ly * 2.4 - f * 1.5708) * 0.07, x, y, 0.1);
      }), 0.3, flame[0]);
    }
    blit(platform, 0, dy);
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 14) % 24) / 24;
      const x = 12 + (i * 17) % 44 + Math.sin(p * 5 + i), y = 47 + d + p * (15 - d);
      if (y < 63) {
        blk(x, y, p < 0.5 ? pA : pB);
        if (p < 0.6) blk(x, y - 0.9, pB, 2, 1);
      }
    }
    if (f % 24 < 12) spark(17 + (f % 24), 18 + d, 5, spk);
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
return moving_lift_platform_hi;
},
function(){
const stone_circle_hi = (() => {
  // 環状列石　12fps・48コマ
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

  const grass = ramp("1c4a2a 2f6e30 4f9a3c 72bc46 b8e468 e4f89c", 16);
  const dirt = ramp("3a2420 5a3a2a 76502e a0784a", 10);
  const rock = ramp("3c3850 56506a 726a80 8a8496 a29cac d0ccd6 eeeaf2", 20);
  const moss = ramp("24542c 3f7c34 6aa83c a8dc58 e0f888", 12);
  const slab = ramp("5c5470 8f889c aaa4b6 ccc8d6 eceaf2", 14);
  const mote = hex("#fff09a"), beamA = hex("#fff7b0"), beamB = hex("#ffd85a"), glow = hex("#d8ff8a"), white = hex("#ffffff");
  const stone = (cx, base, w, h, seed) => part(() => poly([[cx - w / 2, base], [cx - w / 2 + 0.3, base - h + 3.2], [cx - w / 4, base - h + 0.2], [cx + w / 8, base - h], [cx + w / 3, base - h + 1.6], [cx + w / 2, base - h + 4], [cx + w / 2 + 0.6, base]], (lx, ly, x, y) => {
    const u = (lx - cx) / w;
    const n = vn(lx * 0.5 + seed, ly * 0.42) * 0.65 + vn(lx * 1.4, ly * 1.4 + seed) * 0.35;
    const cap = base - h + 2.6 + vn(lx * 0.9 + seed, 1) * 3.2;
    if (ly < cap) return pick(moss, 0.66 - u * 0.6 + (h2(x, y) - 0.5) * 0.4 - (ly > cap - 0.7 ? 0.24 : 0), x, y);
    if (vn(lx * 0.55 + seed * 3, ly * 0.55 + 7) > 0.78 || base - ly < 1.4 + vn(lx * 1.3, seed) * 2) return pick(moss, 0.4 - u * 0.4 + (h2(x, y) - 0.5) * 0.35, x, y);
    let v = (u < -0.22 ? 0.82 : u < 0.2 ? 0.58 : 0.3) + (n - 0.5) * 0.5 - (ly - base + h) / h * 0.08;
    if (Math.abs(vn(lx * 0.35 + seed, ly * 0.22) - 0.5) < 0.022) v -= 0.3;
    return pick(rock, v, x, y);
  }));
  const back = bake(() => {
    part(() => ell(34.5, 48.5, 29.3, 14.2, (nx, ny, nz, lx, ly, x, y, d) => {
      const lip = 55.5 + vn(lx * 0.9, 2) * 2.2 - nx * nx * 4;
      if (ly > lip) return pick(dirt, 0.6 - (ly - lip) * 0.11 + (h2(x >> 1, y >> 1) - 0.5) * 0.4 - nx * 0.15, x, y);
      let v = 0.6 - nx * 0.12 - ny * 0.08 + (vn(lx * 0.25, ly * 0.4) - 0.5) * 0.3;
      const blade = h2(x, y >> 1);
      if (blade > 0.86) v += 0.2; else if (blade < 0.14) v -= 0.18;
      if (ly > lip - 1) v -= 0.2;
      return pick(moss, v * 0.86, x, y);
    }), 0.25);
    stone(20.5, 40, 8.4, 22, 2);
    stone(34.5, 37, 9.4, 26, 5);
    stone(48.5, 40, 8.4, 21, 9);
  });
  const front = bake(() => {
    stone(10.5, 49.5, 9.4, 24, 3);
    stone(58.5, 49.5, 9.4, 25, 7);
    part(() => {
      ell(34.5, 50.5, 11.3, 4.2, (nx, ny, nz, lx, ly, x, y) => pick(slab, 0.2 - nx * 0.16, x, y));
      ell(34.5, 48.3, 11.3, 4.2, (nx, ny, nz, lx, ly, x, y, d) => pick(slab, 0.7 - nx * 0.22 - ny * 0.14 + (vn(lx * 0.6, ly * 0.9) - 0.5) * 0.35 + (d > 0.78 ? (ny < 0 ? 0.22 : -0.18) : 0), x, y));
    });
    ell(29.5, 47.3, 2.6, 1.1, moss[7]);
    ell(38.8, 49.3, 1.4, 0.8, moss[6]);
    stone(17.5, 58.5, 9.4, 17, 11);
    stone(51.5, 58.5, 9.4, 18, 4);
    stone(34.5, 62, 8.4, 9, 6);
  });
  const stars = [[10, 28], [34, 14], [58, 27], [20, 22], [48, 23], [17, 45], [51, 44], [34, 46], [8, 40], [60, 44], [37, 24], [24, 52], [45, 52], [34, 56]];
  function render(f, ph) {
    blit(back);
    for (let k = 0; k < 2; k++) {
      const phase = 0.5 + 0.5 * Math.sin(ph + k), wide = 3 + phase * 3;
      for (let y = Math.round((8 + k * 3) * Z); y <= Math.round(46 * Z); y++) {
        const ly = (y + 0.5) / Z, x0 = 44 - (ly - 6) * (0.45 + k * 0.32) + k * 5;
        for (let x = Math.ceil(x0 * Z); x <= (x0 + wide) * Z; x++) {
          const e = ((x + 0.5) / Z - x0) / wide, lv = B4[(y & 3) * 4 + (x & 3)];
          const dens = (1 - Math.abs(e - 0.5) * 2) * 7 + 1;
          if (lv < dens) dot(x, y, (x + y * 2 + Math.floor(f / 6) * 3) % 11 < 4 ? beamA : beamB);
        }
      }
    }
    blit(front);
    for (let i = 0; i < 14; i++) {
      const p = (f + i * 7) % 24;
      if (p < 8) spark(stars[i][0], stars[i][1], p > 2 && p < 6 ? 5 : 2, glow, white);
    }
    for (let i = 0; i < 7; i++) {
      const x = 23 + i * 3.8, y = 44 - ((f + i * 7) % 48) / 48 * 26;
      blk(x + Math.sin(ph * 2 + i) * 2, y, mote);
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
return stone_circle_hi;
},
function(){
const mushroom_rock_hi = (() => {
  // キノコ岩　12fps・48コマ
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

  const bandA = ramp("3c1620 54222a 763228 a44e36 c86a44 e8905c", 16);
  const bandB = ramp("481c22 62282a 8c3e2c bc6240 e08a56 f8ac74", 16);
  const bandC = ramp("58262a 76342c a25636 d28654 f4b478 ffd8a0", 16);
  const sand = ramp("96663a b47e48 d8a45e f0c478 ffe6a4 fff4cc", 14);
  const pale = sand[11], mid = sand[7], deep = sand[4];
  const bands = [bandA, bandB, bandC];
  const band = y => { const m = (y + 70) % 9; return m < 2 ? 2 : m < 5 ? 1 : 0; };
  const tex = (lx, ly) => vn(lx * 0.45, ly * 0.55) * 0.6 + vn(lx * 1.3, ly * 1.5) * 0.4 - 0.5;
  const ground = bake(() => part(() => ell(34.5, 58.5, 28.3, 5.8, (nx, ny, nz, lx, ly, x, y) => {
    let v = 0.66 - ny * 0.28 - nx * 0.08 + (h2(x, y) - 0.5) * 0.14;
    if (Math.sin(ly * 3.4 + Math.sin(lx * 0.35) * 2.4) > 0.86) v += 0.14;
    if (h2(x >> 1, y >> 1) > 0.95) v -= 0.3;
    return pick(sand, v, x, y);
  }), 0.35));
  const rocks = {};
  function rockLayer(shift) {
    return bake(() => {
      part(() => poly([[23, 58.5], [27.5, 53], [29.5, 48], [30.3, 40], [27, 31], [42.5, 31], [39.5, 40], [40.5, 49], [43, 53.5], [47.5, 58.5]], (lx, ly, x, y) => {
        const u = (lx - 34.5) / 9 - shift * 0.08 + Math.sin(ly * 0.7) * 0.12;
        const b = band(ly + Math.sin(lx * 0.3) * 0.6);
        let v = 0.72 - (u + 0.6) * 0.4 + tex(lx, ly) * 0.46;
        if ((ly + Math.sin(lx * 0.5)) % 3 < 0.45) v -= 0.18;
        if (ly < 37) v -= (37 - ly) * 0.05 + 0.1;
        return pick(bands[b], v, x, y);
      }));
      part(() => poly([[6, 27.5], [7, 22], [9, 18.5], [15, 14], [22, 8.2], [29, 6], [35.5, 4.8], [41, 6.4], [46.5, 9], [52, 13.6], [57, 15.5], [61, 19], [62.8, 26], [59, 29], [55.5, 32.4], [50, 33], [44, 34.4], [40, 32.6], [36, 32.2], [31, 34], [26, 35.4], [19, 33], [13, 33.4], [9, 30.5]], (lx, ly, x, y) => {
        const b = band(ly + Math.sin(lx * 0.2) * 1.5 + vn(lx * 0.3, ly * 0.3) * 1.2);
        const under = ly > 28.4 + Math.sin(lx * 0.5);
        let v = 0.57 - (lx - 34) / 110 - (ly - 19) / 40 + shift * (lx - 34) * 0.0025 + tex(lx, ly) * 0.42;
        if (under) v = 0.24 + tex(lx, ly) * 0.3 - (ly - 29) * 0.022;
        else if (ly > 27.6 + Math.sin(lx * 0.5)) v += 0.18;
        const stripe = (ly + Math.sin(lx * 0.24) * 1.4 + 70) % 4.5;
        if (stripe < 0.45) v -= 0.17; else if (stripe < 0.95) v += 0.12;
        if (vn(lx * 0.9 + 3, ly * 1.1) > 0.82) v -= 0.22;
        return pick(bands[b], v, x, y);
      }));
      ell(25.5 + shift, 11.5, 8.2, 2.5, (nx, ny, nz, lx, ly, x, y, d) => (B4[(y & 3) * 4 + (x & 3)] < (1 - d) * 14 ? bandC[15] : 0));
      cap(17, 22.5, 23.5, 24.5, 0.3, 0.55, bandC[2]); cap(23.5, 24.5, 25.5, 28.5, 0.55, 0.25, bandC[2]);
      cap(46.5, 17.5, 50.5, 22.5, 0.5, 0.25, bandA[1]); cap(48.5, 20, 52.5, 20.5, 0.35, 0.2, bandA[1]);
      for (const q of [[13.5, 58.5, 5.2, 3.7], [53.5, 60, 3.7, 2.7], [21.5, 61.3, 2.6, 2]]) part(() => ell(q[0], q[1], q[2], q[3], (nx, ny, nz, lx, ly, x, y) => pick(bandB, lt(nx, ny, nz) * 0.85 + 0.08 + tex(lx, ly) * 0.4, x, y)));
    });
  }
  function render(f, ph) {
    const shift = Math.round(2.4 * Math.sin(ph));
    blit(ground);
    ell(44.5 + shift * 3, 58.5, 10, 3, (nx, ny, nz, lx, ly, x, y, d) => (d < 0.7 || (x + y) % 2 === 0 ? sand[2] : 0));
    blit(rocks[shift] || (rocks[shift] = rockLayer(shift)));
    for (let i = 0; i < 30; i++) {
      const p = ((f + i * 13) % N) / N;
      const x = 8 + p * 51, y = 40 + (i * 7) % 22 + Math.sin(p * 9 + i) * 2;
      blk(x, y, i % 3 ? mid : pale);
      if (i % 4 === 0) { blk(x - 0.9, y, deep, 2, 1); blk(x - 1.8, y, deep, 2, 1); }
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
return mushroom_rock_hi;
},
function(){
const abacus_counting_sticks_hi = (() => {
  // 数え棒セット　12fps・48コマ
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
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const ramps = [ramp("6e0c24 a01a34 e83440 ff8a74 ffd0c0", 12), ramp("10286c 1c4a9c 2e82e0 7ccaff d0f0ff", 12), ramp("7a4a08 c07a0c ffc41e fff38a fffcd0", 12), ramp("0c3c24 1c6c3a 34b048 96ee80 dcffc8", 12)];
  const card = ramp("7a4a24 b07038 d8975a eab474 ffe0a8 fff4dc", 14);
  const bandW = ramp("9a92b0 c8c2d8 f2eef8 ffffff", 10);
  const felt = ramp("2a1c38 3a2a48 54405e 6e5878", 8);
  const K = hex("#251728"), gold = hex("#ffc41e"), ink2 = hex("#7a5a48");
  const tray = bake(() => part(() => poly([[10, 47], [58.5, 47], [61.5, 54], [7, 54]], (lx, ly, x, y) => pick(felt, ly < 48 ? 0.9 : ly < 50.5 ? 0.3 : 0.62 + (h2(x, y) - 0.5) * 0.3, x, y))));
  const box = bake(() => {
    part(() => rr(7, 52, 62, 63, 2, (lx, ly, x, y, d, gx, gy) => {
      let v = ly < 54.5 ? 0.8 : 0.56 - (lx - 34) / 220;
      if (lx > 58.5 || ly > 60.8) v = 0.24;
      v += (vn(lx * 0.25, ly * 1.6) - 0.5) * 0.24 + (h2(x, y) - 0.5) * 0.1;
      if (d < 0.8 && gy < 0) v = 0.95;
      return pick(card, v, x, y);
    }));
    part(() => rr(23, 54, 46, 61.5, 2, (lx, ly, x, y, d) => (d < 0.7 ? card[10] : card[13])), 0.35);
    for (let k = 0; k < 4; k++) {
      part(() => rr(25.6 + k * 5, 55.4, 29 + k * 5, 59, 0.8, (lx, ly, x, y, d, gx, gy) => ramps[k][gx + gy < -0.4 ? 9 : d < 0.7 ? 4 : 6]));
      blk(26.4 + k * 5, 59.9, ink2, 6, 1);
    }
  });
  const smooth = x => x * x * (3 - 2 * x);
  const open = (f, i) => {
    const p = (f - (i < 0 ? 0 : i * 1.2) + N) % N;
    if (p < 14) return 1;
    if (p < 24) return 1 - smooth((p - 14) / 10);
    if (p < 31) return 0;
    if (p < 39) return smooth((p - 31) / 8);
    return 1;
  };
  function stick(x0, y0, a, len, r) {
    const co = Math.cos(a), si = Math.sin(a), hw = 1.55;
    const x1 = x0 + si * len, y1 = y0 - co * len;
    grow(Math.min(x0, x1) - 2.2, y1 - 2.2, Math.max(x0, x1) + 2.2, y0 + 2.2);
    const ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - y0;
      const cx = x0 - dy * si / co;
      for (let x = Math.floor((cx - 2.6) * Z); x <= (cx + 2.6) * Z; x++) {
        const dx = (x + 0.5) / Z - x0;
        const along = dx * si - dy * co, cross = dx * co + dy * si;
        const t = along < 0 ? along : along > len ? along - len : 0;
        if (cross * cross + t * t > hw * hw) continue;
        let v = 0.62 - cross * 0.34 + (vn(along * 0.7, cross * 3) - 0.5) * 0.08;
        if (Math.abs(cross + 0.55) < 0.28) v += 0.22;
        if (along > len - 1.6) v += 0.12;
        if (Math.abs(along - len + 3.4) < 0.45) v -= 0.3;
        dot(x, y, pick(r, v, x, y));
      }
    }
  }
  function render(f) {
    blit(tray);
    for (let i = 0; i < 11; i++) {
      const s = open(f, i), a = (i - 5) * (0.02 + s * 0.085);
      const x0 = 34.5 + (i - 5) * (1.7 - s * 0.7), y0 = 56;
      const len = 43 + ((i * 7) % 3) * (1 - s);
      part(() => stick(x0, y0, a, len, ramps[i % 4]));
      blk(x0 + Math.sin(a) * len - 0.3, y0 - Math.cos(a) * len - 0.3, 0xffffffff);
    }
    const spread = open(f, -1), bw = 10 + spread * 3, by = 41.5 + spread;
    part(() => cap(34.5 - bw, by, 34.5 + bw, by, 1.85, 1.85, (nx, ny, nz, t, s, lx, ly, x, y) => pick(bandW, lt(nx, ny, nz) + 0.12 + ((x + y) % 9 < 2 ? -0.22 : 0), x, y)));
    blit(box);
    if (f > 30 && f < 44) {
      spark(9.5, 14.5, f % 4 < 2 ? 5 : 3, gold);
      spark(59.5, 14.5, f % 4 < 2 ? 3 : 5, gold);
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
return abacus_counting_sticks_hi;
},
function(){
const label_writer_hi = (() => {
  // ラベルライター　12fps・48コマ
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

  const body = ramp("6c6690 8e88ae b4aecc d4d0e6 ebe8f6 ffffff", 20);
  const tapeR = ramp("8a5c08 c88a0c ffcc24 fff38a fffcd0", 12);
  const lcd = ramp("568c78 86c8a0 b8ecc0 dcffdc", 10);
  const bez = ramp("282e48 3e4664 54607e 7884a4 a4b0cc", 12);
  const keyB = ramp("5c6490 8890b8 c4ccea eef2ff", 10);
  const keyR = ramp("8c1c34 e83440 ff8a74 ffd0c4", 10);
  const keyG = ramp("1c6c3a 34b048 96ee80 dcffc8", 10);
  const blue = ramp("14327c 1c5ab4 2e82e0 7cc0ff d0ecff", 12);
  const dot1 = hex("#2c5448"), dark = hex("#14141e"), purple = hex("#3a2a48"), red = hex("#e83440"), line = hex("#8fa4d8"), cord = hex("#b4aecc"), light = hex("#8fd8ff"), keyInk = hex("#5a5478");
  const keyAt = (i, j) => [18 + i * 6, 45 + j * 5];
  function key(i, j, hit) {
    const q = keyAt(i, j), y0 = q[1] + (hit ? 1 : 0);
    const r = i === 5 ? keyR : j === 2 && i === 0 ? keyG : keyB;
    part(() => rr(q[0], y0, q[0] + 4.3, q[1] + 3.6, 1.1, (lx, ly, x, y, d, gx, gy) => pick(r, 0.66 - gy * 0.3 - gx * 0.12 + (d > 1 ? 0.1 : 0), x, y)), 0.3, keyInk);
    blk(q[0] + 1.4, y0 + 1.2, i === 5 ? keyR[9] : purple, 3, 2);
  }
  const shell = bake(() => {
    part(() => rr(13, 25, 56, 63, 9.5, (lx, ly, x, y, d, gx, gy) => {
      let v = 0.74 - (lx - 34) / 130 - (ly - 44) / 150;
      if (d < 3.4) v += (-gx * 0.55 - gy * 0.75) * (1 - d / 3.4) * 0.42;
      if (Math.abs(d - 4.2) < 0.3) v += (gx + gy) * 0.14 - 0.03;
      return pick(body, v + (h2(x, y) - 0.5) * 0.025, x, y);
    }));
    part(() => rr(24.5, 24, 45, 28.4, 1.6, (lx, ly, x, y) => pick(bez, ly < 25.4 ? 0.82 : 0.46, x, y)));
    rr(28, 25, 41.4, 26.4, 0.3, dark);
    part(() => rr(18, 30, 51.4, 42.4, 2.4, (lx, ly, x, y, d, gx, gy) => pick(bez, d < 1 ? 0.6 + (gx + gy) * 0.25 : 0.34 + (ly - 30) * 0.008, x, y)));
    rr(20, 32, 49.4, 40.4, 0.8, (lx, ly, x, y) => pick(lcd, ly < 33.2 ? 0.3 : 0.7 + (y % 3 === 0 ? -0.07 : 0) + ((x + y) % 61 < 6 ? 0.2 : 0), x, y, 0.04));
    part(() => rr(56.4, 33, 60.4, 45.5, 1.4, (lx, ly, x, y) => pick(blue, 0.82 - (lx - 56.4) * 0.14 - ((y % 5 < 2) ? 0.22 : 0), x, y)));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) key(i, j, false);
  });
  const tape = (lx, ly, x, y) => {
    const u = lx - 29;
    let v = u < 2 ? 0.8 : u > 8.6 ? 0.28 : 0.56 + (u < 4.4 && u > 3.4 ? 0.18 : 0);
    return pick(tapeR, v + (h2(x, y >> 1) - 0.5) * 0.06, x, y);
  };
  function render(f) {
    const jit = f < 32 && f % 4 < 2 ? 0 : 0.6;
    if (f < 34) {
      const len = Math.min(20, 3 + Math.floor(f / 2) * 1.2), top = 25 - len;
      part(() => rr(29, top, 40.4, 27, 0.5, tape));
      for (let y = 22; y > top + 2; y -= 5) {
        rr(31.6, y - 1.4, 34.2, y + 1.4, 0.3, purple);
        ell(37, y, 1.5, 1.5, red);
      }
    } else {
      part(() => rr(29, 22, 40.4, 27, 0.5, tape));
      const k = f - 34, a = k * 0.09, cx = 34.5 + k * 1.3, cy = 15.5 + k * k * 0.22;
      if (cy < 52) {
        part(() => turn(cx, cy, a, -5.4, -9.4, 5.4, 9.4, (u, v, x, y) => {
          if (Math.abs(u) <= 1.2 && (v + 20) % 5 < 2.2) return purple;
          return pick(tapeR, u < -3.4 ? 0.82 : u > 3.4 ? 0.28 : 0.56, x, y);
        }));
      }
    }
    blit(shell);
    if (f >= 32 && f < 36) spark(27, 22.5, 6, light);
    const n = 1 + Math.floor((f % 34) / 5);
    for (let i = 0; i < n; i++) {
      const gx = 22 + i * 4;
      const pat = [[0, 0], [1, 0], [2, 1], [0, 2], [1, 2], [i % 3, 3], [2 - (i % 2), 3]];
      for (const q of pat) blk(gx + q[0], 33.8 + q[1] * 1.1, dot1, 2, 2);
    }
    if (f % 8 < 4 && n < 7) rr(22 + n * 4, 37.6, 25.2 + n * 4, 38.7, 0.2, dot1);
    if (f < 32) {
      const hit = (Math.floor(f / 3) * 7) % 18, j = Math.floor(hit / 6), i = hit % 6, q = keyAt(i, j);
      rr(q[0] - 0.4, q[1] - 0.4, q[0] + 4.7, q[1] + 4, 1.2, (lx, ly, x, y) => pick(body, 0.55, x, y));
      key(i, j, true);
      cap(22.5 - jit, 18.5, 25.5 - jit, 20.5, 0.4, 0.6, line);
      cap(46.5 + jit, 18.5, 43.5 + jit, 20.5, 0.4, 0.6, line);
    }
    cap(14 + jit, 62.5, 17.5 + jit, 62.5, 0.5, 0.5, cord);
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
return label_writer_hi;
},
function(){
const sho_mouth_organ_hi = (() => {
  // 笙　12fps・48コマ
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
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const bamboo = ramp("5a3418 8a5a24 a47430 d8a850 f4d488 fff0c0", 16);
  const glow = ramp("e0940c ffd23c fff6a0 ffffff", 12);
  const lacq = ramp("0c0a14 14101c 2a2038 46345a 7c6890 c8b8da ffffff", 22);
  const gold = ramp("5a340a 8a5412 cf8d1e ffcb3d fff09a fffce0", 16);
  const silver = ramp("565e80 7880a0 bcc2da f4f6ff", 12);
  const wood = ramp("24162c 352440 4c3864 6c5888 9480b0", 10);
  const edge = hex("#3c2014"), nodeC = hex("#5a3418"), hole = hex("#241a30"), ringA = hex("#4ab8e8"), ringB = hex("#8fd8ff");
  const hs = [18, 26, 34, 28, 20, 14, 22, 31, 38, 30, 21];
  const pipeX = i => 17 + i * 3.3;
  function pipe(i, on) {
    const x0 = pipeX(i), top = 49 - hs[i];
    part(() => rr(x0, top, x0 + 3.2, 49.5, 0.7, (lx, ly, x, y) => {
      const u = (lx - x0) / 3.2;
      let v = 0.96 - Math.abs(u - 0.3) * 1.15;
      if (ly < top + 1) return nodeC;
      const node = (ly - top + i * 5) % 11;
      if (on) return pick(glow, v + 0.14 - (node < 0.6 ? 0.3 : 0), x, y);
      v += (vn(lx * 3, ly * 0.12 + i) - 0.5) * 0.2;
      if (node < 0.6) v -= 0.36; else if (node < 1.2) v += 0.22;
      return pick(bamboo, v, x, y);
    }), 0.3, edge);
  }
  const pipes = hs.map((h, i) => [bake(() => pipe(i, false)), bake(() => pipe(i, true))]);
  const bowl = bake(() => {
    part(() => rr(15, 36, 54.4, 40.4, 1, (lx, ly, x, y) => pick(silver, (ly < 37 ? 0.98 : ly > 39.2 ? 0.14 : 0.62) - (lx - 34) / 110 + (vn(lx * 0.3, ly * 3) - 0.5) * 0.12, x, y)));
    for (let i = 0; i < 6; i++) ell(18.5 + i * 7, 38.2, 0.7, 0.7, silver[1]);
    part(() => poly([[50, 51], [59.5, 49], [61.5, 56.5], [52, 58.5]], (lx, ly, x, y) => pick(wood, 0.82 - (ly - 49) * 0.08, x, y)));
    part(() => rr(59, 49, 63.4, 57, 1.4, (lx, ly, x, y) => pick(gold, 0.94 - Math.abs((lx - 59) / 4.4 - 0.32) * 1.3 - (Math.abs(ly - 51) < 0.3 || Math.abs(ly - 55) < 0.3 ? 0.3 : 0), x, y)));
    part(() => ell(34.5, 52.8, 20.3, 9.8, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.56 + 0.02;
      const h = ((lx - 23.5) / 5.4) ** 2 + ((ly - 52) / 2.2) ** 2;
      if (h < 1) v += 0.5 * (1 - h);
      if (nx * 0.6 + ny * 0.8 > 0.82) v += 0.16;
      return pick(lacq, v, x, y, 0.06);
    }), 0.2);
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + i * 0.5, x = 34.5 - Math.cos(a) * 12.5, y = 55.5 + Math.sin(a) * 3;
      ell(x, y, 1.7, 1.2, (nx, ny, nz, lx, ly, px, py) => pick(gold, 0.66 - ny * 0.3, px, py));
      cap(x + 2.2, y + 0.4, x + 3.4, y - 0.3, 0.4, 0.2, gold[9]);
      blk(x - 0.4, y - 0.4, gold[14]);
    }
    part(() => ell(34.5, 46.3, 19.3, 4.8, (nx, ny, nz, lx, ly, x, y) => pick(gold, (ly < 45 ? 0.82 : ly < 48 ? 0.66 : 0.42) - nx * 0.22 + (vn(lx * 0.5, ly) - 0.5) * 0.14, x, y)));
    part(() => ell(34.5, 45.8, 16.3, 2.8, (nx, ny, nz, lx, ly, x, y) => pick(lacq, ny < -0.2 ? 0.06 : 0.18, x, y)), 0.3);
  });
  function render(f) {
    const lit = Math.floor(f / 4) % 12;
    hs.forEach((h, i) => {
      blit(pipes[i][lit === i ? 1 : 0]);
    });
    blit(bowl);
    hs.forEach((h, i) => {
      const x0 = pipeX(i);
      part(() => rr(x0, 42, x0 + 3.2, 46.4, 0.8, (lx, ly, x, y) => {
        const u = (lx - x0) / 3.2, v = 0.9 - Math.abs(u - 0.3) * 1.1;
        return lit === i ? pick(glow, v, x, y) : pick(bamboo, v - 0.1, x, y);
      }), 0.3, edge);
    });
    if (lit < 11) spark(pipeX(lit) + 1.6, 49 - hs[lit] - 3, 6, glow[4]);
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const cy = 24.5 - p * 16, rx = 6 + p * 20, ry = 2 + p * 3;
      for (let q = 0; q < 150; q++) {
        if (p > 0.6 && q % 6 > 2) continue;
        const a = q / 150 * TAU;
        const x = Math.round((34.5 + Math.cos(a) * rx) * Z), y = Math.round((cy + Math.sin(a) * ry) * Z);
        if (y > 3 && !tg[y * size + x]) {
          dot(x, y, p < 0.4 ? ringA : ringB);
          if (p < 0.4 && !tg[(y + 1) * size + x]) dot(x, y + 1, ringB);
        }
      }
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
return sho_mouth_organ_hi;
}
]);
