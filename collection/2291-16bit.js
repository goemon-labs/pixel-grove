window.pixelBatch("2291-16bit",[
function(){
const bossmark_16bit = (() => {
  // ボスマーク　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 8, 14],       // 1: K crisp near-black crimson outline
    // Dark red aura flame behind oni mask
    [98, 12, 22],      // 2: dark flame outer
    [168, 22, 28],     // 3: crimson flame mid
    [224, 52, 34],     // 4: blazing red flame tip
    // Oni mask body (deep charcoal-crimson armored plate)
    [68, 18, 28],      // 5: mask deep shadow
    [126, 26, 36],     // 6: mask crimson plate
    [182, 42, 48],     // 7: mask lit brow/cheek bevel
    // Crimson curved horns
    [144, 20, 26],     // 8: horn shadow
    [214, 38, 42],     // 9: horn vivid crimson
    [255, 118, 96],    // 10: horn bright edge sheen
    // Fierce golden eyes & fangs
    [206, 134, 24],    // 11: gold eye rim
    [255, 214, 64],    // 12: bright fierce gold eye
    [255, 255, 224],   // 13: dazzling white glint / fangs
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawHorn(side, cx, cy) {
    // Bold sweeping curved crimson oni horn rising up and out then curling sharply up
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const hx = cx + side * (9.5 + u * 10.5 - Math.pow(u, 2.2) * 3.8);
      const hy = cy - 9.0 - u * 14.5 - Math.pow(u, 1.5) * 4.0;
      const hw = 4.6 * Math.pow(1 - u, 0.78);
      const ri = Math.ceil(hw);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > hw) continue;
          let c = 9;
          if (dx * side > hw * 0.25 || dy > hw * 0.3) c = 8;
          else if (dx * side < -hw * 0.25 && dy < 0.2) c = 10;
          setPx(hx + dx, hy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 37.0;

    // 1. Dark red flickering aura flames rising behind the mask
    const flameOffsets = [-18, -11, -4, 4, 11, 18];
    for (let i = 0; i < flameOffsets.length; i++) {
      const fx = cx + flameOffsets[i];
      const h = 24 + (i === 2 || i === 3 ? 6 : 0) + Math.sin(phase * 3 + i * 1.4) * 4.5;
      const bw = 6.2;
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        const y = cy + 6 - j;
        const sway = Math.sin(v * 4.0 - phase * 2 + i) * 2.2;
        const hw = bw * Math.pow(1 - v, 0.7);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const d = Math.abs(dx) / Math.max(0.5, hw);
          const c = (d < 0.4 && v < 0.65) ? 4 : (d < 0.75 ? 3 : 2);
          setPx(fx + sway + dx, y, c);
        }
      }
    }

    // 2. Twin fierce curved crimson horns
    drawHorn(-1, cx, cy);
    drawHorn(1, cx, cy);

    // 3. Menacing sculpted oni mask plate
    for (let dy = -16; dy <= 16; dy++) {
      const u = (dy + 16) / 32;
      // Wide fierce brow & cheekbones tapering down to sharp jaw
      const hw = u < 0.45
        ? 14.5 + Math.sin((u / 0.45) * Math.PI * 0.5) * 3.0
        : 17.5 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.55);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 6;
        if (dy < -11 || (Math.abs(nx) < 0.25 && dy < -2)) c = 7; // sculpted brow crest
        else if (Math.abs(nx) > 0.76 || dy > 11) c = 5;
        else if (nx < -0.2 && dy < 4) c = 7;
        // Internal dark jaw crease
        if (dy > 5 && dy < 13 && Math.abs(dx) < 10) c = 5;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Angry slanted brows carving sharp shadow over golden eyes
    for (let side of [-1, 1]) {
      for (let k = 0; k <= 7; k++) {
        setPx(cx + side * (3 + k), cy - 3 - k * 0.55, 1);
        setPx(cx + side * (3 + k), cy - 2 - k * 0.55, 1);
      }
    }

    // 4. Fierce golden eyes flashing sharply TWICE per cycle
    const eyeFlash = (t >= 6 && t < 13) || (t >= 18 && t < 25);
    for (let side of [-1, 1]) {
      for (let k = 0; k <= 6; k++) {
        const ex = cx + side * (3.5 + k);
        const ey = cy - 0.5 - k * 0.52;
        setPx(ex, ey, eyeFlash ? 13 : 12);
        setPx(ex, ey + 1, eyeFlash ? 12 : 11);
        if (k >= 1 && k <= 4) setPx(ex, ey + 2, 12);
      }
      if (eyeFlash) {
        // Horizontal piercing eye glint streak
        const gx = cx + side * 6.5;
        const gy = cy - 1.5;
        for (let s = -4; s <= 4; s++) setPx(gx + s, gy, Math.abs(s) <= 1 ? 13 : 12);
      }
    }

    // Grimacing dark mouth & sharp white fangs
    for (let dx = -8; dx <= 8; dx++) {
      setPx(cx + dx, cy + 9, 1);
      setPx(cx + dx, cy + 10, 1);
      if (Math.abs(dx) >= 3 && Math.abs(dx) <= 6) setPx(cx + dx, cy + 8, 1);
    }
    // Two upward lower fangs & two downward upper fangs
    setPx(cx - 5, cy + 8, 13); setPx(cx - 5, cy + 9, 13);
    setPx(cx + 5, cy + 8, 13); setPx(cx + 5, cy + 9, 13);
    setPx(cx - 2, cy + 10, 13); setPx(cx + 2, cy + 10, 13);

    // Crisp 1px near-black outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bossmark_16bit;
},
function(){
const minimapplayer_16bit = (() => {
  // ミニマップ現在地　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 28, 62],      // 1: K crisp dark navy outline
    // Expanding pale-blue ripple ring
    [42, 114, 206],    // 2: ripple outer edge
    [102, 186, 250],   // 3: ripple bright sky
    [186, 234, 255],   // 4: ripple inner glint
    // Blue round pedestal disc
    [18, 56, 138],     // 5: base deep cobalt rim
    [34, 106, 218],    // 6: base vivid blue body
    [88, 174, 252],    // 7: base bright upper bevel
    // White right-pointing triangle marker
    [164, 186, 218],   // 8: arrow lower shade
    [224, 238, 252],   // 9: arrow mid silver-white
    [255, 255, 255],   // 10: arrow pure white top face
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 34.5;

    // 1. Expanding outer pale-blue radar ripple ring
    const ru = (t / N) % 1;
    const rRip = 19.5 + ru * 7.8;
    const rThick = ru > 0.72 ? 1.0 : 1.75;
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      if (ru > 0.78 && i % 2 === 0) continue; // crisp dot breakup as ripple dissipates
      const a = (i / steps) * TAU;
      const px = cx + Math.cos(a) * rRip;
      const py = cy + Math.sin(a) * rRip;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= rThick) {
            setPx(px + dx, py + dy, ru < 0.45 ? 4 : (ru < 0.72 ? 3 : 2));
          }
        }
      }
    }

    // 2. Sculpted round blue pedestal disc with slight lower 3D lip
    const R = 18.0;
    for (let dy = -R; dy <= R + 3; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const dBot = Math.hypot(dx, dy - 2.6);
        const dTop = Math.hypot(dx, dy);
        if (dBot <= R && dTop > R) setPx(cx + dx, cy + dy, 5);
        else if (dTop <= R) {
          const lit = -(dx * 0.5 + dy * 0.65) / R;
          let c = 6;
          if (dTop > R - 2.8) c = lit > 0.15 ? 7 : 5;
          else if (lit > 0.25) c = 7;
          else if (lit < -0.3) c = 5;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }

    // 3. White right-pointing navigation chevron/triangle pulsing slightly forward
    const pulse = Math.max(0, Math.sin(phase));
    const ax = cx + Math.round(pulse * 2.2) - 1;
    const pts = [
      [ax - 8, cy - 10],
      [ax + 12, cy],
      [ax - 8, cy + 10],
      [ax - 3.5, cy],
    ];
    // Internal dark outline separating arrow cleanly from blue disc
    for (let y = 20; y <= 50; y++) {
      for (let x = 20; x <= 52; x++) {
        if (insidePoly(x, y, pts)) continue;
        if (insidePoly(x - 1, y, pts) || insidePoly(x + 1, y, pts) ||
            insidePoly(x, y - 1, pts) || insidePoly(x, y + 1, pts)) {
          setPx(x, y, 1);
        }
      }
    }
    for (let y = 20; y <= 50; y++) {
      for (let x = 20; x <= 52; x++) {
        if (!insidePoly(x, y, pts)) continue;
        let c = 10;
        if (y > cy + 2) c = 8;
        else if (y > cy) c = 9;
        setPx(x, y, c);
      }
    }

    // Crisp 1px deep navy outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapplayer_16bit;
},
function(){
const minimapchest_16bit = (() => {
  // ミニマップ宝箱印　12fps・42コマ
  const S = 68;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 18, 16],      // 1: K crisp dark espresso-garnet outline
    // Red wooden chest body
    [118, 24, 28],     // 2: red wood deep shadow
    [178, 36, 36],     // 3: rich crimson wood
    [224, 70, 56],     // 4: lit red plank top
    // Gold straps, trim, and clasp lock
    [138, 78, 14],     // 5: gold shadow
    [214, 148, 28],    // 6: antique gold
    [252, 206, 62],    // 7: bright gold bevel
    [255, 248, 178],   // 8: luminous golden glow
    [255, 255, 242],   // 9: pure white gleam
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
    // Shift so frame 0 shows lively bounce with lid slightly cracked and golden glow peeking out
    const u = ((t / N) + 0.34) % 1;
    grid.fill(0);

    // Gentle hop + lid peek
    let hop = 0, crack = 0;
    if (u >= 0.16 && u < 0.68) {
      const p = (u - 0.16) / 0.52;
      hop = Math.sin(p * Math.PI) * 5.0;
      crack = Math.sin(p * Math.PI) * 5.0;
    }

    const cx = 33.5;
    const baseY = Math.round(52 - hop);

    // 1. Chest lower box body (front rounded bevel + 3 gold vertical bands)
    const xL = 13, xR = 54;
    const boxTop = baseY - 19;
    const boxBot = baseY;
    for (let y = boxTop; y <= boxBot; y++) {
      for (let x = xL; x <= xR; x++) {
        const isGoldBand = x <= xL + 4 || x >= xR - 4 || y >= boxBot - 3;
        let c;
        if (isGoldBand) {
          c = (x < cx - 8 || y < boxTop + 3) ? 7 : (x > xR - 5 || y > boxBot - 2 ? 5 : 6);
        } else {
          // Horizontal red wood planks
          const plankEdge = (y - boxTop) % 6 === 0;
          c = plankEdge ? 2 : (x < cx + 4 ? 3 : 2);
          if (y === boxTop + 1 && x < xR - 5) c = 4;
        }
        setPx(x, y, c);
      }
    }

    // 2. Peeking warm golden light spilling from inside crack!
    if (crack > 0.6) {
      const cH = Math.round(crack);
      for (let y = boxTop - cH; y < boxTop; y++) {
        for (let x = xL + 3; x <= xR - 3; x++) {
          const dCenter = Math.abs(x - cx) / 18;
          setPx(x, y, dCenter < 0.45 ? 9 : (dCenter < 0.78 ? 8 : 7));
        }
      }
      // Subtle upward golden sparkle rays peeking over the lid gap
      if (crack > 2.4) {
        const gx = Math.round(cx), gy = boxTop - cH - 1;
        setPx(gx, gy - 14, 9);
        setPx(gx - 1, gy - 13, 8); setPx(gx + 1, gy - 13, 8);
      }
    }

    // 3. Arched red-and-gold lid slightly lifted upward when peeking
    const lidBot = boxTop - Math.round(crack);
    const lidH = 14;
    for (let j = 0; j <= lidH; j++) {
      const y = lidBot - j;
      const v = j / lidH;
      const inset = Math.round(Math.pow(v, 2.2) * 5.0);
      for (let x = xL + inset - (j < 2 ? 1 : 0); x <= xR - inset + (j < 2 ? 1 : 0); x++) {
        const isGoldBand = x <= xL + inset + 4 || x >= xR - inset - 4 || j <= 2;
        let c;
        if (isGoldBand) {
          c = (j >= lidH - 3 || (x < cx - 8 && j > 1)) ? 7 : (x > xR - inset - 5 || j === 0 ? 5 : 6);
        } else {
          c = v > 0.62 ? 4 : (v < 0.25 ? 2 : 3);
        }
        // Subtle seam dividing upper dome curve
        if (j === 7 && !isGoldBand) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Chunky front golden clasp & dark keyhole
    const kcy = boxTop + 2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) === 5 && Math.abs(dy) === 5) continue;
        let c = 6;
        if (dy <= -3 || dx <= -3) c = 7;
        else if (dy >= 3 || dx >= 3) c = 5;
        setPx(cx + dx, kcy + dy, c);
      }
    }
    // Crisp dark keyhole outline
    for (let dy = -5; dy <= 5; dy++) {
      setPx(cx - 6, kcy + dy, 1); setPx(cx + 6, kcy + dy, 1);
    }
    for (let dx = -5; dx <= 5; dx++) {
      setPx(cx + dx, kcy + 6, 1);
    }
    // Keyhole slot
    setPx(cx, kcy - 1, 1); setPx(cx - 1, kcy - 1, 1); setPx(cx + 1, kcy - 1, 1);
    setPx(cx, kcy, 1); setPx(cx, kcy + 1, 1); setPx(cx, kcy + 2, 1);

    // Extra twinkling white cross right on top of lid when light peaks
    if (crack > 2.8) {
      const sx = 24, sy = lidBot - lidH - 1;
      setPx(sx, sy, 9);
      setPx(sx - 1, sy, 8); setPx(sx + 1, sy, 8);
      setPx(sx, sy - 1, 8); setPx(sx, sy + 1, 8);
    }

    // Crisp 1px dark espresso-garnet outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapchest_16bit;
},
function(){
const minimapquest_16bit = (() => {
  // クエスト目標印　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 30, 10],      // 1: K crisp dark bronze outline
    [154, 86, 16],     // 2: deep amber side/shadow
    [224, 158, 28],    // 3: rich gold body
    [255, 214, 62],    // 4: vivid bright gold
    [255, 246, 164],   // 5: pale lemon bevel highlight
    [255, 255, 246],   // 6: pure white sparkle glint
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
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Lively rhythmic vertical bounce
    const bounce = Math.sin(phase * 2) * 3.2;
    const cx = 33.5;
    const dy0 = Math.round(bounce);

    // 1. Chunky 3D golden exclamation bar (broad rounded top tapering neatly downward)
    const topY = 12 + dy0;
    const botY = 41 + dy0;
    for (let y = topY; y <= botY; y++) {
      const u = (y - topY) / (botY - topY); // 0 = top, 1 = bottom
      let hw;
      if (u < 0.16) {
        hw = 9.0 * Math.sqrt(Math.max(0, 1 - Math.pow((0.16 - u) / 0.16, 2)));
      } else if (u < 0.88) {
        hw = 9.0 - ((u - 0.16) / 0.72) * 4.4;
      } else {
        hw = 4.6 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2)));
      }
      if (hw < 0.4) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 4;
        if (nx > 0.36 || u > 0.90) c = 2; // 3D right/bottom bevel shade
        else if (nx > 0.08) c = 3;
        else if (nx < -0.35 && u < 0.72) c = 5;
        // Crisp glossy highlight stripe down left face
        if (nx > -0.68 && nx < -0.28 && u > 0.12 && u < 0.62) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Chunky round 3D golden bottom dot
    const dotY = 51 + dy0;
    const dR = 5.4;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > dR) continue;
        const lit = -(dx * 0.5 + dy * 0.65) / dR;
        let c = 4;
        if (lit < -0.32) c = 2;
        else if (lit < 0.05) c = 3;
        else if (Math.hypot(dx + 1.8, dy + 1.8) < 1.8) c = 6;
        else if (lit > 0.3) c = 5;
        setPx(cx + dx, dotY + dy, c);
      }
    }

    // 3. Small crisp white star gleaming once near top apex
    const flash = Math.pow(Math.max(0, Math.sin(phase - 0.4)), 4);
    if (flash > 0.25) {
      const gx = 28;
      const gy = topY + 2;
      const arm = Math.round(1 + flash * 3.5);
      setPx(gx, gy, 6);
      for (let i = 1; i <= arm; i++) {
        setPx(gx + i, gy, i <= 2 ? 6 : 5);
        setPx(gx - i, gy, i <= 2 ? 6 : 5);
        setPx(gx, gy + i, i <= 2 ? 6 : 5);
        setPx(gx, gy - i, i <= 2 ? 6 : 5);
      }
    }

    // Crisp 1px dark bronze outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapquest_16bit;
},
function(){
const minimapshop_16bit = (() => {
  // ミニマップ商店印　12fps・42コマ
  const S = 68;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 38, 22],      // 1: K crisp dark forest outline
    // Green rounded drawstring pouch
    [22, 82, 38],      // 2: cloth deep fold shadow
    [40, 146, 62],     // 3: cloth emerald mid
    [82, 198, 92],     // 4: cloth bright sunlit green
    [146, 232, 142],   // 5: cloth highlight bevel
    // Brown tie rope around neck
    [98, 56, 24],      // 6: rope dark brown
    [164, 102, 46],    // 7: rope warm tan
    // Gold coin emblem on front
    [148, 86, 16],     // 8: coin shadow edge
    [224, 162, 30],    // 9: coin antique gold
    [255, 220, 72],    // 10: coin bright gold
    [255, 255, 238],   // 11: pure white diagonal sheen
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
    const phase = (t / N) * TAU;
    grid.fill(0);

    const hop = Math.max(0, Math.sin(phase));
    const sx = 1.0 + 0.06 * Math.sin(phase * 2);
    const sy = 1.0 - 0.05 * Math.sin(phase * 2);
    const cx = 33.5;
    const cy = 38.0 - hop * 2.5;

    // 1. Flared ruffled pouch top
    for (let dy = -12; dy <= 0; dy++) {
      const u = (dy + 12) / 12;
      const hw = (11.5 - u * 5.0) * sx;
      const y = cy - 16 + dy * sy;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -10 && Math.sin(dx * 0.9) > 0.35) continue;
        const nx = dx / Math.max(1, hw);
        const pleat = Math.sin(dx * 1.15);
        let c = pleat > 0.2 ? 4 : (pleat < -0.35 ? 2 : 3);
        if (nx < -0.3 && pleat > 0) c = 5;
        if (nx > 0.45) c = 2;
        setPx(cx + dx, y, c);
      }
    }

    // 2. Plump green pouch body
    for (let dy = -17; dy <= 19; dy++) {
      const ny = dy / (18.5 * sy);
      if (Math.abs(ny) > 1.0) continue;
      const pear = 1.0 + 0.16 * ny;
      const hw = 19.2 * sx * Math.sqrt(Math.max(0, 1 - ny * ny)) * pear;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        const lit = -(nx * 0.52 + ny * 0.65);
        let c = 3;
        if (lit > 0.35) c = 5;
        else if (lit > 0.05) c = 4;
        else if (lit < -0.35 || ny > 0.72) c = 2;
        if (ny < -0.55 && (Math.abs(dx) === 3 || Math.abs(dx) === 7)) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 3. Drawstring tie cord around neck
    const neckY = Math.round(cy - 16 * sy);
    for (let dx = -8; dx <= 8; dx++) {
      setPx(cx + dx, neckY, dx < 2 ? 7 : 6);
      setPx(cx + dx, neckY + 1, 6);
      setPx(cx + dx, neckY + 2, 1);
    }
    setPx(cx + 8, neckY + 1, 7); setPx(cx + 10, neckY + 2, 7);
    setPx(cx + 11, neckY + 3, 6); setPx(cx + 10, neckY + 4, 6);
    setPx(cx + 9, neckY + 1, 7); setPx(cx + 11, neckY + 1, 6);

    // 4. Clean sculpted golden coin emblem with inner ring & diamond crest (unmistakably a coin!)
    const coinY = cy + 2.5;
    const cR = 9.4;
    const sheenPos = t < 24 ? -18 + (t / 24) * 36 : -99;

    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cR + 1.0) continue;
        if (d > cR) {
          setPx(cx + dx, coinY + dy, 1);
          continue;
        }
        const lit = -(dx * 0.5 + dy * 0.65) / cR;
        let c = 9;
        if (d > cR - 2.1) {
          // Outer raised gold rim
          c = lit > 0.15 ? 10 : 8;
        } else if (d > cR - 3.1) {
          // Crisp inner recessed coin ring groove
          c = lit > 0.25 ? 8 : 10;
        } else {
          // Inner face with clean centered diamond/gem relief (no text!)
          const md = Math.abs(dx) + Math.abs(dy);
          c = lit > 0.2 ? 10 : 9;
          if (md <= 3.2 && md > 1.8) c = 8;
          else if (md <= 1.8) c = 10;
        }
        if (Math.abs((dx + dy * 0.7) - sheenPos) < 1.8) c = 11;
        setPx(cx + dx, coinY + dy, c);
      }
    }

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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapshop_16bit;
},
function(){
const minimapboss_16bit = (() => {
  // ミニマップ強敵印　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [38, 10, 14],      // 1: K crisp dark crimson-black outline
    // Red warning outer ring
    [122, 18, 24],     // 2: ring deep shadow
    [206, 36, 38],     // 3: ring danger red
    [255, 108, 92],    // 4: ring pulsing bright warning sheen
    // Recessed dark danger disc interior
    [48, 14, 20],      // 5: dark burgundy interior
    [76, 22, 30],      // 6: inner subtle glow
    // White horned skull
    [164, 174, 196],   // 7: bone shadow
    [224, 232, 246],   // 8: off-white bone
    [255, 255, 255],   // 9: crisp white skull crown
    // Glowing red skull eyes
    [248, 52, 52],     // 10: lit danger eye
    [255, 178, 134],   // 11: hot bright eye glint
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
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // Warning outer ring strongly pulses radius & sheen
    const pulse = 0.5 + 0.5 * Math.cos(phase * 2);
    const R = 23.0 + pulse * 2.2;
    const eyesLit = Math.sin(phase * 2) > 0.05;

    // 1. Round red warning frame
    for (let y = 6; y <= S - 7; y++) {
      for (let x = 6; x <= S - 7; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        let c = 5;
        if (d > R - 4.8) {
          if (pulse > 0.55) c = lit > -0.15 ? 4 : 3;
          else c = lit > 0.25 ? 4 : (lit < -0.35 ? 2 : 3);
        } else if (d > R - 6.0) {
          c = 1;
        } else {
          c = (eyesLit && d < R * 0.65) ? 6 : 5;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. White curved horns jutting from sides of skull
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const hx = cx + side * (8.5 + u * 6.5 - u * u * 2.0);
        const hy = cy - 4.0 - u * 9.5;
        const hw = 2.8 * (1 - u * 0.78);
        const ri = Math.ceil(hw);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) <= hw) setPx(hx + dx, hy + dy, dx * side > 0 ? 7 : 9);
          }
        }
      }
    }

    // 3. White horned skull cranium
    for (let dy = -11; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9.8, (dy + 2.5) / 8.8);
        if (d > 1.0) continue;
        let c = 8;
        if (dy < -4 && dx < 3) c = 9;
        else if (dx > 4 || dy > 2) c = 7;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Lower jaw & 3 crisp bone teeth
    for (let dy = 5; dy <= 11; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dy >= 8 && (dx === -2 || dx === 1 || dx === 2) && dy >= 9) continue;
        setPx(cx + dx, cy + dy, dx > 2 ? 7 : 8);
      }
    }
    // Dark tooth gaps
    setPx(cx - 2, cy + 9, 5); setPx(cx - 2, cy + 10, 5); setPx(cx - 2, cy + 11, 5);
    setPx(cx + 2, cy + 9, 5); setPx(cx + 2, cy + 10, 5); setPx(cx + 2, cy + 11, 5);

    // 4. Deep dark eye sockets with red flashing eyes
    for (const side of [-1, 1]) {
      const ex = cx + side * 4.0;
      const ey = cy - 1.0;
      for (let dy = -3; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx / 2.8, dy / 2.6) <= 1.0) setPx(ex + dx, ey + dy, 1);
        }
      }
      if (eyesLit) {
        setPx(ex, ey, 11);
        setPx(ex - 1, ey, 10); setPx(ex + 1, ey, 10);
        setPx(ex, ey - 1, 10); setPx(ex, ey + 1, 10);
      }
    }
    // Tiny inverted triangle nose hole
    setPx(cx, cy + 2, 1); setPx(cx - 1, cy + 3, 1); setPx(cx + 1, cy + 3, 1);

    // Crisp 1px dark outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapboss_16bit;
},
function(){
const deckcards_16bit = (() => {
  // 手札デッキ　12fps・42コマ
  const S = 68;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 46],      // 1: K crisp dark navy outline
    // Crisp white/cream card border stock
    [176, 188, 212],   // 2: card rim cool shadow
    [234, 240, 252],   // 3: card rim clean white
    [255, 255, 255],   // 4: card pure white highlight glow
    // Blue geometric patterned card back
    [24, 58, 134],     // 5: dark royal blue pattern field
    [42, 98, 206],     // 6: vivid blue back
    [88, 158, 244],    // 7: sky-blue diamond geometric pattern
    [255, 212, 86],    // 8: tiny gold center diamond accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawCard(cx, cy, ang, litBorder) {
    const hw = 10.5, hh = 15.0;
    const c = Math.cos(-ang), s = Math.sin(-ang);
    const mask = new Uint8Array(S * S);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const qx = Math.abs(lx) - (hw - 2.0);
        const qy = Math.abs(ly) - (hh - 2.0);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 2.0;
        if (sd <= 0) mask[y * S + x] = 1;
      }
    }
    // Internal dark outline separating fanned overlapping cards
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
          if (grid[idx] !== 0) grid[idx] = 1;
        }
      }
    }
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        let col;
        if (ax > hw - 2.2 || ay > hh - 2.2) {
          col = litBorder ? 4 : (lx > 6 || ly > 10 ? 2 : 3);
        } else if (ax > hw - 3.3 || ay > hh - 3.3) {
          col = 5;
        } else {
          // Geometric blue diamond lattice card back (no text or numbers!)
          const dCenter = Math.abs(lx) / 5.5 + Math.abs(ly) / 8.0;
          if (dCenter < 0.45) col = 8;
          else if (Math.abs(dCenter - 0.85) < 0.22) col = 7;
          else if (((Math.round(lx + 15) + Math.round(ly + 15)) % 4) === 0) col = 7;
          else if (dCenter < 1.35) col = 6;
          else col = 5;
        }
        grid[idx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift cycle so frame 0 shows center card smoothly raised & gleaming!
    const u = ((t / N) + 0.26) % 1;
    grid.fill(0);

    // Center card glides smoothly upward and settles back
    const slide = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) : 0;
    const lift = Math.round(slide * 8.0);
    const lit = slide > 0.35;

    // 1. Left fanned card (slightly behind)
    drawCard(21.5, 41.0, -0.34, false);
    // 2. Right fanned card
    drawCard(45.5, 41.0, 0.34, false);
    // 3. Center hero card drawing smoothly upward
    drawCard(33.5, 37.5 - lift, 0.0, lit);

    // Tiny white glint corner star when raised highest
    if (slide > 0.72) {
      const gx = 24, gy = 22 - lift + 1;
      grid[gy * S + gx] = 4;
      grid[(gy - 1) * S + gx] = 4; grid[(gy + 1) * S + gx] = 4;
      grid[gy * S + (gx - 1)] = 4; grid[gy * S + (gx + 1)] = 4;
    }

    // Crisp 1px dark navy outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deckcards_16bit;
},
function(){
const equipslot_16bit = (() => {
  // 装備スロット　12fps・48コマ
  const S = 68;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 18, 36],      // 1: K crisp dark navy outline
    // Golden sculpted rounded-square frame & corner rivets
    [136, 80, 18],     // 2: frame bronze shadow
    [206, 146, 30],    // 3: frame antique gold
    [252, 206, 66],    // 4: frame bright gold bevel
    [255, 252, 214],   // 5: rivet pure glint flash
    // Deep recessed navy slot backing
    [18, 28, 62],      // 6: deep dark recess
    [26, 42, 88],      // 7: slot mid navy
    // Soft pulsing pale sword silhouette inside empty slot
    [60, 82, 134],     // 8: sword silhouette dim
    [98, 128, 186],    // 9: sword silhouette mid
    [146, 178, 228],   // 10: sword silhouette lit peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function roundBoxDist(dx, dy, halfW, halfH, rad) {
    const qx = Math.abs(dx) - (halfW - rad);
    const qy = Math.abs(dy) - (halfH - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;

    // 1. Gold-rimmed dark-navy rounded-square slot (25px half -> 52px span = 76%)
    for (let y = 7; y <= S - 8; y++) {
      for (let x = 7; x <= S - 8; x++) {
        const dx = x - cx, dy = y - cy;
        const d = roundBoxDist(dx, dy, 25.0, 25.0, 7.5);
        if (d > 0) continue;
        const lit = -(dx * 0.5 + dy * 0.7) / 25;
        let c = 6;
        if (d > -4.6) {
          if (d > -1.8 && lit > 0.25) c = 4;
          else if (lit > 0.1) c = 4;
          else if (lit < -0.3) c = 2;
          else c = 3;
        } else if (d > -6.0) {
          c = 1; // crisp inner recess bevel
        } else {
          // Subtle inner vignette shadow
          c = Math.hypot(dx, dy) < 16 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Soft diagonal sword silhouette slowly pulsing inside empty slot
    const silPulse = 0.5 + 0.5 * Math.sin(phase);
    const cSil = silPulse > 0.65 ? 10 : (silPulse > 0.3 ? 9 : 8);
    const cSilEdge = silPulse > 0.65 ? 9 : 8;
    const ox = 20.5, oy = 46.5;
    const dirX = 0.7071, dirY = -0.7071;
    const prpX = -0.7071, prpY = -0.7071;

    // Blade
    for (let a = 11; a <= 38; a += 0.5) {
      const hw = a > 30 ? 3.5 * Math.max(0, 1 - (a - 30) / 8.5) : 3.5;
      for (let p = -hw; p <= hw; p += 0.5) {
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, Math.abs(p) < hw * 0.5 ? cSil : cSilEdge);
      }
    }
    // Crossguard
    for (let p = -7.2; p <= 7.2; p += 0.5) {
      for (let a = 8.5; a <= 11.0; a += 0.5) setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, cSil);
    }
    // Grip & pommel
    for (let a = 2; a <= 8.5; a += 0.5) {
      for (let p = -1.8; p <= 1.8; p += 0.5) setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, cSilEdge);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(ox + dx, oy + dy, cSil);
      }
    }

    // 3. Four corner decorative rivets gleaming clockwise one by one
    const rivets = [
      [15, 15], [52, 15], [52, 52], [15, 52],
    ];
    const activeCorner = Math.floor((t / N) * 4) % 4;
    for (let i = 0; i < 4; i++) {
      const [rx, ry] = rivets[i];
      const lit = i === activeCorner;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.3) continue;
          if (d > 1.7) setPx(rx + dx, ry + dy, lit ? 4 : 2);
          else setPx(rx + dx, ry + dy, lit ? 5 : (dx + dy < 0 ? 4 : 3));
        }
      }
    }

    // Crisp 1px dark navy outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equipslot_16bit;
},
function(){
const levelupbadge_16bit = (() => {
  // レベルアップ印　12fps・36コマ
  const S = 68;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 30, 10],      // 1: K crisp dark bronze outline
    [152, 86, 14],     // 2: arrow/star deep amber shadow
    [224, 158, 28],    // 3: rich gold body
    [255, 214, 62],    // 4: vivid bright gold
    [255, 244, 148],   // 5: pale lemon bevel
    [255, 255, 242],   // 6: dazzling pure white gleam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function drawStar(cx, cy, rOut, rIn, twinkle) {
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      const r = (k % 2 === 0 ? rOut : rIn) * (0.75 + 0.35 * twinkle);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rm = Math.ceil(rOut * 1.2 + 1);
    for (let dy = -rm; dy <= rm; dy++) {
      for (let dx = -rm; dx <= rm; dx++) {
        if (!insidePoly(cx + dx, cy + dy, pts)) continue;
        const d = Math.hypot(dx, dy);
        let c = 4;
        if (d < rIn * 0.7 || twinkle > 0.65) c = 6;
        else if (dx + dy < 0) c = 5;
        else if (dy > 2) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;

    // Central thick golden upward arrow stretches smoothly upward & gleams white
    const boost = Math.pow(Math.max(0, Math.sin(phase)), 1.6);
    const tipY = Math.round(13 - boost * 4.0);
    const headBaseY = Math.round(31 - boost * 3.0);
    const shaftBot = 54;
    const halfHead = 16.5;
    const halfShaft = 8.0;

    // Arrowhead
    for (let y = tipY; y <= headBaseY; y++) {
      const u = (y - tipY) / Math.max(1, headBaseY - tipY);
      const hw = halfHead * u;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 4;
        if (nx > 0.32 || y === headBaseY) c = 2;
        else if (nx > 0.04) c = 3;
        else if (nx < -0.3) c = 5;
        if (boost > 0.45 && (nx < 0.25 || u < 0.45)) c = 6;
        setPx(x, y, c);
      }
    }

    // Thick sculpted arrow shaft
    for (let y = headBaseY + 1; y <= shaftBot; y++) {
      for (let x = Math.ceil(cx - halfShaft); x <= Math.floor(cx + halfShaft); x++) {
        const nx = (x - cx) / halfShaft;
        let c = 4;
        if (nx > 0.35 || y >= shaftBot - 1) c = 2;
        else if (nx > 0.06) c = 3;
        else if (nx < -0.45) c = 5;
        // Traveling upward bright sheen band
        const sheenY = shaftBot - ((t / N) * 42);
        if (Math.abs(y - sheenY) < 4.5 && nx < 0.45) c = 6;
        setPx(x, y, c);
      }
    }

    // Two small flanking stars alternating twinkle left <-> right
    const twL = Math.max(0, Math.sin(phase * 2));
    const twR = Math.max(0, Math.sin(phase * 2 + Math.PI));
    drawStar(14.5, 42.0, 6.2, 2.5, twL);
    drawStar(52.5, 36.0, 6.2, 2.5, twR);

    // Crisp 1px dark bronze outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return levelupbadge_16bit;
},
function(){
const questcomplete_16bit = (() => {
  // クエスト達成印　12fps・42コマ
  const S = 68;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 42, 24],      // 1: K crisp dark forest outline
    // Green shield-shaped ribbon banner
    [18, 78, 38],      // 2: banner deep shadow edge
    [34, 146, 62],     // 3: banner rich emerald mid
    [76, 206, 94],     // 4: banner bright green bevel
    [164, 244, 166],   // 5: banner dazzling glow sheen
    // Thick golden checkmark drawn left -> right
    [152, 86, 14],     // 6: check bronze shadow
    [226, 162, 28],    // 7: check antique gold
    [255, 222, 72],    // 8: check bright vivid gold
    [255, 255, 238],   // 9: pure white flash glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function shieldHalfWidth(v) {
    // Broad sculpted shield-ribbon silhouette
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 15.0 + v * 62;
    if (v < 0.56) return 20.0;
    const u = (v - 0.56) / 0.44;
    return 20.0 * Math.pow(Math.max(0, 1 - u), 0.72);
  }

  function drawCheckStroke(progress) {
    // Checkmark polyline: (20, 33) -> (30, 43) -> (48, 22)
    const p0 = [20.5, 33.5], p1 = [30.0, 43.0], p2 = [47.5, 22.0];
    const len1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const len2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const total = len1 + len2;
    const drawn = progress * total;

    const thick = 3.6;
    const pts = [];
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const d = (i / steps) * total;
      if (d > drawn) break;
      let px, py;
      if (d <= len1) {
        const u = d / len1;
        px = p0[0] + (p1[0] - p0[0]) * u;
        py = p0[1] + (p1[1] - p0[1]) * u;
      } else {
        const u = (d - len1) / len2;
        px = p1[0] + (p2[0] - p1[0]) * u;
        py = p1[1] + (p2[1] - p1[1]) * u;
      }
      pts.push([px, py]);
    }
    if (!pts.length) return;

    // 1. Dark border behind thick golden check so it pops crisp off green banner
    for (const [px, py] of pts) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist <= thick + 1.15 && dist > thick - 0.1) setPx(px + dx, py + dy, 1);
        }
      }
    }
    // 2. Sculpted golden check fill
    for (const [px, py] of pts) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > thick) continue;
          let c = 8;
          if (dy > 1.2 || dx > 1.6) c = 6;
          else if (dy > 0.2) c = 7;
          else if (dy < -1.3) c = 9;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift cycle so frame 0 shows full checkmark gleaming proudly!
    const u = ((t / N) + 0.56) % 1;
    grid.fill(0);

    const cx = 33.5;
    const topY = 10;
    const shH = 48;

    let progress, shieldFlash;
    if (u < 0.42) {
      // Smoothly draws left -> right
      progress = Math.min(1, u / 0.36);
      shieldFlash = 0;
    } else if (u < 0.72) {
      // Complete check + whole shield gleams brightly once!
      progress = 1.0;
      shieldFlash = Math.sin(((u - 0.42) / 0.30) * Math.PI);
    } else {
      progress = 1.0;
      shieldFlash = 0;
    }

    // 1. Green shield-ribbon banner with golden trim line inside
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx;
        const ad = Math.abs(dx);
        const rim = ad > hw - 3.6 || v < 0.085 || v > 0.90;
        let c = 3;
        if (rim) {
          c = (dx < 0 && v < 0.65) ? 4 : (dx > hw * 0.3 || v > 0.65 ? 2 : 3);
          if (shieldFlash > 0.4) c = 5;
        } else if (ad > hw - 4.8 || Math.abs(v - 0.095) < 0.025) {
          c = 7; // subtle thin inner gold stitching border
        } else {
          c = dx < 0 ? (shieldFlash > 0.35 ? 5 : 4) : (shieldFlash > 0.65 ? 4 : 3);
          // Subtle ribbon notch fold highlight along top
          if (v < 0.22 && dx < 6) c = shieldFlash > 0.3 ? 9 : 5;
        }
        setPx(x, y, c);
      }
    }

    // 2. Thick golden checkmark
    drawCheckStroke(progress);

    // 3. White sparkle flash right above upper-right tip when complete
    if (shieldFlash > 0.35) {
      const gx = 48, gy = 18;
      setPx(gx, gy, 9);
      setPx(gx - 1, gy, 8); setPx(gx + 1, gy, 8);
      setPx(gx, gy - 1, 8); setPx(gx, gy + 1, 8);
    }

    // Crisp 1px dark forest outline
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return questcomplete_16bit;
}
]);
