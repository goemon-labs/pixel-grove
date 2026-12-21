window.pixelBatch("2981-mono",[
function(){
const goldmedal_mono = (() => {
  // 金メダル　12fps・48コマ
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
  function inStar(dx, dy, rOuter, rInner) {
    const r = Math.hypot(dx, dy);
    if (r > rOuter) return false;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector / 2) a = sector - a;
    const k = a / (sector / 2);
    return r <= rOuter + (rInner - rOuter) * Math.pow(k, 0.92);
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
    const sway = 0.095 * Math.sin(phase);
    const cosA = Math.cos(sway), sinA = Math.sin(sway);
    const pivX = 78, pivY = 14;
    const shinePos = -52 + ((t * 4.6) % 142);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - pivY;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        // 1. V-shaped red-and-white striped ribbon meeting at clasp
        if (ly >= 2 && ly <= 55) {
          const u = ly / 53;
          const lc = -33 * (1 - u) - 4.8 * u;
          const rc = 33 * (1 - u) + 4.8 * u;
          const rw = 12.0;

          const dl = lx - lc;
          if (Math.abs(dl) <= rw) {
            const stripe = Math.abs(dl) < 4.0;
            if (Math.abs(dl) > rw - 1.5 || ly < 3.5) v = 2;
            else if (stripe) v = (Math.abs(dl) > 3.0) ? 2 : (bx < (ly > 28 ? 1.8 : 0.0) ? 2 : 1);
            else v = bx < (dl > 5 ? 12.5 : dl < -5 ? 8.0 : 10.2) ? 2 : 1;
          }
          const dr = lx - rc;
          if (Math.abs(dr) <= rw) {
            const stripe = Math.abs(dr) < 4.0;
            if (!v || ly > 22 || Math.abs(dr) < rw - 0.6) {
              if (Math.abs(dr) > rw - 1.5 || ly < 3.5) v = 2;
              else if (stripe) v = (Math.abs(dr) > 3.0) ? 2 : (bx < (ly > 30 ? 1.8 : 0.0) ? 2 : 1);
              else v = bx < (dr > 5 ? 12.5 : dr < -5 ? 8.0 : 10.2) ? 2 : 1;
            }
          }
        }

        // 2. Suspension clasp bar & ring
        if (ly >= 51 && ly <= 60 && Math.abs(lx) <= 13.8) {
          if (ly < 52.8 || ly > 58.2 || Math.abs(lx) > 12.2) v = 2;
          else v = bx < (lx < -4 ? 0.5 : lx > 6 ? 8.5 : 3.5) ? 2 : 1;
        }
        const rd = Math.hypot(lx, ly - 61);
        if (rd <= 8.0 && rd >= 3.5) {
          v = (rd > 6.8 || rd < 4.5) ? 2 : (bx < (lx < 0 ? 1.5 : 8.5) ? 2 : 1);
        }

        // 3. Large scalloped round gold medallion (r = 36.8)
        const mx = lx, my = ly - 94;
        const r = Math.hypot(mx, my);
        if (r <= 36.8) {
          if (r > 35.0) {
            v = 2;
          } else {
            const rimAng = Math.atan2(my, mx);
            const notch = Math.cos(rimAng * 24) > 0.3;
            let dens = 4.2;
            if (r > 30.2) {
              dens = (mx + my < -10) ? 1.2 : (mx + my > 18) ? 11.2 : (notch ? 3.5 : 9.2);
            } else if (r > 27.2) {
              dens = 14.5; // crisp engraved inner recess groove
            } else {
              dens = (mx + my < -11) ? 2.2 : (mx + my > 15) ? 6.8 : 4.2;
              if (inStar(mx, my, 21.8, 9.6)) {
                dens = (mx * 0.4 + my < 0) ? 0.8 : (my > 5 || mx > 8 ? 8.6 : 2.8);
                if (inStar(mx, my, 9.5, 4.4) && my < 0) dens = 0.0;
              } else if (inStar(mx - 1.4, my - 1.6, 22.8, 10.4)) {
                dens = 14.0; // crisp cast shadow under raised star
              }
            }
            // Diagonal sweeping pure-white metallic gleam
            const sd = (mx + my * 0.85) - shinePos;
            if (sd >= -4.8 && sd <= 4.0) dens = 0.0;
            else if (sd > 4.0 && sd <= 9.2) dens = Math.max(0, dens - 2.4);
            v = bx < clamp(dens, 0, 15.5) ? 2 : 1;
          }
        }

        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldmedal_mono;
},
function(){
const podium_mono = (() => {
  // 表彰台　12fps・48コマ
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
  function drawBlock(x0, x1, yTop, yBot, rimLit, centerGold) {
    const depth = 13;
    // Oblique receding top plane
    for (let dy = 0; dy < depth; dy++) {
      const shift = Math.round((depth - dy) * 0.5);
      const y = yTop - depth + dy;
      for (let x = x0 + shift; x <= x1 + shift - 1; x++) {
        if (dy === 0 || x === x0 + shift || x === x1 + shift - 1) { px(x, y, 2); continue; }
        let dens = rimLit ? 0.0 : (dy === depth - 1 ? 0.0 : 1.5);
        if (centerGold > 0.15) {
          const dist = Math.abs(x - (x0 + x1) * 0.5 - 2);
          dens = (centerGold > 0.5 && dist < 14) ? 0.0 : 2.2;
        }
        bPx(x, y, dens);
      }
    }
    // Right oblique blue side panel
    for (let y = yTop; y <= yBot; y++) {
      for (let dx = 1; dx <= 6; dx++) {
        const x = x1 + dx;
        const yOff = y - dx * 2;
        if (yOff < yTop - depth + dx) continue;
        if (dx === 6 || y === yBot) px(x, yOff, 2);
        else bPx(x, yOff, 11.2);
      }
    }
    // Vertical front face (white outer frame + blue inner panel)
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y === yTop || y === yBot || x === x0 || x === x1) { px(x, y, 2); continue; }
        const edgeTop = y <= yTop + 7;
        const edgeBot = y >= yBot - 5;
        const edgeSide = x <= x0 + 4 || x >= x1 - 4;
        if (edgeTop) {
          if (y === yTop + 7) px(x, y, 2);
          else bPx(x, y, rimLit ? 0.0 : 1.2);
        } else if (edgeBot) {
          bPx(x, y, y >= yBot - 2 ? 4.8 : 2.0);
        } else if (edgeSide) {
          bPx(x, y, x <= x0 + 4 ? 0.5 : 4.2);
        } else {
          let dens = 8.4;
          if (y < yTop + 15) dens = rimLit ? 2.5 : 6.2;
          else if (y > yBot - 11) dens = 10.6;
          if (x <= x0 + 9 && rimLit) dens = 2.8;
          else if (x >= x1 - 9) dens = 10.8;
          bPx(x, y, dens);
        }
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
    const goldAmt = 0.5 + 0.5 * Math.cos(phase);

    // 1. Soft golden rays descending onto top center deck (airy stippled light!)
    if (goldAmt > 0.2) {
      const beamH = Math.round(goldAmt * 31);
      for (let dy = 1; dy <= beamH; dy++) {
        const y = 46 - dy;
        const hw = Math.round(13 + dy * 0.25);
        for (let x = 76 - hw; x <= 76 + hw; x++) {
          const nd = Math.abs(x - 76) / hw;
          if (Math.abs(x - 76) === hw) {
            if ((y & 1) === 0) px(x, y, 2);
          } else if (dy > beamH - 8) {
            if (((x + y) & 1) === 0) px(x, y, 1);
          } else {
            bPx(x, y, nd < 0.55 ? 0.0 : 2.2);
          }
        }
      }
    }

    const seq = Math.floor((t / N) * 4);
    const litL = (seq === 0 || seq === 3);
    const litC = (seq === 0 || seq === 1);
    const litR = (seq === 2 || seq === 3);

    // 2. Three stepped blocks (2nd left, 3rd right, 1st center in front)
    drawBlock(14, 54, 83, 124, litL, 0);
    drawBlock(98, 137, 96, 124, litR, 0);
    drawBlock(54, 98, 61, 124, litC, goldAmt);

    // Shared shadow seam under base
    for (let x = 15; x <= 137; x++) px(x, 124, 2);

    // 3. Crisp white ornamental 5-point star emblem on center front panel (no digits)
    const cx = 76, cy = 92;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 9.0) continue;
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const sector = (Math.PI * 2) / 5;
        let a = ((ang % sector) + sector) % sector;
        if (a > sector / 2) a = sector - a;
        const lim = 9.0 + (4.0 - 9.0) * (a / (sector / 2));
        if (r <= lim) px(cx + dx, cy + dy, r > lim - 1.4 ? 2 : 1);
      }
    }

    // Crisp floating star glints when spotlight peaks
    if (goldAmt > 0.72) {
      for (const [gx, gy] of [[63, 37], [89, 32]]) {
        for (let i = -4; i <= 4; i++) {
          px(gx + i, gy, 1); px(gx, gy + i, 1);
        }
        px(gx - 5, gy, 2); px(gx + 5, gy, 2); px(gx, gy - 5, 2); px(gx, gy + 5, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return podium_mono;
},
function(){
const scoreboard_mono = (() => {
  // 得点板　12fps・48コマ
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
  function drawCard(x0, y0, x1, y1, stripeDens) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (y === y0 || y === y1 || x === x0 || x === x1) {
          px(x, y, 2);
          continue;
        }
        let dens = 0.0;
        if (y >= y1 - 3) dens = 4.2;
        else if (x >= x1 - 2) dens = 2.0;
        // Thin colored top tab accent (no digits)
        if (y >= y0 + 5 && y <= y0 + 10 && x >= x0 + 4 && x <= x1 - 4) dens = stripeDens;
        // Small punch holes near top edge
        if (y >= y0 + 2 && y <= y0 + 4 && (Math.abs(x - (x0 + 6)) <= 1 || Math.abs(x - (x1 - 6)) <= 1)) {
          dens = 15.5;
        }
        bPx(x, y, dens);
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

    let flipAngle = 0;
    if (t >= 4 && t < 24) flipAngle = Math.sin(((t - 4) / 20) * Math.PI * 0.5) * Math.PI;
    else if (t >= 24 && t < 40) flipAngle = Math.cos(((t - 24) / 16) * Math.PI * 0.5) * Math.PI;
    if (t === 0) flipAngle = 0.72;

    // 1. Rear folding A-frame easel legs
    for (let y = 117; y <= 126; y++) {
      for (let x = 18; x <= 33; x++) px(x, y, 2);
      for (let x = 122; x <= 137; x++) px(x, y, 2);
    }
    for (let y = 56; y <= 124; y++) {
      const rx = 128 + Math.round((y - 56) * 0.14);
      px(rx, y, 2); px(rx + 1, y, 2); bPx(rx + 2, y, 10.5); px(rx + 3, y, 2);
    }

    // 2. Main navy folding tabletop scoreboard body (x: 15..133, y: 44..122)
    for (let y = 44; y <= 122; y++) {
      for (let x = 15; x <= 133; x++) {
        if (y === 44 && (x <= 18 || x >= 130)) continue;
        if (y === 44 || y === 122 || x === 15 || x === 133) px(x, y, 2);
        else bPx(x, y, (y >= 115 || x >= 127) ? 13.5 : (y <= 50 || x <= 21 ? 8.2 : 11.2));
      }
    }
    // Bottom hinge tray lip
    for (let y = 115; y <= 124; y++) {
      for (let x = 13; x <= 135; x++) {
        if (y === 115 || y === 124 || x === 13 || x === 135) px(x, y, 2);
        else bPx(x, y, y <= 118 ? 7.2 : 13.5);
      }
    }

    // Dark recessed backing behind card slots
    for (let y = 56; y <= 109; y++) {
      for (let x = 22; x <= 69; x++) px(x, y, 2);
      for (let x = 78; x <= 126; x++) px(x, y, 2);
    }

    // 3. Two left blank white cards + two right blank white cards
    drawCard(24, 59, 44, 107, 11.2);
    drawCard(47, 59, 67, 107, 11.2);
    drawCard(80, 59, 100, 107, 6.2);
    drawCard(104, 59, 124, 107, 6.2);

    // 4. Flipping right-most white card rotating around top binding hinge
    const hingeY = 57;
    const cardH = 50;
    const cosF = Math.cos(flipAngle);
    const sinF = Math.sin(flipAngle);
    const projH = Math.round(cardH * cosF);
    const xSpread = Math.round(sinF * 6.8);

    if (Math.abs(projH) < 4) {
      for (let y = hingeY - 2; y <= hingeY + 2; y++) {
        for (let x = 102 - xSpread; x <= 126 + xSpread; x++) {
          px(x, y, (y === hingeY - 2 || y === hingeY + 2) ? 2 : 1);
        }
      }
    } else if (projH > 0) {
      const yEnd = hingeY + projH;
      for (let y = hingeY + 1; y <= yEnd; y++) {
        const u = (y - hingeY) / Math.max(1, projH);
        const xl = Math.round(104 - xSpread * u);
        const xr = Math.round(124 + xSpread * u);
        for (let x = xl; x <= xr; x++) {
          if (x === xl || x === xr || y === yEnd) px(x, y, 2);
          else if (u > 0.08 && u < 0.21 && x > xl + 3 && x < xr - 3) bPx(x, y, 6.5);
          else bPx(x, y, sinF > 0.35 ? 0.0 : 1.5);
        }
      }
    } else {
      const yTop = Math.max(9, hingeY + projH);
      for (let y = yTop; y < hingeY; y++) {
        const u = (hingeY - y) / Math.max(1, Math.abs(projH));
        const xl = Math.round(104 - xSpread * u);
        const xr = Math.round(124 + xSpread * u);
        for (let x = xl; x <= xr; x++) {
          if (x === xl || x === xr || y === yTop) px(x, y, 2);
          else bPx(x, y, u > 0.45 && u < 0.8 ? 1.5 : 4.8);
        }
      }
    }

    // 5. Metallic silver spiral binding rings along top card edge
    const ringXs = [30, 38, 53, 61, 86, 94, 110, 118];
    for (const rx of ringXs) {
      for (let y = 50; y <= 58; y++) {
        for (let x = rx; x <= rx + 3; x++) {
          if (x === rx || x === rx + 3 || y === 50 || y === 58) px(x, y, 2);
          else px(x, y, x === rx + 1 ? 1 : 2);
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scoreboard_mono;
},
function(){
const fencingfoil_mono = (() => {
  // フェンシングの剣　12fps・48コマ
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

    let lunge = 0, flex = 0;
    const u = t / N;
    if (u < 0.25) lunge = Math.sin((u / 0.25) * Math.PI * 0.5) * 14.0;
    else if (u < 0.55) {
      const k = (u - 0.25) / 0.30;
      lunge = 14.0 * (1 - k);
      flex = Math.sin(k * Math.PI * 2.5) * 7.0 * (1 - k * 0.5);
    } else {
      const k = (u - 0.55) / 0.45;
      lunge = -2.6 * Math.sin(k * Math.PI);
    }
    if (t === 0) { lunge = 8.6; flex = 3.5; }

    const dirX = -0.7071, dirY = -0.7071;
    const perpX = 0.7071, perpY = -0.7071;
    const baseGx = 110 + dirX * lunge;
    const baseGy = 110 + dirY * lunge;

    // 1. Flexible thin tapered steel foil blade stretching top-left
    const bladeLen = 100;
    const shineS = ((t * 4.8) % (bladeLen + 30)) - 15;
    for (let s = 0; s <= bladeLen * 2; s++) {
      const dist = s / 2;
      const k = dist / bladeLen;
      const bend = flex * Math.sin(k * Math.PI) * (0.4 + k * 0.8);
      const bx = baseGx + dirX * dist + perpX * bend;
      const by = baseGy + dirY * dist + perpY * bend;
      const r = dist < 26 ? 3.4 : dist < 60 ? 2.5 : 1.9;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const ppx = Math.round(bx + dx), ppy = Math.round(by + dy);
          const dPerp = (ppx - bx) * perpX + (ppy - by) * perpY;
          if (Math.abs(dPerp) <= r) {
            if (Math.abs(dPerp) > r - 0.8) px(ppx, ppy, 2);
            else if (Math.abs(dist - shineS) < 10) px(ppx, ppy, 1);
            else bPx(ppx, ppy, dPerp > 0.3 ? 8.5 : 1.5);
          }
        }
      }
    }

    // Small rounded foil button safety tip
    const tx = Math.round(baseGx + dirX * bladeLen + perpX * flex * 0.1);
    const ty = Math.round(baseGy + dirY * bladeLen + perpY * flex * 0.1);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.0) px(tx + dx, ty + dy, d > 1.8 ? 2 : 1);
      }
    }

    // 2. Curved wrapped handle grip & pommel behind bell guard
    for (let d = 2; d <= 34; d++) {
      const gx = baseGx - dirX * d;
      const gy = baseGy - dirY * d;
      const hw = d > 26 ? 5.6 : 4.2;
      for (let w = -6; w <= 6; w += 0.5) {
        const ppx = Math.round(gx + perpX * w);
        const ppy = Math.round(gy + perpY * w);
        if (Math.abs(w) <= hw) {
          if (Math.abs(w) > hw - 1.0) px(ppx, ppy, 2);
          else if (d > 28) bPx(ppx, ppy, w < 0 ? 1.5 : 9.5);
          else {
            const band = (d % 6 < 2);
            bPx(ppx, ppy, band ? 14.5 : (w < 0 ? 8.5 : 12.2));
          }
        }
      }
    }

    // 3. Silver dome-shaped bell guard cupping forward
    const guardX = baseGx - dirX * 3.2;
    const guardY = baseGy - dirY * 3.2;
    for (let sy = 55; sy < S - 4; sy++) {
      const row = sy * S;
      const bRow = bayer[sy & 3];
      for (let sx = 55; sx < S - 4; sx++) {
        const dx = sx - guardX, dy = sy - guardY;
        const along = dx * dirX + dy * dirY;
        const across = dx * perpX + dy * perpY;
        if (Math.abs(across) > 23.0 || along < -10.0 || along > 11.2) continue;
        const bowl = Math.hypot(across / 22.5, (along + 5.5) / 15.8);
        if (bowl > 1.0) continue;
        if (bowl > 0.90) { grid[row + sx] = 2; continue; }
        if (along < -4.8) {
          grid[row + sx] = bRow[sx & 3] < (across < 0 ? 7.2 : 12.0) ? 2 : 1;
        } else {
          let dens = across < -7 ? 1.5 : across > 9 ? 9.5 : 4.2;
          if (bowl > 0.72 && across > 4) dens = 11.5;
          if (Math.hypot(across + 7.5, along - 4.4) < 6.0) dens = 0.0;
          grid[row + sx] = bRow[sx & 3] < dens ? 2 : 1;
        }
      }
    }

    // Sharp thrust spark glint at tip during lunge peak
    if (lunge > 8.0) {
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) > 2) { px(tx + i - 3, ty - 3, 2); px(tx - 3, ty + i - 3, 2); }
      }
      px(tx - 3, ty - 3, 1); px(tx - 4, ty - 3, 1); px(tx - 2, ty - 3, 1);
      px(tx - 3, ty - 4, 1); px(tx - 3, ty - 2, 1);
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fencingfoil_mono;
},
function(){
const javelin_mono = (() => {
  // やり投げのやり　12fps・48コマ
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
    const slide = Math.cos(phase) * 9.0;
    const ang = -0.7854;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const cx = 78 + cosA * slide;
    const cy = 78 + sinA * slide;
    const glint = 0.5 + 0.5 * Math.cos(phase);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -73 || lx > 73) continue;

        let hw = 4.6, isTip = false, isGrip = false;
        if (lx > 39) {
          isTip = true;
          const u = (lx - 39) / 34;
          hw = lx < 44.5 ? 6.0 : 5.7 * (1 - u * 0.92);
        } else if (lx >= -17.5 && lx <= 17.5) {
          isGrip = true;
          hw = 5.9;
        } else if (lx < -39) {
          const u = (-lx - 39) / 34;
          hw = 4.4 * (1 - u * 0.52);
        }

        if (Math.abs(ly) > hw) continue;
        const bx = bRow[sx & 3];
        if (Math.abs(ly) > hw - 1.2) {
          grid[row + sx] = 2;
          continue;
        }
        let dens = 4.0;
        if (isGrip) {
          const cord = (Math.floor(lx + 90) % 4) < 2;
          if (Math.abs(lx) > 15.8) dens = 15.0; // metal end collar rings
          else dens = ly < -1.8 ? (cord ? 5.2 : 8.5) : (ly > 2.2 ? 13.5 : (cord ? 9.2 : 12.2));
        } else if (isTip) {
          dens = ly < -0.5 ? 0.0 : (ly < 1.8 ? 2.5 : 8.8);
        } else {
          dens = ly < -1.5 ? 0.5 : (ly < 1.2 ? 3.5 : 9.2);
          if (lx > -26 && lx < -18 && ly < 0) dens = 0.0;
        }
        grid[row + sx] = bx < dens ? 2 : 1;
      }
    }

    // Bright star sparkle gleaming at silver tip
    const tipX = Math.round(cx + cosA * 70);
    const tipY = Math.round(cy + sinA * 70);
    if (glint > 0.45) {
      const r = glint > 0.78 ? 9 : 5;
      for (let d = 1; d <= r; d++) {
        px(tipX + d, tipY - 1, 2); px(tipX + d, tipY + 1, 2);
        px(tipX - d, tipY - 1, 2); px(tipX - d, tipY + 1, 2);
        px(tipX - 1, tipY + d, 2); px(tipX + 1, tipY + d, 2);
        px(tipX - 1, tipY - d, 2); px(tipX + 1, tipY - d, 2);
      }
      for (let d = -r + 1; d <= r - 1; d++) { px(tipX + d, tipY, 1); px(tipX, tipY + d, 1); }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return javelin_mono;
},
function(){
const handgrip_mono = (() => {
  // ハンドグリップ　12fps・48コマ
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
  function capsule(x0, y0, x1, y1, r, fn) {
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
        const ppx = x0 + vx * proj, ppy = y0 + vy * proj;
        const d = Math.hypot(x - ppx, y - ppy);
        if (d <= r) fn(x, y, x - ppx, y - ppy, d, r);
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

    const u = t / N;
    let sq = 0;
    if (u < 0.35) sq = Math.pow(u / 0.35, 1.2);
    else if (u < 0.50) sq = 1.0;
    else sq = 1.0 - Math.sin(((u - 0.50) / 0.50) * Math.PI * 0.5);
    if (t === 0) sq = 0.2;

    const cx = 78, topY = 40;
    const spreadAng = 0.38 - sq * 0.22;

    const drawLeg = (side) => {
      const a = side * spreadAng;
      const sx = cx + side * 14.5 * Math.cos(sq * 0.3);
      const sy = topY + 4;
      const mx = sx + Math.sin(a) * 31;
      const my = sy + Math.cos(a) * 31;
      const ex = sx + Math.sin(a) * 89;
      const ey = sy + Math.cos(a) * 89;

      // Steel rod from torsion coil to handle
      capsule(sx, sy, mx, my, 4.4, (x, y, dx, dy, d, r) => {
        if (d > r - 1.1) px(x, y, 2);
        else bPx(x, y, dx < -1.0 ? 0.5 : dx > 1.5 ? 9.5 : 3.8);
      });

      // Ergonomic sculpted black handle grip (single bounding-box pass for speed)
      const len = Math.hypot(ex - mx, ey - my);
      const ux = (ex - mx) / len, uy = (ey - my) / len;
      const pvx = -uy, pvy = ux;
      const gMinX = Math.max(3, Math.floor(Math.min(mx, ex) - 14));
      const gMaxX = Math.min(S - 4, Math.ceil(Math.max(mx, ex) + 14));
      const gMinY = Math.max(3, Math.floor(Math.min(my, ey) - 14));
      const gMaxY = Math.min(S - 4, Math.ceil(Math.max(my, ey) + 14));
      for (let y = gMinY; y <= gMaxY; y++) {
        const row = y * S;
        const bRow = bayer[y & 3];
        for (let x = gMinX; x <= gMaxX; x++) {
          const rx = x - mx, ry = y - my;
          const along = rx * ux + ry * uy;
          if (along < -2 || along > len + 3) continue;
          const across = rx * pvx + ry * pvy;
          const k = clamp(along / len, 0, 1);
          const groove = Math.sin(k * Math.PI * 6) * 1.6;
          const r = along > len - 3 ? 8.8 : 10.2 + groove;
          const ad = Math.abs(across);
          if (ad > r) continue;
          if (ad > r - 1.3 || along > len + 1.2) {
            grid[row + x] = 2;
          } else if (along > len - 3.5) {
            grid[row + x] = bRow[x & 3] < (across * side > 0 ? 1.8 : 9.8) ? 2 : 1;
          } else {
            let dens;
            if (side < 0) dens = across < -4.8 ? 4.8 : across > 5.0 ? 14.5 : (groove > 0.7 && across < -1.2 ? 2.2 : 10.5);
            else dens = across < -5.0 ? 14.5 : across > 4.8 ? 4.8 : (groove > 0.7 && across > 1.2 ? 2.2 : 10.5);
            grid[row + x] = bRow[x & 3] < dens ? 2 : 1;
          }
        }
      }
    };

    drawLeg(-1);
    drawLeg(1);

    // Tightly coiled shiny metallic torsion spring (crisp alternating rings)
    const coilR = 18.8 - sq * 2.5;
    for (let y = topY - 24; y <= topY + 24; y++) {
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = cx - 24; x <= cx + 24; x++) {
        const dx = x - cx, dy = y - topY;
        const d = Math.hypot(dx, dy);
        if (d < 7.2 || d > coilR + 3.8) continue;
        const ringBand = Math.abs((d - coilR) / 3.8);
        if (ringBand <= 1.0) {
          const innerSeam = (Math.abs(d - (coilR - 1.2)) < 0.75) || (Math.abs(d - (coilR + 1.2)) < 0.75);
          if (d > coilR + 2.6 || d < 8.4 || innerSeam) {
            grid[row + x] = 2;
          } else {
            const dens = (dx < 2 && dy < 2) ? 0.5 : (dx > 6 && dy > 4) ? 9.5 : 3.2;
            grid[row + x] = bRow[x & 3] < dens ? 2 : 1;
          }
        }
      }
    }
    // Hollow center aperture peeking through spring coil
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dy) < 6.0) grid[(topY + dy) * S + (cx + dx)] = 0;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handgrip_mono;
},
function(){
const abroller_mono = (() => {
  // 腹筋ローラー　12fps・48コマ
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
  function capsule(x0, y0, x1, y1, r, fn) {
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
        const ppx = x0 + vx * proj, ppy = y0 + vy * proj;
        const d = Math.hypot(x - ppx, y - ppy);
        if (d <= r) fn(x, y, proj, x - ppx, y - ppy, d, r);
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
    const rollShift = -Math.sin(phase) * 6.5;
    const spinAng = -Math.sin(phase) * Math.PI * 2;
    const cx = 78 + rollShift;
    const cy = 78 - Math.sin(phase) * 3.0;
    const axX = 0.84, axY = 0.54;
    const shadShift = Math.sin(phase) * 0.45;

    // 1. Rear-left blue foam handle grip
    capsule(cx - axX * 17, cy - axY * 17, cx - axX * 48, cy - axY * 48, 10.0, (x, y, k, dx, dy, d, r) => {
      if (d > r - 1.2) { px(x, y, 2); return; }
      const ny = (dy * axX - dx * axY) / r;
      bPx(x, y, ny < -0.5 + shadShift * 0.3 ? 1.2 : ny < 0 ? 4.2 : ny > 0.5 ? 11.2 : 7.5);
    });
    capsule(cx - axX * 48, cy - axY * 48, cx - axX * 52, cy - axY * 52, 8.8, (x, y, k, dx, dy, d, r) => {
      bPx(x, y, dy < 0 ? 9.5 : 14.2);
    });

    // 2. Thick oblique black rubber wheel with spinning treads & spokes
    const treadOffX = -8.2, treadOffY = 5.6;
    for (let y = Math.floor(cy - 48); y <= Math.ceil(cy + 52); y++) {
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = Math.floor(cx - 44); x <= Math.ceil(cx + 44); x++) {
        const dFront = Math.hypot((x - cx) / 29.5, (y - cy) / 42.5);
        const dBack = Math.hypot((x - (cx + treadOffX)) / 29.5, (y - (cy + treadOffY)) / 42.5);
        const bx = bRow[x & 3];

        if (dBack <= 1.0 && dFront > 0.90) {
          const a = Math.atan2((y - cy) / 42.5, (x - cx) / 29.5) + spinAng;
          const tread = Math.cos(a * 12.0) > 0.25;
          grid[row + x] = bx < (y < cy - 22 ? (tread ? 8.5 : 12.0) : (tread ? 11.5 : 15.0)) ? 2 : 1;
        } else if (dFront <= 1.0) {
          const ex = (x - cx) / 29.5;
          const ey = (y - cy) / 42.5;
          const a = Math.atan2(ey, ex) + spinAng;
          if (dFront > 0.95) grid[row + x] = 2;
          else if (dFront > 0.78) {
            const tread = Math.cos(a * 12.0) > 0.3;
            grid[row + x] = bx < (ey < -0.35 ? (tread ? 8.0 : 12.2) : (tread ? 11.5 : 15.2)) ? 2 : 1;
          } else if (dFront > 0.65) {
            grid[row + x] = bx < (ey < 0 ? 2.5 : 9.0) ? 2 : 1; // bright inner rim ring
          } else if (dFront > 0.25) {
            const spoke = Math.cos(a * 5.0) > 0.45;
            grid[row + x] = bx < (spoke ? (ey < 0 ? 0.5 : 4.2) : 13.5) ? 2 : 1;
          } else {
            grid[row + x] = bx < (ey < 0 ? 1.0 : 6.2) ? 2 : 1;
          }
        }
      }
    }

    // 3. Front-right blue foam handle grip with molded rings
    capsule(cx + axX * 3.5, cy + axY * 3.5, cx + axX * 48, cy + axY * 48, 10.8, (x, y, k, dx, dy, d, r) => {
      if (d > r - 1.2) { px(x, y, 2); return; }
      const ny = (dy * axX - dx * axY) / r;
      const ring = Math.sin(k * Math.PI * 10) > 0.78;
      let dens = ny < -0.55 + shadShift * 0.25 ? 0.8 : ny < 0 + shadShift * 0.2 ? 3.8 : ny > 0.48 ? 10.5 : 7.0;
      if (ring) dens += 3.5;
      bPx(x, y, clamp(dens, 0, 15));
    });
    capsule(cx + axX * 47, cy + axY * 47, cx + axX * 51, cy + axY * 51, 9.2, (x, y, k, dx, dy, d, r) => {
      bPx(x, y, dy < 0 ? 8.5 : 14.5);
    });

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return abroller_mono;
},
function(){
const cleats_mono = (() => {
  // サッカースパイク　12fps・48コマ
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
    const liftAng = 0.14 * (0.5 + 0.5 * Math.cos(phase));
    const cosA = Math.cos(liftAng), sinA = Math.sin(liftAng);
    const pivX = 122, pivY = 104;
    const shinePos = 22 + ((t * 4.2) % 126);
    const studXs = [33, 48, 85, 102, 117];

    for (let sy = 10; sy < S - 6; sy++) {
      const row = sy * S;
      const bRow = bayer[sy & 3];
      for (let sx = 8; sx < S - 6; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        // 1. Black cleat studs below soleplate
        for (const stX of studXs) {
          if (x >= stX - 4.8 && x <= stX + 4.8 && y >= 100 && y <= 113) {
            const tap = (y - 100) / 13.0;
            if (Math.abs(x - stX) <= 4.8 - tap * 1.6) {
              v = (x < stX - 1.5 && y < 109) ? 1 : 2;
            }
          }
        }

        // 2. White synthetic soccer cleat upper body
        if (x >= 22 && x <= 135) {
          let topY, botY = 99.0;
          if (x < 30.5) {
            topY = 56 + (30.5 - x) * 1.6;
            botY = 97.5 - (30.5 - x) * 0.5;
          } else if (x < 48) {
            const u = (x - 30.5) / 17.5;
            topY = 56.0 + Math.sin(u * Math.PI) * 11.4;
          } else if (x < 72) {
            const u = (x - 48) / 24;
            topY = 57.5 - Math.sin(u * Math.PI * 0.85) * 9.8 + u * 10.8;
          } else if (x < 122) {
            const u = (x - 72) / 50;
            topY = 63.0 + u * 20.6;
          } else {
            const u = (x - 122) / 13;
            topY = 83.6 + u * u * 9.8;
            botY = 99.0 - u * u * 3.2;
          }

          if (y >= topY && y <= botY) {
            if (y >= botY - 5.6) {
              v = (y < botY - 3.2 && x > 40 && x < 108) ? (bx < 7.5 ? 2 : 1) : 2;
            } else if (y < topY + 1.8) {
              v = 2;
            } else {
              let dens = 0.0;
              if (y >= botY - 11.5) dens = 2.8;
              if (x < 30 || x > 122) dens = 2.5;
              // Collar rim
              if (x >= 35 && x <= 57 && y >= topY && y <= topY + 5.5) dens = 11.2;

              // Dynamic flowing blue streamline graphics across side
              const wave1 = 79.0 - Math.sin((x - 22) * 0.04) * 12.0 + (x - 52) * 0.14;
              const wave2 = 88.0 - Math.sin((x - 26) * 0.042) * 8.2 + (x - 52) * 0.10;
              if (x >= 26 && x <= 115 && Math.abs(y - wave1) < 4.8) {
                dens = y > wave1 + 2.2 ? 12.8 : 8.5;
              } else if (x >= 35 && x <= 100 && Math.abs(y - wave2) < 2.8) {
                dens = 9.0;
              }
              if (x <= 40 && y >= 72 && y <= botY - 6.5) dens = 9.5;

              // Angled laces across instep
              if (x >= 70 && x <= 96 && y >= topY && y <= topY + 6.5 && (Math.round(x) % 6) < 2) {
                dens = 15.0;
              }
              // Moving glossy sheen band
              const sd = (x + y * 0.45) - shinePos;
              if (sd >= -3.8 && sd <= 3.2) dens = 0.0;
              v = bx < dens ? 2 : 1;
            }
          }
        }
        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cleats_mono;
},
function(){
const catcherhelmet_mono = (() => {
  // 野球ヘルメット　12fps・48コマ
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
    const tilt = 0.065 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 71, cy = 78;
    const shineX = -58 + ((t * 4.2) % 148);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const x = dx * cosA + dy * sinA;
        const y = -dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];

        const dDome = Math.hypot(x / 49.0, (y + 4.4) / 46.8);
        const inDome = dDome <= 1.0 && (y <= 25.5 || x < 4.4);
        const inRear = x >= -50.0 && x <= -2.2 && y >= 11.0 && y <= 38.0 &&
                       Math.hypot((x + 25.5) / 25.0, (y - 11.0) / 27.0) <= 1.0;
        const inEarFlap = x >= -29.0 && x <= 15.6 && y >= 17.8 && y <= 52.0 &&
                          Math.hypot((x + 6.6) / 22.8, (y - 22.2) / 30.0) <= 1.0 &&
                          !(x > 5.5 && y > 40.0 && Math.hypot(x - 5.5, y - 40.0) > 11.2);
        const inBrim = x >= 24.5 && x <= 72.0 && y >= 8.8 && y <= 28.0 &&
                       y >= 8.4 + (x - 24.5) * 0.20 &&
                       y <= 22.2 + (x - 24.5) * 0.10 - (x > 64.5 ? (x - 64.5) * 0.5 : 0);

        if (inDome || inRear || inEarFlap || inBrim) {
          let dens = 10.6;
          if (inBrim) {
            dens = y < 15.0 + (x - 24.5) * 0.15 ? 8.2 : 14.0;
            if (x > 58 && y < 19) dens = 5.5;
          } else {
            const ld = Math.hypot((x + 16) / 40, (y + 22) / 35);
            if (ld < 0.44) dens = 7.4;
            else if (x > 24 || y > 31 || (dDome > 0.90 && x + y > 13)) dens = 13.8;

            // Ear flap recessed edge & circular ear hole
            if (inEarFlap && y > 21) {
              const eDist = Math.hypot(x + 6.6, y - 35.6);
              if (eDist < 6.8) {
                dens = eDist < 4.2 ? 16.0 : 8.5;
              } else if (Math.hypot((x + 6.6) / 22.8, (y - 22.2) / 30.0) > 0.87) {
                dens = 15.0;
              } else {
                dens = x < -9 ? 8.2 : 11.2;
              }
            }
            if (Math.abs(x - 25.5) < 1.8 && y >= 6 && y <= 22) dens = 15.0;
            // Air vent holes along crown
            if (Math.hypot(x + 2.2, y + 37.8) < 3.0 || Math.hypot(x + 20.0, y + 33.4) < 2.8) {
              dens = 16.0;
            }
          }

          // White glossy diagonal reflection band sweeping backward -> forward
          if (dens < 15.8) {
            const sd = (x + y * 0.48) - shineX;
            if (sd >= -5.0 && sd <= 4.0) dens = 0.0;
            else if (sd > 4.0 && sd <= 9.8) dens = Math.max(0, dens - 4.8);
            else if (sd >= -10.5 && sd < -5.0) dens = Math.max(0, dens - 3.5);
          }

          grid[row + sx] = bx < clamp(dens, 0, 16) ? 2 : 1;
        } else if (x >= 24 && x <= 42 && y >= 23 && y <= 29 && y <= 25 + (42 - x) * 0.16) {
          grid[row + sx] = 2; // dark inner lining peek under brim arch
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return catcherhelmet_mono;
},
function(){
const cricketbat_mono = (() => {
  // クリケットバット　12fps・48コマ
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

    const u = t / N;
    let swing = 0;
    if (u < 0.30) swing = -0.22 * Math.sin((u / 0.30) * Math.PI * 0.5);
    else if (u < 0.62) swing = -0.22 + 0.52 * Math.sin(((u - 0.30) / 0.32) * Math.PI * 0.5);
    else swing = 0.30 * (1 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5));
    if (t === 0) swing = 0.16;

    const pivX = 35, pivY = 35;
    const baseAng = 0.72 + swing;
    const cosA = Math.cos(baseAng), sinA = Math.sin(baseAng);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - pivY;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (lx < -6.5 || lx > 125) continue;

        const bx = bRow[sx & 3];
        let v = 0;

        // 1. Blue rubber-wrapped grip handle
        if (lx <= 43.0) {
          const rGrip = lx < 1.0 ? 7.0 : 6.4;
          if (Math.abs(ly) <= rGrip) {
            if (Math.abs(ly) > rGrip - 1.2 || lx > 39.0) {
              v = 2;
            } else {
              const band = (Math.floor(lx + 20) % 6) < 2;
              let dens = ly < -2.2 ? (band ? 2.5 : 6.2) : (ly > 2.6 ? 13.5 : (band ? 11.8 : 8.5));
              v = bx < dens ? 2 : 1;
            }
          }
        }
        // 2. Tapered splice shoulders
        else if (lx < 55.0) {
          const u2 = (lx - 43.0) / 12.0;
          const hw = 6.5 + u2 * 13.5;
          if (Math.abs(ly) <= hw) {
            if (Math.abs(ly) > hw - 1.3) v = 2;
            else if (Math.abs(ly) < (1 - u2) * 6.5 + 1.4) v = 2; // classic V-splice seam
            else v = bx < (ly < 0 ? 1.5 : 6.5) ? 2 : 1;
          }
        }
        // 3. Wide flat willow blade with raised central ridge spine
        else {
          let hw = 20.0;
          if (lx > 112.0) {
            const u2 = (lx - 112.0) / 13.0;
            hw = 20.0 * Math.sqrt(Math.max(0, 1 - u2 * u2 * 0.82));
          }
          if (Math.abs(ly) <= hw) {
            if (ly > hw - 4.2 || lx > 121.0) {
              v = 2; // thick bottom edge depth
            } else if (Math.abs(ly) > hw - 1.3) {
              v = 2;
            } else {
              let dens = ly < 0 ? 1.0 : 4.2;
              if (Math.abs(ly) < 2.8) dens = 0.0; // crisp raised ridge highlight
              else if (ly >= 2.8 && ly < 4.5) dens = 12.0; // crisp ridge shadow edge
              const grain = Math.sin(ly * 0.72 + Math.sin(lx * 0.12) * 0.8);
              if (grain > 0.82 && Math.abs(ly) > 4.5) dens += 3.2;
              const sd = (lx - 58) - (swing * 76 + 34);
              if (Math.abs(sd) < 4.8 && ly < hw - 5.0) dens = 0.0;
              v = bx < clamp(dens, 0, 15) ? 2 : 1;
            }
          }
        }
        if (v) grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cricketbat_mono;
}
]);
