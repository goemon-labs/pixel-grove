window.pixelBatch("2861-16bit",[
function(){
const gamingchair_16bit = (() => {
  // ゲーミングチェア　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 28],     // 1: dark plum-charcoal outline
    [34, 38, 52],     // 2: black leather deep shadow
    [54, 60, 80],     // 3: black leather mid
    [84, 92, 118],    // 4: black leather highlight
    [118, 128, 156],  // 5: leather rim shine
    [122, 18, 36],    // 6: crimson deep shadow
    [206, 36, 52],    // 7: crimson racing red
    [250, 92, 96],    // 8: crimson highlight
    [68, 76, 98],     // 9: metal cylinder / wheel hub
    [146, 160, 188],  // 10: metal highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRoundRect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        if (Math.hypot(x - cx, y - cy) <= r) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Subtle recline & slight swivel feel
    const recline = (0.5 - 0.5 * Math.cos(ph)) * 3.8; // tilts back slightly & returns
    const swivel = Math.sin(ph) * 2.2;
    const cx = 36.0;

    // 1. Five-star caster base + 5 little rolling wheels
    const hubX = cx, hubY = 56.5;
    const legs = [
      [-15.5, 4.5], [-7.5, 7.5], [1.5, 7.8], [10.0, 5.8], [16.5, 2.2]
    ];
    for (const [lx, ly] of legs) {
      const ex = hubX + lx + swivel * 0.25;
      const ey = hubY + ly;
      // Wheel
      for (let dy = -2.2; dy <= 2.2; dy += 0.5) {
        for (let dx = -2.2; dx <= 2.2; dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.1) {
            setPx(ex + dx, ey + 2.5 + dy, d < 0.85 ? 10 : (dy > 0.5 ? 2 : 3));
          }
        }
      }
      // Splayed spoke leg
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = hubX + (ex - hubX) * u;
        const py = hubY - 1.5 + (ey - hubY + 1.5) * u;
        setPx(px, py - 1, 4);
        setPx(px, py, 3);
        setPx(px, py + 1, 2);
      }
    }
    // Central gas-lift cylinder & base collar
    for (let y = 44; y <= 57; y++) {
      for (let x = hubX - 2.5; x <= hubX + 2.5; x++) {
        setPx(x, y, x < hubX - 0.5 ? 10 : (x > hubX + 1.0 ? 2 : 9));
      }
    }
    // Seat tilt mechanism box
    fillRoundRect(cx - 8, 41, cx + 8, 46, 1.5, (x, y) => y === 41 ? 4 : 2);

    // 2. Back armrest (far right behind backrest)
    const rArmX = cx + 12.5 + swivel * 0.6;
    for (let y = 32; y <= 41; y++) {
      setPx(rArmX - 1, y, 3); setPx(rArmX, y, 2); setPx(rArmX + 1, y, 2);
    }
    fillRoundRect(rArmX - 4.5, 29.5, rArmX + 4.5, 32.5, 1.2, (x, y) => y < 31 ? 4 : 2);

    // 3. Reclining high bucket backrest (red racing bolsters + dark center + pillows)
    const pivotY = 39.0;
    for (let j = 0; j <= 31; j++) {
      const u = j / 31; // 0 = lower lumbar -> 1 = top headrest
      const y = pivotY - j;
      const shiftX = -u * (3.5 + recline) + swivel * (0.4 + u * 0.4);
      // Iconic gaming chair silhouette: wide shoulders, tapered waist, slim headrest
      const hw = u < 0.25 ? 10.5 - u * 4.0 :
                 u < 0.65 ? 9.5 + (u - 0.25) * 9.5 :
                 u < 0.85 ? 13.3 - (u - 0.65) * 20.0 :
                            9.3 - (u - 0.85) * 14.0;
      const bCx = cx - 2.0 + shiftX;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const x = bCx + i;
        const ni = i / Math.max(1, hw);
        let c = 3;
        // Side racing red bolsters
        if (Math.abs(ni) > 0.64) {
          c = (ni < 0) ? (u > 0.4 ? 8 : 7) : 6;
          if (Math.abs(ni) > 0.90) c = 2;
        } else {
          // Black leather center back
          c = ni < -0.25 ? 4 : (ni > 0.3 ? 2 : 3);
          // V-shaped harness cutout holes near upper shoulders
          if (u > 0.66 && u < 0.77 && Math.abs(Math.abs(ni) - 0.32) < 0.14) {
            c = 1;
          }
          // Subtle stitching seam
          if (Math.abs(Math.abs(ni) - 0.62) < 0.08) c = 1;
        }
        // Horizontal seat-back quilting ribs
        if (u > 0.2 && u < 0.6 && Math.abs((j % 5) - 2.5) < 0.4 && Math.abs(ni) < 0.58) c = 2;
        setPx(x, y, c);
      }
      // Subtle top rim highlight
      if (j === 31) {
        for (let i = -6; i <= 5; i++) setPx(bCx + i, y, i < 0 ? 5 : 4);
      }
    }

    // Headrest pillow strapped near top
    const hCx = cx - 2.0 - (3.5 + recline) * 0.88 + swivel * 0.75;
    fillRoundRect(hCx - 6.8, 10.5, hCx + 6.8, 16.5, 2.5, (x, y) => {
      if (y < 12.2) return 8;
      if (y > 15.0 || x > hCx + 4.5) return 6;
      return 7;
    });
    // Lumbar red pillow strapped at waist
    const lCx = cx - 2.0 - (3.5 + recline) * 0.20 + swivel * 0.45;
    fillRoundRect(lCx - 7.5, 31.5, lCx + 7.5, 36.8, 2.2, (x, y) => {
      if (y < 33.2) return 8;
      if (y > 35.4 || x > lCx + 5.0) return 6;
      return 7;
    });

    // 4. Bucket seat cushion (thick side bolsters, slightly turns with swivel)
    const sCx = cx + 2.5 + swivel * 0.45;
    fillRoundRect(sCx - 13.5, 36.5, sCx + 13.5, 42.5, 2.6, (x, y) => {
      const dx = x - sCx;
      if (y <= 37.8) return Math.abs(dx) > 7.5 ? 8 : 5;
      if (y >= 41.2) return Math.abs(dx) > 7.5 ? 6 : 2;
      if (Math.abs(dx) > 8.2) return dx < 0 ? 7 : 6;
      return dx < -2 ? 4 : (dx > 5 ? 2 : 3);
    });
    // Subtle dark seam between cushion & seat skirt
    for (let x = sCx - 12; x <= sCx + 12; x++) setPx(x, 40, 1);

    // 5. Front left T-shaped armrest
    const lArmX = cx - 10.5 + swivel * 0.85;
    for (let y = 32; y <= 43; y++) {
      setPx(lArmX - 1.5, y, 4); setPx(lArmX - 0.5, y, 3);
      setPx(lArmX + 0.5, y, 2); setPx(lArmX + 1.5, y, 1);
    }
    fillRoundRect(lArmX - 5.5, 29.8, lArmX + 5.5, 33.0, 1.4, (x, y) => {
      if (y < 31.0) return 5;
      if (y > 32.0) return 2;
      return 4;
    });

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gamingchair_16bit;
},
function(){
const lowtable_16bit = (() => {
  // ローテーブル　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 18],     // 1: dark warm espresso outline
    [104, 58, 26],    // 2: wood deep shadow
    [158, 96, 44],    // 3: wood mid shadow
    [206, 138, 68],   // 4: wood bright honey
    [238, 184, 110],  // 5: wood warm highlight
    [250, 214, 152],  // 6: wood grain gleam
    [255, 250, 238],  // 7: soft pale white sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLeg(xTop, yTop, xBot, yBot, wTop, wBot, isBack) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const lx = xTop + (xBot - xTop) * u;
      const ly = yTop + (yBot - yTop) * u;
      const hw = (wTop + (wBot - wTop) * u) * 0.5;
      for (let s = -hw; s <= hw; s += 0.5) {
        let c = isBack ? 2 : 3;
        if (!isBack && s < -hw * 0.2) c = 4;
        else if (s > hw * 0.35 || u < 0.14) c = 2;
        setPx(lx + s, ly, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Slender splayed back legs first
    drawLeg(18.5, 31.0, 14.0, 44.0, 3.2, 2.0, true);
    drawLeg(49.5, 31.0, 54.0, 44.0, 3.2, 2.0, true);

    // 2. Slender splayed front legs (longer visually due to 3/4 view)
    drawLeg(18.0, 36.5, 11.5, 53.5, 3.8, 2.2, false);
    drawLeg(50.0, 36.5, 56.5, 53.5, 3.8, 2.2, false);

    // 3. Soft rounded wooden tabletop (stadium / rounded rectangle in 3/4 view)
    const cx = 33.5, cy = 28.0;
    const hw = 27.5, hh = 10.5, rad = 8.0;
    const sheenPos = -38 + ((t + 8) % N) / N * 78;

    // Thick lower apron bevel edge of tabletop
    for (let y = 17; y <= 44; y++) {
      for (let x = 5; x <= 62; x++) {
        const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
        const qy = Math.max((cy + 4.2) - (hh - rad), Math.min((cy + 4.2) + (hh - rad), y));
        const d = Math.hypot((x - qx) / 1.0, (y - qy) / 0.85);
        if (d <= rad) {
          let c = 2;
          if (y < cy + 4.0 && x < cx - 8) c = 3;
          else if (x > cx + 18) c = 2;
          else c = 3;
          if (y > cy + 10.5) c = 2;
          setPx(x, y, c);
        }
      }
    }
    // Crisp dark rim separating apron underside from lit top surface
    for (let y = 15; y <= 41; y++) {
      for (let x = 5; x <= 62; x++) {
        const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
        const qy = Math.max(cy - (hh - rad), Math.min(cy + (hh - rad), y));
        const d = Math.hypot((x - qx) / 1.0, (y - qy) / 0.85);
        if (d <= rad) {
          let c = 4;
          const u = (x - (cx - hw)) / (hw * 2);
          const v = (y - (cy - hh)) / (hh * 2);
          // Smooth light wood grain waves
          const grain = Math.sin(v * 18.0 + Math.sin(u * 6.5) * 1.3);
          const knot = Math.hypot((x - 42) * 0.7, (y - 26) * 1.8);
          if (d > rad - 1.2) {
            c = (v < 0.45) ? 6 : 3;
          } else if (v < 0.30) {
            c = grain > 0.25 ? 6 : 5;
          } else if (v < 0.72) {
            c = grain > 0.45 ? 5 : (grain < -0.55 ? 3 : 4);
          } else {
            c = grain < -0.25 ? 3 : 4;
          }
          if (knot < 3.6 && knot > 2.2) c = 3;
          if (Math.abs((y - 25.0)) < 0.5 && u > 0.05 && u < 0.95) c = 3; // subtle plank seam
          if (Math.abs((y - 31.0)) < 0.5 && u > 0.08 && u < 0.92) c = 3;

          // Slow diagonal soft white light gliding across tabletop
          const diag = (x - cx) * 0.82 + (y - cy) * 1.25 - sheenPos;
          if (Math.abs(diag) < 3.4) {
            c = Math.abs(diag) < 1.6 ? 7 : 6;
          } else if (Math.abs(diag - 5.6) < 1.0) {
            c = 6;
          }
          setPx(x, y, c);
        }
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lowtable_16bit;
},
function(){
const cubestorage_16bit = (() => {
  // カラーボックス　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 32, 52],     // 1: dark slate-indigo outline
    [122, 140, 168],  // 2: white shelf deep side shadow
    [172, 188, 212],  // 3: white shelf mid cool shadow
    [216, 228, 242],  // 4: white shelf soft light
    [248, 251, 255],  // 5: white shelf crisp top highlight
    [66, 78, 102],    // 6: inner cabinet deep recess
    // Sky-blue fabric bin
    [22, 92, 152],    // 7: blue bin shadow
    [52, 162, 228],   // 8: blue bin mid
    [120, 212, 252],  // 9: blue bin highlight
    // Yellow fabric bin
    [164, 104, 16],   // 10: yellow bin shadow
    [238, 184, 38],   // 11: yellow bin mid
    [255, 228, 106],  // 12: yellow bin highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  function drawBin(x0, y0, w, h, cDk, cMd, cLt, pull) {
    const dx = -Math.round(pull * 1.15);
    const dy = Math.round(pull * 0.65);
    const bx = x0 + dx, by = y0 + dy;

    // Right side of pulled-out bin (visible depth)
    if (pull > 0.4) {
      const depth = Math.ceil(pull * 1.15) + 1;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < depth; i++) {
          const py = by + j - Math.round(i * 0.55);
          const px = bx + w + i;
          setPx(px, py, (j < 2) ? cMd : cDk);
        }
      }
      // Top inner rim of pulled-out yellow bin
      for (let i = 0; i < w; i++) {
        for (let d = 0; d < depth; d++) {
          const px = bx + i + d;
          const py = by - Math.round(d * 0.55);
          if (d === 0 || d === depth - 1) setPx(px, py, cLt);
          else setPx(px, py, cDk);
        }
      }
      // Crisp border between bin front and side
      for (let j = 0; j < h; j++) setPx(bx + w, by + j, 1);
    }

    // Front fabric face of storage box
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let c = cMd;
        // Subtle woven canvas fabric crosshatch
        if ((i + j) % 3 === 0 && (j > 2 && j < h - 2)) c = (i < w / 2) ? cLt : cMd;
        if (j === 0 || j === 1) c = cLt;
        else if (j >= h - 2 || i >= w - 2) c = cDk;
        else if (i === 0) c = cLt;
        // Outer ink outline if pulled out
        if (pull > 0.5 && (i === 0 || i === w - 1 || j === 0 || j === h - 1)) c = 1;
        setPx(bx + i, by + j, c);
      }
    }
    // Centered recessed oval cutout handle
    const hcx = bx + w * 0.5, hcy = by + 4.5;
    for (let j = -1.6; j <= 1.6; j += 0.5) {
      for (let i = -3.8; i <= 3.8; i += 0.5) {
        if ((i * i) / 14 + (j * j) / 2.6 <= 1.0) {
          setPx(hcx + i, hcy + j, j < -0.5 ? 1 : 6);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Pull out smoothly & pause slightly (frame 0 nicely slightly ajar!)
    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 7.2;

    // Outer 3/4 vertical cube cabinet coordinates
    const xL = 17, xR = 45, yT = 10, yB = 59;
    const dxS = 8, dyS = -4; // right/top perspective slant

    // 1. Top flat white shelf face
    for (let d = 0; d <= dxS; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        let c = 5;
        if (d === 0 || d === dxS) c = 4;
        setPx(x, sy, c);
      }
    }
    // 2. Right side white laminate panel
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        let c = 3;
        if (d >= dxS - 1 || y > yB - 3) c = 2;
        else if (d === 1) c = 4;
        setPx(xR + d, sy, c);
      }
    }

    // 3. Front frame base white board
    fillRect(xL, yT, xR, yB, 4);
    for (let y = yT; y <= yB; y++) setPx(xL, y, 5);
    for (let y = yT; y <= yB; y++) setPx(xR, y, 3);
    for (let x = xL; x <= xR; x++) setPx(x, yT, 5);
    for (let x = xL; x <= xR; x++) setPx(x, yB, 2);

    // 4. Three recessed shelf compartments (dark interior backing + crisp frame seams)
    const shelfH = 13;
    const gap = 3;
    const colors = [
      [7, 8, 9],     // Top: sky blue bin
      [10, 11, 12],  // Middle: bright yellow bin (pulls out!)
      [7, 8, 9],     // Bottom: sky blue bin
    ];

    for (let k = 0; k < 3; k++) {
      const sy = yT + 2 + k * (shelfH + gap);
      const sx = xL + 3, sw = xR - xL - 5;
      // Dark cubby interior
      fillRect(sx, sy, sx + sw - 1, sy + shelfH - 1, 6);
      // Inner top/left shelf lip highlight
      for (let x = sx - 1; x <= sx + sw; x++) setPx(x, sy - 1, 2);
      for (let x = sx - 1; x <= sx + sw; x++) setPx(x, sy + shelfH, 5);
      // Crisp seam line separating frame edge from side panel
      for (let y = sy; y < sy + shelfH; y++) setPx(xR, y, 1);

      const [dk, md, lt] = colors[k];
      if (k === 1) {
        // Middle yellow bin drawn after so it overlaps cleanly when pulled forward
        continue;
      }
      drawBin(sx + 1, sy + 1, sw - 2, shelfH - 2, dk, md, lt, 0);
    }

    // Crisp outer vertical ink line between front & right panel
    for (let y = yT; y <= yB; y++) setPx(xR + 1, y, 1);
    for (let x = xL; x <= xR; x++) setPx(x, yT, 1);

    // Now draw middle yellow fabric bin pulling forward out of cabinet!
    const midY = yT + 2 + 1 * (shelfH + gap);
    const sx = xL + 3, sw = xR - xL - 5;
    drawBin(sx + 1, midY + 1, sw - 2, shelfH - 2, 10, 11, 12, pull);

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cubestorage_16bit;
},
function(){
const recordshelf_16bit = (() => {
  // レコード棚　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 18, 22],     // 1: dark espresso-plum outline
    [58, 30, 20],     // 2: dark walnut shadow
    [98, 54, 34],     // 3: walnut wood mid
    [144, 84, 52],    // 4: walnut highlight
    [186, 122, 76],   // 5: walnut rim bevel
    [34, 24, 28],     // 6: deep cubby interior
    // Record sleeve colors (red, blue, yellow, cream)
    [148, 22, 38],    // 7: red dark
    [226, 48, 58],    // 8: red bright
    [255, 118, 112],  // 9: red glint
    [18, 58, 138],    // 10: blue dark
    [42, 122, 224],   // 11: blue bright
    [116, 188, 255],  // 12: blue glint
    [164, 102, 14],   // 13: yellow dark
    [244, 194, 42],   // 14: yellow bright
    [255, 238, 132],  // 15: yellow glint
    [232, 226, 212],  // 16: vinyl white inner edge / glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  function drawSleeve(x, yTop, yBot, w, dk, md, lt, pull) {
    const px = x - Math.round(pull * 0.7);
    const py = yTop + Math.round(pull * 0.9);
    const h = yBot - yTop;
    // Slight leaning thickness & visible album art face when pulled out!
    if (pull > 0.3) {
      const faceW = Math.round(pull * 1.45);
      for (let j = 0; j < h; j++) {
        for (let i = 1; i <= faceW; i++) {
          let c = md;
          if (i === faceW || j === h - 1) c = dk;
          else if (j === 0) c = lt;
          // Simple abstract geometric circle motif (no text!)
          const dy = j - h * 0.48, dx = i - faceW * 0.55;
          if (faceW >= 5 && Math.hypot(dx, dy) < 2.2) c = 16;
          setPx(px + w + i - 1, py + j, c);
        }
      }
      // Subtle peeking black vinyl record edge
      for (let j = 3; j < h - 3; j++) {
        setPx(px + w + faceW, py + j, j % 4 === 0 ? 4 : 1);
      }
    }
    // Spine of vinyl jacket
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let c = md;
        if (i === 0) c = lt;
        else if (i === w - 1) c = dk;
        if (j === 0) c = lt;
        if (j === h - 1) c = dk;
        if (j === 3 || j === 4) c = 16;
        setPx(px + i, py + j, c);
      }
    }
    // Dark seam around sleeve when pulled out
    if (pull > 0.4) {
      for (let j = 0; j < h; j++) setPx(px - 1, py + j, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 6.5;

    // Angled wooden legs at bottom corners
    for (const [lx, dx] of [[14, -2], [50, 2]]) {
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        const x = lx + dx * u;
        const y = 51 + j;
        setPx(x - 1, y, 4); setPx(x, y, 3); setPx(x + 1, y, 2);
      }
    }

    const xL = 9, xR = 54, yT = 13, yB = 51;
    const dxS = 5, dyS = -3;

    // Top walnut panel
    for (let d = 0; d <= dxS; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        setPx(x, sy, (d === 0 || x < 24) ? 5 : 4);
      }
    }
    // Right walnut side panel
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        setPx(xR + d, sy, d >= dxS - 1 ? 2 : 3);
      }
    }

    // Main front dark walnut cabinet box
    fillRect(xL, yT, xR, yB, 3);
    for (let x = xL; x <= xR; x++) { setPx(x, yT, 5); setPx(x, yT + 1, 4); setPx(x, yB, 2); }
    for (let y = yT; y <= yB; y++) { setPx(xL, y, 4); setPx(xR, y, 2); setPx(xR + 1, y, 1); }

    // Two wide vinyl bays (upper & lower rows) separated by walnut shelf divider
    const topY0 = 17, topY1 = 31;
    const botY0 = 35, botY1 = 48;
    fillRect(xL + 3, topY0, xR - 3, topY1, 6);
    fillRect(xL + 3, botY0, xR - 3, botY1, 6);
    // Crisp wood plank rim highlight along divider top edge
    for (let x = xL + 3; x <= xR - 3; x++) { setPx(x, botY0 - 3, 5); setPx(x, botY0 - 2, 4); setPx(x, botY0 - 1, 2); }

    // Vertical divider separating left & right bay on lower tier
    fillRect(31, botY0, 32, botY1, 3);
    for (let y = botY0; y <= botY1; y++) setPx(31, y, 4);

    // Lower tier vertical vinyl records (red, blue, yellow rhythm)
    const lowerLeft = [
      [13, 7, 8, 9], [17, 10, 11, 12], [21, 13, 14, 15], [25, 7, 8, 9]
    ];
    for (const [x, dk, md, lt] of lowerLeft) drawSleeve(x, botY0 + 1, botY1, 4, dk, md, lt, 0);
    const lowerRight = [
      [35, 10, 11, 12], [39, 13, 14, 15], [43, 7, 8, 9], [47, 10, 11, 12]
    ];
    for (const [x, dk, md, lt] of lowerRight) drawSleeve(x, botY0 + 1, botY1, 4, dk, md, lt, 0);

    // Upper tier vertical vinyl records (center jacket pulls smoothly forward!)
    const upper = [
      [13, 10, 11, 12],
      [17, 7, 8, 9],
      [21, 13, 14, 15],
      [25, 10, 11, 12],
      [34, 13, 14, 15],
      [38, 10, 11, 12],
      [42, 7, 8, 9],
      [46, 13, 14, 15],
    ];
    for (const [x, dk, md, lt] of upper) drawSleeve(x, topY0 + 1, topY1, 4, dk, md, lt, 0);

    // Featured center RED sleeve slides smoothly forward & back!
    drawSleeve(29, topY0 + 1, topY1, 4, 7, 8, 9, pull);

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return recordshelf_16bit;
},
function(){
const neonsign_16bit = (() => {
  // ネオンサイン　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 14, 26],     // 1: deep night outline
    [28, 28, 44],     // 2: black backing board / frame dark
    [46, 48, 70],     // 3: frame mid steel bevel
    [76, 80, 108],    // 4: frame light rim
    // Pink heart neon
    [102, 26, 68],    // 5: pink dim / off-glow halo
    [192, 46, 128],   // 6: pink glow ring
    [255, 98, 184],   // 7: pink bright tube
    [255, 198, 232],  // 8: pink hot tube core
    // Cyan star neon
    [18, 72, 114],    // 9: cyan dim / off-glow halo
    [34, 152, 224],   // 10: cyan glow ring
    [82, 218, 255],   // 11: cyan bright tube
    [212, 250, 255],  // 12: cyan hot tube core
    [255, 255, 255],  // 13: pure white peak neon flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function heartSDF(px, py) {
    const x = Math.abs(px) / 8.8;
    const y = (py + 2.0) / 8.8;
    const a = x * x + Math.pow(y - Math.sqrt(Math.max(0.001, x)), 2);
    return Math.abs(Math.sqrt(a) - 0.88);
  }

  function starSDF(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    const len = Math.hypot(ex, ey);
    const u = Math.max(0, Math.min(1, ((vx - p1x) * ex + (vy - p1y) * ey) / (len * len)));
    return Math.hypot(vx - (p1x + ex * u), vy - (p1y + ey * u));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Alternating bright pulse: heart peaks first half, star peaks second half
    const hGlow = 0.5 + 0.5 * Math.sin(ph);
    const sGlow = 0.5 + 0.5 * Math.sin(ph + Math.PI);

    // Top small hanging brackets
    for (const bx of [21, 50]) {
      setPx(bx, 13, 3); setPx(bx, 14, 4);
      setPx(bx - 1, 14, 3); setPx(bx + 1, 14, 3);
      setPx(bx, 15, 2);
    }

    const xL = 7, xR = 64, yT = 16, yB = 55;

    // 1. Sleek dark rectangular neon frame & backing panel
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        const corner =
          (x === xL && (y === yT || y === yB)) ||
          (x === xR && (y === yT || y === yB));
        if (corner) continue;

        let c = 2;
        const onRim = x === xL || x === xR || y === yT || y === yB;
        const onInner = x === xL + 1 || x === xR - 1 || y === yT + 1 || y === yB - 1;
        if (onRim) {
          c = (y === yT || x === xL) ? 4 : 3;
          // Edge light gently pulses with nearby neon tube!
          if (x < 35 && hGlow > 0.55) c = (y === yT || x === xL) ? 7 : 6;
          else if (x >= 35 && sGlow > 0.55) c = (y === yT || x === xR) ? 11 : 10;
        } else if (onInner) {
          c = 1;
        }
        setPx(x, y, c);
      }
    }

    // 2. Crisp opaque glow pools + glowing glass neon tubes inside frame
    const hx = 23.0, hy = 36.5;
    const sx = 48.0, sy = 36.0;
    for (let y = yT + 3; y <= yB - 3; y++) {
      for (let x = xL + 3; x <= xR - 3; x++) {
        // Pink heart SDF
        const dh = heartSDF(x - hx, -(y - hy));
        // Cyan star SDF
        const ds = starSDF(x - sx, y - sy, 11.4, 5.2);

        let c = 2;
        // Soft ambient glow halo behind pink heart
        if (dh < 0.42 && hGlow > 0.35) c = 5;
        if (dh < 0.25 && hGlow > 0.55) c = 6;
        // Subtle glow halo behind cyan star
        if (ds < 4.5 && sGlow > 0.35) c = 9;
        if (ds < 2.8 && sGlow > 0.55) c = 10;

        // Neon tube core (pink heart)
        if (dh < 0.175) {
          if (hGlow > 0.72) c = dh < 0.08 ? 13 : 8;
          else if (hGlow > 0.38) c = dh < 0.08 ? 8 : 7;
          else c = dh < 0.08 ? 7 : 6;
        }
        // Neon tube core (cyan star)
        if (ds < 1.85) {
          if (sGlow > 0.72) c = ds < 0.85 ? 13 : 12;
          else if (sGlow > 0.38) c = ds < 0.85 ? 12 : 11;
          else c = ds < 0.85 ? 11 : 10;
        }
        if (c !== 2) setPx(x, y, c);
      }
    }

    // Small black wire mounting clips behind tubes (realistic neon detail)
    for (const [cx, cy] of [[23, 45], [23, 30], [48, 28], [48, 42]]) {
      setPx(cx, cy, 4);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neonsign_16bit;
},
function(){
const ambientlamp_16bit = (() => {
  // 間接照明　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 26],     // 1: dark warm espresso outline
    [104, 54, 26],    // 2: wood base deep shadow
    [164, 94, 42],    // 3: wood base mid
    [224, 152, 78],   // 4: wood base warm lit rim
    [255, 206, 128],  // 5: wood rim warm glow bounce
    // Frosted glass orb warm breathing palette (cool slate-peach -> amber-white)
    [162, 166, 186],  // 6: frosted cool shadow rim
    [212, 162, 126],  // 7: warm amber outer rim
    [244, 146, 72],   // 8: glowing orange mid
    [255, 194, 96],   // 9: warm golden glow
    [255, 232, 156],  // 10: bright cream-gold core
    [255, 250, 224],  // 11: luminous soft white center
    [255, 255, 255],  // 12: crisp frosted specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Gentle breathing warm glow (0.25 .. 1.0)
    const glow = 0.625 + 0.375 * Math.sin(ph);

    const cx = 31.5;

    // 1. Low turned wooden cylinder pedestal base
    const byTop = 44.0, byBot = 56.0;
    for (let y = byTop; y <= byBot; y++) {
      const u = (y - byTop) / (byBot - byTop);
      const hw = 14.5 + Math.sin(u * Math.PI * 0.5) * 3.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let c = 3;
        if (y <= byTop + 2.0) {
          c = (glow > 0.5 && Math.abs(nx) < 0.72) ? 5 : 4;
        } else if (u > 0.80 || nx > 0.35) {
          c = 2;
        } else if (nx < -0.35) {
          c = 4;
        }
        // Subtle horizontal lathe groove
        if (y === 49) c = 2;
        setPx(x, y, c);
      }
    }
    // Rounded wood base lip shadow curve
    for (let x = cx - 17; x <= cx + 17; x++) {
      const nx = (x - cx) / 17.5;
      if (Math.abs(nx) <= 1.0) {
        const curve = Math.round(Math.sqrt(1 - nx * nx) * 2.4);
        setPx(x, byBot + curve, 2);
      }
    }

    // 2. Round frosted glass orb resting smoothly inside the wooden rim
    const oy = 29.0, R = 20.5;
    for (let y = Math.floor(oy - R); y <= Math.ceil(oy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - oy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        // Cut flat into wood rim base cleanly
        if (y > byTop + 1.5) continue;

        // Inner core radiant distance shifts gently with glow breathing!
        const r = d / R;
        const shift = (dx * dx + (dy - 2.0) * (dy - 2.0)) / (R * R);
        const coreR = Math.sqrt(shift);
        // Subtle concentric frosted diffusion rings driven by glow
        const power = coreR - glow * 0.28;

        let c = 8;
        if (r > 0.90 && glow < 0.65) c = 6;
        else if (r > 0.88) c = 7;
        else if (power < 0.16) c = glow > 0.72 ? 12 : 11;
        else if (power < 0.34) c = 11;
        else if (power < 0.54) c = 10;
        else if (power < 0.72) c = 9;
        else if (power < 0.86) c = 8;
        else c = glow > 0.45 ? 7 : 6;

        // Subtle pixel checkerboard dither on outer frosted transition
        if (power >= 0.52 && power < 0.58 && ((x + y) & 1)) c = 9;
        if (power >= 0.70 && power < 0.76 && ((x + y) & 1)) c = 8;

        // Curved crisp frosted-glass specular arc on upper-left
        const nx = dx / R, ny = dy / R;
        if (Math.hypot((nx + 0.42) * 1.15, (ny + 0.45) * 1.6) < 0.16) {
          c = 12;
        }
        // Bottom warm contact rim sitting on wooden collar
        if (y >= byTop && y <= byTop + 1.5) c = 2;

        setPx(x, y, c);
      }
    }

    // Crisp warm tiny floating light glint dot inside upper-right orb when bright
    if (glow > 0.78) {
      setPx(cx + 8, oy - 7, 12);
      setPx(cx + 7, oy - 7, 10); setPx(cx + 9, oy - 7, 10);
      setPx(cx + 8, oy - 8, 10); setPx(cx + 8, oy - 6, 10);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ambientlamp_16bit;
},
function(){
const roundrug_16bit = (() => {
  // 丸ラグマット　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 30, 24],     // 1: dark warm brown outline
    [118, 82, 54],    // 2: concentric brown stripe dark
    [156, 114, 78],   // 3: concentric brown stripe mid
    [186, 168, 144],  // 4: cream shadow / woven edge
    [224, 208, 184],  // 5: cream mid woven
    [244, 234, 214],  // 6: cream bright
    [255, 250, 238],  // 7: cream highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 35.5, cy = 35.5;
    const rx = 22.8, ry = 13.0;

    // 1. Cream knotted fringe tassels waving gently from left to right around edge!
    const count = 34;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * TAU;
      const ex = cx + Math.cos(ang) * rx;
      const ey = cy + Math.sin(ang) * ry;
      // Breeze wave sweeps cleanly left -> right based on x coordinate
      const uLeftRight = (ex - (cx - rx)) / (rx * 2);
      const wave = Math.sin(ph - uLeftRight * 4.5);
      const tx = ex + Math.cos(ang) * 3.6 + wave * 1.2;
      const ty = ey + Math.sin(ang) * 2.5 + wave * 0.8;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const px = ex + (tx - ex) * u;
        const py = ey + (ty - ey) * u;
        setPx(px, py, u > 0.7 ? 4 : (Math.sin(ang) < 0 ? 7 : 6));
      }
      // Little knotted tassel tip
      setPx(tx, ty + 0.5, 4);
    }

    // 2. Subtle rug thickness edge underside
    for (let y = 18; y <= 55; y++) {
      for (let x = 7; x <= 64; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (cy + 1.8)) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          setPx(x, y, 4);
        }
      }
    }

    // 3. Oblique cream round woven rug face with thin brown concentric rings!
    for (let y = 18; y <= 53; y++) {
      for (let x = 7; x <= 64; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        const r = Math.sqrt(d2);
        // Subtle woven yarn texture
        const weave = ((x + y) % 2 === 0 && (x % 4 < 2));
        let c = 6;
        if (ny < -0.35 && nx < 0.25) c = weave ? 7 : 6;
        else if (ny > 0.55 || nx > 0.55) c = weave ? 4 : 5;
        else c = weave ? 5 : 6;

        // Thin concentric brown woven rings
        const ring1 = Math.abs(r - 0.26) < 0.048;
        const ring2 = Math.abs(r - 0.54) < 0.052;
        const ring3 = Math.abs(r - 0.82) < 0.055;
        if (ring1 || ring2 || ring3) {
          c = (ny > 0.2 || nx > 0.25) ? 2 : 3;
        }
        // Subtle dashed stitched ring accent between rings 2 and 3
        if (Math.abs(r - 0.68) < 0.028) {
          const ang = Math.atan2(ny, nx);
          if (Math.sin(ang * 16) > 0.35) c = 3;
        }
        // Crisp center woven rosette dot
        if (r < 0.09) c = 3;
        // Edge braided trim
        if (r > 0.94) c = 4;

        setPx(x, y, c);
      }
    }

    // Crisp 4-connected dark warm brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roundrug_16bit;
},
function(){
const plantstand_16bit = (() => {
  // フラワースタンド　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 32],     // 1: dark outline
    [40, 44, 58],     // 2: black iron frame shadow
    [72, 78, 98],     // 3: iron frame mid highlight
    [118, 128, 152],  // 4: iron gleam
    // Terracotta pot
    [122, 50, 28],    // 5: pot shadow
    [186, 86, 48],    // 6: pot mid
    [232, 134, 82],   // 7: pot highlight
    // Pale cream pot
    [164, 174, 190],  // 8: cream pot cool shadow
    [224, 228, 232],  // 9: cream pot mid
    [252, 250, 244],  // 10: cream pot bright
    // Rich green foliage
    [18, 72, 36],     // 11: leaf deep shadow
    [38, 134, 56],    // 12: leaf emerald mid
    [82, 186, 76],    // 13: leaf bright green
    [148, 228, 114],  // 14: leaf sunlit tip
    [74, 48, 32],     // 15: soil dark brown
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawLine(x0, y0, x1, y1, c, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      setPx(px, py, c);
      if (thick) setPx(px + 1, py, 2);
    }
  }

  function drawPot(cx, yTop, wTop, wBot, h, cDk, cMd, cLt) {
    // Soil ellipse
    for (let x = cx - wTop * 0.44; x <= cx + wTop * 0.44; x++) {
      setPx(x, yTop, 15);
      setPx(x, yTop - 1, 15);
    }
    // Tapered body
    for (let j = 0; j <= h; j++) {
      const u = j / h;
      const hw = (wTop + (wBot - wTop) * u) * 0.5;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const ni = i / Math.max(1, hw);
        let c = cMd;
        if (ni < -0.3) c = cLt;
        else if (ni > 0.35 || u > 0.85) c = cDk;
        if (j === 2) c = cDk; // lip shadow
        setPx(cx + i, yTop + j, c);
      }
    }
    // Chunky flared top rim
    for (let j = 0; j <= 2; j++) {
      const hw = wTop * 0.5 + 1.2;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const ni = i / hw;
        setPx(cx + i, yTop + j, ni < -0.25 ? cLt : (ni > 0.45 ? cDk : cMd));
      }
    }
  }

  function drawLeaf(bx, by, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI);
      for (let s = -hw; s <= hw; s += 0.5) {
        const px = bx + ca * i + nx * s;
        const py = by + sa * i + ny * s;
        let c = 12;
        if (s < -hw * 0.25 && u > 0.22) c = u > 0.58 ? 14 : 13;
        else if (s > hw * 0.35 || u < 0.16) c = 11;
        setPx(px, py, c);
      }
    }
    // Center vein
    for (let i = 1; i < len - 1; i++) setPx(bx + ca * i, by + sa * i, 11);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const swayTop = Math.sin(ph) * 0.14;
    const swayBot = Math.sin(ph - 0.85) * 0.12;

    // 1. Back iron legs of two-tier slender stand
    drawLine(25, 25, 21, 61, 2, false);
    drawLine(45, 25, 49, 61, 2, false);

    // 2. Lower iron shelf ring & pot (y = 48)
    for (let x = 20; x <= 50; x++) {
      const nx = (x - 35.0) / 15.0;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.5);
      setPx(x, 48 + dy, 3);
      setPx(x, 49 + dy, 2);
    }
    // Lower foliage (lush rounded leafy plant in pale cream pot)
    const botCx = 35.5, botY = 42;
    drawLeaf(botCx - 2, botY, -2.55 + swayBot, 10.5, 3.2);
    drawLeaf(botCx + 2, botY, -0.58 + swayBot, 10.5, 3.2);
    drawLeaf(botCx - 3, botY - 1, -2.0 + swayBot * 1.1, 11.5, 3.5);
    drawLeaf(botCx + 3, botY - 1, -1.1 + swayBot * 1.1, 11.5, 3.5);
    drawLeaf(botCx, botY - 2, -1.57 + swayBot * 0.9, 10.0, 3.4);
    drawPot(botCx, 41, 13.5, 10.0, 11, 8, 9, 10);

    // 3. Upper iron shelf ring & pot (y = 26)
    for (let x = 22; x <= 48; x++) {
      const nx = (x - 35.0) / 13.0;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.2);
      setPx(x, 27 + dy, 3);
      setPx(x, 28 + dy, 2);
    }
    // Upper foliage (arching terracotta pot plant)
    const topCx = 35.5, topY = 18;
    drawLeaf(topCx - 2, topY, -2.68 + swayTop * 1.2, 12.5, 3.4);
    drawLeaf(topCx + 2, topY, -0.45 + swayTop * 1.2, 12.5, 3.4);
    drawLeaf(topCx - 3, topY - 1, -2.05 + swayTop, 13.5, 3.6);
    drawLeaf(topCx + 3, topY - 1, -1.08 + swayTop, 13.5, 3.6);
    drawLeaf(topCx, topY - 2, -1.57 + swayTop * 0.9, 13.0, 3.8);
    // Cute trailing leaf over right rim
    drawLeaf(topCx + 5, topY + 2, 0.72 + swayTop * 1.4, 8.5, 2.5);
    drawPot(topCx, 18, 14.0, 10.0, 10, 5, 6, 7);

    // 4. Front slender wrought-iron frame rods & decorative crossbar feet
    drawLine(22, 26, 17, 63, 3, true);
    drawLine(48, 26, 53, 63, 3, true);
    // Decorative iron horizontal crossbar
    drawLine(19, 51, 51, 51, 3, false);
    drawLine(21, 29, 49, 29, 4, false);
    // Curved small ball feet
    for (const [fx, fy] of [[17, 63], [21, 61], [49, 61], [53, 63]]) {
      setPx(fx, fy, 3); setPx(fx - 1, fy, 4); setPx(fx + 1, fy, 2);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plantstand_16bit;
},
function(){
const beanbag_16bit = (() => {
  // ビーズクッション　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 30, 44],     // 1: dark cool charcoal outline
    [76, 84, 106],    // 2: heather gray deep shadow
    [116, 126, 150],  // 3: gray mid shadow
    [158, 168, 190],  // 4: gray soft mid
    [198, 206, 224],  // 5: gray lit fabric
    [232, 238, 248],  // 6: gray highlight ridge
    [98, 106, 128],   // 7: stitched fabric seam crease
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Soft cozy seat depression + plump bulging sides (hero frame 0 shows natural beanbag dip!)
    const sink = 0.25 + (0.5 - 0.5 * Math.cos(ph)) * 0.75;
    const cx = 31.5;
    const baseY = 50.5;
    const rx = 23.5 + sink * 2.8;
    const bodyH = 26.5 - sink * 3.0;

    for (let y = 14; y <= 55; y++) {
      for (let x = 3; x <= 60; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;

        // Plump wide cushion hips with relaxed curved backrest lobe and cozy center seat dip!
        const hipProfile = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.3)));
        const shoulderLobe = Math.exp(-Math.pow((Math.abs(nx) - 0.56) * 2.6, 2)) * 5.2;
        const dip = Math.exp(-nx * nx * 4.2) * (sink * 8.2 + 2.8);
        const topY = baseY - bodyH * Math.pow(hipProfile, 0.58) - shoulderLobe + dip;
        const botY = baseY + Math.pow(hipProfile, 0.55) * 4.6;
        if (y < topY || y > botY) continue;

        const v = (y - topY) / Math.max(1, botY - topY);

        // 3D cel shading accentuating the soft sunken seat hollow
        let c = 4;
        const inPocket = Math.exp(-nx * nx * 3.6) * (1 - Math.min(1, v * 2.0));
        if (v > 0.80 || (nx > 0.58 && v > 0.32)) c = 2;
        else if (inPocket > 0.28) c = 2;
        else if (inPocket > 0.14) c = 3;
        else if (nx > 0.28 || v > 0.62) c = 3;
        else if (v < 0.24 && Math.abs(nx) > 0.20) c = nx < 0 ? 6 : 5;
        else if (nx < -0.22 && v < 0.58) c = 5;

        // Subtle soft heather-knit cloth texture
        if (((x + y) % 4 === 0) && c === 4 && (x % 3 !== 0)) c = 5;
        if (((x + y) % 4 === 2) && c === 3 && (y % 3 !== 0)) c = 2;

        // Curved stitched fabric panel seams curving down both flanks
        const seamL = Math.abs(nx + 0.48 + (v - 0.45) * 0.14);
        const seamR = Math.abs(nx - 0.48 - (v - 0.45) * 0.14);
        if (seamL < 0.030 || seamR < 0.030) c = 7;

        // Soft highlight edge along plump puffed side pillows
        if (v < 0.10 && Math.abs(nx) > 0.28 && Math.abs(nx) < 0.82) c = nx < 0 ? 6 : 5;

        setPx(x, y, c);
      }
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beanbag_16bit;
},
function(){
const bunkbed_16bit = (() => {
  // 二段ベッド　12fps・48コマ
  const S = 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 22],     // 1: dark warm wood outline
    [104, 62, 28],    // 2: light pine deep shadow
    [164, 108, 52],   // 3: pine mid
    [216, 158, 86],   // 4: pine bright warm wood
    [244, 206, 134],  // 5: pine highlight rim
    // Vibrant blue duvet/blanket
    [20, 66, 138],    // 6: blue blanket shadow
    [42, 126, 218],   // 7: blue blanket mid
    [98, 184, 250],   // 8: blue blanket highlight
    // Crisp white pillow & folded sheet (with cool blue-gray shadow)
    [166, 186, 214],  // 9: white sheet cool shadow
    [224, 234, 248],  // 10: white mid
    [255, 255, 255],  // 11: crisp white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  function drawBedding(yTop, puff) {
    // 1. White fluffy pillow on left side
    const px0 = 15, px1 = 26;
    const pTop = yTop - 4 - puff * 1.1;
    for (let y = Math.floor(pTop); y <= yTop + 1; y++) {
      for (let x = px0; x <= px1; x++) {
        const nx = (x - 20.5) / 5.5;
        const ny = (y - (pTop + 3.0)) / 3.0;
        if (nx * nx + ny * ny <= 1.05) {
          let c = 11;
          if (ny > 0.35 || nx > 0.55) c = 9;
          else if (nx > 0.1 || ny > 0.0) c = 10;
          setPx(x, y, c);
        }
      }
    }
    // 2. Folded white sheet cuff peeking between pillow and duvet
    for (let x = 25; x <= 29; x++) {
      for (let y = Math.floor(yTop - 3 - puff * 0.8); y <= yTop + 2; y++) {
        setPx(x, y, x === 25 ? 9 : (y < yTop - 1 ? 11 : 10));
      }
    }
    // 3. Plump blue duvet gently breathing upward
    for (let x = 28; x <= 57; x++) {
      const u = (x - 28) / 29;
      const arch = Math.sin(u * Math.PI) * (2.6 + puff * 1.8);
      const dTop = yTop - 1.5 - arch;
      for (let y = Math.floor(dTop); y <= yTop + 3; y++) {
        const v = (y - dTop) / Math.max(1, (yTop + 3) - dTop);
        let c = 7;
        if (v < 0.32) c = 8;
        else if (v > 0.72 || x > 54) c = 6;
        // Subtle quilted blanket crease waves
        if (Math.sin(u * 12.0) > 0.68 && v > 0.2 && v < 0.7) c = 8;
        if (x === 28) c = 6;
        setPx(x, y, c);
      }
    }
  }

  function drawPost(x, y0, y1) {
    fillRect(x, y0, x + 3, y1, 3);
    for (let y = y0; y <= y1; y++) {
      setPx(x, y, 4);
      setPx(x + 3, y, 2);
    }
    // Rounded finial cap on top
    setPx(x + 1, y0 - 1, 5);
    setPx(x + 2, y0 - 1, 4);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const puffTop = 0.5 + 0.5 * Math.sin(ph);
    const puffBot = 0.5 + 0.5 * Math.sin(ph - 0.9);

    // 1. Back corner posts & subtle headboard/footboard slats
    drawPost(15, 11, 58);
    drawPost(56, 11, 58);
    for (const y of [22, 46]) {
      fillRect(15, y, 56, y + 2, 2);
    }

    // 2. Back vertical headboard bars
    for (const bx of [18, 22, 26]) {
      for (let y = 16; y <= 26; y++) setPx(bx, y, 2);
      for (let y = 39; y <= 49; y++) setPx(bx, y, 2);
    }

    // 3. Lower & upper white mattress bases + breathing blue duvets!
    // Lower mattress + duvet
    fillRect(14, 50, 58, 53, 10);
    for (let x = 14; x <= 58; x++) setPx(x, 53, 9);
    drawBedding(49, puffBot);
    // Lower wooden side rail
    fillRect(12, 53, 60, 57, 3);
    for (let x = 12; x <= 60; x++) { setPx(x, 53, 5); setPx(x, 57, 2); }

    // Upper mattress + duvet
    fillRect(14, 26, 58, 29, 10);
    for (let x = 14; x <= 58; x++) setPx(x, 29, 9);
    drawBedding(25, puffTop);
    // Upper wooden side rail
    fillRect(12, 29, 60, 33, 3);
    for (let x = 12; x <= 60; x++) { setPx(x, 29, 5); setPx(x, 33, 2); }

    // 4. Front upper wooden guardrail
    fillRect(14, 19, 49, 21, 4);
    for (let x = 14; x <= 49; x++) setPx(x, 21, 2);
    for (let bx = 20; bx <= 46; bx += 6) {
      fillRect(bx, 21, bx + 1, 29, 3);
      for (let y = 21; y <= 29; y++) setPx(bx + 1, y, 2);
    }

    // 5. Front tall corner posts (frame entire bed crisply)
    drawPost(11, 13, 63);
    drawPost(58, 13, 63);

    // 6. Right-side wooden climbing ladder (leaning crisply on right!)
    const lLeft = 51, lRight = 61;
    // Vertical rails
    for (const lx of [lLeft, lRight]) {
      fillRect(lx, 21, lx + 2, 62, 3);
      for (let y = 21; y <= 62; y++) {
        setPx(lx, y, 5);
        setPx(lx + 2, y, 2);
      }
      setPx(lx + 1, 20, 5);
    }
    // 5 horizontal rungs
    for (let ry = 27; ry <= 56; ry += 7) {
      fillRect(lLeft + 2, ry, lRight, ry + 1, 4);
      for (let x = lLeft + 2; x <= lRight; x++) setPx(x, ry + 1, 2);
    }

    // Crisp 4-connected dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bunkbed_16bit;
}
]);
