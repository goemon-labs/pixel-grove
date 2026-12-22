window.pixelBatch("3521-hi",[
function(){
const mirror_salt_flat_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 82;
  const skyRamp = makeRamp(['#3f8ce0', '#70b4f5', '#a9d9fc', '#daf0ff'], 36);
  const cOut = hex('#1e2b3d'), cHi = hex('#f7fbff'), cLo = hex('#4a91d6');
  const cHz = hex('#dceeff'), cCloud = hex('#ffffff'), cCloudMid = hex('#e6f2fc'), cCloudSh = hex('#c4ddf7');
  const cRipHi = hex('#ffffff'), cRipLo = hex('#9ed0f7');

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
      const dist = Math.abs(y - HZ);
      const v = clamp(dist / 58, 0, 1);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      skyBuf[i] = y === HZ ? cHz : skyRamp[Math.round(clamp((1 - v) * 0.96 + bm * 0.032, 0, 1) * 35)];
    }
  }

  // Soft fluffy cotton cloud definitions mirrored exactly across razor-flat salt lake
  const clouds = [
    { bx: 30, by: 53, puffs: [[0, 0, 15, 7.5], [-10, 2, 10, 5.5], [11, 2, 11, 5.8], [-3, -4, 9, 5.5]] },
    { bx: 96, by: 44, puffs: [[0, 0, 12, 6.2], [-9, 2, 8.5, 4.5], [9, 2, 9, 4.8]] },
    { bx: 146, by: 58, puffs: [[0, 0, 11, 5.2], [-8, 1.5, 7.5, 4], [8, 1.5, 8, 4]] }
  ];

  function drawCloud(ox, by, puffs, mirror) {
    for (const [dx, dy, rx, ry] of puffs) {
      const cx = ox + dx;
      const cy = mirror ? (HZ + (HZ - (by + dy))) : (by + dy);
      const xStart = Math.max(X0 + 1, Math.floor(cx - rx));
      const xEnd = Math.min(X1 - 1, Math.ceil(cx + rx));
      const yStart = Math.max(mirror ? HZ + 1 : Y0 + 1, Math.floor(cy - ry));
      const yEnd = Math.min(mirror ? Y1 - 1 : HZ - 1, Math.ceil(cy + ry));
      for (let py = yStart; py <= yEnd; py++) {
        for (let px = xStart; px <= xEnd; px++) {
          const ex = (px - cx) / rx, ey = (py - cy) / ry;
          if (ex * ex + ey * ey > 1) continue;
          const i = py * S + px;
          if (!innerMask[i]) continue;
          const isBottom = mirror ? (ey < -0.35) : (ey > 0.35);
          const isMid = mirror ? (ey < 0.05) : (ey > -0.05);
          const col = isBottom ? cCloudSh : isMid ? cCloudMid : cCloud;
          u32[i] = mirror ? mixPack(u32[i], col, 0.90) : col;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = (t / N) * 160;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Drifting clouds moving right in BOTH upper sky and exact mirror reflection
    for (let c = 0; c < clouds.length; c++) {
      const cl = clouds[c];
      const base = X0 + ((cl.bx + shift) % 160) - 18;
      for (const ox of [base, base - 160, base + 160]) {
        if (ox < X0 - 30 || ox > X1 + 30) continue;
        drawCloud(ox, cl.by, cl.puffs, false);
        drawCloud(ox, cl.by, cl.puffs, true);
      }
    }

    // Crisp subtle salt-flat horizon shimmer line
    for (let x = X0 + 1; x < X1; x++) {
      const i = HZ * S + x;
      if (innerMask[i]) u32[i] = mixPack(u32[i], cHz, 0.55);
    }

    // Expanding delicate concentric ripple ring on shallow foreground salt water
    const rp = (t % 24) / 24;
    if (rp > 0.06) {
      const rx1 = rp * 26;
      const ry1 = rp * 9.5;
      for (let y = 104; y <= 134; y++) {
        for (let x = 48; x <= 116; x++) {
          const d = Math.hypot((x - 82) / 1.9, y - 119);
          const d1 = Math.abs(d - rx1 * 0.55);
          if (d1 < 0.85) {
            const i = y * S + x;
            if (innerMask[i]) u32[i] = mixPack(u32[i], d < rx1 * 0.55 ? cRipHi : cRipLo, (1 - rp) * 0.88);
          }
          if (rp > 0.35) {
            const d2 = Math.abs(d - (rx1 - 8) * 0.55);
            if (d2 < 0.65) {
              const i = y * S + x;
              if (innerMask[i]) u32[i] = mixPack(u32[i], cRipHi, (1 - rp) * 0.6);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mirror_salt_flat_hi;
},
function(){
const tropical_lagoon_noon_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 79;
  const skyRamp = makeRamp(['#1f75db', '#5ab2f5', '#a6e2fc', '#daf4ff'], 32);
  const lagRamp = makeRamp(['#0e5c91', '#1485a3', '#2ab3ae', '#5ce3cb', '#a8f7e3'], 28);
  const sandRamp = makeRamp(['#d1b98c', '#e6d2a8', '#f5e6c0', '#fff5d9'], 12);
  const cOut = hex('#18303b'), cHi = hex('#ffffff'), cLo = hex('#cbb489');
  const cCloud = hex('#ffffff'), cCloudSh = hex('#b8dcf2'), cCloudMid = hex('#e6f4fc');
  const cFoam = hex('#f7ffff'), cCaustic = hex('#c9fff0');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const sandNoise = new Float32Array(S * S);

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
      sandNoise[i] = h2(x * 3, y * 5);
      if (y < HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Towering tropical cumulus clouds resting on horizon (merged unified shading)
  const clouds = [
    [106, 61, 22, 16], [88, 69, 14.5, 11], [125, 70, 14.5, 10], [103, 50, 13.5, 11],
    [40, 67, 16, 10], [53, 72, 12, 7.5], [27, 72, 10.5, 6.5]
  ];
  for (let py = 36; py < HZ; py++) {
    for (let px = X0 + 1; px < X1; px++) {
      let best = 0;
      let litMax = -1;
      for (const [cx, cy, rx, ry] of clouds) {
        const ex = (px - cx) / rx, ey = (py - cy) / ry;
        const d = 1 - (ex * ex + ey * ey);
        if (d > best) best = d;
        const dl = 1 - ((px - (cx - 3)) / (rx * 0.85)) ** 2 - ((py - (cy - 3)) / (ry * 0.82)) ** 2;
        if (dl > litMax) litMax = dl;
      }
      if (best > 0) {
        const i = py * S + px;
        if (!innerMask[i]) continue;
        if (py > HZ - 6 && best < 0.72) skyBuf[i] = cCloudSh;
        else if (py > HZ - 3) skyBuf[i] = cCloudSh;
        else if (litMax > 0.08) skyBuf[i] = cCloud;
        else skyBuf[i] = cCloudMid;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const tide = Math.sin(ph) * 4.8;
    u32.fill(0);

    for (let y = Y0; y < HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Crystal emerald lagoon graduating into foaming sandy beach
    for (let y = HZ; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const edge = 114 + Math.sin(x * 0.036 + 0.5) * 7.8 + Math.cos(x * 0.082) * 2.1 + tide;
        if (y >= edge + 4.5) {
          // Warm white-sand beach with subtle dry-vs-wet shade & grain
          const dry = clamp((y - (edge + 4.5)) / 12, 0, 1);
          const sv = clamp(0.18 + dry * 0.72 + (sandNoise[i] - 0.5) * 0.14 + bm * 0.04, 0, 1);
          u32[i] = sandRamp[Math.round(sv * 11)];
        } else if (y >= edge) {
          // Gentle white lapping foam ribbon
          const lace = Math.sin(x * 0.25 + ph) * 0.5 + 0.5;
          u32[i] = (y < edge + 2.2 || lace > 0.35) ? cFoam : lagRamp[26];
        } else {
          // Clear turquoise-to-emerald water with undulating sunlit caustic web
          let wv = clamp(v * 1.15 + bm * 0.035, 0, 1);
          let col = lagRamp[Math.round(wv * 27)];
          if (y >= HZ + 14 && v < 0.72) {
            const c1 = Math.sin(x * 0.23 + ph + Math.sin(y * 0.14) * 1.4);
            const c2 = Math.sin(y * 0.34 - ph + Math.cos(x * 0.15) * 1.4);
            const web = Math.abs(c1 + c2);
            if (web < 0.22) {
              col = mixPack(col, cCaustic, (1 - web / 0.22) * 0.52);
            }
          }
          // Subtle thin secondary outer wave line drifting shoreward
          const wave2 = edge - 10 - ((t / N) * 16 % 16);
          if (Math.abs(y - wave2) < 1.1 && Math.sin(x * 0.18) > -0.1) {
            col = mixPack(col, cFoam, 0.58);
          }
          u32[i] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tropical_lagoon_noon_hi;
},
function(){
const autumn_maple_lake_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 90;
  const skyRamp = makeRamp(['#5b8fb8', '#98c2d9', '#d7e8ec', '#edf4f2'], 28);
  const lakeRamp = makeRamp(['#173c61', '#235985', '#387ba8', '#5c9ec2'], 20);
  const redRamp = makeRamp(['#5e1619', '#8f2424', '#cc3c29', '#ea6b33', '#f7a440'], 16);
  const goldRamp = makeRamp(['#8f381c', '#c96224', '#ea8f2d', '#f7c23b', '#ffe678'], 16);
  const cOut = hex('#24181e'), cHi = hex('#f7c23b'), cLo = hex('#183a5c');
  const cMtnFar = hex('#6e8299'), cMtn = hex('#586a82'), cMist = hex('#d9e8ea');
  const cLeafRed = hex('#d93b29'), cLeafGold = hex('#f7c63b'), cTrunk = hex('#3d2820');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const treeBuf = new Uint32Array(S * S);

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

  // Misty layered distant mountains along far shoreline
  for (let x = X0; x <= X1; x++) {
    const mf = Math.round(74 - Math.sin(x * 0.042) * 11 - Math.cos(x * 0.09) * 6.5);
    const mn = Math.round(81 - Math.sin(x * 0.055 + 1.2) * 7.5 - Math.cos(x * 0.12) * 4);
    for (let y = mf; y <= HZ; y++) {
      if (innerMask[y * S + x]) skyBuf[y * S + x] = y > 82 ? mixPack(cMtnFar, cMist, (y - 82) / 10) : cMtnFar;
    }
    for (let y = mn; y <= HZ; y++) {
      if (innerMask[y * S + x]) skyBuf[y * S + x] = y > 84 ? mixPack(cMtn, cMist, (y - 84) / 10) : cMtn;
    }
  }

  // Rich autumn maple foliage groves framing left and right banks
  function drawCanopy(cx, cy, rx, ry, ramp) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        const n = sn((cx + dx) * 0.25, (cy + dy) * 0.25);
        if (e > 0.78 + n * 0.36) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px <= X0 || px >= X1 || py <= Y0 || py >= Y1) continue;
        const i = py * S + px;
        if (!innerMask[i]) continue;
        const lit = clamp(0.64 - (dy / ry) * 0.42 - (dx / rx) * 0.2 + (n - 0.5) * 0.35, 0, 1);
        treeBuf[i] = ramp[Math.round(lit * 15)];
      }
    }
  }
  // Slender trunks peeking below foliage
  for (const [tx, ty] of [[28, 72], [46, 78], [122, 71], [105, 79], [134, 83]]) {
    for (let y = ty; y <= 92; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        const i = y * S + (tx + dx);
        if (innerMask[i]) treeBuf[i] = cTrunk;
      }
    }
  }
  drawCanopy(25, 68, 22, 16, redRamp);
  drawCanopy(45, 75, 19, 14, goldRamp);
  drawCanopy(32, 85, 16, 12, redRamp);
  drawCanopy(125, 66, 24, 18, redRamp);
  drawCanopy(106, 77, 18, 14, goldRamp);
  drawCanopy(136, 84, 19, 13, redRamp);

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
        if (treeBuf[i]) { u32[i] = treeBuf[i]; continue; }
        if (y <= HZ) { u32[i] = skyBuf[i]; continue; }
        // Quiet blue lake reflecting crimson-gold autumn foliage with gentle ripples
        const v = (y - HZ) / (Y1 - HZ);
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const rip = Math.sin(y * 0.72 + ph * 2 + x * 0.09);
        let col = lakeRamp[Math.round(clamp((1 - v) * 0.9 + bm * 0.04, 0, 1) * 19)];
        if (y < 126) {
          const refY = Math.round(HZ - (y - HZ) * 0.72);
          const refX = Math.round(x + rip * 2.2);
          if (refY > 45 && refY < HZ && refX > X0 && refX < X1) {
            const rc = treeBuf[refY * S + refX];
            if (rc) col = mixPack(col, rc, clamp(0.64 - v * 0.48, 0.12, 0.68));
          }
        }
        if (rip > 0.76 && (y & 1) === 0) col = mixPack(col, skyRamp[12], 0.55);
        u32[i] = col;
      }
    }

    // Two fluttering falling autumn leaves gliding slowly downward
    for (let k = 0; k < 2; k++) {
      const f = ((t + k * 24) % 48) / 47;
      const ly = Math.round(42 + f * 82);
      const lx = Math.round((k === 0 ? 68 : 96) + Math.sin(f * Math.PI * 3 + k) * 11.5);
      const col = k === 0 ? cLeafRed : cLeafGold;
      const col2 = k === 0 ? redRamp[13] : goldRamp[14];
      const i = ly * S + lx;
      if (innerMask[i]) {
        u32[i] = col;
        if (innerMask[i + 1]) u32[i + 1] = col2;
        if (innerMask[i + S]) u32[i + S] = col2;
        if (innerMask[i + S + 1]) u32[i + S + 1] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_maple_lake_hi;
},
function(){
const golden_wheat_field_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 76;
  const skyRamp = makeRamp(['#2378db', '#61b2f7', '#aae0ff', '#daf5ff'], 32);
  const wheatRamp = makeRamp(['#754814', '#ab6d1c', '#d69727', '#f2bf3d', '#ffe373', '#fff4b8'], 24);
  const cOut = hex('#241d15'), cHi = hex('#ffffff'), cLo = hex('#7a4d17');
  const cTrail = hex('#ffffff'), cTrailSoft = hex('#d9f0ff'), cStalk = hex('#a66b1b'), cEar = hex('#ffe67d'), cEarLo = hex('#db9d2a');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const grain = new Float32Array(S * S);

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
      grain[i] = h2(x * 3, y * 7);
      if (y < HZ) {
        const v = (y - Y0) / (HZ - Y0);
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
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
    u32.fill(0);

    // Sky + stretching white contrail jet ribbon
    for (let y = Y0; y < HZ; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }
    const tip = 26 + (t / N) * 118;
    for (let x = X0 + 1; x <= Math.min(X1 - 1, Math.round(tip)); x++) {
      const cy = 53 - (x - X0) * 0.16;
      const age = clamp((tip - x) / 48, 0, 1);
      const iy = Math.round(cy);
      const i = iy * S + x;
      if (innerMask[i]) u32[i] = cTrail;
      if (age > 0.18 && innerMask[i + S]) u32[i + S] = mixPack(u32[i + S], cTrailSoft, 0.72);
      if (age > 0.55 && innerMask[i - S]) u32[i - S] = mixPack(u32[i - S], cTrailSoft, 0.35);
    }

    // Rolling golden wheat ocean sweeping in rich sunlit waves left -> right
    for (let y = HZ; y <= Y1; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      const v = (y - HZ) / (Y1 - HZ);
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const wave = Math.sin(x * 0.10 - ph * 2 + y * 0.145);
        const swell = Math.cos(x * 0.045 - ph + y * 0.08) * 0.25;
        let wv = 0.45 + (wave * 0.72 + swell) * 0.42 + (grain[i] - 0.5) * 0.20 + bm * 0.04;
        if (y < HZ + 7) wv = Math.max(wv, 0.74 + Math.sin(x * 0.2 + ph) * 0.12);
        // Subtle darker vertical stalk depth toward bottom
        if (v > 0.5 && grain[i] < 0.18) wv -= 0.18;
        u32[i] = wheatRamp[Math.round(clamp(wv, 0, 1) * 23)];
      }
    }

    // Crisp foreground swaying wheat stalks & plump golden ears
    for (let x = X0 + 3; x <= X1 - 3; x += 5) {
      const sw = Math.sin(ph * 2 - x * 0.095) * 4.5;
      const h = 19 + (x % 9);
      for (let s = 0; s <= h; s++) {
        const f = s / h;
        const sx = x + sw * f * f;
        const sy = Y1 - 1 - s;
        if (s < h - 7) {
          plot(sx, sy, cStalk);
        } else {
          plot(sx, sy, cEar);
          plot(sx + 1, sy, cEarLo);
          if (s === h) plot(sx + sw * 0.15, sy - 1, wheatRamp[23]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_wheat_field_hi;
},
function(){
const tuscan_cypress_hills_hi = (() => {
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
  const skyRamp = makeRamp(['#664161', '#b56752', '#ea9d55', '#ffd985', '#fff2be'], 32);
  const hillRamp = makeRamp(['#573d1d', '#875e29', '#bd8d38', '#e3b852', '#fae084'], 20);
  const roadRamp = makeRamp(['#947852', '#bda06e', '#d9bf8c'], 8);
  const treeRamp = makeRamp(['#172619', '#254024', '#386131', '#5c8a43', '#80ad54'], 12);
  const cOut = hex('#211819'), cHi = hex('#f7d26a'), cLo = hex('#4a3418');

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
      if (y <= 78) {
        const v = (y - Y0) / 56;
        const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        staticBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 31)];
      }
    }
  }

  // Rolling golden back Tuscan hills with warm ridge rim glow
  for (let x = X0; x <= X1; x++) {
    const h1 = Math.round(73 - Math.sin(x * 0.036 + 0.2) * 10.2);
    for (let y = h1; y <= 108; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - h1;
      const furrow = Math.sin((x + y * 0.5) * 0.16) * 0.04;
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      let hv = 0.68 - d * 0.015 + furrow;
      if (d <= 2) hv = 0.96 - d * 0.06;
      staticBuf[i] = hillRamp[Math.round(clamp(hv + bm * 0.04, 0, 1) * 19)];
    }
  }

  // Mid foreground rolling hillside with graceful S-curved dusty limestone lane
  for (let x = X0; x <= X1; x++) {
    const h2y = Math.round(92 - Math.cos(x * 0.034 - 0.6) * 10.2);
    for (let y = h2y; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - h2y;
      const road = 81 + Math.sin((y - 92) * 0.10) * 17.5;
      const rd = Math.abs(x - road);
      const rw = (y - 83) * 0.145 + 1.4;
      const n = sn(x * 0.12, y * 0.18);
      const bm = B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
      if (rd < rw) {
        const rv = clamp(0.85 - (rd / rw) * 0.55 + (n - 0.5) * 0.2, 0, 1);
        staticBuf[i] = roadRamp[Math.round(rv * 7)];
      } else {
        let hv = 0.72 - d * 0.013 + (n - 0.5) * 0.12;
        if (d <= 2) hv = 0.98 - d * 0.06;
        // Cast soft diagonal sunset shadow beside cypress trunks
        staticBuf[i] = hillRamp[Math.round(clamp(hv + bm * 0.04, 0, 1) * 19)];
      }
    }
  }

  // Cypress tree definitions lining crest & winding lane
  const trees = [
    [33, 76, 25], [47, 81, 23], [63, 88, 21],
    [93, 92, 23], [108, 97, 27], [124, 104, 30], [76, 108, 27]
  ];

  // Bake subtle long golden-hour ground shadows to right of each cypress
  for (const [bx, by, h] of trees) {
    for (let s = 0; s < Math.round(h * 0.95); s++) {
      const sx = bx + s;
      const sy = by + Math.round(s * 0.18);
      for (let w = -1; w <= 1; w++) {
        const px = sx, py = sy + w;
        if (px > X0 && px < X1 && py > Y0 && py < Y1) {
          const i = py * S + px;
          if (innerMask[i]) {
            const c = staticBuf[i];
            const r = (c & 255) * 0.72 | 0;
            const g = ((c >> 8) & 255) * 0.72 | 0;
            const b = ((c >> 16) & 255) * 0.72 | 0;
            staticBuf[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
          }
        }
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
    const sw = Math.sin(ph) * 2.1;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = staticBuf[i];
      }
    }

    // Slender Tuscan cypress trees with softly swaying sunlit tips
    for (const [bx, by, h] of trees) {
      // Short trunk
      plot(bx, by, cOut); plot(bx, by - 1, cOut); plot(bx, by - 2, cOut);
      for (let k = 2; k <= h; k++) {
        const f = (k - 2) / (h - 2);
        const r = f === 1 ? 0.4 : Math.max(0.9, Math.sin(Math.pow(f, 0.72) * Math.PI) * 5.0);
        const cx = bx + sw * f * f;
        const ir = Math.floor(r);
        for (let dx = -ir; dx <= ir; dx++) {
          const lit = clamp(0.65 - (dx / Math.max(1, r)) * 0.45 + f * 0.14 + Math.sin(k * 0.9 + dx) * 0.1, 0, 1);
          plot(cx + dx, by - k, treeRamp[Math.round(lit * 11)]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tuscan_cypress_hills_hi;
},
function(){
const thunderstorm_horizon_hi = (() => {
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

  const X0 = 11, Y0 = 22, X1 = 152, Y1 = 141, RAD = 11, HZ = 98;
  const cloudRamp = makeRamp(['#12182d', '#1c2642', '#2b395c', '#45547d', '#7381ab', '#b5b8e0'], 24);
  const seaRamp = makeRamp(['#0e182b', '#172842', '#253c5e', '#4b688c', '#c8c0f0'], 20);
  const cOut = hex('#0e0f1c'), cHi = hex('#6e7ca6'), cLo = hex('#121f36');
  const cBoltGlow = hex('#d8b8ff'), cBolt = hex('#ffffff');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const cloudVal = new Float32Array(S * S);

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
        const n1 = sn(x * 0.055, y * 0.075);
        const n2 = sn(x * 0.12 + 17, y * 0.14);
        const rim = Math.sin(x * 0.08) * 6.5 + Math.cos(x * 0.036) * 4.5;
        let cv = 0.28 + n1 * 0.34 + n2 * 0.18;
        if (y < 46) cv *= 0.65;
        if (y > 76 + rim) cv *= 0.55;
        cloudVal[i] = clamp(cv, 0, 1);
      }
    }
  }

  function drawSeg(x0, y0, x1, y1, thick, col) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const f = s / Math.max(1, steps);
      const px = Math.round(x0 + (x1 - x0) * f), py = Math.round(y0 + (y1 - y0) * f);
      for (let dx = -thick; dx <= thick; dx++) {
        const i = py * S + (px + dx);
        if (px + dx > X0 && px + dx < X1 && py > Y0 && py < Y1 && innerMask[i]) u32[i] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const flash = (t <= 4) || (t >= 18 && t <= 22) || (t >= 38 && t <= 40);
    const xOff = t >= 38 ? -22 : t >= 18 ? 15 : 0;
    const bx = 86 + xOff;
    u32.fill(0);

    // Brooding heavy thunderclouds with internal flash illumination
    for (let y = Y0; y <= HZ; y++) {
      const row = y * S;
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        let cv = cloudVal[i] + bm * 0.04;
        if (flash) {
          const d = Math.hypot(x - bx, y - 62);
          if (d < 46) cv += Math.pow(1 - d / 46, 1.5) * 0.62;
        }
        u32[i] = cloudRamp[Math.round(clamp(cv, 0, 1) * 23)];
      }
    }

    // Choppy stormy sea with lightning reflection shimmer
    for (let y = HZ + 1; y <= Y1; y++) {
      const row = y * S;
      const v = (y - HZ) / (Y1 - HZ);
      const bmRow = (y & 3) << 2;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        const bm = B4[bmRow | (x & 3)] / 16 - 0.5;
        const w = Math.sin(x * 0.145 + ph * 2 + y * 0.65);
        const w2 = Math.cos(x * 0.24 - ph + y * 0.9);
        let sv = clamp((1 - v) * 0.52 + 0.06 + (w > 0.4 ? 0.16 : 0) + bm * 0.04, 0, 1);
        let col = seaRamp[Math.round(sv * 15)];
        if ((y & 1) === 0 && w * 0.7 + w2 * 0.3 > 0.58) {
          const nearFlash = flash && Math.abs(x - bx) < 30;
          col = nearFlash ? cBolt : seaRamp[16];
        }
        u32[i] = col;
      }
    }

    // Sharp white-violet lightning fork & secondary branch
    if (flash) {
      const pts = [[bx + 4, 52], [bx - 6, 67], [bx + 5, 72], [bx - 4, 86], [bx - 9, HZ]];
      for (let k = 0; k < pts.length - 1; k++) {
        drawSeg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2, cBoltGlow);
      }
      drawSeg(bx + 1, 71, bx + 14, 86, 1, cBoltGlow);
      drawSeg(bx + 14, 86, bx + 19, 92, 0, cBoltGlow);
      for (let k = 0; k < pts.length - 1; k++) {
        drawSeg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 0, cBolt);
        drawSeg(pts[k][0] + 1, pts[k][1], pts[k + 1][0] + 1, pts[k + 1][1], 0, cBolt);
      }
      // Subtle water impact flash glow
      for (let dx = -12; dx <= 12; dx++) {
        const i = (HZ + 1) * S + (bx - 9 + dx);
        if (bx - 9 + dx > X0 && bx - 9 + dx < X1 && innerMask[i]) {
          u32[i] = mixPack(u32[i], cBolt, clamp(1 - Math.abs(dx) / 12, 0, 0.9));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderstorm_horizon_hi;
},
function(){
const summer_cumulus_sky_hi = (() => {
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
  const skyRamp = makeRamp(['#175bc2', '#398ce6', '#7ec2f8', '#c8ecff'], 40);
  const cloudRamp = makeRamp(['#8daed1', '#adc7e3', '#d0e2f5', '#edf5ff', '#ffffff'], 20);
  const cOut = hex('#182b47'), cHi = hex('#ffffff'), cLo = hex('#8aa8cc');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const cloudBase = new Uint32Array(S * S);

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
      skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 39)];
    }
  }

  // Smooth-sum volumetric cumulonimbus silhouette helper (precomputed into static sprites!)
  const baseBlobs = [
    [60, 79, 24.5, 20.0], [104, 78, 25.0, 20.0],
    [41, 102, 23.0, 18.0], [82, 95, 35.0, 24.0], [120, 104, 24.0, 18.0],
    [55, 122, 33.0, 19.0], [105, 123, 32.0, 18.5],
    [76, 68, 17.5, 15.0], [92, 68, 17.5, 15.0]
  ];
  const crownBlobs = [
    [82, 56, 25.0, 21.5], [71, 63, 16.0, 14.0], [93, 62, 16.0, 14.0]
  ];

  function buildCloudLayer(blobs, target, yMin, yMax) {
    const field = new Float32Array(S * S);
    for (let py = yMin; py < yMax; py++) {
      for (let px = 14; px < 150; px++) {
        let sum = 0;
        for (let b = 0; b < blobs.length; b++) {
          const [bx, by, rx, ry] = blobs[b];
          const ex = (px - bx) / rx, ey = (py - by) / ry;
          const d2 = ex * ex + ey * ey;
          if (d2 < 1.35) {
            const w = Math.max(0, 1 - d2 / 1.35);
            sum += w * w * 1.45;
          }
        }
        if (sum > 0.36) {
          const billow = (sn(px * 0.095, py * 0.095) - 0.5) * 0.24 + (sn(px * 0.2 + 7, py * 0.2) - 0.5) * 0.12;
          field[py * S + px] = sum + billow;
        }
      }
    }
    for (let py = yMin + 1; py < yMax - 1; py++) {
      const bmRow = (py & 3) << 2;
      for (let px = 15; px < 149; px++) {
        const i = py * S + px;
        if (!innerMask[i] || field[i] <= 0.44) continue;
        // Directional gradient normal from the smooth density field -> true 3D lit cumulus!
        const dfx = field[i + 1] - field[i - 1];
        const dfy = field[i + S] - field[i - S];
        const ndotL = clamp((dfx * 0.58 + dfy * 0.80) * 1.9 + 0.54, 0, 1);
        const heightShade = 1 - clamp((py - 40) / 96, 0, 1);
        const bm = B4[bmRow | (px & 3)] / 16 - 0.5;
        let lv = 0.24 + ndotL * 0.56 + heightShade * 0.24 + (sn(px * 0.14, py * 0.14) - 0.5) * 0.14 + bm * 0.035;
        if (py > 120) lv -= (py - 120) * 0.025;
        target[i] = cloudRamp[Math.round(clamp(lv, 0, 1) * 19)];
      }
    }
  }

  // Precompute unified base cloud + precompute 5 discrete crown-offset frames (ultra fast!)
  const cloudVariants = [];
  for (let k = -2; k <= 2; k++) {
    const buf = new Uint32Array(S * S);
    const shiftedCrown = crownBlobs.map(([bx, by, rx, ry]) => [bx, by + k, rx, ry]);
    buildCloudLayer([...baseBlobs, ...shiftedCrown], buf, 30, Y1);
    cloudVariants.push(buf);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const puffIdx = clamp(Math.round(Math.sin(ph) * 2) + 2, 0, 4);
    const cloudBuf = cloudVariants[puffIdx];
    const cx = X0 + ((t / N) * 160) % 160;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (cloudBuf[i]) u32[i] = cloudBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // High thin drifting cirrus wisps across vivid blue summer sky
    for (const ox of [cx, cx - 160]) {
      for (let s = 0; s < 36; s++) {
        const px = Math.round(ox + s);
        const py = Math.round(37 - s * 0.08 + Math.sin(s * 0.14) * 1.1);
        if (px > X0 && px < X1 && py > Y0 && py < Y1) {
          const i = py * S + px;
          if (!cloudBuf[i] && innerMask[i]) {
            const a = Math.sin((s / 36) * Math.PI) * 0.85;
            u32[i] = mixPack(u32[i], cloudRamp[19], a);
            if (!cloudBuf[i + S] && innerMask[i + S]) u32[i + S] = mixPack(u32[i + S], cloudRamp[14], a * 0.6);
          }
        }
      }
      for (let s = 0; s < 26; s++) {
        const px = Math.round(ox + 10 + s);
        const py = Math.round(42 - s * 0.07);
        if (px > X0 && px < X1 && py > Y0 && py < Y1) {
          const i = py * S + px;
          if (!cloudBuf[i] && innerMask[i]) {
            const a = Math.sin((s / 26) * Math.PI) * 0.6;
            u32[i] = mixPack(u32[i], cloudRamp[16], a);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return summer_cumulus_sky_hi;
},
function(){
const purple_twilight_sky_hi = (() => {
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
  const skyRamp = makeRamp(['#151f4d', '#333478', '#6e4e94', '#b8729d', '#f0a297', '#ffdbb0'], 48);
  const cOut = hex('#171429'), cHi = hex('#f7e8c6'), cLo = hex('#281f3d');
  const cMoon = hex('#fff8d6'), cMoonEdge = hex('#e8d5a8'), cStar = hex('#fff8df'), cStarSoft = hex('#b0c0eb');
  const cWisp = hex('#281f3d'), cWispEdge = hex('#423052');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const mx = 53, my = 52;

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
      const dm = Math.hypot(x - mx, y - my);
      const halo = Math.max(0, 1 - dm / 28);
      let col = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 47)];
      if (halo > 0) col = mixPack(col, cMoon, halo * halo * 0.22);
      const dc = Math.hypot(x - (mx + 6.2), y - (my - 2.6));
      if (dm <= 12.2 && dc > 11.1) {
        col = dm > 11.2 || dc < 11.8 ? cMoonEdge : cMoon;
      }
      skyBuf[i] = col;
    }
  }

  const stars = [[86, 33, 0], [128, 66, 5], [70, 44, 9], [118, 36, 3], [32, 34, 7], [140, 42, 11]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const off = (t / N) * 160;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = skyBuf[i];
      }
    }

    // Prominent evening star gently twinkling beside crescent moon
    const sx0 = 106, sy0 = 49, si = sy0 * S + sx0;
    const big = (t % 24) < 8;
    u32[si] = cStar;
    u32[si - 1] = cStarSoft; u32[si + 1] = cStarSoft;
    u32[si - S] = cStarSoft; u32[si + S] = cStarSoft;
    if (big) {
      u32[si - 2] = mixPack(u32[si - 2], cStarSoft, 0.7);
      u32[si + 2] = mixPack(u32[si + 2], cStarSoft, 0.7);
      u32[si - S * 2] = mixPack(u32[si - S * 2], cStarSoft, 0.7);
      u32[si + S * 2] = mixPack(u32[si + S * 2], cStarSoft, 0.7);
    }

    // Delicate secondary stars
    for (let k = 0; k < stars.length; k++) {
      const [sx, sy, p] = stars[k];
      const i = sy * S + sx;
      if (innerMask[i]) u32[i] = ((t + p * 2) % 16) < 7 ? cStar : cStarSoft;
    }

    // Silhouetted wispy dusk cloud ribbons gliding slowly across peach-rose glow
    for (const [bx, by, len, h] of [[18, 96, 48, 5.2], [86, 108, 54, 5.8], [46, 124, 42, 4.4]]) {
      const cx = X0 + ((bx + off) % 160) - 24;
      for (const ox of [cx, cx - 160, cx + 160]) {
        if (ox < X0 - 60 || ox > X1 + 60) continue;
        for (let px = Math.max(X0 + 1, Math.floor(ox - len * 0.55)); px <= Math.min(X1 - 1, Math.ceil(ox + len * 0.55)); px++) {
          const u = (px - ox) / (len * 0.5);
          if (Math.abs(u) >= 1) continue;
          const taper = Math.pow(1 - u * u, 1.3);
          const bump = Math.sin(u * 4.5 + by) * 0.35 + 0.65;
          const topY = by - taper * h * bump;
          const botY = by + taper * h * 0.38;
          for (let py = Math.floor(topY); py <= Math.ceil(botY); py++) {
            const i = py * S + px;
            if (py > Y0 && py < Y1 && innerMask[i]) {
              u32[i] = py > botY - 1.2 ? cWispEdge : cWisp;
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return purple_twilight_sky_hi;
},
function(){
const blizzard_whiteout_hi = (() => {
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
  const skyRamp = makeRamp(['#9cb3cc', '#bdd2e6', '#dae8f5', '#edf5fc'], 24);
  const cOut = hex('#283547'), cHi = hex('#ffffff'), cLo = hex('#a8bfd4');
  const cMtnTop = hex('#7c94ad'), cMtnDark = hex('#586f87'), cSpruce = hex('#6e869e'), cWhite = hex('#ffffff'), cStreak = hex('#eaf3fa');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const skyBuf = new Uint32Array(S * S);
  const mtnBuf = new Uint32Array(S * S);
  const spruceMask = new Uint8Array(S * S);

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
      skyBuf[i] = skyRamp[Math.round(clamp(v * 0.96 + bm * 0.032, 0, 1) * 23)];
    }
  }

  // Craggy alpine mountain massif fading into blizzard mist
  for (let x = X0; x <= X1; x++) {
    const p1 = Math.max(0, 41 - Math.abs(x - 68) * 0.88);
    const p2 = Math.max(0, 26 - Math.abs(x - 120) * 0.80);
    const m = Math.round(93 - Math.max(p1, p2) + Math.sin(x * 0.16) * 1.8);
    for (let y = m; y <= Y1; y++) {
      const i = y * S + x;
      if (!innerMask[i]) continue;
      const d = y - m;
      const crag = sn(x * 0.13, y * 0.13);
      mtnBuf[i] = d < 16 + crag * 6 ? cMtnTop : cMtnDark;
    }
  }

  // Faint windswept spruce silhouettes framing sides
  for (const [fx, top] of [[33, 79], [125, 86]]) {
    for (let dy = 0; dy < 58; dy++) {
      const hw = Math.round(dy * 0.34 + (dy % 11 < 4 ? 3.5 : 0));
      for (let dx = -hw; dx <= hw; dx++) {
        const px = fx + dx, py = top + dy;
        if (px > X0 && px < X1 && py < Y1 && innerMask[py * S + px]) spruceMask[py * S + px] = 1;
      }
    }
  }

  // Driving diagonal snow particles (top-left -> bottom-right)
  const W = X1 - X0 - 2, H = Y1 - Y0 - 2;
  const flakes = [];
  for (let i = 0; i < 88; i++) {
    const bx = Math.floor(h2(i * 3, 2) * W);
    const by = Math.floor(h2(i * 5, 11) * H);
    const sp = 1 + (i % 3);
    flakes.push([bx, by, sp, i % 4 === 0 ? 1 : 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const haze = 0.28 + (Math.sin(ph) * 0.5 + 0.5) * 0.42;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      const gust = Math.sin(ph * 2 + y * 0.08) * 0.12;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) { u32[i] = borderBuf[i]; continue; }
        if (!innerMask[i]) continue;
        let col = skyBuf[i];
        if (mtnBuf[i]) col = mixPack(col, mtnBuf[i], clamp(haze - gust, 0.15, 0.72));
        if (spruceMask[i]) col = mixPack(col, cSpruce, 0.65);
        u32[i] = col;
      }
    }

    // Fierce diagonal rushing blizzard snow streaks
    for (let k = 0; k < flakes.length; k++) {
      const [bx, by, sp, streak] = flakes[k];
      const fx = X0 + 1 + ((bx + Math.round((t * sp * 2 * W) / N / 3)) % W);
      const fy = Y0 + 1 + ((by + Math.round((t * sp * H) / N / 2)) % H);
      const i = fy * S + fx;
      if (!innerMask[i]) continue;
      u32[i] = cWhite;
      if (streak) {
        if (innerMask[i + S + 1]) u32[i + S + 1] = cStreak;
        if (innerMask[i + S * 2 + 2]) u32[i + S * 2 + 2] = mixPack(u32[i + S * 2 + 2], cStreak, 0.6);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blizzard_whiteout_hi;
},
function(){
const jungle_rain_canopy_hi = (() => {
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
  const bgRamp = makeRamp(['#1a3e2c', '#132c21', '#0e1f18'], 24);
  const cOut = hex('#0d1c16'), cHi = hex('#5ea35c'), cLo = hex('#12291e');
  const cTrunk = hex('#10241b'), cTrunkEdge = hex('#1c3b29');
  const cLeafMid = hex('#2c633b'), cLeafDark = hex('#1c422a'), cLeafHi = hex('#79bf67'), cLeafTip = hex('#4d944e'), cVein = hex('#1b3e28');
  const cRain1 = hex('#e3f7f7'), cRain2 = hex('#9ec7c7');

  const innerMask = new Uint8Array(S * S);
  const borderBuf = new Uint32Array(S * S);
  const bgBuf = new Uint32Array(S * S);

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
      bgBuf[i] = bgRamp[Math.round(clamp(v * 0.96 + bm * 0.04, 0, 1) * 23)];
    }
  }

  // Distant mossy rainforest trunks
  for (const [tx, tw] of [[46, 7], [73, 5], [100, 8], [118, 5]]) {
    for (let y = Y0 + 1; y < Y1; y++) {
      for (let dx = 0; dx < tw; dx++) {
        const i = y * S + (tx + dx);
        if (innerMask[i]) bgBuf[i] = dx === 0 ? cTrunkEdge : cTrunk;
      }
    }
  }

  const W = X1 - X0 - 2, H = Y1 - Y0 - 2;
  const drops = [];
  for (let i = 0; i < 66; i++) {
    drops.push([Math.floor(h2(i * 3, 5) * W), Math.floor(h2(i * 7, 13) * H), i % 3 === 0 ? 1 : 0]);
  }

  function drawFrond(bx, by, dx, dy, nod, cMain, cHiL, maxW) {
    const steps = 44;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const fx = Math.round(bx + dx * k);
      const fy = Math.round(by + dy * k + k * k * (8.5 + nod));
      const hw = Math.max(1, Math.round(Math.sin(k * Math.PI) * maxW));
      for (let w = -hw; w <= hw; w++) {
        const py = fy + w;
        if (fx <= X0 || fx >= X1 || py <= Y0 || py >= Y1) continue;
        const i = py * S + fx;
        if (!innerMask[i]) continue;
        // Central midrib vein + diagonal leaflet grooves + wet sunlit upper rim
        const col = w <= -hw + 1 ? cHiL : w === 0 ? cVein : (s % 4 === 0 && Math.abs(w) > 1) ? cVein : cMain;
        u32[i] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const nod = Math.sin(ph * 2) * 3.4;
    u32.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const row = y * S;
      for (let x = X0; x <= X1; x++) {
        const i = row + x;
        if (borderBuf[i]) u32[i] = borderBuf[i];
        else if (innerMask[i]) u32[i] = bgBuf[i];
      }
    }

    // Dense diagonal tropical squall downpour streaks
    for (let k = 0; k < drops.length; k++) {
      const [bx, by, bright] = drops[k];
      const rx = X0 + 1 + ((bx - t * 3 + W * 8) % W);
      const ry = Y0 + 1 + ((by + t * 6) % H);
      const len = bright ? 9 : 6;
      const col = bright ? cRain1 : cRain2;
      for (let s = 0; s < len; s++) {
        const px = rx - (s >> 1), py = ry + s;
        if (px <= X0 || px >= X1 || py <= Y0 || py >= Y1) continue;
        const i = py * S + px;
        if (innerMask[i]) u32[i] = mixPack(u32[i], col, bright ? 0.85 : 0.58);
      }
    }

    // Lush swaying broad tropical leaves & canopy fronds framing foreground
    drawFrond(29, 26, 36, 32, nod * 0.7, cLeafDark, cLeafTip, 8.2);
    drawFrond(134, 26, -36, 30, nod * 0.7, cLeafDark, cLeafTip, 8.2);
    drawFrond(12, 48, 54, 14, nod, cLeafMid, cLeafHi, 9.0);
    drawFrond(151, 44, -54, 17, nod, cLeafMid, cLeafHi, 9.2);
    drawFrond(12, 114, 49, -13, nod * 0.85, cLeafDark, cLeafTip, 8.6);
    drawFrond(151, 110, -52, -9, nod * 0.85, cLeafDark, cLeafTip, 8.6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jungle_rain_canopy_hi;
}
]);
