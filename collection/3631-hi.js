window.pixelBatch("3631-hi",[
function(){
const magneticdrawing_hi = (() => {
  // お絵かき磁気ボード 12fps・48コマ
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

  const RD = R("#520c1c", "#8e182a", "#d0283a", "#f25056", "#ff9692", "#ffd6d2");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const WH = R("#8e9ab6", "#c0cae0", "#e2e8f6", "#f4f7fc", "#ffffff");
  const YL = R("#88580e", "#cc8e1c", "#f8c834", "#ffea82");
  const INK = C("#221426");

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
        if (c !== undefined) buf[y * S + x] = c;
      }
    }
  }
  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        buf[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }

  // --- Static Red Carry Handle, Molded Frame & Honeycomb Sketch Board ---
  // Carry handle arch on top
  for (let y = 23; y <= 44; y++) {
    for (let x = 52; x <= 111; x++) {
      const qx = cl(x, 60, 103), qy = cl(y, 31, 44);
      if (Math.hypot(x - qx, y - qy) > 8.2) continue;
      if (x >= 63 && x <= 100 && y >= 32) continue; // open grip cutout!
      const v = (y - 23) / 21;
      let k = 0.86 - v * 0.45;
      if (y <= 26) k = 0.94;
      if (y >= 30 && y <= 32 && x >= 63 && x <= 100) k = 0.16;
      base[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
    }
  }

  // Main rounded chunky red ABS drawing board frame
  for (let y = 40; y <= 137; y++) {
    for (let x = 19; x <= 144; x++) {
      const qx = cl(x, 29, 134), qy = cl(y, 50, 127);
      const d = Math.hypot(x - qx, y - qy);
      if (d > 10.2) continue;
      const dEdge = Math.min(x - 19, 144 - x, y - 40, 137 - y, 10.2 - d);
      let k = 0.60 - (y - 40) * 0.003 - (x - 19) * 0.001;
      if (dEdge < 4.5) {
        if (y < 48 || x < 28) k += 0.28 * (1 - dEdge / 4.5);
        else k -= 0.26 * (1 - dEdge / 4.5);
      }
      base[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
    }
  }
  // Glossy specular top-left streak on red frame
  rect(base, 31, 42, 62, 44, (x, y) => y === 43 ? WH[4] : RD[5]);

  // Decorative yellow molded corner button dots
  for (const [dx, dy] of [[31, 52], [132, 52]]) {
    ell(base, dx, dy, 5.2, 5.2, RD[0]);
    ell(base, dx, dy, 4.0, 4.0, (x, y, nx, ny, nz) => at(YL, cl(0.45 + nz * 0.45 - nx * 0.2 - ny * 0.22, 0, 0.999), x, y));
    base[(dy - 1) * S + (dx - 1)] = WH[4];
  }

  // Pearl-white recessed magnetic drawing screen with fine honeycomb cell texture
  rect(base, 32, 58, 131, 111, (x, y) => {
    if (x === 32 || y === 58) return RD[0];
    if (x === 131 || y === 111) return RD[4];
    if (y < 62 || x < 36) return WH[2];
    const hx = ((x + ((y >> 2) & 1) * 4) % 8 === 0) && (y % 4 === 0);
    return hx ? WH[1] : WH[3];
  });

  // Recessed bottom eraser slider groove track
  rect(base, 33, 118, 130, 128, (x, y) => {
    if (x === 33 || y === 118 || x === 130 || y === 128) return INK;
    if (y < 121) return RD[0];
    return WH[0];
  });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sliderX, eraseMode;
    if (u < 0.50) {
      sliderX = 39 + (u / 0.50) * 85;
      eraseMode = true;
    } else {
      sliderX = 124 - ((u - 0.50) / 0.50) * 85;
      eraseMode = false;
    }

    work.set(base);

    // 1. Blue wavy magnetic doodle line erasing & reappearing with slider!
    for (let x = 40; x <= 122; x++) {
      const visible = eraseMode ? x > sliderX + 4 : x >= sliderX - 2;
      if (!visible) continue;
      const wy = 85 + Math.sin((x - 40) * 0.145) * 12.0;
      for (let dy = -3; dy <= 3; dy++) {
        const y = Math.round(wy + dy);
        if (y >= 62 && y <= 107) {
          work[y * S + x] = at(BL, cl(0.76 - (dy + 3) * 0.11, 0, 0.999), x, y);
        }
      }
    }
    // Cute tiny magnetic star doodle on upper right corner when visible
    if ((eraseMode && sliderX < 106) || (!eraseMode && sliderX < 114)) {
      const sx = 115, sy = 71;
      rect(work, sx - 1, sy - 4, sx + 1, sy + 4, BL[2]);
      rect(work, sx - 4, sy - 1, sx + 4, sy + 1, BL[2]);
      rect(work, sx, sy, sx, sy, BL[3]);
    }

    // 2. Chunky blue ribbed sliding eraser knob gliding along the groove!
    const kx = Math.round(sliderX);
    rect(work, kx - 8, 114, kx + 8, 132, INK);
    rect(work, kx - 6, 116, kx + 6, 130, (x, y) => {
      const v = (y - 116) / 14;
      let k = 0.88 - v * 0.58;
      if (Math.abs(x - kx) === 2 && y > 119 && y < 127) k -= 0.24;
      if (y === 117) k = 0.94;
      return at(BL, cl(k, 0, 0.999), x, y);
    });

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
return magneticdrawing_hi;
},
function(){
const claytub_hi = (() => {
  // カラフル粘土セット 12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const RD = R("#520c1c", "#8e182a", "#ce2638", "#f25258", "#ff9a96", "#ffe0dc");
  const YL = R("#7a4a0c", "#c08016", "#f4be2c", "#ffe66c", "#fffbd0");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const GN = R("#0e4422", "#187640", "#2ebe62", "#6ee48c", "#c0fad0");
  const LB = R("#8e9ab6", "#c4cee4", "#e8eef8", "#ffffff");
  const INK = C("#201628");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function starTest(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sector = TAU / 5;
    const sect = ((a % sector) + sector) % sector;
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
  }

  function drawTub(cx, botY, rTop, rBot, h, ramp, lidLift, lidTilt, doughRise) {
    // 1. Tapered glossy plastic tub body with white wrap label band
    for (let i = 0; i <= h; i++) {
      const f = i / h;
      const rx = rTop - f * (rTop - rBot);
      const y = botY - h + i;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * 8.0;
        const yy = Math.round(y + yOff);
        const x = Math.round(cx + dx);
        if (x < 3 || yy < 3 || x >= S - 3 || yy >= S - 3) continue;
        const u2 = (dx + rx) / (rx * 2);
        let k = 0.80 - Math.abs(u2 - 0.30) * 1.15 - (i > h - 4 ? 0.20 : 0);
        if (i >= 14 && i <= h - 13 && Math.abs(dx) < rx * 0.62) {
          grid[yy * S + x] = at(LB, cl(0.88 - Math.abs(u2 - 0.32) * 0.90, 0, 0.999), x, yy);
        } else {
          grid[yy * S + x] = at(ramp, cl(k, 0, 0.999), x, yy);
        }
      }
    }
    // 2. Interior rim opening + soft rising modeling clay mound!
    const topY = botY - h;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -Math.ceil(rTop); dx <= Math.ceil(rTop); dx++) {
        if ((dx * dx) / (rTop * rTop) + (dy * dy) / 76 <= 1.0) {
          const x = Math.round(cx + dx), y = Math.round(topY + dy);
          grid[y * S + x] = ramp[0];
        }
      }
    }
    if (doughRise > 0.5) {
      const riseH = 7 + doughRise;
      for (let dy = -Math.ceil(riseH); dy <= 4; dy++) {
        const w = rTop * 0.80 * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((riseH + 2) * (riseH + 2))));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const x = Math.round(cx + dx), y = Math.round(topY - 2 + dy);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const nx = dx / Math.max(1, w), ny = dy / riseH;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny * 0.5));
          let k = 0.42 + nz * 0.48 - nx * 0.22 - ny * 0.24;
          if (nx > -0.45 && nx < -0.15 && ny > -0.68 && ny < -0.25) k = 0.96;
          grid[y * S + x] = at(ramp, cl(k, 0, 0.999), x, y);
        }
      }
    }
    // 3. Snap-on ribbed plastic lid (seated or floating & tilted!)
    const lCx = cx + lidTilt * 22;
    const lCy = topY - 4 - lidLift;
    const clw = Math.cos(lidTilt), slw = Math.sin(lidTilt);
    const lRx = rTop + 3.2;
    for (let ly = -10; ly <= 10; ly++) {
      for (let lx = -Math.ceil(lRx); lx <= Math.ceil(lRx); lx++) {
        const d = (lx * lx) / (lRx * lRx) + (ly * ly) / 86;
        if (d > 1.0) continue;
        const x = Math.round(lCx + lx * clw - ly * slw);
        const y = Math.round(lCy + lx * slw + ly * clw);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = lx / lRx, ny = ly / 9.2;
        let k = d > 0.72 ? 0.62 - nx * 0.30 - ny * 0.28 : 0.74 - ny * 0.16 - nx * 0.10;
        if (d > 0.80 && nx < -0.2 && ny < -0.2) k = 0.96;
        // Side thickness rim below lid
        if (y + 4 < S - 3) grid[(y + 4) * S + x] = at(ramp, cl(0.28 - nx * 0.18, 0, 0.999), x, y + 4);
        if (y + 2 < S - 3) grid[(y + 2) * S + x] = at(ramp, cl(0.42 - nx * 0.20, 0, 0.999), x, y + 2);
        grid[y * S + x] = at(ramp, cl(k, 0, 0.999), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wave = Math.sin(u * TAU - Math.PI * 0.5) * 0.5 + 0.5;
    const open = Math.pow(wave, 0.85);
    const lidLift = open * 29;
    const lidTilt = open * 0.16;
    const doughRise = open * 20;

    grid.fill(0);

    // Back left RED tub & back right BLUE tub
    drawTub(42, 108, 23.0, 19.2, 49, RD, 0, 0, 0);
    drawTub(121, 108, 23.0, 19.2, 49, BL, 0, 0, 0);

    // Front center YELLOW tub with floating lid & rising soft yellow dough mound!
    drawTub(81.5, 118, 27.0, 22.5, 53, YL, lidLift, lidTilt, doughRise);

    // Cute green hollow 5-point star cookie cutter resting in front right
    const sx = 117, sy = 128;
    for (let yOff = 5; yOff >= 0; yOff--) {
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -20; dx <= 20; dx++) {
          if (starTest(dx, dy * 1.6, 18.8, 8.4) && !starTest(dx, dy * 1.6, 11.4, 4.8)) {
            const x = sx + dx, y = sy + dy + yOff;
            if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
              grid[y * S + x] = yOff === 0 ? at(GN, cl(0.76 - dy * 0.04 - dx * 0.015, 0, 0.999), x, y) : at(GN, cl(0.32 - yOff * 0.04, 0, 0.999), x, y);
            }
          }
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
return claytub_hi;
},
function(){
const balloonanimal_hi = (() => {
  // バルーンアート犬 12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.38);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const PK = R("#5e1438", "#9a2658", "#d44682", "#f478ae", "#ffb6d4", "#ffe4ef", "#ffffff");
  const WH = C("#ffffff"), INK = C("#2a122a");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function sausage(x0, y0, x1, y1, r, sheenOff, dim) {
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    // Crisp dark latex twist crease contour first!
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy);
        const d = Math.hypot(qx, qy);
        if (d <= r + 1.5) grid[y * S + x] = INK;
      }
    }
    // Glossy tubular balloon body with pinched ends & specular highlight streak
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const qx = x - (x0 + t * dx), qy = y - (y0 + t * dy);
        const d = Math.hypot(qx, qy);
        if (d > r) continue;
        const nr = d / r;
        const nz = Math.sqrt(Math.max(0, 1 - nr * nr));
        const lit = (-qx * 0.50 - qy * 0.78) / r;
        let k = (dim ? 0.30 : 0.42) + nz * 0.42 + lit * 0.30;
        if (t < 0.14) k -= (0.14 - t) * 1.4;
        if (t > 0.86) k -= (t - 0.86) * 1.4;
        // Gliding sharp white latex specular glare band!
        const ds = Math.abs(t - sheenOff);
        if (ds < 0.14 && lit > 0.38 && nr < 0.72) k = 0.98;
        else if (ds < 0.24 && lit > 0.28 && nr < 0.78) k += 0.22;
        grid[y * S + x] = at(PK, cl(k, 0, 0.999), x, y);
      }
    }
  }
  function puff(cx, cy, r) {
    for (let dy = -Math.ceil(r) - 2; dy <= Math.ceil(r) + 2; dy++) {
      for (let dx = -Math.ceil(r) - 2; dx <= Math.ceil(r) + 2; dx++) {
        const d = Math.hypot(dx, dy);
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (d <= r + 1.5) grid[y * S + x] = INK;
      }
    }
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
        let k = 0.38 + nz * 0.48 - nx * 0.25 - ny * 0.30;
        if (Math.hypot(nx + 0.36, ny + 0.36) < 0.26) k = 0.98;
        grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = at(PK, cl(k, 0, 0.999), Math.round(cx + dx), Math.round(cy + dy));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wobble = Math.sin(u * TAU) * 5.0;
    const tailBob = Math.sin(u * TAU * 2) * 5.2;
    const sheenF = (Math.sin(u * TAU) * 0.5 + 0.5) * 0.68 + 0.16;

    grid.fill(0);

    // 1. Far hind & front legs
    sausage(42, 98, 33, 129, 9.2, 0.25, true);
    sausage(100, 98, 109, 129, 9.2, 0.25, true);

    // 2. Cute bouncy upright tail & pom-pom balloon tip!
    sausage(37, 79, 28, 62 + tailBob * 0.4, 7.0, 0.3, false);
    puff(26, 52 + tailBob, 9.2);

    // 3. Plump glossy pink balloon torso with gliding latex highlight!
    sausage(42, 86, 94, 86, 13.5, sheenF, false);

    // 4. Near hind & front legs
    sausage(49, 95, 47, 134, 9.4, 0.25, false);
    sausage(94, 95, 96, 134, 9.4, 0.25, false);

    // 5. Upright neck balloon segment
    sausage(96, 84, 100, 54, 11.2, 0.35, false);

    // 6. Right-facing snout balloon + cute tied balloon knot tip!
    sausage(103, 54, 132, 54, 11.2, 0.40, false);
    // Pinched latex knot nozzle
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = 0; dx <= 5; dx++) {
        const w = 1.6 + dx * 0.65;
        if (Math.abs(dy) <= w) {
          grid[Math.round(54 + dy) * S + Math.round(142 + dx)] = at(PK, cl(0.62 - dy * 0.08 - dx * 0.04, 0, 0.999), 142 + dx, Math.round(54 + dy));
        }
      }
    }

    // 7. Far & near wobbling drooping balloon ears!
    sausage(105, 48, 103 + wobble * 0.5, 23, 9.2, 0.25, true);
    sausage(92, 46, 83 + wobble, 23, 11.2, 0.25, false);

    // Extra crisp glossy highlight streak gliding across torso
    const shX = Math.round(46 + sheenF * 42);
    for (let i = -3; i <= 3; i++) {
      grid[(76 + (Math.abs(i) > 2 ? 1 : 0)) * S + (shX + i)] = WH;
      grid[(77 + (Math.abs(i) > 2 ? 1 : 0)) * S + (shX + i)] = WH;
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
return balloonanimal_hi;
},
function(){
const toyparachute_hi = (() => {
  // ミニパラシュート人形 12fps・48コマ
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

  const RD = R("#520c1c", "#8e182a", "#ce283a", "#f45c5e", "#ffaba6");
  const WH = R("#8894b0", "#b8c4dc", "#dce4f4", "#f4f7fc", "#ffffff");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const SK = R("#a86e4c", "#d69870", "#f4c49c", "#ffe6ca");
  const INK = C("#1c162a");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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
    const swing = Math.sin(u * TAU) * 0.14;
    const puff = Math.sin(u * TAU * 2) * 4.0;
    const pivX = 81.5, pivY = 36;
    const ct = Math.cos(swing), st = Math.sin(swing);
    const pt = (lx, ly) => [pivX + lx * ct - ly * st, pivY + lx * st + ly * ct];

    grid.fill(0);

    // 1. Suspension cords from canopy scalloped edge to swinging figure's hands
    const cW = 49 + puff;
    const cRimY = 36 - puff * 0.35;
    const figHandsL = pt(-11, 69);
    const figHandsR = pt(11, 69);
    const anchors = [-cW, -cW * 0.56, -cW * 0.16, cW * 0.16, cW * 0.56, cW];
    for (let i = 0; i < anchors.length; i++) {
      const top = pt(anchors[i], cRimY);
      const bot = i < 3 ? figHandsL : figHandsR;
      line(top[0], top[1], bot[0], bot[1], WH[2]);
    }

    // 2. Scalloped red & white striped fabric parachute canopy!
    const topLim = -20;
    for (let ly = topLim; ly <= Math.round(cRimY + 5); ly++) {
      for (let lx = -Math.ceil(cW + 2); lx <= Math.ceil(cW + 2); lx++) {
        const ny = (ly - cRimY) / (cRimY + 18);
        if (ny > 0) continue;
        const nx = lx / cW;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const scallop = Math.abs(Math.sin(nx * Math.PI * 2.5)) * 4.5;
        if (ly > cRimY - scallop) continue;
        // 5 curved fabric gore stripes + seam shading
        const gx = (nx / Math.max(0.28, Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.55))) + 1) * 2.5;
        const stripe = Math.floor(gx);
        const sEdge = Math.abs(gx - Math.round(gx)) < 0.055;
        const isRed = (stripe & 1) === 0;
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        let k = 0.36 + nz * 0.44 - nx * 0.24 - ny * 0.26;
        if (sEdge) k -= 0.18;
        if (ly > cRimY - scallop - 3) k -= 0.16;
        const [x, y] = pt(lx, ly);
        const ix = Math.round(x), iy = Math.round(y);
        if (ix >= 3 && iy >= 3 && ix < S - 3 && iy < S - 3) {
          grid[iy * S + ix] = at(isRed ? RD : WH, cl(k, 0, 0.999), ix, iy);
        }
      }
    }

    // 3. Cute miniature blue plastic toy parachutist swinging underneath!
    function figDisc(lx, ly, r, ramp, cOverride) {
      const [cx, cy] = pt(lx, ly);
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          if (cOverride !== undefined) grid[y * S + x] = cOverride;
          else {
            const nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
            grid[y * S + x] = at(ramp, cl(0.42 + nz * 0.44 - (dx / r) * 0.2 - (dy / r) * 0.24, 0, 0.999), x, y);
          }
        }
      }
    }
    function figLimb(lx0, ly0, lx1, ly1, r, ramp) {
      const [x0, y0] = pt(lx0, ly0), [x1, y1] = pt(lx1, ly1);
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
            grid[y * S + x] = at(ramp, cl(0.56 - (dx / r) * 0.28 - (dy / r) * 0.22, 0, 0.999), x, y);
          }
        }
      }
    }

    // Arms reaching up to cords
    figLimb(-7, 81, -11, 69, 3.4, BL);
    figLimb(7, 81, 11, 69, 3.4, BL);
    // Kicking legs & dark boots
    figLimb(-5, 92, -6.5, 104, 3.8, BL);
    figLimb(5, 92, 6.5, 104, 3.8, BL);
    figDisc(-6.5, 107, 4.4, BL, BL[0]);
    figDisc(6.5, 107, 4.4, BL, BL[0]);

    // Torso jumpsuit with crisp white X harness
    for (let ly = 79; ly <= 95; ly++) {
      for (let lx = -9; lx <= 9; lx++) {
        const [x, y] = pt(lx, ly);
        const ix = Math.round(x), iy = Math.round(y);
        const onStrap = Math.abs(Math.abs(lx) - Math.abs(ly - 87) * 0.9) < 1.3;
        grid[iy * S + ix] = onStrap ? WH[4] : at(BL, cl(0.68 - lx * 0.032 - (ly - 79) * 0.015, 0, 0.999), ix, iy);
      }
    }

    // Round painted head, eyes & blue flight helmet dome!
    figDisc(0, 71, 8.8, SK, INK);
    figDisc(0, 71, 7.2, SK);
    figDisc(-2.6, 72.5, 1.4, SK, INK);
    figDisc(2.6, 72.5, 1.4, SK, INK);
    for (let ly = 61; ly <= 68; ly++) {
      for (let lx = -8.5; lx <= 8.5; lx++) {
        if ((lx * lx) / 72 + ((ly - 68) * (ly - 68)) / 50 <= 1.0) {
          const [x, y] = pt(lx, ly);
          grid[Math.round(y) * S + Math.round(x)] = at(BL, cl(0.76 - lx * 0.04 - (ly - 61) * 0.03, 0, 0.999), Math.round(x), Math.round(y));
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
return toyparachute_hi;
},
function(){
const zoetrope_hi = (() => {
  // 回転のぞき絵玩具 12fps・36コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const BK = R("#141422", "#26283c", "#424662", "#6c7296", "#a8b2d0", "#eef2ff");
  const GD = R("#643c0c", "#a46818", "#dc9e28", "#f8d04a", "#fff29c", "#ffffe0");
  const CR = R("#a49474", "#d6c49e", "#f4e6c6", "#fff8e6");
  const BR = R("#482214", "#7c3c22", "#b05c34");
  const INK = C("#161224");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * TAU;
    const cx = 81.5, rx = 56.0, ry = 17.5;
    const yTop = 42, yBot = 98;

    grid.fill(0);

    // 1. Ornate turned gold pedestal stand & circular stepped base
    for (let dx = -38; dx <= 38; dx++) {
      const yB = 131 + Math.sqrt(Math.max(0, 1 - (dx * dx) / 1444)) * 11.5;
      for (let y = 128; y <= Math.round(yB + 5); y++) {
        const u2 = (dx + 38) / 76;
        const x = Math.round(cx + dx);
        grid[y * S + x] = at(GD, cl(0.84 - Math.abs(u2 - 0.30) * 1.15 - (y > yB ? 0.28 : 0), 0, 0.999), x, y);
      }
    }
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        if ((dx * dx) / 1444 + (dy * dy) / 144 <= 1.0) {
          const x = Math.round(cx + dx), y = Math.round(128 + dy);
          grid[y * S + x] = at(GD, cl(0.76 - dy * 0.025 - dx * 0.008, 0, 0.999), x, y);
        }
      }
    }
    // Turned decorative brass stem column
    for (let y = 100; y <= 127; y++) {
      const w = y > 119 ? 13 : (Math.abs(y - 112) < 4 ? 11.5 : 7.0);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const u2 = (dx + w) / (w * 2);
        const x = Math.round(cx + dx);
        grid[y * S + x] = at(GD, cl(0.88 - Math.abs(u2 - 0.32) * 1.25, 0, 0.999), x, y);
      }
    }

    // 2. Warm cream interior paper strip visible across open back drum wall!
    for (let y = yTop - 6; y <= yTop + 22; y++) {
      for (let dx = -Math.floor(rx - 2); dx <= Math.floor(rx - 2); dx++) {
        const dTop = (dx * dx) / ((rx - 2) * (rx - 2)) + ((y - yTop) * (y - yTop)) / ((ry - 2) * (ry - 2));
        if (dTop > 1.0 && y < yTop) continue;
        if (dTop <= 1.0 && y <= yTop + ry) {
          const x = Math.round(cx + dx);
          const nx = dx / rx;
          let c = at(CR, cl(0.68 + nx * 0.18 + (y < yTop ? 0.12 : -0.14), 0, 0.999), x, y);
          // Tiny galloping pony silhouettes cycling across the inner wall!
          const a = Math.acos(cl(nx, -1, 1));
          const seg = (((a - spin + TAU * 4) / (TAU / 8)) % 1 + 1) % 1;
          const legPhase = Math.floor(u * 8) % 2;
          if (y >= yTop - 4 && y <= yTop + 10 && seg > 0.28 && seg < 0.72) {
            const pY = y - (yTop + 2);
            if (pY >= -2 && pY <= 2 && seg > 0.36 && seg < 0.64) c = BR[1];
            else if (pY >= -5 && pY <= -2 && seg > 0.50 && seg < 0.66) c = BR[2];
            else if (pY >= 2 && pY <= 5 + legPhase && (seg < 0.44 || seg > 0.58)) c = BR[0];
          }
          grid[y * S + x] = c;
        }
      }
    }

    // 3. Outer rotating glossy black drum cylinder with gold bands & vertical viewing slits!
    for (let dx = -Math.floor(rx); dx <= Math.floor(rx); dx++) {
      const nx = dx / rx;
      const depth = Math.sqrt(Math.max(0, 1 - nx * nx));
      const yRimT = yTop + depth * ry;
      const yRimB = yBot + depth * ry;
      const theta = Math.asin(cl(nx, -1, 1)) + spin;
      const slitCycle = ((theta / (TAU / 10)) % 1 + 1) % 1;
      const inSlit = slitCycle < 0.24;
      const x = Math.round(cx + dx);

      for (let y = Math.round(yRimT); y <= Math.round(yRimB); y++) {
        let c;
        const onTopGold = y <= yRimT + 6.5;
        const onBotGold = y >= yRimB - 7.5;
        const onMidGold = y >= yRimT + 25 && y <= yRimT + 28;
        if (onTopGold || onBotGold || onMidGold) {
          let gk = 0.78 - Math.abs(nx + 0.32) * 0.92;
          if ((onTopGold && y > yRimT + 5) || (onBotGold && y < yRimB - 6)) gk -= 0.26;
          c = at(GD, cl(gk, 0, 0.999), x, y);
        } else if (inSlit && y >= yRimT + 9 && y <= yRimT + 23) {
          // Cream inner paper strip & bobbing leaping pony inside slit!
          const pY = yRimT + 16 + Math.sin(u * TAU * 4 + theta * 2) * 3.0;
          c = (Math.abs(y - pY) < 2.8 && slitCycle > 0.05 && slitCycle < 0.19) ? BR[1] : CR[3];
        } else {
          // Glossy lacquered black cylinder with crisp vertical specular highlight band
          let bk = 0.28 + (1 - Math.abs(nx)) * 0.14 - nx * 0.22;
          if (nx > -0.44 && nx < -0.32) bk = 0.90;
          else if (nx > -0.50 && nx < -0.26) bk = 0.56;
          c = at(BK, cl(bk, 0, 0.999), x, y);
        }
        grid[y * S + x] = c;
      }
    }

    // 4. Far half of top golden rim ellipse
    for (let i = 0; i < 160; i++) {
      const a = Math.PI + (i / 159) * Math.PI;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(yTop + Math.sin(a) * ry);
      const gc = at(GD, cl(0.76 - Math.cos(a) * 0.28, 0, 0.999), x, y);
      grid[y * S + x] = gc;
      grid[(y + 1) * S + x] = gc;
      grid[(y + 2) * S + x] = GD[1];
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
return zoetrope_hi;
},
function(){
const magicwandtoy_hi = (() => {
  // 変身ステッキ玩具 12fps・36コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const PK = R("#6a1e44", "#aa3c70", "#e472a4", "#ffb4d2", "#ffe2ee", "#ffffff");
  const GD = R("#7a4a0c", "#b87a16", "#eab428", "#ffdf62", "#fff6be", "#ffffff");
  const RB = R("#4e0a1e", "#8e1432", "#d4244a", "#f8587a", "#ffb2c6", "#ffffff");
  const PR = [C("#ffffff"), C("#7ce4ff"), C("#fff09c"), C("#d48cff")];
  const WH = C("#ffffff"), INK = C("#26122c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        grid[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }
  function drawStar(cx, cy, size, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    grid[cy * S + cx] = WH;
    for (let i = 1; i <= size; i++) {
      const c = i < size * 0.45 ? WH : col;
      grid[cy * S + (cx - i)] = c; grid[cy * S + (cx + i)] = c;
      grid[(cy - i) * S + cx] = c; grid[(cy + i) * S + cx] = c;
      if (i === 1 && size >= 6) {
        grid[(cy - 1) * S + (cx - 1)] = col; grid[(cy - 1) * S + (cx + 1)] = col;
        grid[(cy + 1) * S + (cx - 1)] = col; grid[(cy + 1) * S + (cx + 1)] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prism = Math.floor(u * 4);
    const sp1 = Math.sin(u * TAU);
    const sp2 = Math.sin(u * TAU + Math.PI * 0.9);
    const wingBob = Math.sin(u * TAU * 2) * 2.4;

    grid.fill(0);

    // 1. Diagonal pink wand handle rod from bottom-left (33, 130) to top-right (101, 62)
    for (let i = 0; i <= 96; i++) {
      const f = i / 96;
      const cx = 33 + f * 68, cy = 130 - f * 68;
      const spiral = Math.sin(f * 32) > 0.55;
      for (let d = -5.5; d <= 5.5; d += 0.7) {
        const x = Math.round(cx + d), y = Math.round(cy + d);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const u2 = (d + 5.5) / 11;
        const k = cl(0.88 - Math.abs(u2 - 0.28) * 1.25, 0, 0.999);
        grid[y * S + x] = spiral ? at(PK, cl(k + 0.16, 0, 0.999), x, y) : at(PK, k, x, y);
      }
    }
    // Golden pommel sphere ball at bottom-left tip
    ell(31, 132, 9.8, 9.8, INK);
    ell(31, 132, 8.2, 8.2, (x, y, nx, ny, nz) => at(GD, cl(0.38 + nz * 0.50 - nx * 0.24 - ny * 0.28, 0, 0.999), x, y));
    grid[128 * S + 28] = WH;

    // Decorative gold ferrule collar beneath heart gem
    for (let w = -1; w <= 1; w++) {
      for (let d = -10; d <= 10; d += 0.7) {
        const x = Math.round(92 + w + d * 0.8), y = Math.round(71 + w + d * 0.8);
        grid[y * S + x] = at(GD, cl(0.82 - Math.abs((d + 10) / 20 - 0.32) * 1.1, 0, 0.999), x, y);
      }
    }

    // 2. Ornate layered golden angel wings cradling the ruby heart left & right!
    const hCx = 102, hCy = 57;
    function drawWing(dir) {
      for (let fIdx = 0; fIdx < 3; fIdx++) {
        const len = 36 - fIdx * 6.5;
        for (let i = 0; i <= len; i++) {
          const f = i / len;
          const wx = hCx + dir * (13 + i * 0.88);
          const wy = hCy - 9 + fIdx * 10 - Math.sin(f * Math.PI * 0.72) * (13 - fIdx * 2) + wingBob * f;
          const r = 5.4 - f * 1.6;
          ell(wx, wy, r, r * 0.82, (x, y, nx, ny, nz) =>
            at(GD, cl(0.38 + nz * 0.44 - ny * 0.28 + (f > 0.7 ? 0.14 : 0), 0, 0.999), x, y));
        }
      }
    }
    drawWing(-1);
    drawWing(1);

    // 3. Big faceted translucent ruby heart jewel set in gold bezel!
    for (let dy = -28; dy <= 28; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const nx = dx / 23.5;
        const ny = -(dy - 3.5) / 23.5;
        const v = nx * nx + ny * ny - 1;
        const fH = v * v * v - nx * nx * ny * ny * ny;
        if (fH > 0) continue;
        const x = Math.round(hCx + dx), y = Math.round(hCy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (fH > -0.18) {
          // Sculpted golden bezel setting rim
          grid[y * S + x] = at(GD, cl(0.66 - nx * 0.25 - dy * 0.015, 0, 0.999), x, y);
        } else {
          // Faceted prismatic ruby interior!
          const d = Math.hypot(nx, ny);
          const facet = Math.abs(nx * 1.1 + ny * 0.9);
          let k = 0.48 - nx * 0.20 + ny * 0.26 - d * 0.16;
          if (facet < 0.24 && dy < 3) {
            grid[y * S + x] = PR[prism];
          } else if (dy < -2 && nx > -0.28 && nx < 0.28) {
            grid[y * S + x] = prism === 2 ? PR[1] : RB[4];
          } else {
            grid[y * S + x] = at(RB, cl(k, 0, 0.999), x, y);
          }
        }
      }
    }
    // Crisp heart specular shine dot
    ell(hCx - 10, hCy - 9, 4.2, 2.8, () => WH);

    // 4. Two twinkling four-point magic sparkle stars!
    if (sp1 > 0.08) drawStar(64, 44, sp1 > 0.60 ? 9 : 5, sp1 > 0.60 ? GD[4] : PR[1]);
    if (sp2 > 0.08) drawStar(129, 91, sp2 > 0.60 ? 9 : 5, sp2 > 0.60 ? PR[3] : GD[4]);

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
return magicwandtoy_hi;
},
function(){
const toyboomerang_hi = (() => {
  // 三枚羽ブーメラン玩具 12fps・36コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const YL = R("#7a4a0c", "#bc7e16", "#eab424", "#ffd84c", "#fff092", "#fffcd8");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const WH = C("#ffffff"), INK = C("#18162c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * TAU;
    const cx = 81.5, cy = 80.5;
    const squashY = 0.72, invSq = 1 / squashY;
    const glintA = u * TAU * 2;

    grid.fill(0);

    function drawLayer(yOff, isThickness) {
      const yMin = Math.max(12, Math.floor(cy + yOff - 46));
      const yMax = Math.min(S - 13, Math.ceil(cy + yOff + 46));
      for (let y = yMin; y <= yMax; y++) {
        const ry = (y - (cy + yOff)) * invSq;
        const ry2 = ry * ry;
        const row = y * S;
        for (let x = 18; x < S - 18; x++) {
          const rx = x - cx;
          const d2 = rx * rx + ry2;
          if (d2 > 3660) continue;
          const dist = Math.sqrt(d2);
          const ang = Math.atan2(ry, rx) - spin;
          let hit = false, isTip = false, isEdge = false, isHub = false, bladeIdx = 0;
          if (dist < 16.5) {
            hit = true; isHub = true;
          } else {
            for (let k = 0; k < 3; k++) {
              const ba = k * (TAU / 3);
              let rel = ang - ba;
              while (rel > Math.PI) rel -= TAU;
              while (rel < -Math.PI) rel += TAU;
              const curveOffset = Math.pow(dist / 58, 1.3) * 0.24;
              const off = (rel - curveOffset) * dist;
              const w = dist < 26 ? 11.4 : dist < 46 ? 10.6 : Math.max(0, 10.6 - (dist - 46) * 0.85);
              if (Math.abs(off) <= w && dist <= 58.5) {
                hit = true;
                bladeIdx = k;
                isTip = dist > 37.0;
                isEdge = Math.abs(off) > w - 3.0;
                break;
              }
            }
          }
          if (!hit) continue;
          if (isThickness) {
            grid[row + x] = (isTip && !isHub) ? BL[0] : YL[0];
          } else {
            let c;
            const lit = (-rx * 0.25 - ry * 0.72) / 58;
            if (isHub) {
              if (dist < 8.8) c = at(BL, cl(0.56 + lit * 0.35, 0, 0.999), x, y);
              else c = at(YL, cl(0.62 + lit * 0.32, 0, 0.999), x, y);
            } else if (isTip) {
              const dg = Math.cos(ang - glintA);
              if (isEdge && dg > 0.70) c = WH;
              else c = at(BL, cl(0.54 + lit * 0.36 + (isEdge ? 0.14 : 0), 0, 0.999), x, y);
            } else {
              const dg = Math.cos(ang - glintA);
              if (isEdge && dg > 0.66) c = WH;
              else c = at(YL, cl(0.60 + lit * 0.32 + (isEdge ? 0.14 : 0), 0, 0.999), x, y);
              // Raised aerodynamic center ridge stripe along each arm
              if (dist > 20 && dist < 35) {
                let rel = ang - bladeIdx * (TAU / 3);
                while (rel > Math.PI) rel -= TAU;
                while (rel < -Math.PI) rel += TAU;
                if (Math.abs(rel - Math.pow(dist / 58, 1.3) * 0.24) < 0.05) c = YL[5];
              }
            }
            grid[row + x] = c;
          }
        }
      }
    }

    drawLayer(8, true);
    drawLayer(5, true);
    drawLayer(2, true);
    drawLayer(0, false);

    // Crisp spinning speed ticks hugging outer flight arc
    for (let k = 0; k < 3; k++) {
      const a0 = spin + k * (TAU / 3) - 0.55;
      for (let s = 0; s < 12; s++) {
        const a = a0 - s * 0.05;
        const x = Math.round(cx + Math.cos(a) * 63.5);
        const y = Math.round(cy + Math.sin(a) * 63.5 * squashY);
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
          grid[y * S + x] = s < 4 ? WH : s < 8 ? BL[4] : BL[3];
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
return toyboomerang_hi;
},
function(){
const suctionbow_hi = (() => {
  // 吸盤弓矢おもちゃ 12fps・36コマ
  const S = 164, N = 36;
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

  const BL = R("#144c88", "#2482cc", "#4ab6f4", "#98dcff", "#daf5ff");
  const YL = R("#7a4a0c", "#c08216", "#f4c02e", "#ffe66c", "#fffbd0");
  const RD = R("#520a18", "#8e1628", "#d2283a", "#f85c5e", "#ffb6b2");
  const WH = R("#8e9ab6", "#c4cee4", "#ffffff");
  const INK = C("#18162a");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function line(x0, y0, x1, y1, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
        grid[y * S + x] = WH[2];
        if (thick) {
          grid[y * S + x - 1] = WH[1];
          grid[y * S + x + 1] = WH[0];
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        grid[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let pull = 0, launch = 0;
    if (u < 0.36) pull = Math.sin((u / 0.36) * Math.PI * 0.5);
    else if (u < 0.50) pull = 1;
    else if (u < 0.68) {
      const k = (u - 0.50) / 0.18;
      pull = Math.max(0, 1 - k * 2.5);
      launch = Math.sin(k * Math.PI * 0.5) * 22;
    } else {
      launch = (1 - (u - 0.68) / 0.32) * 22;
    }

    const tipX = 56 - pull * 10.0;
    const tipTopY = 23 + pull * 4.5;
    const tipBotY = 140 - pull * 4.5;
    const strMidX = 54 - pull * 28.0;

    grid.fill(0);

    // 1. White elastic bowstring drawing smoothly back
    line(tipX, tipTopY, strMidX, 81.5, true);
    line(tipX, tipBotY, strMidX, 81.5, true);

    // 2. Flexing chunky safe sky-blue ABS bow limbs & yellow grip handle
    for (let i = 0; i <= 110; i++) {
      const f = (i / 110) * 2 - 1;
      const y = 81.5 + f * (58.5 - pull * 4.5);
      const bx = tipX + (1 - f * f) * (34 + pull * 3.5);
      const isGrip = Math.abs(f) < 0.24;
      const r = isGrip ? 7.2 : 5.2;
      ell(bx, y, r, r, (px0, py0, nx, ny, nz) => {
        const rib = isGrip && (Math.abs(Math.round(y) % 7) < 2) ? -0.18 : 0;
        return at(isGrip ? YL : BL, cl(0.42 + nz * 0.44 - nx * 0.24 - ny * 0.20 + rib, 0, 0.999), px0, py0);
      });
    }
    // Rounded golden-yellow safety tip caps
    ell(tipX, tipTopY, 6.8, 6.8, (x, y, nx, ny, nz) => at(YL, cl(0.44 + nz * 0.46 - nx * 0.2 - ny * 0.25, 0, 0.999), x, y));
    ell(tipX, tipBotY, 6.8, 6.8, (x, y, nx, ny, nz) => at(YL, cl(0.44 + nz * 0.46 - nx * 0.2 - ny * 0.25, 0, 0.999), x, y));

    // 3. Safe yellow plastic arrow with blue fletching & red rubber suction cup!
    const aTailX = Math.round(strMidX + launch);
    const aTipX = aTailX + 75;
    // Molded sky-blue tail fletching feathers
    for (let i = 0; i <= 15; i++) {
      const h = 4 + (i < 10 ? i * 0.5 : (15 - i) * 1.0);
      for (let dy = 0; dy <= Math.round(h); dy++) {
        const x = aTailX + i;
        grid[(78 - dy) * S + x] = at(BL, cl(0.76 - dy * 0.04, 0, 0.999), x, 78 - dy);
        grid[(85 + dy) * S + x] = at(BL, cl(0.48 - dy * 0.04, 0, 0.999), x, 85 + dy);
      }
    }
    // Cylindrical yellow arrow shaft passing cleanly across bow rest
    for (let x = aTailX; x <= aTipX - 9; x++) {
      for (let dy = -3; dy <= 3; dy++) {
        grid[Math.round(81.5 + dy) * S + x] = at(YL, cl(0.84 - (dy + 3) * 0.12, 0, 0.999), x, Math.round(81.5 + dy));
      }
    }
    // Glossy red rubber suction cup tip!
    for (let dx = -8; dx <= 5; dx++) {
      const f = (dx + 8) / 13;
      const hw = dx > 1 ? 14.0 : 6.0 + Math.pow(f, 1.3) * 8.0;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const x = aTipX + dx, y = Math.round(81.5 + dy);
        if (x >= S - 3) continue;
        const v = (dy + hw) / Math.max(1, hw * 2);
        let k = 0.86 - v * 0.62 - (dx > 2 ? 0.14 : 0);
        if (dx > -4 && dx < 1 && dy < -3 && dy > -hw + 1) k = 0.96;
        grid[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
      }
    }

    // Crisp subtle air-release ticks
    if (launch > 6 && launch < 20) {
      for (let i = 0; i < 4; i++) {
        grid[74 * S + (aTailX - 4 - i * 2)] = WH[2];
        grid[89 * S + (aTailX - 5 - i * 2)] = BL[3];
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
return suctionbow_hi;
},
function(){
const marblerun_hi = (() => {
  // ビー玉コースター 12fps・48コマ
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

  const BL = R("#145088", "#2484cc", "#4ab6f4", "#98dcff", "#daf5ff");
  const YL = R("#7a4a0c", "#c08216", "#f4c02e", "#ffe66c", "#fffbd0");
  const GN = R("#165a3a", "#269a5c", "#5ad284", "#b4f6c8");
  const RD = R("#520a18", "#941628", "#dc283a", "#ff6868", "#ffc4be", "#ffffff");
  const WH = C("#ffffff"), INK = C("#18162a");

  const base = new Uint32Array(S * S);
  const front = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  const upperPt = (f) => [
    36 + f * 86,
    46 + f * 33 - Math.sin(f * Math.PI) * 11.5
  ];
  const lowerPt = (f) => [
    122 - f * 86,
    94 + f * 33 + Math.sin(f * Math.PI) * 9.0
  ];

  function drawPillar(buf, cx, y0, y1, ramp) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let dx = -7; dx <= 7; dx++) {
        const u = (dx + 7) / 14;
        buf[y * S + Math.round(cx + dx)] = at(ramp, cl(0.84 - Math.abs(u - 0.30) * 1.15, 0, 0.999), Math.round(cx + dx), y);
      }
    }
    // Flanged base foot collar
    for (let y = Math.round(y1 - 2); y <= Math.round(y1 + 4); y++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = (dx + 12) / 24;
        buf[y * S + Math.round(cx + dx)] = at(ramp, cl(0.76 - Math.abs(u - 0.32) * 1.0 - (y > y1 + 1 ? 0.25 : 0), 0, 0.999), Math.round(cx + dx), y);
      }
    }
  }
  function drawTrack(buf, ptFn, ramp) {
    for (let i = 0; i <= 140; i++) {
      const [x, y] = ptFn(i / 140);
      const ix = Math.round(x);
      for (let dy = -5; dy <= 11; dy++) {
        const iy = Math.round(y + dy);
        let k = dy === -5 ? 0.98 : dy <= 0 ? 0.78 : dy <= 7 ? 0.50 : 0.20;
        buf[iy * S + ix] = at(ramp, k, ix, iy);
        buf[iy * S + ix + 1] = at(ramp, k, ix + 1, iy);
      }
    }
  }
  function drawMarble(buf, cx, cy) {
    const r = 10.2;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (d > r + 1.4) continue;
        if (d > r) { buf[y * S + x] = INK; continue; }
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
        let k = 0.28 + nz * 0.44 - nx * 0.24 - ny * 0.28;
        if (Math.hypot(nx + 0.38, ny + 0.38) < 0.25) k = 0.98;
        buf[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
      }
    }
  }

  // --- Static Background Pillars & Upper Yellow Track ---
  drawPillar(base, 42, 44, 138, BL);
  drawPillar(base, 122, 66, 138, BL);
  drawPillar(base, 82, 55, 134, GN);

  // Top yellow entry funnel cup
  for (let y = 21; y <= 45; y++) {
    const hw = 20 - (y - 21) * 0.42;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const u = (dx + hw) / (hw * 2);
      base[y * S + Math.round(36 + dx)] = at(YL, cl(0.84 - Math.abs(u - 0.30) * 1.15 - (y > 41 ? 0.16 : 0), 0, 0.999), Math.round(36 + dx), y);
    }
  }
  drawTrack(base, upperPt, YL);
  // Drop-chute collar cup at right bend
  for (let y = 74; y <= 96; y++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (Math.abs(dx) < 3) continue;
      base[y * S + (122 + dx)] = at(BL, dx < 0 ? 0.78 : 0.30, 122 + dx, y);
    }
  }

  // --- Static Foreground Lower Translucent Blue Track & Green Catch Cup ---
  drawTrack(front, lowerPt, BL);
  for (let y = 122; y <= 141; y++) {
    for (let dx = -14; dx <= 14; dx++) {
      const u = (dx + 14) / 28;
      front[y * S + (36 + dx)] = y === 122 ? BL[4] : at(GN, cl(0.76 - Math.abs(u - 0.30) * 1.0 - (y > 138 ? 0.22 : 0), 0, 0.999), 36 + dx, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mx, my;
    if (u < 0.44) {
      [mx, my] = upperPt(u / 0.44);
      my -= 6.5;
    } else if (u < 0.54) {
      const k = (u - 0.44) / 0.10;
      const [ux, uy] = upperPt(1), [lx, ly] = lowerPt(0);
      mx = ux + (lx - ux) * k;
      my = (uy - 6.5) + ((ly - 6.5) - (uy - 6.5)) * k * k;
    } else if (u < 0.96) {
      [mx, my] = lowerPt((u - 0.54) / 0.42);
      my -= 6.5;
    } else {
      mx = 36; my = 121;
    }

    work.set(base);
    drawMarble(work, mx, my);
    // Composite lower translucent rail lip so marble appears rolling inside the chute!
    for (let i = 0; i < S * S; i++) {
      if (front[i]) work[i] = front[i];
    }
    // Crisp white specular rim dots along track showing clear acrylic walls
    for (let dx = 0; dx < 5; dx++) {
      work[44 * S + (58 + dx)] = WH;
      work[109 * S + (84 + dx)] = WH;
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
return marblerun_hi;
},
function(){
const balancingbird_hi = (() => {
  // やじろべえの鳥 12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.40);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const YL = R("#7a4a0c", "#bc7e16", "#eab424", "#ffd84c", "#fff092", "#fffcd8");
  const OR = R("#642008", "#aa3e10", "#ec721e", "#ffa644");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const WH = C("#ffffff"), INK = C("#18162a");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  const pivX = 81.5, pivY = 78.0;

  // --- Static Blue Triangular Balance Pedestal Stand ---
  for (let y = 80; y <= 141; y++) {
    const f = (y - 80) / 61;
    const hw = 2.0 + f * 28.0;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const u = (dx + hw) / (hw * 2);
      const x = Math.round(pivX + dx);
      base[y * S + x] = at(BL, cl(0.84 - u * 0.58 - (y > 136 ? 0.18 : 0), 0, 0.999), x, y);
    }
  }
  for (let y = 138; y <= 143; y++) {
    for (let dx = -34; dx <= 34; dx++) {
      const u = (dx + 34) / 68;
      const x = Math.round(pivX + dx);
      base[y * S + x] = at(BL, cl(y === 138 ? 0.94 - u * 0.25 : y === 143 ? 0.10 : 0.52 - u * 0.35, 0, 0.999), x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * TAU) * 0.22;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    work.set(base);
    function bput(lx, ly, c) {
      const x = Math.round(pivX + lx * ct - ly * st);
      const y = Math.round(pivY + lx * st + ly * ct);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) work[y * S + x] = c;
    }

    // 1. Fanned tail feathers extending behind the balancing bird
    for (let ly = -41; ly <= -14; ly++) {
      const f = (-14 - ly) / 27;
      const hw = 9 + f * 14.5;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const u2 = (lx + hw) / (hw * 2);
        const fSep = Math.abs((lx / Math.max(1, hw)) * 3 - Math.round((lx / Math.max(1, hw)) * 3)) < 0.08;
        let c = at(YL, cl(0.76 - u2 * 0.34 - (fSep ? 0.26 : 0) + (f > 0.78 ? 0.16 : 0), 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        if (ly < -33) c = at(BL, cl(0.68 - u2 * 0.32, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        bput(lx, ly, c);
      }
    }

    // 2. Wide swept-out yellow wings balancing gracefully!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 65; i++) {
        const f = i / 65;
        const lx = side * i;
        const yFront = 3.5 - Math.sin(f * Math.PI * 0.55) * 8.0 + f * 3.5;
        const yBack = -27 + Math.pow(f, 0.90) * 26.0;
        for (let ly = Math.round(yBack); ly <= Math.round(yFront); ly++) {
          const v = (ly - yBack) / Math.max(1, yFront - yBack);
          let c;
          if (i >= 54) {
            c = at(BL, cl(0.84 - v * 0.58, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
          } else if (i >= 47) {
            c = at(OR, cl(0.84 - v * 0.56, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
          } else {
            const groove = (i % 10 === 0 && v < 0.78) ? -0.20 : 0;
            c = at(YL, cl(0.88 - v * 0.58 - (side > 0 ? 0.08 : 0) + groove, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
          }
          bput(lx, ly, c);
        }
      }
    }

    // 3. Central plump yellow body & head right above the beak tip
    for (let ly = -27; ly <= 2; ly++) {
      const rx = 12.5 - Math.max(0, ly + 9) * 0.75;
      for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
        const d = (lx * lx) / (rx * rx) + ((ly + 13) * (ly + 13)) / 196;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        bput(lx, ly, at(YL, cl(0.42 + nz * 0.48 - (lx / rx) * 0.22 - ((ly + 13) / 14) * 0.22, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }
    // Cute round bead eyes peeking left & right of head
    for (const ex of [-6.5, 6.5]) {
      for (let dy = -2.2; dy <= 2.2; dy++) for (let dx = -2.2; dx <= 2.2; dx++) if (dx * dx + dy * dy <= 4.8) bput(ex + dx, -13 + dy, INK);
      bput(ex - 0.8, -13.8, WH);
    }
    // Pointed orange balancing beak meeting pedestal tip EXACTLY at (0, 0)!
    for (let ly = -7; ly <= 0; ly++) {
      const hw = (-ly) * 0.92;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        bput(lx, ly, at(OR, cl(0.84 - (lx / Math.max(1, hw)) * 0.28 + ly * 0.05, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }

    // Tiny balance glint sparkle right at the pivot tip!
    if ((t % 12) < 3) {
      work[80 * S + 81] = WH;
      work[78 * S + 76] = BL[4];
      work[78 * S + 86] = BL[4];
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
return balancingbird_hi;
}
]);
