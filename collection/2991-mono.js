window.pixelBatch("2991-mono",[
function(){
const boardgame_mono = (() => {
  // ボードゲーム盤　12fps・48コマ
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
  const cx = 78, cy = 74;
  const hw = 54, hh = 32.5;
  function toScreen(u, v) {
    return [cx + (u - v) * (hw / 5.0) * 1.05, cy + (u + v) * (hh / 5.0) * 1.08];
  }
  function drawPiece(sx, sy, isDark) {
    const px0 = Math.round(sx), py0 = Math.round(sy);
    // Clean white halo behind piece so it pops vividly off the patterned board tiles
    for (let dy = -21; dy <= 5; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        let near = false;
        if (dy >= -2 && dy <= 4 && Math.hypot(dx / 8.8, (dy - 1) / 4.2) <= 1.0) near = true;
        else if (dy >= -11 && dy <= -1 && Math.abs(dx) <= 6.8 - ((-dy) / 10) * 2.4) near = true;
        else if (Math.hypot(dx, dy + 14) <= 6.8) near = true;
        if (near) px(px0 + dx, py0 + dy, 1);
      }
    }
    // Base disc
    for (let dy = -1; dy <= 3; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx / 7.2, (dy - 1) / 3.0) <= 1.0) {
          if (Math.hypot(dx / 7.2, (dy - 1) / 3.0) > 0.78) px(px0 + dx, py0 + dy, 2);
          else bPx(px0 + dx, py0 + dy, isDark ? (dx < -1 ? 9.0 : 14.0) : (dx < -1 ? 0.5 : 4.5));
        }
      }
    }
    // Conical body
    for (let y = -10; y <= -1; y++) {
      const r = 5.4 - ((-y) / 10) * 2.4;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.abs(dx) >= r - 0.8) px(px0 + dx, py0 + y, 2);
        else bPx(px0 + dx, py0 + y, isDark ? (dx < 0 ? 9.5 : 14.5) : (dx < 0 ? 0.0 : 5.2));
      }
    }
    // Round pawn head
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        if (d > 3.9) px(px0 + dx, py0 - 14 + dy, 2);
        else if (dx <= -1 && dy <= -1 && d < 2.8) px(px0 + dx, py0 - 14 + dy, 1);
        else bPx(px0 + dx, py0 - 14 + dy, isDark ? 12.2 : (dx > 1 || dy > 1 ? 5.5 : 0.0));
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

  // Distinct monochrome engraving patterns for red, yellow, blue, green tiles
  const tileDens = [11.2, 2.0, 8.2, 4.8];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Thick wooden board edge underneath oblique diamond
    for (let dy = 13; dy >= 1; dy--) {
      for (let y = 26; y <= 135; y++) {
        for (let x = 8; x <= 148; x++) {
          const nu = (x - cx) / (hw + 4.5);
          const nv = (y - dy - cy) / (hh + 4.5);
          if (Math.abs(nu) + Math.abs(nv) <= 1.0) {
            if (dy >= 12) px(x, y, 2);
            else bPx(x, y, x < cx ? 7.5 : 12.2);
          }
        }
      }
    }

    // 2. Diamond top board surface with 16 alternating track spaces
    for (let y = 22; y <= 126; y++) {
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = 8; x <= 148; x++) {
        const ax = (x - cx) / ((hw / 5.0) * 1.05);
        const ay = (y - cy) / ((hh / 5.0) * 1.08);
        const u = (ay + ax) * 0.5;
        const v = (ay - ax) * 0.5;
        if (Math.abs(u) > 2.75 || Math.abs(v) > 2.75) continue;

        const bx = bRow[x & 3];
        if (Math.abs(u) > 2.5 || Math.abs(v) > 2.5) {
          grid[row + x] = bx < ((u + v) > 1.5 ? 12.5 : 4.2) ? 2 : 1;
          continue;
        }
        const gu = Math.floor(u + 2.5);
        const gv = Math.floor(v + 2.5);
        const fu = (u + 2.5) - gu;
        const fv = (v + 2.5) - gv;
        const isBorder = gu === 0 || gu === 4 || gv === 0 || gv === 4;

        if (isBorder) {
          if (fu < 0.08 || fu > 0.92 || fv < 0.08 || fv > 0.92) {
            grid[row + x] = 2;
          } else {
            let idx = 0;
            if (gv === 0) idx = gu;
            else if (gu === 4) idx = 4 + gv;
            else if (gv === 4) idx = 8 + (4 - gu);
            else idx = 12 + (4 - gv);
            const tIdx = idx % 4;
            let dens = tileDens[tIdx];
            if (tIdx === 2 && ((x + y) & 3) === 0) dens += 3.0;
            if (tIdx === 3 && ((x - y) & 3) === 0) dens += 2.5;
            grid[row + x] = bx < dens ? 2 : 1;
          }
        } else {
          // Clean pale inner courtyard with subtle diamond motif
          let dens = 0.0;
          if (Math.abs(u) > 1.38 || Math.abs(v) > 1.38) dens = 3.5;
          else if ((Math.abs(u + v) < 0.22 && Math.abs(u - v) < 0.85) ||
                   (Math.abs(u - v) < 0.22 && Math.abs(u + v) < 0.85)) dens = 6.5;
          grid[row + x] = bx < dens ? 2 : 1;
        }
      }
    }

    // 3. Stationary light pawn on front-left track cell (gu=1, gv=4)
    const [bx0, by0] = toScreen(1 - 2.0, 4 - 2.0);
    drawPiece(bx0, by0, false);

    // 4. Hopping dark pawn moving between (3,4) and (4,4)
    let hopT = 0;
    const u = t / N;
    if (u < 0.35) hopT = u / 0.35;
    else if (u < 0.50) hopT = 1.0;
    else if (u < 0.85) hopT = 1.0 - (u - 0.50) / 0.35;
    if (t === 0) hopT = 0.45;

    const hopArc = Math.sin(hopT * Math.PI) * 21.0;
    const [rx, ry] = toScreen(3.0 + hopT - 2.0, 4.0 - 2.0);
    if (hopArc > 3.0) {
      for (let dx = -5; dx <= 5; dx++) bPx(Math.round(rx + dx), Math.round(ry), 8.5);
    }
    drawPiece(rx, ry - hopArc, true);

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boardgame_mono;
},
function(){
const shogiboard_mono = (() => {
  // 将棋盤　12fps・48コマ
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
  function drawFoot(fx, fy) {
    for (let dy = 0; dy <= 16; dy++) {
      const hw = (dy <= 1 || dy >= 15) ? 6 : (dy <= 3 || dy >= 13) ? 8 : 9;
      for (let dx = -hw; dx <= hw; dx++) {
        if (dy === 0 || dy === 16 || Math.abs(dx) === hw) px(fx + dx, fy + dy, 2);
        else bPx(fx + dx, fy + dy, dx >= 2 || dy >= 11 ? 10.5 : (dx <= -4 ? 2.5 : 6.2));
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

    const shinePos = -40 + ((t * 4.8) % 192);

    // 1. Traditional carved wooden feet (front-left, front-right, back-right)
    drawFoot(41, 115);
    drawFoot(104, 115);
    drawFoot(124, 98);

    // 2. Thick right side slab face
    for (let dx = 0; dx <= 22; dx++) {
      const x = 113 + dx;
      const yTop = Math.round(67 - dx * 1.9);
      const yBot = Math.round(115 - dx * 1.0);
      for (let y = yTop; y <= yBot; y++) {
        if (y === yTop || y >= yBot - 1 || dx === 22) px(x, y, 2);
        else {
          const grain = (((x + Math.round(y * 0.4)) % 11) === 0) ? 3.2 : 0.0;
          bPx(x, y, 8.8 + grain);
        }
      }
    }

    // 3. Thick front vertical wood slab face (x: 22..113, y: 67..115)
    for (let y = 67; y <= 115; y++) {
      for (let x = 22; x <= 113; x++) {
        if (y === 67 || y === 115 || x === 22 || x === 113) { px(x, y, 2); continue; }
        let dens = 4.6;
        if (x >= 103 || y >= 107) dens = 7.4;
        const grain = Math.sin(x * 0.21 + Math.sin(y * 0.07) * 1.2);
        if (grain > 0.78) dens += 3.2;
        bPx(x, y, clamp(dens, 0, 14));
      }
    }

    // 4. Oblique playing top surface deck (7x7 crisp grid + 4 star dots)
    for (let y = 26; y <= 67; y++) {
      const v = (y - 26) / 41;
      const xL = Math.round(44 - v * 22);
      const xR = Math.round(135 - v * 22);
      for (let x = xL; x <= xR; x++) {
        if (y === 26 || y === 67 || x === xL || x === xR) { px(x, y, 2); continue; }
        const u = (x - xL) / Math.max(1, xR - xL);
        let dens = 1.6;
        const grain = Math.sin(u * 38.0 + Math.sin(v * 6.0) * 1.4);
        if (grain > 0.72) dens = 0.4;
        else if (grain < -0.78) dens = 3.5;

        let isInk = false;
        const bu = (u - 0.08) / 0.84;
        const bv = (v - 0.10) / 0.80;
        if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
          const nearCol = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.07;
          const nearRow = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.085;
          if ((nearCol && bv >= 0 && bv <= 1) || (nearRow && bu >= 0 && bu <= 1)) isInk = true;
          for (const [su, sv] of [[2 / 6, 2 / 6], [4 / 6, 2 / 6], [2 / 6, 4 / 6], [4 / 6, 4 / 6]]) {
            if (Math.hypot((bu - su) * 6, (bv - sv) * 6) < 0.25) isInk = true;
          }
        }

        // Gentle diagonal white sheen sweeping quietly across wooden deck
        const sd = (x + y * 1.1) - shinePos;
        if (isInk) {
          bPx(x, y, (sd >= -5.0 && sd <= 5.0) ? 7.5 : 15.8);
        } else if (sd >= -5.0 && sd <= 5.0) {
          px(x, y, 1);
        } else {
          bPx(x, y, dens);
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shogiboard_mono;
},
function(){
const goboard_mono = (() => {
  // 碁盤と碁石　12fps・48コマ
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
  function drawStone(cx, cy, isWhite, liftY) {
    const sy = Math.round(cy - liftY);
    const sx = Math.round(cx);
    // Contact or airborne shadow on board
    const sr = liftY > 1 ? Math.max(4, 8.2 - liftY * 0.14) : 8.8;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx / sr, dy / (sr * 0.56)) <= 1.0) {
          bPx(sx + dx, Math.round(cy) + dy + 2, 8.5);
        }
      }
    }
    // Glossy convex clam/slate Go stone
    const rx = 9.0, ry = 6.9;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        if (d > 0.85) { px(sx + dx, sy + dy, 2); continue; }
        if (isWhite) {
          const dens = (dy > 2.2 || dx > 4.2) ? 5.2 : 0.0;
          bPx(sx + dx, sy + dy, dens);
        } else {
          if (dx >= -5 && dx <= -2 && dy >= -3 && dy <= -1) px(sx + dx, sy + dy, 1);
          else bPx(sx + dx, sy + dy, 14.2);
        }
      }
    }
  }
  const staticStones = [
    [2, 2, false], [3, 2, true], [4, 2, false],
    [2, 3, true],  [3, 3, false],
    [4, 4, true],  [2, 4, false],
    [3, 4, false], [4, 3, true]
  ];
  function gridPos(gx, gy) {
    const bu = gx / 6, bv = gy / 6;
    const u = 0.12 + bu * 0.76;
    const v = 0.14 + bv * 0.72;
    const y = 44 + v * 60;
    const xL = 37 - v * 20;
    const xR = 136 - v * 20;
    return [xL + u * (xR - xL), y];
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

    // 1. Thick wooden board right side face
    for (let dx = 0; dx <= 20; dx++) {
      const x = 116 + dx;
      const yTop = Math.round(104 - dx * 3.0);
      const yBot = Math.round(126 - dx * 2.8);
      for (let y = yTop; y <= yBot; y++) {
        if (dx >= 19 || y === yTop || y === yBot) px(x, y, 2);
        else bPx(x, y, 9.2);
      }
    }
    // Front wooden slab thickness
    for (let y = 104; y <= 126; y++) {
      for (let x = 17; x <= 116; x++) {
        if (y === 104 || y === 126 || x === 17 || x === 116) px(x, y, 2);
        else bPx(x, y, ((x + y) % 13 === 0) ? 9.5 : 5.6);
      }
    }

    // 2. Top wooden Go board surface with crisp 7x7 grid + 5 star dots
    for (let y = 44; y <= 104; y++) {
      const v = (y - 44) / 60;
      const xL = Math.round(37 - v * 20);
      const xR = Math.round(136 - v * 20);
      for (let x = xL; x <= xR; x++) {
        if (y === 44 || y === 104 || x === xL || x === xR) { px(x, y, 2); continue; }
        const u = (x - xL) / Math.max(1, xR - xL);
        let dens = Math.sin(u * 26.0 + Math.sin(v * 5.0)) > 0.72 ? 0.4 : 1.8;
        const bu = (u - 0.12) / 0.76;
        const bv = (v - 0.14) / 0.72;
        if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
          const nearC = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.075;
          const nearR = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.088;
          if ((nearC && bv >= 0 && bv <= 1) || (nearR && bu >= 0 && bu <= 1)) dens = 15.8;
          for (const [hx, hy] of [[1 / 6, 1 / 6], [5 / 6, 1 / 6], [3 / 6, 3 / 6], [1 / 6, 5 / 6], [5 / 6, 5 / 6]]) {
            if (Math.hypot((bu - hx) * 6, (bv - hy) * 6) < 0.24) dens = 15.8;
          }
        }
        bPx(x, y, dens);
      }
    }

    // 3. Static Go stones sorted back-to-front
    for (const [gx, gy, isW] of staticStones) {
      const [sx, sy] = gridPos(gx, gy);
      drawStone(sx, sy, isW, 0);
    }

    // 4. Descending new white stone dropping softly onto intersection (5, 2)
    const [nx, ny] = gridPos(5, 2);
    if (t < 38) {
      if (t < 14) {
        const u = t / 14;
        drawStone(nx, ny, true, (1 - u * u) * 39);
      } else if (t < 30) {
        drawStone(nx, ny, true, 0);
        if (t < 19) {
          px(Math.round(nx) - 13, Math.round(ny) - 4, 2); px(Math.round(nx) - 12, Math.round(ny) - 4, 1);
          px(Math.round(nx) + 13, Math.round(ny) - 4, 2); px(Math.round(nx) + 12, Math.round(ny) - 4, 1);
        }
      } else {
        const step = t - 30;
        if (step < 6) {
          for (let dy = -6; dy <= 6; dy++) {
            for (let dx = -8; dx <= 8; dx++) {
              if (((dx + dy) & 1) === 0 && Math.hypot(dx / 8, dy / 6) <= 1.0 - step * 0.14) {
                px(Math.round(nx + dx), Math.round(ny + dy), 1);
              }
            }
          }
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goboard_mono;
},
function(){
const playingcards_mono = (() => {
  // トランプの束　12fps・48コマ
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

  function inSpade(lx, ly) {
    const x = Math.abs(lx);
    if (ly >= -16.5 && ly <= 6.5) {
      const u = (ly + 16.5) / 23.0;
      if (u < 0.68) return x <= Math.sin((u / 0.68) * Math.PI * 0.5) * 14.8 + 0.5;
      return Math.hypot(x - 6.5, ly - 1.0) <= 7.6;
    }
    if (ly > 5.5 && ly <= 17.5) {
      return x <= 2.2 + Math.pow((ly - 5.5) / 12.0, 1.4) * 6.0;
    }
    return false;
  }
  function drawCard(pivX, pivY, ang, isFront) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 26.8, hh = 41.2;
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - pivY;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA + 48.0;
        const rx = Math.max(0, Math.abs(lx) - (hw - 5.4));
        const ry = Math.max(0, Math.abs(ly) - (hh - 5.4));
        const rd = Math.hypot(rx, ry);
        if (rd > 7.2) continue;
        if (rd > 5.2) { grid[row + sx] = 2; continue; }

        const bx = bRow[sx & 3];
        if (!isFront) {
          // Red diamond-lattice patterned card back (engraved woodcut contrast)
          if (Math.abs(lx) > hw - 5.5 || Math.abs(ly) > hh - 5.5) {
            grid[row + sx] = bx < ((lx > hw - 8 || ly > hh - 8) ? 3.2 : 0.0) ? 2 : 1;
          } else {
            const p1 = Math.abs(((lx + ly + 160) % 11) - 5.5);
            const p2 = Math.abs(((lx - ly + 160) % 11) - 5.5);
            if (p1 < 1.3 || p2 < 1.3) grid[row + sx] = 1;
            else grid[row + sx] = bx < ((lx > 11 || ly > 18) ? 12.2 : 9.6) ? 2 : 1;
          }
        } else {
          // Crisp pure-white face card with bold central black Spade (no digits/letters)
          let v = 1;
          if (lx > hw - 5.5 || ly > hh - 5.5) v = bx < 2.6 ? 2 : 1;
          if (inSpade(lx, ly)) v = 2;
          if (inSpade((lx + 19.8) * 2.4, (ly + 31.8) * 2.4)) v = 2;
          if (inSpade((lx - 19.8) * 2.4, (31.8 - ly) * 2.4)) v = 2;
          grid[row + sx] = v;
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
    const spread = 0.5 + 0.5 * Math.cos(phase);
    const baseStep = 0.20 + spread * 0.11;
    const pivX = 76, pivY = 123;

    for (let i = 0; i < 4; i++) {
      const ang = (i - 1.7) * baseStep;
      drawCard(pivX + (i - 1.5) * 2.6, pivY, ang, i === 3);
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playingcards_mono;
},
function(){
const roulettewheel_mono = (() => {
  // カジノルーレット　12fps・48コマ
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

    const cx = 78, cy = 78;
    const wheelAng = (t / N) * Math.PI * 2;
    const ballAng = -(t / N) * Math.PI * 4;
    const glintAng = wheelAng;

    for (let y = 10; y <= 146; y++) {
      const row = y * S;
      const dy = y - cy;
      const bRow = bayer[y & 3];
      for (let x = 10; x <= 146; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > 65.5) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const rotAng = ((ang - wheelAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sect = Math.floor(rotAng / (Math.PI / 8));
        const sectFrac = (rotAng % (Math.PI / 8)) / (Math.PI / 8);
        const bx = bRow[x & 3];
        let v = 2;

        // 1. Dark mahogany wood outer bowl rim
        if (r >= 53.8) {
          if (r > 63.0) v = 2;
          else if (r < 56.2) v = bx < ((dx + dy < 0) ? 1.5 : 8.5) ? 2 : 1; // bright brass bevel lip
          else v = bx < ((dx + dy < -18) ? 7.8 : (dx + dy > 22 ? 13.8 : 10.8)) ? 2 : 1;
        }
        // 2. Concave ivory ball track channel
        else if (r >= 44.5) {
          v = bx < ((dx + dy < 0) ? 5.2 : 2.2) ? 2 : 1;
          if (Math.abs(r - 49.5) < 1.2 && dx + dy < 0) v = 2;
        }
        // 3. Spinning pocket ring (alternating red/black + 1 distinct striped pocket)
        else if (r >= 28.2) {
          if (sectFrac < 0.095 || sectFrac > 0.905 || r > 42.6 || r < 30.2) {
            v = 1; // bright thin brass fret dividers
          } else if (sect === 0) {
            v = bx < 5.5 ? 2 : 1; // single zero slot (no digits)
          } else {
            v = (sect % 2 === 1) ? (bx < 8.8 ? 2 : 1) : 2;
          }
        }
        // 4. Inner rotating wood cone slope
        else if (r >= 15.2) {
          v = bx < ((dx + dy < 0) ? 6.5 : 11.2) ? 2 : 1;
          if (sectFrac < 0.10) v = 2;
        }
        // 5. Golden central turret hub
        else {
          v = bx < ((dx + dy < 0) ? 1.2 : 7.2) ? 2 : 1;
          if (r < 7.0) v = (dx < 0 && dy < 0) ? 1 : (bx < 3.0 ? 2 : 1);
        }

        // Cross spinner arms & 4 finial ball knobs
        if (r >= 4.4 && r <= 27.4) {
          const armAng = ((rotAng + Math.PI / 8) % (Math.PI / 2));
          if (Math.abs(armAng - Math.PI / 4) < 0.12) {
            const onLight = Math.cos(ang - glintAng) > 0.45;
            v = onLight ? 1 : (bx < 3.2 ? 2 : 1);
          }
          for (let k = 0; k < 4; k++) {
            const ka = wheelAng + k * (Math.PI / 2) + Math.PI / 8;
            const kx = cx + Math.cos(ka) * 24.4;
            const ky = cy + Math.sin(ka) * 24.4;
            const kd = Math.hypot(x - kx, y - ky);
            if (kd <= 4.8) {
              v = kd > 3.6 ? 2 : (Math.hypot(x - (kx - 1.2), y - (ky - 1.2)) < 2.2 ? 1 : (bx < 4.5 ? 2 : 1));
            }
          }
        }

        grid[row + x] = v;
      }
    }

    // Racing glossy white roulette ball running opposite direction in channel
    const br = 49.0;
    const bxp = Math.round(cx + Math.cos(ballAng) * br);
    const byp = Math.round(cy + Math.sin(ballAng) * br);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) px(bxp + dx, byp + dy, d > 3.6 ? 2 : 1);
      }
    }
    const tx = Math.round(cx + Math.cos(ballAng + 0.18) * br);
    const ty = Math.round(cy + Math.sin(ballAng + 0.18) * br);
    px(tx, ty, 1); px(tx + 1, ty, 1);

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roulettewheel_mono;
},
function(){
const pinballtable_mono = (() => {
  // ピンボール台　12fps・48コマ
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
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let p = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (p < 0) p = 0; else if (p > 1) p = 1;
        const ppx = x0 + vx * p, ppy = y0 + vy * p;
        const d = Math.hypot(x - ppx, y - ppy);
        if (d <= r) fn(x, y, d, r, y - ppy);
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

  const bumpers = [
    { x: 58, y: 50, dens: 9.8 },
    { x: 98, y: 50, dens: 5.5 },
    { x: 78, y: 74, dens: 7.4 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    let bx, by, hitIdx = -1, flipL = 0, flipR = 0;
    if (t < 12) {
      const k = t / 12;
      bx = 63 + (58 - 63) * k - Math.sin(k * Math.PI) * 11;
      by = 108 + (63 - 108) * k;
      if (t < 4) flipL = 1;
      if (t >= 10) hitIdx = 0;
    } else if (t < 24) {
      const k = (t - 12) / 12;
      bx = 58 + (93 - 58) * k;
      by = 63 - Math.sin(k * Math.PI) * 15;
      if (t < 16) hitIdx = 0;
      if (t >= 22) hitIdx = 1;
    } else if (t < 36) {
      const k = (t - 24) / 12;
      bx = 93 + (80 - 93) * k + Math.sin(k * Math.PI) * 11;
      by = 63 + (87 - 63) * k;
      if (t < 28) hitIdx = 1;
      if (t >= 33) hitIdx = 2;
    } else {
      const k = (t - 36) / 12;
      bx = 80 + (93 - 80) * k - Math.sin(k * Math.PI) * 9;
      by = 87 + (108 - 87) * k;
      if (t >= 43) flipR = 1;
      if (t < 40) hitIdx = 2;
    }

    // 1. Slanted trapezoidal pinball table + chrome side rails
    for (let y = 16; y <= 137; y++) {
      const u = (y - 16) / 121;
      const hw = Math.round(35 + u * 24);
      const xL = 78 - hw, xR = 78 + hw;
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === 16 || y === 137) {
          px(x, y, 2);
        } else if (y >= 127) {
          bPx(x, y, y === 127 ? 15.0 : (y <= 130 ? 2.5 : 8.5));
        } else if (x <= xL + 5 || x >= xR - 5 || y <= 21) {
          bPx(x, y, (x === xL + 5 || x === xR - 5 || y === 21) ? 15.0 : (x <= xL + 5 || y <= 19 ? 1.8 : 6.2));
        } else {
          // Deep blue arcade playfield with subtle center lane chevron graphics
          let dens = (y < 40) ? 11.8 : 9.4;
          if (Math.abs(x - 78) < 6 && y > 39 && y < 104) dens = 6.5;
          if ((y === 91 || y === 98) && Math.abs(x - 78) === (y - 87)) dens = 2.0;
          bPx(x, y, dens);
        }
      }
    }

    // Side metallic slingshot walls
    capsule(39, 91, 50, 108, 3.2, (x, y, d, r) => px(x, y, d > r - 1.1 ? 2 : 1));
    capsule(117, 91, 106, 108, 3.2, (x, y, d, r) => px(x, y, d > r - 1.1 ? 2 : 1));

    // 2. Three glowing round pop bumpers
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      const hit = (hitIdx === i);
      const rad = hit ? 11.2 : 9.8;
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          if (d > rad - 1.8) px(b.x + dx, b.y + dy, 2);
          else if (d < 3.6 || hit) px(b.x + dx, b.y + dy, 1);
          else bPx(b.x + dx, b.y + dy, b.dens);
        }
      }
      if (hit) {
        for (const [ox, oy] of [[-13, -7], [13, -7], [0, -14]]) {
          px(b.x + ox, b.y + oy, 1); px(b.x + ox + 1, b.y + oy, 1);
        }
      }
    }

    // 3. Pair of bottom red mechanical flippers
    capsule(48, 113, 69, flipL ? 102 : 121, 5.0, (x, y, d, r, dy) => {
      if (d > r - 1.2) px(x, y, 2);
      else bPx(x, y, dy < -1.0 ? 5.2 : 11.8);
    });
    px(48, 113, 1); px(47, 113, 1);
    capsule(108, 113, 87, flipR ? 102 : 121, 5.0, (x, y, d, r, dy) => {
      if (d > r - 1.2) px(x, y, 2);
      else bPx(x, y, dy < -1.0 ? 5.2 : 11.8);
    });
    px(108, 113, 1); px(109, 113, 1);

    // 4. Gleaming steel pinball sphere
    const rbx = Math.round(bx), rby = Math.round(by);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) px(rbx + dx, rby + dy, d > 3.6 ? 2 : 1);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pinballtable_mono;
},
function(){
const reversiboard_mono = (() => {
  // リバーシ盤　12fps・48コマ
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
  function drawDisc(sx, sy, isWhiteBase, liftY, flipAng) {
    const cx = Math.round(sx);
    const cy = Math.round(sy - liftY);
    if (liftY > 1.0) {
      for (let dy = -5; dy <= 6; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          if (Math.hypot(dx / 11.0, dy / 5.6) <= 1.0) bPx(cx + dx, Math.round(sy) + dy + 2, 13.5);
        }
      }
    }
    const cosF = Math.cos(flipAng);
    const showingWhite = isWhiteBase ? (cosF >= 0) : (cosF < 0);
    const rx = 11.8;
    const ry = Math.max(2.6, 8.2 * Math.abs(cosF));

    const edgeThick = Math.round(3.5 + Math.abs(Math.sin(flipAng)) * 3.2);
    // Crisp white halo around lifted flipping stone so silhouette stands out over dark cells
    if (liftY > 2.0) {
      for (let dy = -Math.ceil(ry) - 2; dy <= edgeThick + 2; dy++) {
        for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
          if (Math.hypot(dx / (rx + 1.8), (dy - 1) / (ry + edgeThick * 0.5 + 1.8)) <= 1.0) {
            px(cx + dx, cy + dy, 1);
          }
        }
      }
    }
    for (let dy = 0; dy <= edgeThick; dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if (Math.hypot(dx / rx, 0.5) <= 1.05) {
          if (dy === edgeThick || Math.abs(dx) >= rx - 1.2) px(cx + dx, cy + dy, 2);
          else bPx(cx + dx, cy + dy, showingWhite ? 13.5 : 3.2);
        }
      }
    }
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        if (d > 0.86) px(cx + dx, cy + dy, 2);
        else if (showingWhite) {
          bPx(cx + dx, cy + dy, (dx > 4 || dy > 3) ? 4.2 : 0.0);
        } else {
          if (dx >= -6 && dx <= -3 && dy >= -3 && dy <= -1) px(cx + dx, cy + dy, 1);
          else bPx(cx + dx, cy + dy, 14.2);
        }
      }
    }
  }
  function cellCenter(col, row) {
    const v = (row + 0.5) / 4.0, u = (col + 0.5) / 4.0;
    const y = 44 + v * 61;
    const xL = 37 - v * 17.5;
    const xR = 119 + v * 17.5;
    return [xL + u * (xR - xL), y];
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

    // 1. Thick dark outer casing skirt underneath green felt board
    for (let y = 106; y <= 124; y++) {
      for (let x = 13; x <= 143; x++) {
        if (y === 124 || x === 13 || x === 143) px(x, y, 2);
        else bPx(x, y, y >= 119 ? 13.8 : 9.8);
      }
    }

    // 2. Oblique trapezoidal 4x4 felt grid board with thick dark frame
    for (let y = 37; y <= 108; y++) {
      const v = (y - 44) / 61;
      const xL = Math.round(37 - v * 17.5);
      const xR = Math.round(119 + v * 17.5);
      for (let x = xL - 7; x <= xR + 7; x++) {
        if (x === xL - 7 || x === xR + 7 || y === 37 || y === 108) { px(x, y, 2); continue; }
        if (x < xL || x > xR || y < 44 || y > 105) {
          bPx(x, y, (y < 44 || x < xL) ? 8.5 : 13.2);
          continue;
        }
        const u = (x - xL) / Math.max(1, xR - xL);
        const col = Math.floor(u * 4);
        const row = Math.floor(v * 4);
        const fu = u * 4 - col;
        const fv = v * 4 - row;
        if (fu < 0.055 || fu > 0.945 || fv < 0.065 || fv > 0.935) {
          px(x, y, 2);
        } else {
          const check = (col + row) & 1;
          bPx(x, y, check ? 7.6 : 4.8);
        }
      }
    }

    const [w1x, w1y] = cellCenter(1, 1);
    const [b1x, b1y] = cellCenter(2, 1);
    const [b2x, b2y] = cellCenter(1, 2);
    const [w2x, w2y] = cellCenter(2, 2);

    drawDisc(w1x, w1y, true, 0, 0);

    let flipAng = 0, lift = 0;
    if (t >= 4 && t < 18) {
      const k = (t - 4) / 14;
      flipAng = k * Math.PI;
      lift = Math.sin(k * Math.PI) * 30.0;
    } else if (t >= 18 && t < 28) {
      flipAng = Math.PI;
    } else if (t >= 28 && t < 42) {
      const k = (t - 28) / 14;
      flipAng = Math.PI + k * Math.PI;
      lift = Math.sin(k * Math.PI) * 30.0;
    }
    if (t === 0) { flipAng = 1.05; lift = 23.0; }
    drawDisc(b1x, b1y, false, lift, flipAng);

    drawDisc(b2x, b2y, false, 0, 0);
    drawDisc(w2x, w2y, true, 0, 0);

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reversiboard_mono;
},
function(){
const hanafuda_mono = (() => {
  // 花札　12fps・48コマ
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
  function drawSusukiCard(x0, y0, isFront, brightMoon) {
    const w = 68, h = 97;
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const bx = x - x0, by = y - y0;
        if (bx < 6 || bx > w - 6 || by < 6 || by > h - 6) {
          // Iconic thick black hanafuda card frame
          px(x, y, (bx === 1 && by > 1 && by < h - 1) || (by === 1 && bx > 1 && bx < w - 1) ? 1 : 2);
          continue;
        }
        if (!isFront) {
          if (by < 48) {
            const md = Math.hypot(bx - 34, by - 46);
            bPx(x, y, md < 13 ? 8.8 : 6.8);
          } else {
            bPx(x, y, 13.8);
          }
          continue;
        }
        // Classic August Susuki (満月に芒): engraved deep sky, bright moon, dark hill, white pampas grass
        let v;
        const md = Math.hypot(bx - 32, by - 32);
        const dxHill = (bx - 35) / 32.0;
        const hillY = 55.0 + dxHill * dxHill * 21.0;

        if (by >= hillY) {
          v = by < hillY + 2.0 ? 1 : 2; // crisp rim separating black hill dome
        } else if (md <= 18.0) {
          v = brightMoon ? 1 : (md > 15.5 ? (bayer[y & 3][x & 3] < 3.0 ? 2 : 1) : 1);
        } else {
          // Rich crimson night sky rendered in crisp woodcut engraved Bayer
          const dens = by < 42 ? 8.6 : 11.4;
          v = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
        px(x, y, v);
      }
    }

    if (isFront) {
      // Sweeping pure-white pampas grass plumes arching gracefully over dark hill
      const arcs = [
        { x0: 33, y0: 90, x1: 15, cX: 20, cY: 70, y1: 50 },
        { x0: 35, y0: 90, x1: 26, cX: 29, cY: 68, y1: 46 },
        { x0: 35, y0: 90, x1: 44, cX: 40, cY: 68, y1: 48 },
        { x0: 37, y0: 90, x1: 55, cX: 49, cY: 72, y1: 55 }
      ];
      for (const a of arcs) {
        for (let s = 0; s <= 36; s++) {
          const k = s / 36, ik = 1 - k;
          const ax = ik * ik * a.x0 + 2 * ik * k * a.cX + k * k * a.x1;
          const ay = ik * ik * a.y0 + 2 * ik * k * a.cY + k * k * a.y1;
          const r = k > 0.72 ? 2.4 : 1.3;
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (Math.hypot(dx, dy) <= r) px(x0 + Math.round(ax + dx), y0 + Math.round(ay + dy), 1);
            }
          }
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
    const slide = 0.5 + 0.5 * Math.cos(phase);
    const shiftX = Math.round(slide * 22);
    const shiftY = Math.round(slide * 4.5);

    drawSusukiCard(24, 22, false, false);

    const fx = 40 + shiftX;
    const fy = 33 + shiftY;
    for (let y = fy - 2; y <= fy + 99; y++) {
      for (let x = fx - 2; x <= fx + 70; x++) px(x, y, 2);
    }
    drawSusukiCard(fx, fy, true, slide > 0.45);

    if (slide > 0.72) {
      const gx = fx + 49, gy = fy + 18;
      for (let i = -4; i <= 4; i++) { px(gx + i, gy, 1); px(gx, gy + i, 1); }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hanafuda_mono;
},
function(){
const karutacards_mono = (() => {
  // かるた札　12fps・48コマ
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
  function drawCard(cx, cy, ang, sxScale, isBack) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 21.5 * sxScale, hh = 30.8;
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw + 2.0 || Math.abs(ly) > hh + 2.0) continue;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) { grid[row + sx] = 2; continue; }

        const bx = bRow[sx & 3];
        if (isBack) {
          // Classic green woven karuta backside pattern (balanced woodcut mid-tone)
          if (Math.abs(lx) > hw - 3.2 || Math.abs(ly) > hh - 3.2) {
            grid[row + sx] = 2;
          } else {
            const weave = (Math.round(lx + ly) & 7) < 2 || (Math.round(lx - ly) & 7) < 2;
            grid[row + sx] = bx < (weave ? 9.2 : 4.2) ? 2 : 1;
          }
        } else {
          // Green-trimmed blank white washi torifuda (no text)
          if (Math.abs(lx) > hw - 5.0 || Math.abs(ly) > hh - 5.0) {
            if (Math.abs(lx) > hw - 5.0 && Math.abs(lx) < hw - 4.0 ||
                Math.abs(ly) > hh - 5.0 && Math.abs(ly) < hh - 4.0) grid[row + sx] = 2;
            else grid[row + sx] = bx < (lx > hw - 5 || ly > hh - 5 ? 10.5 : 6.8) ? 2 : 1;
          } else {
            let dens = (lx > hw - 8.2 || ly > hh - 8.2) ? 2.2 : 0.0;
            if (((Math.round(lx) + Math.round(ly * 2)) % 23) === 0) dens = 1.6;
            grid[row + sx] = bx < dens ? 2 : 1;
          }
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

    // Rear 2 resting green-bordered karuta cards
    drawCard(44, 71, -0.26, 1.0, false);
    drawCard(78, 86, -0.18, 1.0, false);

    // Front leaping karuta card flipping upward-right
    let leap = 0, flipCos = 1, extraAng = 0;
    const u = t / N;
    if (u < 0.36) {
      const k = u / 0.36;
      leap = Math.sin(k * Math.PI * 0.5);
      flipCos = Math.cos(k * Math.PI);
      extraAng = k * 0.42;
    } else if (u < 0.56) {
      leap = 1.0; flipCos = -1.0; extraAng = 0.42;
    } else {
      const k = (u - 0.56) / 0.44;
      leap = 1.0 - k;
      flipCos = Math.cos((1 - k) * Math.PI);
      extraAng = (1 - k) * 0.42;
    }
    if (t === 0) { leap = 0.85; flipCos = -0.82; extraAng = 0.36; }

    const baseFx = 91, baseFy = 104;
    const fx = baseFx + leap * 18;
    const fy = baseFy - leap * 44;
    const showBack = flipCos < 0;
    const widthScale = Math.max(0.18, Math.abs(flipCos));

    if (leap > 0.15) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          if (Math.hypot(dx / 11, dy / 6) < 0.9 && ((dx + dy) & 1) === 0) {
            px(baseFx + dx, baseFy + dy, 2);
          }
        }
      }
    }

    drawCard(fx, fy, -0.10 + extraAng, widthScale, showBack);

    if (leap > 0.25 && leap < 0.95) {
      for (let i = 0; i < 6; i++) {
        px(Math.round(fx) - 24 - i, Math.round(fy) + 24 + i * 2, 2);
        px(Math.round(fx) - 16 - i, Math.round(fy) + 34 + i * 2, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return karutacards_mono;
},
function(){
const airhockey_mono = (() => {
  // エアホッケー台　12fps・48コマ　★記念の #3000★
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
  function drawMallet(mx, my) {
    const cx = Math.round(mx), cy = Math.round(my);
    // Wide round red striker base
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 10.8, (dy - 1) / 7.8);
        if (d <= 1.0 && dy >= -4) {
          if (d > 0.85) px(cx + dx, cy + dy + 2, 2);
          else bPx(cx + dx, cy + dy + 2, dy > 3 || dx > 4 ? 13.5 : 9.8);
        }
      }
    }
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 10.8, dy / 7.4);
        if (d <= 1.0) {
          if (d > 0.84) px(cx + dx, cy + dy, 2);
          else bPx(cx + dx, cy + dy, (dx < -2 && dy < -2) ? 4.2 : 10.2);
        }
      }
    }
    // Raised vertical knob handle
    for (let dy = -13; dy <= 0; dy++) {
      const r = dy <= -11 ? 3.4 : 4.6;
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) <= r) {
          if (Math.abs(dx) >= r - 1.0 || dy === -13) px(cx + dx, cy + dy, 2);
          else bPx(cx + dx, cy + dy, dx < 0 && dy < -4 ? 1.5 : 10.8);
        }
      }
    }
    px(cx - 2, cy - 10, 1); px(cx - 1, cy - 10, 1);
  }
  function drawPuck(ppx, ppy) {
    const cx = Math.round(ppx), cy = Math.round(ppy);
    for (let dy = -6; dy <= 8; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 8.2, (dy - 2) / 5.5);
        if (d <= 1.0) px(cx + dx, cy + dy, d > 0.78 ? 2 : 2);
      }
    }
    for (let dy = -6; dy <= 4; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 8.2, dy / 5.2);
        if (d <= 1.0) {
          if (d > 0.82) px(cx + dx, cy + dy, 2);
          else bPx(cx + dx, cy + dy, d < 0.52 ? 1.8 : 7.4);
        }
      }
    }
    px(cx - 2, cy - 2, 1); px(cx - 1, cy - 2, 1);
  }
  function rinkPos(nu, nv) {
    const v = (nv + 1) * 0.5;
    const y = 44 + v * 40;
    const xL = 36 - v * 10.5;
    const xR = 120 + v * 10.5;
    return [xL + (nu + 1) * 0.5 * (xR - xL), y];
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

    // 1. Four sturdy dark legs underneath table skirt
    for (const [x0, y0, x1, y1] of [[32, 97, 42, 118], [114, 97, 124, 118], [51, 82, 57, 94], [99, 82, 105, 94]]) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (x === x0 || x === x1 || y === y1) px(x, y, 2);
          else bPx(x, y, x <= x0 + 2 ? 7.5 : 13.8);
        }
      }
    }

    // 2. Table skirt apron front edge
    for (let y = 86; y <= 104; y++) {
      for (let x = 21; x <= 135; x++) {
        if (y >= 99 && (x <= 25 || x >= 131)) continue;
        if (y === 86 || y === 104 || x === 21 || x === 135) px(x, y, 2);
        else if (y <= 91) bPx(x, y, 9.2);
        else bPx(x, y, (y >= 99 || x < 29 || x > 127) ? 5.2 : 2.2);
      }
    }

    // 3. Oblique top frame rail + glossy white air-hockey rink deck
    for (let y = 36; y <= 88; y++) {
      const vc = Math.max(0, Math.min(1, (y - 42) / 44));
      const xL = Math.round(34 - vc * 12.5);
      const xR = Math.round(122 + vc * 12.5);
      const railPad = 6;
      for (let x = xL - railPad; x <= xR + railPad; x++) {
        const onOuter = (y < 42 || y > 85 || x < xL || x > xR);
        if (onOuter) {
          if (y === 36 || y === 88 || x === xL - railPad || x === xR + railPad) { px(x, y, 2); continue; }
          if (y >= 55 && y <= 73 && (x < xL || x > xR)) px(x, y, 2); // recessed goal slot cutouts
          else bPx(x, y, (y < 40 || x < xL - 2) ? 5.0 : 10.5);
          continue;
        }
        const u = (x - xL) / Math.max(1, xR - xL);
        let dens = 0.0;
        if (y === 42 || y === 85 || x === xL || x === xR) dens = 15.8;
        else if (Math.abs(u - 0.5) < 0.015) dens = 11.2;
        const dc = Math.hypot((u - 0.5) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dc - 0.28) < 0.03) dens = 11.2;
        const dl = Math.hypot(u * 2.2, (vc - 0.5) * 1.15);
        const dr = Math.hypot((1 - u) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dl - 0.28) < 0.035 || Math.abs(dr - 0.28) < 0.035) dens = 9.0;
        // Fine air-cushion pinhole grid across rink surface
        if (dens === 0.0 && ((x & 7) === 0) && ((y & 7) === 0)) dens = 4.5;
        bPx(x, y, dens);
      }
    }

    // 4. Dynamic fast puck bounce cycle
    const u = t / N;
    let pNu, pNv, sparkL = false, sparkR = false, sparkW = false;
    if (u < 0.25) {
      const k = u / 0.25; pNu = -0.68 + k * 0.72; pNv = 0.05 - k * 0.85;
      if (t < 3) sparkL = true; if (t > 9) sparkW = true;
    } else if (u < 0.50) {
      const k = (u - 0.25) / 0.25; pNu = 0.04 + k * 0.64; pNv = -0.80 + k * 0.78;
      if (t < 15) sparkW = true; if (t > 21) sparkR = true;
    } else if (u < 0.75) {
      const k = (u - 0.50) / 0.25; pNu = 0.68 - k * 0.72; pNv = -0.02 + k * 0.82;
      if (t < 27) sparkR = true; if (t > 33) sparkW = true;
    } else {
      const k = (u - 0.75) / 0.25; pNu = -0.04 - k * 0.64; pNv = 0.80 - k * 0.75;
      if (t < 39) sparkW = true; if (t > 45) sparkL = true;
    }

    // Puck speed trail dots
    const tPrev = (t - 1 + N) % N, uP = tPrev / N;
    let trNu = pNu, trNv = pNv;
    if (uP < 0.25) { const k = uP / 0.25; trNu = -0.68 + k * 0.72; trNv = 0.05 - k * 0.85; }
    else if (uP < 0.50) { const k = (uP - 0.25) / 0.25; trNu = 0.04 + k * 0.64; trNv = -0.80 + k * 0.78; }
    else if (uP < 0.75) { const k = (uP - 0.50) / 0.25; trNu = 0.68 - k * 0.72; trNv = -0.02 + k * 0.82; }
    else { const k = (uP - 0.75) / 0.25; trNu = -0.04 - k * 0.64; trNv = 0.80 - k * 0.75; }
    const [tx, ty] = rinkPos(trNu, trNv);
    px(Math.round(tx), Math.round(ty), 2); px(Math.round(tx) + 2, Math.round(ty), 2);

    const [mlx, mly] = rinkPos(-0.78 + (sparkL ? 0.08 : 0), Math.max(-0.45, Math.min(0.45, pNv * 0.6)));
    const [mrx, mry] = rinkPos(0.78 - (sparkR ? 0.08 : 0), Math.max(-0.45, Math.min(0.45, -pNv * 0.45)));
    const [ppx, ppy] = rinkPos(pNu, pNv);

    const items = [
      { y: mly, draw: () => drawMallet(mlx, mly) },
      { y: mry, draw: () => drawMallet(mrx, mry) },
      { y: ppy, draw: () => drawPuck(ppx, ppy) }
    ].sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // Crisp impact sparks on collision frames
    if (sparkL || sparkR || sparkW) {
      const sx = Math.round(ppx), sy = Math.round(ppy);
      for (const [ox, oy] of [[-8, -6], [8, -6], [0, -10]]) {
        px(sx + ox, sy + oy, 1); px(sx + ox + 1, sy + oy, 2);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return airhockey_mono;
}
]);
