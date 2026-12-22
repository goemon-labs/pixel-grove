window.pixelBatch("3511-hi",[
function(){
const plane_window_clouds_hi = (() => {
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

  const skyRamp = makeRamp(['#0d2a69', '#1c4da1', '#4584d8', '#84bcf2', '#c2e1fc'], 32);
  const cloudRamp = makeRamp(['#8da3c2', '#b0c3dc', '#d2dfee', '#ebf2fa', '#ffffff'], 16);
  const bezelRamp = makeRamp(['#8896ae', '#aeb9cc', '#cdd5e3', '#e8edf5', '#f8fafd', '#ffffff'], 16);
  const wingRamp = makeRamp(['#66738a', '#8c99ad', '#bac5d6', '#e4eaf2', '#ffffff'], 12);
  const cOut = hex('#22293b'), cHole = hex('#3a4559'), cGlint = hex('#ffffff'), cGlintSoft = hex('#d9ecff');

  const inOuter = (x, y) => rrectIn(x, y, 28, 13, 135, 149, 44);
  const inGlass = (x, y) => rrectIn(x, y, 44, 29, 119, 133, 30);
  const inLip = (x, y) => rrectIn(x, y, 39, 24, 124, 138, 35);

  const innerMask = new Uint8Array(S * S);
  const bezelBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);

  for (let y = 12; y <= 150; y++) {
    for (let x = 27; x <= 136; x++) {
      const i = y * S + x;
      if (inGlass(x, y)) {
        innerMask[i] = 1;
        const v = clamp((y - 29) / 68, 0, 1);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
        continue;
      }
      if (inOuter(x, y)) {
        if (!rrectIn(x, y, 29, 14, 134, 148, 43)) { bezelBuf[i] = cOut; continue; }
        if (inLip(x, y)) {
          // Deep recessed oval cabin lip
          const lit = (82 - x) * 0.008 + (82 - y) * 0.012;
          bezelBuf[i] = bezelRamp[Math.round(clamp(0.28 + lit, 0, 1) * 15)];
        } else {
          // Smooth curved ivory-white aircraft cabin wall panel
          const nx = (x - 82) / 54, ny = (y - 81) / 68;
          const lit = clamp(0.68 - nx * 0.24 - ny * 0.30, 0, 1);
          bezelBuf[i] = bezelRamp[Math.round(lit * 15)];
        }
        continue;
      }
      if (inOuter(x - 1, y) || inOuter(x + 1, y) || inOuter(x, y - 1) || inOuter(x, y + 1)) {
        bezelBuf[i] = cOut;
      }
    }
  }

  // Subtle curved cabin shade groove along top of frame
  for (let x = 49; x <= 114; x++) {
    const i = 20 * S + x;
    if (bezelBuf[i] && bezelBuf[i] !== cOut) bezelBuf[i] = bezelRamp[6];
    if (bezelBuf[i + S] && bezelBuf[i + S] !== cOut) bezelBuf[i + S] = bezelRamp[12];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const off = (t / N) * 80;
    u32.fill(0);

    for (let y = 12; y <= 150; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = 27; x <= 136; x++) {
        const i = row + x;
        if (bezelBuf[i]) { u32[i] = bezelBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = skyBuf[i];
        // Billowing white cloud carpet drifting smoothly backward
        if (y >= 88) {
          const u = x + off;
          const ridge = 94.5 + Math.sin(u * 0.115) * 4.2 + Math.cos(u * 0.25) * 2.4;
          if (y >= ridge) {
            const d = y - ridge;
            const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
            const puff = Math.sin(u * 0.145) * 0.48 + Math.cos(y * 0.22) * 0.32 + Math.sin((u + y * 0.6) * 0.27) * 0.2;
            let cv = 0.85 - d * 0.018 + puff * 0.32 + bm * 0.04;
            if (d < 4.5) cv = 1.0;
            col = cloudRamp[Math.round(clamp(cv, 0, 1) * 15)];
          }
        }
        u32[i] = col;
      }
    }

    // Swept metallic aircraft wing & turbine nacelle peeking from right edge
    for (let x = 80; x <= 119; x++) {
      const f = (x - 80) / 39;
      const wy = 102 + f * 9.5;
      const thick = 3.2 + f * 4.2;
      for (let y = Math.floor(wy); y <= Math.ceil(wy + thick); y++) {
        const i = y * S + x;
        if (!innerMask[i]) continue;
        const v = (y - wy) / Math.max(1, thick);
        u32[i] = wingRamp[Math.round(clamp(1 - v * 0.85, 0, 1) * 11)];
      }
    }
    // Engine nacelle pod under wing
    const ex = 100, ey = 110;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / 49 + (dy * dy) / 20 > 1) continue;
        const i = (ey + dy) * S + (ex + dx);
        if (!innerMask[i]) continue;
        const lit = clamp(0.65 - dy * 0.12 - dx * 0.04, 0, 1);
        u32[i] = dx < -4 ? cHole : wingRamp[Math.round(lit * 11)];
      }
    }
    // Crisp specular wingtip flash
    const gPhase = t % 16;
    if (gPhase < 5) {
      const gi = 102 * S + 81;
      u32[gi] = cGlint;
      const r = gPhase < 3 ? 2 : 1;
      for (let d = 1; d <= r; d++) {
        if (innerMask[gi - d]) u32[gi - d] = d === 1 ? cGlint : cGlintSoft;
        if (innerMask[gi + d]) u32[gi + d] = d === 1 ? cGlint : cGlintSoft;
        if (innerMask[gi - d * S]) u32[gi - d * S] = d === 1 ? cGlint : cGlintSoft;
        if (innerMask[gi + d * S]) u32[gi + d * S] = d === 1 ? cGlint : cGlintSoft;
      }
    }

    // Subtle soft acrylic pane edge glare on upper-left arc
    for (let y = 36; y <= 76; y++) {
      const sx = 50 + (y - 36) * 0.25;
      const px = Math.round(sx);
      const i = y * S + px;
      if (innerMask[i]) u32[i] = mixPack(u32[i], cGlintSoft, 0.28);
      if (innerMask[i + 1]) u32[i + 1] = mixPack(u32[i + 1], cGlintSoft, 0.18);
    }

    // Tiny signature bleed-air breather hole at bottom center of pane
    const hi = 126 * S + 82;
    u32[hi] = cHole; u32[hi + 1] = cHole;
    u32[hi + S] = cHole; u32[hi + S + 1] = cHole;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plane_window_clouds_hi;
},
function(){
const rainy_cafe_window_hi = (() => {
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

  const X0 = 13, Y0 = 20, X1 = 150, Y1 = 142, RAD = 9;
  const IX0 = 26, IY0 = 33, IX1 = 137, IY1 = 129, IRAD = 4;

  const nightRamp = makeRamp(['#0e1529', '#192647', '#29406b', '#16213b'], 28);
  const woodRamp = makeRamp(['#231412', '#38211a', '#573426', '#7d4d35', '#a36b47'], 16);
  const cOut = hex('#1a1216'), cBld = hex('#0e1527');
  const cAmbOut = hex('#ff9133'), cAmbIn = hex('#ffe182'), cAmbCore = hex('#fff6c9');
  const cBluOut = hex('#46a8f0'), cBluIn = hex('#b8e6ff'), cBluCore = hex('#eaf7ff');
  const cDrop = hex('#c9eaff'), cDropTrail = hex('#6c94bd'), cDropDark = hex('#1d2e4d');

  const innerMask = new Uint8Array(S * S);
  const frameBuf = new Uint32Array(S * S);
  const nightBuf = new Uint32Array(S * S);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      if (rrectIn(x, y, IX0, IY0, IX1, IY1, IRAD)) {
        innerMask[i] = 1;
        const v = (y - IY0) / (IY1 - IY0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        let col = nightRamp[Math.round(clamp(v * 0.96 + bm * 0.04, 0, 1) * 27)];
        // Distant dark street building silhouettes & lamp posts
        if ((x < 57 && y > 58) || (x > 113 && y > 49) || (x >= 58 && x <= 79 && y > 84) || (x >= 84 && x <= 108 && y > 77)) {
          col = cBld;
        }
        if ((Math.abs(x - 40) <= 1 && y > 49 && y < 120) || (Math.abs(x - 100) <= 1 && y > 47 && y < 120)) col = cBld;
        nightBuf[i] = col;
        continue;
      }
      if (!rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1)) { frameBuf[i] = cOut; continue; }
      // Rich dark wood grain frame with bevelled molding & sill highlight
      const grain = sn(x * 0.09, y * 0.45);
      const grainV = sn(x * 0.45, y * 0.09);
      let wv = 0.46;
      if (y < IY0) wv = 0.72 - (y - Y0) / (IY0 - Y0) * 0.25 + (grain - 0.5) * 0.16;
      else if (x < IX0) wv = 0.66 - (x - X0) / (IX0 - X0) * 0.22 + (grainV - 0.5) * 0.16;
      else if (y > IY1) wv = 0.20 + (IY1 + 14 - y) / 14 * 0.28 + (grain - 0.5) * 0.14;
      else if (x > IX1) wv = 0.16 + (X1 - x) / (X1 - IX1) * 0.22 + (grainV - 0.5) * 0.14;
      // Inner bevel trim glow right around pane
      if (y === IY1 + 1 || y === IY1 + 2) wv = 0.90;
      else if (y === IY1 + 3) wv = 0.65;
      else if (x === IX0 - 1 || y === IY0 - 1) wv = 0.22;
      frameBuf[i] = woodRamp[Math.round(clamp(wv, 0, 1) * 15)];
    }
  }

  // Bokeh orbs matching 16bit warm orange & cool blue cafe street lights
  const bokeh = [
    [42, 67, 13.5, cAmbOut, cAmbIn, cAmbCore],
    [68, 86, 10.5, cBluOut, cBluIn, cBluCore],
    [98, 60, 14.8, cAmbOut, cAmbIn, cAmbCore],
    [118, 91, 11.2, cAmbOut, cAmbIn, cAmbCore],
    [55, 109, 12.2, cBluOut, cBluIn, cBluCore],
    [91, 111, 10.6, cAmbOut, cAmbIn, cAmbCore],
    [125, 66, 7.2, cBluOut, cBluIn, cBluCore]
  ];

  // Precomputed raindrops & beads on glass
  const drops = [];
  for (let i = 0; i < 16; i++) {
    const rx = IX0 + 5 + Math.floor(h2(i * 3, 4) * (IX1 - IX0 - 10));
    const speed = 1 + (i % 3 === 0 ? 2 : i % 2);
    const baseY = Math.floor(h2(i * 5, 12) * 96);
    drops.push([rx, baseY, speed, i % 4 === 0 ? 1 : 0]);
  }
  const beads = [];
  for (let i = 0; i < 24; i++) {
    const bx = IX0 + 4 + Math.floor(h2(i, 31) * (IX1 - IX0 - 8));
    const by = IY0 + 4 + Math.floor(h2(i, 47) * (IY1 - IY0 - 8));
    beads.push([bx, by]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (frameBuf[i]) u32[i] = frameBuf[i];
        else if (innerMask[i]) u32[i] = nightBuf[i];
      }
    }

    // Soft glowing out-of-focus street bokeh circles
    for (let k = 0; k < bokeh.length; k++) {
      const [bx, by, br, cOutB, cInB, cCore] = bokeh[k];
      const wobble = Math.sin(ph + k * 1.3) * 0.7;
      const r = br + (k % 2 === 0 ? pulse * 1.1 : wobble);
      const rMax = Math.ceil(r);
      for (let dy = -rMax; dy <= rMax; dy++) {
        const py = by + dy;
        if (py < IY0 || py > IY1) continue;
        for (let dx = -rMax; dx <= rMax; dx++) {
          const px = bx + dx;
          if (px < IX0 || px > IX1) continue;
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const i = py * S + px;
          const f = d / r;
          const col = f < 0.36 ? cCore : f < 0.65 ? cInB : cOutB;
          const alpha = f < 0.55 ? 0.92 : f < 0.82 ? 0.68 : (1 - (f - 0.82) / 0.18) * 0.45;
          u32[i] = mixPack(u32[i], col, alpha);
        }
      }
    }

    // Static tiny condensation beads catching light
    for (let k = 0; k < beads.length; k++) {
      const [bx, by] = beads[k];
      const i = by * S + bx;
      u32[i] = cDropTrail;
      u32[i + 1] = cDrop;
    }

    // Sliding raindrops with glistening curved wet trails
    for (let k = 0; k < drops.length; k++) {
      const [rx, baseY, speed, big] = drops[k];
      const ry = IY0 + ((baseY + t * speed * 2) % (IY1 - IY0 + 1));
      const trailLen = big ? 18 : 12;
      for (let tr = 1; tr <= trailLen; tr++) {
        const ty = ry - tr;
        if (ty < IY0) break;
        const i = ty * S + rx + (Math.round(Math.sin(ty * 0.18 + k) * 0.5));
        if (innerMask[i]) {
          const fade = 1 - tr / trailLen;
          if (fade > 0.25 || (tr & 1) === 0) u32[i] = mixPack(u32[i], cDropTrail, fade * 0.72);
        }
      }
      // Teardrop lens highlight
      const i0 = ry * S + rx;
      if (innerMask[i0]) u32[i0] = cDrop;
      if (innerMask[i0 + S]) u32[i0 + S] = cDrop;
      if (innerMask[i0 + 1]) u32[i0 + 1] = cDropDark;
      if (big && innerMask[i0 + S + 1]) u32[i0 + S + 1] = cDrop;
      if (big && innerMask[i0 - 1]) u32[i0 - 1] = cDropTrail;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainy_cafe_window_hi;
},
function(){
const porthole_blue_sea_hi = (() => {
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

  const CX = 82, CY = 82, R_IN = 46, R_OUT = 67;
  const brassRamp = makeRamp(['#3d2614', '#6b441e', '#a87528', '#e3b242', '#ffea9a', '#fff8d4'], 24);
  const skyRamp = makeRamp(['#2371d6', '#56a4f0', '#96d0fa', '#d2eeff'], 24);
  const seaRamp = makeRamp(['#0b3e73', '#125e9e', '#2082c4', '#4eb2dc', '#88d6eb'], 24);
  const cOut = hex('#241812'), cCloud = hex('#ffffff'), cCloudSh = hex('#d5ecfa'), cFoam = hex('#f7fcff'), cSheen = hex('#e2f6ff');

  const innerMask = new Uint8Array(S * S);
  const ringBuf = new Uint32Array(S * S);

  // Precompute riveted brushed brass circular porthole frame
  for (let y = 12; y <= 152; y++) {
    for (let x = 12; x <= 152; x++) {
      const dx = x - CX, dy = y - CY;
      const d = Math.hypot(dx, dy);
      const i = y * S + x;
      if (d <= R_IN) { innerMask[i] = 1; continue; }
      if (d <= R_OUT) {
        if (d > R_OUT - 1.5) { ringBuf[i] = cOut; continue; }
        const lit = clamp((-dx * 0.55 - dy * 0.78) / 72 + 0.52, 0, 1);
        let bv = lit;
        // Raised concentric chamfered inner & outer rims
        if (d < R_IN + 3.2) bv = clamp(0.18 + (d - R_IN) * 0.08 + lit * 0.25, 0, 1);
        else if (d < R_IN + 5.6) bv = clamp(lit * 1.15 + 0.14, 0, 1);
        else if (d > R_OUT - 4.5) bv = clamp(0.16 + lit * 0.35, 0, 1);
        else if (d > R_OUT - 7.0) bv = clamp(lit * 0.92 - 0.08, 0, 1);
        // Subtle brushed radial grain
        const brush = Math.sin(Math.atan2(dy, dx) * 18) * 0.03;
        ringBuf[i] = brassRamp[Math.round(clamp(bv + brush, 0, 1) * 23)];
      }
    }
  }

  // 8 domed brass rivets around ring
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    const rx = Math.round(CX + Math.cos(a) * 56.5);
    const ry = Math.round(CY + Math.sin(a) * 56.5);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.6) continue;
        const i = (ry + dy) * S + (rx + dx);
        if (d > 2.8) ringBuf[i] = brassRamp[2];
        else {
          const lit = clamp(0.65 - dx * 0.18 - dy * 0.22, 0, 1);
          ringBuf[i] = brassRamp[Math.round(lit * 23)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const roll = Math.sin(ph) * 0.145;
    const heave = Math.sin(ph) * 4.8;
    u32.fill(0);

    for (let y = 12; y <= 152; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = 12; x <= 152; x++) {
        const i = row + x;
        if (ringBuf[i]) { u32[i] = ringBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const hz = 84 + heave + (x - CX) * roll;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        let col;
        if (y < hz) {
          const v = clamp((y - (CY - R_IN)) / Math.max(1, hz - (CY - R_IN)), 0, 1);
          col = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 23)];
          // Fluffy small summer cloud drifting gently above horizon
          const clx = x - Math.sin(ph * 0.5) * 4;
          const cly = y - heave * 0.4;
          const d1 = Math.hypot((clx - 66) / 1.5, cly - 59);
          const d2 = Math.hypot((clx - 78) / 1.35, cly - 62);
          const d3 = Math.hypot((clx - 56) / 1.2, cly - 63);
          if (d1 < 10.5 || d2 < 8.5 || d3 < 6.5) {
            col = cly > 64 ? cCloudSh : cCloud;
          }
        } else {
          const v = clamp((y - hz) / Math.max(1, (CY + R_IN) - hz), 0, 1);
          col = seaRamp[Math.round(clamp(v * 0.9 + bm * 0.035, 0, 1) * 23)];
          const rowH = ((y - Math.round(hz)) % (v < 0.35 ? 5 : 8)) === 0;
          const wv = Math.sin((x - t * 2.0) * (0.18 - v * 0.06) + y * 0.95);
          if (rowH && wv > 0.52) col = cFoam;
          else if (v < 0.25 && wv > 0.72 && ((x + y) & 1) === 0) col = cFoam;
        }
        // Curved glass reflection crescent along upper-left interior arc
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > 34 && d < 42 && dx < -8 && dy < -4) {
          col = mixPack(col, cSheen, 0.24);
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porthole_blue_sea_hi;
},
function(){
const cabin_window_snow_hi = (() => {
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

  const X0 = 13, Y0 = 18, X1 = 150, Y1 = 145;
  const IX0 = 24, IY0 = 29, IX1 = 139, IY1 = 134;
  const skyRamp = makeRamp(['#24385e', '#466494', '#7e9ec9', '#b8cde8', '#ddeaf9'], 32);
  const woodRamp = makeRamp(['#2b1811', '#46281b', '#6d4128', '#9c623a', '#c98a52'], 16);
  const firRamp = makeRamp(['#132626', '#1e3c38', '#2e574a', '#43735e'], 10);
  const snowRamp = makeRamp(['#a8c2e0', '#d0e2f7', '#ebf4ff', '#ffffff'], 10);
  const cOut = hex('#1e1416'), cWarm = hex('#f7c15e'), cWarmSoft = hex('#d98d3c');
  const cFlake = hex('#ffffff'), cFlakeSoft = hex('#e2eefa');

  const paneMask = new Uint8Array(S * S);
  const sceneBuf = new Uint32Array(S * S);
  const frameBuf = new Uint32Array(S * S);

  for (let y = IY0; y <= IY1; y++) {
    for (let x = IX0; x <= IX1; x++) {
      const i = y * S + x;
      paneMask[i] = 1;
      const v = (y - IY0) / (IY1 - IY0);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      sceneBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.035, 0, 1) * 31)];
    }
  }

  // Soft snowy hills in distant background
  for (let x = IX0; x <= IX1; x++) {
    const hy = Math.round(112 - Math.sin(x * 0.045) * 8 - Math.cos(x * 0.09) * 4);
    for (let y = hy; y <= IY1; y++) {
      const d = y - hy;
      sceneBuf[y * S + x] = snowRamp[Math.round(clamp(0.85 - d * 0.03, 0, 1) * 9)];
    }
  }

  // Snow-laden fir trees outside the wooden cross mullions
  const firs = [[49, 44, 21, 74], [80, 56, 17, 62], [110, 38, 23, 80]];
  for (const [fx, top, maxW, height] of firs) {
    const tiers = 5;
    for (let tr = 0; tr < tiers; tr++) {
      const ty = top + Math.floor((tr / tiers) * (height - 14));
      const th = Math.floor(height / tiers) + 7;
      const tw = Math.round((0.42 + (tr / tiers) * 0.65) * maxW);
      for (let dy = 0; dy < th; dy++) {
        const f = dy / (th - 1);
        const hw = Math.round(f * tw + Math.sin(dy * 0.7) * 1.4);
        for (let dx = -hw; dx <= hw; dx++) {
          const px = fx + dx, py = ty + dy;
          if (px < IX0 || px > IX1 || py < IY0 || py > IY1) continue;
          const i = py * S + px;
          const bm = B4[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
          // Thick soft snow pillows resting on upper half of every bough
          if (f < 0.42 + Math.sin(dx * 0.35 + tr) * 0.14) {
            sceneBuf[i] = snowRamp[Math.round(clamp(0.95 - f * 0.55 - (dx > 0 ? 0.12 : 0) + bm * 0.05, 0, 1) * 9)];
          } else {
            sceneBuf[i] = firRamp[Math.round(clamp((dx < 0 ? 0.75 : 0.28) - (f > 0.85 ? 0.22 : 0) + bm * 0.06, 0, 1) * 9)];
          }
        }
      }
    }
  }

  // Snow pillows perched on bottom sill & cross bar ledge
  for (let x = IX0; x <= IX1; x++) {
    const sh = Math.round(5.2 + Math.sin(x * 0.11) * 2.2 + Math.cos(x * 0.24) * 1.0);
    for (let y = IY1 - sh; y <= IY1; y++) {
      sceneBuf[y * S + x] = y === IY1 - sh ? snowRamp[9] : y < IY1 - 2 ? snowRamp[7] : snowRamp[4];
    }
    const barSh = Math.round(2.4 + Math.sin(x * 0.14 + 0.8) * 1.1);
    for (let y = 78 - barSh; y <= 78; y++) {
      if (Math.abs(x - 82) > 4 && paneMask[y * S + x]) sceneBuf[y * S + x] = y === 78 - barSh ? snowRamp[9] : snowRamp[6];
    }
  }

  // Thick warm timber frame + cross mullions
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const i = y * S + x;
      const isEdge = x === X0 || x === X1 || y === Y0 || y === Y1;
      if (isEdge) { frameBuf[i] = cOut; continue; }
      const inPane = x >= IX0 && x <= IX1 && y >= IY0 && y <= IY1;
      const inCross = (x >= 78 && x <= 85) || (y >= 78 && y <= 85);
      if (inPane && !inCross) continue;
      const grain = sn(x * 0.1, y * 0.45);
      const grainV = sn(x * 0.45, y * 0.1);
      let wv = 0.52;
      if (y < IY0) wv = 0.72 + (grain - 0.5) * 0.18;
      else if (x < IX0) wv = 0.68 + (grainV - 0.5) * 0.18;
      else if (y > IY1) wv = 0.34 + (grain - 0.5) * 0.15;
      else if (x > IX1) wv = 0.24 + (grainV - 0.5) * 0.15;
      else if (x === 78 || y === 78 || x === 79 || y === 79) wv = 0.80;
      else if (x === 85 || y === 85 || x === 84 || y === 84) wv = 0.18;
      else wv = 0.50 + ((x >= 78 && x <= 85) ? grainV - 0.5 : grain - 0.5) * 0.16;
      frameBuf[i] = woodRamp[Math.round(clamp(wv, 0, 1) * 15)];
    }
  }

  // Precomputed falling snowflakes
  const W = IX1 - IX0 + 1, H = IY1 - IY0 + 1;
  const flakes = [];
  for (let i = 0; i < 48; i++) {
    const bx = Math.floor(h2(i * 3, 3) * W);
    const by = Math.floor(h2(i * 7, 8) * H);
    const sy = 1 + (i % 2);
    flakes.push([bx, by, sy, i % 6 === 0 ? 2 : i % 3 === 0 ? 1 : 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const glow = Math.sin(ph * 2) * 0.5 + 0.5;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (paneMask[i]) u32[i] = sceneBuf[i];
      }
    }

    // Falling snow drifting diagonally right-down across fir trees
    for (let k = 0; k < flakes.length; k++) {
      const [bx, by, sy, sz] = flakes[k];
      const fx = IX0 + ((bx + Math.round((t * W) / N / 4)) % W);
      const fy = IY0 + ((by + Math.round((t * sy * H) / N)) % H);
      const i = fy * S + fx;
      if (paneMask[i]) {
        if (sz === 2) {
          u32[i] = cFlake;
          if (paneMask[i + 1]) u32[i + 1] = cFlakeSoft;
          if (paneMask[i + S]) u32[i + S] = cFlakeSoft;
          if (paneMask[i - 1]) u32[i - 1] = cFlakeSoft;
          if (paneMask[i - S]) u32[i - S] = cFlakeSoft;
        } else if (sz === 1) {
          u32[i] = cFlake;
          if (paneMask[i + 1]) u32[i + 1] = cFlakeSoft;
        } else {
          u32[i] = cFlakeSoft;
        }
      }
    }

    // Wooden frame + warm pulsing hearth-light glow along lower-left corner & sill
    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        let col = frameBuf[i];
        if (!col) continue;
        if (col !== cOut) {
          const dWarm = Math.hypot((x - 36) / 1.4, y - 135);
          if (y === IY1 + 1 || y === IY1 + 2) {
            col = mixPack(col, cWarm, 0.35 + glow * 0.45);
          } else if (dWarm < 42) {
            const k = (1 - dWarm / 42) * (0.18 + glow * 0.32);
            col = mixPack(col, cWarmSoft, k);
          }
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cabin_window_snow_hi;
},
function(){
const sleeper_train_night_hi = (() => {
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

  const X0 = 11, Y0 = 20, X1 = 152, Y1 = 142, RAD = 18;
  const IX0 = 22, IY0 = 31, IX1 = 141, IY1 = 131, IRAD = 11;
  const skyRamp = makeRamp(['#0a122a', '#14234a', '#21386b', '#2c4880'], 28);
  const frameRamp = makeRamp(['#171c2e', '#262d47', '#3c4766', '#5d6c91', '#7888ad'], 14);
  const cOut = hex('#0e101c'), cForest = hex('#0b1421'), cForestFar = hex('#101d33');
  const cMoon = hex('#fff4c4'), cMoonEdge = hex('#e0d5a4'), cStar = hex('#dce7ff'), cStarDim = hex('#7993c9');
  const cLamp = hex('#ffbd54'), cLampHi = hex('#fff0b3');

  const innerMask = new Uint8Array(S * S);
  const frameBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const moonX = 111, moonY = 54;

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!rrectIn(x, y, X0, Y0, X1, Y1, RAD)) continue;
      const i = y * S + x;
      if (rrectIn(x, y, IX0, IY0, IX1, IY1, IRAD)) {
        innerMask[i] = 1;
        // Pleated sleeper car shade header at top edge
        if (y <= 41) {
          const pleat = Math.sin((y - 31) * 1.45) * 0.5 + 0.5;
          frameBuf[i] = y === 41 ? frameRamp[9] : frameRamp[Math.round(2 + pleat * 5)];
          continue;
        }
        const v = clamp((y - 42) / 62, 0, 1);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        const dMoon = Math.hypot(x - moonX, y - moonY);
        const halo = Math.max(0, 1 - dMoon / 30);
        let col = skyRamp[Math.round(clamp(v * 0.92 + halo * halo * 0.32 + bm * 0.035, 0, 1) * 27)];
        const dCut = Math.hypot(x - (moonX + 5.6), y - (moonY - 2.6));
        if (dMoon <= 11.4 && dCut > 10.4) col = dMoon > 10.4 ? cMoonEdge : cMoon;
        skyBuf[i] = col;
        continue;
      }
      if (!rrectIn(x, y, X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, RAD - 1)) { frameBuf[i] = cOut; continue; }
      const nx = (x - 82) / 70, ny = (y - 81) / 62;
      let fv = clamp(0.45 - nx * 0.25 - ny * 0.28, 0, 1);
      if (y < IY0 && y > Y0 + 2) fv = Math.max(fv, 0.72);
      if (x < IX0 && x > X0 + 2) fv = Math.max(fv, 0.65);
      frameBuf[i] = frameRamp[Math.round(fv * 13)];
    }
  }

  // Stars in visible night sky
  const stars = [];
  for (let i = 0; i < 42; i++) {
    const sx = IX0 + 4 + Math.floor(h2(i * 3, 6) * (IX1 - IX0 - 8));
    const sy = 44 + Math.floor(h2(i * 5, 14) * 44);
    if (Math.hypot(sx - moonX, sy - moonY) < 15) continue;
    if (innerMask[sy * S + sx] && !frameBuf[sy * S + sx]) {
      stars.push([sx, sy, (i * 7) % 10]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const offFar = Math.round((t / N) * 144);
    const offNear = Math.round((t / N) * 144 * 2);
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (frameBuf[i]) u32[i] = frameBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Gently twinkling stars
    const ts = Math.floor(t / 6);
    for (let s = 0; s < stars.length; s++) {
      const [sx, sy, p] = stars[s];
      u32[sy * S + sx] = (ts + p) % 5 === 0 ? cStar : cStarDim;
    }

    // Far rolling hill silhouettes moving left smoothly
    for (let x = IX0; x <= IX1; x++) {
      const wx = x + offFar;
      const fh = Math.round(92 - Math.sin(wx * 0.044) * 6.5 - Math.cos(wx * 0.13) * 3.0);
      for (let y = fh; y <= IY1; y++) {
        const i = y * S + x;
        if (innerMask[i] && !frameBuf[i]) u32[i] = cForestFar;
      }
    }

    // Near pine forest silhouette + tiny distant warm town lights scrolling left
    for (let x = IX0; x <= IX1; x++) {
      const wx = x + offNear;
      const th = Math.round(103 - Math.abs(Math.sin(wx * 0.11)) * 15 - Math.abs(Math.cos(wx * 0.27)) * 7);
      for (let y = th; y <= IY1; y++) {
        const i = y * S + x;
        if (innerMask[i] && !frameBuf[i]) u32[i] = cForest;
      }
      // Subtle distant village lights twinkling along valley line
      const m1 = ((wx % 48) + 48) % 48;
      if (m1 === 0 && th > 90) {
        const ly = 109;
        const i = ly * S + x;
        if (innerMask[i] && !frameBuf[i]) {
          u32[i] = cLampHi;
          if (innerMask[i + 1] && !frameBuf[i + 1]) u32[i + 1] = cLamp;
        }
      }
      const m2 = (((wx + 19) % 64) + 64) % 64;
      if (m2 === 0 && th > 88) {
        const ly = 113;
        const i = ly * S + x;
        if (innerMask[i] && !frameBuf[i]) u32[i] = cLamp;
      }
    }

    // Subtle soft cool reflection streak on dark pane glass
    const gx = 38 + Math.round(Math.sin(t * Math.PI * 2 / N) * 2.5);
    for (let y = 44; y <= 118; y++) {
      const px = gx + Math.round((y - 44) * 0.24);
      const i = y * S + px;
      if (innerMask[i] && !frameBuf[i]) u32[i] = mixPack(u32[i], cStarDim, 0.12);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleeper_train_night_hi;
},
function(){
const savannah_golden_dusk_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 102;
  const skyRamp = makeRamp(['#661e24', '#a83324', '#de6128', '#f59e33', '#ffd86e'], 40);
  const sunRamp = makeRamp(['#db3a23', '#f2622e', '#ff9645', '#ffd878'], 16);
  const groundRamp = makeRamp(['#3c1c15', '#6e341c', '#a85c22', '#cf822b'], 16);
  const cOut = hex('#1e1217'), cHi = hex('#ffd96e'), cLo = hex('#472219');
  const cSil = hex('#1a0f10'), cSilEdge = hex('#3d1c14'), cCloud = hex('#c44b23'), cCloudLit = hex('#e87833');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const grassTufts = [];
  for (let x = X0 + 2; x <= X1 - 2; x += 2) {
    grassTufts.push([x, 8 + Math.floor(h2(x, 7) * 9), h2(x, 19) * Math.PI * 2, x % 4 === 0 ? 1 : 0]);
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
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (y < HZ) {
        const v = (y - Y0) / (HZ - Y0);
        let col = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 39)];
        // Giant red-orange setting sun disc
        const sx = x - 74, sy = y - 86;
        const d = Math.hypot(sx / 1.04, sy);
        if (d <= 25.5) {
          const sf = clamp(1 - (y - 60) / 42, 0, 1);
          col = sunRamp[Math.round(clamp(sf * 0.88 + bm * 0.05, 0, 1) * 15)];
        }
        staticBuf[i] = col;
      } else {
        const v = (y - HZ) / (Y1 - HZ);
        staticBuf[i] = groundRamp[Math.round(clamp((1 - v) * 0.92 + bm * 0.04, 0, 1) * 15)];
      }
    }
  }

  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const i = y * S + x;
    if (innerMask[i]) u32[i] = c;
  }
  function thickLine(x0, y0, x1, y1, r, c) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const f = s / Math.max(1, steps);
      const px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.3) plot(px + dx, py + dy, c);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) plot(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cOff = (t / N) * 144;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Thin drifting dusk cloud bands gliding across the giant sun
    for (const [bx, by, len, h] of [[18, 71, 36, 3], [86, 84, 34, 3], [134, 92, 42, 4]]) {
      const cx0 = X0 + ((bx - cOff + 288) % 144);
      for (const ox of [cx0, cx0 - 144]) {
        for (let dy = 0; dy < h; dy++) {
          const pad = dy === 0 ? 3 : dy === h - 1 ? 5 : 0;
          const col = dy === h - 1 ? cCloudLit : cCloud;
          for (let x = Math.round(ox + pad); x <= Math.round(ox + len - pad); x++) {
            if (x > X0 && x < X1) u32[(by + dy) * S + x] = col;
          }
        }
      }
    }

    // Gently rippling savannah grass blades & mid-ground tufts
    for (let k = 0; k < grassTufts.length; k++) {
      const [gx, gh, phase, hasMid] = grassTufts[k];
      const sw = Math.sin(ph + gx * 0.11 + phase) * 3.0;
      const baseY = HZ + 1 + (k % 4);
      for (let s = 0; s <= gh; s++) {
        const f = s / gh;
        plot(gx + sw * f * f, baseY - s, s < 2 ? cSilEdge : cSil);
      }
      if (hasMid) {
        const my = 114 + (gx % 9);
        const ms = Math.sin(ph + gx * 0.13) * 1.8;
        plot(gx, my, cSilEdge);
        plot(gx + ms * 0.5, my - 2, cSil);
        plot(gx + ms, my - 4, cSil);
      }
    }

    // Iconic flat-topped silhouette acacia tree with graceful branching & swaying crown
    const tx = 109, base = 114;
    thickLine(tx, base, tx - 4, 80, 2.0, cSil);
    thickLine(tx - 2, 85, tx - 24, 67, 1.3, cSil);
    thickLine(tx - 2, 85, tx + 19, 69, 1.3, cSil);
    thickLine(tx - 3, 81, tx - 7, 64, 1.2, cSil);
    thickLine(tx - 15, 74, tx - 17, 65, 0.9, cSil);
    thickLine(tx + 10, 75, tx + 14, 66, 0.9, cSil);
    const tipSway = Math.sin(ph) * 2.1;
    ell(107 + tipSway, 64, 34, 4.8, cSil);
    ell(92 + tipSway, 65.5, 19, 3.6, cSil);
    ell(122 + tipSway, 65.5, 16, 3.2, cSil);
    ell(107 + tipSway, 61.5, 22, 3.0, cSil);
    // Crisp tiny dark foliage fringe pixels along umbrella rim
    for (let dx = -30; dx <= 30; dx += 3) {
      plot(107 + tipSway + dx, 63.5 + (dx & 1 ? 4 : 3), cSil);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return savannah_golden_dusk_hi;
},
function(){
const fjord_emerald_bay_hi = (() => {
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
  const skyRamp = makeRamp(['#5d8da8', '#8bb5c7', '#bdd9e3', '#e2eff2'], 28);
  const waterRamp = makeRamp(['#0d3f45', '#176266', '#2b8e8b', '#52b5a8', '#8fd1d4'], 24);
  const cliffRamp = makeRamp(['#1e2928', '#2d3d3a', '#435750', '#5d7366', '#79917e', '#93ab8f'], 16);
  const cOut = hex('#141f24'), cHi = hex('#8ab08f'), cLo = hex('#0e3c42');
  const cSnow = hex('#e2eff2'), cFall = hex('#e8f8fb'), cFallAlt = hex('#9fd4de');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const cliffBuf = new Uint32Array(S * S);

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
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 27)];
      }
    }
  }

  // Distant snow-capped fjord peak closing the horizon
  for (let x = 48; x <= 116; x++) {
    const py = Math.round(HZ - Math.max(0, 24 - Math.abs(x - 82) * 0.85) + Math.sin(x * 0.25) * 1.3);
    for (let y = py; y <= HZ; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - py;
      skyBuf[i] = d < 5 + Math.sin(x * 0.35) * 1.6 ? cSnow : cliffRamp[Math.round(clamp(0.65 - d * 0.025, 0.2, 0.7) * 15)];
    }
  }

  // Dramatic left & right towering mossy fjord cliff walls
  for (let y = 26; y <= 132; y++) {
    const rEdge = Math.round(62 - (y - 26) * 0.13 + Math.sin(y * 0.12) * 4.8 + Math.cos(y * 0.29) * 1.8);
    for (let x = X0; x <= rEdge; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const top = y < 37 + Math.sin(x * 0.16) * 3.8;
      const dist = rEdge - x;
      const crag = sn(x * 0.14, y * 0.11);
      const streak = Math.sin((x + y * 0.38) * 0.36) * 0.08;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let cv = top ? 0.90 : dist < 5 ? 0.68 - dist * 0.04 : 0.24 + crag * 0.38 + streak;
      cliffBuf[i] = cliffRamp[Math.round(clamp(cv + bm * 0.05, 0, 1) * 15)];
    }
  }
  for (let y = 30; y <= 136; y++) {
    const lEdge = Math.round(101 + (y - 30) * 0.15 + Math.cos(y * 0.125) * 4.8 + Math.sin(y * 0.27) * 1.8);
    for (let x = lEdge; x <= X1; x++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const top = y < 42 + Math.cos(x * 0.14) * 3.8;
      const dist = x - lEdge;
      const crag = sn(x * 0.14 + 21, y * 0.11);
      const streak = Math.sin((x - y * 0.34) * 0.34) * 0.08;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let cv = top ? 0.88 : dist < 5 ? 0.62 - dist * 0.04 : 0.20 + crag * 0.36 + streak;
      cliffBuf[i] = cliffRamp[Math.round(clamp(cv + bm * 0.05, 0, 1) * 15)];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        if (cliffBuf[i]) { u32[i] = cliffBuf[i]; continue; }
        if (y <= HZ) { u32[i] = skyBuf[i]; continue; }
        // Mirror-calm emerald fjord water winding deep into valley
        const v = (y - HZ) / (Y1 - HZ);
        const center = 82 + Math.sin(v * 2.2) * 6.5;
        const edge = Math.abs(x - center) / (13 + v * 46);
        const rip = Math.sin(y * 0.72 - ph * 2 + x * 0.08);
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        let wv = edge > 0.74 ? 0.06 : (1 - v * 0.75) * 0.72 + bm * 0.04;
        let col = waterRamp[Math.round(clamp(wv, 0, 1) * 23)];
        // Soft water reflection shimmer bands
        if (edge < 0.68 && (y & 1) === 0 && rip > 0.68) col = mixPack(col, cFallAlt, 0.75);
        // Vertical reflected white waterfall ribbon on water below cliff
        if (y > 103 && Math.abs(x - 46) < 4.5 - v * 1.2 && rip > -0.25) {
          col = mixPack(col, cFallAlt, 0.65);
        }
        u32[i] = col;
      }
    }

    // Flowing white waterfall down left cliff face
    for (let y = 40; y <= 104; y++) {
      const sway = Math.round(Math.sin(y * 0.14) * 0.8);
      for (let dx = -2; dx <= 2; dx++) {
        const drop = (y - t * 2 + dx * 3) & 7;
        const col = Math.abs(dx) <= 1 ? (drop < 4 ? cFall : cFallAlt) : cFallAlt;
        if (Math.abs(dx) < 2 || drop < 5) {
          u32[y * S + (46 + sway + dx)] = col;
        }
      }
    }

    // Animated frothy splash mist at waterfall base
    const mw = 6.5 + Math.sin(ph * 2) * 2.1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -Math.ceil(mw); dx <= Math.ceil(mw); dx++) {
        const d = (dx * dx) / (mw * mw) + (dy * dy) / 10;
        if (d <= 1) {
          const i = (104 + dy) * S + (46 + dx);
          if (innerMask[i]) u32[i] = mixPack(u32[i], cFall, clamp(1 - d * 0.7, 0.2, 0.95));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fjord_emerald_bay_hi;
},
function(){
const red_canyon_sunset_hi = (() => {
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
  const skyRamp = makeRamp(['#42214e', '#7c3560', '#c75e56', '#f79f61', '#ffd68c'], 32);
  const rockRamp = makeRamp(['#3c1617', '#66241d', '#993a24', '#c95c2d', '#e8823c', '#f8b25d', '#ffe09b'], 24);
  const cOut = hex('#211218'), cHi = hex('#f7a652'), cLo = hex('#4f1d1b'), cMist = hex('#fce0c7');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const staticBuf = new Uint32Array(S * S);
  const stepL = new Int16Array(S);
  const stepR = new Int16Array(S);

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
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Far stratified canyon wall filling central gorge
  for (let x = 48; x <= 116; x++) {
    const top = Math.round(66 + Math.sin(x * 0.12) * 3.0 + (x > 74 && x < 92 ? 3 : 0));
    for (let y = top; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const strata = Math.sin(y * 0.52 + (x > 82 ? 1.4 : 0) + sn(x * 0.1, y * 0.15) * 1.2);
      const rv = clamp(0.18 + (strata * 0.5 + 0.5) * 0.30 + (1 - (y - top) / 85) * 0.14, 0, 1);
      staticBuf[i] = rockRamp[Math.round(rv * 23)];
    }
  }

  // Stepped canyon cliff contours
  for (let y = 34; y <= Y1; y++) {
    const ledgeL = (y % 15 < 6) ? 4.5 : (y % 15 < 10 ? 1.5 : 0);
    stepL[y] = Math.round(28 + (y - 34) * 0.35 + ledgeL + Math.sin(y * 0.16) * 2.2);
    const ledgeR = ((y + 5) % 14 < 6) ? 4.5 : ((y + 5) % 14 < 10 ? 1.5 : 0);
    stepR[y] = Math.round(135 - (y - 34) * 0.35 - ledgeR - Math.cos(y * 0.17) * 2.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    const cx = Math.sin(ph) * 11.5;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = staticBuf[i];
        // Drifting thin white clouds weaving through canyon gorge
        if (y >= 68 && y <= 96 && x >= 44 && x <= 120) {
          const bm = B4[bmRow | (x & 3)] / 16;
          const w = Math.sin((x + cx) * 0.095 + y * 0.34);
          const band1 = Math.abs(y - 76);
          const band2 = Math.abs(y - 88);
          if (band1 < 4.2 && w > 0.12) {
            const a = (1 - band1 / 4.2) * (w - 0.12) * 0.85;
            if (a > 0.1 || bm < a * 3) col = mixPack(col, cMist, clamp(a, 0, 0.72));
          }
          if (band2 < 3.6 && w < -0.22) {
            const a = (1 - band2 / 3.6) * (-w - 0.22) * 0.8;
            if (a > 0.1 || bm < a * 3) col = mixPack(col, cMist, clamp(a, 0, 0.65));
          }
        }
        // Steep stratified left & right canyon cliffs with pulsing golden sunset rim light
        if (y >= 34) {
          if (x <= stepL[y]) {
            const d = stepL[y] - x;
            const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
            const s1 = Math.sin(y * 0.44 + sn(x * 0.07, y * 0.18) * 1.4);
            const crack = sn(x * 0.28, y * 0.11);
            let rv = 0.24 + (s1 * 0.5 + 0.5) * 0.38 - (crack > 0.74 ? 0.14 : 0);
            if (d <= 2) rv = 0.74 + pulse * 0.24;
            else if (d <= 6) rv = Math.max(rv, 0.60 + pulse * 0.16);
            col = rockRamp[Math.round(clamp(rv + bm * 0.05, 0, 1) * 23)];
          } else if (x >= stepR[y]) {
            const d = x - stepR[y];
            const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
            const s1 = Math.sin((y + 4) * 0.43 + sn(x * 0.07 + 19, y * 0.18) * 1.4);
            const crack = sn(x * 0.26 + 9, y * 0.11);
            let rv = 0.18 + (s1 * 0.5 + 0.5) * 0.34 - (crack > 0.74 ? 0.14 : 0);
            if (d <= 2) rv = 0.70 + pulse * 0.26;
            else if (d <= 6) rv = Math.max(rv, 0.56 + pulse * 0.16);
            col = rockRamp[Math.round(clamp(rv + bm * 0.05, 0, 1) * 23)];
          }
        }
        u32[i] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_canyon_sunset_hi;
},
function(){
const lavender_hill_breeze_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.35;
  }

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11;
  const skyRamp = makeRamp(['#3c91eb', '#6fb9f8', '#aae0ff', '#daf4ff'], 28);
  const lavRamp = makeRamp(['#3b1f5e', '#5d3291', '#854dc4', '#b07de3', '#d9b8ff', '#efe0ff'], 20);
  const grassRamp = makeRamp(['#3a572c', '#547d3d', '#78a64e', '#93bd64'], 12);
  const cOut = hex('#211833'), cHi = hex('#eef7ff'), cLo = hex('#47286e'), cCloud = hex('#ffffff'), cCloudSh = hex('#e0f0fc');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const slopeY = new Int16Array(S);
  const speck = new Float32Array(S * S);

  for (let x = X0; x <= X1; x++) {
    slopeY[x] = Math.round(66 + Math.pow((x - 82) / 70, 2) * 11);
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
      if (y <= slopeY[x] + 2) {
        const v = clamp((y - Y0) / 52, 0, 1);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 27)];
      }
      speck[i] = h2(x * 3, y * 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = X0 + ((t / N) * 164) % 164;
    const vx = 82, vy = 57;
    u32.fill(0);

    // Sky + drifting soft white clouds
    for (let y = Y0; y <= 78; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i] || y >= slopeY[x]) continue;
        let col = skyBuf[i];
        for (const ox of [cx, cx - 164]) {
          const d1 = Math.hypot((x - ox) / 1.5, y - 43);
          const d2 = Math.hypot((x - (ox - 10)) / 1.4, y - 46);
          const d3 = Math.hypot((x - (ox + 10)) / 1.4, y - 46);
          if (d1 < 9.5 || d2 < 6.8 || d3 < 6.8) {
            col = y > 48 ? cCloudSh : cCloud;
          }
        }
        u32[i] = col;
      }
    }

    // Border on lower half
    for (let y = 66; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
      }
    }

    // Vanishing perspective rows of vivid purple lavender rippling with breeze
    for (let y = 66; y < Y1; y++) {
      const row = y * S;
      const depth = (y - vy) / 84;
      const bmRow = (y & 3) << 2;
      for (let x = X0 + 1; x < X1; x++) {
        if (y < slopeY[x]) continue;
        const i = row + x;
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const fan = (x - vx) / Math.max(0.16, depth);
        const rWave = Math.sin(fan * 0.44);
        const breeze = Math.sin(y * 0.21 + ph * 2 - Math.abs(x - vx) * 0.045);
        const sp = speck[i];
        if (rWave > -0.18) {
          // Lush rounded purple lavender bush row with individual flower tuft speckles
          const crown = clamp((rWave + 0.18) / 1.18, 0, 1);
          let lv = 0.24 + crown * 0.48 + (sp - 0.5) * 0.26 + (breeze > 0.35 ? (breeze - 0.35) * 0.42 : 0) + bm * 0.045;
          if (sp > 0.86 && breeze > 0.1) lv = Math.max(lv, 0.92);
          u32[i] = lavRamp[Math.round(clamp(lv, 0, 1) * 19)];
        } else {
          // Shaded green grassy furrow path between rows
          const gv = clamp((1 - depth) * 0.55 + 0.22 + (sp - 0.5) * 0.18 + bm * 0.05, 0, 1);
          u32[i] = grassRamp[Math.round(gv * 11)];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lavender_hill_breeze_hi;
},
function(){
const alpine_flower_valley_hi = (() => {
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
  const skyRamp = makeRamp(['#2365bd', '#559be8', '#96ccf7', '#cdeaff'], 32);
  const mtnRock = makeRamp(['#3c5278', '#566e94', '#7e97bd', '#a9bed9'], 12);
  const snowRamp = makeRamp(['#b8cde8', '#dbe9fa', '#f2f8ff', '#ffffff'], 10);
  const grassRamp = makeRamp(['#1f4d27', '#2e6b32', '#478d3c', '#74b547', '#96cc5a'], 20);
  const cOut = hex('#1a2433'), cHi = hex('#eef6ff'), cLo = hex('#24592c');
  const cYellow = hex('#ffe14a'), cYellowMid = hex('#f5b82e'), cWhite = hex('#fffbe6'), cStem = hex('#2b632d');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const staticFg = new Uint32Array(S * S);
  const peakTop = new Int16Array(S);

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
      if (y <= 88) {
        const v = clamp((y - Y0) / 64, 0, 1);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Sharp asymmetric snow-capped Matterhorn/Dolomite peaks
  for (let x = X0; x <= X1; x++) {
    const p1 = 80 - Math.max(0, 47 - Math.abs(x - 53) * 1.15 - (x < 53 ? 4 : 0));
    const p2 = 82 - Math.max(0, 32 - Math.abs(x - 95) * 0.95);
    const p3 = 84 - Math.max(0, 36 - Math.abs(x - 129) * 1.05);
    const top = Math.min(p1, p2, p3);
    peakTop[x] = Math.round(top);
    const mainPeak = p1 <= p2 && p1 <= p3 ? 53 : p2 <= p3 ? 95 : 129;
    for (let y = Math.round(top); y <= 94; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const ridge = mainPeak + Math.sin((80 - top) * 0.25) * 3.2 + (y - top) * 0.14;
      const isLit = x < ridge;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const crag = sn(x * 0.16, y * 0.16);
      const snowLine = y < top + 12 + Math.sin(x * 0.25) * 5.2 + (crag - 0.5) * 6;
      if (snowLine) {
        const sv = isLit ? 0.92 - (y - top) * 0.015 : 0.28 + (crag - 0.5) * 0.18;
        staticFg[i] = snowRamp[Math.round(clamp(sv + bm * 0.04, 0, 1) * 9)];
      } else {
        const rv = isLit ? 0.65 + (crag - 0.5) * 0.25 : 0.20 + (crag - 0.5) * 0.20;
        staticFg[i] = mtnRock[Math.round(clamp(rv + bm * 0.04, 0, 1) * 11)];
      }
    }
  }

  // Rolling lush alpine meadow
  for (let x = X0; x <= X1; x++) {
    const slope = Math.round(89 + Math.sin(x * 0.036 + 1.5) * 5.5);
    for (let y = slope; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const v = (y - slope) / (Y1 - slope);
      const blade = sn(x * 0.24, y * 0.35);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const gv = clamp((1 - v) * 0.85 + 0.1 + (blade - 0.5) * 0.24 + bm * 0.045, 0, 1);
      staticFg[i] = grassRamp[Math.round(gv * 19)];
    }
  }

  // Precomputed swaying yellow & white alpine wildflowers (layered by depth)
  const flowers = [];
  for (let i = 0; i < 62; i++) {
    const fx = X0 + 5 + Math.floor(h2(i * 3, 3) * (X1 - X0 - 10));
    const fy = 99 + Math.floor(h2(i * 7, 9) * 37);
    flowers.push([fx, fy, i % 2 === 0 ? 0 : 1, i * 0.7]);
  }
  flowers.sort((a, b) => a[1] - b[1]);

  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const i = y * S + x;
    if (innerMask[i]) u32[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = X0 + ((t / N) * 160) % 160;
    u32.fill(0);

    // Sky + drifting wispy summit cloud + static peaks & meadow
    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        if (staticFg[i]) {
          // Subtle thin cloud skimming right across peak upper flank
          if (y < 60 && y >= peakTop[x] - 2 && y <= 57) {
            let col = staticFg[i];
            for (const ox of [cx, cx - 160]) {
              const d = Math.hypot((x - ox) / 2.2, y - 47);
              if (d < 6.8) col = y > 49 ? snowRamp[4] : snowRamp[9];
            }
            u32[i] = col;
          } else {
            u32[i] = staticFg[i];
          }
        } else {
          let col = skyBuf[i];
          for (const ox of [cx, cx - 160]) {
            const d1 = Math.hypot((x - ox) / 2.4, y - 47);
            const d2 = Math.hypot((x - (ox + 11)) / 2.0, y - 49);
            if (d1 < 7.2 || d2 < 5.5) col = y > 49 ? snowRamp[4] : snowRamp[9];
          }
          u32[i] = col;
        }
      }
    }

    // Swaying yellow & white alpine wildflowers
    for (let k = 0; k < flowers.length; k++) {
      const [fx, fy, kind, p] = flowers[k];
      const sw = Math.sin(ph + p) * (fy > 118 ? 1.8 : 1.1);
      const col = kind === 0 ? cYellow : cWhite;
      const col2 = kind === 0 ? cYellowMid : snowRamp[5];
      if (fy > 116) {
        plot(fx, fy + 2, cStem);
        plot(fx + sw * 0.5, fy + 1, cStem);
        plot(fx + sw, fy, col);
        plot(fx + sw + 1, fy, col2);
        plot(fx + sw, fy - 1, col2);
        if (fy > 128) plot(fx + sw - 1, fy, col);
      } else {
        plot(fx + sw, fy, col);
        if (fy > 108) plot(fx + sw + 1, fy, col2);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alpine_flower_valley_hi;
}
]);
