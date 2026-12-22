window.pixelBatch("3611-hi",[
function(){
const marionette_hi = (() => {
  // 操り人形 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const WD = R("#381c10", "#5e321e", "#8e5230", "#c27c4a", "#e4a86e", "#f8d49c");
  const RD = R("#5a0e1e", "#941a2e", "#d22c3c", "#f45a5e", "#ff9e98");
  const BL = R("#10265e", "#1a44a6", "#2c6ee0", "#5da6fa", "#a8d8ff");
  const GD = R("#7a4a0c", "#b87a16", "#eab428", "#ffdf66", "#fff6c2");
  const WH = R("#8e8aa2", "#b8b4ca", "#dcd8e8", "#f2f0fa", "#ffffff");
  const SK = R("#b27050", "#d89670", "#f0ba94", "#ffe0c2", "#fff2e4");
  const INK = C("#1e1428");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function line(x0, y0, x1, y1, c, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
        grid[y * S + x] = c;
        if (thick) grid[y * S + x + 1] = c;
      }
    }
  }
  function limb(x0, y0, x1, y1, r, ramp) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = minY; y <= maxY; y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = minX; x <= maxX; x++) {
        if (x < 3 || x >= S - 3) continue;
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy), d = Math.hypot(qx, qy);
        if (d > r) continue;
        const s = (qx * -dy + qy * dx) / (L * Math.max(0.5, r));
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const k = 0.42 + nz * 0.38 - s * 0.28;
        grid[y * S + x] = at(ramp, cl(k, 0, 0.999), x, y);
      }
    }
  }
  function ball(cx, cy, r, ramp) {
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
        grid[y * S + x] = at(ramp, cl(0.42 + nz * 0.44 - nx * 0.25 - ny * 0.28, 0, 0.999), x, y);
      }
    }
  }
  function bar(x0, y0, x1, y1, r) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = minY; y <= maxY; y++) {
      if (y < 3 || y >= S - 3) continue;
      for (let x = minX; x <= maxX; x++) {
        if (x < 3 || x >= S - 3) continue;
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy), d = Math.hypot(qx, qy);
        if (d > r) continue;
        const s = (qx * -dy + qy * dx) / (L * r);
        const gr = (hash(Math.floor(t * 24), Math.floor(s * 3)) - 0.5) * 0.14;
        grid[y * S + x] = at(WD, cl(0.58 - s * 0.42 + gr, 0, 0.999), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * TAU);
    const bounce = Math.sin(u * TAU * 2);
    const barTilt = sway * 0.14;
    const cb = Math.cos(barTilt), sb = Math.sin(barTilt);
    const bx = 81.5, by = 24;
    const barPt = (lx, ly) => [bx + lx * cb - ly * sb, by + lx * sb + ly * cb];

    const [hlX, hlY] = barPt(-38, 0);
    const [hrX, hrY] = barPt(38, 0);
    const [flX, flY] = barPt(-20, 7);
    const [frX, frY] = barPt(20, 7);
    const [hdTX, hdTY] = barPt(0, 2);

    const bobY = bounce * 2.8;
    const pCx = 81.5 + sway * 3.4;
    const pHeadY = 67 + bobY;
    const lHandLift = cl(-sway * 13.5, -8, 15);
    const rHandLift = cl(sway * 13.5, -8, 15);
    const lLegLift = cl(sway * 12.0, -4, 15);
    const rLegLift = cl(-sway * 12.0, -4, 15);

    const lHandX = pCx - 29, lHandY = 96 - lHandLift + bobY;
    const rHandX = pCx + 29, rHandY = 96 - rHandLift + bobY;
    const lKneeX = pCx - 16, lKneeY = 119 - lLegLift + bobY;
    const rKneeX = pCx + 16, rKneeY = 119 - rLegLift + bobY;

    grid.fill(0);

    // 1. Taut pale silk marionette strings
    line(hlX, hlY, lHandX, lHandY, WH[3], false);
    line(hrX, hrY, rHandX, rHandY, WH[3], false);
    line(flX, flY, lKneeX, lKneeY, WH[2], false);
    line(frX, frY, rKneeX, rKneeY, WH[2], false);
    line(hdTX, hdTY, pCx, pHeadY - 12, WH[3], false);

    // 2. Turned wooden cross controller bar with brass eyelets
    const [f1x, f1y] = barPt(-22, -9), [f2x, f2y] = barPt(22, 9);
    bar(f1x, f1y, f2x, f2y, 3.6);
    const [m1x, m1y] = barPt(-41, 0), [m2x, m2y] = barPt(41, 0);
    bar(m1x, m1y, m2x, m2y, 3.8);
    ball(bx, by, 4.4, GD);
    ball(hlX, hlY, 2.2, GD);
    ball(hrX, hrY, 2.2, GD);
    ball(flX, flY, 2.0, GD);
    ball(frX, frY, 2.0, GD);

    // 3. Articulated legs (left blue, right red) & curled jester shoes with golden tip bells
    limb(pCx - 9, 105 + bobY, lKneeX, lKneeY, 4.6, BL);
    ball(lKneeX, lKneeY, 3.5, WD);
    limb(lKneeX, lKneeY, lKneeX - 5, lKneeY + 15, 4.4, BL);
    limb(lKneeX - 5, lKneeY + 15, lKneeX - 14, lKneeY + 17, 4.4, RD);
    ball(lKneeX - 16, lKneeY + 14, 2.8, GD);

    limb(pCx + 9, 105 + bobY, rKneeX, rKneeY, 4.6, RD);
    ball(rKneeX, rKneeY, 3.5, WD);
    limb(rKneeX, rKneeY, rKneeX + 5, rKneeY + 15, 4.4, RD);
    limb(rKneeX + 5, rKneeY + 15, rKneeX + 14, rKneeY + 17, 4.4, BL);
    ball(rKneeX + 16, rKneeY + 14, 2.8, GD);

    // 4. Arms (left red, right blue) + painted wooden puppet hands
    limb(pCx - 13, 83 + bobY, lHandX + 5, lHandY + 2, 4.4, RD);
    ball(lHandX + 4, lHandY + 1, 2.5, WD);
    ball(lHandX, lHandY, 4.2, SK);
    limb(pCx + 13, 83 + bobY, rHandX - 5, rHandY + 2, 4.4, BL);
    ball(rHandX - 4, rHandY + 1, 2.5, WD);
    ball(rHandX, rHandY, 4.2, SK);

    // 5. Harlequin red & blue diamond-checkered satin tunic torso
    const tTop = Math.round(78 + bobY), tBot = Math.round(108 + bobY);
    for (let y = tTop; y <= tBot; y++) {
      const f = (y - tTop) / (tBot - tTop);
      const hw = 11.5 + f * 7.5;
      for (let x = Math.round(pCx - hw); x <= Math.round(pCx + hw); x++) {
        const dx = x - pCx, dy = y - tTop;
        const u2 = dx / hw;
        const diamond = Math.floor((dx + dy + 40) / 9) + Math.floor((dx - dy + 40) / 9);
        const isBlue = (diamond & 1) === 0;
        const shade = cl(0.56 - u2 * 0.24 + (dy < 4 ? 0.14 : dy > 24 ? -0.18 : 0), 0, 0.999);
        let c = at(isBlue ? BL : RD, shade, x, y);
        // Gold bottom belt trim
        if (y >= tBot - 3) c = at(GD, cl(0.76 - u2 * 0.22 - (y === tBot ? 0.30 : 0), 0, 0.999), x, y);
        grid[y * S + x] = c;
      }
    }
    // Two gleaming gold tunic buttons
    ball(pCx, tTop + 13, 2.2, GD);
    ball(pCx, tTop + 21, 2.2, GD);

    // White scalloped Elizabethan jester neck ruff collar
    for (let dx = -17; dx <= 17; dx++) {
      const wave = Math.abs(Math.sin(dx * 0.38)) * 5.0;
      for (let dy = 0; dy <= Math.round(4 + wave); dy++) {
        const y = Math.round(75 + bobY + dy);
        const x = Math.round(pCx + dx);
        const pleat = Math.sin(dx * 0.76) * 0.14;
        grid[y * S + x] = at(WH, cl(0.84 - dy * 0.06 + pleat, 0.1, 0.999), x, y);
      }
    }

    // 6. Hand-painted turned wooden head
    ball(pCx, pHeadY, 12.2, SK);
    // Rosy cheeks, expressive dark eyes with catchlights, painted smile
    for (const side of [-1, 1]) {
      const ex = Math.round(pCx + side * 4.5), ey = Math.round(pHeadY - 0.5);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 3.2) grid[(ey + dy) * S + (ex + dx)] = INK;
        }
      }
      grid[(ey - 1) * S + (ex - 1)] = WH[4];
      ball(pCx + side * 7.2, pHeadY + 3.2, 2.3, RD);
    }
    for (let dx = -4; dx <= 4; dx++) {
      const sx = Math.round(pCx + dx);
      const sy = Math.round(pHeadY + 5.8 - (dx * dx) * 0.08);
      grid[sy * S + sx] = RD[1];
      grid[(sy + 1) * S + sx] = RD[1];
    }

    // 7. Twin-horned red & blue jester cap crowned with gleaming gold bells!
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const lx = pCx - 5 - f * 18, ly = pHeadY - 9 - Math.sin(f * Math.PI) * 8.0 + f * 3.5;
      const rx = pCx + 5 + f * 18, ry = pHeadY - 9 - Math.sin(f * Math.PI) * 8.0 + f * 3.5;
      const rad = 5.2 - f * 2.2;
      ball(lx, ly, rad, RD);
      ball(rx, ry, rad, BL);
    }
    // Cap headband border
    for (let dx = -12; dx <= 12; dx++) {
      const cx = Math.round(pCx + dx);
      for (let dy = -2; dy <= 1; dy++) {
        grid[Math.round(pHeadY - 8 + dy) * S + cx] = at(GD, cl(0.75 - dy * 0.16 - dx * 0.015, 0, 0.999), cx, Math.round(pHeadY - 8 + dy));
      }
    }
    // Twin golden jester cap bells
    ball(pCx - 24, pHeadY - 6, 4.2, GD);
    ball(pCx + 24, pHeadY - 6, 4.2, GD);

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marionette_hi;
},
function(){
const handpuppet_hi = (() => {
  // パペット人形 12fps・36コマ
  const S = 164, N = 36, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.46);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const GN = R("#1a421e", "#2d6e2e", "#4c9e38", "#7ec848", "#b2e66a", "#dcfaaa");
  const RD = R("#480a18", "#7c1428", "#c22638", "#ee4e56", "#ff9094");
  const YL = R("#7a3a0e", "#c46c1a", "#f4a42c", "#ffd65c", "#fff4b4");
  const WH = R("#9aa4bc", "#cbd2e4", "#eaeeff", "#ffffff");
  const INK_D = C("#181e24"), INK_G = C("#1a321c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function feltNoise(x, y) {
    return (hash(x, y) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) - 0.5) * 0.06;
  }
  function disc(cx, cy, r, fn) {
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, dx / r, dy / r, Math.sqrt(Math.max(0, 1 - (d * d) / (r * r))));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const uShift = (u + 0.11) % 1;
    let open = 0;
    if (uShift < 0.24) open = Math.sin((uShift / 0.24) * Math.PI);
    else if (uShift >= 0.34 && uShift < 0.58) open = Math.sin(((uShift - 0.34) / 0.24) * Math.PI);
    else open = 0.22 + 0.10 * Math.sin(u * TAU);

    const upperLift = -open * 0.30;
    const lowerDrop = open * 0.38;
    const finWiggle = Math.sin(u * TAU * 4) * 3.0;

    grid.fill(0);

    // 1. Soft felt dinosaur puppet neck & cuff sleeve
    for (let y = 72; y <= 141; y++) {
      const f = (y - 72) / 69;
      const xL = Math.round(31 - f * 4.5);
      const xR = Math.round(77 + f * 6.5);
      for (let x = xL; x <= xR; x++) {
        const u2 = (x - xL) / Math.max(1, xR - xL);
        const fold = Math.sin(f * 10 + u2 * 3) * 0.08;
        let k = 0.62 - u2 * 0.42 + fold + feltNoise(x, y);
        if (y > 134) k -= 0.18;
        if (x < xL + 4) k += 0.14;
        // Cute stitched yellow felt cuff trim near bottom
        if (y >= 131 && y <= 133 && ((x % 6) < 4)) {
          grid[y * S + x] = at(YL, cl(0.72 - u2 * 0.24, 0, 0.999), x, y);
        } else {
          grid[y * S + x] = at(GN, cl(k, 0, 0.999), x, y);
        }
      }
    }

    // 2. Wiggling orange-yellow triangular felt dorsal back fins
    const fins = [[33, 64, 0], [25, 86, 1], [22, 111, -1]];
    for (const [fx, fy, ph] of fins) {
      const wy = fy + finWiggle * (ph === 0 ? 1 : ph);
      for (let i = 0; i <= 17; i++) {
        const hw = Math.max(0, 9.5 - i * 0.56);
        for (let dy = -Math.round(hw); dy <= Math.round(hw); dy++) {
          const x = Math.round(fx - i), y = Math.round(wy + dy);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const v = (dy + hw) / Math.max(1, hw * 2);
          grid[y * S + x] = at(YL, cl(0.84 - v * 0.55 + feltNoise(x, y), 0, 0.999), x, y);
        }
      }
    }

    // 3. Velvety deep-red open mouth cavity & curved pink tongue
    const pivotX = 62, pivotY = 76;
    const cu = Math.cos(upperLift), su = Math.sin(upperLift);
    const clw = Math.cos(lowerDrop), slw = Math.sin(lowerDrop);
    for (let x = 56; x <= 128; x++) {
      const yTop = Math.round(pivotY + (x - pivotX) * su / Math.max(0.5, cu)) - 2;
      const yBot = Math.round(pivotY + (x - pivotX) * slw / Math.max(0.5, clw)) + 4;
      for (let y = yTop; y <= yBot; y++) {
        if (Math.hypot(x - 71, y - 76) > 56 && x > 106) continue;
        if (y < 3 || y >= S - 3 || x >= S - 3) continue;
        const relY = (y - yTop) / Math.max(1, yBot - yTop);
        let k = 0.14 + relY * 0.18 + feltNoise(x, y) * 0.5;
        // Soft curved plump pink felt tongue inside lower mouth
        if (relY > 0.66 && x >= 70 && x <= 108) {
          const tArch = Math.sin(((x - 70) / 38) * Math.PI);
          if (y >= yBot - 11 * tArch - 3) k = 0.62 + tArch * 0.24 - relY * 0.12;
        }
        grid[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
      }
    }

    // 4. Hinged lower jaw + crisp white zigzag felt teeth
    for (let lx = 0; lx <= 69; lx++) {
      const th = lx < 44 ? 17 : Math.max(5, 17 - (lx - 44) * 0.48);
      for (let ly = 0; ly <= th; ly++) {
        const x = Math.round(pivotX + lx * clw - ly * slw);
        const y = Math.round(pivotY + lx * slw + ly * clw);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (ly < 4.5) {
          grid[y * S + x] = at(RD, cl(0.58 - ly * 0.08 + feltNoise(x, y), 0, 0.999), x, y);
        } else {
          const v = (ly - 4.5) / Math.max(1, th - 4.5);
          grid[y * S + x] = at(GN, cl(0.68 - v * 0.46 + feltNoise(x, y), 0, 0.999), x, y);
        }
      }
    }
    // Lower zigzag felt teeth
    for (let k = 0; k < 5; k++) {
      const lx0 = 14 + k * 10.5;
      for (let tx = 0; tx <= 8; tx++) {
        const h = Math.round((1 - Math.abs(tx - 4) / 4.2) * 9);
        for (let ty = 1; ty <= h; ty++) {
          const lx = lx0 + tx, ly = -ty;
          const x = Math.round(pivotX + lx * clw - ly * slw);
          const y = Math.round(pivotY + lx * slw + ly * clw);
          if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
            grid[y * S + x] = at(WH, cl(0.64 + (ty / Math.max(1, h)) * 0.34, 0, 0.999), x, y);
          }
        }
      }
    }

    // 5. Hinged upper snout & skull with stitched nostril & soft rosy cheek
    for (let lx = -31; lx <= 73; lx++) {
      let yTop = -31;
      if (lx < -9) yTop = -22 + (-9 - lx) * 0.42;
      else if (lx < 26) yTop = -33;
      else yTop = -31 + (lx - 26) * 0.24;
      if (lx > 60) yTop += (lx - 60) * 0.72;
      for (let ly = Math.floor(yTop); ly <= 2; ly++) {
        const x = Math.round(pivotX + lx * cu - ly * su);
        const y = Math.round(pivotY + lx * su + ly * cu);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const v = (ly - yTop) / Math.max(1, 2 - yTop);
        let k = 0.86 - v * 0.56 + feltNoise(x, y);
        if (ly >= 0) k = 0.24;
        // Rosy blush cheek patch
        if (Math.hypot((lx + 2) / 10, (ly + 10) / 6) < 1.0) {
          grid[y * S + x] = at(RD, cl(0.76 - Math.hypot((lx + 2) / 10, (ly + 10) / 6) * 0.16, 0, 0.999), x, y);
          continue;
        }
        // Stitched nostril oval
        if (Math.hypot((lx - 56) / 3.8, (ly + 16) / 2.6) < 1.0) {
          grid[y * S + x] = GN[0];
          continue;
        }
        grid[y * S + x] = at(GN, cl(k, 0, 0.999), x, y);
      }
    }
    // Upper zigzag felt teeth
    for (let k = 0; k < 5; k++) {
      const lx0 = 13 + k * 11;
      for (let tx = 0; tx <= 8; tx++) {
        const h = Math.round((1 - Math.abs(tx - 4) / 4.2) * 10);
        for (let ty = 1; ty <= h; ty++) {
          const lx = lx0 + tx, ly = ty + 1;
          const x = Math.round(pivotX + lx * cu - ly * su);
          const y = Math.round(pivotY + lx * su + ly * cu);
          if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
            grid[y * S + x] = at(WH, cl(0.58 + (ty / Math.max(1, h)) * 0.40, 0, 0.999), x, y);
          }
        }
      }
    }

    // 6. Big expressive round cartoon fabric eyes perched atop snout
    const eyes = [[4, -36, 13.0], [25, -34, 11.2]];
    for (const [elx, ely, r] of eyes) {
      const ex = pivotX + elx * cu - ely * su;
      const ey = pivotY + elx * su + ely * cu;
      disc(ex, ey, r + 1.4, () => INK_D);
      disc(ex, ey, r, (x, y, nx, ny, nz) => at(WH, cl(0.60 + nz * 0.36 - ny * 0.24, 0, 0.999), x, y));
      // Glossy dark felt pupil + crisp catchlight
      disc(ex + r * 0.32, ey + 0.5, r * 0.42, (x, y) => INK_D);
      disc(ex + r * 0.16, ey - r * 0.16, r * 0.16, () => WH[3]);
    }

    // Selective chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = y < 110 ? INK_G : INK_D;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handpuppet_hi;
},
function(){
const actionfigure_hi = (() => {
  // 可動ヒーローフィギュア 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  const RD = R("#4e0c1c", "#8c1628", "#cc2436", "#ee4648", "#ff7e78", "#ffc2bc", "#fff0ee");
  const ST = R("#2e364c", "#505c7a", "#7e8cac", "#b2bed8", "#dde4f4", "#ffffff");
  const CY = R("#0d3c7c", "#1a78cc", "#46b8fc", "#a8e6ff", "#ffffff");
  const GD = R("#7a4a0c", "#be8016", "#f2be2c", "#ffe672", "#fffbd4");
  const JT = R("#141522", "#262a3e", "#424a68", "#687498");
  const WH = C("#ffffff"), INK = C("#1a1426");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= S - 2) continue;
        grid[y * S + x] = isF ? fn(x, y) : fn;
      }
    }
  }
  function ball(cx, cy, r, ramp) {
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
        grid[y * S + x] = at(ramp, cl(0.36 + nz * 0.50 - nx * 0.25 - ny * 0.30, 0, 0.999), x, y);
      }
    }
  }
  function caps(x0, y0, x1, y1, r, ramp) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = minY; y <= maxY; y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = minX; x <= maxX; x++) {
        if (x < 2 || x >= S - 2) continue;
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy), d = Math.hypot(qx, qy);
        if (d > r) continue;
        const s = (qx * -dy + qy * dx) / (L * Math.max(0.5, r));
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        grid[y * S + x] = at(ramp, cl(0.38 + nz * 0.44 - s * 0.32, 0, 0.999), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let raise = 0;
    if (u < 0.25) raise = u / 0.25;
    else if (u < 0.58) raise = 1;
    else if (u < 0.85) raise = 1 - (u - 0.58) / 0.27;
    const ease = raise * raise * (3 - 2 * raise);
    const gemFlash = (t >= 16 && t <= 26) ? Math.sin(((t - 16) / 10) * Math.PI) : 0;

    grid.fill(0);

    // 1. Wide heroic action-figure stance legs with articulated ball-joint knees
    // Viewer's left leg
    caps(69, 100, 62, 118, 7.6, RD);
    ball(62, 118, 7.2, JT);
    ball(62, 118, 5.2, ST);
    caps(62, 122, 60, 139, 7.4, ST);
    rect(48, 137, 67, 146, (x, y) => {
      if (y === 146) return RD[0];
      const u2 = (x - 48) / 19, v2 = (y - 137) / 9;
      return at(RD, cl(0.84 - v2 * 0.48 - u2 * 0.20, 0, 0.999), x, y);
    });
    rect(50, 139, 62, 140, RD[5]);

    // Viewer's right leg
    caps(94, 100, 101, 118, 7.6, RD);
    ball(101, 118, 7.2, JT);
    ball(101, 118, 5.2, ST);
    caps(101, 122, 103, 139, 7.4, ST);
    rect(96, 137, 115, 146, (x, y) => {
      if (y === 146) return RD[0];
      const u2 = (x - 96) / 19, v2 = (y - 137) / 9;
      return at(RD, cl(0.76 - v2 * 0.48 - u2 * 0.24, 0, 0.999), x, y);
    });
    rect(98, 139, 110, 140, RD[5]);

    // 2. Pelvis block with articulated hip pin sockets
    rect(64, 90, 99, 103, (x, y) => {
      const u2 = (x - 64) / 35;
      const crease = Math.abs(x - 81.5) < 4 && y > 93 ? -0.22 : 0;
      return at(RD, cl(0.72 - u2 * 0.36 + crease, 0, 0.999), x, y);
    });
    ball(66, 97, 4.6, JT);
    ball(97, 97, 4.6, JT);

    // Silver-and-gold retro hero belt & center buckle
    rect(61, 86, 102, 92, (x, y) => at(ST, cl(0.84 - (y - 86) * 0.12, 0, 0.999), x, y));
    rect(73, 84, 90, 93, (x, y) => {
      if (x === 73 || x === 90 || y === 84 || y === 93) return GD[0];
      return at(GD, cl(0.88 - (y - 84) * 0.08 - (x - 73) * 0.02, 0, 0.999), x, y);
    });
    rect(78, 86, 85, 91, CY[2]);
    grid[87 * S + 79] = WH;

    // 3. Sculpted red torso suit + beveled silver chest armor plate
    for (let y = 57; y <= 87; y++) {
      const f = (y - 57) / 30;
      const hw = 21 - f * 4.5;
      for (let x = Math.round(81.5 - hw); x <= Math.round(81.5 + hw); x++) {
        const u2 = (x - (81.5 - hw)) / (hw * 2);
        grid[y * S + x] = at(RD, cl(0.80 - u2 * 0.44 - f * 0.14, 0, 0.999), x, y);
      }
    }
    // Silver sculpted chest armor with beveled panel lines
    for (let y = 57; y <= 78; y++) {
      const f = (y - 57) / 21;
      const hw = y < 68 ? 19 : 19 - (y - 68) * 1.15;
      for (let x = Math.round(81.5 - hw); x <= Math.round(81.5 + hw); x++) {
        const u2 = (x - (81.5 - hw)) / Math.max(1, hw * 2);
        let k = 0.84 - u2 * 0.42 - f * 0.24;
        if (y <= 59) k += 0.14;
        if (y >= 76) k -= 0.22;
        if (Math.abs(Math.abs(x - 81.5) - 10) < 0.8 && y > 61 && y < 74) k -= 0.28;
        grid[y * S + x] = at(ST, cl(k, 0, 0.999), x, y);
      }
    }
    // Central glowing faceted cyan chest gem!
    ball(81.5, 66.5, 7.6, JT);
    ball(81.5, 66.5, 5.8, CY);
    if (gemFlash > 0.15) {
      // Soft halo glow & crisp star rays when gem flashes
      for (let y = 53; y <= 80; y++) {
        for (let x = 68; x <= 95; x++) {
          const d = Math.hypot(x - 81.5, y - 66.5);
          if (d >= 5.8 && d < 13.5) {
            grid[y * S + x] = mix(grid[y * S + x], CY[3], (1 - (d - 5.8) / 7.7) * gemFlash * 0.65);
          }
        }
      }
      const ray = Math.round(7 + gemFlash * 9);
      for (let i = 1; i <= ray; i++) {
        const c = i < ray * 0.45 ? WH : CY[3];
        grid[66 * S + (81 - i)] = c; grid[67 * S + (81 - i)] = c;
        grid[66 * S + (82 + i)] = c; grid[67 * S + (82 + i)] = c;
        grid[(66 - i) * S + 81] = c; grid[(66 - i) * S + 82] = c;
        grid[(67 + i) * S + 81] = c; grid[(67 + i) * S + 82] = c;
      }
    }
    grid[64 * S + 80] = WH;
    grid[64 * S + 79] = WH;

    // 4. Viewer's right arm (resting heroic pose)
    ball(107, 62, 8.6, ST);
    caps(109, 66, 115, 82, 6.4, RD);
    ball(115, 82, 4.8, JT);
    caps(115, 86, 117, 100, 6.4, ST);
    ball(117, 103, 5.8, RD);

    // 5. Viewer's left arm (figure's right arm — powers upward!)
    ball(56, 62, 8.6, ST);
    const eX = 47 - ease * 7, eY = 80 - ease * 13;
    caps(54, 66, eX, eY, 6.4, RD);
    ball(eX, eY, 4.8, JT);
    const hX = eX - ease * 6.5;
    const hY = eY + (1 - ease * 2.15) * 20;
    caps(eX, eY, hX, hY, 6.4, ST);
    ball(hX, hY, 6.2, RD);

    // 6. Retro hero helmeted head with glowing cyan visor & bold crest fin
    rect(75, 51, 88, 58, RD[1]);
    for (let dy = -15.5; dy <= 13.5; dy++) {
      for (let dx = -13.5; dx <= 13.5; dx++) {
        if ((dx * dx) / 182 + (dy * dy) / 218 > 1.0) continue;
        const x = Math.round(81.5 + dx), y = Math.round(40 + dy);
        const nz = Math.sqrt(Math.max(0, 1 - ((dx * dx) / 182 + (dy * dy) / 218)));
        grid[y * S + x] = at(RD, cl(0.36 + nz * 0.50 - dx * 0.02 - dy * 0.025, 0, 0.999), x, y);
      }
    }
    // Silver sculpted ear pods
    rect(64, 37, 68, 46, (x, y) => at(ST, cl(0.84 - (y - 37) * 0.08, 0, 0.999), x, y));
    rect(95, 37, 99, 46, (x, y) => at(ST, cl(0.68 - (y - 37) * 0.08, 0, 0.999), x, y));
    // Glowing cyan visor eyes
    rect(70, 38, 93, 45, JT[0]);
    rect(72, 39, 91, 44, (x, y) => {
      const u2 = (x - 72) / 19;
      let k = 0.62 - Math.abs(u2 - 0.35) * 0.35;
      if (y === 40 && (x < 81 || (x > 83 && x < 88))) k = 0.95;
      return at(CY, cl(k, 0, 0.999), x, y);
    });
    // Sculpted silver helmet crest fin with golden emblem
    for (let y = 18; y <= 36; y++) {
      const hw = y < 22 ? 3.5 : 4.2;
      for (let x = Math.round(81.5 - hw); x <= Math.round(81.5 + hw); x++) {
        const u2 = (x - (81.5 - hw)) / (hw * 2);
        grid[y * S + x] = at(ST, cl(0.92 - u2 * 0.52, 0, 0.999), x, y);
      }
    }
    rect(79, 24, 84, 30, (x, y) => at(GD, cl(0.88 - (x - 79) * 0.1 - (y - 24) * 0.08, 0, 0.999), x, y));
    grid[25 * S + 80] = WH;

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return actionfigure_hi;
},
function(){
const windupduck_hi = (() => {
  // ぜんまいアヒル 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const YL = R("#7a4408", "#ba7410", "#e6aa1e", "#ffd43c", "#ffea82", "#fffbd2");
  const OR = R("#641e08", "#a83c10", "#e46a1c", "#ff9e42", "#ffd694");
  const ST = R("#38425c", "#647292", "#9aa8c8", "#d2ddf0", "#f4f8ff", "#ffffff");
  const PK = R("#be4c6e", "#f08ca4");
  const WH = C("#ffffff"), INK_D = C("#221828"), INK_W = C("#4a2c14");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, nx, ny, Math.sqrt(1 - d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const rockY = Math.sin(u * TAU * 2) * 3.0;
    const footStep = Math.sin(u * TAU * 2);
    const keySpin = Math.abs(Math.cos(u * TAU * 2));
    const keySpan = 4.5 + keySpin * 15.0;

    grid.fill(0);

    // 1. Paddling orange webbed feet
    function drawFoot(fx, fy, lift) {
      const y = fy + lift;
      for (let py = Math.round(y - 11); py <= Math.round(y + 1); py++) {
        for (let px0 = Math.round(fx - 4); px0 <= Math.round(fx + 3); px0++) {
          const u2 = (px0 - (fx - 4)) / 7;
          grid[py * S + px0] = at(OR, cl(0.76 - u2 * 0.48, 0, 0.999), px0, py);
        }
      }
      // Sculpted webbed toes
      for (let dx = -9; dx <= 15; dx++) {
        const fh = dx > 2 ? 7.5 : 5.5;
        const wave = dx > 4 ? Math.sin((dx - 4) * 0.9) * 1.4 : 0;
        for (let dy = 0; dy <= fh + wave; dy++) {
          const x = Math.round(fx + dx), py = Math.round(y + dy);
          if (x < 3 || py < 3 || x >= S - 3 || py >= S - 3) continue;
          const v = dy / (fh + wave);
          grid[py * S + x] = at(OR, cl(0.88 - v * 0.62 - (dx < -4 ? 0.14 : 0), 0, 0.999), x, py);
        }
      }
    }
    drawFoot(73, 121, -footStep * 7.5);
    drawFoot(91, 123, footStep * 7.5);

    // 2. Chrome butterfly wind-up key jutting from duck's back, spinning!
    const kx = 36, ky = 77 + rockY;
    for (let x = Math.round(kx + 2); x <= Math.round(kx + 18); x++) {
      for (let y = Math.round(ky - 1); y <= Math.round(ky + 6); y++) {
        const v = (y - (ky - 1)) / 7;
        grid[y * S + x] = at(ST, cl(0.88 - Math.abs(v - 0.30) * 1.15, 0, 0.999), x, y);
      }
    }
    for (const dir of [-1, 1]) {
      const cyL = ky + 2.5 + dir * (keySpan * 0.85);
      const rY = Math.max(2.6, keySpan * 0.72);
      for (let dy = -Math.ceil(rY) - 1; dy <= Math.ceil(rY) + 1; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = (dx * dx) / 86 + (dy * dy) / (rY * rY);
          if (d > 1.05 || d < 0.25) continue;
          const x = Math.round(kx - 4 + dx), y = Math.round(cyL + dy);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const lit = (-dx * 0.5 - dy * 0.6) / 10;
          grid[y * S + x] = at(ST, cl(0.62 + lit * 0.42 - (d > 0.78 ? 0.18 : 0), 0, 0.999), x, y);
        }
      }
    }
    ell(kx - 2, ky + 2.5, 5.5, 5.5, (x, y, nx, ny, nz) => at(ST, cl(0.42 + nz * 0.48 - nx * 0.25 - ny * 0.28, 0, 0.999), x, y));

    // 3. Chubby glossy yellow duck body & pert tail
    const cy = 91 + rockY;
    for (let i = 0; i <= 15; i++) {
      const r = 7.5 - i * 0.36;
      ell(51 - i, cy - 6 - i * 0.48, r, r * 0.85, (x, y, nx, ny, nz) =>
        at(YL, cl(0.42 + nz * 0.46 - ny * 0.28 - nx * 0.14, 0, 0.999), x, y));
    }
    ell(84, cy, 35.5, 29.0, (x, y, nx, ny, nz) => {
      let k = 0.42 + nz * 0.44 - nx * 0.14 - ny * 0.32;
      if (nx < -0.15 && ny < -0.25) k += 0.14;
      if (Math.abs(ny - 0.18) < 0.04 && nx > -0.8) k -= 0.14; // faint plastic mold line
      return at(YL, cl(k, 0, 0.999), x, y);
    });

    // 4. Rounded glossy plastic duck head facing right
    const hx = 97, hy = 55 + rockY;
    ell(hx, hy, 24.5, 24.5, (x, y, nx, ny, nz) => {
      let k = 0.42 + nz * 0.46 - nx * 0.12 - ny * 0.34;
      if (Math.hypot(nx + 0.36, ny + 0.42) < 0.28) k = 0.98;
      else if (Math.hypot(nx + 0.36, ny + 0.42) < 0.42) k += 0.20;
      return at(YL, cl(k, 0, 0.999), x, y);
    });
    // Crisp white specular curved glare arc on forehead
    for (let i = -3; i <= 3; i++) {
      const sx = Math.round(hx - 10 + i * 1.4), sy = Math.round(hy - 13 + i * i * 0.25);
      grid[sy * S + sx] = WH;
      grid[(sy + 1) * S + sx] = WH;
    }

    // 5. Adorable sculpted orange two-part duck bill facing right
    for (let dx = 0; dx <= 24; dx++) {
      const f = dx / 24;
      const yT = -2.5 + Math.pow(f, 1.5) * 2.5;
      const yB = 11.5 - Math.pow(f, 2.0) * 4.5;
      for (let dy = Math.floor(yT); dy <= Math.ceil(yB); dy++) {
        const x = Math.round(hx + 16 + dx), y = Math.round(hy + 2 + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const v = (dy - yT) / Math.max(1, yB - yT);
        let k = 0.88 - v * 0.62 - f * 0.10;
        if (Math.abs(dy - 5) < 0.9 && dx < 19) k = 0.16; // smile crease
        else if (dy < 1 && dx > 3 && dx < 15) k = 0.96;
        grid[y * S + x] = at(OR, cl(k, 0, 0.999), x, y);
      }
    }

    // 6. Shiny dark button eye with catchlights & rosy painted cheek
    ell(hx + 9, hy - 4, 6.2, 6.2, () => INK_D);
    ell(hx + 7.2, hy - 6.0, 2.2, 2.2, () => WH);
    grid[Math.round(hy - 1.8) * S + Math.round(hx + 11.5)] = ST[3];
    ell(hx + 2, hy + 7.5, 5.2, 3.2, (x, y, nx, ny, nz) => at(PK, cl(0.35 + nz * 0.65, 0, 0.999), x, y));

    // 7. Cute embossed side wing gently bobbing
    const wingBob = Math.sin(u * TAU * 2 + 0.8) * 2.4;
    ell(80, cy + 2 + wingBob, 17.5, 13.0, (x, y, nx, ny, nz) => {
      const rr = Math.hypot(nx, ny);
      if (rr > 0.88 && ny > -0.2) return INK_W;
      const feather = Math.sin(nx * 9) * 0.05;
      return at(YL, cl(0.46 + nz * 0.42 - ny * 0.30 + feather, 0, 0.999), x, y);
    });

    // Motion sparkle ticks around spinning key
    if (t % 3 === 0) {
      grid[Math.round(ky - 12) * S + 21] = WH;
      grid[Math.round(ky + 14) * S + 19] = ST[4];
    }

    // Selective warm chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) {
          out[i] = x < 42 ? INK_D : INK_W;
        }
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windupduck_hi;
},
function(){
const windupmouse_hi = (() => {
  // ぜんまいネズミ 12fps・24コマ
  const S = 164, N = 24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const GY = R("#2c3044", "#4e5470", "#7c84a4", "#acb4d0", "#d4dcf0", "#f4f7ff");
  const PK = R("#6a1e3c", "#aa3a62", "#e26892", "#ffa4c2", "#ffdce8");
  const ST = R("#38425c", "#647292", "#9aa8c8", "#d2ddf0", "#f4f8ff", "#ffffff");
  const DK = R("#161826", "#2c3046", "#545c7a");
  const WH = C("#ffffff"), INK = C("#1c1626");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, nx, ny, Math.sqrt(1 - d));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const jitter = Math.sin(u * TAU * 4) * 2.8;
    const earBob = Math.sin(u * TAU * 3) * 3.0;
    const tailWave = Math.sin(u * TAU * 2) * 8.5;
    const keySpin = Math.abs(Math.cos(u * TAU * 2));
    const keySpan = 4.5 + keySpin * 14.5;

    grid.fill(0);
    const cy = 93 + jitter;

    // 1. Long curved rubbery pink mouse tail wagging behind!
    for (let i = 0; i <= 38; i++) {
      const f = i / 38;
      const tx = 53 - f * 35;
      const ty = cy + 9 - Math.sin(f * Math.PI * 1.3) * 18 + tailWave * f;
      const r = 3.2 - f * 1.2;
      ell(tx, ty, r, r, (x, y, nx, ny, nz) => at(PK, cl(0.42 + nz * 0.44 - ny * 0.28, 0, 0.999), x, y));
    }

    // 2. Far rounded gray & pink mouse ear
    ell(93, cy - 25 + earBob, 13.5, 13.5, (x, y, nx, ny, nz) => at(GY, cl(0.40 + nz * 0.36 - ny * 0.24, 0, 0.999), x, y));
    ell(94, cy - 24 + earBob, 9.0, 9.0, (x, y, nx, ny, nz) => at(PK, cl(0.46 + nz * 0.36 - ny * 0.20, 0, 0.999), x, y));

    // 3. Hidden tiny plastic caster wheels under mouse belly
    const rotTick = t % 2;
    for (const wx of [66, 106]) {
      ell(wx, cy + 26, 7.2, 7.2, (x, y, nx, ny, nz) => at(DK, cl(0.28 + nz * 0.42 - ny * 0.2, 0, 0.999), x, y));
      ell(wx + (rotTick ? 1 : -1), cy + 26, 2.5, 2.5, () => ST[3]);
    }

    // 4. Plump teardrop glossy gray plastic mouse body (right-facing!)
    for (let dy = -25; dy <= 25; dy++) {
      for (let dx = -42; dx <= 47; dx++) {
        const ryBase = dx > 9 ? 25.0 * Math.max(0.24, 1 - (dx - 9) / 41.0) : 25.0;
        const rxBase = dx < 0 ? 41.0 : 46.5;
        const nx = dx / rxBase, ny = dy / ryBase;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let k = 0.40 + nz * 0.46 - nx * 0.14 - ny * 0.32;
        if (Math.abs(ny - 0.18) < 0.03) k -= 0.12; // subtle mold seam line
        const x = Math.round(91 + dx), y = Math.round(cy + dy);
        grid[y * S + x] = at(GY, cl(k, 0, 0.999), x, y);
      }
    }
    // Crisp glossy plastic glare bar along mouse back
    for (let x = 67; x <= 91; x++) {
      const y = Math.round(cy - 18 + Math.pow((x - 79) / 14, 2) * 3);
      grid[y * S + x] = WH;
      grid[(y + 1) * S + x] = GY[5];
    }

    // 5. Near rounded gray & pink mouse ear bobbing!
    ell(79, cy - 22 + earBob, 15.8, 15.8, () => INK);
    ell(79, cy - 22 + earBob, 14.2, 14.2, (x, y, nx, ny, nz) => at(GY, cl(0.46 + nz * 0.42 - ny * 0.25, 0, 0.999), x, y));
    ell(80, cy - 21 + earBob, 9.6, 9.6, (x, y, nx, ny, nz) => at(PK, cl(0.44 + nz * 0.48 - nx * 0.2 - ny * 0.2, 0, 0.999), x, y));

    // 6. Bright glossy pink button nose, dark bead eye & fine whiskers
    ell(138, cy + 2, 6.6, 6.2, (x, y, nx, ny, nz) => at(PK, cl(0.44 + nz * 0.48 - nx * 0.25 - ny * 0.28, 0, 0.999), x, y));
    grid[Math.round(cy) * S + 136] = WH;
    ell(115, cy - 5, 6.0, 6.0, () => INK);
    ell(113.5, cy - 7, 2.0, 2.0, () => WH);
    // Fine whiskers
    line(124, cy + 2, 134, cy - 3, INK);
    line(125, cy + 5, 136, cy + 6, INK);
    line(123, cy + 8, 132, cy + 12, INK);

    // 7. Prominent chrome side butterfly wind-up key spinning in place!
    const kx = 71, ky = cy + 4;
    ell(kx, ky, 7.6, 7.6, () => INK);
    ell(kx, ky, 6.0, 6.0, (x, y, nx, ny, nz) => at(ST, cl(0.42 + nz * 0.48 - nx * 0.24 - ny * 0.24, 0, 0.999), x, y));
    for (const dir of [-1, 1]) {
      const lx = kx + dir * (keySpan * 0.80);
      const rX = Math.max(2.6, keySpan * 0.68);
      for (let dx = -Math.ceil(rX) - 1; dx <= Math.ceil(rX) + 1; dx++) {
        for (let dy = -9; dy <= 9; dy++) {
          const d = (dx * dx) / (rX * rX) + (dy * dy) / 72;
          if (d > 1.06 || d < 0.28) continue;
          const x = Math.round(lx + dx), y = Math.round(ky + dy);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const lit = (-dx * 0.5 - dy * 0.6) / 10;
          grid[y * S + x] = at(ST, cl(0.60 + lit * 0.42 - (d > 0.78 ? 0.16 : 0), 0, 0.999), x, y);
        }
      }
    }
    ell(kx, ky, 3.2, 3.2, () => WH);

    if (t % 2 === 0) {
      grid[Math.round(ky - 13) * S + (kx - 16)] = WH;
      grid[Math.round(ky + 13) * S + (kx + 16)] = ST[4];
    }

    // Selective dark chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windupmouse_hi;
},
function(){
const plushcat_hi = (() => {
  // ネコのぬいぐるみ 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.48);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function fuzz(x, y) { return (hash(x, y) - 0.5) * 0.10 + (hash(x >> 1, y >> 1) - 0.5) * 0.06; }

  const WH = R("#948480", "#bfb2aa", "#dfd6ce", "#f2ece4", "#faf6f0", "#ffffff");
  const BR = R("#482414", "#744020", "#aa6634", "#d68c4c", "#f0b476");
  const BK = R("#1a1824", "#2c2838", "#423e52", "#5e5872");
  const RD = R("#5a0e1e", "#981a2e", "#d82c3e", "#f86268", "#ffaba6");
  const GD = R("#7a4a0c", "#c08218", "#f4be2e", "#ffe87a", "#fffbd6");
  const PK = R("#b85872", "#e88ca6", "#ffbece");
  const INK = C("#221828");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, nx, ny, Math.sqrt(1 - d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const headTilt = 0.04 + Math.sin(u * TAU) * 0.075;
    const tailSway = Math.sin(u * TAU + 0.6) * 12.0;

    grid.fill(0);

    // 1. Matte soft swaying tricolor calico tail
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const tx = 51 - f * 20 + tailSway * f * 0.72;
      const ty = 114 - f * 33 - Math.abs(tailSway) * 0.16 * f;
      const r = f > 0.75 ? 9.0 : 7.0;
      const ramp = f > 0.56 ? BK : f > 0.25 ? BR : WH;
      ell(tx, ty, r, r, (x, y, nx, ny, nz) => at(ramp, cl(0.38 + nz * 0.42 - nx * 0.18 - ny * 0.26 + fuzz(x, y), 0, 0.999), x, y));
    }

    // 2. Plump sitting white calico plush body
    for (let dy = -27; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const w = 27.5 + (dy + 27) * 0.36;
        const nx = dx / w, ny = dy / 33.5;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        const x = Math.round(84 + dx), y = Math.round(106 + dy);
        let k = 0.42 + nz * 0.44 - nx * 0.20 - ny * 0.24 + fuzz(x, y);
        let ramp = WH;
        // Organic soft calico brown & charcoal fur patches
        if (Math.hypot(dx + 20, dy - 4) < 14.0 && dx < -8) ramp = BR;
        else if (Math.hypot(dx - 22, dy - 11) < 13.0 && dx > 9) ramp = BK;
        grid[y * S + x] = at(ramp, cl(k, 0, 0.999), x, y);
      }
    }
    // Chubby sitting side haunch bumps
    ell(57, 124, 13.5, 13.5, (x, y, nx, ny, nz) => at(WH, cl(0.42 + nz * 0.42 - nx * 0.18 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y));
    ell(111, 124, 13.5, 13.5, (x, y, nx, ny, nz) => at(WH, cl(0.32 + nz * 0.40 - nx * 0.20 - ny * 0.22 + fuzz(x, y), 0, 0.999), x, y));

    // Stubby front plush paws resting together with embroidered toe seams
    for (const px0 of [73, 95]) {
      ell(px0, 133, 9.8, 9.0, () => INK);
      ell(px0, 133, 8.2, 7.6, (x, y, nx, ny, nz) => {
        if (ny > 0.35 && (Math.abs(nx + 0.3) < 0.08 || Math.abs(nx - 0.3) < 0.08)) return WH[0];
        return at(WH, cl(0.44 + nz * 0.46 - nx * 0.18 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y);
      });
    }

    // 3. Bright red satin collar ribbon & golden bell
    for (let dx = -27; dx <= 27; dx++) {
      const ry = 82 + Math.cos(dx * 0.065) * 3.5;
      for (let dy = -3; dy <= 3; dy++) {
        const x = Math.round(84 + dx), y = Math.round(ry + dy);
        grid[y * S + x] = at(RD, cl(0.76 - (dy + 3) * 0.09 - dx * 0.008 + fuzz(x, y) * 0.5, 0, 0.999), x, y);
      }
    }
    // Ribbon bow tails
    for (let i = 0; i <= 10; i++) {
      grid[(86 + i) * S + (78 - (i >> 1))] = RD[2];
      grid[(86 + i) * S + (79 - (i >> 1))] = RD[1];
      grid[(86 + i) * S + (90 + (i >> 1))] = RD[2];
      grid[(86 + i) * S + (89 + (i >> 1))] = RD[1];
    }
    // Gleaming round golden bell
    ell(84, 91, 7.8, 7.8, () => INK);
    ell(84, 91, 6.2, 6.2, (x, y, nx, ny, nz) => {
      if (Math.hypot(nx, ny - 0.55) < 0.22 || (Math.abs(ny - 0.55) < 0.09 && Math.abs(nx) < 0.55)) return GD[0];
      return at(GD, cl(0.40 + nz * 0.50 - nx * 0.24 - ny * 0.28, 0, 0.999), x, y);
    });
    grid[88 * S + 82] = WH[5];

    // 4. Gently tilting plump round calico plush head!
    const hx = 84, hy = 55;
    const ct = Math.cos(headTilt), st = Math.sin(headTilt);
    function hput(lx, ly, c) {
      const x = Math.round(hx + lx * ct - ly * st);
      const y = Math.round(hy + lx * st + ly * ct);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
    }

    // Soft triangular plush cat ears (left brown calico, right charcoal calico)
    for (let i = 0; i <= 24; i++) {
      const y = -41 + i;
      const hw = 2.0 + i * 0.62;
      for (let x = -Math.round(hw); x <= Math.round(hw); x++) {
        const inner = Math.abs(x) < hw * 0.56 && i > 7;
        const cL = at(inner ? PK : BR, cl((inner ? 0.62 : 0.60) - i * 0.012 - x * 0.012 + fuzz(x, i), 0, 0.999), x + 50, i + 50);
        const cR = at(inner ? PK : BK, cl((inner ? 0.54 : 0.52) - i * 0.010 - x * 0.012 + fuzz(x, i), 0, 0.999), x + 90, i + 50);
        hput(-22 + x, y, cL);
        hput(22 + x, y, cR);
      }
    }

    // Plump oval white plush cat head with warm calico patches
    for (let ly = -28; ly <= 28; ly++) {
      for (let lx = -36; lx <= 36; lx++) {
        const nx = lx / 35.5, ny = ly / 27.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let ramp = WH;
        if (Math.hypot(lx + 24, ly + 13) < 19.0 && lx < -9 && ly < -1) ramp = BR;
        else if (Math.hypot(lx - 24, ly + 11) < 17.5 && lx > 9 && ly < 1) ramp = BK;
        const k = 0.44 + nz * 0.44 - nx * 0.16 - ny * 0.24 + fuzz(lx + 60, ly + 60);
        hput(lx, ly, at(ramp, cl(k, 0, 0.999), lx + 80, ly + 50));
      }
    }

    // Stitched glossy dark bead eyes, pink triangle nose, "ω" mouth & blush cheeks
    for (const ex of [-13.5, 13.5]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -3.8; dx <= 3.8; dx++) {
          if ((dx * dx) / 14 + (dy * dy) / 24 <= 1.0) hput(ex + dx, 1 + dy, INK);
        }
      }
      hput(ex - 1.5, -1.5, WH[5]); hput(ex - 0.5, -1.5, WH[5]);
      hput(ex - 1.5, -0.5, WH[5]);
    }
    // Rosy soft blush ovals
    for (const cx2 of [-22, 22]) {
      for (let dy = -2.5; dy <= 2.5; dy++)
        for (let dx = -4.5; dx <= 4.5; dx++)
          if ((dx * dx) / 20 + (dy * dy) / 6 <= 1.0) hput(cx2 + dx, 9 + dy, PK[1]);
    }
    // Tiny pink triangle nose & embroidered cat mouth
    for (let dy = 0; dy <= 4; dy++) {
      for (let dx = -(4 - dy); dx <= (4 - dy); dx++) hput(dx, 5.5 + dy, dy === 0 ? PK[2] : PK[1]);
    }
    for (let i = -5; i <= 5; i++) {
      const mY = i < 0 ? 11 + Math.sin(((i + 5) / 5) * Math.PI) * 2.5 : 11 + Math.sin((i / 5) * Math.PI) * 2.5;
      hput(i, mY, INK); hput(i, mY + 1, INK);
    }

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushcat_hi;
},
function(){
const plushdino_hi = (() => {
  // 恐竜のぬいぐるみ 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.48);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function fuzz(x, y) { return (hash(x, y) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) - 0.5) * 0.06; }

  const GN = R("#1a4220", "#2f7032", "#4fa23e", "#80cc52", "#b4e678", "#dcf8b4");
  const YL = R("#7a4a0c", "#c08018", "#f4be2c", "#ffe672", "#fffbd4");
  const CR = R("#94805c", "#c4b086", "#e6d8b2", "#f6edd0", "#fff9eb");
  const PK = R("#d46a88", "#f69eb6");
  const INK = C("#1a221c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, nx, ny, Math.sqrt(1 - d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const breathe = Math.sin(u * TAU);
    const bellyPuff = breathe * 3.5;
    const armBob = Math.sin(u * TAU * 2) * 4.8;
    const headBob = breathe * 2.2;

    grid.fill(0);

    // 1. Soft golden felt triangular dorsal spikes down head, back & tail
    const spikes = [
      [75, 24 + headBob, -1],
      [60, 39 + headBob, -2],
      [48, 60 + headBob, -3],
      [44, 84, -3],
      [35, 106, -2]
    ];
    for (const [sx, sy, tilt] of spikes) {
      for (let i = 0; i <= 17; i++) {
        const hw = Math.max(0, 9.5 - i * 0.56);
        for (let dy = -Math.round(hw); dy <= Math.round(hw); dy++) {
          const x = Math.round(sx - i), y = Math.round(sy + dy + i * tilt * 0.14);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const v = (dy + hw) / Math.max(1, hw * 2);
          grid[y * S + x] = at(YL, cl(0.84 - v * 0.56 + fuzz(x, y), 0, 0.999), x, y);
        }
      }
    }

    // 2. Plump curved plush tail sweeping left
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const r = 18.5 - f * 11.2;
      ell(62 - f * 37, 114 - f * 6 - Math.sin(f * Math.PI) * 5, r, r * 0.92, (x, y, nx, ny, nz) =>
        at(GN, cl(0.38 + nz * 0.44 - ny * 0.24 - nx * 0.12 + fuzz(x, y), 0, 0.999), x, y));
    }

    // 3. Far stubby plush arm bobbing
    ell(111, 93 + armBob, 9.5, 8.8, (x, y, nx, ny, nz) =>
      at(GN, cl(0.28 + nz * 0.36 - ny * 0.20 + fuzz(x, y), 0, 0.999), x, y));

    // 4. Chubby sitting dino plush body
    const bx = 82, by = 100;
    const rxB = 34 + bellyPuff, ryB = 33;
    for (let dy = -ryB; dy <= ryB; dy++) {
      for (let dx = -Math.ceil(rxB) - 1; dx <= Math.ceil(rxB) + 5; dx++) {
        const w = rxB + (dy > 4 ? 4.5 : 0);
        const nx = dx / w, ny = dy / ryB, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        grid[y * S + x] = at(GN, cl(0.38 + nz * 0.44 - nx * 0.18 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y);
      }
    }
    // Soft puffing cream plush belly patch with stitched edge
    ell(bx + 11, by + 5, 17.5 + bellyPuff * 0.7, 22.0, (x, y, nx, ny, nz) => {
      const rr = Math.hypot(nx, ny);
      if (rr > 0.90 && ((Math.round(Math.atan2(ny, nx) * 8) & 1) === 0)) return GN[1];
      return at(CR, cl(0.46 + nz * 0.44 - nx * 0.18 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y);
    });

    // 5. Cute sitting plush legs & soft cream felt toes
    ell(68, 129, 15.5, 14.0, () => INK);
    ell(68, 129, 14.0, 12.6, (x, y, nx, ny, nz) => at(GN, cl(0.42 + nz * 0.42 - nx * 0.18 - ny * 0.26 + fuzz(x, y), 0, 0.999), x, y));
    ell(77, 134, 9.5, 8.8, () => INK);
    ell(77, 134, 8.0, 7.4, (x, y, nx, ny, nz) => at(GN, cl(0.48 + nz * 0.42 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y));
    for (const ty of [131, 136]) ell(83, ty, 2.2, 2.0, () => CR[4]);
    ell(106, 130, 11.5, 10.2, (x, y, nx, ny, nz) => at(GN, cl(0.32 + nz * 0.40 - ny * 0.22 + fuzz(x, y), 0, 0.999), x, y));
    for (const ty of [127, 132]) ell(115, ty, 2.2, 2.0, () => CR[3]);

    // 6. Near short stubby plush arm bobbing happily
    ell(86, 91 - armBob, 11.4, 9.8, () => INK);
    ell(86, 91 - armBob, 9.8, 8.4, (x, y, nx, ny, nz) => at(GN, cl(0.42 + nz * 0.46 - nx * 0.2 - ny * 0.26 + fuzz(x, y), 0, 0.999), x, y));

    // 7. Plump rounded dino head facing slightly right
    const hx = 88, hy = 53 + headBob;
    for (let dy = -25; dy <= 25; dy++) {
      for (let dx = -27; dx <= 34; dx++) {
        const rx = dx < 0 ? 27.0 : 33.5;
        const ry = dx > 18 ? 20.0 : 25.0;
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        const x = Math.round(hx + dx), y = Math.round(hy + dy);
        grid[y * S + x] = at(GN, cl(0.42 + nz * 0.46 - nx * 0.14 - ny * 0.30 + fuzz(x, y), 0, 0.999), x, y);
      }
    }
    // Stitched dark bead eye, catchlight, tiny nostril, blush cheek & gentle smile
    ell(hx + 11, hy - 4, 6.2, 6.2, () => INK);
    ell(hx + 9.2, hy - 6.0, 2.0, 2.0, () => CR[4]);
    ell(hx + 24, hy - 4, 2.0, 1.8, () => GN[0]);
    ell(hx + 6.5, hy + 5.5, 5.2, 3.2, () => PK[1]);
    for (let i = 0; i <= 7; i++) {
      const sx = Math.round(hx + 19 + i), sy = Math.round(hy + 8.5 + Math.sin((i / 7) * Math.PI) * 1.8);
      grid[sy * S + sx] = INK;
      grid[(sy + 1) * S + sx] = INK;
    }

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushdino_hi;
},
function(){
const plushwhale_hi = (() => {
  // クジラのぬいぐるみ 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.48);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function fuzz(x, y) { return (hash(x, y) - 0.5) * 0.08 + (hash(x >> 1, y >> 1) - 0.5) * 0.06; }

  const BL = R("#224c76", "#3d7cb0", "#68b0e0", "#9cd2f6", "#c8ebff", "#eaf8ff");
  const WH = R("#8e9eb4", "#becad8", "#e2e9f2", "#f4f7fb", "#ffffff");
  const PK = R("#d86e8e", "#fa9eb8");
  const INK = C("#1a2034");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = fn(x, y, nx, ny, Math.sqrt(1 - d));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.sin(u * TAU) * 6.5;
    const finFlap = Math.sin(u * TAU * 2) * 7.2;
    const tailFlap = Math.sin(u * TAU * 2 - 0.6) * 8.8;
    const cy = 84 + bobY;

    grid.fill(0);

    // 1. Forked soft plush tail fluke flapping on left
    const tBaseX = 42, tBaseY = cy + 2;
    for (let i = 0; i <= 22; i++) {
      const f = i / 22;
      const r1 = 8.4 - f * 3.0;
      ell(tBaseX - f * 20, tBaseY - 4 - f * 22 + tailFlap * 0.8, r1, r1 * 0.9, (x, y, nx, ny, nz) =>
        at(BL, cl(0.44 + nz * 0.42 - ny * 0.24 + fuzz(x, y), 0, 0.999), x, y));
      const r2 = 7.8 - f * 3.0;
      ell(tBaseX - f * 22, tBaseY + 4 + f * 16 + tailFlap * 0.8, r2, r2 * 0.88, (x, y, nx, ny, nz) =>
        at(BL, cl(0.32 + nz * 0.40 - ny * 0.22 + fuzz(x, y), 0, 0.999), x, y));
    }

    // 2. Far stubby pectoral flipper peeking below belly right
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      ell(115 + f * 14, cy + 22 + f * 8 - finFlap * 0.68, Math.max(4, 9.5 - f * 4.2), Math.max(3.5, 7.6 - f * 3.2), (x, y, nx, ny, nz) =>
        at(BL, cl(0.24 + nz * 0.36 - ny * 0.18 + fuzz(x, y), 0, 0.999), x, y));
    }

    // 3. Plump chubby pastel sky-blue whale plushie body (right-facing!)
    for (let dy = -36; dy <= 36; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const ry = dx < 0 ? 34.5 * Math.max(0.32, 1 - ((-dx) / 57.0) * 0.74) : 35.5;
        const rx = dx < 0 ? 51.0 : 47.5;
        const nx = dx / rx, ny = dy / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        const x = Math.round(91 + dx), y = Math.round(cy + dy);
        const bellyY = 13.5 - Math.max(0, dx * 0.14);
        if (dy >= bellyY && dx > -36) {
          // Creamy white plush corduroy-ribbed belly
          const rib = ((dy % 7 === 0) && dx > -14 && dx < 36) ? -0.22 : 0;
          const k = 0.44 + nz * 0.44 - ny * 0.24 + rib + fuzz(x, y);
          grid[y * S + x] = at(WH, cl(k, 0, 0.999), x, y);
        } else {
          // Pastel sky-blue soft fleece back
          let k = 0.40 + nz * 0.46 - nx * 0.10 - ny * 0.32 + fuzz(x, y);
          if (dy > bellyY - 4) k -= 0.12;
          grid[y * S + x] = at(BL, cl(k, 0, 0.999), x, y);
        }
      }
    }
    // Gentle forehead cloth highlight dot
    ell(105, cy - 24, 6.2, 3.2, () => WH[4]);

    // Sweet dark bead eye, blush cheek & gentle smile
    ell(116, cy - 2, 5.2, 5.2, () => INK);
    ell(114.4, cy - 3.6, 1.8, 1.8, () => WH[4]);
    ell(108, cy + 5.5, 5.2, 3.0, () => PK[1]);
    for (let i = 0; i <= 9; i++) {
      const sx = Math.round(122 + i), sy = Math.round(cy + 5.5 + Math.sin((i / 9) * Math.PI) * 2.0);
      grid[sy * S + sx] = INK;
      grid[(sy + 1) * S + sx] = INK;
    }

    // 4. Near cute pectoral flipper flapping softly up & down!
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      ell(91 - f * 20, cy + 16 + f * 6 + finFlap, Math.max(4.5, 10.6 - f * 3.8), Math.max(4.0, 9.0 - f * 3.2), () => INK);
    }
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      ell(91 - f * 20, cy + 16 + f * 6 + finFlap, Math.max(3.2, 8.8 - f * 3.6), Math.max(2.8, 7.2 - f * 3.0), (x, y, nx, ny, nz) =>
        at(BL, cl(0.46 + nz * 0.44 - ny * 0.28 + fuzz(x, y), 0, 0.999), x, y));
    }

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushwhale_hi;
},
function(){
const squishytoy_hi = (() => {
  // ぷにぷにスクイーズ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.44);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const DG = R("#5e3214", "#985826", "#ca8440", "#ebb264", "#fcdb96", "#fff2ca");
  const PK = R("#7a284e", "#b84672", "#e876a2", "#ffa8c8", "#ffd4e4", "#fff4f8");
  const SPR = [
    R("#981a2a", "#ee4652", "#ffaca8"),
    R("#b07c12", "#f6cb32", "#fff6a8"),
    R("#166846", "#38c084", "#aef6ce"),
    R("#16529c", "#42a4f8", "#b2e2ff"),
    R("#b0bcc8", "#eef4ff", "#ffffff")
  ];
  const sprinkles = [
    [-0.58, -0.35, 1, 0.3], [-0.25, -0.58, 2, -0.4], [0.18, -0.60, 3, 0.6],
    [0.52, -0.38, 0, -0.3], [0.64, -0.02, 1, 0.5], [0.48, 0.34, 4, -0.5],
    [0.14, 0.56, 0, 0.2], [-0.22, 0.55, 3, -0.3], [-0.54, 0.36, 2, 0.4],
    [-0.68, 0.04, 4, -0.4], [-0.42, -0.14, 0, 0.8], [0.38, -0.14, 2, -0.7],
    [0.02, -0.66, 4, 0.1], [-0.04, 0.60, 1, -0.2]
  ];
  const WH = C("#ffffff"), INK = C("#2a1628");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.20) sq = Math.sin((u / 0.20) * Math.PI * 0.5);
    else if (u < 0.38) sq = 1;
    else if (u < 0.88) sq = Math.pow(1 - (u - 0.38) / 0.50, 1.35);

    const rx = 55.5 + sq * 11.2;
    const ry = 40.0 - sq * 9.8;
    const hThick = 25.0 - sq * 10.5;
    const holeRx = 16.5 + sq * 3.0;
    const holeRy = 10.2 - sq * 2.2;
    const cx = 81.5, cyBase = 99.0 + sq * 7.8;
    const cyTop = cyBase - hThick;

    grid.fill(0);

    // 1. Spongy golden-brown donut lower cake cushion!
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBase + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const dx = x - cx;
        const dBot = (dx * dx) / (rx * rx) + ((y - cyBase) * (y - cyBase)) / (ry * ry);
        const dTop = (dx * dx) / (rx * rx) + ((y - cyTop) * (y - cyTop)) / (ry * ry);
        const insideMid = Math.abs(dx) <= rx && y >= cyTop && y <= cyBase;
        if (dBot > 1.0 && dTop > 1.0 && !insideMid) continue;
        const dHole = (dx * dx) / (holeRx * holeRx) + ((y - cyTop - 2) * (y - cyTop - 2)) / (holeRy * holeRy);
        if (dHole < 1.0) continue;

        const pore = (hash(x, y) - 0.5) * 0.08 + (hash(x >> 1, y >> 1) - 0.5) * 0.07;
        const sideRatio = (y - cyTop) / Math.max(1, hThick + ry * 0.55);
        // Classic pale fried bakery mid-band
        const friedBand = Math.exp(-Math.pow((y - (cyTop + hThick * 0.72)) / 5.5, 2)) * 0.28;
        let k = 0.52 - sideRatio * 0.36 + friedBand - (dx / rx) * 0.14 + pore;
        if (dBot > 0.80 && y > cyBase) k -= 0.22;
        grid[y * S + x] = at(DG, cl(k, 0, 0.999), x, y);
      }
    }

    // 2. Scalloped pastel pink frosting icing glaze across plump donut top!
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 9); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const dx = x - cx, dy = y - cyTop;
        const dNorm = (dx * dx) / ((rx - 1.2) * (rx - 1.2)) + (dy * dy) / ((ry - 0.8) * (ry - 0.8));
        const ang = Math.atan2(dy, dx);
        const drip = dy > -2 ? Math.sin(ang * 7) * 0.11 + 0.07 : 0;
        if (dNorm > 1.02 + drip) continue;
        const dHole = (dx * dx) / ((holeRx + 0.8) * (holeRx + 0.8)) + ((dy - 1.0) * (dy - 1.0)) / ((holeRy + 0.5) * (holeRy + 0.5));
        if (dHole < 1.0) continue;

        // Torus-like plump curved shading
        const rad = Math.sqrt(dNorm);
        const tubePos = (rad - 0.30) / 0.72;
        const dome = Math.sin(cl(tubePos, 0, 1) * Math.PI);
        const lit = 0.42 + dome * 0.30 - (dx / rx) * 0.16 - (dy / ry) * 0.24;
        let k = lit;
        if (dNorm > 0.86 + drip && dy > 0) k -= 0.26;
        if (dHole < 1.48 && dy < 1) k -= 0.24;
        grid[y * S + x] = at(PK, cl(k, 0, 0.999), x, y);
      }
    }

    // 3. Soft curved pillowy highlight glare arc across upper-left frosting
    for (let i = -9; i <= 9; i++) {
      const hx = Math.round(cx - 26 + i * 2.1);
      const hy = Math.round(cyTop - 22 + sq * 5.0 + i * i * 0.11);
      grid[hy * S + hx] = WH;
      grid[(hy + 1) * S + hx] = PK[5];
      if (Math.abs(i) < 6) grid[(hy + 2) * S + hx] = PK[4];
    }

    // 4. Colorful glossy candy sprinkles riding along the squishing top glaze!
    for (const [nx, ny, ci, rot] of sprinkles) {
      const ramp = SPR[ci];
      const sx = cx + nx * (rx - 4.0);
      const sy = cyTop + ny * (ry - 3.0);
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let k = -5; k <= 5; k++) {
        for (let w = -1.6; w <= 1.6; w += 0.8) {
          const px0 = Math.round(sx + k * ca * 0.9 - w * sa);
          const py0 = Math.round(sy + k * sa * 0.9 + w * ca);
          if (px0 < 3 || py0 < 3 || px0 >= S - 3 || py0 >= S - 3) continue;
          const col = w < -0.5 ? ramp[2] : w > 0.6 ? ramp[0] : ramp[1];
          grid[py0 * S + px0] = col;
        }
      }
    }

    // Outer chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return squishytoy_hi;
},
function(){
const toykitchen_hi = (() => {
  // おままごとキッチン 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 4.5 * vn(x * fx, y * fx * 0.35)); }

  const PK = R("#822c52", "#be4e7c", "#ea7ca8", "#ffb4ce", "#ffdfe9", "#fff4f8");
  const WD = R("#482814", "#744424", "#a86a3a", "#d2965c", "#eec084", "#fce0aa");
  const RD = R("#520c1c", "#8e162a", "#ce2438", "#f24c50", "#ff8c86", "#ffc8c4");
  const YL = R("#7c4a0c", "#c08218", "#f2be2c", "#ffe672", "#fffbd4");
  const MT = R("#1e2234", "#3c4460", "#687498", "#a4b2ce", "#dce4f4", "#ffffff");
  const INK = C("#221626");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(buf, x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= S - 2) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) buf[y * S + x] = c;
      }
    }
  }
  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        buf[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }

  // --- Static Stove Body & Mini Red Pot ---
  // Cute wooden legs underneath cabinet
  rect(base, 36, 134, 48, 145, (x, y) => at(WD, cl(0.68 - (x - 36) * 0.045 - (y - 134) * 0.02, 0, 0.999), x, y));
  rect(base, 115, 134, 127, 145, (x, y) => at(WD, cl(0.62 - (x - 115) * 0.045 - (y - 134) * 0.02, 0, 0.999), x, y));

  // Main wooden-trimmed pastel pink toy stove cabinet
  rect(base, 30, 66, 133, 135, (x, y) => {
    if (x < 41) return at(WD, cl(0.70 - (x - 30) * 0.03 + (grain(y, x, 0.85, 0.05) - 0.5) * 0.16, 0, 0.999), x, y);
    if (x > 122) return at(WD, cl(0.56 - (x - 122) * 0.03 + (grain(y, x, 0.85, 0.05) - 0.5) * 0.16, 0, 0.999), x, y);
    const v = (y - 66) / 69;
    return at(PK, cl(0.76 - v * 0.34, 0, 0.999), x, y);
  });

  // Lower oven door recessed bevel, turned wood handle & viewing glass
  rect(base, 46, 97, 117, 128, (x, y) => {
    if (x === 46 || y === 97) return PK[0];
    if (x === 117 || y === 128) return PK[4];
    if (x === 47 || y === 98) return PK[5];
    return at(PK, cl(0.66 - (y - 97) * 0.012, 0, 0.999), x, y);
  });
  // Turned wood oven handle bar
  rect(base, 59, 101, 104, 105, (x, y) => at(WD, cl(0.88 - (y - 101) * 0.18, 0, 0.999), x, y));
  // Smoked acrylic viewing glass with crisp diagonal specular sheen
  rect(base, 59, 109, 104, 123, (x, y) => {
    if (x === 59 || y === 109 || x === 104 || y === 123) return MT[0];
    const u = (x - 59) / 45, v = (y - 109) / 14;
    let k = 0.24 + (1 - v) * 0.16;
    if (Math.abs(u * 0.85 + v * 0.35 - 0.24) < 0.09) k = 0.92;
    else if (Math.abs(u * 0.85 + v * 0.35 - 0.40) < 0.04) k = 0.70;
    return at(MT, cl(k, 0, 0.999), x, y);
  });

  // Control strip recessed panel
  rect(base, 43, 74, 120, 93, (x, y) => {
    if (y === 74) return PK[0];
    if (y === 75) return PK[5];
    return at(PK, cl(0.76 - (y - 74) * 0.018, 0, 0.999), x, y);
  });
  // Secondary small static silver dial on left
  ell(base, 62, 84, 7.6, 7.6, MT[0]);
  ell(base, 62, 84, 6.2, 6.2, (x, y, nx, ny, nz) => at(MT, cl(0.45 + nz * 0.44 - nx * 0.2 - ny * 0.2, 0, 0.999), x, y));
  rect(base, 61, 79, 63, 84, MT[1]);

  // Splashback lip behind stove top
  rect(base, 31, 46, 132, 58, (x, y) => {
    if (x < 41) return at(WD, cl(0.68 - (x - 31) * 0.03, 0, 0.999), x, y);
    if (x > 122) return at(WD, cl(0.56 - (x - 122) * 0.03, 0, 0.999), x, y);
    return at(PK, cl(0.76 - (y - 46) * 0.025, 0, 0.999), x, y);
  });
  // Thick natural oak grain countertop overhang
  rect(base, 24, 57, 139, 68, (x, y) => {
    const v = (y - 57) / 11;
    let k = 0.86 - v * 0.56 + (grain(x, y, 0.9, 0.04) - 0.5) * 0.18;
    if (y === 57) k = 0.95;
    if (y === 68) k = 0.18;
    return at(WD, cl(k, 0, 0.999), x, y);
  });
  // Cast-iron stove burner plate
  rect(base, 51, 57, 112, 61, (x, y) => at(MT, y < 59 ? 0.24 : 0.08, x, y));

  // Glossy crimson mini toy pot with twin metal side handles
  rect(base, 48, 40, 58, 48, (x, y) => {
    if (y >= 42 && y <= 46 && x >= 51 && x <= 55) return 0;
    return at(MT, cl(0.76 - (y - 40) * 0.09, 0, 0.999), x, y);
  });
  rect(base, 105, 40, 115, 48, (x, y) => {
    if (y >= 42 && y <= 46 && x >= 108 && x <= 112) return 0;
    return at(MT, cl(0.70 - (y - 40) * 0.09, 0, 0.999), x, y);
  });
  rect(base, 55, 36, 108, 57, (x, y) => {
    const u = (x - 55) / 53;
    let k = 0.82 - Math.abs(u - 0.30) * 1.15 - (y > 53 ? 0.20 : 0);
    if (u > 0.14 && u < 0.24 && y > 38 && y < 53) k = 0.96;
    return at(RD, cl(k, 0, 0.999), x, y);
  });
  // Brushed pot rim collar
  rect(base, 54, 35, 109, 37, (x, y) => at(MT, cl(0.84 - (y - 35) * 0.25, 0, 0.999), x, y));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const step = Math.floor(u * 4);
    const dialAng = step * (Math.PI * 0.5) - Math.PI * 0.35;
    let lidHop = 0, lidTilt = 0;
    if (u >= 0.15 && u < 0.65) {
      const k = (u - 0.15) / 0.50;
      const amp = Math.sin(k * Math.PI);
      lidHop = Math.abs(Math.sin(k * Math.PI * 6)) * 6.5 * amp;
      lidTilt = Math.sin(k * Math.PI * 6) * 0.14 * amp;
    }

    work.set(base);

    // 1. Chunky yellow rotary stove dial clicking in crisp steps!
    const dxC = 98, dyC = 84;
    ell(work, dxC, dyC, 10.2, 10.2, MT[0]);
    ell(work, dxC, dyC, 8.6, 8.6, (x, y, nx, ny, nz) => at(YL, cl(0.46 + nz * 0.44 - nx * 0.2 - ny * 0.22, 0, 0.999), x, y));
    for (let i = -7; i <= 7; i++) {
      for (let w = -1.5; w <= 1.5; w += 1) {
        const kx = Math.round(dxC + Math.cos(dialAng) * i - Math.sin(dialAng) * w);
        const ky = Math.round(dyC + Math.sin(dialAng) * i + Math.cos(dialAng) * w);
        work[ky * S + kx] = i > 3 ? RD[2] : YL[0];
      }
    }

    // 2. Rattling domed red pot lid + yellow wooden knob!
    const lCx = 81.5, lCy = 34 - lidHop;
    const clw = Math.cos(lidTilt), slw = Math.sin(lidTilt);
    function lput(lx, ly, c) {
      const x = Math.round(lCx + lx * clw - ly * slw);
      const y = Math.round(lCy + lx * slw + ly * clw);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) work[y * S + x] = c;
    }
    for (let lx = -27; lx <= 27; lx++) {
      lput(lx, 0, MT[4]);
      lput(lx, 1, MT[3]);
      lput(lx, 2, MT[1]);
      const domeH = Math.sqrt(Math.max(0, 1 - (lx * lx) / 729)) * 10.5;
      for (let ly = -Math.ceil(domeH); ly < 0; ly++) {
        const u2 = (lx + 27) / 54;
        let k = 0.84 - Math.abs(u2 - 0.30) * 1.1;
        if (lx > -16 && lx < -7 && ly < -2) k = 0.98;
        lput(lx, ly, at(RD, cl(k, 0, 0.999), Math.round(lCx + lx), Math.round(lCy + ly)));
      }
    }
    // Yellow wooden dome lid knob
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d * d) / 29.2));
        lput(dx, -13 + dy, at(YL, cl(0.42 + nz * 0.48 - dx * 0.04 - dy * 0.05, 0, 0.999), Math.round(lCx + dx), Math.round(lCy - 13 + dy)));
      }
    }
    // Tiny steam puffs escaping when lid hops!
    if (lidHop > 2.2) {
      ell(work, 53, 27 - lidHop * 0.4, 3.2, 2.6, MT[5]);
      ell(work, 110, 26 - lidHop * 0.4, 3.2, 2.6, MT[5]);
    }

    // Outer chromatic outline
    out.set(work);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - S] || work[i + S]) out[i] = INK;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toykitchen_hi;
}
]);
