window.pixelBatch("3541-hi",[
function(){
const rice_terraces_hi = (() => {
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

  const soilRamp = makeRamp(['#332017', '#523424', '#754c33', '#966644'], 12);
  const grassRamp = makeRamp(['#1d4a22', '#2e6e2e', '#49993c', '#74c24d', '#a2de6e'], 14);
  const waterRamp = makeRamp(['#175291', '#2c7ec4', '#55abe6', '#9cd6f7', '#d9f2ff'], 16);
  const cOut = hex('#18241d'), cCloud = hex('#ffffff'), cShoot = hex('#95e05e');

  const tiers = [
    { cx: 82, cy: 40, rx: 31, ry: 12.2, h: 13.5 },
    { cx: 82, cy: 56, rx: 44, ry: 15.5, h: 13.5 },
    { cx: 82, cy: 74, rx: 55, ry: 18.2, h: 13.5 },
    { cx: 82, cy: 93, rx: 64, ry: 20.4, h: 15.5 },
    { cx: 82, cy: 112, rx: 68, ry: 21.6, h: 18.0 }
  ];

  // Precompute static base mask, soil/grass risers, levees, and outline mask
  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const waterMeta = []; // store water pixel indices for fast frame updates!

  for (let k = tiers.length - 1; k >= 0; k--) {
    const tr = tiers[k];
    // Vertical earthen + grassy terrace riser wall
    for (let dy = 1; dy <= Math.ceil(tr.h); dy++) {
      for (let x = Math.round(tr.cx - tr.rx); x <= Math.round(tr.cx + tr.rx); x++) {
        const dx = (x - tr.cx) / tr.rx;
        if (Math.abs(dx) > 1) continue;
        const rimY = tr.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * tr.ry;
        const y = Math.round(rimY + dy);
        if (y < 2 || y >= S - 2) continue;
        const i = y * S + x;
        occ[i] = 1;
        const lit = clamp(0.68 - dx * 0.34 - (dy / tr.h) * 0.25, 0, 1);
        const tex = (h2(x, y) - 0.5) * 0.18;
        if (dy <= 5.5) {
          baseBuf[i] = grassRamp[Math.round(clamp(lit + tex, 0, 1) * 13)];
        } else {
          const rock = (dy % 5 === 0 || h2(x >> 1, y) > 0.72) ? -0.14 : 0;
          baseBuf[i] = soilRamp[Math.round(clamp(lit + tex + rock, 0, 1) * 11)];
        }
      }
    }
    // Curved green levee rim + mirror water pool interior
    for (let y = Math.floor(tr.cy - tr.ry); y <= Math.ceil(tr.cy + tr.ry); y++) {
      for (let x = Math.floor(tr.cx - tr.rx); x <= Math.ceil(tr.cx + tr.rx); x++) {
        const dx = (x - tr.cx) / tr.rx, dy = (y - tr.cy) / tr.ry;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const i = y * S + x;
        occ[i] = 1;
        if (d > 0.855) {
          const rimLit = clamp(0.75 - dy * 0.28 - dx * 0.24 + (h2(x, y) - 0.5) * 0.15, 0, 1);
          baseBuf[i] = grassRamp[Math.round(rimLit * 13)];
        } else {
          const wv = clamp(d > 0.74 ? 0.12 : 0.68 - dx * 0.22 - dy * 0.12, 0, 1);
          baseBuf[i] = waterRamp[Math.round(wv * 15)];
          waterMeta.push([i, x, y, k, tr.cy, d]);
        }
      }
    }
  }

  // Selective 1px outer dark outline
  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cShift = Math.sin(ph) * 11;
    const sway = Math.sin(ph) > 0 ? 1 : 0;
    u32.set(outBuf);

    // Animated sky cloud reflections + swaying young rice seedling rows
    for (let m = 0; m < waterMeta.length; m++) {
      const [i, x, y, k, cy, d] = waterMeta[m];
      if (d < 0.78) {
        const rc = Math.sin((x + cShift + k * 15) * 0.10);
        const rc2 = Math.cos((y + k * 3) * 0.25);
        if (rc > 0.62 && rc2 > -0.3 && y < cy + 6) {
          u32[i] = mixPack(u32[i], cCloud, clamp((rc - 0.62) * 2.4, 0.2, 0.85));
        }
      }
      if (y > cy - 5 && d < 0.79) {
        const rx = (x + (Math.sin(ph + k) > 0 ? sway : 0)) % 9;
        const ry = y % 6;
        if (rx === 0 && (ry === 0 || ry === 1)) u32[i] = cShoot;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rice_terraces_hi;
},
function(){
const lava_plateau_hi = (() => {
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

  const rockRamp = makeRamp(['#18131a', '#26202b', '#3a3240', '#544a5c', '#736578'], 16);
  const lavaRamp = makeRamp(['#7a1510', '#b82a19', '#e8521c', '#ff9624', '#ffd852', '#fff7ad'], 24);
  const cOut = hex('#140e12'), cSpark1 = hex('#fff28c'), cSpark2 = hex('#ff9c2a');

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const lavaPts = []; // [i, minD, y]

  // Thick dark volcanic basalt plateau slab
  for (let y = 75; y <= 125; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = (x - 82) / 66;
      const bot = 104 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 19.5;
      if (y <= bot) {
        const i = y * S + x;
        occ[i] = 1;
        const crack = Math.sin(x * 0.32 + sn(x * 0.1, y * 0.1) * 1.4) > 0.85 ? -0.18 : 0;
        const n = sn(x * 0.14, y * 0.18);
        const lit = clamp(0.45 - dx * 0.25 + (n - 0.5) * 0.24 + crack, 0, 1);
        baseBuf[i] = rockRamp[Math.round(lit * 10)];
      }
    }
  }

  // Plateau oval top with three branching winding glowing magma fissures
  for (let y = 40; y <= 104; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = (x - 82) / 66, dy = (y - 71) / 31;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const i = y * S + x;
      occ[i] = 1;
      const f1 = Math.abs(x - (75 + Math.sin((y - 40) * 0.115) * 15.5));
      const f2 = y > 50 ? Math.abs(x - (105 - (y - 52) * 0.45 + Math.cos(y * 0.14) * 6.5)) : 99;
      const f3 = y > 49 ? Math.abs(x - (49 + (y - 49) * 0.38)) : 99;
      const minD = Math.min(f1, f2, f3);
      const n = sn(x * 0.16, y * 0.16);
      const rim = d2 > 0.86 ? 0.24 : 0;
      const glow = minD < 9 ? (1 - minD / 9) * 0.26 : 0;
      let rv = clamp(0.38 + (n - 0.5) * 0.28 + rim + glow * 0.4, 0, 1);
      baseBuf[i] = rockRamp[Math.round(rv * 15)];
      if (minD < 5.2) {
        lavaPts.push([i, minD, y, 0]);
      }
    }
  }

  // Cascading spillover lava fall spilling over the front rim
  for (let y = 96; y <= 123; y++) {
    const mx = 82 + Math.sin(y * 0.21) * 4.2;
    for (let x = Math.round(mx - 4); x <= Math.round(mx + 4); x++) {
      const d = Math.abs(x - mx);
      if (d <= 3.8) {
        const i = y * S + x;
        occ[i] = 1;
        lavaPts.push([i, d * 1.15, y, 1]);
      }
    }
  }

  // Selective 1px dark volcanic outline
  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.set(outBuf);

    // Flowing pulsating molten lava channels
    for (let k = 0; k < lavaPts.length; k++) {
      const [i, d, y, isFall] = lavaPts[k];
      const flow = isFall ? Math.sin(y * 0.55 - ph * 4) : Math.sin(y * 0.32 - ph * 3);
      const heat = clamp((1 - d / 5.2) * 0.92 + flow * 0.16, 0, 1);
      u32[i] = lavaRamp[Math.round(heat * 23)];
    }

    // Rising glowing volcanic embers & sparks
    for (let k = 0; k < 6; k++) {
      const life = (t + k * 8) % 48;
      if (life < 34) {
        const f = life / 34;
        const sx = Math.round(48 + k * 14 + Math.sin(life * 0.3 + k) * 4.5);
        const sy = Math.round(78 - f * 38);
        const i = sy * S + sx;
        u32[i] = life < 12 ? cSpark1 : cSpark2;
        if (life < 10) u32[i + 1] = cSpark2;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_plateau_hi;
},
function(){
const glacier_crevasse_hi = (() => {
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

  const snowRamp = makeRamp(['#7ca3cc', '#a9c9e8', '#d4e8f9', '#f0f8ff', '#ffffff'], 16);
  const iceGlow = makeRamp(['#092559', '#0f4fa3', '#1f8de0', '#58cffc', '#a8f2ff', '#ebfdff'], 24);
  const cOut = hex('#14243b'), cWisp = hex('#f7fcff');

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const chasmPts = []; // [i, inner]

  for (let y = 36; y <= 129; y++) {
    for (let x = 18; x <= 146; x++) {
      const topOK = y >= 38 + Math.abs(x - 80) * 0.34;
      const botOK = y <= 127 - Math.abs(x - 82) * 0.28;
      const sideOK = x >= 18 + Math.max(0, 58 - y) * 0.45 && x <= 146 - Math.max(0, 58 - y) * 0.45;
      if (!topOK || !botOK || !sideOK) continue;
      const i = y * S + x;
      occ[i] = 1;
      const cliffY = 98 - Math.abs(x - 82) * 0.22;
      const isCliff = y > cliffY;
      const crackX = 77 + (y - 66) * 0.55 + Math.sin(y * 0.22) * 3.1;
      const cw = isCliff ? 8.0 : Math.max(2.6, 10.2 - Math.abs(y - 66) * 0.31);
      const dist = Math.abs(x - crackX);
      const n = sn(x * 0.14, y * 0.14);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;

      if (dist <= cw && y >= 44 && y <= 118) {
        chasmPts.push([i, dist / cw]);
      } else if (!isCliff) {
        // Flat snow top deck with luminous ice rim flanking chasm
        const nearRim = dist <= cw + 3.2;
        if (nearRim) {
          baseBuf[i] = iceGlow[18];
        } else {
          const sv = clamp((x < 75 ? 0.88 : 0.66) + (n - 0.5) * 0.16 + bm * 0.04, 0, 1);
          baseBuf[i] = snowRamp[Math.round(sv * 15)];
        }
      } else {
        // Vertical faceted glacial cutaway wall
        const strata = Math.sin(y * 0.42 + n * 1.4) * 0.08;
        const cv = clamp((x < 82 ? 0.42 : 0.14) + strata + (n - 0.5) * 0.16 + bm * 0.04, 0, 1);
        baseBuf[i] = snowRamp[Math.round(cv * 12)];
      }
    }
  }

  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    u32.set(outBuf);

    // Pulsing radiant subsurface electric-blue glacial light inside crevasse
    for (let k = 0; k < chasmPts.length; k++) {
      const [i, inner] = chasmPts[k];
      const glow = clamp((1 - inner) * 0.85 + pulse * 0.24, 0, 1);
      u32[i] = iceGlow[Math.round(glow * 23)];
    }

    // Crisp drifting white frost wisps curling up from chasm rim
    for (let k = 0; k < 7; k++) {
      const life = (t + k * 7) % 48;
      if (life < 32) {
        const sx = Math.round(62 + k * 8 + life * 0.42);
        const sy = Math.round(68 - life * 0.42);
        const i = sy * S + sx;
        u32[i] = cWisp;
        if (life < 16) u32[i + 1] = iceGlow[20];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacier_crevasse_hi;
},
function(){
const sky_waterfall_isle_hi = (() => {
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

  const rockRamp = makeRamp(['#2e241f', '#4d3d33', '#735a47', '#9e7f62', '#bfa07e'], 14);
  const turfRamp = makeRamp(['#1d4a22', '#2e6b31', '#4d963d', '#7dc44e', '#a8e36d'], 14);
  const cOut = hex('#1a212b'), cWater = hex('#247ec4'), cCyan = hex('#96e6ff'), cWhite = hex('#ffffff');

  // Precompute floating island local sprite (centered around cy=47 in 164x164)
  const spW = 136, spH = 92;
  const spBuf = new Uint32Array(spW * spH);
  const spOcc = new Uint8Array(spW * spH);
  const ICX = 68, ITY = 26;

  // Tapered craggy floating earthen cone underside
  for (let dy = 0; dy <= 56; dy++) {
    const f = dy / 56;
    const hw = Math.round(Math.pow(1 - f, 0.85) * 60 + Math.sin(dy * 0.28) * 3.8 + Math.cos(dy * 0.6) * 1.5);
    for (let dx = -hw; dx <= hw; dx++) {
      const x = ICX + dx, y = ITY + 6 + dy;
      if (x < 2 || x >= spW - 2 || y >= spH - 2) continue;
      const i = y * spW + x;
      spOcc[i] = 1;
      const n = sn(x * 0.16, y * 0.16);
      const strata = Math.sin(dy * 0.45) * 0.10;
      const lit = clamp(0.55 - (dx / Math.max(1, hw)) * 0.36 + (n - 0.5) * 0.26 + strata - f * 0.18, 0, 1);
      spBuf[i] = rockRamp[Math.round(lit * 13)];
    }
  }

  // Lush overhanging mossy turf cap
  for (let y = ITY - 13; y <= ITY + 12; y++) {
    for (let x = 6; x < spW - 6; x++) {
      const dx = (x - ICX) / 62, dy = (y - ITY) / 13.5;
      if (dx * dx + dy * dy > 1) continue;
      const i = y * spW + x;
      spOcc[i] = 1;
      const n = sn(x * 0.22, y * 0.22);
      const overhang = dy > 0.36 ? -0.35 : 0;
      const gv = clamp(0.72 - dy * 0.28 - dx * 0.22 + (n - 0.5) * 0.24 + overhang, 0, 1);
      spBuf[i] = turfRamp[Math.round(gv * 13)];
    }
  }

  // Miniature canopy tree sitting on left rim of floating island
  for (let dy = -12; dy <= 10; dy++) {
    for (let dx = -13; dx <= 13; dx++) {
      const e = (dx * dx) / 169 + (dy * dy) / 100;
      const n = sn(dx * 0.35 + 9, dy * 0.35 + 3);
      if (e > 0.8 + n * 0.35) continue;
      const x = 36 + dx, y = ITY - 12 + dy;
      const i = y * spW + x;
      spOcc[i] = 1;
      const gv = clamp(0.68 - (dy / 10) * 0.35 - (dx / 13) * 0.22 + (n - 0.5) * 0.25, 0, 1);
      spBuf[i] = turfRamp[Math.round(gv * 13)];
    }
  }

  // Small shimmering spring pool feeding waterfall on top right-center
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -20; dx <= 20; dx++) {
      const d = (dx * dx) / 400 + (dy * dy) / 49;
      if (d > 1) continue;
      const x = 92 + dx, y = ITY - 2 + dy;
      const i = y * spW + x;
      spBuf[i] = d < 0.45 && dy < 1 ? cCyan : cWater;
    }
  }

  // Bake outline onto island sprite
  const spOut = new Uint32Array(spW * spH);
  for (let y = 1; y < spH - 1; y++) {
    for (let x = 1; x < spW - 1; x++) {
      const i = y * spW + x;
      if (spOcc[i]) spOut[i] = spBuf[i];
      else if (spOcc[i - 1] || spOcc[i + 1] || spOcc[i - spW] || spOcc[i + spW]) spOut[i] = cOut;
    }
  }

  function stampPebble(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        const i = (cy + dy) * S + (cx + dx);
        if (d <= r) u32[i] = dx < 0 || dy < 0 ? rockRamp[10] : rockRamp[4];
        else if (d <= r + 1) u32[i] = cOut;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 4.5);
    const ox = 14, oy = 22 + bob;
    u32.fill(0);

    // Stamp precomputed floating rock island with subtle vertical bob
    for (let y = 0; y < spH; y++) {
      const row = (oy + y) * S;
      const sRow = y * spW;
      for (let x = 0; x < spW; x++) {
        const c = spOut[sRow + x];
        if (c) u32[row + ox + x] = c;
      }
    }

    // Two orbiting satellite rock pebbles
    stampPebble(26, 92 + bob - Math.sin(ph + 1) * 3.5, 4.2);
    stampPebble(137, 83 + bob + Math.sin(ph + 2) * 3.5, 3.8);

    // Continuous plunging white-cyan waterfall cascading off edge into void
    const wx = 98, wy0 = oy + ITY - 2, wy1 = 136 + bob;
    for (let y = wy0; y <= wy1; y++) {
      const v = (y - wy0) / Math.max(1, wy1 - wy0);
      const spread = v > 0.72 ? 4 : 3;
      for (let dx = -spread; dx <= spread; dx++) {
        const drop = (y - t * 3 + dx * 2 + 240) & 7;
        const c = Math.abs(dx) === spread ? cCyan : (drop < 4 ? cWhite : cCyan);
        const i = y * S + (wx + dx);
        u32[i] = c;
      }
      // Subtle crisp dark edge framing falling ribbon
      u32[y * S + (wx - spread - 1)] = cOut;
      u32[y * S + (wx + spread + 1)] = cOut;
    }

    // Bubbling falling mist puffs at tail of waterfall (outlined softly)
    const mf = Math.sin(ph * 2) * 2.2;
    const puffs = [[wx, wy1 + 1, 9.5 + mf, 4.2], [wx - 9, wy1 - mf * 0.5, 4.2, 3.2], [wx + 9, wy1 + mf * 0.5, 4.0, 3.0]];
    for (const [px, py, rx, ry] of puffs) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
          if (d <= 1) {
            u32[Math.round(py + dy) * S + Math.round(px + dx)] = dy > 1 ? cCyan : cWhite;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sky_waterfall_isle_hi;
},
function(){
const coral_atoll_ring_hi = (() => {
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

  const coralRamp = makeRamp(['#c95b76', '#eb7a93', '#ffadc2'], 10);
  const sandRamp = makeRamp(['#d1b380', '#e8cd9a', '#fff0c7'], 10);
  const lagRamp = makeRamp(['#17639e', '#26a5b8', '#5ce6cc', '#b8fff0'], 16);
  const treeRamp = makeRamp(['#21522a', '#357d3b', '#63ba4c'], 8);
  const cOut = hex('#122b38'), cFoam = hex('#ffffff'), cDeep = hex('#17639e');

  const occ = new Uint8Array(S * S);
  const atollPts = []; // [i, x, y, d, isGap, treeBit]

  for (let y = 34; y <= 130; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = (x - 82) / 64.5, dy = (y - 82) / 40.5;
      const d = Math.hypot(dx, dy);
      if (d > 1.03) continue;
      const i = y * S + x;
      occ[i] = 1;
      const isGap = x > 106 && y > 88 && y < 107 && d > 0.50;
      atollPts.push([i, x, y, d, isGap]);
    }
  }

  // Green tropical foliage tufts on north sandbar
  const treeMask = new Uint8Array(S * S);
  for (const [cx, cy, rx, ry] of [[65, 55, 10.5, 5.8], [99, 53, 8.5, 4.8]]) {
    for (let py = Math.floor(cy - ry); py <= Math.ceil(cy + ry); py++) {
      for (let px = Math.floor(cx - rx); px <= Math.ceil(cx + rx); px++) {
        const e = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2;
        if (e <= 1) treeMask[py * S + px] = py < cy ? 3 : px < cx ? 2 : 1;
      }
    }
  }

  const outMask = new Uint8Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])) outMask[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const waveR = Math.sin(ph) * 0.045;
    u32.fill(0);

    for (let k = 0; k < atollPts.length; k++) {
      const [i, x, y, d, isGap] = atollPts[k];
      if (treeMask[i]) {
        u32[i] = treeMask[i] === 3 ? treeRamp[7] : treeMask[i] === 2 ? treeRamp[4] : treeRamp[0];
        continue;
      }
      if (d > 0.94 + waveR) {
        // White surf ring lapping outer coral reef edge
        const lace = Math.sin(x * 0.25 + y * 0.2 + ph * 2);
        u32[i] = lace > -0.15 ? cFoam : cDeep;
      } else if (d > 0.78) {
        // Pink coral reef outer shelf
        const n = h2(x >> 1, y >> 1);
        const cv = clamp((0.94 - d) / 0.16 + (n - 0.5) * 0.25, 0, 1);
        u32[i] = coralRamp[Math.round(cv * 9)];
      } else if (d > 0.56 && !isGap) {
        // Golden-white sandy atoll ring
        const n = h2(x, y);
        const sv = clamp((0.78 - d) / 0.22 + (n - 0.5) * 0.15, 0, 1);
        u32[i] = sandRamp[Math.round(sv * 9)];
      } else {
        // Glowing emerald shallow lagoon inside the ring
        const spark = Math.sin(x * 0.22 + ph * 2) * Math.cos(y * 0.28 - ph);
        const lv = clamp((0.58 - d) / 0.58 + (spark > 0.65 ? 0.35 : 0), 0, 1);
        u32[i] = spark > 0.74 ? lagRamp[15] : lagRamp[Math.round(lv * 13)];
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (outMask[i]) u32[i] = cOut;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_atoll_ring_hi;
},
function(){
const ancient_step_ruins_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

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

  const stoneRamp = makeRamp(['#47382c', '#695341', '#8f7356', '#bd9e77', '#dfd0ac', '#f2e4c7'], 18);
  const mossRamp = makeRamp(['#1f4726', '#316935', '#559646', '#7ec25c'], 10);
  const cOut = hex('#211b19'), cCrack = hex('#33261d'), cMote = hex('#fff5b8'), cMoteSoft = hex('#ffd980');

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function stoneRect(x, y, w, h, baseLit, hasJoints) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
        const i = py * S + px;
        occ[i] = 1;
        const n = sn(px * 0.24, py * 0.24);
        let lv = baseLit + (n - 0.5) * 0.22;
        if (py === y) lv += 0.14;
        if (py === y + h - 1) lv -= 0.16;
        if (hasJoints && ((px % 18 === 0) || (h > 6 && py === y + 4))) lv -= 0.26;
        baseBuf[i] = stoneRamp[Math.round(clamp(lv, 0, 1) * 17)];
      }
    }
  }
  function mossPatch(x, y, w, h) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        const i = py * S + px;
        if (!occ[i]) continue;
        const n = sn(px * 0.35 + 11, py * 0.35 + 7);
        if (n > 0.36) {
          const mv = clamp((y + h - py) / Math.max(1, h) * 0.65 + (n - 0.36) * 0.5, 0, 1);
          baseBuf[i] = mossRamp[Math.round(mv * 9)];
        }
      }
    }
  }

  // Grand stepped ancient sandstone staircase with crumbling balustrades & moss
  for (let s = 0; s < 6; s++) {
    const yTop = 41 + s * 13.5;
    const hw = 31 + s * 5.6;
    const x0 = Math.round(82 - hw), x1 = Math.round(82 + hw);
    const yt = Math.round(yTop);
    // Broad weathered tread + vertical riser face
    stoneRect(x0, yt, x1 - x0, 9, s % 2 === 0 ? 0.72 : 0.80, true);
    stoneRect(x0, yt + 9, x1 - x0, 6, 0.26, true);
    // Cracked horizontal fissure accents
    const cx = x0 + 10 + s * 6;
    for (let k = 0; k < 5; k++) baseBuf[(yt + 4 + (k & 1)) * S + cx + k] = cCrack;
    // Left stone balustrade block (weathered/cracked heights)
    const bHL = s === 2 ? 9 : 13;
    stoneRect(x0 - 10, yt - 6, 11, bHL + 9, 0.52, false);
    stoneRect(x0 - 10, yt - 6, 11, 4, 0.86, false);
    // Right stone balustrade block
    const bHR = s === 4 ? 7 : 13;
    stoneRect(x1, yt - 4, 11, bHR + 7, 0.34, false);
    stoneRect(x1, yt - 4, 11, 4, 0.68, false);
    // Lush clinging moss patches along corners
    if (s % 2 === 0) {
      mossPatch(x0 - 9, yt - 6, 15, 7);
      mossPatch(x0 + 2, yt, 12, 5);
    } else {
      mossPatch(x1 - 12, yt, 14, 6);
      mossPatch(x1, yt - 4, 9, 6);
    }
  }

  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  function plotVine(bx, by, len, sway) {
    for (let k = 0; k <= len; k++) {
      const f = k / len;
      const vx = Math.round(bx + sway * f * f);
      const vy = by + k;
      u32[vy * S + vx] = mossRamp[7];
      u32[vy * S + vx + 1] = mossRamp[4];
      if (k > 3 && (k % 5 === 0)) {
        u32[vy * S + vx - 1] = mossRamp[8];
        u32[(vy + 1) * S + vx + 2] = mossRamp[3];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 2.8;
    u32.set(outBuf);

    // Swaying emerald hanging vines draping over left & right weathered rails
    plotVine(42, 52, 26, sw);
    plotVine(46, 56, 20, sw * 0.8);
    plotVine(120, 62, 30, sw * 0.9);
    plotVine(124, 66, 22, sw * 0.7);

    // Floating golden ruin dust motes rising gently above the ancient stone steps
    for (let k = 0; k < 7; k++) {
      const life = (t + k * 7) % 48;
      if (life < 42) {
        const mx = Math.round(54 + k * 10 + Math.sin(life * 0.24 + k) * 4.2);
        const my = Math.round(115 - life * 1.45);
        const i = my * S + mx;
        u32[i] = life < 28 ? cMote : cMoteSoft;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_step_ruins_hi;
},
function(){
const travertine_terraces_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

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

  const rockRamp = makeRamp(['#899fb5', '#aebfd1', '#cedae6', '#edf2f7', '#ffffff'], 16);
  const poolRamp = makeRamp(['#1780a8', '#2cb2d6', '#67def2', '#c9f8ff', '#f0feff'], 16);
  const cOut = hex('#24303d'), cWaterHi = hex('#e6fcff'), cWaterMid = hex('#7ae3f5');

  const pools = [
    { cx: 82, cy: 43, rx: 35, ry: 12.2, h: 16 },
    { cx: 56, cy: 69, rx: 38, ry: 13.8, h: 18 },
    { cx: 108, cy: 73, rx: 38, ry: 13.8, h: 18 },
    { cx: 82, cy: 102, rx: 60, ry: 19.0, h: 22 }
  ];

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const poolPts = []; // [i, x, k, d]

  for (let k = 0; k < pools.length; k++) {
    const pl = pools[k];
    // Fluted stalactite calcium-white basin skirt under each terrace
    for (let dy = 1; dy <= pl.h; dy++) {
      for (let x = Math.round(pl.cx - pl.rx); x <= Math.round(pl.cx + pl.rx); x++) {
        const dx = (x - pl.cx) / pl.rx;
        if (Math.abs(dx) > 1) continue;
        const rimY = pl.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * pl.ry;
        const y = Math.round(rimY + dy);
        if (y >= S - 2) continue;
        const i = y * S + x;
        occ[i] = 1;
        const flute = Math.sin(x * 0.42 + k * 0.9) * 0.22;
        const lv = clamp(0.68 - dx * 0.26 - (dy / pl.h) * 0.25 + flute, 0, 1);
        baseBuf[i] = rockRamp[Math.round(lv * 15)];
      }
    }
    // Rounded snowy white rim + turquoise thermal water basin
    for (let y = Math.floor(pl.cy - pl.ry); y <= Math.ceil(pl.cy + pl.ry); y++) {
      for (let x = Math.floor(pl.cx - pl.rx); x <= Math.ceil(pl.cx + pl.rx); x++) {
        const d = Math.hypot((x - pl.cx) / pl.rx, (y - pl.cy) / pl.ry);
        if (d > 1) continue;
        const i = y * S + x;
        occ[i] = 1;
        if (d > 0.78) {
          const rimLv = clamp(0.98 - (d - 0.78) * 0.65 - ((y - pl.cy) / pl.ry) * 0.14, 0, 1);
          baseBuf[i] = rockRamp[Math.round(rimLv * 15)];
        } else {
          const pv = clamp(d > 0.56 ? 0.18 : 0.78 - d * 0.55, 0, 1);
          baseBuf[i] = poolRamp[Math.round(pv * 13)];
          poolPts.push([i, x, k, d]);
        }
      }
    }
  }

  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  const drips = [[62, 53, 69], [102, 53, 71], [64, 84, 100], [102, 88, 102], [82, 121, 138]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.set(outBuf);

    // Shimmering mineral thermal pool glints
    for (let m = 0; m < poolPts.length; m++) {
      const [i, x, k, d] = poolPts[m];
      if (d < 0.72) {
        const gl = Math.sin(x * 0.25 + ph * 2 + k);
        if (gl > 0.76) u32[i] = poolRamp[15];
        else if (gl > 0.62 && d < 0.56) u32[i] = poolRamp[11];
      }
    }

    // Thin glistening overflow water ribbons spilling down terrace skirts
    for (const [wx, y0, y1] of drips) {
      for (let y = y0; y <= y1; y++) {
        const drop = (y - t * 2 + 120) & 3;
        const c1 = drop < 2 ? cWaterHi : cWaterMid;
        const c2 = drop === 1 ? cWaterHi : cWaterMid;
        u32[y * S + wx] = c1;
        u32[y * S + wx + 1] = c2;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return travertine_terraces_hi;
},
function(){
const basalt_columns_hi = (() => {
  const S = 164, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);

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

  const rockRamp = makeRamp(['#1d202b', '#2e3142', '#44485c', '#616880', '#838ca6', '#adb6cc'], 18);
  const cOut = hex('#14151c'), cFoam = hex('#ffffff'), cSpray = hex('#b8e3fa'), cWet = hex('#eef8ff');

  // Tightly packed stepped cluster of hexagonal basalt pillars
  const cols = [
    [38, 91, 40, 13.5], [58, 73, 58, 13.5], [77, 49, 82, 15.5], [98, 65, 66, 13.5],
    [117, 86, 45, 13.5], [47, 100, 31, 13.5], [69, 84, 47, 13.5], [89, 77, 54, 13.5],
    [108, 97, 34, 13.5], [129, 104, 27, 11.5], [26, 106, 25, 11.5]
  ];

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  for (const [cx, topY, h, hw] of cols) {
    const capH = 7.0;
    // Vertical 3-facet hexagonal shaft (left lit, front mid, right shadow)
    for (let y = topY; y <= topY + h; y++) {
      const f = (y - topY) / Math.max(1, h);
      for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
        const px = cx + dx;
        const i = y * S + px;
        occ[i] = 1;
        const n = (h2(px, y) - 0.5) * 0.08;
        let rv;
        if (dx < -hw * 0.36) rv = dx === -Math.floor(hw) ? 0.58 : 0.42;
        else if (dx > hw * 0.36) rv = 0.14;
        else rv = 0.28;
        if (dx === -Math.round(hw * 0.36) || dx === Math.round(hw * 0.36)) rv -= 0.10;
        // Subtle darker wet rock band near ocean base
        if (f > 0.72) rv -= (f - 0.72) * 0.45;
        baseBuf[i] = rockRamp[Math.round(clamp(rv + n, 0, 1) * 17)];
      }
    }
    // Crisp isometric hexagonal flat top cap
    for (let dy = -Math.ceil(capH); dy <= Math.ceil(capH); dy++) {
      const w = Math.floor(hw - Math.abs(dy) * 0.92);
      for (let dx = -w; dx <= w; dx++) {
        const px = cx + dx, py = topY + dy;
        const i = py * S + px;
        occ[i] = 1;
        const n = (h2(px, py) - 0.5) * 0.08;
        let tv = dy < -1 ? 0.88 : dy < 2 ? 0.76 : 0.62;
        if (Math.abs(dy) >= capH - 1.2) tv = 0.96;
        baseBuf[i] = rockRamp[Math.round(clamp(tv + n, 0, 1) * 17)];
      }
    }
  }

  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    u32.set(outBuf);

    // Wet specular glints shimmering across hexagonal flat tops
    for (let k = 0; k < cols.length; k++) {
      const [cx, topY] = cols[k];
      if ((cx + topY + (t >> 2)) % 5 === 0) {
        const i = (topY - 2) * S + (cx - 1);
        u32[i] = cWet;
        u32[i + 1] = cWet;
        u32[i + S] = cSpray;
      }
    }

    // White sea spray & foam surging along column bases
    for (let x = 18; x <= 144; x++) {
      const wave = Math.sin(x * 0.135 + ph * 2) * 3.8 + Math.cos(x * 0.28 - ph) * 1.2;
      const y = Math.round(129 + wave);
      if (wave > -1.0) {
        u32[y * S + x] = cFoam;
        u32[(y + 1) * S + x] = cFoam;
        u32[(y + 2) * S + x] = cSpray;
        if (wave > 2.2 && (x & 3) === 0) u32[(y - 2) * S + x] = cFoam;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basalt_columns_hi;
},
function(){
const desert_rock_arch_hi = (() => {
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

  const rockRamp = makeRamp(['#471c16', '#702a1d', '#a34227', '#cf6132', '#ea8944', '#f7b86e', '#ffdaa0'], 22);
  const cOut = hex('#241412'), cDust = hex('#fce5c7'), cDustSoft = hex('#f2cca3');

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // Thick flat sandstone pedestal slab
  for (let y = 109; y <= 132; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - 82) / 64;
      const bot = 117 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 13.5;
      if (y <= bot) {
        const i = y * S + x;
        occ[i] = 1;
        const n = sn(x * 0.16, y * 0.25);
        const strata = Math.sin(y * 0.55) * 0.08;
        const lv = clamp((y < 114 ? 0.68 : y < 120 ? 0.45 : 0.28) - dx * 0.12 + strata + (n - 0.5) * 0.16, 0, 1);
        baseBuf[i] = rockRamp[Math.round(lv * 21)];
      }
    }
  }

  // Rugged asymmetric wind-carved Delicate-Arch inspired red rock span
  for (let y = 34; y <= 115; y++) {
    for (let x = 24; x <= 140; x++) {
      const shelfL = Math.max(0, (82 - x) - 40) * 0.35;
      const ox = (x - 80) / (x < 80 ? 53 : 51);
      const oy = (y - 104) / 64;
      const topLimit = 37 + Math.sin(x * 0.115) * 3.6 - (x < 66 ? shelfL * 0.15 : 0);
      const outer = (Math.pow(Math.abs(ox), 2.5) + Math.pow(Math.max(0, -oy), 2.3) <= 1.05) && y >= topLimit;
      const ix = (x - 86) / 25.5;
      const iy = (y - 111) / 43.0;
      const hole = ix * ix + iy * iy <= 1;
      if (!outer || hole) continue;
      const i = y * S + x;
      occ[i] = 1;
      const n = sn(x * 0.12, y * 0.18);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const strata = Math.sin(y * 0.42 + n * 1.4) * 0.18;
      let rv = 0.48 + strata + (n - 0.5) * 0.18;
      if (y <= topLimit + 6) rv = Math.max(rv, 0.88 - (y - topLimit) * 0.04);
      if (x > 102 && y > 54) rv -= 0.32;
      baseBuf[i] = rockRamp[Math.round(clamp(rv + bm * 0.045, 0, 1) * 21)];
    }
  }

  const outBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) outBuf[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outBuf[i] = cOut;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const off = (t / N) * 56;
    u32.set(outBuf);

    // Dry pale dust ribbons drifting cleanly through the carved stone arch opening
    for (let k = 0; k < 2; k++) {
      const startX = 61 + ((off + k * 28) % 44);
      const baseY = k === 0 ? 88 : 97;
      for (let dx = 0; dx < 19; dx++) {
        const lx = Math.round(startX + dx);
        if (lx >= 62 && lx <= 109) {
          const ly = Math.round(baseY + Math.sin(lx * 0.16 + ph) * 2.4);
          const i = ly * S + lx;
          if (!occ[i]) {
            const fade = Math.sin((dx / 18) * Math.PI);
            u32[i] = fade > 0.45 ? cDust : cDustSoft;
            if (fade > 0.65 && !occ[i + S]) u32[i + S] = cDustSoft;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rock_arch_hi;
},
function(){
const red_mesa_butte_hi = (() => {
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

  const rockRamp = makeRamp(['#471a14', '#70281c', '#a34026', '#cc5d30', '#e88342', '#f7b46a', '#ffdda6'], 22);
  const cOut = hex('#241414'), cWind = hex('#fcead4'), cWindSoft = hex('#f2cca2');

  const occ = new Uint8Array(S * S);
  const mesaPts = []; // [i, x, y, strata, litBase, isTop]

  // Flat tabletop plateau oval
  for (let y = 40; y <= 60; y++) {
    for (let x = 39; x <= 125; x++) {
      const dx = (x - 82) / 42, dy = (y - 50) / 9.2;
      if (dx * dx + dy * dy <= 1) {
        const i = y * S + x;
        occ[i] = 1;
        const n = sn(x * 0.16, y * 0.25);
        mesaPts.push([i, x, y, 0, 0.78 - dy * 0.14 + (n - 0.5) * 0.14, 1]);
      }
    }
  }

  // Steep flaring horizontal-stratified canyon walls descending to base
  for (let y = 51; y <= 127; y++) {
    const v = (y - 51) / 76;
    const hw = Math.min(64.5, Math.round(36.5 + (v < 0.45 ? v * 11 : 4.95 + (v - 0.45) * 40) + Math.sin(y * 0.28) * 1.8));
    for (let x = 82 - hw; x <= 82 + hw; x++) {
      const i = y * S + x;
      occ[i] = 1;
      const n = sn(x * 0.12, y * 0.18);
      const strata = Math.sin(y * 0.42 + n * 1.2) * 0.20;
      const crack = sn(x * 0.28 + 11, y * 0.11) > 0.76 ? -0.14 : 0;
      const leftRim = x < 82 - hw + 4 ? 0.24 : 0;
      mesaPts.push([i, x, y, strata + crack + leftRim, 0.48 + (n - 0.5) * 0.16, 0]);
    }
  }

  // Curved grounded bottom skirt rim
  for (let x = 18; x <= 146; x++) {
    const dx = (x - 82) / 64;
    const bot = 120 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 10;
    for (let y = 120; y <= Math.floor(bot); y++) {
      const i = y * S + x;
      if (!occ[i]) {
        occ[i] = 1;
        mesaPts.push([i, x, y, 0, 0.16, 0]);
      }
    }
  }

  const outMask = new Uint8Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!occ[i] && (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])) outMask[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const shadeShift = Math.sin(ph) * 5.0;
    u32.fill(0);

    for (let k = 0; k < mesaPts.length; k++) {
      const [i, x, y, mod, base, isTop] = mesaPts[k];
      if (isTop) {
        u32[i] = rockRamp[Math.round(clamp(base, 0, 1) * 21)];
        continue;
      }
      const rim = 91 + Math.sin(y * 0.18) * 4.5 + shadeShift;
      const inShadow = x > rim;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      const rv = (inShadow ? base * 0.42 : base) + mod * (inShadow ? 0.45 : 1.0) + bm * 0.045;
      u32[i] = rockRamp[Math.round(clamp(rv, 0, 1) * 21)];
    }

    for (let i = 0; i < S * S; i++) {
      if (outMask[i]) u32[i] = cOut;
    }

    // Crisp dry white sand wind sweeping across the flat mesa plateau edge
    const wx1 = 30 + Math.round((t / N) * 105);
    if (wx1 < 126) {
      for (let dx = 0; dx < 19; dx++) {
        const px = wx1 + dx;
        if (px < 132) u32[39 * S + px] = dx > 3 && dx < 15 ? cWind : cWindSoft;
      }
      u32[37 * S + wx1 + 6] = cWind;
    }
    const wx2 = 30 + Math.round((((t + 24) % 48) / 48) * 105);
    if (wx2 < 126) {
      for (let dx = 0; dx < 15; dx++) {
        const px = wx2 + dx;
        if (px < 132) u32[44 * S + px] = dx > 2 && dx < 12 ? cWind : cWindSoft;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_mesa_butte_hi;
}
]);
