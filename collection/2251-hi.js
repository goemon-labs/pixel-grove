window.pixelBatch("2251-hi",[
function(){
const auraflare_hi = (() => {
  // 闘気オーラ　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#2c0912");
  const OUT_M = hex("#4a1019");
  const OUT_L = hex("#762118");
  const RAMP = new Uint32Array([
    hex("#660d1b"), hex("#8c121e"), hex("#b51b1f"), hex("#d8291d"),
    hex("#ef4319"), hex("#f96218"), hex("#ff841a"), hex("#ffa621"),
    hex("#ffc736"), hex("#ffe05e"), hex("#fff19c"), hex("#fffce0"),
    hex("#ffffff")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const heatBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, h) {
    const idx = y * S + x;
    if (h > heatBuf[idx]) heatBuf[idx] = h;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function addTongue(baseX, baseY, height, baseW, sway, phase, tierBias, freq) {
    const hInt = Math.ceil(height);
    for (let j = 0; j <= hInt; j++) {
      const y = baseY - j;
      if (y < 14 || y >= S - 14) continue;
      const v = j / height;
      const swayX = Math.sin(v * 5.0 - phase * 2) * sway * Math.pow(v, 0.85)
        + Math.sin(v * 10.5 - phase * 3 + freq) * sway * 0.24 * v;
      const flicker = 0.86 + 0.14 * Math.sin(v * 9.0 - phase * 2 + freq * 1.7);
      const halfW = baseW * Math.pow(Math.max(0, 1 - v), 0.72) * flicker;
      if (halfW < 0.7) continue;
      const cx = baseX + swayX;
      const xs = Math.max(14, Math.ceil(cx - halfW));
      const xe = Math.min(S - 15, Math.floor(cx + halfW));
      const invW = 1 / halfW;
      const vFade = 1 - v * 0.66;
      const striaSeed = v * 7.2 - phase * 2;
      for (let x = xs; x <= xe; x++) {
        const d = Math.abs(x - cx) * invW;
        const vein = Math.sin((x - cx) * 0.34 + Math.sin(striaSeed) * 1.4) * 0.065;
        const h = (1 - d * d * 0.84) * vFade + tierBias + vein * (1 - d);
        if (h > 0.03) mark(x, y, h);
      }
    }
  }

  function addBaseWave(cx, baseY, rx, ry, phase) {
    const x0 = Math.max(14, Math.floor(cx - rx));
    const x1 = Math.min(S - 15, Math.ceil(cx + rx));
    const y0 = Math.max(14, Math.floor(baseY - ry - 4));
    const y1 = Math.min(S - 15, Math.ceil(baseY + ry));
    for (let y = y0; y <= y1; y++) {
      const nyBase = (y - baseY) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const rip = Math.sin(nx * 5.6 + phase * 2) * 0.18 + Math.cos(nx * 11.0 - phase * 3) * 0.07;
        const d = Math.hypot(nx, nyBase - rip);
        if (d > 1.0) continue;
        const h = (1 - d * d * 0.86) * 0.94 + (nyBase > 0 ? 0.08 : -0.04);
        mark(x, y, h);
      }
    }
  }

  function drawEmber(cx, cy, r, u, ang) {
    const ri = Math.ceil(r + 1);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      if (y < 14 || y >= S - 14) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const x = Math.round(cx + dx);
        if (x < 14 || x >= S - 14) continue;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        // Elongated diamond/teardrop ember spark
        const d = Math.abs(lx) * 1.4 + Math.abs(ly * (ly > 0 ? 0.72 : 1.18));
        if (d > r) continue;
        const h = (1 - d / r) * 0.55 + (u < 0.45 ? 0.62 : u < 0.78 ? 0.44 : 0.28);
        mark(x, y, h);
      }
    }
  }

  const embers = [
    { ox: -40, sp: 1, off: 0.06, h: 92, sway: -9.5, r: 4.4 },
    { ox: -22, sp: 2, off: 0.28, h: 102, sway: 6.5, r: 3.8 },
    { ox: 26,  sp: 1, off: 0.52, h: 96, sway: 8.8, r: 4.2 },
    { ox: 42,  sp: 2, off: 0.17, h: 88, sway: -7.5, r: 3.6 },
    { ox: -48, sp: 1, off: 0.71, h: 74, sway: -6.8, r: 3.4 },
    { ox: 5,   sp: 2, off: 0.84, h: 108, sway: 5.5, r: 4.0 },
    { ox: 34,  sp: 1, off: 0.41, h: 98, sway: -5.4, r: 3.3 },
    { ox: -11, sp: 1, off: 0.64, h: 106, sway: 4.6, r: 3.2 },
    { ox: 17,  sp: 2, off: 0.91, h: 84, sway: 6.0, r: 3.0 },
    { ox: -31, sp: 2, off: 0.46, h: 78, sway: -4.2, r: 2.8 },
    { ox: 47,  sp: 1, off: 0.22, h: 72, sway: 5.0, r: 3.1 },
    { ox: -5,  sp: 1, off: 0.12, h: 112, sway: -3.4, r: 2.9 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    heatBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const baseY = 132;

    // Outer roaring crimson ki wings
    addTongue(cx - 44, baseY - 12, 42 + Math.sin(phase * 3 + 1.2) * 8, 12.0, -10.5, phase + 2.0, -0.09, 1.3);
    addTongue(cx + 44, baseY - 12, 43 + Math.cos(phase * 3 + 0.9) * 8, 12.0, 10.5, phase + 2.8, -0.09, 2.7);
    addTongue(cx - 31, baseY - 5, 66 + Math.sin(phase * 2 + 0.8) * 11, 18.0, -12.5, phase + 0.5, -0.02, 0.4);
    addTongue(cx + 31, baseY - 5, 64 + Math.cos(phase * 2 + 0.3) * 11, 18.0, 12.5, phase + 1.4, -0.02, 3.8);

    // Secondary jagged side licks
    addTongue(cx - 21, baseY - 2, 86 + Math.sin(phase * 2 + 1.5) * 10, 22.0, -9.0, phase + 0.9, 0.08, 2.1);
    addTongue(cx + 21, baseY - 2, 84 + Math.cos(phase * 2 + 1.0) * 10, 22.0, 9.0, phase + 1.9, 0.08, 4.5);

    // Tall central blazing spear of fighting ki
    addTongue(cx, baseY + 2, 106 + Math.sin(phase * 2) * 8, 27.5, 6.8, phase, 0.22, 0.0);

    // Swelling golden-scarlet base surge
    addBaseWave(cx, baseY - 3, 50, 12, phase);

    // Twin hot incandescent inner flame tongues
    addTongue(cx - 8, baseY + 3, 56 + Math.cos(phase * 3) * 7, 15.0, 4.5, phase + 0.6, 0.30, 1.9);
    addTongue(cx + 8, baseY + 3, 52 + Math.sin(phase * 3) * 7, 14.0, -4.5, phase + 2.3, 0.30, 3.2);

    // Fine rising ember sparks
    for (let i = 0; i < embers.length; i++) {
      const sk = embers[i];
      const u = ((t / N) * sk.sp + sk.off) % 1;
      const sy = baseY - 24 - u * sk.h;
      const sx = cx + sk.ox + Math.sin(u * TAU + sk.off * 9) * sk.sway;
      if (sy < 16 || sy > S - 16) continue;
      const rad = sk.r * (1 - u * 0.45);
      const ang = Math.cos(u * TAU + sk.off * 9) * 0.25;
      drawEmber(sx, sy, rad, u, ang);
    }

    // Shade with ordered Bayer dither + selective warm ruby outline
    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.46875) * 0.075;
          let v = heatBuf[idx] + d;
          let ri = Math.floor(v * RL);
          if (ri < 0) ri = 0;
          else if (ri > RL) ri = RL;
          outBuf[idx] = RAMP[ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = y > 112 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return auraflare_hi;
},
function(){
const manacharge_hi = (() => {
  // 魔力充填　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#140b30");
  const OUT_M = hex("#261858");
  const OUT_L = hex("#3a2c88");
  const V_RAMP = new Uint32Array([
    hex("#2d166e"), hex("#4724a0"), hex("#6434c8"), hex("#8652e6"),
    hex("#a878f8"), hex("#c8a8ff"), hex("#eaf2ff")
  ]);
  const B_RAMP = new Uint32Array([
    hex("#1c3890"), hex("#2458c4"), hex("#2f80ec"), hex("#3fb0ff"),
    hex("#76d4ff"), hex("#b8ecff"), hex("#e6faff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const colBuf = new Uint32Array(S * S);
  const valBuf = new Uint8Array(S * S); // 0=empty, 1=violet, 2=blue, 3=direct
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function markPx(x, y, col) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    colBuf[idx] = col;
    if (!valBuf[idx]) {
      valBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function ditherCol(ramp, val, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.65;
    let i = Math.floor(val * (ramp.length - 1) + d);
    if (i < 0) i = 0;
    else if (i >= ramp.length) i = ramp.length - 1;
    return ramp[i];
  }

  function drawDisc(cx, cy, r, ramp, vBase, hiBias) {
    const ri = Math.ceil(r);
    const x0 = Math.max(12, Math.floor(cx - ri));
    const x1 = Math.min(S - 13, Math.ceil(cx + ri));
    const y0 = Math.max(12, Math.floor(cy - ri));
    const y1 = Math.min(S - 13, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const lit = 1 - d / Math.max(0.5, r) + (dy < 0 ? hiBias : -hiBias * 0.6);
        markPx(x, y, ditherCol(ramp, Math.min(1, Math.max(0, vBase + lit * 0.58)), x, y));
      }
    }
  }

  function drawRibbon(phase, armOffset, frontHalf) {
    const cx = 79.5;
    const steps = 360;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = 138 - u * 68;
      const rx = 54.0 * Math.pow(1 - u, 0.72) + 5.5;
      const ry = 13.0 * (1 - u * 0.45);
      const ang = armOffset + u * Math.PI * 3.15 - phase * 2;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const x = cx + Math.cos(ang) * rx;
      const yy = y + z * ry * 0.58;
      const env = Math.sin(Math.min(1, u * 1.05) * Math.PI);
      const thick = (frontHalf ? 5.0 : 3.6) * (0.45 + 0.55 * env);
      const isBlue = u > 0.45;
      const ramp = frontHalf ? (isBlue ? B_RAMP : V_RAMP) : V_RAMP;
      const vBase = frontHalf ? (isBlue ? 0.30 + (u - 0.45) * 0.5 : 0.25 + u * 0.65) : 0.12 + u * 0.22;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(yy + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const px = Math.round(x + dx);
          // Smooth continuous luminous spine without scalloped bead banding
          const v = Math.min(1, Math.max(0, vBase + (1 - d / thick) * 0.54 + (dy < 0 ? 0.10 : -0.06)));
          markPx(px, py, ditherCol(ramp, v, px, py));
        }
      }
    }
  }

  function drawDiamond(cx, cy, rad, isAzure, glow) {
    const r = Math.max(2, Math.round(rad));
    const ramp = isAzure ? B_RAMP : V_RAMP;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const man = Math.abs(dx) * 1.15 + Math.abs(dy) * 0.85;
        if (man > r) continue;
        const n = 1 - man / r;
        const facet = (dx < 0 ? 0.12 : -0.10) + (dy < 0 ? 0.14 : -0.08);
        const val = Math.min(1, Math.max(0, 0.28 + n * 0.65 + facet + glow));
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        markPx(px, py, ditherCol(ramp, val, px, py));
      }
    }
  }

  function drawSpike(cx, cy, dirX, dirY, len, baseW, boost) {
    const li = Math.ceil(len);
    const nx = -dirY, ny = dirX;
    for (let k = 0; k <= li; k++) {
      const u = k / Math.max(1, len);
      const hw = baseW * Math.pow(1 - u, 1.45);
      const px = cx + dirX * k;
      const py = cy + dirY * k;
      for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
        if (Math.abs(s) > hw) continue;
        const d = Math.abs(s) / Math.max(0.5, hw);
        const v = Math.min(1, (1 - u * 0.62) * (1 - d * 0.42) + boost);
        const ix = Math.round(px + nx * s), iy = Math.round(py + ny * s);
        markPx(ix, iy, ditherCol(B_RAMP, v, ix, iy));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    valBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const coreY = 63.5;

    const wave = 0.5 + 0.5 * Math.cos(phase - 0.25);
    const flash = Math.pow(Math.max(0, Math.sin(phase * 0.5 + 0.55)), 10);
    const coreR = 22.0 + wave * 8.5 + flash * 6.5;

    // 1. Back spiral ribbons
    drawRibbon(phase, 0, false);
    drawRibbon(phase, Math.PI, false);

    // 2. Orbiting subtle halo ring around mana sphere
    const ringR = coreR + 8.0 + wave * 3.0;
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU + phase;
      const rx = cx + Math.cos(a) * ringR;
      const ry = coreY + Math.sin(a) * (ringR * 0.34);
      const thick = Math.sin(a) > 0 ? 1.8 : 1.1;
      if (Math.sin(a) < 0) drawDisc(rx, ry, thick, V_RAMP, 0.35, 0.2);
    }

    // 3. Central luminous mana core sphere with swirling plasma detail
    const ri = Math.ceil(coreR + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(coreY + dy);
      if (y < 14 || y >= S - 14) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const x = Math.round(cx + dx);
        if (x < 14 || x >= S - 14) continue;
        const n = d / coreR;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(ang * 3 - phase * 2 + n * 4.5) * 0.08;
        const lit = -(dx * 0.42 + dy * 0.54) / coreR;
        let v;
        if (flash > 0.42) {
          v = 1.0 - n * 0.45 + flash * 0.16;
        } else {
          v = (1 - n * 0.88) + lit * 0.18 + swirl + wave * 0.06;
        }
        const col = (n > 0.86 && lit < -0.15 && flash < 0.35)
          ? ditherCol(V_RAMP, 0.38 + (1 - n) * 2.0, x, y)
          : ditherCol(B_RAMP, v, x, y);
        markPx(x, y, col);
      }
    }

    // Front half of delicate orbit halo ring
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU + phase;
      const rx = cx + Math.cos(a) * ringR;
      const ry = coreY + Math.sin(a) * (ringR * 0.34);
      if (Math.sin(a) >= 0) drawDisc(rx, ry, 2.0, B_RAMP, 0.55, 0.28);
    }

    // 4. Cardinal + diagonal dazzling flare spikes
    const spLen = 14 + wave * 12 + flash * 14;
    const spW = 3.2 + wave * 1.4 + flash * 1.8;
    const rStart = coreR * 0.62;
    drawSpike(cx + rStart, coreY, 1, 0, spLen, spW, flash * 0.3);
    drawSpike(cx - rStart, coreY, -1, 0, spLen, spW, flash * 0.3);
    drawSpike(cx, coreY - rStart, 0, -1, spLen, spW, flash * 0.3);
    drawSpike(cx, coreY + rStart, 0, 1, spLen * 0.85, spW * 0.9, flash * 0.25);
    const dLen = spLen * 0.48;
    const dOff = rStart * 0.707;
    drawSpike(cx + dOff, coreY - dOff, 0.707, -0.707, dLen, spW * 0.58, flash * 0.2);
    drawSpike(cx - dOff, coreY - dOff, -0.707, -0.707, dLen, spW * 0.58, flash * 0.2);
    drawSpike(cx + dOff, coreY + dOff, 0.707, 0.707, dLen, spW * 0.58, flash * 0.2);
    drawSpike(cx - dOff, coreY + dOff, -0.707, 0.707, dLen, spW * 0.58, flash * 0.2);

    // 5. Front sweeping blue-violet spiral ribbons
    drawRibbon(phase, 0, true);
    drawRibbon(phase, Math.PI, true);

    // 6. Faceted diamond mana motes spiraling inward & upward
    for (let i = 0; i < 10; i++) {
      const u = (t / N + i / 10) % 1;
      const y = 140 - u * 82;
      const rOrbit = 54.0 * Math.pow(1 - u, 0.65) + 9.0;
      const ang = i * 2.1 + u * TAU * 1.45 - phase;
      const x = cx + Math.cos(ang) * rOrbit;
      const yy = y + Math.sin(ang) * 9.0 * (1 - u * 0.5);
      const sz = u > 0.86 ? 3.5 : (i % 2 === 0 ? 7.2 : 5.6);
      drawDiamond(x, yy, sz, i % 2 === 0, u > 0.5 ? 0.22 : 0.05);
    }

    // 7. Selective indigo-violet outline
    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (valBuf[idx]) {
          outBuf[idx] = colBuf[idx];
        } else if (valBuf[idx - 1] || valBuf[idx + 1] || valBuf[idx - S] || valBuf[idx + S]) {
          outBuf[idx] = y > 108 ? OUT_D : y < 52 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manacharge_hi;
},
function(){
const buffup_hi = (() => {
  // 強化の光輪　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#402109");
  const OUT_M = hex("#68390f");
  const OUT_L = hex("#9a5b14");
  const RAMP = new Uint32Array([
    hex("#7a410b"), hex("#a4590e"), hex("#cc7812"), hex("#ea9b1b"),
    hex("#f8bf2a"), hex("#ffdc54"), hex("#ffec8c"), hex("#fff7c4"),
    hex("#ffffff")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const valBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, v, force) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    if (force || v > valBuf[idx]) valBuf[idx] = v;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf, bright, phase) {
    const steps = 260;
    const rInt = Math.ceil(thick);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      const glint = Math.pow(Math.max(0, Math.cos(ang - phase * 2)), 8) * 0.30;
      // Subtle engraved bead notches along the ring
      const notch = Math.sin(ang * 24) > 0.72 ? 0.14 : 0;
      for (let dy = -rInt; dy <= rInt; dy++) {
        const y = Math.round(py + dy);
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const x = Math.round(px + dx);
          const ny = dy / thick;
          let v = (frontHalf ? 0.56 : 0.38) - ny * 0.36 + (bright ? 0.16 : 0) + glint + notch;
          if (Math.abs(d - thick * 0.85) < 0.6 && ny > 0.2) v -= 0.18;
          mark(x, y, Math.min(1, Math.max(0, v)), false);
        }
      }
    }
  }

  function drawStreak(cx, yBot, len, hwMax, boost) {
    const lInt = Math.ceil(len);
    for (let j = 0; j <= lInt; j++) {
      const y = Math.round(yBot - j);
      if (y < 14 || y >= S - 14) continue;
      const u = j / Math.max(1, len);
      const env = Math.sin(u * Math.PI);
      const hw = hwMax * env;
      if (hw < 0.6) continue;
      const xi = Math.round(cx);
      const hi = Math.ceil(hw);
      for (let dx = -hi; dx <= hi; dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        let v = (1 - d * 0.66) * (0.58 + 0.38 * env) + boost * 0.14;
        mark(xi + dx, y, Math.min(1, v), false);
      }
    }
  }

  function drawUpMote(cx, cy, sz, tail) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let dy = -sz; dy <= sz + tail; dy++) {
      const y = yi + dy;
      if (y < 14 || y >= S - 14) continue;
      if (dy <= sz) {
        const hw = Math.floor((sz - Math.abs(dy)) * 0.85);
        for (let dx = -hw; dx <= hw; dx++) {
          const v = 1.0 - (Math.abs(dx) + Math.abs(dy)) / (sz * 1.9);
          mark(xi + dx, y, Math.max(0.35, v), true);
        }
      } else {
        const u = (dy - sz) / Math.max(1, tail);
        const v = 0.72 * (1 - u);
        mark(xi, y, v, false);
        if (u < 0.5) {
          mark(xi - 1, y, v * 0.65, false);
          mark(xi + 1, y, v * 0.65, false);
        }
      }
    }
  }

  const streaks = [
    { x: 42, off: 0.12, len: 68, w: 3.4 },
    { x: 61, off: 0.48, len: 82, w: 4.5 },
    { x: 80, off: 0.25, len: 102, w: 5.8 },
    { x: 99, off: 0.72, len: 78, w: 4.4 },
    { x: 118, off: 0.35, len: 64, w: 3.4 },
    { x: 51, off: 0.84, len: 56, w: 2.6 },
    { x: 109, off: 0.06, len: 58, w: 2.6 },
  ];

  const motes = [
    { ox: -50, off: 0.05, sz: 4, tail: 8 },
    { ox: -34, off: 0.52, sz: 5, tail: 10 },
    { ox: -16, off: 0.28, sz: 4, tail: 9 },
    { ox: 12,  off: 0.78, sz: 5, tail: 10 },
    { ox: 33,  off: 0.16, sz: 4, tail: 8 },
    { ox: 51,  off: 0.62, sz: 5, tail: 9 },
    { ox: -2,  off: 0.90, sz: 4, tail: 7 },
    { ox: 22,  off: 0.42, sz: 3, tail: 6 },
    { ox: -42, off: 0.34, sz: 3, tail: 6 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    valBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 131 - u * 96;
      const rx = 44.0 + Math.sin(u * Math.PI) * 12.0;
      const ry = 13.0 + u * 2.5;
      const thick = u > 0.86 ? 2.4 : (u < 0.12 ? 2.8 : 4.2);
      const bright = u > 0.28 && u < 0.80;
      rings.push({ y, rx, ry, thick, bright });
    }

    // 1. Back halves of the 3 ornate golden halos
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false, r.bright, phase);

    // 2. Luminous upward light streaks piercing through
    for (const st of streaks) {
      const u = (t / N + st.off) % 1;
      const yBot = 141 - u * 30;
      const boost = Math.sin(u * Math.PI);
      drawStreak(st.x, yBot, st.len * (0.76 + 0.24 * boost), st.w, boost);
    }

    // 3. Front halves of the 3 halos overlapping beams
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true, r.bright, phase);

    // 4. Upward-popping diamond light motes with tapered trails
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const my = 128 - u * 100;
      const sz = u > 0.86 ? 2 : m.sz;
      drawUpMote(cx + m.ox, my, sz, Math.round(m.tail * (1 - u * 0.6)));
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.5) * 0.08;
          let ri = Math.floor((valBuf[idx] + d) * RL);
          if (ri < 0) ri = 0;
          else if (ri > RL) ri = RL;
          outBuf[idx] = RAMP[ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = y > 108 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return buffup_hi;
},
function(){
const debuffdown_hi = (() => {
  // 弱体の暗雲　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#12081c");
  const OUT_M = hex("#211234");
  const OUT_L = hex("#362052");
  const RAMP = new Uint32Array([
    hex("#26153a"), hex("#3a2254"), hex("#503170"), hex("#68448a"),
    hex("#825da2"), hex("#9d7ab8"), hex("#b99cd0"), hex("#d5c0e4")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const valBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, v) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    valBuf[idx] = v;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 250;
    const rInt = Math.ceil(thick);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      // Subtle gloomy notch erosion on dark ring
      const wobble = 1.0 + Math.sin(ang * 11) * 0.025;
      const px = cx + Math.cos(ang) * rx * wobble;
      const py = cy + s * ry;
      for (let dy = -rInt; dy <= rInt; dy++) {
        const y = Math.round(py + dy);
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const x = Math.round(px + dx);
          const ny = dy / thick;
          let v = (frontHalf ? 0.36 : 0.18) - ny * 0.34;
          if (Math.sin(ang * 16) > 0.78 && frontHalf) v -= 0.12;
          if (ny < -0.55 && frontHalf) v += 0.24;
          mark(x, y, Math.min(1, Math.max(0, v)));
        }
      }
    }
  }

  function drawMistPuff(cx, cy, rx, ry, bias) {
    const mx = Math.ceil(rx + 2), my = Math.ceil(ry + 2);
    for (let dy = -my; dy <= my; dy++) {
      const y = Math.round(cy + dy);
      if (y < 14 || y >= S - 14) continue;
      const ny = dy / ry;
      for (let dx = -mx; dx <= mx; dx++) {
        const x = Math.round(cx + dx);
        if (x < 14 || x >= S - 14) continue;
        const nx = dx / rx;
        // Multi-lobe billowing cloud silhouette instead of plain ovals
        const lobe = Math.sin(nx * 3.6 + 0.8) * 0.14 + Math.cos(ny * 3.1 - nx * 1.8) * 0.10;
        const d = Math.hypot(nx, ny) + lobe;
        if (d > 1.0) continue;
        const lit = -(nx * 0.32 + ny * 0.72) * 0.46 + 0.46 + bias;
        const v = Math.min(1, Math.max(0.06, lit - (d > 0.72 ? (d - 0.72) * 0.85 : 0)));
        mark(x, y, v);
      }
    }
  }

  function drawHeavyMote(cx, cy, sz) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let dy = -sz * 2; dy <= sz + 2; dy++) {
      const y = yi + dy;
      if (y < 14 || y >= S - 14) continue;
      let hw;
      if (dy < 0) hw = Math.max(0, Math.round(sz * (1 + dy / (sz * 2.1)) * 0.52));
      else hw = Math.max(0, Math.round((sz + 2 - dy) * 0.72));
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.62 - (dy + sz) * 0.08 - Math.abs(dx) * 0.09 + (dy < -sz ? -0.14 : 0);
        mark(xi + dx, y, Math.min(0.95, Math.max(0.12, v)));
      }
    }
  }

  const wisps = [
    { ox: -34, oy: 56, rx: 19, ry: 11, ph: 0.2, b: -0.04 },
    { ox: 30,  oy: 72, rx: 20, ry: 12, ph: 1.8, b: 0.02 },
    { ox: -9,  oy: 92, rx: 23, ry: 12.5, ph: 3.1, b: -0.02 },
    { ox: 33,  oy: 108, rx: 16, ry: 9.5, ph: 4.5, b: -0.08 },
    { ox: -36, oy: 110, rx: 15, ry: 9.0, ph: 5.2, b: -0.10 },
    { ox: 12,  oy: 52, rx: 15, ry: 8.5, ph: 2.5, b: 0.06 },
  ];

  const motes = [
    { ox: -40, off: 0.05, sz: 4 },
    { ox: -21, off: 0.38, sz: 5 },
    { ox: -2,  off: 0.14, sz: 5 },
    { ox: 17,  off: 0.62, sz: 4 },
    { ox: 36,  off: 0.26, sz: 5 },
    { ox: 48,  off: 0.78, sz: 3 },
    { ox: -29, off: 0.70, sz: 4 },
    { ox: 8,   off: 0.88, sz: 3 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    valBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 30 + u * 98;
      const rx = 54.0 - u * 18.5;
      const ry = 14.8 - u * 3.4;
      const thick = u > 0.85 ? 2.6 : 4.6;
      rings.push({ y, rx, ry, thick });
    }

    // 1. Back halves of sinking dark-purple halos
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false);

    // 2. Heavy volumetric dark mist clouds drifting downward/sideways
    for (const w of wisps) {
      const dx = Math.sin(phase + w.ph) * 6.0;
      const dy = Math.cos(phase + w.ph) * 4.2;
      const br = 0.88 + 0.15 * Math.sin(phase * 2 + w.ph);
      drawMistPuff(cx + w.ox + dx, w.oy + dy, w.rx * br, w.ry * br, w.b);
    }

    // 3. Heavy sinking gray-purple downward droplet motes
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const my = 28 + u * 102;
      const mx = cx + m.ox + Math.sin(u * TAU + m.off * 6) * 2.5;
      drawHeavyMote(mx, my, u > 0.82 ? 2 : m.sz);
    }

    // 4. Front halves overlapping mist
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true);

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.5) * 0.10;
          let ri = Math.floor((valBuf[idx] + d) * RL);
          if (ri < 0) ri = 0;
          else if (ri > RL) ri = RL;
          outBuf[idx] = RAMP[ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = y > 95 ? OUT_D : y < 52 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return debuffdown_hi;
},
function(){
const reviveglow_hi = (() => {
  // 蘇生の光　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#614017");
  const OUT_M = hex("#8e6224");
  const OUT_L = hex("#b88a3c");
  const P_RAMP = new Uint32Array([
    hex("#b88b34"), hex("#d8b050"), hex("#ecd078"), hex("#f7e3a2"),
    hex("#fcf0ca"), hex("#fff9e5"), hex("#ffffff")
  ]);
  const F_SHADOW = hex("#a8b8d2");
  const F_MID = hex("#dce6f4");
  const F_LIGHT = hex("#ffffff");
  const F_GOLD = hex("#e6c470");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function markCol(x, y, col) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    colBuf[idx] = col;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function ditherP(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (P_RAMP.length - 1) + d);
    if (i < 0) i = 0;
    else if (i >= P_RAMP.length) i = P_RAMP.length - 1;
    return P_RAMP[i];
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 240;
    const ri = Math.ceil(thick);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      for (let dy = -ri; dy <= ri; dy++) {
        const y = Math.round(py + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > thick) continue;
          const x = Math.round(px + dx);
          const v = (frontHalf ? 0.62 : 0.42) - (dy / thick) * 0.42;
          markCol(x, y, ditherP(Math.min(1, Math.max(0, v)), x, y));
        }
      }
    }
  }

  function drawFeather(cx, cy, flip, tilt, scale) {
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    const len = 10.5 * scale;
    const maxW = 4.6 * scale;
    for (let j = -len - 1; j <= len + 1; j += 0.55) {
      const u = (j + len) / (2 * len);
      const hw = u < 0 || u > 1 ? 0 : maxW * Math.sin(Math.pow(u, 0.72) * Math.PI);
      const curve = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * 1.6 * flip;
      for (let k = -hw - 1.1; k <= hw + 1.1; k += 0.55) {
        const lx = k + curve, ly = j;
        const rx = Math.round(cx + lx * cT - ly * sT);
        const ry = Math.round(cy + lx * sT + ly * cT);
        if (Math.abs(k) > hw) {
          // Soft slate-blue halo contour so white feathers read crisply inside glowing pillar
          if (hw > 0.5 && Math.abs(k) <= hw + 1.05) markCol(rx, ry, F_SHADOW);
          continue;
        }
        if (Math.abs(k) > hw * 0.65 && Math.sin(j * 1.8) > 0.72) continue;
        let col = F_LIGHT;
        if (Math.abs(k) < 0.7 && u > 0.15) col = u > 0.82 ? F_GOLD : F_LIGHT;
        else if (k * flip > hw * 0.25) col = F_SHADOW;
        else if (k * flip > -hw * 0.12) col = F_MID;
        markCol(rx, ry, col);
      }
    }
  }

  const feathers = [
    { ox: -25, off: 0.05, flip: 1, s: 1.05 },
    { ox: 20,  off: 0.36, flip: -1, s: 0.96 },
    { ox: -4,  off: 0.68, flip: 1, s: 1.10 },
    { ox: 29,  off: 0.82, flip: -1, s: 0.90 },
    { ox: -30, off: 0.52, flip: 1, s: 0.92 },
    { ox: 8,   off: 0.19, flip: -1, s: 0.86 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase);

    const r1u = (t / N) % 1;
    const r2u = (t / N + 0.5) % 1;
    const r1y = 129 - r1u * 92;
    const r2y = 129 - r2u * 92;
    const r1x = 44 + r1u * 12;
    const r2x = 44 + r2u * 12;

    // 1. Back halves of rising golden halos
    drawRingHalf(cx, r1y, r1x, 12.2, 3.6, false);
    drawRingHalf(cx, r2y, r2x, 12.2, 3.6, false);

    // 2. Soft radiant ivory-gold pillar with graceful rounded dome crown
    for (let y = 16; y <= 136; y++) {
      const u = (136 - y) / 120;
      const baseFlare = Math.pow(Math.max(0, 1 - u), 1.85) * 16.5;
      const topCurve = u > 0.80 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.80) / 0.20, 2))) : 1.0;
      const hw = (28.0 + baseFlare + Math.sin(phase + u * 2.8) * 2.2) * topCurve;
      if (hw < 1.2) continue;
      const x0 = Math.ceil(cx - hw);
      const x1 = Math.floor(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - cx) / hw;
        if (u < 0.05 && d > 0.85 + u * 3.0) continue;
        const shaft = Math.sin((x - cx) * 0.28 + phase) * 0.055 * (1 - d);
        const v = Math.min(1, Math.max(0.04, 1.02 - Math.pow(d, 1.55) * 0.92 + pulse * 0.08 + shaft - (u > 0.86 ? (u - 0.86) * 1.4 : 0)));
        markCol(x, y, ditherP(v, x, y));
      }
    }

    // 3. Soft shimmering horizontal light waves ascending inside pillar
    for (let b = 0; b < 3; b++) {
      const bu = (t / N + b / 3) % 1;
      const by = Math.round(130 - bu * 105);
      const bhw = Math.round(22 - Math.abs(bu - 0.5) * 8);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -bhw; dx <= bhw; dx++) {
          const d = Math.abs(dx) / bhw;
          const v = (1 - Math.abs(dy) * 0.28) * (1 - d * 0.4) + 0.2;
          if (v > 0.55) markCol(Math.round(cx + dx), by + dy, ditherP(Math.min(1, v), Math.round(cx + dx), by + dy));
        }
      }
    }

    // 4. Delicate white feathers drifting & swaying upward
    for (const f of feathers) {
      const u = (t / N + f.off) % 1;
      const fy = 128 - u * 100;
      const sway = Math.sin(u * TAU * 2 + f.off * 5) * 8.5;
      const tilt = Math.cos(u * TAU * 2 + f.off * 5) * 0.38;
      drawFeather(cx + f.ox + sway, fy, f.flip, tilt, f.s);
    }

    // 5. Front halves of rising halos
    drawRingHalf(cx, r1y, r1x, 12.2, 3.6, true);
    drawRingHalf(cx, r2y, r2x, 12.2, 3.6, true);

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          outBuf[idx] = colBuf[idx];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = y > 112 ? OUT_D : y < 48 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reviveglow_hi;
},
function(){
const smokebomb_hi = (() => {
  // 煙幕の爆発　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#1f2334");
  const OUT_M = hex("#323850");
  const OUT_L = hex("#4c5472");
  const RAMP = new Uint32Array([
    hex("#3e4359"), hex("#545b74"), hex("#6f7792"), hex("#8c95b0"),
    hex("#aab3cc"), hex("#c8cee2"), hex("#e1e6f2"), hex("#f2f4fa"),
    hex("#ffffff")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const valBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  // Connected soft volumetric smoke shading (global sun + gentle puff ridges, NO harsh marble circles!)
  function drawPuff(cx, cy, r, shadeBias) {
    if (r < 3.0) return;
    const ri = Math.ceil(r + 1);
    const x0 = Math.max(12, Math.floor(cx - ri));
    const x1 = Math.min(S - 13, Math.ceil(cx + ri));
    const y0 = Math.max(12, Math.floor(cy - ri));
    const y1 = Math.min(S - 13, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const gNy = (y - 79.5) / 56.0;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const idx = row + x;
        const nx = dx / r, ny = dy / r;
        const gNx = (x - 79.5) / 56.0;
        const localLit = -(nx * 0.45 + ny * 0.65) * 0.28;
        const globalLit = -(gNx * 0.44 + gNy * 0.62) * 0.34;
        let v = 0.56 + localLit + globalLit + shadeBias * 0.45;
        // Blend smoothly with existing cloud mass instead of cutting dark ring borders
        if (maskBuf[idx]) v = Math.max(valBuf[idx] * 0.88, v);
        valBuf[idx] = v < 0.04 ? 0.04 : v > 1 ? 1 : v;
        if (!maskBuf[idx]) {
          maskBuf[idx] = 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  const PUFFS = [
    { ox: -32, oy: -9,  r: 27.0, s: 0.14, dx: -2.4, dy: -0.6 },
    { ox: 32,  oy: -12, r: 25.5, s: 0.05, dx: 2.4,  dy: -0.7 },
    { ox: -19, oy: 28,  r: 27.8, s: -0.18, dx: -1.4, dy: 2.2 },
    { ox: 24,  oy: 26,  r: 26.4, s: -0.22, dx: 1.7,  dy: 2.0 },
    { ox: 0,   oy: -30, r: 27.2, s: 0.24, dx: 0.0,  dy: -2.4 },
    { ox: -28, oy: -26, r: 20.6, s: 0.18, dx: -1.9, dy: -1.9 },
    { ox: 28,  oy: -24, r: 21.0, s: 0.12, dx: 2.0,  dy: -1.7 },
    { ox: 35,  oy: 10,  r: 21.6, s: -0.12, dx: 2.4,  dy: 0.7 },
    { ox: -36, oy: 14,  r: 20.2, s: -0.10, dx: -2.4, dy: 0.9 },
    { ox: 0,   oy: 32,  r: 23.6, s: -0.24, dx: 0.0,  dy: 2.4 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.12) % 1;
    valBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5, cy = 79.5;
    const swell = Math.sin(u * Math.PI);
    const spread = 0.66 + swell * 0.28;

    for (let i = 0; i < PUFFS.length; i += 2) {
      const p = PUFFS[i];
      drawPuff(cx + p.ox * spread + p.dx * swell * 1.5, cy + p.oy * spread + p.dy * swell * 1.5, p.r * (0.76 + 0.22 * Math.sin(u * Math.PI * 1.15 + i * 0.3)), p.s - 0.12);
    }

    const cFade = u < 0.36 ? 1.0 : (u < 0.72 ? Math.max(0.45, 1.0 - (u - 0.36) * 1.5) : 0.46 + (u - 0.72) * 1.9);
    drawPuff(cx - 10, cy + 5, 25.0 * cFade, -0.02);
    drawPuff(cx + 10, cy - 7, 26.4 * cFade, 0.26);

    for (let i = 1; i < PUFFS.length; i += 2) {
      const p = PUFFS[i];
      drawPuff(cx + p.ox * spread + p.dx * swell * 1.7, cy + p.oy * spread + p.dy * swell * 1.7, p.r * (0.74 + 0.24 * Math.sin(u * Math.PI + i * 0.25)), p.s + 0.18);
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.5) * 0.11;
          let ri = Math.floor((valBuf[idx] + d) * RL);
          outBuf[idx] = RAMP[ri < 0 ? 0 : ri > RL ? RL : ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = x + y > 175 ? OUT_D : x + y < 128 ? OUT_L : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smokebomb_hi;
},
function(){
const guardspark_hi = (() => {
  // 防御の火花　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#111734");
  const OUT_M = hex("#1b2956");
  const B_RAMP = new Uint32Array([
    hex("#16398c"), hex("#2258be"), hex("#3482ea"), hex("#62b8ff"),
    hex("#a8e2ff"), hex("#dcf6ff"), hex("#ffffff")
  ]);
  const Y_RAMP = new Uint32Array([
    hex("#a8580e"), hex("#da8618"), hex("#f5b624"), hex("#ffdc4e"),
    hex("#fff29e"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.6;
    let i = Math.floor(v * (ramp.length - 1) + d);
    if (i < 0) i = 0;
    else if (i >= ramp.length) i = ramp.length - 1;
    return ramp[i];
  }

  function mark(x, y, col) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    colBuf[idx] = col;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function drawLine(x0, y0, x1, y1, thick, ramp) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 2.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      // Razor-sharp taper from hot root to crisp 1px needle tip
      const r = Math.max(0.55, thick * Math.pow(1 - u, 1.35));
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(y + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(x + dx);
          const v = (1 - d / Math.max(0.5, r) * 0.52) * (1 - u * 0.52) + 0.16;
          mark(px, py, dither(ramp, Math.min(1, v), px, py));
        }
      }
    }
  }

  function drawArcShield(cx, cy, R, halfAng, thick, hit) {
    const steps = 320;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = Math.PI + (u - 0.5) * 2 * halfAng;
      const env = Math.sin(u * Math.PI);
      const hw = thick * Math.pow(env, 0.65);
      if (hw < 0.7) continue;
      const nx = Math.cos(ang), ny = Math.sin(ang);
      const px = cx + nx * R;
      const py = cy + ny * R;
      const rib = Math.sin(u * 26) > 0.7 ? 0.10 : 0;
      for (let s = -hw; s <= hw; s += 0.5) {
        const d = Math.abs(s) / hw;
        const ix = Math.round(px + nx * s);
        const iy = Math.round(py + ny * s);
        let v = (1 - d * 0.90) + (s < 0 ? 0.14 : -0.10) + hit * 0.14 + rib;
        mark(ix, iy, dither(B_RAMP, Math.min(1, Math.max(0, v)), ix, iy));
      }
    }
  }

  const sparks = [
    { vx: 0.48, vy: -1.00, len: 29, start: 0.00 },
    { vx: -0.35, vy: -0.94, len: 24, start: 0.05 },
    { vx: 0.85, vy: -0.68, len: 26, start: 0.08 },
    { vx: 0.42, vy: 1.00, len: 29, start: 0.02 },
    { vx: -0.34, vy: 0.94, len: 24, start: 0.06 },
    { vx: 0.88, vy: 0.64, len: 26, start: 0.10 },
    { vx: 0.96, vy: -0.22, len: 22, start: 0.12 },
    { vx: 0.96, vy: 0.24, len: 22, start: 0.14 },
    { vx: 0.18, vy: -0.98, len: 18, start: 0.22 },
    { vx: 0.14, vy: 0.99, len: 18, start: 0.24 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.14) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const hit = u < 0.78 ? Math.sin(Math.pow(u / 0.78, 0.72) * Math.PI) : 0.0;
    const thick = 5.4 + hit * 9.2;
    const arcR = 59.0 + (1 - hit) * 3.0;
    const halfAng = 0.78 + hit * 0.26;
    const cx = 132.5 - hit * 4.5;
    const cy = 79.5;

    // 1. Curved azure/white energy barrier arc
    drawArcShield(cx, cy, arcR, halfAng, thick, hit);

    // 2. Deflection diamond impact core
    const ix = cx - arcR - 3.0;
    const iy = cy;
    const starR = 11.5 + hit * 13.5;
    const sr = Math.ceil(starR);
    for (let dy = -sr; dy <= sr; dy++) {
      for (let dx = -sr; dx <= sr; dx++) {
        const man = Math.abs(dx) * 1.1 + Math.abs(dy) * 0.65;
        if (man > starR) continue;
        const v = 1.0 - man / starR;
        mark(Math.round(ix + dx), Math.round(iy + dy), dither(B_RAMP, Math.min(1, v * 1.2), Math.round(ix + dx), Math.round(iy + dy)));
      }
    }

    // 3. Razor-sharp yellow-gold sparks blasting off the barrier
    for (const sp of sparks) {
      const su = (u - sp.start + 1) % 1;
      if (su > 0.68) continue;
      const p = su / 0.68;
      const d0 = 9 + p * 42;
      const d1 = d0 + sp.len * (1 - p * 0.56);
      drawLine(ix + sp.vx * d0, iy + sp.vy * d0, ix + sp.vx * d1, iy + sp.vy * d1, p < 0.45 ? 3.5 : 2.3, Y_RAMP);
    }

    // 4. Incoming horizontal strike streak from left
    if (u < 0.36) {
      const lu = u / 0.36;
      const tx0 = 20 + lu * 18;
      const tx1 = ix - 6;
      if (tx1 > tx0) drawLine(tx0, iy, tx1, iy, 3.8 * (1 - lu * 0.45), Y_RAMP);
    } else if (u > 0.70) {
      const fx = Math.round(ix - 8), fy = Math.round(iy - 26);
      drawLine(fx, fy, fx - 4, fy - 4, 2.0, Y_RAMP);
      drawLine(ix + 24, iy + 32, ix + 28, iy + 36, 2.0, Y_RAMP);
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          outBuf[idx] = colBuf[idx];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = x > 82 ? OUT_D : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guardspark_hi;
},
function(){
const parryflash_hi = (() => {
  // パリィ閃光　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#3b2109");
  const OUT_M = hex("#5f3510");
  const OUT_B = hex("#142b68");
  const G_RAMP = new Uint32Array([
    hex("#8a4b0f"), hex("#bc6e16"), hex("#e49a1f"), hex("#f9c430"),
    hex("#ffe168"), hex("#fff3a8"), hex("#ffffff")
  ]);
  const B_RAMP = new Uint32Array([
    hex("#163990"), hex("#245cd0"), hex("#3a92f6"), hex("#76ccff"),
    hex("#ccf2ff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const colBuf = new Uint32Array(S * S);
  const kindBuf = new Uint8Array(S * S); // 0=empty, 1=gold, 2=blue
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    if (i < 0) i = 0;
    else if (i >= ramp.length) i = ramp.length - 1;
    return ramp[i];
  }

  function mark(x, y, col, kind) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    colBuf[idx] = col;
    kindBuf[idx] = kind;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  function drawBlueRing(cx, cy, R, thick) {
    const steps = 260;
    const ri = Math.ceil(thick);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const px = cx + Math.cos(ang) * R;
      const py = cy + Math.sin(ang) * R;
      const lit = -Math.sin(ang) * 0.16;
      for (let dy = -ri; dy <= ri; dy++) {
        const y = Math.round(py + dy);
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const x = Math.round(px + dx);
          const v = (1 - d / thick * 0.85) + lit;
          mark(x, y, dither(B_RAMP, Math.min(1, Math.max(0, v)), x, y), 2);
        }
      }
    }
  }

  function drawCrossRay(cx, cy, len, baseW, diagLen) {
    const li = Math.ceil(len);
    for (let dy = -li; dy <= li; dy++) {
      const y = Math.round(cy + dy);
      if (y < 12 || y >= S - 12) continue;
      const ay = Math.abs(dy);
      for (let dx = -li; dx <= li; dx++) {
        const x = Math.round(cx + dx);
        if (x < 12 || x >= S - 12) continue;
        const ax = Math.abs(dx);
        const hW = baseW * Math.pow(Math.max(0, 1 - ax / len), 1.42);
        const vW = baseW * Math.pow(Math.max(0, 1 - ay / len), 1.42);
        const inH = ax <= len && ay <= hW;
        const inV = ay <= len && ax <= vW;
        const dDist = Math.hypot(dx, dy);
        const dDiff = Math.abs(ax - ay) * 0.707;
        const inDiag = diagLen > 2 && dDist <= diagLen && dDiff <= (3.8 * (1 - dDist / diagLen) + 0.35);
        if (!inH && !inV && !inDiag) continue;

        let v = 0.45;
        if (inH || inV) {
          const edge = Math.min(inH ? ay / Math.max(0.5, hW) : 2, inV ? ax / Math.max(0.5, vW) : 2);
          const distN = Math.min(inH ? ax / len : 2, inV ? ay / len : 2);
          // Faceted bevel shading: top/left ray flank slightly brighter
          const facet = (inH && dy < 0) || (inV && dx < 0) ? 0.12 : -0.06;
          v = (1 - edge * 0.88) * (1 - distN * 0.34) + 0.28 + facet;
        } else {
          v = (1 - dDist / diagLen * 0.65) + 0.15;
        }
        mark(x, y, dither(G_RAMP, Math.min(1, Math.max(0, v)), x, y), 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    colBuf.fill(0);
    kindBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const cy = 79.5;

    // 1. Expanding cobalt-blue parry shock ring
    if (u < 0.65) {
      const ru = u / 0.65;
      const ringR = 12.0 + Math.pow(ru, 0.72) * 34.0;
      const rThick = 4.6 * (1 - ru * 0.55);
      drawBlueRing(cx, cy, ringR, rThick);
    }

    // 2. Razor-sharp faceted golden-white cross rays
    let rayLen, rayW, diagLen;
    if (u < 0.26) {
      const p = u / 0.26;
      rayLen = 34 + p * 32;
      rayW = 7.6 + p * 6.4;
      diagLen = 14 + p * 12;
    } else if (u < 0.82) {
      const p = (u - 0.26) / 0.56;
      rayLen = 66 - p * 9;
      rayW = 14.0 * (1 - p * 0.74);
      diagLen = 26 * (1 - p * 0.84);
    } else {
      const p = (u - 0.82) / 0.18;
      rayLen = 26 + p * 8;
      rayW = 3.8 + p * 3.8;
      diagLen = 9 + p * 5;
    }
    drawCrossRay(cx, cy, rayLen, rayW, diagLen);

    // 3. Blazing pure-white diamond center burst
    const coreR = Math.max(4, Math.round(rayW * 0.88));
    for (let dy = -coreR; dy <= coreR; dy++) {
      for (let dx = -coreR; dx <= coreR; dx++) {
        if (Math.hypot(dx, dy) <= coreR) {
          mark(Math.round(cx + dx), Math.round(cy + dy), G_RAMP[6], 1);
        }
      }
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (kindBuf[idx]) {
          outBuf[idx] = colBuf[idx];
        } else {
          const nb = kindBuf[idx - 1] || kindBuf[idx + 1] || kindBuf[idx - S] || kindBuf[idx + S];
          if (nb) {
            outBuf[idx] = nb === 2 ? OUT_B : (y > 90 || x > 90 ? OUT_D : OUT_M);
          }
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parryflash_hi;
},
function(){
const critflash_hi = (() => {
  // 会心の閃光　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#30070d");
  const OUT_M = hex("#580e14");
  const RAMP = new Uint32Array([
    hex("#760f19"), hex("#a8161e"), hex("#d4241e"), hex("#ee481d"),
    hex("#f9761c"), hex("#ffa824"), hex("#ffd046"), hex("#ffec92"),
    hex("#fff8d0"), hex("#ffffff")
  ]);
  const RL = RAMP.length - 1;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const valBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, v) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    valBuf[idx] = v;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function drawSpark(x0, y0, ang, len, thick, heat) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const r = thick * (1 - u * 0.65);
      const px = x0 + c * len * u;
      const py = y0 + s * len * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const v = Math.min(1, heat * (1 - u * 0.45) + (1 - d / Math.max(0.5, r)) * 0.25);
          mark(Math.round(px + dx), Math.round(py + dy), v);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    valBuf.fill(0);
    maskBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5;
    const cy = 79.5;

    const beat = 0.5 + 0.5 * Math.cos(phase * 2);
    const outerMajor = 54.0 + beat * 10.5;
    const outerMinor = 41.0 + (1 - beat) * 9.5;
    const innerR = 16.0 + beat * 3.5;
    const rot = Math.sin(phase) * 0.08;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? outerMajor : outerMinor);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    // 1. Scattering scarlet-gold sparks blasting outward
    for (let s = 0; s < 12; s++) {
      const u = (t / N + (s % 2) * 0.35 + s * 0.065) % 1;
      if (u > 0.72) continue;
      const p = u / 0.72;
      const ang = (s * TAU) / 12 + Math.PI / 12 + (s % 2 === 0 ? 0.1 : -0.1);
      const startR = 30.0 + p * 27.0;
      const len = 11.5 * (1 - p * 0.58);
      drawSpark(cx + Math.cos(ang) * startR, cy + Math.sin(ang) * startR, ang, len, 2.5 - p * 0.8, p < 0.4 ? 0.78 : 0.48);
    }

    // 2. Crisp faceted 8-point starburst polygon
    const rMax = Math.ceil(Math.max(outerMajor, outerMinor) + 1);
    for (let dy = -rMax; dy <= rMax; dy++) {
      const py = Math.round(cy + dy);
      if (py < 12 || py >= S - 12) continue;
      for (let dx = -rMax; dx <= rMax; dx++) {
        const px = Math.round(cx + dx);
        if (px < 12 || px >= S - 12) continue;
        if (!insidePoly(px, py, pts)) continue;
        const d = Math.hypot(dx, dy);
        const relA = Math.atan2(dy, dx) - rot;
        const sector = ((relA % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4);
        // Faceted bevel: crisp ridge down each star spike
        const bevel = sector < Math.PI / 8 ? 0.14 : -0.10;
        const rayEdge = Math.abs(sector - Math.PI / 8) / (Math.PI / 8);
        const n = d / outerMajor;
        let v = 0.88 - n * 1.05 + (rayEdge * 0.28) + bevel * (1 - Math.max(0, 1 - d / innerR));
        if (d < innerR * 0.64 + beat * 2.2) v = 1.0;
        mark(px, py, Math.min(1, Math.max(0.02, v)));
      }
    }

    // 3. Re-anchor blazing white diamond heart
    const cr = 7;
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= cr) mark(Math.round(cx + dx), Math.round(cy + dy), 1.0);
      }
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      const bRow = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) {
          const d = (BAYER[bRow | (x & 3)] * 0.0625 - 0.5) * 0.07;
          let ri = Math.floor((valBuf[idx] + d) * RL);
          if (ri < 0) ri = 0;
          else if (ri > RL) ri = RL;
          outBuf[idx] = RAMP[ri];
        } else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          outBuf[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return critflash_hi;
},
function(){
const vanishpoof_hi = (() => {
  // 消失の煙輪　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#262b42");
  const OUT_M = hex("#3d4566");
  const OUT_G = hex("#7a440c");
  const S_RAMP = new Uint32Array([
    hex("#6b7896"), hex("#8996b4"), hex("#a8b4ce"), hex("#c7d0e5"),
    hex("#e0e6f3"), hex("#f3f6fc"), hex("#ffffff")
  ]);
  const G_RAMP = new Uint32Array([
    hex("#a85f10"), hex("#df941a"), hex("#f8c430"), hex("#ffe578"),
    hex("#fff7c2"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const colBuf = new Uint32Array(S * S);
  const kindBuf = new Uint8Array(S * S);
  const lumBuf = new Float32Array(S * S);
  const outBuf = new Uint32Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.55;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // Soft merged billowing smoke ring puffs (global sun shading, NO marble-bead dark borders!)
  function drawPuff(cx, cy, r) {
    if (r < 3.0) return;
    const ri = Math.ceil(r + 1);
    const x0 = Math.max(12, Math.floor(cx - ri));
    const x1 = Math.min(S - 13, Math.ceil(cx + ri));
    const y0 = Math.max(12, Math.floor(cy - ri));
    const y1 = Math.min(S - 13, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const gNy = (y - 79.5) / 56.0;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const idx = row + x;
        const nx = dx / r, ny = dy / r;
        const gNx = (x - 79.5) / 56.0;
        let v = 0.66 - (nx * 0.38 + ny * 0.54) * 0.28 - (gNx * 0.28 + gNy * 0.42) * 0.22;
        if (kindBuf[idx] === 1) v = Math.max(lumBuf[idx] * 0.90, v);
        v = v < 0.08 ? 0.08 : v > 1 ? 1 : v;
        lumBuf[idx] = v;
        colBuf[idx] = dither(S_RAMP, v, x, y);
        kindBuf[idx] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  function drawStar(cx, cy, arm) {
    if (arm < 2) return;
    const ai = Math.ceil(arm);
    for (let dy = -ai; dy <= ai; dy++) {
      const y = Math.round(cy + dy);
      if (y < 14 || y >= S - 14) continue;
      for (let dx = -ai; dx <= ai; dx++) {
        const x = Math.round(cx + dx);
        if (x < 14 || x >= S - 14) continue;
        const star = Math.pow(Math.abs(dx) / arm, 0.58) + Math.pow(Math.abs(dy) / arm, 0.58);
        if (star > 1.0) continue;
        const v = Math.min(1, 1.05 - star * 0.72 + (dy < 0 || dx < 0 ? 0.08 : -0.04));
        const idx = y * S + x;
        colBuf[idx] = dither(G_RAMP, v, x, y);
        kindBuf[idx] = 2;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const stars = [
    { ox: -13, oy: -11, t0: 0.28, t1: 0.80 },
    { ox: 15,  oy: -4,  t0: 0.34, t1: 0.84 },
    { ox: -2,  oy: 14,  t0: 0.40, t1: 0.88 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.44) % 1;
    colBuf.fill(0);
    kindBuf.fill(0);
    lumBuf.fill(0);
    outBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const cx = 79.5, cy = 79.5;
    if (u < 0.24) {
      const p = u / 0.24;
      drawPuff(cx, cy, 26 + p * 7);
      drawPuff(cx - 14, cy - 10, 16.5 + p * 3.2);
      drawPuff(cx + 14, cy - 8, 15.8 + p * 3.0);
      drawPuff(cx - 12, cy + 12, 15.4 + p * 3.2);
      drawPuff(cx + 12, cy + 12, 16.2 + p * 3.0);
    } else if (u < 0.80) {
      const p = (u - 0.24) / 0.56;
      const ringR = 37.0 + p * 17.5;
      const puffR = 22.8 * (1 - Math.pow(p, 1.15) * 0.72);
      const count = 10;
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count + 0.18 + p * 0.18;
        const wobble = i % 2 === 0 ? 1.0 : 0.92;
        drawPuff(cx + Math.cos(a) * ringR * wobble, cy + Math.sin(a) * ringR * wobble, puffR * (i % 2 === 0 ? 1.0 : 0.88));
      }
    } else {
      const p = (u - 0.80) / 0.20;
      const d = 25.0 * (1 - p);
      drawPuff(cx, cy, 19.0 + p * 8.5);
      drawPuff(cx - d, cy - d * 0.5, 13.0 + p * 2.4);
      drawPuff(cx + d, cy - d * 0.4, 12.6 + p * 2.4);
      drawPuff(cx, cy + d * 0.8, 13.0 + p * 2.4);
    }

    for (const s of stars) {
      if (u >= s.t0 && u <= s.t1) {
        const su = (u - s.t0) / (s.t1 - s.t0);
        drawStar(cx + s.ox, cy + s.oy, 4.0 + Math.sin(su * Math.PI) * 8.6);
      }
    }

    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (kindBuf[idx]) outBuf[idx] = colBuf[idx];
        else {
          const nb = kindBuf[idx - 1] || kindBuf[idx + 1] || kindBuf[idx - S] || kindBuf[idx + S];
          if (nb) outBuf[idx] = nb === 2 ? OUT_G : (y > 92 ? OUT_D : OUT_M);
        }
      }
    }

    data.set(outBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vanishpoof_hi;
}
]);
