window.pixelBatch("3531-hi",[
function(){
const blue_grotto_cavern_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 89;
  const waterRamp = makeRamp(['#0a377a', '#0f65bd', '#1a9ef0', '#4fd0fc', '#a8f2ff', '#ebfdff'], 28);
  const rockRamp = makeRamp(['#0d1221', '#171f36', '#263352', '#3c547a', '#6492b5'], 16);
  const cOut = hex('#0b101f'), cHi = hex('#5287ad'), cLo = hex('#0e4da3');
  const cCaustic = hex('#96ecff'), cCaustic2 = hex('#42c4f5');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const rockMask = new Uint8Array(S * S);
  const rockVal = new Float32Array(S * S);
  const rimDist = new Float32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const jag = Math.sin(x * 0.19) * 3.1 + Math.cos(x * 0.37) * 1.4;
      const open = Math.hypot((x - 82) / 46, (y - (88 + jag)) / 43.5);
      const isRock = open > 1.0 && !(y > 90 && x > 31 && x < 133);
      if (isRock) {
        rockMask[i] = 1;
        rimDist[i] = open;
        const crag = sn(x * 0.14, y * 0.16);
        rockVal[i] = clamp(0.14 + crag * 0.35 + (y < 42 ? -0.08 : 0.08), 0, 1);
      }
    }
  }

  // Stalactite teeth hanging from upper cavern arch
  const stal = [[53, 44, 12], [70, 40, 9], [95, 41, 10], [111, 45, 13]];
  for (const [sx, sy, len] of stal) {
    for (let dy = 0; dy <= len; dy++) {
      const hw = Math.max(0, Math.round((1 - dy / len) * 3.2));
      for (let dx = -hw; dx <= hw; dx++) {
        const px = sx + dx, py = sy + dy;
        const i = py * S + px;
        if (!innerMask[i]) continue;
        rockMask[i] = 1;
        rimDist[i] = 1.05;
        rockVal[i] = dx > 0 ? 0.52 : 0.18;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        if (rockMask[i]) {
          // Cavern walls with dancing cyan caustic reflection web on ceiling & sides
          let col = rockRamp[Math.round(rockVal[i] * 11)];
          if (rimDist[i] < 1.24 && y < 86) {
            const c1 = Math.sin(x * 0.19 + ph) + Math.cos(y * 0.22 - ph * 1.5);
            const c2 = Math.sin((x + y) * 0.14 - ph);
            const net = c1 * 0.65 + c2 * 0.35;
            const fade = clamp(1 - (rimDist[i] - 1.0) / 0.24, 0, 1);
            if (net > 0.72) col = mixPack(col, cCaustic, fade * (0.6 + glow * 0.3));
            else if (net > 0.32) col = mixPack(col, cCaustic2, fade * 0.52);
            else if (rimDist[i] < 1.04) col = mixPack(col, rockRamp[15], 0.6);
          }
          u32[i] = col;
          continue;
        }
        if (y <= HZ) {
          // Luminous grotto cave opening glowing radiant cyan to bright ice-white
          const d = Math.hypot((x - 82) / 28, (y - 88) / 31);
          const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
          const v = clamp(1 - d * 0.78 + (y > 76 ? 0.24 : 0) + glow * 0.05 + bm * 0.035, 0, 1);
          u32[i] = waterRamp[Math.round(v * 27)];
        } else {
          // Glowing underwater-lit emerald-azure cavern floor water
          const v = (y - HZ) / (Y1 - HZ);
          const d = Math.abs(x - 82) / (33 + v * 36);
          const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
          const w1 = Math.sin(x * 0.16 + ph * 2) * Math.cos(y * 0.32 - ph * 2);
          const w2 = Math.sin(y * 0.55 - ph * 3 - x * 0.09);
          let wv = clamp(0.95 - d * 0.78 + (1 - v) * 0.18 + bm * 0.04, 0, 1);
          let col = waterRamp[Math.round(wv * 27)];
          if (v > 0.14 && w1 * 0.7 + w2 * 0.3 > 0.45 && d < 0.85) {
            col = mixPack(col, waterRamp[27], 0.68);
          }
          u32[i] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_grotto_cavern_hi;
},
function(){
const arctic_midnight_sun_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 88;
  const skyRamp = makeRamp(['#233966', '#4d6594', '#9a92a8', '#e3bf9d', '#fff3c4'], 36);
  const seaRamp = makeRamp(['#0c335c', '#154d7d', '#236e9e'], 16);
  const cOut = hex('#1a2233'), cHi = hex('#fff5c4'), cLo = hex('#0e3d6b');
  const cSun = hex('#fff9d6'), cGold = hex('#ffdd88'), cGoldLo = hex('#e8b25d');
  const cIceTop = hex('#f7fcff'), cIceEdge = hex('#c0d9ed'), cIceDark = hex('#7ba5c9');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        const dSun = Math.hypot(x - 82, y - 75);
        const glow = Math.max(0, 1 - dSun / 44);
        let col = skyRamp[Math.round(clamp(v * 0.88 + glow * glow * 0.35 + bm * 0.032, 0, 1) * 35)];
        if (dSun <= 13.6) col = cSun;
        else if (dSun <= 16.5 && bm > -0.15) col = mixPack(col, cSun, 0.55);
        skyBuf[i] = col;
      }
    }
  }

  const floes = [
    [35, 106, 17.5, 5.2, 0.0],
    [120, 102, 20.0, 5.8, 1.5],
    [60, 124, 22.0, 6.8, 3.1],
    [111, 129, 15.5, 4.8, 4.4]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.fill(0);

    for (let y = Y0; y <= HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Polar sea with shimmering golden midnight sun reflection path
    for (let y = HZ + 1; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const bmRow = (y & 3) << 2;
      const sway = Math.sin(y * 0.48 - ph * 2) * 3.2;
      const hw = 5.0 + v * 10.5;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const w = Math.sin(y * 0.72 - ph * 3 + x * 0.08);
        let col = seaRamp[Math.round(clamp((1 - v) * 0.9 + (w > 0.5 ? 0.14 : 0) + bm * 0.04, 0, 1) * 15)];
        const dSun = Math.abs(x - (82 + sway));
        if (dSun < hw && w > -0.22) {
          col = dSun < hw * 0.5 ? cGold : cGoldLo;
        }
        u32[i] = col;
      }
    }

    // Gently bobbing layered Arctic ice floes with crisp rims & water reflection shadows
    for (const [fx, fy, rx, ry, off] of floes) {
      const by = fy + Math.sin(ph + off) * 2.4;
      const x0 = Math.max(X0 + 1, Math.floor(fx - rx));
      const x1 = Math.min(X1 - 1, Math.ceil(fx + rx));
      const y0 = Math.max(HZ + 1, Math.floor(by - ry - 1));
      const y1 = Math.min(Y1 - 1, Math.ceil(by + ry + 3));
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (!innerMask[i]) continue;
          const dSub = Math.hypot((px - fx) / (rx + 0.5), (py - (by + 2.8)) / (ry + 0.4));
          const dIce = Math.hypot((px - fx) / rx, (py - by) / ry);
          const dTop = Math.hypot((px - fx) / (rx - 2.0), (py - (by - 1.1)) / Math.max(1.5, ry - 1.5));
          if (dTop <= 1) u32[i] = cIceTop;
          else if (dIce <= 1) u32[i] = py > by + 0.8 ? cIceEdge : cIceTop;
          else if (dSub <= 1 && py > by + 1) u32[i] = cIceDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arctic_midnight_sun_hi;
},
function(){
const mediterranean_cliffs_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 87;
  const skyRamp = makeRamp(['#1c63c9', '#5aaaf5', '#aadfff', '#dcf4ff'], 32);
  const seaRamp = makeRamp(['#093578', '#1254ad', '#1f7ad1', '#3899e0'], 20);
  const chalkRamp = makeRamp(['#aca499', '#ccc4ba', '#e8e2d8', '#f7f4ed', '#ffffff'], 16);
  const grassRamp = makeRamp(['#1f6127', '#358534', '#5cb044', '#82cc58'], 10);
  const cOut = hex('#182738'), cHi = hex('#ffffff'), cLo = hex('#0b3e8c');
  const cFoam = hex('#ffffff'), cBird = hex('#ffffff'), cBirdSh = hex('#cfe8fa');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      } else {
        const v = (y - HZ) / (Y1 - HZ);
        staticBuf[i] = seaRamp[Math.round(clamp((1 - v) * 0.85 + bm * 0.04, 0, 1) * 19)];
      }
    }
  }

  // Sheer chalk limestone cliff headland on left capped with lush Mediterranean turf
  for (let y = 44; y <= 122; y++) {
    const edge = Math.round(72 + Math.sin(y * 0.115) * 5.2 + Math.max(0, y - 92) * 0.62);
    for (let x = X0; x <= edge; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const turfBottom = 57 + Math.sin(x * 0.11) * 3.0 + sn(x * 0.25, 3) * 2.5;
      if (y < turfBottom) {
        const f = clamp((turfBottom - y) / 13, 0, 1);
        staticBuf[i] = grassRamp[Math.round(clamp(0.2 + f * 0.72 + (sn(x * 0.2, y * 0.25) - 0.5) * 0.25, 0, 1) * 9)];
      } else {
        const dist = edge - x;
        const stria = Math.sin(x * 0.22 + y * 0.055 + sn(x * 0.08, y * 0.12) * 1.6);
        const hBand = Math.sin(y * 0.34) * 0.12;
        let cv = 0.45 + stria * 0.24 + hBand;
        if (dist < 6) cv = 0.94 - dist * 0.03;
        else if (y < turfBottom + 5) cv -= 0.22; // turf overhang shadow
        staticBuf[i] = chalkRamp[Math.round(clamp(cv + bm * 0.04, 0, 1) * 15)];
      }
    }
  }

  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const i = y * S + x;
    if (innerMask[i]) u32[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const surf = Math.sin(ph * 2) * 4.5;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Subtle sunlit Mediterranean sea glints
    for (let y = HZ + 4; y <= Y1 - 4; y += 6) {
      for (let x = 90; x < X1 - 6; x++) {
        const w = Math.sin(x * 0.12 - ph * 2 + y * 0.6);
        if (w > 0.85) plot(x, y, mixPack(staticBuf[y * S + x], skyRamp[28], 0.55));
      }
    }

    // Animated frothy white surf breaking against base of chalk cliff
    for (let x = 35; x <= 98; x++) {
      if (x > 89 + surf) continue;
      const wy = Math.round(122 + Math.sin(x * 0.17 + ph) * 2.1);
      plot(x, wy, cFoam);
      plot(x, wy + 1, cFoam);
      if ((x & 1) === 0 || Math.sin(x * 0.4 + ph * 2) > 0.2) {
        plot(x, wy + 2, mixPack(staticBuf[(wy + 2) * S + x], cFoam, 0.72));
      }
    }

    // Two gliding white seabirds sweeping cleanly across blue sky
    for (let k = 0; k < 2; k++) {
      const bx = 92 + ((t + k * 24) % 48);
      const by = 41 + k * 14 + Math.sin(ph * 2 + k * 1.4) * 2.8;
      const flap = Math.sin(ph * 4 + k * 1.9) * 1.8;
      plot(bx, by, cBird);
      plot(bx - 1, by - flap * 0.5, cBird);
      plot(bx - 3, by - 1 - flap, cBird);
      plot(bx - 5, by - flap * 0.8, cBirdSh);
      plot(bx + 1, by - flap * 0.5, cBird);
      plot(bx + 3, by - 1 - flap, cBird);
      plot(bx + 5, by - flap * 0.8, cBirdSh);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mediterranean_cliffs_hi;
},
function(){
const iceberg_starry_sea_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 97;
  const skyRamp = makeRamp(['#0c1638', '#172a5e', '#26427d', '#33538f'], 32);
  const iceRamp = makeRamp(['#2b4f78', '#5283b0', '#89b9de', '#c7e8ff', '#f2fbff', '#ffffff'], 20);
  const cOut = hex('#0b1021'), cHi = hex('#c7e8ff'), cLo = hex('#0e203d');
  const cSea = hex('#0d1e3b'), cSeaLite = hex('#1f3b61'), cRefl = hex('#8ec0e6'), cReflHi = hex('#d5f0ff');
  const cStar = hex('#e8f2ff'), cStarDim = hex('#7d9ad1');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const iceMask = new Uint8Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.035, 0, 1) * 31)];
      }
    }
  }

  // Faceted crystalline towering iceberg silhouette
  for (let y = 44; y <= HZ; y++) {
    const f = y - 44;
    const halfL = Math.round(f * 0.72 + Math.sin(y * 0.25) * 2.8);
    const halfR = Math.round(f * 0.86 + Math.cos(y * 0.22) * 1.8);
    const ridge = 75 + Math.sin(y * 0.14) * 4.5;
    for (let x = 78 - halfL; x <= 78 + halfR; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      iceMask[i] = 1;
      const n = sn(x * 0.16, y * 0.16);
      let iv;
      if (x < ridge) {
        iv = x <= 78 - halfL + 2 || y < 56 ? 0.98 : 0.78 + (n - 0.5) * 0.16;
      } else if (x < ridge + 10) {
        iv = 0.52 + (n - 0.5) * 0.2;
      } else {
        iv = 0.18 + (n - 0.5) * 0.18;
      }
      skyBuf[i] = iceRamp[Math.round(clamp(iv, 0, 1) * 19)];
    }
  }

  const stars = [];
  for (let i = 0; i < 66; i++) {
    const sx = X0 + 4 + Math.floor(h2(i * 3, 4) * (X1 - X0 - 8));
    const sy = Y0 + 4 + Math.floor(h2(i * 7, 15) * 58);
    if (innerMask[sy * S + sx] && !iceMask[sy * S + sx]) stars.push([sx, sy, i % 9 === 0 ? 1 : 0, (i * 5) % 10]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.fill(0);

    for (let y = Y0; y <= HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    const ts = Math.floor(t / 6);
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, big, p] = stars[s];
      const on = (ts + p) % 5 === 0;
      const i = sy * S + sx;
      u32[i] = on ? cStar : cStarDim;
      if (big && on) {
        if (innerMask[i - 1] && !iceMask[i - 1]) u32[i - 1] = cStarDim;
        if (innerMask[i + 1] && !iceMask[i + 1]) u32[i + 1] = cStarDim;
        if (innerMask[i - S] && !iceMask[i - S]) u32[i - S] = cStarDim;
        if (innerMask[i + S] && !iceMask[i + S]) u32[i + S] = cStarDim;
      }
    }

    // Dark polar sea with delicate tapering shimmer reflection of the iceberg
    for (let y = HZ + 1; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const width = (1 - v) * 34 + 6;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const w = Math.sin(x * 0.16 + ph + y * 0.72);
        let col = cSea;
        if (Math.abs(x - 80) < width && (y & 1) === 0 && w > 0.18) {
          col = w > 0.65 ? cReflHi : cRefl;
        } else if ((y % 4 === 0) && w > 0.78) {
          col = cSeaLite;
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceberg_starry_sea_hi;
},
function(){
const misty_harbor_dawn_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 93;
  const skyRamp = makeRamp(['#5d6e87', '#869ab3', '#bcccd9', '#f0e2d6'], 32);
  const seaRamp = makeRamp(['#25374d', '#3e5773', '#5f7e9c'], 16);
  const cOut = hex('#1e2430'), cHi = hex('#f0e2d6'), cLo = hex('#2a3d54');
  const cSil = hex('#243040'), cSilMid = hex('#3c4d63'), cBeacon = hex('#fff5b8'), cBeaconSoft = hex('#f7e8a1');
  const cGlint = hex('#a8bfcf');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);

  function rect(x, y, w, h, c) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        const i = py * S + px;
        if (px > X0 && px < X1 && py > Y0 && py < Y1 && innerMask[i]) staticBuf[i] = c;
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const f = s / Math.max(1, steps);
      const px = Math.round(x0 + (x1 - x0) * f), py = Math.round(y0 + (y1 - y0) * f);
      const i = py * S + px;
      if (px > X0 && px < X1 && py > Y0 && py < Y1 && innerMask[i]) staticBuf[i] = c;
    }
  }

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Stone breakwater pier & tapered harbor lighthouse silhouette
  rect(X0 + 1, 88, 56, 7, cSilMid);
  rect(X0 + 1, 93, 56, 2, cSil);
  for (let y = 57; y <= 88; y++) {
    const hw = Math.round(3.6 + ((y - 57) / 31) * 2.2);
    rect(42 - hw, y, hw * 2, 1, cSil);
    staticBuf[y * S + (42 - hw)] = cSilMid;
  }
  rect(36, 52, 12, 5, cSil);
  rect(38, 49, 8, 3, cSil);

  // Three distant docked sailboat silhouettes with tall masts & stays
  for (const [mx, mh] of [[84, 36], [107, 42], [128, 34]]) {
    line(mx, 92, mx, 92 - mh, cSil);
    line(mx, 92 - mh, mx + 1, 92, cSil);
    line(mx, 92 - mh + 4, mx + 12, 89, cSilMid);
    line(mx, 92 - mh + 6, mx - 10, 89, cSilMid);
    rect(mx - 10, 89, 21, 5, cSil);
    rect(mx - 11, 88, 3, 2, cSil);
    rect(mx + 9, 87, 3, 3, cSil);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const on = (t % 24) < 11;
    u32.fill(0);

    for (let y = Y0; y <= HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Regularly pulsing lighthouse beacon & soft sweeping fog beam
    if (on) {
      const beamFade = Math.sin((((t % 24) + 1.5) / 13) * Math.PI);
      const lx = 42, ly = 54;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 6) {
            const i = (ly + dy) * S + (lx + dx);
            u32[i] = d < 2.6 ? cBeacon : mixPack(u32[i], cBeaconSoft, (1 - d / 6) * 0.72 * beamFade);
          }
        }
      }
      // Soft diagonal sweeping beacon cone cutting across harbor dawn mist
      for (let dx = 5; dx <= 52; dx++) {
        const coneH = 2.0 + dx * 0.14;
        const cy = ly - dx * 0.11;
        for (let dy = -Math.ceil(coneH); dy <= Math.ceil(coneH); dy++) {
          const py = Math.round(cy + dy);
          const i = py * S + (lx + dx);
          if (innerMask[i]) {
            const a = (1 - dx / 54) * (1 - Math.abs(dy) / coneH) * 0.45 * beamFade;
            if (a > 0.04) u32[i] = mixPack(u32[i], cBeacon, a);
          }
        }
      }
    } else {
      u32[54 * S + 42] = skyRamp[28];
    }

    // Quiet rippling harbor water with beacon reflection shimmer
    for (let y = HZ + 1; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const rip = Math.sin(y * 0.72 + ph * 2);
        const brk = Math.cos(x * 0.11 + y * 0.45 + ph);
        let col = seaRamp[Math.round(clamp((1 - v) * 0.9 + bm * 0.04, 0, 1) * 15)];
        if (on && Math.abs(x - 42) < 4.5 + v * 3 && rip > 0.05) {
          col = mixPack(col, cBeacon, 0.85);
        } else if (rip > 0.52 && brk > 0.25 && (y & 1) === 0) {
          col = mixPack(col, cGlint, 0.58);
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_harbor_dawn_hi;
},
function(){
const sunlit_coral_shallows_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11;
  const seaRamp = makeRamp(['#9df5e2', '#47cfb8', '#1c8c90', '#0e4f5f'], 36);
  const bedRamp = makeRamp(['#182d36', '#243e47', '#325259'], 8);
  const cOut = hex('#0b2429'), cHi = hex('#e6fff9'), cLo = hex('#0e5463');
  const cSurf = hex('#e8fff9'), cRay = hex('#ebfffb'), cBub = hex('#f5ffff'), cBubRim = hex('#9ef7e3');
  const cPink = hex('#e05c70'), cPinkHi = hex('#ff99a8'), cOrg = hex('#f7944d'), cOrgHi = hex('#ffc98a'), cYel = hex('#f7d65e'), cYelHi = hex('#fff2a6');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const waterBuf = new Uint32Array(S * S);
  const coralBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const v = (y - Y0) / (Y1 - Y0);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      waterBuf[i] = seaRamp[Math.round(clamp(v * 0.96 + bm * 0.035, 0, 1) * 35)];
    }
  }

  // Sculpted seabed reef bed
  for (let x = X0; x <= X1; x++) {
    const floor = Math.round(126 + Math.sin(x * 0.072) * 5.2 + Math.cos(x * 0.16) * 2.1);
    for (let y = floor; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      coralBuf[i] = y < floor + 3 ? bedRamp[7] : y < floor + 7 ? bedRamp[3] : bedRamp[0];
    }
  }

  function branch(x0, y0, x1, y1, r, cMain, cHiL) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const f = s / Math.max(1, steps);
      const px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix > X0 && ix < X1 && iy > Y0 && iy < Y1) {
            const i = iy * S + ix;
            if (innerMask[i]) coralBuf[i] = dx < 0 || dy < 0 ? cHiL : cMain;
          }
        }
      }
    }
  }
  function drawCoral(cx, by, h, cM, cH) {
    branch(cx, by, cx, by - h, 1.8, cM, cH);
    branch(cx, by - h * 0.42, cx - 7, by - h * 0.78, 1.3, cM, cH);
    branch(cx - 7, by - h * 0.78, cx - 10, by - h * 0.96, 1.0, cM, cH);
    branch(cx, by - h * 0.56, cx + 8, by - h * 0.95, 1.3, cM, cH);
    branch(cx + 8, by - h * 0.95, cx + 11, by - h * 1.05, 0.9, cM, cH);
  }
  drawCoral(40, 128, 22, cPink, cPinkHi);
  drawCoral(67, 130, 17, cYel, cYelHi);
  drawCoral(101, 126, 24, cOrg, cOrgHi);
  drawCoral(125, 128, 19, cPink, cPinkHi);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const rs = Math.sin(ph) * 6.0;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = waterBuf[i];
        // Wavy glowing overhead sunlit surface ceiling
        const sy = 29 + Math.sin(x * 0.11 + ph) * 3.1 + Math.cos(x * 0.21 - ph) * 1.1;
        if (y <= sy) {
          col = y >= sy - 1.5 ? cSurf : mixPack(cSurf, seaRamp[0], 0.35);
        } else if (y <= 129) {
          // Soft diagonal shimmering underwater light curtains (god rays)
          const u = x - (y - 29) * 0.35 - rs;
          const bm = B4[bmRow | (x & 3)] / 16;
          let ray = 0;
          if (u > 38 && u < 54) ray = Math.max(ray, 1 - Math.abs(u - 46) / 8);
          if (u > 77 && u < 91) ray = Math.max(ray, 1 - Math.abs(u - 84) / 7);
          if (u > 110 && u < 121) ray = Math.max(ray, (1 - Math.abs(u - 115.5) / 5.5) * 0.8);
          if (ray > 0.08) {
            const fade = clamp(1 - (y - 29) / 102, 0.18, 1);
            const str = ray * fade * 0.56;
            if (str > 0.12 || bm < str * 3.5) col = mixPack(col, cRay, str);
          }
        }
        if (coralBuf[i]) col = coralBuf[i];
        u32[i] = col;
      }
    }

    // Rising delicate silver-aqua air bubbles
    for (let k = 0; k < 10; k++) {
      const prog = ((t + k * 4.8) % 48) / 47;
      const bx = Math.round(33 + k * 10 + Math.sin(prog * Math.PI * 3 + k) * 4.2);
      const by = Math.round(122 - prog * 86);
      const i = by * S + bx;
      if (innerMask[i] && by > 31) {
        if (k % 3 === 0) {
          u32[i] = cBub;
          if (innerMask[i + 1]) u32[i + 1] = cBubRim;
          if (innerMask[i + S]) u32[i + S] = cBubRim;
          if (innerMask[i + S + 1]) u32[i + S + 1] = cBub;
        } else {
          u32[i] = cBub;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunlit_coral_shallows_hi;
},
function(){
const himalayan_snow_peaks_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11;
  const skyRamp = makeRamp(['#0f388f', '#2464bf', '#6eb0f0', '#b8defc'], 36);
  const shRamp = makeRamp(['#233c69', '#3d5e91', '#6789ba', '#98b8de'], 16);
  const litRamp = makeRamp(['#cfe2f7', '#e6f2ff', '#ffffff'], 10);
  const cOut = hex('#142038'), cHi = hex('#ffffff'), cLo = hex('#2d4978');
  const cWhite = hex('#ffffff'), cPlume = hex('#d9edff');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const v = clamp((y - Y0) / 86, 0, 1);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 35)];
    }
  }

  // Razor-sharp Himalayan massif: sunlit snow face vs ice-blue shadow face with wind-carved flutes
  const peaks = [[44, 65, 38], [124, 63, 36], [84, 42, 49]];
  for (const [px, py, hw] of peaks) {
    for (let y = py; y < Y1; y++) {
      const f = (y - py) / (Y1 - py);
      const span = Math.round(f * hw * 1.45);
      const ridge = px + Math.sin(y * 0.14) * 2.8 + Math.cos(y * 0.31) * 1.0;
      for (let x = px - span; x <= px + span; x++) {
        if (x <= X0 || x >= X1) continue;
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const n = sn(x * 0.14 + py, y * 0.14 + px);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        if (x < ridge) {
          const rockStreak = Math.sin((x - px) * 0.25 + (y - py) * 0.18) > 0.68 && (y - py) > 12;
          const lv = rockStreak ? 0.25 : 0.72 + (1 - f) * 0.24 + (n - 0.5) * 0.16;
          staticBuf[i] = litRamp[Math.round(clamp(lv + bm * 0.05, 0, 1) * 9)];
        } else {
          const dxR = x - ridge;
          const sv = dxR < 5.5 ? 0.92 - dxR * 0.06 : 0.18 + (n - 0.45) * 0.42 + (1 - f) * 0.12;
          staticBuf[i] = shRamp[Math.round(clamp(sv + bm * 0.05, 0, 1) * 15)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Continuous spindrift snow plume streaming off central summit ridge!
    for (let dx = 1; dx <= 46; dx++) {
      const f = dx / 46;
      const py = 42 + Math.sin(dx * 0.16 - ph * 2) * (1.8 + f * 2.2) + dx * 0.09;
      const thick = Math.max(0.8, (1 - f * 0.75) * 3.4);
      const wave = ((dx - t * 1.6) % 10 + 10) % 10;
      for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
        const iy = Math.round(py + dy);
        const ix = 84 + dx;
        if (ix >= X1 || iy <= Y0 || iy >= Y1) continue;
        const i = iy * S + ix;
        if (!innerMask[i]) continue;
        const a = (1 - Math.abs(dy) / (thick + 0.5)) * (1 - f * 0.65) * (wave < 7.5 ? 0.92 : 0.45);
        if (a > 0.12) u32[i] = mixPack(u32[i], dx < 20 ? cWhite : cPlume, a);
      }
    }

    // Twinkling crystalline ice-wall specular star glint
    const gp = t % 12;
    if (gp < 5) {
      const gi = 68 * S + 69;
      const r = gp < 3 ? 3 : 2;
      u32[gi] = cWhite;
      for (let d = 1; d <= r; d++) {
        const c = d === 1 ? cWhite : cPlume;
        u32[gi - d] = c; u32[gi + d] = c;
        u32[gi - d * S] = c; u32[gi + d * S] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return himalayan_snow_peaks_hi;
},
function(){
const mars_red_horizon_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 87;
  const skyRamp = makeRamp(['#5b3b3d', '#9c5a4a', '#d88e6a', '#f2b891'], 32);
  const sandRamp = makeRamp(['#401611', '#6e261b', '#a84228', '#d46738', '#ed8b4e'], 20);
  const cOut = hex('#241414'), cHi = hex('#f2b38c'), cLo = hex('#4f1d17');
  const cSunBlue = hex('#b8dcff'), cSunCore = hex('#ffffff'), cDust = hex('#f5b890');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Distant flat-topped Martian mesas flanking horizon
  for (let x = X0; x <= X1; x++) {
    const mesaL = x > 22 && x < 54 ? 11 - Math.abs(x - 38) * 0.25 : 0;
    const mesaR = x > 108 && x < 141 ? 13 - Math.abs(x - 124) * 0.22 : 0;
    const h = Math.round(Math.min(11, Math.max(mesaL, mesaR)));
    for (let y = HZ - h; y <= HZ + 14; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      if (y === HZ - h && h > 0) staticBuf[i] = sandRamp[18];
      else {
        const strata = Math.sin(y * 0.55) * 0.08;
        staticBuf[i] = sandRamp[Math.round(clamp(0.32 + strata, 0, 1) * 19)];
      }
    }
  }

  // Rolling rusty iron-oxide plains with subtle dune contours & pebbles
  for (let y = 98; y <= Y1; y++) {
    const v = (y - 98) / (Y1 - 98);
    for (let x = X0; x <= X1; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const dune = Math.sin(x * 0.062 + y * 0.16) * 0.18 + (sn(x * 0.12, y * 0.18) - 0.5) * 0.18;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let sv = clamp(0.86 - v * 0.72 + dune + bm * 0.04, 0, 1);
      if (h2(x * 3, y * 5) > 0.965) sv -= 0.22;
      staticBuf[i] = sandRamp[Math.round(clamp(sv, 0, 1) * 19)];
    }
  }

  // Sculpted foreground Martian basalt-oxide boulders
  const rocks = [[38, 120, 13.5, 7.2], [122, 127, 15.5, 8.5], [71, 132, 7.0, 3.8]];
  for (const [rx, ry, rw, rh] of rocks) {
    for (let dy = -Math.ceil(rh); dy <= Math.ceil(rh); dy++) {
      for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
        const e = (dx * dx) / (rw * rw) + (dy * dy) / (rh * rh);
        const n = sn((rx + dx) * 0.2, (ry + dy) * 0.22);
        if (e > 0.8 + n * 0.35) continue;
        const i = (ry + dy) * S + (rx + dx);
        if (!innerMask[i]) continue;
        const lit = clamp(0.55 - (dy / rh) * 0.42 - Math.abs(dx / rw) * 0.18 + (n - 0.5) * 0.28, 0, 1);
        staticBuf[i] = sandRamp[Math.round(lit * 14)];
      }
    }
  }

  const dust = [];
  for (let i = 0; i < 34; i++) {
    dust.push([Math.floor(h2(i * 3, 4) * 140), 86 + (i % 13), 1 + (i % 2)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const haloR = 11.2 + Math.sin(ph) * 1.4;
    const off = (t / N) * 140;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Iconic small Martian pale-blue setting sun & softly pulsing halo
    const sx = 82, sy = 75;
    for (let dy = -Math.ceil(haloR + 6); dy <= Math.ceil(haloR + 6); dy++) {
      for (let dx = -Math.ceil(haloR + 6); dx <= Math.ceil(haloR + 6); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > haloR + 6) continue;
        const i = (sy + dy) * S + (sx + dx);
        if (!innerMask[i]) continue;
        if (d <= 5.8) u32[i] = cSunCore;
        else if (d <= haloR) u32[i] = mixPack(u32[i], cSunBlue, clamp(1 - (d - 5.8) / (haloR - 5.8) * 0.45, 0.25, 0.9));
        else u32[i] = mixPack(u32[i], cSunBlue, clamp((1 - (d - haloR) / 6) * 0.28, 0, 0.28));
      }
    }

    // Thin fine red Martian dust ribbons drifting right along horizon
    for (let k = 0; k < dust.length; k++) {
      const [bx, dy, len] = dust[k];
      const dx = X0 + 1 + ((bx + Math.round(off)) % 138);
      for (let s = 0; s < len + 3; s++) {
        const px = dx + s;
        if (px < X1) {
          const i = dy * S + px;
          if (innerMask[i]) u32[i] = mixPack(u32[i], cDust, s === 0 ? 0.5 : 0.78);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mars_red_horizon_hi;
},
function(){
const alien_ring_horizon_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11;
  const skyRamp = makeRamp(['#090b1b', '#101430', '#1b2147'], 24);
  const planetRamp = makeRamp(['#13304d', '#245d87', '#4296bf', '#7ad0ed', '#d4f6ff'], 24);
  const groundRamp = makeRamp(['#1b1229', '#312147', '#4e3569', '#7d5b9e'], 12);
  const cOut = hex('#110c1c'), cHi = hex('#84d6f0'), cLo = hex('#261b38');
  const cStar = hex('#ffffff'), cStarDim = hex('#8499c7'), cRingLo = hex('#4b9ab8'), cRingHi = hex('#d9f7ff'), cRingGlow = hex('#ffffff');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const planetMask = new Uint8Array(S * S);
  const groundMask = new Uint8Array(S * S);

  const PX = 82, PY = 64, PR = 26.5;

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const v = clamp((y - Y0) / 92, 0, 1);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.035, 0, 1) * 23)];

      // Huge banded cyan-ice gas giant sphere
      const dx = x - PX, dy = y - PY;
      const d2 = dx * dx + dy * dy;
      if (d2 <= PR * PR) {
        planetMask[i] = 1;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / (PR * PR)));
        const rotY = dx * 0.42 + dy * 0.9;
        const band = Math.sin(rotY * 0.25 + sn(dx * 0.08, dy * 0.1) * 0.8) * 0.11;
        const lit = clamp((-dx * 0.62 - dy * 0.52) / PR * 0.62 + nz * 0.38 + band + 0.12, 0, 1);
        staticBuf[i] = planetRamp[Math.round(clamp(lit + bm * 0.03, 0, 1) * 23)];
      }
    }
  }

  // Craggy dark purple alien satellite horizon
  for (let x = X0; x <= X1; x++) {
    const h = Math.round(108 + Math.sin(x * 0.072) * 5.6 + Math.cos(x * 0.18) * 3.0);
    for (let y = h; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      groundMask[i] = 1;
      const d = y - h;
      const n = sn(x * 0.15, y * 0.2);
      const gv = d <= 1 ? 0.95 : d < 9 ? 0.52 + (n - 0.5) * 0.22 : 0.18 + (n - 0.5) * 0.18;
      staticBuf[i] = groundRamp[Math.round(clamp(gv, 0, 1) * 11)];
    }
  }

  const stars = [];
  for (let i = 0; i < 62; i++) {
    const sx = X0 + 4 + Math.floor(h2(i * 3, 7) * (X1 - X0 - 8));
    const sy = Y0 + 4 + Math.floor(h2(i * 5, 19) * 76);
    if (innerMask[sy * S + sx] && !planetMask[sy * S + sx] && !groundMask[sy * S + sx]) {
      stars.push([sx, sy, (i * 3) % 10]);
    }
  }

  // Ring geometry precomputed (fast pixel lookup)
  const ringPts = [];
  for (let y = 26; y <= 104; y++) {
    for (let x = 16; x <= 148; x++) {
      const i = y * S + x;
      if (!innerMask[i] || groundMask[i]) continue;
      const dx = x - PX, dy = y - PY;
      const rx = dx * 0.9 - dy * 0.43;
      const ry = (dx * 0.43 + dy * 0.9) * 3.05;
      const d = Math.hypot(rx, ry);
      if (d >= 35 && d <= 58 && Math.abs(d - 45.5) > 2.2) {
        const front = ry >= 0;
        if (!front && planetMask[i]) continue;
        ringPts.push([i, d, Math.atan2(ry, rx)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const glintPos = (t / N) * Math.PI * 2;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Gently twinkling stars
    const ts = Math.floor(t / 6);
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, p] = stars[s];
      u32[sy * S + sx] = (ts + p) % 5 === 0 ? cStar : cStarDim;
    }

    // Tilted ice-cyan planetary ring with smooth traveling specular glint sweep
    for (let k = 0; k < ringPts.length; k++) {
      const [i, d, ang] = ringPts[k];
      const lit = Math.cos(ang - glintPos);
      const base = d > 48 ? cRingHi : d > 42 ? cRingLo : mixPack(cRingLo, cRingHi, 0.45);
      u32[i] = lit > 0.72 ? mixPack(base, cRingGlow, (lit - 0.72) / 0.28) : base;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alien_ring_horizon_hi;
},
function(){
const neon_rain_alley_bg_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixPack(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      out[i] = pack(
        Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t),
        Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t),
        Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t)
      );
    }
    return out;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 104;
  const skyRamp = makeRamp(['#121024', '#1d1a38', '#2a244d'], 24);
  const cOut = hex('#0d0b18'), cHi = hex('#36e3ff'), cLo = hex('#ff4fa3');
  const cBldDark = hex('#121024'), cBldMid = hex('#1f1c38'), cBldRim = hex('#3a3461');
  const cPink = hex('#ff4fa3'), cPinkCore = hex('#ffcce6');
  const cCyan = hex('#36e3ff'), cCyanCore = hex('#d4faff');
  const cWet = hex('#1c2238'), cRain = hex('#a8c4e0');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);

  function rect(x, y, w, h, c) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        const i = py * S + px;
        if (px > X0 && px < X1 && py > Y0 && py < Y1 && innerMask[i]) staticBuf[i] = c;
      }
    }
  }

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      if (y <= HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.04, 0, 1) * 23)];
      }
    }
  }

  // Towering cyberpunk canyon walls framing narrow rain-slick alley
  rect(X0 + 1, Y0 + 1, 38, 82, cBldDark);
  rect(48, Y0 + 1, 2, 82, cBldRim);
  rect(114, Y0 + 1, 38, 82, cBldDark);
  rect(113, Y0 + 1, 2, 82, cBldRim);
  // Mid-depth skyline towers
  rect(50, 38, 21, 66, cBldMid);
  rect(91, 34, 22, 70, cBldMid);
  // Tiny subtle dark apartment sill lines on tower facades (no text!)
  for (let y = 32; y < 98; y += 9) {
    rect(18, y, 4, 2, cBldRim);
    rect(140, y, 4, 2, cBldRim);
    if (y > 42) { rect(54, y, 3, 2, cBldDark); rect(105, y, 3, 2, cBldDark); }
  }

  const signs = [
    [22, 36, 11, 29, cPink, cPinkCore, 1],
    [38, 60, 7, 24, cCyan, cCyanCore, 0],
    [117, 31, 11, 33, cCyan, cCyanCore, 0],
    [131, 62, 9, 24, cPink, cPinkCore, 0],
    [54, 53, 9, 18, cPink, cPinkCore, 0],
    [99, 49, 9, 20, cCyan, cCyanCore, 0]
  ];

  // Precompute soft neon atmospheric bloom directly onto tower walls
  for (const [sx, sy, sw, sh, cOutS] of signs) {
    for (let y = Math.max(Y0 + 1, sy - 10); y <= Math.min(HZ, sy + sh + 10); y++) {
      for (let x = Math.max(X0 + 1, sx - 10); x <= Math.min(X1 - 1, sx + sw + 10); x++) {
        const dx = x < sx ? sx - x : x >= sx + sw ? x - (sx + sw - 1) : 0;
        const dy = y < sy ? sy - y : y >= sy + sh ? y - (sy + sh - 1) : 0;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 10) {
          const i = y * S + x;
          if (innerMask[i]) staticBuf[i] = mixPack(staticBuf[i], cOutS, (1 - d / 10) * 0.28);
        }
      }
    }
  }

  const W = X1 - X0 - 2, H = Y1 - Y0 - 2;
  const drops = [];
  for (let i = 0; i < 62; i++) {
    drops.push([Math.floor(h2(i * 3, 6) * W), Math.floor(h2(i * 7, 12) * H)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const blink = (t % 24) < 18;
    u32.fill(0);

    for (let y = Y0; y <= HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Crisp glowing neon signage panels (abstract horizontal light bars, no text!)
    for (const [sx, sy, sw, sh, cRim, cCore, flickers] of signs) {
      const lit = !flickers || blink;
      for (let y = sy; y < sy + sh; y++) {
        for (let x = sx; x < sx + sw; x++) {
          const i = y * S + x;
          if (!innerMask[i]) continue;
          const border = x === sx || x === sx + sw - 1 || y === sy || y === sy + sh - 1;
          const innerBar = lit && (y - sy) % 5 >= 2 && x > sx + 1 && x < sx + sw - 2;
          u32[i] = border ? cRim : innerBar ? cCore : mixPack(cRim, cCore, lit ? 0.35 : 0.08);
        }
      }
    }

    // Wet rain-slicked alley street shimmering with pink & cyan reflections
    for (let y = HZ + 1; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const rip = Math.sin(y * 0.85 + ph * 2 + x * 0.11);
        const rip2 = Math.cos(y * 0.48 - ph + x * 0.08);
        let col = cWet;
        if (x >= 22 && x <= 46 && rip > -0.1) {
          col = mixPack(col, x < 35 ? cPink : cCyan, clamp((rip + 0.1) * (1 - v * 0.35), 0.15, 0.88));
        } else if (x >= 115 && x <= 141 && rip > -0.15) {
          col = mixPack(col, x < 129 ? cCyan : cPink, clamp((rip + 0.15) * (1 - v * 0.35), 0.15, 0.88));
        } else if (x >= 53 && x <= 108 && rip * 0.7 + rip2 * 0.3 > 0.25) {
          col = mixPack(col, x < 82 ? cPink : cCyan, 0.72);
        }
        u32[i] = col;
      }
    }

    // Crisp slanted falling rain streaks catching neon bounce
    for (let k = 0; k < drops.length; k++) {
      const [bx, by] = drops[k];
      const rx = X0 + 1 + ((bx - t * 3 + W * 8) % W);
      const ry = Y0 + 1 + ((by + t * 6) % H);
      for (let s = 0; s < 7; s++) {
        const px = rx - (s >> 1), py = ry + s;
        if (px <= X0 || px >= X1 || py <= Y0 || py >= Y1) continue;
        const i = py * S + px;
        if (innerMask[i]) u32[i] = mixPack(u32[i], cRain, 0.65);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_rain_alley_bg_hi;
}
]);
