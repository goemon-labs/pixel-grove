window.pixelBatch("2691-hi",[
function(){
const starry_night_sky_hi = (() => {
  // 満天の星空 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const SKY_T = hex("#0e1234"), SKY_M = hex("#20184e"), SKY_B = hex("#42246c");
  const MW_A = hex("#524a92"), MW_B = hex("#8a80c6"), MW_C = hex("#d0ccf6");
  const STAR_W = hex("#ffffff"), STAR_B = hex("#b0e0ff"), STAR_Y = hex("#fff0b2");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const base = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dit = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dit, 0, 1);
      let c = vt < 0.5 ? mix(SKY_T, SKY_M, vt / 0.5) : mix(SKY_M, SKY_B, (vt - 0.5) / 0.5);

      // Luminous diagonal Milky Way dust ribbon sweeping mid-canvas
      const mwDist = Math.abs((x - 16) * 0.72 + (y - 143) * 0.68 - 44 + Math.sin(x * 0.055) * 9.0);
      if (mwDist < 34) {
        const n = snoise(x * 0.085, y * 0.085) * 0.65 + snoise(x * 0.20, y * 0.20) * 0.35;
        const density = clamp((1 - mwDist / 34) * (0.58 + n * 0.78), 0, 1);
        const dt = BAYER[y & 3][x & 3] / 16;
        if (density > 0.78 && hash2(x, y) > 0.90) c = MW_C;
        else if (density > 0.54 && (density - 0.22) > dt * 0.72) c = mix(c, MW_B, 0.74);
        else if (density > 0.22 && density > dt * 0.85) c = mix(c, MW_A, 0.58);
      }
      base[y * S + x] = c;
    }
  }

  const tinyStars = [];
  for (let i = 0; i < 86; i++) {
    tinyStars.push([x0 + 4 + ((i * 37 + 11) % 120), y0 + 4 + ((i * 29 + 7) % 120), i % 16, i % 3]);
  }
  const bigStars = [[36, 38, 0], [108, 52, 10], [56, 98, 20], [122, 110, 30], [76, 32, 40], [92, 122, 15]];

  function plot(x, y, c) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    for (let i = 0; i < tinyStars.length; i++) {
      const [sx, sy, del, kind] = tinyStars[i];
      const ph = (t + del * 3) % 24;
      const col = kind === 0 ? STAR_W : kind === 1 ? STAR_B : STAR_Y;
      plot(sx, sy, ph < 4 ? MW_A : ph > 18 ? STAR_W : col);
    }

    for (let i = 0; i < bigStars.length; i++) {
      const [bx, by, del] = bigStars[i];
      const ph = (t + del) % 24;
      plot(bx, by, STAR_W);
      if (ph < 15) {
        plot(bx - 1, by, STAR_B); plot(bx + 1, by, STAR_B); plot(bx, by - 1, STAR_B); plot(bx, by + 1, STAR_B);
        plot(bx - 2, by, STAR_B); plot(bx + 2, by, STAR_B); plot(bx, by - 2, STAR_B); plot(bx, by + 2, STAR_B);
      }
      if (ph >= 4 && ph < 11) {
        plot(bx - 3, by, MW_C); plot(bx + 3, by, MW_C); plot(bx, by - 3, MW_C); plot(bx, by + 3, MW_C);
        plot(bx - 4, by, MW_A); plot(bx + 4, by, MW_A); plot(bx, by - 4, MW_A); plot(bx, by + 4, MW_A);
      }
    }

    // Crisp shooting star streaking top-right -> bottom-left (visible at frame 0!)
    const mt = (t + 12) % N;
    if (mt < 22) {
      const p = mt / 22;
      const hx = 138 - p * 106;
      const hy = 24 + p * 76;
      for (let i = 0; i <= 34; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.84);
        if (i <= 5) plot(tx, ty, STAR_W);
        else if (i <= 16) plot(tx, ty, STAR_B);
        else if (i <= 28 && (i & 1) === 0) plot(tx, ty, MW_C);
        else if ((i & 3) === 0) plot(tx, ty, MW_A);
      }
      const ihx = Math.round(hx), ihy = Math.round(hy);
      plot(ihx, ihy, STAR_W); plot(ihx - 1, ihy, STAR_W); plot(ihx, ihy + 1, STAR_B); plot(ihx, ihy - 1, STAR_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_night_sky_hi;
},
function(){
const sunset_sky_hi = (() => {
  // 茜色の夕焼け空 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const TOP = hex("#202e6c"), UMID = hex("#6c306c"), CRIMSON = hex("#cc3a48"), ORANGE = hex("#f68634"), GOLD = hex("#ffe076");
  const CL_D = hex("#3a1d39"), CL_M = hex("#6d2b46"), CL_L = hex("#a43e52"), CL_RIM = hex("#f99a58"), STAR = hex("#e0e4ff");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const baseSky = new Uint32Array(S * S);
  const hzIdx = [], hzWeight = [];

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dit = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dit, 0, 1);
      let c;
      if (vt < 0.28) c = mix(TOP, UMID, vt / 0.28);
      else if (vt < 0.56) c = mix(UMID, CRIMSON, (vt - 0.28) / 0.28);
      else if (vt < 0.82) c = mix(CRIMSON, ORANGE, (vt - 0.56) / 0.26);
      else c = mix(ORANGE, GOLD, (vt - 0.82) / 0.18 * 0.65);
      const i = y * S + x;
      baseSky[i] = c;
      if (v > 0.64) {
        const dSun = Math.hypot((x - 79.5) / 62, (y - 143) / 38);
        if (dSun < 1.0) { hzIdx.push(i); hzWeight.push(1 - dSun); }
      }
    }
  }

  // Sculpted wispy horizontal sunset cloud layers with rounded puffs & tapered tails
  const WRAP = 192;
  function makeCloud(puffs, rimLit) {
    let minX = 999, minY = 999, maxX = -999, maxY = -999;
    for (const [cx, cy, rx, ry] of puffs) {
      minX = Math.min(minX, Math.floor(cx - rx - 2)); maxX = Math.max(maxX, Math.ceil(cx + rx + 2));
      minY = Math.min(minY, Math.floor(cy - ry - 2)); maxY = Math.max(maxY, Math.ceil(cy + ry + 2));
    }
    const flatBot = maxY - 2;
    const w = maxX - minX + 1, h = flatBot - minY + 1;
    const cols = new Uint32Array(w * h);
    for (let y = minY; y <= flatBot; y++) {
      for (let x = minX; x <= maxX; x++) {
        let best = 99;
        for (const [cx, cy, rx, ry] of puffs) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d < best) best = d;
        }
        if (best > 1.0) continue;
        const dt = BAYER[(y - minY) & 3][(x - minX) & 3] / 16;
        if (best > 0.80 && dt > (1 - best) * 4.5) continue;
        const v = (y - minY) / Math.max(1, h - 1);
        let c = CL_M;
        if (rimLit && y >= flatBot - 1) c = CL_RIM;
        else if (rimLit && v > 0.72 && dt < 0.7) c = CL_L;
        else if (v < 0.34 - (dt - 0.5) * 0.25) c = CL_D;
        cols[(y - minY) * w + (x - minX)] = c;
      }
    }
    return { w, h, cols };
  }

  const bands = [
    [16, 42, 1, makeCloud([[14, 7, 14, 4], [29, 5, 13, 5], [44, 7, 15, 4], [58, 8, 10, 3]], false)],
    [88, 57, 1, makeCloud([[12, 7, 12, 4], [26, 4, 14, 6], [42, 6, 13, 4], [54, 8, 11, 3]], true)],
    [40, 79, 2, makeCloud([[16, 8, 16, 4], [34, 5, 15, 6], [52, 6, 14, 5], [68, 8, 15, 4]], true)],
    [116, 98, 1, makeCloud([[12, 6, 12, 3], [27, 4, 13, 5], [43, 6, 14, 3]], true)],
    [8, 112, 2, makeCloud([[15, 6, 15, 3], [32, 4, 14, 4], [48, 6, 14, 3]], true)]
  ];

  function blitWrap(b, ox, oy) {
    const raw = ((ox % WRAP) + WRAP) % WRAP;
    for (const sh of [-WRAP, 0, WRAP]) {
      const sx = Math.round(raw + sh);
      if (sx + b.w < x0 || sx > x1) continue;
      for (let dy = 0; dy < b.h; dy++) {
        const y = oy + dy;
        if (y < y0 || y > y1) continue;
        for (let dx = 0; dx < b.w; dx++) {
          const c = b.cols[dy * b.w + dx];
          if (!c) continue;
          const x = sx + dx;
          if (x >= x0 && x <= x1) data[y * S + x] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    data.set(baseSky);

    for (let k = 0; k < hzIdx.length; k++) {
      const i = hzIdx[k];
      data[i] = mix(data[i], GOLD, hzWeight[k] * (0.28 + glow * 0.36));
    }
    if (t % 24 < 18) { data[28 * S + 42] = STAR; data[28 * S + 43] = STAR; }
    if ((t + 12) % 24 < 18) { data[34 * S + 116] = STAR; data[35 * S + 116] = STAR; }

    for (const [bx, by, spd, b] of bands) {
      blitWrap(b, bx + (t * spd * WRAP) / N, by);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunset_sky_hi;
},
function(){
const full_moon_night_hi = (() => {
  // 満月の夜空 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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

  const SKY_D = hex("#0e1636"), SKY_M = hex("#182452");
  const HALO_1 = hex("#2c427a"), HALO_2 = hex("#5470a8");
  const MOON_S = hex("#c8d0e0"), MOON_M = hex("#f2f0d6"), MOON_W = hex("#fffef2");
  const CL_D = hex("#2d3a5c"), CL_M = hex("#4c5f88"), CL_L = hex("#7a90bc");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const cx = 79.5, cy = 76;
  const moonR = 29.0;

  const skyBase = new Uint32Array(S * S);
  const skyR = new Float32Array(S * S);
  const moonBuf = new Uint32Array(S * S);
  const moonMask = new Uint8Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    const sc = mix(SKY_D, SKY_M, v);
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      skyBase[i] = sc;
      const r = Math.hypot(x - cx, y - cy);
      skyR[i] = r;
      if (r <= moonR) {
        moonMask[i] = 1;
        const n = snoise(x * 0.12, y * 0.12);
        const c1 = Math.hypot(x - 71, y - 66) < 8.8;
        const c2 = Math.hypot(x - 90, y - 81) < 7.4;
        const c3 = Math.hypot(x - 78, y - 88) < 5.2;
        const c4 = Math.hypot(x - 84, y - 62) < 4.5;
        let col = r < 22.8 ? MOON_W : MOON_M;
        if (c1 || c2 || c3 || c4) col = mix(MOON_S, MOON_M, n * 0.42);
        else if (r > 25 && x > cx) col = mix(MOON_M, MOON_S, 0.35);
        moonBuf[i] = col;
      }
    }
  }

  // Organic multi-lobe wispy night clouds (zero flat box edges!)
  const WRAP = 192;
  function makeWisp(puffs) {
    let minX = 999, minY = 999, maxX = -999, maxY = -999;
    for (const [px, py, rx, ry] of puffs) {
      minX = Math.min(minX, Math.floor(px - rx - 1)); maxX = Math.max(maxX, Math.ceil(px + rx + 1));
      minY = Math.min(minY, Math.floor(py - ry - 1)); maxY = Math.max(maxY, Math.ceil(py + ry + 1));
    }
    const w = maxX - minX + 1, h = maxY - minY + 1;
    const dens = new Float32Array(w * h);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      let best = 99;
      for (const [px, py, rx, ry] of puffs) best = Math.min(best, Math.hypot((x - px) / rx, (y - py) / ry));
      if (best < 1.0) dens[(y - minY) * w + (x - minX)] = 1 - best;
    }
    return { w, h, dens };
  }
  const clouds = [
    [22, 60, makeWisp([[16, 7, 16, 4.5], [32, 4.5, 16, 5.5], [49, 6.5, 17, 4.5], [64, 8, 12, 3]])],
    [106, 82, makeWisp([[14, 8, 14, 4], [32, 5, 18, 6.2], [52, 6.5, 17, 5.2], [69, 8.5, 15, 3.5]])]
  ];

  const stars = [[28, 28], [48, 42], [114, 30], [130, 56], [34, 114], [110, 124], [52, 132], [126, 98], [30, 74]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breathe = Math.sin(ph) * 3.8;
    data.set(skyBase);

    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (moonMask[i]) { data[i] = moonBuf[i]; continue; }
      const r = skyR[i] - breathe;
      const dt = BAYER[y & 3][x & 3] / 16;
      if (r < 42) data[i] = HALO_2;
      else if (r < 54) data[i] = dt < 0.55 ? HALO_2 : HALO_1;
      else if (r < 68) data[i] = dt < (1 - (r - 54) / 14) * 0.72 ? HALO_1 : data[i];
    }

    for (let s = 0; s < stars.length; s++) {
      const [sx, sy] = stars[s];
      data[sy * S + sx] = ((t + s * 7) % 24 < 6) ? HALO_2 : MOON_W;
      if (s < 4) data[sy * S + sx + 1] = HALO_2;
    }

    // Drifting soft feathered clouds passing across the moon
    const s1 = (t / N) * WRAP;
    for (const [bx, by, cl] of clouds) {
      const raw = (bx + s1) % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + sh);
        if (px + cl.w < x0 || px > x1) continue;
        for (let dy = 0; dy < cl.h; dy++) {
          const y = by + dy;
          if (y < y0 || y > y1) continue;
          const byRow = y & 3, rowOff = y * S;
          for (let dx = 0; dx < cl.w; dx++) {
            const d = cl.dens[dy * cl.w + dx];
            if (d <= 0) continue;
            const x = px + dx;
            if (x < x0 || x > x1) continue;
            const dt = BAYER[byRow][x & 3] / 16;
            if (d * 1.45 < dt) continue;
            const nearM = skyR[rowOff + x] < moonR + 6;
            data[rowOff + x] = dy <= 3 ? (nearM ? MOON_S : CL_L) : dy >= cl.h - 3 ? CL_D : CL_M;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return full_moon_night_hi;
},
function(){
const cyber_city_skyline_hi = (() => {
  // サイバー都市の遠景 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_T = hex("#120a2a"), SKY_M = hex("#301652"), SKY_B = hex("#762672");
  const B_FAR = hex("#20163a"), B_NEAR = hex("#100e22"), B_RIM = hex("#4e3076");
  const CYAN = hex("#4ee8fa"), CYAN_D = hex("#206886");
  const PINK = hex("#fa60b8"), PINK_D = hex("#7a2258"), WHITE = hex("#fffcff");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const base = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dt, 0, 1);
      base[y * S + x] = vt < 0.55 ? mix(SKY_T, SKY_M, vt / 0.55) : mix(SKY_M, SKY_B, (vt - 0.55) / 0.45);
    }
  }

  const farTowers = [[20, 39, 62], [46, 68, 45], [76, 95, 56], [102, 124, 38], [126, 141, 69]];
  const nearTowers = [[16, 35, 82], [32, 57, 67], [61, 86, 50], [90, 112, 72], [116, 143, 60]];

  const farPanes = [], nearPanes = [], beacons = [];

  for (const [bx0, bx1, top] of farTowers) {
    for (let y = top; y <= y1; y++) for (let x = bx0; x <= bx1; x++) {
      base[y * S + x] = y === top ? B_RIM : B_FAR;
    }
    for (let y = top + 5; y <= y1 - 3; y += 6) {
      for (let x = bx0 + 3; x <= bx1 - 4; x += 5) {
        farPanes.push([x, y, x * 7 + y * 13]);
      }
    }
  }
  for (let ti = 0; ti < nearTowers.length; ti++) {
    const [bx0, bx1, top] = nearTowers[ti];
    if (ti === 1 || ti === 2 || ti === 4) {
      const ax = (bx0 + bx1) >> 1;
      for (let y = top - 12; y < top; y++) base[y * S + ax] = B_NEAR;
      beacons.push([ax, top - 13, ti]);
    }
    for (let y = top; y <= y1; y++) for (let x = bx0; x <= bx1; x++) {
      let c = B_NEAR;
      if (y === top || x === bx0) c = B_RIM;
      else if (y >= top + 2 && y <= top + 3 && x > bx0 + 1 && x < bx1 - 1) c = (ti & 1) ? PINK : CYAN;
      base[y * S + x] = c;
    }
    for (let y = top + 7; y <= y1 - 4; y += 6) {
      for (let x = bx0 + 3; x <= bx1 - 5; x += 4) {
        nearPanes.push([x, y, x * 11 + y * 17 + ti * 23]);
      }
    }
  }

  function plot(x, y, c) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Distant lit glass panes flickering gently
    const stepF = (t / 6) | 0;
    for (let k = 0; k < farPanes.length; k++) {
      const [px, py, h] = farPanes[k];
      if ((h + stepF) % 5 === 0) continue;
      const c = (h & 1) ? CYAN_D : PINK_D;
      data[py * S + px] = c; data[py * S + px + 1] = c;
      data[(py + 1) * S + px] = c; data[(py + 1) * S + px + 1] = c;
    }

    // Foreground neon tower panes + antenna beacons
    const stepN = (t / 8) | 0;
    for (let k = 0; k < nearPanes.length; k++) {
      const [px, py, h] = nearPanes[k];
      if ((h + stepN) % 4 === 0) continue;
      const bright = (h + t) % 24 < 6;
      const c = (h % 3 === 0) ? (bright ? WHITE : PINK) : (bright ? WHITE : CYAN);
      data[py * S + px] = c; data[py * S + px + 1] = c;
      data[(py + 1) * S + px] = c; data[(py + 1) * S + px + 1] = c;
    }
    for (const [ax, ay, ti] of beacons) {
      const c = ((t + ti * 8) % 16 < 8) ? PINK : CYAN;
      plot(ax, ay, c); plot(ax - 1, ay, c); plot(ax + 1, ay, c); plot(ax, ay - 1, c);
    }

    // Tiny glowing flying vehicle crossing upper purple sky
    const fx = Math.round(x0 + ((t + 10) % N) / N * 136 - 4);
    const fy = 30 + Math.round(Math.sin((t / N) * Math.PI * 2) * 3.0);
    plot(fx, fy, WHITE); plot(fx + 1, fy, WHITE); plot(fx, fy + 1, CYAN);
    plot(fx - 1, fy, CYAN); plot(fx - 2, fy, CYAN); plot(fx - 3, fy, PINK); plot(fx - 4, fy, PINK); plot(fx - 5, fy, PINK_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_city_skyline_hi;
},
function(){
const sea_of_clouds_hi = (() => {
  // 朝焼けの雲海 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_TOP = hex("#3a8ad6"), SKY_MID = hex("#76c0f0"), SKY_HZ = hex("#f8ceba");
  const GOLD = hex("#ffe484");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = clamp((y - y0) / 68, 0, 1);
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dt, 0, 1);
      skyBase[y * S + x] = vt < 0.6 ? mix(SKY_TOP, SKY_MID, vt / 0.6) : mix(SKY_MID, SKY_HZ, (vt - 0.6) / 0.4);
    }
  }

  // Three lush scalloped cumulus cloud-sea ridges moving back -> front
  const layers = [
    [79, 1, 21, hex("#ffe0c6"), hex("#f0b8ba"), hex("#bc98ba")],
    [98, 2, 26, hex("#fff4e8"), hex("#f4c4ca"), hex("#9c84b2")],
    [119, 3, 30, hex("#ffffff"), hex("#e8cce0"), hex("#8072a2")]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const goldX = 24 + ((t + 10) % N) / N * 144 - 16;
    data.set(skyBase);

    for (let li = 0; li < layers.length; li++) {
      const [baseY, spd, puffR, cH, cM, cS] = layers[li];
      const period = puffR * 1.5 * 6;
      const scroll = (t / N) * 128 * spd * (li === 1 ? -1 : 1);
      const bob = Math.sin(ph - li * 1.1) * 2.8;
      const step = puffR * 1.5;

      for (let x = x0; x <= x1; x++) {
        let crestY = baseY + 10;
        for (let k = -2; k <= 8; k++) {
          const pcx = ((k * step + scroll) % period + period) % period - 32;
          const dx = x - pcx;
          if (Math.abs(dx) < puffR) {
            const h = Math.sqrt(puffR * puffR - dx * dx) * 0.56;
            crestY = Math.min(crestY, baseY + bob - h);
          }
        }
        const cyI = Math.round(crestY);
        const litGold = Math.abs(x - goldX) < 17;
        for (let y = Math.max(y0, cyI); y <= y1; y++) {
          const dy = y - cyI;
          const dt = BAYER[y & 3][x & 3] / 16;
          let c;
          if (dy <= 3) c = litGold ? GOLD : cH;
          else if (dy <= 10) c = dy <= 5 && litGold && dt < 0.45 ? GOLD : cM;
          else if (dy <= 14 && dt < (1 - (dy - 10) / 4)) c = cM;
          else c = cS;
          data[y * S + x] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_of_clouds_hi;
},
function(){
const deep_sea_rays_hi = (() => {
  // 深海の光線 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const TOP = hex("#125c98"), MID = hex("#0c3060"), BOT = hex("#08122e");
  const RAY_1 = hex("#2c92c6"), RAY_2 = hex("#62d4ee"), RAY_3 = hex("#b0f4ff"), WHITE = hex("#f2ffff");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const rowBase = new Uint32Array(S);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    rowBase[y] = v < 0.5 ? mix(TOP, MID, v / 0.5) : mix(MID, BOT, (v - 0.5) / 0.5);
  }

  const rays = [[32, 12.5, 0.42, 0], [64, 16.5, 0.36, 1.8], [98, 11.2, 0.40, 3.6]];
  const bubbles = [
    [34, 0, 2], [62, 12, 3], [88, 24, 2], [116, 36, 1],
    [48, 18, 1], [78, 6, 3], [104, 30, 2], [128, 42, 1],
    [26, 28, 1], [94, 15, 1], [54, 40, 2], [122, 8, 2]
  ];

  function plot(x, y, c) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const c0 = rays[0][0] + Math.sin(ph + rays[0][3]) * 5.2;
    const c1 = rays[1][0] + Math.sin(ph + rays[1][3]) * 5.2;
    const c2 = rays[2][0] + Math.sin(ph + rays[2][3]) * 5.2;
    const cs = [c0, c1, c2];

    for (let y = y0; y <= y1; y++) {
      const dy = y - y0;
      const v = dy / 127;
      const fade = 1 - v * 0.72;
      const base = rowBase[y];
      const byRow = y & 3;
      const w0 = rays[0][1] + dy * 0.08, w1 = rays[1][1] + dy * 0.08, w2 = rays[2][1] + dy * 0.08;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        let s = 0;
        const d0 = Math.abs(x - (cs[0] + dy * 0.42)); if (d0 < w0) s = Math.max(s, (1 - d0 / w0) * fade);
        const d1 = Math.abs(x - (cs[1] + dy * 0.36)); if (d1 < w1) s = Math.max(s, (1 - d1 / w1) * fade);
        const d2 = Math.abs(x - (cs[2] + dy * 0.40)); if (d2 < w2) s = Math.max(s, (1 - d2 / w2) * fade);
        let c = base;
        if (s > 0.08) {
          const dt = BAYER[byRow][x & 3] / 16;
          if (s > 0.72) c = dt < 0.6 ? RAY_3 : RAY_2;
          else if (s > 0.46) c = RAY_2;
          else if (s > 0.24) c = dt < 0.55 ? RAY_2 : RAY_1;
          else if (dt < s * 3.8) c = RAY_1;
        }
        if (y <= y0 + 2 && Math.sin(x * 0.14 + ph) > 0.25) c = RAY_3;
        data[rowOff + x] = c;
      }
    }

    // Serene rising bubbles
    for (const [bx0, delay, r] of bubbles) {
      const bt = (t + delay) % N;
      const by = Math.round(140 - (bt / N) * 122);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 3.6);
      if (r >= 3) {
        plot(bx, by, WHITE); plot(bx + 1, by, WHITE); plot(bx + 2, by, RAY_3);
        plot(bx, by + 1, RAY_3); plot(bx + 2, by + 1, RAY_2);
        plot(bx, by + 2, RAY_2); plot(bx + 1, by + 2, RAY_1); plot(bx + 2, by + 2, RAY_1);
      } else if (r === 2) {
        plot(bx, by, WHITE); plot(bx + 1, by, RAY_3);
        plot(bx, by + 1, RAY_2); plot(bx + 1, by + 1, RAY_1);
      } else {
        plot(bx, by, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_sea_rays_hi;
},
function(){
const meteor_shower_sky_hi = (() => {
  // 流星群の夜空 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_T = hex("#080a1c"), SKY_B = hex("#121a3e");
  const ST_DIM = hex("#5c6c98"), ST_W = hex("#ffffff"), TAIL_B = hex("#94daff"), TAIL_D = hex("#4076c2");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const base = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      base[y * S + x] = mix(SKY_T, SKY_B, clamp(v + dt, 0, 1));
    }
  }

  const stars = [];
  for (let i = 0; i < 72; i++) {
    stars.push([x0 + 4 + ((i * 23 + 5) % 120), y0 + 4 + ((i * 31 + 11) % 120), i % 16]);
  }
  const meteors = [[132, 24, 0], [98, 20, 16], [138, 62, 32]];

  function plot(x, y, c) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Quiet distant twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, del] = stars[i];
      const ph = (t + del * 3) % 24;
      plot(sx, sy, ph < 5 ? ST_DIM : ph > 18 ? ST_W : TAIL_B);
    }

    // Three staggered blue-white meteors racing diagonally
    for (const [sx0, sy0, delay] of meteors) {
      const mt = (t + 10 + N - delay) % N;
      if (mt > 20) continue;
      const p = mt / 20;
      const hx = sx0 - p * 100;
      const hy = sy0 + p * 80;
      for (let i = 0; i <= 44; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.93);
        if (i <= 6) {
          plot(tx, ty, ST_W); plot(tx, ty + 1, TAIL_B);
        } else if (i <= 20) {
          plot(tx, ty, TAIL_B);
          if (i < 13 && (i & 1) === 0) plot(tx, ty + 1, TAIL_D);
        } else if (i <= 34) {
          plot(tx, ty, (i & 1) ? TAIL_B : TAIL_D);
        } else if ((i & 1) === 0) {
          plot(tx, ty, TAIL_D);
        }
      }
      const ihx = Math.round(hx), ihy = Math.round(hy);
      for (let j = -2; j <= 2; j++) { plot(ihx + j, ihy, Math.abs(j) <= 1 ? ST_W : TAIL_B); plot(ihx, ihy + j, Math.abs(j) <= 1 ? ST_W : TAIL_B); }
      plot(ihx - 1, ihy - 1, ST_W); plot(ihx + 1, ihy + 1, TAIL_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteor_shower_sky_hi;
},
function(){
const sakura_sky_breeze_hi = (() => {
  // 桜吹雪の春空 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_T = hex("#44a8ec"), SKY_M = hex("#7acefa"), SKY_B = hex("#b8e8ff");
  const CL_HI = hex("#ffffff"), CL_MID = hex("#eaf4ff"), CL_SH = hex("#cfe2f6");
  const PK_D = hex("#d45280"), PK_M = hex("#f892ba"), PK_H = hex("#ffe0ee");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const skyBase = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dt, 0, 1);
      skyBase[y * S + x] = vt < 0.55 ? mix(SKY_T, SKY_M, vt / 0.55) : mix(SKY_M, SKY_B, (vt - 0.55) / 0.45);
    }
  }

  function makeCloud(puffs) {
    let minX = 999, minY = 999, maxX = -999, maxY = -999;
    for (const [cx, cy, rx, ry] of puffs) {
      minX = Math.min(minX, Math.floor(cx - rx - 1)); maxX = Math.max(maxX, Math.ceil(cx + rx + 1));
      minY = Math.min(minY, Math.floor(cy - ry - 1)); maxY = Math.max(maxY, Math.ceil(cy + ry + 1));
    }
    const flatBot = maxY - 2;
    const w = maxX - minX + 1, h = flatBot - minY + 1;
    const cols = new Uint32Array(w * h);
    for (let y = minY; y <= flatBot; y++) for (let x = minX; x <= maxX; x++) {
      let best = 99;
      for (const [cx, cy, rx, ry] of puffs) best = Math.min(best, Math.hypot((x - cx) / rx, (y - cy) / ry));
      if (best > 1.0) continue;
      const vt = (y - minY) / Math.max(1, h - 1);
      const dt = (BAYER[(y - minY) & 3][(x - minX) & 3] / 16 - 0.5) * 0.14;
      cols[(y - minY) * w + (x - minX)] = (vt < 0.36 - dt * 0.4) ? CL_HI : (vt > 0.72 + dt * 0.4) ? CL_SH : CL_MID;
    }
    return { w, h, cols };
  }
  const cloudA = makeCloud([[14, 12, 13, 6], [28, 9, 10, 8], [41, 13, 10, 5]]);
  const cloudB = makeCloud([[16, 15, 16, 7], [34, 10, 14, 9], [52, 13, 11, 7], [63, 17, 10, 5]]);

  const WRAP = 192;
  function blitCloud(cl, ox, oy) {
    const raw = ((ox % WRAP) + WRAP) % WRAP;
    for (const sh of [-WRAP, 0, WRAP]) {
      const sx = Math.round(raw + sh);
      if (sx + cl.w < x0 || sx > x1) continue;
      for (let j = 0; j < cl.h; j++) {
        const y = oy + j;
        if (y < y0 || y > y1) continue;
        for (let i = 0; i < cl.w; i++) {
          const c = cl.cols[j * cl.w + i];
          if (!c) continue;
          const x = sx + i;
          if (x >= x0 && x <= x1) data[y * S + x] = c;
        }
      }
    }
  }

  const petals = [
    [12, 10, 0, 1], [48, 36, 8, 2], [96, 14, 16, 1], [116, 52, 24, 2],
    [34, 72, 32, 1], [82, 66, 40, 2], [110, 92, 12, 1], [62, 104, 20, 1],
    [18, 96, 28, 2], [108, 34, 36, 1], [38, 28, 4, 1], [76, 8, 14, 2],
    [46, 114, 42, 1], [94, 108, 6, 2], [68, 46, 18, 1], [24, 52, 26, 2],
    [88, 88, 34, 1], [122, 24, 2, 1], [54, 80, 10, 1], [102, 74, 30, 2]
  ];

  function plot(x, y, c) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(skyBase);

    const cs = (t / N) * WRAP;
    blitCloud(cloudA, 28 - cs, 34);
    blitCloud(cloudB, 96 - cs, 84);

    // Swirling pink sakura petals drifting continuously top-right -> bottom-left
    const SPAN = 128;
    for (let i = 0; i < petals.length; i++) {
      const [px0, py0, delay, sz] = petals[i];
      const u = ((t + delay) % N) / N;
      const rx = ((px0 - u * SPAN) % SPAN + SPAN) % SPAN;
      const ry = ((py0 + u * SPAN) % SPAN + SPAN) % SPAN;
      const x = Math.round(x0 + rx + Math.sin(ph * 2 + i) * 3.8);
      const y = Math.round(y0 + ry);
      const spin = ((t + i * 3) >> 2) % 3;

      if (sz === 2) {
        if (spin === 0) {
          plot(x, y, PK_H); plot(x + 1, y, PK_H); plot(x + 2, y, PK_M);
          plot(x, y + 1, PK_M); plot(x + 1, y + 1, PK_M); plot(x + 2, y + 1, PK_D);
          plot(x + 1, y + 2, PK_D);
        } else if (spin === 1) {
          plot(x, y, PK_H); plot(x + 1, y, PK_M); plot(x + 2, y, PK_M); plot(x + 3, y, PK_D);
          plot(x + 1, y + 1, PK_M); plot(x + 2, y + 1, PK_D);
        } else {
          plot(x, y, PK_H); plot(x, y + 1, PK_M); plot(x + 1, y + 1, PK_M);
          plot(x, y + 2, PK_D); plot(x + 1, y + 2, PK_D);
        }
      } else {
        plot(x, y, PK_H);
        if (spin === 0) { plot(x + 1, y, PK_M); plot(x + 1, y + 1, PK_D); }
        else if (spin === 1) { plot(x, y + 1, PK_M); plot(x + 1, y + 1, PK_D); }
        else { plot(x + 1, y + 1, PK_M); }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sakura_sky_breeze_hi;
},
function(){
const dawn_ocean_horizon_hi = (() => {
  // 朝焼けの水平線 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_T = hex("#5880bc"), SKY_M = hex("#e49498"), SKY_HZ = hex("#ffe09c");
  const SUN_HI = hex("#fffcdc"), SUN_M = hex("#ffce62");
  const SEA_FAR = hex("#765c86"), SEA_MID = hex("#2a4e80"), SEA_NEAR = hex("#162e56");
  const GOLD = hex("#ffda76"), WHITE = hex("#fffce8");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const hzY = 78, cx = 79.5;
  const base = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let c;
      if (y < hzY) {
        const v = clamp((y - y0) / (hzY - y0) + dt, 0, 1);
        c = v < 0.5 ? mix(SKY_T, SKY_M, v / 0.5) : mix(SKY_M, SKY_HZ, (v - 0.5) / 0.5);
        const r = Math.hypot(x - cx, y - hzY);
        if (r < 22.5) c = r < 14.5 ? SUN_HI : SUN_M;
        else if (r < 34) {
          const halo = Math.pow(1 - (r - 22.5) / 11.5, 1.5) * 0.52;
          c = mix(c, SKY_HZ, halo);
        }
      } else if (y === hzY) {
        c = Math.abs(x - cx) < 25 ? SUN_HI : SKY_HZ;
      } else {
        const v = clamp((y - hzY) / (y1 - hzY) + dt, 0, 1);
        c = v < 0.35 ? mix(SEA_FAR, SEA_MID, v / 0.35) : mix(SEA_MID, SEA_NEAR, (v - 0.35) / 0.65);
      }
      base[y * S + x] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Calm dawn sea shimmering golden reflection path + twinkling wavelets
    for (let y = hzY + 1; y <= y1; y++) {
      const dy = y - hzY;
      const v = dy / (y1 - hzY);
      const pathW = 11.5 + v * 23.0;
      const wave = Math.sin(dy * 0.34 - ph * 2) * 3.8;
      const byRow = y & 3;
      const rowOff = y * S;
      const band = ((dy + ((t * 3) >> 2)) % 6 < 2);
      for (let x = x0; x <= x1; x++) {
        const dxPath = Math.abs(x - (cx + wave));
        if (dxPath < pathW) {
          const dt = BAYER[byRow][x & 3] / 16;
          if (dxPath < pathW * 0.56) {
            data[rowOff + x] = band ? WHITE : GOLD;
          } else if (dt < (1 - (dxPath / pathW - 0.56) / 0.44) * 0.72 && Math.sin(x * 0.22 + dy * 0.46 + ph) > -0.25) {
            data[rowOff + x] = GOLD;
          }
        } else if (dy % 3 === 0) {
          const spark = Math.sin(x * 0.28 + y * 0.54 + ph) * Math.cos(x * 0.14 - ph);
          if (spark > 0.88) {
            data[rowOff + x] = WHITE;
            if (x < x1) data[rowOff + x + 1] = GOLD;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dawn_ocean_horizon_hi;
},
function(){
const misty_forest_depth_hi = (() => {
  // 霧の森の奥行き 12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_T = hex("#84a2b8"), SKY_B = hex("#c0d4e0");
  const MIST_1 = hex("#d4e2ec"), MIST_W = hex("#f4f8fc");
  const L0 = hex("#6c8a98"), L1 = hex("#40666a"), L2 = hex("#204842"), L3 = hex("#0e2622");

  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const skyBase = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dt = (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.08;
      skyBase[y * S + x] = mix(SKY_T, SKY_B, clamp(v + dt, 0, 1));
    }
  }

  function makePineMask(trees, baseY) {
    const mask = new Uint8Array(S * S);
    const tips = [];
    for (const [tx, h, w] of trees) {
      for (let dy = 0; dy < h; dy++) {
        const y = baseY - h + dy;
        if (y < y0 || y > y1) continue;
        const tier = ((dy % 11) / 11);
        const hw = Math.round((dy / h) * w * (0.68 + tier * 0.46));
        for (let dx = -hw; dx <= hw; dx++) {
          const x = tx + dx;
          if (x >= x0 && x <= x1) {
            mask[y * S + x] = 1;
            if (dy < 10 && Math.abs(dx) <= 2) tips.push(y * S + x);
          }
        }
      }
      for (let y = Math.max(y0, baseY); y <= y1; y++) {
        for (let dx = -w; dx <= w; dx++) {
          const x = tx + dx;
          if (x >= x0 && x <= x1) mask[y * S + x] = 1;
        }
      }
    }
    const idx = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (mask[y * S + x]) idx.push(y * S + x);
    return { idx, tips };
  }

  const r0 = makePineMask([[28, 42, 12], [52, 52, 14], [78, 46, 13], [104, 56, 15], [130, 40, 12]], 80);
  const r1 = makePineMask([[22, 50, 14], [46, 60, 15], [70, 48, 14], [94, 62, 17], [122, 52, 14], [140, 46, 12]], 101);
  const r2 = makePineMask([[34, 58, 17], [62, 48, 15], [86, 60, 18], [116, 52, 16], [139, 48, 14]], 122);
  const r3 = makePineMask([[22, 50, 17], [50, 44, 17], [100, 48, 20], [132, 54, 17]], 143);

  function drawRow(row, col, pulseCol) {
    const idx = row.idx;
    for (let k = 0; k < idx.length; k++) data[idx[k]] = col;
    if (pulseCol) {
      const tips = row.tips;
      for (let k = 0; k < tips.length; k++) data[tips[k]] = pulseCol;
    }
  }

  function drawMistBand(yMid, h, spd, t) {
    const off = (t / N) * 128 * spd;
    for (let dy = 0; dy < h; dy++) {
      const y = yMid + dy;
      if (y < y0 || y > y1) continue;
      const cw = 1 - Math.abs(dy - (h - 1) * 0.5) / (h * 0.5 + 0.6);
      const rowOff = y * S, byRow = y & 3;
      for (let x = x0; x <= x1; x++) {
        const wave = Math.sin((x - off) * 0.049 + dy * 0.24) * 0.5 + 0.5;
        const density = wave * cw;
        const dt = BAYER[byRow][x & 3] / 16;
        if (density > 0.62 || (density > 0.22 && density > dt * 0.85)) {
          data[rowOff + x] = density > 0.60 ? MIST_W : MIST_1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const farPulse = 0.22 + 0.28 * Math.sin(ph);
    data.set(skyBase);

    drawRow(r0, L0, mix(L0, MIST_W, farPulse));
    drawMistBand(65, 13, 1, t);
    drawRow(r1, L1, mix(L1, MIST_W, farPulse * 0.4));
    drawMistBand(87, 13, 2, t);
    drawRow(r2, L2, 0);
    drawMistBand(109, 11, 1, t);
    drawRow(r3, L3, 0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_forest_depth_hi;
}
]);
