window.pixelBatch("2071-mono",[
function(){
const mahjongtile_mono = (() => {
  // 麻雀牌　12fps・60コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Build seamless extruded 1-pin (I-pin) mahjong tile sprite (122x134)
  const tw = 122, th = 134;
  const tileBuf = new Uint8Array(tw * th);
  const fcx = 49, fcy = 72;

  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const idx = y * tw + x;
      let col = 0;

      // Swept continuous extrusion depth k=0 (front face) .. 24 (green back)
      let hitD = 99, hitK = -1;
      for (let k = 0; k <= 24; k += 2) {
        const d = sdRoundBox(x, y, fcx + k, fcy - k * 0.56, 39, 49, 10);
        if (d <= 0) {
          hitD = d; hitK = k; break;
        }
      }
      if (hitK < 0) continue;

      // Check outer border of entire union silhouette
      let isOuter = false;
      for (let k = 0; k <= 24; k += 2) {
        if (sdRoundBox(x, y, fcx + k, fcy - k * 0.56, 36.2, 46.2, 8.2) <= 0) {
          isOuter = false; break;
        }
        isOuter = true;
      }
      if (isOuter) { tileBuf[idx] = 2; continue; }

      if (hitK === 0) {
        if (hitD > -2.4) { tileBuf[idx] = 2; continue; }
        const dx = x - fcx, dy = y - fcy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);

        if (r <= 31.5) {
          if (r > 28.8) col = 2;
          else if (r > 23.0) {
            col = Math.sin(ang * 12) > 0.15 ? (bayer[y & 3][x & 3] < 10.5 ? 2 : 1) : 1;
          } else if (r > 20.6) {
            col = 2;
          } else if (r > 13.6) {
            const petal = Math.cos(ang * 8);
            const distP = Math.abs(r - 17.0);
            if (petal > 0.25 && distP < 2.8) col = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
            else if (petal > 0.55) col = 2;
            else col = 1;
          } else if (r > 11.2) {
            col = 2;
          } else if (r > 5.0) {
            col = Math.cos(ang * 6) > 0.35 ? 1 : (bayer[y & 3][x & 3] < 11.5 ? 2 : 1);
          } else if (r > 2.6) {
            col = 2;
          } else {
            col = 1;
          }
        } else {
          col = bayer[y & 3][x & 3] < ((dx > 18 && dy > 22) ? 1.8 : 0.0) ? 2 : 1;
        }
      } else if (hitK <= 16) {
        // Ivory/cream extruded side block
        const isTop = y < fcy - 40;
        const d = isTop ? 0.6 : 4.2 + (hitK > 10 ? 1.2 : 0);
        col = bayer[y & 3][x & 3] < d ? 2 : 1;
      } else {
        // Deep green back layer with bold seam dividing cream vs green
        if (hitK === 18) col = 2;
        else {
          const hatch = ((x + y) & 3) === 0 || ((x - y) & 3) === 0;
          col = (hatch && y > fcy - 24) ? 2 : (bayer[y & 3][x & 3] < (y < fcy - 30 ? 7.0 : 10.5) ? 2 : 1);
        }
      }

      tileBuf[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(cx + i, cy - 1, BLACK); setPx(cx + i, cy + 1, BLACK);
      setPx(cx - 1, cy + i, BLACK); setPx(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, WHITE);
      setPx(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const lean = pulse(t, 7, 23, 29, 46);
    const sy = 1 - 0.13 * lean;
    const pivY = 122, ox = 18;

    for (let y = 0; y < th; y++) {
      const ty = Math.round(pivY + (y - pivY) * sy) + 12;
      if (ty < 1 || ty >= size - 1) continue;
      for (let x = 0; x < tw; x++) {
        const v = tileBuf[y * tw + x];
        if (!v) continue;
        const tx = ox + x;
        if (tx >= 1 && tx < size - 1) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }

    const sweep = t - 11;
    if (sweep > 0 && sweep < 36) {
      const theta = sweep * Math.PI / 18;
      const sx = ox + fcx - Math.round(28 * Math.sin(theta));
      const syPos = Math.round(pivY + (fcy - pivY - 28 * Math.cos(theta)) * sy) + 12;
      sparkle(sx, syPos, sweep % 9 === 0 ? 5 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mahjongtile_mono;
},
function(){
const chessboard_mono = (() => {
  // チェス盤　12fps・72コマ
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

  // Perspective trapezoid chessboard corners
  const topY = 40, botY = 104, skirtBotY = 121;
  const topHW = 45, botHW = 63;
  const cx = 78;

  // Store static board pixels + square mask for gleaming diagonal reflection
  const base = new Uint8Array(size * size);
  const sqType = new Uint8Array(size * size); // 0=none, 1=light sq, 2=dark sq

  function boardHalfW(y) {
    const v = (y - topY) / (botY - topY);
    return topHW + (botHW - topHW) * v;
  }

  for (let y = topY - 4; y <= skirtBotY + 3; y++) {
    for (let x = 10; x <= size - 10; x++) {
      const idx = y * size + x;
      const dx = Math.abs(x - cx);

      if (y <= botY && y >= topY) {
        const hw = boardHalfW(y);
        if (dx > hw) continue;
        // Thick crisp black outline around perspective frame
        if (dx > hw - 2.8 || y < topY + 2.8) { base[idx] = 2; continue; }

        const v = (y - (topY + 3)) / (botY - topY - 6);
        // Inner 8x8 playable field bounds inside wooden border frame
        const innerHW = hw - 7.5;
        const inFieldY = y >= topY + 7.5 && y <= botY - 5.5;

        if (inFieldY && dx <= innerHW) {
          const fu = (x - (cx - innerHW)) / (innerHW * 2);
          // Perspective vertical foreshortening for crisp authentic 8x8 squares
          const fvRaw = (y - (topY + 7.5)) / (botY - topY - 13);
          const fv = Math.pow(Math.max(0, Math.min(1, fvRaw)), 0.88);
          const colIdx = Math.min(7, Math.floor(fu * 8));
          const rowIdx = Math.min(7, Math.floor(fv * 8));
          const isDark = ((colIdx + rowIdx) & 1) === 1;
          sqType[idx] = isDark ? 2 : 1;

          // Thin dark engraved recessed seam right around outer board field
          if (Math.abs(dx - innerHW) < 1.5 || y < topY + 9.0 || y > botY - 7.0) {
            base[idx] = 2;
            continue;
          }

          if (isDark) {
            // Rich woodcut mid-dark walnut square with fine diagonal engraving lines
            const hatch = ((x + y) & 3) === 0 ? 3.2 : 0;
            const d = 10.2 + (v * 1.4) + hatch;
            base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
          } else {
            // Crisp airy pale maple square (mostly bright white!)
            const d = 0.6 + (v > 0.7 ? 0.8 : 0);
            base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        } else {
          // Outer thick wooden mitered border frame
          const d = (y < topY + 7.5 ? 2.2 : 4.8) + (Math.sin(x * 0.45 + y * 0.2) > 0.72 ? 2.5 : 0);
          base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      } else if (y > botY && y <= skirtBotY) {
        // Thick vertical front wooden apron edge + tiny recessed rubber feet
        const hw = botHW;
        if (dx > hw) continue;
        if (y > skirtBotY - 3.6 && dx < hw - 17) {
          // Slight hollow under-clearance between left and right corner feet
          continue;
        }
        if (dx > hw - 2.8 || y > skirtBotY - 2.6 || y < botY + 2.4) { base[idx] = 2; continue; }
        const v = (y - botY) / (skirtBotY - botY);
        const grain = Math.sin(y * 1.15 + Math.sin(x * 0.08) * 1.2) > 0.7 ? 3.2 : 0;
        const d = (v < 0.35 ? 2.4 : 6.8) + grain + (x > cx + 22 ? 2.0 : 0);
        base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Bright diagonal light reflection gliding smoothly across the 8x8 surface
    const shineX = t * 2.9 - 26;
    for (let y = topY + 8; y < botY - 6; y++) {
      for (let x = 18; x < size - 18; x++) {
        const idx = y * size + x;
        const st = sqType[idx];
        if (!st) continue;
        const d = shineX - x - Math.round((y - topY) * 0.62);
        if (d < 0 || d > 20 || (d > 11 && d < 15)) continue;
        if (st === 1) {
          data[idx] = WHITE;
        } else {
          // Lighten dark squares cleanly inside the moving reflection band
          data[idx] = bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chessboard_mono;
},
function(){
const puzzlecube_mono = (() => {
  // 立体パズル　12fps・72コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Distinct monochrome engraving patterns for each of the 6 sticker color families!
  function stickerCol(colorId, x, y, a, b, side) {
    // 0: red (mid hatch), 1: blue (dark Bayer), 2: yellow (bright airy),
    // 3: green (diagonal stripes), 4: white (pure snowy), 5: orange (stippled mid-light)
    const rim = (a <= 2 && side === 2) || b <= 2;
    if (rim && (a === 1 || b === 1)) return WHITE; // crisp bevel catchlight

    let d = 0;
    if (colorId === 0) d = ((x + y) & 3) === 0 ? 11.5 : 6.2;
    else if (colorId === 1) d = 10.6;
    else if (colorId === 2) d = 1.6;
    else if (colorId === 3) d = ((x - y) & 3) === 0 ? 10.5 : 4.2;
    else if (colorId === 4) d = 0.0;
    else d = 4.8 + (((x & 1) === 0 && (y & 1) === 0) ? 4.0 : 0);

    // Subtle directional lighting per cube face
    if (side === 1) d += 2.2;
    else if (side === 3) d -= 1.0;
    else if (side === 2) d -= 0.8;

    return bayer[y & 3][x & 3] < d ? BLACK : WHITE;
  }

  const faceColors = [
    [1, 2, 0, 3, 0, 4, 2, 0, 1],
    [5, 4, 3, 4, 1, 3, 1, 3, 2],
    [3, 5, 2, 2, 2, 0, 4, 1, 4],
    [3, 5, 1, 0, 5, 0, 4, 2, 3]
  ];

  // Use clean 1-bit pixel canvas mask buffer (0=trans, 1=white, 2=black)
  const buf = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % 72;
    buf.fill(0);

    const motion = pulse(t, 6, 32, 40, 66);
    const turn = (1 - Math.cos(motion * Math.PI)) * Math.PI / 4;
    const half = 41;
    const scale = 0.48;
    const ox = 78, oy = 56;

    function slab(angle, top, bottom) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const uMax = Math.ceil(half * 1.48);
      for (let u = -uMax; u <= uMax; u++) {
        const bounds = (slope, off) => Math.abs(slope) < 0.0001
          ? (Math.abs(off) <= half ? [-85, 85] : [1, 0])
          : [(-half - off) / slope, (half - off) / slope].sort((a, b) => a - b);
        const xb = bounds(-s, u * c), zb = bounds(c, u * s);
        const near = Math.min(xb[1], zb[1]), far = Math.max(xb[0], zb[0]);
        if (far > near) continue;

        const yStart = Math.max(2 - oy, Math.ceil(top + far * scale));
        const yEnd = Math.min(size - 3 - oy, Math.floor(bottom + near * scale));
        for (let py = yStart; py <= yEnd; py++) {
          const h = py - near * scale;
          const w = h < top ? (py - top) / scale : near;
          const x = u * c - w * s, z = u * s + w * c;
          const side = h < top ? 2 : xb[1] < zb[1] ? (x > 0 ? 1 : 3) : 0;
          const cellSize = (half * 2) / 3;
          const fi = Math.min(half * 2 - 1, Math.max(0, Math.floor(half + (side === 1 ? -z : side === 3 ? z : x))));
          const fj = Math.min(half * 2 - 1, Math.max(0, Math.floor(side === 2 ? half + z : h)));
          const ci = Math.min(2, Math.floor(fi / cellSize));
          const cj = Math.min(2, Math.floor(fj / cellSize));
          const a = Math.floor(fi - ci * cellSize);
          const b = Math.floor(fj - cj * cellSize);
          const maxCell = Math.floor(cellSize) - 1;
          const edge = Math.min(a, b, maxCell - a, maxCell - b);

          const tx = ox + u;
          const ty = oy + py;
          if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;

          if (side === 2 && top > 0) {
            buf[ty * size + tx] = 2; // dark inner rotating seam
          } else if (edge < 2) {
            buf[ty * size + tx] = 2; // chunky rounded cube seams
          } else if (edge === 2 && (a === 2 || a === maxCell - 2) && (b === 2 || b === maxCell - 2)) {
            buf[ty * size + tx] = 2; // rounded sticker corners
          } else {
            const tile = faceColors[side][cj * 3 + ci];
            const col = stickerCol(tile, tx, ty, a, b, side);
            buf[ty * size + tx] = col === BLACK ? 2 : 1;
          }
        }
      }
    }

    slab(-0.64, 27.3, 82);
    slab(-0.64 + turn, 0, 27.3);

    // Stamp crisp 2px outer black ink contour
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else {
          if (buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
              buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]) {
            data[idx] = BLACK;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return puzzlecube_mono;
},
function(){
const bamboocopter_mono = (() => {
  // 竹とんぼ　12fps・54コマ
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

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  // Build straight wooden bamboo rotor blade sprite (122x30) with twin twisted bevel pitch
  const bw = 124, bh = 30;
  const bladeBuf = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const dx = x - 62, dy = y - 15;
      // Gentle twisted bow-tie pitch along span
      const u = dx / 59;
      if (Math.abs(u) > 1.0) continue;
      const hw = 7.5 + (1 - Math.abs(u) * 0.22) * 3.5;
      const twistY = u * 4.5;
      const dist = Math.abs(dy - twistY);
      const endDrop = Math.abs(u) > 0.88 ? Math.hypot((Math.abs(u) - 0.88) / 0.12, (dy - twistY) / hw) : 0;
      if (dist > hw || endDrop > 1.0) continue;
      const idx = y * bw + x;
      if (dist > hw - 2.6 || endDrop > 0.72) { bladeBuf[idx] = 2; continue; }

      // Left blade catches top light (airy bright white + fine bamboo grain), right blade shaded
      const grain = Math.sin(dy * 1.4 + dx * 0.05) > 0.72 ? 2.5 : 0;
      const isLit = (u < 0 ? (dy < twistY + 2) : (dy > twistY - 1));
      const d = (isLit ? 1.2 : 5.8) + grain + (Math.abs(u) < 0.12 ? 3.5 : 0);
      bladeBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  const cx = 78;

  return function(frame = 0) {
    const t = frame % 54;
    data.fill(0);

    const a = t * Math.PI / 27;
    const height = -Math.round(11 - 11 * Math.cos(a));
    const hubY = 52 + height;
    const angle = a * 3 + 0.35 * Math.sin(a);
    const c = Math.cos(angle), s = Math.sin(angle);

    // Draw slender vertical bamboo handle shaft with tiny node rings
    const botY = hubY + 92;
    for (let y = hubY; y <= botY; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = Math.abs(x - cx);
        if (dx > 5.0 || y > botY - 2 && dx > 3.5) continue;
        if (dx > 2.6 || y > botY - 2.4) { setPx(x, y, BLACK); continue; }
        const onNode = Math.abs(y - (hubY + 34)) < 1.3 || Math.abs(y - (hubY + 70)) < 1.3;
        if (onNode) { setPx(x, y, BLACK); continue; }
        setPx(x, y, x < cx ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE));
      }
    }

    // Draw rotating foreshortened perspective propeller blade
    for (let edge = 1; edge >= 0; edge--) {
      for (let y = -22; y <= 22; y++) {
        for (let x = -64; x <= 64; x++) {
          const u = Math.round(c * x + s * y * 2.55) + 62;
          const v = Math.round(c * y * 2.55 - s * x) + 15;
          if (u < 0 || u >= bw || v < 0 || v >= bh) continue;
          const bv = bladeBuf[v * bw + u];
          if (!bv) continue;
          const tx = cx + x, ty = hubY + y;
          if (edge) {
            // Crisp dark wood thickness underside rim
            setPx(tx, ty + 3, BLACK);
            setPx(tx, ty + 2, BLACK);
            setPx(tx, ty + 1, bayer[ty & 3][tx & 3] < 10 ? BLACK : WHITE);
          } else {
            setPx(tx, ty, bv === 2 ? BLACK : WHITE);
          }
        }
      }
    }

    // Rounded bamboo pivot peg button capping the center of the blade
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        const d = Math.hypot(x, y);
        if (d > 5.4) continue;
        if (d > 3.1) setPx(cx + x, hubY + y, BLACK);
        else setPx(cx + x, hubY + y, (x < 0 && y < 0) ? WHITE : (bayer[(hubY + y) & 3][(cx + x) & 3] < 4.5 ? BLACK : WHITE));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bamboocopter_mono;
},
function(){
const papercrane_mono = (() => {
  // 折り鶴　12fps・60コマ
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

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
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
    return inPoly(px, py, pts) ? d : -d;
  }

  function makeTri(pts, toneFn) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x0 = Math.max(0, Math.floor(x0 - 3)); y0 = Math.max(0, Math.floor(y0 - 3));
    x1 = Math.min(size - 1, Math.ceil(x1 + 3)); y1 = Math.min(size - 1, Math.ceil(y1 + 3));
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const buf = new Uint8Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        const idx = (y - y0) * w + (x - x0);
        if (d < 2.6) { buf[idx] = 2; continue; }
        buf[idx] = bayer[y & 3][x & 3] < toneFn(x, y) ? 2 : 1;
      }
    }
    return { x0, y0, w, h, buf };
  }

  // Classic crisp origami red paper crane facing right (matching papercrane_16bit!)
  const farWing = makeTri([[76, 82], [110, 22], [104, 86]], (x, y) => 2.4 + (y / 110) * 3.8);
  const tail = makeTri([[20, 42], [78, 86], [56, 108]], (x, y) => 4.6 + (y - 60) * 0.08);
  const neck = makeTri([[94, 92], [116, 40], [126, 44], [106, 98]], (x, y) => x < 109 ? 3.2 : 8.0);
  const head = makeTri([[115, 40], [136, 52], [122, 54], [114, 48]], (x, y) => y < 48 ? 2.2 : 8.8);
  const body = makeTri([[52, 92], [78, 70], [108, 88], [82, 114]], (x, y) => (y > 92 ? 9.5 : 5.2) + (x > 84 ? 2.2 : 0));
  const backRidge = makeTri([[68, 76], [82, 62], [96, 80], [82, 88]], () => 1.8);
  const nearWing = makeTri([[74, 84], [18, 128], [104, 88]], (x, y) => (x < 68 ? 1.4 : 4.2) + (y > 106 ? 2.8 : 0));

  function blitScaleY(part, pivY, sy, sx, ox, dy) {
    const { x0, y0, w, h, buf } = part;
    for (let y = 0; y < h; y++) {
      const py = y0 + y;
      const ty = Math.round(pivY + (py - pivY) * sy) + dy;
      if (ty < 1 || ty >= size - 1) continue;
      for (let x = 0; x < w; x++) {
        const v = buf[y * w + x];
        if (!v) continue;
        const px = x0 + x;
        const tx = Math.round(ox + (px - ox) * sx);
        if (tx >= 1 && tx < size - 1) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const a = t * Math.PI / 30;
    const flap = Math.sin(a);
    const dy = Math.round(3.5 * Math.sin(a - 0.6));

    // Far wing behind crane body
    blitScaleY(farWing, 82, 0.80 + 0.19 * flap, 1.0, 82, dy);
    // Tail, neck, crisp folded beak head, diamond body, dorsal fold crest
    blitScaleY(tail, 82, 1, 1, 78, dy);
    blitScaleY(neck, 82, 1, 1, 78, dy);
    blitScaleY(head, 82, 1, 1, 78, dy);
    blitScaleY(body, 82, 1, 1, 78, dy);
    blitScaleY(backRidge, 82, 1, 1, 78, dy);
    // Crisp white inner crease highlight separating neck fold
    for (let i = 0; i < 36; i++) {
      const cx = Math.round(101 + i * 0.45);
      const cy = Math.round(86 - i * 1.15) + dy;
      if (cy >= 1 && cy < size - 1) data[cy * size + cx] = WHITE;
    }
    // Near folded foreground wing sweeping down/up
    blitScaleY(nearWing, 84, 0.77 + 0.25 * flap, 1.0 + 0.06 * flap, 78, dy);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return papercrane_mono;
},
function(){
const nestingdoll_mono = (() => {
  // マトリョーシカ　12fps・72コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const cx = 78;

  // Inner small matryoshka doll peeking up when top lifts!
  function drawInnerDoll() {
    for (let y = 62; y <= 116; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const rx = (x - cx) / 21;
        const ry = (y - 84) / 22;
        const r = Math.hypot(rx, ry);
        if (r > 1.0) continue;
        if (r > 0.87) { setPx(x, y, BLACK); continue; }
        // Inner doll face oval
        const df = Math.hypot((x - cx) / 13.5, (y - 85) / 12.5);
        if (df <= 1.0 && y >= 76) {
          if (df > 0.88) { setPx(x, y, BLACK); continue; }
          // Tiny arched dark hair bangs
          if (y < 80 && Math.abs(x - cx) < 12) { setPx(x, y, bayer[y & 3][x & 3] < 10 ? BLACK : WHITE); continue; }
          // Cute round eyes
          const eL = Math.hypot(x - (cx - 5), y - 86);
          const eR = Math.hypot(x - (cx + 5), y - 86);
          if (eL < 2.2 || eR < 2.2) { setPx(x, y, (eL < 0.9 && y < 86) || (eR < 0.9 && y < 86) ? WHITE : BLACK); continue; }
          setPx(x, y, WHITE);
        } else {
          // Small green/stippled headscarf
          const lit = (x - cx) < 4 && (y - 84) < 0;
          setPx(x, y, bayer[y & 3][x & 3] < (lit ? 2.8 : 7.8) ? BLACK : WHITE);
        }
      }
    }
  }

  function drawTopHalf(shiftY) {
    const seamY = 92 + shiftY;
    for (let y = 32 + shiftY; y <= seamY; y++) {
      const u = (y - (32 + shiftY)) / 60;
      const hw = u < 0.58 ? 31 * Math.sin(Math.pow(u / 0.58, 0.72) * Math.PI * 0.5) : 31 + ((u - 0.58) / 0.42) * 7.5;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw) continue;
        if (dx > hw - 2.8 || y < 34.8 + shiftY || y > seamY - 2.8) { setPx(x, y, BLACK); continue; }

        // Glossy wood lip band right along bottom seam
        if (y > seamY - 6.8) {
          setPx(x, y, bayer[y & 3][x & 3] < (y > seamY - 4.2 ? 9.5 : 1.5) ? BLACK : WHITE);
          continue;
        }

        // Round wooden doll face
        const faceCy = 63 + shiftY;
        const df = Math.hypot((x - cx) / 18.5, (y - faceCy) / 16.5);
        if (df <= 1.0) {
          if (df > 0.88) { setPx(x, y, BLACK); continue; }
          // Rounded curved dark hair bangs across forehead
          if (y < faceCy - 5.5 + Math.cos((x - cx) * 0.16) * 1.8) {
            setPx(x, y, bayer[y & 3][x & 3] < 11.5 ? BLACK : WHITE);
            continue;
          }
          // Twin expressive round eyes with tiny bright glint pixels
          for (const ex of [cx - 7, cx + 7]) {
            const de = Math.hypot(x - ex, y - (faceCy + 1));
            if (de < 3.4) {
              if (Math.hypot(x - (ex - 1.0), y - (faceCy - 0.2)) < 1.1) setPx(x, y, WHITE);
              else setPx(x, y, BLACK);
              break;
            }
          }
          // Already painted eye? skip re-painting
          const dEyeL = Math.hypot(x - (cx - 7), y - (faceCy + 1));
          const dEyeR = Math.hypot(x - (cx + 7), y - (faceCy + 1));
          if (dEyeL < 3.4 || dEyeR < 3.4) continue;
          // Delicate stippled rosy cheeks + tiny curved smile
          const dCheek = Math.min(Math.hypot(x - (cx - 11.5), y - (faceCy + 6)), Math.hypot(x - (cx + 11.5), y - (faceCy + 6)));
          const dSmile = Math.abs(Math.hypot(x - cx, y - (faceCy + 5.5)) - 4.2);
          if (y > faceCy + 6.5 && dSmile < 1.1 && Math.abs(x - cx) < 4.5) { setPx(x, y, BLACK); continue; }
          if (dCheek < 4.2) { setPx(x, y, bayer[y & 3][x & 3] < 4.2 ? BLACK : WHITE); continue; }
          setPx(x, y, WHITE);
          continue;
        }

        // Shawl bow knot / golden floral trim under chin
        const dKnot = Math.hypot((x - cx) / 11, (y - (faceCy + 19)) / 6.5);
        if (dKnot < 1.0) {
          setPx(x, y, dKnot > 0.78 ? BLACK : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE));
          continue;
        }

        // Red headscarf rendered as balanced woodcut tone with crisp upper-left glossy crescent
        const nx = (x - cx) / Math.max(1, hw);
        const hGlint = Math.hypot((x - (cx - 11)) / 10, (y - (45 + shiftY)) / 6);
        let d = nx < -0.1 ? 5.2 : 8.4 + nx * 3.0;
        if (hGlint < 1.0) d = 0.0;
        setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
      }
    }
  }

  function drawBottomHalf() {
    for (let y = 92; y <= 136; y++) {
      const v = (y - 92) / 44;
      const hw = 38.5 * Math.cos(Math.pow(v, 1.35) * 0.65);
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const dx = Math.abs(x - cx);
        if (dx > hw) continue;
        if (dx > hw - 2.8 || y < 94.6 || y > 133.4) { setPx(x, y, BLACK); continue; }
        // Crisp wooden lip band right below seam
        if (y < 98.5) { setPx(x, y, bayer[y & 3][x & 3] < (y > 97 ? 10 : 1.0) ? BLACK : WHITE); continue; }
        // Base pedestal gold trim band
        if (y > 128) { setPx(x, y, bayer[y & 3][x & 3] < 2.8 ? BLACK : WHITE); continue; }

        // Iconic golden flower motif centered on the red apron belly
        const fx = x - cx, fy = y - 112;
        const fr = Math.hypot(fx, fy);
        const fang = Math.atan2(fy, fx);
        const petal = 10.5 + 3.2 * Math.cos(fang * 5);
        if (fr <= petal) {
          if (fr > petal - 1.9) setPx(x, y, BLACK);
          else if (fr < 4.2) setPx(x, y, fr > 2.5 ? BLACK : (bayer[y & 3][x & 3] < 9.5 ? BLACK : WHITE));
          else setPx(x, y, bayer[y & 3][x & 3] < 1.2 ? BLACK : WHITE);
          continue;
        }
        // Flanking tiny pale leaves
        const dl = Math.min(Math.hypot((fx + 19) / 7, (fy - 3) / 4.2), Math.hypot((fx - 19) / 7, (fy - 3) / 4.2));
        if (dl <= 1.0) {
          setPx(x, y, dl > 0.72 ? BLACK : (bayer[y & 3][x & 3] < 4.2 ? BLACK : WHITE));
          continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        const d = nx < -0.1 ? 5.6 : 8.8 + nx * 3.0;
        setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    data.fill(0);

    const open = pulse(t, 12, 30, 39, 58);
    const shiftY = -Math.round(24 * open);

    if (open > 0.05) drawInnerDoll();
    drawTopHalf(shiftY);
    drawBottomHalf();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nestingdoll_mono;
},
function(){
const ringtoss_mono = (() => {
  // 輪投げ　12fps・66コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const cx = 78;

  // Precompute wooden stand base + vertical turned peg
  const standBuf = new Uint8Array(size * size);
  const poleBuf = new Uint8Array(size * size);

  for (let y = 84; y <= 140; y++) {
    for (let x = 22; x <= 134; x++) {
      const idx = y * size + x;
      const dTop = Math.hypot((x - cx) / 51, (y - 108) / 18);
      const dSide = Math.hypot((x - cx) / 51, (y - 118) / 18);
      const inBand = x >= cx - 51 && x <= cx + 51 && y >= 108 && y <= 118;
      if (dTop > 1.0 && dSide > 1.0 && !inBand) continue;
      const edge = Math.min(dTop > 1.0 ? 99 : (1 - dTop) * 20, dSide > 1.0 ? 99 : (1 - dSide) * 20, inBand ? (51 - Math.abs(x - cx)) : 99);
      if (dSide > 0.87 && y > 108 || dTop > 0.87 && y <= 108 || (inBand && Math.abs(x - cx) > 48.2)) {
        standBuf[idx] = 2;
        continue;
      }
      if (dTop > 1.0) {
        // Thick vertical skirt of wooden disc
        const u = (x - (cx - 51)) / 102;
        standBuf[idx] = bayer[y & 3][x & 3] < (5.5 + u * 5.2) ? 2 : 1;
      } else {
        // Smooth flat top wood surface with curved growth-ring grain lines
        const r = Math.hypot((x - cx) * 0.45, (y - 108) * 1.3);
        const grain = Math.sin(r * 0.65) > 0.72 ? 3.0 : 0;
        const lit = (x - cx) < 12 && (y - 108) < 4;
        standBuf[idx] = bayer[y & 3][x & 3] < ((lit ? 1.4 : 4.2) + grain) ? 2 : 1;
      }
    }
  }

  for (let y = 18; y <= 112; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) {
      const idx = y * size + x;
      // Rounded wooden knob head at top of pole
      const dKnob = Math.hypot((x - cx) / 11.5, (y - 29) / 10.5);
      if (dKnob <= 1.0) {
        if (dKnob > 0.76) poleBuf[idx] = 2;
        else {
          const lit = (x - cx) < 0 && (y - 29) < 0;
          poleBuf[idx] = lit ? 1 : (bayer[y & 3][x & 3] < (4.2 + (x - cx) * 0.5) ? 2 : 1);
        }
        continue;
      }
      // Peg flange base resting on wooden stand
      const dBase = Math.hypot((x - cx) / 13.5, (y - 106) / 5.5);
      if (dBase <= 1.0 && y > 100) {
        poleBuf[idx] = dBase > 0.72 ? 2 : (bayer[y & 3][x & 3] < 7.5 ? 2 : 1);
        continue;
      }
      // Slender straight vertical wooden peg shaft
      if (y >= 36 && y <= 107 && Math.abs(x - cx) <= 8.2) {
        const dx = Math.abs(x - cx);
        if (dx > 5.6) poleBuf[idx] = 2;
        else poleBuf[idx] = x < cx - 0.5 ? 1 : (bayer[y & 3][x & 3] < (3.8 + (x - cx) * 0.9) ? 2 : 1);
      }
    }
  }

  function drawRingHalf(rcx, rcy, angle, isFront) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rxMaj = 39.5, ryMaj = 13.5, tube = 8.2;
    const x0 = Math.max(2, Math.floor(rcx - rxMaj - tube - 3));
    const x1 = Math.min(size - 3, Math.ceil(rcx + rxMaj + tube + 3));
    const y0 = Math.max(2, Math.floor(rcy - ryMaj - tube - 12));
    const y1 = Math.min(size - 3, Math.ceil(rcy + ryMaj + tube + 12));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - rcx, dy = y - rcy;
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        if ((ly >= 0) !== isFront) continue;

        const norm = Math.hypot(lx / rxMaj, ly / ryMaj);
        if (norm < 0.01) continue;
        // Distance to tilted ellipse centerline
        const cxE = (lx / norm);
        const cyE = (ly / norm);
        const dTube = Math.hypot(lx - cxE, ly - cyE);
        if (dTube > tube) continue;
        if (dTube > tube - 2.6) { setPx(x, y, BLACK); continue; }

        // Crisp glossy rounded torus shading (dark inner wall, bright specular upper curve)
        const vTube = (ly - cyE) / tube;
        let d = isFront ? 5.6 : 8.5;
        if (vTube < -0.25 && lx < 16) d = 0.0; // crisp white curved highlight ribbon
        else if (vTube > 0.35) d += 3.8;
        setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 66;
    for (let i = 0; i < standBuf.length; i++) {
      const v = standBuf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const drop = pulse(t, 5, 29, 44, 61);
    const bounce = 7 * pulse(t, 29, 32, 33, 37);
    const ry = 38 + Math.round(62 * drop * drop - bounce);
    const spin = t * Math.PI / 11;
    const s = 1 - 0.89 * drop;
    const rx = cx + Math.round(7 * Math.cos(spin) * s);
    const angle = 0.27 * Math.sin(spin) * s;

    drawRingHalf(rx, ry, angle, false);
    for (let i = 0; i < poleBuf.length; i++) {
      const v = poleBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    drawRingHalf(rx, ry, angle, true);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ringtoss_mono;
},
function(){
const tuba_mono = (() => {
  // チューバ　12fps・54コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function paintTube(buf, x0, y0, x1, y1, r, shadowBias) {
    const ax0 = Math.max(1, Math.floor(Math.min(x0, x1) - r - 2));
    const ax1 = Math.min(size - 2, Math.ceil(Math.max(x0, x1) + r + 2));
    const ay0 = Math.max(1, Math.floor(Math.min(y0, y1) - r - 2));
    const ay1 = Math.min(size - 2, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const dx = x1 - x0, dy = y1 - y0;
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy + 0.001)));
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.6) { buf[idx] = 2; continue; }
        // Polished brass specular ribbon
        const lit = ((x - cx) * (-0.5) + (y - cy) * (-0.85)) / r;
        const shade = lit > 0.35 ? 0.0 : (lit < -0.35 ? 8.8 + shadowBias : 3.2 + shadowBias);
        buf[idx] = bayer[y & 3][x & 3] < shade ? 2 : 1;
      }
    }
  }

  const base = new Uint8Array(size * size);

  // Back wide coiled brass bottom loop (U-bow)
  for (let y = 78; y <= 138; y++) {
    for (let x = 18; x <= 114; x++) {
      const d = Math.hypot((x - 66) / 46, (y - 96) / 36);
      if (d > 1.0 || d < 0.42 || y < 84) continue;
      const idx = y * size + x;
      if (d > 0.93 || d < 0.49) { base[idx] = 2; continue; }
      const lit = (y - 96) / 36;
      const brass = lit > 0.65 ? 8.2 : (d < 0.72 && x < 72 ? 0.0 : 3.4);
      base[idx] = bayer[y & 3][x & 3] < brass ? 2 : 1;
    }
  }

  // Left vertical fat brass stack + lower elbow rising into wide bell
  paintTube(base, 31, 68, 31, 108, 12.5, 0.2);
  paintTube(base, 98, 42, 98, 102, 13.5, 0.6);
  // Central inner valve coil loop
  paintTube(base, 54, 62, 54, 96, 8.2, 1.0);
  paintTube(base, 66, 62, 66, 98, 8.2, 0.8);
  paintTube(base, 78, 62, 78, 96, 8.2, 1.2);
  // Upper connecting bridge bow & leadpipe + mouthpiece
  paintTube(base, 32, 68, 72, 62, 7.2, 0.0);
  paintTube(base, 44, 48, 88, 46, 5.2, 0.0);
  paintTube(base, 42, 34, 42, 48, 4.8, 0.5);
  // Flared mouthpiece cup on upper-left
  for (let y = 26; y <= 40; y++) {
    for (let x = 32; x <= 52; x++) {
      const d = Math.hypot((x - 42) / 9.2, (y - 32) / 5.5);
      if (d <= 1.0) base[y * size + x] = d > 0.65 ? 2 : (y < 32 ? 1 : (bayer[y & 3][x & 3] < 7 ? 2 : 1));
    }
  }

  // Giant flared morning-glory bell opening toward upper-right!
  for (let y = 14; y <= 76; y++) {
    for (let x = 76; x <= 142; x++) {
      // Smooth flared horn cone tapering from neck (98, 62) up to elliptical opening (114, 34)
      const v = (72 - y) / 56;
      const centerX = 96 + Math.pow(Math.max(0, v), 1.4) * 18;
      const hw = 13 + Math.pow(Math.max(0, v), 2.2) * 23;
      const idx = y * size + x;
      if (v >= 0 && v <= 0.72 && Math.abs(x - centerX) <= hw) {
        const edge = hw - Math.abs(x - centerX);
        if (edge < 2.8) { base[idx] = 2; continue; }
        const u = (x - (centerX - hw)) / (hw * 2);
        base[idx] = bayer[y & 3][x & 3] < (u < 0.34 ? 0.0 : (u > 0.68 ? 8.5 : 3.2)) ? 2 : 1;
      }
      // Tilted dark hollow bell mouth ellipse
      const dx = (x - 114) * 0.90 + (y - 34) * 0.43;
      const dy = -(x - 114) * 0.43 + (y - 34) * 0.90;
      const dm = Math.hypot(dx / 25, dy / 14);
      if (dm <= 1.0) {
        if (dm > 0.86) base[idx] = 2;
        else if (dm > 0.74) base[idx] = 1; // crisp bright rolled brass rim highlight
        else base[idx] = bayer[y & 3][x & 3] < (13.2 - dm * 4.5) ? 2 : 1; // deep dark interior bell funnel
      }
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawValve(vx, press) {
    const vy = 56 + press;
    for (let y = vy - 10; y <= vy + 12; y++) {
      for (let x = vx - 6; x <= vx + 6; x++) {
        const isCap = y < vy - 4;
        const hw = isCap ? 5.2 : 3.2;
        if (Math.abs(x - vx) > hw) continue;
        if (Math.abs(x - vx) > hw - 1.8 || y < vy - 9 || y > vy + 10) setPx(x, y, BLACK);
        else setPx(x, y, x < vx ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE));
      }
    }
  }

  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy - 1, BLACK); setPx(cx + i, cy + 1, BLACK);
      setPx(cx - 1, cy + i, BLACK); setPx(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { setPx(cx + i, cy, WHITE); setPx(cx, cy + i, WHITE); }
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let i = 0; i < 3; i++) {
      const k = (t + 54 - i * 13) % 54;
      const press = Math.round(6 * pulse(k, 5, 9, 14, 18));
      drawValve(54 + i * 12, press);
    }

    if (t > 24 && t < 45) {
      const a = (t - 24) * Math.PI / 20;
      const sx = 64 - Math.round(32 * Math.cos(a));
      const sy = 104 + Math.round(18 * Math.sin(a));
      sparkle(sx, sy, t % 5 === 0 ? 5 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tuba_mono;
},
function(){
const cello_mono = (() => {
  // チェロ　12fps・60コマ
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

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Smooth Stradivarius cello body SDF (union of rounded upper/lower bouts minus C-bout side circles)
  function sdCelloBody(px, py) {
    const cx = 78;
    const dx = Math.abs(px - cx);
    // Upper rounded bout ellipse (cy=66, rx=25, ry=18)
    const dUpper = (Math.hypot(dx / 25, (py - 66) / 18) - 1) * 18;
    // Lower wide rounded bout ellipse (cy=101, rx=34, ry=23)
    const dLower = (Math.hypot(dx / 34, (py - 101) / 23) - 1) * 23;
    // Middle waist bridge connecting upper & lower bouts smoothly
    const dBridge = sdRoundBox(px, py, cx, 82, 22, 17, 6);
    const dUnion = Math.min(dUpper, dLower, dBridge);
    // Carved concave C-bout notches left and right at y=81
    const dNotch = 11.5 - Math.hypot(dx - 30, py - 81);
    return Math.max(dUnion, dNotch);
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  for (let y = 11; y <= 145; y++) {
    for (let x = 32; x <= 124; x++) {
      const idx = y * size + x;
      let col = 0;

      // Silver endpin rod at bottom (y=121..143)
      if (y >= 121 && y <= 143 && Math.abs(x - cx) <= 4.5) {
        const dx = Math.abs(x - cx);
        if (y > 136) col = dx > 3.2 || y > 141 ? 2 : (x < cx ? 1 : 2);
        else if (dx <= 2.8) col = dx > 1.4 ? 2 : 1;
      }

      // Smooth luthier cello body
      const dBody = sdCelloBody(x, y);
      if (dBody <= 0) {
        if (dBody > -2.7) col = 2;
        else if (dBody > -5.1 && dBody < -3.9) col = 2; // subtle purfling rim line
        else {
          const w = (x - cx) / 34;
          const grain = Math.sin(x * 1.15) > 0.72 ? 2.2 : 0;
          let d = (w < -0.1 ? 1.8 : 4.8 + w * 4.2) + grain;
          // Glossy curved upper-left bout highlights
          if (w > -0.62 && w < -0.26 && ((y > 53 && y < 71) || (y > 89 && y < 108))) d = 0.0;
          // Crisp iconic twin f-holes inside lower bout flanking the bridge
          const sideSign = x < cx ? -1 : 1;
          const fx = cx + sideSign * 17;
          const fCurveX = fx - sideSign * Math.sin((y - 96) * 0.24) * 3.0;
          const inF = y >= 86 && y <= 106 && Math.abs(x - fCurveX) < 1.8;
          const fHoleEye = Math.hypot(x - (fx - sideSign * 2.2), y - 87) < 2.5 || Math.hypot(x - (fx + sideSign * 2.2), y - 105) < 2.5;
          if (inF || fHoleEye) col = 2;
          else col = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }

      // Pegbox, curled wooden scroll, and 4 side tuning pegs (y=12..34)
      if (y >= 12 && y <= 34) {
        const dScr = Math.hypot(x - cx, y - 17.5);
        if (dScr <= 7.2) col = dScr > 4.6 ? 2 : (x < cx ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
        const dBox = sdRoundBox(x, y, cx, 28, 5.2, 6.2, 1.5);
        if (dBox <= 0) col = 2;
        for (const [py, side] of [[24, -1], [29, -1], [24, 1], [29, 1]]) {
          if (Math.hypot((x - (cx + side * 9.5)) / 4.2, (y - py) / 2.2) <= 1.0) col = 2;
        }
      }

      // Ebony fingerboard rising up neck onto body
      if (y >= 32 && y <= 84) {
        const u = (y - 32) / 52;
        const hw = 4.2 + u * 3.6;
        if (Math.abs(x - cx) <= hw) {
          col = (Math.abs(x - cx) > hw - 1.5 || y < 34) ? 2 : (bayer[y & 3][x & 3] < 12.8 ? 2 : 1);
        }
      }

      // Pale wooden bridge bar centered between f-holes
      if (y >= 92 && y <= 97 && Math.abs(x - cx) <= 10.5) {
        col = (y === 92 || y === 97 || Math.abs(x - cx) > 9.2) ? 2 : 1;
      }

      // Tapered ebony tailpiece below bridge
      if (y >= 103 && y <= 123) {
        const u = (y - 103) / 20;
        const hw = 7.4 - u * 4.2;
        if (Math.abs(x - cx) <= hw) col = 2;
      }

      base[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let i = 0; i < 4; i++) {
      const sx = cx - 4.5 + i * 3;
      const k = (t + 60 - 15 * i) % 60;
      const vib = k < 11 ? (1 - k / 11) * Math.sin(k * 2.56) : 0;
      for (let y = 35; y <= 103; y++) {
        const u = (y - 35) / 68;
        const shift = Math.round(2.3 * vib * Math.sin(u * Math.PI));
        setPx(Math.round(sx) + shift, y, WHITE);
      }
      if (k >= 1 && k < 8) {
        const side = i % 2 ? 1 : -1;
        setPx(cx + side * 26, 84 + k * 2, BLACK);
        setPx(cx + side * 27, 84 + k * 2, BLACK);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cello_mono;
},
function(){
const melodica_mono = (() => {
  // 鍵盤ハーモニカ　12fps・54コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let col = 0;

      // Short cylindrical white mouthpiece protruding left (x=14..42, y=70..86)
      const dMouth = sdRoundBox(x, y, 29, 78, 15, 8.2, 4.5);
      if (dMouth <= 0) {
        if (dMouth > -2.5) col = 2;
        else col = y < 77 ? 1 : (bayer[y & 3][x & 3] < (y > 81 ? 7.2 : 2.2) ? 2 : 1);
      }

      // Sleek light-blue melodica body housing (x=38..140, y=50..106)
      const dBody = sdRoundBox(x, y, 89, 78, 51, 28, 7.5);
      if (dBody <= 0) {
        if (dBody > -2.8) col = 2;
        else if (y < 59) {
          // Top gleaming bevel strip
          col = y > 57 ? 2 : (bayer[y & 3][x & 3] < (x > 118 ? 2.5 : 0.0) ? 2 : 1);
        } else if (y > 96) {
          // Bottom rounded shaded belly rim
          col = bayer[y & 3][x & 3] < (y < 98 ? 11.5 : 6.8) ? 2 : 1;
        } else {
          // Recessed dark keyboard bed + blue side bezels
          const dBed = sdRoundBox(x, y, 91, 78, 43, 18.5, 2.0);
          if (dBed <= 0) col = 2;
          else col = bayer[y & 3][x & 3] < (x > 125 ? 6.5 : 3.2) ? 2 : 1;
        }
      }

      base[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawKey(x0, y0, w, h, isBlack, pressed) {
    const dy = pressed ? 3 : 0;
    for (let y = y0 + dy; y < y0 + h + dy; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || x === x0 + w - 1 || y === y0 + dy || y === y0 + h + dy - 1;
        if (edge) { setPx(x, y, BLACK); continue; }
        if (isBlack) {
          setPx(x, y, y < y0 + dy + h - 4 && x < x0 + w - 2 ? (bayer[y & 3][x & 3] < 11.5 ? BLACK : WHITE) : BLACK);
        } else {
          setPx(x, y, y > y0 + h + dy - 4 ? (bayer[y & 3][x & 3] < 5.5 ? BLACK : WHITE) : WHITE);
        }
      }
    }
    if (pressed && !isBlack) {
      // Dark shadow lip revealing key dipped below rim
      for (let x = x0 + 1; x < x0 + w - 1; x++) {
        setPx(x, y0, BLACK); setPx(x, y0 + 1, BLACK); setPx(x, y0 + 2, BLACK);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const melody = [0, 2, 5, 4, 6, 8];
    const step = melody[Math.floor(t / 9)];
    const hit = pulse(t % 9, 0, 2, 5, 8) > 0.35;

    // 9 white keys
    for (let i = 0; i < 9; i++) {
      const pressed = hit && i === step && step !== 5;
      drawKey(50 + i * 9, 61, 8, 33, false, pressed);
    }
    // 6 raised sharp black keys (pattern matching 16bit: 0,1,3,4,5,7)
    for (const i of [0, 1, 3, 4, 5, 7]) {
      const pressed = hit && step === 5 && i === 4;
      drawKey(55 + i * 9, 60, 6, 20, true, pressed);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return melodica_mono;
}
]);
