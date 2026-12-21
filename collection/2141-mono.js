window.pixelBatch("2141-mono",[
function(){
const sailplane_mono = (() => {
  // グライダー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Far main wing (angled upper-left with red wingtip)
  const wingBackPoly = [[52, 26], [62, 24], [86, 74], [74, 79]];
  // Sleek fuselage facing right + T-tail fin & horizontal stabilizer
  const hullPoly = [
    [16, 48], [26, 44], [37, 45], [31, 70], [88, 72], [116, 71],
    [138, 78], [139, 86], [128, 92], [86, 94], [48, 86], [24, 79], [16, 55]
  ];
  const tailBarPoly = [[14, 46], [36, 41], [38, 49], [15, 53]];
  // Foreground long sweeping white main wing (angled lower-left with red tip)
  const wingFrontPoly = [[26, 128], [39, 134], [91, 83], [77, 75]];

  const hullBase = new Uint8Array(size * size);
  const backBase = new Uint8Array(size * size);
  const frontBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;

      // Far wing
      const dB = polyDist(x, y, wingBackPoly);
      if (dB >= 0) {
        if (dB < 2.5) backBase[idx] = 2;
        else if (y < 41) backBase[idx] = bayer[y & 3][x & 3] < 9.2 ? 2 : 1; // red wingtip
        else backBase[idx] = bayer[y & 3][x & 3] < 1.8 ? 2 : 1;
      }

      // Main fuselage hull & T-tail
      const dH = polyDist(x, y, hullPoly);
      const dT = polyDist(x, y, tailBarPoly);
      if (dH >= 0 || dT >= 0) {
        const d = Math.max(dH, dT);
        if (d < 2.7) hullBase[idx] = 2;
        else if (dT >= 0) {
          hullBase[idx] = bayer[y & 3][x & 3] < (x < 25 ? 8.5 : 1.0) ? 2 : 1; // red tail tip accent
        } else if (x >= 96 && x <= 128 && y >= 72 && y <= 84 && Math.hypot((x - 110) / 19, (y - 78) / 8) < 1.0) {
          // Dark sleek tinted cockpit canopy with gleaming white diagonal glare
          const glare = Math.abs((x - 104) + (y - 74) * 1.1) < 4.0;
          hullBase[idx] = glare ? 1 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1);
        } else {
          // Glossy white fiberglass fuselage with underside belly shadow
          const dens = y > 86 ? 5.6 : (y > 82 ? 2.4 : 0.2);
          hullBase[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // Foreground wing
      const dF = polyDist(x, y, wingFrontPoly);
      if (dF >= 0) {
        if (dF < 2.6) frontBase[idx] = 2;
        else if (x < 47 && y > 108) {
          // Crisp red wingtip band on near wing
          frontBase[idx] = bayer[y & 3][x & 3] < 9.0 ? 2 : 1;
        } else {
          const dens = (y - (134 - (x - 26) * 0.9)) > -6 ? 2.4 : 0.2;
          frontBase[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const roll = Math.sin(t * Math.PI / 24);
    const rise = Math.round(-3.5 * roll);
    data.fill(0);

    // Far wing slightly flexing opposite
    const syBack = 0.96 + roll * 0.10;
    for (let y = 0; y < size; y++) {
      const sy = Math.round((y - 78 - rise) / syBack + 78);
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const bv = backBase[srcRow + x];
        if (bv) data[dstRow + x] = bv === 2 ? BLACK : WHITE;
      }
    }

    // Fuselage hull bobbing gently
    for (let y = 0; y < size; y++) {
      const sy = y - rise;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const hv = hullBase[srcRow + x];
        if (hv) data[dstRow + x] = hv === 2 ? BLACK : WHITE;
      }
    }

    // Foreground wing rolling smoothly up and down
    const ang = 0.14 * roll;
    const c = Math.cos(ang), s = Math.sin(ang);
    const px = 83, py = 80;
    for (let y = 0; y < size; y++) {
      const dy = y - py - rise;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px;
        const sx = Math.round(c * dx + s * dy + px);
        const sy = Math.round(-s * dx + c * dy + py);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const fv = frontBase[sy * size + sx];
        if (fv) data[rowOff + x] = fv === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sailplane_mono;
},
function(){
const paddlesteamer_mono = (() => {
  // 外輪船　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static boat hull, 2-deck white passenger cabins, twin tall black smokestacks
  const boatBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Two tall black smokestacks with red accent collars & flared crowns
      for (const sx of [56, 91]) {
        const crown = y >= 22 && y <= 29;
        const hw = crown ? 10.5 : 8.0;
        if (y >= 22 && y <= 58 && Math.abs(x - sx) <= hw) {
          if (Math.abs(x - sx) > hw - 2.4 || y < 24.5) val = 2;
          else if (y >= 38 && y <= 46) {
            // Red collar stripe band on funnels
            val = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
          } else {
            val = bayer[y & 3][x & 3] < (x < sx - 2 ? 6.5 : 13.5) ? 2 : 1;
          }
        }
      }

      // Upper passenger deck cabin (x 40..112, y 56..77)
      if (x >= 40 && x <= 112 && y >= 56 && y <= 77) {
        if (x < 43 || x > 109 || y < 59 || y > 74) val = 2;
        else if (y < 63) val = bayer[y & 3][x & 3] < 9.0 ? 2 : 1; // dark trim roof band
        else {
          // Row of neat dark cabin glass openings
          const winX = ((x - 45) % 11);
          const inPane = winX >= 2 && winX <= 7 && y >= 65 && y <= 72;
          val = inPane ? 2 : (bayer[y & 3][x & 3] < 0.8 ? 2 : 1);
        }
      }

      // Lower passenger deck cabin (x 29..121, y 75..98)
      if (x >= 29 && x <= 121 && y >= 75 && y <= 98) {
        if (x < 32 || x > 118 || y < 78 || y > 95) val = 2;
        else if (y < 81) val = bayer[y & 3][x & 3] < 9.0 ? 2 : 1;
        else {
          const winX = ((x - 34) % 12);
          const inPane = winX >= 2 && winX <= 8 && y >= 84 && y <= 92;
          val = inPane ? 2 : (bayer[y & 3][x & 3] < 1.2 ? 2 : 1);
        }
      }

      // Curved riverboat hull base (x 16..140, y 96..131)
      if (y >= 96 && y <= 131) {
        const t = (y - 96) / 35;
        const leftX = 16 + Math.pow(t, 1.5) * 14;
        const rightX = 140 - Math.pow(t, 1.35) * 19;
        if (x >= leftX && x <= rightX) {
          if (x < leftX + 2.8 || x > rightX - 2.8 || y < 99 || y > 128) val = 2;
          else if (y < 106) val = bayer[y & 3][x & 3] < 1.2 ? 2 : 1; // crisp white sheer rail
          else if (y > 120) val = bayer[y & 3][x & 3] < 12.8 ? 2 : 1; // dark keel stripe
          else val = bayer[y & 3][x & 3] < 9.2 ? 2 : 1; // red painted lower hull
        }
      }

      boatBase[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const dy = Math.round(3.0 * wave);
    const tilt = -0.035 * wave;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const cx0 = 78, cy0 = 86;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const ly = y - cy0 - dy;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const lx = x - cx0;
        const sx = Math.round(c * lx + s * ly + cx0);
        const sy = Math.round(-s * lx + c * ly + cy0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = boatBase[sy * size + sx];
        if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Large spinning red side paddlewheel at center-left (70, 108 + dy)
    const wx = 70, wy = 108 + dy, wr = 27;
    const spin = t * Math.PI / 24;
    // Wheel backing dark void circle
    for (let j = -wr; j <= wr; j++) {
      for (let i = -wr; i <= wr; i++) {
        const r = Math.hypot(i, j);
        if (r > wr) continue;
        if (r > wr - 4.0) {
          plot(wx + i, wy + j, (r > wr - 1.5 || r < wr - 2.6) ? BLACK : (bayer[(wy + j) & 3][(wx + i) & 3] < 8.5 ? BLACK : WHITE));
        } else {
          // 8 spinning radial spokes & paddle boards
          const a = Math.atan2(j, i) - spin;
          const spokeMod = ((a * 4 / Math.PI) % 1 + 1) % 1;
          const isSpoke = spokeMod < 0.16 || spokeMod > 0.84;
          const isInnerRing = Math.abs(r - 15) < 2.2;
          if (isSpoke || isInnerRing) {
            plot(wx + i, wy + j, bayer[(wy + j) & 3][(wx + i) & 3] < (isSpoke ? 9.5 : 12.5) ? BLACK : WHITE);
          } else {
            plot(wx + i, wy + j, bayer[(wy + j) & 3][(wx + i) & 3] < 4.5 ? BLACK : WHITE);
          }
        }
      }
    }
    // Center bright axle hub cap
    for (let j = -6; j <= 6; j++) {
      for (let i = -6; i <= 6; i++) {
        const r = Math.hypot(i, j);
        if (r <= 6) plot(wx + i, wy + j, r > 4 ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paddlesteamer_mono;
},
function(){
const bumpercar_mono = (() => {
  // バンパーカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static right-facing small yellow bumper car body (no driver/floor)
  const carBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Hidden small undercarriage wheel casters peeking under bumper ring
      if (y >= 119 && y <= 130 && ((x >= 34 && x <= 56) || (x >= 100 && x <= 122))) {
        val = (y > 127 || x < 37 || (x > 53 && x < 103) || x > 119) ? 2 : 2;
      }

      // Contoured yellow metal seat backrest (rear left) & sleek front hood nose
      const dBack = Math.hypot((x - 53) / 17, (y - 77) / 17);
      if (dBack <= 1.0 && x < 68 && y < 90) {
        if (dBack > 0.84) val = 2;
        else val = bayer[y & 3][x & 3] < (x < 50 ? 6.8 : 11.2) ? 2 : 1; // dark red seat bolster
      }

      // Steering column & wheel tilted toward driver inside cockpit
      if (distSeg(x, y, 91, 86, 82, 71) < 2.2) val = 2;
      if (distSeg(x, y, 76, 75, 88, 67) < 3.0) val = 2;

      // Yellow contoured bumper car shell body (x 26..131, y 75..106)
      const dBody = roundBox(x, y, 78, 92, 50, 14, 12);
      if (dBody <= 0 && y >= 76) {
        const notch = y < 88 && x > 62 && x < 98;
        if (!notch) {
          if (dBody > -2.7) val = 2;
          else {
            const nx = (x - 28) / 100;
            const ny = (y - 76) / 30;
            let dens = 1.6 + ny * 3.8 + nx * 1.4;
            if (ny < 0.25) dens = 0.0; // bright sunlit yellow top curve
            // Front chrome headlight roundel at right nose
            if (x > 116 && y >= 88 && y <= 98) dens = 0.0;
            val = bayer[y & 3][x & 3] < clamp(dens, 0, 11) ? 2 : 1;
          }
        }
      }

      // Thick black rubber wrap-around bumper tire ring (x 19..136, y 103..122)
      const dBump = roundBox(x, y, 78, 112, 57, 10, 9);
      if (dBump <= 0) {
        if (dBump > -2.8) val = 2;
        else {
          let dens = y < 109 ? 3.5 : (y > 116 ? 13.5 : 10.2);
          if (y >= 106 && y <= 108 && x > 28 && x < 126) dens = 1.2; // crisp rubber sheen band
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      carBase[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const dash = pulse(t, 2, 10, 11, 16);
    const rebound = pulse(t, 12, 16, 17, 26);
    const dx = Math.round(7 * dash - 3 * rebound);
    const sx = 1 - 0.05 * pulse(t, 9, 11, 12, 15);
    const sy = 1 - 0.09 * rebound;
    data.fill(0);

    // Tall rear power-pickup trolley pole flexing dynamically with car bounce
    const poleFlex = 0.22 * (rebound - dash);
    const bx = 42 + dx, by = 84;
    const steps = 62;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const px = bx - f * (20 + poleFlex * 28);
      const py = by - f * 58;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          plot(px + ox, py + oy, (Math.abs(ox) === 2 || Math.abs(oy) === 2) ? BLACK : WHITE);
        }
      }
    }
    // Round pickup shoe contact head at top of pole
    const topX = bx - (20 + poleFlex * 28), topY = by - 58;
    for (let j = -6; j <= 6; j++) {
      for (let i = -8; i <= 8; i++) {
        const d = Math.hypot(i / 8, j / 6);
        if (d <= 1.0) plot(topX + i, topY + j, d > 0.68 ? BLACK : (j < 0 ? WHITE : BLACK));
      }
    }

    // Blit squashed/rebounded bumper car body anchored at bottom (y=124)
    const cx0 = 78, cy0 = 124;
    for (let y = 0; y < size; y++) {
      const srcY = Math.round((y - cy0) / sy + cy0);
      if (srcY < 0 || srcY >= size) continue;
      const srcRow = srcY * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const srcX = Math.round((x - cx0 - dx) / sx + cx0);
        if (srcX < 0 || srcX >= size) continue;
        const v = carBase[srcRow + srcX];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bumpercar_mono;
},
function(){
const palletjack_mono = (() => {
  // ハンドリフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Static black lower wheelbase, rear steer wheel, front roller wheels, hydraulic pump base
  const chassisBase = new Uint8Array(size * size);
  // Long black steering loop handle (pivots near pump base)
  const handleBase = new Uint8Array(size * size);
  // Dual low yellow forks (lifts vertically)
  const forksBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;

      // Chassis / wheelbase lower dark frame + large left steer wheel + small right load wheel
      const dRearW = Math.hypot(x - 53, y - 117);
      const dFrontW = Math.hypot(x - 124, y - 120);
      if (dRearW <= 12.0) {
        chassisBase[idx] = (dRearW > 9.0 || (dRearW < 5.5 && dRearW > 3.2)) ? 2 :
          (dRearW <= 3.2 ? 1 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));
      } else if (dFrontW <= 8.8) {
        chassisBase[idx] = dFrontW > 6.0 ? 2 : (dFrontW < 3.0 ? 1 : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));
      } else if (x >= 55 && x <= 127 && y >= 106 && y <= 115) {
        chassisBase[idx] = (y < 108 || y > 113) ? 2 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
      }

      // Tall black steering loop handle on left (pivots at 57, 108)
      const dStem = distSeg(x, y, 57, 108, 42, 54);
      const dLoop = Math.hypot((x - 39) / 12.5, (y - 40) / 15.5);
      if (dStem <= 5.0 && y >= 52) {
        handleBase[idx] = dStem > 2.8 ? 2 : (x < 50 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : 2);
      }
      if (dLoop >= 0.56 && dLoop <= 1.0 && y <= 55) {
        handleBase[idx] = (dLoop < 0.68 || dLoop > 0.88) ? 2 : (y < 31 ? 1 : (bayer[y & 3][x & 3] < 11 ? 2 : 1));
      }

      // Dual low yellow steel lifting forks extending horizontally right + vertical backboard apron
      // Far fork (slightly higher/recessed)
      if (x >= 66 && x <= 140 && y >= 94 && y <= 104) {
        forksBase[idx] = (y < 96 || y > 102 || x > 137) ? 2 : (bayer[y & 3][x & 3] < 4.0 ? 2 : 1);
      }
      // Near front fork (bold horizontal yellow steel blade)
      if (x >= 59 && x <= 137 && y >= 103 && y <= 114) {
        forksBase[idx] = (y < 105 || y > 111.5 || x > 134 || x < 62) ? 2 : (bayer[y & 3][x & 3] < (y < 108 ? 0.6 : 4.2) ? 2 : 1);
      }
      // Upright yellow front apron mast behind handle
      if (x >= 57 && x <= 71 && y >= 72 && y <= 113) {
        forksBase[idx] = (x < 60 || x > 68 || y < 75) ? 2 : (bayer[y & 3][x & 3] < (x < 64 ? 1.0 : 5.2) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pumpDown = pulse(t, 3, 16, 18, 26);
    const lift = Math.round(10 * pulse(t, 8, 20, 30, 42));
    const ang = -0.22 * pumpDown;
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    // Draw fixed dark lower wheels/chassis
    for (let i = 0; i < chassisBase.length; i++) {
      const v = chassisBase[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Draw lifted yellow forks
    for (let y = 0; y < size; y++) {
      const sy = y + lift;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const fv = forksBase[srcRow + x];
        if (fv) data[dstRow + x] = fv === 2 ? BLACK : WHITE;
      }
    }

    // Draw tilting tall black loop handle pivoting at (57, 108)
    const px = 57, py = 108;
    for (let y = 0; y < size; y++) {
      const dy = y - py;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px;
        const sx = Math.round(c * dx + s * dy + px);
        const sy = Math.round(-s * dx + c * dy + py);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const hv = handleBase[sy * size + sx];
        if (hv) data[rowOff + x] = hv === 2 ? BLACK : WHITE;
      }
    }

    // Hydraulic pump cylinder joint boss
    for (let j = -7; j <= 7; j++) {
      for (let i = -7; i <= 7; i++) {
        const d = Math.hypot(i, j);
        if (d <= 7.0) plot(57 + i, 106 + j, d > 4.6 ? BLACK : (i < -1 && j < -1 ? WHITE : BLACK));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return palletjack_mono;
},
function(){
const planetaryrover_mono = (() => {
  // 惑星探査車　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Static flat gold rover chassis, rear whip antenna, vertical camera mast
  const bodyBase = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Rear-left delicate antenna dish & whip mast
      if (distSeg(x, y, 36, 48, 36, 75) < 2.2) val = 2;
      const dDish = Math.hypot((x - 36) / 11, (y - 47) / 6.5);
      if (dDish <= 1.0) val = dDish > 0.72 ? 2 : (y < 46 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));

      // Tall slender front-right camera mast column
      if (x >= 101 && x <= 112 && y >= 43 && y <= 76) {
        val = (x < 104 || x > 109) ? 2 : (bayer[y & 3][x & 3] < (x < 107 ? 1.5 : 6.5) ? 2 : 1);
      }

      // Flat wide gold-foil main rover chassis deck (x 23..128, y 72..99)
      if (x >= 23 && x <= 128 && y >= 72 && y <= 99) {
        if (x < 26 || x > 125 || y < 75 || y > 96) val = 2;
        else if (y < 82) {
          // Bright sunlit golden foil deck top rim
          val = bayer[y & 3][x & 3] < (x > 96 ? 3.2 : 0.6) ? 2 : 1;
        } else {
          // Subtle crinkly thermal gold foil panel seams & mid-tone shading
          const seam = (x === 54 || x === 86 || y === 89);
          val = seam ? 2 : (bayer[y & 3][x & 3] < (x > 96 ? 6.8 : 4.2) ? 2 : 1);
        }
      }

      // Rear & middle static articulated suspension struts
      const dS1 = distSeg(x, y, 56, 97, 36, 118);
      const dS2 = distSeg(x, y, 76, 97, 78, 118);
      if (Math.min(dS1, dS2) <= 4.5) {
        val = Math.min(dS1, dS2) > 2.3 ? 2 : 1;
      }

      bodyBase[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawLine(x0, y0, x1, y1, w, col) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= len; i++) {
      const px = x0 + (x1 - x0) * i / len;
      const py = y0 + (y1 - y0) * i / len;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) plot(px + ox, py + oy, col);
      }
    }
  }

  function drawWheel(wx, wy, ang) {
    const r = 16;
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r) continue;
        if (d > r - 3.6) {
          // Dark ribbed rubber wheel treads
          const a = Math.atan2(j, i) - ang;
          const tread = Math.sin(a * 10) > 0.35;
          plot(wx + i, wy + j, (d > r - 1.3 || tread) ? BLACK : (bayer[(wy + j) & 3][(wx + i) & 3] < 8.5 ? BLACK : WHITE));
        } else if (d > 6.5) {
          // Spinning wheel spoke slots inside rim
          const a = Math.atan2(j, i) - ang;
          const spoke = Math.abs(Math.sin(a * 3)) < 0.25;
          plot(wx + i, wy + j, spoke ? BLACK : WHITE);
        } else {
          plot(wx + i, wy + j, d > 4.2 ? BLACK : (i < 0 && j < 0 ? WHITE : BLACK));
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const bump = pulse(t, 5, 15, 18, 29);
    const dyWheel = -Math.round(9 * bump);
    const dyBody = Math.round(dyWheel / 3);
    const spin = t * Math.PI / 20;
    data.fill(0);

    // Articulated front suspension strut flexing with front wheel lift
    drawLine(90, 96 + dyBody, 119, 118 + dyWheel, 4, BLACK);
    drawLine(90, 96 + dyBody, 119, 118 + dyWheel, 1, WHITE);

    // Rover body shifted gently
    for (let y = 0; y < size; y++) {
      const sy = y - dyBody;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = bodyBase[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Tilting binocular stereo camera head perched atop tall mast
    const camAng = 0.26 * pulse(t, 8, 18, 22, 36);
    const cc = Math.cos(camAng), cs = Math.sin(camAng);
    const hcx = 107, hcy = 34 + dyBody;
    for (let j = -14; j <= 14; j++) {
      for (let i = -24; i <= 24; i++) {
        const rx = cc * i + cs * j;
        const ry = -cs * i + cc * j;
        if (Math.abs(rx) <= 20 && Math.abs(ry) <= 10) {
          const edge = Math.abs(rx) > 17.5 || Math.abs(ry) > 7.5;
          const lens1 = Math.hypot(rx + 8, ry);
          const lens2 = Math.hypot(rx - 9, ry);
          if (edge) plot(hcx + i, hcy + j, BLACK);
          else if (lens1 < 5.5 || lens2 < 5.5) {
            const ld = Math.min(lens1, lens2);
            plot(hcx + i, hcy + j, ld > 3.6 ? BLACK : (rx < -8 || (rx > 4 && rx < 9) ? WHITE : BLACK));
          } else {
            plot(hcx + i, hcy + j, bayer[(hcy + j) & 3][(hcx + i) & 3] < (ry < -2 ? 1.5 : 5.0) ? BLACK : WHITE);
          }
        }
      }
    }

    // Three spinning ribbed rover wheels (front wheel climbs!)
    drawWheel(36, 118, spin);
    drawWheel(78, 118, spin);
    drawWheel(119, 118 + dyWheel, spin);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return planetaryrover_mono;
},
function(){
const glassprism_mono = (() => {
  // 三角プリズム　12fps・48コマ（完全2色・alpha 0/255）
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Equilateral triangular glass prism in crisp 3/4 view matching 16bit
  const FT = [52, 50];    // front top apex
  const FL = [18, 128];   // front bottom-left
  const FR = [100, 128];  // front bottom-right
  const BT = [103, 28];   // back top apex
  const BR = [139, 101];  // back bottom-right

  const frontTri = [FT, FR, FL];
  const sideQuad = [FT, BT, BR, FR];
  const outer = [FL, FT, BT, BR, FR];

  // 0 empty, 1 white, 2 black, 3 front triangle face, 4 side glass plane
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dOut = polyDist(x, y, outer);
      if (dOut < 0) continue;
      const idx = y * size + x;
      if (dOut < 2.8) { base[idx] = 2; continue; }

      // Crisp inner beveled vertical/angled ridge edges separating glass planes
      const dEdge = distSeg(x, y, FT[0], FT[1], FR[0], FR[1]);
      if (dEdge < 1.9) { base[idx] = 2; continue; }
      if (dEdge < 4.2 && pointInPoly(x, y, frontTri)) { base[idx] = 1; continue; }

      if (pointInPoly(x, y, frontTri)) {
        // Front triangular end-face (dispersed spectrum fan animates inside!)
        base[idx] = 3;
      } else if (pointInPoly(x, y, sideQuad)) {
        // Receding translucent angled glass flank
        base[idx] = 4;
      } else {
        base[idx] = 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const beam = pulse(t, 2, 16, 24, 43);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 2) { data[rowOff + x] = BLACK; continue; }
        if (v === 1) { data[rowOff + x] = WHITE; continue; }

        if (v === 3) {
          // Clear bright front triangular crystal face with delicate beveled glass bottom lip
          let px = bayer[y & 3][x & 3] < (y > 118 ? 3.2 : (x < 40 && y > 80 ? 1.0 : 0.4)) ? BLACK : WHITE;
          // Sleek diagonal glass glint near top apex
          if (Math.abs((x - 42) + (y - 54) * 0.7) < 4.5 && y < 110) px = WHITE;

          // Internal dispersed spectrum ribbon fanning cleanly from upper-left bevel toward bottom-right
          if (beam > 0.05) {
            const ox = 46, oy = 84;
            const vx = x - ox, vy = y - oy;
            const ang = Math.atan2(vy, vx);
            const r = Math.hypot(vx, vy);
            if (ang >= 0.08 && ang <= 0.08 + beam * 1.15 && r > 4 && r < beam * 54) {
              // 5 distinct monochrome tonal bands mimicking refracted spectrum (red->violet)
              const band = Math.floor((ang - 0.08) / 0.22);
              if (band === 0) px = bayer[y & 3][x & 3] < 10.5 ? BLACK : WHITE;
              else if (band === 1) px = ((x + y) & 1) === 0 ? BLACK : WHITE;
              else if (band === 2) px = WHITE;
              else if (band === 3) px = ((x - y + 200) % 3 === 0) ? BLACK : WHITE;
              else px = bayer[y & 3][x & 3] < 12.2 ? BLACK : WHITE;
            }
          }
          data[rowOff + x] = px;
        } else {
          // Receding light-blue glass flank shaded airy cool-grey with moving white glare streak
          const u = clamp((x - 75) / 60, 0, 1);
          let dens = 2.0 + u * 4.2 + (y > 95 ? 2.5 : 0);
          const streakPos = 86 + beam * 28;
          if (Math.abs((x - streakPos) + (y - 70) * 0.55) < 6.0) dens = 0;
          else if (Math.abs((x - 66) + (y - 56) * 0.55) < 4.0) dens = 0;
          data[rowOff + x] = bayer[y & 3][x & 3] < clamp(dens, 0, 11) ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return glassprism_mono;
},
function(){
const graduatedcylinder_mono = (() => {
  // メスシリンダー　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // 0 empty, 1 white, 2 black, 3 glass tube interior
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);
      let val = 0;

      // Flared hexagonal glass base pedestal (y 114..139)
      if (y >= 114 && y <= 139) {
        const hw = y < 126 ? 38 : 38 - (y - 126) * 0.45;
        const hex = Math.hypot(dx / hw, (y - 127) / 13.5);
        if (hex <= 1.0 && adx <= hw) {
          if (hex > 0.88 || y > 136 || (y >= 123 && y <= 125 && adx > 16)) {
            val = 2;
          } else {
            const dens = y < 123 ? 1.4 : (dx < -6 ? 2.4 : 6.2);
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }

      // Tall slender cylindrical glass body (y 22..118)
      const rimOut = Math.hypot((dx + (y < 23 && dx < -12 ? 3 : 0)) / 24, (y - 23) / 6.5);
      const rimIn = Math.hypot(dx / 19, (y - 23.5) / 4.2);
      if (y >= 16 && y <= 30 && rimOut <= 1.0) {
        if (rimOut > 0.87 || (rimIn >= 0.90 && rimIn <= 1.04)) val = 2;
        else if (rimIn < 0.90) val = bayer[y & 3][x & 3] < 4.5 ? 2 : 1;
        else val = 1;
      } else if (y >= 26 && y <= 118 && adx <= 19.5) {
        if (adx > 16.8) val = 2;
        else val = 3; // interior glass shaft (liquid + tick marks painted here)
      }

      base[idx] = val;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const wave = Math.sin(t * Math.PI / 10) * pulse(t, 0, 7, 13, 34);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }

        const dx = x - cx;
        // Animated cool blue liquid meniscus filling lower half (y ~72..118)
        const surfY = 72 + wave * 4.2 * Math.sin(0.18 * dx + 0.22 * t);
        let px;
        if (y >= surfY) {
          // Liquid column inside cylinder
          if (Math.abs(y - surfY) < 2.1) {
            px = (y - surfY < 1.0) ? BLACK : WHITE;
          } else {
            const nx = dx / 16.8;
            let dens = 6.2 + (nx + 0.3) * 4.8;
            if (nx > -0.68 && nx < -0.35) dens = 1.0; // crisp liquid glass reflection strip
            px = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? BLACK : WHITE;
          }
        } else {
          // Clear airy glass upper cylinder with bright vertical reflection band
          const nx = dx / 16.8;
          px = (nx > -0.66 && nx < -0.38) ? WHITE : (nx > 0.72 ? (bayer[y & 3][x & 3] < 4 ? BLACK : WHITE) : WHITE);
        }

        // Crisp fine horizontal graduation tick marks along right wall (no numbers!)
        if (y >= 34 && y <= 108 && ((y - 34) % 7 === 0)) {
          const isLong = (((y - 34) / 7) | 0) % 2 === 0;
          if (dx >= (isLong ? 3 : 8) && dx <= 15.5) px = BLACK;
        }

        data[rowOff + x] = px;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return graduatedcylinder_mono;
},
function(){
const eyedropper_mono = (() => {
  // スポイト　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal scientific pipette oriented from top-right red rubber bulb to lower-left glass tip
  const cx = 78, cy = 78;
  const cosA = 0.7071, sinA = 0.7071;

  // 0 empty, 1 white, 2 black, 3 glass tube interior
  const tubeBase = new Uint8Array(size * size);
  const bulbBase = new Uint8Array(size * size);
  const vTube = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx, dy = y - cy;
      const v = -cosA * dx + sinA * dy; // -66 top-right bulb .. +68 bottom-left tip
      const u = sinA * dx + cosA * dy;
      vTube[idx] = v;

      // Clear tapered glass pipette tube (v -22..+65)
      if (v >= -22 && v <= 65) {
        const hw = v < 26 ? 12.2 : 12.2 - ((v - 26) / 39) * 8.8;
        if (Math.abs(u) <= hw) {
          const edge = hw - Math.abs(u);
          if (edge < 2.6 || v > 62.5) tubeBase[idx] = 2;
          else tubeBase[idx] = 3; // interior glass channel + liquid
        }
      }

      // Rounded plump red rubber squeeze bulb + flange collar (v -68..-16)
      if (v >= -68 && v <= -16) {
        let hw = 0;
        if (v < -25) {
          const t = (v + 47) / 21;
          hw = 21.5 * Math.sqrt(Math.max(0.18, 1 - t * t));
        } else {
          hw = 17.5; // rubber collar rim
        }
        if (Math.abs(u) <= hw) {
          const edge = hw - Math.abs(u);
          if (edge < 2.8 || v > -18.5 || Math.abs(v + 25) < 1.5) bulbBase[idx] = 2;
          else {
            const nu = u / hw;
            const nv = (v + 46) / 22;
            let dens = 6.8 + (nu + 0.3) * 5.2 + Math.max(0, nv) * 2.5;
            if (Math.hypot(nu + 0.36, nv + 0.25) < 0.34) dens = 0; // crisp white rubber specular bubble
            bulbBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
          }
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const bx0 = 98, by0 = 58;

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const press = pulse(t, 2, 11, 17, 32);
    const liqLevel = 8 + press * 26;
    data.fill(0);

    // Glass tube + dynamic receding blue liquid column inside
    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const idx = rowOff + x;
        const tv = tubeBase[idx];
        if (!tv) continue;
        if (tv === 2) { data[idx] = BLACK; continue; }
        const v = vTube[idx];
        const dx = x - cx, dy = y - cy;
        const u = sinA * dx + cosA * dy;
        if (v >= liqLevel) {
          // Cool blue liquid inside narrow pipette
          const dens = Math.abs(v - liqLevel) < 2.2 ? 0.0 : (u > 1 ? 8.2 : (u < -3 ? 1.5 : 5.2));
          data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        } else {
          // Airy clear glass wall with sleek specular streak
          data[idx] = (u > -6 && u < -2) ? WHITE : (bayer[y & 3][x & 3] < (u > 4 ? 3.0 : 0.3) ? BLACK : WHITE);
        }
      }
    }

    // Squeezed red rubber bulb at upper-right
    const sc = 1 - 0.14 * press;
    for (let y = 0; y < size; y++) {
      const sy = Math.round((y - by0) / sc + by0);
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const sx = Math.round((x - bx0) / sc + bx0);
        if (sx < 0 || sx >= size) continue;
        const bv = bulbBase[srcRow + sx];
        if (bv) data[dstRow + x] = bv === 2 ? BLACK : WHITE;
      }
    }

    // Single plump droplet forming & falling from bottom-left pipette tip
    if (t > 6 && t < 21) {
      const dropY = 128 + Math.max(0, t - 13) * 2.2;
      const rx = (t < 10 || t > 18) ? 3.5 : 5.2;
      const ry = (t < 10 || t > 18) ? 4.2 : 6.4;
      for (let j = -8; j <= 8; j++) {
        for (let i = -7; i <= 7; i++) {
          const d = Math.hypot(i / rx, j / ry);
          if (d <= 1.0 && dropY + j < size - 2) {
            plot(31 + i, dropY + j, d > 0.72 ? BLACK : (i < -1 && j < -1 ? WHITE : (bayer[(Math.round(dropY) + j) & 3][(31 + i) & 3] < 4 ? BLACK : WHITE)));
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eyedropper_mono;
},
function(){
const watermolecule_mono = (() => {
  // 水分子　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Precompute large red oxygen sphere (r=31) & smaller white hydrogen sphere (r=20)
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawBond(x0, y0, x1, y1) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const dx = (x1 - x0) / len, dy = (y1 - y0) / len;
    const nx = -dy, ny = dx;
    for (let i = 0; i <= len; i++) {
      const cx = x0 + dx * i, cy = y0 + dy * i;
      for (let w = -8; w <= 8; w++) {
        const px = cx + nx * w, py = cy + ny * w;
        if (Math.abs(w) > 5.5) plot(px, py, BLACK);
        else if (w < -1.5) plot(px, py, WHITE);
        else plot(px, py, bayer[Math.round(py) & 3][Math.round(px) & 3] < 6.5 ? BLACK : WHITE);
      }
    }
  }

  function drawSphere(scx, scy, r, isRed) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r) continue;
        if (d > r - 2.9) { plot(scx + i, scy + j, BLACK); continue; }
        const nx = i / r, ny = j / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dotL = clamp(-0.52 * nx - 0.58 * ny + 0.62 * nz, 0, 1);
        let dens;
        if (isRed) {
          // Glossy rich mid-dark red oxygen sphere
          dens = 12.2 - dotL * 9.5;
          if (Math.hypot(nx + 0.34, ny + 0.36) < 0.28) dens = 0; // crisp white specular orb
          else if (dotL > 0.78) dens = 2.8;
        } else {
          // Airy crisp snowy white hydrogen sphere with delicate crescent shadow
          dens = 7.4 - dotL * 9.2;
          if (dotL > 0.55) dens = 0;
        }
        plot(scx + i, scy + j, bayer[(scy + j) & 3][(scx + i) & 3] < clamp(dens, 0, 14) ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const bend = Math.sin(t * Math.PI / 18);
    const ox = 78, oy = 56;
    const hdx = Math.round(42 + bend * 4.5);
    const hy = Math.round(98 - bend * 6.5);
    data.fill(0);

    // Cylindrical bond rods connecting O to both H atoms
    drawBond(ox, oy, ox - hdx, hy);
    drawBond(ox, oy, ox + hdx, hy);

    // Spheres drawn on top of bond endpoints
    drawSphere(ox, oy, 31, true);
    drawSphere(ox - hdx, hy, 20, false);
    drawSphere(ox + hdx, hy, 20, false);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return watermolecule_mono;
},
function(){
const resistor_mono = (() => {
  // 抵抗器　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cy = 78;
  // Static axial-lead carbon-film resistor with 4 distinct textured color bands
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dy = y - cy;
      let val = 0;

      // Left & right thick silver axial wire leads (x 15..141)
      if (x >= 15 && x <= 141 && Math.abs(dy) <= 5.5) {
        if (x < 18 || x > 138 || Math.abs(dy) > 3.2) val = 2;
        else val = dy < 0 ? 1 : (bayer[y & 3][x & 3] < 6.5 ? 2 : 1);
      }

      // Central peanut-shaped tan ceramic body (x 40..116)
      if (x >= 40 && x <= 116) {
        const lx = x - 78;
        let hw;
        if (Math.abs(lx) > 30) {
          const t = (Math.abs(lx) - 30) / 9;
          hw = 23 * Math.sqrt(Math.max(0.18, 1 - t * t));
        } else if (Math.abs(lx) > 16) {
          hw = 23; // bulging end caps
        } else {
          hw = 19.5; // slightly waisted center barrel
        }

        if (Math.abs(dy) <= hw) {
          const edge = hw - Math.abs(dy);
          if (edge < 2.8) { val = 2; base[idx] = 2; continue; }

          const ny = dy / hw;
          // Cylindrical ceramic body shade
          let dens = 2.6 + (ny + 0.35) * 6.5;
          if (ny > -0.68 && ny < -0.32) dens = 0; // crisp specular highlight strip across body

          // Four color-code bands differentiated cleanly in woodcut 1-bit tones!
          if (x >= 52 && x <= 60) {
            // Band 1 (brown/dark): solid deep cross-hatched ring
            dens = ((x + y) % 3 === 0) ? 14 : 11.2 + ny * 3.0;
          } else if (x >= 65 && x <= 72) {
            // Band 2 (black/charcoal): bold engraved horizontal stripe
            dens = (y % 2 === 0) ? 14 : 9.5 + ny * 2.5;
          } else if (x >= 77 && x <= 84) {
            // Band 3 (red): balanced diagonal hatch
            dens = ((x - y + 200) % 3 === 0) ? 14 : 5.5 + ny * 3.5;
          } else if (x >= 96 && x <= 104) {
            // Band 4 (gold tolerance band): bright shiny metallic highlight strip!
            dens = ny < -0.1 ? 0.4 : (ny > 0.45 ? 8.5 : 3.2);
          }

          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function sparkle(cx, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy0, BLACK);
      plot(cx, cy0 + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy0, WHITE);
      plot(cx, cy0 + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Crisp white metallic gleam sliding left-to-right across leads and ceramic barrel
    const gx = Math.round(18 + t * 2.95);
    const lx = gx - 78;
    const gy = (gx < 40 || gx > 116) ? cy - 2 : (Math.abs(lx) > 16 ? cy - 11 : cy - 8);
    if (gx >= 18 && gx <= 138) {
      for (let j = -1; j <= 1; j++) {
        for (let i = -4; i <= 4; i++) plot(gx + i, gy + j, WHITE);
      }
    }
    // Star glint on gold tolerance band when gleam crosses x ~ 100
    if (gx >= 92 && gx <= 108) {
      const r = gx >= 97 && gx <= 103 ? 7 : 4;
      sparkle(100, cy - 11, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return resistor_mono;
}
]);
