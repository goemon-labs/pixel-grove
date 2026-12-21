window.pixelBatch("1951-mono",[
function(){
const junglegym_mono = (() => {
  // ジャングルジム　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 3 columns x 2 tiers in front + 1 upper back tier, matching ref-s2 junglegym_16bit
  // Grid nodes:
  // Front columns x: [22, 65, 108]
  // Back shift: (+28, -26) -> Back columns x: [50, 93, 136]
  const F_X = [22, 65, 108];
  const B_DX = 26, B_DY = -23;
  const Y_TOP_F = 53;
  const Y_MID_F = 94;
  const Y_BOT_F = 133;

  function drawPipe(buf, ax, ay, bx, by, radius, shadeType) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const len = Math.sqrt(lenSq);
    const nx = -dy / len, ny = dx / len;
    const outR = radius + 2.4;
    const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - outR - 1));
    const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, bx) + outR + 1));
    const y0 = Math.max(4, Math.floor(Math.min(ay, by) - outR - 1));
    const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, by) + outR + 1));
    const outR2 = outR * outR;
    const r2 = radius * radius;

    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x - ax, py = y - ay;
        const u = clamp((px * dx + py * dy) / lenSq, 0, 1);
        const cx = ax + dx * u, cy = ay + dy * u;
        const ex = x - cx, ey = y - cy;
        const d2 = ex * ex + ey * ey;
        if (d2 > outR2) continue;
        if (d2 > r2) {
          buf[row + x] = 2; // crisp black ink outline
        } else {
          // Signed position across cylinder diameter (-1 bottom/right shadow, +1 top/left lit)
          const perp = (ex * nx + ey * ny) / radius;
          const lit = (Math.abs(ny) > Math.abs(nx)) ? (ny < 0 ? perp : -perp) : (nx < 0 ? perp : -perp);
          // Distinct 1-bit patterns per pipe color (yellow/light, red/mid, blue/dark, green/hatched)
          let density = 5.0;
          if (shadeType === "Y") {
            // Yellow: bright airy sunlit pipe with crisp upper specular band
            density = lit > 0.02 ? 0.0 : lit > -0.45 ? 1.8 : 4.8;
          } else if (shadeType === "R") {
            // Red: classic mid woodcut shade with bright top specular strip
            density = lit > 0.28 ? 0.0 : lit > -0.05 ? 4.4 : 9.4;
          } else if (shadeType === "B") {
            // Blue: rich darker steel pipe with crisp double highlight
            density = lit > 0.36 ? 0.0 : lit > 0.05 ? 6.8 : 11.4;
          } else {
            // Green: distinct diagonal woodcut hatch mid-tone
            const stripe = ((x + y) & 3) === 0 ? 3.2 : 0;
            density = lit > 0.28 ? 0.2 : (lit > -0.15 ? 4.4 : 8.2) + stripe;
          }
          buf[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
  }

  function drawJoint(buf, cx, cy, r) {
    const outR = r + 2.4;
    const x0 = Math.max(4, Math.floor(cx - outR - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + outR + 1));
    const y0 = Math.max(4, Math.floor(cy - outR - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + outR + 1));
    const r2 = r * r, outR2 = outR * outR;
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > outR2) continue;
        if (d2 > r2) {
          buf[row + x] = 2;
        } else {
          const nx = dx / r, ny = dy / r;
          let density = 4.2 + (ny + 0.35) * 6.5 + nx * 2.5;
          if ((nx + 0.32) * (nx + 0.32) + (ny + 0.32) * (ny + 0.32) < 0.16) density = 0.0;
          else if (ny > 0.45) density += 3.0;
          buf[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
  }

  // Pre-bake static rear + lower lattice frame into Uint8Array
  const baseBuf = new Uint8Array(size * size);
  const pr = 3.8; // clean tubular steel half-width

  // 1) Far back upper vertical red struts (behind everything)
  for (let i = 0; i < 3; i++) {
    drawPipe(baseBuf, F_X[i] + B_DX, Y_TOP_F + B_DY, F_X[i] + B_DX, Y_MID_F + B_DY, pr - 0.3, "R");
  }
  // 2) Far back lower green legs standing behind front legs
  for (let i = 0; i < 3; i++) {
    drawPipe(baseBuf, F_X[i] + B_DX, Y_MID_F + B_DY, F_X[i] + B_DX, Y_BOT_F + B_DY, pr - 0.3, "G");
  }
  // 3) Back mid horizontal blue bars
  drawPipe(baseBuf, F_X[0] + B_DX, Y_MID_F + B_DY, F_X[1] + B_DX, Y_MID_F + B_DY, pr - 0.3, "B");
  drawPipe(baseBuf, F_X[1] + B_DX, Y_MID_F + B_DY, F_X[2] + B_DX, Y_MID_F + B_DY, pr - 0.3, "B");

  // 4) Depth mid yellow bars connecting back mid nodes to front mid nodes
  for (let i = 0; i < 3; i++) {
    drawPipe(baseBuf, F_X[i], Y_MID_F, F_X[i] + B_DX, Y_MID_F + B_DY, pr, "Y");
    drawJoint(baseBuf, F_X[i] + B_DX, Y_MID_F + B_DY, 5.2);
  }
  // 5) Back top horizontal yellow bars
  drawPipe(baseBuf, F_X[0] + B_DX, Y_TOP_F + B_DY, F_X[1] + B_DX, Y_TOP_F + B_DY, pr - 0.2, "Y");
  drawPipe(baseBuf, F_X[1] + B_DX, Y_TOP_F + B_DY, F_X[2] + B_DX, Y_TOP_F + B_DY, pr - 0.2, "Y");
  for (let i = 0; i < 3; i++) {
    drawJoint(baseBuf, F_X[i] + B_DX, Y_TOP_F + B_DY, 5.4);
  }

  // 6) Front lower vertical red legs (mid node down to foot)
  for (let i = 0; i < 3; i++) {
    drawPipe(baseBuf, F_X[i], Y_MID_F, F_X[i], Y_BOT_F, pr + 0.2, "R");
  }
  // 7) Front mid horizontal yellow bars
  drawPipe(baseBuf, F_X[0], Y_MID_F, F_X[1], Y_MID_F, pr + 0.2, "Y");
  drawPipe(baseBuf, F_X[1], Y_MID_F, F_X[2], Y_MID_F, pr + 0.2, "Y");
  // Static front mid-row joint spheres
  for (let i = 0; i < 3; i++) {
    drawJoint(baseBuf, F_X[i], Y_MID_F, 6.2);
  }
  const base32 = new Uint32Array(size * size);
  for (let i = 0; i < baseBuf.length; i++) {
    const v = baseBuf[i];
    if (v) base32[i] = v === 2 ? BLACK : WHITE;
  }

  // Helper to plot crisp pixel + sparkle star over light/dark joints
  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  function sparkle(cx, cy, r) {
    // Crisp 1-bit diamond gleam with black halo so it pops vividly on top of metal joints
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(ix + i, iy - 1, BLACK);
      plot(ix + i, iy + 1, BLACK);
      plot(ix - 1, iy + i, BLACK);
      plot(ix + 1, iy + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(ix + i, iy + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(ix + i, iy, WHITE);
      plot(ix, iy + i, WHITE);
    }
    plot(ix - 1, iy - 1, WHITE);
    plot(ix + 1, iy + 1, WHITE);
    plot(ix - 1, iy + 1, WHITE);
    plot(ix + 1, iy - 1, WHITE);
  }

  function drawPipeLive(ax, ay, bx, by, radius, shadeType) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const len = Math.sqrt(lenSq);
    const nx = -dy / len, ny = dx / len;
    const outR = radius + 2.4;
    const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - outR - 1));
    const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, bx) + outR + 1));
    const y0 = Math.max(4, Math.floor(Math.min(ay, by) - outR - 1));
    const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, by) + outR + 1));
    const outR2 = outR * outR, r2 = radius * radius;
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const px = x - ax, py = y - ay;
        const u = clamp((px * dx + py * dy) / lenSq, 0, 1);
        const ex = x - (ax + dx * u), ey = y - (ay + dy * u);
        const d2 = ex * ex + ey * ey;
        if (d2 > outR2) continue;
        if (d2 > r2) {
          data[row + x] = BLACK;
        } else {
          const perp = (ex * nx + ey * ny) / radius;
          const lit = (Math.abs(ny) > Math.abs(nx)) ? (ny < 0 ? perp : -perp) : (nx < 0 ? perp : -perp);
          let density = 5.0;
          if (shadeType === "Y") {
            density = lit > 0.02 ? 0.0 : lit > -0.45 ? 1.8 : 4.8;
          } else if (shadeType === "R") {
            density = lit > 0.28 ? 0.0 : lit > -0.05 ? 4.4 : 9.4;
          } else if (shadeType === "B") {
            density = lit > 0.36 ? 0.0 : lit > 0.05 ? 6.8 : 11.4;
          } else {
            const stripe = ((x + y) & 3) === 0 ? 3.2 : 0;
            density = lit > 0.28 ? 0.2 : (lit > -0.15 ? 4.4 : 8.2) + stripe;
          }
          data[row + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
        }
      }
    }
  }

  function drawJointLive(cx, cy, r) {
    const outR = r + 2.4;
    const x0 = Math.max(4, Math.floor(cx - outR - 1));
    const x1 = Math.min(size - 5, Math.ceil(cx + outR + 1));
    const y0 = Math.max(4, Math.floor(cy - outR - 1));
    const y1 = Math.min(size - 5, Math.ceil(cy + outR + 1));
    const r2 = r * r, outR2 = outR * outR;
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > outR2) continue;
        if (d2 > r2) {
          data[row + x] = BLACK;
        } else {
          const nx = dx / r, ny = dy / r;
          let density = 4.2 + (ny + 0.35) * 6.5 + nx * 2.5;
          if ((nx + 0.32) * (nx + 0.32) + (ny + 0.32) * (ny + 0.32) < 0.16) density = 0.0;
          else if (ny > 0.45) density += 3.0;
          data[row + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const flex = 4.2 * pulse(t, 2, 12, 15, 28);

    data.set(base32);

    // Flexed upper front vertical blue bars + green depth struts + red top front horizontal bars
    // Center joint dips slightly more than outer columns for natural steel flex
    const topY0 = Y_TOP_F + flex * 0.45;
    const topY1 = Y_TOP_F + flex * 1.15;
    const topY2 = Y_TOP_F + flex * 0.45;
    const topYs = [topY0, topY1, topY2];

    // Depth top green pipes connecting flexed front top nodes to static back top nodes
    for (let i = 0; i < 3; i++) {
      drawPipeLive(F_X[i], topYs[i], F_X[i] + B_DX, Y_TOP_F + B_DY, pr, "G");
    }
    // Front upper vertical blue pipes connecting mid nodes up to flexed top nodes
    for (let i = 0; i < 3; i++) {
      drawPipeLive(F_X[i], topYs[i], F_X[i], Y_MID_F, pr + 0.2, "B");
    }
    // Front top horizontal red pipes (slight gentle curve)
    drawPipeLive(F_X[0], topY0, F_X[1], topY1, pr + 0.3, "R");
    drawPipeLive(F_X[1], topY1, F_X[2], topY2, pr + 0.3, "R");

    // Re-stamp front mid-row joint spheres on top of vertical blue pipes cleanly
    for (let i = 0; i < 3; i++) {
      drawJointLive(F_X[i], Y_MID_F, 6.2);
    }
    // Front top-row joint spheres
    for (let i = 0; i < 3; i++) {
      drawJointLive(F_X[i], topYs[i], 6.4);
    }

    // Sequential sparkle flashes on the 3 top-front joints (staggered like 16bit!)
    for (let i = 0; i < 3; i++) {
      const flash = pulse(t, 3 + i * 9, 7 + i * 9, 10 + i * 9, 15 + i * 9);
      if (flash > 0.25) {
        sparkle(F_X[i] - 1, topYs[i] - 1, Math.round(flash * 7 + 1));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return junglegym_mono;
},
function(){
const horizontalbar_mono = (() => {
  // 鉄棒　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    const ox = Math.max(dx, 0), oy = Math.max(dy, 0);
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Pre-bake left & right sturdy red posts with ball caps & blue clamp collars
  const staticBuf = new Uint8Array(size * size);
  const postXs = [31, 125];
  const capY = 39;
  const clampY = 61;

  for (let pi = 0; pi < 2; pi++) {
    const px = postXs[pi];

    // 1) Thick vertical cylindrical red post (y: 66..134)
    for (let y = 62; y <= 136; y++) {
      for (let x = px - 12; x <= px + 12; x++) {
        const sd = sdRoundRect(x, y, px, 99, 8.8, 35.5, 4.2);
        if (sd > 0) continue;
        if (sd > -2.8) {
          staticBuf[y * size + x] = 2;
          continue;
        }
        const u = (x - px) / 8.8; // -1 left, +1 right
        let density = 5.8 + Math.max(0, u) * 4.4;
        if (u > -0.66 && u < -0.06 && y < 126) density = 0.0; // crisp sunlit cylinder streak
        else if (u >= -0.06 && u < 0.20) density = 3.8;
        else if (u < -0.66) density = 9.2;
        // Shadow right beneath blue collar
        if (y < 76) density = Math.max(density, 11.4);
        // Slightly darkened base ring
        if (y > 124) density += (y - 124) * 0.5;
        staticBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2) Glossy round red ball finial cap (cx=px, cy=39, r=14.5)
    const r = 14.5;
    for (let y = Math.floor(capY - r - 1); y <= Math.ceil(capY + r + 1); y++) {
      for (let x = Math.floor(px - r - 1); x <= Math.ceil(px + r + 1); x++) {
        const dx = x - px, dy = y - capY;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        if (d2 > (r - 2.8) * (r - 2.8)) {
          staticBuf[y * size + x] = 2;
          continue;
        }
        const nx = dx / r, ny = dy / r;
        let density = 5.4 + ny * 3.8 + nx * 3.2;
        // Bold glossy upper-left specular highlight oval
        const hx = (nx + 0.34) / 0.35, hy = (ny + 0.34) / 0.28;
        if (hx * hx + hy * hy < 1.0) density = 0.0;
        else if (nx > 0.28 || ny > 0.45) density += 3.2;
        // Underside rim shadow where cap sits on collar
        if (ny > 0.68) density = 12.8;
        staticBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 3) Blue steel mounting clamp collar wrapping post where horizontal bar attaches
    for (let y = 48; y <= 75; y++) {
      for (let x = px - 14; x <= px + 14; x++) {
        const sd = sdRoundRect(x, y, px, clampY, 11.4, 11.2, 4.5);
        if (sd > 0) continue;
        if (sd > -2.6) {
          staticBuf[y * size + x] = 2;
          continue;
        }
        const u = (x - px) / 11.4;
        const v = (y - clampY) / 11.2;
        let density = 9.4 + Math.max(0, u) * 3.8 + Math.max(0, v) * 2.5;
        // Distinct double horizontal machined groove + bright specular bar
        if (u > -0.68 && u < -0.10 && v > -0.65 && v < 0.25) density = 0.5;
        else if (v < -0.52) density = 3.5;
        // Side mounting bolt rivet on outer flank
        const boltX = pi === 0 ? px - 5.5 : px + 5.5;
        const bdx = x - boltX, bdy = y - clampY;
        if (bdx * bdx + bdy * bdy <= 8) density = bdy < 0 ? 1.0 : 14.0;
        if (Math.abs(v) > 0.72) density = 13.5;
        staticBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const static32 = new Uint32Array(size * size);
  for (let i = 0; i < staticBuf.length; i++) {
    const v = staticBuf[i];
    if (v) static32[i] = v === 2 ? BLACK : WHITE;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const load = 8.2 * pulse(t, 1, 14, 16, 24) - 3.0 * pulse(t, 24, 27, 28, 34);
    const barYBase = 61;
    const xStart = 35, xEnd = 121;
    const halfSpan = (xEnd - xStart) * 0.5; // 43
    const midX = 78;
    const sweepX = 24 + t * 2.6;

    data.set(static32);

    // Draw horizontal silver steel bar bowing parabolically downward with moving specular gleam
    const halfThick = 5.4;
    const outThick = 8.2;
    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - midX) / halfSpan; // -1..1
      const dip = load * (1 - u * u);
      const cy = barYBase + dip;
      const y0 = Math.floor(cy - outThick - 1);
      const y1 = Math.ceil(cy + outThick + 1);
      const inHighlight = Math.abs(x - sweepX) < 10;
      const tightHighlight = Math.abs(x - sweepX) < 4.5;

      for (let y = y0; y <= y1; y++) {
        const dy = y - cy;
        const ady = Math.abs(dy);
        if (ady > outThick) continue;
        if (ady > halfThick) {
          data[y * size + x] = BLACK;
        } else {
          // Sleek round metallic bar cylinder shading
          let density = 4.0;
          if (dy < -1.0 && dy > -4.6) {
            density = 0.0; // crisp continuous white top reflection strip
          } else if (dy <= -4.6) {
            density = 6.5;
          } else if (dy < 1.2) {
            density = tightHighlight ? 0.0 : inHighlight ? 1.8 : 4.2;
          } else if (dy < 3.4) {
            density = 7.4;
          } else {
            density = 12.2;
          }
          // Subtle shadow tuck right where bar meets left/right blue clamp collars
          if (x < xStart + 5 || x > xEnd - 5) density = Math.max(density, 10.5);
          data[y * size + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
        }
      }

      // Crisp specular glint star riding across the top rim of the bar
      if (Math.abs(x - sweepX) < 1.0 && x > xStart + 6 && x < xEnd - 6) {
        const sy = Math.round(cy - 3);
        for (let k = -4; k <= 4; k++) {
          if (sy + k >= 0 && sy + k < size) {
            data[(sy + k) * size + x] = k === 0 ? WHITE : Math.abs(k) <= 2 ? WHITE : BLACK;
          }
          if (x + k >= xStart + 3 && x + k <= xEnd - 3) {
            if (Math.abs(k) <= 3) data[sy * size + (x + k)] = WHITE;
          }
        }
      }
    }

    // Re-stamp tiny dark socket collar rings where bar joins clamps so connection looks razor-sharp
    for (const [cx, side] of [[37, -1], [119, 1]]) {
      for (let y = 52; y <= 70; y++) {
        const dy = y - 61;
        if (Math.abs(dy) > 9.0) continue;
        data[y * size + cx] = BLACK;
        data[y * size + cx + side] = BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return horizontalbar_mono;
},
function(){
const sandbox_mono = (() => {
  // 砂場　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = new Uint8Array([
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Elevated trapezoid wooden sandbox matching ref-s2 sandbox_16bit
  // Outer back plank edge: y=33, x=36..120
  // Outer front plank top lip: y=98, x=15..141
  // Front vertical wood fascia: y=98..124, x=15..141
  // Inner sand pit trapezoid:
  //   top edge y=45, x=42..114
  //   bot edge y=95, x=28..128
  const Y_BACK_OUT = 33, Y_BACK_IN = 46, Y_WALL_BOT = 58;
  const Y_FRONT_TOP = 97, Y_FRONT_BOT = 123;

  function outerHalfW(y) {
    const v = clamp((y - Y_BACK_OUT) / (Y_FRONT_TOP - Y_BACK_OUT), 0, 1);
    return 42 + v * 21; // 42 at back (w=84), 63 at front (w=126: 15..141)
  }
  function innerHalfW(y) {
    const v = clamp((y - Y_BACK_IN) / (Y_FRONT_TOP - Y_BACK_IN), 0, 1);
    return 33 + v * 17; // 33 at back, 50 at front
  }

  // Pre-bake wooden plank frame + inner drop-wall + sand region mask
  const frameBuf = new Uint8Array(size * size);
  const sandMask = new Uint8Array(size * size); // 1 where sand interior lives

  for (let y = Y_BACK_OUT - 3; y <= Y_FRONT_BOT + 3; y++) {
    for (let x = 12; x <= 144; x++) {
      const dx = Math.abs(x - 78);

      // Front vertical timber fascia (y: 97..123)
      if (y >= Y_FRONT_TOP && y <= Y_FRONT_BOT) {
        const hw = 63;
        if (dx > hw + 2.6) continue;
        const onOut = dx > hw - 0.2 || y > Y_FRONT_BOT - 2.8 || y < Y_FRONT_TOP + 2.6;
        if (onOut) {
          frameBuf[y * size + x] = 2;
          continue;
        }
        // Corner plank butt-joint vertical seams near left/right ends
        const jointDist = Math.min(Math.abs(dx - 43.5), Math.abs(dx - 61));
        if (Math.abs(dx - 43.5) < 1.3) {
          frameBuf[y * size + x] = 2;
          continue;
        }
        // Rich warm wood plank grain (darker lower shadow + horizontal grain streaks)
        const v = (y - Y_FRONT_TOP) / (Y_FRONT_BOT - Y_FRONT_TOP);
        const grain = Math.sin(y * 1.15 + Math.sin(x * 0.08) * 1.8) * 1.6;
        let density = 7.8 + v * 4.8 + grain;
        // Sunlit top bevel lip of front fascia
        if (v < 0.22) density = 3.2;
        else if (v > 0.78) density = 12.6;
        // Crisp dark nail/bolt heads on each corner & center plank ends
        const nails = [[28, 108], [39, 108], [117, 108], [128, 108]];
        for (const [nx, ny] of nails) {
          if ((x - nx) * (x - nx) + (y - ny) * (y - ny) <= 4.5) density = 15.2;
        }
        frameBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
        continue;
      }

      // Upper trapezoid deck (wooden top planks + inner sand pit)
      if (y < Y_BACK_OUT - 2.6 || y > Y_FRONT_TOP) continue;
      const oHw = outerHalfW(y);
      if (dx > oHw + 2.6) continue;
      if (dx > oHw - 0.2 || y < Y_BACK_OUT + 2.8) {
        frameBuf[y * size + x] = 2;
        continue;
      }

      const iHw = innerHalfW(y);
      if (y >= Y_BACK_IN && dx <= iHw) {
        // Inside pit opening!
        if (y < Y_BACK_IN + 2.2 || dx > iHw - 2.2) {
          frameBuf[y * size + x] = 2; // crisp inner rim shadow border
          continue;
        }
        // Visible shaded inner back wooden drop-wall (y: 48..58)
        if (y < Y_WALL_BOT) {
          const wv = (y - Y_BACK_IN) / (Y_WALL_BOT - Y_BACK_IN);
          let density = 11.2 - wv * 1.4;
          if (Math.abs(dx - 16) < 1.2) density = 15.0; // vertical plank seam
          frameBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
          continue;
        }
        // Inner side wall shadow taper right beside left/right sand walls
        const sideShadow = iHw - dx;
        if (sideShadow < 6.5) {
          sandMask[y * size + x] = 2; // slightly shaded sand margin
        } else {
          sandMask[y * size + x] = 1;
        }
        continue;
      }

      // Wooden top ledge planks surrounding the pit
      if (y < Y_BACK_IN) {
        // Back horizontal top plank
        const grain = Math.sin(y * 1.4 + x * 0.05) * 1.3;
        let density = 2.6 + grain;
        if (y < Y_BACK_OUT + 5) density = 0.8;
        if (Math.abs(dx - 28) < 1.3) density = 13.5; // back corner joint line
        frameBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
      } else {
        // Left & right receding perspective side rail planks
        const uSide = (dx - iHw) / Math.max(1, oHw - iHw); // 0 inner, 1 outer
        const grain = Math.sin(uSide * 18 + y * 0.06) * 1.3;
        let density = (x < 78 ? 2.4 : 4.4) + grain;
        if (uSide > 0.72) density += 2.2;
        frameBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
      }
    }
  }

  // Pre-bake 32-bit wooden frame + per-pixel sand grain LUT for fast rendering!
  const frame32 = new Uint32Array(size * size);
  for (let i = 0; i < frameBuf.length; i++) {
    const v = frameBuf[i];
    if (v) frame32[i] = v === 2 ? BLACK : WHITE;
  }
  const grainLUT = new Float32Array(size * size);
  for (let y = Y_WALL_BOT; y < Y_FRONT_TOP; y++) {
    for (let x = 26; x <= 130; x++) {
      const grain = hash2(x >> 1, y >> 1);
      grainLUT[y * size + x] = grain > 0.87 ? 2.6 : grain > 0.76 ? 1.0 : 0.0;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 50) + 50) % 50;
    const fall = pulse(t, 2, 20, 29, 47);

    data.set(frame32);

    const moundCx = 60 + 2.5 * fall;
    const moundCy = 76;
    const invMoundRx = 1 / (18 + 6 * fall);
    const invMoundRy = 1 / (11.5 - 3.5 * fall);
    const moundH = 1.0 - 0.56 * fall;

    const pitCx = 94;
    const pitCy = 79;
    const pitRx = 14.5 - 6.5 * fall;
    const invPitRx = pitRx > 2.5 ? 1 / pitRx : 0;
    const invPitRy = 1 / (9.0 - 4.5 * fall);
    const pitD = 1.0 - 0.78 * fall;

    for (let y = Y_WALL_BOT; y < Y_FRONT_TOP; y++) {
      const row = y * size;
      const bOff = (y & 3) << 2;
      const wallSh = y < Y_WALL_BOT + 6 ? (Y_WALL_BOT + 6 - y) * 1.15 : 0;
      const mdy = (y - moundCy) * invMoundRy;
      const mdy2 = mdy * mdy;
      const pdy = (y - pitCy) * invPitRy;
      const pdy2 = pdy * pdy;
      const checkMound = mdy2 < 1.25 && moundH > 0.08;
      const checkPit = invPitRx > 0 && pdy2 < 1.25 && pitD > 0.08;
      for (let x = 26; x <= 130; x++) {
        const sm = sandMask[row + x];
        if (!sm) continue;

        const gAdd = grainLUT[row + x];
        let density = 0.65 + gAdd + wallSh;
        if (sm === 2) density += x < 78 ? 3.8 : 2.2;

        if (checkMound) {
          const mdx = (x - moundCx) * invMoundRx;
          const md2 = mdx * mdx + mdy2;
          if (md2 < 1.25) {
            const mr = Math.sqrt(md2);
            if (mdx < -0.08 && mdy < 0.25 && mr < 0.88) {
              density = gAdd > 2.0 ? 1.8 : 0.0;
            } else if (mdx >= 0.08 && mr < 1.18) {
              const slope = clamp(1 - Math.abs(mr - 0.58) / 0.58, 0, 1);
              const sD = (2.5 + mdx * 6.5) * slope * moundH + 0.8;
              if (sD > density) density = sD;
            }
            if (mr > 0.88 && mr < 1.04 && mdy > 0.25) {
              const rD = 5.5 * moundH;
              if (rD > density) density = rD;
            }
          }
        }

        if (checkPit) {
          const pdx = (x - pitCx) * invPitRx;
          const pd2 = pdx * pdx + pdy2;
          if (pd2 < 1.25) {
            const pr = Math.sqrt(pd2);
            if (pd2 < 0.95) {
              const wall = clamp(0.45 - pdx * 0.55 - pdy * 0.65, 0, 1);
              const pD = (3.2 + wall * 9.5) * pitD;
              if (pD > density) density = pD;
            } else if (pdx > 0.1 || pdy > 0.25) {
              density = 0.0;
            } else if (pr > 0.92 && pr < 1.08 && pdy < 0.2) {
              const lD = 7.5 * pitD;
              if (lD > density) density = lD;
            }
          }
        }

        data[row + x] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
      }
    }

    // Sliding / cascading sand grain specks rolling from mound right down into hollow!
    for (let i = 0; i < 6; i++) {
      const shift = ((t - 3 * i) % 50 + 50) % 50 / 16;
      if (shift >= 0 && shift < 1) {
        const gx = Math.round(64 + 28 * shift + (i % 3) * 2);
        const gy = Math.round(68 + 11 * shift * shift + (i % 2) * 3);
        if (gx >= 32 && gx < 126 && gy >= Y_WALL_BOT && gy < Y_FRONT_TOP) {
          data[gy * size + gx] = BLACK;
          data[gy * size + gx + 1] = WHITE;
          if (i % 2 === 0 && gy + 1 < Y_FRONT_TOP) data[(gy + 1) * size + gx] = BLACK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sandbox_mono;
},
function(){
const streetbin_mono = (() => {
  // 公共ごみ箱　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = new Uint8Array([
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ]);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    const ox = Math.max(dx, 0), oy = Math.max(dy, 0);
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Static green domed street bin shell (no symbols/text!)
  const shellBuf = new Uint8Array(size * size);

  // Lower fluted green body: x 34..122, y 73..136
  for (let y = 70; y <= 138; y++) {
    for (let x = 32; x <= 124; x++) {
      const sd = sdRoundRect(x, y, 78, 104, 44, 32.5, 13.5);
      if (sd > 0) continue;
      if (sd > -3.0) {
        shellBuf[y * size + x] = 2;
        continue;
      }
      const u = (x - 78) / 44; // -1 left, +1 right
      const v = clamp((y - 74) / 60, 0, 1);
      // Balanced green painted metal woodcut tone
      let density = 6.8 + Math.max(0, u) * 3.8 + Math.max(0, v - 0.65) * 9.0;
      if (u < -0.35 && u > -0.78 && v < 0.85) density = 2.6;
      else if (u < -0.78) density = 9.5;
      if (y < 82) density = Math.max(density, 12.2); // shadow cast by upper bezel

      // 5 bold vertical embossed ribs molded down the lower front panel
      if (y >= 88 && y <= 124 && Math.abs(x - 78) <= 32) {
        const ribOffsets = [-26, -13, 0, 13, 26];
        for (const rx of ribOffsets) {
          const dx = x - (78 + rx);
          if (Math.abs(dx) <= 4.2 && y >= 89 && y <= 122) {
            if (dx >= -4.2 && dx < -1.8) density = 1.2; // crisp lit left bevel of rib
            else if (dx >= -1.8 && dx <= 1.2) density = 5.4;
            else if (dx > 1.2 && dx <= 3.0) density = 12.8; // dark shaded right groove
            else density = 10.2;
            // Rounded top & bottom ends of rib
            if (y < 92) density = dx < 0 ? 1.0 : 12.0;
            else if (y > 119) density = 12.8;
          }
        }
      }
      shellBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
    }
  }

  // Molded horizontal shoulder rim band separating upper hood from lower body
  for (let y = 69; y <= 82; y++) {
    for (let x = 28; x <= 128; x++) {
      const sd = sdRoundRect(x, y, 78, 75.5, 48, 5.8, 3.6);
      if (sd > 0) continue;
      if (sd > -2.6) {
        shellBuf[y * size + x] = 2;
        continue;
      }
      const u = (x - 78) / 48;
      let density = y < 74 ? 1.2 : y < 77 ? 5.8 : 11.4;
      if (u > 0.35) density += 3.0;
      shellBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
    }
  }

  // Upper domed green hood: x 27..129, y 20..73 (smooth continuous rounded dome!)
  for (let y = 18; y <= 75; y++) {
    for (let x = 25; x <= 131; x++) {
      const v = clamp((y - 20) / 53, 0, 1);
      const tTop = clamp((0.40 - v) / 0.40, 0, 1);
      const crownHW = v < 0.40
        ? 49.5 * Math.pow(Math.max(0, 1 - tTop * tTop * 0.72), 0.55)
        : 49.5;
      const dx = Math.abs(x - 78);
      if (dx > crownHW || y < 20 || y > 72) continue;

      const edge = Math.min(crownHW - dx, y - 20);
      if (edge < 3.0) {
        shellBuf[y * size + x] = 2;
        continue;
      }

      // Check dark recessed horizontal deposit mouth opening (x: 38..118, y: 42..68)
      const slotSd = sdRoundRect(x, y, 78, 55, 39.5, 13.0, 4.2);
      if (slotSd < 0) {
        if (slotSd > -2.6) {
          shellBuf[y * size + x] = 2;
        } else {
          // Deep pitch-black throat cavity so silver push-flap gleams cleanly against it!
          shellBuf[y * size + x] = (y > 62 && bayer[((y & 3) << 2) | (x & 3)] < 13.5) ? 1 : 2;
          if (y < 64) shellBuf[y * size + x] = 2;
        }
        continue;
      }

      const u = (x - 78) / Math.max(1, crownHW);
      let density = 6.2 + Math.max(0, u) * 4.2;
      // Bold curved white specular highlight band across top dome (matching 16bit yellow-white gleam)
      if (y >= 26 && y <= 37 && x >= 44 && x <= 90) {
        if (y >= 28 && y <= 34 && x >= 48 && x <= 78) density = 0.0;
        else density = 1.8;
      } else if (u < -0.52 && y > 35) {
        density = 2.8;
      } else if (u > 0.58) {
        density = 11.2;
      }
      // Subtle molded bezel ridge right around slot opening
      if (slotSd < 3.5) density = y < 42 ? 12.2 : y > 67 ? 1.5 : 10.5;
      shellBuf[y * size + x] = bayer[((y & 3) << 2) | (x & 3)] < density ? 2 : 1;
    }
  }

  // Pre-baked side axle pin pixels onto static overlay (drawn after flap!)
  const pins = [];
  for (const [px, side] of [[37, -1], [119, 1]]) {
    for (let y = 44; y <= 55; y++) {
      for (let x = px - 5; x <= px + 5; x++) {
        const dx = x - px, dy = y - 49.5;
        if (dx * dx + dy * dy <= 24) {
          const col = dx * dx + dy * dy > 10.5 ? BLACK : (dy < -0.5 ? WHITE : (bayer[((y & 3) << 2) | (x & 3)] < 7 ? BLACK : WHITE));
          pins.push(y * size + x, col);
        }
      }
    }
    for (let y = 47; y <= 52; y++) {
      for (let i = 0; i < 6; i++) {
        const x = px - side * i;
        const col = (y === 47 || y === 52) ? BLACK : (y <= 49 ? WHITE : BLACK);
        pins.push(y * size + x, col);
      }
    }
  }
  const pinIdx = new Int32Array(pins.length / 2);
  const pinCol = new Uint32Array(pins.length / 2);
  for (let i = 0; i < pinIdx.length; i++) {
    pinIdx[i] = pins[i * 2];
    pinCol[i] = pins[i * 2 + 1];
  }
  function drawAxlePins() {
    for (let i = 0; i < pinIdx.length; i++) data[pinIdx[i]] = pinCol[i];
  }

  const shell32 = new Uint32Array(size * size);
  for (let i = 0; i < shellBuf.length; i++) {
    const v = shellBuf[i];
    if (v) shell32[i] = v === 2 ? BLACK : WHITE;
  }

  const flapCache = new Map();
  function drawFlap(key, flapH, flapHW, push) {
    let f = flapCache.get(key);
    if (!f) {
      const hingeY = 44;
      const cy = hingeY + flapH * 0.5;
      const hh = flapH * 0.5;
      const y0 = Math.floor(hingeY - 2), y1 = Math.ceil(hingeY + flapH + 2);
      const x0 = Math.floor(78 - flapHW - 2), x1 = Math.ceil(78 + flapHW + 2);
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      const buf = new Uint32Array(w * h);
      const invH = 1 / Math.max(1, flapH);
      const invHW = 1 / flapHW;
      for (let y = y0; y <= y1; y++) {
        const lRow = (y - y0) * w;
        const bOff = (y & 3) << 2;
        const v = (y - hingeY) * invH;
        for (let x = x0; x <= x1; x++) {
          const sd = sdRoundRect(x, y, 78, cy, flapHW, hh, 3.0);
          if (sd > 0) continue;
          if (sd > -2.3) {
            buf[lRow + (x - x0)] = BLACK;
          } else {
            const u = (x - 78) * invHW;
            let density = 3.8 + v * 5.2 + (u > 0 ? u * 2.2 : 0);
            const sheenBand = u + v * 0.85 - push * 0.45;
            if (sheenBand > -0.65 && sheenBand < -0.18) density = 0.0;
            else if (v < 0.22) density = 1.2;
            else if (v > 0.76) density = 10.6;
            density += push * 2.8;
            buf[lRow + (x - x0)] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
          }
        }
      }
      f = { buf, x0, y0, w, h };
      flapCache.set(key, f);
    }
    for (let py = 0; py < f.h; py++) {
      const dRow = (f.y0 + py) * size + f.x0;
      const sRow = py * f.w;
      for (let px = 0; px < f.w; px++) {
        const col = f.buf[sRow + px];
        if (col) data[dRow + px] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const push = pulse(t, 3, 13, 19, 28);
    const rebound = pulse(t, 28, 32, 33, 40);

    data.set(shell32);

    // Swinging silver push-flap hanging from top axle (y=44), cached by quantized state
    const flapScaleY = clamp(1.0 - 0.72 * push - 0.16 * rebound, 0.24, 1.0);
    const flapH = 24.5 * flapScaleY;
    const flapHW = 35.0 - 2.6 * push;
    drawFlap(t, flapH, flapHW, push);

    drawAxlePins();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return streetbin_mono;
},
function(){
const towercrane_mono = (() => {
  // タワークレーン　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    const ox = Math.max(dx, 0), oy = Math.max(dy, 0);
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function drawBeam(buf, ax, ay, bx, by, rIn, rOut, lightMode) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - rOut - 1));
    const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, bx) + rOut + 1));
    const y0 = Math.max(4, Math.floor(Math.min(ay, by) - rOut - 1));
    const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, by) + rOut + 1));
    const rIn2 = rIn * rIn, rOut2 = rOut * rOut;
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / lenSq, 0, 1);
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const d2 = ex * ex + ey * ey;
        if (d2 > rOut2) continue;
        if (d2 > rIn2) {
          if (buf[row + x] === 0) buf[row + x] = 2;
        } else {
          // Crisp sunny yellow structural steel shading (light upper/left edge, dark underside)
          let density = lightMode === "Y"
            ? (ey < -0.5 || ex < -0.5 ? 0.0 : ey > 1.2 ? 6.5 : 2.6)
            : (ey < 0 ? 4.0 : 12.0);
          buf[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
  }

  // Pre-bake static crane mast, base, jib boom, apex, stay cables, counterweight, and cab
  const craneBuf = new Uint8Array(size * size);

  // 1) Tension stay cables from A-frame apex (56, 26) to rear counterweight arm (20, 48) and front jib (134, 48)
  drawBeam(craneBuf, 56, 27, 22, 48, 1.0, 2.5, "S");
  drawBeam(craneBuf, 56, 27, 118, 48, 1.0, 2.5, "S");
  drawBeam(craneBuf, 56, 27, 136, 48, 0.9, 2.2, "S");

  // 2) Vertical yellow lattice mast (x=47..65, y=26..126) — open hollow truss bays!
  const mL = 47, mR = 65;
  // Diagonal cross-bracing zig-zags inside vertical mast
  const mastBays = 6;
  for (let i = 0; i < mastBays; i++) {
    const ya = 62 + i * 11;
    const yb = ya + 11;
    if (i % 2 === 0) drawBeam(craneBuf, mL, ya, mR, yb, 1.3, 3.0, "Y");
    else drawBeam(craneBuf, mR, ya, mL, yb, 1.3, 3.0, "Y");
    drawBeam(craneBuf, mL, ya, mR, ya, 1.1, 2.6, "Y");
  }
  // Vertical main chords of mast & A-frame apex
  drawBeam(craneBuf, mL, 48, mL, 128, 1.9, 3.9, "Y");
  drawBeam(craneBuf, mR, 48, mR, 128, 1.9, 3.9, "Y");
  drawBeam(craneBuf, mL, 48, 56, 25, 1.6, 3.5, "Y");
  drawBeam(craneBuf, mR, 48, 56, 25, 1.6, 3.5, "Y");

  // 3) Sturdy wide pedestal base footing at bottom of mast (x=38..74, y=126..136)
  for (let y = 123; y <= 138; y++) {
    for (let x = 35; x <= 77; x++) {
      const sd = sdRoundRect(x, y, 56, 130.5, 18.5, 5.8, 3.0);
      if (sd > 0) continue;
      if (sd > -2.5) craneBuf[y * size + x] = 2;
      else {
        const density = y < 128 ? 0.2 : y < 131 ? 4.2 : 10.2;
        craneBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  // 4) Long horizontal jib boom (x=17..140, y=47..63) — open truss bays!
  const jTop = 47, jBot = 62;
  const bayXs = [20, 34, 47, 65, 80, 95, 110, 125, 138];
  for (let i = 0; i < bayXs.length - 1; i++) {
    const xa = bayXs[i], xb = bayXs[i + 1];
    if (i % 2 === 0) drawBeam(craneBuf, xa, jTop, xb, jBot, 1.2, 2.8, "Y");
    else drawBeam(craneBuf, xa, jBot, xb, jTop, 1.2, 2.8, "Y");
    drawBeam(craneBuf, xb, jTop, xb, jBot, 1.0, 2.4, "Y");
  }
  drawBeam(craneBuf, 17, jTop, 139, jTop, 2.0, 4.0, "Y");
  drawBeam(craneBuf, 17, jBot, 139, jBot, 2.0, 4.0, "Y");

  // 5) Hanging concrete/iron counterweight block on far left rear jib (x=17..37, y=58..78)
  for (let y = 57; y <= 80; y++) {
    for (let x = 16; x <= 38; x++) {
      const sd = sdRoundRect(x, y, 27, 68.5, 9.5, 9.2, 2.8);
      if (sd > 0) continue;
      if (sd > -2.5) craneBuf[y * size + x] = 2;
      else {
        const u = (x - 18) / 18, v = (y - 60) / 18;
        let density = 8.4 + u * 3.0 + v * 2.0;
        if (v < 0.24 && u < 0.65) density = 1.6;
        craneBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  // 6) Small chunky operator cab mounted just below jib on front-right of mast (x=63..86, y=64..86)
  for (let y = 62; y <= 87; y++) {
    for (let x = 62; x <= 88; x++) {
      const sd = sdRoundRect(x, y, 75, 74.5, 11.2, 10.6, 3.0);
      if (sd > 0) continue;
      if (sd > -2.5) {
        craneBuf[y * size + x] = 2;
        continue;
      }
      // Recessed angled cab glass pane with crisp white diagonal reflection!
      const winSd = sdRoundRect(x, y, 76.5, 72.5, 7.6, 5.4, 1.5);
      if (winSd <= 0) {
        if (winSd > -1.8) craneBuf[y * size + x] = 2;
        else {
          const gloss = (x - 71) + (y - 69) * 1.1;
          const density = gloss > 1 && gloss < 5.5 ? 0.0 : gloss >= 5.5 && gloss < 8 ? 4.8 : 11.6;
          craneBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      } else {
        const density = y < 67 ? 0.5 : y > 81 ? 10.5 : 4.6;
        craneBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const crane32 = new Uint32Array(size * size);
  for (let i = 0; i < craneBuf.length; i++) {
    const v = craneBuf[i];
    if (v) crane32[i] = v === 2 ? BLACK : WHITE;
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  // Draw crisp steel hoist cable from trolley to hook eye
  function drawCable(ax, ay, bx, by) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(ax + (bx - ax) * f);
      const y = Math.round(ay + (by - ay) * f);
      plot(x - 1, y, BLACK);
      plot(x, y, WHITE);
      plot(x + 1, y, BLACK);
    }
  }

  // Sliding trolley pulley carriage on underside of jib boom
  function drawTrolley(cx, cy) {
    for (let y = Math.floor(cy - 8); y <= Math.ceil(cy + 8); y++) {
      for (let x = Math.floor(cx - 9); x <= Math.ceil(cx + 9); x++) {
        const sd = sdRoundRect(x, y, cx, cy, 7.6, 6.2, 2.5);
        if (sd > 0) continue;
        if (sd > -2.3) plot(x, y, BLACK);
        else {
          const dx = x - cx, dy = y - cy;
          const density = dx * dx + dy * dy < 7 ? 0.0 : dy > 1.5 ? 11.2 : 5.2;
          plot(x, y, bayer[y & 3][x & 3] < density ? BLACK : WHITE);
        }
      }
    }
  }

  // Chunky dark iron pulley block + curved crane hook (no load)
  function drawHook(hx, hy) {
    // Upper yellow/iron sheave block
    for (let y = Math.floor(hy - 6); y <= Math.ceil(hy + 6); y++) {
      for (let x = Math.floor(hx - 7); x <= Math.ceil(hx + 7); x++) {
        const sd = sdRoundRect(x, y, hx, hy, 5.8, 4.8, 2.2);
        if (sd > 0) continue;
        if (sd > -2.1) plot(x, y, BLACK);
        else plot(x, y, y < hy - 1 ? WHITE : bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE);
      }
    }
    // Shank down from sheave block
    for (let y = Math.floor(hy + 4); y <= Math.floor(hy + 12); y++) {
      plot(Math.round(hx) - 2, y, BLACK);
      plot(Math.round(hx) - 1, y, WHITE);
      plot(Math.round(hx), y, BLACK);
      plot(Math.round(hx) + 1, y, BLACK);
    }
    // Curved J-shaped forged steel hook opening right (two passes: ink silhouette then crisp silver core!)
    const hcx = hx + 2.5, hcy = hy + 15.5;
    for (let pass = 0; pass < 2; pass++) {
      const radMax = pass === 0 ? 13.0 : 4.6;
      for (let a = 2.65; a >= -0.35; a -= 0.12) {
        const px = hcx + Math.cos(a) * 6.8;
        const py = hcy + Math.sin(a) * 6.4;
        for (let oy = -4; oy <= 4; oy++) {
          for (let ox = -4; ox <= 4; ox++) {
            const d2 = ox * ox + oy * oy;
            if (d2 <= radMax) {
              const xi = Math.round(px + ox), yi = Math.round(py + oy);
              if (pass === 0) {
                plot(xi, yi, BLACK);
              } else {
                const isLit = a > 1.35 ? (ox <= 0 && oy <= 1) : (ox <= 0 || oy <= 0);
                plot(xi, yi, isLit ? WHITE : (bayer[yi & 3][xi & 3] < 9.5 ? BLACK : WHITE));
              }
            }
          }
        }
      }
    }
  }

  // Top red aircraft warning beacon finial on apex (56, 23)
  function drawBeacon(pulseGlow) {
    const cx = 56, cy = 22;
    const r = 4.6;
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > (r + 2.0) * (r + 2.0)) continue;
        if (d2 > r * r) plot(x, y, BLACK);
        else {
          const lit = pulseGlow > 0.45 ? 0.8 : (dx < 0 && dy < 0 ? 0.0 : 9.8);
          plot(x, y, bayer[y & 3][x & 3] < lit ? BLACK : WHITE);
        }
      }
    }
    if (pulseGlow > 0.55) {
      // Subtle crisp sparkle around beacon at peak
      for (const [dx, dy] of [[-8, 0], [8, 0], [0, -8], [-6, -5], [6, -5]]) {
        plot(cx + dx, cy + dy, BLACK);
        plot(cx + Math.round(dx * 0.8), cy + Math.round(dy * 0.8), WHITE);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 52) + 52) % 52;
    const travel = pulse(t, 2, 18, 27, 47);
    const down = pulse(t, 8, 23, 25, 39);
    const trolleyX = 96 + Math.round(27 * travel);
    const hookY = 82 + Math.round(26 * down);
    const lag = Math.round(6.0 * Math.sin(t * Math.PI / 8) * pulse(t, 2, 12, 42, 51));
    const beaconGlow = pulse(t, 12, 22, 28, 38);

    data.set(crane32);

    drawCable(trolleyX, 65, trolleyX + lag, hookY - 2);
    drawTrolley(trolleyX, 64);
    drawHook(trolleyX + lag, hookY);
    drawBeacon(beaconGlow);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return towercrane_mono;
},
function(){
const subwayentrance_mono = (() => {
  // 地下鉄の入口　12fps・52コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function pointInPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySdf(px, py, pts) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d2 = sdSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return pointInPoly(px, py, pts) ? -d : d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78;
  const base = new Uint8Array(S * S);

  const body = [
    [23, 40], [133, 40], [133, 128], [138, 134], [138, 139],
    [18, 139], [18, 134], [23, 128]
  ];
  const treadY = [
    [76, 86],
    [86, 97],
    [97, 109],
    [109, 122],
    [122, 136]
  ];

  // 1) Masonry piers, deep dark recessed tunnel mouth, descending stairs
  for (let y = 39; y <= 141; y++) {
    for (let x = 16; x <= 140; x++) {
      const idx = y * S + x;
      const dBody = polySdf(x, y, body);
      if (dBody <= 0) {
        if (dBody > -2.8) {
          base[idx] = 2;
        } else if (x < 40 || x > 116) {
          const side = x < 40 ? (x - 23) / 17 : (133 - x) / 17;
          const v = (y - 40) / 96;
          let d = 2.4 + (1 - side) * 2.2 + v * 1.4;
          if (side > 0.14 && side < 0.36) d = 0.0;
          if (side > 0.84) d = 10.6;
          if ((y === 58 || y === 78 || y === 98 || y === 118) && x > 25 && x < 131) d = 10.2;
          else if ((y === 59 || y === 79 || y === 99 || y === 119) && x > 25 && x < 131) d = 0.4;
          base[idx] = bD(x, y, d);
        } else {
          const rx = x - cx;
          if (y < 47) {
            base[idx] = bD(x, y, y < 45 ? 15.0 : 10.5);
          } else if (y < 76) {
            // Deep dramatic underground tunnel mouth (darker inner depth with crisp receding wall lines!)
            const wallSlope = (y - 47) * 0.25;
            const inWallL = rx < -28 - wallSlope * 0.22;
            const inWallR = rx > 28 + wallSlope * 0.22;
            if (inWallL || inWallR) {
              const distEdge = inWallL ? Math.abs(rx + 28) : Math.abs(rx - 28);
              let d = 9.0 + clamp(distEdge * 0.45, 0, 5);
              if (y === 57 || y === 67) d = 14.5;
              base[idx] = bD(x, y, d);
            } else {
              let d = 13.8 - (y - 47) * 0.05;
              // Faint recessed ceiling rafters/lines so darkness reads as depth
              if (y === 60 || y === 68) d = 10.5;
              else if (y > 54 && (x + y) % 7 === 0) d -= 2.4;
              base[idx] = bD(x, y, d);
            }
          } else if (y < 136) {
            let stepIdx = 0;
            for (let i = 0; i < treadY.length; i++) {
              if (y >= treadY[i][0] && y < treadY[i][1]) { stepIdx = i; break; }
            }
            const [y0, y1] = treadY[stepIdx];
            const sh = y1 - y0;
            const local = (y - y0) / sh;
            const halfW = 30 + (y - 76) * 0.16;
            if (Math.abs(rx) > halfW) {
              let d = 8.4 + (Math.abs(rx) - halfW) * 0.4;
              if (Math.abs(rx) - halfW < 2.2) d = 1.6;
              base[idx] = bD(x, y, d);
            } else if (local < 0.18) {
              base[idx] = bD(x, y, 0.8); // crisp bright step nosing!
            } else if (local < 0.46) {
              const tD = 4.8 - stepIdx * 0.4 + (local - 0.18) * 3.0;
              base[idx] = bD(x, y, tD);
            } else if (local < 0.56) {
              base[idx] = 2;
            } else {
              // Riser shadow with subtle woodcut vertical lines
              const rD = 10.8 - stepIdx * 0.35;
              base[idx] = bD(x, y, (x & 3) === 0 ? rD - 2.4 : rD);
            }
          } else {
            base[idx] = y >= 137 ? 2 : bD(x, y, 9.2);
          }
        }
      }
    }
  }

  // 2) Bold overhanging glossy blue canopy awning
  for (let y = 14; y <= 46; y++) {
    for (let x = 13; x <= 143; x++) {
      const idx = y * S + x;
      const dC = sdRoundBox(x, y, cx, 29.5, 62, 13.5, 8.5);
      if (dC <= 0) {
        if (dC > -2.9) {
          base[idx] = 2;
        } else {
          const v = (y - 16) / 27;
          let d = 1.8 + v * 6.0;
          if (v >= 0.12 && v <= 0.38 && Math.abs(x - cx) < 52) d = 0.0;
          else if (x > 28 && x < 58 && v >= 0.10 && v <= 0.46) d = 0.0;
          else if (v > 0.38 && v <= 0.48 && Math.abs(x - cx) < 54) d = 2.0;
          else if (v > 0.72 && v < 0.85) d = 11.4; // crisp projecting awning shadow band
          else if (v >= 0.85) d = 14.5;
          base[idx] = bD(x, y, d);
        }
      }
    }
  }

  // 3) Side silver balustrades & gleaming tubular handrails
  function drawRailSide(isRight) {
    const sign = isRight ? 1 : -1;
    const poly = isRight
      ? [[110, 62], [116, 62], [140, 102], [140, 138], [123, 138], [123, 114], [108, 86]]
      : [[46, 62], [40, 62], [16, 102], [16, 138], [33, 138], [33, 114], [48, 86]];
    const barAx = cx + sign * 34, barAy = 58;
    const barBx = cx + sign * 60, barBy = 100;

    for (let y = 58; y <= 140; y++) {
      for (let x = isRight ? 105 : 14; x <= (isRight ? 142 : 51); x++) {
        const idx = y * S + x;
        const dP = polySdf(x, y, poly);
        if (dP <= 0) {
          if (dP > -2.5) {
            base[idx] = 2;
          } else {
            const inner = isRight ? (x - 110) / 30 : (46 - x) / 30;
            const v = (y - 62) / 76;
            let d = 1.6 + inner * 3.4 + v * 1.4;
            if (isRight) d += 1.0;
            const diag = Math.abs((y - 62) - inner * 40);
            if (diag < 3.4) d = 0.0; // bright crisp metal top bevel
            else if (Math.abs(diag - 14) < 1.2) d = 11.4;
            else if (Math.abs(diag - 28) < 1.2) d = 10.6;
            if (y > 125) d = Math.max(d, 7.6);
            base[idx] = bD(x, y, d);
          }
        }
      }
    }

    const posts = isRight ? [[114, 62, 76], [134, 96, 116]] : [[42, 62, 76], [22, 96, 116]];
    for (const [px, py0, py1] of posts) {
      for (let y = py0 - 2; y <= py1 + 2; y++) {
        for (let x = px - 4; x <= px + 4; x++) {
          const dPost = sdRoundBox(x, y, px, (py0 + py1) * 0.5, 3.0, (py1 - py0) * 0.5, 1.5);
          if (dPost <= 0) {
            base[y * S + x] = dPost > -1.7 ? 2 : (x < px ? 1 : bD(x, y, 5.2));
          }
        }
      }
    }

    const railR = 4.6;
    const minX = Math.floor(Math.min(barAx, barBx) - railR - 2);
    const maxX = Math.ceil(Math.max(barAx, barBx) + railR + 2);
    const minY = Math.floor(Math.min(barAy, barBy) - railR - 2);
    const maxY = Math.ceil(Math.max(barAy, barBy) + railR + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d2 = sdSegSq(x, y, barAx, barAy, barBx, barBy);
        if (d2 <= railR * railR) {
          const d = Math.sqrt(d2);
          if (d > railR - 1.9) {
            base[y * S + x] = 2;
          } else {
            const rel = y - (barAy + ((x - barAx) / (barBx - barAx)) * (barBy - barAy));
            base[y * S + x] = rel < -0.4 ? 1 : (rel < 1.3 ? bD(x, y, 2.2) : bD(x, y, 7.6));
          }
        }
      }
    }
  }
  drawRailSide(false);
  drawRailSide(true);

  return function(frame = 0) {
    const t = ((frame % 52) + 52) % 52;
    const light = pulse(t, 2, 8, 28, 46);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Dynamic horizontal ceiling lamp fixture
    for (let y = 47; y <= 55; y++) {
      for (let x = 49; x <= 107; x++) {
        const d = sdRoundBox(x, y, cx, 51, 27, 3.2, 1.8);
        if (d <= 0) {
          if (d > -1.3) data[y * S + x] = BLACK;
          else if (light > 0.32) {
            data[y * S + x] = (light > 0.6 || y < 52) ? WHITE : (bayer[y & 3][x & 3] < 3.0 ? BLACK : WHITE);
          } else {
            data[y * S + x] = bayer[y & 3][x & 3] < (y < 50 ? 6.0 : 11.2) ? BLACK : WHITE;
          }
        }
      }
    }

    if (light > 0.35) {
      const glowSpan = Math.round(light * 18);
      for (let y = 55; y < 55 + glowSpan; y++) {
        const fall = (y - 55) / Math.max(1, glowSpan);
        const half = 24 + (y - 55) * 0.52;
        for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
          const idx = y * S + x;
          if (base[idx] === 0) continue;
          const xFall = Math.abs(x - cx) / half;
          if (bayer[y & 3][x & 3] >= 1.2 + fall * 8.0 + xFall * 4.2) data[idx] = WHITE;
        }
      }
    }

    // Sequential stair illumination wave traveling downward
    for (let i = 0; i < 5; i++) {
      const stage = pulse(t, 6 + i * 2, 12 + i * 2, 27 + i * 2, 42 + i * 2);
      if (stage > 0.22) {
        const [y0, y1] = treadY[i];
        const treadEnd = y0 + Math.floor((y1 - y0) * 0.48);
        for (let y = y0; y <= treadEnd; y++) {
          const halfW = Math.floor(29 + (y - 76) * 0.16);
          const local = (y - y0) / Math.max(1, treadEnd - y0);
          if (local < 0.72) {
            const d = stage > 0.68 ? local * 1.4 : 2.2 + local * 3.8;
            for (let x = cx - halfW + 1; x <= cx + halfW - 1; x++) {
              const idx = y * S + x;
              if ((x < 48 || x > 108) && y > 62 && base[idx] === 2) continue;
              data[idx] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subwayentrance_mono;
},
function(){
const satellitedish_mono = (() => {
  // パラボラアンテナ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Static pedestal base + neck + pivot yoke (pre-baked)
  const base = new Uint8Array(S * S);
  const pivX = 76, pivY = 92;

  for (let y = 72; y <= 144; y++) {
    for (let x = 32; x <= 124; x++) {
      const idx = y * S + x;

      const dFoot = sdRoundBox(x, y, 76, 131, 34, 8.5, 8);
      if (dFoot <= 0) {
        if (dFoot > -2.8) base[idx] = 2;
        else {
          const v = (y - 122) / 17;
          const u = (x - 42) / 68;
          let d = 2.0 + v * 7.2 + u * 1.4;
          if (v < 0.28 && u < 0.65) d = 0.0;
          else if (v > 0.72) d = 10.6;
          base[idx] = bD(x, y, d);
        }
        continue;
      }

      const neckHalf = 11.5 + clamp((y - 100) * 0.14, 0, 5);
      const dCol = sdRoundBox(x, y, 76, 111, neckHalf, 16, 4);
      if (dCol <= 0) {
        if (dCol > -2.6) base[idx] = 2;
        else {
          const u = (x - (76 - neckHalf)) / (neckHalf * 2);
          let d = 1.4 + u * 7.8;
          if (u > 0.12 && u < 0.34) d = 0.0;
          if (u > 0.76) d = 10.2;
          if (Math.abs(u - 0.56) < 0.09 && y > 104 && y < 122) d = 9.0;
          base[idx] = bD(x, y, d);
        }
        continue;
      }

      const dx = x - pivX, dy = y - pivY;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 18 * 18) {
        const dist = Math.sqrt(d2);
        if (dist > 15.2) base[idx] = 2;
        else {
          let d = 3.0 + ((dx + dy) / 36 + 0.5) * 6.4;
          if (d2 >= 6.8 * 6.8 && d2 <= 9.0 * 9.0) d = 12.2;
          else if (d2 < 6.8 * 6.8) d = dx < 1 && dy < 1 ? 0.0 : 5.0;
          base[idx] = bD(x, y, d);
        }
      }
    }
  }

  // Pre-bake entire dish assembly with generous margins (zero edge clipping!)
  const DW = 152, DH = 136;
  const dox = 80, doy = 80; // pivot position inside dish sprite buffer
  const dishBuf = new Uint8Array(DW * DH);

  // Dish ellipse center relative to pivot (slightly upper-left of feed horn so whole dish centers cleanly)
  const rimCx = -3, rimCy = -21;
  // Normal points UP-RIGHT (+0.71, -0.71) => major axis tilts at +0.76 rad (+43.5 deg, upper-left to lower-right!)
  const dishAng = 0.74;
  const dc = Math.cos(dishAng), ds = Math.sin(dishAng);
  const rimRx = 52, rimRy = 26;

  function setDish(px, py, v) {
    if (px >= 0 && px < DW && py >= 0 && py < DH) dishBuf[py * DW + px] = v;
  }

  // 1) Back support arm from pivot to dish back shell
  for (let py = 0; py < DH; py++) {
    const ly = py - doy;
    for (let px = 0; px < DW; px++) {
      const lx = px - dox;
      const dSeg2 = sdSegSq(lx, ly, 0, 0, -14, -18);
      if (dSeg2 <= 9.2 * 9.2) {
        const d = Math.sqrt(dSeg2);
        setDish(px, py, d > 6.6 ? 2 : (ly < -8 ? 1 : bD(px, py, 6.8)));
      }
    }
  }

  // 2) Concave dish front bowl facing UP-RIGHT + convex shaded back shell on LOWER-LEFT!
  for (let py = 0; py < DH; py++) {
    const ly = py - doy;
    for (let px = 0; px < DW; px++) {
      const lx = px - dox;
      const tx = lx - rimCx, ty = ly - rimCy;
      // Rotate into dish frame: ux along major rim axis (UL -> LR), uy along normal pointing DOWN-LEFT (back!)
      // So -uy points UP-RIGHT (open front side!)
      const ux = dc * tx + ds * ty;
      const uy = -ds * tx + dc * ty;

      const nFront2 = (ux / rimRx) * (ux / rimRx) + (uy / rimRy) * (uy / rimRy);
      // Back parabolic dome bulges toward +uy (lower-left!)
      const domeShiftY = 23;
      const domeRx = 53, domeRy = 34;
      const uyD = uy - domeShiftY;
      const nBack2 = (ux / domeRx) * (ux / domeRx) + (uyD / domeRy) * (uyD / domeRy);
      const inBackDome = uy > -4 && nBack2 <= 1.0 && Math.abs(ux) <= rimRx + 1.5;

      if (nFront2 <= 1.0) {
        const dRim = (Math.sqrt(nFront2) - 1) * rimRy;
        const innerScale = 0.87;
        const nIn2 = (ux / (rimRx * innerScale)) * (ux / (rimRx * innerScale)) +
                     (uy / (rimRy * innerScale)) * (uy / (rimRy * innerScale));
        if (dRim > -2.7) {
          setDish(px, py, 2);
        } else if (nIn2 > 1.0) {
          // Crisp gleaming rim lip!
          setDish(px, py, bD(px, py, uy > 3 ? 3.4 : 0.0));
        } else {
          // Crisp bright concave parabolic bowl: clean snowy-white lower-left/center, delicate cool-shaded upper-right rim!
          const nux = ux / (rimRx * innerScale);
          const nuy = uy / (rimRy * innerScale);
          let d = 1.2 + (nux * 1.4) + (nuy * -2.6) + (1 - nIn2) * 0.6;
          if (nIn2 > 0.78 && nuy < 0.0) d += 3.0;
          if (nux > -0.6 && nux < 0.4 && nuy > -0.15 && nuy < 0.68) d = 0.0; // bright sunlit bowl face!
          const rad = Math.sqrt(nIn2);
          if (Math.abs(rad - 0.56) < 0.025 || Math.abs(rad - 0.28) < 0.028) d += 3.2;
          if (Math.abs(nux) < 0.025 && nuy > -0.75 && nuy < 0.75) d += 2.6;
          if (nux * nux + (nuy - 0.12) * (nuy - 0.12) < 0.030) d = 12.0;
          else if (nux * nux + (nuy - 0.12) * (nuy - 0.12) < 0.062) d = 0.0;
          setDish(px, py, bD(px, py, d));
        }
      } else if (inBackDome) {
        const dDome = (Math.sqrt(nBack2) - 1) * domeRy;
        if (dDome > -2.7) setDish(px, py, 2);
        else {
          const nux = ux / domeRx;
          const nuy = uyD / domeRy;
          let d = 5.0 + nuy * 4.6 + Math.abs(nux) * 1.8;
          if (dDome > -5.8 && dDome < -3.0 && nux < 0.35) d = 1.2;
          if (Math.abs(nux - 0.36) < 0.028 || Math.abs(nux + 0.36) < 0.028) d += 4.6;
          setDish(px, py, bD(px, py, d));
        }
      }
    }
  }

  // 3) Feed horn receiver location floating UP-RIGHT along dish normal (-uy direction: +ds, -dc)!
  const distNorm = 51;
  const fLx = rimCx + ds * distNorm;
  const fLy = rimCy - dc * distNorm;

  // 3 slender tripod struts from rim anchor points to feed horn
  const anchors = [
    [rimCx + dc * (-39) + ds * 11, rimCy + ds * (-39) - dc * 11],
    [rimCx + dc * (39) + ds * 11, rimCy + ds * (39) - dc * 11],
    [rimCx + dc * (2) - ds * 22, rimCy + ds * (2) + dc * 22]
  ];
  for (let k = 0; k < 3; k++) {
    const [ax, ay] = anchors[k];
    const x0 = Math.max(2, Math.floor(Math.min(ax, fLx) + dox - 5));
    const x1 = Math.min(DW - 3, Math.ceil(Math.max(ax, fLx) + dox + 5));
    const y0 = Math.max(2, Math.floor(Math.min(ay, fLy) + doy - 5));
    const y1 = Math.min(DH - 3, Math.ceil(Math.max(ay, fLy) + doy + 5));
    for (let py = y0; py <= y1; py++) {
      const ly = py - doy;
      for (let px = x0; px <= x1; px++) {
        const lx = px - dox;
        const d2 = sdSegSq(lx, ly, ax, ay, fLx, fLy);
        if (d2 <= 3.0 * 3.0) {
          setDish(px, py, d2 > 1.25 * 1.25 ? 2 : 1);
        }
      }
    }
  }

  // 4) Feed horn receiver LNB box tilted facing dish center
  const rx0 = Math.max(2, Math.floor(fLx + dox - 16));
  const rx1 = Math.min(DW - 3, Math.ceil(fLx + dox + 16));
  const ry0 = Math.max(2, Math.floor(fLy + doy - 16));
  const ry1 = Math.min(DH - 3, Math.ceil(fLy + doy + 16));
  for (let py = ry0; py <= ry1; py++) {
    const dy = (py - doy) - fLy;
    for (let px = rx0; px <= rx1; px++) {
      const dx = (px - dox) - fLx;
      const ux = dc * dx + ds * dy;
      const uy = -ds * dx + dc * dy;
      const dBox = sdRoundBox(ux, uy, 0, 0, 8.2, 9.5, 2.8);
      if (dBox <= 0) {
        if (dBox > -2.3) setDish(px, py, 2);
        else {
          let d = uy > 1 ? 8.2 : 4.0;
          if (ux > -4 && ux < 2 && uy < -1.5) d = 0.0;
          if (uy < -3.5) d = 11.4;
          setDish(px, py, bD(px, py, d));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 52) + 52) % 52;
    const sweep = pulse(t, 2, 16, 20, 41);
    const angle = 0.28 * sweep - 0.12;
    const c = Math.cos(angle), s = Math.sin(angle);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Fast inverse affine blit of pre-baked dish sprite (~0.25ms/frame!)
    for (let y = 6; y < 128; y++) {
      const dy = y - pivY;
      const rowOff = y * S;
      let lx = c * (6 - pivX) + s * dy + dox;
      let ly = -s * (6 - pivX) + c * dy + doy;
      for (let x = 6; x < 150; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < DW && sy >= 0 && sy < DH) {
          const v = dishBuf[sy * DW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return satellitedish_mono;
},
function(){
const elevatordoor_mono = (() => {
  // エレベーターの扉　12fps・46コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78;
  const ox0 = 24, ox1 = 132, oy0 = 14, oy1 = 142;
  const openX0 = 39, openX1 = 109, openY0 = 40, openY1 = 131;
  const doorMid = 74;

  // Pre-bake sleek silver steel housing + interior cab (clean bright white steel planes, NOT noisy dots!)
  const base = new Uint8Array(S * S);

  for (let y = oy0 - 1; y <= oy1 + 1; y++) {
    for (let x = ox0 - 1; x <= ox1 + 1; x++) {
      const idx = y * S + x;
      const dOuter = sdRoundBox(x, y, cx, 78, 53.5, 63.5, 8.5);
      if (dOuter > 0) continue;
      if (dOuter > -2.9) { base[idx] = 2; continue; }

      if (x >= openX0 - 2 && x <= openX1 + 2 && y >= openY0 - 2 && y <= openY1 + 2) {
        if (x < openX0 || x > openX1 || y < openY0 || y > openY1) {
          base[idx] = 2;
        } else if (y > openY1 - 6) {
          base[idx] = y === openY1 - 3 ? 2 : bD(x, y, 5.2);
        } else if (y < openY0 + 10) {
          const localY = y - openY0;
          if (localY < 2) base[idx] = 2;
          else if (localY < 6 && x > openX0 + 8 && x < openX1 - 8) base[idx] = 1;
          else base[idx] = bD(x, y, 10.6);
        } else if (y >= 80 && y <= 88 && x >= openX0 + 5 && x <= openX1 - 5) {
          const ry = y - 84;
          if (Math.abs(ry) === 4) base[idx] = 2;
          else if (ry <= -1) base[idx] = 1;
          else if (ry <= 1) base[idx] = bD(x, y, 1.8);
          else base[idx] = bD(x, y, 8.8);
        } else {
          const distEdge = Math.min(x - openX0, openX1 - x);
          let d = 9.2 + clamp((8 - distEdge) * 0.5, 0, 3.8);
          if (x === openX0 + 14 || x === openX1 - 14) d = 14.0;
          else if (x === openX0 + 15 || x === openX1 - 15) d = 2.0;
          if (y > 88 && y < 95 && x > openX0 + 6 && x < openX1 - 6) d += 3.8;
          if (y >= 82 && y <= 90 && (x === openX0 + 6 || x === openX0 + 7 || x === openX1 - 6 || x === openX1 - 7)) d = 13.0;
          if (y === 116) d = 13.0;
          base[idx] = bD(x, y, d);
        }
        continue;
      }

      const v = (y - oy0) / (oy1 - oy0);
      const u = (x - ox0) / (ox1 - ox0);
      let d = 1.4 + v * 2.4 + u * 1.2;

      if (y < openY0 - 4) {
        if (y < oy0 + 7) d = 0.0;
        else if (y > openY0 - 8) d = 8.4;
        else d = 2.8 + (u - 0.5) * 1.6;
        const dPanel = sdRoundBox(x, y, doorMid, 27, 14.5, 9.2, 2.5);
        if (dPanel <= 0) {
          d = dPanel > -1.9 ? 16.0 : 12.6;
        }
      }
      if (x < openX0 - 2) {
        const lu = (x - ox0) / (openX0 - ox0);
        d = lu < 0.30 ? 0.0 : (lu > 0.72 ? 6.8 : 2.0);
      }
      if (x > openX1 + 2) {
        const ru = (x - openX1) / (ox1 - openX1);
        d = ru < 0.24 ? 0.4 : (ru > 0.72 ? 7.8 : 3.2);
        const dPlate = sdRoundBox(x, y, 120.5, 84, 6.2, 13.5, 2.2);
        if (dPlate <= 0) {
          if (dPlate > -1.6) d = 16.0;
          else {
            d = 11.4;
            const dBtn1 = sdRoundBox(x, y, 120.5, 78.2, 3.1, 3.1, 1.0);
            const dBtn2 = sdRoundBox(x, y, 120.5, 89.8, 3.1, 3.1, 1.0);
            if (dBtn1 <= 0) d = dBtn1 > -1.0 ? 16.0 : 0.0;
            if (dBtn2 <= 0) d = dBtn2 > -1.0 ? 16.0 : 4.2;
          }
        }
      }
      if (y > openY1 + 2) d = y < openY1 + 6 ? 0.0 : 7.8;

      base[idx] = bD(x, y, d);
    }
  }

  // Gleaming mirror-brushed sliding doors: crisp PURE WHITE main fields + bold diagonal gloss ribbons!
  const doorW = 35;
  const doorH = openY1 - openY0 + 1;
  const doorTex = new Uint8Array(doorW * doorH);
  for (let j = 0; j < doorH; j++) {
    const v = j / (doorH - 1);
    for (let i = 0; i < doorW; i++) {
      const u = i / (doorW - 1);
      const diag = u * 0.85 + v * 0.42;
      // Clean airy steel (mostly pure white with subtle soft edge shading!)
      let d = 0.8 + (u > 0.78 ? 3.8 : 0.0) + (v > 0.85 ? 2.4 : 0.0);
      // Sleek bold engraved sheen bands
      if ((diag > 0.34 && diag < 0.56) || (diag > 0.66 && diag < 0.74)) d = 0.0;
      else if (diag > 0.56 && diag <= 0.66) d = 3.2;
      else if (diag > 0.28 && diag <= 0.34) d = 2.6;
      // Crisp bevel border lines
      if (i === 0 || i === doorW - 1 || j === doorH - 1) d = 16.0;
      else if (i === 1 || j === 0) d = 0.0;
      else if (i === doorW - 2) d = 7.4;
      else if (j > doorH - 4) d = 8.8;
      doorTex[j * doorW + i] = bD(i, j, d);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const gap = Math.round(28 * pulse(t, 7, 18, 26, 37));
    const lampOn = t >= 3 && t < 39;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const lxBase = doorMid - doorW - gap;
    const rxBase = doorMid + gap;
    for (let j = 0; j < doorH; j++) {
      const rowOff = (openY0 + j) * S;
      const tOff = j * doorW;
      for (let i = 0; i < doorW; i++) {
        const lx = lxBase + i;
        if (lx >= openX0 && lx < doorMid) {
          data[rowOff + lx] = doorTex[tOff + i] === 2 ? BLACK : WHITE;
        }
        const rx = rxBase + i;
        if (rx >= doorMid && rx <= openX1) {
          data[rowOff + rx] = doorTex[tOff + i] === 2 ? BLACK : WHITE;
        }
      }
    }

    if (gap === 0) {
      for (let y = openY0; y <= openY1; y++) {
        data[y * S + doorMid - 1] = BLACK;
        data[y * S + doorMid] = BLACK;
      }
    } else {
      for (let y = openY0; y <= openY1; y++) {
        data[y * S + (doorMid - gap - 1)] = BLACK;
        data[y * S + (doorMid + gap)] = BLACK;
      }
    }

    // Arrival upward triangle lamp
    const triApexY = 21, triBaseY = 32;
    for (let y = triApexY; y <= triBaseY; y++) {
      const p = (y - triApexY) / (triBaseY - triApexY);
      const hw = p * 9.0;
      for (let x = Math.floor(doorMid - hw); x <= Math.ceil(doorMid + hw); x++) {
        if (lampOn) {
          const isEdge = Math.abs(x - doorMid) > hw - 1.5 || y === triBaseY;
          data[y * S + x] = isEdge ? BLACK : WHITE;
        } else {
          data[y * S + x] = bayer[y & 3][x & 3] < 7.6 ? BLACK : WHITE;
        }
      }
    }
    if (lampOn) {
      data[27 * S + (doorMid - 11)] = WHITE;
      data[27 * S + (doorMid + 11)] = WHITE;
      data[19 * S + doorMid] = WHITE;
      for (let y = 76; y <= 81; y++) {
        for (let x = 118; x <= 123; x++) {
          if ((y === 76 || y === 81) && (x === 118 || x === 123)) continue;
          data[y * S + x] = WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elevatordoor_mono;
},
function(){
const rubberboat_mono = (() => {
  // ゴムボート　12fps・44コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }

  const LW = 148, LH = 104;
  const ox = 74, oy = 52;
  const motorBuf = new Uint8Array(LW * LH);
  const boatBuf = new Uint8Array(LW * LH);

  // 1) Compact outboard motor (tight bbox -> <1ms init!)
  for (let py = 20; py < 84; py++) {
    const ly = py - oy;
    for (let px = 10; px < 48; px++) {
      const lx = px - ox;
      const dShaft = sdRoundBox(lx, ly, -42, 6, 7.2, 18.0, 3.5);
      const dHead = sdRoundBox(lx, ly, -44, -14, 14.5, 13.0, 6.8);
      const d = dShaft < dHead ? dShaft : dHead;
      if (d <= 0) {
        if (d > -2.7) motorBuf[py * LW + px] = 2;
        else if (dHead <= -0.5) {
          const v = (ly + 27) / 26;
          let shade = 6.6 + v * 5.0;
          if (v < 0.28) shade = 0.0;
          else if (v >= 0.54 && v <= 0.66) shade = 0.4;
          else if (v > 0.72) shade = 11.8;
          motorBuf[py * LW + px] = bD(px, py, shade);
        } else {
          const u = (lx + 49) / 14;
          motorBuf[py * LW + px] = bD(px, py, u < 0.34 ? 1.2 : 5.0 + u * 6.4);
        }
      }
    }
  }

  // 2) Chunky rounded oblique U-shaped inflatable rubber boat (single sqrt -> ~4ms init!)
  const ha = -0.15;
  const hc = Math.cos(ha), hs = Math.sin(ha);

  for (let py = 10; py < 96; py++) {
    const ly = py - oy;
    const baseUx = hc * (24 - ox - 7) + hs * (ly + 1);
    const baseUy = -hs * (24 - ox - 7) + hc * (ly + 1);
    let ux = baseUx, uy = baseUy;
    for (let px = 24; px < 142; px++) {
      // Smooth rounded pontoon loop using squared distances
      const dFar2 = sdSegSq(ux, uy, -31, -13, 27, -13);
      const dRear2 = sdSegSq(ux, uy, -31, -12, -31, 14);
      const dNear2 = sdSegSq(ux, uy, -31, 14, 27, 14);
      const dBow12 = sdSegSq(ux, uy, 27, -13, 36, 0.5);
      const dBow22 = sdSegSq(ux, uy, 27, 14, 36, 0.5);
      const minSeg2 = Math.min(dFar2, dRear2, dNear2, dBow12, dBow22);

      // Fast skip outside boat bounding tube radius (16.5px)
      if (minSeg2 <= 289) {
        const dTube = Math.sqrt(minSeg2) - 15.6;
        const dCockpit = sdRoundBox(ux, uy, -3, 0.5, 25, 7.6, 6.2);
        const dAll = dTube < dCockpit ? dTube : dCockpit;
        if (dAll <= 0) {
          const idx = py * LW + px;
          if (dAll > -2.9) {
            boatBuf[idx] = 2;
          } else if (dCockpit <= -0.5) {
            // Sunken cockpit floor shadowed deeply around rim so raised pontoons surround it cleanly!
            let d = 5.4 + (uy + 7) * 0.14;
            if (uy < -3.2) d = 12.2; // deep shadow cast by far pontoon!
            else if (dCockpit > -2.4) d = 14.5; // crisp dark inner rim recess
            if (Math.abs(ux + 5) < 7.0 && Math.abs(uy) < 7.6) {
              // Bright slatted thwart bench seat resting across sunken cockpit
              d = Math.abs(ux + 5) > 5.4 ? 15.0 : (uy < -1 ? 0.0 : 3.2);
            } else if (Math.abs((ux + 40) % 7) < 1.2 && uy > -3) {
              d = 9.0;
            }
            boatBuf[idx] = bD(px, py, d);
          } else {
            // Plump glossy orange rubber pontoon tubes!
            let d = 2.8;
            if (uy > 15 && uy <= 22) d = 4.6 + (uy - 15) * 0.65;
            else if (uy > 22) d = 9.8 + (uy - 22) * 0.72;
            // Bright glossy white tube top crests
            if (uy > -21 && uy < -9 && ux > -28 && ux < 26) d = 0.0;
            if (uy > 5 && uy < 14 && ux > -28 && ux < 27) d = 0.0;
            if (ux > 25 && ux < 43 && uy > -14 && uy < 4) d = 0.0;
            // Crisp dark crevice right around recessed cockpit lip
            if (dCockpit > -0.5 && dCockpit < 2.2) d = 15.0;
            if ((Math.abs(ux + 12) < 1.0 || Math.abs(ux - 14) < 1.0) && (uy < -5 || uy > 5)) d = 10.6;
            boatBuf[idx] = bD(px, py, d);
          }
        }
      }
      ux += hc;
      uy -= hs;
    }
  }

  // Crisp D-ring cleats & draped black grab ropes along near pontoon top
  const cleats = [[-22, 12], [2, 13], [24, 9]];
  const ropeSegs = [
    [-22, 13, -10, 18], [-10, 18, 2, 14],
    [2, 14, 13, 16], [13, 16, 24, 10]
  ];
  for (let py = 46; py < 88; py++) {
    const ly = py - oy;
    for (let px = 42; px < 126; px++) {
      const idx = py * LW + px;
      if (!boatBuf[idx]) continue;
      const lx = px - ox;
      const ux = hc * (lx - 7) + hs * (ly + 1);
      const uy = -hs * (lx - 7) + hc * (ly + 1);
      let dMin = 999;
      for (const [ax, ay, bx, by] of ropeSegs) {
        const d2 = sdSegSq(ux, uy, ax, ay, bx, by);
        if (d2 < dMin) dMin = d2;
      }
      if (dMin <= 4.4) boatBuf[idx] = 2;
      for (const [qx, qy] of cleats) {
        const dc = sdRoundBox(ux, uy, qx, qy, 3.6, 2.8, 1.0);
        if (dc <= 0) boatBuf[idx] = dc > -1.3 ? 2 : (uy < qy ? 1 : 2);
      }
    }
  }

  const pivX = 78, pivY = 82;

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const wave = Math.sin(t * Math.PI / 22);
    const angle = -0.105 * wave;
    const c = Math.cos(angle), s = Math.sin(angle);
    const vibY = (t % 4 < 2) ? 0 : -2;

    data.fill(0);

    for (let y = 26; y < 130; y++) {
      const dy = (y - vibY) - pivY;
      const rowOff = y * S;
      let lx = c * (8 - pivX) + s * dy + ox;
      let ly = -s * (8 - pivX) + c * dy + oy;
      for (let x = 8; x < 78; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < LW && sy >= 0 && sy < LH) {
          const v = motorBuf[sy * LW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }

    for (let y = 24; y < 136; y++) {
      const dy = y - pivY;
      const rowOff = y * S;
      let lx = c * (20 - pivX) + s * dy + ox;
      let ly = -s * (20 - pivX) + c * dy + oy;
      for (let x = 20; x < 148; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < LW && sy >= 0 && sy < LH) {
          const v = boatBuf[sy * LW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rubberboat_mono;
},
function(){
const rollercoaster_mono = (() => {
  // ジェットコースター　12fps・52コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function pointInPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySdf(px, py, pts) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d2 = sdSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return pointInPoly(px, py, pts) ? -d : d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Fast pre-baked coaster body with tight per-part bounding boxes (~6ms init!)
  const BW = 138, BH = 128;
  const box = 69, boy = 68;
  const bodyBuf = new Uint8Array(BW * BH);

  // 1) Twin tall rounded seats (drawn first behind nose shell)
  const seats = [[-38, -28], [-4, -28]];
  for (const [scx, scy] of seats) {
    for (let py = boy + scy - 24; py <= boy + scy + 24; py++) {
      const ly = py - boy;
      for (let px = box + scx - 16; px <= box + scx + 16; px++) {
        const lx = px - box;
        const dSeat = sdRoundBox(lx, ly, scx, scy, 13.5, 22, 9.5);
        if (dSeat <= 0) {
          if (dSeat > -2.9) bodyBuf[py * BW + px] = 2;
          else {
            const sx = lx - scx, sy = ly - scy;
            let d = 8.4 + (sy / 22) * 3.4 + (sx / 14) * 2.0;
            if (sy < -11 && sx < 3) d = 0.0;
            if (Math.abs(sy + 5) < 1.0) d = 15.0;
            bodyBuf[py * BW + px] = bD(px, py, d);
          }
        }
      }
    }
  }

  // 2) Bogie bar & wheel struts
  for (let py = boy + 28; py <= boy + 54; py++) {
    const ly = py - boy;
    for (let px = box - 40; px <= box + 36; px++) {
      const lx = px - box;
      const dBogie = sdRoundBox(lx, ly, -2, 35, 36, 7.0, 3);
      const s1 = sdRoundBox(lx, ly, -32, 41, 5.5, 11, 2);
      const s2 = sdRoundBox(lx, ly, 28, 41, 5.5, 11, 2);
      const d = Math.min(dBogie, s1, s2);
      if (d <= 0) bodyBuf[py * BW + px] = d > -2.3 ? 2 : bD(px, py, d === dBogie ? 9.6 : 7.6);
    }
  }

  // 3) Sleek bullet-nosed red coaster shell (tight bbox!)
  const nosePoly = [
    [-58, -12], [24, -12], [46, -6], [60, 6], [62, 19], [55, 29],
    [-53, 29], [-60, 18], [-60, -5]
  ];
  for (let py = boy - 13; py <= boy + 31; py++) {
    const ly = py - boy;
    for (let px = box - 62; px <= box + 64; px++) {
      const lx = px - box;
      const dShell = polySdf(lx, ly, nosePoly);
      if (dShell <= 0) {
        if (dShell > -3.0) bodyBuf[py * BW + px] = 2;
        else {
          const vv = (ly + 12) / 41;
          let d = 5.0 + vv * 5.8;
          if (vv < 0.22 && lx < 44) d = 0.0;
          else if (vv >= 0.22 && vv < 0.30 && lx < 36) d = 2.6;
          const stripeMid = 8.0 - (lx + 50) * 0.03;
          const stripeH = 6.2 - clamp((lx - 18) * 0.13, 0, 4.2);
          if (Math.abs(ly - stripeMid) < stripeH + 2.0 && lx > -54 && lx < 52) {
            d = Math.abs(ly - stripeMid) > stripeH ? 15.0 : 0.0;
          }
          if (vv > 0.78) d = 11.4;
          if (lx > 42 && lx < 54 && ly > 0 && ly < 16) d = 1.4;
          bodyBuf[py * BW + px] = bD(px, py, d);
        }
      }
    }
  }

  // 4) Double rail-clamping guide wheels (tight bbox!)
  const wheels = [
    [-32, 30, 11.2], [28, 30, 11.2],
    [-32, 51, 9.0], [28, 51, 9.0]
  ];
  for (const [wx, wy, wr] of wheels) {
    const r = Math.ceil(wr) + 1;
    for (let py = boy + wy - r; py <= boy + wy + r; py++) {
      const ly = py - boy;
      for (let px = box + wx - r; px <= box + wx + r; px++) {
        const lx = px - box;
        const d2 = (lx - wx) * (lx - wx) + (ly - wy) * (ly - wy);
        if (d2 <= wr * wr) {
          const dist = Math.sqrt(d2);
          if (dist > wr - 2.6 || dist < wr * 0.34) bodyBuf[py * BW + px] = 2;
          else bodyBuf[py * BW + px] = (lx - wx < 1.5 && ly - wy < 1.5) ? 1 : bD(px, py, 5.2);
        }
      }
    }
  }

  // Pre-bake padded yellow safety lap bar
  const LW = 48, LH = 52;
  const barOx = 16, barOy = 38;
  const barBuf = new Uint8Array(LW * LH);
  for (let py = 4; py < 48; py++) {
    const by = py - barOy;
    for (let px = 4; px < 42; px++) {
      const bx = px - barOx;
      const dMin = Math.sqrt(Math.min(sdSegSq(bx, by, 0, 0, -2, -25), sdSegSq(bx, by, -2, -25, 16, -24)));
      if (dMin <= 5.4) {
        if (dMin > 3.2) barBuf[py * LW + px] = 2;
        else {
          const shade = (bx > 1.0 && by > -21) || by > -22.2 ? 4.2 : 0.0;
          barBuf[py * LW + px] = bD(px, py, shade);
        }
      }
      const j2 = bx * bx + by * by;
      if (j2 <= 49) {
        const jd = Math.sqrt(j2);
        barBuf[py * LW + px] = jd > 4.8 || jd < 2.1 ? 2 : (bx < 0 && by < 0 ? 1 : bD(px, py, 5.8));
      }
    }
  }

  const pivX = 78, pivY = 85;
  const hinges = [-24, 10];

  return function(frame = 0) {
    const t = ((frame % 52) + 52) % 52;
    const lock = pulse(t, 1, 9, 37, 49);
    const dip = pulse(t, 10, 21, 24, 38);
    const angle = 0.17 * dip;
    const c = Math.cos(angle), s = Math.sin(angle);
    const totBarAng = angle + 0.72 * lock - 0.24;
    const bc = Math.cos(totBarAng), bs = Math.sin(totBarAng);

    data.fill(0);

    for (let y = 12; y < 148; y++) {
      const dy = y - pivY;
      const rowOff = y * S;
      let lx = c * (8 - pivX) + s * dy + box;
      let ly = -s * (8 - pivX) + c * dy + boy;
      for (let x = 8; x < 148; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < BW && sy >= 0 && sy < BH) {
          const v = bodyBuf[sy * BW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }

    for (let k = 0; k < 2; k++) {
      const hx = hinges[k], hy = -1;
      const whx = pivX + c * hx - s * hy;
      const why = pivY + s * hx + c * hy;
      const x0 = Math.max(8, Math.floor(whx - 36));
      const x1 = Math.min(S - 9, Math.ceil(whx + 36));
      const y0 = Math.max(8, Math.floor(why - 42));
      const y1 = Math.min(S - 9, Math.ceil(why + 16));
      for (let y = y0; y <= y1; y++) {
        const dy = y - why;
        const rowOff = y * S;
        let lx = bc * (x0 - whx) + bs * dy + barOx;
        let ly = -bs * (x0 - whx) + bc * dy + barOy;
        for (let x = x0; x <= x1; x++) {
          const sx = (lx + 0.5) | 0;
          const sy = (ly + 0.5) | 0;
          if (sx >= 0 && sx < LW && sy >= 0 && sy < LH) {
            const v = barBuf[sy * LW + sx];
            if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
          }
          lx += bc;
          ly -= bs;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rollercoaster_mono;
}
]);
