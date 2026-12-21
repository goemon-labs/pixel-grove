window.pixelBatch("2961-16bit",[
function(){
const testkit_16bit = (() => {
  // 検査キット　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 44],      // 1: dark outline
    [138, 154, 184],   // 2: body deep blue-gray
    [186, 200, 226],   // 3: body shade
    [226, 236, 248],   // 4: white casing
    [255, 255, 255],   // 5: pure white top
    [64, 80, 114],     // 6: recessed well rim
    [214, 224, 238],   // 7: test strip pad
    [26, 98, 204],     // 8: blue drop deep
    [54, 162, 248],    // 9: blue drop mid
    [142, 222, 255],   // 10: blue drop bright
    [232, 62, 74],     // 11: red test line vivid
    [246, 158, 164],   // 12: red test line faint
    [148, 198, 244],   // 13: absorbed blue tint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Slight diagonal presentation for lively 16bit silhouette (~84% span)
    const cx = 35, cy = 37;
    const ang = -0.36;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    // Result line intensity rises after blue droplet absorbs
    // At t=0 show crisp partial result so frame 0 reads clearly
    let lineLvl = 0;
    if (t >= 18 && t < 38) lineLvl = 2;
    else if (t >= 12 && t < 18) lineLvl = 1;
    else if (t >= 38 && t < 44) lineLvl = 1;
    else if (t === 0) lineLvl = 2;

    let soakLvl = 0;
    if (t >= 10 && t < 34) soakLvl = 2;
    else if (t >= 7 && t < 40) soakLvl = 1;

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        // Plastic cassette housing: length -27..27, half-width 10.5
        const rx = Math.max(0, Math.abs(lx) - 21);
        const ry = Math.max(0, Math.abs(ly) - 4.5);
        const rd = Math.hypot(rx, ry);
        if (rd > 6.2) continue;

        let c = 4;
        if (rd > 4.6) c = ly > 1 || lx > 15 ? 2 : 5;
        else if (ly > 5.0) c = 2;
        else if (ly > 2.5) c = 3;
        else if (ly < -5.2) c = 5;

        // Subtle side grip indent ridges near right end
        if (lx > 17 && lx < 22 && Math.abs(ly) < 7 && Math.abs(Math.round(lx) % 2) === 0) {
          c = ly > 0 ? 2 : 3;
        }

        // Left round sample drop well (center lx = -15, ly = 0)
        const dw = Math.hypot(lx + 15, ly);
        if (dw < 5.6) {
          if (dw > 4.1) c = (lx + 15 + ly) < 0 ? 2 : 5;
          else if (dw > 3.1) c = 6;
          else {
            c = soakLvl === 2 ? 9 : soakLvl === 1 ? 13 : 7;
            if (soakLvl >= 1 && dw < 1.8) c = soakLvl === 2 ? 10 : 13;
          }
        }

        // Center rectangular result display slot (lx: -3..12, ly: -4.2..4.2)
        if (lx >= -3.8 && lx <= 12.8 && Math.abs(ly) <= 4.8) {
          if (lx < -2.6 || lx > 11.6 || Math.abs(ly) > 3.6) {
            c = (ly < 0 || lx < -2) ? 6 : 5;
          } else {
            c = 7;
            // Capillary faint blue soak traveling from left to right
            const soakX = -3 + ((t >= 8 && t <= 22) ? (t - 8) : (t > 22 && t < 38 ? 14 : 0));
            if (soakLvl > 0 && lx < soakX && lx >= -2.5) c = 13;
            // Crisp red control/result thin stripe emerging
            if (lx >= 4.2 && lx <= 6.2 && Math.abs(ly) <= 3.0) {
              if (lineLvl === 2) c = 11;
              else if (lineLvl === 1) c = 12;
            }
          }
        }

        // Tiny recessed arrow notch pointing from well to slot
        if (lx >= -8.0 && lx <= -5.5 && Math.abs(ly) <= (lx + 8.0) * 0.7 && Math.abs(ly) <= 1.8) {
          c = 3;
        }

        setPx(sx, sy, c);
      }
    }

    // Blue droplet descending into left sample well (world pos around 20, 42)
    const wellX = Math.round(cx + (-15) * cosA);
    const wellY = Math.round(cy + (-15) * sinA);
    if (t >= 1 && t <= 11) {
      const u = (t - 1) / 10;
      const dy = Math.round(wellY - 22 + u * u * 21);
      setPx(wellX, dy - 3, 8);
      setPx(wellX, dy - 2, 9);
      setPx(wellX - 1, dy - 1, 10);
      setPx(wellX, dy - 1, 5);
      setPx(wellX + 1, dy - 1, 8);
      setPx(wellX - 2, dy, 9);
      setPx(wellX - 1, dy, 10);
      setPx(wellX, dy, 5);
      setPx(wellX + 1, dy, 9);
      setPx(wellX + 2, dy, 8);
      setPx(wellX - 1, dy + 1, 9);
      setPx(wellX, dy + 1, 8);
      setPx(wellX + 1, dy + 1, 8);
    } else if (t === 0) {
      // Showcase hovering droplet poised right over the well
      const dy = wellY - 14;
      setPx(wellX, dy - 3, 8);
      setPx(wellX, dy - 2, 9);
      setPx(wellX - 1, dy - 1, 10);
      setPx(wellX, dy - 1, 5);
      setPx(wellX + 1, dy - 1, 8);
      setPx(wellX - 2, dy, 9);
      setPx(wellX - 1, dy, 10);
      setPx(wellX, dy, 5);
      setPx(wellX + 1, dy, 9);
      setPx(wellX + 2, dy, 8);
      setPx(wellX - 1, dy + 1, 9);
      setPx(wellX, dy + 1, 8);
      setPx(wellX + 1, dy + 1, 8);
    }

    flush();
    return canvas;
  };
})();
return testkit_16bit;
},
function(){
const pulseoximeter_16bit = (() => {
  // パルスオキシメーター　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 40],      // 1: dark outline
    [138, 152, 182],   // 2: white body deep
    [186, 200, 226],   // 3: white body shade
    [228, 236, 248],   // 4: white body light
    [255, 255, 255],   // 5: pure white highlight
    [26, 86, 156],     // 6: aqua-blue deep
    [54, 152, 224],    // 7: aqua-blue mid
    [118, 206, 250],   // 8: aqua-blue light
    [184, 236, 255],   // 9: aqua glint
    [18, 22, 38],      // 10: dark screen bg
    [34, 42, 66],      // 11: rubber pad inside jaws
    [146, 24, 46],     // 12: red wave dim
    [244, 52, 68],     // 13: red wave bright
    [255, 146, 148],   // 14: red wave lead spark
    [76, 86, 114],     // 15: hinge dark pin
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function pulseWave(u) {
    if (u > 0.25 && u < 0.36) return -6 * Math.sin(((u - 0.25) / 0.11) * Math.PI);
    if (u >= 0.36 && u < 0.42) return 2 * ((u - 0.36) / 0.06);
    if (u >= 0.42 && u < 0.56) return -2.5 * Math.sin(((u - 0.42) / 0.14) * Math.PI);
    if (u > 0.72 && u < 0.84) return -4 * Math.sin(((u - 0.72) / 0.12) * Math.PI);
    return 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const openAmt = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2); // 0..1
    const upperTilt = -openAmt * 0.14;
    const lowerTilt = openAmt * 0.08;
    const hingeX = 16, hingeY = 39;

    // Draw lower jaw rotating slightly down
    const cosL = Math.cos(lowerTilt), sinL = Math.sin(lowerTilt);
    for (let y = 30; y <= 62; y++) {
      for (let x = 7; x <= 63; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosL + dy * sinL;
        const ly = -dx * sinL + dy * cosL;
        if (lx < -7 || lx > 45 || ly < 0 || ly > 16) continue;
        // Rounded bottom-right jaw contour
        if (lx > 37 && ly > 10 && Math.hypot(lx - 37, ly - 10) > 6.5) continue;
        if (lx < -1 && ly > 9 && Math.hypot(lx + 1, ly - 9) > 6.5) continue;
        let c = 4;
        if (ly < 3.5 && lx > 8 && lx < 42) c = 11; // rubber grip cushion inside mouth
        else if (ly > 12.5) c = 2;
        else if (ly > 9.5) c = 3;
        else if (lx < 4 || lx > 42) c = 6;
        else c = ly < 6 ? 5 : 4;
        // Blue lower accent trim along side
        if (ly >= 6 && ly <= 10.5 && lx >= 10 && lx <= 41) {
          c = ly > 9 ? 6 : 7;
        }
        setPx(x, y, c);
      }
    }

    // Small internal shadow gap/spring coil peeking near hinge
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.0) {
          setPx(hingeX + dx, hingeY + dy - 1, dy < 0 ? 15 : 1);
        }
      }
    }

    // Draw upper jaw + angled dark display pane rotating slightly up
    const cosU = Math.cos(upperTilt), sinU = Math.sin(upperTilt);
    const sx0 = 10, sx1 = 36, sy0 = -16, sy1 = -4;
    const span = sx1 - sx0 + 1;
    const headIdx = (Math.floor((t / N) * span) + 12) % span;

    for (let y = 10; y <= 46; y++) {
      for (let x = 7; x <= 63; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosU + dy * sinU;
        const ly = -dx * sinU + dy * cosU;
        if (lx < -8 || lx > 46 || ly < -23 || ly > 1) continue;
        // Sleek chamfered clip silhouette
        if (lx < -2 && ly < -15 && Math.hypot(lx + 2, ly + 15) > 6.5) continue;
        if (lx > 36 && ly < -12 && Math.hypot(lx - 36, ly + 12) > 10.0) continue;
        if (lx > 41 && ly > -5 && Math.hypot(lx - 41, ly + 5) > 5.0) continue;
        if (ly > -1.0 && lx > 12 && lx < 40) {
          setPx(x, y, 11); // rubber top mouth pad
          continue;
        }
        let c = 4;
        if (ly < -18) c = 9;
        else if (ly < -13) c = 8;
        else if (ly > -3.5) c = 2;
        else if (ly > -6.5) c = 3;
        // Aqua-blue upper shell covering front & top
        if (lx >= -6 && lx <= 44 && ly <= -10) {
          c = ly < -19 ? 9 : ly < -15 ? 8 : 7;
          if (lx > 38) c = 6;
        }
        // Small circular white power button on right shoulder
        const bd = Math.hypot(lx - 40, ly + 11);
        if (bd < 2.3) c = bd < 1.2 ? 5 : 2;
        // Crisp glossy glint stripe on blue top edge
        if (ly >= -20 && ly <= -18 && lx >= 2 && lx <= 22) c = 5;

        // Dark recessed OLED screen with sweeping red pulse wave
        if (lx >= sx0 && lx <= sx1 && ly >= sy0 && ly <= sy1) {
          if (lx < sx0 + 1 || lx > sx1 - 1 || ly < sy0 + 1 || ly > sy1 - 1) {
            c = 1;
          } else {
            c = 10;
            const i = Math.round(lx - sx0);
            const u = i / span;
            const waveY = -9 + pulseWave(u);
            if (Math.abs(ly - waveY) < 0.85) {
              const dist = (headIdx - i + span) % span;
              if (dist <= 2) c = 14;
              else if (dist <= 11) c = 13;
              else if (dist <= 22) c = 12;
            }
          }
        }
        setPx(x, y, c);
      }
    }

    // Center metallic hinge rivet
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) {
          setPx(hingeX + dx, hingeY + dy, dx < 0 && dy < 0 ? 5 : dx > 0 || dy > 0 ? 15 : 3);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pulseoximeter_16bit;
},
function(){
const defibrillator_16bit = (() => {
  // AED装置　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 28],      // 1: dark outline
    [152, 62, 16],     // 2: orange deep
    [214, 102, 24],    // 3: orange shade
    [248, 146, 36],    // 4: orange vivid
    [255, 198, 92],    // 5: orange highlight
    [18, 108, 62],     // 6: green badge deep
    [38, 196, 98],     // 7: green heart vivid
    [138, 255, 168],   // 8: green bright glow
    [255, 255, 255],   // 9: pure white pad / glint
    [218, 228, 244],   // 10: pad shade
    [146, 160, 190],   // 11: pad deep edge
    [52, 56, 74],      // 12: dark cable / recessed slot
    [94, 102, 128],    // 13: cable glint
    [255, 246, 164],   // 14: bolt bright spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }

  function drawLine(x0, y0, x1, y1, r, c, hi) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= n; i++) {
      const mx = Math.round(x0 + (x1 - x0) * i / n);
      const my = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.1) {
            setPx(mx + dx, my + dy, (dx < 0 && dy < 0 && hi) ? hi : c);
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const heartBolt = [
    "..gggg...gggg..",
    ".gGGGGg.gGGGGg.",
    "gGGWGGgggGGGGGg",
    "gGGGGGGbGGGGGGg",
    "gGGGGGbBGGGGGGg",
    ".gGGGbBBBGGGGg.",
    "..gGggBBGGGGg..",
    "...gGGbBGGGg...",
    "....gGbBGGg....",
    ".....gGGGg.....",
    "......gGg......",
    ".......g......."
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const glow = Math.cos(phase) > 0.0; // bright at frame 0
    const sway = Math.round(Math.sin(phase) * 2.0);
    const sway2 = Math.round(Math.sin(phase + 0.7) * 2.0);

    // Gently swaying dark wires connecting body top/right side to two white electrode pads
    const c1 = [
      [44, 34], [49, 32 + sway], [52, 26 + sway], [53, 21]
    ];
    for (let i = 0; i < c1.length - 1; i++) {
      drawLine(c1[i][0], c1[i][1], c1[i + 1][0], c1[i + 1][1], 1, 12, 13);
    }
    const c2 = [
      [44, 46], [50, 50 + sway2], [56, 52 + sway2], [58, 49]
    ];
    for (let i = 0; i < c2.length - 1; i++) {
      drawLine(c2[i][0], c2[i][1], c2[i + 1][0], c2[i + 1][1], 1, 12, 13);
    }

    // Two white rounded electrode pads on the right side
    const drawPad = (px, py, dySway) => {
      const y0 = py + dySway;
      for (let y = y0; y <= y0 + 13; y++) {
        for (let x = px; x <= px + 14; x++) {
          const dEdge = Math.min(x - px, px + 14 - x) + Math.min(y - y0, y0 + 13 - y);
          if (dEdge < 2) continue;
          let c = 9;
          if (x >= px + 12 || y >= y0 + 11) c = 11;
          else if (x >= px + 10 || y >= y0 + 9) c = 10;
          setPx(x, y, c);
        }
      }
      // Subtle conductor pad inner square + contact dot
      rect(px + 3, y0 + 3, px + 10, y0 + 9, 10);
      rect(px + 4, y0 + 4, px + 9, y0 + 8, 9);
      rect(px + 6, y0 + 5, px + 7, y0 + 7, 13);
    };
    drawPad(48, 12, Math.round(sway * 0.5));
    drawPad(50, 39, Math.round(sway2 * 0.5));

    // Sturdy orange carrying handle arching above main AED unit
    for (let y = 10; y <= 20; y++) {
      for (let x = 15; x <= 37; x++) {
        if (x >= 19 && x <= 33 && y >= 14) continue;
        if (y === 10 && (x <= 16 || x >= 36)) continue;
        if (y === 11 && (x === 15 || x === 37)) continue;
        let c = 4;
        if (y <= 11 || x <= 16) c = 5;
        else if (y === 13 && x >= 19 && x <= 33) c = 2;
        else if (x >= 35) c = 2;
        setPx(x, y, c);
      }
    }

    // Orange AED main housing (x: 8..44, y: 19..58)
    for (let y = 19; y <= 58; y++) {
      for (let x = 8; x <= 44; x++) {
        const dEdge = Math.min(x - 8, 44 - x) + Math.min(y - 19, 58 - y);
        if (dEdge < 3) continue;
        let c = 4;
        if (y >= 55 || x >= 41) c = 2;
        else if (y >= 52 || x >= 38) c = 3;
        else if (y <= 21 || x <= 10) c = 5;
        // Recessed horizontal bezel line separating top controls & main face
        if (y === 27 && x >= 11 && x <= 41) c = 3;
        setPx(x, y, c);
      }
    }
    // Small white face panel recess housing green heart-lightning emblem
    for (let y = 30; y <= 49; y++) {
      for (let x = 13; x <= 39; x++) {
        const dEdge = Math.min(x - 13, 39 - x) + Math.min(y - 30, 49 - y);
        if (dEdge < 2) continue;
        let c = 9;
        if (y === 30 || x === 13) c = 11;
        else if (y >= 48 || x >= 38) c = 10;
        setPx(x, y, c);
      }
    }

    // Blinking green heart with lightning bolt inside white panel
    const hx = 19, hy = 34;
    for (let r = 0; r < heartBolt.length; r++) {
      for (let k = 0; k < heartBolt[r].length; k++) {
        const ch = heartBolt[r][k];
        if (ch === ".") continue;
        let c = 7;
        if (ch === "g") c = glow ? 7 : 6;
        else if (ch === "G") c = glow ? 8 : 7;
        else if (ch === "W") c = 9;
        else if (ch === "b") c = glow ? 9 : 10;
        else if (ch === "B") c = glow ? 14 : 9;
        setPx(hx + k, hy + r, c);
      }
    }

    // Small glowing green status indicator dot at top-right shoulder
    rect(34, 22, 37, 25, glow ? 8 : 6);
    setPx(35, 23, glow ? 9 : 7);
    // Dark recessed shock button bar below heart panel (symbol-only, no text)
    rect(18, 52, 34, 55, 12);
    rect(19, 53, 33, 54, glow ? 5 : 3);

    flush();
    return canvas;
  };
})();
return defibrillator_16bit;
},
function(){
const medicalchart_16bit = (() => {
  // カルテバインダー　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 42],      // 1: dark outline
    [28, 86, 152],     // 2: board deep aqua-blue
    [54, 146, 218],    // 3: board mid blue
    [108, 198, 248],   // 4: board bright blue
    [176, 232, 255],   // 5: board glint
    [176, 192, 218],   // 6: paper shadow
    [224, 234, 248],   // 7: paper mid white-cool
    [255, 255, 255],   // 8: paper bright white
    [154, 22, 42],     // 9: cross dark red
    [228, 42, 58],     // 10: cross bright red
    [255, 128, 130],   // 11: cross highlight
    [88, 102, 132],    // 12: clip dark silver
    [148, 164, 194],   // 13: clip mid silver
    [216, 230, 248],   // 14: clip light silver
    [142, 162, 194],   // 15: paper blank ruled line
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curlAmt = Math.round(5 + 3.5 * Math.cos(phase)); // 2..9px gentle lift!
    const shineX = 18 + ((t * 1.4) % 36);

    // Light blue rounded clipboard backing (x: 13..56, y: 12..62)
    for (let y = 12; y <= 62; y++) {
      for (let x = 13; x <= 56; x++) {
        const dEdge = Math.min(x - 13, 56 - x) + Math.min(y - 12, 62 - y);
        if (dEdge < 3) continue;
        let c = 3;
        if (y >= 59 || x >= 53) c = 2;
        else if (y <= 14 || x <= 16) c = 4;
        setPx(x, y, c);
      }
    }
    // Crisp specular edge highlight on top-left clipboard border
    rect(16, 13, 25, 13, 5);
    rect(14, 15, 14, 30, 5);

    // Subtle cast shadow beneath white sheet on clipboard
    rect(19, 58, 52, 59, 2);
    rect(52, 18, 53, 58, 2);

    // White chart sheet attached under clip (x: 18..51, y: 17..57)
    // Bottom-right corner curls gently upward by curlAmt
    const pX0 = 18, pY0 = 17, pX1 = 51, pY1 = 57;
    for (let y = pY0; y <= pY1; y++) {
      for (let x = pX0; x <= pX1; x++) {
        const fromCorner = (pX1 - x) + (pY1 - y);
        if (fromCorner < curlAmt) continue; // open curled space shows blue board underneath
        let c = 8;
        if (x === pX1 || y === pY1) c = 6;
        else if (fromCorner <= curlAmt + 2) c = 6; // crease shadow under fold
        else if (x >= pX1 - 2 || y >= pY1 - 2) c = 7;

        // Horizontal faint ruled blank chart lines (no text)
        if ((y === 34 || y === 39 || y === 44 || y === 49) && x >= 23 && x <= 46) {
          if (fromCorner > curlAmt + 3) c = 15;
        }
        setPx(x, y, c);
      }
    }

    // Backside folded white triangle curling up toward viewer
    for (let dy = 0; dy <= curlAmt; dy++) {
      for (let dx = 0; dx <= curlAmt; dx++) {
        if (dx + dy > curlAmt) continue;
        const fx = pX1 - curlAmt + dx;
        const fy = pY1 - curlAmt + dy;
        let c = 7;
        if (dx + dy === curlAmt) c = 6;
        else if (dx <= 1 && dy <= 1) c = 8;
        else if (dx + dy >= curlAmt - 2) c = 8;
        setPx(fx, fy, c);
      }
    }

    // Red cross emblem near upper center of white chart paper
    for (let y = 21; y <= 30; y++) {
      for (let x = 28; x <= 31; x++) {
        setPx(x, y, x === 28 || y === 21 ? 11 : y === 30 || x === 31 ? 9 : 10);
      }
    }
    for (let y = 24; y <= 27; y++) {
      for (let x = 25; x <= 34; x++) {
        setPx(x, y, y === 24 || x === 25 ? 11 : y === 27 || x === 34 ? 9 : 10);
      }
    }
    // Small decorative horizontal accent bars next to cross (blank header bars, no letters)
    rect(37, 23, 46, 24, 15);
    rect(37, 27, 44, 28, 7);

    // Silver metal top clip clamping paper + shimmering glint
    // Arch loop sticking up above board
    for (let y = 6; y <= 12; y++) {
      for (let x = 29; x <= 40; x++) {
        if (x >= 32 && x <= 37 && y >= 9) continue;
        if (y === 6 && (x <= 30 || x >= 39)) continue;
        let c = 13;
        if (y === 6 || x === 29) c = 14;
        if (x >= 39) c = 12;
        setPx(x, y, c);
      }
    }
    // Wide rectangular silver clamp bar across top edge
    for (let y = 11; y <= 18; y++) {
      for (let x = 23; x <= 46; x++) {
        if ((y === 11 || y === 18) && (x === 23 || x === 46)) continue;
        let c = 13;
        if (y === 11 || y === 12) c = 14;
        else if (y === 17 || y === 18) c = 12;
        else if (x >= 44) c = 12;
        // Moving crisp specular sheen sweeping horizontally along metal clip
        const sd = (x + y * 0.5) - shineX;
        if (sd >= -1.5 && sd <= 1.5) c = 8;
        else if (sd > 1.5 && sd <= 3.5) c = 14;
        setPx(x, y, c);
      }
    }
    // Two rivets on clip
    setPx(26, 15, 12); setPx(43, 15, 12);

    flush();
    return canvas;
  };
})();
return medicalchart_16bit;
},
function(){
const otoscope_16bit = (() => {
  // 耳鏡　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 38],      // 1: dark outline
    [72, 82, 112],     // 2: silver deep
    [126, 140, 172],   // 3: silver mid
    [182, 196, 224],   // 4: silver light
    [228, 238, 255],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [34, 38, 54],      // 7: black funnel deep
    [60, 66, 88],      // 8: black funnel mid
    [98, 108, 134],    // 9: black funnel rim glint
    [255, 236, 136],   // 10: exam light warm yellow
    [255, 248, 198],   // 11: exam light pale core
    [232, 192, 68],    // 12: exam light outer rim
    [26, 168, 92],     // 13: switch active green
    [66, 196, 120],    // 14: switch highlight
    [96, 176, 228],    // 15: glass lens ring tint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Light cone intensity pulses smoothly (bright at t=0 for crisp showcase)
    const phase = (t / N) * Math.PI * 2;
    const beamAmt = 0.5 + 0.5 * Math.cos(phase);
    const beamLen = Math.round(beamAmt * 18);

    // Soft pale-yellow opaque examination light cone projecting rightward from funnel tip
    if (beamLen > 2) {
      const tipX = 46, tipY = 21;
      for (let dx = 1; dx <= beamLen; dx++) {
        const x = tipX + dx;
        const half = Math.round(2 + dx * 0.42);
        for (let dy = -half; dy <= half; dy++) {
          const y = tipY + dy;
          // Crisp checkerboard fade near outer tip so it looks airy without alpha
          if (dx > beamLen - 4 && ((x + y) & 1)) continue;
          const nd = Math.abs(dy) / Math.max(1, half);
          let c = 10;
          if (nd < 0.42 && dx < beamLen - 3) c = 11;
          else if (nd > 0.78) c = 12;
          setPx(x, y, c);
        }
      }
    }

    // Silver knurled cylindrical handle (vertical, slight right ergonomic lean)
    for (let y = 26; y <= 61; y++) {
      const lean = Math.round((61 - y) * 0.08);
      const cx = 24 + lean;
      const hw = y >= 58 ? 4 : 5;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        let c = 3;
        if (dx <= -hw + 1) c = 5;
        else if (dx === -hw + 2) c = 4;
        else if (dx >= hw - 1) c = 2;
        if (dx === -hw + 1 && y < 56 && y > 29) c = 6;
        // Subtle knurled grip rings along lower body
        if (y >= 38 && y <= 55 && y % 3 === 0) c = dx < 0 ? 3 : 2;
        // End cap seam
        if (y === 58 || y === 61) c = 2;
        setPx(x, y, c);
      }
    }
    // Rounded silver bottom cap
    for (let x = 21; x <= 27; x++) setPx(x, 62, x < 24 ? 3 : 2);

    // Power collar & indicator switch right below head
    const swX = 27;
    for (let y = 29; y <= 34; y++) {
      for (let x = swX - 6; x <= swX + 6; x++) {
        if (x > swX + 4) {
          setPx(x, y, beamAmt > 0.35 ? (y <= 31 ? 14 : 13) : 8);
        } else {
          setPx(x, y, x < swX - 2 ? 4 : x > swX + 2 ? 2 : 3);
        }
      }
    }

    // Silver neck mount connecting handle up into black conical otoscope head
    for (let y = 17; y <= 28; y++) {
      for (let x = 20; x <= 32; x++) {
        if (y === 17 && (x <= 21 || x >= 31)) continue;
        let c = 4;
        if (y <= 19 || x <= 22) c = 5;
        if (x >= 30 || y >= 27) c = 2;
        setPx(x, y, c);
      }
    }
    // Rear magnifying viewing lens mounted on left side of head
    for (let y = 16; y <= 26; y++) {
      const hw = (y === 16 || y === 26) ? 1 : 2;
      for (let x = 16 - hw + 1; x <= 19; x++) {
        setPx(x, y, y < 20 && x <= 17 ? 5 : 15);
      }
    }
    setPx(15, 19, 6); setPx(15, 20, 6);

    // Black funnel-shaped speculum pointing rightward (x: 31..46, y centered on 21)
    for (let x = 31; x <= 46; x++) {
      const u = (x - 31) / 15;
      const half = Math.round(6.5 - u * 4.5); // narrows rightward 6.5 -> 2.0
      for (let dy = -half; dy <= half; dy++) {
        const y = 21 + dy;
        let c = 8;
        if (dy <= -half + 1) c = 9;
        else if (dy >= half - 1) c = 7;
        // Thin silver locking collar ring at funnel base
        if (x <= 33) c = dy < 0 ? 5 : dy > 3 ? 2 : 4;
        setPx(x, y, c);
      }
    }
    // Glowing bulb aperture inside funnel tip
    setPx(46, 20, beamAmt > 0.35 ? 11 : 9);
    setPx(46, 21, beamAmt > 0.25 ? 6 : 8);
    setPx(46, 22, beamAmt > 0.35 ? 10 : 7);

    flush();
    return canvas;
  };
})();
return otoscope_16bit;
},
function(){
const reflexhammer_16bit = (() => {
  // 打腱器　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 34],      // 1: dark outline
    [76, 86, 114],     // 2: silver deep
    [132, 146, 178],   // 3: silver mid
    [188, 202, 228],   // 4: silver light
    [232, 240, 255],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [128, 20, 38],     // 7: red rubber deep
    [194, 34, 52],     // 8: red rubber shade
    [240, 56, 68],     // 9: red rubber vivid
    [255, 134, 132],   // 10: red rubber highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Smooth tapping swing around lower handle pivot: swings briskly right & bounces back!
  function swingAngle(t) {
    const u = t / N;
    if (u < 0.22) return -0.07 * Math.sin((u / 0.22) * Math.PI);
    if (u < 0.40) return 0.28 * Math.pow((u - 0.22) / 0.18, 1.4);
    if (u < 0.65) {
      const k = (u - 0.40) / 0.25;
      return 0.28 * Math.cos(k * Math.PI) * (1 - k * 0.45);
    }
    const k = (u - 0.65) / 0.35;
    return -0.10 * Math.sin(k * Math.PI) * (1 - k);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Handle rises from bottom-left (22, 57) up-right toward center-top (38, 19);
    // Triangular red rubber head mounted horizontally pointing strongly RIGHT!
    const pivX = 22, pivY = 57;
    const baseTilt = 0.28; // positive clockwise tilt -> shaft goes UP-RIGHT
    const ang = baseTilt + swingAngle(t);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - pivX;
        const dy = sy - pivY;
        // Local frame rotated clockwise by ang from straight-UP axis:
        // ly = distance along handle UPWARD (0 at bottom tip -> 40 at head mount)
        // lx = perpendicular distance RIGHTWARD (+ is right, - is left)
        const lx = dx * cosA + dy * sinA;
        const ly = dx * sinA - dy * cosA;
        let c = 0;

        // 1. Long slender tapered silver handle (ly: 0..41)
        if (ly >= -2 && ly <= 42) {
          const hw = ly < 10 ? 2.9 : 2.3 - (ly / 44) * 0.35;
          if (Math.abs(lx) <= hw) {
            c = lx < -hw + 1.0 ? 5 : lx < 0.2 ? 4 : lx > hw - 1.0 ? 2 : 3;
            if (ly < 4 && Math.abs(lx) < 1.2) c = 5;
          }
        }
        // Handle bottom round cap ball
        if (Math.hypot(lx, ly) <= 3.3) {
          c = lx < -0.5 && ly > -1 ? 6 : lx > 1.2 || ly < -1.5 ? 2 : 4;
        }

        // 2. Silver clamping collar fork holding red triangle head
        if (ly >= 34 && ly <= 42 && Math.abs(lx) <= 5.2) {
          const wB = 2.2 + ((ly - 34) / 8) * 3.0;
          if (Math.abs(lx) <= wB && ly <= 39.5) {
            c = lx < 0 ? 5 : lx > wB - 1.4 ? 2 : 4;
          }
        }

        // 3. Red triangular rubber percussion head pointing boldly RIGHT (lx: -7..+21, ly centered ~41)
        if (lx >= -8.0 && lx <= 21.0) {
          const u = (lx + 8.0) / 29.0; // 0 (back flat base) -> 1 (right striking point)
          const halfH = 9.0 * (1 - u * 0.86);
          const distY = Math.abs(ly - 41.0);
          // Smooth softly rounded corners on classic Taylor reflex hammer head
          const backRound = Math.max(0, -6.2 - lx);
          const tipRound = Math.max(0, lx - 18.2);
          if (distY <= halfH && Math.hypot(backRound, Math.max(0, distY - (halfH - 2.2))) <= 2.2 &&
              Math.hypot(tipRound, Math.max(0, distY - 1.2)) <= 2.5) {
            c = 9;
            if (ly < 38.5 || lx > 15.5) c = 7;
            else if (ly < 40.5 || u < 0.14) c = 8;
            else if (ly > 44.5) c = 10;
            // Bright curved highlight along upper edge of rubber triangle
            if (ly >= 44.0 && ly <= 46.2 && lx >= -4 && lx <= 10) c = 10;
            if (lx >= -2 && lx <= 3 && ly >= 45.0 && ly <= 46.2) c = 6;
          }
        }

        // 4. Shiny metallic center mounting screw pin inside red head
        const sd = Math.hypot(lx - 0.0, ly - 41.0);
        if (sd <= 2.4) {
          c = Math.hypot(lx + 0.7, ly - 41.7) < 1.1 ? 6 : 3;
        }

        if (c) setPx(sx, sy, c);
      }
    }

    // Crisp tiny motion speed arcs near striking tip during forward tap peak (frames 15..23)
    if (t >= 15 && t <= 23) {
      setPx(57, 22, 5); setPx(59, 25, 6);
      setPx(60, 28, 5); setPx(58, 31, 4);
    }

    flush();
    return canvas;
  };
})();
return reflexhammer_16bit;
},
function(){
const surgicalgloves_16bit = (() => {
  // 医療用ゴム手袋　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 48],      // 1: dark outline
    [48, 108, 168],    // 2: glove deep blue-cyan shade
    [88, 164, 224],    // 3: glove mid shade
    [142, 208, 248],   // 4: glove main pale aqua
    [194, 236, 255],   // 5: glove bright light
    [255, 255, 255],   // 6: pure white sheen
    [118, 184, 232],   // 7: cuff rolled inner shade
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function capsule(x0, y0, x1, y1, r, shadeBias) {
    const minX = Math.max(1, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(1, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let proj = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (proj < 0) proj = 0;
        else if (proj > 1) proj = 1;
        const px = x0 + vx * proj;
        const py = y0 + vy * proj;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) {
          let c = 4;
          const side = (x - px) + (y - py) * 0.4 + shadeBias;
          if (d > r - 0.9 && side > 0.6) c = 2;
          else if (side > 1.2) c = 3;
          else if (side < -1.1) c = 5;
          setPx(x, y, c);
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawGlove(cx, cy, mirror, curl, shinePos) {
    const s = mirror; // -1 for left glove (thumb right/inward), +1 for right glove (thumb left/inward)
    // Wrist cuff (rounded flared cuff bottom)
    for (let y = cy + 8; y <= cy + 20; y++) {
      const hw = 9 + Math.floor((y - (cy + 8)) * 0.14);
      for (let x = cx - hw; x <= cx + hw; x++) {
        let c = 4;
        if (y >= cy + 18) c = (y === cy + 19) ? 5 : 2; // rolled cuff bead lip
        else if (x > cx + 5) c = 2;
        else if (x > cx + 1) c = 3;
        else if (x < cx - 5) c = 5;
        // Subtle cuff fold crease
        if (y === cy + 15 && Math.abs(x - cx) < hw - 2) c = 7;
        setPx(x, y, c);
      }
    }

    // Palm rounded volume
    capsule(cx - 2 * s, cy - 3, cx + 1 * s, cy + 7, 8.8, 0.2);
    capsule(cx + 3 * s, cy - 2, cx + 3 * s, cy + 6, 6.2, 0.4);

    // 4 upright fingers curling softly inward/downward
    const fingers = [
      { bx: -7.2, by: -6, tx: -10.0, ty: -23, r: 2.8, cMul: 1.0 }, // pinky/outer
      { bx: -2.4, by: -7, tx: -3.2, ty: -28, r: 3.1, cMul: 1.2 },  // ring
      { bx: 2.6,  by: -7, tx: 3.0,  ty: -29, r: 3.2, cMul: 1.3 },  // middle
      { bx: 7.4,  by: -5, tx: 9.0,  ty: -24, r: 3.0, cMul: 1.0 },  // index
    ];
    for (const f of fingers) {
      const curlDy = curl * 5.2 * f.cMul;
      const curlDx = -s * curl * 1.4;
      const x0 = cx + f.bx * s;
      const y0 = cy + f.by;
      const x1 = cx + f.tx * s + curlDx;
      const y1 = cy + f.ty + curlDy;
      // Mid-knuckle slight bend for soft rubber feel
      const mx = (x0 + x1) * 0.5 + curlDx * 0.4;
      const my = (y0 + y1) * 0.5 - curl * 0.8;
      capsule(x0, y0, mx, my, f.r, 0.2);
      capsule(mx, my, x1, y1, f.r * 0.9, 0.3);
      // Finger crease shadow between fingers at base
      setPx(Math.round(x0 - s * 2.1), Math.round(y0 + 1), 2);
    }

    // Thumb angled inward toward center
    const thCurl = curl * 3.8;
    capsule(cx + 8 * s, cy + 5, cx + 14.5 * s - s * thCurl * 0.5, cy - 5 + thCurl, 3.2, 0.2);

    // Sweeping soft pale sheen over palm & knuckles
    for (let y = cy - 18; y <= cy + 16; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 4 && grid[idx] !== 5) continue;
        const d = (x + y * 0.7) - shinePos;
        if (d >= -1.8 && d <= 1.2) setPx(x, y, 6);
        else if (d > 1.2 && d <= 3.6) setPx(x, y, 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(phase); // gentle grip & open
    const shinePos = 10 + ((t * 1.9) % 86);

    // Pair of clean pale-aqua surgical gloves side by side (slight overlap avoidance)
    // Left glove (palm facing viewer, thumb right)
    drawGlove(22, 37, -1, curl, shinePos);
    // Right glove (palm facing viewer, thumb left)
    drawGlove(50, 39, 1, curl * 0.95, shinePos - 10);

    flush();
    return canvas;
  };
})();
return surgicalgloves_16bit;
},
function(){
const antiseptic_16bit = (() => {
  // 消毒液ボトル　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 22, 44],      // 1: dark outline
    [136, 152, 182],   // 2: white bottle deep shade
    [186, 200, 226],   // 3: white bottle mid shade
    [226, 236, 248],   // 4: white bottle main
    [255, 255, 255],   // 5: pure white glint
    [26, 98, 174],     // 6: aqua band deep
    [56, 166, 236],    // 7: aqua band mid
    [132, 214, 252],   // 8: aqua band light
    [154, 24, 44],     // 9: red cross deep
    [232, 42, 58],     // 10: red cross bright
    [255, 134, 134],   // 11: red cross highlight
    [82, 128, 182],    // 12: droplet rim
    [158, 222, 255],   // 13: droplet cyan
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 30;
    const press = Math.round(pulse(t, 4, 12, 20, 30) * 5);
    const headY = 8 + press;

    // Pump vertical stem descending into collar
    for (let y = headY + 3; y <= 24; y++) {
      rect(cx - 2, y, cx + 2, y, 4);
      setPx(cx - 2, y, 5);
      setPx(cx + 2, y, 2);
    }

    // Pump head cap & right-pointing curved spout nozzle
    for (let y = headY; y <= headY + 4; y++) {
      for (let x = cx - 6; x <= cx + 14; x++) {
        if (y === headY && (x === cx - 6 || x > cx + 7)) continue;
        if (y === headY + 1 && x > cx + 12) continue;
        let c = 4;
        if (y === headY) c = 5;
        else if (y === headY + 4) c = 2;
        else if (x <= cx - 4) c = 5;
        else if (x >= cx + 12) c = 3;
        setPx(x, y, c);
      }
    }
    // Downward nozzle tip spout on right end
    rect(cx + 12, headY + 3, cx + 15, headY + 6, 4);
    setPx(cx + 12, headY + 3, 5);
    setPx(cx + 15, headY + 4, 2);
    setPx(cx + 15, headY + 5, 2);
    setPx(cx + 15, headY + 6, 2);
    setPx(cx + 12, headY + 6, 3);

    // Threaded neck collar fixed on top of bottle
    for (let y = 21; y <= 26; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        let c = 4;
        if (x <= cx - 4) c = 5;
        else if (x >= cx + 4) c = 2;
        else if (y === 23 || y === 26) c = 3;
        setPx(x, y, c);
      }
    }

    // Main rounded white cylindrical sanitizer bottle (y: 27..61)
    for (let y = 27; y <= 61; y++) {
      let hw = 14;
      if (y === 27) hw = 9;
      else if (y === 28) hw = 11;
      else if (y === 29) hw = 13;
      else if (y === 61) hw = 11;
      else if (y === 60) hw = 13;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const nx = (x - cx) / hw;
        let c = 4;
        if (y >= 59 || nx > 0.72) c = 2;
        else if (y >= 57 || nx > 0.44) c = 3;
        else if (nx < -0.58) c = 5;
        if (y >= 31 && y <= 55 && nx >= -0.78 && nx <= -0.60) c = 5;
        setPx(x, y, c);
      }
    }

    // Light blue horizontal label band wrapping around bottle belly
    for (let y = 37; y <= 52; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const nx = (x - cx) / 14;
        let c = 7;
        if (y === 37 || y === 52) c = 6;
        else if (nx > 0.65) c = 6;
        else if (nx < -0.45) c = 8;
        if (nx >= -0.7 && nx <= -0.55 && y > 38 && y < 51) c = 5;
        setPx(x, y, c);
      }
    }
    // Crisp white center badge on blue band + small red cross emblem
    rect(cx - 6, 39, cx + 6, 50, 5);
    rect(cx - 6, 50, cx + 6, 50, 3);
    rect(cx + 6, 39, cx + 6, 50, 3);
    for (let y = 41; y <= 48; y++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        setPx(x, y, y === 41 || x === cx - 1 ? 11 : y === 48 || x === cx + 1 ? 9 : 10);
      }
    }
    for (let y = 43; y <= 46; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        setPx(x, y, y === 43 || x === cx - 3 ? 11 : y === 46 || x === cx + 3 ? 9 : 10);
      }
    }

    // Falling clear sanitizer droplet exiting nozzle tip right side
    const dropX = cx + 14;
    if (t >= 7 && t <= 36) {
      let dy = headY + 8;
      if (t < 15) {
        dy = headY + 7 + Math.round(((t - 7) / 8) * 3);
      } else if (t < 30) {
        const u = (t - 15) / 15;
        dy = headY + 10 + Math.round(u * u * 32);
      } else {
        dy = 56;
      }
      if (t < 30) {
        const y = Math.min(55, dy);
        setPx(dropX, y - 2, 12);
        setPx(dropX, y - 1, 13);
        setPx(dropX - 1, y, 13);
        setPx(dropX, y, 5);
        setPx(dropX + 1, y, 12);
        setPx(dropX - 2, y + 1, 12);
        setPx(dropX - 1, y + 1, 5);
        setPx(dropX, y + 1, 13);
        setPx(dropX + 1, y + 1, 12);
        setPx(dropX - 1, y + 2, 12);
        setPx(dropX, y + 2, 12);
      } else if (t < 34) {
        const p = t - 30;
        setPx(dropX - p, 56, 13);
        setPx(dropX + p, 56, 12);
        setPx(dropX, 55, 5);
      }
    } else if (t === 0) {
      // Showcase ready drop right below nozzle
      const y = 20;
      setPx(dropX, y - 1, 13);
      setPx(dropX - 1, y, 13);
      setPx(dropX, y, 5);
      setPx(dropX + 1, y, 12);
      setPx(dropX, y + 1, 12);
    }

    flush();
    return canvas;
  };
})();
return antiseptic_16bit;
},
function(){
const icepack_16bit = (() => {
  // 氷のう　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 48],      // 1: dark outline
    [20, 68, 138],     // 2: bag deep blue
    [38, 120, 206],    // 3: bag mid blue
    [78, 174, 242],    // 4: bag bright blue
    [154, 220, 255],   // 5: polka dot / light sheen
    [255, 255, 255],   // 6: white cap bright / frost dot
    [216, 228, 246],   // 7: cap mid shade
    [154, 172, 204],   // 8: cap deep shade
    [136, 170, 212],   // 9: collar metal ring
    [192, 216, 244],   // 10: collar bright ring
    [122, 214, 255],   // 11: cold puff aqua
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const dots = [
    [-11, -1], [-3, 3], [8, -2], [14, 7],
    [-14, 9], [-5, 13], [5, 10], [0, -7],
    [-9, -10], [10, -10], [12, 15], [-10, 17]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const squish = 0.5 - 0.5 * Math.cos(phase); // 0 -> 1 -> 0 gentle squishy pulse
    const rx = 21.5 + squish * 2.8;
    const ry = 18.0 - squish * 2.4;
    const cx = 35;
    const cy = 43 + Math.round(squish * 1.8);
    const capY = 23 + Math.round(squish * 3.0);

    // Gathered pleated cloth bag body with blue polka dots
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        // Slightly fuller flat bottom (classic cloth ice bag shape)
        const bottomFlat = ny > 0.2 ? Math.pow(Math.abs(ny), 2.3) : ny * ny;
        const d = nx * nx + bottomFlat;
        if (d > 1.0) continue;
        let c = 3;
        if (ny > 0.68 || nx > 0.66) c = 2;
        else if (nx < -0.25 && ny < 0.25) c = 4;
        // Pleat fold creases radiating softly downward from gathered neck collar
        const pleat = Math.sin(nx * 10.5);
        if (ny < -0.25 && pleat < -0.6) c = 2;
        else if (ny < -0.2 && pleat > 0.72 && nx < 0.4) c = 4;

        // Blue/white polka dots on fabric warping subtly with squish
        for (const [pdx, pdy] of dots) {
          const px = cx + pdx * (rx / 21.5);
          const py = cy + pdy * (ry / 18.0);
          const dd = Math.hypot(x - px, y - py);
          if (dd <= 2.2) {
            c = ny > 0.55 || nx > 0.6 ? 5 : 6;
            if (dd > 1.6 && (x > px || y > py)) c = 5;
          }
        }
        setPx(x, y, c);
      }
    }

    // Crisp cloth highlight glint on upper-left dome
    setPx(cx - 10, cy - 8, 6);
    setPx(cx - 9, cy - 9, 6);
    setPx(cx - 11, cy - 6, 5);

    // Gathered neck ring collar below screw cap
    for (let y = capY - 2; y <= capY + 2; y++) {
      const hw = 10 + Math.max(0, y - capY);
      for (let x = cx - hw; x <= cx + hw; x++) {
        let c = 9;
        if (y === capY - 2) c = 10;
        else if (x < cx - 3 && y < capY + 1) c = 6;
        else if (x > cx + 5 || y === capY + 2) c = 2;
        setPx(x, y, c);
      }
    }

    // White ridged screw cap on top
    for (let y = capY - 11; y <= capY - 2; y++) {
      const hw = y === capY - 11 ? 9 : 11;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const ridge = (x % 3 === 0);
        let c = 6;
        if (y === capY - 11) c = 6;
        else if (y === capY - 10) c = x > cx + 4 ? 7 : 6;
        else if (y === capY - 2) c = 8;
        else if (x > cx + 5) c = ridge ? 8 : 7;
        else if (x > cx + 1) c = ridge ? 7 : 6;
        else if (ridge && x > cx - 7) c = 7;
        setPx(x, y, c);
      }
    }

    // Two delicate floating opaque cool-mist/frost particles rising and fading out
    const drawPuff = (px, py, size) => {
      if (size <= 0) return;
      setPx(px, py, 6);
      if (size >= 2) {
        setPx(px - 1, py, 11); setPx(px + 1, py, 11);
        setPx(px, py - 1, 11); setPx(px, py + 1, 11);
      }
      if (size >= 3) {
        setPx(px - 2, py, 5); setPx(px + 2, py, 5);
        setPx(px, py - 2, 6); setPx(px, py + 2, 5);
      }
    };

    const p1 = (t / N);
    const p2 = ((t / N) + 0.5) % 1;
    const s1 = p1 < 0.2 ? 1 : p1 < 0.55 ? 3 : p1 < 0.8 ? 2 : 0;
    const s2 = p2 < 0.2 ? 1 : p2 < 0.55 ? 3 : p2 < 0.8 ? 2 : 0;
    drawPuff(11 + Math.round(Math.sin(p1 * 6) * 2), Math.round(32 - p1 * 18), s1);
    drawPuff(58 + Math.round(Math.cos(p2 * 6) * 2), Math.round(30 - p2 * 18), s2);

    flush();
    return canvas;
  };
})();
return icepack_16bit;
},
function(){
const medicinecup_16bit = (() => {
  // 投薬カップ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 22, 42],      // 1: dark outline
    [68, 86, 128],     // 2: plastic deep blue-gray
    [118, 144, 186],   // 3: plastic mid tint
    [172, 202, 236],   // 4: plastic light tint
    [216, 236, 255],   // 5: plastic pale highlight
    [255, 255, 255],   // 6: pure white ticks / glint
    [186, 82, 22],     // 7: orange syrup deep
    [234, 128, 36],    // 8: orange syrup mid
    [255, 178, 72],    // 9: orange syrup light
    [255, 226, 142],   // 10: orange surface meniscus
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(phase); // gentle rock peaking at frame 0
    const waveOff = Math.sin(phase * 2.0) * 1.4;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 34, cy = 38;

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        // Tapered translucent plastic cup: top ly=-23 (hw=20), bottom ly=21 (hw=13.5)
        if (ly < -25 || ly > 24) continue;
        const u = (ly + 23) / 44;
        const hw = 20.5 - u * 7.0;

        // Top oval rim opening
        const topDist = Math.hypot(lx / 21.0, (ly + 21.5) / 4.2);
        const botDist = Math.hypot(lx / 13.8, (ly - 20.5) / 3.4);

        let c = 0;
        if (ly <= -17.5 && topDist <= 1.04) {
          if (topDist > 0.84) c = ly < -21 ? 6 : lx > 6 ? 2 : 5;
          else c = ly < -21 ? 3 : 4;
        } else if (ly > -21 && ly <= 21 && Math.abs(lx) <= hw) {
          const nx = lx / hw;
          // Base translucent shell shading
          c = 4;
          if (Math.abs(nx) > 0.88) c = nx > 0 ? 2 : 3;
          else if (nx > 0.55) c = 3;
          else if (nx < -0.58) c = 5;

          // Pale orange liquid sloshing horizontally inside cup (surface tilts with world gravity)
          const sySurf = -1.5 + waveOff + (sx - cx) * Math.sin(phase) * 0.14;
          const worldY = sy - cy;
          if (worldY >= sySurf - 0.5 && Math.abs(lx) < hw - 1.5 && ly < 19.5) {
            if (worldY < sySurf + 2.2) {
              c = Math.abs(nx) < 0.72 ? 10 : 9;
            } else if (nx > 0.58 || ly > 16.5) {
              c = 7;
            } else if (nx < -0.45) {
              c = 9;
            } else {
              c = 8;
            }
          }

          // Vertical crisp specular reflection strip on left front plastic face
          if (lx >= -hw + 3.0 && lx <= -hw + 5.2 && ly > -16 && ly < 18) {
            c = 6;
          }
          if (lx >= -hw + 6.5 && lx <= -hw + 7.6 && ly > -14 && ly < 14) {
            c = 5;
          }

          // Fine white graduation tick marks on center-right face (no numbers)
          if (ly >= -14 && ly <= 14) {
            const yi = Math.round(ly + 14);
            if (yi % 7 === 0 && lx >= 1 && lx <= 9) c = 6;
            else if (yi % 7 === 3 && lx >= 4 && lx <= 9) c = 6;
          }

          // Thick rounded bottom rim lip
          if (ly > 18.5 && botDist <= 1.0) {
            c = nx > 0.4 ? 2 : nx < -0.3 ? 5 : 3;
          }
        } else if (ly > 20.5 && botDist <= 1.0) {
          c = lx > 5 ? 2 : lx < -4 ? 4 : 3;
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return medicinecup_16bit;
}
]);
