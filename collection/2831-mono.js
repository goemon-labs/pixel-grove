window.pixelBatch("2831-mono",[
function(){
const suspenders_mono = (() => {
  // サスペンダー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  function drawClip(cx, cy, tilt, glint) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let ly = 0; ly <= 23; ly++) {
      const hw = ly < 6 ? 5.6 : (ly < 16 ? 7.6 : 6.2);
      for (let lx = -Math.round(hw); lx <= Math.round(hw); lx++) {
        const wx = Math.round(cx + (lx * cos - ly * sin));
        const wy = Math.round(cy + (lx * sin + ly * cos));
        if (Math.abs(lx) >= hw - 1.0 || ly === 0 || ly === 23) { px(wx, wy, 2); continue; }
        if (ly >= 19 && (Math.abs(lx) === 2 || Math.abs(lx) === 4)) { px(wx, wy, 2); continue; }
        if (ly <= 4) { px(wx, wy, bith(wx, wy, lx < 0 ? 1.8 : 7.8)); continue; }
        if (glint && ly >= 6 && ly <= 13 && lx <= 1) { px(wx, wy, 1); continue; }
        let d = lx > 2 ? 7.6 : (lx < -2 && ly < 16 ? 0.6 : 3.2);
        px(wx, wy, bith(wx, wy, d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph) * 5.0;
    const sway = Math.sin(ph - 0.5) * 3.2;
    const cx = 78;
    grid.fill(0);

    // 1. Crossed back X navy elastic straps (taller classic silhouette)
    for (let i = 0; i <= 112; i++) {
      const u = i / 112;
      const sx = 47 + u * 62;
      const sy = 19 + u * (91 + stretch);
      for (let w = -5.0; w <= 5.0; w += 0.9) {
        const edge = Math.abs(w) > 3.9;
        const rib = (i % 6 === 0);
        px(sx + w, sy, edge ? 2 : bith((sx + w) | 0, sy | 0, w > 2 ? 10.6 : (w < -2 ? 5.6 : (rib ? 11.4 : 8.2))));
      }
    }
    for (let i = 0; i <= 112; i++) {
      const u = i / 112;
      const sx = 109 - u * 62;
      const sy = 19 + u * (91 + stretch);
      for (let w = -5.0; w <= 5.0; w += 0.9) {
        const edge = Math.abs(w) > 3.9;
        const rib = (i % 6 === 0);
        px(sx + w, sy, edge ? 2 : bith((sx + w) | 0, sy | 0, w > 2 ? 10.4 : (w < -2 ? 4.6 : (rib ? 10.8 : 7.4))));
      }
    }

    // Curved top shoulder loops
    for (const side of [-1, 1]) {
      for (let x = -10; x <= 10; x++) {
        const ax = cx + side * 31 + x;
        const ay = 20 + Math.round((x * x) / 22);
        for (let dy = -4; dy <= 3; dy++) {
          px(ax, ay + dy, (dy === -4 || dy === 3) ? 2 : bith(ax, ay + dy, dy < 0 ? 5.4 : 9.8));
        }
      }
    }

    // 2. Stitched brown leather X-cross patch at center intersection
    const py0 = 64 + Math.round(stretch * 0.5);
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= 14.5) {
          if (Math.abs(dx) >= 9 || Math.abs(dy) >= 9 || m > 13.0) { px(cx + dx, py0 + dy, 2); continue; }
          px(cx + dx, py0 + dy, bith(cx + dx, py0 + dy, dx + dy < 0 ? 6.2 : 10.2));
        }
      }
    }
    for (const [rx, ry] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          px(cx + rx + dx, py0 + ry + dy, (dx === 0 && dy === 0) ? 1 : 2);
        }
      }
    }

    // 3. Brass length-adjuster buckles near lower straps
    const adjY = 92 + Math.round(stretch * 0.75);
    for (const side of [-1, 1]) {
      const ax = cx + side * 21;
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (Math.abs(dx) === 7 || dy === -2 || dy === 3) px(ax + dx, adjY + dy, 2);
          else px(ax + dx, adjY + dy, dy < 1 ? 1 : bith(ax + dx, adjY + dy, 5.2));
        }
      }
    }

    // 4. Lower vertical elastic tails & gleaming silver alligator clips
    const clipY = 110 + Math.round(stretch);
    const gL = (t % 24 >= 4 && t % 24 <= 10);
    const gR = (t % 24 >= 16 && t % 24 <= 22);
    for (let j = 0; j < 10; j++) {
      for (let w = -3; w <= 3; w++) {
        px(48 + w, clipY - 8 + j, Math.abs(w) === 3 ? 2 : bith(48 + w, clipY - 8 + j, 7.6));
        px(108 + w, clipY - 8 + j, Math.abs(w) === 3 ? 2 : bith(108 + w, clipY - 8 + j, 9.2));
      }
    }
    drawClip(48 + sway * 0.5, clipY, sway * 0.08, gL);
    drawClip(108 - sway * 0.5, clipY, -sway * 0.08, gR);

    applyOutline();
    if (gL && (t % 24 >= 6 && t % 24 <= 8)) sparkle(Math.round(48 + sway * 0.5), clipY + 8, 5);
    if (gR && (t % 24 >= 18 && t % 24 <= 20)) sparkle(Math.round(108 - sway * 0.5), clipY + 8, 5);

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suspenders_mono;
},
function(){
const chefcoat_mono = (() => {
  // コックコート　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 108 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.2;
    const shineBtn = ((t / N) * 10) % 10;
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck opening
    for (let y = 20; y <= 32; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) px(x, y, bith(x, y, 12.2));
    }

    // 2. Rolled-up crisp white sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let y = 31; y <= 107; y++) {
        const u = (y - 31) / 76;
        const sDx = sway * 0.85 * Math.pow(u, 1.45);
        const armCx = cx + side * (30.5 + u * 13.5) + sDx;
        const isCuff = y >= 92;
        const hw = (11.2 - u * 1.5) + (isCuff ? 2.0 : 0);
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y === 92 || y === 93) { px(x, y, 2); continue; }
          let d = 0.6 + (lx + 1) * 0.9 + (side === 1 ? 1.4 : 0) + (isCuff && y >= 103 ? 2.0 : 0);
          if (lx > 0.48) d += 2.8;
          if (lx < -0.35 && u < 0.78) d = 0.0;
          px(x, y, bith(x, y, clamp(d, 0, 12.0)));
        }
      }
    }

    // 3. Crisp double-breasted white chef jacket body
    for (let y = 27; y <= 129; y++) {
      const u = (y - 27) / 102;
      const sh = sway * 0.4 * Math.pow(Math.max(0, (y - 79) / 50), 1.4);
      const hw = y < 41 ? 28.5 + (y - 27) * 0.96 : 34.4 + Math.sin(u * Math.PI * 0.6) * 1.0;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y === 129) { px(x, y, 2); continue; }
        const flapEdge = y < 50 ? 3.5 + (y - 27) * 0.56 : 16.5;
        if (Math.abs(dx - flapEdge) < 1.3 && y >= 34 && y <= 126) { px(x, y, 2); continue; }
        if (y >= 36 && y <= 94 && Math.abs(Math.abs(dx) - hw) < 1.6) { px(x, y, 2); continue; }
        // Breast welt pocket
        if (y >= 54 && y <= 57 && dx >= 18 && dx <= 29) { px(x, y, y === 57 ? 2 : 1); continue; }
        let d = 0.6 + (nx + 1) * 0.9 + (y >= 122 ? 2.4 : 0);
        if (nx > 0.56) d += 2.8;
        else if (dx > flapEdge && dx < flapEdge + 4.0 && y >= 36) d += 2.0;
        else if (dx > flapEdge - 4.0 && dx < flapEdge && y >= 36) d = 0.0;
        if (nx < -0.35 && y < 104) d = 0.0;
        px(x, y, bith(x, y, clamp(d, 0, 12.2)));
      }
    }

    // 4. Clean stand mandarin collar
    for (let y = 20; y <= 34; y++) {
      const hw = 18.0 + (y - 20) * 0.85;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y === 20 || y === 34) { px(x, y, 2); continue; }
        px(x, y, bith(x, y, dx > 7 ? 4.4 : (dx < -5 ? 0.0 : 1.4)));
      }
    }

    // 5. Two parallel columns of round chef buttons with shifting pale glow
    const btnRows = [48, 65, 82, 98, 114];
    for (let i = 0; i < btnRows.length; i++) {
      const by = btnRows[i];
      const u = Math.max(0, (by - 79) / 50);
      const sh = Math.round(sway * 0.4 * u * u);
      const litL = Math.abs(shineBtn - i) < 1.0;
      const litR = Math.abs(shineBtn - (i + 0.5)) < 1.0;
      for (const [bx, lit] of [[cx - 9 + sh, litL], [cx + 9 + sh, litR]]) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const dd = Math.hypot(dx, dy);
            if (dd <= 3.6) {
              if (dd > 2.4) px(bx + dx, by + dy, 2);
              else px(bx + dx, by + dy, (lit || (dx < 0 && dy < 0)) ? 1 : bith(bx + dx, by + dy, 5.8));
            }
          }
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chefcoat_mono;
},
function(){
const labcoat_mono = (() => {
  // 白衣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flare = (Math.sin(ph) * 0.5 + 0.5) * 9.2;
    const cx = 78;
    grid.fill(0);

    // 1. Hollow inner back panel glimpsed through open front V & billowing lower flare
    for (let y = 19; y <= 132; y++) {
      const gap = y < 61 ? 12.2 - (y - 19) * 0.14 : 6.2 + ((y - 61) / 71) * (5.5 + flare * 0.78);
      for (let x = Math.round(cx - gap); x <= Math.round(cx + gap); x++) {
        px(x, y, bith(x, y, y < 40 ? 11.4 : 6.2));
      }
    }

    // 2. Long crisp white sleeves
    for (const side of [-1, 1]) {
      for (let y = 28; y <= 108; y++) {
        const u = (y - 28) / 80;
        const sDx = side * flare * 0.25 * u * u;
        const armCx = cx + side * (29.0 + u * 19.2) + sDx;
        const hw = 10.8 - u * 1.4;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          let d = 0.4 + (lx + 1) * 0.9 + (side === 1 ? 1.4 : 0);
          if (lx > 0.48) d += 2.6;
          if (lx < -0.35 && u < 0.78) d = 0.0;
          px(x, y, bith(x, y, clamp(d, 0, 11.5)));
        }
      }
    }

    // 3. Long open-front white lab coat panels billowing gently outward
    for (let y = 23; y <= 136; y++) {
      const skirtFlare = y > 66 ? Math.pow((y - 66) / 70, 1.35) * (9.8 + flare) : 0;
      const gap = y < 64 ? Math.max(4.0, (64 - y) * 0.25 + 4.0) : 4.0 + Math.pow((y - 64) / 72, 1.35) * (4.8 + flare * 0.85);
      const outer = 26.8 + (y < 44 ? (y - 23) * 0.15 : 0) + skirtFlare;
      for (const side of [-1, 1]) {
        const xIn = cx + side * gap, xOut = cx + side * outer;
        const x0 = Math.round(Math.min(xIn, xOut)), x1 = Math.round(Math.max(xIn, xOut));
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const distIn = Math.abs(x - xIn), distOut = Math.abs(x - xOut);
          if (distIn < 1.5 || distOut < 1.5 || y === 136) { px(x, y, 2); continue; }
          let d = 0.4 + (side === 1 ? 1.4 : 0) + (y >= 131 ? 2.4 : 0);
          if (side === 1 && distOut < 10.0) d += 3.0;
          else if (side === 1 && distOut < 16.5) d += 1.4;
          else if (side === -1 && distOut < 9.0 && y < 114) d = 0.0;
          if (y > 84 && Math.abs(dx - side * (outer - 11.4)) < 1.3) d = 6.2;
          px(x, y, bith(x, y, clamp(d, 0, 11.8)));
        }
      }
    }

    // 4. Notched tailored coat lapels
    for (const side of [-1, 1]) {
      for (let y = 21; y <= 64; y++) {
        const inner = cx + side * Math.max(4.0, (66 - y) * 0.24);
        const outer = cx + side * (12.8 + (y < 41 ? (y - 21) * 0.82 : (64 - y) * 0.94));
        const x0 = Math.round(Math.min(inner, outer)), x1 = Math.round(Math.max(inner, outer));
        for (let x = x0; x <= x1; x++) {
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          px(x, y, bith(x, y, side === -1 ? 0.0 : 2.6));
        }
      }
    }

    // 5. Large chest pocket & two big hip patch pockets
    for (let y = 52; y <= 68; y++) {
      for (let x = cx + 11; x <= cx + 23; x++) {
        if (y === 52 || x === cx + 11 || x === cx + 23 || y === 68) px(x, y, 2);
      }
    }
    const pShift = Math.round(flare * 0.32);
    for (const side of [-1, 1]) {
      const px0 = side === -1 ? cx - 27 - pShift : cx + 11 + pShift;
      for (let y = 88; y <= 112; y++) {
        for (let x = px0; x <= px0 + 16; x++) {
          if (y === 88 || x === px0 || x === px0 + 16 || y === 112) px(x, y, 2);
          else px(x, y, bith(x, y, side === -1 ? 0.0 : 2.4));
        }
      }
    }
    // Two tiny subtle front buttons on left panel edge
    for (const by of [70, 86]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.0) px(cx - 7 + dx, by + dy, 2);
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return labcoat_mono;
},
function(){
const happicoat_mono = (() => {
  // 法被　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 5.2;
    const cx = 78;
    grid.fill(0);

    // 1. Wide square festival happi sleeves flapping spiritedly
    for (const side of [-1, 1]) {
      for (let y = 30; y <= 84; y++) {
        const u = (y - 30) / 54;
        const flDx = side * Math.sin(ph - u * 1.4) * 4.0 * u;
        const flDy = Math.sin(ph - (side === 1 ? 0 : 0.6)) * 3.4 * u;
        const xStart = cx + side * 26;
        const xEnd = cx + side * 62 + flDx;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        for (let x = x0; x <= x1; x++) {
          const distBody = Math.abs(x - xStart);
          const py = y + Math.round(flDy * (distBody / 36));
          if (distBody < 2.4 && y > 35) { px(x, py, 2); continue; }
          const wv = Math.sin((x - x0) * 0.28) * 4.2 + 68;
          if (y >= wv && y <= wv + 5.5) {
            px(x, py, (Math.abs(y - wv) < 1.2 || Math.abs(y - wv - 5.5) < 1.2) ? 2 : (side === 1 ? bith(x, py, 2.2) : 1));
            continue;
          }
          let d = 9.0 + (side === 1 && distBody > 20 ? 1.8 : (side === -1 && y < 56 ? -1.8 : 0));
          if (y > wv + 5.5) d = 11.4;
          if (((x - py) & 3) === 0 && d > 7.5) d += 1.6;
          px(x, py, bith(x, py, clamp(d, 0, 14.0)));
        }
      }
    }

    // 2. Boxy indigo happi body with bold white rolling wave hem (no text)
    for (let y = 23; y <= 128; y++) {
      const u = Math.max(0, (y - 79) / 49);
      const hw = 29.8 + u * 5.0;
      const skSway = Math.sin(ph - u * 1.1) * 4.0 * u;
      for (let x = Math.round(cx - hw + skSway); x <= Math.round(cx + hw + skSway); x++) {
        const dx = x - (cx + skSway);
        if (y >= 84 && Math.abs(dx - 5.8) < 1.5) { px(x, y, 2); continue; }
        const w1 = 97 + Math.sin(dx * 0.19 + 0.6) * 6.8;
        const w2 = 111 + Math.sin(dx * 0.22 - 1.2) * 5.8;
        if ((y >= w1 && y <= w1 + 5.2) || (y >= w2 && y <= w2 + 5.2)) {
          const edge = (Math.abs(y - w1) < 1.2 || Math.abs(y - w1 - 5.2) < 1.2 || Math.abs(y - w2) < 1.2 || Math.abs(y - w2 - 5.2) < 1.2);
          px(x, y, edge ? 2 : (dx > 13 ? bith(x, y, 2.2) : 1));
          continue;
        }
        if (y >= 121) { px(x, y, dx > 13 ? bith(x, y, 2.8) : 1); continue; }
        let d = 9.0 + (dx > 13 ? 1.8 : (dx < -11 && y < 96 ? -1.8 : 0));
        if (y > w1 + 5.2 && y < w2) d = 11.4;
        if (((x - y) & 3) === 0 && d > 7.5) d += 1.6;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 3. Bold red festival collar lapels (right-over-left y-overlap)
    for (let y = 21; y <= 75; y++) {
      const k = (y - 21) / 54;
      const rx = cx + 13 - k * 23;
      if (y <= 57) {
        for (let w = -1; w <= 8; w++) {
          px(rx + w, y, (w === -1 || w === 8) ? 2 : bith(rx + w, y, w < 3 ? 2.4 : 6.4));
        }
      }
      const lx = cx - 13 + k * 23;
      for (let w = -2; w <= 7; w++) {
        px(lx + w, y, (w === -2 || w === 7) ? 2 : bith(lx + w, y, w < 2 ? 2.2 : 6.2));
      }
    }
    for (let x = cx - 16; x <= cx + 16; x++) {
      px(x, 21, 2); px(x, 22, bith(x, 22, 3.2)); px(x, 23, bith(x, 23, 5.2)); px(x, 24, 2);
    }

    // 4. Crisp thin white waist sash (himo) with fluttering tails
    for (let y = 74; y <= 82; y++) {
      for (let x = cx - 31; x <= cx + 31; x++) {
        const dx = x - cx;
        if (y === 74 || y === 82) { px(x, y, 2); continue; }
        px(x, y, bith(x, y, (y === 75 && dx < 12) ? 0.0 : (dx > 15 ? 3.2 : 0.6)));
      }
    }
    for (let j = 0; j < 34; j++) {
      const u = j / 33;
      const lx = cx - 4.5 - u * 7.8 + flap * u * 1.15;
      const rx = cx + 4.5 + u * 8.8 + flap * u * 1.3;
      for (let w = -2; w <= 2; w++) {
        px(lx + w, 82 + j, (Math.abs(w) === 2 || j === 33) ? 2 : 1);
        px(rx + w, 82 + j, (Math.abs(w) === 2 || j === 33) ? 2 : bith(rx + w, 82 + j, 1.4));
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const m = Math.abs(dx) * 0.72 + Math.abs(dy);
        if (m <= 6.8) px(cx + dx, 79 + dy, m > 5.4 ? 2 : bith(cx + dx, 79 + dy, dy > 2 ? 3.2 : 0.4));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return happicoat_mono;
},
function(){
const parka_mono = (() => {
  // マウンテンパーカー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 4.8;
    const cordSway = Math.sin(ph - 0.7) * 6.0;
    const cx = 78;
    grid.fill(0);

    // 1. Sporty structured navy hood peaking top
    for (let y = 14; y <= 46; y++) {
      const u = (y - 14) / 32;
      const hw = 12.6 + Math.sin(u * Math.PI * 0.74) * 18.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y >= 23 && y <= 42 && ((dx / 14.5) ** 2 + ((y - 35) / 12.2) ** 2 <= 1.0)) {
          px(x, y, bith(x, y, 13.6)); continue;
        }
        let d = 9.0 + (dx > 11 || y > 41 ? 2.2 : (dx < -9 && y < 35 ? -2.2 : 0));
        if (((x - y) & 3) === 0 && d > 7.5) d += 1.5;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 2. Color-blocked navy & yellow sleeves
    for (const side of [-1, 1]) {
      for (let y = 37; y <= 112; y++) {
        const u = (y - 37) / 75;
        const sDx = flap * 0.55 * u * u;
        const armCx = cx + side * (29.8 + u * 20.0) + sDx;
        const hw = 11.4 - u * 1.9;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (Math.abs(u - 0.28) < 0.025 || Math.abs(u - 0.84) < 0.025) { px(x, y, 2); continue; }
          if (u < 0.28 || u > 0.84) {
            let d = 9.2 + (lx > 0.45 ? 2.2 : (lx < -0.35 ? -2.0 : 0));
            if (((x - y) & 3) === 0 && d > 7.2) d += 1.4;
            px(x, y, bith(x, y, clamp(d, 0, 14.0)));
          } else {
            let d = 2.4 + lx * 2.6 + (lx < -0.35 ? -1.4 : 0);
            px(x, y, bith(x, y, clamp(d, 0, 9.8)));
          }
        }
      }
    }

    // 3. Color-blocked torso (navy yoke & hem vs bright yellow mid-body)
    for (let y = 37; y <= 129; y++) {
      const sh = flap * Math.pow(Math.max(0, (y - 75) / 54), 1.4);
      const hw = 30.8 + (y > 102 ? (y - 102) * 0.4 : 0);
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y === 63 || y === 64 || y === 108 || y === 109) { px(x, y, 2); continue; }
        // Side & chest black waterproof zippers
        if (y >= 86 && y <= 103 && Math.abs(Math.abs(dx) - (21.5 - (y - 86) * 0.24)) < 1.8) {
          px(x, y, 2); continue;
        }
        if (y >= 70 && y <= 82 && Math.abs(dx - 18.0) < 1.8) { px(x, y, 2); continue; }
        const isNavy = y < 63 || y > 109;
        if (isNavy) {
          let d = 9.0 + (nx > 0.55 || y >= 126 ? 2.4 : (nx < -0.35 ? -2.2 : 0));
          if (((x - y) & 3) === 0 && d > 7.4) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        } else {
          let d = 2.4 + nx * 2.8 + (nx < -0.32 ? -1.4 : 0);
          px(x, y, bith(x, y, clamp(d, 0, 10.2)));
        }
      }
    }

    // 4. Black waterproof center zipper + toggle pull
    for (let y = 41; y <= 128; y++) {
      const u = Math.max(0, (y - 75) / 54);
      const zx = Math.round(cx + flap * u * u);
      px(zx - 2, y, 2); px(zx - 1, y, 2); px(zx, y, 2); px(zx + 1, y, 2);
      if (y >= 46 && y <= 51) { px(zx - 1, y, 1); px(zx, y, 1); }
    }

    // 5. Fluttering hood drawstrings with white cord stoppers
    for (let j = 0; j < 29; j++) {
      const u = j / 28;
      const lx = Math.round(cx - 10.0 + cordSway * Math.pow(u, 1.3));
      const rx = Math.round(cx + 10.0 + cordSway * Math.pow(u, 1.3) * 1.1);
      for (const xx of [lx, rx]) {
        if (j === 20 || j === 21 || j >= 27) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
            px(xx + dx, 42 + j + dy, (Math.abs(dx) === 2 || Math.abs(dy) === 1) ? 2 : 1);
          }
        } else {
          px(xx, 42 + j, 2); px(xx + 1, 42 + j, 2);
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parka_mono;
},
function(){
const roundglasses_mono = (() => {
  // 丸眼鏡　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 92 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const shinePos = 108 + ((t / N) * 186) % 186 - 24;
    const lcx = 51, rcx = 105, cy = 78, rOut = 24.4, rIn = 19.6;
    grid.fill(0);

    // 1. Delicate temples tucked behind left & right hinges
    for (const side of [-1, 1]) {
      const startX = side === -1 ? lcx - rOut + 1 : rcx + rOut - 1;
      for (let i = 0; i < 8; i++) {
        const tx = startX + side * (i * 1.2), ty = cy - 4 - i * 1.7;
        for (let w = -2; w <= 2; w++) px(tx, ty + w, Math.abs(w) === 2 ? 2 : bith(tx | 0, (ty + w) | 0, i < 4 ? 6.2 : 9.4));
      }
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) px(startX + side * 1.4 + dx, cy + dy, dy < 0 ? 1 : 2);
      }
    }

    // 2. Curved arched gold nose bridge & nose pads
    for (let x = 72; x <= 84; x++) {
      const nx = (x - 78) / 6.5;
      const by = cy - 5 - Math.round((1 - nx * nx) * 4.8);
      px(x, by - 1, 2);
      px(x, by, 1);
      px(x, by + 1, bith(x, by + 1, 4.2));
      px(x, by + 2, bith(x, by + 2, 8.6));
      px(x, by + 3, 2);
    }
    for (const nx of [73, 83]) {
      for (let dy = -2; dy <= 2; dy++) px(nx, cy + 4 + dy, Math.abs(dy) === 2 ? 2 : 1);
    }

    // 3. Round glossy lenses + thin engraved gold rims
    for (const ccx of [lcx, rcx]) {
      for (let dy = -25; dy <= 25; dy++) {
        for (let dx = -25; dx <= 25; dx++) {
          const dd = Math.hypot(dx, dy);
          const wx = ccx + dx, wy = cy + dy;
          if (dd <= rIn) {
            if (dd > rIn - 1.5) { px(wx, wy, 2); continue; }
            const diag = wx + wy * 0.85;
            const sDist = Math.abs(diag - shinePos);
            const sThin = Math.abs(diag - (shinePos - 14.5));
            if (sDist < 5.6 || sThin < 2.2) { px(wx, wy, 1); continue; }
            let d = 1.6 + (dx + dy) * 0.04;
            if (dd > rIn - 4.0 && dx + dy > 6) d += 3.2;
            else if (dx + dy < -12) d = 0.3;
            px(wx, wy, bith(wx, wy, d));
          } else if (dd <= rOut) {
            let d = 5.4 + (dx + dy) * 0.14;
            if (dx + dy < -14) d = 0.4;
            else if (dx + dy > 14) d = 10.6;
            px(wx, wy, bith(wx, wy, d));
          }
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roundglasses_mono;
},
function(){
const totebag_mono = (() => {
  // トートバッグ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const handleBob = Math.round(Math.sin(ph) * 3.0);
    const sway = Math.sin(ph - 0.5) * 4.0;
    const cx = 78;
    grid.fill(0);

    // 1. Back arched long handle peeking behind bag rim
    for (let a = 180; a <= 360; a += 0.65) {
      const rad = (a * Math.PI) / 180;
      const hx = cx + 4.5 + Math.cos(rad) * 24.5;
      const hy = 62 + Math.sin(rad) * 38.0 + handleBob;
      for (let w = -3.8; w <= 3.8; w += 0.9) {
        px(hx + w, hy, Math.abs(w) > 2.8 ? 2 : bith((hx + w) | 0, hy | 0, w > 1 ? 6.4 : 3.2));
      }
    }

    // 2. Heavy woven ecru canvas tote bag body
    for (let y = 59; y <= 134; y++) {
      const u = (y - 59) / 75;
      const sh = sway * Math.pow(u, 1.5);
      const hw = 43.0 - u * 3.5;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y <= 64) {
          px(x, y, Math.abs(nx) < 0.85 ? bith(x, y, 13.0) : bith(x, y, 4.2));
          continue;
        }
        if (y === 65) { px(x, y, 2); continue; }
        if (y === 70 && (x & 3) < 2) { px(x, y, 2); continue; }
        const weave = ((x & 1) === 0 && (y & 1) === 0) ? 1.2 : 0;
        let d = 1.6 + nx * 2.4 + weave;
        if (nx > 0.65 || y >= 129) d += 4.2;
        else if (nx > 0.35 || y >= 122) d += 1.8;
        else if (nx < -0.45 && y < 102) d = weave ? 1.0 : 0.0;
        if (y >= 119 && Math.abs(nx) > 0.72) d += 3.2;
        px(x, y, bith(x, y, clamp(d, 0, 12.6)));
      }
    }

    // 3. Small outer patch pocket with stitched border
    const pShift = Math.round(sway * 0.45);
    for (let y = 83; y <= 111; y++) {
      for (let x = cx - 16 + pShift; x <= cx + 16 + pShift; x++) {
        if (y === 83) { px(x, y, 1); continue; }
        if (y === 84 || y === 85) { px(x, y, 2); continue; }
        if (x === cx - 16 + pShift || x === cx + 16 + pShift || y === 111) { px(x, y, 2); continue; }
        if (x === cx - 14 + pShift || x === cx + 14 + pShift || y === 109) {
          px(x, y, ((x + y) & 3) < 2 ? 2 : 1); continue;
        }
        const weave = ((x & 1) === 0 && (y & 1) === 0) ? 1.0 : 0;
        px(x, y, bith(x, y, x > cx + 5 + pShift ? 3.2 + weave : 0.8 + weave));
      }
    }

    // 4. Foreground arched long tote strap handles + box-X stitch anchor tabs
    for (let a = 180; a <= 360; a += 0.55) {
      const rad = (a * Math.PI) / 180;
      const hx = cx + Math.cos(rad) * 24.5;
      const hy = 69 + Math.sin(rad) * 43.5 + handleBob;
      for (let w = -4.2; w <= 4.2; w += 0.8) {
        px(hx + w, hy, Math.abs(w) > 3.1 ? 2 : bith((hx + w) | 0, hy | 0, w > 1.2 ? 5.6 : (w < -1.5 ? 0.0 : 2.2)));
      }
    }
    for (const side of [-1, 1]) {
      const tx = Math.round(cx + side * 24.5);
      for (let dy = 0; dy <= 12; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const edge = Math.abs(dx) === 3 || dy === 0 || dy === 12;
          const cross = Math.abs(dx * 2) === Math.abs(dy - 6);
          if (edge) px(tx + dx, 67 + dy, 2);
          else px(tx + dx, 67 + dy, cross ? bith(tx + dx, 67 + dy, 8.2) : bith(tx + dx, 67 + dy, dx > 1 ? 4.4 : 1.0));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return totebag_mono;
},
function(){
const shoulderbag_mono = (() => {
  // ショルダーバッグ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      out[cy * S + cx + i] = 2; out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      out[cy * S + cx + i] = 1; out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const strapSway = Math.sin(ph) * 5.0;
    const bagSway = Math.sin(ph - 0.6) * 2.5;
    const cx = 78;
    grid.fill(0);

    // 1. Long arched leather shoulder strap swaying gently
    for (let a = 180; a <= 360; a += 0.5) {
      const rad = (a * Math.PI) / 180;
      const topBias = Math.abs(Math.sin(rad));
      const sx = cx + Math.cos(rad) * 44.5 + strapSway * topBias;
      const sy = 82 + Math.sin(rad) * 62.5;
      for (let w = -4.2; w <= 4.2; w += 0.8) {
        px(sx + w, sy, Math.abs(w) > 3.1 ? 2 : bith((sx + w) | 0, sy | 0, w > 1.4 ? 9.2 : (w < -1.5 ? 2.2 : 5.4)));
      }
    }

    // 2. Rounded structured camel leather bag body
    for (let y = 71; y <= 132; y++) {
      const u = (y - 71) / 61;
      const sh = bagSway * u;
      const corner = y > 118 ? (y - 118) * 2.1 : 0;
      const hw = 43.5 - corner;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / Math.max(1, hw);
        let d = 5.4 + nx * 3.0 + (y >= 125 ? 3.2 : (y >= 119 ? 1.4 : 0));
        if (Math.abs(nx) > 0.85) d = 11.4;
        if (((x - y) & 3) === 0 && d > 5.0) d += 1.2;
        px(x, y, bith(x, y, clamp(d, 0, 13.6)));
      }
    }

    // 3. Curved front leather flap with neat stitch line & drop shadow
    for (let x = cx - 26; x <= cx + 26; x++) {
      const xx = Math.round(x + bagSway * 0.25);
      px(xx, 108, 2); px(xx, 109, bith(xx, 109, 11.4));
    }
    for (let y = 71; y <= 106; y++) {
      const curveCut = y > 90 ? Math.pow((y - 90) / 16, 1.8) * 26.0 : 0;
      const hw = 44.0 - curveCut;
      const sh = bagSway * 0.25;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / Math.max(1, hw);
        if (y === 71) { px(x, y, 1); continue; }
        if (y >= 105 || x === x0 || x === x1) { px(x, y, 2); continue; }
        if (y === 101 && (x & 3) < 2) { px(x, y, 2); continue; }
        let d = 4.6 + nx * 3.0;
        if (nx < -0.35 && y < 88) d = 0.8;
        else if (y < 90 && nx < 0.2) d -= 1.2;
        if (((x - y) & 3) === 0 && d > 4.5) d += 1.2;
        px(x, y, bith(x, y, clamp(d, 0, 13.0)));
      }
    }

    // 4. Brass side strap rings
    for (const side of [-1, 1]) {
      const rx = cx + side * 44;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          px(rx + dx, 79 + dy, (Math.abs(dx) === 2 || Math.abs(dy) === 3) ? 2 : 1);
        }
      }
    }

    // 5. Gleaming central gold turn-lock clasp
    const gx = Math.round(cx + bagSway * 0.25), gy = 98;
    const isGlint = (t % 24 >= 5 && t % 24 <= 12);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.abs(dx) >= 7 && Math.abs(dy) >= 5) continue;
        if (Math.abs(dx) === 8 || Math.abs(dy) === 6) { px(gx + dx, gy + dy, 2); continue; }
        if (Math.abs(dx) <= 2 && Math.abs(dy) <= 1) { px(gx + dx, gy + dy, isGlint ? 1 : 2); continue; }
        px(gx + dx, gy + dy, (isGlint || (dx < 0 && dy < 0)) ? 1 : bith(gx + dx, gy + dy, dx > 2 || dy > 2 ? 7.6 : 3.2));
      }
    }

    applyOutline();
    if (isGlint && (t % 24 >= 7 && t % 24 <= 10)) sparkle(gx, gy, 7);

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoulderbag_mono;
},
function(){
const drawstringpouch_mono = (() => {
  // 巾着袋　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 108 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pinch = Math.sin(ph) * 4.0;
    const sway = Math.sin(ph - 0.6) * 5.8;
    const cx = 78;
    grid.fill(0);

    // 1. Ruffled pleated cloth crown opening above cord
    for (let y = 22; y <= 55; y++) {
      const u = (y - 22) / 33;
      const hw = (28.0 + pinch) * (1 - u * 0.42);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / Math.max(1, hw);
        const ripple = Math.round(Math.sin(nx * 10.5) * (3.0 - u * 2.0));
        const py = y + ripple;
        if (py < 20) continue;
        const pleat = Math.cos(nx * 10.5);
        if (pleat < -0.78) { px(x, py, 2); continue; }
        let d = 2.6 + nx * 2.8 - pleat * 2.2;
        if (pleat > 0.45 && nx < 0.35) d = y < 32 ? 0.0 : 1.0;
        px(x, py, bith(x, py, clamp(d, 0, 12.6)));
      }
    }

    // 2. Plump round soft pastel cloth pouch belly
    for (let y = 53; y <= 130; y++) {
      const u = (y - 53) / 77;
      const hw = Math.sin(Math.pow(u, 0.72) * Math.PI * 0.85) * 42.5 + (1 - u) * 14.5;
      const flatBase = y > 120 ? (y - 120) * 3.4 : 0;
      const rhw = Math.max(10, hw - flatBase);
      for (let x = Math.round(cx - rhw); x <= Math.round(cx + rhw); x++) {
        const dx = x - cx;
        const nx = dx / rhw;
        const fold = Math.sin(nx * 8.5) * Math.max(0, 1 - u * 0.7);
        let d = 2.6 + nx * 2.8 + (y >= 115 ? 2.4 : 0) - fold * 2.0;
        if (fold < -0.76 && u < 0.55) d = 11.8;
        else if (nx < -0.18 && y >= 68 && y <= 101 && fold > 0.2) d = 0.0;
        px(x, y, bith(x, y, clamp(d, 0, 13.0)));
      }
    }

    // 3. Cinched crimson braided cord & hanging looped ends
    for (let y = 50; y <= 58; y++) {
      for (let x = cx - 20; x <= cx + 20; x++) {
        if (y === 50 || y === 58) { px(x, y, 2); continue; }
        const twist = Math.sin((x + y) * 0.65);
        px(x, y, bith(x, y, twist > 0.3 ? 3.2 : (twist < -0.4 ? 11.4 : 7.6)));
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 34; i++) {
        const u = i / 34;
        const sx = cx + side * (19 + Math.sin(u * Math.PI * 0.65) * 23.0) + sway * u;
        const sy = 56 + Math.pow(u, 1.05) * 35.0;
        for (let w = -2; w <= 2; w++) {
          const twist = ((i >> 2) & 1) === 0;
          px(sx + w, sy, Math.abs(w) === 2 ? 2 : bith((sx + w) | 0, sy | 0, twist ? 4.4 : 9.4));
        }
      }
      const kx = Math.round(cx + side * 40.5 + sway), ky = 92;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.6) px(kx + dx, ky + dy, dd > 2.4 ? 2 : bith(kx + dx, ky + dy, dx + dy < 0 ? 3.0 : 9.8));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drawstringpouch_mono;
},
function(){
const hairribbon_mono = (() => {
  // リボン飾り　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 102 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 78, ky = 52;
    grid.fill(0);

    // 1. Two long graceful satin tails waving alternately with swallowtail notches
    for (const side of [-1, 1]) {
      const phaseOff = side === -1 ? 0 : Math.PI;
      for (let j = 0; j < 71; j++) {
        const u = j / 70;
        const wave = Math.sin(ph + phaseOff - u * 2.5) * 7.8 * Math.pow(u, 1.25);
        const tx = cx + side * (8.5 + u * 20.5) + wave;
        const ty = ky + 12 + j;
        const hw = 8.4 + u * 3.4;
        for (let w = -Math.round(hw); w <= Math.round(hw); w++) {
          if (j >= 56 && Math.abs(w) < (j - 55) * 0.72) continue;
          if (Math.abs(w) >= hw - 1.0 || j === 70) { px(tx + w, ty, 2); continue; }
          let d = 6.2 + (w / hw) * 3.2 + (side === 1 ? 1.4 : 0);
          if (j < 10) d += 3.8; // shadow under knot
          if (side === -1 && w < -2.5 && w > -6.0 && j > 14 && j < 48) d = 0.0; // crisp satin highlight
          if (d > 6.5 && ((((tx + w) | 0) - ty) & 3) === 0) d += 1.4;
          px(tx + w, ty, bith((tx + w) | 0, ty, clamp(d, 0, 14.0)));
        }
      }
    }

    // 2. Plump puffy bow loops with deep folded crease
    for (const side of [-1, 1]) {
      for (let adx = 10; adx <= 54; adx++) {
        const u = (adx - 10) / 44;
        const halfH = 11.0 + Math.sin(Math.pow(u, 0.7) * Math.PI * 0.9) * 21.0;
        for (let dy = -Math.round(halfH); dy <= Math.round(halfH); dy++) {
          const ny = dy / Math.max(1, halfH);
          const x = cx + side * adx, y = ky + dy;
          const isFoldIn = u > 0.24 && u < 0.78 && Math.abs(ny + 0.05) < 0.11;
          if (isFoldIn) { px(x, y, 2); continue; }
          let d = 6.2 + ny * 3.8 + (side === 1 && u > 0.76 ? 2.0 : 0);
          if (u < 0.18) d += 2.6;
          if (ny < -0.35 && ny > -0.66 && u > 0.18 && u < 0.84) d = 0.2;
          else if (ny < -0.08 && u > 0.18) d -= 1.8;
          if (d > 6.8 && (((x - y) & 3) === 0)) d += 1.4;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      }
    }

    // 3. Rounded central satin knot
    for (let dy = -12; dy <= 12; dy++) {
      const hw = 11.0 - Math.abs(dy) * 0.45;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        if (Math.abs(dx) >= hw - 1.5 || Math.abs(dy) >= 11) { px(cx + dx, ky + dy, 2); continue; }
        let d = 6.2 + (dy / 12) * 3.8 + (dx / hw) * 2.4;
        if (dy < -2 && dy > -8 && dx < 2) d = 0.2;
        px(cx + dx, ky + dy, bith(cx + dx, ky + dy, clamp(d, 0, 13.8)));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hairribbon_mono;
}
]);
