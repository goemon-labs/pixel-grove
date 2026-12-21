window.pixelBatch("2251-mono",[
function(){
const auraflare_mono = (() => {
  // 闘気オーラ　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0=empty, 1..9=heat level (1=dark outer flame .. 9=white-hot core), 20=forced black ink, 21=forced white spark
  const heatBuf = new Float32Array(S * S);
  const solid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function drawTongue(baseX, baseY, height, baseW, sway, phase, tierBias) {
    const hInt = Math.ceil(height);
    for (let j = 0; j <= hInt; j++) {
      const v = j / Math.max(1, height);
      const y = Math.round(baseY - j);
      if (y < 6 || y >= S - 6) continue;
      const wave = Math.sin(v * 5.2 - phase * 2) * sway * Math.pow(v, 0.85)
        + Math.sin(v * 9.0 - phase * 3 + baseX * 0.05) * sway * 0.25 * v;
      const taper = Math.pow(Math.max(0, 1 - v), 0.72) * (0.85 + 0.15 * Math.sin(v * 8.0 - phase * 2));
      const halfW = baseW * taper;
      if (halfW < 0.8) continue;
      const cx = baseX + wave;
      const xStart = Math.max(6, Math.ceil(cx - halfW));
      const xEnd = Math.min(S - 7, Math.floor(cx + halfW));
      const row = y * S;
      for (let x = xStart; x <= xEnd; x++) {
        const dNorm = Math.abs(x - cx) / Math.max(1, halfW);
        // Subtle vertical engraving flicker bands inside the tongue
        const rib = Math.sin((x - cx) * 0.85 - v * 3.5) * 0.04;
        const h = (1 - dNorm * 0.88) * (1 - v * 0.66) + tierBias + rib;
        const idx = row + x;
        if (solid[idx] === 0 || h > heatBuf[idx]) {
          solid[idx] = 1;
          heatBuf[idx] = h;
        }
      }
    }
  }

  function drawBaseWave(cx, baseY, rx, ry, phase) {
    for (let dy = -ry; dy <= ry; dy++) {
      const y = Math.round(baseY + dy);
      if (y < 6 || y >= S - 6) continue;
      const ny = dy / ry;
      const row = y * S;
      for (let dx = -rx; dx <= rx; dx++) {
        const nx = dx / rx;
        const ripple = Math.sin(nx * 5.0 + phase * 2) * 0.14;
        const d = Math.hypot(nx, ny - ripple);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx);
        if (x < 6 || x >= S - 6) continue;
        const h = 1 - d * 0.90 + (ny > 0 ? 0.08 : -0.04);
        const idx = row + x;
        if (solid[idx] === 0 || h > heatBuf[idx]) {
          solid[idx] = 1;
          heatBuf[idx] = h;
        }
      }
    }
  }

  function drawSpark(cx, cy, r, tailLen) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ri = Math.ceil(r + 2);
    for (let dy = -ri; dy <= ri + tailLen; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const d = Math.abs(dx) + Math.abs(dy * (dy > 0 ? 0.65 : 1.0));
        const idx = py * S + px;
        if (d <= r) {
          solid[idx] = 3; // forced white
        } else if (d <= r + 1.8 && solid[idx] !== 3) {
          solid[idx] = 2; // forced black halo
        }
      }
    }
  }

  const sparks = [
    { ox: -36, sp: 1, off: 0.08, h: 82, sway: -7.5, r: 3.4 },
    { ox: -18, sp: 2, off: 0.32, h: 94, sway: 4.5, r: 3.0 },
    { ox: 22,  sp: 1, off: 0.55, h: 86, sway: 7.0, r: 3.3 },
    { ox: 41,  sp: 2, off: 0.18, h: 78, sway: -5.5, r: 2.8 },
    { ox: -45, sp: 1, off: 0.72, h: 64, sway: -6.0, r: 2.6 },
    { ox: 5,   sp: 2, off: 0.84, h: 98, sway: 5.0, r: 2.9 },
    { ox: 32,  sp: 1, off: 0.42, h: 90, sway: -4.2, r: 2.7 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    solid.fill(0);
    heatBuf.fill(0);
    out.fill(0);

    const cx = 77.5;
    const baseY = 128;

    // Back outer roaring tongues
    drawTongue(cx - 30, baseY - 4, 60 + Math.sin(phase * 2 + 0.8) * 11, 17.5, -12, phase + 0.5, -0.06);
    drawTongue(cx + 30, baseY - 4, 58 + Math.cos(phase * 2 + 0.3) * 11, 17.5, 12, phase + 1.4, -0.06);
    drawTongue(cx - 44, baseY - 12, 37 + Math.sin(phase * 3 + 1.2) * 8, 11.5, -9, phase + 2.0, -0.11);
    drawTongue(cx + 44, baseY - 12, 39 + Math.cos(phase * 3 + 0.9) * 8, 11.5, 9, phase + 2.8, -0.11);

    // Mid blazing tongues
    drawTongue(cx - 17, baseY - 2, 82 + Math.sin(phase * 2 + 1.5) * 10, 21.5, -8.5, phase + 0.9, 0.08);
    drawTongue(cx + 17, baseY - 2, 80 + Math.cos(phase * 2 + 1.0) * 10, 21.5, 8.5, phase + 1.9, 0.08);

    // Central soaring spear of ki
    drawTongue(cx, baseY + 2, 102 + Math.sin(phase * 2) * 8, 26.5, 6.5, phase, 0.22);

    // Base wave
    drawBaseWave(cx, baseY - 2, 48, 11, phase);

    // Inner bright core tongues
    drawTongue(cx - 7, baseY + 2, 50 + Math.cos(phase * 3) * 7, 14.5, 4.0, phase + 0.6, 0.31);
    drawTongue(cx + 7, baseY + 2, 46 + Math.sin(phase * 3) * 7, 13.5, -4.0, phase + 2.3, 0.31);

    // Convert heat field to crisp 1bit woodcut layers with internal contour lines
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      const by = y & 3;
      for (let x = 5; x < S - 5; x++) {
        const idx = row + x;
        if (solid[idx] !== 1) continue;
        const h = heatBuf[idx];
        const thr = bayer[by][x & 3];
        if (h > 0.67) {
          out[idx] = 1; // pure dazzling white core
        } else if (h > 0.635) {
          // crisp engraved separation dash along bright core boundary
          out[idx] = ((x + y) & 3) === 0 ? 2 : 1;
        } else if (h > 0.48) {
          const d = clamp((0.635 - h) / 0.155, 0, 1) * 4.2;
          out[idx] = thr < d ? 2 : 1;
        } else if (h > 0.445) {
          // woodcut contour groove separating bright flame from mid aura
          out[idx] = ((x + y * 2) % 3 === 0) ? 1 : 2;
        } else if (h > 0.27) {
          const d = 5.0 + clamp((0.445 - h) / 0.175, 0, 1) * 4.8;
          out[idx] = thr < d ? 2 : 1;
        } else if (h > 0.12) {
          const d = 10.2 + clamp((0.27 - h) / 0.15, 0, 1) * 3.6;
          out[idx] = thr < d ? 2 : 1;
        } else {
          out[idx] = thr < 14.0 ? 2 : 1;
        }
      }
    }

    // Crisp 2.5px hand-inked black outline around flame silhouette
    const copy = new Uint8Array(out);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const idx = row + x;
        if (copy[idx] !== 0) continue;
        let hit = false;
        if (copy[idx - 1] || copy[idx + 1] || copy[idx - S] || copy[idx + S]) hit = true;
        else if (copy[idx - 2] || copy[idx + 2] || copy[idx - S * 2] || copy[idx + S * 2]) hit = true;
        else if (copy[idx - S - 1] || copy[idx - S + 1] || copy[idx + S - 1] || copy[idx + S + 1]) hit = true;
        else if (copy[idx - S * 2 - 1] || copy[idx - S * 2 + 1] || copy[idx + S * 2 - 1] || copy[idx + S * 2 + 1] ||
                 copy[idx - S - 2] || copy[idx - S + 2] || copy[idx + S - 2] || copy[idx + S + 2]) hit = true;
        if (hit) out[idx] = 2;
      }
    }

    // Add rising engraved sparks on top (resetting solid marker)
    solid.fill(0);
    for (const sk of sparks) {
      const u = ((t / N) * sk.sp + sk.off) % 1;
      const sy = baseY - 24 - u * sk.h;
      const sx = cx + sk.ox + Math.sin(u * TAU + sk.off * 9) * sk.sway;
      if (sy < 14 || sy > S - 12) continue;
      const r = u < 0.45 ? sk.r : (u < 0.8 ? sk.r * 0.72 : sk.r * 0.5);
      drawSpark(sx, sy, r, u < 0.6 ? 2 : 0);
    }
    for (let i = 0; i < S * S; i++) {
      if (solid[i] === 3) out[i] = 1;
      else if (solid[i] === 2) out[i] = 2;
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return auraflare_mono;
},
function(){
const manacharge_mono = (() => {
  // 魔力充填　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0=empty, 1=white, 2=black
  const buf = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function setInk(bufArr, x, y, v) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    bufArr[iy * S + ix] = v;
  }

  function applyRibbon(phase, armOffset, frontHalf) {
    const cx = 77.5;
    const steps = 190;
    layer.fill(0);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = 123 - u * 54;
      const rx = 44.0 * Math.pow(1 - u, 0.72) + 5.5;
      const ry = 11.5 * (1 - u * 0.5);
      const ang = armOffset + u * Math.PI * 3.1 - phase * 2;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = y + z * ry * 0.55;
      const thick = (frontHalf ? 5.2 : 3.8) * (0.46 + 0.54 * Math.sin(u * Math.PI));
      const ri = Math.ceil(thick + 2.2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 2.0) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) continue;
          const idx = iy * S + ix;
          if (d > thick) {
            if (layer[idx] === 0) layer[idx] = 2; // crisp black edge
          } else {
            const dn = d / Math.max(0.8, thick);
            const lit = -(dy / Math.max(0.8, thick)) * 0.5 + (frontHalf ? 0.35 : -0.35);
            let dens;
            if (frontHalf) {
              if (dn < 0.36 && u > 0.25) dens = 0;
              else if (lit > 0.25) dens = 2.0;
              else dens = 5.5 + dn * 4.5;
            } else {
              if (dn < 0.28) dens = 6.5;
              else dens = 11.2 + dn * 3.2;
            }
            const col = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
            if (col === 1 || layer[idx] !== 1) layer[idx] = col;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) buf[i] = layer[i];
    }
  }

  function drawDiamond(cx, cy, rad, bright) {
    const r = Math.max(3, Math.round(rad));
    const o = r + 2;
    for (let dy = -o; dy <= o; dy++) {
      for (let dx = -o; dx <= o; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > o) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) continue;
        if (man > r) {
          buf[iy * S + ix] = 2;
        } else if (man <= r - 2 || (bright && dx <= 0 && dy <= 0)) {
          buf[iy * S + ix] = 1;
        } else {
          const dens = (dx + dy > 0) ? 9.0 : 3.0;
          buf[iy * S + ix] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawSpike(cx, cy, sx, sy, len, baseW) {
    const steps = Math.ceil(len);
    for (let k = 0; k <= steps; k++) {
      const u = k / Math.max(1, steps);
      const w = baseW * Math.pow(1 - u, 1.35);
      const wi = Math.ceil(w + 2.0);
      for (let o = -wi; o <= wi; o++) {
        const px = Math.round(cx + sx * k - sy * o);
        const py = Math.round(cy + sy * k + sx * o);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        const ad = Math.abs(o);
        if (ad <= w) {
          buf[py * S + px] = (ad < w * 0.58 || u < 0.55) ? 1 : (bayer[py & 3][px & 3] < 6 ? 2 : 1);
        } else if (ad <= w + 2.0 && buf[py * S + px] === 0) {
          buf[py * S + px] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const cx = 77.5;
    const coreY = 66.5;
    const wave = 0.5 + 0.5 * Math.cos(phase - 0.25);
    const flash = Math.pow(Math.max(0, Math.sin(phase * 0.5 + 0.55)), 10);
    const coreR = 18.0 + wave * 6.8 + flash * 4.8;

    // 1. Back spiral ribbons
    applyRibbon(phase, 0, false);
    applyRibbon(phase, Math.PI, false);

    // 2. Cardinal flare spikes behind/around core
    const spLen = 8 + wave * 9 + flash * 10;
    const spBase = 4.6 + flash * 2.0;
    const rStart = coreR * 0.78;
    drawSpike(cx + rStart, coreY, 1, 0, spLen, spBase);
    drawSpike(cx - rStart, coreY, -1, 0, spLen, spBase);
    drawSpike(cx, coreY - rStart, 0, -1, spLen, spBase);
    drawSpike(cx, coreY + rStart, 0, 1, spLen, spBase);

    // 3. Central engraved mana core orb
    const ro = Math.ceil(coreR + 2.8);
    for (let dy = -ro; dy <= ro; dy++) {
      for (let dx = -ro; dx <= ro; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR + 2.4) continue;
        const ix = Math.round(cx + dx), iy = Math.round(coreY + dy);
        if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) continue;
        const idx = iy * S + ix;
        if (d > coreR) {
          buf[idx] = 2; // crisp 2.4px ink ring
          continue;
        }
        const n = d / coreR;
        const lit = -(dx * 0.45 + dy * 0.55) / coreR;
        if (flash > 0.45) {
          if (n < 0.78) buf[idx] = 1;
          else buf[idx] = bayer[iy & 3][ix & 3] < (n - 0.78) * 32 ? 2 : 1;
        } else {
          if (n < 0.36 + wave * 0.08) {
            buf[idx] = 1; // dazzling white core
          } else if (n < 0.56) {
            buf[idx] = bayer[iy & 3][ix & 3] < (lit > 0.2 ? 0 : 2.2) ? 2 : 1;
          } else if (n < 0.76) {
            const dens = lit > 0.15 ? 2.5 : (5.5 - lit * 4.5);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          } else if (n < 0.90) {
            const dens = lit > 0.2 ? 1.5 : (8.5 - lit * 5.2);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          } else {
            // subtle bright rim light reflection near edge except bottom-right shadow
            buf[idx] = lit > -0.15 ? (bayer[iy & 3][ix & 3] < 4 ? 2 : 1) : (bayer[iy & 3][ix & 3] < 12.5 ? 2 : 1);
          }
        }
      }
    }

    // 4. Front spiral ribbons crossing in front of orb
    applyRibbon(phase, 0, true);
    applyRibbon(phase, Math.PI, true);

    // 5. Small diamond mana motes spiraling inward & upward
    for (let i = 0; i < 8; i++) {
      const u = (t / N + i / 8) % 1;
      const y = 125 - u * 66;
      const rOrbit = 44.0 * Math.pow(1 - u, 0.65) + 8.0;
      const ang = i * 2.1 + u * TAU * 1.4 - phase;
      const x = cx + Math.cos(ang) * rOrbit;
      const yy = y + Math.sin(ang) * 7.5 * (1 - u * 0.5);
      const sz = u > 0.85 ? 3.2 : (i % 2 === 0 ? 6.0 : 4.8);
      drawDiamond(x, yy, sz, u > 0.45);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manacharge_mono;
},
function(){
const buffup_mono = (() => {
  // 強化の光輪　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf, bright) {
    layer.fill(0);
    const steps = 280;
    const ro = Math.ceil(thick + 2.4);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      for (let dy = -ro; dy <= ro; dy++) {
        for (let dx = -ro; dx <= ro; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 2.0) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > thick) {
            if (layer[idx] === 0) layer[idx] = 2;
          } else {
            let dens;
            if (dy < -thick * 0.25) dens = bright ? 0 : 1.5;
            else if (dy > thick * 0.35) dens = frontHalf ? 7.2 : 10.5;
            else dens = bright && frontHalf ? 1.8 : 4.2;
            const col = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
            if (col === 1 || layer[idx] !== 1) layer[idx] = col;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) buf[i] = layer[i];
    }
  }

  function drawStreak(cx, yBottom, len, w, shift) {
    const hInt = Math.ceil(len);
    for (let j = 0; j <= hInt; j++) {
      const u = j / Math.max(1, len);
      const y = Math.round(yBottom - j);
      if (y < 10 || y >= S - 10) continue;
      const env = Math.sin(u * Math.PI);
      const hw = w * env;
      if (hw < 0.7) continue;
      const xi = Math.round(cx);
      const outer = Math.ceil(hw + 2.0);
      const row = y * S;
      for (let dx = -outer; dx <= outer; dx++) {
        const px = xi + dx;
        if (px < 5 || px >= S - 5) continue;
        const ad = Math.abs(dx);
        const idx = row + px;
        if (ad <= hw) {
          const dn = ad / Math.max(0.8, hw);
          let col;
          if (dn < 0.48 && u > 0.18 && u < 0.88) col = 1; // crisp luminous core
          else if (shift > 0.5 && dn < 0.78) col = 1;
          else col = bayer[y & 3][px & 3] < (dn * 5.2 + 1.2) ? 2 : 1;
          buf[idx] = col;
        } else if (ad <= hw + 1.8 && buf[idx] === 0) {
          buf[idx] = 2;
        }
      }
    }
  }

  function drawMote(cx, cy, size) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const ri = size + 2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const d = Math.abs(dx) * 1.15 + Math.abs(dy * (dy > 0 ? 0.78 : 1.0));
        if (d <= size) buf[py * S + px] = 1;
        else if (d <= size + 1.8) buf[py * S + px] = 2;
      }
    }
  }

  const streaks = [
    { x: 42, off: 0.12, len: 64, w: 3.4 },
    { x: 60, off: 0.48, len: 78, w: 4.6 },
    { x: 78, off: 0.25, len: 96, w: 5.6 },
    { x: 96, off: 0.72, len: 74, w: 4.4 },
    { x: 114, off: 0.35, len: 60, w: 3.4 },
  ];

  const motes = [
    { ox: -48, off: 0.05 }, { ox: -30, off: 0.52 },
    { ox: -9,  off: 0.28 }, { ox: 14,  off: 0.78 },
    { ox: 34,  off: 0.16 }, { ox: 50,  off: 0.62 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0);
    const cx = 77.5;

    const ringStates = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 126 - u * 90;
      const rx = 42.0 + Math.sin(u * Math.PI) * 12.0;
      const ry = 12.5 + u * 2.4;
      const thick = u > 0.86 ? 2.4 : (u < 0.12 ? 2.8 : 4.0);
      const bright = u > 0.3 && u < 0.78;
      ringStates.push({ y, rx, ry, thick, bright });
    }

    // 1. Back halves of the 3 rising golden halos
    for (const r of ringStates) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false, r.bright);

    // 2. Vertical upward streaks
    for (const st of streaks) {
      const u = (t / N + st.off) % 1;
      const yBot = 136 - u * 31;
      const shift = Math.sin(u * Math.PI);
      drawStreak(st.x, yBot, st.len * (0.76 + 0.24 * shift), st.w, shift);
    }

    // 3. Front halves of the 3 rising halos
    for (const r of ringStates) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true, r.bright);

    // 4. Upward-popping light motes
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const mx = cx + m.ox;
      const my = 122 - u * 96;
      const sz = u > 0.86 ? 2 : (u > 0.2 && u < 0.72 ? 4 : 3);
      drawMote(mx, my, sz);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return buffup_mono;
},
function(){
const debuffdown_mono = (() => {
  // 弱体の暗雲　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    layer.fill(0);
    const steps = 260;
    const ro = Math.ceil(thick + 2.6);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      for (let dy = -ro; dy <= ro; dy++) {
        for (let dx = -ro; dx <= ro; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 2.2) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > thick) {
            if (layer[idx] === 0) layer[idx] = 2;
          } else {
            // Heavy gloomy dark rings with subtle pale top rim bevel
            let dens;
            if (dy < -thick * 0.35) dens = frontHalf ? 2.0 : 3.8;
            else if (dy > thick * 0.30) dens = 12.2;
            else dens = frontHalf ? 7.6 : 9.8;
            const col = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
            if (col === 2 || layer[idx] === 0) layer[idx] = col;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) buf[i] = layer[i];
    }
  }

  function drawCloudWisp(cx, cy, rx, ry) {
    const mx = Math.ceil(rx + 2.5);
    const my = Math.ceil(ry + 2.5);
    for (let dy = -my; dy <= my; dy++) {
      for (let dx = -mx; dx <= mx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.18) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        if (d > 1.0) {
          if (buf[idx] === 0) buf[idx] = 2;
        } else {
          // Cross-hatched gloom underside with readable misty upper crest
          let dens = 7.8 + (dy / ry) * 3.4 + (dx / rx) * 0.9;
          if (dy < -ry * 0.32 && dx < rx * 0.32) dens = 3.2;
          else if (dy > ry * 0.48 && ((ix + iy) & 3) === 0) dens = 13.2;
          buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawHeavyMote(cx, cy, sz) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const w = sz === 3 ? 4 : 3;
    const hTop = sz === 3 ? 7 : 5;
    const hBot = sz === 3 ? 6 : 4;
    for (let dy = -hTop - 2; dy <= hBot + 2; dy++) {
      for (let dx = -w - 2; dx <= w + 2; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        const u = dy < 0 ? 1 + dy / hTop : 1 - dy / hBot;
        const hw = w * Math.max(0, dy < 0 ? Math.pow(u, 1.1) : Math.pow(u, 0.72));
        const ad = Math.abs(dx);
        if (ad <= hw && dy >= -hTop && dy <= hBot) {
          const dens = dy < 0 ? 3.2 : 9.8;
          buf[py * S + px] = (dy === -Math.round(hTop * 0.4) && dx === 0) ? 1 : (bayer[py & 3][px & 3] < dens ? 2 : 1);
        } else if (ad <= hw + 1.8 && dy >= -hTop - 1 && dy <= hBot + 1) {
          buf[py * S + px] = 2;
        }
      }
    }
  }

  const wisps = [
    { ox: -32, oy: 56, rx: 17.5, ry: 10.5, ph: 0.2 },
    { ox: 28,  oy: 69, rx: 18.5, ry: 11.2, ph: 1.8 },
    { ox: -9,  oy: 88, rx: 21.0, ry: 11.5, ph: 3.1 },
    { ox: 32,  oy: 102, rx: 14.5, ry: 8.8, ph: 4.5 },
    { ox: -34, oy: 104, rx: 14.0, ry: 8.2, ph: 5.2 },
  ];

  const motes = [
    { ox: -39, off: 0.05, sz: 2 },
    { ox: -21, off: 0.38, sz: 3 },
    { ox: -2,  off: 0.14, sz: 3 },
    { ox: 16,  off: 0.62, sz: 2 },
    { ox: 35,  off: 0.26, sz: 3 },
    { ox: 46,  off: 0.78, sz: 2 },
    { ox: -28, off: 0.70, sz: 2 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);
    const cx = 77.5;

    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 30 + u * 94;
      const rx = 52.0 - u * 18.0;
      const ry = 14.0 - u * 3.2;
      const thick = u > 0.85 ? 2.6 : 4.4;
      rings.push({ y, rx, ry, thick });
    }

    // 1. Back halves of sinking rings
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false);

    // 2. Heavy dark mist clouds
    for (const w of wisps) {
      const dx = Math.sin(phase + w.ph) * 5.8;
      const dy = Math.cos(phase + w.ph) * 4.0;
      const breathe = 0.88 + 0.16 * Math.sin(phase * 2 + w.ph);
      drawCloudWisp(cx + w.ox + dx, w.oy + dy, w.rx * breathe, w.ry * breathe);
    }

    // 3. Heavy downward sinking motes
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const my = 28 + u * 98;
      const mx = cx + m.ox + Math.sin(u * TAU + m.off * 6) * 2.5;
      drawHeavyMote(mx, my, u > 0.8 ? 2 : m.sz);
    }

    // 4. Front halves of sinking rings
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return debuffdown_mono;
},
function(){
const reviveglow_mono = (() => {
  // 蘇生の光　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    layer.fill(0);
    const steps = 260;
    const ro = Math.ceil(thick + 2.4);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const s = Math.sin(ang);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + s * ry;
      for (let dy = -ro; dy <= ro; dy++) {
        for (let dx = -ro; dx <= ro; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 2.0) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > thick) {
            if (layer[idx] === 0) layer[idx] = 2;
          } else {
            let dens;
            if (dy < -thick * 0.2) dens = 0;
            else if (dy > thick * 0.35) dens = frontHalf ? 6.5 : 8.5;
            else dens = 2.0;
            const col = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
            if (col === 1 || layer[idx] !== 1) layer[idx] = col;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) buf[i] = layer[i];
    }
  }

  function drawFeather(cx, cy, flip, tilt) {
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    layer.fill(0);
    // Sculpted small engraved white feather (quill + soft curved vane + outline)
    for (let ly = -9; ly <= 9; ly++) {
      for (let lx = -5; lx <= 5; lx++) {
        const u = (ly + 9) / 18; // 0=tip top, 1=stem bottom
        const w = u < 0.72 ? 3.8 * Math.sin(Math.pow(u / 0.72, 0.72) * Math.PI) : 0.6;
        const curve = Math.sin(u * Math.PI) * 0.9 * flip;
        const dist = Math.abs(lx - curve);
        if (dist > w + 1.8) continue;
        const rx = cx + (lx * cT - ly * sT);
        const ry = cy + (lx * sT + ly * cT);
        const ix = Math.round(rx), iy = Math.round(ry);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        if (dist > w) {
          if (layer[idx] === 0) layer[idx] = 2;
        } else {
          // Subtle quill spine and gentle shaded vane edge
          const isQuill = Math.abs(lx - curve) < 0.65 && ly > -5 && ly < 8;
          if (isQuill) layer[idx] = 2;
          else layer[idx] = (lx * flip > 0.8 && u > 0.35 && bayer[iy & 3][ix & 3] < 4.5) ? 2 : 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) buf[i] = layer[i];
    }
  }

  const feathers = [
    { ox: -22, off: 0.05, flip: 1 },
    { ox: 18,  off: 0.36, flip: -1 },
    { ox: -4,  off: 0.68, flip: 1 },
    { ox: 26,  off: 0.82, flip: -1 },
    { ox: -27, off: 0.52, flip: 1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    const cx = 77.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase);

    const r1u = (t / N) % 1;
    const r2u = (t / N + 0.5) % 1;
    const r1y = 124 - r1u * 87;
    const r2y = 124 - r2u * 87;
    const r1x = 42.5 + r1u * 11.5;
    const r2x = 42.5 + r2u * 11.5;

    // 1. Back halves of rising halos
    drawRingHalf(cx, r1y, r1x, 12.0, 3.6, false);
    drawRingHalf(cx, r2y, r2x, 12.0, 3.6, false);

    // 2. Radiant vertical white pillar with softly rounded top dome & bottom arch
    for (let y = 18; y <= 132; y++) {
      const u = (132 - y) / 114; // 0=bottom, 1=top
      const baseFlare = Math.pow(Math.max(0, 1 - u), 1.8) * 14.0;
      const topFlare = Math.pow(u, 3.0) * 5.0;
      let hw = 24.0 + baseFlare + topFlare + Math.sin(phase + u * 2.5) * 2.2;
      // Smooth rounded elliptical dome cap at top (y=18..34) & subtle curved base lip (y=124..132)
      if (y < 34) {
        const dyCap = (34 - y) / 16;
        hw *= Math.sqrt(Math.max(0, 1 - dyCap * dyCap));
      } else if (y > 125) {
        const dyBot = (y - 125) / 8;
        hw *= Math.sqrt(Math.max(0, 1 - dyBot * dyBot * 0.45));
      }
      if (hw < 1.2) continue;
      const row = y * S;
      const x0 = Math.max(6, Math.floor(cx - hw - 2.5));
      const x1 = Math.min(S - 7, Math.ceil(cx + hw + 2.5));
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - cx) / Math.max(1, hw);
        const idx = row + x;
        if (d > 1.0) {
          if (Math.abs(x - cx) <= hw + 2.2) buf[idx] = 2;
          continue;
        }
        // Soft dome cap rim ink
        if (y <= 20 || y >= 131) { buf[idx] = 2; continue; }
        let dens = 0;
        if (d > 0.86) dens = 5.2 + (d - 0.86) * 18;
        else if (d > 0.66 - u * 0.05 + pulse * 0.06) dens = 1.6 + (d - 0.61) * 8;
        if (d > 0.74 && d < 0.92 && (y % 4 === 0)) dens += 1.2;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp outer cap edge closing top/bottom of pillar
    const snap = new Uint8Array(buf);
    for (let y = 14; y <= 134; y++) {
      const row = y * S;
      for (let x = 14; x <= S - 15; x++) {
        const idx = row + x;
        if (snap[idx] !== 0) continue;
        if (snap[idx - S] === 1 || snap[idx + S] === 1 || snap[idx - S * 2] === 1 || snap[idx + S * 2] === 1) {
          buf[idx] = 2;
        }
      }
    }

    // Rising pure-white shimmer bands inside pillar
    for (let b = 0; b < 3; b++) {
      const bu = (t / N + b / 3) % 1;
      const by = Math.round(124 - bu * 99);
      const bhw = Math.round(20 - Math.abs(bu - 0.5) * 9);
      for (let dy = -1; dy <= 1; dy++) {
        const py = by + dy;
        if (py < 18 || py > 128) continue;
        for (let dx = -bhw; dx <= bhw; dx++) {
          const px = Math.round(cx + dx);
          buf[py * S + px] = 1;
        }
      }
    }

    // 3. Delicate floating white feathers
    for (const f of feathers) {
      const u = (t / N + f.off) % 1;
      const fy = 122 - u * 94;
      const sway = Math.sin(u * TAU * 2 + f.off * 5) * 8.5;
      const tilt = Math.cos(u * TAU * 2 + f.off * 5) * 0.35;
      drawFeather(cx + f.ox + sway, fy, f.flip, tilt);
    }

    // 4. Front halves of rising halos
    drawRingHalf(cx, r1y, r1x, 12.0, 3.6, true);
    drawRingHalf(cx, r2y, r2x, 12.0, 3.6, true);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reviveglow_mono;
},
function(){
const smokebomb_mono = (() => {
  // 煙幕の爆発　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0=empty, 1=white, 2=black
  const buf = new Uint8Array(S * S);

  function drawPuff(cx, cy, r, shadeBias) {
    if (r < 3.0) return;
    const ri = Math.ceil(r + 2.8);
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r + 2.1) continue;
        const idx = row + x;
        if (d > r) {
          // Crisp internal ink seam where puff overlaps previous puffs
          if (buf[idx] === 0 || (d <= r + 1.9 && shadeBias >= -0.05)) {
            buf[idx] = 2;
          }
          continue;
        }
        const nx = dx / r;
        const ny = dy / r;
        const lit = -(nx * 0.55 + ny * 0.72) + shadeBias;
        let dens;
        if (lit > 0.36) dens = 0; // pure white sunlit puff crown
        else if (lit > 0.04) dens = 1.6;
        else if (lit > -0.26) dens = 4.8;
        else if (lit > -0.58) dens = 8.8;
        else dens = 12.6;
        if (d > r - 2.4 && lit < -0.22) dens = 13.8;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  const PUFFS = [
    { ox: -32, oy: -9,  r: 24.0, s: 0.16, dirX: -1.0, dirY: -0.25 },
    { ox: 32,  oy: -11, r: 22.5, s: 0.05, dirX: 1.0,  dirY: -0.3 },
    { ox: -18, oy: 27,  r: 24.8, s: -0.18, dirX: -0.6, dirY: 0.9 },
    { ox: 23,  oy: 25,  r: 23.4, s: -0.22, dirX: 0.7,  dirY: 0.85 },
    { ox: 0,   oy: -30, r: 24.4, s: 0.25, dirX: 0.0,  dirY: -1.0 },
    { ox: -27, oy: -27, r: 17.0, s: 0.20, dirX: -0.8, dirY: -0.8 },
    { ox: 27,  oy: -25, r: 17.5, s: 0.12, dirX: 0.85, dirY: -0.7 },
    { ox: 34,  oy: 9,   r: 18.0, s: -0.12, dirX: 1.0,  dirY: 0.3 },
    { ox: -36, oy: 14,  r: 16.5, s: -0.10, dirX: -1.0, dirY: 0.4 },
    { ox: 0,   oy: 32,  r: 19.8, s: -0.25, dirX: 0.0,  dirY: 1.0 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.12) % 1;
    buf.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const swell = Math.sin(u * Math.PI);
    const spread = 0.66 + swell * 0.30;

    // Back dark billowing puffs
    for (let i = 0; i < PUFFS.length; i += 2) {
      const p = PUFFS[i];
      const rad = p.r * (0.72 + 0.24 * Math.sin(u * Math.PI * 1.15 + i * 0.3));
      drawPuff(cx + p.ox * spread + p.dirX * swell * 3.6, cy + p.oy * spread + p.dirY * swell * 3.6, rad, p.s - 0.18);
    }

    // Center puffs fade thinner during peak then regather
    const cFade = u < 0.36 ? 1.0 : (u < 0.72 ? Math.max(0.45, 1.0 - (u - 0.36) * 1.5) : 0.46 + (u - 0.72) * 1.9);
    drawPuff(cx - 9, cy + 5, 23.0 * cFade, -0.05);
    drawPuff(cx + 9, cy - 7, 24.4 * cFade, 0.24);

    // Foreground brighter billowing puffs
    for (let i = 1; i < PUFFS.length; i += 2) {
      const p = PUFFS[i];
      const rad = p.r * (0.70 + 0.26 * Math.sin(u * Math.PI + i * 0.25));
      drawPuff(cx + p.ox * spread + p.dirX * swell * 4.0, cy + p.oy * spread + p.dirY * swell * 4.0, rad, p.s + 0.15);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smokebomb_mono;
},
function(){
const guardspark_mono = (() => {
  // 防御の火花　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // 0=empty, 1=white, 2=black
  const buf = new Uint8Array(S * S);

  function drawLine(x0, y0, x1, y1, thick, shaded) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const r = thick * (1 - u * 0.42);
      const ri = Math.ceil(r + 2.0);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 1.9) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d <= r) {
            if (d <= r * 0.56 && u < 0.78) buf[idx] = 1;
            else buf[idx] = (shaded && bayer[iy & 3][ix & 3] < 6.0) ? 2 : 1;
          } else if (buf[idx] === 0) {
            buf[idx] = 2;
          }
        }
      }
    }
  }

  function drawArcShield(cx, cy, R, halfAng, thick, pulse) {
    const steps = 320;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = Math.PI + (u - 0.5) * 2 * halfAng;
      const env = Math.sin(u * Math.PI);
      const hw = thick * Math.pow(env, 0.65);
      if (hw < 0.7) continue;
      const px = cx + Math.cos(ang) * R;
      const py = cy + Math.sin(ang) * R;
      const nx = Math.cos(ang), ny = Math.sin(ang);
      for (let s = -hw - 2.2; s <= hw + 2.2; s += 0.5) {
        const ix = Math.round(px + nx * s), iy = Math.round(py + ny * s);
        if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
        const idx = iy * S + ix;
        const ad = Math.abs(s);
        if (ad > hw) {
          if (buf[idx] === 0) buf[idx] = 2;
        } else {
          const dn = ad / hw;
          if (dn < 0.32 && (pulse > 0.25 || env > 0.65)) buf[idx] = 1;
          else if (dn < 0.62) buf[idx] = bayer[iy & 3][ix & 3] < (s > 0 ? 5.2 : 2.5) ? 2 : 1;
          else buf[idx] = bayer[iy & 3][ix & 3] < (s > 0 ? 12.2 : 7.8) ? 2 : 1;
        }
      }
    }
  }

  const sparks = [
    { vx: 0.48, vy: -1.00, len: 28, start: 0.00 },
    { vx: -0.35, vy: -0.94, len: 23, start: 0.05 },
    { vx: 0.85, vy: -0.68, len: 25, start: 0.08 },
    { vx: 0.42, vy: 1.00, len: 28, start: 0.02 },
    { vx: -0.34, vy: 0.94, len: 23, start: 0.06 },
    { vx: 0.88, vy: 0.64, len: 25, start: 0.10 },
    { vx: 0.96, vy: -0.22, len: 21, start: 0.12 },
    { vx: 0.96, vy: 0.24, len: 21, start: 0.14 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.14) % 1;
    buf.fill(0);

    const hit = u < 0.78 ? Math.sin(Math.pow(u / 0.78, 0.72) * Math.PI) : 0.0;
    const thick = 5.0 + hit * 9.0;
    const arcR = 57.0 + (1 - hit) * 3.0;
    const halfAng = 0.78 + hit * 0.26;
    const cx = 130.0 - hit * 4.5;
    const cy = 77.5;

    // 1. Curved guard barrier arc
    drawArcShield(cx, cy, arcR, halfAng, thick, hit);

    // 2. Deflection flash diamond on left outer curve
    const ix = cx - arcR - 3.0;
    const iy = cy;
    const starR = 11.5 + hit * 12.5;
    const ri = Math.ceil(starR + 3);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const man = Math.abs(dx) * 1.1 + Math.abs(dy) * 0.65;
        if (man > starR + 2.1) continue;
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        if (man <= starR) {
          buf[py * S + px] = man < starR * 0.56 ? 1 : (bayer[py & 3][px & 3] < 4.5 ? 2 : 1);
        } else if (buf[py * S + px] === 0) {
          buf[py * S + px] = 2;
        }
      }
    }

    // 3. Sharp flying sparks separated cleanly off the curved barrier arc
    for (const sp of sparks) {
      const su = (u - sp.start + 1) % 1;
      if (su > 0.66) continue;
      const p = su / 0.66;
      const d0 = 19 + p * 34;
      const d1 = d0 + sp.len * (1 - p * 0.52);
      drawLine(ix + sp.vx * d0, iy + sp.vy * d0, ix + sp.vx * d1, iy + sp.vy * d1, p < 0.45 ? 2.5 : 1.8, p > 0.45);
    }

    // 4. Incoming horizontal strike streak from left
    if (u < 0.36) {
      const lu = u / 0.36;
      const tx0 = 20 + lu * 16;
      const tx1 = ix - 6;
      if (tx1 > tx0) drawLine(tx0, iy, tx1, iy, 3.6 * (1 - lu * 0.45), false);
    } else if (u > 0.72) {
      drawLine(ix - 8, iy - 27, ix - 4, iy - 27, 2.2, false);
      drawLine(ix + 21, iy + 32, ix + 25, iy + 32, 2.2, false);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guardspark_mono;
},
function(){
const parryflash_mono = (() => {
  // パリィ閃光　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawRing(cx, cy, R, thick) {
    const steps = 280;
    const ro = Math.ceil(thick + 2.2);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const px = cx + Math.cos(ang) * R;
      const py = cy + Math.sin(ang) * R;
      const bottom = Math.sin(ang) > 0;
      for (let dy = -ro; dy <= ro; dy++) {
        for (let dx = -ro; dx <= ro; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick + 2.0) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d > thick) {
            if (buf[idx] === 0) buf[idx] = 2;
          } else {
            const dens = d < thick * 0.42 ? 0 : (bottom ? 10.5 : 5.5);
            buf[idx] = bayer[iy & 3][ix & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  function drawCrossRay(cx, cy, len, baseW, diagLen) {
    const li = Math.ceil(len + 3);
    const out = new Uint8Array(S * S);
    for (let dy = -li; dy <= li; dy++) {
      for (let dx = -li; dx <= li; dx++) {
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) continue;
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const hW = baseW * Math.pow(Math.max(0, 1 - ax / len), 1.45);
        const vW = baseW * Math.pow(Math.max(0, 1 - ay / len), 1.45);
        const inH = ax <= len && ay <= hW;
        const inV = ay <= len && ax <= vW;
        const dDist = Math.hypot(dx, dy);
        const dDiff = Math.abs(ax - ay) * 0.707;
        const inDiag = diagLen > 2 && dDist <= diagLen && dDiff <= (3.6 * (1 - dDist / diagLen) + 0.4);
        if (!inH && !inV && !inDiag) continue;
        const idx = iy * S + ix;
        if (inH || inV) {
          const edge = Math.min(inH ? ay / Math.max(0.8, hW) : 2, inV ? ax / Math.max(0.8, vW) : 2);
          const distN = Math.min(inH ? ax / len : 2, inV ? ay / len : 2);
          if (edge < 0.48 && distN < 0.85) out[idx] = 1;
          else if (edge < 0.78) out[idx] = bayer[iy & 3][ix & 3] < 2.2 ? 2 : 1;
          else out[idx] = bayer[iy & 3][ix & 3] < (distN > 0.65 ? 9.5 : 5.5) ? 2 : 1;
        } else {
          out[idx] = dDist < diagLen * 0.5 ? 1 : (bayer[iy & 3][ix & 3] < 3.5 ? 2 : 1);
        }
      }
    }
    // Apply 2px ink border around ray shape
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const idx = row + x;
        if (out[idx]) {
          buf[idx] = out[idx];
        } else if (
          out[idx - 1] || out[idx + 1] || out[idx - S] || out[idx + S] ||
          out[idx - 2] || out[idx + 2] || out[idx - S * 2] || out[idx + S * 2] ||
          out[idx - S - 1] || out[idx - S + 1] || out[idx + S - 1] || out[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    buf.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    // 1. Expanding blue parry ring
    if (u < 0.65) {
      const ru = u / 0.65;
      drawRing(cx, cy, 11.5 + Math.pow(ru, 0.72) * 33.5, 4.6 * (1 - ru * 0.52));
    }

    // 2. Large crisp golden-white cross flash
    let rayLen, rayW, diagLen;
    if (u < 0.26) {
      const p = u / 0.26;
      rayLen = 32 + p * 33;
      rayW = 7.2 + p * 6.4;
      diagLen = 14 + p * 11;
    } else if (u < 0.82) {
      const p = (u - 0.26) / 0.56;
      rayLen = 65 - p * 9;
      rayW = 13.6 * (1 - p * 0.72);
      diagLen = 25 * (1 - p * 0.82);
    } else {
      const p = (u - 0.82) / 0.18;
      rayLen = 25 + p * 7;
      rayW = 3.8 + p * 3.4;
      diagLen = 9 + p * 5;
    }
    drawCrossRay(cx, cy, rayLen, rayW, diagLen);

    // 3. Re-anchor pure white center core
    const coreR = Math.max(4.5, rayW * 0.85);
    const ci = Math.ceil(coreR);
    for (let dy = -ci; dy <= ci; dy++) {
      for (let dx = -ci; dx <= ci; dx++) {
        if (Math.hypot(dx, dy) <= coreR) buf[Math.round(cy + dy) * S + Math.round(cx + dx)] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parryflash_mono;
},
function(){
const critflash_mono = (() => {
  // 会心の閃光　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function drawSpark(x0, y0, ang, len, bright) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i <= len; i++) {
      const px = x0 + c * i;
      const py = y0 + s * i;
      const w = (1 - i / Math.max(1, len)) * 2.2 + 0.6;
      const wi = Math.ceil(w + 1.8);
      for (let dy = -wi; dy <= wi; dy++) {
        for (let dx = -wi; dx <= wi; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > w + 1.6) continue;
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) continue;
          const idx = iy * S + ix;
          if (d <= w) buf[idx] = (i < len * (bright ? 0.65 : 0.42)) ? 1 : (bayer[iy & 3][ix & 3] < 8.5 ? 2 : 1);
          else if (buf[idx] === 0) buf[idx] = 2;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    buf.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const beat = 0.5 + 0.5 * Math.cos(phase * 2);
    const outerMajor = 52.0 + beat * 10.5;
    const outerMinor = 40.0 + (1 - beat) * 9.0;
    const innerR = 15.5 + beat * 3.2;
    const rot = Math.sin(phase) * 0.08;

    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? outerMajor : outerMinor);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    // 1. Flying sparks outward in 8 directions
    for (let s = 0; s < 8; s++) {
      const u = (t / N + (s % 2) * 0.35 + s * 0.07) % 1;
      if (u > 0.72) continue;
      const p = u / 0.72;
      const ang = (s * TAU) / 8 + Math.PI / 8 + (s % 2 === 0 ? 0.12 : -0.12);
      const startR = 30.0 + p * 28.0;
      const len = 11.0 * (1 - p * 0.58);
      drawSpark(cx + Math.cos(ang) * startR, cy + Math.sin(ang) * startR, ang, len, p < 0.4);
    }

    // 2. Razor-sharp 8-point starburst polygon
    const rMax = Math.ceil(Math.max(outerMajor, outerMinor) + 2);
    for (let dy = -rMax; dy <= rMax; dy++) {
      const py = Math.round(cy + dy);
      if (py < 4 || py >= S - 4) continue;
      for (let dx = -rMax; dx <= rMax; dx++) {
        const px = Math.round(cx + dx);
        if (px < 4 || px >= S - 4) continue;
        if (!insidePoly(px, py, pts)) continue;
        const idx = py * S + px;
        const d = Math.hypot(dx, dy);
        const relA = Math.atan2(dy, dx) - rot;
        const norm = (((relA % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4));
        const rayEdge = Math.abs(norm - Math.PI / 8) / (Math.PI / 8); // 0=valley, 1=ridge
        const n = d / outerMajor;
        if (d < innerR * 0.85 + beat * 2.5) mask[idx] = 1;
        else if (d < innerR * 1.18 || (n < 0.56 && rayEdge > 0.78)) mask[idx] = 1;
        else if (n < 0.48 || rayEdge > 0.62) mask[idx] = bayer[py & 3][px & 3] < 4.5 ? 2 : 1;
        else if (n < 0.68) mask[idx] = bayer[py & 3][px & 3] < 8.4 ? 2 : 1;
        else if (n < 0.85) mask[idx] = bayer[py & 3][px & 3] < 11.4 ? 2 : 1;
        else mask[idx] = bayer[py & 3][px & 3] < 13.6 ? 2 : 1;
      }
    }

    // Re-anchor crisp white diamond core
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 10) {
          mask[Math.round(cy + dy) * S + Math.round(cx + dx)] = 1;
        }
      }
    }

    // Apply 2px ink contour around star burst onto buf
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const idx = row + x;
        if (mask[idx]) {
          buf[idx] = mask[idx];
        } else if (
          mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S] ||
          mask[idx - 2] || mask[idx + 2] || mask[idx - S * 2] || mask[idx + S * 2] ||
          mask[idx - S - 1] || mask[idx - S + 1] || mask[idx + S - 1] || mask[idx + S + 1]
        ) {
          buf[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return critflash_mono;
},
function(){
const vanishpoof_mono = (() => {
  // 消失の煙輪　12fps・42コマ
  const S = 156;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const buf = new Uint8Array(S * S);

  function drawPuff(cx, cy, r) {
    if (r < 2.8) return;
    const ri = Math.ceil(r + 2.5);
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r + 2.1) continue;
        const idx = row + x;
        if (d > r) {
          buf[idx] = 2; // crisp puff ink contour & overlap line
          continue;
        }
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.72);
        let dens;
        if (lit > 0.24) dens = 0; // airy pure white crown
        else if (lit > -0.18) dens = 1.4;
        else if (lit > -0.54) dens = 4.6;
        else dens = 8.4;
        buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawStarSpark(cx, cy, arm) {
    if (arm < 2.2) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const ri = Math.ceil(arm + 2.5);
    const tmp = [];
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const w = arm * 0.34;
        const hit = (ax <= arm && ay <= w * (1 - ax / (arm + 0.5))) ||
                    (ay <= arm && ax <= w * (1 - ay / (arm + 0.5))) ||
                    (ax + ay <= arm * 0.62);
        if (hit) tmp.push([ix + dx, iy + dy]);
      }
    }
    for (const [px, py] of tmp) {
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) + Math.abs(oy) > 3) continue;
          const nx = px + ox, ny = py + oy;
          if (nx >= 5 && nx < S - 5 && ny >= 5 && ny < S - 5 && buf[ny * S + nx] === 0) {
            buf[ny * S + nx] = 2;
          }
        }
      }
    }
    for (const [px, py] of tmp) {
      if (px >= 5 && px < S - 5 && py >= 5 && py < S - 5) buf[py * S + px] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.44) % 1;
    buf.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    if (u < 0.24) {
      const p = u / 0.24;
      drawPuff(cx, cy, 25.5 + p * 6.8);
      drawPuff(cx - 14, cy - 9, 14.2 + p * 3.2);
      drawPuff(cx + 14, cy - 7, 13.4 + p * 2.8);
      drawPuff(cx - 11, cy + 11, 13.0 + p * 3.2);
      drawPuff(cx + 11, cy + 11, 13.8 + p * 2.8);
    } else if (u < 0.80) {
      const p = (u - 0.24) / 0.56;
      const ringR = 36.2 + p * 18.8;
      const puffR = 19.2 * (1 - Math.pow(p, 1.15) * 0.72);
      const count = 9;
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count + 0.18 + p * 0.18;
        const wobble = (i % 2 === 0 ? 1.0 : 0.93);
        drawPuff(cx + Math.cos(a) * ringR * wobble, cy + Math.sin(a) * ringR * wobble, puffR * (i % 2 === 0 ? 1.0 : 0.86));
      }
    } else {
      const p = (u - 0.80) / 0.20;
      const d = 24.0 * (1 - p);
      drawPuff(cx, cy, 17.5 + p * 8.2);
      drawPuff(cx - d, cy - d * 0.5, 11.0 + p * 2.2);
      drawPuff(cx + d, cy - d * 0.4, 10.6 + p * 2.2);
      drawPuff(cx, cy + d * 0.8, 11.0 + p * 2.2);
    }

    const stars = [
      { ox: -12.5, oy: -10.5, t0: 0.28, t1: 0.80 },
      { ox: 14.2,  oy: -3.5,  t0: 0.34, t1: 0.84 },
      { ox: -2.2,  oy: 13.8,  t0: 0.40, t1: 0.88 },
    ];
    for (const s of stars) {
      if (u >= s.t0 && u <= s.t1) {
        const su = (u - s.t0) / (s.t1 - s.t0);
        const arm = 3.2 + Math.sin(su * Math.PI) * 7.8;
        drawStarSpark(cx + s.ox, cy + s.oy, arm);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vanishpoof_mono;
}
]);
