window.pixelBatch("2961-mono",[
function(){
const testkit_mono = (() => {
  // 検査キット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 78, cy = 83;
    const ang = -0.36;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    let lineLvl = 0;
    if (t >= 18 && t < 38) lineLvl = 2;
    else if (t >= 12 && t < 18) lineLvl = 1;
    else if (t >= 38 && t < 44) lineLvl = 1;
    else if (t === 0) lineLvl = 2;

    let soakLvl = 0;
    if (t >= 10 && t < 34) soakLvl = 2;
    else if (t >= 7 && t < 40) soakLvl = 1;
    const soakX = -6.5 + ((t >= 8 && t <= 22) ? (t - 8) * 2.2 : (t > 22 && t < 38 ? 31 : 0));

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const rx = Math.max(0, Math.abs(lx) - 47);
        const ry = Math.max(0, Math.abs(ly) - 10);
        const rd = Math.hypot(rx, ry);
        if (rd > 13.8) continue;

        const bx = bRow[sx & 3];
        let v = 1;
        if (rd > 11.4) {
          v = 2;
        } else {
          let dens = 0.0;
          if (ly > 11.5) dens = 5.5;
          else if (ly > 5.8) dens = 2.0;
          else if (rd > 9.5 && (ly > 1 || lx > 34)) dens = 6.2;

          // Subtle embossed grip ridges on right handle end
          if (lx > 38 && lx < 49 && Math.abs(ly) < 14 && (Math.round(lx) % 4) === 0) {
            dens = ly > 0 ? 11.0 : 5.0;
          }

          // Left round sample drop well (lx = -33.5, ly = 0)
          const dw = Math.hypot(lx + 33.5, ly);
          if (dw < 12.6) {
            if (dw > 10.6) dens = 15.0;
            else if (dw > 8.6) dens = (lx + 33.5 + ly) < 0 ? 7.5 : 1.0;
            else if (dw > 6.8) dens = 13.5;
            else {
              dens = soakLvl === 2 ? 9.5 : soakLvl === 1 ? 4.8 : 1.2;
              if (soakLvl >= 1 && dw < 3.6) dens = soakLvl === 2 ? 2.5 : 1.0;
            }
          }

          // Center rectangular result display slot (lx: -8.5..28.5, ly: -10.5..10.5)
          if (lx >= -8.5 && lx <= 28.5 && Math.abs(ly) <= 10.5) {
            if (lx < -6.2 || lx > 26.2 || Math.abs(ly) > 8.2) {
              dens = (ly < 0 || lx < -5) ? 14.5 : 4.0;
            } else {
              dens = 0.6;
              if (soakLvl > 0 && lx < soakX && lx >= -6.0) dens = 4.0;
              // Crisp dark result stripe appearing inside white strip
              if (lx >= 9.0 && lx <= 13.8 && Math.abs(ly) <= 6.8) {
                if (lineLvl === 2) dens = 15.5;
                else if (lineLvl === 1) dens = 7.5;
              }
            }
          }

          // Tiny arrow chevron between well and result slot
          if (lx >= -18 && lx <= -12 && Math.abs(ly) <= (lx + 18) * 0.7 && Math.abs(ly) <= 4.0) {
            dens = 12.0;
          }
          v = bx < clamp(dens, 0, 16) ? 2 : 1;
        }
        grid[row + sx] = v;
      }
    }

    // Falling droplet poised cleanly above sample well (frame 0 = poised showcase drop)
    const wellX = Math.round(cx + (-33.5) * cosA);
    const wellY = Math.round(cy + (-33.5) * sinA);
    let dropY = -1;
    if (t === 0) dropY = wellY - 41;
    else if (t >= 1 && t <= 11) {
      const u = (t - 1) / 10;
      dropY = Math.round(wellY - 50 + u * u * 48);
    }
    if (dropY >= 0) {
      for (let y = dropY - 8; y <= dropY + 5; y++) {
        const u = (y - (dropY - 8)) / 13;
        const r = u < 0.64 ? u * 8.4 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.64) / 0.36, 2))) * 5.4;
        for (let x = Math.floor(wellX - r); x <= Math.ceil(wellX + r); x++) {
          const dx = x - wellX;
          if (Math.abs(dx) >= r - 0.9) px(x, y, 2);
          else if (dx >= -3 && dx <= -1 && y >= dropY - 1 && y <= dropY + 1) px(x, y, 1);
          else bPx(x, y, dx > 1 ? 10.0 : 4.2);
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return testkit_mono;
},
function(){
const pulseoximeter_mono = (() => {
  // パルスオキシメーター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function pulseWave(u) {
    if (u > 0.25 && u < 0.36) return -13.5 * Math.sin(((u - 0.25) / 0.11) * Math.PI);
    if (u >= 0.36 && u < 0.42) return 4.5 * ((u - 0.36) / 0.06);
    if (u >= 0.42 && u < 0.56) return -5.5 * Math.sin(((u - 0.42) / 0.14) * Math.PI);
    if (u > 0.72 && u < 0.84) return -9.0 * Math.sin(((u - 0.72) / 0.12) * Math.PI);
    return 0;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const openAmt = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const upperTilt = -openAmt * 0.14;
    const lowerTilt = openAmt * 0.08;
    const hingeX = 36, hingeY = 87;

    // 1. Lower jaw rotating slightly downward
    const cosL = Math.cos(lowerTilt), sinL = Math.sin(lowerTilt);
    for (let y = 66; y <= 140; y++) {
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = 14; x <= 142; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosL + dy * sinL;
        const ly = -dx * sinL + dy * cosL;
        if (lx < -16 || lx > 100 || ly < 0 || ly > 36) continue;
        if (lx > 83 && ly > 22 && Math.hypot(lx - 83, ly - 22) > 14.5) continue;
        if (lx < -2 && ly > 20 && Math.hypot(lx + 2, ly - 20) > 14.5) continue;

        let dens = 0.8;
        if (ly < 7.8 && lx > 18 && lx < 93) dens = 13.5; // dark rubber cushion inside jaws
        else if (ly > 28) dens = 5.6;
        else if (ly > 22) dens = 2.0;
        else if (lx < 8 || lx > 92) dens = 8.5;
        if (ly >= 13 && ly <= 23.5 && lx >= 22 && lx <= 91) {
          dens = ly > 20 ? 10.2 : 6.2; // blue side accent trim band
        }
        grid[row + x] = bRow[x & 3] < dens ? 2 : 1;
      }
    }

    // Internal hinge spring coil darkness
    for (let dy = -6; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx, dy) <= 6.8) {
          px(hingeX + dx, hingeY + dy - 2, dy < 0 ? 1 : 2);
        }
      }
    }

    // 2. Upper jaw housing + recessed dark OLED wave display
    const cosU = Math.cos(upperTilt), sinU = Math.sin(upperTilt);
    const sx0 = 22, sx1 = 80, sy0 = -36, sy1 = -9;
    const span = sx1 - sx0 + 1;
    const headIdx = (Math.floor((t / N) * span) + 27) % span;

    for (let y = 22; y <= 104; y++) {
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = 14; x <= 142; x++) {
        const dx = x - hingeX, dy = y - hingeY;
        const lx = dx * cosU + dy * sinU;
        const ly = -dx * sinU + dy * cosU;
        if (lx < -18 || lx > 102 || ly < -51 || ly > 2) continue;
        if (lx < -4 && ly < -34 && Math.hypot(lx + 4, ly + 34) > 14.5) continue;
        if (lx > 80 && ly < -27 && Math.hypot(lx - 80, ly + 27) > 22.0) continue;
        if (lx > 91 && ly > -11 && Math.hypot(lx - 91, ly + 11) > 11.2) continue;

        let v = 1;
        if (ly > -2.5 && lx > 26 && lx < 89) {
          v = bRow[x & 3] < 13.5 ? 2 : 1; // upper jaw rubber pad
        } else if (lx >= sx0 && lx <= sx1 && ly >= sy0 && ly <= sy1) {
          if (lx < sx0 + 2.5 || lx > sx1 - 2.5 || ly < sy0 + 2.5 || ly > sy1 - 2.5) {
            v = 2;
          } else {
            v = 2;
            const i = Math.round(lx - sx0);
            const u = i / span;
            const waveY = -20 + pulseWave(u);
            const dist = (headIdx - i + span) % span;
            if (Math.abs(ly - waveY) < (dist <= 6 ? 2.1 : 1.4)) {
              if (dist <= 24) v = 1;
              else if (dist <= 48 && ((i & 1) === 0)) v = 1;
            }
          }
        } else {
          let dens = 0.0;
          if (ly > -8.0) dens = 5.5;
          else if (ly > -14.0) dens = 2.0;
          // Aqua-blue upper shell cover
          if (lx >= -13 && lx <= 97 && ly <= -22) {
            dens = ly < -42 ? 1.5 : ly < -32 ? 4.2 : 6.8;
            if (lx > 84) dens = 10.5;
            if (ly >= -45 && ly <= -40 && lx >= 4 && lx <= 48) dens = 0.0; // crisp top glint
          }
          // Round white power button on right shoulder
          const bd = Math.hypot(lx - 89, ly + 24);
          if (bd < 5.2) dens = bd > 3.2 ? 15.0 : 0.0;
          v = bRow[x & 3] < clamp(dens, 0, 15) ? 2 : 1;
        }
        grid[row + x] = v;
      }
    }

    // Center metal hinge rivet pin
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          px(hingeX + dx, hingeY + dy, d > 3.2 ? 2 : (dx < 0 && dy < 0 ? 1 : 2));
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pulseoximeter_mono;
},
function(){
const defibrillator_mono = (() => {
  // AED装置　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function seg(x0, y0, x1, y1, r) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let k = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (k < 0) k = 0; else if (k > 1) k = 1;
        const d = Math.hypot(x - (x0 + vx * k), y - (y0 + vy * k));
        if (d <= r) px(x, y, d < r * 0.35 && y < y0 + vy * k ? 1 : 2);
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  const heartBolt = [
    "...######.....######...",
    "..########...########..",
    ".####WW####.##########.",
    "####WWWW###############",
    "####WW########b########",
    "#############bbb#######",
    "############bWWb#######",
    ".##########bWWWb######.",
    "..########bWWWWb#####..",
    "...#######bbWWb#####...",
    "....#######bWb#####....",
    ".....######bb#####.....",
    "......#####b#####......",
    ".......#########.......",
    "........#######........",
    ".........#####.........",
    "..........###..........",
    "...........#..........."
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const glow = Math.cos(phase) > 0.0;
    const sway = Math.round(Math.sin(phase) * 4.5);
    const sway2 = Math.round(Math.sin(phase + 0.7) * 4.5);

    // 1. Gently swaying dark cords connecting AED unit to two electrode pads
    const c1 = [[95, 74], [106, 70 + sway], [113, 56 + sway], [115, 45]];
    for (let i = 0; i < c1.length - 1; i++) seg(c1[i][0], c1[i][1], c1[i + 1][0], c1[i + 1][1], 2.3);
    const c2 = [[95, 100], [108, 108 + sway2], [121, 113 + sway2], [126, 106]];
    for (let i = 0; i < c2.length - 1; i++) seg(c2[i][0], c2[i][1], c2[i + 1][0], c2[i + 1][1], 2.3);

    // 2. Two white rounded electrode pads on right
    const drawPad = (px0, py0, dySway) => {
      const y0 = py0 + dySway;
      for (let y = y0; y <= y0 + 29; y++) {
        for (let x = px0; x <= px0 + 32; x++) {
          const dEdge = Math.min(x - px0, px0 + 32 - x) + Math.min(y - y0, y0 + 29 - y);
          if (dEdge < 4) continue;
          if (x === px0 || x === px0 + 32 || y === y0 || y === y0 + 29) {
            px(x, y, 2);
          } else {
            const dens = (x >= px0 + 26 || y >= y0 + 23) ? 5.8 : 0.0;
            bPx(x, y, dens);
          }
        }
      }
      // Inner conductive gel pad square
      for (let y = y0 + 6; y <= y0 + 22; y++) {
        for (let x = px0 + 6; x <= px0 + 25; x++) {
          if (x === px0 + 6 || x === px0 + 25 || y === y0 + 6 || y === y0 + 22) px(x, y, 2);
          else if (x >= px0 + 13 && x <= px0 + 18 && y >= y0 + 11 && y <= y0 + 17) bPx(x, y, 10.0);
          else bPx(x, y, 1.4);
        }
      }
    };
    drawPad(104, 26, Math.round(sway * 0.5));
    drawPad(108, 84, Math.round(sway2 * 0.5));

    // 3. Sturdy orange carrying handle arching above main unit
    for (let y = 22; y <= 43; y++) {
      for (let x = 33; x <= 80; x++) {
        if (x >= 41 && x <= 72 && y >= 30) continue;
        const dxEdge = Math.min(x - 33, 80 - x);
        if (y - 22 < 4 && dxEdge + (y - 22) < 4) continue;
        if (y === 22 || dxEdge === 0 || (x >= 40 && x <= 73 && y === 29) ||
            ((x === 40 || x === 73) && y >= 29)) {
          px(x, y, 2);
        } else {
          bPx(x, y, y < 26 || x < 37 ? 2.8 : (x > 75 || y === 28 ? 10.2 : 6.0));
        }
      }
    }

    // 4. Orange AED main body (x: 17..96, y: 41..126)
    for (let y = 41; y <= 126; y++) {
      for (let x = 17; x <= 96; x++) {
        const dEdge = Math.min(x - 17, 96 - x) + Math.min(y - 41, 126 - y);
        if (dEdge < 6) continue;
        if (x === 17 || x === 96 || y === 41 || y === 126) {
          px(x, y, 2);
          continue;
        }
        let dens = 5.4;
        if (y >= 119 || x >= 89) dens = 10.2;
        else if (y >= 112 || x >= 82) dens = 7.8;
        else if (y <= 46 || x <= 23) dens = 2.6;
        if (y === 59 && x >= 23 && x <= 90) dens = 13.0;
        bPx(x, y, dens);
      }
    }

    // 5. Crisp white recessed front emblem panel (x: 28..85, y: 65..107)
    for (let y = 65; y <= 107; y++) {
      for (let x = 28; x <= 85; x++) {
        const dEdge = Math.min(x - 28, 85 - x) + Math.min(y - 65, 107 - y);
        if (dEdge < 4) continue;
        if (x === 28 || x === 85 || y === 65 || y === 107) px(x, y, 2);
        else bPx(x, y, (y >= 103 || x >= 81) ? 4.5 : 0.0);
      }
    }

    // Blinking heart-lightning emblem inside white panel
    const hx = 45, hy = 77;
    for (let r = 0; r < heartBolt.length; r++) {
      for (let k = 0; k < heartBolt[r].length; k++) {
        const ch = heartBolt[r][k];
        if (ch === ".") continue;
        if (ch === "W") px(hx + k, hy + r, 1);
        else if (ch === "b") px(hx + k, hy + r, glow ? 1 : 2);
        else if (ch === "#") {
          const edge = (r === 0 || r === heartBolt.length - 1 || k === 0 || k === heartBolt[r].length - 1 ||
            heartBolt[r - 1][k] === "." || heartBolt[r + 1][k] === "." ||
            heartBolt[r][k - 1] === "." || heartBolt[r][k + 1] === ".");
          if (edge) px(hx + k, hy + r, 2);
          else bPx(hx + k, hy + r, glow ? 7.2 : 12.6);
        }
      }
    }
    // Crisp burst rays around heart when blinking bright
    if (glow) {
      for (const [rx, ry, dx, dy] of [[37, 74, -1, -1], [76, 74, 1, -1], [35, 88, -1, 0], [78, 88, 1, 0]]) {
        for (let i = 0; i < 4; i++) px(rx + dx * i, ry + dy * i, 2);
      }
    }

    // Status indicator dot at top-right shoulder
    for (let y = 47; y <= 54; y++) {
      for (let x = 74; x <= 83; x++) {
        if (y === 47 || y === 54 || x === 74 || x === 83) px(x, y, 2);
        else px(x, y, glow ? 1 : 2);
      }
    }
    // Dark shock bar below panel (no text)
    for (let y = 113; y <= 120; y++) {
      for (let x = 39; x <= 74; x++) {
        if (y === 113 || y === 120 || x === 39 || x === 74) px(x, y, 2);
        else bPx(x, y, glow ? 2.5 : 10.5);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return defibrillator_mono;
},
function(){
const medicalchart_mono = (() => {
  // カルテバインダー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curlAmt = Math.round(11 + 8.0 * Math.cos(phase));
    const shineX = 40 + ((t * 3.1) % 82);

    // 1. Light-blue rounded clipboard backing (x: 29..125, y: 27..138)
    for (let y = 27; y <= 138; y++) {
      for (let x = 29; x <= 125; x++) {
        const dEdge = Math.min(x - 29, 125 - x) + Math.min(y - 27, 138 - y);
        if (dEdge < 6) continue;
        if (x === 29 || x === 125 || y === 27 || y === 138) {
          px(x, y, 2);
          continue;
        }
        let dens = 5.4;
        if (y >= 131 || x >= 118) dens = 9.8;
        else if (y <= 32 || x <= 35) dens = 2.6;
        if ((y === 29 && x >= 35 && x <= 56) || (x === 31 && y >= 33 && y <= 67)) dens = 0.0;
        bPx(x, y, dens);
      }
    }

    // Cast shadow behind white paper sheet
    for (let y = 40; y <= 130; y++) {
      for (let x = 115; x <= 118; x++) bPx(x, y, 12.2);
    }
    for (let y = 127; y <= 131; y++) {
      for (let x = 42; x <= 118; x++) bPx(x, y, 12.2);
    }

    // 2. White medical record paper attached to board (curling bottom-right corner)
    const pX0 = 40, pY0 = 38, pX1 = 114, pY1 = 127;
    for (let y = pY0; y <= pY1; y++) {
      for (let x = pX0; x <= pX1; x++) {
        const fromCorner = (pX1 - x) + (pY1 - y);
        if (fromCorner < curlAmt) continue;
        if (x === pX0 || x === pX1 || y === pY0 || y === pY1 || fromCorner === curlAmt) {
          px(x, y, 2);
          continue;
        }
        let dens = 0.0;
        if (fromCorner <= curlAmt + 5) dens = 4.2;
        else if (x >= pX1 - 3 || y >= pY1 - 3) dens = 2.2;
        // Faint horizontal ruled blank chart lines (no letters)
        if ((y === 76 || y === 87 || y === 98 || y === 109) && x >= 51 && x <= 102 && fromCorner > curlAmt + 7) {
          dens = 8.5;
        }
        bPx(x, y, dens);
      }
    }

    // Folded-up corner triangle
    for (let dy = 0; dy <= curlAmt; dy++) {
      for (let dx = 0; dx <= curlAmt; dx++) {
        if (dx + dy > curlAmt) continue;
        const fx = pX1 - curlAmt + dx;
        const fy = pY1 - curlAmt + dy;
        if (dx === 0 || dy === 0 || dx + dy === curlAmt) px(fx, fy, 2);
        else bPx(fx, fy, dx + dy > curlAmt - 4 ? 0.5 : 3.2);
      }
    }

    // 3. Red cross emblem on upper center of paper (rich engraved Bayer)
    for (let y = 47; y <= 67; y++) {
      for (let x = 62; x <= 70; x++) {
        if (x === 62 || x === 70 || y === 47 || y === 67) px(x, y, 2);
        else bPx(x, y, (x > 67 || y > 63) ? 12.8 : 9.8);
      }
    }
    for (let y = 53; y <= 61; y++) {
      for (let x = 56; x <= 76; x++) {
        if (x === 56 || x === 76 || y === 53 || y === 61) px(x, y, 2);
        else bPx(x, y, (x > 72 || y > 58) ? 12.8 : 9.8);
      }
    }
    // Decorative blank header bars next to cross
    for (let y = 51; y <= 54; y++) {
      for (let x = 82; x <= 103; x++) bPx(x, y, 8.5);
    }
    for (let y = 59; y <= 62; y++) {
      for (let x = 82; x <= 98; x++) bPx(x, y, 4.5);
    }

    // 4. Silver metal top clamp & wire hanger loop with shimmering reflection
    for (let y = 13; y <= 27; y++) {
      for (let x = 64; x <= 90; x++) {
        if (x >= 71 && x <= 83 && y >= 20) continue;
        if (y === 13 && (x <= 66 || x >= 88)) continue;
        if (y === 13 || x === 64 || x === 90 || ((x === 70 || x === 84) && y >= 19) ||
            (y === 19 && x >= 70 && x <= 84)) {
          px(x, y, 2);
        } else {
          bPx(x, y, x > 86 ? 9.0 : (y < 16 ? 0.5 : 3.8));
        }
      }
    }
    for (let y = 24; y <= 40; y++) {
      for (let x = 51; x <= 103; x++) {
        if ((y === 24 || y === 40) && (x === 51 || x === 103)) continue;
        if (y === 24 || y === 40 || x === 51 || x === 103) {
          px(x, y, 2);
        } else {
          let dens = y < 29 ? 1.5 : y > 36 ? 9.2 : (x > 96 ? 8.8 : 4.2);
          const sd = (x + y * 0.5) - shineX;
          if (sd >= -3.5 && sd <= 3.5) dens = 0.0;
          else if (sd > 3.5 && sd <= 7.5) dens = Math.max(0, dens - 2.6);
          bPx(x, y, clamp(dens, 0, 15));
        }
      }
    }
    // Two metal rivets on clamp bar
    for (const rx of [58, 96]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.3) px(rx + dx, 32 + dy, d > 1.2 ? 2 : 1);
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicalchart_mono;
},
function(){
const otoscope_mono = (() => {
  // 耳鏡　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const beamAmt = 0.5 + 0.5 * Math.cos(phase);
    const beamLen = Math.round(beamAmt * 40);

    // 1. Soft pale examination light cone fanning rightward from black tip
    if (beamLen > 4) {
      const tipX = 102, tipY = 47;
      for (let dx = 2; dx <= beamLen; dx++) {
        const x = tipX + dx;
        const half = Math.round(4.5 + dx * 0.42);
        for (let dy = -half; dy <= half; dy++) {
          const y = tipY + dy;
          const nd = Math.abs(dy) / Math.max(1, half);
          // Delicate stipple outline framing airy pure white light cone
          if (dx === beamLen || Math.abs(dy) === half) {
            if (((x + y) & 1) === 0) px(x, y, 2);
          } else if (dx > beamLen - 7) {
            if (((x + y) & 1) === 0) px(x, y, 1);
          } else {
            bPx(x, y, nd > 0.72 ? 2.2 : 0.0);
          }
        }
      }
    }

    // 2. Knurled silver handle leaning ergonomically
    for (let y = 58; y <= 136; y++) {
      const lean = Math.round((136 - y) * 0.08);
      const cx = 53 + lean;
      const hw = y >= 129 ? 9 : 11;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        if (Math.abs(dx) === hw || y === 136) {
          px(x, y, 2);
          continue;
        }
        let dens = 4.6 + (dx / hw) * 4.2;
        if (dx >= -hw + 2 && dx <= -hw + 4) dens = 0.0; // crisp vertical sheen
        if (y >= 84 && y <= 122 && ((y - 84) % 7 === 0)) dens += 6.5; // knurled rings
        if (y === 128) dens = 14.0;
        bPx(x, y, clamp(dens, 0, 15));
      }
    }
    for (let x = 46; x <= 61; x++) px(x, 137, 2);

    // 3. Switch collar & active light switch knob below head
    const swX = 60;
    for (let y = 64; y <= 76; y++) {
      for (let x = swX - 13; x <= swX + 14; x++) {
        if (y === 64 || y === 76 || x === swX - 13 || x === swX + 14) px(x, y, 2);
        else if (x > swX + 8) {
          bPx(x, y, beamAmt > 0.35 ? 1.5 : 11.5);
        } else {
          bPx(x, y, x < swX - 5 ? 1.2 : x > swX + 4 ? 9.5 : 5.2);
        }
      }
    }

    // 4. Silver neck mount up into black conical head
    for (let y = 38; y <= 63; y++) {
      for (let x = 44; x <= 71; x++) {
        if (y === 38 && (x <= 46 || x >= 69)) continue;
        if (y === 38 || y === 63 || x === 44 || x === 71) px(x, y, 2);
        else bPx(x, y, y <= 43 || x <= 49 ? 0.5 : (x >= 66 || y >= 60 ? 9.8 : 4.2));
      }
    }

    // Rear magnifying eyepiece on left of head
    for (let y = 36; y <= 58; y++) {
      const hw = (y === 36 || y === 58) ? 2 : 5;
      for (let x = 39 - hw; x <= 44; x++) {
        if (y === 36 || y === 58 || x === 39 - hw) px(x, y, 2);
        else bPx(x, y, y < 44 && x < 41 ? 0.0 : 5.2);
      }
    }

    // 5. Black funnel-shaped speculum pointing right (x: 69..102, cy=47)
    for (let x = 69; x <= 102; x++) {
      const u = (x - 69) / 33;
      const half = Math.round(14.5 - u * 10.0);
      for (let dy = -half; dy <= half; dy++) {
        const y = 47 + dy;
        if (Math.abs(dy) >= half - 1 || x === 102) px(x, y, 2);
        else if (x <= 75) {
          // Silver locking collar ring at funnel base
          bPx(x, y, dy < -3 ? 0.5 : dy > 6 ? 9.5 : 4.2);
        } else {
          // Dark black engraved funnel body with crisp top white sheen edge
          let dens = 12.6;
          if (dy <= -half + 3) dens = 1.8;
          else if (dy >= half - 3) dens = 15.0;
          bPx(x, y, dens);
        }
      }
    }
    // Glowing bulb inside funnel tip
    for (let dy = -3; dy <= 3; dy++) {
      px(102, 47 + dy, beamAmt > 0.3 && Math.abs(dy) <= 2 ? 1 : 2);
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return otoscope_mono;
},
function(){
const reflexhammer_mono = (() => {
  // 打腱器　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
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
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const pivX = 49, pivY = 127;
    const ang = 0.28 + swingAngle(t);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - pivY;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = dx * sinA - dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        // 1. Long slender tapered silver handle
        if (ly >= -4 && ly <= 94) {
          const hw = ly < 22 ? 6.4 : 5.2 - (ly / 98) * 0.8;
          if (Math.abs(lx) <= hw) {
            if (Math.abs(lx) > hw - 1.2) v = 2;
            else v = bx < (lx < -1.0 ? 0.5 : lx > 1.8 ? 9.5 : 4.2) ? 2 : 1;
          }
        }
        // Bottom handle cap sphere
        const capD = Math.hypot(lx, ly);
        if (capD <= 7.4) {
          if (capD > 5.8) v = 2;
          else v = bx < (lx < -1 && ly > -1 ? 0.0 : (lx > 2 || ly < -3 ? 10.5 : 4.5)) ? 2 : 1;
        }

        // 2. Silver clamping fork mount holding rubber head
        if (ly >= 76 && ly <= 88 && Math.abs(lx) <= 11.5) {
          const wB = 4.8 + ((ly - 76) / 12) * 6.7;
          if (Math.abs(lx) <= wB) {
            if (Math.abs(lx) > wB - 1.2 || ly < 77.2) v = 2;
            else v = bx < (lx < 0 ? 1.0 : 8.5) ? 2 : 1;
          }
        }

        // 3. Red triangular rubber percussion head pointing right (engraved dark Bayer)
        if (lx >= -18.0 && lx <= 47.0) {
          const u = (lx + 18.0) / 65.0;
          const halfH = 20.0 * (1 - u * 0.86);
          const distY = Math.abs(ly - 91.5);
          const backRound = Math.max(0, -13.8 - lx);
          const tipRound = Math.max(0, lx - 40.5);
          const dBack = Math.hypot(backRound, Math.max(0, distY - (halfH - 4.8)));
          const dTip = Math.hypot(tipRound, Math.max(0, distY - 2.6));
          if (distY <= halfH && dBack <= 4.8 && dTip <= 5.5) {
            if (distY > halfH - 1.5 || dBack > 3.5 || dTip > 4.2) {
              v = 2;
            } else {
              let dens = 9.8;
              if (ly < 86 || lx > 34) dens = 13.5;
              else if (ly < 90 || u < 0.14) dens = 11.2;
              else if (ly > 99) dens = 5.5;
              // Crisp white specular curved streak on upper rubber edge
              if (ly >= 98.5 && ly <= 103 && lx >= -9 && lx <= 22 && distY < halfH - 2.5) dens = 0.0;
              v = bx < clamp(dens, 0, 15.5) ? 2 : 1;
            }
          }
        }

        // 4. Center metallic screw pin inside triangle head
        const sd = Math.hypot(lx, ly - 91.5);
        if (sd <= 5.2) {
          if (sd > 3.8) v = 2;
          else v = (lx < -0.5 && ly > 91.5) ? 1 : 2;
        }

        if (v) grid[row + sx] = v;
      }
    }

    // Crisp tiny motion speed arcs near striking tip during brisk downward tap
    if (t >= 15 && t <= 23) {
      for (let i = 0; i < 6; i++) {
        px(126 + Math.round(Math.sin(i * 0.6) * 8), 49 + i * 4, 2);
        px(131 + Math.round(Math.sin(i * 0.5) * 6), 54 + i * 4, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reflexhammer_mono;
},
function(){
const surgicalgloves_mono = (() => {
  // 医療用ゴム手袋　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function capsule(x0, y0, x1, y1, r, shadeBias) {
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let proj = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (proj < 0) proj = 0; else if (proj > 1) proj = 1;
        const ppx = x0 + vx * proj;
        const ppy = y0 + vy * proj;
        const d = Math.hypot(x - ppx, y - ppy);
        if (d <= r) {
          const side = (x - ppx) + (y - ppy) * 0.4 + shadeBias;
          if (d > r - 1.3 && side > 1.2) px(x, y, 2);
          else {
            const dens = side > 2.6 ? 5.6 : side > 0.2 ? 2.4 : 0.4;
            bPx(x, y, dens);
          }
        }
      }
    }
  }
  function drawGlove(cx, cy, mirror, curl, shinePos) {
    const s = mirror;
    // Rolled flared wrist cuff
    for (let y = cy + 17; y <= cy + 44; y++) {
      const hw = 19 + Math.floor((y - (cy + 17)) * 0.14);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        if (Math.abs(dx) === hw || y === cy + 44) px(x, y, 2);
        else if (y >= cy + 39) bPx(x, y, y >= cy + 42 ? 1.0 : 8.5);
        else {
          let dens = dx > 10 ? 6.0 : dx > 2 ? 2.8 : 0.5;
          if (y === cy + 33 && Math.abs(dx) < hw - 4) dens = 8.0;
          bPx(x, y, dens);
        }
      }
    }

    // Palm mass
    capsule(cx - 4 * s, cy - 6, cx + 2 * s, cy + 16, 18.8, 0.4);
    capsule(cx + 6 * s, cy - 4, cx + 6 * s, cy + 13, 13.5, 0.6);

    // 4 upright fingers gently flexing inward
    const fingers = [
      { bx: -15.5, by: -13, tx: -21.5, ty: -49, r: 6.0, cMul: 1.0 },
      { bx: -5.2,  by: -15, tx: -7.0,  ty: -60, r: 6.5, cMul: 1.2 },
      { bx: 5.5,   by: -15, tx: 6.5,   ty: -62, r: 6.8, cMul: 1.3 },
      { bx: 15.8,  by: -11, tx: 19.5,  ty: -52, r: 6.3, cMul: 1.0 }
    ];
    for (const f of fingers) {
      const curlDy = curl * 11.2 * f.cMul;
      const curlDx = -s * curl * 3.0;
      const x0 = cx + f.bx * s;
      const y0 = cy + f.by;
      const x1 = cx + f.tx * s + curlDx;
      const y1 = cy + f.ty + curlDy;
      const mx = (x0 + x1) * 0.5 + curlDx * 0.4;
      const my = (y0 + y1) * 0.5 - curl * 1.8;
      capsule(x0, y0, mx, my, f.r, 0.4);
      capsule(mx, my, x1, y1, f.r * 0.9, 0.6);
      // Finger crease shadow separator
      for (let k = -2; k <= 3; k++) {
        px(Math.round(x0 - s * 4.5), Math.round(y0 + k), 2);
      }
    }

    // Inward thumb
    const thCurl = curl * 8.2;
    capsule(cx + 17 * s, cy + 10, cx + 31 * s - s * thCurl * 0.5, cy - 11 + thCurl, 6.8, 0.4);

    // Sweeping white rubber highlight sheen band across palm
    for (let y = cy - 38; y <= cy + 35; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        if (!grid[y * S + x]) continue;
        const d = (x + y * 0.7) - shinePos;
        if (d >= -3.5 && d <= 3.0) px(x, y, 1);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(phase);
    const shinePos = 22 + ((t * 4.2) % 186);

    drawGlove(48, 82, -1, curl, shinePos);
    drawGlove(108, 86, 1, curl * 0.95, shinePos - 22);

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgicalgloves_mono;
},
function(){
const antiseptic_mono = (() => {
  // 消毒液ボトル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 67;
    const press = Math.round(pulse(t, 4, 12, 20, 30) * 11);
    const headY = 18 + press;

    // 1. Vertical pump stem
    for (let y = headY + 7; y <= 54; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        if (Math.abs(x - cx) === 5) px(x, y, 2);
        else bPx(x, y, x < cx - 1 ? 0.0 : x > cx + 2 ? 7.5 : 1.5);
      }
    }

    // 2. Pump head cap & curved right nozzle spout
    for (let y = headY; y <= headY + 9; y++) {
      for (let x = cx - 13; x <= cx + 31; x++) {
        if (y === headY && (x === cx - 13 || x > cx + 16)) continue;
        if (y === headY + 1 && x > cx + 24) continue;
        if (y === headY + 2 && x > cx + 28) continue;
        if (y === headY || y === headY + 9 || x === cx - 13 || x === cx + 31) px(x, y, 2);
        else bPx(x, y, y <= headY + 2 || x <= cx - 9 ? 0.0 : (y >= headY + 7 ? 5.8 : 1.4));
      }
    }
    for (let y = headY + 6; y <= headY + 13; y++) {
      for (let x = cx + 26; x <= cx + 33; x++) {
        if (x === cx + 26 || x === cx + 33 || y === headY + 13) px(x, y, 2);
        else bPx(x, y, x < cx + 29 ? 0.5 : 6.0);
      }
    }

    // 3. Threaded white bottle neck collar (y: 47..58)
    for (let y = 47; y <= 58; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        if (Math.abs(x - cx) === 13 || y === 47 || y === 58) px(x, y, 2);
        else bPx(x, y, (y === 51 || y === 55) ? 6.5 : (x > cx + 7 ? 6.8 : x < cx - 7 ? 0.0 : 1.6));
      }
    }

    // 4. Rounded white cylindrical sanitizer bottle body (y: 59..136)
    for (let y = 59; y <= 136; y++) {
      let hw = 31;
      if (y === 59) hw = 19;
      else if (y <= 61) hw = 24;
      else if (y <= 64) hw = 28;
      else if (y === 136) hw = 24;
      else if (y >= 134) hw = 28;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        const nx = dx / hw;
        if (Math.abs(dx) === hw || y === 136) {
          px(x, y, 2);
          continue;
        }
        let dens = 0.0;
        if (y >= 131 || nx > 0.72) dens = 6.2;
        else if (y >= 126 || nx > 0.44) dens = 2.4;
        if (y >= 68 && y <= 122 && nx >= -0.78 && nx <= -0.58) dens = 0.0;
        bPx(x, y, dens);
      }
    }

    // 5. Light-blue horizontal wrap band (rich mid Bayer)
    for (let y = 82; y <= 116; y++) {
      for (let x = cx - 30; x <= cx + 30; x++) {
        const nx = (x - cx) / 30;
        if (y === 82 || y === 116) { px(x, y, 2); continue; }
        let dens = 5.4 + nx * 3.8;
        if (nx >= -0.72 && nx <= -0.54) dens = 0.0;
        bPx(x, y, clamp(dens, 0, 13.5));
      }
    }

    // White center badge + crisp engraved red cross emblem
    for (let y = 87; y <= 111; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        if (y === 87 || y === 111 || x === cx - 13 || x === cx + 13) px(x, y, 2);
        else bPx(x, y, (y >= 109 || x >= cx + 11) ? 4.2 : 0.0);
      }
    }
    for (let y = 91; y <= 107; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        if (y === 91 || y === 107 || x === cx - 3 || x === cx + 3) px(x, y, 2);
        else bPx(x, y, (x > cx + 1 || y > 104) ? 13.0 : 10.0);
      }
    }
    for (let y = 96; y <= 102; y++) {
      for (let x = cx - 8; x <= cx + 8; x++) {
        if (y === 96 || y === 102 || x === cx - 8 || x === cx + 8) px(x, y, 2);
        else bPx(x, y, (x > cx + 5 || y > 100) ? 13.0 : 10.0);
      }
    }

    // 6. Single clear droplet falling cleanly from nozzle spout
    const dropX = cx + 30;
    const drawDrop = (cy) => {
      for (let y = cy - 5; y <= cy + 4; y++) {
        const u = (y - (cy - 5)) / 9;
        const r = u < 0.65 ? u * 6.5 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.65) / 0.35, 2))) * 4.2;
        for (let x = Math.floor(dropX - r); x <= Math.ceil(dropX + r); x++) {
          const dx = x - dropX;
          if (Math.abs(dx) >= r - 0.7) px(x, y, 2);
          else if (dx <= 0 && y >= cy - 1 && y <= cy + 1) px(x, y, 1);
          else bPx(x, y, dx > 1 ? 8.0 : 1.5);
        }
      }
    };
    if (t === 0) {
      drawDrop(44);
    } else if (t >= 7 && t <= 35) {
      if (t < 30) {
        let dy = headY + 18;
        if (t < 15) dy = headY + 17 + Math.round(((t - 7) / 8) * 6);
        else {
          const u = (t - 15) / 15;
          dy = headY + 23 + Math.round(u * u * 72);
        }
        drawDrop(Math.min(123, dy));
      } else {
        const p = t - 30;
        px(dropX - p * 2, 125, 2); px(dropX - p * 2 + 1, 125, 1);
        px(dropX + p * 2, 125, 2); px(dropX + p * 2 - 1, 125, 1);
        px(dropX, 122 - p, 1); px(dropX, 121 - p, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return antiseptic_mono;
},
function(){
const icepack_mono = (() => {
  // 氷のう　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  const dots = [
    [-25, -2], [-7, 7], [18, -4], [31, 16],
    [-31, 20], [-11, 29], [11, 22], [0, -16],
    [-20, -22], [22, -22], [27, 33], [-22, 37]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const squish = 0.5 - 0.5 * Math.cos(phase);
    const rx = 47.5 + squish * 6.0;
    const ry = 40.0 - squish * 5.2;
    const cx = 78;
    const cy = 95 + Math.round(squish * 4.0);
    const capY = 51 + Math.round(squish * 6.5);

    // 1. Pleated cloth polka-dot cooling bag
    for (let y = Math.floor(cy - ry - 8); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const botFlat = ny > 0.2 ? Math.pow(Math.abs(ny), 2.3) : ny * ny;
        const d = nx * nx + botFlat;
        if (d > 1.0) continue;
        if (d > 0.93) { px(x, y, 2); continue; }
        let dens = 8.4 + nx * 2.8 + ny * 2.2;
        if (nx < -0.25 && ny < 0.25) dens = 5.4;
        // Radiating cloth pleat folds descending from neck collar
        const pleat = Math.sin(nx * 10.5);
        if (ny < -0.2 && pleat < -0.6) dens += 4.2;
        else if (ny < -0.15 && pleat > 0.72 && nx < 0.4) dens -= 3.2;

        // Crisp pure-white polka dots patterned on dark cloth
        for (const [pdx, pdy] of dots) {
          const dpx = cx + pdx * (rx / 47.5);
          const dpy = cy + pdy * (ry / 40.0);
          const dd = Math.hypot(x - dpx, y - dpy);
          if (dd <= 5.0) {
            dens = dd > 4.0 ? 15.0 : 0.0;
          }
        }
        bPx(x, y, clamp(dens, 0, 15));
      }
    }

    // 2. Metal gathered collar ring
    for (let y = capY - 4; y <= capY + 5; y++) {
      const hw = 22 + Math.max(0, y - capY);
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (y === capY - 4 || y === capY + 5 || Math.abs(x - cx) === hw) px(x, y, 2);
        else bPx(x, y, x < cx - 7 ? 0.5 : (x > cx + 11 ? 9.5 : 4.2));
      }
    }

    // 3. Ridged white screw cap
    for (let y = capY - 24; y <= capY - 4; y++) {
      const hw = y === capY - 24 ? 20 : 24;
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (y === capY - 24 || y === capY - 4 || Math.abs(x - cx) === hw) px(x, y, 2);
        else {
          const ridge = ((x % 6) === 0);
          let dens = x > cx + 10 ? 4.8 : x > cx + 2 ? 2.0 : 0.0;
          if (ridge && y > capY - 21 && y < capY - 7) dens += 5.5;
          bPx(x, y, clamp(dens, 0, 14));
        }
      }
    }

    // 4. Two floating crisp cool-mist particles rising around ice bag
    const drawPuff = (px0, py0, sz) => {
      if (sz <= 0) return;
      px(px0, py0, 1);
      if (sz >= 2) {
        px(px0 - 2, py0, 2); px(px0 + 2, py0, 2); px(px0, py0 - 2, 2); px(px0, py0 + 2, 2);
        px(px0 - 1, py0, 1); px(px0 + 1, py0, 1); px(px0, py0 - 1, 1); px(px0, py0 + 1, 1);
      }
      if (sz >= 3) {
        for (let i = -4; i <= 4; i++) {
          if (Math.abs(i) > 2) { px(px0 + i, py0, 2); px(px0, py0 + i, 2); }
          else { px(px0 + i, py0, 1); px(px0, py0 + i, 1); }
        }
        px(px0 - 2, py0 - 2, 2); px(px0 + 2, py0 - 2, 2);
        px(px0 - 2, py0 + 2, 2); px(px0 + 2, py0 + 2, 2);
      }
    };
    const p1 = t / N;
    const p2 = ((t / N) + 0.5) % 1;
    const s1 = p1 < 0.2 ? 1 : p1 < 0.55 ? 3 : p1 < 0.8 ? 2 : 0;
    const s2 = p2 < 0.2 ? 1 : p2 < 0.55 ? 3 : p2 < 0.8 ? 2 : 0;
    drawPuff(24 + Math.round(Math.sin(p1 * 6) * 4), Math.round(71 - p1 * 38), s1);
    drawPuff(131 + Math.round(Math.cos(p2 * 6) * 4), Math.round(67 - p2 * 38), s2);

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icepack_mono;
},
function(){
const medicinecup_mono = (() => {
  // 投薬カップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(phase);
    const waveOff = Math.sin(phase * 2.0) * 3.2;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 78, cy = 87;

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (ly < -58 || ly > 56) continue;
        const bx = bRow[sx & 3];
        const u = (ly + 52) / 100;
        const hw = 46.5 - u * 15.8;
        const topDist = Math.hypot(lx / 47.5, (ly + 49) / 9.5);
        const botDist = Math.hypot(lx / 31.2, (ly - 46.5) / 7.8);

        let v = 0;
        if (ly <= -40 && topDist <= 1.04) {
          if (topDist > 0.90) v = 2;
          else if (topDist > 0.80) v = ly < -49 ? 1 : (bx < 3.5 ? 2 : 1);
          else v = bx < (ly < -49 ? 5.2 : 1.5) ? 2 : 1;
        } else if (ly > -48 && ly <= 48 && Math.abs(lx) <= hw) {
          const nx = lx / hw;
          if (Math.abs(lx) > hw - 1.8) {
            v = 2;
          } else {
            let dens = nx > 0.62 ? 5.2 : nx > 0.35 ? 2.0 : 0.4;
            // Orange liquid sloshing horizontally relative to gravity
            const sySurf = -3.0 + waveOff + (sx - cx) * Math.sin(phase) * 0.14;
            if (dy >= sySurf - 1.0 && Math.abs(lx) < hw - 2.6 && ly < 44) {
              if (dy < sySurf + 1.8) {
                dens = 15.5;
              } else if (dy < sySurf + 4.8) {
                dens = 1.0; // crisp pale meniscus rim
              } else {
                dens = 6.2 + (nx + 0.25) * 4.2 + (ly > 36 ? 2.5 : 0);
              }
            }
            // Crisp vertical white specular reflection strips on left plastic face
            if (lx >= -hw + 6.5 && lx <= -hw + 11.8 && ly > -36 && ly < 41) dens = 0.0;
            if (lx >= -hw + 14.5 && lx <= -hw + 17.5 && ly > -30 && ly < 32) dens = 1.2;

            // Fine black graduation ticks on center-right face (no numbers)
            if (ly >= -32 && ly <= 32) {
              const yi = Math.round(ly + 32);
              if ((yi % 14 === 0 && lx >= 2 && lx <= 21) ||
                  (yi % 14 === 7 && lx >= 9 && lx <= 21)) {
                dens = 15.5;
              }
            }

            // Rounded bottom rim band
            if (ly > 42 && botDist <= 1.0) {
              dens = ly > 46.5 ? 15.0 : (nx > 0.35 ? 9.2 : 3.2);
            }
            v = bx < clamp(dens, 0, 15.5) ? 2 : 1;
          }
        } else if (ly > 46 && botDist <= 1.0) {
          v = botDist > 0.88 ? 2 : (bx < (lx > 10 ? 10.5 : 4.5) ? 2 : 1);
        }
        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return medicinecup_mono;
}
]);
