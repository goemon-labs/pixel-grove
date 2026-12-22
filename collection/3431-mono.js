window.pixelBatch("3431-mono",[
function(){
const delivery_rover_bot_mono = (() => {
  // 自律配送ロボット 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = (t % 6 === 0 || t % 6 === 3) ? -2 : 0;
    const ox = 2;
    ink.fill(0); part.fill(0);

    // Tall rear safety flag pole with waving pennant (part 1)
    for (let y = 22; y <= 63; y++) {
      setPx(33 + ox, y + oy, 1, 1); setPx(34 + ox, y + oy, 2, 1); setPx(35 + ox, y + oy, 2, 1);
    }
    for (let i = 0; i < 23; i++) {
      const wave = Math.round(Math.sin(phase * 2 - i * 0.3) * 2.8);
      const fy = 24 + oy + wave;
      const fh = i < 15 ? 9 : Math.max(2, 23 - i);
      for (let dy = 0; dy < fh; dy++) {
        setPx(36 + ox + i, fy + dy, bd(36 + i, fy + dy, dy < 2 ? 1.6 : dy >= fh - 2 ? 11.8 : 7.8), 2);
      }
    }

    // Rounded boxy white & cyan cargo rover body (part 3)
    for (let y = 55; y <= 104; y++) {
      let xL = 22 + ox, xR = 128 + ox;
      if (y < 57) { xL = 31 + ox; xR = 114 + ox; }
      else if (y < 59) { xL = 27 + ox; xR = 119 + ox; }
      else if (y < 61) { xL = 24 + ox; xR = 124 + ox; }
      else if (y > 98) { xL = 27 + ox; xR = 124 + ox; }
      for (let x = xL; x <= xR; x++) {
        let dens = 1.6;
        if (y <= 62) dens = x < 84 + ox ? 0.0 : 1.4;
        else if (y >= 95) dens = 14.2;
        else if (y >= 88) dens = 4.6;
        else if (x <= xL + 4) dens = 4.2;
        // Bold trim bands hugging cargo lid & lower flank
        if (y >= 66 && y <= 69) dens = y <= 67 ? 5.2 : 10.6;
        if (y >= 86 && y <= 89 && x >= 27 + ox && x <= 97 + ox) dens = y <= 87 ? 5.2 : 10.6;
        // Cargo hatch lid seam
        if (x === 94 + ox && y > 55 && y < 95) dens = 15.6;
        setPx(x, y + oy, bd(x, y + oy, dens), 3);
      }
    }

    // Black front visor face screen with gently waving bright sine wave
    for (let y = 64; y <= 87; y++) {
      const xR = y < 70 ? 123 + ox + Math.floor((y - 64) * 0.85) : 128 + ox;
      for (let x = 98 + ox; x <= xR; x++) {
        if ((y === 64 || y === 87) && x === xR) continue;
        setPx(x, y + oy, 2, 200);
      }
    }
    for (let x = 101 + ox; x <= 124 + ox; x++) {
      const wy = 76 + oy + Math.round(Math.sin((x - 101 - ox) * 0.3 - phase * 2) * 4.2);
      setPx(x, wy - 1, 1, 200); setPx(x, wy, 1, 200);
    }
    for (let dx = 0; dx < 5; dx++) setPx(102 + ox + dx, 67 + oy, 1, 200);
    // Rear brake light
    for (let y = 79; y <= 83; y++) setPx(22 + ox, y + oy, 1, 200), setPx(23 + ox, y + oy, bd(23, y, 7.0), 200);

    // 3 far-side background wheels peeking behind bogie (6-wheel rover!)
    for (const bx of [38 + ox, 76 + ox, 114 + ox]) {
      for (let dy = -7; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx, dy) <= 9.2) setPx(bx + dx, 104 + dy, 2, 4);
      }
    }

    // 3 bold foreground near wheels with rotating alloy hubs & treads
    const frontWheels = [36 + ox, 74 + ox, 112 + ox];
    const rot = (t / N) * Math.PI * 2;
    for (let i = 0; i < 3; i++) {
      const wx = frontWheels[i], wy = 113;
      const R = 11.4;
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const ang = Math.atan2(dy, dx) - rot;
        if (d <= 4.6) {
          setPx(wx + dx, wy + dy, Math.sin(ang * 2) > 0.25 ? 1 : bd(wx + dx, wy + dy, 7.8), 5 + i);
        } else {
          const tread = Math.sin(ang * 6) > 0.1;
          setPx(wx + dx, wy + dy, tread ? bd(wx + dx, wy + dy, dy < 0 ? 11.4 : 15.6) : 2, 5 + i);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return delivery_rover_bot_mono;
},
function(){
const medical_nanopod_mono = (() => {
  // 医療再生カプセル 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const scanX = Math.round(78 + Math.sin(phase) * 37);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Pedestal support base block under sleek medical bed (part 1)
    for (let y = 99; y <= 116; y++) {
      const hw = y < 109 ? 36 : 44;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = y < 105 ? 6.2 : 14.2;
        if (dx < -21 && y < 109) dens = 3.2;
        if (y >= 105 && y <= 107 && Math.abs(dx) <= 25) dens = 0.0;
        setPx(78 + dx, y, bd(78 + dx, y, dens), 1);
      }
    }

    // Smooth futuristic bed irradiation deck (part 2)
    for (let y = 84; y <= 99; y++) {
      const xL = y < 88 ? 21 : 17;
      const xR = y < 88 ? 135 : 139;
      for (let x = xL; x <= xR; x++) {
        let dens = 2.4;
        if (y <= 87) dens = 0.0;
        else if (y <= 90) dens = 4.2;
        else if (y >= 96) dens = 7.8;
        if (x === 34 || x === 35 || x === 121 || x === 122) dens = 11.4;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // Slight angled pillow headrest at left
    for (let x = 23; x <= 42; x++) {
      const h = x < 34 ? 5 : 2;
      for (let dy = 0; dy < h; dy++) setPx(x, 82 - dy, dy >= h - 2 ? 1 : bd(x, 82 - dy, 3.2), 2);
    }
    // Left emitter end-cap pillar
    for (let y = 55; y <= 87; y++) {
      for (let x = 21; x <= 30; x++) {
        setPx(x, y, bd(x, y, y < 61 ? 0.0 : x <= 23 ? 7.8 : 2.6), 2);
      }
    }

    // Back half of sliding ring arch scanner behind bed (part 3)
    for (let dy = -44; dy <= 0; dy++) {
      for (let dx = -11; dx <= 0; dx++) {
        const dOut = Math.hypot(dx / 11, dy / 44);
        const dIn = Math.hypot(dx / 4.8, dy / 36.5);
        if (dOut > 1.0 || dIn < 1.0) continue;
        setPx(scanX + dx, 86 + dy, bd(scanX + dx, 86 + dy, dy < -25 ? 2.0 : 6.2), 3);
      }
    }

    // Translucent scan curtain & trailing healing motes (glow layer)
    for (let y = 50; y <= 83; y++) {
      if ((y + t) % 2 === 0) setGlow(scanX - 2, y, 2);
      setGlow(scanX, y, 1); setGlow(scanX + 1, y, 1);
      if ((y + t) % 2 === 1) setGlow(scanX + 2, y, 2);
    }
    for (let i = 0; i < 6; i++) {
      const mx = scanX + Math.round(Math.sin(phase * 2 + i * 1.4) * 11) - (Math.cos(phase) > 0 ? 7 : -7);
      const my = 54 + ((i * 9 + t * 2) % 28);
      setGlow(mx, my, 1); setGlow(mx - 1, my, 2); setGlow(mx + 1, my, 2);
      setGlow(mx, my - 1, 2); setGlow(mx, my + 1, 2);
    }

    // Fixed upper arched canopy rail guiding scanner (part 4)
    for (let x = 23; x <= 131; x++) {
      const u = (x - 77) / 55;
      const archY = Math.round(34 + u * u * 15);
      for (let dy = 0; dy <= 9; dy++) {
        let dens = dy <= 2 ? 0.0 : dy <= 4 ? 2.6 : dy <= 6 ? 1.0 : dy <= 8 ? 6.2 : 10.6;
        setPx(x, archY + dy, bd(x, archY + dy, dens), 4);
      }
    }
    // Right curved pillar anchoring rail to bed
    for (let y = 49; y <= 86; y++) {
      for (let x = 124; x <= 133; x++) {
        setPx(x, y, bd(x, y, x < 128 ? 1.0 : 6.2), 4);
      }
    }

    // Front glowing half of sliding ring scanner hood (part 5)
    for (let dy = -44; dy <= 2; dy++) {
      for (let dx = -2; dx <= 12; dx++) {
        const dOut = Math.hypot(dx / 11.6, dy / 44);
        const dIn = Math.hypot(dx / 5.0, dy / 35.5);
        if (dOut > 1.0 || dIn < 1.0) continue;
        let dens = 4.2;
        if (dy < -27) dens = 0.0;
        else if (dx <= 2) dens = 0.0;
        else if (dx >= 8) dens = 10.6;
        setPx(scanX + dx, 86 + dy, bd(scanX + dx, 86 + dy, dens), 5);
      }
    }
    for (let dx = -1; dx <= 3; dx++) setPx(scanX + dx, 41, 1, 200);

    flush();
    return canvas;
  };
})();
return medical_nanopod_mono;
},
function(){
const teleport_pad_device_mono = (() => {
  // 転送ポータル装置 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawCurvedPillar(baseX, baseY, leanDir, height, litPulse, lid) {
    for (let j = 0; j <= height; j++) {
      const u = j / height;
      const cx = baseX + Math.round(leanDir * Math.sin(u * Math.PI * 0.72) * 17);
      const cy = baseY - j;
      const hw = u < 0.15 ? 6 : 5;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = dx < 0 ? 1.8 : dx >= hw - 1 ? 12.2 : 6.2;
        const onStrip = (leanDir < 0 && dx >= -3 && dx <= -1) ||
                        (leanDir > 0 && dx >= 1 && dx <= 3) ||
                        (leanDir === 0 && Math.abs(dx) <= 1);
        if (onStrip && j > 6 && j < height - 4) dens = litPulse > 0.45 ? 0.0 : 4.2;
        setPx(cx + dx, cy, bd(cx + dx, cy, dens), lid);
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const beamAmt = Math.sin(phase) * 0.5 + 0.5;
    const beamH = 26 + Math.round(beamAmt * 60);
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Back center curved pillar #1 (part 1)
    drawCurvedPillar(cx, 97, 0, 67, beamAmt, 1);

    // Stepped circular silver teleport platform pad (part 2)
    for (let dy = -15; dy <= 21; dy++) {
      const rx = 55, ry = 18;
      for (let dx = -rx; dx <= rx; dx++) {
        if (dy > 0 && Math.hypot(dx / rx, (dy - 2) / ry) > 1.0) continue;
        if (dy <= 0 && Math.hypot(dx / rx, dy / (ry - 4)) > 1.0) continue;
        let dens = dy < 0 ? 2.4 : dy > 12 ? 12.6 : dx < -21 ? 3.2 : dx > 25 ? 11.4 : 7.0;
        if (dy >= 5 && dy <= 7 && Math.abs(dx) < 48 && Math.abs(dx) % 16 <= 2) dens = 0.0;
        setPx(cx + dx, 116 + dy, bd(cx + dx, 116 + dy, dens), 2);
      }
    }
    // Upper inner glowing stepped teleport disc (part 3)
    for (let dy = -13; dy <= 13; dy++) {
      const rx = 42, ry = 13;
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let dens = 1.6;
        if (d > 0.85) dens = dy < 0 ? 0.0 : 12.2;
        else if (d > 0.65) dens = 0.0;
        else if (d > 0.35) dens = 14.5;
        else dens = beamAmt > 0.3 ? 0.0 : 6.2;
        setPx(cx + dx, 105 + dy, bd(cx + dx, 105 + dy, dens), 3);
      }
    }

    // Swirling rising teleport light column & spiral sparkles (glow layer)
    for (let j = 0; j < beamH; j++) {
      const y = 105 - j;
      if (y < 14) break;
      const frac = j / Math.max(1, beamH - 1);
      const hw = Math.max(6, Math.round(23 - frac * 6 + Math.sin(phase * 2 + j * 0.16) * 3.0));
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        const ad = Math.abs(dx);
        if (ad === hw + 1) {
          if ((j + t) % 2 === 0) setGlow(cx + dx, y, 2);
          continue;
        }
        const swirl = Math.sin(j * 0.2 - phase * 2 + dx * 0.15);
        if (frac > 0.8 && ((dx + j + t) & 1)) continue;
        if (Math.abs(swirl) > 0.72) setGlow(cx + dx, y, 1);
        else if (ad > hw - 2) setGlow(cx + dx, y, 2);
        else if ((dx + j) % 2 === 0) setGlow(cx + dx, y, ad <= 6 ? 1 : 2);
      }
    }
    for (let s = 0; s < 6; s++) {
      const u = ((t * 2 + s * 4) % 24) / 24;
      const sy = Math.round(101 - u * 72);
      const sx = Math.round(cx + Math.sin(u * Math.PI * 4 + s) * 23);
      if (sy >= 22) {
        setGlow(sx, sy, 1); setGlow(sx - 1, sy, 2); setGlow(sx + 1, sy, 2);
        setGlow(sx, sy - 1, 2); setGlow(sx, sy + 1, 2);
      }
    }

    // Left & right curved emitter pillars #2 & #3
    drawCurvedPillar(34, 107, 1, 65, beamAmt, 4);
    drawCurvedPillar(122, 107, -1, 65, beamAmt, 5);

    flush();
    return canvas;
  };
})();
return teleport_pad_device_mono;
},
function(){
const gravity_stabilizer_mono = (() => {
  // 人工重力発生機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const colBuf = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function zplot(x, y, z, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const i = iy * S + ix;
    if (z > zBuf[i]) {
      zBuf[i] = z;
      colBuf[i] = col;
    }
  }
  function rotXYZ(x, y, z, cx1, sx1, cy1, sy1, cz1, sz1) {
    const y1 = y * cx1 - z * sx1;
    const z1 = y * sx1 + z * cx1;
    const x2 = x * cy1 + z1 * sy1;
    const z2 = -x * sy1 + z1 * cy1;
    return [x2 * cz1 - y1 * sz1, x2 * sz1 + y1 * cz1, z2];
  }
  function drawRing3D(R, thick, ax, ay, az, isGoldDominant) {
    const cx1 = Math.cos(ax), sx1 = Math.sin(ax);
    const cy1 = Math.cos(ay), sy1 = Math.sin(ay);
    const cz1 = Math.cos(az), sz1 = Math.sin(az);
    const segs = 220;
    const cross = 16;
    for (let i = 0; i < segs; i++) {
      const u = (i / segs) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const isNode = (i % 55 <= 2);
      for (let j = 0; j < cross; j++) {
        const v = (j / cross) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rr = R + cv * thick;
        const [rx, ry, rz] = rotXYZ(rr * cu, rr * su, sv * thick, cx1, sx1, cy1, sy1, cz1, sz1);
        const [rnx, rny, rnz] = rotXYZ(cv * cu, cv * su, sv, cx1, sx1, cy1, sy1, cz1, sz1);
        const lum = rnx * -0.45 + rny * -0.6 + rnz * 0.65;
        const px = Math.round(78 + rx), py = Math.round(78 + ry);
        let dens;
        if (isNode && rnz > 0.1) dens = 0.0;
        else if (isGoldDominant ? (Math.abs(sv) < 0.72) : (Math.abs(sv) > 0.45)) {
          dens = lum > 0.5 ? 0.5 : lum > 0.15 ? 4.2 : lum > -0.2 ? 8.8 : 13.0;
        } else {
          dens = lum > 0.35 ? 5.2 : lum > 0.05 ? 12.2 : 15.6;
        }
        zplot(px, py, rz, bd(px, py, dens));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 3) * 0.5 + 0.5;
    colBuf.fill(0); zBuf.fill(-9999);

    // Floating central pulsing gravity core sphere
    const coreR = 17.2 + pulse * 3.0;
    for (let dy = -21; dy <= 21; dy++) for (let dx = -21; dx <= 21; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > coreR) continue;
      const z = Math.sqrt(Math.max(0, coreR * coreR - d * d));
      let dens = 12.2;
      if (d < coreR * 0.48) dens = pulse > 0.35 ? 0.0 : 2.0;
      else if (d < coreR * 0.78) dens = (dx < 4 && dy < 4) ? 2.4 : 6.2;
      else if (dx < -2 && dy < -2) dens = 5.2;
      zplot(78 + dx, 78 + dy, z, bd(78 + dx, 78 + dy, dens));
    }

    // 3 interlocking black & gold gyroscopic rings spinning on independent axes
    drawRing3D(52.5, 5.2, phase, phase * 0.5 + 0.4, 0.3, true);
    drawRing3D(42.0, 4.6, 0.8, phase, phase * 0.5, false);
    drawRing3D(30.5, 4.0, -phase + 0.5, 0.6, phase, true);

    // Crisp 2px outer black ink outline wrapping entire floating assembly
    out.set(colBuf); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!colBuf[i] && (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S] ||
            colBuf[i - S - 1] || colBuf[i - S + 1] || colBuf[i + S - 1] || colBuf[i + S + 1])) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!colBuf[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    // Orbiting energy sparks inside rings
    for (let s = 0; s < 4; s++) {
      const a = phase * 2 + (s * Math.PI) / 2;
      const px = Math.round(78 + Math.cos(a) * (21 + pulse * 3));
      const py = Math.round(78 + Math.sin(a) * (21 + pulse * 3));
      if (!out[py * S + px]) {
        out[py * S + px] = 2;
        out[py * S + px + 1] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravity_stabilizer_mono;
},
function(){
const neural_link_chair_mono = (() => {
  // 電脳接続チェア 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawBeam(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          setPx(px, py, shadeFn(px, py, dx, dy, r), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const sigPos = (t * 2) % 24;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Curved rear neural fiber-optic data cables pulsing upward (part 1)
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const xOff = cIdx * 6.5;
      for (let i = 0; i <= 64; i++) {
        const u = i / 64;
        const cx = 30 + xOff - Math.sin(u * Math.PI) * 10 + u * 34;
        const cy = 110 - u * 82;
        const dist = Math.abs(((i * 0.5) + cIdx * 6 - sigPos + 48) % 24);
        const lit = dist < 3.5;
        setPx(cx, cy, lit ? 1 : bd(cx, cy, 11.4), 1);
        setPx(cx + 1, cy, lit ? 1 : 2, 1);
        setPx(cx + 2, cy, 2, 1);
      }
    }

    // Heavy pedestal base & hydraulic recline frame (part 2)
    for (let y = 116; y <= 130; y++) {
      const hw = y < 122 ? 34 : 42;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = y < 120 ? 5.2 : y > 126 ? 15.2 : 11.4;
        if (dx > 17) dens = 14.5;
        setPx(76 + dx, y, bd(76 + dx, y, dens), 2);
      }
    }
    drawBeam(61, 116, 61, 91, 4.2, (x, y, dx) => bd(x, y, dx < 0 ? 2.4 : 10.6), 2);
    drawBeam(89, 116, 97, 97, 3.4, (x, y, dx) => bd(x, y, dx < 0 ? 2.4 : 10.6), 2);

    // Arched silver overhead suspension boom arm (part 3)
    drawBeam(39, 93, 39, 36, 4.2, (x, y, dx) => bd(x, y, dx < -1 ? 0.5 : 8.4), 3);
    drawBeam(39, 36, 64, 24, 4.2, (x, y, dx, dy) => bd(x, y, dy < -1 ? 0.5 : 8.4), 3);
    drawBeam(64, 24, 93, 32, 4.2, (x, y, dx, dy) => bd(x, y, dy < -1 ? 0.5 : 8.4), 3);
    drawBeam(93, 32, 93, 51, 3.2, (x, y, dx) => bd(x, y, dx < 0 ? 2.0 : 10.6), 3);

    // Reclining sci-fi chair backrest, headrest, seat, legrest & armrest (part 4, EMPTY)
    drawBeam(44, 55, 65, 97, 8.2, (x, y, dx, dy, r) => bd(x, y, dx < -r * 0.25 ? 4.2 : dx > r * 0.35 ? 14.8 : 10.6), 4);
    for (let y = 45; y <= 57; y++) for (let x = 38; x <= 53; x++) {
      setPx(x, y, bd(x, y, y < 49 ? 4.2 : x > 48 ? 14.5 : 10.6), 4);
    }
    drawBeam(61, 94, 104, 94, 7.2, (x, y, dx, dy, r) => bd(x, y, dy < -r * 0.3 ? 4.2 : dy > r * 0.35 ? 14.8 : 10.6), 4);
    drawBeam(102, 94, 125, 115, 6.2, (x, y, dx, dy, r) => bd(x, y, dy < -r * 0.3 ? 4.2 : 12.2), 4);
    // Curved armrest rail with status strip
    drawBeam(66, 82, 95, 82, 3.2, (x, y, dx, dy) => bd(x, y, dy < 0 ? 2.0 : 9.4), 5);
    drawBeam(70, 86, 70, 94, 2.2, (x, y) => bd(x, y, 7.8), 5);
    for (let x = 74; x <= 89; x++) setPx(x, 82, pulse > 0.5 ? 1 : bd(x, 82, 6.2), 200);

    // Lowered curved silver neural visor directly above headrest (part 6)
    for (let dy = -6; dy <= 11; dy++) {
      const xR = dy < 2 ? 99 : 93;
      for (let x = 70; x <= xR; x++) {
        let dens = dy < 0 ? 0.5 : dy > 6 ? 8.4 : 4.2;
        if (dy >= 4 && dy <= 8 && x <= 87) {
          setPx(x, 53 + dy, pulse > 0.45 ? 1 : bd(x, 53 + dy, 6.2), 6);
          continue;
        }
        setPx(x, 53 + dy, bd(x, 53 + dy, dens), 6);
      }
    }
    // Emission dots below visor when active
    if (pulse > 0.4) {
      for (const [ex, ey] of [[72, 68], [78, 70], [84, 68]]) {
        setGlow(ex, ey, 2); setGlow(ex, ey - 1, 1); setGlow(ex + 1, ey, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return neural_link_chair_mono;
},
function(){
const orbital_relay_beacon_mono = (() => {
  // 宇宙通信ビーコン 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawMiniWing(x0, y0, x1, y1, h, lid) {
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
    if (maxX - minX >= maxY - minY) {
      for (let x = minX; x <= maxX; x++) for (let dy = -h; dy <= h; dy++) {
        const onFrame = Math.abs(dy) >= h - 1 || x === minX || x === maxX;
        const grid = (x % 8 === 0) || Math.abs(dy) <= 1;
        setPx(x, y0 + dy, onFrame ? bd(x, y0 + dy, 2.0) : grid ? 1 : bd(x, y0 + dy, dy < 0 ? 10.6 : 13.8), lid);
      }
    } else {
      for (let y = minY; y <= maxY; y++) for (let dx = -h; dx <= h; dx++) {
        const onFrame = Math.abs(dx) >= h - 1 || y === minY || y === maxY;
        const grid = (y % 8 === 0) || Math.abs(dx) <= 1;
        setPx(x0 + dx, y, onFrame ? bd(x0 + dx, y, 2.0) : grid ? 1 : bd(x0 + dx, y, dx < 0 ? 10.6 : 13.8), lid);
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 78 + Math.round(Math.sin(phase) * 3.0);
    const cy = 86 + Math.round(Math.cos(phase) * 2.0);
    const lx = cx, ly = cy - 48;
    const lampOn = (t % 12) < 6;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Expanding concentric radio wave rings from top beacon ball (crisp 1-bit ink arcs)
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const u = ((t + rIdx * 12) % N) / N;
      const rad = 11 + u * 31;
      for (let a = 0; a < 96; a++) {
        if (u > 0.65 && (a & 1)) continue;
        const ang = (a / 96) * Math.PI * 2;
        const wx = Math.round(lx + Math.cos(ang) * rad);
        const wy = Math.round(ly + Math.sin(ang) * rad * 0.85);
        if (wy < 9 || wy >= S - 9 || wx < 9 || wx >= S - 9) continue;
        setGlow(wx, wy, 2);
      }
    }

    // 4 compact gridded solar wings (part 1)
    drawMiniWing(cx - 50, cy, cx - 21, cy, 8, 1);
    drawMiniWing(cx + 21, cy, cx + 50, cy, 8, 1);
    drawMiniWing(cx, cy + 21, cx, cy + 46, 8, 1);
    drawMiniWing(cx - 46, cy - 21, cx - 25, cy - 21, 6, 1);

    // White & orange cross-shaped antenna arms framing hub (part 2)
    for (let x = cx - 52; x <= cx + 52; x++) {
      setPx(x, cy - 1, 1, 2); setPx(x, cy, bd(x, cy, x < cx ? 2.0 : 5.4), 2); setPx(x, cy + 1, 2, 2);
    }
    for (let y = cy - 46; y <= cy + 48; y++) {
      setPx(cx - 2, y, 1, 2);
      setPx(cx - 1, y, bd(cx - 1, y, y < cy ? 7.8 : 4.2), 2);
      setPx(cx, y, bd(cx, y, y < cy ? 10.6 : 6.2), 2);
      setPx(cx + 1, y, 2, 2);
    }
    for (let x = cx - 25; x <= cx + 25; x++) {
      setPx(x, cy - 22, bd(x, cy - 22, 6.2), 2);
      setPx(x, cy - 20, 2, 2);
    }
    for (let x = cx - 17; x <= cx + 17; x++) setGlow(x, cy - 32, 2), setGlow(x, cy - 31, 2);

    // Central octagonal relay module hub (part 3)
    for (let dy = -19; dy <= 19; dy++) {
      const hw = Math.abs(dy) > 13 ? 13 : 19;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 3.2;
        if (dy <= -13) dens = dx < 4 ? 0.0 : 2.0;
        else if (dy >= 13) dens = 8.4;
        else if (Math.abs(dy) <= 4) dens = dy < 0 ? 7.8 : 11.4;
        else if (dx > 8) dens = 7.4;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 3);
      }
    }
    // Front telemetry eyes & center status lamp
    for (const sx of [cx - 8, cx + 8]) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) setPx(sx + dx, cy + dy, 2, 200);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setPx(cx + dx, cy + dy, lampOn ? 1 : 2, 200);

    // Top blinking signal beacon ball (part 4)
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 8.2) continue;
      if (lampOn) setPx(lx + dx, ly + dy, (dx < 0 && dy < 0 && d < 6) ? 1 : bd(lx + dx, ly + dy, 4.2), 4);
      else setPx(lx + dx, ly + dy, bd(lx + dx, ly + dy, d > 6.5 ? 15.6 : 11.8), 4);
    }

    flush();
    return canvas;
  };
})();
return orbital_relay_beacon_mono;
},
function(){
const lunar_habitat_dome_mono = (() => {
  // 月面居住ドーム 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const glowOn = (t % 16) < 8;
    const lampOn = (t % 12) < 6;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Compact attached solar panel wing extending upper-right (part 1)
    for (let y = 69; y <= 97; y++) {
      const x0 = 107 + Math.round((97 - y) * 0.25);
      const x1 = 132 + Math.round((97 - y) * 0.25);
      for (let x = x0; x <= x1; x++) {
        const onFrame = y <= 70 || y >= 96 || x <= x0 + 1 || x >= x1 - 1;
        const grid = (y % 8 === 0) || ((x - x0) % 8 === 0);
        setPx(x, y, onFrame ? bd(x, y, 2.0) : grid ? 1 : bd(x, y, x + y < 180 ? 10.6 : 13.8), 1);
      }
    }
    for (let x = 97; x <= 116; x++) { setPx(x, 95, 1, 1); setPx(x, 96, 2, 1); setPx(x, 97, 2, 1); }

    // Roof comms mast antenna (razor-thin glow layer)
    const cx = 70, baseY = 114, rx = 44, ry = 55;
    for (let y = 36; y <= 60; y++) setGlow(cx, y, 2), setGlow(cx + 1, y, 2);
    for (let x = cx - 5; x <= cx + 6; x++) setGlow(x, 48, 2);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(cx + dx, 34 + dy, lampOn ? 1 : 2, 2);
    }

    // Large faceted white polygonal lunar habitat dome with reinforcing ribs (part 3)
    for (let dy = -ry; dy <= 0; dy++) {
      const u = dy / ry;
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 2.0;
        if (dx < -hw * 0.35 && dy < -ry * 0.35) dens = 0.0;
        else if (dx > hw * 0.45 || dy > -10) dens = 5.4;
        if (dy === -19 || dy === -18 || dy === -38 || dy === -37) dens = dx < 0 ? 10.6 : 14.5;
        const ribDist = Math.abs(Math.abs(dx) - hw * 0.46);
        if (ribDist < 2.6 || Math.abs(dx) <= 2) dens = dx < 3 ? 8.8 : 13.8;
        setPx(cx + dx, baseY + dy, bd(cx + dx, baseY + dy, dens), 3);
      }
    }
    // Armored metal foundation skirt rim
    for (let y = 107; y <= 120; y++) {
      const hw = y > 116 ? 42 : 46;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, y, bd(cx + dx, y, y <= 109 ? 3.2 : y >= 116 ? 13.0 : dx < -16 ? 6.2 : 9.8), 3);
      }
    }

    // Warm-lit round porthole habitat panes glowing alternately
    const wins = [{ x: 51, y: 88 }, { x: 70, y: 82 }, { x: 89, y: 88 }, { x: 59, y: 70 }];
    for (let i = 0; i < wins.length; i++) {
      const w = wins[i];
      const hot = glowOn ? (i % 2 === 0) : (i % 2 === 1);
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        if (d >= 4.8) setPx(w.x + dx, w.y + dy, 2, 200);
        else setPx(w.x + dx, w.y + dy, hot ? 1 : bd(w.x + dx, w.y + dy, 9.8), 200);
      }
    }

    // Protruding front-left cylindrical airlock tunnel hatch (part 4)
    for (let y = 95; y <= 122; y++) {
      for (let x = 19; x <= 49; x++) {
        if (y <= 96 && (x <= 20 || x >= 48)) continue;
        let dens = 2.0;
        if (y <= 99) dens = 0.0;
        else if (y >= 115) dens = 7.8;
        else if (x <= 25) dens = 3.2;
        if (x === 33 || x === 34 || x === 42 || x === 43) dens = 13.8;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // Recessed oval airlock pressure door hatch
    for (let dy = -8; dy <= 8; dy++) for (let dx = -5; dx <= 5; dx++) {
      const dd = Math.hypot(dx / 5.0, dy / 8.0);
      if (dd > 1.0) continue;
      setPx(27 + dx, 110 + dy, dd > 0.72 ? 2 : bd(27 + dx, 110 + dy, 6.2), 200);
    }
    setPx(30, 110, 1, 200); setPx(30, 111, 1, 200);
    // Blinking door status lamp above hatch
    for (let dy = 0; dy < 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      setPx(27 + dx, 96 + dy, lampOn ? 1 : 2, 200);
    }

    flush();
    return canvas;
  };
})();
return lunar_habitat_dome_mono;
},
function(){
const mars_greenhouse_hub_mono = (() => {
  // 火星植物ドーム拠点 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function drawTunnel(x0, x1, yBot, rad, glowOn, phase, lid) {
    const cx = (x0 + x1) * 0.5, hw = (x1 - x0) * 0.5;
    for (let x = x0; x <= x1; x++) {
      const u = Math.max(-1, Math.min(1, (x - cx) / hw));
      const archH = Math.max(10, Math.round(rad * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - u * u)))));
      const isRib = ((x - x0) % 15 <= 1) || x <= x0 + 1 || x >= x1 - 1;
      for (let dy = -archH; dy <= 0; dy++) {
        const y = yBot + dy;
        if (isRib || dy <= -archH + 3) {
          setPx(x, y, bd(x, y, dy < -archH * 0.45 ? 0.0 : 5.4), lid);
        } else {
          // Transparent vault showing grow-light strip + lush crops + glass sheen
          let dens = 14.5;
          if (dy <= -archH + 7) dens = glowOn ? 0.0 : 6.2;
          else if (dy >= -10) {
            const bush = Math.sin(x * 0.33 + phase * 0.5) > -0.25;
            dens = dy >= -3 ? 13.0 : bush ? (dy <= -6 ? 4.2 : 8.8) : 13.0;
          } else if (Math.abs((x - x0) - (dy + archH)) < 3.0 && dy < -6) {
            dens = 0.0;
          }
          setPx(x, y, bd(x, y, dens), lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glowOn = (t % 16) < 8;
    const beaconOn = (t % 12) < 6;
    const cx = 78;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Tall central communication hub tower (part 1)
    for (let y = 44; y <= 97; y++) {
      const hw = y < 59 ? 11 : y < 74 ? 15 : 13;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 4.2;
        if (dx < -4) dens = 0.0;
        else if (dx > 6) dens = 8.4;
        if (y >= 58 && y <= 60 || y >= 73 && y <= 75) dens = 12.2;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 1);
      }
    }
    for (let x = 69; x <= 87; x++) {
      if (Math.abs(x - 78) <= 1) continue;
      setPx(x, 65, glowOn ? 1 : 2, 200); setPx(x, 66, glowOn ? 1 : 2, 200);
      setPx(x, 67, glowOn ? 1 : bd(x, 67, 8.8), 200);
    }
    // Roof mast & blinking beacon
    for (let y = 27; y <= 44; y++) setGlow(cx, y, 2), setGlow(cx + 1, y, 2);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) setPx(cx + dx, 25 + dy, beaconOn ? 1 : 2, 2);
    }
    // Side comms dishes on tower
    for (let dy = -4; dy <= 4; dy++) {
      setPx(63, 53 + dy, 1, 2); setPx(64, 53 + dy, 2, 2);
      setPx(92, 53 + dy, 2, 2); setPx(93, 53 + dy, 1, 2);
    }

    // Twin semi-cylindrical transparent tunnel greenhouses (parts 3, 4)
    drawTunnel(17, 63, 101, 25, glowOn, phase, 3);
    drawTunnel(93, 139, 101, 25, !glowOn, phase + 1.2, 4);

    // Lower hub airlock linking center door between both greenhouses (part 5)
    for (let y = 82; y <= 103; y++) for (let x = 63; x <= 93; x++) {
      setPx(x, y, bd(x, y, y < 86 ? 0.0 : x > 84 ? 7.8 : 3.2), 5);
    }
    for (let y = 89; y <= 101; y++) for (let x = 73; x <= 83; x++) {
      setPx(x, y, (y === 89 || x === 73 || x === 83) ? 2 : bd(x, y, 14.5), 200);
    }

    // Solid insulated foundation base slab underneath whole station (part 6)
    for (let y = 101; y <= 120; y++) {
      const xL = y > 114 ? 19 : 15;
      const xR = y > 114 ? 137 : 141;
      for (let x = xL; x <= xR; x++) {
        let dens = 8.4;
        if (y <= 104) dens = x < 88 ? 2.4 : 5.4;
        else if (y >= 114) dens = 13.0;
        if (x === 46 || x === 78 || x === 110) dens = 15.6;
        if (y >= 109 && y <= 110 && ((x >= 29 && x <= 32) || (x >= 55 && x <= 58) || (x >= 99 && x <= 102) || (x >= 124 && x <= 127))) dens = 0.0;
        setPx(x, y, bd(x, y, dens), 6);
      }
    }

    flush();
    return canvas;
  };
})();
return mars_greenhouse_hub_mono;
},
function(){
const orbital_dock_ring_mono = (() => {
  // 軌道ドックステーション 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function drawBeam(x0, y0, x1, y1, r, colFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) setPx(cx + dx, cy + dy, colFn(cx + dx, cy + dy), lid);
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 78, cy = 78;
    const rx = 57, ry = 38;
    const seq = Math.floor(t / 3) % 8;
    ink.fill(0); part.fill(0);

    function drawRingHalf(front, lid) {
      for (let dy = -ry - 8; dy <= ry + 8; dy++) {
        if (front && dy < 0) continue;
        if (!front && dy >= 0) continue;
        for (let dx = -rx - 8; dx <= rx + 8; dx++) {
          const dOut = Math.hypot(dx / (rx + 8.5), dy / (ry + 8.5));
          const dIn = Math.hypot(dx / (rx - 8.5), dy / (ry - 8.5));
          if (dOut > 1.0 || dIn < 1.0) continue;
          const ang = Math.atan2(dy / ry, dx / rx) + rot;
          const seg = (((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
          let dens = 5.4;
          if (dOut > 0.91 || (!front && dy < -29)) dens = 1.6;
          else if (dIn < 1.09) dens = 12.2;
          else if (front && dy > 29) dens = 11.4;
          if (Math.abs(Math.sin(seg * 4)) < 0.14) dens = 15.2;
          if (dIn > 1.18 && dOut < 0.88 && Math.sin(seg * 8) > 0.52) {
            dens = (Math.floor(seg * 4) % 2 === 0) ? 0.0 : 15.8;
          }
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
        }
      }
    }

    // Back half of rotating silver orbital ring (part 1)
    drawRingHalf(false, 1);

    // 4 docking spoke arms connecting ring to central command spire (part 2)
    const armTips = [[cx - 48, cy], [cx + 48, cy], [cx, cy - 32], [cx, cy + 32]];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = armTips[i];
      drawBeam(cx, cy, ax, ay, 3.2, (x, y) => bd(x, y, i % 2 === 0 ? 7.8 : 3.2), 2);
      for (let s = 1; s <= 2; s++) {
        const lx = Math.round(cx + (ax - cx) * (s * 0.34));
        const ly = Math.round(cy + (ay - cy) * (s * 0.34));
        const lit = (seq % 4) === i;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          setPx(lx + dx, ly + dy, lit ? (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? 1 : 2) : 2, 200);
        }
      }
    }

    // Central tall command spire tower rising through ring core (part 3)
    for (let y = 25; y <= 125; y++) {
      const hw = y < 38 ? 6 : y < 57 ? 13 : y < 93 ? 11 : y < 112 ? 15 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 5.4;
        if (dx <= -hw + 4) dens = 0.0;
        else if (dx <= -hw + 7) dens = 2.0;
        else if (dx >= hw - 4) dens = 13.0;
        if (y >= 49 && y <= 52 || y >= 73 && y <= 75 || y >= 96 && y <= 98) dens = 15.6;
        if (y >= 43 && y <= 46 && Math.abs(dx) <= 9) dens = (Math.floor((dx + 10) / 3) % 2 === 0) ? 0.0 : 15.8;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }
    const tipOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(cx + dx, 23 + dy, tipOn ? 1 : 2, 3);
    }

    // Front half of rotating ring passing in front of lower spire (part 4)
    drawRingHalf(true, 4);
    const beacons = [[cx - rx, cy], [cx + rx, cy], [cx, cy - ry], [cx, cy + ry]];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = beacons[i];
      const lit = (seq % 4) === i;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) setPx(bx + dx, by + dy, lit ? 1 : 2, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return orbital_dock_ring_mono;
},
function(){
const neon_cyber_kiosk_mono = (() => {
  // ネオン電脳売店 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function setGlow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    glow[iy * S + ix] = col;
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let i = 0; i < S * S; i++) if (glow[i]) out[i] = glow[i];
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!ink[i] && !d1[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flicker = (t === 7 || t === 19) ? 0 : 1;
    const bandShift = (t * 2) % 16;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Roof AC unit & thin satellite antenna stub (part 1)
    for (let y = 19; y <= 30; y++) for (let x = 46; x <= 80; x++) {
      setPx(x, y, bd(x, y, y <= 21 ? 1.6 : x > 71 ? 13.8 : 9.4), 1);
    }
    for (let y = 14; y <= 30; y++) setGlow(101, y, 2), setGlow(102, y, 2);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(101 + dx, 13 + dy, flicker ? 1 : 2, 1);
    }

    // Main narrow dark-navy metal kiosk booth tower (part 2)
    for (let y = 30; y <= 133; y++) {
      for (let x = 38; x <= 118; x++) {
        let dens = 11.4;
        if (x <= 44) dens = 5.4;
        else if (x >= 109) dens = 14.5;
        if (y >= 124) dens = 15.2;
        if (y > 86 && y < 124 && ((x - 38) % 12 === 0)) dens = 15.8;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // Top geometric neon emblem bands (no text)
    for (let x = 46; x <= 110; x++) {
      const lit = flicker && (((x + t * 2) % 16) < 8);
      setPx(x, 36, lit ? 1 : bd(x, 36, 6.2), 200);
      setPx(x, 37, lit ? 1 : bd(x, 37, 8.8), 200);
      setPx(x, 38, 2, 200);
      setPx(x, 44, (((x - t * 2 + 64) % 20) < 10) ? 1 : bd(x, 44, 7.8), 200);
      setPx(x, 45, 1, 200);
    }

    // Recessed serving counter opening with 3 tiled glowing monitor panels
    for (let y = 63; y <= 91; y++) for (let x = 46; x <= 110; x++) setPx(x, y, 2, 200);
    for (let m = 0; m < 3; m++) {
      const mx0 = 50 + m * 19;
      for (let y = 69; y <= 87; y++) {
        const dist = Math.abs((y - 69) - ((bandShift + m * 5) % 18));
        for (let x = mx0; x <= mx0 + 15; x++) {
          const dens = dist <= 2 ? 0.0 : dist <= 5 ? 4.2 : 10.6;
          setPx(x, y, bd(x, y, dens), 200);
        }
      }
    }

    // Protruding metal serving counter shelf
    for (let x = 34; x <= 122; x++) {
      setPx(x, 93, bd(x, 93, x < 80 ? 0.6 : 4.2), 3);
      setPx(x, 94, bd(x, 94, 4.2), 3);
      setPx(x, 96, bd(x, 96, 12.2), 3);
    }
    // Lower vertical cyber accent light bars
    for (let y = 103; y <= 120; y++) {
      const on = ((y + t * 2) % 12) < 6;
      for (let dx = 0; dx < 3; dx++) {
        setPx(46 + dx, y, on ? 1 : bd(46 + dx, y, 9.8), 200);
        setPx(107 + dx, y, on ? 1 : bd(107 + dx, y, 9.8), 200);
      }
    }

    // Wide angled glowing dual neon awning canopy (part 4)
    for (let y = 51; y <= 63; y++) {
      const grow = Math.round((y - 51) * 1.15);
      for (let x = 34 - grow; x <= 122 + grow; x++) {
        if (y <= 54) setPx(x, y, bd(x, y, x < 88 ? 4.8 : 11.4), 4);
        else if (y <= 57) setPx(x, y, flicker ? 1 : bd(x, y, 8.8), 4);
        else if (y <= 59) setPx(x, y, 2, 4);
        else setPx(x, y, flicker ? 1 : bd(x, y, 7.8), 4);
      }
    }
    if (flicker) {
      for (const [gx, gy] of [[18, 61], [138, 61], [20, 55], [136, 55]]) {
        setGlow(gx, gy, 2); setGlow(gx, gy - 1, 1); setGlow(gx, gy + 1, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return neon_cyber_kiosk_mono;
}
]);
