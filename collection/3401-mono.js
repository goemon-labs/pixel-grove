window.pixelBatch("3401-mono",[
function(){
const lunar_lander_mono = (() => {
  // 月面着陸船 1-bit木版調　12fps・24コマ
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
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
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
  function drawLine(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, shadeFn(px, py, dx, dy, f), lid);
          }
        }
      }
    }
  }
  function drawFootpad(cx, cy, lit, lid) {
    for (let dy = -3; dy <= 3; dy++) {
      const hw = dy === -3 ? 4 : dy === -2 ? 7 : dy <= 1 ? 10 : 9;
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = lit ? 3.2 : 6.4;
        if (dy <= -1) dens = lit ? 0.5 : 3.0;
        else if (dy >= 2) dens = 12.2;
        else if (dx > 3) dens += 3.5;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
      }
    }
    setPx(cx, cy - 4, 1, lid);
    setPx(cx - 1, cy - 4, 1, lid);
  }
  function drawLeg(ax, ay, bx, by, fx, fy, isLeft, baseLid) {
    const midX = (ax + fx) * 0.5, midY = (ay + fy) * 0.5;
    const kneeX = fx + (isLeft ? 9 : -9), kneeY = fy - 11;
    // Lower diagonal brace
    drawLine(bx, by, kneeX, kneeY, 1.9, (x, y, dx, dy) => bd(x, y, dy < 0 ? 4.2 : 12.4), baseLid);
    // Horizontal cross-strut
    drawLine(bx, by, midX, midY, 1.7, (x, y, dx, dy) => bd(x, y, isLeft ? (dy < 0 ? 1.5 : 9.0) : (dy < 0 ? 5.0 : 12.0)), baseLid + 1);
    // Primary A-frame strut
    drawLine(ax, ay, fx, fy - 3, 2.7, (x, y, dx, dy) => {
      const side = isLeft ? dx : -dx;
      let d = side < -0.5 ? 1.2 : side > 0.8 ? 11.8 : 5.4;
      if (!isLeft) d += 2.2;
      return bd(x, y, d);
    }, baseLid + 2);
    // Small brass knee collar
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) setPx(midX + dx, midY + dy, bd(midX + dx, midY + dy, dx + dy < 0 ? 1.8 : 10.5), baseLid + 3);
      }
    }
    drawFootpad(fx, fy, isLeft, baseLid + 3);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    // Softly contoured glow plume drawn underneath ink structure
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (glow[i]) out[i] = glow[i];
      }
    }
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
    const bob = Math.round(Math.sin(phase) * 3.0);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 78;
    const oy = bob;

    ink.fill(0); part.fill(0); glow.fill(0);

    // Descent exhaust plume (bright white core with stippled rim & outer ink sparks)
    const fLen = 14 + Math.round(pulse * 11);
    const fTop = 109 + oy;
    for (let j = 0; j < fLen; j++) {
      const y = fTop + j;
      if (y >= S - 8) break;
      const frac = j / Math.max(1, fLen - 1);
      const hw = Math.max(1, Math.round((9.5 + pulse * 3.0) * (1 - frac * 0.82)));
      const wob = Math.round(Math.sin(phase * 3 + j * 0.35) * (frac * 1.8));
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        const ad = Math.abs(dx);
        if (ad === hw + 1) {
          if (((j + t + (dx > 0 ? 1 : 0)) % 2 === 0) && frac < 0.88) setGlow(cx + dx + wob, y, 2);
          continue;
        }
        if (frac > 0.72 && ((dx + j + t) & 1)) continue;
        let dens = 0.0;
        if (frac > 0.4 && ad >= hw - 1) dens = 10.5;
        else if (frac > 0.55 && ad >= hw - 3) dens = 5.2;
        else if (ad >= hw - 1) dens = 7.4;
        setGlow(cx + dx + wob, y, bd(cx + dx, y, dens));
      }
    }
    if (fTop + fLen < S - 8) {
      setGlow(cx + Math.round(Math.sin(phase * 3) * 1.5), fTop + fLen, 2);
    }

    // Back landing legs (recessed behind nozzle)
    drawLine(59, 86 + oy, 48, 111 + oy, 2.2, (x, y) => bd(x, y, 9.8), 1);
    drawLine(97, 86 + oy, 108, 111 + oy, 2.2, (x, y) => bd(x, y, 12.2), 1);
    drawFootpad(48, 113 + oy, false, 2);
    drawFootpad(108, 113 + oy, false, 2);

    // Thruster bell nozzle
    for (let j = 0; j <= 15; j++) {
      const y = 93 + oy + j;
      const hw = Math.round(6.5 + j * 0.82);
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = dx < -hw * 0.35 ? 1.4 : dx > hw * 0.45 ? 13.8 : 7.6;
        if (j % 4 === 0) dens += 3.0;
        if (j >= 13 && Math.abs(dx) < hw - 2) dens = 15.0;
        if (j === 12 && Math.abs(dx) <= 2) dens = 0.0;
        setPx(cx + dx, y, bd(cx + dx, y, dens), 3);
      }
    }

    // Foreground left and right A-frame landing legs
    drawLeg(50, 72 + oy, 55, 89 + oy, 22, 119 + oy, true, 4);
    drawLeg(106, 72 + oy, 101, 89 + oy, 134, 119 + oy, false, 4);

    // Gold MLI octagonal descent stage (crinkled 3-face foil woodcut shading)
    for (let y = 62; y <= 93; y++) {
      const sy = y + oy;
      const taper = y < 65 ? 5 - (y - 62) * 1.5 : y > 90 ? 5 - (93 - y) * 1.5 : 0;
      const xL = Math.round(45 + taper), xR = Math.round(111 - taper);
      for (let x = xL; x <= xR; x++) {
        const leftFace = x < 64;
        const rightFace = x > 92;
        const crinkle = (hash(x >> 2, y >> 2) - 0.5) * 4.4;
        let dens;
        if (leftFace) dens = 2.6 + (y - 62) * 0.06 + crinkle;
        else if (rightFace) dens = 10.6 + (y - 62) * 0.07 + crinkle;
        else dens = 6.2 + (y - 62) * 0.08 + crinkle;
        if (y <= 66) dens -= 2.4;
        if (y >= 89) dens += 3.8;
        if (y === 77 || y === 78) dens = leftFace ? 9.5 : 14.5; // mid foil seam
        // Foil corner facet bevel lines
        if (x === 64 || x === 92 || x === 65 || x === 91) {
          setPx(x, sy, 2, 200);
          continue;
        }
        // Central recessed equipment bay door
        if (y >= 69 && y <= 87 && x >= 71 && x <= 85) {
          if (y === 69 || y === 87 || x === 71 || x === 85) {
            setPx(x, sy, 2, 200);
            continue;
          }
          if (y === 73 || y === 74 || y === 82 || y === 83) dens = 13.8;
          else dens = 3.2 + (x - 71) * 0.25;
        }
        setPx(x, sy, bd(x, sy, dens), 10);
      }
    }
    // White upper deck collar lip
    for (let x = 47; x <= 109; x++) {
      setPx(x, 60 + oy, bd(x, 60 + oy, x < 72 ? 0.0 : x > 92 ? 6.5 : 2.0), 11);
      setPx(x, 61 + oy, bd(x, 61 + oy, x < 72 ? 1.0 : x > 92 ? 8.5 : 4.0), 11);
    }
    // Crew boarding ladder on left seam
    for (let y = 66; y <= 90; y++) {
      const rung = (y - 66) % 4 === 0;
      if (rung) for (let lx = 66; lx <= 70; lx++) setPx(lx, y + oy, 1, 200);
      setPx(66, y + oy, 1, 200); setPx(70, y + oy, 1, 200);
    }
    // Side leg mount brackets
    for (let dy = -3; dy <= 3; dy++) {
      setPx(43, 75 + oy + dy, 1, 10); setPx(44, 75 + oy + dy, 2, 10);
      setPx(112, 75 + oy + dy, 2, 10); setPx(113, 75 + oy + dy, 2, 10);
    }

    // Small RCS quad thruster pods
    for (const sx of [42, 106]) {
      const isL = sx < 70;
      for (let dy = 0; dy < 9; dy++) {
        for (let dx = 0; dx < 8; dx++) {
          let dens = dy < 3 ? 1.2 : dx > 5 ? 11.2 : 5.4;
          if (!isL) dens += 2.2;
          setPx(sx + dx, 41 + oy + dy, bd(sx + dx, 41 + oy + dy, dens), 12);
        }
      }
      setPx(sx + (isL ? 1 : 6), 49 + oy, 2, 12);
      setPx(sx + (isL ? 2 : 5), 49 + oy, 2, 12);
    }

    // Ascent stage white spherical cabin
    const cabY = 44 + oy;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx / 24.2, dy / 18.4);
        if (d > 1.0) continue;
        let dens = 1.4;
        if (dy < -8 && dx < 6) dens = 0.0;
        else if (d > 0.76 && (dy > 4 || dx > 8)) dens = 9.2;
        else if (dy > 8 || dx > 12) dens = 5.4;
        else if (dx > 5) dens = 2.8;
        // Curved hull panel seam engravings
        if (Math.abs(Math.abs(dx) - 12) <= 0.4 && dy > -14 && dy < 15) dens = 13.5;
        if (dy === 4 && Math.abs(dx) < 22) dens = 11.5;
        setPx(cx + dx, cabY + dy, bd(cx + dx, cabY + dy, dens), 13);
      }
    }
    // Dark accent collar band at base of cabin
    for (let dx = -20; dx <= 20; dx++) {
      setPx(cx + dx, 58 + oy, Math.abs(dx) > 13 ? 2 : bd(cx + dx, 58 + oy, 11.2), 200);
      setPx(cx + dx, 59 + oy, 2, 200);
    }
    // Triangular cockpit viewports with bright glass glare
    for (let side of [-1, 1]) {
      for (let dy = -7; dy <= 2; dy++) {
        const span = Math.round(2 + (dy + 7) * 0.65);
        for (let dx = 0; dx <= span; dx++) {
          const px = cx + side * (8 + dx), py = cabY + dy;
          const isGlint = (dx >= 1 && dx <= 2 && dy >= -5 && dy <= -3) || (dx === 3 && dy === -2);
          setPx(px, py, isGlint ? 1 : 2, 200);
        }
      }
    }
    // Central oval docking hatch
    for (let dy = 4; dy <= 13; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dd = Math.hypot(dx / 5.1, (dy - 8.5) / 4.8);
        if (dd > 1.0) continue;
        if (dd > 0.72) setPx(cx + dx, cabY + dy, dy < 8 && dx < 0 ? 1 : 2, 200);
        else setPx(cx + dx, cabY + dy, dx === -1 && dy === 7 ? 1 : 2, 200);
      }
    }

    // Top beacon mast, left parabolic dish, right whip antenna
    drawLine(cx, 25 + oy, cx, 16 + oy, 1.3, (x) => x < cx ? 1 : 2, 14);
    const beaconOn = (t % 12) < 6;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) setPx(cx + dx, 14 + oy + dy, beaconOn ? 1 : 2, 15);
      }
    }
    if (beaconOn) {
      for (const [rx, ry] of [[-7, 0], [7, 0], [0, -7], [-5, -5], [5, -5]]) {
        setGlow(cx + rx, 14 + oy + ry, 2);
        setGlow(cx + Math.round(rx * 0.7), 14 + oy + Math.round(ry * 0.7), 1);
      }
    }
    // Left dish antenna
    drawLine(63, 29 + oy, 55, 21 + oy, 1.2, () => 2, 14);
    for (let dy = -5; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= 5.2 && dx + dy <= 2.2) {
          setPx(52 + dx, 19 + oy + dy, bd(52 + dx, 19 + oy + dy, dx < -1 ? 0.0 : 5.8), 15);
        }
      }
    }
    // Right whip antenna
    drawLine(93, 29 + oy, 102, 16 + oy, 1.0, () => 2, 14);

    flush();
    return canvas;
  };
})();
return lunar_lander_mono;
},
function(){
const orbital_shuttle_mono = (() => {
  // 軌道連絡船 1-bit木版調　12fps・24コマ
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
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 2.5);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Dual flickering exhaust plumes on left tail
    const fLen1 = 15 + ((t % 4) < 2 ? 7 : 0) + (t % 2) * 2;
    const fLen2 = 13 + (((t + 2) % 4) < 2 ? 7 : 0);
    for (const [ny, fl] of [[73 + oy, fLen1], [89 + oy, fLen2]]) {
      for (let j = 0; j < fl; j++) {
        const x = 35 - j;
        const frac = j / fl;
        const hw = Math.max(0, Math.round(5.2 * (1 - frac * 0.85)));
        for (let dy = -hw - 1; dy <= hw + 1; dy++) {
          if (Math.abs(dy) === hw + 1) {
            if ((j + t + (dy > 0 ? 1 : 0)) % 2 === 0 && frac < 0.85) setGlow(x, ny + dy, 2);
            continue;
          }
          if (frac > 0.72 && ((j + dy + t) & 1)) continue;
          const dens = frac < 0.32 ? 0.0 : frac < 0.65 && Math.abs(dy) < hw ? 2.5 : 8.8;
          setGlow(x, ny + dy, bd(x, ny + dy, dens));
        }
      }
    }

    // Far swept wing peeking above fuselage (part 1)
    for (let x = 44; x <= 93; x++) {
      const top = Math.round(59 + (x - 44) * 0.14);
      for (let y = top; y <= 71; y++) {
        const dens = y <= top + 2 ? 2.0 : x < 58 ? 13.5 : 10.6;
        setPx(x, y + oy, bd(x, y + oy, dens), 1);
      }
    }

    // Tall navy vertical tail stabilizer fin (part 2)
    for (let y = 34; y <= 71; y++) {
      const k = (y - 34) / 37;
      const xL = Math.round(33 + (1 - k) * 11);
      const xR = Math.round(59 - (1 - k) * 2);
      for (let x = xL; x <= xR; x++) {
        let dens = 11.4;
        if (x <= xL + 4) dens = 5.4;
        else if (x >= xR - 4) dens = 14.5;
        if (y >= 44 && y <= 48) dens = 0.0; // crisp white fin stripe
        if (y === 49) dens = 15.0;
        if (x === xR - 7 && y > 49) dens = 15.0;
        setPx(x, y + oy, bd(x, y + oy, dens), 2);
      }
    }
    // Tail fin tip blinking beacon
    const tipOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(44 + dx, 33 + oy + dy, tipOn ? 1 : 2, 3);
    }

    // Rear dual circular thruster bell nozzles (part 4)
    for (const ny of [73 + oy, 89 + oy]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -7; dx <= 1; dx++) {
          let dens = dx <= -5 ? 0.8 : dy < -1 ? 4.2 : dy > 2 ? 14.2 : 9.4;
          if (dx === -7 && Math.abs(dy) <= 3) dens = 0.0;
          setPx(41 + dx, ny + dy, bd(41 + dx, ny + dy, dens), 4);
        }
      }
    }

    // Main right-facing streamlined white & navy fuselage (part 5)
    for (let x = 39; x <= 141; x++) {
      let yTop, yBot;
      if (x <= 99) {
        yTop = 62;
        yBot = 97;
      } else {
        const u = (x - 99) / 42;
        yTop = Math.round(62 + Math.pow(u, 1.52) * 21);
        yBot = Math.round(97 - Math.pow(u, 2.2) * 6);
      }
      if (x < 47) yTop += 46 - x;
      for (let y = yTop; y <= yBot; y++) {
        let dens = 1.4;
        if (y <= yTop + 4) dens = 0.0;
        else if (y <= yTop + 9) dens = 0.6;
        else if (y >= yBot - 5) dens = 14.6; // dark thermal belly tiles
        else if (y === yBot - 6 || y === yBot - 7) dens = 12.2;
        else if (y >= yBot - 11) dens = 9.2; // navy flank stripe
        else if (y >= yBot - 14) dens = 4.0;
        // Subtle vertical hull tile panel seams
        if (y >= yBot - 5 && ((x - 40) % 9 === 0)) dens = 10.0;
        if ((x === 58 || x === 96) && y > yTop + 3 && y < yBot - 7) dens = 11.8;
        // Thermal nose cone cap
        if (x >= 131) dens = y < yTop + 5 ? 9.5 : 15.0;
        setPx(x, y + oy, bd(x, y + oy, dens), 5);
      }
    }

    // Dorsal cargo bay hatch & latches
    for (let x = 57; x <= 95; x++) {
      for (let y = 62; y <= 71; y++) {
        if (x === 57 || x === 95 || y === 71 || x === 76 || x === 75) {
          setPx(x, y + oy, 2, 200);
        } else {
          setPx(x, y + oy, bd(x, y + oy, y < 65 ? 0.0 : 3.2), 200);
        }
      }
    }
    const latchA = (t % 16) < 8;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
      setPx(66 + dx, 67 + oy + dy, latchA ? 1 : 2, 200);
      setPx(85 + dx, 67 + oy + dy, !latchA ? 1 : 2, 200);
    }

    // Dark cockpit glass wrapping forward nose with crisp diagonal shine
    for (let x = 101; x <= 125; x++) {
      const yT = 65 + Math.floor((x - 101) * 0.48);
      const yB = 78;
      for (let y = yT; y <= yB; y++) {
        if (x === 125 && y <= yT + 1) continue;
        if (x === 111 || x === 112) { setPx(x, y + oy, 2, 200); continue; }
        const glint = (y >= yT + 1 && y <= yT + 3 && x >= 104 && x <= 119) || (Math.abs((x - 106) + (y - yT)) <= 1 && y < yB - 2);
        setPx(x, y + oy, glint ? 1 : 2, 200);
      }
    }

    // Sequential side navigation lamps along fuselage flank
    const seq = Math.floor(t / 4) % 4;
    const lampXs = [55, 70, 85, 100];
    lampXs.forEach((lx, idx) => {
      const on = idx === seq || idx === ((seq + 3) % 4);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) === 3 && Math.abs(dy) === 2) { setPx(lx + dx, 82 + oy + dy, 2, 200); continue; }
          if (Math.abs(dx) === 3 || Math.abs(dy) === 2) setPx(lx + dx, 82 + oy + dy, 2, 200);
          else setPx(lx + dx, 82 + oy + dy, on ? 1 : bd(lx + dx, 82 + oy + dy, 10.5), 200);
        }
      }
    });

    // Near short swept delta wing angled downward (part 6)
    for (let y = 89; y <= 113; y++) {
      const k = (y - 89) / 24;
      const xL = Math.round(42 + k * 4);
      const xR = Math.round(104 - k * 31);
      for (let x = xL; x <= xR; x++) {
        let dens = 2.0;
        if (y <= 93) dens = 0.0;
        else if (y >= 108) dens = 14.5;
        else if (x >= xR - 8) dens = 12.2;
        else if (x >= xR - 12) dens = 7.4;
        else if (x <= xL + 6) dens = 4.6;
        if (y === 101 && x > xL + 8 && x < xR - 11) dens = 13.5;
        setPx(x, y + oy, bd(x, y + oy, dens), 6);
      }
    }
    // Wingtip marker lamp
    const wOn = (t % 12) < 6;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      setPx(69 + dx, 111 + oy + dy, wOn ? 1 : 2, 200);
    }

    flush();
    return canvas;
  };
})();
return orbital_shuttle_mono;
},
function(){
const asteroid_miner_ship_mono = (() => {
  // 小惑星採掘船 1-bit木版調　12fps・24コマ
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
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, shadeFn(px, py, dx, dy), lid);
          }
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
    const oy = Math.round(Math.sin(phase) * 2.8);
    const armShift = Math.round(Math.sin(phase * 2) * 2.4);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Rear thruster plume (left)
    const fLen = 11 + ((t % 4) < 2 ? 5 : 0);
    for (let j = 0; j < fLen; j++) {
      const x = 24 - j;
      const frac = j / fLen;
      const hw = Math.max(0, Math.round(5.0 * (1 - frac * 0.85)));
      for (let dy = -hw - 1; dy <= hw + 1; dy++) {
        if (Math.abs(dy) === hw + 1) {
          if ((j + t) % 2 === 0 && frac < 0.85) setGlow(x, 78 + oy + dy, 2);
          continue;
        }
        if (j >= fLen - 3 && ((j + dy + t) & 1)) continue;
        setGlow(x, 78 + oy + dy, bd(x, 78 + oy + dy, frac < 0.35 ? 0.0 : 6.4));
      }
    }

    // Upper far articulated work arm (part 1)
    drawBeam(76, 58 + oy, 98, 40 + oy + armShift, 3.6, (x, y, dx, dy) => bd(x, y, dy < 0 ? 3.5 : 11.4), 1);
    drawBeam(98, 40 + oy + armShift, 120, 47 + oy + armShift, 3.3, (x, y, dx, dy) => bd(x, y, dy < 0 ? 2.5 : 10.6), 1);
    // Upper pincer claw
    drawBeam(120, 47 + oy + armShift, 128, 43 + oy + armShift, 1.8, (x, y) => bd(x, y, 2.0), 2);
    drawBeam(120, 48 + oy + armShift, 127, 52 + oy + armShift, 1.8, (x, y) => bd(x, y, 10.5), 2);

    // Rear engine blocks (part 3)
    for (let y = 62; y <= 94; y++) {
      for (let x = 27; x <= 42; x++) {
        let dens = 8.4;
        if (x <= 32) dens = y < 74 ? 2.4 : 11.0;
        else if (y < 68) dens = 3.2;
        else if (y > 86) dens = 13.4;
        if (y >= 76 && y <= 80) dens = 15.2;
        setPx(x, y + oy, bd(x, y + oy, dens), 3);
      }
    }

    // Spinning silver conical drill nose (part 4)
    const spin = t % 6;
    for (let x = 100; x <= 139; x++) {
      const frac = (x - 100) / 39;
      const hw = Math.max(0, Math.round(16.5 * (1 - frac)));
      for (let dy = -hw; dy <= hw; dy++) {
        const spiral = ((x + dy * 1.15 - spin * 2.2) % 10 + 10) % 10;
        let dens = spiral < 2.5 ? 12.8 : spiral < 5.0 ? 6.2 : spiral < 8.0 ? 1.4 : 0.0;
        if (dy > hw - 5) dens += 4.2;
        if (dy < -hw + 5 && x < 128) dens -= 2.4;
        setPx(x, 78 + oy + dy, bd(x, 78 + oy + dy, dens), 4);
      }
    }
    // Drill mounting collar ring
    for (let y = 60; y <= 96; y++) {
      for (let x = 96; x <= 101; x++) {
        const dens = y < 70 ? 0.5 : y > 88 ? 13.8 : x < 99 ? 4.8 : 9.8;
        setPx(x, y + oy, bd(x, y + oy, dens), 5);
      }
    }
    // Crisp spark glint off drill tip
    if (t % 6 === 0 || t % 6 === 3) {
      for (const [gx, gy] of [[141, 74], [142, 73], [140, 72], [143, 75]]) {
        setGlow(gx, gy + oy, 2);
      }
      setGlow(140, 74 + oy, 1); setGlow(141, 73 + oy, 1);
    }

    // Main boxy yellow & gray mining hull (part 6)
    for (let y = 53; y <= 97; y++) {
      const cut = y < 60 || y > 90;
      const xL = cut ? 42 : 37;
      const xR = cut ? 94 : 98;
      for (let x = xL; x <= xR; x++) {
        let dens = 5.4;
        if (y <= 58) dens = x < 72 ? 0.4 : 2.6;
        else if (y <= 63) dens = 3.2;
        else if (y >= 88) dens = 11.4;
        else if (x >= 70) dens = y < 76 ? 3.8 : 6.4;
        // Rear ore cargo bay gray side plate
        if (x >= 42 && x <= 68 && y >= 61 && y <= 88) {
          if (x === 42 || x === 68 || y === 61 || y === 88) { setPx(x, y + oy, 2, 200); continue; }
          dens = y < 69 ? 2.4 : y > 81 ? 11.2 : 7.8;
          if (y === 74 || y === 75) dens = 13.8;
        }
        // Bold hazard diagonal stripes along lower skirt
        if (y >= 86 && y <= 91 && x >= 70 && x <= 94) {
          dens = (((x + y) >> 2) & 1) ? 1.0 : 15.8;
        }
        // Corner rivets
        if ((x === 72 || x === 92) && (y === 64 || y === 81)) {
          setPx(x, y + oy, 2, 200); setPx(x + 1, y + oy, 2, 200); continue;
        }
        setPx(x, y + oy, bd(x, y + oy, dens), 6);
      }
    }
    // Armored cockpit glass (upper right hull)
    for (let y = 62; y <= 74; y++) {
      for (let x = 74; x <= 92; x++) {
        if (x === 92 && y <= 63) continue;
        const glare = (y >= 64 && y <= 67 && x >= 76 && x <= 84) || (x === 76 && y === 68);
        if (y === 62 || y === 74 || x === 74 || x === 92) setPx(x, y + oy, 2, 200);
        else setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }
    // Roof work beacon lamp
    const lightOn = (t % 8) < 4;
    for (let x = 59; x <= 71; x++) setPx(x, 51 + oy, 2, 7), setPx(x, 52 + oy, bd(x, 52 + oy, 4.0), 7);
    for (let dy = 0; dy < 5; dy++) {
      for (let dx = 0; dx < 6; dx++) {
        setPx(62 + dx, 46 + oy + dy, lightOn ? 1 : bd(62 + dx, 46 + oy + dy, 10.2), 7);
      }
    }
    if (lightOn) {
      for (const [rx, ry] of [[-7, 0], [11, 0], [2, -6], [-4, -5], [8, -5]]) {
        setGlow(62 + rx, 47 + oy + ry, 2);
      }
    }
    // Front lower headlight
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 3; dx++) {
      setPx(95 + dx, 79 + oy + dy, lightOn ? 1 : bd(95 + dx, 79 + oy + dy, 9.0), 200);
    }

    // Near foreground articulated work arm (part 8)
    drawBeam(72, 91 + oy, 94, 112 + oy - armShift, 4.2, (x, y, dx, dy) => bd(x, y, dy < -1 ? 1.2 : dy > 1 ? 12.2 : 5.4), 8);
    drawBeam(94, 112 + oy - armShift, 120, 106 + oy - armShift, 3.8, (x, y, dx, dy) => bd(x, y, dy < -1 ? 0.6 : dy > 1 ? 11.4 : 4.8), 8);
    // Heavy pivot joint hub
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) setPx(94 + dx, 112 + oy - armShift + dy, bd(94 + dx, 112 + oy - armShift + dy, dx + dy < -1 ? 1.0 : 10.4), 9);
    }
    // Lower pincer claw
    drawBeam(120, 105 + oy - armShift, 128, 101 + oy - armShift, 2.0, (x, y) => bd(x, y, 1.0), 9);
    drawBeam(120, 107 + oy - armShift, 128, 112 + oy - armShift, 2.0, (x, y) => bd(x, y, 10.2), 9);

    flush();
    return canvas;
  };
})();
return asteroid_miner_ship_mono;
},
function(){
const solar_sail_craft_mono = (() => {
  // 太陽帆宇宙船 1-bit木版調　12fps・36コマ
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
  function drawLine(x0, y0, x1, y1, r, shadeFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, shadeFn(px, py, dx, dy), lid);
          }
        }
      }
    }
  }
  function fillTri(x0, y0, x1, y1, x2, y2, shadeFn, lid) {
    const minX = Math.max(6, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 7, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(6, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 7, Math.ceil(Math.max(y0, y1, y2)));
    const denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / denom;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / denom;
        const g = 1 - a - b;
        if (a >= -0.008 && b >= -0.008 && g >= -0.008) {
          setPx(x, y, shadeFn(x, y), lid);
        }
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
    const phase = (t / N) * Math.PI * 2;
    const tilt = Math.sin(phase) * 0.085;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const wave = (t / N) * 2.0;
    const ox = 72, oy = 78;
    const sc = 2.08;
    function rot(lx, ly) {
      return [ox + (lx * cosA - ly * sinA) * sc, oy + (lx * sinA + ly * cosA) * sc];
    }

    ink.fill(0); part.fill(0);

    const [tx, ty] = rot(-3, -27);
    const [bx, by] = rot(1, 27);
    const [lx, ly] = rot(-25, 1);
    const [rx, ry] = rot(16, -2);
    const [mx, my] = rot(-2, 0);

    const ripplePos = ((wave % 1) * 190) - 20;
    function sailShader(baseDens) {
      return (x, y) => {
        const u = x + y * 0.85;
        const dist = Math.abs(u - (56 + ripplePos));
        let d = baseDens;
        // Fine engraved thin-film panel grid rotated with sail
        const dx = x - mx, dy = y - my;
        const lu = dx * cosA + dy * sinA;
        const lv = -dx * sinA + dy * cosA;
        if ((Math.abs(Math.round(lu)) % 18 === 0 && Math.abs(lu) > 6) ||
            (Math.abs(Math.round(lv)) % 18 === 0 && Math.abs(lv) > 6)) {
          d += 4.2;
        }
        // Flowing luminous diagonal sunlight ripple across golden foil
        if (dist < 4.5) d = 0.0;
        else if (dist < 11.5) d = Math.min(d, 1.4);
        else if (dist < 18.0) d = Math.min(d, Math.max(0, d - 3.6));
        return bd(x, y, d);
      };
    }

    // Four faceted diamond sail quadrants (different tone values like woodcut gold)
    fillTri(mx, my, tx, ty, lx, ly, sailShader(5.8), 1);
    fillTri(mx, my, tx, ty, rx, ry, sailShader(2.8), 2);
    fillTri(mx, my, lx, ly, bx, by, sailShader(8.6), 3);
    fillTri(mx, my, bx, by, rx, ry, sailShader(11.6), 4);

    // Metallic cross-spar ribs radiating from central hub
    drawLine(mx, my, tx, ty, 2.0, (x, y, dx, dy) => bd(x, y, dx < 0 ? 0.5 : 8.5), 5);
    drawLine(mx, my, bx, by, 2.0, (x, y, dx, dy) => bd(x, y, dx < 0 ? 2.5 : 10.5), 5);
    drawLine(mx, my, lx, ly, 2.0, (x, y, dx, dy) => bd(x, y, dy < 0 ? 1.0 : 9.5), 5);
    drawLine(mx, my, rx, ry, 2.0, (x, y, dx, dy) => bd(x, y, dy < 0 ? 0.5 : 9.5), 5);
    // Secondary diagonal tension ribs
    drawLine(mx, my, (tx + lx) * 0.5, (ty + ly) * 0.5, 0.9, () => 2, 200);
    drawLine(mx, my, (bx + rx) * 0.5, (by + ry) * 0.5, 0.9, () => 2, 200);

    // Slender right-facing silver probe boom piercing out from center
    const [p0x, p0y] = rot(-14, 0);
    const [p1x, p1y] = rot(30, 0);
    drawLine(p0x, p0y, p1x, p1y, 3.0, (x, y, dx, dy) => bd(x, y, dy < -0.5 ? 0.0 : dy > 1.2 ? 12.2 : 4.2), 6);

    // Rear tail stabilizer finlets
    const [rf1x, rf1y] = rot(-19, -5.5);
    const [rf2x, rf2y] = rot(-19, 5.5);
    drawLine(p0x, p0y, rf1x, rf1y, 1.8, (x, y) => bd(x, y, 2.0), 7);
    drawLine(p0x, p0y, rf2x, rf2y, 1.8, (x, y) => bd(x, y, 9.5), 7);

    // Central octagonal silver hub housing
    const [hx, hy] = rot(-1, 0);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 13) continue;
        let dens = dy < -3 ? 0.4 : dy > 4 ? 11.4 : dx < -1 ? 3.2 : 7.0;
        if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) dens = 14.0;
        setPx(hx + dx, hy + dy, bd(hx + dx, hy + dy, dens), 8);
      }
    }

    // Forward silver sensor pod & blinking optical eye on nose tip
    const [nx, ny] = rot(28, 0);
    const eyeOn = (t % 18) < 9;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 9.5) continue;
        let dens = dy < -1 ? 0.4 : dy > 2 ? 10.6 : 4.8;
        if (dx >= 1 && Math.abs(dy) <= 3 && Math.hypot(dx - 2.5, dy) <= 2.8) {
          setPx(nx + dx, ny + dy, eyeOn ? 1 : 2, 200);
          continue;
        }
        setPx(nx + dx, ny + dy, bd(nx + dx, ny + dy, dens), 9);
      }
    }

    flush();
    return canvas;
  };
})();
return solar_sail_craft_mono;
},
function(){
const space_cargo_tug_mono = (() => {
  // 宇宙貨物タグ船 1-bit木版調　12fps・24コマ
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
  function drawHexPod(cx, cy, lit, lid) {
    for (let dy = -17; dy <= 17; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 8 ? 11 : Math.max(4, Math.round(11 - (ad - 8) * 0.72));
      for (let dx = -hw; dx <= hw; dx++) {
        let dens = 6.4;
        if (dy <= -13 || (dy < -4 && dx < 4)) dens = 2.0;
        else if (dy >= 11 || dx >= hw - 2) dens = 11.4;
        if (dy === -15 && dx <= 4) dens = 0.0;
        if (dy === -9 || dy === -8 || dy === 8 || dy === 9) dens = dx < 0 ? 11.2 : 14.5; // heavy rib seam
        if (Math.abs(dy) >= 4 && Math.abs(dy) <= 5 && Math.abs(dx) <= 7) dens = 15.2;
        if (dy >= -12 && dy <= -10 && dx >= -7 && dx <= -3) dens = 3.2;
        if (dy >= 10 && dy <= 12 && dx >= 3 && dx <= 7) dens = 9.8;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
      }
    }
    // Side status lamp pulsing sequentially
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 4 || Math.abs(dy) === 3) {
          setPx(cx + dx, cy + dy, 2, 200);
        } else {
          setPx(cx + dx, cy + dy, lit ? 1 : bd(cx + dx, cy + dy, 12.0), 200);
        }
      }
    }
    if (lit) {
      setGlow(cx, cy - 6, 1); setGlow(cx - 1, cy - 6, 2); setGlow(cx + 1, cy - 6, 2);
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
    const oy = Math.round(Math.sin(phase) * 2.5);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Pulsing blue propulsion flame on left
    const fl = 11 + Math.round(pulse * 7);
    for (let j = 0; j < fl; j++) {
      const x = 24 - j;
      const frac = j / Math.max(1, fl - 1);
      const hw = Math.max(1, Math.round(7.5 * (1 - frac * 0.72)));
      for (let dy = -hw - 1; dy <= hw + 1; dy++) {
        if (Math.abs(dy) === hw + 1) {
          if ((j + t + (dy > 0 ? 1 : 0)) % 2 === 0 && frac < 0.85) setGlow(x, 78 + oy + dy, 2);
          continue;
        }
        if (frac > 0.65 && ((j + dy + t) & 1)) continue;
        const dens = frac < 0.35 && Math.abs(dy) < hw - 1 ? 0.0 : frac < 0.68 ? 3.2 : 9.4;
        setGlow(x, 78 + oy + dy, bd(x, 78 + oy + dy, dens));
      }
    }

    // Central steel coupling spine beam
    for (let x = 29; x <= 112; x++) {
      for (let y = 73; y <= 83; y++) {
        let dens = y <= 75 ? 1.2 : y >= 81 ? 13.8 : 7.8;
        if ((x % 6 === 0) && y > 74 && y < 82) dens = 15.0;
        setPx(x, y + oy, bd(x, y + oy, dens), 1);
      }
    }
    // Rear engine thruster bell housing
    for (let dy = -11; dy <= 11; dy++) {
      for (let x = 25; x <= 34; x++) {
        let dens = x <= 26 ? 0.4 : dy < -4 ? 1.6 : dy > 5 ? 13.8 : 7.4;
        if (x >= 33) dens = 15.0;
        setPx(x, 78 + oy + dy, bd(x, 78 + oy + dy, dens), 2);
      }
    }

    // Three linked hexagonal cargo containers trailing behind tug
    const seq = Math.floor(t / 4) % 3;
    drawHexPod(46, 78 + oy, seq === 0, 3);
    drawHexPod(74, 78 + oy, seq === 1, 4);
    drawHexPod(102, 78 + oy, seq === 2, 5);

    // Right-facing orange command tug unit
    for (let y = 55; y <= 101; y++) {
      const k = Math.abs(y - 78) / 23;
      const xL = y < 61 || y > 95 ? 116 : 112;
      const xR = Math.round(142 - Math.pow(k, 2.2) * 6);
      for (let x = xL; x <= xR; x++) {
        let dens = 8.4;
        if (y <= 61) dens = x < 131 ? 1.2 : 4.2;
        else if (y <= 67) dens = 4.6;
        else if (y >= 92) dens = 12.6;
        else if (x >= xR - 4 && y > 74) dens = 12.2;
        // Bold bright armored stripe band
        if (y >= 86 && y <= 89) dens = y === 89 ? 11.0 : 0.8;
        setPx(x, y + oy, bd(x, y + oy, dens), 6);
      }
    }
    // Curved dark cockpit canopy with sharp glass glare
    for (let y = 63; y <= 78; y++) {
      for (let x = 125; x <= 138; x++) {
        if (x === 138 && (y <= 64 || y >= 77)) continue;
        if (y === 63 || y === 78 || x === 125 || x === 138) {
          setPx(x, y + oy, 2, 200);
          continue;
        }
        const glare = (y >= 65 && y <= 68 && x >= 127 && x <= 133) || (x === 128 && y === 69);
        setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }
    // Roof comms antenna stub & maneuver thrusters
    for (let y = 47; y <= 54; y++) setPx(120, y + oy, 1, 7), setPx(121, y + oy, 2, 7);
    const antOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(121 + dx, 46 + oy + dy, antOn ? 1 : 2, 7);
    }
    for (const ty of [52, 102]) {
      for (let x = 117; x <= 125; x++) {
        setPx(x, ty + oy, 1, 7); setPx(x, ty + 1 + oy, 2, 7);
      }
    }

    flush();
    return canvas;
  };
})();
return space_cargo_tug_mono;
},
function(){
const cyber_delivery_van_mono = (() => {
  // サイバー配達車 1-bit木版調　12fps・24コマ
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
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase * 2) * 2.8);
    const pulse = Math.sin(phase * 2 + 0.5) * 0.5 + 0.5;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Blue pulsing hover jets under body
    const jetLen = 9 + Math.round(pulse * 8);
    for (const jx of [42, 110]) {
      for (let j = 0; j < jetLen; j++) {
        const y = 104 + oy + j;
        const frac = j / Math.max(1, jetLen - 1);
        const hw = Math.max(2, Math.round(11 - frac * 7.5));
        for (let dx = -hw - 1; dx <= hw + 1; dx++) {
          if (Math.abs(dx) === hw + 1) {
            if ((j + t) % 2 === 0 && frac < 0.88) setGlow(jx + dx, y, 2);
            continue;
          }
          if (frac > 0.68 && ((dx + j + t) & 1)) continue;
          const dens = frac < 0.35 && Math.abs(dx) < hw - 2 ? 0.0 : frac < 0.72 ? 4.4 : 10.6;
          setGlow(jx + dx, y, bd(jx + dx, y, dens));
        }
      }
    }

    // Low roof fairing pod (part 1)
    for (let y = 39; y <= 44; y++) {
      for (let x = 38; x <= 102; x++) {
        setPx(x, y + oy, bd(x, y + oy, y <= 41 ? 1.8 : 7.8), 1);
      }
    }

    // Angular boxy wheelless hover van chassis (part 2)
    for (let y = 44; y <= 98; y++) {
      let xL = 21, xR = 136;
      if (y < 47) { xL = 25 + (47 - y) * 2; xR = 119 - (47 - y) * 2; }
      else if (y < 68) { xR = 119 + Math.floor((y - 47) * 0.76); }
      else if (y > 92) { xL = 21 + (y - 92); xR = 136 - (y - 92); }
      for (let x = xL; x <= xR; x++) {
        let dens = 10.4; // dark gray metallic hull
        if (y <= 49) dens = x < 88 ? 2.4 : 5.4;
        else if (y <= 53) dens = 6.2;
        else if (y >= 89) dens = 14.5;
        else if (x <= xL + 6 || x >= xR - 6) dens = 13.0;
        // Door & cargo panel seams
        if (x === 98 && y > 50 && y < 94) { setPx(x, y + oy, 2, 200); continue; }
        if (x === 46 && y > 53 && y < 88) dens = 14.5;
        setPx(x, y + oy, bd(x, y + oy, dens), 2);
      }
    }

    // Angled sleek windshield with sharp white glare
    for (let y = 50; y <= 70; y++) {
      const xL = 106;
      const xR = Math.min(132, 117 + Math.floor((y - 49) * 0.75));
      for (let x = xL; x <= xR; x++) {
        if (y === 50 || y === 70 || x === xL || x === xR) { setPx(x, y + oy, 2, 200); continue; }
        const glare = (y >= 53 && y <= 59 && Math.abs((x - 110) + (y - 53) * 0.6) <= 2.2);
        setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }

    // Flowing dual horizontal neon accent bands along lower hull
    const flow = t % 12;
    for (let x = 23; x <= 132; x++) {
      const cLit = ((x + flow * 4) % 20) < 6;
      const pLit = ((x - flow * 4 + 80) % 24) < 6;
      setPx(x, 80 + oy, 1, 200);
      setPx(x, 81 + oy, cLit ? 1 : bd(x, 81 + oy, 6.2), 200);
      setPx(x, 82 + oy, 2, 200);
      setPx(x, 85 + oy, pLit ? 1 : 2, 200);
      setPx(x, 86 + oy, pLit ? 1 : bd(x, 86 + oy, 8.8), 200);
      setPx(x, 87 + oy, 2, 200);
    }

    // Side status monitor screen with animated equalizer bars (no text)
    for (let y = 55; y <= 75; y++) {
      for (let x = 33; x <= 88; x++) {
        setPx(x, y + oy, 2, 200);
      }
    }
    for (let b = 0; b < 5; b++) {
      const bx = 39 + b * 9;
      const h = 4 + ((Math.round(Math.sin(phase * 2 + b * 1.1) * 5 + 6)) % 12);
      for (let j = 0; j < h; j++) {
        const col = (j >= 8) ? bd(bx, 72 - j, 4.0) : 1;
        for (let dx = 0; dx < 5; dx++) setPx(bx + dx, 72 + oy - j, col, 200);
      }
    }

    // Tail bar lamp & bright headlight blade
    for (let y = 63; y <= 76; y++) {
      setPx(21, y + oy, y >= 67 && y <= 71 ? 1 : bd(21, y, 6.0), 200);
      setPx(22, y + oy, 1, 200);
    }
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 4; dx++) {
      setPx(132 + dx, 74 + oy + dy, 1, 200);
    }

    // Recessed underside hover nozzle pods
    for (const px of [31, 99]) {
      for (let x = px; x <= px + 22; x++) {
        setPx(x, 98 + oy, 2, 3);
        setPx(x, 99 + oy, bd(x, 99 + oy, x > px + 3 && x < px + 19 ? 5.2 : 13.0), 3);
        setPx(x, 101 + oy, x > px + 4 && x < px + 18 ? 1 : 2, 3);
        setPx(x, 102 + oy, x > px + 5 && x < px + 17 ? 1 : 2, 3);
      }
    }

    flush();
    return canvas;
  };
})();
return cyber_delivery_van_mono;
},
function(){
const neon_cyber_bike_mono = (() => {
  // ネオン電脳バイク 1-bit木版調　12fps・24コマ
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
  function drawHublessWheel(cx, cy, rOut, rIn, spinPhase, lid) {
    for (let dy = -rOut; dy <= rOut; dy++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn) continue;
        if (d >= rOut - 5.2) {
          // Dark glossy rubber tire rim with sharp top highlight
          const glare = dy < -rOut * 0.5 && dx > -10 && dx < 4 && d < rOut - 1.5 && d > rOut - 3.6;
          setPx(cx + dx, cy + dy, glare ? 1 : bd(cx + dx, cy + dy, dy < 0 ? 12.6 : 15.2), lid);
        } else {
          // Rapidly spinning radiant light rim ring
          const ang = Math.atan2(dy, dx);
          const wave = ((ang + spinPhase) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const mod = wave % Math.PI;
          const dens = mod < 0.85 ? 0.0 : mod < 1.75 ? 4.4 : 11.2;
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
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
    const oy = (t & 1) ? 0 : -2;
    const spin = (t / N) * Math.PI * 4;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Flowing light-ribbon streaks racing backward under bike
    const shift = (t * 8) % 42;
    for (let x = 14; x <= 134; x++) {
      const k = (x + shift) % 42;
      if (k < 21) {
        setGlow(x, 111, k < 17 ? 1 : 2);
        setGlow(x, 112, 2);
      } else if (k >= 25 && k < 38) {
        setGlow(x, 114, 2);
        setGlow(x, 113, k < 35 ? 1 : 2);
      }
    }

    // Rear & front hubless glowing wheels
    drawHublessWheel(39, 89 + oy, 23, 12, spin, 1);
    drawHublessWheel(117, 89 + oy, 23, 12, spin + 0.8, 2);

    // Sleek low obsidian chassis sweeping over both wheels
    for (let x = 23; x <= 136; x++) {
      let yTop, yBot;
      if (x < 51) {
        const u = (x - 23) / 28;
        yTop = Math.round(61 + u * 13);
        yBot = Math.round(76 + u * 21);
      } else if (x < 85) {
        const u = (x - 51) / 34;
        yTop = Math.round(74 - u * 9);
        yBot = 100;
      } else if (x < 119) {
        const u = (x - 85) / 34;
        yTop = Math.round(59 - Math.sin(u * Math.PI) * 6.5);
        yBot = Math.round(96 - u * 19);
      } else {
        const u = (x - 119) / 17;
        yTop = Math.round(59 + u * 17);
        yBot = Math.round(76 + u * 9);
      }
      for (let y = yTop; y <= yBot; y++) {
        if (Math.hypot(x - 39, y - 89) < 19.8 && x < 59 && y > 70) continue;
        if (Math.hypot(x - 117, y - 89) < 19.8 && x > 97 && y > 70) continue;
        let dens = 14.5;
        if (y <= yTop + 2) dens = 0.0; // crisp specular rim line on black body
        else if (y <= yTop + 5) dens = 5.4;
        else if (y <= yTop + 9) dens = 10.6;
        if (x >= 63 && x <= 97 && y >= 85 && y <= 94) dens = 16.0; // recessed engine core
        setPx(x, y + oy, bd(x, y + oy, dens), 3);
      }
    }

    // Angled sleek windscreen cowl
    for (let x = 94; x <= 113; x++) {
      const yt = 51 + Math.floor((x - 94) * 0.44);
      for (let y = yt; y <= 60; y++) {
        const col = (y <= yt + 1 || (y === yt + 2 && x < 104)) ? 1 : 2;
        setPx(x, y + oy, col, 4);
      }
    }

    // Glowing side neon trim pipes racing along chassis flanks
    const pulseShift = (t * 4) % 24;
    for (let x = 55; x <= 100; x++) {
      const hot = ((x + pulseShift) % 24) < 7;
      setPx(x, 82 + oy, hot ? 1 : bd(x, 82 + oy, 6.2), 200);
      setPx(x, 83 + oy, 1, 200);
      setPx(x, 95 + oy, hot ? 1 : bd(x, 95 + oy, 8.2), 200);
      setPx(x, 96 + oy, 1, 200);
    }

    // Tail laser strip & bright front headlight blade
    for (let dx = 0; dx < 5; dx++) setPx(23 + dx, 63 + oy, 1, 200), setPx(24 + dx, 64 + oy, 1, 200);
    for (let dx = 0; dx < 6; dx++) setPx(129 + dx, 74 + oy, 1, 200), setPx(130 + dx, 75 + oy, 1, 200);

    // Tiny speed exhaust sparks behind rear wheel
    if (t % 3 === 0) { setGlow(14, 87 + oy, 2); setGlow(15, 87 + oy, 1); setGlow(16, 87 + oy, 2); }
    if (t % 4 === 0) { setGlow(12, 78 + oy, 2); setGlow(13, 78 + oy, 1); setGlow(14, 78 + oy, 2); }

    flush();
    return canvas;
  };
})();
return neon_cyber_bike_mono;
},
function(){
const hover_taxi_mono = (() => {
  // 空中ホバータクシー 1-bit木版調　12fps・24コマ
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
  function drawNozzle(cx, cy, jetLen, t, lid) {
    for (let j = 0; j < jetLen; j++) {
      const y = cy + 6 + j;
      const frac = j / Math.max(1, jetLen - 1);
      const hw = Math.max(2, Math.round(7.4 - frac * 5.2));
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        if (Math.abs(dx) === hw + 1) {
          if ((j + t) % 2 === 0 && frac < 0.88) setGlow(cx + dx, y, 2);
          continue;
        }
        if (frac > 0.65 && ((dx + j + t) & 1)) continue;
        setGlow(cx + dx, y, bd(cx + dx, y, frac < 0.35 && Math.abs(dx) < hw - 1 ? 0.0 : frac < 0.72 ? 4.4 : 9.8));
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      const hw = Math.abs(dy) >= 4 ? 7 : 9;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dy < -1 ? 2.2 : dy >= 3 ? 13.8 : 7.8), lid);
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
    const oy = Math.round(Math.sin(phase) * 3.0);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const jLen = 9 + Math.round(pulse * 8);
    ink.fill(0); part.fill(0); glow.fill(0);

    // Back pair of hover nozzles
    drawNozzle(51, 98 + oy, Math.max(6, jLen - 2), t, 1);
    drawNozzle(106, 98 + oy, Math.max(6, jLen - 2), t + 1, 2);

    // Rounded vivid yellow taxi body (part 3)
    for (let y = 47; y <= 98; y++) {
      let xL = 23, xR = 133;
      if (y < 71) {
        const u = (71 - y) / 24;
        xL = Math.round(28 + u * 16);
        xR = Math.round(121 - u * 24);
      } else if (y === 71 || y === 72) { xL = 25; xR = 128; }
      else if (y === 73 || y === 74) { xL = 23; xR = 131; }
      else if (y >= 93) { xL = 26 + (y - 93) * 3; xR = 130 - (y - 93) * 3; }
      for (let x = xL; x <= xR; x++) {
        let dens = 4.2; // bright yellow halftone
        if (y <= 52) dens = x < 82 ? 0.0 : 2.0;
        else if (y >= 73 && y <= 76) dens = x < 90 ? 0.0 : 2.2;
        else if (y >= 89) dens = 10.6;
        else if (y >= 84) dens = 6.8;
        else if (x <= xL + 4 || x >= xR - 4) dens = 7.4;
        if ((x === 59 || x === 95) && y > 69 && y < 93) dens = 12.2;
        setPx(x, y + oy, bd(x, y + oy, dens), 3);
      }
    }

    // Crisp black & white taxi checkerboard stripe along side flank
    for (let y = 79; y <= 86; y++) {
      const row = Math.floor((y - 79) / 4);
      for (let x = 27; x <= 127; x++) {
        const col = Math.floor((x - 27) / 6);
        setPx(x, y + oy, ((row + col) & 1) ? 1 : 2, 200);
      }
    }

    // Curved side & front cabin panes with pillars and crisp glare
    for (let y = 53; y <= 69; y++) {
      const u = (69 - y) / 16;
      const xL = Math.round(38 + u * 11);
      const xR = Math.round(112 - u * 15);
      for (let x = xL; x <= xR; x++) {
        if ((x >= 61 && x <= 64) || (x >= 88 && x <= 91)) continue;
        if (y === 53 || y === 69 || x === xL || x === xR) { setPx(x, y + oy, 2, 200); continue; }
        const glare = (y >= 55 && y <= 59 && ((x >= 50 && x <= 57) || (x >= 69 && x <= 82) || (x >= 97 && x <= 104)));
        setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }

    // Blinking roof taxi beacon (no text)
    const beaconOn = (t % 12) < 6;
    for (let x = 65; x <= 84; x++) {
      for (let y = 38; y <= 46; y++) {
        if (y === 38 && (x === 65 || x === 84)) continue;
        setPx(x, y + oy, y >= 45 ? 2 : beaconOn ? 1 : bd(x, y + oy, 9.8), 4);
      }
    }
    if (beaconOn) {
      for (const [rx, ry] of [[74, 33], [61, 41], [88, 41], [65, 35], [84, 35]]) {
        setGlow(rx, ry + oy, 2);
        setGlow(rx, ry + 1 + oy, 1);
      }
    }

    // Tail lamp & bright headlights
    for (let y = 76; y <= 81; y++) setPx(24, y + oy, 1, 200);
    for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 4; dx++) {
      setPx(129 + dx, 76 + oy + dy, 1, 200);
    }

    // Front chunky corner hover nozzles
    drawNozzle(38, 96 + oy, jLen, t + 2, 5);
    drawNozzle(118, 96 + oy, jLen, t + 3, 6);

    flush();
    return canvas;
  };
})();
return hover_taxi_mono;
},
function(){
const cyber_police_cruiser_mono = (() => {
  // 電脳パトロール車 1-bit木版調　12fps・24コマ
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
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 2.8);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const redOn = (t % 12) < 6;
    ink.fill(0); part.fill(0); glow.fill(0);

    // Blue hover propulsion plumes underneath
    const fl = 9 + Math.round(pulse * 8);
    for (const px of [40, 108]) {
      for (let j = 0; j < fl; j++) {
        const y = 101 + oy + j;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(2, Math.round(10.5 - frac * 7.5));
        for (let dx = -hw - 1; dx <= hw + 1; dx++) {
          if (Math.abs(dx) === hw + 1) {
            if ((j + t) % 2 === 0 && frac < 0.88) setGlow(px + dx, y, 2);
            continue;
          }
          if (frac > 0.65 && ((dx + j + t) & 1)) continue;
          setGlow(px + dx, y, bd(px + dx, y, frac < 0.35 && Math.abs(dx) < hw - 2 ? 0.0 : frac < 0.72 ? 4.4 : 10.6));
        }
      }
    }

    // Angular rear stabilizer fin (part 1)
    for (let y = 45; y <= 71; y++) {
      const k = (y - 45) / 26;
      const xL = Math.round(18 + k * 4);
      const xR = Math.round(31 + k * 8);
      for (let x = xL; x <= xR; x++) {
        setPx(x, y + oy, bd(x, y + oy, x <= xL + 3 ? 2.4 : y < 51 ? 10.2 : 14.5), 1);
      }
    }

    // Sharp wedge-shaped white & black futuristic cruiser hull (part 2)
    for (let y = 53; y <= 96; y++) {
      let xL = 21, xR = 136;
      if (y < 73) {
        const u = (73 - y) / 20;
        xL = Math.round(30 + u * 15);
        xR = Math.round(117 - u * 31);
      } else if (y <= 74) { xL = 24; xR = 126; }
      else if (y <= 76) { xL = 22; xR = 132; }
      else if (y > 90) { xL = 24 + (y - 90) * 3; xR = 134 - (y - 90) * 3; }
      for (let x = xL; x <= xR; x++) {
        const isWhite = x >= 57 && x <= 98;
        let dens = isWhite
          ? (y <= 75 ? 0.0 : y >= 89 ? 5.2 : 1.4)
          : (y <= 75 ? 6.2 : y >= 89 ? 15.2 : 13.0);
        if (y === 85 || y === 86) dens = isWhite ? 12.2 : 1.0; // crisp patrol stripe
        if (x === 57 || x === 98) { setPx(x, y + oy, 2, 200); continue; }
        setPx(x, y + oy, bd(x, y + oy, dens), 2);
      }
    }

    // Wrap-around dark sharp angular cockpit canopy
    for (let y = 57; y <= 71; y++) {
      const u = (71 - y) / 14;
      const xL = Math.round(43 + u * 11);
      const xR = Math.round(109 - u * 19);
      for (let x = xL; x <= xR; x++) {
        if (x >= 70 && x <= 73) continue;
        if (y === 57 || y === 71 || x === xL || x === xR) { setPx(x, y + oy, 2, 200); continue; }
        const glare = (y >= 59 && y <= 63 && ((x >= 52 && x <= 64) || (x >= 77 && x <= 88)));
        setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }

    // Hover thruster cowling pods tucked beneath chassis
    for (const cx of [40, 108]) {
      for (let x = cx - 11; x <= cx + 11; x++) {
        setPx(x, 96 + oy, 2, 3);
        setPx(x, 98 + oy, Math.abs(x - cx) < 8 ? 1 : 2, 3);
        setPx(x, 99 + oy, Math.abs(x - cx) < 7 ? 1 : 2, 3);
      }
    }

    // Tail red lamp & aggressive front headlight blade
    for (let y = 76; y <= 80; y++) setPx(22, y + oy, 1, 200), setPx(23, y + oy, bd(23, y, 7.0), 200);
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 7; dx++) {
      setPx(127 + dx, 76 + oy + dy, 1, 200);
    }

    // Alternating red/blue roof lightbar
    for (let x = 57; x <= 86; x++) {
      const isLeft = x < 72;
      const lit = isLeft ? redOn : !redOn;
      for (let y = 47; y <= 52; y++) {
        if (y === 52 || x === 72) { setPx(x, y + oy, 2, 4); continue; }
        setPx(x, y + oy, lit ? 1 : bd(x, y + oy, 11.4), 4);
      }
    }
    // Crisp radiating siren flash lines above active side
    const fx = redOn ? 64 : 79;
    for (const [rx, ry] of [[-9, -3], [-6, -7], [0, -9], [6, -7], [9, -3]]) {
      setGlow(fx + rx, 46 + oy + ry, 2);
      setGlow(fx + Math.round(rx * 0.7), 46 + oy + Math.round(ry * 0.7), 2);
      setGlow(fx + rx, 45 + oy + ry, 1);
    }

    flush();
    return canvas;
  };
})();
return cyber_police_cruiser_mono;
},
function(){
const mars_habitat_crawler_mono = (() => {
  // 惑星移動基地車 1-bit木版調　12fps・24コマ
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
  function drawBeam(x0, y0, x1, y1, r, colFn, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.25) setPx(cx + dx, cy + dy, colFn(cx + dx, cy + dy), lid);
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
    const phase = (t / N) * Math.PI * 2;
    const oy = (t % 6 === 0 || t % 6 === 3) ? -2 : 0;
    const dishSwing = Math.round(Math.sin(phase) * 7.0);
    ink.fill(0); part.fill(0);

    // Lower armored dark suspension chassis rail (part 1)
    for (let y = 89; y <= 105; y++) {
      for (let x = 21; x <= 134; x++) {
        let dens = y === 89 ? 2.4 : y >= 100 ? 14.5 : 10.6;
        if (x === 44 || x === 78 || x === 112) dens = 15.0;
        setPx(x, y + oy, bd(x, y + oy, dens), 1);
      }
    }

    // Swaying roof parabolic comms dish (part 2)
    const mastX = 59;
    drawBeam(mastX, 49 + oy, mastX + Math.round(dishSwing * 0.4), 34 + oy, 1.8, (x) => x < mastX ? 1 : 2, 2);
    const dxCenter = mastX + dishSwing;
    for (let dy = -7; dy <= 7; dy++) {
      const span = 11 - Math.abs(dy);
      for (let dx = -span; dx <= span; dx++) {
        if (Math.abs(dy) >= 6 && Math.abs(dx) > 5) continue;
        const dens = dy < -2 ? 0.0 : dx < -1 ? 2.4 : 11.4;
        setPx(dxCenter + dx, 30 + oy + dy, bd(dxCenter + dx, 30 + oy + dy, dens), 3);
      }
    }
    setPx(dxCenter + Math.sign(dishSwing || 1) * 2, 24 + oy, 2, 3);
    setPx(dxCenter + Math.sign(dishSwing || 1) * 2, 23 + oy, 1, 3);

    // Big faceted white polygonal habitat module (part 4)
    for (let y = 49; y <= 90; y++) {
      let xL = 21, xR = 136;
      if (y <= 51) { xL = 34; xR = 111; }
      else if (y <= 53) { xL = 27; xR = 117; }
      else if (y < 62) { xL = 21 + Math.max(0, 56 - y); xR = 117 + (y - 53); }
      else if (y < 77) { xR = 126 + Math.floor((y - 62) * 0.65); }
      else if (y > 85) { xL = 23; xR = 134; }
      for (let x = xL; x <= xR; x++) {
        let dens = 1.6;
        if (y <= 54) dens = x < 90 ? 0.0 : 1.0;
        else if (y <= 60) dens = 0.6;
        else if (y >= 82) dens = 5.4;
        else if (x <= xL + 3) dens = 0.4;
        // Faceted vertical habitat ribbing seams
        if ((x === 46 || x === 74 || x === 102) && y > 52 && y < 86) dens = 11.8;
        // Bold mission orange flank stripe
        if (y >= 76 && y <= 79) dens = y >= 78 ? 11.2 : 6.2;
        setPx(x, y + oy, bd(x, y + oy, dens), 4);
      }
    }

    // Round side crew portholes with crisp glass glint
    for (const wx of [34, 60, 87]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.3) continue;
        if (d > 4.0) setPx(wx + dx, 66 + oy + dy, 2, 200);
        else setPx(wx + dx, 66 + oy + dy, (dx <= 0 && dy <= 0 && dx + dy >= -3) ? 1 : 2, 200);
      }
    }

    // Forward armored command cockpit windshield
    for (let y = 57; y <= 73; y++) {
      const xR = Math.min(132, 118 + Math.floor((y - 55) * 0.72));
      for (let x = 108; x <= xR; x++) {
        if (y === 57 || y === 73 || x === 108 || x === xR) { setPx(x, y + oy, 2, 200); continue; }
        if (x >= 118 && x <= 120) { setPx(x, y + oy, 1, 200); continue; }
        const glare = (y >= 60 && y <= 64 && x <= 116);
        setPx(x, y + oy, glare ? 1 : 2, 200);
      }
    }

    // Headlamp & blinking roof marker
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) {
      setPx(133 + dx, 78 + oy + dy, 1, 200);
    }
    const mkOn = (t % 12) < 6;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) setPx(102 + dx, 46 + oy + dy, mkOn ? 1 : 2, 5);
    }

    // Six thick rotating metal-mesh rover wheels
    const wheelXs = [26, 47, 68, 89, 110, 131];
    const rot = (t / N) * Math.PI * 2;
    for (let i = 0; i < 6; i++) {
      const cx = wheelXs[i], cy = 107;
      const R = 10.6;
      for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        if (d <= 3.6) setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dx + dy < 0 ? 0.5 : 8.5), 6 + i);
        else if (d >= R - 2.6) {
          const ang = Math.atan2(dy, dx) - rot;
          const tread = Math.sin(ang * 6) > 0;
          setPx(cx + dx, cy + dy, tread ? bd(cx + dx, cy + dy, 15.6) : bd(cx + dx, cy + dy, 9.5), 6 + i);
        } else {
          const ang = Math.atan2(dy, dx) - rot;
          const spoke = Math.abs(Math.sin(ang * 2)) < 0.34;
          setPx(cx + dx, cy + dy, spoke ? 1 : bd(cx + dx, cy + dy, 10.6), 6 + i);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return mars_habitat_crawler_mono;
}
]);
