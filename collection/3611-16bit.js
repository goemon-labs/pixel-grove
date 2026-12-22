window.pixelBatch("3611-16bit",[
function(){
const marionette_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [88,48,30],[146,84,48],[204,138,82],[242,196,136],
    [136,24,42],[218,44,58],[255,112,108],
    [22,56,136],[44,114,224],[108,184,252],
    [176,120,18],[248,196,46],[255,242,152],
    [176,168,188],[236,232,246],[255,255,255],
    [214,158,118],[246,204,164]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };
  const limb = (x0, y0, x1, y1, rad, hi, mid, lo) => {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.2) {
            px(cx + dx, cy + dy, (dx + dy < -0.5) ? hi : (dx + dy > 0.8) ? lo : mid);
          }
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2);
    const bounce = Math.sin(u * Math.PI * 4);
    const barTilt = sway * 0.14;
    const cb = Math.cos(barTilt), sb = Math.sin(barTilt);
    const bx = 36, by = 11;
    const barPt = (lx, ly) => [Math.round(bx + lx * cb - ly * sb), Math.round(by + lx * sb + ly * cb)];

    // Bar endpoints
    const [hlX, hlY] = barPt(-17, 0);
    const [hrX, hrY] = barPt(17, 0);
    const [flX, flY] = barPt(-9, 3);
    const [frX, frY] = barPt(9, 3);
    const [hdTX, hdTY] = barPt(0, 1);

    // Marionette joint positions reacting to tilted wooden cross!
    const bobY = Math.round(bounce * 1.2);
    const pCx = 36 + Math.round(sway * 1.5);
    const pHeadY = 31 + bobY;
    const lHandLift = Math.round(Math.max(-4, Math.min(7, -sway * 6)));
    const rHandLift = Math.round(Math.max(-4, Math.min(7, sway * 6)));
    const lLegLift = Math.round(Math.max(-2, Math.min(7, sway * 5.5)));
    const rLegLift = Math.round(Math.max(-2, Math.min(7, -sway * 5.5)));

    const lHandX = pCx - 13, lHandY = 44 - lHandLift + bobY;
    const rHandX = pCx + 13, rHandY = 44 - rHandLift + bobY;
    const lKneeX = pCx - 7, lKneeY = 54 - lLegLift + bobY;
    const rKneeX = pCx + 7, rKneeY = 54 - rLegLift + bobY;

    grid.fill(0);
    // Thin taut pale strings connecting wooden cross to puppet!
    line(hlX, hlY, lHandX, lHandY, 16);
    line(hrX, hrY, rHandX, rHandY, 16);
    line(flX, flY, lKneeX, lKneeY, 15);
    line(frX, frY, rKneeX, rKneeY, 15);
    line(hdTX, hdTY, pCx, pHeadY - 5, 16);

    // Upper wooden cross controller bar!
    const [f1x, f1y] = barPt(-10, -4), [f2x, f2y] = barPt(10, 4);
    for (let i = -1; i <= 1; i++) {
      line(f1x, f1y + i, f2x, f2y + i, i === -1 ? 5 : i === 1 ? 2 : 4);
    }
    const [m1x, m1y] = barPt(-18, 0), [m2x, m2y] = barPt(18, 0);
    for (let i = -1; i <= 1; i++) {
      line(m1x, m1y + i, m2x, m2y + i, i === -1 ? 5 : i === 1 ? 2 : 3);
    }
    disc(bx, by, 2, 13);
    px(bx - 1, by - 1, 14);
    px(hlX, hlY, 14); px(hrX, hrY, 14);

    // Marionette legs (left blue, right red!)
    limb(pCx - 4, 48 + bobY, lKneeX, lKneeY, 2, 11, 10, 9);
    limb(lKneeX, lKneeY, lKneeX - 2, lKneeY + 7, 2, 11, 10, 9);
    limb(lKneeX - 2, lKneeY + 7, lKneeX - 6, lKneeY + 8, 2, 8, 7, 6);
    disc(lKneeX - 7, lKneeY + 7, 1, 13);

    limb(pCx + 4, 48 + bobY, rKneeX, rKneeY, 2, 8, 7, 6);
    limb(rKneeX, rKneeY, rKneeX + 2, rKneeY + 7, 2, 8, 7, 6);
    limb(rKneeX + 2, rKneeY + 7, rKneeX + 6, rKneeY + 8, 2, 11, 10, 9);
    disc(rKneeX + 7, rKneeY + 7, 1, 13);

    // Arms (left red, right blue!)
    limb(pCx - 6, 38 + bobY, lHandX + 2, lHandY + 1, 2, 8, 7, 6);
    disc(lHandX, lHandY, 2, 19);
    px(lHandX - 1, lHandY - 1, 17);
    limb(pCx + 6, 38 + bobY, rHandX - 2, rHandY + 1, 2, 11, 10, 9);
    disc(rHandX, rHandY, 2, 19);
    px(rHandX - 1, rHandY - 1, 17);

    // Harlequin red & blue diamond tunic torso
    for (let y = 36 + bobY; y <= 49 + bobY; y++) {
      const half = Math.round(5 + (y - (36 + bobY)) * 0.22);
      for (let x = pCx - half; x <= pCx + half; x++) {
        const rightHalf = x >= pCx;
        const checker = ((x - pCx + 10) >> 2) + ((y - 36 - bobY) >> 2);
        let c;
        if (rightHalf) c = (checker & 1) ? 10 : 7;
        else c = (checker & 1) ? 7 : 10;
        if (y === 36 + bobY) c = rightHalf ? 11 : 8;
        if (y === 49 + bobY) c = 13;
        px(x, y, c);
      }
    }
    // White scalloped jester neck ruff collar + tiny gold buttons
    for (let x = pCx - 7; x <= pCx + 7; x++) {
      const sc = Math.abs((x - pCx) % 4) < 2 ? 1 : 0;
      px(x, 35 + bobY, 17);
      px(x, 36 + bobY + sc, 16);
      px(x, 37 + bobY + sc, 15);
    }
    px(pCx, 41 + bobY, 14); px(pCx, 45 + bobY, 14);

    // Round wooden painted head
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx + dy * dy > 27) continue;
        px(pCx + dx, pHeadY + dy, (dx + dy < -2) ? 19 : (dx + dy > 3) ? 18 : 19);
      }
    }
    // Sweet eyes, rosy cheeks & tiny smile
    px(pCx - 2, pHeadY, 1); px(pCx + 2, pHeadY, 1);
    px(pCx - 3, pHeadY + 2, 8); px(pCx + 3, pHeadY + 2, 8);
    px(pCx - 1, pHeadY + 3, 6); px(pCx, pHeadY + 3, 6); px(pCx + 1, pHeadY + 3, 6);

    // Twin-horned red & blue jester cap with golden bells!
    for (let i = 0; i <= 7; i++) {
      px(pCx - 3 - i, pHeadY - 4 - (i < 4 ? i >> 1 : 2 - ((i - 4) >> 1)), 7);
      px(pCx - 3 - i, pHeadY - 5 - (i < 4 ? i >> 1 : 2 - ((i - 4) >> 1)), 8);
      px(pCx + 3 + i, pHeadY - 4 - (i < 4 ? i >> 1 : 2 - ((i - 4) >> 1)), 10);
      px(pCx + 3 + i, pHeadY - 5 - (i < 4 ? i >> 1 : 2 - ((i - 4) >> 1)), 11);
    }
    for (let dx = -5; dx <= 5; dx++) {
      px(pCx + dx, pHeadY - 4, dx < 0 ? 7 : 10);
      px(pCx + dx, pHeadY - 5, dx < 0 ? 8 : 11);
    }
    disc(pCx - 11, pHeadY - 4, 2, 13); px(pCx - 12, pHeadY - 5, 14);
    disc(pCx + 11, pHeadY - 4, 2, 13); px(pCx + 10, pHeadY - 5, 14);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marionette_16bit;
},
function(){
const handpuppet_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,24,34],
    [40,94,38],[88,168,54],[144,218,78],[204,246,144],
    [126,24,42],[216,46,60],[255,118,124],
    [224,116,40],[255,186,68],[255,238,144],
    [194,200,218],[242,246,255],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Two crisp rhythmic chomps per cycle (starts clearly open so teeth & tongue shine!)
    const uShift = (u + 0.11) % 1;
    let open = 0;
    if (uShift < 0.24) open = Math.sin((uShift / 0.24) * Math.PI);
    else if (uShift >= 0.34 && uShift < 0.58) open = Math.sin(((uShift - 0.34) / 0.24) * Math.PI);
    else open = 0.20 + 0.10 * Math.sin(u * Math.PI * 2);

    const upperLift = -open * 0.30;
    const lowerDrop = open * 0.38;
    const finWiggle = Math.round(Math.sin(u * Math.PI * 8) * 1.3);

    grid.fill(0);
    // Soft cloth neck & puppet cuff body (ends cleanly at bottom)
    for (let y = 32; y <= 63; y++) {
      const f = (y - 32) / 31;
      const xL = Math.round(14 - f * 2);
      const xR = Math.round(35 + f * 3);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x <= xL + 3) c = 4;
        else if (x >= xR - 4) c = 2;
        // Soft plush fabric fold lines
        if ((y === 48 || y === 55) && x > xL + 4 && x < xR - 4) c = 2;
        if (y >= 61) c = (x < xL + 5) ? 4 : 2;
        // Cute stitched yellow felt cuff trim
        if (y === 60 && ((x & 1) === 0)) c = 10;
        px(x, y, c);
      }
    }

    // Soft orange/yellow triangular felt back fins wiggling!
    const fins = [[15, 29, 0], [11, 39, 1], [10, 50, -1]];
    for (const [fx, fy, ph] of fins) {
      const wy = fy + finWiggle * (ph === 0 ? 1 : ph);
      for (let i = 0; i <= 7; i++) {
        const y0 = wy - 4 + Math.round(i * 0.45);
        const y1 = wy + 4 - Math.round(i * 0.45);
        for (let y = y0; y <= y1; y++) {
          px(fx - i, y, y < wy ? 11 : y > wy + 1 ? 9 : 10);
        }
      }
    }

    // Dark red mouth interior cavity!
    const pivotX = 28, pivotY = 34;
    const cu = Math.cos(upperLift), su = Math.sin(upperLift);
    const cl = Math.cos(lowerDrop), sl = Math.sin(lowerDrop);
    // Open cavity triangle between hinged jaws
    for (let x = 25; x <= 57; x++) {
      const yTop = Math.round(pivotY + (x - pivotX) * su / Math.max(0.5, cu)) - 1;
      const yBot = Math.round(pivotY + (x - pivotX) * sl / Math.max(0.5, cl)) + 2;
      if (x > 50 && yBot - yTop > 26) continue;
      for (let y = yTop; y <= yBot; y++) {
        if (Math.hypot(x - 32, y - 34) > 25 && x > 48) continue;
        let c = 6;
        // Cute curved pink felt tongue peeking inside lower mouth!
        if (y >= yBot - 5 && x >= 32 && x <= 48) {
          c = (y === yBot - 5 && x < 44) ? 8 : 7;
        }
        px(x, y, c);
      }
    }

    // Lower jaw hinged downward (with zigzag white teeth!)
    for (let lx = 0; lx <= 31; lx++) {
      const thickness = lx < 20 ? 8 : Math.round(8 - (lx - 20) * 0.45);
      for (let ly = 0; ly <= thickness; ly++) {
        const x = Math.round(pivotX + lx * cl - ly * sl);
        const y = Math.round(pivotY + lx * sl + ly * cl);
        let c = ly < 2 ? 7 : ly > thickness - 2 ? 2 : 3;
        if (ly === 2 && lx > 4 && lx < 27) c = 4;
        px(x, y, c);
      }
    }
    // Lower zigzag white teeth along jaw ridge
    for (let k = 0; k < 4; k++) {
      const lx0 = 8 + k * 5;
      for (let tx = 0; tx < 4; tx++) {
        const h = tx === 1 || tx === 2 ? 3 : 2;
        for (let ty = 1; ty <= h; ty++) {
          const lx = lx0 + tx, ly = -ty;
          const x = Math.round(pivotX + lx * cl - ly * sl);
          const y = Math.round(pivotY + lx * sl + ly * cl);
          px(x, y, ty === h ? 14 : 13);
        }
      }
    }

    // Upper snout & skull hinged upward!
    for (let lx = -14; lx <= 33; lx++) {
      let yTop = -14;
      if (lx < -4) yTop = -10 + Math.round((-4 - lx) * 0.4);
      else if (lx < 12) yTop = -15;
      else yTop = -14 + Math.round((lx - 12) * 0.25);
      if (lx > 27) yTop += Math.round((lx - 27) * 0.7);
      for (let ly = yTop; ly <= 1; ly++) {
        const x = Math.round(pivotX + lx * cu - ly * su);
        const y = Math.round(pivotY + lx * su + ly * cu);
        let c = 3;
        if (ly <= yTop + 1) c = 5;
        else if (ly <= yTop + 4) c = 4;
        else if (ly >= 0) c = 2;
        // Nostril stitched bump near snout tip
        if (lx >= 24 && lx <= 26 && ly >= -9 && ly <= -7) c = 2;
        // Cute soft fabric cheek patch
        if (lx >= -2 && lx <= 4 && ly >= -5 && ly <= -2) c = 8;
        px(x, y, c);
      }
    }
    // Upper zigzag white teeth!
    for (let k = 0; k < 5; k++) {
      const lx0 = 6 + k * 5;
      for (let tx = 0; tx < 4; tx++) {
        const h = tx === 1 || tx === 2 ? 4 : 2;
        for (let ty = 1; ty <= h; ty++) {
          const lx = lx0 + tx, ly = ty;
          const x = Math.round(pivotX + lx * cu - ly * su);
          const y = Math.round(pivotY + lx * su + ly * cu);
          px(x, y, ty === h ? 14 : 13);
        }
      }
    }

    // Two big round cartoon cloth eyes perched on top of snout!
    const eye1X = Math.round(pivotX + 2 * cu - (-16) * su);
    const eye1Y = Math.round(pivotY + 2 * su + (-16) * cu);
    const eye2X = Math.round(pivotX + 11 * cu - (-15) * su);
    const eye2Y = Math.round(pivotY + 11 * su + (-15) * cu);
    for (const [ex, ey, r] of [[eye1X, eye1Y, 6], [eye2X, eye2Y, 5]]) {
      disc(ex, ey, r, 1);
      disc(ex, ey, r - 1, 14);
      // Soft shade crescent bottom of eye
      for (let dy = 1; dy < r; dy++)
        for (let dx = -r + 1; dx < r; dx++)
          if (dx * dx + dy * dy <= (r - 1) * (r - 1) && dy > 2) px(ex + dx, ey + dy, 12);
      disc(ex + 2, ey, 2, 1);
      px(ex + 1, ey - 1, 14);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handpuppet_16bit;
},
function(){
const actionfigure_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,34],
    [126,22,40],[214,38,52],[255,96,96],[255,180,174],
    [68,78,108],[124,138,168],[194,206,228],[248,252,255],
    [20,88,168],[52,172,248],[184,242,255],
    [186,126,18],[252,206,52],[255,248,172],
    [38,40,56]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };
  const caps = (x0, y0, x1, y1, rad, hi, mid, lo) => {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = -rad; dy <= rad; dy++)
        for (let dx = -rad; dx <= rad; dx++)
          if (dx * dx + dy * dy <= rad * rad + 0.25)
            px(cx + dx, cy + dy, (dx + dy < -1) ? hi : (dx + dy > 1.2) ? lo : mid);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Right arm (viewer's left) bends powerfully upward from the elbow, chest gem flashes once!
    let raise = 0;
    if (u < 0.25) raise = u / 0.25;
    else if (u < 0.58) raise = 1;
    else if (u < 0.85) raise = 1 - (u - 0.58) / 0.27;
    else raise = 0;
    const ease = raise * raise * (3 - 2 * raise);
    const gemFlash = (t >= 16 && t <= 26) ? Math.sin(((t - 16) / 10) * Math.PI) : 0;

    grid.fill(0);
    // Hero legs standing solidly in wide action figure stance (visible round hip & knee joints)
    // Left leg (viewer's left)
    caps(31, 45, 28, 53, 3, 4, 3, 2);
    disc(28, 53, 3, 1); disc(28, 53, 2, 7); px(27, 52, 8); // ball joint knee
    caps(28, 55, 27, 62, 3, 8, 7, 6);
    rect(22, 62, 30, 65, 3); rect(22, 62, 29, 63, 4); rect(22, 65, 30, 65, 2);
    // Right leg (viewer's right)
    caps(42, 45, 45, 53, 3, 4, 3, 2);
    disc(45, 53, 3, 1); disc(45, 53, 2, 7); px(44, 52, 8); // ball joint knee
    caps(45, 55, 46, 62, 3, 8, 7, 6);
    rect(43, 62, 51, 65, 3); rect(44, 62, 50, 63, 4); rect(43, 65, 51, 65, 2);

    // Hip pelvis block with visible side ball joint pins
    rect(29, 41, 44, 46, 3);
    rect(30, 41, 43, 42, 4);
    rect(35, 42, 38, 46, 2);
    disc(30, 44, 2, 16); disc(43, 44, 2, 16);
    // Hero gold-and-silver belt buckle!
    rect(28, 39, 45, 42, 7);
    rect(28, 39, 45, 40, 8);
    rect(33, 38, 40, 42, 14);
    rect(34, 39, 38, 40, 15);
    px(36, 40, 11); px(37, 40, 11);

    // Torso red armored suit & sculpted silver chest plate
    for (let y = 26; y <= 39; y++) {
      const w = y < 34 ? 9 : 7;
      for (let x = 36 - w; x <= 37 + w; x++) {
        px(x, y, x < 33 ? 4 : x > 40 ? 2 : 3);
      }
    }
    // Silver sculpted retro chest armor!
    for (let y = 26; y <= 35; y++) {
      const w = y < 31 ? 8 : Math.round(8 - (y - 31) * 1.1);
      for (let x = 36 - w; x <= 37 + w; x++) {
        let c = 8;
        if (y === 26 || x < 32) c = 9;
        else if (y >= 34 || x > 41) c = 6;
        else if (y >= 31) c = 7;
        px(x, y, c);
      }
    }
    // Glowing central chest gem!
    disc(36, 30, 3, 1);
    disc(36, 30, 2, gemFlash > 0.45 ? 12 : 11);
    px(35, 29, 9);
    px(37, 31, 10);
    if (gemFlash > 0.25) {
      const ray = gemFlash > 0.7 ? 5 : 3;
      for (let i = 1; i <= ray; i++) {
        const gc = i === 1 ? 9 : 12;
        px(36 - i, 30, gc); px(36 + i, 30, gc);
        px(36, 30 - i, gc); px(36, 30 + i, gc);
      }
      if (gemFlash > 0.65) {
        px(34, 28, 9); px(38, 28, 9); px(34, 32, 9); px(38, 32, 9);
      }
    }

    // Viewer's RIGHT arm (relaxed resting heroic pose)
    disc(48, 28, 4, 1);
    disc(48, 28, 3, 8); px(47, 27, 9);
    caps(49, 30, 52, 37, 3, 4, 3, 2);
    disc(52, 37, 2, 16); px(51, 36, 7);
    caps(52, 39, 53, 45, 3, 9, 8, 6);
    disc(53, 46, 2, 3); px(52, 45, 4);

    // Viewer's LEFT arm (figure's RIGHT arm — bends sharply up at elbow!)
    disc(25, 28, 4, 1);
    disc(25, 28, 3, 8); px(24, 27, 9);
    const eX = 21 - Math.round(ease * 3);
    const eY = 36 - Math.round(ease * 6);
    caps(24, 30, eX, eY, 3, 4, 3, 2);
    disc(eX, eY, 2, 16); px(eX - 1, eY - 1, 7);
    // Forearm swings powerfully upward from elbow!
    const fAng = Math.PI * 0.48 - ease * Math.PI * 0.96;
    const hX = Math.round(eX + Math.cos(fAng) * 9);
    const hY = Math.round(eY + Math.sin(fAng) * 9);
    // Actually raise straight outward-upward toward top-left
    const hX2 = Math.round(eX - ease * 3);
    const hY2 = Math.round(eY + (1 - ease * 2.1) * 9);
    caps(eX, eY, hX2, hY2, 3, 9, 8, 6);
    disc(hX2, hY2, 3, 3);
    px(hX2 - 1, hY2 - 1, 5);
    px(hX2 + 1, hY2 + 1, 2);

    // Retro hero helmeted head with silver visor & bold red crest!
    rect(34, 23, 39, 26, 2); // neck
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if ((dx * dx) / 38 + (dy * dy) / 48 > 1.0) continue;
        let c = 3;
        if (dy < -4 && dx < 3) c = 5;
        else if (dx < -2) c = 4;
        else if (dx > 3 || dy > 4) c = 2;
        px(36 + dx, 18 + dy, c);
      }
    }
    // Silver sculpted ear pods
    rect(29, 17, 30, 20, 8); rect(43, 17, 44, 20, 7);
    // Glowing cyan visor eyes!
    rect(32, 17, 41, 20, 16);
    rect(33, 18, 40, 19, 11);
    px(33, 18, 9); px(34, 18, 12); px(38, 18, 12);
    // Helmet central crest fin
    rect(35, 9, 38, 16, 8);
    rect(35, 9, 36, 15, 9);
    rect(38, 10, 38, 15, 6);
    rect(36, 11, 37, 13, 14);
    px(36, 11, 15);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return actionfigure_16bit;
},
function(){
const windupduck_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [172,110,16],[238,176,26],[255,218,56],[255,246,158],
    [156,54,18],[236,104,28],[255,168,78],[255,222,158],
    [108,120,148],[174,188,214],[232,240,255],[255,255,255],
    [224,94,116]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const rockY = Math.round(Math.sin(u * Math.PI * 4) * 1.4);
    const footStep = Math.sin(u * Math.PI * 4);
    const keySpin = Math.abs(Math.cos(u * Math.PI * 4));
    const keySpan = 2 + Math.round(keySpin * 6.5);

    grid.fill(0);
    // Two cute orange webbed feet paddling alternately!
    const drawFoot = (fx, fy, lift) => {
      const y = fy + lift;
      rect(fx - 2, y - 4, fx + 1, y, 6);
      rect(fx - 1, y - 4, fx, y, 7);
      for (let dx = -4; dx <= 6; dx++) {
        const fh = dx > 1 ? 3 : 2;
        for (let dy = 0; dy <= fh; dy++) {
          px(fx + dx, y + dy, dy === 0 ? 8 : dy === fh ? 6 : 7);
        }
      }
      px(fx + 5, y + 1, 9);
    };
    drawFoot(33, 55, Math.round(-footStep * 3.5)); // far foot
    drawFoot(41, 56, Math.round(footStep * 3.5));  // near foot

    // Silver butterfly wind-up key protruding from back, spinning smoothly!
    const kx = 17, ky = 35 + rockY;
    // Key shaft angled into duck back
    rect(kx + 1, ky + 1, kx + 7, ky + 3, 11);
    rect(kx + 1, ky + 1, kx + 7, ky + 1, 12);
    rect(kx + 1, ky + 3, kx + 7, ky + 3, 10);
    // Butterfly loops compressing & expanding vertically as key spins 360!
    for (const dir of [-1, 1]) {
      const cyL = ky + 2 + dir * (keySpan * 0.85);
      for (let dy = -Math.max(1, Math.round(keySpan * 0.7)); dy <= Math.max(1, Math.round(keySpan * 0.7)); dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = (dx * dx) / 14 + (dy * dy) / Math.max(1.5, keySpan * keySpan * 0.42);
          if (d <= 1.05 && d >= 0.25) {
            px(kx - 2 + dx, Math.round(cyL + dy), (dx < 0 && dy < 0) ? 13 : d > 0.75 ? 10 : 12);
          }
        }
      }
    }
    rect(kx - 4, ky, kx, ky + 4, 11);
    px(kx - 3, ky + 1, 13);

    // Chubby rounded yellow duck body + pert tail tip!
    const cy = 41 + rockY;
    for (let dy = -12; dy <= 14; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = (dx * dx) / 256 + (dy * dy) / 169;
        if (d > 1.0) continue;
        let c = 4;
        if (dy < -7 && dx < 6) c = 5;
        else if (dy > 7 || dx > 11) c = 2;
        else if (dy > 3) c = 3;
        px(38 + dx, cy + dy, c);
      }
    }
    // Cute pert duck tail
    for (let i = 0; i <= 6; i++) {
      for (let j = -3 + (i >> 1); j <= 3 - (i >> 1); j++) {
        px(23 - i, cy - 3 - (i >> 1) + j, j < 0 ? 5 : j > 1 ? 2 : 4);
      }
    }

    // Rounded head positioned forward-right
    const hx = 44, hy = 25 + rockY;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = (dx * dx) / 121 + (dy * dy) / 121;
        if (d > 1.0) continue;
        let c = 4;
        if (dy < -6 && dx < 4) c = 5;
        else if (dy > 6 || dx > 7) c = 2;
        else if (dy > 3) c = 3;
        px(hx + dx, hy + dy, c);
      }
    }
    // Crisp plastic top highlight gleam on head
    rect(39, 17 + rockY, 42, 18 + rockY, 13);
    px(38, 19 + rockY, 13);

    // Adorable orange duck bill facing right
    for (let dx = 0; dx <= 10; dx++) {
      const yT = dx < 5 ? -1 : 0;
      const yB = dx < 8 ? 5 : 4;
      for (let dy = yT; dy <= yB; dy++) {
        let c = 7;
        if (dy === yT) c = 9;
        else if (dy === yT + 1) c = 8;
        else if (dy === yB) c = 6;
        if (dy === 2 && dx < 8) c = 6; // cute bill smile split
        px(hx + 8 + dx, hy + 1 + dy, c);
      }
    }

    // Bright shiny round black eye + rosy cheek blush!
    disc(hx + 4, hy - 2, 3, 1);
    px(hx + 3, hy - 3, 13);
    px(hx + 5, hy - 1, 11);
    rect(hx, hy + 3, hx + 3, hy + 4, 14);

    // Cute rounded yellow side wing with dark trim
    const wingBob = Math.round(Math.sin(u * Math.PI * 4 + 0.8) * 1.1);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 7; dx++) {
        const d = (dx * dx) / 64 + (dy * dy) / 36;
        if (d > 1.0) continue;
        let c = 4;
        if (d > 0.72 && dy > 0) c = 1;
        else if (dy < -3) c = 5;
        else if (dy > 2) c = 2;
        else if (dy > 0) c = 3;
        px(36 + dx, cy + 1 + wingBob + dy, c);
      }
    }

    // Subtle tiny motion sparkles near spinning key
    if (t % 3 === 0) {
      px(10, ky - 5, 13); px(9, ky + 6, 12);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windupduck_16bit;
},
function(){
const windupmouse_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,20,34],
    [88,92,114],[136,142,166],[184,192,216],[228,234,248],
    [164,66,94],[234,116,152],[255,180,204],[255,224,234],
    [104,116,144],[170,184,212],[232,240,255],[255,255,255],
    [40,42,58]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const jitter = Math.round(Math.sin(u * Math.PI * 8) * 1.3);
    const earBob = Math.round(Math.sin(u * Math.PI * 6) * 1.4);
    const tailWave = Math.sin(u * Math.PI * 4) * 3.8;
    const keySpin = Math.abs(Math.cos(u * Math.PI * 4));
    const keySpan = 2 + Math.round(keySpin * 6.5);

    grid.fill(0);
    const cy = 42 + jitter;

    // Long curved pink rubber mouse tail wagging playfully behind!
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const tx = Math.round(24 - f * 15);
      const ty = Math.round(cy + 4 - Math.sin(f * Math.PI * 1.3) * 8 + tailWave * f);
      disc(tx, ty, 1, f < 0.6 ? 7 : 8);
      if (i % 3 === 0) px(tx, ty + 1, 6);
    }

    // Far rounded pink-inner ear
    disc(42, cy - 11 + earBob, 6, 3);
    disc(42, cy - 11 + earBob, 4, 7);
    px(41, cy - 12 + earBob, 8);

    // Tiny hidden plastic wheels underneath mouse belly
    const wRot = t % 2;
    for (const wx of [30, 48]) {
      disc(wx, cy + 12, 3, 14);
      px(wx - 1 + wRot, cy + 12, 11);
      px(wx, cy + 11, 10);
    }

    // Plump gray teardrop plastic mouse body (right-facing!)
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -19; dx <= 21; dx++) {
        // Taper sharply toward nose on right!
        const ryBase = dx > 4 ? 11.2 * Math.max(0.25, 1 - (dx - 4) / 18.5) : 11.2;
        const rxBase = dx < 0 ? 18.5 : 21.0;
        const d = (dx * dx) / (rxBase * rxBase) + (dy * dy) / (ryBase * ryBase);
        if (d > 1.0) continue;
        let c = 3;
        if (dy < -ryBase * 0.52 && dx < 12) c = 5;
        else if (dy < -ryBase * 0.15) c = 4;
        else if (dy > ryBase * 0.55) c = 2;
        px(41 + dx, cy + dy, c);
      }
    }
    // Crisp glossy plastic highlight bar along back
    rect(31, cy - 8, 39, cy - 7, 13);
    px(41, cy - 7, 13);

    // Near rounded gray & pink ear bobbing!
    disc(36, cy - 10 + earBob, 7, 1);
    disc(36, cy - 10 + earBob, 6, 4);
    disc(36, cy - 10 + earBob, 4, 7);
    px(35, cy - 12 + earBob, 8);
    px(34, cy - 11 + earBob, 9);

    // Cute bright pink round nose tip + shiny round eye + whiskers!
    disc(62, cy + 1, 3, 7);
    px(61, cy, 9);
    px(63, cy + 2, 6);
    disc(52, cy - 2, 3, 1);
    px(51, cy - 3, 13);
    px(53, cy - 1, 5);
    // Tiny whiskers
    px(57, cy + 2, 1); px(58, cy + 3, 1); px(57, cy + 4, 1);

    // Prominent silver side butterfly wind-up key spinning in place!
    const kx = 32, ky = cy + 2;
    disc(kx, ky, 3, 1);
    disc(kx, ky, 2, 11);
    px(kx - 1, ky - 1, 13);
    // Spinning wing loop mounted horizontally/vertically
    for (const dir of [-1, 1]) {
      const lx = kx + dir * (keySpan * 0.78);
      for (let dx = -Math.max(1, Math.round(keySpan * 0.65)); dx <= Math.max(1, Math.round(keySpan * 0.65)); dx++) {
        for (let dy = -4; dy <= 4; dy++) {
          const d = (dx * dx) / Math.max(1.5, keySpan * keySpan * 0.36) + (dy * dy) / 14;
          if (d <= 1.05 && d >= 0.28) {
            px(Math.round(lx + dx), ky + dy, (dx < 0 && dy < 0) ? 13 : d > 0.72 ? 10 : 12);
          }
        }
      }
    }
    rect(kx - 1, ky - 1, kx + 1, ky + 1, 13);

    // Subtle motion glint tick near spinning key
    if (t % 2 === 0) {
      px(kx - 8, ky - 6, 13); px(kx + 8, ky + 6, 12);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windupmouse_16bit;
},
function(){
const plushcat_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,36],
    [176,164,158],[226,218,210],[248,244,238],[255,252,248],
    [116,66,34],[178,108,54],[220,152,86],
    [48,44,58],[74,70,88],
    [140,26,44],[224,48,64],[255,112,118],
    [186,128,22],[250,206,56],[255,244,166],
    [232,140,162]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const headTilt = 0.04 + Math.sin(u * Math.PI * 2) * 0.075;
    const tailSway = Math.sin(u * Math.PI * 2 + 0.6) * 5.2;

    grid.fill(0);
    // Soft matte short calico tail swaying behind to the left/right!
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const tx = Math.round(23 - f * 9 + tailSway * f * 0.7);
      const ty = Math.round(52 - f * 15 - Math.abs(tailSway) * 0.2 * f);
      const r = f > 0.75 ? 4 : 3;
      const base = f > 0.55 ? 9 : f > 0.25 ? 7 : 4;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++)
          if (dx * dx + dy * dy <= r * r + 0.2)
            px(tx + dx, ty + dy, dx + dy > 1.5 ? (base === 4 ? 3 : base === 7 ? 6 : 9) : (base === 9 ? 10 : base));
    }

    // Plump sitting cat plush body (matte soft white fur + warm brown & dark calico patches)
    for (let dy = -12; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const w = 12.5 + (dy + 12) * 0.16;
        const d = (dx * dx) / (w * w) + (dy * dy) / 225;
        if (d > 1.0) continue;
        let c = 4;
        if (dx < -6 && dy < 0) c = 5;
        else if (dx > 8 || dy > 10) c = 2;
        else if (dx > 4 || dy > 6) c = 3;
        // Soft calico brown & black patches on back/side
        if (dx < -4 && dy > -3 && dy < 7 && Math.hypot(dx + 9, dy - 2) < 6.2) {
          c = dy > 4 ? 6 : dx < -8 ? 8 : 7;
        }
        if (dx > 4 && dy > 0 && dy < 10 && Math.hypot(dx - 10, dy - 5) < 5.5) {
          c = dy < 3 ? 10 : 9;
        }
        px(38 + dx, 48 + dy, c);
      }
    }
    // Chubby sitting side haunch bumps
    disc(26, 56, 6, 3);
    disc(26, 56, 5, 4);
    disc(50, 56, 6, 2);
    disc(50, 56, 5, 3);
    // Cute stubby front plush paws resting together
    disc(33, 60, 4, 1); disc(33, 60, 3, 4); px(32, 59, 5);
    px(32, 62, 2); px(34, 62, 2);
    disc(43, 60, 4, 1); disc(43, 60, 3, 4); px(42, 59, 5);
    px(42, 62, 2); px(44, 62, 2);

    // Bright red fabric collar ribbon & golden bell!
    for (let dx = -12; dx <= 12; dx++) {
      const ry = Math.round(37 + Math.cos(dx * 0.14) * 1.5);
      px(38 + dx, ry - 1, 13);
      px(38 + dx, ry, 12);
      px(38 + dx, ry + 1, 11);
    }
    // Ribbon bow tails
    px(34, 41, 12); px(33, 42, 11); px(42, 41, 12); px(43, 42, 11);
    // Cute round gold bell
    disc(38, 41, 3, 1);
    disc(38, 41, 2, 15);
    px(37, 40, 16);
    px(38, 42, 14); px(38, 43, 1);

    // Round plump calico head gently tilting to the right!
    const hx = 38, hy = 25;
    const ct = Math.cos(headTilt), st = Math.sin(headTilt);
    const hput = (lx, ly, c) => {
      px(Math.round(hx + lx * ct - ly * st), Math.round(hy + lx * st + ly * ct), c);
    };
    // Triangular plush cat ears (left brown, right dark charcoal!)
    for (let i = 0; i <= 10; i++) {
      const y = -18 + i;
      const hw = Math.round(1 + i * 0.65);
      for (let x = -hw; x <= hw; x++) {
        // Left ear (brown calico patch)
        const cL = Math.abs(x) < hw - 2 && i > 3 ? 17 : i < 3 ? 8 : 7;
        hput(-10 + x, y, cL);
        // Right ear (dark charcoal patch)
        const cR = Math.abs(x) < hw - 2 && i > 3 ? 17 : i < 3 ? 10 : 9;
        hput(10 + x, y, cR);
      }
    }
    // Plump oval cat head!
    for (let ly = -12; ly <= 12; ly++) {
      for (let lx = -16; lx <= 16; lx++) {
        const d = (lx * lx) / 256 + (ly * ly) / 144;
        if (d > 1.0) continue;
        let c = 4;
        if (lx < -7 && ly < -3) c = 5;
        else if (lx > 9 || ly > 8) c = 2;
        else if (ly > 5) c = 3;
        // Forehead calico patches!
        if (lx < -4 && ly < -1 && Math.hypot(lx + 11, ly + 6) < 8.5) {
          c = ly < -6 ? 8 : lx < -12 ? 6 : 7;
        }
        if (lx > 4 && ly < 0 && Math.hypot(lx - 11, ly + 5) < 7.8) {
          c = ly < -6 ? 10 : 9;
        }
        hput(lx, ly, c);
      }
    }
    // Cute stitched dark bead eyes, pink triangle nose, tiny cat mouth & blush
    for (const ex of [-6, 6]) {
      for (let dy = -2; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) hput(ex + dx, 1 + dy, 1);
      hput(ex - 1, -1, 5);
    }
    hput(0, 3, 17); hput(-1, 3, 17); hput(1, 3, 17); hput(0, 4, 17);
    hput(-2, 5, 1); hput(-1, 6, 1); hput(0, 5, 1); hput(1, 6, 1); hput(2, 5, 1);
    hput(-10, 4, 17); hput(-9, 4, 17);
    hput(9, 4, 17); hput(10, 4, 17);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushcat_16bit;
},
function(){
const plushdino_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,26,32],
    [42,96,42],[92,172,62],[148,218,92],[196,242,148],
    [176,124,20],[248,204,52],[255,238,136],
    [194,180,140],[242,232,196],[255,250,232],
    [232,132,150]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const breathe = Math.sin(u * Math.PI * 2);
    const bellyPuff = Math.round(breathe * 1.6);
    const armBob = Math.round(Math.sin(u * Math.PI * 4) * 2.2);
    const headBob = Math.round(breathe * 1.0);

    grid.fill(0);
    // Yellow triangular soft felt back spikes curving down head, back & plump tail!
    const spikes = [
      [34, 10 + headBob, -1],
      [27, 17 + headBob, -2],
      [22, 27 + headBob, -3],
      [20, 38, -3],
      [16, 48, -2]
    ];
    for (const [sx, sy, tilt] of spikes) {
      for (let i = 0; i <= 7; i++) {
        const hw = Math.max(0, 4 - Math.floor(i * 0.55));
        for (let k = -hw; k <= hw; k++) {
          px(sx - i, sy + k + Math.round(i * tilt * 0.14), k < 0 ? 8 : k > 1 ? 6 : 7);
        }
      }
    }

    // Thick cute plush tail sweeping left
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const r = Math.round(8.5 - f * 5.2);
      disc(Math.round(28 - f * 17), Math.round(52 - f * 3 - Math.sin(f * Math.PI) * 2), r, f > 0.6 ? 4 : 3);
    }

    // Far tiny stubby arm
    disc(50, 42 + armBob, 4, 2);
    disc(50, 42 + armBob, 3, 3);

    // Chubby sitting dino plush body (soft matte shading, puffing round cream belly!)
    const bx = 37, by = 45;
    const rxB = 15 + bellyPuff, ryB = 15 - (bellyPuff > 0 ? 0 : 0);
    for (let dy = -ryB; dy <= ryB; dy++) {
      for (let dx = -rxB; dx <= rxB + 2; dx++) {
        const w = rxB + (dy > 2 ? 2 : 0);
        const d = (dx * dx) / (w * w) + (dy * dy) / (ryB * ryB);
        if (d > 1.0) continue;
        let c = 3;
        if (dx < -7 && dy < -3) c = 4;
        else if (dx > 8 || dy > 9) c = 2;
        px(bx + dx, by + dy, c);
      }
    }
    // Soft plush cream rounded belly patch!
    for (let dy = -10; dy <= 11; dy++) {
      for (let dx = -4; dx <= 11; dx++) {
        const d = ((dx - 3) * (dx - 3)) / ((7.5 + bellyPuff * 0.7) * (7.5 + bellyPuff * 0.7)) + ((dy - 1) * (dy - 1)) / 96;
        if (d > 1.0) continue;
        px(bx + 2 + dx, by + 2 + dy, dx < 2 && dy < -2 ? 11 : d > 0.75 ? 9 : 10);
      }
    }

    // Cute sitting plush legs & soft feet
    disc(31, 58, 7, 1);
    disc(31, 58, 6, 3);
    disc(30, 56, 4, 4);
    disc(35, 61, 4, 1); disc(35, 61, 3, 4);
    px(37, 62, 11); px(37, 60, 11);
    disc(48, 59, 5, 2);
    disc(49, 59, 4, 3);
    px(52, 60, 10); px(52, 58, 10);

    // Near short stubby plush arm bobbing happily!
    disc(39, 41 - armBob, 5, 1);
    disc(39, 41 - armBob, 4, 3);
    px(38, 39 - armBob, 5);
    px(41, 42 - armBob, 2);

    // Cute plump rounded dino head facing slightly right
    const hx = 40, hy = 24 + headBob;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 15; dx++) {
        const rx = dx < 0 ? 12.0 : 15.0;
        const ry = dx > 8 ? 8.8 : 11.2;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        let c = 3;
        if (dy < -6 && dx < 6) c = 5;
        else if (dy < -2 && dx < 8) c = 4;
        else if (dy > 6 || dx > 11) c = 2;
        px(hx + dx, hy + dy, c);
      }
    }
    // Cute stitched dark bead eye, blush & gentle smile!
    disc(hx + 5, hy - 2, 3, 1);
    px(hx + 4, hy - 3, 11);
    px(hx + 11, hy - 2, 2); // tiny nostril
    px(hx + 2, hy + 2, 12); px(hx + 3, hy + 2, 12); px(hx + 4, hy + 2, 12);
    px(hx + 9, hy + 4, 1); px(hx + 10, hy + 4, 1); px(hx + 11, hy + 3, 1);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushdino_16bit;
},
function(){
const plushwhale_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,26,44],
    [68,128,176],[118,188,232],[172,222,250],[216,244,255],
    [174,186,204],[228,234,244],[248,250,255],[255,255,255],
    [238,142,168]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.round(Math.sin(u * Math.PI * 2) * 3.0);
    const finFlap = Math.round(Math.sin(u * Math.PI * 4) * 3.2);
    const tailFlap = Math.round(Math.sin(u * Math.PI * 4 - 0.6) * 4.0);
    const cy = 38 + bobY;

    grid.fill(0);
    // Cute forked plush tail fluke flapping softly on left!
    const tBaseX = 19, tBaseY = cy + 1;
    // Upper lobe
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const x = Math.round(tBaseX - f * 9);
      const y = Math.round(tBaseY - 2 - f * 10 + tailFlap * 0.8);
      const r = Math.round(3.6 - f * 1.4);
      disc(x, y, r, f < 0.35 ? 3 : 4);
      if (r >= 2) px(x + 1, y + 1, 2);
    }
    // Lower lobe
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const x = Math.round(tBaseX - f * 10);
      const y = Math.round(tBaseY + 2 + f * 7 + tailFlap * 0.8);
      const r = Math.round(3.4 - f * 1.4);
      disc(x, y, r, f < 0.35 ? 2 : 3);
    }

    // Far stubby pectoral flipper peeking below belly right
    for (let i = 0; i <= 6; i++) {
      disc(52 + i, cy + 10 + Math.round(i * 0.35 - finFlap * 0.7), Math.max(2, 4 - (i >> 1)), 2);
    }

    // Plump rounded chubby pastel blue whale plushie body (right-facing!)
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        // Big round forehead right, gently narrowing tail stalk left
        const ry = dx < 0 ? 15.5 * Math.max(0.32, 1 - ((-dx) / 26.0) * 0.75) : 16.0;
        const rx = dx < 0 ? 23.0 : 21.5;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        // Soft curved white ribbed plush belly boundary!
        const bellyY = 6 - Math.max(0, dx * 0.14);
        let c;
        if (dy >= bellyY && dx > -16) {
          // Creamy white plush belly with gentle stitched horizontal ribs
          if (dy > 12) c = 6;
          else if (dy > 9) c = 7;
          else c = 8;
          if (dx > -6 && dx < 16 && (dy === 7 || dy === 10 || dy === 13)) c = 6;
        } else {
          // Pastel sky-blue matte soft plush back
          if (dy < -11 && dx > -6 && dx < 14) c = 5;
          else if (dy < -5 && dx > -12) c = 4;
          else if (dy > bellyY - 2) c = 2;
          else c = 3;
        }
        px(41 + dx, cy + dy, c);
      }
    }
    // Gentle soft cloth sheen dot on plump forehead
    px(47, cy - 11, 9); px(48, cy - 11, 9); px(49, cy - 10, 5);
    // Tiny cute plush seam line curving up top of snout
    for (let dx = 14; dx <= 20; dx++) px(41 + dx, cy + 4 - Math.round((dx - 14) * 0.25), 6);

    // Sweet dark bead eye, blush cheek & gentle smile!
    disc(52, cy - 1, 2, 1);
    px(51, cy - 2, 9);
    px(48, cy + 2, 10); px(49, cy + 2, 10); px(50, cy + 2, 10);
    px(56, cy + 3, 1); px(57, cy + 3, 1); px(58, cy + 2, 1);

    // Near cute pectoral flipper flapping softly up/down (clean outline, no speckling!)
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      disc(Math.round(41 - f * 9), Math.round(cy + 7 + f * 3 + finFlap), Math.max(2, Math.round(4.4 - f * 1.4)), 1);
    }
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const fx = Math.round(41 - f * 9);
      const fy = Math.round(cy + 7 + f * 3 + finFlap);
      const r = Math.max(1, Math.round(3.4 - f * 1.4));
      disc(fx, fy, r, f < 0.4 ? 4 : 3);
      if (r >= 2) px(fx + 1, fy + 1, 2);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushwhale_16bit;
},
function(){
const squishytoy_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [154,96,48],[212,148,78],[242,196,120],[255,232,174],
    [176,82,118],[242,138,176],[255,190,214],[255,232,240],
    [224,52,66],[252,208,52],[56,196,142],[76,174,248],[255,255,255]
  ];
  const sprinkles = [
    [-0.58, -0.35, 11, 0.3], [-0.25, -0.58, 12, -0.4], [0.18, -0.60, 13, 0.6],
    [0.52, -0.38, 10, -0.3], [0.64, -0.02, 11, 0.5], [0.48, 0.34, 14, -0.5],
    [0.14, 0.56, 10, 0.2], [-0.22, 0.55, 13, -0.3], [-0.54, 0.36, 12, 0.4],
    [-0.68, 0.04, 14, -0.4], [-0.42, -0.14, 10, 0.8], [0.38, -0.14, 12, -0.7]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Soft squishy press down quickly, then slow-rise puff back up!
    let sq = 0;
    if (u < 0.20) sq = Math.sin((u / 0.20) * Math.PI * 0.5);
    else if (u < 0.38) sq = 1;
    else if (u < 0.88) {
      const k = (u - 0.38) / 0.50;
      sq = Math.pow(1 - k, 1.35);
    } else sq = 0;

    const rx = 25.0 + sq * 5.2;
    const ry = 18.0 - sq * 4.5;
    const hThick = 11.5 - sq * 4.8;
    const holeRx = 7.4 + sq * 1.4;
    const holeRy = 4.6 - sq * 1.0;
    const cx = 36.5, cyBase = 45.0 + sq * 3.5;
    const cyTop = cyBase - hThick;

    grid.fill(0);
    // Spongy golden-brown donut lower base cushion!
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBase + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = x - cx;
        // Check stacked ellipse sweep from top ring down to base ring
        const dBot = (dx * dx) / (rx * rx) + ((y - cyBase) * (y - cyBase)) / (ry * ry);
        const dTop = (dx * dx) / (rx * rx) + ((y - cyTop) * (y - cyTop)) / (ry * ry);
        const insideMid = Math.abs(dx) <= rx && y >= cyTop && y <= cyBase;
        if (dBot > 1.0 && dTop > 1.0 && !insideMid) continue;
        // Cut open donut hole!
        const dHole = (dx * dx) / (holeRx * holeRx) + ((y - cyTop - 1) * (y - cyTop - 1)) / (holeRy * holeRy);
        if (dHole < 1.0) continue;
        let c = 3;
        const sideRatio = (y - cyTop) / Math.max(1, hThick + ry * 0.5);
        if (dBot > 0.78 && y > cyBase) c = 2;
        else if (sideRatio > 0.65) c = 2;
        else if (Math.abs(y - (cyTop + hThick * 0.65)) < 1.6) c = 4;
        grid[y * S + x] = c;
      }
    }

    // Scalloped pastel pink frosting icing glaze across the plump donut top!
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 4); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = x - cx, dy = y - cyTop;
        const dNorm = (dx * dx) / ((rx - 0.6) * (rx - 0.6)) + (dy * dy) / ((ry - 0.4) * (ry - 0.4));
        const ang = Math.atan2(dy, dx);
        const drip = dy > 0 ? Math.sin(ang * 7) * 0.12 + 0.08 : 0;
        if (dNorm > 1.02 + drip) continue;
        const dHole = (dx * dx) / ((holeRx + 0.3) * (holeRx + 0.3)) + ((dy - 0.5) * (dy - 0.5)) / ((holeRy + 0.2) * (holeRy + 0.2));
        if (dHole < 1.0) continue;
        let c = 7;
        // Soft creamy squishy curvature shading!
        if (dy < -ry * 0.42 && dx < rx * 0.45) c = 8;
        if (dy < -ry * 0.68 && dx > -rx * 0.5 && dx < rx * 0.2) c = 9;
        if (dNorm > 0.84 + drip && dy > 0) c = 6;
        if (dHole < 1.45 && dy < 0) c = 6;
        grid[y * S + x] = c;
      }
    }

    // Crisp colorful sprinkles riding along the squishing top frosting!
    for (const [nx, ny, col, rot] of sprinkles) {
      const sx = cx + nx * (rx - 2.0);
      const sy = cyTop + ny * (ry - 1.5);
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let k = -2; k <= 2; k++) {
        const px0 = Math.round(sx + k * ca * 0.9);
        const py0 = Math.round(sy + k * sa * 0.9);
        if (px0 >= 2 && px0 < S - 2 && py0 >= 2 && py0 < S - 2) {
          grid[py0 * S + px0] = col;
          if (k === 0) grid[(py0 + 1) * S + px0] = col;
        }
      }
    }

    // Soft white pillowy highlight arc
    for (let i = -3; i <= 3; i++) {
      const hx = Math.round(cx - 12 + i * 1.4);
      const hy = Math.round(cyTop - 10 + i * i * 0.25);
      grid[hy * S + hx] = 14;
      grid[(hy + 1) * S + hx] = 9;
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return squishytoy_16bit;
},
function(){
const toykitchen_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[32,20,38],
    [176,72,112],[238,128,166],[255,184,208],[255,228,238],
    [136,88,48],[194,136,78],[232,184,122],[252,226,174],
    [134,24,40],[220,44,56],[255,108,104],[255,196,192],
    [186,128,16],[250,204,44],[255,242,148],
    [48,54,74],[96,108,136],[184,196,222],[244,248,255]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Dial clicks in crisp steps around the circle, lid rattles merrily then settles!
    const step = Math.floor(u * 4);
    const dialAng = step * (Math.PI * 0.5) - Math.PI * 0.35;
    let lidHop = 0, lidTilt = 0;
    if (u >= 0.15 && u < 0.65) {
      const k = (u - 0.15) / 0.50;
      const amp = Math.sin(k * Math.PI);
      lidHop = Math.round(Math.abs(Math.sin(k * Math.PI * 6)) * 3.0 * amp);
      lidTilt = Math.sin(k * Math.PI * 6) * 0.14 * amp;
    }

    grid.fill(0);
    // Cute short wooden legs underneath toy stove cabinet
    rect(16, 61, 21, 65, 6); rect(17, 61, 19, 64, 7);
    rect(52, 61, 57, 65, 6); rect(53, 61, 55, 64, 7);

    // Compact wooden-trimmed pink play stove body!
    rect(13, 30, 60, 61, 1);
    rect(14, 31, 59, 60, 3);
    // Side natural wood trim panels
    rect(14, 31, 18, 60, 7); rect(14, 31, 15, 60, 8);
    rect(55, 31, 59, 60, 6); rect(55, 31, 56, 60, 7);
    // Top-left pink shine & bottom shade
    rect(19, 31, 54, 33, 4);
    rect(19, 58, 54, 60, 2);

    // Little pink oven door below control strip with cute viewing glass!
    rect(21, 44, 52, 57, 2);
    rect(22, 45, 51, 56, 4);
    rect(23, 46, 50, 55, 3);
    // Wooden oven handle bar
    rect(27, 46, 46, 47, 7); rect(28, 46, 45, 46, 9);
    // Rounded dark viewing glass with crisp reflection
    rect(27, 49, 46, 54, 17);
    rect(28, 50, 45, 53, 18);
    rect(29, 50, 32, 51, 19); px(30, 50, 20);

    // Control strip panel with chunky yellow turning dial!
    rect(19, 34, 54, 42, 2);
    rect(20, 35, 53, 41, 5);
    rect(20, 36, 53, 41, 4);
    // Tiny secondary knob (static pink/silver)
    disc(28, 38, 3, 1); disc(28, 38, 2, 19); px(27, 37, 20);
    // Main bright yellow clicky dial turning in steps!
    const dxC = 44, dyC = 38;
    disc(dxC, dyC, 4, 1);
    disc(dxC, dyC, 3, 15);
    px(dxC - 1, dyC - 2, 16);
    // Raised yellow indicator bar pointing to dialAng
    for (let i = -3; i <= 3; i++) {
      const kx = Math.round(dxC + Math.cos(dialAng) * i * 0.85);
      const ky = Math.round(dyC + Math.sin(dialAng) * i * 0.85);
      px(kx, ky, i > 1 ? 10 : 14);
    }

    // Natural wood grain countertop overhang!
    for (let y = 26; y <= 31; y++) {
      for (let x = 11; x <= 62; x++) {
        let c = 7;
        if (y === 26) c = 9;
        else if (y === 27) c = 8;
        else if (y === 31) c = 6;
        else if (y === 29 && ((x % 12) < 5)) c = 8;
        px(x, y, c);
      }
    }
    // Dark circular stove burner ring plate on top
    for (let x = 23; x <= 49; x++) {
      px(x, 26, 17); px(x, 27, 18);
    }
    // Small splashback lip behind stove top
    rect(14, 21, 59, 25, 3);
    rect(15, 21, 58, 22, 4);
    rect(14, 21, 18, 25, 7);
    rect(55, 21, 59, 25, 6);

    // Glossy red mini toy pot sitting on burner!
    const pCx = 36, pBot = 26;
    // Pot side twin black/silver handles
    rect(22, 18, 26, 21, 17); rect(23, 18, 25, 19, 19);
    rect(46, 18, 50, 21, 17); rect(47, 18, 49, 19, 19);
    // Red pot cylinder body
    for (let y = 16; y <= pBot; y++) {
      for (let x = 25; x <= 47; x++) {
        if (y === pBot && (x === 25 || x === 47)) continue;
        let c = 11;
        if (x < 30) c = 12;
        else if (x === 27 || x === 28) c = 13;
        else if (x > 42 || y === pBot) c = 10;
        px(x, y, c);
      }
    }
    // Rattling domed red pot lid + yellow wooden knob!
    const lCx = pCx, lCy = 15 - lidHop;
    const cl = Math.cos(lidTilt), sl = Math.sin(lidTilt);
    const lput = (lx, ly, c) => {
      px(Math.round(lCx + lx * cl - ly * sl), Math.round(lCy + lx * sl + ly * cl), c);
    };
    for (let lx = -12; lx <= 12; lx++) {
      lput(lx, 0, 19);
      lput(lx, 1, 17);
      const domeH = Math.round(Math.sqrt(Math.max(0, 1 - (lx * lx) / 144)) * 4.5);
      for (let ly = -domeH; ly < 0; ly++) {
        lput(lx, ly, lx < -4 ? 13 : lx < 2 ? 12 : lx > 7 ? 10 : 11);
      }
    }
    // Cute round yellow lid knob
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (dx * dx + dy * dy <= 4.2) lput(dx, -6 + dy, (dx < 0 && dy < 0) ? 16 : 15);
    // Tiny steam puff pixels when lid hops high!
    if (lidHop >= 2) {
      px(24, 13, 20); px(48, 12, 20);
      px(23, 11, 19); px(49, 10, 19);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toykitchen_16bit;
}
]);
