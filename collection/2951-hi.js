window.pixelBatch("2951-hi",[
function(){
const burette_hi = (() => {
  // ビュレット　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const glassR = makeRamp(["#2f3c63", "#506494", "#7e9cc8", "#b2d1f0", "#e2f2ff", "#ffffff"], 12);
  const liqR   = makeRamp(["#103070", "#1657bd", "#1d91f2", "#5fd0ff", "#c4f6ff", "#ffffff"], 12);
  const cockR  = makeRamp(["#0e245c", "#1b4a9e", "#2d82e3", "#64baff", "#b8e6ff"], 10);
  const outD = hex("#18162c"), outM = hex("#364266"), outL = hex("#586e99");
  const markCol = hex("#222a48"), markHi = hex("#dceaff");

  const cx = 79;
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const liqMask = new Uint8Array(size * size);

  function setB(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    baseOcc[i] = k;
    baseCol[i] = c;
  }

  // Flared top glass lip with hollow elliptical mouth (y=12..22)
  for (let y = 12; y <= 23; y++) {
    const flare = y < 19 ? Math.pow((19 - y) / 7, 1.35) * 9 : 0;
    const hw = 14.5 + flare;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      if (y <= 18) {
        const inner = Math.hypot(dx / (hw - 3.6), (y - 15.2) / 2.6);
        if (inner <= 1.0) {
          const d = (dx / hw);
          const v = inner > 0.78 ? 0.92 : 0.22 + (y - 12.6) * 0.08 - d * 0.08;
          setB(x, y, sampleR(glassR, v, x, y, 0.06));
          continue;
        }
        const edge = Math.abs(dx) / hw;
        let v = y < 15 ? 0.88 - edge * 0.28 : 0.65 - (dx / hw) * 0.28;
        if (dx < -4 && dx > -14) v = 0.98;
        setB(x, y, sampleR(glassR, v, x, y, 0.06));
      } else {
        const un = dx / hw;
        let v = 0.58 - un * 0.24;
        if (un > -0.62 && un < -0.34) v = 0.97;
        if (un > 0.72) v = 0.28;
        if (y === 19) v += 0.14;
        setB(x, y, sampleR(glassR, v, x, y, 0.06));
      }
    }
  }

  // Main slender vertical glass cylinder shaft (y=23..96, hw=14.5)
  for (let y = 23; y <= 96; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > 14.5) continue;
      const un = dx / 14.5;
      let v = 0.60 - un * 0.22 + (Math.abs(un) > 0.82 ? (un < 0 ? 0.18 : -0.26) : 0);
      if (un > -0.64 && un < -0.34) v = 0.97;
      else if (un > -0.34 && un < -0.18) v = 0.80;
      else if (un > 0.54 && un < 0.70) v = 0.72; // faint right-side rim bounce
      setB(x, y, sampleR(glassR, v, x, y, 0.06));
      if (Math.abs(dx) <= 11.2 && y >= 42 && y <= 96) {
        liqMask[y * size + x] = 1;
      }
    }
  }

  // Tapered cone neck above stopcock (y=97..105)
  for (let y = 97; y <= 105; y++) {
    const t = (y - 96) / 9;
    const hw = 14.5 - t * 6.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const un = (x - cx) / hw;
      let v = 0.55 - un * 0.22;
      if (un > -0.65 && un < -0.32) v = 0.95;
      if (un > 0.68) v = 0.26;
      setB(x, y, sampleR(glassR, v, x, y, 0.05), 1);
      if (Math.abs(x - cx) <= Math.max(1, hw - 2.6)) liqMask[y * size + x] = 2;
    }
  }

  // Fine lower glass nozzle tip below stopcock (y=118..134)
  for (let y = 118; y <= 134; y++) {
    const t = (y - 118) / 16;
    const hw = Math.max(2.0, 7.6 * (1 - t * 0.72));
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const un = (x - cx) / hw;
      let v = 0.52 - un * 0.20;
      if (un < -0.2 && un > -0.75) v = 0.94;
      else if (un > 0.6) v = 0.22;
      setB(x, y, sampleR(glassR, v, x, y, 0.05), 1);
      if (Math.abs(x - cx) <= hw - 1.1) liqMask[y * size + x] = 2;
    }
  }
  // Tiny luminous meniscus bead at nozzle tip
  setB(cx - 1, 134, glassR[9]); setB(cx, 134, liqR[8]); setB(cx + 1, 134, glassR[2]);

  // Precompute etched graduation ticks along right half of cylinder (NO numbers!)
  const tickPixels = [];
  for (let y = 27; y <= 90; y += 3) {
    const idx = Math.round((y - 27) / 3);
    const len = idx % 4 === 0 ? 13 : idx % 2 === 0 ? 9 : 5;
    for (let k = 0; k < len; k++) {
      const tx = cx + 12 - k;
      tickPixels.push(y * size + tx);
    }
  }

  // Work buffers for dynamic stopcock + droplet
  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);

  function setD(x, y, c, k = 2) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    dynOcc[i] = k;
    dynCol[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const turn = pulse(t, 4, 12, 24, 34);
    const liqLevel = 52 + turn * 4.5;
    const wavePhase = (t / N) * Math.PI * 2;

    dynOcc.set(baseOcc);
    dynCol.set(baseCol);

    // Liquid column inside shaft, tapered neck, and nozzle
    for (let y = Math.floor(liqLevel - 2); y <= 133; y++) {
      const row = y * size;
      for (let x = cx - 12; x <= cx + 12; x++) {
        const m = liqMask[row + x];
        if (!m) continue;
        if (m === 1) {
          const un = (x - cx) / 11.2;
          const men = liqLevel + (1 - un * un) * 3.0 + Math.sin(un * 2.4 + wavePhase * 2) * turn * 1.4;
          if (y < men) continue;
          const dy = y - men;
          if (dy < 1.3) {
            dynCol[row + x] = (un > -0.65 && un < 0.2) ? liqR[11] : liqR[9];
          } else if (dy < 3.4) {
            dynCol[row + x] = sampleR(liqR, 0.80 - un * 0.16, x, y, 0.08);
          } else {
            const depth = clamp((y - liqLevel) / 45, 0, 1);
            let v = 0.50 - un * 0.20 - depth * 0.12;
            if (un > -0.68 && un < -0.34) v = 0.92;
            else if (un > -0.34 && un < -0.18) v = 0.72;
            else if (un > 0.56) v = 0.22;
            dynCol[row + x] = sampleR(liqR, v, x, y, 0.07);
          }
        } else {
          // Tapered neck & nozzle filled with glowing blue liquid
          const un = (x - cx) / Math.max(1, y > 118 ? 4 : 9);
          let v = 0.50 - un * 0.22;
          if (un < -0.25 && un > -0.78) v = 0.90;
          dynCol[row + x] = sampleR(liqR, v, x, y, 0.06);
        }
      }
    }

    // Subtle rising micro-bubble when stopcock opens
    if (turn > 0.1) {
      const bx = Math.round(cx - 3 + Math.sin(t * 0.6) * 2.2);
      const by = Math.round(92 - ((t * 2.1) % 34));
      if (by > liqLevel + 4) {
        setD(bx, by, liqR[11], 1); setD(bx + 1, by, liqR[9], 1);
        setD(bx, by + 1, liqR[8], 1); setD(bx + 1, by + 1, liqR[6], 1);
      }
    }

    // Crisp etched graduation ticks over front wall
    for (let k = 0; k < tickPixels.length; k++) {
      const idx = tickPixels[k];
      dynCol[idx] = markCol;
      if (idx + size < size * size && (k % 13 === 0)) dynCol[idx + size] = markHi;
    }

    // Blue PTFE stopcock housing (y=105..118)
    for (let y = 104; y <= 118; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - 111);
        if (dy === 7 && dx > 11) continue;
        if (dy === 6 && dx > 13) continue;
        const yn = (y - 104) / 14;
        const un = (x - cx) / 14;
        let v = 0.64 - yn * 0.44 - un * 0.14;
        if (y === 104 || y === 105) v = 0.88 - un * 0.12;
        if (y >= 117) v = 0.18;
        if (dy <= 1.2 && dx > 9) v -= 0.16;
        setD(x, y, sampleR(cockR, v, x, y, 0.06), 2);
      }
    }

    // Left retaining nut collar
    for (let y = 106; y <= 116; y++) {
      for (let x = cx - 22; x <= cx - 15; x++) {
        const yn = (y - 106) / 10;
        let v = 0.68 - yn * 0.48;
        if (x === cx - 15) v = 0.10;
        if (y === 107 && x < cx - 16) v = 0.92;
        if (x === cx - 19 || x === cx - 20) v -= 0.10; // groove
        setD(x, y, sampleR(cockR, v, x, y, 0.05), 2);
      }
    }

    // Right rotating blue paddle handle
    const handleTilt = turn * 7.5;
    const hLen = 27;
    for (let i = 1; i <= hLen; i++) {
      const hx = cx + 14 + i;
      const u = i / hLen;
      const hy = 111 + u * handleTilt;
      const halfT = u > 0.38 ? 5.6 + (u - 0.38) * 1.4 : 3.2;
      for (let y = Math.floor(hy - halfT); y <= Math.ceil(hy + halfT); y++) {
        const dn = (y - hy) / halfT;
        if (Math.abs(dn) > 1.0) continue;
        // Round paddle tip
        if (i > hLen - 3 && Math.hypot((i - (hLen - 3)) / 3, dn) > 1.05) continue;
        let v = 0.64 - dn * 0.38;
        if (dn < -0.68) v = 0.92;
        if (dn > 0.72) v = 0.16;
        if (i === 1) v = 0.14;
        if (i > 12 && i < 24 && Math.abs(dn + 0.15) < 0.32) v += 0.12;
        setD(hx, y, sampleR(cockR, v, hx, y, 0.06), 2);
      }
    }

    // Center valve plug pin with rotating notch
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        const x = cx + dx, y = 111 + dy;
        if (d > 4.1) { setD(x, y, outD, 2); continue; }
        const ang = -0.3 + turn * 0.95;
        const rx = dx * Math.cos(ang) + dy * Math.sin(ang);
        const ry = -dx * Math.sin(ang) + dy * Math.cos(ang);
        let v = 0.62 - (dx + dy) * 0.07;
        if (Math.abs(ry) < 1.15 && Math.abs(rx) < 3.4) v = ry < 0 ? 0.98 : 0.22;
        setD(x, y, sampleR(cockR, v, x, y, 0.05), 2);
      }
    }

    // Clear-looking liquid droplet forming, hanging, falling & splashing cleanly inside frame
    if (t >= 0 && t <= 33) {
      if (t < 4) {
        for (let dy = 0; dy <= 3; dy++) {
          const r = dy < 2 ? 2.1 : 1.3;
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy - 1.0) > r) continue;
            const v = dx < 0 && dy < 2 ? 0.92 : dx > 1 ? 0.28 : 0.66;
            setD(cx + dx, 135 + dy, sampleR(liqR, v, cx + dx, 135 + dy, 0.06), 3);
          }
        }
      } else if (t < 15) {
        const stretch = (t - 4) / 11;
        const dropCY = 138 + stretch * 4.5;
        for (let y = 135; y <= Math.ceil(dropCY + 5.5); y++) {
          for (let dx = -6; dx <= 6; dx++) {
            const dy = y - dropCY;
            const neck = y < dropCY ? clamp((y - 135) / Math.max(1, dropCY - 135), 0, 1) : 1;
            const r = y < dropCY ? 1.8 + neck * 3.0 : Math.sqrt(Math.max(0, 1 - (dy / 4.8) ** 2)) * 4.8;
            if (Math.abs(dx) > r) continue;
            const nx = dx / Math.max(1, r), ny = dy / 4.8;
            let v = 0.66 - nx * 0.20 + ny * 0.14;
            if (Math.hypot(nx + 0.38, ny + 0.22) < 0.32) v = 0.99;
            else if (nx > 0.62 || ny > 0.72) v = 0.26;
            setD(cx + dx, y, sampleR(liqR, v, cx + dx, y, 0.07), 3);
          }
        }
      } else if (t < 27) {
        const u = (t - 15) / 12;
        const dropCY = 141 + u * u * 7.5;
        const ry = 5.4, rx = 4.4;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const taper = dy < 0 ? 1 + dy * 0.11 : 1;
            if (Math.hypot(dx / (rx * taper), dy / ry) > 1.0) continue;
            const nx = dx / rx, ny = dy / ry;
            let v = 0.64 - nx * 0.22 + ny * 0.12;
            if (Math.hypot(nx + 0.36, ny + 0.20) < 0.35) v = 1.0;
            else if (nx > 0.62 || ny > 0.70) v = 0.22;
            setD(cx + dx, Math.round(dropCY + dy), sampleR(liqR, v, cx + dx, Math.round(dropCY + dy), 0.07), 3);
          }
        }
      } else {
        const p = (t - 27) / 6;
        const spread = Math.round(3 + p * 10);
        const popY = 148;
        for (const s of [-1, 1]) {
          const sx = cx + s * spread;
          const sy = popY - Math.round(Math.sin(p * Math.PI) * 5);
          setD(sx, sy, liqR[10], 3); setD(sx + s, sy, liqR[7], 3);
          setD(sx, sy + 1, liqR[6], 3);
        }
        if (p < 0.6) {
          setD(cx, popY - Math.round(p * 6), liqR[11], 3);
          setD(cx - 1, popY - Math.round(p * 4), glassR[9], 3);
        }
      }
    }

    // Selective colored outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) {
          data[i] = dynCol[i];
          continue;
        }
        const n = dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size];
        if (n) {
          data[i] = n === 3 ? outL : (y > 106 || x > cx + 10) ? outD : (y < 40 ? outL : outM);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burette_hi;
},
function(){
const distiller_hi = (() => {
  // 蒸留フラスコ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const glassR = makeRamp(["#2f3c66", "#50689c", "#7fa0cf", "#b4d4f2", "#e3f3ff", "#ffffff"], 12);
  const liqR   = makeRamp(["#0e2e70", "#1657bd", "#1d94f2", "#5fd0ff", "#c4f6ff", "#ffffff"], 12);
  const corkR  = makeRamp(["#5c351e", "#8e5932", "#bc824e", "#e0b07b", "#f4d19f"], 10);
  const vapR   = makeRamp(["#b6cde6", "#d8e9f8", "#f0f7ff", "#ffffff"], 6);
  const outD = hex("#18162c"), outM = hex("#354266"), outL = hex("#586e99");

  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const bulbMask = new Uint8Array(size * size);
  const jacketMap = new Float32Array(size * size).fill(-1);

  function setB(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    baseOcc[i] = k;
    baseCol[i] = c;
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len, ny = vx / len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0, py = y - y0;
        const proj = (px * vx + py * vy) / (len * len);
        if (proj < -0.02 || proj > 1.02) continue;
        const d = px * nx + py * ny;
        if (Math.abs(d) > r) continue;
        fn(x, y, clamp(proj, 0, 1), d / r);
      }
    }
  }

  const fx = 52, fy = 100, fr = 34;

  // Side-arm inner glass tube sloping down-right (60,44 -> 141,103)
  capsule(59, 44, 141, 104, 5.2, (x, y, k, dn) => {
    let v = 0.56 - dn * 0.28;
    if (dn > -0.74 && dn < -0.34) v = 0.96;
    if (dn > 0.72) v = 0.24;
    setB(x, y, sampleR(glassR, v, x, y, 0.06));
  });

  // Outer Liebig cooling jacket tube (80,59 -> 129,95)
  capsule(80, 59, 129, 95, 11.8, (x, y, k, dn) => {
    let v = 0.52 - dn * 0.20;
    if (Math.abs(dn) > 0.80) v = dn < 0 ? 0.36 : 0.22;
    else if (dn > -0.68 && dn < -0.38) v = 0.97;
    else if (dn > 0.36 && dn < 0.72) v = 0.32;
    // End collar rings
    if (k < 0.06 || k > 0.94) v = dn < 0 ? 0.76 : 0.20;
    setB(x, y, sampleR(glassR, v, x, y, 0.06));
    if (Math.abs(dn) < 0.38 && k > 0.06 && k < 0.94) {
      jacketMap[y * size + x] = k;
    }
  });

  // Small cooling water inlet/outlet nozzles on jacket
  capsule(86, 70, 81, 80, 3.0, (x, y, k, dn) => {
    setB(x, y, sampleR(glassR, dn < -0.2 ? 0.86 : dn > 0.5 ? 0.24 : 0.50, x, y, 0.05));
  });
  capsule(122, 79, 127, 69, 3.0, (x, y, k, dn) => {
    setB(x, y, sampleR(glassR, dn < -0.2 ? 0.86 : dn > 0.5 ? 0.24 : 0.50, x, y, 0.05));
  });

  // Bent drip spout at condenser exit
  capsule(139, 102, 145, 110, 4.0, (x, y, k, dn) => {
    setB(x, y, sampleR(liqR, dn < -0.25 ? 0.88 : dn > 0.55 ? 0.22 : 0.55, x, y, 0.05));
  });
  capsule(145, 109, 145, 117, 3.2, (x, y, k, dn) => {
    setB(x, y, sampleR(liqR, dn < -0.25 ? 0.90 : dn > 0.55 ? 0.22 : 0.58, x, y, 0.05));
  });

  // Flask vertical cylindrical neck (y=32..72)
  for (let y = 32; y <= 73; y++) {
    for (let x = fx - 10; x <= fx + 10; x++) {
      const un = (x - fx) / 10;
      let v = 0.60 - un * 0.22;
      if (un > -0.68 && un < -0.34) v = 0.98;
      if (un > 0.72) v = 0.28;
      setB(x, y, sampleR(glassR, v, x, y, 0.06));
    }
  }

  // Cork stopper with organic porous texture (y=17..33)
  for (let y = 17; y <= 33; y++) {
    const hw = 12.2 - ((y - 17) / 16) * 2.2;
    for (let x = Math.floor(fx - hw); x <= Math.ceil(fx + hw); x++) {
      const un = (x - fx) / hw;
      const pore = hash2(x, y);
      let v = 0.62 - un * 0.28 - (y - 17) * 0.015;
      if (y <= 19) v = 0.86 - Math.max(0, un) * 0.25;
      if (y === 33) v = 0.16;
      if (pore > 0.84) v -= 0.24;
      else if (pore < 0.14) v += 0.10;
      setB(x, y, sampleR(corkR, v, x, y, 0.08));
    }
  }
  // Flared glass rim lip around cork base
  for (let y = 32; y <= 35; y++) {
    for (let x = fx - 12; x <= fx + 12; x++) {
      const un = (x - fx) / 12;
      let v = y === 32 ? 0.92 - Math.abs(un) * 0.2 : 0.62 - un * 0.26;
      setB(x, y, sampleR(glassR, v, x, y, 0.05));
    }
  }

  // Round-bottom glass bulb (cx=52, cy=100, r=34)
  for (let y = fy - fr; y <= fy + fr; y++) {
    for (let x = fx - fr; x <= fx + fr; x++) {
      const dx = x - fx, dy = y - fy;
      const d = Math.hypot(dx, dy);
      if (d > fr) continue;
      const nd = d / fr;
      let v = 0.62 - (dx / fr) * 0.18 + (dy / fr) * 0.06;
      if (nd > 0.88) v = dx < 4 && dy < 4 ? 0.42 : 0.22;
      else if (nd > 0.78 && dx < 0 && dy < 0) v = 0.88;
      // Warm caustic sheen on lower-left
      if (dx < -10 && dy < 4 && d > 19 && d < 28) v = Math.max(v, 0.86);
      setB(x, y, sampleR(glassR, v, x, y, 0.06));
      if (d < fr - 3.2) bulbMask[y * size + x] = 1;
    }
  }

  // Build crisp static specular reflection arc points on glass bulb
  const specPts = [];
  for (let y = fy - 24; y <= fy + 6; y++) {
    for (let x = fx - 27; x <= fx - 11; x++) {
      const dx = x - fx, dy = y - fy;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (d > 22.5 && d < 27.5 && ang > -2.55 && ang < -1.92) specPts.push(y * size + x);
      if (d > 23.0 && d < 26.0 && ang > -3.00 && ang < -2.72) specPts.push(y * size + x);
    }
  }

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);
  function setD(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    dynOcc[i] = k;
    dynCol[i] = c;
  }

  function disc(cx, cy, r, ramp, hi) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const v = clamp(0.95 - (d / r) * 0.65 - (dx + dy) / (r * 3) + hi, 0, 1);
        setD(Math.round(cx + dx), Math.round(cy + dy), sampleR(ramp, v, Math.round(cx + dx), Math.round(cy + dy), 0.14), 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    dynOcc.set(baseOcc);
    dynCol.set(baseCol);

    // Inner blue condensing pulse traveling along cooling jacket tube
    const pulseK = (t / N * 1.25) % 1;
    for (let y = 52; y < 106; y++) {
      const row = y * size;
      for (let x = 74; x < 138; x++) {
        const k = jacketMap[row + x];
        if (k < 0) continue;
        if (k > 0.62) {
          dynCol[row + x] = sampleR(liqR, 0.56 + Math.sin(k * 12 - ph * 2) * 0.16, x, y, 0.08);
        } else if (Math.abs(k - pulseK) < 0.14) {
          dynCol[row + x] = sampleR(vapR, 0.90, x, y, 0.12);
        }
      }
    }

    // Sloshing rich cobalt-to-cyan boiling liquid inside bulb bottom half
    for (let y = fy - 4; y <= fy + fr; y++) {
      const row = y * size;
      for (let x = fx - fr; x <= fx + fr; x++) {
        if (!bulbMask[row + x]) continue;
        const dx = x - fx, dy = y - fy;
        const menY = fy + 2 + Math.sin(dx * 0.14 + ph * 2) * 3.0 + Math.cos(dx * 0.08 - ph) * 1.4;
        if (y < menY) continue;
        const dist = Math.hypot(dx, dy);
        if (y - menY < 1.8) {
          dynCol[row + x] = dx < 2 ? liqR[11] : liqR[9];
        } else if (y - menY < 4.5) {
          dynCol[row + x] = sampleR(liqR, 0.80 - dx * 0.008, x, y, 0.09);
        } else {
          let v = 0.56 - (dx / fr) * 0.24 - (dy / fr) * 0.22;
          if (dist > fr - 8.5 && dy > 6) v -= 0.16;
          if (dx < -10 && dy > 8 && dist < fr - 6) v = Math.max(v, 0.84);
          dynCol[row + x] = sampleR(liqR, v, x, y, 0.08);
        }
      }
    }

    // Boiling bubbles rising through blue liquid
    for (let b = 0; b < 5; b++) {
      const p = (t / N + b * 0.20) % 1;
      const bx = fx - 14 + b * 7 + Math.sin(p * 6.2 + b) * 2.5;
      const by = fy + 25 - p * 21;
      if (by > fy + 5) disc(bx, by, 2.0 + (b & 1) * 0.8, liqR, 0.25);
    }

    // Rising white-blue vapor puffs climbing up flask neck into side arm
    for (let i = 0; i < 6; i++) {
      const p = (t / N + i / 6) % 1;
      let vx, vy, r;
      if (p < 0.65) {
        const u = p / 0.65;
        vx = fx + Math.sin(u * Math.PI * 2 + i * 1.1) * 4.2;
        vy = fy - 4 - u * 51;
        r = 5.4 - u * 0.8;
      } else {
        const u = (p - 0.65) / 0.35;
        vx = fx + u * 24;
        vy = 45 + u * 16;
        r = 4.2 - u * 1.0;
      }
      disc(vx, vy, r, vapR, 0.08);
    }

    // Crisp outer glass specular reflection arcs painted over front glass
    for (let k = 0; k < specPts.length; k++) dynCol[specPts[k]] = glassR[11];

    // Single falling condensate droplet from bent condenser tip (x=145, y=118..146)
    if (t >= 2 && t <= 42) {
      const tx = 145;
      if (t < 15) {
        const u = (t - 2) / 13;
        const dropCY = 120 + u * 4.5;
        for (let y = 117; y <= Math.ceil(dropCY + 5.5); y++) {
          for (let dx = -5; dx <= 5; dx++) {
            const dy = y - dropCY;
            const neck = y < dropCY ? clamp((y - 117) / Math.max(1, dropCY - 117), 0, 1) : 1;
            const r = y < dropCY ? 1.8 + neck * 2.8 : Math.sqrt(Math.max(0, 1 - (dy / 4.8) ** 2)) * 4.6;
            if (Math.abs(dx) > r) continue;
            let v = 0.65 - (dx / Math.max(1, r)) * 0.22;
            if (dx < 0 && dy < 1 && Math.abs(dx) < 2.2) v = 0.99;
            setD(tx + dx, y, sampleR(liqR, v, tx + dx, y, 0.07), 2);
          }
        }
      } else if (t < 33) {
        const u = (t - 15) / 18;
        const dropCY = 124 + u * u * 21.0;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const taper = dy < 0 ? 1 + dy * 0.11 : 1;
            if (Math.hypot(dx / (4.4 * taper), dy / 5.4) > 1.0) continue;
            let v = 0.64 - (dx / 4.4) * 0.24 + (dy / 5.4) * 0.10;
            if (Math.hypot(dx / 4.4 + 0.35, dy / 5.4 + 0.20) < 0.36) v = 1.0;
            else if (dx > 2.4) v = 0.22;
            setD(tx + dx, Math.round(dropCY + dy), sampleR(liqR, v, tx + dx, Math.round(dropCY + dy), 0.07), 2);
          }
        }
      } else {
        const p = (t - 33) / 9;
        const sp = Math.round(2 + p * 8);
        setD(tx - sp, 145 - Math.round(Math.sin(p * Math.PI) * 5), liqR[10], 2);
        setD(tx + sp, 145 - Math.round(Math.sin(p * Math.PI) * 5), liqR[8], 2);
        if (p < 0.5) setD(tx, 143 - Math.round(p * 6), liqR[11], 2);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) {
          data[i] = dynCol[i];
          continue;
        }
        const n = dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size];
        if (n) {
          data[i] = n === 2 ? outL : (y > 102 || x > 130) ? outD : (y < 42 ? outL : outM);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distiller_hi;
},
function(){
const magnifyinglens_hi = (() => {
  // 凸レンズ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const frameR = makeRamp(["#1a1c2e", "#2d324c", "#4b5475", "#7684aa", "#b0c0de"], 10);
  const lensR  = makeRamp(["#114b99", "#1d7ad4", "#45b3f5", "#94dcff", "#dcf5ff", "#ffffff"], 12);
  const rayR   = makeRamp(["#5690c9", "#94c8f2", "#d8f0ff", "#ffffff"], 8);
  const warmR  = makeRamp(["#e08a24", "#ffb938", "#ffe47a", "#fff7c8", "#ffffff"], 10);
  const outD = hex("#161528"), outM = hex("#2f3e66"), outL = hex("#5a82b5");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    occ[i] = k;
    col[i] = c;
  }

  const cx = 72, cy = 82;
  const halfH = 60;
  const focusX = 136, focusY = 82;
  const ys = [46, 82, 118];

  function drawBeam(x0, y0, x1, y1, pulse, warm, t) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 1.4);
    const nx = -dy / len, ny = dx / len;
    const halfW = 3.2 + pulse * 0.6;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const mx = x0 + dx * k, my = y0 + dy * k;
      const bead = ((k * 4 - t / 12) % 1 + 1) % 1;
      const beadGlow = bead < 0.20 ? 1 - bead / 0.20 : 0;
      for (let d = -4; d <= 4; d++) {
        const px = Math.round(mx + nx * d), py = Math.round(my + ny * d);
        const ad = Math.abs(d);
        if (ad > halfW) continue;
        let v = clamp(1.0 - (ad / halfW) * 0.88 + beadGlow * 0.25, 0, 1);
        const ramp = warm && (k > 0.30 || pulse > 0.45) ? warmR : rayR;
        const c = ad < 1.25 ? ramp[ramp.length - 1] : sampleR(ramp, v, px, py, 0.14);
        setP(px, py, c, 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(phase); // peaks at frame 0

    occ.fill(0);
    col.fill(0);

    // 3 incoming parallel rays from left
    for (const y of ys) {
      drawBeam(14, y, cx - 10, y, pulse, false, t);
    }

    // 3 converging refracted rays bending to focal point on right
    for (const y of ys) {
      drawBeam(cx + 10, y, focusX, focusY, pulse, true, t);
    }

    // Double-convex thick aqua glass lens body
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = (y - cy) / halfH;
      const halfW = 22.0 * (1 - dy * dy);
      if (halfW < 0.8) continue;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const dx = (x - cx) / halfW;
        const rNorm = Math.hypot(dx * 0.9, dy * 0.95);
        // Sculpted curved convex refraction shading
        let v = 0.58 - dx * 0.22 - dy * 0.14;
        if (Math.abs(dx) > 0.80) v = dx < 0 ? 0.42 : 0.18;
        else if (Math.abs(dx) > 0.64 && dx < 0) v = 0.88;
        // Crisp glossy lens reflection ribbons
        if (dx > -0.58 && dx < -0.22 && dy > -0.68 && dy < -0.10) v = 0.98;
        else if (dx > -0.54 && dx < -0.32 && dy > 0.18 && dy < 0.55) v = 0.86;
        // Right subtle caustic bounce edge
        if (dx > 0.48 && dx < 0.68 && Math.abs(dy) < 0.55) v += 0.16;
        // Rays brightly visible refracting inside glass lens
        for (const ry of ys) {
          const beamY = ry + ((x - cx) / Math.max(1, halfW)) * (ry > cy ? -1.5 : ry < cy ? 1.5 : 0);
          const dist = Math.abs(y - beamY);
          if (dist < 3.5) {
            v = Math.max(v, dist < 1.3 ? 1.0 : 0.78 + (1 - dist / 3.5) * 0.22);
          }
        }
        if (rNorm > 0.93 && Math.abs(dy) > 0.55) v = 0.24;
        setP(x, y, sampleR(lensR, v, x, y, 0.08), 1);
      }
    }

    // Dark matte graphite metal frame side-lips & top/bottom mounting clamps
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = (y - cy) / halfH;
      const halfW = 22.0 * (1 - dy * dy);
      if (Math.abs(dy) > 0.66) {
        for (let k = 0; k < 3; k++) {
          setP(Math.floor(cx - halfW) - k, y, sampleR(frameR, 0.78 - k * 0.20, Math.floor(cx - halfW) - k, y, 0.05), 1);
          setP(Math.ceil(cx + halfW) + k, y, sampleR(frameR, 0.34 - k * 0.10, Math.ceil(cx + halfW) + k, y, 0.05), 1);
        }
      }
    }
    for (const side of [-1, 1]) {
      const yBase = cy + side * (halfH - 5);
      for (let d = 0; d <= 10; d++) {
        const y = yBase + side * d;
        const hw = 13.5 - d * 0.55;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const un = (x - cx) / hw;
          let v = 0.50 - un * 0.30 - (side === 1 ? 0.12 : 0);
          if (d === 0 || d === 1) v = 0.84 - Math.max(0, un) * 0.3;
          if (d === 10) v = side === -1 ? 0.88 - un * 0.2 : 0.14;
          setP(x, y, sampleR(frameR, v, x, y, 0.06), 1);
        }
      }
    }

    // Brilliant pulsing focal point starburst at (focusX, focusY)
    const rCore = 4.0 + pulse * 4.5;
    const rSpoke = 8 + pulse * 11;
    // Soft opaque dithered golden corona halo
    const rHalo = Math.ceil(rSpoke + 2);
    for (let dy = -rHalo; dy <= rHalo; dy++) {
      for (let dx = -rHalo; dx <= rHalo; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rSpoke + 2) continue;
        const ang = Math.atan2(dy, dx);
        const rays = Math.pow(Math.abs(Math.cos(ang * 2)), 8) + 0.55 * Math.pow(Math.abs(Math.cos((ang + Math.PI / 4) * 2)), 10);
        const star = d < rCore || (d < rSpoke * (0.45 + 0.68 * rays));
        if (!star) continue;
        const v = clamp(1.0 - (d / (rSpoke + 1)) * 0.90, 0, 1);
        const px = focusX + dx, py = focusY + dy;
        setP(px, py, d < rCore * 0.58 ? warmR[9] : sampleR(warmR, v, px, py, 0.14), 3);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) {
          data[i] = col[i];
          continue;
        }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n) {
          data[i] = n === 3 ? hex("#cc7c20") : n === 2 ? outL : (y > 110 || x > cx + 10) ? outD : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magnifyinglens_hi;
},
function(){
const pendulumwave_hi = (() => {
  // 単振り子　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#2f3752", "#59688c", "#8f9fbd", "#c4d1e6", "#eef4ff", "#ffffff"], 12);
  const goldR   = makeRamp(["#4d270a", "#8f4e10", "#cc821a", "#f2ba2c", "#ffe064", "#fff4b0", "#ffffff"], 14);
  const wireCol = hex("#2f3752"), wireHi = hex("#7f8fae");
  const outD = hex("#181529"), outM = hex("#3f3548"), outL = hex("#685c75");

  const pivX = 82, pivY = 37;
  const armLen = 84;
  const bobR = 20.5;

  // Precompute static silver overhead support beam & pivot clamp
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) {
    baseOcc[y * size + x] = 1;
    baseCol[y * size + x] = c;
  }

  // Horizontal cylindrical brushed-silver beam (x=30..134, y=18..27)
  for (let y = 18; y <= 27; y++) {
    const yn = (y - 22.5) / 4.5;
    for (let x = 30; x <= 134; x++) {
      let v = 0.62 - yn * 0.36 + (x < 68 ? 0.12 : x > 106 ? -0.10 : 0);
      if (yn > -0.68 && yn < -0.25) v = 0.94;
      if (yn > 0.72) v = 0.20;
      setB(x, y, sampleR(silverR, v, x, y, 0.05));
    }
  }
  // Machined bevel end-caps with slight flare
  for (const sx of [25, 134]) {
    for (let y = 15; y <= 30; y++) {
      const yn = (y - 22.5) / 7.5;
      for (let x = sx; x < sx + 5; x++) {
        const xn = (x - sx) / 4;
        let v = 0.58 - yn * 0.38 + (sx === 25 ? 0.14 : -0.10);
        if (y <= 17) v = 0.90;
        if (x === sx || x === sx + 4) v -= 0.14;
        if (Math.abs(xn - 0.5) < 0.15 && Math.abs(yn) < 0.15) v = 0.15;
        setB(x, y, sampleR(silverR, v, x, y, 0.05));
      }
    }
  }
  // Central collar & vertical hanger down to pivot clamp
  for (let y = 16; y <= 37; y++) {
    const hw = y < 29 ? 8 : 6.5;
    for (let x = Math.floor(pivX - hw); x <= Math.ceil(pivX + hw); x++) {
      const un = (x - pivX) / hw;
      let v = 0.58 - un * 0.28;
      if (un > -0.65 && un < -0.32) v = 0.94;
      if (y === 16 || y === 28) v = 0.88 - Math.abs(un) * 0.2;
      if (y === 27 || y === 29) v = 0.18;
      setB(x, y, sampleR(silverR, v, x, y, 0.05));
    }
  }
  // Round pivot hub housing & brass axle bolt
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      if (d < 3.4) {
        const v = clamp(0.76 - (dx + dy) * 0.12, 0, 1);
        setB(pivX + dx, pivY + dy, sampleR(goldR, v, pivX + dx, pivY + dy, 0.05));
      } else {
        const v = clamp(0.62 - (dx + dy) * 0.07, 0, 1);
        setB(pivX + dx, pivY + dy, sampleR(silverR, v, pivX + dx, pivY + dy, 0.05));
      }
    }
  }

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);
  function setD(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    dynOcc[i] = k;
    dynCol[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 showcases classic symmetric right swing angle
    const angle = 0.62 * Math.cos((t / N) * Math.PI * 2);
    const sA = Math.sin(angle), cA = Math.cos(angle);
    const bobX = pivX + sA * armLen;
    const bobY = pivY + cA * armLen;

    dynOcc.set(baseOcc);
    dynCol.set(baseCol);

    // Taut thin steel wire from pivot to eyelet atop bob
    const wireLen = armLen - bobR - 4;
    const steps = Math.ceil(wireLen * 1.5);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wx = Math.round(pivX + sA * (5 + u * (wireLen - 5)));
      const wy = Math.round(pivY + cA * (5 + u * (wireLen - 5)));
      setD(wx, wy, (i % 5 === 0) ? wireHi : wireCol, 2);
      setD(wx + (angle >= 0 ? -1 : 1), wy, wireHi, 2);
    }

    // Gold crown collar + eyelet bail on top of bob along wire axis
    const eyeX = pivX + sA * (armLen - bobR - 3.5);
    const eyeY = pivY + cA * (armLen - bobR - 3.5);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2 || d < 1.6) continue;
        setD(Math.round(eyeX + dx), Math.round(eyeY + dy), sampleR(goldR, 0.72 - (dx + dy) * 0.12, Math.round(eyeX + dx), Math.round(eyeY + dy), 0.05), 3);
      }
    }
    const colX = pivX + sA * (armLen - bobR + 0.5);
    const colY = pivY + cA * (armLen - bobR + 0.5);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const lx = dx * cA - dy * sA;
        const ly = dx * sA + dy * cA;
        if (Math.abs(lx) > 5.0 || Math.abs(ly) > 2.6) continue;
        setD(Math.round(colX + dx), Math.round(colY + dy), sampleR(goldR, 0.70 - lx * 0.09, Math.round(colX + dx), Math.round(colY + dy), 0.05), 3);
      }
    }

    // Lush polished metallic gold sphere bob
    const bxI = Math.round(bobX), byI = Math.round(bobY);
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > bobR) continue;
        const nx = dx / bobR, ny = dy / bobR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        // Shifting top-left directional specular gleam
        const lx = -0.45 - sA * 0.16, ly = -0.52, lz = 0.72;
        const diff = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
        // Half-vector specular
        const hx = lx, hy = ly, hz = lz + 1;
        const hl = Math.hypot(hx, hy, hz);
        const spec = Math.pow(clamp((nx * hx + ny * hy + nz * hz) / hl, 0, 1), 18);
        // Warm bounce light rim at bottom-right
        const bounce = clamp((nx * 0.55 + ny * 0.72) * (1 - nz) * 1.4, 0, 1);
        // Subtle equatorial reflection horizon band
        const eq = Math.abs(ny - 0.12) < 0.10 ? -0.10 : 0;
        let v = 0.14 + diff * 0.68 + spec * 0.62 + bounce * 0.28 + eq;
        if (d > bobR - 1.5 && diff < 0.35) v *= 0.65;
        setD(bxI + dx, byI + dy, sampleR(goldR, v, bxI + dx, byI + dy, 0.06), 3);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) {
          data[i] = dynCol[i];
          continue;
        }
        const n = dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size];
        if (n) {
          data[i] = n === 2 ? outM : (y > 90 || x > pivX + 20) ? outD : (y < 24 ? outL : outM);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendulumwave_hi;
},
function(){
const spacestation_hi = (() => {
  // 宇宙ステーション　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const solarR = makeRamp(["#0f1f4d", "#183985", "#275cb8", "#4d98eb", "#9bd6ff", "#e8f8ff"], 12);
  const modR   = makeRamp(["#59698f", "#8a9ec2", "#bdcee6", "#e4edf8", "#ffffff"], 10);
  const goldR  = makeRamp(["#4f3414", "#8a5f26", "#c48f3e", "#e8be66", "#ffe39c"], 10);
  const portCol = hex("#303a58"), redOn = hex("#ff5042"), redHi = hex("#ffc2b8"), redOff = hex("#7a282e");
  const outD = hex("#141326"), outM = hex("#2e385c"), outL = hex("#52648f");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const angle = -0.14 + 0.09 * Math.sin(phase);
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const bobY = Math.sin(phase) * 3.0;
    const shinePos = -78 + ((t * 4.0) % 176);
    const cx = 82, cy = 82 + bobY;
    const beacon = (t % 24) < 10;

    occ.fill(0);
    // Inverse-mapped rotation sampling for sharp gap-free solar cells & truss details
    for (let sy = 8; sy < size - 8; sy++) {
      const row = sy * size;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = (sx - cx) * 1.07;
        const dy = (sy - cy) * 1.07;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax > 68 || ay > 60) continue;

        let c = 0;

        // Main horizontal integrated gold-bronze truss girder
        if (ax <= 62 && ay <= 5.2) {
          const isStrut = (Math.floor(lx + 70) % 7) < 2;
          const isDiag = Math.abs(((lx + 70) % 7) - 3.5 - ly * 0.5) < 0.9;
          if (ay > 3.2 || isStrut || isDiag) {
            const v = 0.65 - (ly / 5.2) * 0.36;
            c = sampleR(goldR, v, sx, sy, 0.05);
          } else {
            c = portCol;
          }
        }

        // Four large navy photovoltaic solar wings (2 left, 2 right)
        const isInner = ax >= 25.5 && ax <= 42.5;
        const isOuter = ax >= 45.5 && ax <= 62.5;
        if ((isInner || isOuter) && ay >= 9.0 && ay <= 55.5) {
          const edge = (Math.abs(ax - 26.8) < 1.2 || Math.abs(ax - 41.2) < 1.2 ||
                        Math.abs(ax - 46.8) < 1.2 || Math.abs(ax - 61.2) < 1.2 ||
                        ay < 10.6 || ay > 53.9);
          if (edge) {
            c = sampleR(goldR, ly < 0 ? 0.72 : 0.34, sx, sy, 0.05);
          } else {
            // Center vertical copper mast busbar down each wing
            const wingCenter = isInner ? 34.0 : 54.0;
            if (Math.abs(ax - wingCenter) < 0.95) {
              c = sampleR(goldR, 0.62 - (ly / 56) * 0.25, sx, sy, 0.04);
            } else {
              // Photovoltaic cell grid
              const cellX = ((ax - wingCenter + 20) % 3.8);
              const cellY = (ay % 5.6);
              const isLine = cellX < 0.55 || cellY < 0.65;
              const sd = (lx * 0.8 + ly * 0.62) - shinePos;
              let v = (ly < 0 ? 0.44 : 0.28) + ((Math.floor(ax / 3.8) + Math.floor(ay / 5.6)) & 1) * 0.05;
              if (Math.abs(sd) < 2.8) v = 0.98;
              else if (Math.abs(sd) < 7.5) v = 0.78;
              else if (Math.abs(sd) < 14.0) v = Math.max(v, 0.56);
              if (isLine) v -= 0.26;
              c = sampleR(solarR, v, sx, sy, 0.06);
            }
          }
        }

        // Solar alpha-rotary silver drive drums between truss and panels
        if ((Math.abs(ax - 21.5) < 4.0) && ay < 6.4) {
          c = sampleR(modR, 0.62 - (ly / 6.4) * 0.35, sx, sy, 0.05);
        }

        // Central vertical pressurized cylindrical spine module
        if (ax <= 11.4 && ay <= 34.5) {
          const r = lx / 11.4;
          let v = 0.72 - r * 0.34;
          if (r < -0.52 && r > -0.82) v = 0.96;
          if (r > 0.72) v = 0.18;
          // Panel seam rings & flange bands
          if (Math.abs(ay - 12) < 1.1 || Math.abs(ay - 24) < 1.1 || ay > 32.5) v = 0.12;
          else if (Math.abs(ay - 10) < 0.9 && r < 0.4) v = 0.92;
          c = sampleR(modR, v, sx, sy, 0.05);
          // Tiny hull hatch windows
          if (Math.abs(lx) < 2.4 && Math.abs(ay - 18) < 2.0) c = portCol;
          if (Math.abs(lx) < 1.2 && Math.abs(ay - 18) < 0.9) c = solarR[8];
        }

        // Horizontal main pressurized node tube
        if (ay <= 10.6 && ax <= 26.5) {
          const r = ly / 10.6;
          let v = 0.72 - r * 0.36;
          if (r < -0.45 && r > -0.78) v = 0.97;
          if (r > 0.72) v = 0.20;
          if (Math.abs(ax - 11.8) < 1.2 || ax > 24.4) v = 0.14;
          c = sampleR(modR, v, sx, sy, 0.05);
          // Central cupola porthole glass
          const cd = Math.hypot(lx, ly + 0.3);
          if (cd < 5.0) {
            if (cd > 3.6) c = portCol;
            else c = sampleR(solarR, clamp(0.85 - (lx + ly) * 0.12, 0.2, 1.0), sx, sy, 0.04);
          }
          // Side miniature portholes
          if (Math.hypot(ax - 18.0, ly) < 2.1) c = portCol;
        }

        // Top & bottom docking adapter cones + collars
        if (ax <= 7.2 && ay > 34.0 && ay <= 42.0) {
          const hw = 7.2 - (ay - 34.0) * 0.32;
          if (ax <= hw) {
            let v = 0.65 - (lx / hw) * 0.34;
            if (ay > 39.2 || Math.abs(ay - 35.0) < 0.9) v = 0.16;
            c = sampleR(modR, v, sx, sy, 0.05);
          }
        }

        // Antenna whip & red navigation beacon at top adapter
        if (Math.abs(lx) < 1.1 && ly < -41.5 && ly > -46.5) c = modR[3];
        const bd = Math.hypot(lx, ly + 46.5);
        if (bd < (beacon ? 3.2 : 2.1)) {
          c = beacon ? (bd < 1.4 ? redHi : redOn) : redOff;
        }

        if (c) {
          occ[row + sx] = 1;
          col[row + sx] = c;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacestation_hi;
},
function(){
const firstaidbox_hi = (() => {
  // 救急箱　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const caseR   = makeRamp(["#6e7e9e", "#9fb0cc", "#cdd8ea", "#eaf0f9", "#ffffff"], 12);
  const redR    = makeRamp(["#7a1020", "#b81a2c", "#e62c3e", "#ff6870", "#ffc4c4", "#ffffff"], 12);
  const silverR = makeRamp(["#3e4866", "#6f7ea2", "#a9b7d6", "#dee8f7", "#ffffff"], 10);
  const darkIn = hex("#26283e"), outD = hex("#18162c"), outM = hex("#3e4868"), outL = hex("#7a89a8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    occ[i] = k;
    col[i] = c;
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx, y - cy) > r) continue;
        fn(x, y);
      }
    }
  }

  const cx = 82;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const openAmt = Math.round(pulse(t, 4, 14, 24, 34) * 11);
    const shineX = -10 + ((t * 4.5) % 164);

    occ.fill(0);

    // Lower enameled steel case body (x: 20..144, y: 66..140)
    roundBox(20, 66, 144, 140, 10, (x, y) => {
      const xn = (x - cx) / 62;
      const yn = (y - 66) / 74;
      let v = 0.72 - xn * 0.14 - yn * 0.24;
      if (x <= 26 || y <= 71) v += 0.16;
      if (x >= 137) v -= 0.26;
      if (y >= 133) v -= 0.30;
      if (y === 121 || y === 122) v -= 0.18; // recessed stamping rib
      if (y === 123) v += 0.14;
      // Diagonal brushed sheen crossing white steel front
      const sd = (x + y * 0.65) - (shineX + 35);
      if (Math.abs(sd) < 4) v = Math.max(v, 0.96);
      setP(x, y, sampleR(caseR, v, x, y, 0.05));
    });

    // Small corner rivets on lower body
    for (const [rx, ry] of [[28, 76], [136, 76], [28, 129], [136, 129]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.2) continue;
          setP(rx + dx, ry + dy, sampleR(silverR, 0.68 - (dx + dy) * 0.18, rx + dx, ry + dy, 0.04));
        }
      }
    }

    // Drop shadow under raised central red cross
    for (let y = 84; y <= 119; y++) {
      for (let x = 64; x <= 100; x++) {
        if (y >= 84 && y <= 119 && x >= 74 && x <= 90) setP(x + 2, y + 3, caseR[3]);
      }
    }
    for (let y = 94; y <= 109; y++) {
      for (let x = 64; x <= 100; x++) setP(x + 2, y + 3, caseR[3]);
    }

    // Embossed vivid crimson cross with beveled edges & gliding white sheen
    const drawCross = (x, y) => {
      const inVert = x >= 73 && x <= 91;
      const topE = y === 82 || y === 83 || (!inVert && (y === 92 || y === 93));
      const botE = y === 117 || y === 118 || (!inVert && (y === 107 || y === 108));
      const leftE = x === 64 || x === 65 || ((y < 92 || y > 108) && (x === 73 || x === 74));
      const rightE = x === 100 || x === 99 || ((y < 92 || y > 108) && (x === 90 || x === 91));
      let v = 0.56 - ((y - 82) / 36) * 0.16;
      if (topE || leftE) v = 0.72;
      if (botE || rightE) v = 0.22;
      const sd = (x + y * 0.7) - (shineX + 60);
      if (Math.abs(sd) < 2.8) v = 0.99;
      else if (Math.abs(sd) < 6.0) v = Math.max(v, 0.80);
      setP(x, y, sampleR(redR, v, x, y, 0.05), 2);
    };
    for (let y = 82; y <= 118; y++) {
      for (let x = 73; x <= 91; x++) drawCross(x, y);
    }
    for (let y = 92; y <= 108; y++) {
      for (let x = 64; x <= 100; x++) drawCross(x, y);
    }

    // Dark interior cavity + glimpse of sterile gauze & red kit pack when lid pops open
    if (openAmt > 0) {
      for (let y = 66 - openAmt; y <= 70; y++) {
        for (let x = 22; x <= 142; x++) setP(x, y, darkIn);
      }
      if (openAmt >= 5) {
        roundBox(40, 68 - openAmt + 3, 66, 68, 2, (x, y) => setP(x, y, sampleR(redR, 0.45 - (y - 60) * 0.03, x, y, 0.05)));
        roundBox(78, 68 - openAmt + 3, 118, 68, 2, (x, y) => setP(x, y, sampleR(caseR, 0.82 - (y - 60) * 0.04, x, y, 0.05)));
      }
      // Crisp lower steel inner lip rim
      for (let x = 21; x <= 143; x++) {
        setP(x, 68, caseR[10]);
        setP(x, 69, caseR[7]);
      }
    }

    // Lid shifted upward by openAmt
    const lidY = 48 - openAmt;

    // Ergonomic white carrying handle mounted atop lid
    roundBox(52, lidY - 21, 112, lidY + 1, 7, (x, y) => {
      if (x >= 62 && x <= 102 && y >= lidY - 12 && y <= lidY + 1) return;
      let v = 0.78 - ((y - (lidY - 21)) / 22) * 0.34 - ((x - cx) / 30) * 0.08;
      if (y <= lidY - 18) v = 0.96;
      if (y >= lidY - 14 && y <= lidY - 12 && x >= 62 && x <= 102) v = 0.24;
      setP(x, y, sampleR(caseR, v, x, y, 0.05));
    });
    // Chrome handle mounting brackets
    for (const bx of [50, 102]) {
      roundBox(bx, lidY - 6, bx + 12, lidY + 2, 2, (x, y) => {
        let v = 0.66 - ((y - (lidY - 6)) / 8) * 0.42;
        if (x === bx + 11) v -= 0.18;
        if (y === lidY - 5) v = 0.94;
        setP(x, y, sampleR(silverR, v, x, y, 0.04));
      });
    }

    // Overhanging beveled white metal lid
    roundBox(17, lidY, 147, lidY + 20, 8, (x, y) => {
      const yn = (y - lidY) / 20;
      const xn = (x - cx) / 65;
      let v = 0.86 - yn * 0.36 - xn * 0.12;
      if (y <= lidY + 5) v = 0.96 - Math.max(0, xn) * 0.14;
      if (y === lidY + 19 || y === lidY + 20) v = 0.26;
      if (x >= 140) v -= 0.22;
      if (x <= 24) v += 0.10;
      setP(x, y, sampleR(caseR, v, x, y, 0.05));
    });

    // Two articulated chrome draw latches clamping lid
    for (const lx of [38, 112]) {
      roundBox(lx, lidY + 11, lx + 14, lidY + 28, 2, (x, y) => {
        const yn = (y - (lidY + 11)) / 17;
        let v = 0.72 - yn * 0.34 - ((x - lx) / 14) * 0.18;
        if (y === lidY + 11 || x === lx) v = 0.96;
        if (y === lidY + 19) v = 0.14; // clasp seam
        if (y === lidY + 20) v = 0.92;
        if (y === lidY + 28 || x === lx + 14) v = 0.18;
        if (y >= lidY + 23 && y <= lidY + 25 && x >= lx + 4 && x <= lx + 10) v -= 0.20;
        setP(x, y, sampleR(silverR, v, x, y, 0.05));
      });
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 122 || x > 140 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return firstaidbox_hi;
},
function(){
const ivstand_hi = (() => {
  // 点滴スタンド　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#2f3954", "#5c6d94", "#94a6c9", "#ccd8ec", "#f2f7ff", "#ffffff"], 12);
  const bagR    = makeRamp(["#3e5c94", "#7097cc", "#a9cde8", "#d9f0ff", "#ffffff"], 10);
  const liqR    = makeRamp(["#103e94", "#1b7ce0", "#54c8ff", "#bdf4ff", "#ffffff"], 10);
  const wheelR  = makeRamp(["#171828", "#2d3048", "#505675", "#868ea8"], 8);
  const outD = hex("#18162c"), outM = hex("#364266"), outL = hex("#5b74a1");

  const poleX = 91;
  const bx = 59;
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const bagMask = new Uint8Array(size * size);
  const chamberMask = new Uint8Array(size * size);

  function setB(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    baseOcc[i] = k;
    baseCol[i] = c;
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len, ny = vx / len;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0, py = y - y0;
        const proj = (px * vx + py * vy) / (len * len);
        if (proj < -0.05 || proj > 1.05) continue;
        const d = px * nx + py * ny;
        if (Math.abs(d) > r) continue;
        fn(x, y, clamp(proj, 0, 1), d / r);
      }
    }
  }

  // 5-legged splayed caster base
  const hubY = 132;
  const legs = [
    [poleX - 42, 136],
    [poleX - 28, 146],
    [poleX + 2,  149],
    [poleX + 32, 145],
    [poleX + 42, 134],
  ];
  for (const [lx, ly] of legs) {
    capsule(poleX, hubY - 1, lx, ly - 5, 3.0, (x, y, k, dn) => {
      setB(x, y, sampleR(silverR, 0.68 - dn * 0.40, x, y, 0.05));
    });
    // Swivel fork + dark rubber caster wheel
    for (let dy = -3.8; dy <= 3.8; dy++) {
      for (let dx = -3.8; dx <= 3.8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.8) continue;
        const v = d < 1.6 ? 0.72 - (dx + dy) * 0.14 : 0.45 - (dx + dy) * 0.10;
        setB(Math.round(lx + dx), Math.round(ly + dy - 1), sampleR(d < 1.6 ? silverR : wheelR, v, Math.round(lx + dx), Math.round(ly + dy), 0.04));
      }
    }
  }
  // Center hub collar
  for (let y = hubY - 7; y <= hubY + 4; y++) {
    for (let x = poleX - 8; x <= poleX + 8; x++) {
      const un = (x - poleX) / 8;
      setB(x, y, sampleR(silverR, 0.66 - un * 0.34 - ((y - hubY) * 0.03), x, y, 0.05));
    }
  }

  // Tall telescopic stainless steel pole (y=16..131)
  for (let y = 16; y <= 131; y++) {
    const hw = y > 82 ? 3.5 : 2.5;
    for (let x = Math.floor(poleX - hw); x <= Math.ceil(poleX + hw); x++) {
      const un = (x - poleX) / hw;
      let v = 0.60 - un * 0.28;
      if (un < -0.25 && un > -0.82) v = 0.96;
      setB(x, y, sampleR(silverR, v, x, y, 0.05));
    }
  }
  // Height adjustment knob clamp
  for (let y = 79; y <= 88; y++) {
    for (let x = poleX - 6; x <= poleX + 6; x++) {
      const un = (x - poleX) / 6;
      let v = 0.56 - un * 0.28;
      if (y === 79 || y === 80) v += 0.22;
      if (y === 88) v -= 0.22;
      setB(x, y, sampleR(silverR, v, x, y, 0.05));
    }
  }
  capsule(poleX - 6, 83, poleX - 10, 83, 2.5, (x, y, k, dn) => setB(x, y, sampleR(wheelR, 0.58 - dn * 0.3, x, y, 0.04)));

  // Curved dual top hanger bar & left bag hook
  capsule(bx, 17, poleX + 12, 17, 2.4, (x, y, k, dn) => setB(x, y, sampleR(silverR, 0.72 - dn * 0.4, x, y, 0.05)));
  capsule(poleX + 12, 17, poleX + 15, 22, 1.9, (x, y, k, dn) => setB(x, y, sampleR(silverR, 0.68 - dn * 0.4, x, y, 0.05)));
  capsule(bx, 17, bx - 3, 23, 1.9, (x, y, k, dn) => setB(x, y, sampleR(silverR, 0.68 - dn * 0.4, x, y, 0.05)));
  capsule(bx - 3, 23, bx, 27, 1.7, (x, y, k, dn) => setB(x, y, sampleR(silverR, 0.64 - dn * 0.4, x, y, 0.05)));

  // IV bag hanger loop tab with cutout
  for (let y = 26; y <= 31; y++) {
    for (let x = bx - 5; x <= bx + 5; x++) {
      if (Math.hypot(x - bx, y - 28.5) < 1.8) continue;
      setB(x, y, sampleR(bagR, 0.70 - ((x - bx) / 5) * 0.25, x, y, 0.05));
    }
  }

  // Translucent rounded IV saline bag (cx=59, y=31..73)
  for (let y = 31; y <= 73; y++) {
    const t = (y - 31) / 42;
    let hw = 18.0;
    if (y < 38) hw = 11 + 7 * Math.sin(((y - 31) / 7) * Math.PI / 2);
    else if (y > 66) hw = 11 + 7 * Math.sin(((73 - y) / 7) * Math.PI / 2);
    for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
      const un = (x - bx) / hw;
      let v = 0.70 - un * 0.16;
      // Heat-sealed crimped bag seam border
      if (Math.abs(un) > 0.84 || y < 34 || y > 70) v = un < 0 ? 0.48 : 0.24;
      else if (un > -0.68 && un < -0.44) v = 0.96;
      setB(x, y, sampleR(bagR, v, x, y, 0.06));
      if (Math.abs(un) < 0.80 && y >= 35 && y <= 69) bagMask[y * size + x] = 1;
    }
  }

  // Lower nozzle port + clear drip chamber (y=74..98)
  for (let y = 74; y <= 79; y++) {
    for (let x = bx - 3; x <= bx + 3; x++) {
      setB(x, y, sampleR(bagR, 0.65 - ((x - bx) / 3) * 0.28, x, y, 0.04));
    }
  }
  for (let y = 80; y <= 98; y++) {
    for (let x = bx - 5; x <= bx + 5; x++) {
      const un = (x - bx) / 5;
      let v = 0.66 - un * 0.22;
      if (un < -0.3 && un > -0.75) v = 0.96;
      if (un > 0.72) v = 0.25;
      setB(x, y, sampleR(bagR, v, x, y, 0.05));
      if (Math.abs(x - bx) <= 3 && y >= 81 && y <= 97) chamberMask[y * size + x] = 1;
    }
  }

  // Curved flexible IV tubing looping gently down and clamping up at pole knob
  const pts = [
    [bx, 99], [bx, 108], [bx + 3, 114], [bx + 10, 117], [bx + 18, 115],
    [bx + 24, 108], [bx + 27, 98], [bx + 28, 88], [poleX - 3, 84]
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    capsule(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.1, (x, y, k, dn) => {
      setB(x, y, sampleR(bagR, 0.68 - dn * 0.42, x, y, 0.04));
    });
  }

  const dynCol = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    dynCol.set(baseCol);

    // Sloshing cyan saline inside IV bag
    for (let y = 38; y <= 69; y++) {
      const row = y * size;
      for (let x = bx - 16; x <= bx + 16; x++) {
        if (!bagMask[row + x]) continue;
        const dx = x - bx;
        const menY = 44 + Math.sin(dx * 0.16 + ph * 2) * 2.2;
        if (y < menY) continue;
        const un = dx / 15;
        let v = 0.56 - un * 0.22 - ((y - menY) / 30) * 0.16;
        if (y - menY < 1.5) v = 0.96;
        else if (un > -0.68 && un < -0.44) v = 0.95;
        dynCol[row + x] = sampleR(liqR, v, x, y, 0.07);
      }
    }
    // Crisp etched scale marks on right face of IV bag (NO numbers!)
    for (let y = 40; y <= 66; y += 5) {
      const len = (y === 40 || y === 55) ? 7 : 4;
      for (let k = 0; k < len; k++) dynCol[y * size + (bx + 12 - k)] = bagR[0];
    }

    // Bottom pool + single falling droplet inside clear drip chamber
    for (let y = 92; y <= 97; y++) {
      for (let x = bx - 3; x <= bx + 3; x++) {
        dynCol[y * size + x] = sampleR(liqR, y === 92 ? 0.94 : 0.62 - (x - bx) * 0.08, x, y, 0.05);
      }
    }
    const dp = (t % 24) / 24;
    const dropY = 82 + dp * dp * 10.5;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const y = Math.round(dropY + dy);
        if (y >= 81 && y <= 92 && Math.hypot(dx, dy * 0.75) <= 1.35) {
          dynCol[y * size + bx + dx] = (dx <= 0 && dy <= 0) ? liqR[9] : liqR[5];
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) { data[i] = dynCol[i]; continue; }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
          data[i] = y > 128 ? outD : (y < 76 && x < 82) ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ivstand_hi;
},
function(){
const blisterpack_hi = (() => {
  // 錠剤シート　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  const foilR = makeRamp(["#4f5a78", "#7d8bab", "#aebcd4", "#d6e0f0", "#f2f6fc", "#ffffff"], 12);
  const domeR = makeRamp(["#4f72a6", "#8ab4e0", "#c2e0f8", "#e8f6ff", "#ffffff"], 10);
  const pillR = makeRamp(["#8fa0c2", "#bcc9e0", "#dce4f2", "#f5f8fd", "#ffffff"], 10);
  const cavR  = makeRamp(["#262b42", "#454d6e", "#6b7699"], 6);
  const outD = hex("#18162c"), outM = hex("#3b4466"), outL = hex("#6c7ca0");

  const x0 = 33, x1 = 131, y0 = 15, y1 = 149;
  const cols = [59, 105];
  const rows = [39, 82, 125];
  const pillRVal = 15.5;

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = 1;
    col[y * size + x] = c;
  }

  function drawPill(px, py, lift) {
    const outer = pillRVal + 3.6;
    for (let dy = -Math.ceil(outer); dy <= Math.ceil(outer); dy++) {
      for (let dx = -Math.ceil(outer); dx <= Math.ceil(outer); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > outer) continue;
        const x = px + dx, y = Math.round(py + dy - lift);
        if (d > pillRVal + 0.8) {
          // Clear cyan blister flange ring
          const v = 0.56 - (dx + dy) / (outer * 2.2);
          setP(x, y, sampleR(domeR, v, x, y, 0.06));
        } else {
          const nx = dx / pillRVal, ny = dy / pillRVal;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let v = 0.58 + nz * 0.34 - (nx * 0.25 + ny * 0.28);
          if (d > pillRVal - 2.2 && (nx > 0.2 || ny > 0.2)) v -= 0.32;
          // Crisp bisect score groove across white round tablet
          if (Math.abs(dy) <= 0.75 && Math.abs(dx) < pillRVal - 3.0) v = dy < 0 ? 0.26 : 0.86;
          // Specular clear blister dome crescent reflection
          const ang = Math.atan2(dy, dx);
          if (d > pillRVal * 0.50 && d < pillRVal * 0.80 && ang > -2.75 && ang < -1.45) {
            setP(x, y, sampleR(domeR, d > pillRVal * 0.58 && d < pillRVal * 0.72 ? 0.98 : 0.76, x, y, 0.08));
          } else {
            setP(x, y, sampleR(pillR, v, x, y, 0.05));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shinePos = -40 + ((t * 5.2) % 240);
    const pop = pulse(t, 8, 16, 26, 36);
    const lift = pop * 11;

    occ.fill(0);

    // Silver brushed-aluminum sheet with embossed knurled border & perforation
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + 8 ? x0 + 8 : x > x1 - 8 ? x1 - 8 : x;
        const cy = y < y0 + 8 ? y0 + 8 : y > y1 - 8 ? y1 - 8 : y;
        if (Math.hypot(x - cx, y - cy) > 8.2) continue;

        const dEdge = Math.min(x - x0, x1 - x, y - y0, y1 - y);
        let v = 0.64 - ((x - x0) / 98) * 0.16 - ((y - y0) / 134) * 0.14;
        // Diamond-knurled heat-seal perimeter texture
        if (dEdge < 9) {
          v += (((x + y) & 3) === 0 || ((x - y) & 3) === 0) ? -0.14 : 0.06;
          if (x >= x1 - 2 || y >= y1 - 2) v = 0.22;
          else if (x <= x0 + 2 || y <= y0 + 2) v = 0.88;
        }
        // Horizontal tear perforation score line across middle
        if (Math.abs(y - 82) <= 1 && dEdge > 4 && (x % 7) < 4) v = 0.18;

        // Wide diagonal glossy sheen gliding across foil
        const sd = (x + y * 0.68) - shinePos;
        if (Math.abs(sd) < 6) v = 0.99;
        else if (Math.abs(sd) < 13) v = Math.max(v, 0.82);

        setP(x, y, sampleR(foilR, v, x, y, 0.06));
      }
    }

    // Draw 6 round white tablets inside clear blister domes
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const px = cols[c], py = rows[r];
        if (r === 0 && c === 1 && lift > 0.5) {
          // Dark torn cavity beneath pushed-out top-right tablet
          for (let dy = -Math.ceil(pillRVal + 2); dy <= Math.ceil(pillRVal + 2); dy++) {
            for (let dx = -Math.ceil(pillRVal + 2); dx <= Math.ceil(pillRVal + 2); dx++) {
              const d = Math.hypot(dx, dy);
              if (d > pillRVal + 1.5) continue;
              const v = d > pillRVal - 2.0 ? 0.15 : 0.65 - (dy / pillRVal) * 0.25;
              setP(px + dx, py + dy, sampleR(cavR, v, px + dx, py + dy, 0.06));
            }
          }
          drawPill(px, py, lift);
        } else {
          // Subtle soft shadow rim on foil beneath dome
          for (let dy = -16; dy <= 19; dy++) {
            for (let dx = -16; dx <= 19; dx++) {
              const d = Math.hypot(dx - 2, dy - 3);
              if (d > pillRVal + 1.5 && d < pillRVal + 3.6) {
                col[(py + dy) * size + (px + dx)] = lerpC(col[(py + dy) * size + (px + dx)], foilR[2], 0.45);
              }
            }
          }
          drawPill(px, py, 0);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 132 || x > 126 ? outD : y < 28 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blisterpack_hi;
},
function(){
const ecgmonitor_hi = (() => {
  // 心電図モニター　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const caseR  = makeRamp(["#6e7e9e", "#9fb0cc", "#cdd9ea", "#eaf0f9", "#ffffff"], 12);
  const btnR   = makeRamp(["#2f3752", "#515f85", "#7f90b5", "#bac9e0"], 8);
  const scrBg  = hex("#0d1a38"), scrGrid = hex("#18305a"), scrSheen = hex("#1c3766");
  const ecgR   = makeRamp(["#105936", "#1aa65a", "#38e382", "#a2ffbd", "#f0fff4"], 10);
  const heartR = makeRamp(["#8c1226", "#de2840", "#ff5e70", "#ffc4c8"], 8);
  const outD = hex("#161529"), outM = hex("#3e4868"), outL = hex("#7e8dab");

  const sx0 = 26, sy0 = 37, sx1 = 138, sy1 = 104;
  const span = sx1 - sx0 + 1;

  // Precompute static monitor housing, feet, recessed display screen, grid & buttons
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) {
    baseOcc[y * size + x] = 1;
    baseCol[y * size + x] = c;
  }
  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx, y - cy) > r) continue;
        fn(x, y);
      }
    }
  }

  // Main white rounded clinical housing
  roundBox(14, 24, 150, 130, 10, (x, y) => {
    const yn = (y - 24) / 106;
    const xn = (x - 82) / 68;
    let v = 0.78 - yn * 0.28 - xn * 0.12;
    if (y <= 30 || x <= 20) v = 0.96 - Math.max(0, xn) * 0.12;
    if (y >= 123 || x >= 144) v = 0.26;
    setB(x, y, sampleR(caseR, v, x, y, 0.05));
  });
  // Sturdy angled rubberized feet
  for (const [fx0, fx1] of [[30, 49], [115, 134]]) {
    roundBox(fx0, 130, fx1, 138, 2, (x, y) => {
      setB(x, y, sampleR(btnR, 0.45 - ((y - 130) / 8) * 0.30, x, y, 0.04));
    });
  }
  // Recessed dark bezel surrounding deep navy glass screen
  roundBox(sx0 - 4, sy0 - 4, sx1 + 4, sy1 + 4, 5, (x, y) => {
    const isTop = y < sy0 || x < sx0;
    setB(x, y, sampleR(caseR, isTop ? 0.18 : 0.74, x, y, 0.04));
  });
  for (let y = sy0; y <= sy1; y++) {
    for (let x = sx0; x <= sx1; x++) {
      let c = scrBg;
      const gX = (x - sx0) % 14 === 0;
      const gY = (y - sy0) % 14 === 0;
      if ((gX && (y & 1) === 0) || (gY && (x & 1) === 0)) c = scrGrid;
      const sd = (x - y * 0.8) - 4;
      if ((sd > 0 && sd < 18) || (sd > 24 && sd < 30)) c = lerpC(c, scrSheen, 0.55);
      setB(x, y, c);
    }
  }
  // Bottom panel indicator LED, 3 tactile push buttons, rotary dial
  roundBox(30, 113, 41, 119, 2, (x, y) => setB(x, y, sampleR(ecgR, 0.65 - (y - 113) * 0.06, x, y, 0.04)));
  for (const bx of [58, 76, 94]) {
    roundBox(bx, 112, bx + 11, 120, 2, (x, y) => {
      setB(x, y, sampleR(btnR, y <= 113 ? 0.86 : y >= 119 ? 0.18 : 0.50 - (x - bx) * 0.02, x, y, 0.04));
    });
  }
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.2) continue;
      setB(125 + dx, 116 + dy, sampleR(d > 5.2 ? caseR : btnR, 0.64 - (dx + dy) * 0.08, 125 + dx, 116 + dy, 0.05));
    }
  }

  function ecgY(u) {
    if (u > 0.14 && u < 0.24) return -7.5 * Math.sin(((u - 0.14) / 0.10) * Math.PI);
    if (u >= 0.34 && u < 0.38) return 9 * ((u - 0.34) / 0.04);
    if (u >= 0.38 && u < 0.43) return 9 - 52 * ((u - 0.38) / 0.05);
    if (u >= 0.43 && u < 0.48) return -43 + 58 * ((u - 0.43) / 0.05);
    if (u >= 0.48 && u < 0.53) return 15 - 15 * ((u - 0.48) / 0.05);
    if (u >= 0.64 && u < 0.78) return -11 * Math.sin(((u - 0.64) / 0.14) * Math.PI);
    return 0;
  }

  // Precompute waveform Y samples
  const waveY = new Int16Array(span);
  for (let i = 0; i < span; i++) {
    waveY[i] = clamp(Math.round(80 + ecgY(i / span)), sy0 + 4, sy1 - 4);
  }

  const dynCol = new Uint32Array(size * size);
  function drawHeart(hcx, hcy, sc) {
    const rad = Math.ceil(sc * 1.4);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const px = dx / sc, py = -dy / sc;
        const eq = (px * px + py * py - 0.65);
        if (eq * eq * eq - px * px * py * py * py > 0) continue;
        const v = clamp(0.68 - (dx / sc) * 0.22 - (dy / sc) * 0.22, 0.05, 1.0);
        const x = hcx + dx, y = hcy + dy;
        dynCol[y * size + x] = sampleR(heartR, v, x, y, 0.06);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    dynCol.set(baseCol);

    const headIdx = (Math.floor((t / N) * span) + 50) % span;
    let prevY = waveY[0];
    for (let i = 0; i < span; i++) {
      const py = waveY[i];
      const dist = (headIdx - i + span) % span;
      if (dist > 84) { prevY = py; continue; }
      const x = sx0 + i;
      const yMin = i === 0 ? py : Math.min(py, prevY);
      const yMax = i === 0 ? py : Math.max(py, prevY);
      const fade = dist <= 3 ? 1.0 : dist <= 18 ? 0.84 : dist <= 46 ? 0.62 : 0.34;
      for (let y = yMin; y <= yMax; y++) {
        // Soft phosphor glow aura (opaque RGB blend)
        for (let g = -2; g <= 2; g++) {
          const gy = y + g;
          if (gy < sy0 || gy > sy1) continue;
          const idx = gy * size + x;
          if (g === 0) dynCol[idx] = ecgR[clamp(Math.round(fade * 9), 0, 9)];
          else if (Math.abs(g) === 1) dynCol[idx] = lerpC(dynCol[idx], ecgR[clamp(Math.round(fade * 7), 0, 9)], 0.78);
          else if (dist <= 20) dynCol[idx] = lerpC(dynCol[idx], ecgR[3], 0.48);
        }
      }
      if (dist <= 2) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const gx = x + dx, gy = py + dy;
            if (gx >= sx0 && gx <= sx1 && gy >= sy0 && gy <= sy1 && Math.hypot(dx, dy) <= 2.3) {
              dynCol[gy * size + gx] = ecgR[Math.hypot(dx, dy) < 1.2 ? 9 : 7];
            }
          }
        }
      }
      prevY = py;
    }

    // Small red heart pulsing in top-right screen corner when R-spike passes
    const beat = (headIdx >= 40 && headIdx <= 66) ? 1.0 : 0.0;
    drawHeart(121, 53, beat ? 9.5 : 7.0);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (baseOcc[i]) { data[i] = dynCol[i]; continue; }
        if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
          data[i] = y > 118 || x > 142 ? outD : y < 32 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ecgmonitor_hi;
},
function(){
const medicinebottle_hi = (() => {
  // 薬瓶　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const amberR = makeRamp(["#3e1808", "#75300c", "#b85514", "#e68522", "#ffbe48", "#ffea9c", "#ffffff"], 14);
  const capR   = makeRamp(["#7a89a8", "#a9b7d2", "#d4deef", "#f0f5fc", "#ffffff"], 10);
  const lblR   = makeRamp(["#9aa8c4", "#cad5e8", "#e8eef7", "#fcfdff", "#ffffff"], 10);
  const outD = hex("#1f1215"), outM = hex("#5c2e1c"), outL = hex("#996548");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.085 * Math.cos(ph);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 82, cy = 84;
    const specShift = Math.sin(ph) * 8.0;
    const innerShift = -Math.sin(ph) * 7.5;

    occ.fill(0);
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - cy;
      const row = sy * size;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > 48 || ly < -68 || ly > 66) continue;

        let c = 0;

        // Ridged white child-safety screw cap (ly: -66..-43)
        if (ly >= -66 && ly <= -43 && Math.abs(lx) <= 25.5) {
          const un = lx / 25.5;
          const ridge = Math.sin(lx * 1.15) * 0.14;
          let v = 0.72 - un * 0.28 + ridge;
          if (ly < -62.5) v = 0.90 - Math.max(0, un) * 0.24; // top bevel
          else if (ly > -46.0) v = 0.36 - un * 0.22; // lower skirt crease
          if (Math.abs(ly + 45.2) < 1.2) v = 0.18;
          c = sampleR(capR, v, sx, sy, 0.06);
        }
        // Short amber glass neck (ly: -43..-30)
        else if (ly > -43 && ly <= -30 && Math.abs(lx) <= 19.0) {
          const un = lx / 19.0;
          let v = 0.56 - un * 0.26;
          if (ly < -39.5) v = 0.16; // shadow cast by cap
          else if (un > -0.68 && un < -0.34) v = 0.94;
          c = sampleR(amberR, v, sx, sy, 0.06);
        }
        // Thick rounded amber prescription bottle body (ly: -30..61)
        else if (ly > -30 && ly <= 61) {
          let hw = 43.0;
          if (ly < -2.0) {
            const u = (ly + 30.0) / 28.0;
            hw = 19.0 + 24.0 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
          } else if (ly > 47.0) {
            const u = (ly - 47.0) / 14.0;
            hw = 43.0 - 9.5 * u * u;
          }
          if (Math.abs(lx) <= hw) {
            const un = lx / hw;
            let v = 0.54 - un * 0.28 - (ly > 44 ? (ly - 44) * 0.016 : 0);
            if (un < -0.62) v = 0.72 + (un + 0.62) * 0.25;
            if (un > 0.74) v = 0.18;

            // Swaying rounded dark internal liquid/contents shadow near base
            const sDist = Math.hypot(lx - innerShift, ly - 38.0);
            if (sDist < 22.0 && ly > 27.0) v *= 0.42;
            else if (Math.hypot(lx - innerShift + 5, ly - 39.0) < 10.0) v *= 0.28;

            // Thick glowing glass heel rim at very bottom
            if (ly > 54.5 && ly < 58.5 && un > -0.7 && un < 0.4) v = Math.max(v, 0.72);

            // Clean blank wraparound paper label (NO text, NO graphics!)
            if (ly >= -3.0 && ly <= 31.0 && Math.abs(lx) <= hw - 3.0) {
              const lun = lx / (hw - 3.0);
              let lv = 0.80 - lun * 0.30;
              if (ly < -1.0) lv -= 0.18;
              else if (ly > 29.0) lv -= 0.22;
              if (Math.abs(lun) > 0.88) lv -= 0.16;
              c = sampleR(lblR, lv, sx, sy, 0.05);
            } else {
              // Glossy sliding white reflection streaks on amber glass shoulder & base
              const sp1 = Math.abs(lx + 18.0 - specShift);
              if (ly >= -26 && ly <= -4 && sp1 < 6.0) v = sp1 < 2.8 ? 1.0 : Math.max(v, 0.82);
              const sp2 = Math.abs(lx + 20.0 - specShift * 0.6);
              if (ly >= 34 && ly <= 51 && sp2 < 4.5) v = sp2 < 2.2 ? 0.96 : Math.max(v, 0.78);
              // Secondary curved crisp rim glint right side
              if (un > 0.66 && un < 0.78 && ly > -22 && ly < 42) v = Math.max(v, 0.56);
              c = sampleR(amberR, v, sx, sy, 0.06);
            }

            // Soft reflection stripe gliding across left side of paper label
            if (ly >= -1 && ly <= 29 && Math.abs(lx + 24.0 - specShift * 0.35) < 3.0 && Math.abs(lx) <= hw - 4.0) {
              c = lblR[9];
            }
          }
        }

        if (c) {
          occ[row + sx] = 1;
          col[row + sx] = c;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 105 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinebottle_hi;
}
]);
