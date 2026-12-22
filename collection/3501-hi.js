window.pixelBatch("3501-hi",[
function(){
const sunset_ocean_bay_hi = (() => {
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
  function makeRamp(hexes, steps) {
    const src = hexes.map(rgb);
    const out = new Uint32Array(steps);
    const m = src.length - 1;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * m;
      const a = Math.min(m - 1, f | 0);
      const t = f - a;
      const r = Math.round(src[a][0] + (src[a + 1][0] - src[a][0]) * t);
      const g = Math.round(src[a][1] + (src[a + 1][1] - src[a][1]) * t);
      const b = Math.round(src[a][2] + (src[a + 1][2] - src[a][2]) * t);
      out[i] = pack(r, g, b);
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 84;
  const SUNX = 82, SUNY = 75;
  const skyRamp = makeRamp(['#2a1638', '#4d1f44', '#7e2849', '#b83a3e', '#e35e37', '#f6933a', '#ffc856', '#ffe994', '#fff9dd'], 48);
  const seaRamp = makeRamp(['#3e1938', '#562141', '#782b45', '#a53a43', '#d0543f', '#f1883c', '#ffc153', '#ffe88e', '#fff8d4'], 36);
  const rockRamp = makeRamp(['#1a1020', '#26172d', '#3a2039', '#532a42', '#753949', '#a6534b'], 12);
  const cloudWarm = makeRamp(['#8f2f42', '#c84b3c', '#ee7d38', '#ffbb52', '#ffe58c'], 16);
  const cOut = hex('#1d1125'), cHi = hex('#88414e'), cLo = hex('#24152b'), cFar = hex('#462640'), cFarRim = hex('#6e364a');

  // Precompute card mask, border, static sky, distant headlands, and rock capes
  const staticBuf = new Uint32Array(S * S);
  const innerMask = new Uint8Array(S * S);
  const rockMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const sparklePts = [];

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      const in2 = rrectIn(x, y, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, RAD - 2);
      if (!in1) { borderBuf[i] = cOut; continue; }
      if (!in2) {
        if (y === Y0 + 1 || x === X0 + 1 || (y < Y0 + 12 && x < X0 + 12)) borderBuf[i] = cHi;
        else if (y === Y1 - 1 || x === X1 - 1 || (y > Y1 - 12 && x > X1 - 12)) borderBuf[i] = cLo;
      }
      innerMask[i] = 1;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (y < HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const dx = x - SUNX, dy = y - SUNY;
        const d = Math.hypot(dx, dy);
        const glow = Math.max(0, 1 - d / 56);
        let sv = clamp(Math.pow(v, 1.05) * 0.84 + glow * glow * 0.34 + bm * 0.035, 0, 1);
        staticBuf[i] = skyRamp[Math.round(sv * 47)];
      }
    }
  }

  // Distant layered headlands along horizon
  for (let x = X0 + 1; x < X1; x++) {
    const n1 = Math.sin(x * 0.068) * 5.2 + Math.cos(x * 0.14) * 3.1 + Math.sin(x * 0.29) * 1.4;
    const hL = x < 62 ? clamp((62 - x) * 0.18 + n1 + 3, 0, 11) : 0;
    const hR = x > 102 ? clamp((x - 102) * 0.19 + n1 + 2.5, 0, 10) : 0;
    const h = Math.round(Math.max(hL, hR));
    if (h > 0) {
      for (let y = HZ - h; y < HZ; y++) {
        const i = y * S + x;
        if (!innerMask[i]) continue;
        staticBuf[i] = y === HZ - h ? cFarRim : cFar;
      }
    }
  }

  // Precompute rock cape edges & faceted basalt shading
  const leftEdge = new Int16Array(S);
  const rightEdge = new Int16Array(S);
  for (let y = 66; y <= Y1; y++) {
    const drop = Math.max(0, y - 74);
    const topL = y < 83 ? (83 - y) * 3.1 : 0;
    leftEdge[y] = Math.round(31 + drop * 0.56 + Math.sin(y * 0.17) * 4.4 + Math.cos(y * 0.41) * 1.9 - topL);
    const topR = y < 89 ? (89 - y) * 2.9 : 0;
    rightEdge[y] = Math.round(133 - drop * 0.54 - Math.cos(y * 0.19) * 4.1 - Math.sin(y * 0.37) * 1.8 + topR);
  }

  for (let y = 66; y <= Y1; y++) {
    for (let x = X0 + 1; x < X1; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (x <= leftEdge[y]) {
        const dist = leftEdge[y] - x;
        const ledge = sn(x * 0.14, y * 0.22);
        const crag = sn(x * 0.35 + 7, y * 0.28);
        const rim = Math.max(0, 1 - dist / 14);
        const sunFace = clamp(0.85 - (y - 68) / 86, 0.1, 1);
        let rv = 0.08 + rim * rim * 0.72 * sunFace + (ledge - 0.5) * 0.28 + (crag > 0.78 ? 0.1 : 0);
        if (dist <= 1 && y < 126) rv = Math.max(rv, 0.88 - (y - 68) * 0.005);
        else if (dist <= 3 && y < 118) rv = Math.max(rv, 0.62);
        rv = clamp(rv + bm * 0.06, 0, 1);
        staticBuf[i] = rockRamp[Math.round(rv * 11)];
        rockMask[i] = 1;
      } else if (x >= rightEdge[y]) {
        const dist = x - rightEdge[y];
        const ledge = sn(x * 0.15 + 31, y * 0.23);
        const crag = sn(x * 0.33 - 12, y * 0.27);
        const rim = Math.max(0, 1 - dist / 14);
        const sunFace = clamp(0.85 - (y - 72) / 84, 0.1, 1);
        let rv = 0.08 + rim * rim * 0.72 * sunFace + (ledge - 0.5) * 0.28 + (crag > 0.78 ? 0.1 : 0);
        if (dist <= 1 && y < 128) rv = Math.max(rv, 0.86 - (y - 72) * 0.005);
        else if (dist <= 3 && y < 120) rv = Math.max(rv, 0.60);
        rv = clamp(rv + bm * 0.06, 0, 1);
        staticBuf[i] = rockRamp[Math.round(rv * 11)];
        rockMask[i] = 1;
      }
    }
  }

  // Tiny cliff scrub tufts on cape tops
  for (let s = 0; s < 14; s++) {
    const isL = s < 7;
    const x = isL ? (X0 + 3 + s * 3) : (X1 - 3 - (s - 7) * 3);
    for (let y = 68; y < 95; y++) {
      if (rockMask[y * S + x]) {
        const h = 2 + Math.floor(h2(s, 3) * 3);
        for (let k = 1; k <= h; k++) {
          const i = (y - k) * S + x;
          if (innerMask[i] && !rockMask[i]) staticBuf[i] = k === 1 ? rockRamp[2] : rockRamp[0];
        }
        break;
      }
    }
  }

  // Distant sea sparkle coordinates
  for (let y = HZ + 1; y <= HZ + 20; y++) {
    for (let x = X0 + 6; x <= X1 - 6; x++) {
      if (!rockMask[y * S + x] && h2(x * 3, y * 7) > 0.962) {
        sparklePts.push([x, y, (x + y * 3) & 15]);
      }
    }
  }

  const cloudNoise = new Float32Array((X1 - X0 + 1) * (HZ - Y0));
  for (let y = Y0; y < HZ; y++) {
    for (let x = X0; x <= X1; x++) {
      cloudNoise[(y - Y0) * (X1 - X0 + 1) + (x - X0)] = sn(x * 0.065, y * 0.24) * 0.65 + sn(x * 0.14 + 11, y * 0.42) * 0.35;
    }
  }
  const cw = X1 - X0 + 1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const drift = Math.sin(ph) * 2.6;
    const drift2 = Math.cos(ph) * 1.8;
    u32.fill(0);

    // Copy precomputed sky & far headlands
    for (let y = Y0; y < HZ; y++) {
      const row = y * S;
      const cRow = (y - Y0) * cw;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = staticBuf[i];
        // Skip clouds on distant headlands
        if (col !== cFar && col !== cFarRim) {
          const sx = x - X0;
          const n = cloudNoise[cRow + sx];
          const w1 = Math.sin((x + drift) * 0.062 + y * 0.29) * Math.cos((x - drift2) * 0.028 - y * 0.12);
          const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
          // Upper crimson/orange cloud ribbons
          if (y >= 32 && y <= 46) {
            const band = 1 - Math.abs(y - 39) / 7;
            const d = n * 0.65 + w1 * 0.45 + band * 0.35 - 0.85;
            if (d > 0) {
              const lit = clamp((y - 34) / 11 * 0.72 + d * 0.65 + bm * 0.08, 0, 1);
              col = cloudWarm[Math.round(lit * 10)];
            }
          }
          // Mid golden-amber streak clouds
          if (y >= 49 && y <= 63) {
            const band = 1 - Math.abs(y - 56) / 7;
            const d = n * 0.6 + Math.sin((x + drift * 0.7) * 0.055 + 0.8) * 0.4 + band * 0.36 - 0.82;
            if (d > 0) {
              const nearSun = Math.max(0, 1 - Math.abs(x - SUNX) / 52);
              const lit = clamp(0.28 + (y - 50) / 13 * 0.55 + nearSun * 0.32 + bm * 0.08, 0, 1);
              col = cloudWarm[Math.round(lit * 15)];
            }
          }
          // Low horizon wispy clouds catching bright gold
          if (y >= 67 && y <= 76) {
            const band = 1 - Math.abs(y - 71.5) / 4.5;
            const d = Math.sin((x + drift2 * 0.9) * 0.052 + 1.4) * 0.5 + n * 0.5 + band * 0.35 - 0.8;
            if (d > 0) {
              const nearSun = Math.max(0, 1 - Math.abs(x - SUNX) / 60);
              const lit = clamp(0.5 + nearSun * 0.45 + (y - 67) * 0.04 + bm * 0.06, 0, 1);
              col = cloudWarm[Math.round(lit * 15)];
            }
          }
          // Solar disc with multi-band luminous halo
          const dx = x - SUNX, dy = y - SUNY;
          const dist = Math.hypot(dx, dy);
          if (dist <= 13.6) col = skyRamp[47];
          else if (dist <= 16.5 + Math.sin(ph) * 0.4) col = bm > -0.15 ? skyRamp[44] : skyRamp[42];
          else if (dist <= 20.5 && bm > 0.08) col = skyRamp[40];
        }
        u32[i] = col;
      }
    }

    // Sea surface with perspective waves & shimmering sun reflection road
    for (let y = HZ; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const pv = Math.pow(v, 0.72);
      const baseV = (1 - pv) * 0.52 + 0.04;
      const halfW = 8.5 + v * 25.0;
      const sway = Math.sin(y * 0.28 - ph * 2) * (2.2 + v * 3.8);
      const bmRow = (y & 3) << 2;
      const waveFreq = 0.62 - v * 0.28;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        if (rockMask[i]) { u32[i] = staticBuf[i]; continue; }
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const w1 = Math.sin(y * waveFreq - ph * 2 + x * (0.09 - v * 0.03) + Math.sin(x * 0.05) * 1.4);
        const w2 = Math.sin(y * (waveFreq * 1.9) + ph - x * 0.13);
        const crest = w1 * 0.68 + w2 * 0.32;
        const distSun = Math.abs(x - (SUNX + sway)) / halfW;
        let sv = baseV + (crest > 0.45 ? 0.13 * (1 - v * 0.5) : crest < -0.55 ? -0.10 : 0) + bm * 0.045;
        // Ambient sky reflection tint near horizon
        const horizGlow = Math.max(0, 1 - v * 2.4) * 0.16;
        sv += horizGlow;
        // Shimmering sun reflection road
        if (distSun < 1.35) {
          const band = Math.sin(y * (0.68 - v * 0.22) - ph * 3 + x * 0.09 + Math.sin(y * 0.18) * 1.2);
          const band2 = Math.cos(y * 0.36 + ph * 2 - x * 0.07);
          const gate = band * 0.7 + band2 * 0.3;
          if (distSun < 0.32 && gate > -0.45) sv = y < HZ + 14 ? 1.0 : 0.94 + bm * 0.04;
          else if (distSun < 0.62 && gate > -0.08) sv = Math.max(sv, 0.80 + (1 - distSun) * 0.14);
          else if (distSun < 0.92 && gate > 0.22) sv = Math.max(sv, 0.66);
          else if (distSun < 1.25 && gate > 0.50) sv = Math.max(sv, 0.50);
        }
        // Dark swell troughs next to wave ridges for crisp ocean depth
        if (distSun > 0.45 && crest < -0.68 && v > 0.2) sv -= 0.08;
        u32[i] = seaRamp[Math.round(clamp(sv, 0, 1) * 35)];
      }
    }

    // Distant alternating horizon sea sparkles
    const st = (t >> 2);
    for (let k = 0; k < sparklePts.length; k++) {
      const sp = sparklePts[k];
      const phase = (sp[2] + st) & 7;
      if (phase === 0 || phase === 1) {
        const i = sp[1] * S + sp[0];
        u32[i] = phase === 0 ? seaRamp[35] : seaRamp[30];
        if (phase === 0 && !rockMask[i + 1] && sp[0] < X1 - 3) u32[i + 1] = seaRamp[28];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunset_ocean_bay_hi;
},
function(){
const aurora_snow_ridge_hi = (() => {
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
  const skyRamp = makeRamp(['#090e20', '#0e1733', '#15254a', '#1e355c', '#244266'], 32);
  const aurBack = makeRamp(['#1d635d', '#28a879', '#56e29c', '#694394', '#a763cc', '#d48de6'], 24);
  const aurFront = makeRamp(['#19494c', '#22876d', '#31c98a', '#7cf2ad', '#d0ffe5', '#eafff3'], 24);
  const farSnow = makeRamp(['#1b2842', '#263a59', '#395a73', '#5c9193', '#8fd1bc', '#d9f8ee'], 16);
  const nearSnow = makeRamp(['#0f1426', '#161f38', '#223352', '#396272', '#6db6a6', '#c8f5e5'], 16);
  const cOut = hex('#101324'), cHi = hex('#4b7589'), cLo = hex('#12182d');
  const cStar = hex('#e4eeff'), cStarDim = hex('#7f98c7'), cStarGlow = hex('#b8d0f8');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const farY = new Int16Array(S);
  const nearY = new Int16Array(S);
  const farPeak = new Float32Array(S);
  const nearSlope = new Float32Array(S);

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
      const dust = sn(x * 0.045, y * 0.055) * 0.14 * (1 - v);
      skyBuf[i] = skyRamp[Math.round(clamp(v * 0.92 + dust + bm * 0.05, 0, 1) * 31)];
    }
  }

  // Stars (fixed positions, twinkle in frame loop)
  const stars = [];
  for (let i = 0; i < 64; i++) {
    const sx = X0 + 5 + Math.floor(h2(i * 3, 11) * (X1 - X0 - 10));
    const sy = Y0 + 4 + Math.floor(h2(i * 5, 29) * 62);
    if (innerMask[sy * S + sx]) {
      stars.push([sx, sy, i % 11 === 0 ? 1 : 0, (i * 7) % 16]);
    }
  }

  // Mountain silhouettes: distant alpine ridge & crisp foreground peaks
  for (let x = X0; x <= X1; x++) {
    const u = (x - X0) / (X1 - X0);
    const p1 = Math.max(0, 24 - Math.abs(u - 0.35) * 96);
    const p2 = Math.max(0, 19 - Math.abs(u - 0.66) * 86);
    const p3 = Math.max(0, 11 - Math.abs(u - 0.16) * 65);
    const ridgeJ = Math.sin(x * 0.19) * 1.6 + Math.cos(x * 0.43) * 0.8;
    farY[x] = Math.round(98 - Math.max(p1, p2, p3) + ridgeJ);
    farPeak[x] = (Math.abs(u - 0.35) < 0.18 && u < 0.35) || (Math.abs(u - 0.66) < 0.16 && u < 0.66) ? 1 : 0;

    const qL = Math.max(0, 32 - Math.abs(x - 36) * 0.86);
    const qR = Math.max(0, 28 - Math.abs(x - 125) * 0.78);
    const qM = Math.max(0, 12 - Math.abs(x - 82) * 0.6);
    const nj = Math.sin(x * 0.21) * 1.4 + Math.sin(x * 0.51) * 0.7;
    nearY[x] = Math.round(121 - Math.max(qL, qR, qM) + nj);
    nearSlope[x] = (x < 36 || (x > 92 && x < 125)) ? 1 : (x > 65 && x < 82 ? 0.55 : 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    u32.fill(0);

    // Copy sky base + border
    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Twinkling stars
    const ts = t >> 2;
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, big, phase] = stars[s];
      const tw = (ts + phase) % 12;
      const i = sy * S + sx;
      u32[i] = tw < 3 ? cStar : tw < 8 ? cStarGlow : cStarDim;
      if (big && tw < 4) {
        if (innerMask[i - 1]) u32[i - 1] = cStarDim;
        if (innerMask[i + 1]) u32[i + 1] = cStarDim;
        if (innerMask[i - S]) u32[i - S] = cStarDim;
        if (innerMask[i + S]) u32[i + S] = cStarDim;
      }
    }

    // Sweeping aurora curtains with vertical glowing pleats
    for (let x = X0 + 1; x < X1; x++) {
      const u = (x - X0) / (X1 - X0);
      const bmCol = x & 3;
      // Back violet-emerald upper curtain
      const base1 = 62 + Math.sin(u * 5.0 - ph) * 10.5 + Math.cos(u * 2.6 + ph) * 5.0;
      const h1 = 26 + Math.sin(u * 4.0 - ph) * 8.0;
      const pleat1 = Math.sin(x * 0.21 - ph * 1.5 + Math.sin(x * 0.06)) * 0.5 + 0.5;
      const sh1 = 0.45 + 0.55 * pleat1;
      for (let dy = 0; dy < h1; dy++) {
        const y = Math.round(base1 - dy);
        if (y <= Y0 || y >= nearY[x]) continue;
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const f = dy / Math.max(1, h1);
        const bm = B4[((y & 3) << 2) | bmCol] / 16;
        // Soft luminous feathering on upper curtain
        const alpha = (1 - Math.pow(f, 1.35)) * sh1;
        if (alpha < 0.08) continue;
        if (alpha < 0.26 && bm > alpha * 3.1) continue;
        const colIdx = f < 0.36 ? Math.round((f / 0.36) * 10) : Math.round(11 + ((f - 0.36) / 0.64) * 12);
        const aCol = aurBack[clamp(colIdx, 0, 23)];
        u32[i] = f < 0.14 ? mixPack(skyBuf[i], aCol, 0.72 + pleat1 * 0.25) : mixPack(skyBuf[i], aCol, clamp(alpha * 1.25, 0, 0.92));
      }

      // Front bright emerald sweeping ribbon
      const base2 = 85 + Math.sin(u * 4.3 + ph + 1.0) * 8.5 + Math.sin(u * 7.8 - ph) * 4.2;
      const h2v = 24 + Math.cos(u * 3.6 + ph) * 6.5;
      const pleat2 = Math.sin(x * 0.24 + ph * 2 + Math.cos(x * 0.07)) * 0.5 + 0.5;
      const ray2 = Math.sin(x * 0.65 + ph) * 0.2 + 0.8;
      for (let dy = 0; dy < h2v; dy++) {
        const y = Math.round(base2 - dy);
        if (y <= Y0 || y >= nearY[x]) continue;
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const f = dy / Math.max(1, h2v);
        const bm = B4[((y & 3) << 2) | bmCol] / 16;
        const alpha = (1 - Math.pow(f, 1.28)) * (0.55 + 0.45 * pleat2) * ray2;
        if (alpha < 0.09) continue;
        if (alpha < 0.3 && bm > alpha * 2.9) continue;
        const col = dy <= 1 ? aurFront[23]
          : dy <= 3 ? aurFront[20]
          : f < 0.48 ? aurFront[clamp(18 - Math.round(f * 16), 8, 20)]
          : f < 0.76 ? aurFront[clamp(8 - Math.round((f - 0.48) * 18), 0, 8)]
          : aurBack[clamp(12 + Math.round((f - 0.76) * 20), 12, 20)];
        u32[i] = mixPack(u32[i] || skyBuf[i], col, dy <= 2 ? 0.96 : clamp(alpha * 1.18, 0.2, 0.95));
      }
    }

    // Distant jagged snow peaks with shifting emerald aurora bounce
    for (let x = X0 + 1; x < X1; x++) {
      const top = farY[x];
      const lit = farPeak[x];
      const bmCol = x & 3;
      for (let y = top; y <= Y1 - 1; y++) {
        const i = y * S + x;
        if (!innerMask[i] || y >= nearY[x]) break;
        const d = y - top;
        const bm = B4[((y & 3) << 2) | bmCol] / 16 - 0.5;
        let rv = 0.14;
        if (d <= 1) rv = 0.85 + glow * 0.15;
        else if (d < 8 && lit) rv = 0.72 - d * 0.055 + glow * 0.12;
        else if (d < 12) rv = 0.42 - d * 0.02 + glow * 0.06;
        // Faceted snow gullies
        const gully = sn(x * 0.13, y * 0.09);
        if (gully > 0.62 && lit && d < 18) rv += 0.16;
        u32[i] = farSnow[Math.round(clamp(rv + bm * 0.05, 0, 1) * 15)];
      }
    }

    // Foreground sharp snow ridge silhouettes with bright emerald edge light
    for (let x = X0 + 1; x < X1; x++) {
      const top = nearY[x];
      const lit = nearSlope[x];
      const bmCol = x & 3;
      for (let y = top; y <= Y1 - 1; y++) {
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const d = y - top;
        const bm = B4[((y & 3) << 2) | bmCol] / 16 - 0.5;
        let rv = 0.05;
        const crag = sn(x * 0.16 + 17, y * 0.14);
        if (d <= 1) rv = 0.82 + glow * 0.18;
        else if (d <= 3) rv = 0.66 - d * 0.06 + glow * 0.14 * lit;
        else if (lit > 0 && d < 20) {
          rv = (0.48 - d * 0.022) * lit + (crag - 0.45) * 0.28 + glow * 0.10 * lit;
        } else {
          rv = 0.06 + (crag - 0.5) * 0.12 + (d < 7 ? (7 - d) * 0.025 : 0);
        }
        u32[i] = nearSnow[Math.round(clamp(rv + bm * 0.055, 0, 1) * 15)];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aurora_snow_ridge_hi;
},
function(){
const twilight_cloud_sea_hi = (() => {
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
  const skyRamp = makeRamp(['#151c42', '#232e66', '#3d4185', '#685296', '#a46fa0', '#d893aa', '#f6c8be'], 40);
  const cloudRamps = [
    makeRamp(['#7b6a9a', '#9c83ad', '#c69cb5', '#ecc2c7', '#fae1d8'], 16),
    makeRamp(['#5d507d', '#7c6896', '#a884aa', '#d6a9b9', '#f2ccd0'], 16),
    makeRamp(['#453c66', '#61517d', '#866e9b', '#b58fae', '#d9b5bf'], 16),
    makeRamp(['#30294c', '#453b63', '#61527f', '#89739f', '#b293b3'], 16),
    makeRamp(['#231f3b', '#332c52', '#473e69', '#675885', '#8a76a0'], 16)
  ];
  const cOut = hex('#171429'), cHi = hex('#885f9d'), cLo = hex('#2c2648');
  const cMtn = hex('#211c3a'), cMtnRim = hex('#4b4070');
  const cStar = hex('#fff6e2'), cStarSoft = hex('#c5d0f2'), cStarDim = hex('#7d8cc4');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const mtnY = new Int16Array(S);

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
      const v = clamp((y - Y0) / 68, 0, 1);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const sv = clamp(Math.pow(v, 1.15) * 0.96 + bm * 0.032, 0, 1);
      skyBuf[i] = skyRamp[Math.round(sv * 39)];
    }
  }

  for (let x = X0; x <= X1; x++) {
    const p1 = Math.max(0, 18 - Math.abs(x - 45) * 0.62);
    const p2 = Math.max(0, 12 - Math.abs(x - 110) * 0.55);
    const p3 = Math.max(0, 7 - Math.abs(x - 78) * 0.48);
    mtnY[x] = Math.round(87 - Math.max(p1, p2, p3) + Math.sin(x * 0.17) * 1.1);
  }

  const stars = [
    [38, 33, 0], [64, 29, 4], [93, 36, 9], [111, 28, 2], [28, 44, 7],
    [52, 41, 11], [76, 46, 5], [136, 45, 3], [84, 30, 8]
  ];

  // 5 billowing cloud sea layers rolling gently toward foreground
  const layerMeta = [
    { baseY: 82, amp: 5.5, freq: 0.044, speed: 1, dir: 1, pOff: 0.2 },
    { baseY: 93, amp: 7.0, freq: 0.041, speed: 2, dir: -1, pOff: 1.5 },
    { baseY: 105, amp: 8.2, freq: 0.038, speed: 2, dir: 1, pOff: 2.8 },
    { baseY: 117, amp: 9.2, freq: 0.036, speed: 3, dir: -1, pOff: 4.1 },
    { baseY: 129, amp: 10.0, freq: 0.034, speed: 3, dir: 1, pOff: 5.4 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.fill(0);

    // Sky + distant alpine peaks
    for (let y = Y0; y <= 94; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        if (y >= mtnY[x]) {
          u32[i] = y === mtnY[x] ? cMtnRim : cMtn;
        } else {
          u32[i] = skyBuf[i];
        }
      }
    }

    // Main evening star (Venus) twinkling gently in upper-right sky
    const stPhase = t % 24;
    const big = stPhase < 7 || (stPhase >= 12 && stPhase < 16);
    const sx0 = 122, sy0 = 40;
    const si = sy0 * S + sx0;
    u32[si] = cStar;
    u32[si - 1] = cStarSoft; u32[si + 1] = cStarSoft;
    u32[si - S] = cStarSoft; u32[si + S] = cStarSoft;
    if (big) {
      u32[si - 2] = cStarDim; u32[si + 2] = cStarDim;
      u32[si - S * 2] = cStarDim; u32[si + S * 2] = cStarDim;
      u32[si - S - 1] = cStarDim; u32[si - S + 1] = cStarDim;
      u32[si + S - 1] = cStarDim; u32[si + S + 1] = cStarDim;
    }

    // Secondary delicate twinkling stars
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, p] = stars[s];
      const tw = (t + p * 3) % 24;
      u32[sy * S + sx] = tw < 6 ? cStar : tw < 14 ? cStarSoft : cStarDim;
    }

    // Fill lower border frame
    for (let y = 95; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
      }
    }

    // Flowing billowing cloud sea layers moving gently toward foreground
    for (let L = 0; L < 5; L++) {
      const m = layerMeta[L];
      const ramp = cloudRamps[L];
      const advance = Math.sin(ph) * (0.8 + L * 0.45);
      const shift = (t / N) * m.speed * 18 * m.dir;
      for (let x = X0 + 1; x < X1; x++) {
        const u = x + shift;
        const lobe1 = Math.abs(Math.sin(u * m.freq + m.pOff));
        const lobe2 = Math.sin(u * m.freq * 2.15 - m.pOff * 0.7) * 0.5 + 0.5;
        const lobe3 = Math.sin(u * m.freq * 4.1 + L * 1.9) * 0.2;
        const crest = m.baseY + advance - lobe1 * m.amp - lobe2 * (m.amp * 0.42) - lobe3 * 2.2;
        const top = Math.round(crest);
        const bmCol = x & 3;
        for (let y = top; y < Y1; y++) {
          const i = y * S + x;
          if (!innerMask[i]) continue;
          const d = y - crest;
          const bm = B4[((y & 3) << 2) | bmCol] / 16 - 0.5;
          // Volumetric puff interior shading
          const puff = Math.sin(u * m.freq * 1.8 + d * 0.28) * 0.14;
          let lv = clamp(1 - d / (15 + L * 3.5) + puff + bm * 0.06, 0, 1);
          if (d < 1.3) lv = 1.0;
          else if (d < 3.4) lv = Math.max(lv, 0.84);
          u32[i] = ramp[Math.round(lv * 15)];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return twilight_cloud_sea_hi;
},
function(){
const misty_cedar_trail_hi = (() => {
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
  const bgRamp = makeRamp(['#e1efe6', '#bdd6c9', '#8fb3a2', '#5b826d', '#345845', '#1d3228'], 32);
  const trailRamp = makeRamp(['#2c2420', '#483a31', '#685445', '#8f775d', '#b09878'], 16);
  const mossRamp = makeRamp(['#17241e', '#22362a', '#2e4a38', '#426646', '#5f8b5b'], 12);
  const cedarRamp = makeRamp(['#121d19', '#1c2f27', '#29483a', '#3d684f', '#5c9164', '#86bd7e'], 16);
  const trunkRamp = makeRamp(['#161b18', '#24231e', '#383028', '#514135'], 8);
  const cMist = hex('#e4f2ea'), cMistSoft = hex('#b8d2c6'), cSun = hex('#fffce2'), cSunSoft = hex('#d9edd6');
  const cOut = hex('#131e1b'), cHi = hex('#6da16d'), cLo = hex('#192520');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const backBuf = new Uint32Array(S * S); // sky + far cedars + ground/trail
  const fgBuf = new Uint32Array(S * S);   // foreground cedar trees (alpha=0 where empty)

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
      backBuf[i] = bgRamp[Math.round(clamp(v * 0.94 + bm * 0.04, 0, 1) * 31)];
    }
  }

  // Distant misty cedar silhouettes
  const farTrees = [[48, 36, 15, 0.35], [64, 46, 14, 0.42], [80, 50, 12, 0.28], [94, 42, 16, 0.38], [112, 34, 18, 0.48], [72, 40, 13, 0.24]];
  for (const [cx, top, maxW, depth] of farTrees) {
    for (let y = top; y <= 108; y++) {
      const f = (y - top) / (108 - top);
      const jag = Math.sin(y * 0.55 + cx) * 2.2 + (y % 9 === 0 ? 1.8 : 0);
      const hw = Math.max(1, Math.round(f * maxW + jag));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const i = y * S + x;
        if (x < X0 || x > X1 || !innerMask[i]) continue;
        const lit = x < cx ? 0.14 : 0;
        const base = bgRamp[Math.round(clamp(0.42 + depth * 0.35 - lit + f * 0.18, 0, 1) * 31)];
        backBuf[i] = base;
      }
    }
  }

  // Winding dirt trail receding into misty clearing + mossy forest floor
  for (let y = 86; y <= Y1; y++) {
    const v = (y - 86) / (Y1 - 86);
    const tcx = 82 + Math.sin(v * 2.4 + 0.3) * 8;
    const hw = 4.5 + v * v * 12 + v * 16;
    for (let x = X0; x <= X1; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = Math.abs(x - tcx);
      const n = sn(x * 0.18, y * 0.26);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const edgeNoise = (n - 0.5) * 3.5;
      if (d <= hw + edgeNoise) {
        const nd = d / Math.max(1, hw);
        let tv = 0.85 - nd * 0.45 + (n - 0.5) * 0.28 + bm * 0.06;
        // Tiny pebbles / roots texture on trail
        if (h2(x, y) > 0.96 && v > 0.25) tv -= 0.22;
        if (y < 96) tv = tv * 0.65 + 0.32;
        backBuf[i] = trailRamp[Math.round(clamp(tv, 0, 1) * 15)];
      } else {
        const mv = clamp(0.18 + (1 - v) * 0.38 + (n - 0.5) * 0.35 + bm * 0.06, 0, 1);
        backBuf[i] = mossRamp[Math.round(mv * 11)];
      }
    }
  }

  // Foreground layered cedar trees framing the mossy path
  function drawCedar(cx, tw, tiers, trunkTop) {
    for (let y = trunkTop; y < Y1; y++) {
      for (let dx = -tw; dx <= tw; dx++) {
        const x = cx + dx;
        if (x <= X0 || x >= X1) continue;
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const bark = sn(x * 0.7, y * 0.18);
        const shade = (dx + tw) / (tw * 2 + 1);
        fgBuf[i] = trunkRamp[Math.round(clamp((1 - shade) * 0.7 + bark * 0.35, 0, 1) * 7)];
      }
    }
    for (const [ty, maxW, h] of tiers) {
      for (let dy = 0; dy < h; dy++) {
        const f = dy / (h - 1);
        const droop = Math.sin(dy * 0.85) * 1.6 + (dy % 5 > 2 ? 1.5 : 0);
        const hw = Math.round(f * maxW + droop);
        for (let dx = -hw; dx <= hw; dx++) {
          const x = cx + dx, y = ty + dy;
          if (x <= X0 || x >= X1 || y <= Y0 || y >= Y1) continue;
          const i = y * S + x;
          if (!innerMask[i]) continue;
          const n = sn(x * 0.35 + ty, y * 0.35 + cx);
          const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
          const side = dx < 0 ? 0.22 : -0.14;
          const edge = Math.abs(dx) / Math.max(1, hw);
          let cv = 0.42 + (1 - f) * 0.28 + side + (n - 0.45) * 0.32 - (f > 0.82 ? 0.26 : 0) + (edge > 0.82 && f < 0.7 ? 0.1 : 0);
          // Warm sunlight rim on inner-facing branches
          const innerFacing = (cx < 82 && dx > hw * 0.35) || (cx > 82 && dx < -hw * 0.35);
          if (innerFacing && f < 0.65) cv += 0.14;
          fgBuf[i] = cedarRamp[Math.round(clamp(cv + bm * 0.06, 0, 1) * 15)];
        }
      }
    }
  }
  drawCedar(48, 3, [[38, 14, 24], [54, 18, 25], [71, 21, 26]], 48);
  drawCedar(115, 3, [[36, 14, 24], [52, 18, 25], [69, 21, 26]], 46);
  drawCedar(26, 6, [[24, 16, 26], [42, 22, 28], [62, 27, 29], [83, 30, 29]], 34);
  drawCedar(136, 6, [[22, 17, 27], [41, 23, 28], [61, 28, 29], [82, 31, 29]], 32);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const mx1 = Math.sin(ph) * 10;
    const mx2 = Math.cos(ph) * 12;
    const bShift = Math.sin(ph) * 4.5;
    u32.fill(0);

    // Base forest + path
    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = backBuf[i];
        // Drifting morning mist bands between distant & foreground trees
        if (y >= 64 && y <= 108) {
          const bm = B4[((y & 3) << 2) | (x & 3)] / 16;
          const b1 = 76 + Math.sin((x + mx1) * 0.068) * 4.2 + Math.cos((x - mx2) * 0.14) * 1.6;
          const d1 = Math.abs(y - b1);
          if (d1 < 6.5) {
            const a = (1 - d1 / 6.5) * 0.62;
            if (a > 0.12 && (a > 0.35 || bm < a * 2.1)) col = mixPack(col, cMist, a);
          }
          const b2 = 94 + Math.cos((x - mx2) * 0.058 + 1.2) * 3.8;
          const d2 = Math.abs(y - b2);
          if (d2 < 5.5) {
            const a = (1 - d2 / 5.5) * 0.5;
            if (a > 0.12 && (a > 0.32 || bm < a * 2.0)) col = mixPack(col, cMistSoft, a);
          }
        }
        // Soft diagonal morning sunbeams behind foreground trees
        if (y >= Y0 + 1 && y <= 128) {
          const rx = x - (y - Y0) * 0.48 - bShift;
          const bm = B4[((y & 3) << 2) | (x & 3)] / 16;
          let beam = 0;
          if (rx > 50 && rx < 64) beam = Math.max(beam, 1 - Math.abs(rx - 57) / 7);
          if (rx > 76 && rx < 88) beam = Math.max(beam, 1 - Math.abs(rx - 82) / 6);
          if (rx > 94 && rx < 101) beam = Math.max(beam, (1 - Math.abs(rx - 97.5) / 3.5) * 0.7);
          if (beam > 0.08) {
            const fade = clamp(1 - (y - 30) / 105, 0.25, 1);
            const str = beam * fade * 0.52;
            if (str > 0.14 || bm < str * 3) col = mixPack(col, str > 0.3 ? cSun : cSunSoft, str);
          }
        }
        // Foreground cedar trees on top
        u32[i] = fgBuf[i] || col;
      }
    }

    // Subtle floating sunlit dust motes in the clearing
    for (let m = 0; m < 6; m++) {
      const life = (t + m * 8) % N;
      const fx = Math.round(70 + ((m * 13) % 30) + Math.sin(life * Math.PI * 2 / N + m) * 4);
      const fy = Math.round(52 + m * 9 + Math.cos(life * Math.PI * 2 / N * 2 + m) * 3);
      const i = fy * S + fx;
      if (innerMask[i] && !fgBuf[i]) u32[i] = cSun;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_cedar_trail_hi;
},
function(){
const desert_oasis_dusk_hi = (() => {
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
  const skyRamp = makeRamp(['#451b3a', '#7c2940', '#b5403d', '#e16a3a', '#f79f42', '#ffd878', '#fff4c4'], 40);
  const sandRamp = makeRamp(['#4c2220', '#70352b', '#9f4e30', '#cb7639', '#ea9d46', '#f9c664', '#ffe18e'], 24);
  const waterRamp = makeRamp(['#13324d', '#1c4f6f', '#287a9e', '#4aa1bc', '#82cbd6'], 16);
  const cSunRefl = hex('#f79d6a'), cSunReflHi = hex('#ffd08a');
  const cPalm = hex('#1d131f'), cPalmRim = hex('#4a2d2b'), cPalmBark = hex('#332024');
  const cOut = hex('#211424'), cHi = hex('#ffd978'), cLo = hex('#5a2923');
  const cShore = hex('#572924'), cReed = hex('#252222');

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
      if (y <= 82) {
        const v = (y - Y0) / 60;
        const d = Math.hypot(x - 93, y - 71);
        const glow = Math.max(0, 1 - d / 44);
        let sv = clamp(v * 0.85 + glow * glow * 0.35 + bm * 0.03, 0, 1);
        // Subtle cirrus wisps in dusk sky
        if (y > 32 && y < 60 && Math.sin(x * 0.05 + y * 0.25) * sn(x * 0.06, y * 0.2) > 0.38) sv = clamp(sv + 0.14, 0, 1);
        if (d <= 13.5) sv = 0.99;
        else if (d <= 16.5 && bm > -0.1) sv = Math.max(sv, 0.86);
        staticBuf[i] = skyRamp[Math.round(sv * 39)];
      }
    }
  }

  // Sculpted back dunes
  for (let x = X0; x <= X1; x++) {
    const y1 = Math.round(77 - Math.sin(x * 0.036 + 0.3) * 10.5 - 4.5);
    for (let y = y1; y <= 104; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - y1;
      const slope = Math.cos(x * 0.036 + 0.3);
      const rip = Math.sin(y * 0.65 + x * 0.08 + sn(x * 0.06, y * 0.06) * 2) * 0.04;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const s0 = Math.cos(x * 0.036 + 0.3) * 0.5 + 0.5;
      let sv = 0.36 + s0 * 0.34 - d * 0.014;
      if (d < 3) sv = Math.max(sv, 0.84 - d * 0.05);
      staticBuf[i] = sandRamp[Math.round(clamp(sv + rip + bm * 0.045, 0, 1) * 23)];
    }
  }

  // Mid dune hollow holding the oasis
  for (let x = X0; x <= X1; x++) {
    const y2 = Math.round(96 + Math.sin((x - 36) * 0.05) * 7.8);
    for (let y = y2; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - y2;
      const rip = Math.sin(y * 0.55 - x * 0.05) * 0.04;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const s1 = 1 - clamp((x - 52) / 56, 0, 1);
      let sv = 0.35 + s1 * 0.25 - d * 0.007;
      if (d < 3) sv = Math.max(sv, 0.86 - d * 0.06);
      staticBuf[i] = sandRamp[Math.round(clamp(sv + rip + bm * 0.045, 0, 1) * 23)];
    }
  }

  // Foreground sweeping dune
  for (let x = X0; x <= X1; x++) {
    const y3 = Math.round(117 + Math.cos(x * 0.036 - 0.6) * 7.8);
    for (let y = y3; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - y3;
      const rip = Math.sin(y * 0.48 + x * 0.07) * 0.045;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const s2 = 1 - clamp((x - 62) / 56, 0, 1);
      let sv = 0.14 + s2 * 0.30 + (1 - clamp(d / 26, 0, 1)) * 0.14;
      if (d < 2) sv = Math.max(sv, 0.38 + s2 * 0.48);
      staticBuf[i] = sandRamp[Math.round(clamp(sv + rip + bm * 0.045, 0, 1) * 23)];
    }
  }

  // Tiny oasis shoreline bank & reed tufts
  for (let y = 96; y <= 122; y++) {
    for (let x = 38; x <= 122; x++) {
      const dx = (x - 80) / 38.5, dy = (y - 109) / 12.2;
      const r = dx * dx + dy * dy;
      if (r > 0.94 && r <= 1.12 && innerMask[y * S + x]) {
        staticBuf[y * S + x] = cShore;
      }
    }
  }

  function plot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const i = y * S + x;
    if (innerMask[i]) u32[i] = col;
  }

  // Shoreline reeds
  const reedBase = [[45, 108], [48, 111], [112, 109], [116, 106], [53, 102], [107, 101]];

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

    // Clear blue oasis pool reflecting sunset with shimmering ripples
    for (let y = 97; y <= 121; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = 41; x <= 119; x++) {
        const dx = (x - 80) / 36.8, dy = (y - 109) / 11.2;
        const r = dx * dx + dy * dy;
        if (r > 1) continue;
        const i = row + x;
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        let wv = clamp(0.62 - dy * 0.35 + bm * 0.05, 0, 1);
        const rip = Math.sin(y * 0.92 + ph * 2 + x * 0.14);
        const rip2 = Math.cos(y * 0.55 - ph + x * 0.21);
        const distSun = Math.abs(x - 88) / Math.max(2, 14 - Math.abs(dy) * 5.5);
        if (distSun < 1.0 && rip > -0.15 + distSun * 0.65) {
          u32[i] = distSun < 0.45 && rip > 0.35 ? cSunReflHi : cSunRefl;
        } else if (rip > 0.72 && rip2 > -0.1) {
          u32[i] = waterRamp[15];
        } else if (dy > 0.72) {
          u32[i] = cShore;
        } else {
          u32[i] = waterRamp[Math.round(wv * 13)];
        }
      }
    }

    // Tiny reed blades swaying lightly at pool edge
    const rSway = Math.sin(ph + 0.5) * 1.1;
    for (const [rx, ry] of reedBase) {
      for (let k = 0; k < 7; k++) {
        plot(rx + (k > 3 ? rSway : 0), ry - k, cReed);
        if (k < 5) plot(rx + 2, ry - k, cPalm);
      }
    }

    // Two gracefully curved silhouette palm trees with feathered swaying fronds
    const sway = Math.sin(ph) * 2.8;
    const palms = [[51, 105, 51, 25, -1], [111, 107, 56, 22, 1]];
    for (const [bx, by, h, fLen, dir] of palms) {
      for (let i = 0; i <= h; i++) {
        const f = i / h;
        const tx = bx + dir * Math.sin(f * 1.35) * 9.5 + sway * f;
        const ty = by - i;
        const w = 2.6 - f * 1.1;
        const ix0 = Math.round(tx - w), ix1 = Math.round(tx + w);
        for (let px = ix0; px <= ix1; px++) {
          const col = px === ix1 && dir < 0 ? cPalmRim : (px === ix0 && dir > 0 ? cPalmRim : (i % 5 === 0 ? cPalmBark : cPalm));
          plot(px, ty, col);
        }
      }
      const cx = bx + dir * Math.sin(1.35) * 9.5 + sway;
      const cy = by - h;
      const angles = [-2.75, -2.25, -1.65, -1.1, -0.55, 0.05, 0.6];
      for (let a = 0; a < angles.length; a++) {
        const ang = angles[a] + Math.sin(ph + a * 0.9) * 0.085;
        const len = fLen * (a === 2 || a === 3 ? 0.85 : 1.0);
        for (let s = 1; s <= len; s++) {
          const fx = cx + Math.cos(ang) * s;
          const fy = cy + Math.sin(ang) * s * 0.58 + s * s * 0.022;
          plot(fx, fy, cPalm);
          plot(fx, fy + 1, cPalm);
          // Feathered drooping leaflets along each frond
          if (s > 3 && s < len - 1 && (s & 1) === 0) {
            const lf = 2 + Math.round((1 - Math.abs(s - len * 0.5) / (len * 0.5)) * 3.2);
            for (let k = 1; k <= lf; k++) plot(fx - dir * k * 0.25, fy + 1 + k, cPalm);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_oasis_dusk_hi;
},
function(){
const snowy_plain_twilight_hi = (() => {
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
  const skyRamp = makeRamp(['#233061', '#455091', '#7d73b0', '#c093b8', '#e8b5c5', '#f9d6d8'], 40);
  const snowRamp = makeRamp(['#5d74a8', '#7d96c8', '#9eb8e0', '#c2d6ee', '#ddeaf9', '#f2f7ff', '#ffffff'], 24);
  const cOut = hex('#1d2138'), cHi = hex('#dce9f8'), cLo = hex('#7388ba');
  const cFlake = hex('#ffffff'), cFlakeSoft = hex('#eaf2ff'), cSpark = hex('#fffdf8');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const glints = [];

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
      if (y <= 88) {
        const v = (y - Y0) / 66;
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 39)];
      }
    }
  }

  // Soft distant low snow hills with faint rose-blue rim
  for (let x = X0; x <= X1; x++) {
    const h1 = Math.round(85 - Math.sin(x * 0.04) * 6.2 - Math.cos(x * 0.088) * 3.4);
    for (let y = h1; y <= 98; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - h1;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const sv = d === 0 ? 0.56 : d < 3 ? 0.42 : 0.22 + (1 - d / 14) * 0.14;
      staticBuf[i] = snowRamp[Math.round(clamp(sv + bm * 0.04, 0, 1) * 23)];
    }
  }

  // Vast rolling snow plain with sastrugi drift contours
  for (let y = 90; y <= Y1; y++) {
    const v = (y - 90) / (Y1 - 90);
    for (let x = X0; x <= X1; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const drift = Math.sin(x * 0.038 + y * 0.13) * 0.14 + (sn(x * 0.045, y * 0.12) - 0.5) * 0.16;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const sv = clamp(0.76 - v * 0.34 + drift + bm * 0.04, 0, 1);
      staticBuf[i] = snowRamp[Math.round(sv * 23)];
      if (h2(x * 5, y * 13) > 0.968) {
        glints.push([x, y, (x * 3 + y) % 12]);
      }
    }
  }

  // Contoured foreground snow bank sweeping smoothly across lower frame
  for (let x = X0; x <= X1; x++) {
    const r1 = Math.round(111 + Math.sin(x * 0.034 + 1.1) * 7.2 + Math.cos(x * 0.08) * 1.6);
    for (let y = r1; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - r1;
      const slope = Math.cos(x * 0.034 + 1.1);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let sv = 0.72 - d * 0.016 + slope * 0.08;
      if (d < 2) sv = 0.96;
      else if (d < 6) sv = 0.85 - d * 0.025;
      staticBuf[i] = snowRamp[Math.round(clamp(sv + bm * 0.035, 0, 1) * 23)];
    }
  }

  // Precomputed powder snow flakes (seamless loop over N=48)
  const W = X1 - X0 - 2, H = Y1 - Y0 - 2;
  const flakes = [];
  for (let i = 0; i < 62; i++) {
    const bx = Math.floor(h2(i * 3, 7) * W);
    const by = Math.floor(h2(i * 7, 19) * H);
    const sx = (1 + (i % 3)) * 2; // exact integer wraps per 48 frames? multiply by t*sx/N*W? No, use fixed cycles
    const sy = 1 + (i % 2);
    flakes.push([bx, by, sx, sy, i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Subtle shimmering ice-crystal glints on snow surface
    const gPhase = t >> 2;
    for (let k = 0; k < glints.length; k++) {
      const [gx, gy, p] = glints[k];
      if ((gPhase + p) % 8 === 0) {
        u32[gy * S + gx] = cSpark;
      }
    }

    // Multi-depth drifting powder snow blowing diagonally left-down
    for (let k = 0; k < flakes.length; k++) {
      const [bx, by, sx, sy, sz] = flakes[k];
      const fx = X0 + 1 + ((bx - Math.round((t * sx * W) / N / 4) + W * 8) % W);
      const fy = Y0 + 1 + ((by + Math.round((t * sy * H) / N / 2)) % H);
      const i = fy * S + fx;
      if (!innerMask[i]) continue;
      if (sz === 2) {
        u32[i] = cFlake;
        if (innerMask[i + 1]) u32[i + 1] = cFlakeSoft;
        if (innerMask[i + S]) u32[i + S] = cFlakeSoft;
      } else if (sz === 1) {
        u32[i] = cFlake;
        if (innerMask[i + 1]) u32[i + 1] = cFlakeSoft;
      } else {
        u32[i] = cFlakeSoft;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snowy_plain_twilight_hi;
},
function(){
const desert_starry_dunes_hi = (() => {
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
  const skyRamp = makeRamp(['#0a1026', '#111d42', '#1b2e5e', '#2c447c'], 32);
  const duneRamp = makeRamp(['#131730', '#1d2647', '#2f3e69', '#4f6494', '#7e97c4', '#b8cbe8', '#eaf1ff'], 24);
  const cOut = hex('#0e1021'), cHi = hex('#5c73a6'), cLo = hex('#171c36');
  const cStar = hex('#e5eeff'), cStarMid = hex('#9cb4e3'), cStarDim = hex('#5d76ab');
  const cMoon = hex('#edf3ff'), cMoonEdge = hex('#c9d8f5'), cWisp = hex('#e8f0ff'), cWispSoft = hex('#9ab1d9');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const moonMX = 43, moonMY = 45;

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
      const v = clamp((y - Y0) / 86, 0, 1);
      const md = Math.hypot(x - moonMX, y - moonMY);
      const halo = Math.max(0, 1 - md / 32);
      const nebula = sn(x * 0.04, y * 0.05) * 0.1 * (1 - v);
      let col = skyRamp[Math.round(clamp(v * 0.9 + halo * halo * 0.42 + nebula + bm * 0.04, 0, 1) * 31)];
      // Crescent moon with soft rim anti-banding
      const dOuter = Math.hypot(x - moonMX, y - moonMY);
      const dCut = Math.hypot(x - (moonMX + 5.8), y - (moonMY - 2.6));
      if (dOuter <= 11.4 && dCut > 10.2) {
        col = dOuter > 10.4 || dCut < 11.1 ? cMoonEdge : cMoon;
      } else if (dOuter <= 11.4 && dOuter > 10.2) {
        col = mixPack(col, cStarDim, 0.22);
      }
      staticBuf[i] = col;
    }
  }

  // Stars positioned cleanly away from moon and dunes
  const stars = [];
  for (let i = 0; i < 82; i++) {
    const sx = X0 + 4 + Math.floor(h2(i * 3, 5) * (X1 - X0 - 8));
    const sy = Y0 + 3 + Math.floor(h2(i * 7, 13) * 62);
    if (Math.hypot(sx - moonMX, sy - moonMY) < 16) continue;
    if (innerMask[sy * S + sx]) {
      stars.push([sx, sy, i % 9 === 0 ? 1 : 0, (i * 5) % 12]);
    }
  }

  // Back sweeping desert dune ridge
  for (let x = X0; x <= X1; x++) {
    const d1 = Math.round(92 - Math.sin(x * 0.036 + 0.7) * 11.2);
    const slope = Math.cos(x * 0.036 + 0.7) * 0.5 + 0.5;
    for (let y = d1; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - d1;
      const rip = Math.sin(y * 0.55 + x * 0.06) * 0.035;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let dv = 0.08 + slope * 0.28 - d * 0.006 + (1 - clamp(d / 32, 0, 1)) * 0.05;
      if (d <= 1) dv = 0.50 + slope * 0.42;
      else if (d <= 4) dv = Math.max(dv, 0.34 + slope * 0.36 - d * 0.05);
      staticBuf[i] = duneRamp[Math.round(clamp(dv + rip + bm * 0.04, 0, 1) * 23)];
    }
  }

  // Foreground majestic dune with razor crest & silver moonlight rim
  for (let x = X0; x <= X1; x++) {
    const d2 = Math.round(109 - Math.sin(x * 0.043 - 1.3) * 14.5);
    const slope = Math.cos(x * 0.043 - 1.3) * 0.5 + 0.5;
    for (let y = d2; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - d2;
      const rip = Math.sin(y * 0.46 - x * 0.08 + sn(x * 0.05, y * 0.06) * 1.4) * 0.042;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let dv = 0.06 + slope * 0.33 - d * 0.006 + (1 - clamp(d / 38, 0, 1)) * 0.06;
      if (d <= 1) dv = 0.68 + slope * 0.30;
      else if (d <= 3) dv = Math.max(dv, 0.38 + slope * 0.40 - d * 0.05);
      else if (d <= 7) dv = Math.max(dv, 0.22 + slope * 0.32 - d * 0.025);
      staticBuf[i] = duneRamp[Math.round(clamp(dv + rip + bm * 0.04, 0, 1) * 23)];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Alternating twinkling starfield (stay in sky only)
    const ts = Math.floor(t / 6);
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, big, p] = stars[s];
      const on = (ts + p) % 6;
      const i = sy * S + sx;
      if (sy > 88) continue;
      // Only place over sky (skip dunes)
      const d1 = Math.round(92 - Math.sin(sx * 0.036 + 0.7) * 11.2);
      if (sy >= d1) continue;
      if (big && on === 0) {
        u32[i] = cStar;
        if (innerMask[i - 1]) u32[i - 1] = cStarDim;
        if (innerMask[i + 1]) u32[i + 1] = cStarDim;
        if (innerMask[i - S]) u32[i - S] = cStarDim;
        if (innerMask[i + S]) u32[i + S] = cStarDim;
      } else {
        u32[i] = on < 2 ? cStar : on < 4 ? cStarMid : cStarDim;
      }
    }

    // Fine silver sand-smoke wisps curling off dune crests
    for (let k = 0; k < 2; k++) {
      const crestX = k === 0 ? 68 : 112;
      const crestY = k === 0 ? 96 : 86;
      const life = (t * 2 + k * 24) % 48;
      if (life < 38) {
        const f = life / 38;
        const len = 10 + Math.round(Math.sin(f * Math.PI) * 14);
        for (let s = 0; s < len; s++) {
          const wx = Math.round(crestX + f * 24 + s * 0.9);
          const wy = Math.round(crestY - Math.sin((s + life) * 0.22) * 2.2 - f * 4.5 - s * 0.14);
          if (wx > X0 + 1 && wx < X1 - 1 && wy > Y0 + 1 && wy < Y1 - 1) {
            const i = wy * S + wx;
            if (innerMask[i]) {
              const a = (1 - Math.abs(s / len - 0.5) * 1.8) * Math.sin(f * Math.PI) * 0.85;
              if (a > 0.15) u32[i] = mixPack(u32[i], s % 3 === 0 ? cWisp : cWispSoft, a);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_starry_dunes_hi;
},
function(){
const campfire_night_vista_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11;
  const skyRamp = makeRamp(['#0d142e', '#172652', '#263a6e', '#344c80'], 28);
  const flameRamp = makeRamp(['#9c2716', '#cf411e', '#f27822', '#ffad30', '#ffd85c', '#fff9c9'], 20);
  const cOut = hex('#101122'), cHi = hex('#3a528a'), cLo = hex('#111f24');
  const cPineFar = hex('#0e1c22'), cPine = hex('#142528'), cGrass0 = hex('#132326'), cGrass1 = hex('#1f3b32'), cGrass2 = hex('#2d523e');
  const cGlow0 = hex('#4f2419'), cGlow1 = hex('#8c381f'), cGlow2 = hex('#c95824');
  const cStone0 = hex('#32323d'), cStone1 = hex('#525261'), cStone2 = hex('#756668'), cStoneWarm = hex('#cf7e44');
  const cLog0 = hex('#3d251a'), cLog1 = hex('#613c27'), cLog2 = hex('#945d36'), cEmber = hex('#ff7424');
  const cStar = hex('#e5eeff'), cStarDim = hex('#7d98cc'), cSpark = hex('#fff7c2'), cSpark2 = hex('#ffcb42');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const pineY = new Int16Array(S);
  const grassBlade = new Uint8Array(S * S);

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
      const v = clamp((y - Y0) / 76, 0, 1);
      staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.04, 0, 1) * 27)];
    }
  }

  // Stars scattered in upper night sky
  const stars = [];
  for (let i = 0; i < 62; i++) {
    const sx = X0 + 5 + Math.floor(h2(i * 3, 9) * (X1 - X0 - 10));
    const sy = Y0 + 4 + Math.floor(h2(i * 7, 17) * 52);
    if (innerMask[sy * S + sx]) stars.push([sx, sy, i % 10 === 0 ? 1 : 0, (i * 5) % 12]);
  }

  // Distant pine forest silhouette ridge (two depths)
  for (let x = X0; x <= X1; x++) {
    const farH = 92 - Math.round(Math.abs(Math.sin(x * 0.14)) * 10 + Math.sin(x * 0.055) * 4 + (h2(x, 3) > 0.7 ? 2 : 0));
    const nearH = 96 - Math.round(Math.abs(Math.sin(x * 0.19 + 1.1)) * 11 + Math.cos(x * 0.065) * 3.5);
    pineY[x] = Math.min(farH, nearH);
    for (let y = farH; y <= 104; y++) {
      if (innerMask[y * S + x]) staticBuf[y * S + x] = cPineFar;
    }
    for (let y = nearH; y <= 108; y++) {
      if (innerMask[y * S + x]) staticBuf[y * S + x] = cPine;
    }
  }

  // Subtle grass tufts in meadow foreground
  for (let y = 101; y < Y1; y++) {
    for (let x = X0 + 2; x < X1 - 2; x++) {
      if (h2(x * 3, y * 5) > 0.87) grassBlade[y * S + x] = 1;
    }
  }

  const FX = 82, FY = 123;
  // River stone coordinates around fire pit
  const stones = [
    [-16, 1, 5.5, 3.6], [-10, 4.5, 5.2, 3.5], [-2, 6, 5.8, 3.6], [7, 5.2, 5.4, 3.5],
    [15, 2.2, 5.5, 3.6], [-13, -3.5, 4.8, 3.2], [12, -3, 4.8, 3.2]
  ];

  function drawLine(x0, y0, x1, y1, r, cA, cB) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const f = s / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px >= X0 && px <= X1 && py >= Y0 && py <= Y1) {
            const i = py * S + px;
            if (innerMask[i]) u32[i] = dy < 0 ? cB : cA;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    const sway = Math.sin(ph * 2);
    u32.fill(0);

    // Sky + pine forest base
    for (let y = Y0; y <= 102; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Twinkling stars
    const ts = Math.floor(t / 6);
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, big, p] = stars[s];
      if (sy >= pineY[sx]) continue;
      const tw = (ts + p) % 4;
      const i = sy * S + sx;
      u32[i] = tw === 0 ? cStar : cStarDim;
      if (big && tw === 0) {
        if (innerMask[i - 1]) u32[i - 1] = cStarDim;
        if (innerMask[i + 1]) u32[i + 1] = cStarDim;
        if (innerMask[i - S]) u32[i - S] = cStarDim;
        if (innerMask[i + S]) u32[i + S] = cStarDim;
      }
    }

    // Dark mossy clearing with warm radial campfire bounce light
    for (let y = 99; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const d = Math.hypot((x - FX) / 1.55, y - (FY - 1));
        const bm = B4[bmRow | (x & 3)] / 16;
        let col = y < 107 || ((x + y) & 1) === 0 ? cGrass0 : cGrass1;
        if (grassBlade[i]) col = cGrass2;
        const rMax = 30 + pulse * 5;
        if (d < rMax) {
          const k = 1 - d / rMax;
          if (k > 0.62) col = mixPack(col, cGlow2, 0.78);
          else if (k > 0.34) col = mixPack(col, cGlow1, clamp((k - 0.1) * 1.1, 0, 0.75));
          else if (bm < k * 2.5) col = mixPack(col, cGlow0, 0.55);
        }
        u32[i] = col;
      }
    }

    // River stone ring with warm firelight rim on inner top edges
    for (let s = 0; s < stones.length; s++) {
      const [ox, oy, rx, ry] = stones[s];
      const cx = FX + ox, cy = FY + oy;
      for (let dy = Math.floor(-ry - 1); dy <= Math.ceil(ry + 1); dy++) {
        for (let dx = Math.floor(-rx - 1); dx <= Math.ceil(rx + 1); dx++) {
          const e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
          if (e > 1) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const i = py * S + px;
          if (!innerMask[i]) continue;
          const facingFire = (ox * dx + oy * dy) < -1.5;
          let col = dy > ry * 0.35 ? cStone0 : cStone1;
          if (facingFire && dy < 0.8) col = mixPack(cStone2, cStoneWarm, 0.55 + pulse * 0.2);
          else if (e < 0.45 && dy < 0) col = cStone2;
          u32[i] = col;
        }
      }
    }

    // Crossed split firewood logs + glowing ember core
    drawLine(FX - 15, FY - 2, FX + 14, FY - 7, 2.3, cLog0, cLog1);
    drawLine(FX - 14, FY - 8, FX + 15, FY - 2, 2.3, cLog0, cLog2);
    // Warm ember bed right under flame
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (dx * dx / 64 + dy * dy / 4 > 1) continue;
        const i = (FY - 4 + dy) * S + (FX + dx);
        if (innerMask[i] && h2(dx + t, dy) > 0.35) u32[i] = (dx & 1) === 0 ? cEmber : cGlow2;
      }
    }

    // Soft ambient warm aura behind flame
    for (let dy = -34; dy <= 6; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / 1.0, (dy + 10) / 1.25);
        if (d > 22 + pulse * 2.5) continue;
        const px = FX + dx, py = FY - 6 + dy;
        const i = py * S + px;
        if (!innerMask[i]) continue;
        const a = Math.pow(1 - d / (22 + pulse * 2.5), 2) * 0.26;
        if (a > 0.03) u32[i] = mixPack(u32[i], flameRamp[10], a);
      }
    }

    // Multi-layered swaying flame tongues
    const maxH = 31 + Math.round(Math.sin(ph * 3) * 2.2);
    for (let dy = 0; dy <= maxH; dy++) {
      const f = dy / maxH;
      const r = 1 - f;
      const hw = Math.max(0.8, Math.pow(r, 0.78) * 14.5 + Math.sin(dy * 0.42 + ph * 3) * 1.9);
      const cx = FX + (1 - r) * (1 - r) * sway * 5.2 + Math.sin(dy * 0.35 - ph * 2) * 1.4;
      const py = FY - 6 - dy;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad > 1) continue;
        const px = Math.round(cx + dx);
        const i = py * S + px;
        if (!innerMask[i]) continue;
        const heat = clamp((1 - ad * ad) * 0.72 + r * 0.55 - f * 0.35, 0, 1);
        u32[i] = flameRamp[Math.round(heat * 19)];
      }
    }
    // Side licking mini-flame tongues
    for (const side of [-1, 1]) {
      const hSide = 14 + Math.round(Math.sin(ph * 3 + side * 1.4) * 3);
      for (let dy = 0; dy < hSide; dy++) {
        const f = dy / hSide;
        const cx = FX + side * (7 + f * 3.5 + sway * 1.2);
        const py = FY - 7 - dy;
        const hw = (1 - f) * 3.2;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const i = py * S + Math.round(cx + dx);
          if (innerMask[i]) u32[i] = flameRamp[Math.round(clamp(0.68 - f * 0.55, 0, 1) * 19)];
        }
      }
    }

    // Two gracefully rising glowing sparks
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 42) {
        const f = life / 42;
        const sx = Math.round(FX + Math.sin(life * 0.28 + k * 2.1) * (4 + f * 6));
        const sy = Math.round(FY - 36 - f * 48);
        if (sy > Y0 + 2 && sy < Y1 - 2) {
          const i = sy * S + sx;
          u32[i] = life < 16 ? cSpark : cSpark2;
          if (life < 12 && innerMask[i + S]) u32[i + S] = flameRamp[12];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return campfire_night_vista_hi;
},
function(){
const tent_view_sunrise_hi = (() => {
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

  const CX = 82, TY0 = 24, TY1 = 138, IY0 = 42, IY1 = 125;
  const skyRamp = makeRamp(['#2e3f6e', '#65518a', '#b6616c', '#e6845e', '#ffb361', '#ffe891', '#fffbe0'], 36);
  const tentRamp = makeRamp(['#13221c', '#1b362b', '#27513d', '#3e7351', '#609e6c', '#82bf85'], 16);
  const woodRamp = makeRamp(['#453024', '#5c4130', '#7a573d', '#996d4b'], 10);
  const mtnFar = hex('#4f6494'), mtnFarRim = hex('#7e8fb8'), mtnNear = hex('#314773'), mtnNearRim = hex('#5c73a3');
  const cMist = hex('#eef7fa'), cGrass0 = hex('#1c362a'), cGrass1 = hex('#3f7653'), cGrass2 = hex('#69a871');
  const cOut = hex('#111c18'), cZip = hex('#15211c'), cTooth = hex('#7f8d85');

  const inTri = (x, y) => {
    if (y < TY0 || y > TY1) return false;
    const half = 11 + ((y - TY0) / (TY1 - TY0)) * 54;
    return Math.abs(x - CX) <= half;
  };
  const inInner = (x, y) => {
    if (y < IY0 || y > IY1) return false;
    const half = 4.5 + ((y - IY0) / (IY1 - IY0)) * 40.5;
    return Math.abs(x - CX) <= half;
  };

  const innerMask = new Uint8Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const tentBuf = new Uint32Array(S * S);
  const mtnYFar = new Int16Array(S);
  const mtnYNear = new Int16Array(S);

  for (let x = 32; x <= 132; x++) {
    const f1 = Math.max(0, 17 - Math.abs(x - 62) * 0.65) + Math.max(0, 14 - Math.abs(x - 104) * 0.62);
    const f2 = Math.max(0, 21 - Math.abs(x - 58) * 0.85) + Math.max(0, 17 - Math.abs(x - 108) * 0.78);
    mtnYFar[x] = Math.round(97 - f1 + Math.sin(x * 0.16) * 1.1);
    mtnYNear[x] = Math.round(101 - f2 + Math.cos(x * 0.21) * 1.2);
  }

  // Precompute sky & outer tent canvas shell with stitched bevels and zipper
  for (let y = TY0 - 1; y <= TY1 + 1; y++) {
    for (let x = 15; x <= 149; x++) {
      const i = y * S + x;
      if (inInner(x, y)) {
        innerMask[i] = 1;
        const v = clamp((y - IY0) / 58, 0, 1);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 35)];
        continue;
      }
      if (inTri(x, y)) {
        // Wooden floor edge sill inside tent bottom
        if (y >= IY1 + 1) {
          const grain = sn(x * 0.15, y * 0.85);
          const seam = (x === 58 || x === 106) ? -0.35 : 0;
          const wv = clamp((y === IY1 + 1 ? 0.88 : 0.46) - (y - IY1) * 0.04 + (grain - 0.5) * 0.25 + seam, 0, 1);
          tentBuf[i] = woodRamp[Math.round(wv * 9)];
          continue;
        }
        const half = 11 + ((y - TY0) / (TY1 - TY0)) * 54;
        const innerH = 4.5 + ((y - IY0) / (IY1 - IY0)) * 40.5;
        const distIn = y >= IY0 ? Math.abs(Math.abs(x - CX) - innerH) : 99;
        const distOut = half - Math.abs(x - CX);
        const weave = ((x + y) & 1) ? 0.025 : -0.025;
        const fold = Math.sin(Math.abs(x - CX) * 0.16 + y * 0.08) * 0.08;
        let tv = 0.42 + fold + weave;
        if (distIn < 3.0) tv = 0.90;
        else if (distIn < 6.8) tv = 0.68;
        else if (distIn < 11) tv = 0.50;
        else if (distOut < 4.5) tv = 0.18;
        // Subtle stitched hem dashes along inner flap
        if (Math.abs(distIn - 5.0) < 0.7 && (y % 5 < 3) && y >= IY0) tv = 0.95;
        // Slight sunlit warm rim on lower outer edges
        if (distOut < 2.2 && y > 40) tv = 0.14;
        // Tent center zipper seam above doorway opening
        if (y < IY0 && Math.abs(x - CX) <= 1.2) {
          tentBuf[i] = (y & 3) === 0 ? cTooth : cZip;
          continue;
        }
        tentBuf[i] = tentRamp[Math.round(clamp(tv, 0, 1) * 15)];
        // Tied-back flap cord loops near mid edges
        if ((Math.abs(distIn - 2.2) < 1.3) && Math.abs(y - 98) < 2.4 && y >= IY0) {
          tentBuf[i] = woodRamp[7];
        }
        continue;
      }
      // 1px outer silhouette outline
      if (inTri(x - 1, y) || inTri(x + 1, y) || inTri(x, y - 1) || inTri(x, y + 1)) {
        tentBuf[i] = cOut;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pr = Math.sin(ph) * 0.5 + 0.5;
    const mx = Math.sin(ph) * 8.0;
    u32.fill(0);

    // Tent shell & doorway scenery
    for (let y = TY0 - 1; y <= TY1 + 1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = 15; x <= 149; x++) {
        const i = row + x;
        if (tentBuf[i]) { u32[i] = tentBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = skyBuf[i];
        // Rising sun disc & pulsing crepuscular light rays
        const dx = x - CX, dy = y - 92;
        const d = Math.hypot(dx, dy);
        if (y < 98) {
          const ang = Math.atan2(dy, dx);
          const ray = Math.sin(ang * 8 + ph * 0.35);
          if (d <= 11.4) col = skyRamp[35];
          else if (d <= 16.5 + pr * 2.5) col = mixPack(col, skyRamp[32], clamp(1 - (d - 11.4) / 7.5, 0.2, 0.9));
          else if (ray > 0.72 && d < 36 + pr * 7) {
            const bm = B4[bmRow | (x & 3)] / 16;
            const a = (ray - 0.72) * 2.0 * (1 - d / 44) * 0.65;
            if (a > 0.1 || bm < a * 4) col = mixPack(col, skyRamp[31], a);
          }
        }
        // Layered morning mountain peaks
        if (y >= mtnYFar[x]) {
          col = y === mtnYFar[x] ? mtnFarRim : mtnFar;
        }
        if (y >= mtnYNear[x]) {
          col = y <= mtnYNear[x] + 1 ? mtnNearRim : mtnNear;
        }
        // Drifting white morning mist ribbon across valley
        if (y >= 98 && y <= 115) {
          const bm = B4[bmRow | (x & 3)] / 16;
          const wave = 104 + Math.sin((x + mx) * 0.11) * 2.6 + Math.cos((x - mx) * 0.21) * 1.1;
          const dm = Math.abs(y - wave);
          if (dm < 4.5) {
            const a = (1 - dm / 4.5) * 0.78;
            if (a > 0.2 || bm < a * 3.5) col = mixPack(col, cMist, a);
          }
        }
        // Foreground meadow sill outside tent with tiny grass tufts
        const fy = 115 + Math.round(Math.sin(x * 0.095) * 2.1);
        if (y >= fy) {
          col = y === fy ? cGrass2 : y < fy + 3 ? cGrass1 : cGrass0;
        } else if (y >= fy - 3 && (x % 4 === 0) && h2(x, 7) > 0.45) {
          const sway = Math.round(Math.sin(ph + x * 0.3) * 0.6);
          if (y === fy - 1 || (x + sway) % 4 === 0) col = cGrass2;
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tent_view_sunrise_hi;
},
function(){
const train_window_coast_hi = (() => {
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

  const X0 = 11, Y0 = 20, X1 = 152, Y1 = 142, RAD = 22;
  const IX0 = 24, IY0 = 33, IX1 = 139, IY1 = 129, IRAD = 13;
  const GX0 = 20, GY0 = 29, GX1 = 143, GY1 = 133, GRAD = 17;
  const HZ = 89;

  const skyRamp = makeRamp(['#337dd4', '#5ca6f2', '#8ecaf9', '#c9e9ff'], 32);
  const seaRamp = makeRamp(['#155196', '#1f70ba', '#3092cf', '#5eb8de', '#8fd6eb'], 24);
  const frameRamp = makeRamp(['#4b536b', '#6d7791', '#95a0b8', '#bcc5d6', '#dde3ee', '#f5f8fc'], 16);
  const cOut = hex('#1d2030'), cGask = hex('#282d3f'), cGaskHi = hex('#3f465e');
  const cCloud = hex('#ffffff'), cCloudMid = hex('#ebf5fd'), cCloudSh = hex('#b8d4ed');
  const cFoam = hex('#f2fbff'), cSheen = hex('#e2f5ff'), cScrew = hex('#535c73');

  const innerMask = new Uint8Array(S * S);
  const frameBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      if (rrectIn(x, y, IX0, IY0, IX1, IY1, IRAD)) {
        innerMask[i] = 1;
        if (y <= HZ) {
          const v = (y - IY0) / (HZ - IY0);
          const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
          skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.035, 0, 1) * 31)];
        }
        continue;
      }
      const in1 = rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1);
      if (!in1) { frameBuf[i] = cOut; continue; }
      const inGask = rrectIn(x, y, GX0, GY0, GX1, GY1, GRAD);
      if (inGask) {
        const edge = !rrectIn(x, y, GX0 + 1, GY0 + 1, GX1 - 1, GY1 - 1, GRAD - 1);
        frameBuf[i] = edge && (y < 80 || x < 80) ? cGaskHi : cGask;
        continue;
      }
      // Sculpted rounded interior coach panel bevel
      let fv = 0.52;
      if (y < GY0) fv = 0.96 - (y - Y0) / (GY0 - Y0) * 0.34;
      else if (x < GX0) fv = 0.88 - (x - X0) / (GX0 - X0) * 0.30;
      else if (y > GY1) fv = 0.14 + (Y1 - y) / (Y1 - GY1) * 0.25;
      else if (x > GX1) fv = 0.20 + (X1 - x) / (X1 - GX1) * 0.26;
      frameBuf[i] = frameRamp[Math.round(clamp(fv, 0, 1) * 15)];
    }
  }

  // Sill ledge lip at bottom of frame
  for (let y = 131; y <= 138; y++) {
    for (let x = 20; x <= 143; x++) {
      const i = y * S + x;
      if (y === 131 || y === 132) frameBuf[i] = frameRamp[14];
      else if (y <= 134) frameBuf[i] = frameRamp[10];
      else if (y <= 136) frameBuf[i] = frameRamp[4];
      else frameBuf[i] = frameRamp[1];
    }
  }
  // Tiny subtle recessed corner fasteners
  for (const [fx, fy] of [[19, 39], [144, 39], [19, 123], [144, 123]]) {
    frameBuf[fy * S + fx] = cScrew;
    frameBuf[fy * S + fx + 1] = cScrew;
    frameBuf[(fy + 1) * S + fx] = cScrew;
    frameBuf[(fy + 1) * S + fx + 1] = frameRamp[11];
  }

  // Cloud cluster definitions (wrap cleanly over span 160px!)
  const clouds = [
    { bx: 30, by: 66, puffs: [[0, -2, 16, 13], [-12, 4, 11, 9], [13, 3, 13, 10], [-20, 8, 8, 6], [22, 8, 9, 6]] },
    { bx: 94, by: 58, puffs: [[0, -1, 14, 11], [-11, 4, 10, 8], [12, 3, 11, 9], [19, 7, 7, 5]] },
    { bx: 146, by: 69, puffs: [[0, 0, 15, 11], [-13, 4, 10, 8], [12, 5, 11, 8]] }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cxOff = (t / N) * 160;
    const wxOff = (t / N) * 120;
    const sheenX = 10 + (t / N) * 185 - 24;
    u32.fill(0);

    // Draw frame & sky
    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (frameBuf[i]) u32[i] = frameBuf[i];
        else if (innerMask[i] && y <= HZ) u32[i] = skyBuf[i];
      }
    }

    // Scrolling volumetric cumulus clouds (right -> left)
    for (let c = 0; c < clouds.length; c++) {
      const cl = clouds[c];
      for (const wrap of [-160, 0, 160]) {
        const baseX = IX0 + ((cl.bx - cxOff + 320) % 160) - 22 + wrap;
        if (baseX < IX0 - 40 || baseX > IX1 + 40) continue;
        // Pass 1: shaded underside
        for (const [ox, oy, rx, ry] of cl.puffs) {
          const pcx = baseX + ox, pcy = cl.by + oy;
          for (let py = Math.max(IY0, Math.floor(pcy - ry)); py <= Math.min(HZ, Math.ceil(pcy + ry)); py++) {
            for (let px = Math.max(IX0, Math.floor(pcx - rx)); px <= Math.min(IX1, Math.ceil(pcx + rx)); px++) {
              const ex = (px - pcx) / rx, ey = (py - pcy) / ry;
              if (ex * ex + ey * ey > 1) continue;
              const i = py * S + px;
              if (!innerMask[i]) continue;
              u32[i] = ey > 0.35 ? cCloudSh : ey > -0.15 ? cCloudMid : cCloud;
            }
          }
        }
      }
    }

    // Scrolling coastal ocean waves with perspective whitecaps
    for (let y = HZ + 1; y <= IY1; y++) {
      const row = y * S;
      const v = (y - HZ) / (IY1 - HZ);
      const bmRow = (y & 3) << 2;
      const rowBand = ((y - HZ) % (v < 0.32 ? 5 : v < 0.65 ? 7 : 9)) === 0;
      const speed = 0.72 + v * 1.15;
      const freq = 0.165 - v * 0.055;
      for (let x = IX0; x <= IX1; x++) {
        const i = row + x;
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const wave = Math.sin((x + wxOff * speed) * freq + y * 0.88);
        const swell = Math.cos((x + wxOff * speed * 0.7) * freq * 0.65 - y * 0.45);
        let sv = clamp(v * 0.82 + 0.06 + (wave > 0.35 ? 0.12 : 0) + bm * 0.04, 0, 1);
        let col = seaRamp[Math.round(sv * 23)];
        if (rowBand && wave > (v < 0.4 ? 0.52 : 0.44)) {
          col = cFoam;
        } else if (v > 0.15 && swell > 0.78 && wave > 0.25 && ((x + y) & 1) === 0) {
          col = mixPack(col, cFoam, 0.7);
        }
        u32[i] = col;
      }
    }

    // Moving diagonal glass sheen reflection
    for (let y = IY0; y <= IY1; y++) {
      const sx = sheenX + (y - IY0) * 0.38;
      for (let dx = -5; dx <= 12; dx++) {
        const px = Math.round(sx + dx);
        if (px < IX0 || px > IX1) continue;
        const i = y * S + px;
        if (!innerMask[i]) continue;
        const inBand1 = dx >= -3 && dx <= 1;
        const inBand2 = dx >= 7 && dx <= 9;
        if (inBand1) u32[i] = mixPack(u32[i], cSheen, 0.32);
        else if (inBand2) u32[i] = mixPack(u32[i], cSheen, 0.20);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return train_window_coast_hi;
}
]);
