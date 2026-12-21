window.pixelBatch("2051-mono",[
function(){
const vanity_mono = (() => {
  // ドレッサー　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    const nx = (px - cx) / rx, ny = (py - cy) / ry;
    const d = Math.hypot(nx, ny);
    return (d - 1) * Math.min(rx, ry);
  }
  function woodShade(x, y, baseD, grainFreq) {
    const g = Math.sin(y * grainFreq + Math.sin(x * 0.08) * 1.4);
    const fine = g > 0.78 ? 3.2 : g < -0.82 ? -1.4 : 0;
    return bayer[y & 3][x & 3] < (baseD + fine) ? 2 : 1;
  }

  // Static cabinet base (0=trans, 1=white, 2=black)
  const base = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let col = 0;

      // Mirror support pillars (left x=31, right x=125)
      for (const px of [32, 124]) {
        const dCap = sdEllipse(x, y, px, 35, 8.5, 8);
        if (dCap <= 0) {
          if (dCap > -2.6) col = 2;
          else {
            const u = (x - (px - 8)) / 16;
            const v = (y - 27) / 16;
            const d = u < 0.35 && v < 0.45 ? 0.5 : 3.2 + u * 4.5 + v * 3.0;
            col = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        }
        // Tapered wooden post down to tabletop
        const postHalf = 5.4 + Math.max(0, y - 55) * 0.03;
        const dPost = sdRoundBox(x, y, px, 64, postHalf, 25, 2);
        if (dPost <= 0) {
          if (dPost > -2.6) col = 2;
          else {
            const u = (x - (px - postHalf)) / (postHalf * 2);
            const isBand = Math.abs(y - 45) < 2.2 || Math.abs(y - 78) < 1.5;
            if (isBand) col = 2;
            else col = u < 0.28 ? 1 : woodShade(x, y, 2.5 + u * 6.5, 0.35);
          }
        }
        // Bracket foot connecting post to mirror pivot
        const side = px < cx ? 1 : -1;
        const dArm = sdRoundBox(x, y, px + side * 8, 56, 6.5, 3.8, 2);
        if (dArm <= 0) col = dArm > -2.2 ? 2 : (y < 55 ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
      }

      // Legs below cabinet
      for (const lx of [34, 122]) {
        const legHalf = 6.2 - Math.max(0, y - 110) * 0.04;
        const dLeg = sdRoundBox(x, y, lx, 126, legHalf, 12, 1.5);
        if (dLeg <= 0) {
          if (dLeg > -2.6) col = 2;
          else {
            const u = (x - (lx - legHalf)) / (legHalf * 2);
            col = u < 0.25 ? 1 : woodShade(x, y, 3.2 + u * 6.8, 0.25);
          }
        }
        // Turned bun foot
        const dFoot = sdEllipse(x, y, lx, 138, 8.2, 5.5);
        if (dFoot <= 0) {
          if (dFoot > -2.6) col = 2;
          else {
            const v = (y - 133) / 11;
            const u = (x - (lx - 8)) / 16;
            const d = v < 0.35 && u < 0.5 ? 0.5 : 3.5 + u * 5.0 + v * 4.5;
            col = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        }
      }

      // Rear stretcher brace between legs (recessed shadow tone)
      const dStretch = sdRoundBox(x, y, cx, 118, 38, 3.2, 1);
      if (dStretch <= 0 && Math.abs(x - cx) < 38) {
        col = dStretch > -2.1 ? 2 : (bayer[y & 3][x & 3] < 10 ? 2 : 1);
      }

      // Main cabinet body beneath tabletop
      const dBody = sdRoundBox(x, y, cx, 104, 52, 16, 3);
      if (dBody <= 0) {
        if (dBody > -2.6) col = 2;
        else {
          const u = (x - 26) / 104;
          const v = (y - 88) / 32;
          // Recessed center divider molding
          if (Math.abs(x - cx) < 2.2) {
            col = Math.abs(x - cx) < 0.8 ? 1 : 2;
          } else if (x > 73 && x < 83 && y > 96 && y < 115) {
            col = woodShade(x, y, 5.5 + v * 3.5, 0.5);
          } else {
            // Dark recessed drawer pockets
            const inLeftSlot = sdRoundBox(x, y, 51, 104, 21, 10.5, 1.5) <= 0;
            const inRightSlot = sdRoundBox(x, y, 105, 104, 21, 10.5, 1.5) <= 0;
            if (inLeftSlot || inRightSlot) {
              col = bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
            } else {
              col = woodShade(x, y, 6.2 + v * 2.5 + Math.abs(u - 0.5) * 3.0, 0.48);
            }
          }
        }
      }

      // Wide molded tabletop
      const dTop = sdRoundBox(x, y, cx, 87, 57, 6.8, 3.2);
      if (dTop <= 0) {
        if (dTop > -2.6) col = 2;
        else if (y < 83.5) {
          // Crisp lit upper bevel
          col = bayer[y & 3][x & 3] < (x > 110 ? 2.5 : 0.6) ? 2 : 1;
        } else if (y < 85.2) {
          col = 2;
        } else {
          const v = (y - 85) / 9;
          col = woodShade(x, y, 4.2 + v * 5.0 + (x > 105 ? 1.8 : 0), 0.72);
        }
      }

      base[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawDrawer(dcx, dcy, slide) {
    const hw = 20.5, hh = 10.2;
    const cy = dcy + slide;
    const y0 = Math.max(0, Math.floor(cy - hh - 1));
    const y1 = Math.min(size - 1, Math.ceil(cy + hh + 1));
    const x0 = Math.max(0, Math.floor(dcx - hw - 1));
    const x1 = Math.min(size - 1, Math.ceil(dcx + hw + 1));

    // When pulled forward, reveal top rim thickness + hollow inside pocket
    if (slide > 1) {
      for (let y = Math.floor(dcy - hh); y < Math.floor(cy - hh) + 2; y++) {
        for (let x = Math.floor(dcx - hw + 1); x <= Math.ceil(dcx + hw - 1); x++) {
          const edge = x <= dcx - hw + 3 || x >= dcx + hw - 3;
          setPx(x, y, edge ? BLACK : (bayer[y & 3][x & 3] < 11.5 ? BLACK : WHITE));
        }
      }
      // Subtle cast shadow below pulled drawer
      for (let y = Math.ceil(cy + hh) + 1; y <= Math.min(size - 1, Math.ceil(cy + hh + slide * 0.5 + 1)); y++) {
        for (let x = Math.floor(dcx - hw + 2); x <= Math.ceil(dcx + hw - 2); x++) {
          if (bayer[y & 3][x & 3] < 9) setPx(x, y, BLACK);
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdRoundBox(x, y, dcx, cy, hw, hh, 2.2);
        if (d > 0) continue;
        if (d > -2.3) { setPx(x, y, BLACK); continue; }
        // Inner carved molding line
        const di = sdRoundBox(x, y, dcx, cy, hw - 3.6, hh - 3.2, 1.0);
        if (Math.abs(di) < 0.7 && y > cy - hh + 3) { setPx(x, y, BLACK); continue; }
        // Gold pull knob in center
        const dk = Math.hypot(x - dcx, y - (cy + 0.5));
        if (dk < 4.5) {
          if (dk > 2.7) setPx(x, y, BLACK);
          else if (x < dcx + 0.3 && y < cy + 0.5) setPx(x, y, WHITE);
          else setPx(x, y, bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE);
          continue;
        }
        // Top bevel highlight on drawer front
        if (y < cy - hh + 4.3) {
          setPx(x, y, bayer[y & 3][x & 3] < 1.2 ? BLACK : WHITE);
        } else {
          const v = (y - (cy - hh)) / (hh * 2);
          setPx(x, y, woodShade(x, y, 2.6 + v * 5.2, 0.55) === 2 ? BLACK : WHITE);
        }
      }
    }
  }

  function drawMirror(sy, glintPos) {
    const mcx = cx, mcy = 48;
    const rxOut = 39, ryOut = 36 * sy;
    const rxIn = 30.5, ryIn = 27.5 * sy;

    // Slight top crescent bevel thickness when tilted
    if (sy < 0.99) {
      const drop = (1 - sy) * 8;
      for (let y = Math.floor(mcy - ryOut - drop - 1); y <= Math.ceil(mcy + ryOut); y++) {
        for (let x = Math.floor(mcx - rxOut - 1); x <= Math.ceil(mcx + rxOut + 1); x++) {
          const dBack = sdEllipse(x, y, mcx, mcy - drop * 0.4, rxOut, ryOut + 1.2);
          if (dBack <= 0 && sdEllipse(x, y, mcx, mcy, rxOut, ryOut) > -1) {
            setPx(x, y, dBack > -2.3 ? BLACK : (bayer[y & 3][x & 3] < 10 ? BLACK : WHITE));
          }
        }
      }
    }

    const y0 = Math.max(0, Math.floor(mcy - ryOut - 1));
    const y1 = Math.min(size - 1, Math.ceil(mcy + ryOut + 1));
    const x0 = Math.max(0, Math.floor(mcx - rxOut - 1));
    const x1 = Math.min(size - 1, Math.ceil(mcx + rxOut + 1));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dOut = sdEllipse(x, y, mcx, mcy, rxOut, ryOut);
        if (dOut > 0) continue;
        if (dOut > -2.7) { setPx(x, y, BLACK); continue; }

        const dIn = sdEllipse(x, y, mcx, mcy, rxIn, ryIn);
        if (dIn > 0) {
          // Carved wooden oval frame with subtle bevel ridge
          if (dIn < 2.2) { setPx(x, y, BLACK); continue; }
          const ang = Math.atan2((y - mcy) / ryOut, (x - mcx) / rxOut);
          const lit = Math.cos(ang + 2.2) * 0.5 + 0.5;
          const midRidge = Math.abs(dIn - 5.2) < 1.1;
          if (midRidge && lit > 0.35) { setPx(x, y, WHITE); continue; }
          const d = 1.6 + (1 - lit) * 8.2 + ((x + y) % 5 === 0 ? 1.5 : 0);
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        } else {
          // Mirror glass surface: airy clean white with engraved reflection bands
          const diag = (x - mcx) * 0.72 + (y - mcy) * 0.68;
          let isBlack = false;
          // Crisp dark inner rim along upper-left edge (depth bevel)
          if (dIn > -2.6 && (x - mcx) + (y - mcy) < 10) isBlack = bayer[y & 3][x & 3] < 8;
          // Classic diagonal glass engraving sheen stripes
          else if (diag > 9 && diag < 22) isBlack = bayer[y & 3][x & 3] < 3.6;
          else if (diag >= 22 && diag < 32) isBlack = bayer[y & 3][x & 3] < 6.0;
          else if (diag >= 32) isBlack = bayer[y & 3][x & 3] < 2.8;
          else if (diag > -14 && diag < -6) isBlack = false;
          else if (diag <= -14) isBlack = bayer[y & 3][x & 3] < 1.6;
          // Subtle thin diagonal sparkle etching
          if (Math.abs(diag + 16) < 2.5 || Math.abs(diag + 3) < 4.5) isBlack = false;
          // Sweeping bright glint bar during animation
          if (glintPos !== null && Math.abs((x - mcx) + (y - mcy) * 0.55 - glintPos) < 5.5) {
            isBlack = false;
          }
          setPx(x, y, isBlack ? BLACK : WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const swing = pulse(t, 3, 23, 26, 45);
    const sy = 1 - swing * 0.14;
    const glintPos = (t >= 7 && t < 34) ? -38 + (t - 7) * 3.1 : null;

    drawMirror(sy, glintPos);

    const leftSlide = Math.round(9 * pulse(t, 22, 38, 49, 63));
    drawDrawer(51, 104, leftSlide);
    drawDrawer(105, 104, 0);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_mono;
},
function(){
const shoji_mono = (() => {
  // 障子　12fps・78コマ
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

  function makePanel(isFront) {
    const pw = 66, ph = 98;
    const buf = new Uint8Array(pw * ph);
    const frameX = 6, frameTop = 5, frameBot = 12;
    const cols = 4, rows = 7;
    const inW = pw - frameX * 2;
    const inH = ph - frameTop - frameBot;

    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const idx = y * pw + x;
        // Rounded outer corners by 1px
        const dOuter = sdRoundBox(x, y, (pw - 1) / 2, (ph - 1) / 2, pw / 2 - 0.5, ph / 2 - 0.5, 2.2);
        if (dOuter > 0) continue;
        if (dOuter > -2.3) { buf[idx] = 2; continue; }

        const inPaperX = x >= frameX && x < pw - frameX;
        const inPaperY = y >= frameTop && y < ph - frameBot;

        if (!inPaperX || !inPaperY) {
          // Outer wooden stile / kickplate rail
          let d = isFront ? 2.4 : 6.2;
          if (y >= ph - frameBot) {
            // Bottom wooden panel (koshi-ita) with crisp horizontal molding
            if (y === ph - frameBot || y === ph - frameBot + 1) { buf[idx] = 2; continue; }
            if (y === ph - frameBot + 2 && isFront) { buf[idx] = 1; continue; }
            const grain = Math.sin(y * 0.85 + Math.sin(x * 0.09) * 1.1) > 0.65 ? 2.6 : 0;
            d = (isFront ? 3.2 : 7.0) + (y - (ph - frameBot)) * 0.32 + grain;
          } else if (y < frameTop) {
            if (y === frameTop - 1) { buf[idx] = 2; continue; }
            d = isFront ? 2.0 : 5.8;
          } else {
            // Vertical outer stiles with grain
            if (x === frameX - 1 || x === pw - frameX) { buf[idx] = 2; continue; }
            const grain = Math.sin(x * 1.2 + Math.sin(y * 0.07) * 1.3) > 0.72 ? 2.5 : 0;
            // Subtle recessed handle indentation (hikite) on outer front stile
            if (isFront && x >= 1 && x <= 5 && y >= 42 && y <= 56) {
              const dh = sdRoundBox(x, y, 3.5, 49, 2.1, 6.2, 1.0);
              if (dh <= 0) { buf[idx] = dh > -1.2 ? 2 : (bayer[y & 3][x & 3] < 11 ? 2 : 1); continue; }
            }
            d = (isFront ? 2.8 : 6.4) + (x > pw / 2 ? 1.8 : 0) + grain;
          }
          buf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        } else {
          // Check lattice mullions (kumiko)
          const lx = x - frameX, ly = y - frameTop;
          const cellW = inW / cols, cellH = inH / rows;
          let onMullion = false;
          let edgeMullion = false;
          for (let c = 1; c < cols; c++) {
            const mx = c * cellW;
            const dist = Math.abs(lx - mx);
            if (dist < 1.35) onMullion = true;
            else if (dist < 2.15) edgeMullion = true;
          }
          for (let r = 1; r < rows; r++) {
            const my = r * cellH;
            const dist = Math.abs(ly - my);
            if (dist < 1.25) onMullion = true;
            else if (dist < 2.0) edgeMullion = true;
          }
          if (edgeMullion) { buf[idx] = 2; continue; }
          if (onMullion) {
            const d = isFront ? 2.4 : 6.2;
            buf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
            continue;
          }

          // Translucent washi paper with crisp diagonal soft light shadow
          const diag = (x / pw) * 0.65 + (y / ph) * 0.65;
          let d = isFront ? 0.0 : 1.8;
          if (diag > 0.72) d += (diag - 0.72) * (isFront ? 6.0 : 7.5);
          // Delicate horizontal paper fiber flecks
          if (((y * 7 + x * 3) & 31) === 0 && diag > 0.55) d += 2.2;
          // Crisp light cast shadow from upper/left mullion edge
          const rx = lx % cellW, ry = ly % cellH;
          if (rx < 2.6 || ry < 2.6) d += isFront ? 0.8 : 2.6;
          buf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }
    }
    return { w: pw, h: ph, buf };
  }

  const rearPanel = makePanel(false);
  const frontPanel = makePanel(true);

  const base = new Uint8Array(size * size);
  const railX0 = 14, railX1 = 141;

  function drawRail(yCenter, isTop) {
    const hh = 8.2;
    for (let y = Math.floor(yCenter - hh - 1); y <= Math.ceil(yCenter + hh + 1); y++) {
      for (let x = railX0; x <= railX1; x++) {
        const d = sdRoundBox(x, y, 77.5, yCenter, 63, hh, 2.8);
        if (d > 0) continue;
        const idx = y * size + x;
        if (d > -2.5) { base[idx] = 2; continue; }
        // Grooved track channels
        const grooveY = isTop ? yCenter + 4.8 : yCenter - 4.8;
        if (Math.abs(y - grooveY) < 1.3) { base[idx] = 2; continue; }
        // Crisp upper highlight edge
        if (y < yCenter - hh + 4.2) {
          base[idx] = bayer[y & 3][x & 3] < (x > 110 ? 2.2 : 0.4) ? 2 : 1;
        } else {
          const grain = Math.sin(y * 1.15 + Math.sin(x * 0.06) * 1.4) > 0.7 ? 3.2 : 0;
          const v = (y - (yCenter - hh)) / (hh * 2);
          base[idx] = bayer[y & 3][x & 3] < (3.4 + v * 5.2 + grain) ? 2 : 1;
        }
      }
    }
  }

  drawRail(26, true);
  drawRail(130, false);

  function blit(panel, ox, oy, dropShadow) {
    const { w, h, buf } = panel;
    if (dropShadow) {
      for (let y = 0; y < h; y++) {
        const ty = oy + y;
        if (ty < 0 || ty >= size) continue;
        for (let sx = w; sx < w + 6; sx++) {
          const tx = ox + sx;
          if (tx >= 20 && tx < 137 && bayer[ty & 3][tx & 3] < (11 - (sx - w) * 1.7)) {
            data[ty * size + tx] = BLACK;
          }
        }
      }
    }
    for (let y = 0; y < h; y++) {
      const ty = oy + y;
      if (ty < 0 || ty >= size) continue;
      for (let x = 0; x < w; x++) {
        const v = buf[y * w + x];
        if (!v) continue;
        const tx = ox + x;
        if (tx >= 0 && tx < size) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 78;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const open = pulse(t, 6, 31, 43, 70);
    const slideX = Math.round(48 * (0.5 - 0.5 * Math.cos(open * Math.PI)));

    // Subtle dark open void strip behind sliding shoji (left side)
    if (slideX > 1) {
      for (let y = 33; y < 123; y++) {
        for (let x = 18; x < 20 + slideX; x++) {
          if (bayer[y & 3][x & 3] < 13) data[y * size + x] = BLACK;
        }
      }
    }

    blit(rearPanel, 73, 29, false);
    blit(frontPanel, 18 + slideX, 29, true);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoji_mono;
},
function(){
const floorcushion_mono = (() => {
  // 座布団　12fps・60コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Isometric diamond cushion corners matching floorcushion_16bit
  const C_TOP = [104, 34];
  const C_RIGHT = [132, 86];
  const C_BOT = [48, 120];
  const C_LEFT = [20, 62];
  const CENTER = [77, 74];

  function bilerp(u, v) {
    // u: Left->Top, v: Left->Bot (square [0,1]x[0,1])
    const x0 = C_LEFT[0] + (C_TOP[0] - C_LEFT[0]) * u;
    const y0 = C_LEFT[1] + (C_TOP[1] - C_LEFT[1]) * u;
    const x1 = C_BOT[0] + (C_RIGHT[0] - C_BOT[0]) * u;
    const y1 = C_BOT[1] + (C_RIGHT[1] - C_BOT[1]) * u;
    return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
  }

  // Precompute static pillow image into offscreen grid (width=156, height=156)
  // Using inverse-ish parametric scan for crisp puffy silhouette
  const srcW = 156, srcH = 156;
  const cushion = new Uint8Array(srcW * srcH);

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Curved puffy outer polygon matching slight pillow bow along each edge
  function buildPuffyPoly(tScale, yDrop) {
    const pts = [];
    const steps = 8;
    const edges = [
      [C_TOP, C_RIGHT, [14, -7]],
      [C_RIGHT, C_BOT, [9, 13]],
      [C_BOT, C_LEFT, [-12, 9]],
      [C_LEFT, C_TOP, [-9, -12]]
    ];
    for (const [a, b, n] of edges) {
      for (let i = 0; i < steps; i++) {
        const s = i / steps;
        const puff = Math.sin(s * Math.PI) * 7.5;
        pts.push([
          CENTER[0] + ((a[0] + (b[0] - a[0]) * s + n[0] * puff / 14) - CENTER[0]) * tScale,
          CENTER[1] + ((a[1] + (b[1] - a[1]) * s + n[1] * puff / 14) - CENTER[1]) * tScale + yDrop
        ]);
      }
    }
    return pts;
  }

  const topPoly = buildPuffyPoly(1.0, 0);
  const fullPoly = buildPuffyPoly(1.01, 6);
  // Union silhouette polygon for clean single outer border
  const tassels = [
    [C_TOP[0] + 6, C_TOP[1] - 4, C_TOP[0] - 2, C_TOP[1] + 2],
    [C_RIGHT[0] + 8, C_RIGHT[1] + 2, C_RIGHT[0] - 1, C_RIGHT[1] + 1],
    [C_BOT[0] - 6, C_BOT[1] + 6, C_BOT[0] + 2, C_BOT[1] - 1],
    [C_LEFT[0] - 7, C_LEFT[1] - 2, C_LEFT[0] + 2, C_LEFT[1] + 2]
  ];

  // Combine outer top and bottom thick gusset SDF
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const dTop = polyDist(x, y, topPoly);
      const dLow = polyDist(x, y, fullPoly);
      const dGusset = Math.max(dTop, dLow);
      const idx = y * srcW + x;

      // Corner tassels first (behind or sticking out corners)
      let inTassel = false;
      for (const [tx, ty, ax, ay] of tassels) {
        const dt = distSeg(x, y, ax, ay, tx, ty);
        const cap = Math.hypot(x - tx, y - ty);
        if (dt < 4.5 || cap < 5.0) {
          if (dt > 2.2 && cap > 2.8) cushion[idx] = 2;
          else cushion[idx] = bayer[y & 3][x & 3] < (cap < 3.0 ? 5.5 : 10.5) ? 2 : 1;
          inTassel = true;
          break;
        }
      }

      if (dGusset < 0) continue;
      if (dGusset < 2.8) { cushion[idx] = 2; continue; }

      // Side gusset band (thick front-lower pillow edge)
      if (dTop < 0 && dLow >= 0) {
        const seam = Math.abs(dTop);
        const isLit = x < CENTER[0] + 10;
        let d = isLit ? 9.5 : 12.8;
        if (seam < 1.8) d = 14.5;
        // Woodcut cross-lines
        if (((x - y) & 3) === 0 && isLit) d -= 3.5;
        cushion[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        continue;
      }

      // Top puffed face of indigo zabuton
      const dx = x - CENTER[0], dy = y - CENTER[1];
      const rad = Math.hypot(dx / 1.15, dy * 1.1);
      const ang = Math.atan2(dy, dx);

      // Center tuft indent shadow + crisp stitched X knot
      if (rad < 10.5) {
        const dKnot1 = distSeg(x, y, CENTER[0] - 4, CENTER[1] - 2.5, CENTER[0] + 4, CENTER[1] + 2.5);
        const dKnot2 = distSeg(x, y, CENTER[0] - 4, CENTER[1] + 2.5, CENTER[0] + 4, CENTER[1] - 2.5);
        if (dKnot1 < 1.8 || dKnot2 < 1.8) {
          cushion[idx] = 1; // crisp white decorative knot thread
          continue;
        }
        if (dKnot1 < 3.0 || dKnot2 < 3.0) { cushion[idx] = 2; continue; }
        cushion[idx] = bayer[y & 3][x & 3] < (13.0 - rad * 0.4) ? 2 : 1;
        continue;
      }

      // Base indigo engraving tone: airy bright upper-left highlight, deeper lower-right
      const lit = clamp((-dx * 0.55 - dy * 0.85) / 55 + 0.5, 0, 1);
      let density = 4.2 + (1 - lit) * 6.8;

      // Subtle curved cloth crease lines radiating from central tuft
      const crease = Math.sin(ang * 4.0 + rad * 0.04) * Math.sin(ang * 2.0 - 0.5);
      if (rad < 36 && crease > 0.65) density += 4.2;
      if (rad < 32 && crease < -0.65) density -= 2.8;

      // Bright soft puff highlight arc around upper-left quadrant
      if (rad > 16 && rad < 40 && dy < 4 && dx < 18) {
        const hl = 1 - Math.abs(rad - 27) / 14;
        if (hl > 0) density -= hl * 4.2;
      }
      // Crisp bright seam piping highlight near lower-front edge
      if (dTop < 6.0 && y > CENTER[1]) density = (dTop < 3.8) ? 11.5 : 3.0;
      else if (dTop < 5.0 && y <= CENTER[1]) density = 1.6;

      // Delicate diagonal woven indigo hatching texture
      if (((x + y * 2) & 7) === 0 && density > 4.0 && density < 11.0) density += 1.6;

      cushion[idx] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const sink = pulse(t, 6, 21, 29, 46) - 0.17 * pulse(t, 43, 48, 50, 55);

    for (let x = 0; x < srcW; x++) {
      // Center dips downward, outer corners lift gently up
      const dyOff = Math.round((Math.cos((x - CENTER[0]) / 20) * 5.2 + 1.8) * sink);
      for (let y = 0; y < srcH; y++) {
        const v = cushion[y * srcW + x];
        if (!v) continue;
        const ty = y + dyOff;
        if (ty >= 1 && ty < size - 1) {
          data[ty * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floorcushion_mono;
},
function(){
const roundfan_mono = (() => {
  // うちわ　12fps・48コマ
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
  function sdEllipse(px, py, cx, cy, rx, ry) {
    return (Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) * Math.min(rx, ry);
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  const sw = 116, sh = 136;
  const spr = new Uint8Array(sw * sh);
  const cx = 58, headCy = 48;

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = y * sw + x;
      let col = 0;

      if (y >= 92 && y <= 132) {
        const dH = sdRoundBox(x, y, cx, 112, 6.2, 20.5, 4.2);
        if (dH <= 0) {
          if (dH > -2.6) col = 2;
          else if (y > 125) col = 2;
          else {
            const u = (x - (cx - 6)) / 12;
            const d = u < 0.36 ? 0.4 : 3.0 + (u - 0.3) * 10.5;
            col = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        }
      }

      const ny = (y - headCy) / 42;
      const taper = y > headCy ? 1 - Math.pow(clamp(ny, 0, 1), 1.8) * 0.24 : 1 + Math.pow(clamp(-ny, 0, 1), 1.8) * 0.04;
      const dHead = sdEllipse(x, y, cx, headCy, 49 * taper, 42.5);
      const dNeck = sdRoundBox(x, y, cx, 89, 10 + Math.max(0, 90 - y) * 1.4, 8, 5);
      const dFan = Math.min(dHead, y > 78 && y < 96 ? dNeck : 99);

      if (dFan <= 0) {
        if (dFan > -2.8) col = 2;
        else if (dFan > -4.6 && y > 68) {
          col = bayer[y & 3][x & 3] < 8 ? 2 : 1;
        } else {
          const dx = x - cx, dy = y - 87;
          const dist = Math.hypot(dx, dy);
          const ang = Math.atan2(dx, -dy);

          const u = x / sw, v = y / 92;
          let density = 0.2 + Math.max(0, u - 0.22) * 2.1 + Math.max(0, v - 0.25) * 1.4;
          if (u < 0.34 && v < 0.56) density = 0.0;

          if (dist < 22 && Math.abs(ang) < 1.15) {
            density = 4.0 + (dx > 4 ? 3.0 : 0);
          }
          // Crisp evenly spaced radiating bamboo ribs
          if (Math.abs(ang) < 1.12 && dist > 10 && dist < 81) {
            const numRibs = 13;
            const ribPos = ((ang + 1.12) / 2.24) * numRibs;
            const distRib = Math.abs(ribPos - Math.round(ribPos)) * (dist * 2.24 / numRibs);
            if (distRib < (dist < 32 ? 1.05 : 0.72)) {
              density = Math.max(density, dist < 34 ? 10.5 : 6.2);
            }
          }
          if (dFan > -6.5 && dx > 12) density += 2.6;
          col = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }

      const dKnot = sdRoundBox(x, y, cx, 94.5, 8.2, 4.6, 3.0);
      if (dKnot <= 0) {
        if (dKnot > -2.3) col = 2;
        else if (Math.abs(y - 94.5) < 1.6 && Math.abs(x - cx) < 3.6) col = 1;
        else col = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
      }
      spr[idx] = col;
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);
    const phase = t * Math.PI / 12;
    const angle = Math.sin(phase);
    const width = 0.84 + 0.16 * Math.cos(phase * 2);
    const pivotY = 104, ox = 78, oy = 12;

    for (let y = 0; y < sh; y++) {
      const scale = width + (1 - width) * clamp((y - 68) / 24, 0, 1);
      const xBend = Math.round((pivotY - y) * (0.17 * angle) + Math.pow(Math.max(0, 74 - y), 2) * 0.0022 * Math.cos(phase));
      const left = Math.floor(-cx * scale);
      const right = Math.ceil((sw - 1 - cx) * scale);
      const ty = oy + y;
      if (ty < 1 || ty >= size - 1) continue;
      for (let i = left; i <= right; i++) {
        const sx = Math.round(i / scale) + cx;
        if (sx < 0 || sx >= sw) continue;
        const v = spr[y * sw + sx];
        if (!v) continue;
        const tx = ox + i + xBend;
        if (tx >= 1 && tx < size - 1) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundfan_mono;
},
function(){
const shoehorn_mono = (() => {
  // 靴べら　12fps・60コマ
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

  // Full diagonal sweep spanning ~80% occupancy (margin >= 14px everywhere)
  const ax = 28, ay = 128;
  const bx = 128, by = 28;
  const vx = bx - ax, vy = by - ay;
  const len = Math.hypot(vx, vy);
  const ux = vx / len, uy = vy / len;
  const nx = -uy, ny = ux;
  const pivotX = 96, pivotY = 58;

  function halfWidthAt(s) {
    const t = clamp(s / len, 0, 1);
    if (t < 0.14) return Math.sqrt(Math.max(0, 1 - Math.pow((0.14 - t) / 0.14, 2))) * 24.5;
    if (t > 0.90) return Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.90) / 0.10, 2))) * 13.5;
    const u = (t - 0.14) / 0.76;
    return 24.5 * Math.pow(1 - u, 1.35) + 13.5 * Math.pow(u, 0.72) - Math.sin(u * Math.PI) * 6.4;
  }

  const holeX = ax + ux * (len - 15), holeY = ay + uy * (len - 15);

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const a = t * Math.PI / 30;
    const roll = Math.sin(a) * 0.048;
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const sheenPos = 0.20 + 0.60 * (0.5 + 0.5 * Math.sin(a));

    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const px = pivotX + dx * cr + dy * sr;
        const py = pivotY - dx * sr + dy * cr;
        const rx = px - ax, ry = py - ay;
        const s = rx * ux + ry * uy;
        if (s < -3 || s > len + 3) continue;
        const d = rx * nx + ry * ny;
        if (Math.abs(d) > 27) continue;

        const dHole = Math.hypot(px - holeX, py - holeY);
        if (dHole < 5.4) continue;

        const hw = halfWidthAt(s);
        const endDist = s < 0 ? -s : s > len ? s - len : 0;
        const inside = hw - Math.hypot(d, endDist);
        if (inside < 0) continue;

        const idx = y * size + x;
        if (inside < 2.9 || dHole < 8.1) { data[idx] = BLACK; continue; }

        const u = clamp(s / len, 0, 1);
        const wNorm = clamp(d / Math.max(1, hw), -1, 1);

        let density = 4.6 - wNorm * 4.2;
        if (u < 0.48) {
          density += Math.sin(wNorm * Math.PI * 0.5) * 3.0;
          if (wNorm > 0.45 && wNorm < 0.85) density -= 3.4;
          if (wNorm < -0.25) density += 2.8;
        } else {
          density += (0.5 - wNorm) * 2.5;
        }
        const grain = Math.sin(d * 0.82 + Math.sin(s * 0.08) * 1.4);
        if (grain > 0.72) density += 3.0;
        else if (grain < -0.80) density -= 1.2;

        const glossDist = Math.abs(u - sheenPos);
        if (glossDist < 0.14 && wNorm > -0.25 && wNorm < 0.65) {
          density -= (1 - glossDist / 0.14) * 6.8;
        }
        if (wNorm > 0.66 && u < 0.85) density = Math.min(density, 0.8);
        if (wNorm < -0.62) density += 3.5;

        data[idx] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoehorn_mono;
},
function(){
const contactcase_mono = (() => {
  // コンタクトレンズケース　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    return (Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) * Math.min(rx, ry);
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  const lcx = 46, rcx = 110, wcy = 83;
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let col = 0;

      // White molded twin-well plastic base (two joined rounded ovals + bridge)
      const dBaseL = sdEllipse(x, y, lcx, wcy + 5, 34, 29);
      const dBaseR = sdEllipse(x, y, rcx, wcy + 5, 34, 29);
      const dBridge = sdRoundBox(x, y, 78, wcy + 6, 30, 18, 8);
      const dBase = Math.min(dBaseL, dBaseR, dBridge);
      if (dBase <= 0) {
        if (dBase > -2.7) col = 2;
        else {
          const v = (y - (wcy - 22)) / 54;
          let d = v < 0.45 ? 0.0 : (v - 0.45) * 8.5;
          if (x > 116) d += 2.0;
          if (y > wcy + 23) d += 3.5;
          col = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }

      // Left closed cap (ribbed cool blue tone -> crisp mid-tone woodcut cylinder)
      const dCapLTop = sdEllipse(x, y, lcx, wcy - 4, 29.5, 22);
      const dCapLSide = sdEllipse(x, y, lcx, wcy + 4, 29.5, 22);
      const dCapL = Math.min(dCapLTop, dCapLSide, (x >= lcx - 29.5 && x <= lcx + 29.5 && y >= wcy - 4 && y <= wcy + 4) ? -1 : 99);
      if (dCapL <= 0) {
        if (dCapL > -2.7) col = 2;
        else if (dCapLTop > 0) {
          // Ribbed cylindrical skirt side
          const ang = Math.acos(clamp((x - lcx) / 29.5, -1, 1));
          const rib = Math.sin(ang * 16) > 0.25 ? 4.5 : -1.0;
          const u = (x - (lcx - 29.5)) / 59;
          const d = 6.5 + (u > 0.55 ? 4.0 : 0) + rib;
          col = bayer[y & 3][x & 3] < d ? 2 : 1;
        } else {
          // Top dome of left cap (bright highlight ring + fine stipple)
          if (dCapLTop > -2.1 && y > wcy - 2) { col = 2; }
          else {
            const dx = (x - (lcx - 6)) / 26, dy = (y - (wcy - 9)) / 18;
            const r2 = dx * dx + dy * dy;
            let d = 2.6 + r2 * 4.2;
            // Embossed concentric cap ring line
            if (Math.abs(sdEllipse(x, y, lcx, wcy - 4, 18, 13)) < 1.1) d = 12.0;
            // Clean white curved specular arc
            if (r2 < 0.22) d = 0.0;
            col = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        }
      }

      // Right open well collar & saline water interior (covered when right cap is closed)
      const dRimR = sdEllipse(x, y, rcx, wcy - 3, 28, 20.5);
      const dWellIn = sdEllipse(x, y, rcx, wcy - 2, 22, 15.5);
      if (dRimR <= 0) {
        if (dRimR > -2.5) col = 2;
        else if (dWellIn > 0) {
          // White inner rim lip
          col = dWellIn < 1.9 ? 2 : (bayer[y & 3][x & 3] < (y > wcy - 2 ? 2.5 : 0.4) ? 2 : 1);
        } else {
          // Saline liquid well: soft engraved crescent water shadow + glistening white meniscus
          const dy = (y - (wcy - 2)) / 15.5;
          const dx = (x - rcx) / 22;
          const d = 1.6 + (dy < -0.25 ? 6.5 : 0) + Math.abs(dx) * 3.0;
          col = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }

      base[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawRightCapClosed(sy) {
    const cy = wcy - 14 + 10 * sy;
    const rx = 29.5, ry = Math.max(4, 22 * sy);
    const drop = Math.max(2, 8 * sy);
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 1, Math.ceil(cy + ry + drop + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = rcx - 31; x <= rcx + 31; x++) {
        const dTop = sdEllipse(x, y, rcx, cy, rx, ry);
        const dSide = sdEllipse(x, y, rcx, cy + drop, rx, ry);
        const dCap = Math.min(dTop, dSide, (x >= rcx - rx && x <= rcx + rx && y >= cy && y <= cy + drop) ? -1 : 99);
        if (dCap > 0) continue;
        if (dCap > -2.6) { setPx(x, y, BLACK); continue; }
        if (dTop > 0) {
          const ang = Math.acos(clamp((x - rcx) / rx, -1, 1));
          const rib = Math.sin(ang * 16) > 0.25 ? 4.5 : -0.8;
          setPx(x, y, bayer[y & 3][x & 3] < (7.8 + rib) ? BLACK : WHITE);
        } else {
          if (dTop > -2.0 && y > cy + 1) { setPx(x, y, BLACK); continue; }
          const dx = (x - (rcx - 6)) / 24, dy = (y - (cy - 4 * sy)) / Math.max(2, 16 * sy);
          const r2 = dx * dx + dy * dy;
          // Distinct striped/darker stipple than left cap (differentiating rose vs blue)
          let d = 5.2 + r2 * 4.0 + (((x + y) & 3) === 0 ? 1.8 : 0);
          if (Math.abs(sdEllipse(x, y, rcx, cy, 18, Math.max(2, 13 * sy))) < 1.1) d = 12.0;
          if (r2 < 0.20) d = 0.0;
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }
  }

  function drawRightCapOpen(openAmt) {
    // Flipped upright behind the right well
    const ry = Math.max(5, 22 * openAmt);
    const cy = wcy - 22 - ry * 0.72;
    const rx = 28.5;
    for (let y = Math.max(0, Math.floor(cy - ry - 2)); y <= Math.min(size - 1, Math.ceil(cy + ry + 2)); y++) {
      for (let x = rcx - 30; x <= rcx + 30; x++) {
        const d = sdEllipse(x, y, rcx, cy, rx, ry);
        if (d > 0) continue;
        if (d > -2.6) { setPx(x, y, BLACK); continue; }
        const di = sdEllipse(x, y, rcx, cy, rx - 5.5, Math.max(2, ry - 4.5));
        if (di > 0) {
          setPx(x, y, bayer[y & 3][x & 3] < (di < 1.8 ? 14 : 6.0) ? BLACK : WHITE);
        } else {
          // Inside of opened cap: soft light concentric rings
          const ring = Math.abs(di + 5) < 1.2 ? 10 : 2.2;
          const glint = (x < rcx + 4 && y < cy + 2) ? 0.0 : ring;
          setPx(x, y, bayer[y & 3][x & 3] < glint ? BLACK : WHITE);
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy - 1, BLACK); setPx(cx + i, cy + 1, BLACK);
      setPx(cx - 1, cy + i, BLACK); setPx(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, WHITE);
      setPx(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const open = pulse(t, 8, 30, 44, 66);
    if (open < 0.55) {
      drawRightCapClosed(Math.max(0.18, 1 - open * 1.58));
    } else {
      drawRightCapOpen((open - 0.5) * 2);
      if (open > 0.80) {
        const dx = Math.round(5 * Math.sin(t * Math.PI / 12));
        // Subtle water surface glint line + sparkle inside well
        drawSparkle(rcx + dx, wcy - 2, 5);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return contactcase_mono;
},
function(){
const lashcurler_mono = (() => {
  // ビューラー　12fps・54コマ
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
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  // Curved upper silver head frame & vertical side struts
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let col = 0;

      // Upper arch bow centered at cx, dipping down at center and curving back around top
      const dx = (x - cx) / 36;
      if (Math.abs(dx) <= 1.08) {
        const archY = 26 + dx * dx * 12;
        const distArch = Math.abs(y - archY);
        if (distArch <= 6.2 && Math.abs(dx) <= 1.02) {
          if (distArch > 3.6) col = 2;
          else if (y < archY - 0.5 && x < cx + 10) col = 1; // crisp chrome highlight
          else col = bayer[y & 3][x & 3] < (x > cx + 8 ? 6.5 : 2.8) ? 2 : 1;
        }
        // Lower fixed saddle curve beneath rubber channel
        const botY = 74 + dx * dx * 8;
        const distBot = Math.abs(y - botY);
        if (distBot <= 5.6 && Math.abs(dx) <= 0.92) {
          if (distBot > 3.2) col = 2;
          else if (y < botY - 0.6) col = 1;
          else col = bayer[y & 3][x & 3] < 6.0 ? 2 : 1;
        }
      }

      // Left & right chrome side struts connecting upper arch down to lower saddle
      for (const side of [-1, 1]) {
        const dStrut = sdSeg(x, y, cx + side * 34, 38, cx + side * 28, 79);
        if (dStrut <= 5.5) {
          if (dStrut > 3.1) col = 2;
          else {
            const onLit = (x - (cx + side * 31)) < -0.2;
            col = onLit ? 1 : (bayer[y & 3][x & 3] < 6.5 ? 2 : 1);
          }
        }
      }

      // Small central collar yoke just above pivot rivet
      const dYoke = sdRoundBox(x, y, cx, 84, 10, 5.2, 3);
      if (dYoke <= 0) col = dYoke > -2.3 ? 2 : (bayer[y & 3][x & 3] < (y < 83 ? 2.0 : 8.5) ? 2 : 1);

      base[idx] = col;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawPressBar(dy) {
    // Vertical chrome plunger rod + curved black rubber press bar
    for (let y = 50 + dy; y <= 84; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = Math.abs(x - cx);
        if (dx > 5.0) continue;
        if (dx > 2.7) setPx(x, y, BLACK);
        else setPx(x, y, x < cx ? WHITE : (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE));
      }
    }
    for (let x = cx - 30; x <= cx + 30; x++) {
      const u = (x - cx) / 29;
      if (Math.abs(u) > 1.03) continue;
      const barY = 48 + u * u * 8 + dy;
      for (let y = Math.floor(barY - 9); y <= Math.ceil(barY + 9); y++) {
        const dyB = y - barY;
        if (Math.abs(dyB) > 7.8) continue;
        if (Math.abs(dyB) > 5.2 || Math.abs(u) > 0.96) { setPx(x, y, BLACK); continue; }
        if (dyB < 0.0) {
          // Black rubber eyelash pad with crisp white top sheen line
          if (Math.abs(dyB + 3.0) < 1.0 && Math.abs(u) < 0.72) setPx(x, y, WHITE);
          else setPx(x, y, bayer[y & 3][x & 3] < 13.5 ? BLACK : WHITE);
        } else {
          // Silver steel cradle under pad
          setPx(x, y, dyB < 2.0 ? WHITE : (bayer[y & 3][x & 3] < 5.0 ? BLACK : WHITE));
        }
      }
    }
  }

  function drawArm(side, angle) {
    // Arm rod extending diagonally down from pivot rivet to circular finger ring
    const pivX = cx, pivY = 81;
    const c = Math.cos(angle), s = Math.sin(angle);
    const ringLx = side * 28, ringLy = 34;

    const ringX = pivX + ringLx * c - ringLy * s;
    const ringY = pivY + ringLx * s + ringLy * c;
    const neckX = pivX + (side * 16) * c - 20 * s;
    const neckY = pivY + (side * 16) * s + 20 * c;

    const y0 = Math.max(0, Math.floor(Math.min(pivY, ringY - 26)));
    const y1 = Math.min(size - 1, Math.ceil(Math.max(pivY, ringY + 26)));
    const x0 = Math.max(0, Math.floor(Math.min(pivX, ringX - 26)));
    const x1 = Math.min(size - 1, Math.ceil(Math.max(pivX, ringX + 26)));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dSeg = sdSeg(x, y, pivX, pivY, neckX, neckY);
        const dRing = Math.abs(Math.hypot(x - ringX, y - ringY) - 18.5);
        const onArm = dSeg <= 5.2;
        const onRing = dRing <= 5.6;
        if (!onArm && !onRing) continue;
        const border = (onArm && dSeg > 2.8 && (!onRing || dRing > 3.2)) || (onRing && dRing > 3.2 && (!onArm || dSeg > 2.8));
        if (border) { setPx(x, y, BLACK); continue; }
        // Chrome shading: crisp bright left/upper specular strip, subtle stipple right/lower
        const ang = Math.atan2(y - ringY, x - ringX);
        const lit = onArm ? (x < neckX + 1.5) : (Math.cos(ang + 2.2) > -0.15);
        setPx(x, y, lit ? WHITE : (bayer[y & 3][x & 3] < 6.0 ? BLACK : WHITE));
      }
    }
  }

  function drawPivot() {
    const pivX = cx, pivY = 81;
    for (let y = pivY - 11; y <= pivY + 11; y++) {
      for (let x = pivX - 11; x <= pivX + 11; x++) {
        const d = Math.hypot(x - pivX, y - pivY);
        if (d > 9.5) continue;
        if (d > 6.8) { setPx(x, y, BLACK); continue; }
        if (d < 3.6) {
          setPx(x, y, (x < pivX && y < pivY) ? WHITE : BLACK);
          continue;
        }
        const lit = (x - pivX) + (y - pivY) < 0;
        setPx(x, y, lit ? WHITE : (bayer[y & 3][x & 3] < 7.5 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const squeeze = pulse(t, 8, 19, 28, 41);
    drawPressBar(-Math.round(squeeze * 11));
    drawArm(-1, -0.16 * squeeze);
    drawArm(1, 0.16 * squeeze);
    drawPivot();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lashcurler_mono;
},
function(){
const mascara_mono = (() => {
  // マスカラ　12fps・72コマ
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

  const cx = 78;

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawTube(dy) {
    const ty = 101 + dy;
    const hw = 16.5, hh = 26.5;

    // Threaded open bottle neck above tube
    for (let y = Math.floor(ty - hh - 13); y <= Math.floor(ty - hh + 2); y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const d = sdRoundBox(x, y, cx, ty - hh - 6, 11.2, 6.8, 2);
        if (d > 0) continue;
        if (d > -2.3) { setPx(x, y, BLACK); continue; }
        const thread = ((y - (ty - hh - 13)) % 4 === 0);
        if (thread) { setPx(x, y, BLACK); continue; }
        setPx(x, y, x < cx - 1 ? WHITE : (bayer[y & 3][x & 3] < 6 ? BLACK : WHITE));
      }
    }

    // Main glossy black cylindrical body
    for (let y = Math.floor(ty - hh - 1); y <= Math.ceil(ty + hh + 1); y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const d = sdRoundBox(x, y, cx, ty, hw, hh, 4.5);
        if (d > 0) continue;
        if (d > -2.7) { setPx(x, y, BLACK); continue; }

        // Thin bright gold collar band near top of tube
        if (y >= ty - hh + 2.8 && y <= ty - hh + 8.6) {
          if (y > ty - hh + 7.2) { setPx(x, y, BLACK); continue; }
          const u = (x - (cx - hw)) / (hw * 2);
          setPx(x, y, (u > 0.18 && u < 0.48) ? WHITE : (bayer[y & 3][x & 3] < (u > 0.7 ? 7.5 : 2.8) ? BLACK : WHITE));
          continue;
        }

        // Sleek glossy black lacquer cylinder with crisp white vertical specular reflection bar
        const u = (x - (cx - hw)) / (hw * 2);
        if (u > 0.18 && u < 0.34 && y < ty + hh - 4) {
          setPx(x, y, WHITE);
        } else if (u >= 0.34 && u < 0.42 && y < ty + hh - 4) {
          setPx(x, y, bayer[y & 3][x & 3] < 5 ? BLACK : WHITE);
        } else if (u > 0.78 && u < 0.85 && y < ty + hh - 6) {
          setPx(x, y, bayer[y & 3][x & 3] < 7 ? BLACK : WHITE);
        } else {
          setPx(x, y, bayer[y & 3][x & 3] < 13.8 ? BLACK : WHITE);
        }
      }
    }
  }

  function drawWand(shiftY, angle) {
    // Wand pivot near center of cap collar so tilt leans gently right
    const pivX = cx, pivY = 64;
    const c = Math.cos(angle), s = Math.sin(angle);

    // Bounding scan covering cap + stem + spiral bristle brush
    for (let y = 8; y < size - 8; y++) {
      for (let x = 22; x < size - 22; x++) {
        // Inverse transform relative to shifted wand frame
        const lx = (x - pivX) * c + (y - (pivY + shiftY)) * s;
        const ly = -(x - pivX) * s + (y - (pivY + shiftY)) * c;

        // Long cylindrical purple cap (ly in [-48, -1])
        const dCap = sdRoundBox(lx, ly, 0, -24, 16.5, 24.5, 4.5);
        if (dCap <= 0) {
          if (dCap > -2.7) { setPx(x, y, BLACK); continue; }
          // Lower gold collar stripe
          if (ly > -6.8) {
            if (ly < -5.8) { setPx(x, y, BLACK); continue; }
            const u = (lx + 16.5) / 33;
            setPx(x, y, (u > 0.18 && u < 0.46) ? WHITE : (bayer[y & 3][x & 3] < (u > 0.7 ? 7.5 : 2.6) ? BLACK : WHITE));
            continue;
          }
          // Purple satin finish rendered as medium-dark engraved tone with crisp white vertical sheen
          const u = (lx + 16.5) / 33;
          if (u > 0.17 && u < 0.34) setPx(x, y, WHITE);
          else if (u >= 0.34 && u < 0.46) setPx(x, y, bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE);
          else if (u > 0.68 && u < 0.78) setPx(x, y, bayer[y & 3][x & 3] < 7.0 ? BLACK : WHITE);
          else setPx(x, y, bayer[y & 3][x & 3] < (8.5 + (u > 0.5 ? 2.5 : 0)) ? BLACK : WHITE);
          continue;
        }

        // Slender vertical metal wand shaft (ly in [0, 14])
        if (ly >= 0 && ly <= 14 && Math.abs(lx) <= 4.2) {
          if (Math.abs(lx) > 2.2) setPx(x, y, BLACK);
          else setPx(x, y, lx < -0.2 ? WHITE : (bayer[y & 3][x & 3] < 7 ? BLACK : WHITE));
          continue;
        }

        // Tapered spiral black bristle brush (ly in [13, 41])
        if (ly >= 13 && ly <= 41) {
          const v = (ly - 13) / 28;
          const taper = v > 0.78 ? 1 - (v - 0.78) * 3.0 : 1.0;
          const wave = Math.sin(ly * 1.15 + lx * 0.45);
          const rx = (6.8 + wave * 2.4) * taper;
          if (Math.abs(lx) <= rx) {
            // Crisp black bristle tufts with delicate white tooth gaps
            const core = Math.abs(lx) < 2.2;
            if (core) setPx(x, y, WHITE);
            else if (wave > -0.35 || Math.abs(lx) > rx - 1.5) setPx(x, y, BLACK);
            else setPx(x, y, bayer[y & 3][x & 3] < 10 ? BLACK : WHITE);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    data.fill(0);

    const lift = pulse(t, 7, 27, 39, 58);
    const lean = pulse(t, 25, 33, 35, 42);
    const pull = lift * 36;
    const tubeDrop = Math.round(pull * 0.45);
    const wandShift = Math.round(tubeDrop - pull + 14);

    drawWand(wandShift, lean * 0.27);
    drawTube(tubeDrop);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mascara_mono;
},
function(){
const corkscrew_mono = (() => {
  // コルク抜き　12fps・60コマ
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
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  const cx = 78;

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function disk(x0, y0, r, colFn) {
    const ri = Math.ceil(r);
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= r * r + 0.3) {
          const x = Math.round(x0 + i), y = Math.round(y0 + j);
          setPx(x, y, colFn(x, y, i, j, r));
        }
      }
    }
  }

  function drawHelix(turn, frontPass) {
    const steps = 260;
    for (let pass = 0; pass < 2; pass++) {
      const isOutline = pass === 0;
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const theta = u * 7.2 * Math.PI + turn * 1.65;
        const depth = Math.cos(theta);
        if ((depth > 0) !== frontPass) continue;

        const r = Math.min(16.5, 4 + u * 26, (1 - u) * 78);
        const x = cx + r * Math.sin(theta);
        const y = 58 + u * 80 + depth * 1.6;
        const thick = (1 - Math.max(0, u - 0.85) * 4.5) * (isOutline ? 5.6 : 3.2);
        if (thick <= 0.5) continue;

        if (isOutline) {
          disk(x, y, thick, () => BLACK);
        } else {
          disk(x, y, thick, (px, py, i, jj) => {
            if (!frontPass) return bayer[py & 3][px & 3] < 10.5 ? BLACK : WHITE;
            // Bright shifting steel specular highlight along front coils
            if (jj < 0.0 && depth > 0.3) return WHITE;
            return bayer[py & 3][px & 3] < (3.8 + (1 - depth) * 5.2) ? BLACK : WHITE;
          });
        }
      }
    }
  }

  function drawHandleAndCollar(turn) {
    const slope = 0.125 * turn;

    // Short cylindrical silver metal ferrule collar below handle center
    for (let y = 42; y <= 63; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const tiltY = y - Math.round((x - cx) * slope * 0.4);
        const d = sdRoundBox(x, tiltY, cx, 53, 10.5, 8.2, 3.0);
        if (d > 0) continue;
        if (d > -2.6) { setPx(x, y, BLACK); continue; }
        const u = (x - (cx - 10.5)) / 21;
        if (u > 0.18 && u < 0.44) setPx(x, y, WHITE);
        else setPx(x, y, bayer[y & 3][x & 3] < (u > 0.65 ? 9.5 : 4.2) ? BLACK : WHITE);
      }
    }

    // Thick rounded wooden T-bar handle
    for (let x = 14; x <= size - 14; x++) {
      const yShift = (x - cx) * slope;
      // Gently thicker rounded wooden ends
      const u = (x - cx) / 57;
      if (Math.abs(u) > 1.04) continue;
      const bulb = 12.2 + Math.pow(Math.abs(u), 2.2) * 3.8;
      const yCenter = 34 + yShift;
      const y0 = Math.floor(yCenter - bulb - 2);
      const y1 = Math.ceil(yCenter + bulb + 2);
      for (let y = y0; y <= y1; y++) {
        const d = sdRoundBox(x, y - yShift, cx, 34, 57, bulb, 11.5);
        if (d > 0) continue;
        if (d > -2.8) { setPx(x, y, BLACK); continue; }

        // Turned shoulder rings near each wooden knob end
        const v = (y - yShift - (34 - bulb)) / (bulb * 2);
        const onRing = Math.abs(Math.abs(x - cx) - 34) < 1.8;
        if (onRing) { setPx(x, y, BLACK); continue; }

        let density = 1.6 + v * 7.8;
        // Crisp bright wooden sheen on top ridge
        if (v < 0.30) density = 0.0;
        // Woodgrain engraving lines curving lengthwise
        const grain = Math.sin(v * 18 + Math.sin(x * 0.08) * 1.4);
        if (grain > 0.72 && v > 0.25) density += 3.5;
        // Darker curved end caps
        if (Math.abs(u) > 0.85) density += 3.0;
        setPx(x, y, bayer[y & 3][x & 3] < density ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const turn = Math.sin(t * Math.PI / 30);
    drawHelix(turn, false);
    drawHelix(turn, true);
    drawHandleAndCollar(turn);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return corkscrew_mono;
},
function(){
const pipingbag_mono = (() => {
  // 絞り袋　12fps・54コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const ux = Math.SQRT1_2, uy = Math.SQRT1_2;
  const nx = -Math.SQRT1_2, ny = Math.SQRT1_2;

  function drawCream(scale) {
    if (scale < 0.08) return;
    const cx = 109 + scale * 14;
    const cy = 109 + scale * 13;
    const maxR = 19 * scale;
    const y0 = Math.max(0, Math.floor(cy - maxR - 4));
    const y1 = Math.min(size - 1, Math.ceil(cy + maxR + 4));
    const x0 = Math.max(0, Math.floor(cx - maxR - 4));
    const x1 = Math.min(size - 1, Math.ceil(cx + maxR + 4));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const lobe = 1.0 + 0.17 * Math.sin(ang * 5.0 + scale * 1.4);
        const d = maxR * lobe - r;
        if (d < 0) continue;
        if (d < 2.5) { setPx(x, y, BLACK); continue; }
        const flute = Math.sin(ang * 5.0 + r * 0.25);
        const shade = (dx + dy > 4 ? 2.6 : 0.2) + (flute > 0.60 ? 5.8 : 0);
        setPx(x, y, bayer[y & 3][x & 3] < shade ? BLACK : WHITE);
      }
    }
  }

  function drawBag(squeeze) {
    for (let y = 12; y <= 122; y++) {
      for (let x = 12; x <= 122; x++) {
        const rx = x - 54, ry = y - 54;
        const s = rx * ux + ry * uy;
        let d = rx * nx + ry * ny;
        if (s > 4 && s < 68) {
          d -= Math.sin(s * 0.11) * 3.0 * squeeze * (1 - s / 72);
        }
        if (s < -36 || s > 74) continue;

        let hw = 0;
        let inTie = false;
        let endEdge = false;
        if (s < -5) {
          // Soft ruffled fan-shaped gathered tail curving like linen cloth
          const u = clamp((-s - 5) / 31, 0, 1);
          const sc = Math.cos(d * 0.28) * 3.2 * u;
          const tailMax = -32 + sc;
          if (s < tailMax) continue;
          hw = 9.5 + u * 23.0;
          if (s < tailMax + 2.7) endEdge = true;
        } else if (s <= 5) {
          hw = 11.2;
          inTie = true;
        } else {
          // Plump rounded triangular pastry bag matching 16bit soft silhouette
          const u = clamp((s - 5) / 69, 0, 1);
          const shoulder = Math.sin(Math.pow(u, 0.52) * Math.PI);
          hw = 33.0 * (1 - u * 0.72) + shoulder * (9.5 - 3.0 * squeeze);
          if (u < 0.10) {
            hw = 12 + (u / 0.10) * 21.5;
          }
        }

        const edgeDist = hw - Math.abs(d);
        if (edgeDist < 0) continue;
        if (edgeDist < 2.7 || endEdge) { setPx(x, y, BLACK); continue; }

        if (inTie) {
          // Dark engraved ribbon band + tied bow nub on side
          const band = Math.abs(s) < 1.9 ? 1.5 : 11.2;
          setPx(x, y, bayer[y & 3][x & 3] < band ? BLACK : WHITE);
          continue;
        }

        const w = d / Math.max(1, hw);
        let density = w > 0.0 ? 0.0 : (0.35 - w) * 3.8;
        if (s < -5) {
          // Soft linen pleats radiating from tie
          const pleat = Math.sin(d * 0.36);
          if (pleat > 0.72) density = 9.2;
          else density = Math.max(density, 0.8);
        } else {
          // Crisp airy white cloth body with subtle engraved diagonal fold lines
          const f1 = Math.abs(w - 0.15 + Math.sin(s * 0.09) * 0.04);
          const f2 = Math.abs(w + 0.38 - Math.cos(s * 0.07) * 0.04);
          if (f1 < 0.055 && s > 10 && s < 56) density = 8.2;
          else if (f2 < 0.055 && s > 12 && s < 54) density = 9.8;
          // Crisp shadowed underside belly
          if (w < -0.62) density += 3.2;
          // Soft shadow just below tie knot
          if (s < 14 && s > 5) density += (14 - s) * 0.45;
          if (w > 0.30 && s > 12 && s < 62) density = 0.0;
        }
        setPx(x, y, bayer[y & 3][x & 3] < density ? BLACK : WHITE);
      }
    }

    // Small decorative side ribbon loops at the red tie waist
    for (const side of [-1, 1]) {
      const lx = 54 + nx * side * 14, ly = 54 + ny * side * 14;
      for (let j = -7; j <= 7; j++) {
        for (let i = -7; i <= 7; i++) {
          const dist = Math.hypot(i, j);
          if (dist > 6.2) continue;
          if (dist > 3.9) setPx(Math.round(lx + i), Math.round(ly + j), BLACK);
          else setPx(Math.round(lx + i), Math.round(ly + j), bayer[(Math.round(ly + j)) & 3][(Math.round(lx + i)) & 3] < 8.5 ? BLACK : WHITE);
        }
      }
    }
  }

  function drawNozzle() {
    for (let y = 86; y <= 122; y++) {
      for (let x = 86; x <= 122; x++) {
        const rx = x - 93, ry = y - 93;
        const s = rx * ux + ry * uy;
        const d = rx * nx + ry * ny;
        if (s < -1 || s > 25) continue;
        const u = clamp(s / 25, 0, 1);
        const hw = 14.5 * (1 - u * 0.62);
        const edgeDist = hw - Math.abs(d);
        if (edgeDist < 0) continue;
        if (edgeDist < 2.5 || s < 1.8 || s > 22.8) { setPx(x, y, BLACK); continue; }
        const w = d / Math.max(1, hw);
        const flute = Math.sin(w * 9.0) > 0.35;
        let density = w > 0.2 ? 0.4 : (w < -0.25 ? 8.8 : 4.0);
        if (flute) density += 2.6;
        setPx(x, y, bayer[y & 3][x & 3] < density ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    data.fill(0);

    const squeeze = pulse(t, 7, 24, 28, 49);
    const creamSize = pulse(t, 10, 28, 32, 50);

    drawCream(creamSize);
    drawBag(squeeze);
    drawNozzle();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pipingbag_mono;
}
]);
