window.pixelBatch("3301-hi",[
function(){
const spinningslash_hi = (() => {
  // 回転斬りの軌跡　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dither(x, y, v, spread = 0.08) {
    return clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * spread, 0, 1);
  }
  const RAMP = makeRamp(["#112142", "#183e7a", "#2167b5", "#389ce0", "#76d4fa", "#c8f3ff", "#ecfaff", "#ffffff"], 12);
  const OUT_D = hex("#0f1c38"), OUT_L = hex("#264c80");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const f = 1 - d2 * invR2;
        const h = heat * (0.36 + 0.64 * f);
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function starFlare(cx, cy, len, width, boost) {
    const ix = Math.round(cx), iy = Math.round(cy);
    splat(ix, iy, width * 2.1, boost, 0.55);
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / Math.max(1, len);
      const h = boost * (1 - p * 0.62);
      const w = Math.max(0.7, width * (1 - p * 0.85));
      splat(ix + k, iy, w, h, 0.6);
      splat(ix, iy + k, w, h, 0.6);
    }
    const dl = Math.round(len * 0.52);
    for (let k = -dl; k <= dl; k++) {
      const p = Math.abs(k) / Math.max(1, dl);
      const h = boost * (0.85 - p * 0.55);
      splat(ix + k, iy + k, Math.max(0.55, width * 0.6 * (1 - p * 0.7)), h, 0.65);
      splat(ix + k, iy - k, Math.max(0.55, width * 0.6 * (1 - p * 0.7)), h, 0.65);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 83;
    const headA = u * TAU - 0.6;
    const rx = 56, ry = 37;

    // Outer razor wind-wake echo arc behind leading edge
    for (let i = 0; i <= 95; i++) {
      const p = i / 95;
      const a = headA - (1 - p) * TAU * 0.78;
      const cs = Math.cos(a), sn = Math.sin(a);
      const rOff = 1.12 + 0.04 * Math.sin(p * 11 + u * TAU * 2);
      const x = cx + cs * rx * rOff;
      const y = cy + sn * ry * rOff;
      const w = (0.7 + 2.2 * Math.sin(p * Math.PI)) * (0.75 + (sn + 1) * 0.14);
      splat(x, y, w, 0.25 + 0.52 * p, 0.8);
    }

    // Secondary thin inner slipstream ribbon
    for (let i = 0; i <= 105; i++) {
      const p = i / 105;
      const a = headA - (1 - p) * TAU * 0.74;
      const cs = Math.cos(a), sn = Math.sin(a);
      const rScale = 0.66 + 0.045 * Math.sin(p * 8 + u * TAU);
      const x = cx + cs * rx * rScale;
      const y = cy + sn * ry * rScale - sn * 2.5;
      const w = 3.2 * Math.pow(Math.sin(p * Math.PI * 0.88), 0.75);
      if (w < 0.6) continue;
      splat(x, y, w, 0.18 + p * 0.62, 0.72);
    }

    // Main razor-sharp 360-degree horizontal circular slash ribbon
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = headA - (1 - p) * TAU * 0.94;
      const cs = Math.cos(a), sn = Math.sin(a);
      const x = cx + cs * rx;
      const y = cy + sn * ry;
      const persp = 0.80 + (sn + 1) * 0.21;
      const env = p < 0.86
        ? Math.pow(p / 0.86, 0.82)
        : Math.sin(((1 - p) / 0.14) * Math.PI * 0.5);
      const w = (1.5 + 10.6 * env) * persp;
      splat(x, y, w, 0.24 + 0.52 * p, 0.85);
      // Offset razor-bright cutting crest along outer leading edge
      const off = w * 0.36;
      splat(x + cs * off, y + sn * off * 0.68, Math.max(0.9, w * 0.48), 0.35 + 0.72 * p, 0.55);
      if (p > 0.45) {
        splat(x + cs * (off + 1.8), y + sn * (off + 1.8) * 0.68, Math.max(0.7, w * 0.24), 0.72 + 0.42 * p, 0.45);
      }
      // Subtle speed-streak striations carving through ribbon body
      if (p > 0.18 && p < 0.92 && (i & 1) === 0) {
        const sR = rx + Math.sin(p * 19 + u * TAU) * 3.2;
        const sRy = ry + Math.sin(p * 19 + u * TAU) * 2.1;
        splat(cx + cs * sR, cy + sn * sRy, 1.15, 0.55 + 0.42 * p, 0.5);
      }
    }

    // Crisp outer silver-white razor glint arc hugging leading tip
    for (let i = 0; i <= 65; i++) {
      const p = i / 65;
      const a = headA - (1 - p) * 1.45;
      const cs = Math.cos(a), sn = Math.sin(a);
      const d = 6.5 * (0.35 + 0.65 * p);
      splat(cx + cs * (rx + d), cy + sn * (ry + d * 0.66), 1.0 + p * 1.1, 0.52 + 0.56 * p, 0.45);
    }

    // Subtle inner horizontal wind swirl streaks tying the spin plane
    for (let k = 0; k < 6; k++) {
      const a0 = headA + k * (TAU / 6);
      for (let j = 0; j < 10; j++) {
        const q = j / 10;
        const a = a0 - q * 0.48;
        const x = cx + Math.cos(a) * (25 + q * 4);
        const y = cy + Math.sin(a) * (14.5 + q * 2.2);
        splat(x, y, 1.6 * (1 - q * 0.65), (k % 2 === 0 ? 0.85 : 0.68) * (1 - q * 0.55), 0.65);
      }
    }

    // Bright glint star at the speeding blade tip
    const hx = cx + Math.cos(headA) * rx;
    const hy = cy + Math.sin(headA) * ry;
    const glintLen = 11 + Math.round(5 * (0.5 + 0.5 * Math.sin(u * TAU * 3)));
    starFlare(hx, hy, glintLen, 2.2, 1.15);

    // Flung tangential silver-cyan spark shards
    const sparks = [
      [0.20, 5.5, -3.5, 1], [0.44, 5.0, 4.5, 0], [0.68, 7.2, -2.5, 1],
      [0.95, 4.5, 3.2, 0], [1.26, 6.4, -4.2, 1], [1.58, 4.2, 2.2, 0],
      [2.02, 4.0, -2.6, 0], [2.45, 5.2, 1.8, 0], [2.90, 3.6, -1.8, 0]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const [lag, dr, dy, big] = sparks[i];
      const pulse = (u * 3 + i * 0.19) % 1;
      const a = headA - lag - pulse * 0.30;
      const rOff = dr + pulse * 4.5;
      const sx = cx + Math.cos(a) * (rx + rOff);
      const sy = cy + Math.sin(a) * (ry + rOff * 0.65) + dy;
      const h = (1 - pulse * 0.6) * 1.05;
      if (big && pulse < 0.55) starFlare(sx, sy, 4, 0.9, h);
      else splat(sx, sy, 1.5 - pulse * 0.6, h, 0.5);
    }

    // Map heat field -> Hue-shifted multi-stop ramp with crisp Bayer dithering & fade threshold
    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.10) continue;
        // Soft pixel-dithered outer energy wisps instead of blobby shapes
        const n = hash2(x + t * 0, y) * 0.04;
        if (v < 0.18 && (B4[((y & 3) << 2) | (x & 3)] / 16) > (v - 0.09) * 10.0) continue;
        const dv = dither(x, y, (v - 0.10) / 0.92 + n * 0.25, 0.085);
        const idx = clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1);
        buf[i] = RAMP[idx];
      }
    }

    // Selective tinted 1px outline (darker on bottom-right, azure on top-left) so ring pops cleanly on light BGs
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        const nCol = u1 || l1 || d1 || r1;
        const lum = ((nCol & 255) + ((nCol >>> 8) & 255) + ((nCol >>> 16) & 255)) / 765;
        if (lum < 0.34 && (u1 || l1)) out[i] = OUT_D;
        else out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinningslash_hi;
},
function(){
const upperslash_hi = (() => {
  // 斬り上げの弧　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const RAMP = makeRamp(["#0e1940", "#18338c", "#2263d8", "#48a2ff", "#98dcff", "#e2f5ff", "#ffffff"], 12);
  const OUT_D = hex("#0d1536"), OUT_L = hex("#264899");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function flare(cx, cy, len, w, boost) {
    const ix = Math.round(cx), iy = Math.round(cy);
    splat(ix, iy, w * 2.2, boost, 0.52);
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / Math.max(1, len);
      splat(ix + k, iy, Math.max(0.7, w * (1 - p * 0.85)), boost * (1 - p * 0.55), 0.55);
      splat(ix, iy + k, Math.max(0.7, w * (1 - p * 0.85)), boost * (1 - p * 0.55), 0.55);
    }
    const dl = Math.round(len * 0.58);
    for (let k = -dl; k <= dl; k++) {
      const p = Math.abs(k) / Math.max(1, dl);
      splat(ix + k, iy + k, Math.max(0.6, w * 0.62 * (1 - p * 0.75)), boost * (0.85 - p * 0.5), 0.6);
      splat(ix + k, iy - k, Math.max(0.6, w * 0.62 * (1 - p * 0.75)), boost * (0.85 - p * 0.5), 0.6);
    }
  }
  function arcPoint(s) {
    const x = 34 + s * 92 + Math.sin(s * Math.PI) * 32.5;
    const y = 132 - s * 100 + Math.sin(s * Math.PI) * 23.5;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.52) % 1;
    val.fill(0);
    buf.fill(0);

    const headS = Math.min(1.0, u / 0.50);
    const tailS = u < 0.25 ? 0 : Math.min(0.84, Math.pow((u - 0.25) / 0.75, 1.32) * 0.86);
    const widthScale = u < 0.55 ? 0.92 + 0.24 * (u / 0.55) : Math.max(0.40, 1.16 - (u - 0.55) * 1.65);

    const steps = 155;
    // Soft ghost echo ribbon trailing behind silhouette so arc stays anchored & dynamic
    for (let i = 0; i <= 160; i++) {
      const s = i / 160;
      const [gx, gy] = arcPoint(s);
      const gw = 4.6 * Math.sin(s * Math.PI);
      if (gw > 0.7) splat(gx - 7.5, gy - 5.2, gw, 0.28 + 0.16 * Math.sin(s * Math.PI), 0.85);
    }

    // Main rising crescent blade arc with layered azure->cyan->white cutting edge
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const span = Math.max(0.18, headS - tailS);
      const p = (s - tailS) / span;
      const [x, y] = arcPoint(s);
      const env = Math.sin(Math.pow(p, 0.70) * Math.PI * 0.93);
      const w = (1.6 + 15.2 * env * widthScale) * (0.55 + 0.45 * Math.sin(s * Math.PI * 0.82 + 0.22));
      splat(x, y, w, 0.26 + 0.46 * p, 0.82);
      splat(x + 2.8, y + 1.8, w * 0.72, 0.36 + 0.55 * p, 0.65);
      if (p > 0.20) splat(x + 4.8, y + 2.8, w * 0.45, 0.52 + 0.52 * p, 0.5);
      if (p > 0.48) splat(x + 5.6, y + 3.2, Math.max(0.9, w * 0.24), 0.82 + 0.35 * p, 0.45);
      // Internal speed streaks curving up along blade face
      if (i % 4 === 0 && p > 0.12 && p < 0.88) {
        splat(x - 1.5 - Math.sin(s * Math.PI) * 3.0, y - 1.0 - Math.sin(s * Math.PI) * 2.0, 1.35, 0.45 + 0.45 * p, 0.5);
      }
    }

    // Crisp upper inner energy streak ribbons
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 110; i++) {
        const s = 0.06 + (i / 110) * 0.86;
        if (s > headS || s < tailS * 0.82) continue;
        const [x, y] = arcPoint(s);
        const p = (s - tailS * 0.82) / Math.max(0.2, headS - tailS * 0.82);
        const nx = x - (8.0 + k * 5.2) - Math.sin(s * Math.PI) * (6.2 + k * 3.0);
        const ny = y - (5.8 + k * 3.6) - Math.sin(s * Math.PI) * (4.2 + k * 2.0);
        splat(nx, ny, k === 0 ? 1.5 : 1.0, (k === 0 ? 0.48 : 0.30) + 0.48 * p, 0.6);
      }
    }

    // Brilliant flash flare at tip
    const [tx, ty] = arcPoint(headS);
    const tipBoost = u >= 0.42 && u <= 0.78 ? Math.sin(((u - 0.42) / 0.36) * Math.PI) : 0.24;
    flare(tx, ty, Math.round(10 + tipBoost * 12), 2.3 + tipBoost * 0.8, 1.18);

    // Rising cobalt & white energy motes trailing off the upward arc
    for (let i = 0; i < 14; i++) {
      const su = (u * 1.5 + i * 0.13) % 1;
      const s = 0.06 + (i / 14) * 0.86;
      const [bx, by] = arcPoint(s);
      const sx = bx - 12 + (i % 4) * 7 + su * 9;
      const sy = by - su * 14;
      const h = (1 - su * 0.55) * 1.08;
      if (su < 0.35 && i % 3 === 0) flare(sx, sy, 4, 0.85, h);
      else splat(sx, sy, 1.6 - su * 0.5, h, 0.55);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.10) continue;
        if (v < 0.19 && (B4[((y & 3) << 2) | (x & 3)] / 16) > (v - 0.09) * 10.0) continue;
        const dv = clamp((v - 0.10) / 0.90 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.085, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return upperslash_hi;
},
function(){
const flameslash_hi = (() => {
  // 炎を纏う斬撃　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const RAMP = makeRamp(["#380a0e", "#7e1218", "#c82319", "#ee5618", "#fc9c22", "#ffd646", "#fff5a4", "#fffef0"], 14);
  const OUT_D = hex("#2d0a0c"), OUT_L = hex("#6e1816");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function arcPoint(s) {
    return [30 + s * 98 + Math.sin(s * Math.PI) * 28.5, 32 + s * 98 - Math.sin(s * Math.PI) * 28.5];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const phase = (t / N) * TAU;
    val.fill(0);
    buf.fill(0);

    // Sweeping organic crimson & orange flame tongues peeling back off the blazing crescent
    const tongues = [
      [0.09, 0.72, 0.14], [0.16, 1.18, -0.08], [0.23, 0.86, 0.18], [0.31, 1.32, -0.04],
      [0.39, 0.94, 0.22], [0.47, 1.40, -0.10], [0.55, 1.02, 0.15], [0.63, 1.24, -0.06],
      [0.71, 0.88, 0.18], [0.79, 1.04, 0.04], [0.87, 0.68, -0.12]
    ];
    for (let i = 0; i < tongues.length; i++) {
      const [s, mul, tilt] = tongues[i];
      const [bx, by] = arcPoint(s);
      const arch = Math.sin(s * Math.PI);
      const flick = Math.sin(phase * 3 + i * 1.9);
      const len = (14 + arch * 25 + flick * 6.5) * mul;
      const st = Math.ceil(len * 0.65);
      for (let j = 0; j <= st; j++) {
        const v = j / Math.max(1, st);
        const wave = Math.sin(v * 5.8 - phase * 3 + i * 1.1) * 5.2 * v;
        const fx = bx - v * len * (0.90 - tilt * 0.5) + wave;
        const fy = by - v * len * (0.14 + tilt) + v * len * 0.26 - Math.sin(v * 3.1) * 4.5;
        const r = Math.max(0.8, (1 - v * 0.82) * (6.2 + arch * 3.4));
        splat(fx, fy, r, (1 - v * 0.72) * (0.74 + 0.18 * arch));
      }
    }

    // Razor crescent fire-blade sweeping top-left to bottom-right
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const headS = Math.min(1.0, 0.76 + pulse * 0.24);
    const steps = 145;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s > headS) continue;
      const p = s / Math.max(0.2, headS);
      const [x, y] = arcPoint(s);
      const env = Math.sin(Math.pow(p, 0.78) * Math.PI);
      const w = env * 14.8;
      if (w < 0.8) continue;
      splat(x, y, w, 0.36 + 0.38 * env);
      splat(x + 2.4, y - 2.0, w * 0.68, 0.55 + 0.34 * env);
      if (p > 0.16 && p < 0.94) splat(x + 4.0, y - 3.4, Math.max(1.0, w * 0.34), 0.84 + 0.26 * env);
      if (p > 0.40 && p < 0.90) splat(x + 4.6, y - 4.0, Math.max(0.8, w * 0.19), 1.08);
    }

    // Leading incandescent star flare
    const [hx, hy] = arcPoint(headS);
    const fl = 9 + Math.round(pulse * 7);
    splat(hx, hy, 5.2 + pulse * 1.6, 1.18);
    for (let k = -fl; k <= fl; k++) {
      const p = Math.abs(k) / Math.max(1, fl);
      splat(hx + k, hy, Math.max(0.7, 2.1 * (1 - p * 0.85)), 1.06 - p * 0.46);
      splat(hx, hy + k, Math.max(0.7, 2.1 * (1 - p * 0.85)), 1.06 - p * 0.46);
    }

    // Hot flying embers peeling off the fiery wake
    for (let i = 0; i < 18; i++) {
      const ep = (u * 2 + i * 0.13) % 1;
      const s = 0.08 + (i / 18) * 0.84;
      const [bx, by] = arcPoint(s);
      const ex = bx - (14 + ep * 32) + (i % 3) * 5;
      const ey = by + (i % 2 ? -11 : 10) * ep - ep * 8;
      splat(ex, ey, 2.5 - ep * 1.2, (1 - ep * 0.58) * 0.96);
    }

    const pCos = Math.round(Math.cos(phase) * 6), pSin = Math.round(Math.sin(phase) * 6);
    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        let v = val[i];
        if (v < 0.10) continue;
        // Cheap integer sparkle shimmer inside fire body
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        const n = (hash2((x + pCos) >> 2, (y + pSin) >> 2) - 0.5) * 0.14;
        v += n;
        if (v < 0.19 && b > (v - 0.09) * 10.0) continue;
        if (v < 0.10) continue;
        const dv = clamp((v - 0.10) / 0.90 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flameslash_hi;
},
function(){
const frostslash_hi = (() => {
  // 氷結の斬撃　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const RAMP = makeRamp(["#102140", "#1f4f8e", "#348ad6", "#74cdf8", "#c2f0ff", "#e8faff", "#ffffff"], 12);
  const OUT_D = hex("#0f1f3a"), OUT_L = hex("#2e66a4");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function crystal(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pad = Math.ceil(len + wid + 2);
    const x0 = Math.max(MIN, Math.floor(cx - pad)), x1 = Math.min(MAX, Math.ceil(cx + pad));
    const y0 = Math.max(MIN, Math.floor(cy - pad)), y1 = Math.min(MAX, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / len;
        const v = (dx * nx + dy * ny) / wid;
        const md = Math.abs(u) * 0.92 + Math.abs(v) * (Math.abs(u) < 0.35 ? 1.0 : 1.15);
        if (md > 1.0) continue;
        let c = RAMP[6];
        if (v < -0.05) c = Math.abs(u) < 0.45 ? RAMP[11] : RAMP[9];
        else if (v < 0.35) c = u < 0 ? RAMP[8] : RAMP[5];
        else c = RAMP[3];
        if (Math.abs(v) < 0.14 && Math.abs(u) < 0.90) c = RAMP[11];
        if (md > 0.85) c = v < 0 ? RAMP[10] : RAMP[2];
        buf[ro + x] = c;
      }
    }
  }
  function arcPoint(s) {
    return [22 + s * 119, 94 - Math.sin(s * Math.PI) * 37 - s * 10];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    val.fill(0);
    buf.fill(0);

    const flash = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + flash * 0.20);
    const tailS = Math.max(0.0, (1 - flash) * 0.14);

    // Sleek sweeping glacial blade crescent
    const steps = 155;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const arch = Math.sin(Math.pow(p, 0.78) * Math.PI);
      const w = arch * (14.4 + flash * 3.0);
      if (w < 0.7) continue;
      splat(x, y, w, 0.30 + 0.42 * arch);
      splat(x + 0.8, y - 2.4, w * 0.68, 0.48 + 0.40 * arch);
      if (p > 0.12 && p < 0.94) splat(x + 1.4, y - 4.2, Math.max(0.9, w * 0.30), 0.82 + 0.32 * arch);
    }

    // Broken tapered icy mist wake wisps sweeping behind crescent
    const wisps = [
      [0.08, 0.48, 13, 2.2], [0.42, 0.84, 16, 1.8],
      [0.18, 0.62, 23, 1.6], [0.52, 0.78, 28, 1.3]
    ];
    for (let k = 0; k < wisps.length; k++) {
      const [s0, s1, yOff, maxR] = wisps[k];
      for (let i = 0; i <= 38; i++) {
        const q = i / 38;
        const s = s0 + q * (s1 - s0);
        const [bx, by] = arcPoint(s);
        const env = Math.sin(q * Math.PI);
        splat(bx, by + yOff + Math.sin(s * 10 - phase * 2 + k) * 3.0, Math.max(0.6, maxR * env), (0.34 + 0.42 * env));
      }
    }

    // Sharp leading cross glint
    const [tx, ty] = arcPoint(headS);
    const gl = Math.round(10 + flash * 8);
    splat(tx, ty, 4.4 + flash * 1.4, 1.15);
    for (let k = -gl; k <= gl; k++) {
      const p = Math.abs(k) / Math.max(1, gl);
      splat(tx + k, ty, Math.max(0.6, 1.9 * (1 - p * 0.85)), 1.06 - p * 0.48);
      splat(tx, ty + k, Math.max(0.6, 1.9 * (1 - p * 0.85)), 1.06 - p * 0.48);
    }

    // Frost sparkle grains
    for (let i = 0; i < 12; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      splat(30 + i * 9.5, (i % 2 ? 110 : 34) + Math.sin(phase * 2 + i) * 6, 1.9 - sp * 0.7, 0.94 - sp * 0.35);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.10) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.09) * 10.0) continue;
        const dv = clamp((v - 0.10) / 0.90 + (b - 0.5) * 0.08, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
      }
    }

    // Sharp faceted diamond ice crystals crackling off rim
    const shards = [
      [0.20, -12, -26, -0.9, 13.0, 5.4], [0.37, -5, 28, 0.6, 10.5, 4.6],
      [0.52, 6, -30, -0.4, 14.0, 6.0], [0.68, 13, 25, 0.9, 11.2, 4.8],
      [0.81, 16, -24, -0.7, 10.0, 4.3], [0.46, -15, 20, 1.2, 7.6, 3.4]
    ];
    for (let i = 0; i < shards.length; i++) {
      const [s, vx, vy, a, l, w] = shards[i];
      const sp = (u * 2 + i * 0.19) % 1;
      const [bx, by] = arcPoint(s);
      crystal(bx + vx * (0.42 + sp * 0.55), by + vy * (0.42 + sp * 0.55), a + sp * 0.45, l * (1 - sp * 0.28), w * (1 - sp * 0.22));
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frostslash_hi;
},
function(){
const thunderslash_hi = (() => {
  // 雷光の疾風斬撃　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const isCyan = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const YEL = makeRamp(["#4a280b", "#9e5610", "#e69e18", "#fed82e", "#fff796", "#ffffff"], 12);
  const CYN = makeRamp(["#1a316b", "#3170de", "#78c8ff", "#d8f5ff", "#ffffff"], 10);
  const OUT_D = hex("#26180a"), OUT_L = hex("#6e4c14");

  function splat(cx, cy, r, heat, cyanFlag) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) {
          val[i] = h;
          isCyan[i] = cyanFlag ? 1 : 0;
        }
      }
    }
  }
  // Sharp angular lightning segment (crisp mitered bolt taper!)
  function bolt(pts, rBase, heat, cyanFlag) {
    const segCount = pts.length - 1;
    for (let i = 0; i < segCount; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const u = (i + p) / segCount;
        const taper = 0.55 + 0.65 * Math.sin(u * Math.PI);
        splat(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, Math.max(0.75, rBase * taper), heat, cyanFlag);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, step = (t / 3) | 0;
    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    val.fill(0);
    buf.fill(0);
    isCyan.fill(0);

    // Sleek razor-sharp diagonal wind-slash blade behind the lightning ribbons
    for (let i = 0; i <= 150; i++) {
      const s = i / 150;
      const x = 136 - s * 108;
      const y = 26 + s * 110;
      const w = Math.sin(s * Math.PI) * (7.2 + 2.8 * pulse);
      if (w > 0.7) splat(x, y, w, 0.30 + 0.72 * Math.sin(s * Math.PI), 0);
    }

    // Main sharp jagged electric yellow-white bolt slashing diagonally
    const mainPts = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const bx = 136 - s * 108, by = 26 + s * 110;
      const edge = (i === 0 || i === 10) ? 0 : 1;
      const jit = (i % 2 === 0 ? 1 : -1) * (10.5 + Math.sin(step * 2.5 + i * 1.4) * 6.5) * edge;
      mainPts.push([bx + jit * 0.74, by + jit * 0.74]);
    }
    bolt(mainPts, 3.0 + pulse * 0.8, 1.15, 0);

    // Secondary crisp cyan-white crackling echo bolt
    const subPts = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const bx = 136 - s * 108, by = 26 + s * 110;
      const edge = (i === 0 || i === 10) ? 0 : 1;
      const jit = (i % 2 === 0 ? -1 : 1) * (8.5 + Math.cos(step * 3.1 + i * 1.7) * 5.2) * edge;
      subPts.push([bx + jit * 0.74, by + jit * 0.74]);
    }
    bolt(subPts, 1.8, 1.05, 1);

    // Sharp snapping forks branching off bolt vertices
    for (let k = 1; k <= 8; k += 2) {
      const p = mainPts[k];
      const dir = k % 4 === 1 ? -1 : 1;
      const mx = p[0] + dir * 18, my = p[1] - dir * 12 + Math.sin(step * 3 + k) * 6;
      const ex = mx + dir * 15, ey = my - dir * 10;
      bolt([p, [mx, my], [ex, ey]], 1.65, 1.08, 0);
      bolt([[mx, my], [mx - dir * 5, my + dir * 11]], 1.1, 0.92, 1);
    }

    // Blazing central white impact cross flash
    const cx = 82, cy = 82;
    const fl = Math.round(13 + pulse * 10);
    splat(cx, cy, 6.2 + pulse * 2.2, 1.25, 0);
    for (let k = -fl; k <= fl; k++) {
      const p = Math.abs(k) / Math.max(1, fl);
      splat(cx + k, cy, Math.max(0.65, 2.2 * (1 - p * 0.85)), 1.12 - p * 0.45, 0);
      splat(cx, cy + k, Math.max(0.65, 2.2 * (1 - p * 0.85)), 1.12 - p * 0.45, 0);
    }
    for (let k = -Math.round(fl * 0.55); k <= Math.round(fl * 0.55); k++) {
      const p = Math.abs(k) / Math.max(1, fl * 0.55);
      splat(cx + k, cy + k, 1.1 * (1 - p * 0.5), 1.0 - p * 0.35, 1);
      splat(cx + k, cy - k, 1.1 * (1 - p * 0.5), 1.0 - p * 0.35, 1);
    }

    // Jumping electric spark needles
    for (let i = 0; i < 14; i++) {
      const sp = (u * 3 + i * 0.16) % 1;
      const a = i * (TAU / 14) + step * 0.4;
      const d = 30 + sp * 30;
      const sx = cx + Math.cos(a) * d, sy = cy + Math.sin(a) * d;
      bolt([[sx, sy], [sx + Math.cos(a + 0.5) * 6, sy + Math.sin(a + 0.5) * 6]], 1.0, 1.0 - sp * 0.3, i % 2);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.12) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.21 && b > (v - 0.11) * 10.0) continue;
        const dv = clamp((v - 0.12) / 0.88 + (b - 0.5) * 0.08, 0, 1);
        const r = isCyan[i] ? CYN : YEL;
        buf[i] = r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return thunderslash_hi;
},
function(){
const darkslash_hi = (() => {
  // 漆黒の闇斬撃　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function dSample(ramp, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.09, 0, 1);
    return ramp[clamp(Math.floor(dv * (ramp.length - 0.001)), 0, ramp.length - 1)];
  }
  const ABYSS = makeRamp(["#11091c", "#1d0f32", "#3a1962", "#672aa0", "#9c48d4"], 8);
  const CRIM = makeRamp(["#6e0e2a", "#bc183c", "#ee2f57", "#ff6d88", "#ffd0d8"], 7);
  const OUT_D = hex("#0c0614");

  function discFast(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        fn(ro + x, x, y, d2 * invR2, dy / Math.max(0.5, r));
      }
    }
  }
  function arcPoint(s) {
    return [22 + s * 119, 94 - Math.sin(s * Math.PI) * 37 - s * 27];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    buf.fill(0);

    // Organic swirling dark violet smoke ribbons curling backward off the wake
    for (let i = 0; i < 8; i++) {
      const s = 0.12 + i * 0.105;
      const [bx, by] = arcPoint(s);
      const sp = (u + i * 0.15) % 1;
      const len = 18 + Math.sin(s * Math.PI) * 20;
      const stepsW = 14;
      for (let j = 0; j <= stepsW; j++) {
        const q = j / stepsW;
        const wx = bx - q * len * 0.55 + Math.sin(q * 5.0 + phase + i) * 6.5 * q;
        const wy = by + 6 + q * len * 0.85 + sp * 10;
        const r = Math.max(1.0, (7.6 - q * 5.6) * (0.72 + 0.35 * Math.sin(sp * Math.PI)));
        discFast(wx, wy, r, (idx, x, y, rn2) => {
          if (rn2 > 0.62 && (B4[((y & 3) << 2) | (x & 3)] / 16) > (1 - rn2) * 2.2) return;
          const lv = 0.18 + (1 - rn2) * 0.52 + q * 0.25;
          buf[idx] = dSample(ABYSS, lv, x, y);
        });
      }
    }

    const pulse = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + pulse * 0.20);
    const tailS = Math.max(0.0, (1 - pulse) * 0.12);
    const steps = 155;

    // Pass 1: Ominous crimson cutting rim halo on leading edge
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (2.0 + 15.8 * Math.pow(Math.sin(p * Math.PI), 0.70)) * (0.86 + 0.18 * pulse);
      discFast(x + 1.8, y - 2.6, w + 2.5, (idx, px, py, rn2) => {
        buf[idx] = dSample(CRIM, 0.38 + (1 - rn2) * 0.55 + p * 0.18, px, py);
      });
    }

    // Pass 2: Abyss black-violet blade body carving cleanly inside crimson rim
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (1.1 + 13.6 * Math.pow(Math.sin(p * Math.PI), 0.70)) * (0.86 + 0.18 * pulse);
      if (w < 0.8) continue;
      discFast(x - 0.6, y + 1.2, w, (idx, px, py, rn2, ny) => {
        let lv = 0.06 + rn2 * 0.38 + (ny > 0.3 ? 0.26 : 0);
        if (rn2 < 0.22) lv *= 0.4;
        buf[idx] = dSample(ABYSS, lv, px, py);
      });
    }

    // Pass 3: Razor crimson & pale-rose gleam slicing along leading crescent rim
    for (let i = 0; i <= 115; i++) {
      const s = 0.05 + (i / 115) * 0.90;
      if (s < tailS || s > headS) continue;
      const [x, y] = arcPoint(s);
      const rx = x + 1.8, ry = y - Math.sin(s * Math.PI) * 12.2 - 4.2;
      discFast(rx, ry, 1.35, (idx, px, py, rn2) => {
        buf[idx] = dSample(CRIM, (s > 0.42 && s < 0.92 && pulse > 0.25 ? 0.90 : 0.64) - rn2 * 0.2, px, py);
      });
    }

    // Tip crimson-rose glint flare
    const [tx, ty] = arcPoint(headS);
    const fl = Math.round(9 + pulse * 8);
    discFast(tx, ty, 3.6 + pulse * 1.4, (idx, px, py, rn2) => { buf[idx] = dSample(CRIM, 1.0 - rn2 * 0.28, px, py); });
    for (let k = -fl; k <= fl; k++) {
      const p = Math.abs(k) / Math.max(1, fl);
      const col = p < 0.4 ? CRIM[6] : CRIM[4];
      discFast(tx + k, ty, 1.15 * (1 - p * 0.65), (idx) => { buf[idx] = col; });
      discFast(tx, ty + k, 1.15 * (1 - p * 0.65), (idx) => { buf[idx] = col; });
    }

    // Rising crimson-violet embers
    for (let i = 0; i < 12; i++) {
      const sp = (u * 2 + i * 0.19) % 1;
      const [bx, by] = arcPoint(0.12 + (i / 12) * 0.80);
      discFast(bx - sp * 7, by - 19 - sp * 19, 1.8 - sp * 0.7, (idx) => {
        buf[idx] = sp < 0.4 ? CRIM[6] : sp < 0.72 ? CRIM[4] : ABYSS[6];
      });
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = OUT_D;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return darkslash_hi;
},
function(){
const hammercrush_hi = (() => {
  // 重撃の粉砕衝撃　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dSample(ramp, v, x, y) {
    const dv = clamp(v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.085, 0, 1);
    return ramp[clamp(Math.floor(dv * (ramp.length - 0.001)), 0, ramp.length - 1)];
  }
  const FIRE = makeRamp(["#472210", "#a64c14", "#e4841b", "#ffca3f", "#fff298", "#ffffff"], 12);
  const ROCK = makeRamp(["#2f2725", "#5a4e48", "#88796f", "#b6a596", "#dcd0c2"], 8);
  const OUT_D = hex("#221716"), OUT_L = hex("#593a24");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function spike(cx, cy, ang, r0, r1, wBase, boost) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = Math.max(2, r1 - r0);
    const st = Math.ceil(len * 1.4);
    for (let i = 0; i <= st; i++) {
      const p = i / st;
      const r = r0 + len * p;
      const hw = wBase * (1 - p * 0.92);
      const bx = cx + ca * r, by = cy + sa * r;
      splat(bx, by, Math.max(0.65, hw), boost * (1 - p * 0.45), 0.6);
      if (p < 0.72 && hw > 1.5) splat(bx + nx * 0.5, by + ny * 0.5, hw * 0.42, boost * 1.08, 0.45);
    }
  }
  function rockChip(cx, cy, r, rot, seed) {
    const ri = Math.ceil(r + 2);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      if (y < MIN || y > MAX) continue;
      const ro = y * S;
      for (let dx = -ri; dx <= ri; dx++) {
        const x = Math.round(cx + dx);
        if (x < MIN || x > MAX) continue;
        const lx = dx * cr + dy * sr, ly = -dx * sr + dy * cr;
        const wob = 1.0 + 0.14 * Math.sin(Math.atan2(ly, lx) * 3 + seed);
        const md = Math.abs(lx) * 0.88 + Math.abs(ly) * 1.12;
        const d = Math.hypot(lx, ly);
        if (md > r * 1.24 * wob || d > r * 1.08 * wob) continue;
        // Faceted chunky pebble shading with warm rim bounce from central explosion
        const rim = d / (r * wob);
        const toCenter = -(dx * (cx - 82) + dy * (cy - 82)) / (Math.max(1, r) * 60);
        const lit = 0.55 - (dx / r) * 0.28 - (dy / r) * 0.34 + toCenter * 0.25;
        const grain = (hash2(x + seed, y) - 0.5) * 0.12;
        const idx = ro + x;
        if (rim > 0.86) buf[idx] = dSample(ROCK, lit - 0.25, x, y);
        else if (toCenter > 0.18 && rim > 0.55) buf[idx] = dSample(FIRE, 0.55 + toCenter * 0.3, x, y);
        else buf[idx] = dSample(ROCK, lit + grain, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = u < 0.45
      ? Math.sin((u / 0.45) * Math.PI * 0.5)
      : 1 - Math.pow((u - 0.45) / 0.55, 1.2) * 0.65;
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 82;

    // Expanding segmented shockwave ring
    const ringR = 25 + pulse * 33;
    const segs = 200;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      if (((i / 14) | 0) % 2 === 1 && pulse > 0.60 && (i % 14) < 3) continue;
      const w = 3.8 + (1 - pulse * 0.48) * 3.2;
      splat(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, w, 0.45 + 0.38 * (1 - pulse * 0.3), 0.72);
    }

    // 10 sharp radial impact spikes bursting out from nucleus
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + (k % 2) * 0.08 + 0.15;
      const long = k % 2 === 0;
      const r0 = 7 + pulse * 6;
      const r1 = (long ? 50 : 37) + pulse * (long ? 17 : 12);
      spike(cx, cy, a, r0, r1, long ? 7.4 : 5.2, pulse < 0.65 ? 1.15 : 0.96);
    }

    // Central blinding white-gold flash nucleus
    const coreR = 13 + (1 - pulse * 0.35) * 9.0;
    splat(cx, cy, coreR * 1.15, 0.92, 0.55);
    splat(cx, cy, coreR * 0.72, 1.18, 0.45);

    // Paint shockwave heat field first
    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        if (v < 0.20 && (B4[((y & 3) << 2) | (x & 3)] / 16) > (v - 0.10) * 10.0) continue;
        buf[i] = dSample(FIRE, (v - 0.11) / 0.89, x, y);
      }
    }

    // Flying chunky faceted stone chips recoiling in/out
    const chips = [
      [-2.4, 32, 58, 7.6], [-0.9, 34, 60, 7.1], [-0.15, 32, 57, 6.7],
      [0.72, 34, 60, 8.2], [1.65, 32, 56, 7.3], [2.52, 34, 58, 7.5],
      [-1.62, 34, 59, 6.5], [0.30, 26, 48, 4.6], [-2.05, 27, 49, 4.4]
    ];
    for (let i = 0; i < chips.length; i++) {
      const [a, d0, d1, r] = chips[i];
      const dist = d0 + (d1 - d0) * (0.2 + 0.8 * pulse);
      rockChip(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, r, a + u * TAU * (i % 2 ? 1 : -1), i * 13);
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hammercrush_hi;
},
function(){
const counterburst_hi = (() => {
  // 反撃の衝撃波　12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const RAMP = makeRamp(["#101d3c", "#1e4b98", "#3c8ce2", "#7cc6f8", "#c8ebff", "#e8f7ff", "#ffffff"], 12);
  const OUT_D = hex("#101b38"), OUT_L = hex("#2e589e");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.36 + 0.64 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function diamondRing(cx, cy, rad, thick, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - rad - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rad + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - rad - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + rad + thick + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = Math.abs(y - cy) / rad, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = Math.abs(x - cx) / rad;
        const d = nx + ny + 0.14 * Math.min(nx, ny);
        const dist = Math.abs(d - 1.0) * rad;
        if (dist <= thick) {
          const f = 1 - dist / thick;
          const h = heat * (0.32 + 0.68 * Math.pow(f, 0.72));
          if (h > val[ro + x]) val[ro + x] = h;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const exp = u < 0.62 ? Math.sin((u / 0.62) * Math.PI * 0.5) : 1 - (u - 0.62) / 0.38 * 0.38;
    const flash = Math.pow(Math.cos(u * TAU) * 0.5 + 0.5, 1.5);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 82;

    // Outer sharp expanding concave diamond blue-silver shockwave
    const orad = 41 + exp * 23;
    diamondRing(cx, cy, orad, 5.2 + (1 - exp * 0.4) * 3.0, exp > 0.35 ? 1.08 : 0.90);

    // Inner counter-phase diamond wave
    const irad = 20 + ((exp + 0.38) % 1) * 29;
    diamondRing(cx, cy, irad, 4.0, 0.76);

    // Crisp micro ripple facet lines between waves
    diamondRing(cx, cy, (orad + irad) * 0.5, 1.3, 0.48);

    // 4 razor cardinal shock needles stabbing outward along diamond points
    const needleLen = 50 + exp * 17;
    for (let k = -Math.round(needleLen); k <= Math.round(needleLen); k++) {
      const p = Math.abs(k) / needleLen;
      const w = (1 - p * 0.88) * 5.6;
      const h = 1.06 - p * 0.46;
      splat(cx + k, cy, Math.max(0.8, w), h, 0.6);
      splat(cx, cy + k, Math.max(0.8, w), h, 0.6);
    }

    // 4 diagonal secondary silver spikes
    const diagLen = Math.round(25 + exp * 12);
    for (let k = -diagLen; k <= diagLen; k++) {
      const p = Math.abs(k) / diagLen;
      const w = (1 - p * 0.85) * 2.5;
      splat(cx + k, cy + k, Math.max(0.6, w), 0.96 - p * 0.5, 0.6);
      splat(cx + k, cy - k, Math.max(0.6, w), 0.96 - p * 0.5, 0.6);
    }

    // Blazing blue-white counter spark core
    const cr = 12 + flash * 6.8;
    splat(cx, cy, cr * 1.15, 0.95, 0.58);
    splat(cx, cy, cr * 0.66, 1.2, 0.45);

    // Sharp corner spark chevrons flying off diamond vertices
    const verts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < 4; i++) {
      const sp = (u * 2 + i * 0.25) % 1;
      const d = 44 + sp * 20;
      const vx = verts[i][0], vy = verts[i][1];
      const sx = cx + vx * d, sy = cy + vy * d;
      for (let k = 0; k <= 5; k++) {
        const p = k / 5;
        splat(sx - vx * k * 1.1 + vy * k * 1.3, sy - vy * k * 1.1 + vx * k * 1.3, 1.3 - p * 0.5, 1.0 - p * 0.35);
        splat(sx - vx * k * 1.1 - vy * k * 1.3, sy - vy * k * 1.1 - vx * k * 1.3, 1.3 - p * 0.5, 1.0 - p * 0.35);
      }
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        if (v < 0.20 && (B4[((y & 3) << 2) | (x & 3)] / 16) > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.08, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return counterburst_hi;
},
function(){
const healcircle_hi = (() => {
  // 治癒の魔法陣　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const RAMP = makeRamp(["#0e2d22", "#1a6244", "#2aa666", "#58de84", "#aef89c", "#e4ffc8", "#fffef4"], 12);
  const OUT_D = hex("#0d291f"), OUT_L = hex("#266a49");

  function splat(cx, cy, r, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i]) val[i] = h;
      }
    }
  }
  function ellipseRing(cx, cy, rx, ry, thick, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * invRy, ny2 = ny * ny, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * invRx;
        const d = Math.sqrt(nx * nx + ny2);
        const dist = Math.abs(d - 1.0) * ry;
        if (dist <= thick) {
          const f = 1 - dist / thick;
          const h = heat * (0.32 + 0.68 * f);
          const i = ro + x;
          if (h > val[i]) val[i] = h;
        }
      }
    }
  }
  function crossStar(cx, cy, len, heat) {
    splat(cx, cy, 2.2, heat);
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / Math.max(1, len);
      splat(cx + k, cy, Math.max(0.65, 1.3 * (1 - p * 0.7)), heat * (1 - p * 0.45));
      splat(cx, cy + k, Math.max(0.65, 1.3 * (1 - p * 0.7)), heat * (1 - p * 0.45));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    val.fill(0);
    buf.fill(0);

    const cx = 82, cy = 96;

    // Outer double emerald-lime magic rings
    ellipseRing(cx, cy, 62, 37, 4.4, 0.88 + 0.12 * pulse);
    ellipseRing(cx, cy, 55, 33, 1.5, 0.62);

    // 12 rotating glyph diamonds around outer band
    for (let k = 0; k < 12; k++) {
      const a = phase + (k / 12) * TAU;
      const gx = cx + Math.cos(a) * 51.5;
      const gy = cy + Math.sin(a) * 30.8;
      splat(gx, gy, k % 2 === 0 ? 3.2 : 2.3, k % 2 === 0 ? 1.06 : 0.78);
    }

    // Inner counter-rotating ring
    ellipseRing(cx, cy, 43, 25.8, 3.6, 0.94);

    // Counter-rotating luminous 4-petal floral cross emblem
    const rotIn = -phase;
    for (let k = 0; k < 4; k++) {
      const a = rotIn + k * (TAU / 4);
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      for (let i = 0; i <= 32; i++) {
        const p = i / 32;
        const r = 3.5 + p * 36.5;
        const w = Math.sin(p * Math.PI) * 8.2;
        const bx = cx + ca * r, by = cy + sa * r * 0.60;
        splat(bx, by, Math.max(1.0, w * 0.70), 0.52 + 0.48 * Math.sin(p * Math.PI));
        if (i % 4 === 2 && w > 2.2) {
          splat(bx + nx * w * 0.25, by + ny * w * 0.15, 1.6, 0.96);
        }
      }
      // Delicate secondary leaf arc between cross petals
      const sa2 = a + Math.PI / 4;
      for (let i = 0; i <= 14; i++) {
        const p = i / 14;
        const r = 10 + p * 21;
        const w = Math.sin(p * Math.PI) * 2.8;
        splat(cx + Math.cos(sa2) * r, cy + Math.sin(sa2) * r * 0.60, Math.max(0.7, w), 0.46 + 0.26 * Math.sin(p * Math.PI));
      }
    }

    // Center glowing healing core
    splat(cx, cy, 9.2 + pulse * 1.6, 1.15);

    // Gentle rising yellow-green healing light motes & twinkling cross-stars
    const motes = [
      [-41, 10, 56, 0.05, 1], [-23, -8, 66, 0.38, 0], [-4, 15, 64, 0.68, 1],
      [18, -11, 61, 0.20, 0], [39, 7, 54, 0.54, 1], [50, -4, 46, 0.82, 0],
      [-50, -6, 48, 0.72, 0], [5, 2, 70, 0.12, 1], [-30, 18, 46, 0.90, 0],
      [27, 16, 50, 0.44, 0], [-14, 12, 58, 0.28, 0], [11, 8, 62, 0.76, 1]
    ];
    for (let i = 0; i < motes.length; i++) {
      const [ox, oy, h, off, big] = motes[i];
      const mp = (u + off) % 1;
      const mx = cx + ox + Math.sin(mp * TAU + i) * 3.6;
      const my = cy + oy - mp * h;
      const mh = 1.08 - mp * 0.42;
      if (big && mp < 0.72) crossStar(mx, my, mp < 0.45 ? 5 : 3, mh);
      else splat(mx, my, 2.2 - mp * 0.8, mh);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (b - 0.5) * 0.085, 0, 1);
        buf[i] = RAMP[clamp(Math.floor(dv * (RAMP.length - 0.001)), 0, RAMP.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return healcircle_hi;
},
function(){
const summoncircle_hi = (() => {
  // 召喚の魔法陣　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const MIN = 5, MAX = S - 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const val = new Float32Array(S * S);
  const isVio = new Uint8Array(S * S);
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
    const g = Math.round(((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k);
    const b = Math.round(((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  const CRIM = makeRamp(["#380a1d", "#7e163e", "#c8234f", "#f85e7e", "#ffc8d6", "#fffef8"], 10);
  const VIO = makeRamp(["#250c3d", "#5e20a6", "#ad54f4", "#e8beff", "#ffffff"], 10);
  const OUT_D = hex("#18081e"), OUT_L = hex("#521b4f");

  function splat(cx, cy, r, heat, vioFlag) {
    const x0 = Math.max(MIN, Math.floor(cx - r)), x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r)), y1 = Math.min(MAX, Math.ceil(cy + r));
    const r2 = r * r, invR2 = r2 > 0 ? 1 / r2 : 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, dy2 = dy * dy, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const h = heat * (0.34 + 0.66 * (1 - d2 * invR2));
        const i = ro + x;
        if (h > val[i] || (vioFlag && !isVio[i] && h > val[i] * 0.72)) {
          val[i] = h;
          isVio[i] = vioFlag ? 1 : 0;
        }
      }
    }
  }
  function ellipseRing(cx, cy, rx, ry, thick, heat) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * invRy, ny2 = ny * ny, ro = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * invRx;
        const dist = Math.abs(Math.sqrt(nx * nx + ny2) - 1.0) * ry;
        if (dist <= thick) {
          const h = heat * (0.34 + 0.66 * (1 - dist / thick));
          const i = ro + x;
          if (h > val[i]) { val[i] = h; isVio[i] = 0; }
        }
      }
    }
  }
  function lineR(x0, y0, x1, y1, r, heat, vioFlag) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      splat(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, r, heat, vioFlag);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N, phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    val.fill(0);
    buf.fill(0);
    isVio.fill(0);

    const cx = 82, cy = 100;
    const rx = 62, ry = 36;

    // Outer crimson double geometric rings
    ellipseRing(cx, cy, rx, ry, 4.2, 0.88);
    ellipseRing(cx, cy, 49.5, 29.0, 2.8, 0.78);

    // 10 spinning geometric notches around outer rim
    for (let k = 0; k < 10; k++) {
      const a = phase + (k / 10) * TAU;
      const cs = Math.cos(a), sn = Math.sin(a);
      lineR(cx + cs * 50, cy + sn * 29.2, cx + cs * 61.5, cy + sn * 35.8, 1.9, k % 2 === 0 ? 0.98 : 0.78, k % 2 === 0);
    }

    // Rotating pentagram star chords
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const a = phase + (k / 5) * TAU - Math.PI * 0.5;
      pts.push([cx + Math.cos(a) * 48.2, cy + Math.sin(a) * 28.1]);
    }
    const order = [0, 2, 4, 1, 3];
    for (let k = 0; k < 5; k++) {
      const p0 = pts[order[k]], p1 = pts[order[(k + 1) % 5]];
      lineR(p0[0], p0[1], p1[0], p1[1], 3.0, 0.84, 0);
      lineR(p0[0], p0[1], p1[0], p1[1], 1.2, 1.0, 1);
    }

    // Center summoning nucleus
    splat(cx, cy, 8.8 + pulse * 2.2, 1.15, 1);

    // 5 luminous violet light pillars rising sequentially from pentagram vertices
    for (let k = 0; k < 5; k++) {
      const [vx, vy] = pts[k];
      const wave = (u * 2 + k * 0.2) % 1;
      const active = Math.sin(wave * Math.PI);
      const h = 18 + active * 56;
      const st = Math.ceil(h * 0.55);
      for (let j = 0; j <= st; j++) {
        const v = j / Math.max(1, st);
        const pw = (3.8 + active * 1.9) * (1 - v * 0.65);
        splat(vx, vy - v * h, Math.max(0.9, pw), (0.62 + 0.50 * active) * (1 - v * 0.42), 1);
      }
      splat(vx, vy, 4.4 + active * 2.0, 1.15, 1);
    }

    for (let y = MIN; y <= MAX; y++) {
      const ro = y * S;
      for (let x = MIN; x <= MAX; x++) {
        const i = ro + x;
        const v = val[i];
        if (v < 0.11) continue;
        const b = B4[((y & 3) << 2) | (x & 3)] / 16;
        if (v < 0.19 && b > (v - 0.10) * 10.0) continue;
        const dv = clamp((v - 0.11) / 0.89 + (b - 0.5) * 0.085, 0, 1);
        const r = isVio[i] ? VIO : CRIM;
        buf[i] = r[clamp(Math.floor(dv * (r.length - 0.001)), 0, r.length - 1)];
      }
    }

    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const ro = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = ro + x;
        if (buf[i]) continue;
        const u1 = buf[i - S], d1 = buf[i + S], l1 = buf[i - 1], r1 = buf[i + 1];
        if (!u1 && !d1 && !l1 && !r1) continue;
        out[i] = (u1 || l1) ? OUT_D : OUT_L;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return summoncircle_hi;
}
]);
