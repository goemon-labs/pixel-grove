window.pixelBatch("2001-hi",[
function(){
const giraffe_plain_hi = (() => {
  // キリン　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n);
    const cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1);
      const j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_FUR = makeRamp(["#75351a", "#a34d1d", "#cc6f21", "#e8922d", "#f9b43a", "#ffd35b", "#ffe992", "#fff6cb"], 12);
  const R_CREAM = makeRamp(["#8c5e3a", "#b88758", "#dbb07c", "#f1cf9e", "#fce5bf", "#fff8e6"], 10);
  const R_SPOT = makeRamp(["#381617", "#53221a", "#72311f", "#924423", "#b05828"], 8);
  const R_HOOF = makeRamp(["#23121a", "#3c2123", "#5a322c", "#7c4738"], 6);
  const OUT_D = hex("#2c141c"), OUT_M = hex("#4c231c"), OUT_L = hex("#763c20");
  const EYE_D = hex("#1f1118"), EYE_W = hex("#fffcf2"), EYE_I = hex("#6c3420");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay;
    const wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    const cx = ax + vx * t, cy = ay + vy * t;
    const r = r0 + (r1 - r0) * t;
    const dx = px - cx, dy = py - cy;
    return Math.hypot(dx, dy) - r;
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const dx = px - cx, dy = py - cy;
    const lx = (dx * c + dy * s) / rx, ly = (-dx * s + dy * c) / ry;
    return (Math.hypot(lx, ly) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) {
    return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.45) | 0, 0, ramp.length - 1)];
  }
  function addOutline(buf, occ, lightBias = 0) {
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (occ[i]) { out[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          const lit = (occ[i + S] && !occ[i - S]) || (occ[i + 1] && !occ[i - 1]);
          const bot = (occ[i - S] && !occ[i + S]);
          out[i] = bot || y > 118 + lightBias ? OUT_D : lit && y < 78 ? OUT_L : OUT_M;
        }
      }
    }
    return out;
  }
  function crop(buf) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (buf[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) return { x0: 0, y0: 0, w: 0, h: 0, px: new Uint32Array(0) };
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(buf.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Deterministic Voronoi-style organic giraffe coat patches
  const spots = [];
  const spotDefs = [
    [52, 86, 6.2], [63, 83, 6.8], [76, 84, 6.4], [87, 89, 5.8], [58, 97, 5.6],
    [71, 96, 6.5], [82, 100, 5.4], [47, 96, 5.0], [92, 76, 5.6], [85, 67, 5.2],
    [95, 62, 5.0], [90, 52, 4.6], [99, 48, 4.4], [94, 39, 4.0], [50, 110, 4.0],
    [82, 112, 4.0], [66, 89, 5.0], [74, 75, 5.2], [86, 79, 5.5], [56, 77, 4.2]
  ];
  function isSpot(x, y, nxOff = 0) {
    const wx = x + (snoise(x * 0.14 + nxOff, y * 0.14) - 0.5) * 4.2;
    const wy = y + (snoise(x * 0.14 + 5.1, y * 0.14 + nxOff) - 0.5) * 4.2;
    let d1 = 999, d2 = 999, r1 = 5;
    for (let i = 0; i < spotDefs.length; i++) {
      const [sx, sy, sr] = spotDefs[i];
      const d = Math.hypot(wx - sx, wy - sy) / sr;
      if (d < d1) { d2 = d1; d1 = d; r1 = sr; } else if (d < d2) d2 = d;
    }
    return d1 < 0.78 && (d2 - d1) > 0.24 ? (d1 < 0.62 ? 2 : 1) : 0;
  }

  function renderField(sdf, shadeFn, lightBias = 0) {
    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const d = sdf(x, y);
        if (d > 0) continue;
        const idx = y * S + x;
        occ[idx] = 1;
        const gx = sdf(x + 1, y) - sdf(x - 1, y);
        const gy = sdf(x, y + 1) - sdf(x, y - 1);
        const gl = Math.hypot(gx, gy) || 1;
        const nz = clamp(Math.sqrt(Math.max(0, 1 - clamp((-d / 11), 0, 1) < 0 ? 0 : Math.pow(clamp(1 + d / 11, 0, 1), 2))), 0.15, 1);
        const nx = (gx / gl) * (1 - Math.abs(clamp(-d / 12, 0, 1)) * 0.55);
        const ny = (gy / gl) * (1 - Math.abs(clamp(-d / 12, 0, 1)) * 0.55);
        const nlen = Math.hypot(nx, ny, nz) || 1;
        const diff = clamp((-0.45 * nx - 0.58 * ny + 0.68 * nz) / nlen, 0, 1);
        const dit = BAYER[y & 3][x & 3] / 16;
        buf[idx] = shadeFn(x, y, d, diff, dit, nx / nlen, ny / nlen);
      }
    }
    return crop(addOutline(buf, occ, lightBias));
  }

  // 1. Tail (pivots around (43, 82))
  const tailSprite = renderField(
    (x, y) => smin(
      cap(x, y, 44, 83, 33, 108, 2.5, 1.9),
      ell(x, y, 30, 115, 5.2, 8.2, 0.36), 3.0
    ),
    (x, y, d, diff, dit) => {
      const fur = snoise(x * 0.55, y * 0.25) * 0.18;
      if (y > 106) return shade(R_SPOT, 0.18 + diff * 0.62 + fur, dit);
      return shade(R_FUR, 0.20 + diff * 0.58 + fur, dit);
    }
  );

  // 2. Far legs (back-left & front-left recessed, darker tone)
  const farLegs = renderField(
    (x, y) => {
      const bl = smin(cap(x, y, 54, 96, 56, 121, 5.6, 3.8), cap(x, y, 56, 121, 57, 141, 3.9, 3.5), 2.5);
      const blh = ell(x, y, 58, 143.5, 5.2, 4.0, 0.05);
      const fl = smin(cap(x, y, 86, 98, 86, 122, 5.4, 3.8), cap(x, y, 86, 122, 87, 141, 3.9, 3.5), 2.5);
      const flh = ell(x, y, 88, 143.5, 5.2, 4.0, 0.05);
      return Math.min(smin(bl, blh, 1.2), smin(fl, flh, 1.2));
    },
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.8, y * 0.3) - 0.5) * 0.14;
      if (y > 138.5) return shade(R_HOOF, 0.12 + diff * 0.48, dit);
      const knee = Math.abs(y - 122) < 3.5 ? 0.10 : 0;
      const sp = isSpot(x + 8, y - 4, 2.3) && y < 126;
      return shade(sp ? R_SPOT : R_FUR, 0.08 + diff * 0.46 + fur + knee - (y > 125 ? 0.05 : 0), dit);
    }
  );

  // 3. Body, neck, mane, near legs
  function bodySDF(x, y) {
    const chest = ell(x, y, 78, 86, 18.5, 16.5, -0.35);
    const rump = ell(x, y, 55, 89, 17.5, 16.0, 0.25);
    const torso = smin(chest, rump, 11.0);
    const neck = cap(x, y, 79, 80, 97, 36, 13.5, 7.6);
    const mane = cap(x, y, 66, 72, 87, 34, 3.8, 2.9);
    const bl = smin(cap(x, y, 47, 94, 46, 121, 7.0, 4.1), cap(x, y, 46, 121, 46, 142, 4.2, 3.7), 2.5);
    const blh = ell(x, y, 47.5, 144.5, 5.6, 4.3, 0.05);
    const fl = smin(cap(x, y, 77, 98, 77, 122, 6.2, 4.0), cap(x, y, 77, 122, 77, 142, 4.1, 3.7), 2.5);
    const flh = ell(x, y, 78.5, 144.5, 5.6, 4.3, 0.05);
    let d = smin(torso, neck, 9.0);
    d = smin(d, mane, 1.5);
    d = smin(d, bl, 4.0);
    d = smin(d, blh, 1.2);
    d = smin(d, fl, 4.0);
    d = smin(d, flh, 1.2);
    return d;
  }
  const bodySprite = renderField(bodySDF, (x, y, d, diff, dit, nx, ny) => {
    const fur = (snoise(x * 0.72, y * 0.34) - 0.5) * 0.16;
    const fine = (hash2(x, y) - 0.5) * 0.05;
    // Mane along back of neck
    const maneLine = x - (66 + (72 - y) * 0.55);
    if (y >= 32 && y <= 76 && maneLine < -2.2 && maneLine > -11.5) {
      const tuft = Math.sin(y * 1.15) * 0.12;
      return shade(R_SPOT, 0.22 + diff * 0.65 + tuft + fur, dit);
    }
    // Hooves
    if (y > 139.5) return shade(R_HOOF, 0.22 + diff * 0.62, dit);
    // Underside cream belly & front inner neck highlight
    const belly = y > 96 && x > 53 && x < 74;
    const lowerLeg = y > 125;
    const frontNeck = x > 92 && y > 40 && y < 78;
    const rim = (d > -2.5 && ny < -0.25) ? 0.10 : 0;
    const edgeAO = d > -2.2 ? -0.12 : 0;
    const sp = !belly && !lowerLeg && !frontNeck ? isSpot(x, y, 0.7) : 0;
    if (sp) return shade(R_SPOT, 0.26 + diff * 0.68 + fur + (sp === 1 ? 0.14 : 0), dit);
    if (belly) return shade(R_CREAM, 0.30 + diff * 0.55 + fur, dit);
    if (lowerLeg) return shade(R_CREAM, 0.36 + diff * 0.62 + fur + rim, dit);
    const base = 0.32 + diff * 0.64 + fur + fine + rim + edgeAO;
    return shade(R_FUR, base, dit);
  });

  // 4. Ear (pivots around (93, 31))
  const earSprite = renderField(
    (x, y) => ell(x, y, 86, 26, 9.2, 4.4, 0.38),
    (x, y, d, diff, dit) => {
      const inner = ell(x, y, 85, 26.5, 5.8, 2.2, 0.38) < 0;
      const fur = (snoise(x * 0.7, y * 0.7) - 0.5) * 0.12;
      if (inner) return shade(R_SPOT, 0.25 + diff * 0.52 + fur, dit);
      return shade(R_FUR, 0.32 + diff * 0.64 + fur, dit);
    }
  );

  // 5. Head, two ossicones, snout, nostril, mouth
  function headSDF(x, y) {
    const cranium = ell(x, y, 102, 32, 12.2, 10.6, 0.22);
    const muzzle = cap(x, y, 106, 33, 124, 41, 8.8, 6.2);
    const chin = ell(x, y, 118, 43, 6.2, 4.0, 0.18);
    const h1 = cap(x, y, 97, 24, 93, 14, 2.5, 2.1);
    const h1t = ell(x, y, 92.6, 13.5, 3.0, 2.6, 0.0);
    const h2 = cap(x, y, 105, 23, 103, 13, 2.5, 2.1);
    const h2t = ell(x, y, 103.0, 12.5, 3.0, 2.6, 0.0);
    let d = smin(cranium, muzzle, 4.2);
    d = smin(d, chin, 2.8);
    d = Math.min(d, smin(h1, h1t, 0.9), smin(h2, h2t, 0.9));
    return d;
  }
  const headBase = renderField(headSDF, (x, y, d, diff, dit, nx, ny) => {
    const fur = (snoise(x * 0.68, y * 0.68) - 0.5) * 0.14;
    // Ossicone dark tips
    if (y < 18.5) return shade(R_SPOT, 0.22 + diff * 0.62 + fur, dit);
    if (y < 24 && (x < 99 || x > 101)) return shade(R_FUR, 0.28 + diff * 0.62, dit);
    // Soft cream muzzle & cheek
    if (x > 113) {
      // Nostril
      if (Math.hypot((x - 124.5) * 1.1, (y - 38.2) * 1.5) < 1.9) return OUT_D;
      // Gentle smile line
      if (y > 42.5 && y < 44.3 && x > 116 && x < 126) return OUT_M;
      return shade(R_CREAM, 0.34 + diff * 0.62 + fur, dit);
    }
    // Cute forehead / cheek patches
    const p1 = Math.hypot(x - 95, y - 34) < 4.3;
    const p2 = Math.hypot(x - 98, y - 28) < 2.8;
    if (p1 || p2) return shade(R_SPOT, 0.28 + diff * 0.60 + fur, dit);
    // Cheek blush warmth
    if (y > 35 && y < 41 && x > 104 && x < 112) return shade(R_CREAM, 0.42 + diff * 0.50, dit);
    const rim = (d > -2.2 && ny < -0.3) ? 0.10 : 0;
    return shade(R_FUR, 0.34 + diff * 0.62 + fur + rim, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j;
      if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[srow + i];
        if (!c) continue;
        const tx = bx + i;
        if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx);
    const my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
          const c = px[sy * w + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }
  }
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }
  function drawEye(dx, dy, blink) {
    const ex = 109 + dx, ey = 32 + dy;
    if (blink) {
      for (let i = -3; i <= 3; i++) {
        plot(ex + i, ey + (Math.abs(i) < 2 ? 1 : 0), OUT_D);
        plot(ex + i, ey + 1 + (Math.abs(i) < 2 ? 1 : 0), OUT_M);
      }
      return;
    }
    for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) {
      const d = Math.hypot(i / 3.2, j / 4.0);
      if (d <= 1.0) plot(ex + i, ey + j, d > 0.78 ? EYE_I : EYE_D);
    }
    plot(ex - 1, ey - 2, EYE_W); plot(ex, ey - 2, EYE_W);
    plot(ex - 1, ey - 1, EYE_W); plot(ex + 1, ey + 1, hex("#7d5240"));
    // Upper eyelash arc
    for (let i = -3; i <= 2; i++) plot(ex + i, ey - 4 + (i > 0 ? 1 : 0), OUT_D);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const sway = Math.sin(t * Math.PI / 30);
    const flick = pulse(t, 14, 22, 24, 32);
    const h = Math.round(sway * 2.0);
    blitRot(tailSprite, 44, 83, 0.28 * sway + 0.10);
    blit(farLegs);
    blit(bodySprite);
    blitRot(earSprite, 93, 29, -0.68 * flick, 0, h);
    blit(headBase, 0, h);
    drawEye(0, h, t >= 36 && t < 39);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giraffe_plain_hi;
},
function(){
const zebra_plain_hi = (() => {
  // シマウマ　12fps・60コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n);
    const cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1);
      const j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_WHITE = makeRamp(["#626d8a", "#8695b5", "#aabbd8", "#ccdcf0", "#e7f1fa", "#fffcf6"], 12);
  const R_STRIPE = makeRamp(["#1a1728", "#27233b", "#3a3654", "#514e70", "#6f6e92"], 10);
  const R_HOOF = makeRamp(["#171321", "#2b253a", "#45405b", "#645f7f"], 6);
  const OUT_D = hex("#1f1626"), OUT_M = hex("#362f48"), OUT_L = hex("#5a5c7a");
  const EYE_D = hex("#1a1420"), EYE_W = hex("#fffcf5"), EYE_I = hex("#4f4968");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) {
    return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.44) | 0, 0, ramp.length - 1)];
  }
  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const d = sdf(x, y);
        if (d > 0) continue;
        const idx = y * S + x;
        occ[idx] = 1;
        const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
        const gl = Math.hypot(gx, gy) || 1;
        const nz = clamp(Math.pow(clamp(1 + d / 13, 0, 1), 0.72), 0.18, 1);
        const nx = (gx / gl) * (1 - clamp(-d / 14, 0, 0.55));
        const ny = (gy / gl) * (1 - clamp(-d / 14, 0, 0.55));
        const nl = Math.hypot(nx, ny, nz) || 1;
        const diff = clamp((-0.44 * nx - 0.58 * ny + 0.68 * nz) / nl, 0, 1);
        buf[idx] = shadeFn(x, y, d, diff, BAYER[y & 3][x & 3] / 16, ny / nl);
      }
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (occ[i]) { out[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Tail pivots at (37, 72)
  const tailSp = renderField(
    (x, y) => smin(cap(x, y, 39, 72, 24, 96, 3.0, 2.2), ell(x, y, 22, 104, 5.8, 9.2, 0.28), 3.0),
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.5, y * 0.28) - 0.5) * 0.20;
      return shade(y > 90 || Math.sin(y * 0.5) > 0.3 ? R_STRIPE : R_WHITE, 0.20 + diff * 0.62 + fur, dit);
    }
  );

  // Far legs (back-left & front-left)
  const farSp = renderField(
    (x, y) => {
      const bl = smin(cap(x, y, 56, 94, 58, 114, 7.6, 5.0), cap(x, y, 58, 114, 59, 134, 5.0, 4.4), 2.5);
      const fl = smin(cap(x, y, 97, 94, 98, 114, 6.8, 4.9), cap(x, y, 98, 114, 99, 134, 4.9, 4.4), 2.5);
      return Math.min(smin(bl, ell(x, y, 60.5, 136, 5.8, 4.6), 1.2), smin(fl, ell(x, y, 100.5, 136, 5.8, 4.6), 1.2));
    },
    (x, y, d, diff, dit) => {
      if (y > 130) return shade(R_HOOF, 0.14 + diff * 0.45, dit);
      const stripe = Math.sin(y * 0.52 + snoise(x * 0.1, y * 0.1) * 1.4) > 0.18;
      return shade(stripe ? R_STRIPE : R_WHITE, 0.08 + diff * 0.45, dit);
    }
  );

  // Main body + neck + spiky mane + near legs
  function bodySDF(x, y) {
    const chest = ell(x, y, 88, 79, 22.0, 19.5, -0.25);
    const rump = ell(x, y, 58, 82, 22.5, 19.5, 0.22);
    const torso = smin(chest, rump, 14.0);
    const neck = cap(x, y, 86, 72, 106, 40, 19.0, 12.2);
    const mane = cap(x, y, 71, 60, 99, 29, 7.2, 6.4) + Math.sin((x + y) * 0.65) * 1.1;
    const bl = smin(cap(x, y, 47, 93, 46, 115, 9.2, 5.2), cap(x, y, 46, 115, 45, 135, 5.2, 4.6), 3.0);
    const fl = smin(cap(x, y, 89, 95, 89, 115, 7.6, 5.0), cap(x, y, 89, 115, 88, 135, 5.0, 4.6), 3.0);
    let d = smin(torso, neck, 9.0);
    d = smin(d, mane, 2.5);
    d = smin(d, bl, 4.5);
    d = smin(d, ell(x, y, 46.5, 137.5, 6.4, 4.8), 1.3);
    d = smin(d, fl, 4.5);
    d = smin(d, ell(x, y, 89.5, 137.5, 6.4, 4.8), 1.3);
    return d;
  }
  const bodySp = renderField(bodySDF, (x, y, d, diff, dit, ny) => {
    const fur = (snoise(x * 0.65, y * 0.35) - 0.5) * 0.14;
    if (y > 131.5) return shade(R_HOOF, 0.20 + diff * 0.60, dit);
    // Spiky upright black-tipped mane along top crest
    const maneD = cap(x, y, 71, 58, 99, 28, 6.8, 5.8);
    if (maneD < 0.8 && x < 103 && y < 62 && (x - 71) * 0.72 + (y - 58) * 0.70 < 16) {
      const tuft = Math.sin((x + y) * 0.75) > -0.15;
      return shade(tuft ? R_STRIPE : R_WHITE, 0.22 + diff * 0.65 + fur, dit);
    }
    // Natural curved zebra stripe field
    const warp = (snoise(x * 0.08, y * 0.08) - 0.5) * 2.5;
    let isDark = false;
    if (y > 106) {
      // Horizontal leg bands
      isDark = Math.sin((y + (x > 65 ? 1.5 : 0)) * 0.56 + warp * 0.4) > 0.16;
    } else if (x < 68 && y > 78) {
      // Fanning bold rump chevrons
      const ang = Math.atan2(y - 78, x - 44);
      isDark = Math.sin(ang * 9.5 + Math.hypot(x - 44, y - 78) * 0.14 + warp * 0.25) > 0.05;
    } else if (y < 64 && x > 82) {
      // Neck diagonal bands
      isDark = Math.sin((x * 0.12 + y * 0.36) + warp * 0.25) > 0.05;
    } else {
      // Vertical torso stripes wrapping over belly
      const bellyW = y > 86 ? (y - 86) * 0.15 : 0;
      isDark = Math.sin((x + bellyW) * 0.42 + warp * 0.55) > 0.08;
    }
    // Clean white belly under-edge
    if (y > 96 && x > 56 && x < 82) isDark = false;
    const rim = d > -2.5 && ny < -0.2 ? 0.12 : 0;
    return shade(isDark ? R_STRIPE : R_WHITE, 0.26 + diff * 0.66 + fur + rim, dit);
  });

  // Ear
  const earSp = renderField(
    (x, y) => ell(x, y, 102, 23, 5.0, 9.2, -0.35),
    (x, y, d, diff, dit) => {
      const tip = y < 19;
      const inner = ell(x, y, 103, 24, 2.5, 5.5, -0.35) < 0;
      if (tip) return shade(R_STRIPE, 0.22 + diff * 0.52, dit);
      return shade(inner ? R_STRIPE : R_WHITE, (inner ? 0.48 : 0.34) + diff * 0.55, dit);
    }
  );

  // Head with blaze, bold cheek stripes, dark muzzle
  const headSp = renderField(
    (x, y) => {
      const cr = ell(x, y, 112, 37, 13.8, 12.2, 0.22);
      const mz = cap(x, y, 114, 37, 133, 47, 10.6, 8.0);
      const jaw = ell(x, y, 108, 44, 10.2, 8.8, 0.3);
      return smin(smin(cr, mz, 4.5), jaw, 3.0);
    },
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.6, y * 0.6) - 0.5) * 0.12;
      // Dark velvety muzzle
      if (x > 127.5 && y > 39.5) {
        if (Math.hypot((x - 134.5) * 1.1, (y - 45.5) * 1.4) < 2.2) return OUT_D;
        if (y > 50 && y < 52 && x > 127 && x < 136) return OUT_D;
        return shade(R_STRIPE, 0.24 + diff * 0.58 + fur, dit);
      }
      // Cheek / brow stripes converging gracefully
      const st = Math.sin((x * 0.42 - y * 0.28) + snoise(x * 0.12, y * 0.12) * 0.6);
      const cheek = y > 35 && x > 100 && x < 126 && st > 0.08;
      const fore = y < 34 && x > 106 && Math.sin(x * 0.55 + y * 0.18) > 0.15;
      return shade((cheek || fore) ? R_STRIPE : R_WHITE, 0.28 + diff * 0.65 + fur, dit);
    }
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0) + 12, by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx + 12);
    const my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx + 12);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitBend(sp, lean) {
    const { x0, y0, w, h, px } = sp;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j; if (ty < 0 || ty >= S) continue;
      const dx = Math.round(clamp((98 - ty) / 36, 0, 1) * lean * 3.0);
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = x0 + i + dx + 12; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawEye(dx, dy, blink) {
    const ex = 129 + dx, ey = 37 + dy;
    if (blink) {
      for (let i = -3; i <= 3; i++) plot(ex + i, ey + (Math.abs(i) < 2 ? 1 : 0), OUT_D);
      return;
    }
    for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) {
      const d = Math.hypot(i / 3.2, j / 3.9);
      if (d <= 1.0) plot(ex + i, ey + j, d > 0.78 ? EYE_I : EYE_D);
    }
    plot(ex - 1, ey - 2, EYE_W); plot(ex, ey - 2, EYE_W); plot(ex - 1, ey - 1, EYE_W);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const lean = pulse(t, 9, 25, 31, 48);
    const nod = Math.round(lean * 4);
    const lx = Math.round(lean * 3);
    const swish = pulse(t, 20, 27, 29, 41);
    blitRot(tailSp, 39, 72, 0.44 * swish);
    blit(farSp);
    blitBend(bodySp, lean);
    blitRot(earSp, 106, 29, -0.36 * pulse(t, 36, 42, 43, 50), lx, nod);
    blit(headSp, lx, nod);
    drawEye(lx, nod, t >= 41 && t <= 43);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return zebra_plain_hi;
},
function(){
const seaotter_hi = (() => {
  // ラッコ　12fps・48コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_FUR = makeRamp(["#3e1d27", "#5a2b2e", "#793d32", "#9b5639", "#bc7346", "#d8945a", "#ecb47a"], 12);
  const R_DARK = makeRamp(["#28131d", "#3d1e26", "#582c2c", "#743e33", "#8e543e"], 8);
  const R_FACE = makeRamp(["#98684b", "#bd8f67", "#deb78c", "#f3d5ae", "#fbe8cb", "#fff7e5"], 12);
  const OUT_D = hex("#26121c"), OUT_M = hex("#452126"), OUT_L = hex("#6c3d32");
  const NOSE_D = hex("#2b2330"), NOSE_L = hex("#8494b4"), EYE_D = hex("#1b1018"), EYE_W = hex("#fffcf5");
  const WHISK = hex("#fff5dc");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) {
    return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)];
  }
  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 16, 0, 1), 0.7), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 18, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 18, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.38 * nx - 0.62 * ny + 0.68 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 106 ? OUT_D : y < 60 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Far webbed hind foot (pivots around (48, 86))
  const hindSp = renderField(
    (x, y) => smin(cap(x, y, 50, 88, 28, 80, 6.2, 5.2), ell(x, y, 25, 76, 9.2, 5.6, 0.35), 2.5),
    (x, y, d, diff, dit) => shade(R_DARK, 0.16 + diff * 0.56 + (snoise(x * 0.6, y * 0.4) - 0.5) * 0.12, dit)
  );
  // Near webbed hind foot (pivots around (49, 89))
  const footSp = renderField(
    (x, y) => {
      const a = cap(x, y, 50, 90, 26, 86, 7.6, 7.2);
      const t1 = ell(x, y, 20, 80, 6.5, 4.5, 0.4);
      const t2 = ell(x, y, 17, 87, 7.2, 4.8, 0.08);
      const t3 = ell(x, y, 21, 93, 6.6, 4.5, -0.35);
      return smin(smin(a, t1, 2.2), smin(t2, t3, 2.2), 2.2);
    },
    (x, y, d, diff, dit) => {
      const web = Math.sin((y - 86) * 0.85) * 0.08;
      const fur = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.16;
      return shade(R_DARK, 0.24 + diff * 0.62 + fur + web, dit);
    }
  );
  // Plump floating body + fluffy tail tucked left-down
  const bodySp = renderField(
    (x, y) => {
      const torso = ell(x, y, 78, 86, 36.5, 22.0, -0.05);
      const hip = ell(x, y, 48, 92, 16.0, 12.0, -0.35);
      const tail = cap(x, y, 42, 95, 19, 102, 10.5, 5.8);
      return smin(smin(torso, hip, 9.0), tail, 6.0);
    },
    (x, y, d, diff, dit) => {
      // Soft wet otter fur direction strokes
      const fur = (snoise(x * 0.42, y * 0.95) - 0.5) * 0.20 + (hash2(x, y) - 0.5) * 0.05;
      const belly = y < 86 && x > 54 && x < 104 ? (86 - y) / 28 : 0;
      const base = 0.20 + diff * 0.62 + fur + belly * 0.16;
      const isTail = x < 42;
      return shade(isTail ? R_DARK : R_FUR, base - (isTail ? 0.04 : 0), dit);
    }
  );
  // Rounded cute front paws folded together on chest
  const pawsSp = renderField(
    (x, y) => {
      const p1 = cap(x, y, 80, 92, 74, 72, 9.2, 7.6);
      const p2 = cap(x, y, 90, 90, 86, 70, 9.0, 7.4);
      return smin(p1, p2, 1.5);
    },
    (x, y, d, diff, dit) => {
      const sep = Math.abs(x - 81) < 1.3 && y < 82 ? -0.35 : 0;
      const toe = y < 71 && Math.sin(x * 1.4) > 0.4 ? -0.22 : 0;
      const fur = (snoise(x * 0.6, y * 0.8) - 0.5) * 0.16;
      return shade(R_FUR, 0.26 + diff * 0.62 + fur + sep + toe, dit);
    }
  );
  // Round creamy face with small dark ears, dark rounded nose, whiskers
  const headSp = renderField(
    (x, y) => {
      const face = ell(x, y, 114, 67, 25.5, 22.8, 0.12);
      const e1 = ell(x, y, 95, 50, 5.2, 5.5, -0.3);
      const e2 = ell(x, y, 127, 47, 5.2, 5.2, 0.2);
      return smin(smin(face, e1, 2.0), e2, 2.0);
    },
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.52, y * 0.75) - 0.5) * 0.14;
      // Cute dark brown ears
      if (Math.hypot(x - 95, y - 50) < 6.0 || Math.hypot(x - 127, y - 47) < 5.6)
        return shade(R_FUR, 0.22 + diff * 0.55 + fur, dit);
      // Warm darker fur collar framing back of head
      const edge = (x < 97 || y > 82) ? clamp((97 - x) * 0.1 + (y - 82) * 0.12, 0, 1) : 0;
      if (edge > 0.42) return shade(R_FUR, 0.34 + diff * 0.58 + fur, dit);
      // Big diamond-round glossy black nose
      const nd = Math.hypot((x - 126) / 6.2, (y - 67) / 4.8);
      if (nd <= 1.0) return Math.hypot(x - 124, y - 65) < 2.2 ? NOSE_L : NOSE_D;
      // Gentle smile curve beneath nose
      const my = 76.8 - 0.11 * (x - 125) * (x - 125);
      if (Math.abs(y - my) < 1.1 && x > 119 && x < 131) return OUT_M;
      if (Math.abs(x - 125) < 0.9 && y >= 71 && y <= 76.5) return OUT_M;
      // Cheek fluff
      const val = 0.44 + diff * 0.52 + fur - edge * 0.22;
      return shade(R_FACE, val, dit);
    }
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawFaceDetails(dx, dy, blink) {
    const ex = 113 + dx, ey = 61 + dy;
    if (blink) {
      for (let i = -4; i <= 4; i++) plot(ex + i, ey + (Math.abs(i) < 2 ? 1 : 0), OUT_D);
    } else {
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
        if (Math.hypot(i, j) <= 4.1) plot(ex + i, ey + j, EYE_D);
      }
      plot(ex - 1, ey - 2, EYE_W); plot(ex, ey - 2, EYE_W); plot(ex - 1, ey - 1, EYE_W);
    }
    // Delicate pale cream whiskers fanning gently
    for (let k = 0; k < 12; k++) {
      plot(119 - k + dx, 71 + Math.round(k * 0.18) + dy, WHISK);
      plot(118 - k + dx, 74 + Math.round(k * 0.35) + dy, WHISK);
      if (k < 9) {
        plot(132 + k + dx, 69 + Math.round(k * 0.16) + dy, WHISK);
        plot(132 + k + dx, 72 + Math.round(k * 0.30) + dy, WHISK);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const th = t * Math.PI / 24;
    const kick = Math.sin(th * 2);
    const bob = Math.round(Math.sin(th) * 3.0);
    blitRot(hindSp, 50, 88, 0.28 * kick + 0.24, 0, bob);
    blitRot(footSp, 50, 90, -0.27 * kick - 0.12, 0, bob);
    blit(bodySp, 0, bob);
    blit(pawsSp, 0, bob + Math.round(Math.cos(th * 2) * 1.8));
    const lift = bob - Math.round(Math.cos(th) * 2.0);
    blit(headSp, 0, lift);
    drawFaceDetails(0, lift, t >= 32 && t <= 34);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seaotter_hi;
},
function(){
const prairiedog_hi = (() => {
  // プレーリードッグ　12fps・60コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_SAND = makeRamp(["#6b3220", "#954f2b", "#be7337", "#dc994e", "#f0bd71", "#fadd9e", "#fff2ca"], 12);
  const R_BELLY = makeRamp(["#a6754a", "#cb9c69", "#e6c38d", "#f6dda9", "#fff1cb", "#fffcf0"], 10);
  const R_TIP = makeRamp(["#221623", "#38283e", "#514059", "#6f5e78"], 6);
  const OUT_D = hex("#29161f"), OUT_M = hex("#4c271f"), OUT_L = hex("#7d472b");
  const EYE_D = hex("#1d121a"), EYE_W = hex("#fffcf5"), NOSE_C = hex("#2b2131");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) {
    return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)];
  }
  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 16, 0, 1), 0.72), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 18, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 18, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.38 * nx - 0.62 * ny + 0.68 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 122 ? OUT_D : y < 48 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Short dark-tipped tail
  const tailSp = renderField(
    (x, y) => smin(cap(x, y, 64, 120, 42, 114, 7.6, 6.2), ell(x, y, 39, 112, 9.2, 6.6, 0.28), 3.0),
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.16;
      return shade(x < 46 ? R_TIP : R_SAND, 0.20 + diff * 0.62 + fur, dit);
    }
  );
  // Far front paw peeking right
  const farArmSp = renderField(
    (x, y) => cap(x, y, 102, 74, 114, 88, 6.5, 4.8),
    (x, y, d, diff, dit) => shade(R_SAND, 0.14 + diff * 0.50, dit)
  );
  // Chubby upright body & hind legs
  const bodySp = renderField(
    (x, y) => {
      const belly = ell(x, y, 81, 101, 25.0, 29.0, 0.08);
      const chest = ell(x, y, 84, 74, 21.0, 18.0, 0.05);
      const backHip = ell(x, y, 66, 112, 18.0, 18.0, -0.2);
      const f1 = ell(x, y, 74, 134, 13.0, 6.2, 0.04);
      const f2 = ell(x, y, 97, 132, 12.2, 5.8, -0.05);
      return smin(smin(smin(belly, chest, 8.0), backHip, 7.0), Math.min(f1, f2), 2.5);
    },
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.52, y * 0.85) - 0.5) * 0.18 + (hash2(x, y) - 0.5) * 0.05;
      const isBelly = x > 74 && y > 68 && y < 126 && Math.hypot((x - 91) / 17, (y - 98) / 29) < 1.05;
      const isFoot = y > 128;
      if (isFoot) return shade(R_SAND, 0.24 + diff * 0.58 + fur, dit);
      if (isBelly) return shade(R_BELLY, 0.36 + diff * 0.56 + fur, dit);
      return shade(R_SAND, 0.26 + diff * 0.62 + fur, dit);
    }
  );
  // Near cute stubby arm tucked across belly
  const nearArmSp = renderField(
    (x, y) => smin(cap(x, y, 74, 77, 94, 88, 7.8, 5.8), ell(x, y, 97, 89, 5.8, 4.4, 0.2), 1.8),
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.6, y * 0.6) - 0.5) * 0.14;
      return shade(R_SAND, 0.30 + diff * 0.64 + fur, dit);
    }
  );
  // Upright cute round head facing right
  const headSp = renderField(
    (x, y) => {
      const cr = ell(x, y, 86, 44, 24.5, 21.5, -0.05);
      const snout = ell(x, y, 107, 46, 13.5, 11.2, 0.12);
      const ear = ell(x, y, 68, 34, 6.2, 6.8, -0.35);
      return smin(smin(cr, snout, 5.5), ear, 2.0);
    },
    (x, y, d, diff, dit) => {
      const fur = (snoise(x * 0.6, y * 0.65) - 0.5) * 0.16;
      // Inner dark-warm ear depression
      if (Math.hypot(x - 69, y - 34) < 3.6) return shade(R_SAND, 0.14 + diff * 0.42, dit);
      // Shiny little dark nose tip
      if (Math.hypot((x - 117.5) / 3.8, (y - 43.2) / 3.2) <= 1.0)
        return Math.hypot(x - 116.5, y - 42.2) < 1.3 ? EYE_W : NOSE_C;
      // Smile & whisker pad
      if (x > 106 && x < 116 && Math.abs(y - (51.0 - (x - 111) * (x - 111) * 0.12)) < 0.9) return OUT_M;
      const paleCheek = x > 92 && y > 39 && Math.hypot((x - 104) / 14, (y - 47) / 12) < 1.0;
      const brow = y < 31 ? -0.06 : 0;
      return shade(paleCheek ? R_BELLY : R_SAND, (paleCheek ? 0.40 : 0.30) + diff * 0.62 + fur + brow, dit);
    }
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitStretch(sp, pivX, pivY, sx, sy) {
    const { x0, y0, w, h, px } = sp;
    const dw = Math.round(w * sx), dh = Math.round(h * sy);
    const bx = Math.round(pivX + (x0 - pivX) * sx), by = Math.round(pivY + (y0 - pivY) * sy);
    for (let j = 0; j < dh; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const sj = Math.min(h - 1, (j / sy) | 0);
      const dr = ty * S, sr = sj * w;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, (i / sx) | 0);
        const c = px[sr + si];
        if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawEye(pivX, pivY, ang, dy, blink) {
    const ex0 = 96 - pivX, ey0 = 39 - pivY;
    const co = Math.cos(ang), si = Math.sin(ang);
    const ex = Math.round(pivX + co * ex0 - si * ey0);
    const ey = Math.round(pivY + si * ex0 + co * ey0 + dy);
    if (blink) {
      for (let i = -4; i <= 4; i++) plot(ex + i, ey + (Math.abs(i) < 2 ? 1 : 0), OUT_D);
      return;
    }
    for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) {
      if (Math.hypot(i / 4.2, j / 4.8) <= 1.0) plot(ex + i, ey + j, EYE_D);
    }
    plot(ex + 1, ey - 2, EYE_W); plot(ex + 2, ey - 2, EYE_W); plot(ex + 1, ey - 1, EYE_W);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const sniff = pulse(t, 10, 21, 29, 45);
    const twitch = Math.round(Math.sin(t * Math.PI / 4) * sniff);
    const y = Math.round(-4.5 * sniff);
    blitRot(tailSp, 64, 120, 0.20 * Math.sin(t * Math.PI / 30));
    blit(farArmSp, 0, Math.round(y * 0.5));
    blitStretch(bodySp, 82, 136, 1, 1 + sniff * 0.055);
    const tilt = -0.15 * sniff + twitch * 0.035;
    blitRot(headSp, 82, 62, tilt, 0, y);
    drawEye(82, 62, tilt, y, t >= 38 && t <= 40);
    blit(nearArmSp, 0, Math.round(y * 0.5) + twitch);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prairiedog_hi;
},
function(){
const bushwarbler_hi = (() => {
  // ウグイス　12fps・54コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_OLIVE = makeRamp(["#342f22", "#4e4c2a", "#6e6c32", "#91913e", "#b2b250", "#cdd06c", "#e4e696"], 12);
  const R_TAIL = makeRamp(["#28231b", "#3f3926", "#5c5730", "#7c783b", "#9b9948"], 8);
  const R_CREAM = makeRamp(["#9c855a", "#bda979", "#dcc99a", "#f0e3ba", "#fcf3d6", "#fffdf0"], 10);
  const R_LEG = makeRamp(["#693022", "#964628", "#c2682d", "#e38f42"], 6);
  const R_BEAK_U = makeRamp(["#2c2d42", "#484966", "#6d7091", "#9ab0d2"], 6);
  const OUT_D = hex("#261b1c"), OUT_M = hex("#3f3425"), OUT_L = hex("#656032");
  const EYE_D = hex("#1b1318"), EYE_W = hex("#fffcf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) {
    return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)];
  }
  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 16, 0, 1), 0.7), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 18, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 18, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.38 * nx - 0.60 * ny + 0.70 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Long slender tail extending left-upward (pivots at (64, 88))
  const tailSp = renderField(
    (x, y) => smin(cap(x, y, 66, 88, 22, 102, 7.2, 4.4), cap(x, y, 62, 92, 26, 107, 5.2, 3.0), 3.0),
    (x, y, d, diff, dit) => {
      const quill = Math.sin((y + x * 0.30) * 1.45) * 0.14;
      const fur = (snoise(x * 0.35, y * 0.7) - 0.5) * 0.14;
      return shade(R_TAIL, 0.24 + diff * 0.60 + quill + fur, dit);
    }
  );
  // Thin legs & toes (no branch)
  const feetSp = renderField(
    (x, y) => {
      const l1 = cap(x, y, 76, 108, 72, 128, 2.2, 1.9);
      const t1 = cap(x, y, 72, 128, 86, 129, 2.1, 1.3);
      const t1b = cap(x, y, 72, 128, 63, 130, 1.9, 1.2);
      const l2 = cap(x, y, 93, 108, 90, 128, 2.2, 1.9);
      const t2 = cap(x, y, 90, 128, 104, 129, 2.1, 1.3);
      const t2b = cap(x, y, 90, 128, 81, 130, 1.9, 1.2);
      return Math.min(smin(smin(l1, t1, 1.2), t1b, 1.0), smin(smin(l2, t2, 1.2), t2b, 1.0));
    },
    (x, y, d, diff, dit) => shade(R_LEG, 0.28 + diff * 0.66, dit)
  );
  // Plump rounded songbird body + crown + cream throat & eyebrow stripe
  const bodySp = renderField(
    (x, y) => {
      const head = ell(x, y, 97, 61, 21.0, 19.0, -0.05);
      const belly = ell(x, y, 81, 86, 30.0, 26.5, -0.25);
      return smin(head, belly, 12.0);
    },
    (x, y, d, diff, dit) => {
      const fl = (snoise(x * 0.55, y * 0.72) - 0.5) * 0.16 + (hash2(x, y) - 0.5) * 0.04;
      // Pale eyebrow supercilium curving right above eye
      const browD = Math.abs(y - (53.5 + (x - 98) * (x - 98) * 0.015));
      if (x > 84 && x < 114 && browD < 3.0) return shade(R_CREAM, 0.45 + diff * 0.48 + fl, dit);
      // Soft whitish throat & puffed belly
      const throat = ell(x, y, 103, 74, 13.5, 13.0, 0.1) < 0;
      const chest = ell(x, y, 92, 95, 22.0, 17.5, -0.15) < 0;
      if (throat || chest) return shade(R_CREAM, 0.34 + diff * 0.56 + fl, dit);
      // Warm olive crown & back feathers
      const rowWave = Math.sin(y * 0.9 + x * 0.25) * 0.08;
      return shade(R_OLIVE, 0.26 + diff * 0.62 + fl + rowWave, dit);
    }
  );
  // Layered feathered wing on side
  const wingSp = renderField(
    (x, y) => smin(ell(x, y, 71, 84, 24.5, 13.5, -0.28), cap(x, y, 76, 80, 44, 98, 9.5, 4.2), 3.5),
    (x, y, d, diff, dit) => {
      // Crisp overlapping feather tips along lower edge
      const u = (x - 52) * 0.24 - (y - 84) * 0.16;
      const v = (x - 52) * 0.09 + (y - 84) * 0.22;
      const scallop = Math.sin(u * 2.8) * 0.5 + 0.5;
      const tier = Math.sin(v * 2.6 + scallop * 0.65);
      const fur = (snoise(x * 0.5, y * 0.8) - 0.5) * 0.12;
      return shade(tier < -0.58 ? R_TAIL : R_OLIVE, 0.24 + diff * 0.60 + tier * 0.12 + fur, dit);
    }
  );
  // Upper beak (pivots at (114, 61)) — short delicate songbird beak
  const upperSp = renderField(
    (x, y) => cap(x, y, 112, 60, 128, 62.5, 3.6, 0.8),
    (x, y, d, diff, dit) => shade(R_BEAK_U, 0.30 + diff * 0.65, dit)
  );
  // Lower beak (pivots at (114, 64))
  const lowerSp = renderField(
    (x, y) => cap(x, y, 112, 63.5, 125, 64.5, 3.0, 0.7),
    (x, y, d, diff, dit) => shade(R_LEG, 0.32 + diff * 0.60, dit)
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitStretch(sp, pivX, pivY, sx, sy) {
    const { x0, y0, w, h, px } = sp;
    const dw = Math.round(w * sx), dh = Math.round(h * sy);
    const bx = Math.round(pivX + (x0 - pivX) * sx), by = Math.round(pivY + (y0 - pivY) * sy);
    for (let j = 0; j < dh; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const sj = Math.min(h - 1, (j / sy) | 0), dr = ty * S, sr = sj * w;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, (i / sx) | 0), c = px[sr + si];
        if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawEye(dx, dy, blink) {
    const ex = 104 + dx, ey = 61 + dy;
    if (blink) {
      for (let i = -4; i <= 4; i++) plot(ex + i, ey + (Math.abs(i) < 2 ? 1 : 0), OUT_D);
      return;
    }
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      if (Math.hypot(i, j) <= 4.3) plot(ex + i, ey + j, EYE_D);
    }
    plot(ex + 1, ey - 2, EYE_W); plot(ex + 2, ey - 2, EYE_W); plot(ex + 1, ey - 1, EYE_W);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const sing = pulse(t, 9, 13, 19, 22) + pulse(t, 23, 26, 28, 32);
    const y = -Math.round(sing * 2.0);
    const lift = pulse(t, 6, 18, 25, 40);
    blitRot(tailSp, 66, 88, 0.42 * lift);
    blit(feetSp);
    blitStretch(bodySp, 86, 92, 1 + 0.042 * sing, 1 + 0.038 * sing);
    blit(wingSp, 0, y);
    drawEye(Math.round(sing), y, t >= 42 && t < 45);
    blitRot(lowerSp, 114, 64, 0.52 * sing, Math.round(sing), y);
    blitRot(upperSp, 114, 61, -0.22 * sing, Math.round(sing), y);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bushwarbler_hi;
},
function(){
const manta_plain_hi = (() => {
  // マンタ　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_INDIGO = makeRamp(["#171535", "#24214e", "#363876", "#4d569e", "#6f7dc6", "#99aae0", "#d4e8fa"], 12);
  const R_MARK = makeRamp(["#5d6ab0", "#899ae0", "#b8ccf5", "#dcf0ff", "#fffef8"], 10);
  const R_BELLY = makeRamp(["#6e83a8", "#9bb4d8", "#cce3f7", "#ebf8ff", "#fffdf6"], 8);
  const OUT_D = hex("#12122a"), OUT_M = hex("#21214a"), OUT_L = hex("#404884");
  const EYE_D = hex("#101022"), EYE_W = hex("#e5ffff"), MOUTH_C = hex("#0f6b80");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function triSDF(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const t0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const pq0 = Math.hypot(v0x - e0x * t0, v0y - e0y * t0);
    const pq1 = Math.hypot(v1x - e1x * t1, v1y - e1y * t1);
    const pq2 = Math.hypot(v2x - e2x * t2, v2y - e2y * t2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const d0 = s * (v0x * e0y - v0y * e0x), d1 = s * (v1x * e1y - v1y * e1x), d2 = s * (v2x * e2y - v2y * e2x);
    return Math.min(pq0, pq1, pq2) * (d0 > 0 && d1 > 0 && d2 > 0 ? -1 : 1);
  }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 16, 0, 1), 0.7), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 18, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 18, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.42 * nx - 0.56 * ny + 0.70 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 56 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Far sweeping pectoral wing (upper-left) — graceful swept-back crescent tip
  const farWing = renderField(
    (x, y) => {
      return triSDF(x, y, 70, 74, 62, 29, 114, 66) - 1.2;
    },
    (x, y, d, diff, dit) => {
      const caust = Math.sin(x * 0.24 + y * 0.22) * 0.08 + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16;
      const edgeRim = d > -3.5 && y < 52 ? 0.20 : 0;
      const val = 0.22 + diff * 0.58 + caust + edgeRim;
      return shade(R_INDIGO, val, dit);
    }
  );

  // Near sweeping pectoral wing (lower-left)
  const nearWing = renderField(
    (x, y) => {
      const lead = triSDF(x, y, 68, 92, 66, 133, 114, 90);
      return lead - 1.2;
    },
    (x, y, d, diff, dit) => {
      const caust = Math.sin(x * 0.22 - y * 0.18) * 0.08 + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16;
      const paleUnder = y > 102 && x < 92 && d > -9.0;
      const val = 0.26 + diff * 0.56 + caust + (paleUnder ? 0.20 : 0);
      return shade(R_INDIGO, val, dit);
    }
  );

  // Central torso, white shoulder chevron markings, sleek head & 2 curled cephalic lobes
  const bodySp = renderField(
    (x, y) => {
      const torso = ell(x, y, 93, 83, 33.0, 20.5, -0.05);
      const h1 = cap(x, y, 116, 72, 136, 65, 4.0, 2.2);
      const h2 = cap(x, y, 116, 94, 135, 98, 4.0, 2.2);
      return smin(smin(torso, h1, 2.5), h2, 2.5);
    },
    (x, y, d, diff, dit) => {
      const skin = (snoise(x * 0.18, y * 0.18) - 0.5) * 0.14;
      // Bright white curved shoulder patches on dorsal surface
      const sh1 = ell(x, y, 96, 68, 16.5, 6.8, 0.22);
      const sh2 = ell(x, y, 88, 95, 14.5, 5.8, -0.18);
      if (sh1 < 0 && y < 78) return shade(R_MARK, 0.36 + diff * 0.58 + skin, dit);
      if (sh2 < 0 && y > 88) return shade(R_BELLY, 0.38 + diff * 0.56 + skin, dit);
      // Wide mouth slit glow on front-right
      if (x > 122 && x < 129 && Math.abs(y - 83) < 6.0) return MOUTH_C;
      // Subtle pale dorsal rim & glossy ocean-water reflection
      const sheen = Math.max(0, 1 - Math.hypot((x - 102) / 18, (y - 76) / 10)) * 0.18;
      // Horns pale highlight along inner edge
      const onHorn = x > 124 && (y < 71 || y > 95);
      return shade(onHorn ? R_MARK : R_INDIGO, 0.24 + diff * 0.62 + skin + sheen, dit);
    }
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitStretch(sp, pivX, pivY, sy, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const dh = Math.max(1, Math.round(h * sy));
    const by = Math.round(pivY + (y0 - pivY) * sy + dy);
    for (let j = 0; j < dh; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const sj = Math.min(h - 1, (j / sy) | 0), dr = ty * S, sr = sj * w;
      for (let i = 0; i < w; i++) {
        const c = px[sr + i];
        if (c) { const tx = x0 + i; if (tx >= 0 && tx < S) data[dr + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawTail(phase, drift) {
    for (let i = 0; i <= 54; i++) {
      const frac = i / 54; // 0 = tip left, 1 = root at body
      const x = 16 + i;
      const y = drift + 83 + 12 * Math.sin((1 - frac) * 2.1) + Math.sin(phase - (1 - frac) * 3.8) * (1 - frac) * 8.5;
      const r = 1.1 + frac * 2.5;
      const yr = Math.round(y), ri = Math.ceil(r);
      for (let dy = -ri - 1; dy <= ri + 1; dy++) {
        const ad = Math.abs(dy);
        if (ad > r + 1.0) continue;
        plot(x, yr + dy, ad > r ? OUT_D : dy < 0 ? R_INDIGO[6] : R_INDIGO[2]);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const drift = Math.round(Math.sin(phase - 1.2) * 3.5);
    drawTail(phase, drift);
    blitStretch(farWing, 82, 72, 0.90 - Math.sin(phase) * 0.20, drift);
    blit(bodySp, 0, drift);
    // Crisp dark eye on outer side of head
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) <= 2.3) plot(119 + i, 78 + drift + j, EYE_D);
    plot(118, 77 + drift, EYE_W);
    blitStretch(nearWing, 84, 92, 0.90 + Math.sin(phase + 0.35) * 0.19, drift);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manta_plain_hi;
},
function(){
const guppy_hi = (() => {
  // グッピー　12fps・42コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_TAIL = makeRamp(["#8e1937", "#c62441", "#ea4623", "#ff7c1e", "#ffb82e", "#ffea7a"], 12);
  const R_BLUE = makeRamp(["#112752", "#17428c", "#1873c4", "#18a8e3", "#6cd9f8", "#def8ff"], 12);
  const R_BELLY = makeRamp(["#8292b8", "#b2c8e8", "#daf0fc", "#fffcf2"], 8);
  const R_SPOT = makeRamp(["#1f1526", "#392944", "#594366"], 6);
  const R_GOLD = makeRamp(["#b05b1c", "#e88a24", "#ffc23e", "#fff298"], 8);
  const OUT_D = hex("#261522"), OUT_M = hex("#581c36"), OUT_L = hex("#18508e");
  const EYE_D = hex("#15111d"), EYE_W = hex("#fffcf5"), IRIS = hex("#ffbe3b");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderField(sdf, shadeFn, outTint = 0) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 14, 0, 1), 0.72), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 16, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 16, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.40 * nx - 0.56 * ny + 0.70 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = outTint === 1 ? (occ[i - S] ? OUT_D : OUT_M) : (y < 68 && x > 70 ? OUT_L : OUT_D);
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Ornate huge spotted orange-gold fan tail
  const spotsT = [[38, 62, 4.2], [44, 78, 4.6], [34, 88, 3.8], [50, 96, 4.4], [38, 106, 3.6], [53, 66, 3.4], [48, 84, 2.8], [28, 72, 2.6], [30, 98, 2.7]];
  const tailSp = renderField(
    (x, y) => {
      const dx = 72 - x; if (dx < 0) return 99;
      const dy = y - 82;
      const ang = Math.atan2(dy, dx);
      if (Math.abs(ang) > 0.92) return Math.max(Math.abs(ang) - 0.92, 0.01) * 40;
      const wave = Math.sin(ang * 10) * 1.4 + Math.cos(ang * 5) * 1.6;
      const maxR = 54 + wave - Math.pow(Math.abs(ang) / 0.92, 3.0) * 8;
      return Math.hypot(dx, dy) - maxR;
    },
    (x, y, d, diff, dit) => {
      const dx = 72 - x, dy = y - 82;
      const ang = Math.atan2(dy, dx), rad = Math.hypot(dx, dy);
      const ray = Math.sin(ang * 26) * 0.08;
      // Dark leopard spots across fan tail
      for (let i = 0; i < spotsT.length; i++) {
        const [sx, sy, sr] = spotsT[i];
        const sd = Math.hypot(x - sx, y - sy);
        if (sd < sr) return shade(R_SPOT, 0.35 + (1 - sd / sr) * 0.35, dit);
      }
      // Radiant golden base -> fiery orange -> crimson ruffled border
      const edge = rad / 54;
      const val = 0.92 - edge * 0.72 + ray + (diff - 0.5) * 0.16;
      return shade(R_TAIL, val, dit);
    }, 1
  );

  // Flowing dorsal top fin
  const dorsalSp = renderField(
    (x, y) => {
      const f = ell(x, y, 80, 60, 22.0, 9.5, 0.35);
      return Math.max(f, y - 69);
    },
    (x, y, d, diff, dit) => {
      const ray = Math.sin((x + y * 0.8) * 0.75) * 0.10;
      const spot = Math.hypot(x - 73, y - 57) < 2.8 || Math.hypot(x - 84, y - 59) < 2.5;
      if (spot) return shade(R_SPOT, 0.4, dit);
      return shade(R_TAIL, 0.18 + (1 - Math.abs(d) / 10) * 0.32 + diff * 0.32 + ray, dit);
    }, 1
  );

  // Sleek iridescent turquoise-blue body with golden flank markings & scale shimmer
  const bodySp = renderField(
    (x, y) => {
      const b = ell(x, y, 102, 82, 41.0, 17.5, -0.02);
      const ped = ell(x, y, 72, 82, 16.0, 10.5, 0);
      const jaw = ell(x, y, 134, 83, 12.0, 9.0, 0.18);
      return smin(smin(b, ped, 8.0), jaw, 5.0);
    },
    (x, y, d, diff, dit) => {
      // Shimmering overlapping diamond fish scales
      const sx = (x * 0.28 + Math.floor(y * 0.24) * 0.5);
      const sy = y * 0.24;
      const fx = sx - Math.floor(sx) - 0.5, fy = sy - Math.floor(sy) - 0.5;
      const scale = Math.hypot(fx, fy) < 0.42 ? 0.08 : -0.06;
      // Reddish-gold tail stripe & bright orange-red side spots
      if (x < 94 && y > 86 && Math.hypot((x - 83) / 12, (y - 91) / 6.5) < 1.0)
        return shade(R_TAIL, 0.38 + diff * 0.52, dit);
      if (Math.hypot(x - 88, y - 78) < 4.5 || Math.hypot(x - 101, y - 76) < 3.0)
        return shade(R_SPOT, 0.35 + diff * 0.4, dit);
      if (Math.hypot(x - 115, y - 80) < 5.2 && x < 120)
        return shade(R_GOLD, 0.42 + diff * 0.52, dit);
      // Silvery gill crescent
      if (x > 113 && x < 120 && Math.abs(x - (118 - Math.pow((y - 83) / 8, 2) * 3)) < 1.3 && y > 72 && y < 94)
        return shade(R_BLUE, 0.20, dit);
      // Mouth tip
      if (x > 138 && Math.abs(y - 83) < 1.4) return OUT_D;
      // Pale silver-cyan belly gradient
      if (y > 85 && x > 86) return shade(R_BELLY, 0.32 + diff * 0.60 + scale * 0.6, dit);
      const spec = Math.max(0, 1 - Math.hypot((x - 106) / 20, (y - 72) / 6)) * 0.34;
      return shade(R_BLUE, 0.28 + diff * 0.60 + scale + spec, dit);
    }, 0
  );

  // Delicate sky-cyan pectoral side fin
  const pecSp = renderField(
    (x, y) => ell(x, y, 108, 92, 11.5, 5.2, 0.48),
    (x, y, d, diff, dit) => {
      const ray = Math.sin((x - y) * 0.85) * 0.12;
      return shade(R_BLUE, 0.55 + diff * 0.35 + ray, dit);
    }, 0
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitStretch(sp, pivX, pivY, sx, sy, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const dw = Math.max(1, Math.round(w * sx)), dh = Math.max(1, Math.round(h * sy));
    const bx = Math.round(pivX + (x0 - pivX) * sx), by = Math.round(pivY + (y0 - pivY) * sy + dy);
    for (let j = 0; j < dh; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const sj = Math.min(h - 1, (j / sy) | 0), dr = ty * S, sr = sj * w;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, (i / sx) | 0), c = px[sr + si];
        if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, EYE_W); plot(cx, cy + i, EYE_W); }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const y = Math.round(3.5 * Math.sin(phase));
    const beat = Math.sin(phase * 3);
    blitStretch(tailSp, 70, 82, 0.94 - beat * 0.13, 0.94 + beat * 0.10, y);
    blitRot(dorsalSp, 92, 69, 0.12 * beat, 0, y);
    blit(bodySp, 0, y);
    // Bright crisp eye with golden iris
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const r = Math.hypot(i, j);
      if (r <= 5.2) plot(127 + i, 78 + y + j, r > 3.6 ? IRIS : EYE_D);
    }
    plot(126, 76 + y, EYE_W); plot(127, 76 + y, EYE_W); plot(126, 77 + y, EYE_W);
    blitRot(pecSp, 114, 88, 0.38 * Math.cos(phase * 3), 0, y);
    if (t > 19 && t < 26) shine(104, 71 + y, t === 22 ? 4 : 2);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guppy_hi;
},
function(){
const asari_hi = (() => {
  // アサリ　12fps・60コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_SHELL_L = makeRamp(["#754b35", "#9f7250", "#c99f72", "#e7c99d", "#f8e7c5", "#fffbf0"], 12);
  const R_SHELL_D = makeRamp(["#381c22", "#552b2a", "#784133", "#9b5d42", "#be7f58"], 10);
  const R_INNER = makeRamp(["#7a4142", "#b86b66", "#e6a492", "#ffcfb8", "#fff0e2"], 8);
  const R_TUBE = makeRamp(["#7a4b32", "#ae754c", "#dca672", "#f5d7a6", "#fff2d0"], 10);
  const OUT_D = hex("#28141c"), OUT_M = hex("#532b29"), OUT_L = hex("#84543d");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Clam shell silhouette SDF (rounded triangular bivalve centered near (74, 88), umbo top)
  function clamSDF(x, y) {
    const u = (x - 71) / 56;
    const v = (y - 84) / 43;
    // Slightly narrower toward upper umbo peak
    const widen = 1.0 + 0.14 * clamp(v, -1, 1) - 0.12 * Math.max(0, -v);
    return (Math.hypot(u / widen, v) - 1.0) * 44;
  }
  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 26, 0, 1), 0.65), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 30, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 30, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.40 * nx - 0.58 * ny + 0.68 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 110 ? OUT_D : y < 56 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Lower valve interior (revealed when clam opens!)
  const lowerSp = renderField(
    (x, y) => Math.max(clamSDF(x, y + 4), 76 - y),
    (x, y, d, diff, dit) => {
      const rim = d > -5.5;
      if (rim) return shade(R_SHELL_L, 0.25 + diff * 0.45, dit);
      const flesh = ell(x, y, 76, 94, 42, 21, 0) < 0;
      const crease = Math.sin(y * 0.35 + x * 0.08) * 0.06;
      return shade(flesh ? R_INNER : R_SHELL_D, (flesh ? 0.30 : 0.16) + diff * 0.46 + crease, dit);
    }
  );

  // Two ridged cream-and-tan siphons extending to the right
  const tubesSp = renderField(
    (x, y) => Math.min(cap(x, y, 94, 83, 136, 78, 8.2, 6.2), cap(x, y, 94, 96, 141, 95, 7.6, 5.8)),
    (x, y, d, diff, dit) => {
      // Dark tip openings on far right
      if (Math.hypot(x - 137, y - 78) < 4.5 || Math.hypot(x - 142, y - 95) < 4.2) return OUT_D;
      const ring = Math.sin(x * 1.1) * 0.10;
      const tipShade = clamp((x - 122) / 18, 0, 1) * 0.25;
      return shade(R_TUBE, 0.38 + diff * 0.56 + ring - tipShade, dit);
    }
  );

  // Upper patterned bivalve shell with concentric growth lines + woven brown/cream chevrons!
  const upperSp = renderField(clamSDF, (x, y, d, diff, dit) => {
    const ux = x - 71, uy = y - 34; // umbo hinge apex near top
    const dist = Math.hypot(ux * 0.92, uy * 1.25);
    const ang = Math.atan2(uy, ux);
    // Concentric shell growth rings
    const ring = Math.sin(dist * 0.42 + snoise(x * 0.08, y * 0.08) * 1.1);
    const ringGroove = ring > 0.78 ? -0.18 : ring * 0.06;
    // Fine radiating ribs
    const rib = Math.sin(ang * 32) * 0.05;
    // Classic Japanese Asari chevron / zigzag calico speckles!
    const zz1 = Math.sin(dist * 0.26 + Math.abs(Math.sin(ang * 9.5)) * 2.1);
    const zz2 = snoise(x * 0.11 + 1.3, y * 0.11 - 0.7);
    const isDarkBand = (zz1 + (zz2 - 0.5) * 1.2) > 0.18;
    const isSpeck = zz2 > 0.66 && ring > -0.2;
    const gloss = Math.max(0, 1 - Math.hypot((x - 58) / 18, (y - 60) / 12)) * 0.26;
    const val = clamp(0.28 + diff * 0.62 + ringGroove + rib + gloss, 0, 1);
    return shade((isDarkBand || isSpeck) ? R_SHELL_D : R_SHELL_L, val, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy), my = Math.round(pivY + si * cx + co * cy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - pivY;
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - pivX;
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitStretch(sp, pivX, pivY, sx, sy, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const dw = Math.max(1, Math.round(w * sx)), dh = Math.max(1, Math.round(h * sy));
    const bx = Math.round(pivX + (x0 - pivX) * sx), by = Math.round(pivY + (y0 - pivY) * sy + dy);
    for (let j = 0; j < dh; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const sj = Math.min(h - 1, (j / sy) | 0), dr = ty * S, sr = sj * w;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, (i / sx) | 0), c = px[sr + si];
        if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; }
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const open = pulse(t, 8, 23, 38, 54);
    const reach = pulse(t, 18, 30, 34, 45);
    blit(lowerSp, 0, 8);
    if (open > 0.50) blitStretch(tubesSp, 96, 89, 0.30 + reach * 0.70, 0.96, -Math.round(reach * 2));
    blitRot(upperSp, 22, 86, -0.34 * open);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return asari_hi;
},
function(){
const stinkbug_hi = (() => {
  // カメムシ　12fps・36コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_GREEN = makeRamp(["#1a3e2b", "#28622e", "#40912c", "#6dc030", "#a6e042", "#d8f66e", "#f7ffbf"], 12);
  const R_MEMB = makeRamp(["#162c30", "#22464a", "#376b6c", "#59948c"], 8);
  const R_LEG = makeRamp(["#1c3f28", "#2f6b2e", "#56a030", "#89d042"], 8);
  const R_ANT = makeRamp(["#224029", "#4f8432", "#c88635", "#f0b958"], 8);
  const OUT_D = hex("#18211e"), OUT_M = hex("#24442b"), OUT_L = hex("#3f742e");
  const EYE_D = hex("#1a1520"), EYE_W = hex("#fffcf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 18, 0, 1), 0.65), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 20, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 20, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.40 * nx - 0.56 * ny + 0.70 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 60 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  function makeLeg(pts, ramp) {
    return renderField((x, y) => {
      let d = 99;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay, r0] = pts[i], [bx, by, r1] = pts[i + 1];
        d = smin(d, cap(x, y, ax, ay, bx, by, r0, r1), 1.6);
      }
      return d;
    }, (x, y, d, diff, dit) => shade(ramp, 0.25 + diff * 0.65, dit));
  }
  const hindU = makeLeg([[63, 62, 3.6], [43, 44, 3.0], [26, 26, 1.8]], R_LEG);
  const hindD = makeLeg([[63, 98, 3.6], [43, 116, 3.0], [26, 134, 1.8]], R_LEG);
  const midU = makeLeg([[78, 59, 3.6], [83, 38, 2.8], [94, 24, 1.8]], R_LEG);
  const midD = makeLeg([[78, 101, 3.6], [83, 122, 2.8], [94, 136, 1.8]], R_LEG);
  const frontU = makeLeg([[98, 63, 3.4], [112, 46, 2.7], [126, 34, 1.7]], R_LEG);
  const frontD = makeLeg([[98, 97, 3.4], [112, 114, 2.7], [126, 126, 1.7]], R_LEG);
  const antU = makeLeg([[118, 72, 2.0], [131, 61, 1.6], [144, 54, 1.3]], R_ANT);
  const antD = makeLeg([[118, 88, 2.0], [131, 99, 1.6], [144, 106, 1.3]], R_ANT);

  // Pentagonal green shield body with pronotum, triangular scutellum & dark folded wing tips
  const bodySp = renderField(
    (x, y) => {
      const dx = x - 77, dy = Math.abs(y - 80);
      // Tapered shield contour (broad shoulders near x=94, pointed rear near x=27, blunt head right)
      const ab = ell(x, y, 66, 80, 41.0, 34.0, 0);
      const shoulder = ell(x, y, 92, 80, 22.0, 38.0, 0);
      const head = ell(x, y, 114, 80, 14.0, 10.5, 0);
      return smin(smin(ab, shoulder, 10.0), head, 4.0);
    },
    (x, y, d, diff, dit) => {
      const dy = Math.abs(y - 80);
      const speck = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
      // Dark teal folded wing membrane peeking at rear left
      if (x < 46 && dy < 20 - (46 - x) * 0.35)
        return shade(R_MEMB, 0.28 + diff * 0.55 + Math.sin(y * 0.7) * 0.08, dit);
      // Pronotum collar seam behind head
      const collar = Math.abs(x - (94 - dy * 0.14)) < 1.0 && dy < 35;
      // Crisp triangular scutellum dorsal plate (pointing left toward rear)
      const inScut = x >= 52 && x <= 93 && dy <= (x - 52) * 0.50;
      const scutBorder = x >= 52 && x <= 93 && Math.abs(dy - (x - 52) * 0.50) < 0.85;
      if (collar || scutBorder) return shade(R_GREEN, 0.12, dit);
      // Central ridge shine on scutellum & pronotum
      const ridge = dy < 3.5 ? 0.14 : 0;
      const facet = inScut ? 0.08 : 0;
      const gloss = Math.max(0, 1 - Math.hypot((x - 86) / 22, (y - 67) / 14)) * 0.36;
      // Pale amber-yellow rim edge on shoulder corners
      const edgeTrim = d > -3.2 && x > 62 && x < 102 && dy > 26 ? 0.24 : 0;
      const val = 0.24 + diff * 0.58 + speck + ridge + facet + gloss + edgeTrim;
      return shade(R_GREEN, val, dit);
    }
  );

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) { const c = px[sr + i]; if (c) { const tx = bx + i; if (tx >= 0 && tx < S) data[dr + tx] = c; } }
    }
  }
  function blitRot(sp, pivX, pivY, ang) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy), my = Math.round(pivY + si * cx + co * cy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - pivY;
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - pivX;
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const turn = Math.sin(t * Math.PI / 18);
    const by = Math.round(beat * 1.4);
    blitRot(hindU, 63, 62, 0.25 * beat);
    blitRot(midU, 78, 59, -0.22 * beat);
    blitRot(frontU, 98, 63, 0.25 * beat);
    blitRot(hindD, 63, 98, 0.25 * beat);
    blitRot(midD, 78, 101, -0.22 * beat);
    blitRot(frontD, 98, 97, 0.25 * beat);
    blitRot(antU, 118, 72, 0.24 * turn);
    blitRot(antD, 118, 88, -0.18 * turn + 0.06 * beat);
    blit(bodySp, 0, by);
    // Compound eyes on sides of head
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (Math.hypot(i, j) <= 2.3) { plot(117 + i, 72 + by + j, EYE_D); plot(117 + i, 88 + by + j, EYE_D); }
    }
    plot(116, 71 + by, EYE_W); plot(116, 87 + by, EYE_W);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stinkbug_hi;
},
function(){
const earwig_hi = (() => {
  // ハサミムシ　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_SHELL = makeRamp(["#2f1518", "#572420", "#893b23", "#be5b24", "#e68334", "#ffbe68"], 12);
  const R_WING = makeRamp(["#261829", "#412d42", "#694858", "#9a6b6c", "#cfa096"], 10);
  const R_LEG = makeRamp(["#5d2f1a", "#9c5525", "#d9893a", "#f7bd63"], 8);
  const OUT_D = hex("#221218"), OUT_M = hex("#451e1e"), OUT_L = hex("#763822");
  const EYE_D = hex("#18101a"), EYE_W = hex("#fffcf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function ell(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 12, 0, 1), 0.72), 0.16, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 14, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 14, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.40 * nx - 0.56 * ny + 0.70 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 74 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  function makePart(pts, ramp, isGloss = false) {
    return renderField((x, y) => {
      let d = 99;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay, r0] = pts[i], [bx, by, r1] = pts[i + 1];
        d = smin(d, cap(x, y, ax, ay, bx, by, r0, r1), 1.8);
      }
      return d;
    }, (x, y, d, diff, dit) => {
      const seg = isGloss ? Math.sin(x * 0.6) * 0.08 : 0;
      const spec = isGloss && diff > 0.84 ? 0.25 : 0;
      return shade(ramp, 0.22 + diff * 0.64 + seg + spec, dit);
    });
  }

  const leg1U = makePart([[72, 74, 2.8], [58, 56, 2.3], [48, 36, 1.4]], R_LEG);
  const leg1D = makePart([[72, 90, 2.8], [58, 108, 2.3], [48, 128, 1.4]], R_LEG);
  const leg2U = makePart([[86, 72, 2.8], [84, 52, 2.3], [90, 32, 1.4]], R_LEG);
  const leg2D = makePart([[86, 92, 2.8], [84, 112, 2.3], [90, 132, 1.4]], R_LEG);
  const leg3U = makePart([[101, 74, 2.8], [116, 56, 2.3], [128, 42, 1.4]], R_LEG);
  const leg3D = makePart([[101, 90, 2.8], [116, 108, 2.3], [128, 122, 1.4]], R_LEG);
  const antU = makePart([[124, 77, 1.9], [137, 65, 1.5], [149, 53, 1.1]], R_LEG);
  const antD = makePart([[124, 87, 1.9], [137, 99, 1.5], [149, 111, 1.1]], R_LEG);

  // Curved glossy pincers (cerci) on the left end
  const jawU = makePart([[50, 77, 5.2], [32, 66, 4.4], [19, 71, 2.8], [16, 78, 1.4]], R_SHELL, true);
  const jawD = makePart([[50, 87, 5.2], [32, 98, 4.4], [19, 93, 2.8], [16, 86, 1.4]], R_SHELL, true);

  // Elongated glossy segmented abdomen + elytra wing covers + pronotum + head
  const bodySp = renderField(
    (x, y) => {
      const abd = cap(x, y, 50, 82, 78, 82, 11.2, 13.0);
      const wing = ell(x, y, 86, 82, 15.0, 12.2, 0);
      const pro = ell(x, y, 104, 82, 10.5, 11.0, 0);
      const head = ell(x, y, 118, 82, 10.5, 10.0, 0);
      return smin(smin(smin(abd, wing, 3.0), pro, 2.5), head, 2.5);
    },
    (x, y, d, diff, dit) => {
      const dy = Math.abs(y - 82);
      const glossy = Math.max(0, 1 - Math.hypot((y - 77) / 4.2, 0)) * 0.24;
      // Abdomen segmented tergite bands
      if (x < 74) {
        const seg = (x - 46) % 7;
        const groove = seg < 1.2 ? -0.35 : 0;
        const arch = Math.sin((seg / 7) * Math.PI) * 0.22;
        return shade(R_SHELL, 0.20 + diff * 0.56 + arch + glossy + groove, dit);
      }
      // Bronze-plum smooth elytra wing covers with central seam
      if (x >= 74 && x < 99) {
        const seam = dy < 0.9 ? -0.35 : 0;
        return shade(R_WING, 0.24 + diff * 0.58 + glossy + seam, dit);
      }
      // Pronotum plate
      if (x >= 99 && x < 111) {
        const seam = Math.abs(x - 100) < 1.0 ? -0.3 : 0;
        return shade(R_SHELL, 0.26 + diff * 0.60 + glossy + seam, dit);
      }
      // Glossy dark head
      return shade(R_SHELL, 0.24 + diff * 0.62 + glossy, dit);
    }
  );

  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function blitWave(sp, wag) {
    const { x0, y0, w, h, px } = sp;
    for (let i = 0; i < w; i++) {
      const tx = x0 + i; if (tx < 0 || tx >= S) continue;
      const dy = Math.round(-Math.max(0, (82 - tx) / 36) * wag);
      for (let j = 0; j < h; j++) {
        const c = px[j * w + i]; if (!c) continue;
        const ty = y0 + j + dy; if (ty >= 0 && ty < S) data[ty * S + tx] = c;
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const move = Math.sin(phase * 2);
    const close = pulse(t, 7, 13, 22, 32);
    const wag = close * 5.0;
    blitRot(leg1U, 72, 74, move * 0.17);
    blitRot(leg2U, 86, 72, -move * 0.18);
    blitRot(leg3U, 101, 74, move * 0.19);
    blitRot(leg1D, 72, 90, move * 0.17);
    blitRot(leg2D, 86, 92, -move * 0.18);
    blitRot(leg3D, 101, 90, move * 0.19);
    blitRot(antU, 124, 77, Math.sin(phase) * 0.22);
    blitRot(antD, 124, 87, Math.cos(phase) * 0.20);
    blitRot(jawU, 50, 77, -0.25 * close, 0, -wag);
    blitRot(jawD, 50, 87, 0.25 * close, 0, -wag);
    blitWave(bodySp, wag);
    // Tiny dark compound eyes on sides of head
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) {
      plot(122 + i, 75 + j, EYE_D); plot(122 + i, 89 + j, EYE_D);
    }
    plot(121, 74, EYE_W); plot(121, 88, EYE_W);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earwig_hi;
}
]);
