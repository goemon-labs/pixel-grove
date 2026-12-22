window.pixelBatch("3621-hi",[
function(){
const toyteaset_hi = (() => {
  // おままごとティーセット 12fps・48コマ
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

  const TR = R("#8e9ab6", "#b6c2d8", "#d8e0f0", "#f0f4fc", "#ffffff");
  const PK = R("#882c54", "#c2507c", "#ec80aa", "#ffb6d0", "#ffdfe9", "#fff4f8");
  const YL = R("#94620e", "#da9c20", "#ffd44c", "#fff4a8");
  const GN = R("#226e44", "#44b26e", "#8ee29c");
  const WH = C("#ffffff"), INK = C("#26182c");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        buf[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }

  // --- Static oval glossy white plastic serving tray + contact shadows ---
  const tCx = 81.5, tCy = 106.0;
  for (let y = 70; y <= 146; y++) {
    for (let x = 13; x <= 150; x++) {
      const dBot = ((x - tCx) * (x - tCx)) / (66 * 66) + ((y - (tCy + 6.0)) * (y - (tCy + 6.0))) / (31 * 31);
      const dTop = ((x - tCx) * (x - tCx)) / (66 * 66) + ((y - tCy) * (y - tCy)) / (31 * 31);
      if (dBot <= 1.0 && dTop > 0.88 && y > tCy - 4) {
        base[y * S + x] = at(TR, cl(0.32 - ((x - tCx) / 66) * 0.22, 0, 0.999), x, y);
      } else if (dTop <= 1.0) {
        const rd = Math.sqrt(dTop);
        const nx = (x - tCx) / 66, ny = (y - tCy) / 31;
        let k;
        if (rd > 0.90) k = 0.72 - nx * 0.22 - ny * 0.30; // outer raised rim bevel
        else if (rd > 0.80) k = 0.48 + nx * 0.14 + ny * 0.20; // inner rim moat
        else k = 0.80 - nx * 0.14 - ny * 0.12;
        base[y * S + x] = at(TR, cl(k, 0, 0.999), x, y);
      }
    }
  }
  // Soft contact shadows under teapot and both teacups
  ell(base, 60, 105, 24, 11, TR[0]);
  ell(base, 102, 118, 15.5, 7.2, TR[0]);
  ell(base, 123, 104, 14.5, 6.8, TR[0]);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const potTilt = Math.sin(u * TAU) * 0.095 + 0.03;
    const lidBob = Math.abs(Math.sin(u * TAU * 3)) * 3.0;
    const sheenShift = Math.sin(u * TAU) * 10.0;

    work.set(base);

    // 1. Cute pastel pink plastic teapot gently tilting forward!
    const pCx = 60, pCy = 78;
    const ct = Math.cos(potTilt), st = Math.sin(potTilt);
    function pput(lx, ly, c) {
      const x = Math.round(pCx + lx * ct - ly * st);
      const y = Math.round(pCy + lx * st + ly * ct);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) work[y * S + x] = c;
    }

    // Curved left handle loop
    for (let i = 0; i <= 54; i++) {
      const a = -Math.PI * 0.65 + (i / 54) * Math.PI * 1.3;
      const hx = -24 - Math.cos(a) * 14.5;
      const hy = -2 + Math.sin(a) * 18.0;
      for (let oy = -3.4; oy <= 3.4; oy += 0.8) {
        for (let ox = -3.4; ox <= 3.4; ox += 0.8) {
          if (ox * ox + oy * oy <= 11.5) {
            const nz = Math.sqrt(Math.max(0, 1 - (ox * ox + oy * oy) / 11.5));
            pput(hx + ox, hy + oy, at(PK, cl(0.38 + nz * 0.44 - oy * 0.12 - ox * 0.08, 0, 0.999), Math.round(hx + ox) + 60, Math.round(hy + oy) + 78));
          }
        }
      }
    }

    // Curved right pouring spout
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const spx = 20 + f * 21.0;
      const spy = 6 - f * 23.0;
      const rad = 7.2 - f * 3.0;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          if (ox * ox + oy * oy <= rad * rad) {
            const nz = Math.sqrt(Math.max(0, 1 - (ox * ox + oy * oy) / (rad * rad)));
            pput(spx + ox, spy + oy, at(PK, cl(0.42 + nz * 0.42 - oy * 0.09, 0, 0.999), Math.round(spx + ox) + 60, Math.round(spy + oy) + 78));
          }
        }
      }
    }
    // Tiny spout opening ellipse
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx / 9 + dy * dy / 4 <= 1) pput(41 + dx, -17 + dy, PK[0]);

    // Round plump teapot body
    for (let ly = -25; ly <= 27; ly++) {
      for (let lx = -27; lx <= 27; lx++) {
        const nx = lx / 26.5, ny = ly / 25.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let k = 0.40 + nz * 0.46 - nx * 0.18 - ny * 0.28;
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) k = 0.98;
        else if (Math.hypot(nx + 0.36, ny + 0.38) < 0.40) k += 0.20;
        pput(lx, ly, at(PK, cl(k, 0, 0.999), lx + 60, ly + 78));
      }
    }
    // Glossy white curved glare highlight
    for (let i = -3; i <= 3; i++) { pput(-11 + i, -11 + Math.abs(i) * 0.7, WH); pput(-10 + i, -10 + Math.abs(i) * 0.7, PK[5]); }

    // Hand-painted flower decal on teapot belly
    for (let i = 0; i <= 5; i++) { pput(4 + i, 4 + i * 0.5, GN[1]); pput(4 + i, 3 + i * 0.5, GN[2]); }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU - 0.3;
      const fx = Math.cos(a) * 4.4, fy = 2 + Math.sin(a) * 4.4;
      for (let dy = -2.2; dy <= 2.2; dy++)
        for (let dx = -2.2; dx <= 2.2; dx++)
          if (dx * dx + dy * dy <= 4.8) pput(fx + dx, fy + dy, WH);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.2) pput(dx, 2 + dy, YL[2]);

    // Rattling domed teapot lid + gleaming yellow round knob!
    for (let ly = -35; ly <= -20; ly++) {
      const hw = Math.sqrt(Math.max(0, 1 - ((ly + 20) * (ly + 20)) / 235)) * 18.8;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const u2 = (lx + hw) / Math.max(1, hw * 2);
        let k = 0.84 - Math.abs(u2 - 0.30) * 1.1;
        if (ly >= -21) k = 0.16;
        pput(lx, ly - lidBob, at(PK, cl(k, 0, 0.999), lx + 60, Math.round(ly - lidBob) + 78));
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.8) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d * d) / 23.0));
        pput(dx, -38 - lidBob + dy, at(YL, cl(0.42 + nz * 0.48 - dx * 0.05 - dy * 0.06, 0, 0.999), dx + 60, dy + 40));
      }
    }
    pput(-1.5, -39.5 - lidBob, WH);

    // 2. Two matching pink plastic teacups with white saucers & drifting glossy sheen
    function drawCup(cx, cy, phase) {
      // White saucer rim
      ell(work, cx, cy + 11, 18.2, 7.2, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        return at(TR, cl(0.84 - r * 0.22 - ny * 0.24 - nx * 0.12, 0, 0.999), x, y);
      });
      // Curved side handle loop
      for (let i = 0; i <= 26; i++) {
        const a = -1.25 + (i / 26) * 2.5;
        const hx = cx + 11 + Math.cos(a) * 7.2, hy = cy + Math.sin(a) * 6.8;
        ell(work, hx, hy, 2.2, 2.2, (x, y, nx, ny, nz) => at(PK, cl(0.42 + nz * 0.44 - ny * 0.22, 0, 0.999), x, y));
      }
      // Cup body with drifting specular sheen
      const glintX = cx - 2 + sheenShift * 0.45 * phase;
      for (let dy = -9; dy <= 9; dy++) {
        const hw = 13.5 - Math.max(0, dy) * 0.48;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          const u2 = (dx + hw) / Math.max(1, hw * 2);
          let k = 0.78 - Math.abs(u2 - 0.30) * 1.1 - (dy > 6 ? 0.16 : 0);
          const dg = Math.abs(x - glintX);
          let c = at(PK, cl(k, 0, 0.999), x, y);
          if (dg < 2.0 && dy >= -6 && dy <= 5) c = WH;
          else if (dg < 3.6 && dy >= -6 && dy <= 5) c = PK[5];
          work[y * S + x] = c;
        }
      }
      // Cup top oval rim & subtle inner interior shadow
      ell(work, cx, cy - 10, 13.5, 4.4, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (r > 0.78) return PK[5];
        return at(TR, cl(0.32 + ny * 0.38, 0, 0.999), x, y);
      });
      // Tiny matching flower decal on front of cup
      ell(work, cx, cy + 2, 2.0, 2.0, YL[2]);
      for (let p = 0; p < 4; p++) {
        const a = p * Math.PI * 0.5 + 0.4;
        work[Math.round(cy + 2 + Math.sin(a) * 2.8) * S + Math.round(cx + Math.cos(a) * 2.8)] = WH;
      }
    }
    drawCup(122, 92, -1);
    drawCup(100, 106, 1);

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
return toyteaset_hi;
},
function(){
const pulltoypuppy_hi = (() => {
  // ひも引き木製イヌ 12fps・24コマ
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

  const WD = R("#522e14", "#845026", "#ba7c3e", "#e0a864", "#f4ce8c", "#fce8be");
  const DK = R("#381c0e", "#5e321a", "#88502e", "#b47448");
  const RD = R("#580e1e", "#941a2e", "#d62e3e", "#f66064", "#ffaaa4");
  const YL = R("#7a4a0c", "#c08018", "#f2be2c", "#ffe672", "#fffbd4");
  const WH = C("#ffffff"), INK = C("#221622");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx, ny = dy / ry, d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        grid[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }
  function drawWheel(cx, cy, phase, far) {
    const r = 13.8;
    ell(cx, cy, r + 1.0, r + 1.0, INK);
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        const lit = (-dx * 0.5 - dy * 0.8) / r;
        let c;
        if (d > r * 0.72) {
          c = at(RD, cl((far ? 0.36 : 0.56) + lit * 0.36, 0, 0.999), x, y);
        } else if (d > r * 0.56) {
          c = RD[0];
        } else if (d > r * 0.28) {
          const a = Math.atan2(dy, dx) + phase;
          const spk = Math.cos(a * 4) > 0.25;
          c = spk ? at(YL, cl((far ? 0.45 : 0.72) + lit * 0.22, 0, 0.999), x, y) : at(RD, cl(0.45 + lit * 0.2, 0, 0.999), x, y);
        } else {
          // Brass axle hub cap
          c = at(YL, cl(0.65 + lit * 0.32, 0, 0.999), x, y);
        }
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * TAU * 2;
    const bobY = Math.sin(u * TAU * 2) * 2.4;
    const earFlap = Math.sin(u * TAU * 2) * 0.42;
    const tailFlap = Math.sin(u * TAU * 2 + 0.8) * 0.45;

    grid.fill(0);

    // 1. Wavy golden-yellow pull string extending forward to red wooden pull bead
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const sx = 110 + f * 33;
      const sy = 100 + bobY + Math.sin(f * TAU + u * TAU * 2) * 3.5;
      ell(sx, sy, 2.0, 2.0, (x, y, nx, ny) => at(YL, cl(0.75 - ny * 0.45, 0, 0.999), x, y));
    }
    ell(144, 100 + bobY, 5.2, 5.2, (x, y, nx, ny, nz) => at(RD, cl(0.42 + nz * 0.46 - nx * 0.22 - ny * 0.26, 0, 0.999), x, y));
    grid[Math.round(98 + bobY) * S + 142] = WH;

    // 2. Far-side pair of red wooden wheels
    drawWheel(48, 120, spin, true);
    drawWheel(95, 120, spin, true);

    // 3. Hinged upright walnut tail flapping playfully!
    const tPx = 33, tPy = 86 + bobY;
    const ct = Math.cos(tailFlap), st = Math.sin(tailFlap);
    for (let i = 0; i <= 24; i++) {
      const lx = -i * 0.52, ly = -i * 0.92;
      for (let r = -5; r <= 5; r++) {
        const x = Math.round(tPx + (lx + r * 0.72) * ct - ly * st);
        const y = Math.round(tPy + (lx + r * 0.72) * st + ly * ct);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
          grid[y * S + x] = at(DK, cl(0.68 - (r + 5) * 0.06, 0, 0.999), x, y);
        }
      }
    }
    ell(tPx, tPy, 4.4, 4.4, (x, y, nx, ny, nz) => at(YL, cl(0.46 + nz * 0.46 - ny * 0.2, 0, 0.999), x, y));

    // 4. Chunky light natural beechwood puppy body with rich wood grain
    for (let y = Math.round(82 + bobY); y <= Math.round(111 + bobY); y++) {
      for (let x = 33; x <= 107; x++) {
        const qx = cl(x, 41, 99), qy = cl(y, Math.round(90 + bobY), Math.round(103 + bobY));
        if (Math.hypot(x - qx, y - qy) > 8.2) continue;
        const v = (y - (82 + bobY)) / 29;
        const gr = (grain(x, y - bobY, 0.75, 0.04) - 0.5) * 0.16;
        let k = 0.84 - v * 0.56 + gr;
        if (v < 0.14) k += 0.12;
        if (v > 0.86) k -= 0.14;
        grid[y * S + x] = at(WD, cl(k, 0, 0.999), x, y);
      }
    }
    // Red painted collar stripe around neck joint
    for (let y = Math.round(79 + bobY); y <= Math.round(87 + bobY); y++) {
      for (let x = 82; x <= 98; x++) {
        const v = (y - (79 + bobY)) / 8;
        grid[y * S + x] = at(RD, cl(0.84 - v * 0.52, 0, 0.999), x, y);
      }
    }

    // 5. Sculpted wooden puppy head & snout facing right!
    for (let dy = -24; dy <= 22; dy++) {
      for (let dx = -20; dx <= 34; dx++) {
        const inHead = (dx * dx) / 388 + (dy * dy) / 518 <= 1.0;
        const inSnout = dx >= 9 && dx <= 34 && dy >= -5 && dy <= 16 && ((dx - 13) * (dx - 13)) / 415 + ((dy - 4.5) * (dy - 4.5)) / 110 <= 1.0;
        if (!inHead && !inSnout) continue;
        const x = Math.round(91 + dx), y = Math.round(60 + bobY + dy);
        const gr = (grain(x, y - bobY, 0.8, 0.045) - 0.5) * 0.14;
        let k = 0.54 - dy * 0.015 - dx * 0.006 + gr;
        if (inSnout && dy > 10) k -= 0.18;
        grid[y * S + x] = at(WD, cl(k, 0, 0.999), x, y);
      }
    }
    // Glossy red round wooden nose tip, shiny eye & carved smile crease
    ell(122, 60 + bobY, 6.8, 6.4, (x, y, nx, ny, nz) => at(RD, cl(0.42 + nz * 0.48 - nx * 0.24 - ny * 0.26, 0, 0.999), x, y));
    grid[Math.round(58 + bobY) * S + 120] = WH;
    ell(102, 51 + bobY, 4.8, 4.8, () => INK);
    ell(100.5, 49.5 + bobY, 1.8, 1.8, () => WH);
    for (let i = 0; i <= 9; i++) {
      grid[Math.round(67 + bobY) * S + (106 + i)] = WD[0];
    }

    // 6. Hinged floppy dark-walnut wooden ear flapping on brass peg
    const ePx = 82, ePy = 47 + bobY;
    const ce = Math.cos(earFlap), se = Math.sin(earFlap);
    for (let ly = 0; ly <= 30; ly++) {
      const hw = ly > 21 ? Math.max(3, 8.2 - (ly - 21) * 0.55) : 8.2;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const x = Math.round(ePx + lx * ce - ly * se);
        const y = Math.round(ePy + lx * se + ly * ce);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const u2 = (lx + hw) / (hw * 2);
        const gr = (grain(ly, lx, 0.6, 0.1) - 0.5) * 0.12;
        grid[y * S + x] = at(DK, cl(0.76 - u2 * 0.52 + gr, 0, 0.999), x, y);
      }
    }
    ell(ePx, ePy, 4.6, 4.6, (x, y, nx, ny, nz) => at(YL, cl(0.46 + nz * 0.46 - nx * 0.2 - ny * 0.24, 0, 0.999), x, y));

    // 7. Prominent near-side spinning red wooden wheels
    drawWheel(44, 124, spin, false);
    drawWheel(91, 124, spin, false);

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
return pulltoypuppy_hi;
},
function(){
const foamdartblaster_hi = (() => {
  // スポンジ弾ブラスター 12fps・36コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }

  const BL = R("#0e286e", "#184ca8", "#2674e2", "#52a8ff", "#9cd4ff", "#dcf2ff");
  const OR = R("#641e08", "#aa3c10", "#ea6e1e", "#ff9e3e", "#ffd48c");
  const YL = R("#7c4e0c", "#c68816", "#f8c82e", "#ffea78", "#fffcd2");
  const GY = R("#22283a", "#3e4866", "#647296", "#9aa8c8", "#dce4f4");
  const WH = C("#ffffff"), INK = C("#16162a");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function rect(x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= S - 2) continue;
        const c = isF ? fn(x, y) : fn;
        if (c) grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let trig = 0, dartOut = 0, recoil = 0;
    if (u < 0.18) {
      trig = u / 0.18;
    } else if (u < 0.45) {
      const k = (u - 0.18) / 0.27;
      trig = 1;
      dartOut = Math.sin(k * Math.PI * 0.5) * 32;
      recoil = k < 0.35 ? -4.5 : -2.2;
    } else if (u < 0.72) {
      const k = (u - 0.45) / 0.27;
      trig = 1 - k * 0.5;
      dartOut = (1 - k) * 32;
    } else {
      trig = Math.max(0, 0.5 - (u - 0.72) / 0.20 * 0.5);
    }
    const rx = Math.round(recoil);

    grid.fill(0);

    // 1. Angled chunky orange pistol grip with textured molding notches
    for (let y = 86; y <= 132; y++) {
      const sh = Math.round((y - 86) * 0.34);
      const xL = 39 - sh + rx, xR = 64 - sh + rx;
      for (let x = xL; x <= xR; x++) {
        const u2 = (x - xL) / Math.max(1, xR - xL);
        let k = 0.80 - u2 * 0.52 - (y > 126 ? 0.22 : 0);
        if ((y % 9 === 0 || y % 9 === 1) && x > xL + 4 && x < xR - 4) k -= 0.24;
        grid[y * S + x] = at(OR, cl(k, 0, 0.999), x, y);
      }
    }

    // 2. Rounded blue trigger guard & sliding orange trigger!
    rect(58 + rx, 88, 84 + rx, 108, (x, y) => {
      if (x >= 62 + rx && x <= 79 + rx && y <= 101) return 0;
      return at(BL, y > 103 ? 0.24 : 0.62, x, y);
    });
    const tx = Math.round(69 - trig * 6.5) + rx;
    rect(tx, 87, tx + 6, 98, (x, y) => at(OR, cl(0.84 - (x - tx) * 0.08 - (y - 87) * 0.04, 0, 0.999), x, y));

    // 3. Top orange priming slide rail with chunky cocking serrations
    rect(30 + rx, 44, 94 + rx, 58, (x, y) => {
      const v = (y - 44) / 14;
      let k = 0.88 - v * 0.58;
      if (x >= 38 + rx && x <= 78 + rx && ((x - rx) % 9 < 3) && y > 46 && y < 56) k -= 0.26;
      return at(OR, cl(k, 0, 0.999), x, y);
    });

    // 4. Main chunky rounded vivid blue ABS blaster body!
    for (let y = 53; y <= 91; y++) {
      for (let x = 19 + rx; x <= 106 + rx; x++) {
        const qx = cl(x, 27 + rx, 98 + rx), qy = cl(y, 61, 83);
        if (Math.hypot(x - qx, y - qy) > 8.2) continue;
        const v = (y - 53) / 38;
        let k = 0.88 - v * 0.68;
        if (y === 73 && x >= 32 + rx && x <= 92 + rx) k = 0.14;
        if (y === 74 && x >= 32 + rx && x <= 92 + rx) k = 0.82;
        grid[y * S + x] = at(BL, cl(k, 0, 0.999), x, y);
      }
    }
    // Molded gray side cylinder vent & screw bosses
    rect(44 + rx, 64, 76 + rx, 71, (x, y) => {
      if (x === 44 + rx || y === 64 || x === 76 + rx || y === 71) return GY[0];
      return at(GY, cl(0.76 - (y - 64) * 0.08, 0, 0.999), x, y);
    });
    for (const [sx, sy] of [[31 + rx, 81], [86 + rx, 81], [48 + rx, 121]]) {
      rect(sx - 2, sy - 2, sx + 2, sy + 2, (x, y) => (x === sx && y === sy) ? INK : GY[2]);
    }
    // Glossy specular glare streak along upper blue barrel
    rect(30 + rx, 56, 56 + rx, 58, (x, y) => y === 57 ? WH : BL[5]);

    // 5. Soft yellow foam dart with orange rubber bumper tip popping forward!
    if (dartOut > 0.5) {
      const dx0 = Math.round(90 + dartOut);
      rect(dx0, 64, dx0 + 23, 78, (x, y) => {
        const v = (y - 64) / 14;
        return at(YL, cl(0.90 - v * 0.66, 0, 0.999), x, y);
      });
      // Rounded orange rubber bumper tip
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -3; dx <= 7; dx++) {
          if ((dx * dx) / 48 + (dy * dy) / 76 > 1.0) continue;
          const x = dx0 + 23 + dx, y = 71 + dy;
          if (x < S - 2) grid[y * S + x] = at(OR, cl(0.76 - dy * 0.06 - dx * 0.03, 0, 0.999), x, y);
        }
      }
      // Crisp air pop puff sparks at muzzle when firing!
      if (dartOut >= 6 && dartOut <= 28) {
        for (let i = 0; i < 4; i++) {
          grid[(57 - i) * S + (112 + i * 2)] = WH;
          grid[(85 + i) * S + (112 + i * 2)] = WH;
        }
      }
    }

    // 6. Bright safety-orange muzzle nozzle shroud ring
    rect(98 + rx, 55, 114 + rx, 87, (x, y) => {
      const v = (y - 55) / 32;
      let k = 0.88 - v * 0.62;
      if (x === 98 + rx) k -= 0.22;
      if (y === 56 || y === 57) k = 0.96;
      return at(OR, cl(k, 0, 0.999), x, y);
    });
    if (dartOut <= 0.5) {
      rect(108 + rx, 64, 114 + rx, 78, INK);
      rect(105 + rx, 66, 110 + rx, 76, (x, y) => at(YL, cl(0.84 - (y - 66) * 0.06, 0, 0.999), x, y));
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
return foamdartblaster_hi;
},
function(){
const digitalpet_hi = (() => {
  // 育成デジタルペット 12fps・36コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.42);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function mix(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  const BL = R("#145088", "#2476bc", "#48a8ea", "#8cd4ff", "#d4f2ff", "#ffffff");
  const ST = R("#485670", "#7c8ca8", "#b6c4dc", "#e8eef8", "#ffffff");
  const YL = R("#88580e", "#cc8c1c", "#f8c834", "#ffea7c", "#fffbd4");
  const LC = R("#222c1e", "#6e7e5a", "#a6b68a", "#c4d2a4");
  const PK = R("#8c1e4a", "#d63e70", "#ff7aa6", "#ffc8da");
  const WH = C("#ffffff"), INK = C("#18182a");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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
  function rect(buf, x0, y0, x1, y1, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      if (y < 2 || y >= S - 2) continue;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= S - 2) continue;
        buf[y * S + x] = isF ? fn(x, y) : fn;
      }
    }
  }

  // --- Static Egg Shell, Keychain Loop & LCD Frame ---
  const beads = [
    [79, 36], [75, 30], [72, 24], [74, 18], [81, 16], [88, 18], [91, 24], [87, 30], [83, 36]
  ];
  for (const [bx, by] of beads) {
    ell(base, bx, by, 3.8, 3.8, (x, y, nx, ny, nz) => at(ST, cl(0.42 + nz * 0.48 - nx * 0.25 - ny * 0.25, 0, 0.999), x, y));
    base[Math.round(by - 1.2) * S + Math.round(bx - 1.2)] = WH;
  }
  // Molded plastic keychain eyelet tab
  rect(base, 73, 35, 90, 45, (x, y) => at(BL, cl(0.76 - (y - 35) * 0.04, 0, 0.999), x, y));
  ell(base, 81.5, 39, 3.2, 2.2, 0);

  // Iconic chunky egg-shaped pastel sky-blue plastic body
  const cx = 81.5, cy = 94.0;
  for (let y = 42; y <= 145; y++) {
    const ny = (y - cy) / 51.0;
    if (Math.abs(ny) > 1.0) continue;
    const eggW = (ny < 0 ? 41.5 + ny * 9.8 : 41.5 + ny * 7.2) * Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let x = Math.round(cx - eggW); x <= Math.round(cx + eggW); x++) {
      const nx = (x - cx) / Math.max(1, eggW);
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny * 0.72));
      let k = 0.36 + nz * 0.46 - nx * 0.24 - ny * 0.22;
      if (nx < -0.45 && ny < -0.22 && nz > 0.45) k += 0.14;
      base[y * S + x] = at(BL, cl(k, 0, 0.999), x, y);
    }
  }
  // Glossy white plastic rim highlight streak top-left
  for (let i = -5; i <= 5; i++) {
    const sx = Math.round(58 + i * 1.4), sy = Math.round(57 - i * 1.8 + i * i * 0.14);
    base[sy * S + sx] = WH;
    base[(sy + 1) * S + sx] = BL[4];
  }

  // Cheerful scalloped golden-yellow LCD bezel frame
  for (let y = 58; y <= 111; y++) {
    for (let x = 51; x <= 112; x++) {
      const qx = cl(x, 58, 105), qy = cl(y, 65, 104);
      const d = Math.hypot(x - qx, y - qy);
      if (d > 8.2) continue;
      const v = (y - 58) / 53, u = (x - 51) / 61;
      let k = 0.84 - v * 0.36 - u * 0.16;
      if (d > 6.2) k -= 0.22;
      base[y * S + x] = at(YL, cl(k, 0, 0.999), x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hop = Math.round(Math.abs(Math.sin(u * TAU * 3)) * 10.0);
    const critterX = Math.round(81 + Math.sin(u * TAU) * 8.0);
    const litBtn = Math.floor(u * 3);

    work.set(base);

    // 1. Classic olive-green retro monochrome dot-matrix LCD screen (zero letters!)
    rect(work, 58, 65, 105, 103, (x, y) => {
      if (x === 58 || y === 65 || x === 105 || y === 103) return LC[0];
      const gridDot = ((x & 1) === 0 || (y & 1) === 0) ? 0 : 1;
      return (y < 70 || x < 62) ? LC[2] : (gridDot ? LC[3] : LC[2]);
    });
    // Dotted ground horizon line inside LCD
    for (let x = 64; x <= 99; x += 4) rect(work, x, 97, x + 1, 98, LC[1]);

    // Bouncy monochrome pixel critter inside the LCD (crisp 2x2 LCD dot pixels!)
    const py = 86 - hop;
    const step = (t % 6) < 3 ? 0 : 2;
    rect(work, critterX - 6, py - 4, critterX + 6, py + 4, LC[0]);
    rect(work, critterX - 4, py - 6, critterX + 4, py + 6, LC[0]);
    rect(work, critterX - 4, py - 9, critterX - 2, py - 6, LC[0]);
    rect(work, critterX + 2, py - 9, critterX + 4, py - 6, LC[0]);
    // Bright pixel eyes
    rect(work, critterX - 3, py - 2, critterX - 2, py - 1, LC[3]);
    rect(work, critterX + 2, py - 2, critterX + 3, py - 1, LC[3]);
    // Hopping feet
    rect(work, critterX - 4, py + 7 - step, critterX - 2, py + 9 - step, LC[0]);
    rect(work, critterX + 2, py + 7 - (2 - step), critterX + 4, py + 9 - (2 - step), LC[0]);
    // Tiny pixel heart popping above when critter jumps high!
    if (hop >= 6) {
      const hx = critterX + 11, hy = 72;
      rect(work, hx, hy, hx + 1, hy + 1, LC[0]);
      rect(work, hx + 4, hy, hx + 5, hy + 1, LC[0]);
      rect(work, hx, hy + 2, hx + 5, hy + 3, LC[0]);
      rect(work, hx + 2, hy + 4, hx + 3, hy + 5, LC[0]);
    }

    // 2. Three chunky rounded buttons lighting sequentially with soft glow!
    const btns = [[61, 121], [81.5, 126], [102, 121]];
    for (let i = 0; i < 3; i++) {
      const [bx, by] = btns[i];
      const isLit = i === litBtn;
      if (isLit) {
        for (let y = Math.floor(by - 14); y <= Math.ceil(by + 14); y++) {
          for (let x = Math.floor(bx - 14); x <= Math.ceil(bx + 14); x++) {
            const d = Math.hypot(x - bx, y - by);
            if (d > 8.6 && d < 13.5 && work[y * S + x]) {
              work[y * S + x] = mix(work[y * S + x], YL[3], (1 - (d - 8.6) / 4.9) * 0.55);
            }
          }
        }
      }
      ell(work, bx, by, 8.8, 8.8, INK);
      ell(work, bx, by, 7.2, 7.2, (x, y, nx, ny, nz) => {
        return isLit
          ? at(YL, cl(0.55 + nz * 0.45 - ny * 0.15, 0, 0.999), x, y)
          : at(PK, cl(0.38 + nz * 0.48 - nx * 0.22 - ny * 0.24, 0, 0.999), x, y);
      });
      work[Math.round(by - 3) * S + Math.round(bx - 2)] = WH;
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
return digitalpet_hi;
},
function(){
const toypiano_hi = (() => {
  // ミニトイピアノ 12fps・48コマ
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
  function mix(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  const RD = R("#480a16", "#7a1222", "#b21e30", "#dc2e3c", "#f45254", "#ff9692", "#ffd8d4");
  const IV = R("#7a849e", "#aab4cc", "#d8e0f0", "#f4f6fc", "#ffffff");
  const BK = R("#141522", "#26283c", "#424662", "#6e7496");
  const GD = R("#7a4a0c", "#c08218", "#f2be2c", "#ffe672", "#fffbd4");
  const WH = C("#ffffff"), INK = C("#22121e");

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const activeKey = u < 0.72 ? Math.floor((u / 0.72) * 3) : -1;
    const targetKeys = [1, 3, 5];
    const sheenPos = Math.sin(u * TAU) * 58;

    grid.fill(0);

    // 1. Four sturdy flared red lacquered wooden legs
    rect(30, 118, 44, 138, (x, y) => at(RD, cl(0.60 - (x - 30) * 0.03 - (y - 118) * 0.015, 0, 0.999), x, y));
    rect(119, 118, 133, 138, (x, y) => at(RD, cl(0.50 - (x - 119) * 0.03 - (y - 118) * 0.015, 0, 0.999), x, y));
    rect(49, 114, 59, 128, RD[1]);
    rect(104, 114, 114, 128, RD[1]);

    // 2. Upright lacquered red mini piano cabinet
    rect(29, 36, 134, 117, (x, y) => {
      const u2 = (x - 29) / 105, v2 = (y - 36) / 81;
      let k = 0.68 - u2 * 0.24 - v2 * 0.22;
      if (x < 35) k += 0.14;
      if (x > 128) k -= 0.14;
      return at(RD, cl(k, 0, 0.999), x, y);
    });

    // 3. Sloped glossy red top lid with sweeping crisp white lacquer gloss!
    for (let y = 26; y <= 46; y++) {
      const xL = Math.round(35 - (y - 26) * 0.42);
      const xR = Math.round(128 + (y - 26) * 0.42);
      for (let x = xL; x <= xR; x++) {
        let k = 0.80 - (y - 26) * 0.025 - (x - xL) * 0.002;
        if (y <= 28) k = 0.94;
        if (y === 46) k = 0.16;
        let c = at(RD, cl(k, 0, 0.999), x, y);
        const d = Math.abs((x - 81.5 + (y - 36) * 0.85) - sheenPos);
        if (d < 6.0) c = mix(c, WH, 0.88);
        else if (d < 12.0) c = mix(c, WH, 0.42);
        grid[y * S + x] = c;
      }
    }

    // 4. Front upper fallboard panel + sweeping lacquer reflection + gold crest emblem
    rect(37, 49, 126, 81, (x, y) => {
      if (x === 37 || y === 49) return RD[0];
      if (x === 126 || y === 81) return RD[4];
      const v2 = (y - 49) / 32;
      let c = at(RD, cl(0.68 - v2 * 0.24, 0, 0.999), x, y);
      const d = Math.abs((x - 81.5 + (y - 65) * 0.9) - sheenPos);
      if (d < 5.0) c = mix(c, WH, 0.65);
      else if (d < 10.0) c = mix(c, WH, 0.28);
      return c;
    });
    // Gleaming brass piping strip & crest emblem
    rect(41, 79, 122, 82, (x, y) => at(GD, y === 79 ? 0.92 : y === 82 ? 0.24 : 0.64, x, y));
    rect(72, 60, 91, 68, (x, y) => {
      if (x === 72 || y === 60 || x === 91 || y === 68) return GD[0];
      return at(GD, cl(0.88 - (y - 60) * 0.08 - (x - 72) * 0.015, 0, 0.999), x, y);
    });
    grid[62 * S + 76] = WH; grid[62 * S + 77] = WH;

    // 5. Projecting red keyboard bed frame & beveled side cheeks
    rect(21, 86, 142, 119, (x, y) => {
      const v2 = (y - 86) / 33;
      let k = 0.72 - v2 * 0.34;
      if (y <= 88) k = 0.90;
      if (x <= 25) k += 0.14;
      if (x >= 138) k -= 0.18;
      if (y >= 116) k = 0.16;
      return at(RD, cl(k, 0, 0.999), x, y);
    });

    // 6. 8 chunky white mini piano keys (3 press down sequentially!)
    const keyX0 = 31;
    const keyW = 11;
    const keyGap = 2;
    for (let k = 0; k < 8; k++) {
      const kx = keyX0 + k * (keyW + keyGap);
      const isDown = activeKey >= 0 && k === targetKeys[activeKey];
      const pressY = isDown ? 5 : 0;
      // Dark recessed slot behind/under key
      rect(kx, 88, kx + keyW - 1, 113, INK);
      // Key top face
      rect(kx, 88 + pressY, kx + keyW - 1, 108 + pressY, (x, y) => {
        if (x === kx + keyW - 1) return IV[1];
        return at(IV, isDown ? 0.56 : (y < 91 ? 0.98 : 0.80), x, y);
      });
      // Vertical front key lip
      rect(kx, 109 + pressY, kx + keyW - 1, 113 + pressY, (x, y) => at(IV, isDown ? 0.24 : 0.38, x, y));
    }

    // 7. Glossy black sharp keys resting between white keys
    const sharps = [0, 1, 3, 4, 5];
    for (const s of sharps) {
      const sx = keyX0 + s * (keyW + keyGap) + 7;
      rect(sx, 88, sx + 7, 100, (x, y) => {
        if (y === 100) return BK[0];
        if (x === sx && y < 97) return BK[2];
        if (y === 89 && x < sx + 5) return BK[3];
        return at(BK, cl(0.32 - (y - 88) * 0.02, 0, 0.999), x, y);
      });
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
return toypiano_hi;
},
function(){
const bouncyball_hi = (() => {
  // マーブルゴムボール 12fps・24コマ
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
  function mix(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  const BL = R("#144c88", "#2480cc", "#48b4f4", "#94dcff", "#d4f4ff", "#ffffff");
  const RD = R("#7a1026", "#c82238", "#f44852", "#ff9a94");
  const YL = R("#8e5e0c", "#d89a18", "#ffcf38", "#fff29c");
  const WH = C("#ffffff"), INK = C("#16162c");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;

    let cy, rx, ry;
    const r0 = 38.5;
    if (u < 0.14) {
      const k = Math.sin((u / 0.14) * Math.PI);
      rx = r0 + k * 8.2;
      ry = r0 - k * 8.2;
      cy = 98.0 + k * 5.2;
    } else {
      const k = (u - 0.14) / 0.86;
      const arc = 4 * k * (1 - k);
      cy = 98.0 - arc * 42.0;
      const vel = Math.abs(1 - 2 * k);
      rx = r0 - vel * 2.6;
      ry = r0 + vel * 2.6;
    }
    const cx = 81.5;
    const swirlRot = u * TAU;

    grid.fill(0);
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const irx = 1 / rx, iry = 1 / ry;

    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * iry;
      const ny2 = ny * ny;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * irx;
        const d2 = nx * nx + ny2;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const nz = Math.sqrt(1 - d2);
        const ang = Math.atan2(ny, nx) + swirlRot;
        const swirl = ang + d * 4.4;
        const sR = Math.sin(swirl * 2);
        const sY = Math.sin(swirl * 2 + Math.PI);

        // Translucent outer sky-blue rubber shell depth
        let baseK = 0.28 + nz * 0.44 - nx * 0.18 - ny * 0.22;
        let c;
        if (d > 0.84) {
          // Fresnel-tinted outer clear blue rim shell
          const rim = (nx < 0.15 && ny < 0.15) ? 0.22 : (nx > 0.3 && ny > 0.3 ? 0.16 : -0.18);
          c = at(BL, cl(0.46 + rim, 0, 0.999), x, y);
        } else if (sR > 0.36 && d < 0.80) {
          const depth = cl(1 - d * 0.65, 0.2, 1);
          const sr = at(RD, cl(0.32 + nz * 0.48 - nx * 0.22 - ny * 0.22, 0, 0.999), x, y);
          c = mix(at(BL, cl(baseK, 0, 0.999), x, y), sr, cl((sR - 0.36) * 2.8 * depth, 0.3, 0.92));
        } else if (sY > 0.36 && d < 0.80) {
          const depth = cl(1 - d * 0.65, 0.2, 1);
          const sy = at(YL, cl(0.34 + nz * 0.48 - nx * 0.20 - ny * 0.22, 0, 0.999), x, y);
          c = mix(at(BL, cl(baseK, 0, 0.999), x, y), sy, cl((sY - 0.36) * 2.8 * depth, 0.3, 0.92));
        } else {
          c = at(BL, cl(baseK, 0, 0.999), x, y);
        }

        // Curved crisp glossy specular highlight & secondary dot
        const hd = Math.hypot((nx + 0.36) * 1.15, (ny + 0.38) * 0.92);
        if (hd < 0.24 && nx < -0.05 && ny < -0.05) {
          c = hd < 0.15 ? WH : mix(c, WH, 0.65);
        } else if (nx > -0.68 && nx < -0.50 && ny > -0.14 && ny < 0.12) {
          c = mix(c, WH, 0.62);
        }
        // Subtle bottom-right caustic refracted rim arc
        if (d > 0.72 && d < 0.88 && nx > 0.25 && ny > 0.25) {
          c = mix(c, BL[4], 0.42);
        }
        grid[row + x] = c;
      }
    }

    // Motion streak ticks during brisk upward launch
    if (u > 0.16 && u < 0.36) {
      const sy = Math.min(S - 10, Math.round(cy + ry + 6));
      for (let i = 0; i < 6; i++) {
        grid[(sy + i) * S + 62] = i < 3 ? WH : BL[3];
        grid[(sy + i) * S + 101] = i < 3 ? WH : BL[3];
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
return bouncyball_hi;
},
function(){
const clackertoy_hi = (() => {
  // カチカチボール玩具 12fps・24コマ
  const S = 164, N = 24;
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

  const BL = R("#0e286e", "#184ea8", "#2c7ee6", "#64b6ff", "#b6e2ff");
  const RD = R("#480814", "#7e0e20", "#b81828", "#dc2a36", "#f45256", "#ff9892", "#ffe0dc");
  const ST = R("#647290", "#a6b4cc", "#dce4f4", "#ffffff");
  const YL = R("#c48814", "#f8c834", "#fff49c");
  const WH = C("#ffffff"), INK = C("#1c1428");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function line(x0, y0, x1, y1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
        grid[y * S + x] = ST[3];
        grid[y * S + x + 1] = ST[2];
        grid[(y + 1) * S + x] = ST[1];
      }
    }
  }
  function drawBall(cx, cy, glowSide) {
    const r = 18.0;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (r * r)));
        let k = 0.24 + nz * 0.40 - nx * 0.22 - ny * 0.26;
        // Subtle warm bounced red glow between colliding spheres
        if (d > r * 0.72 && ((glowSide < 0 && nx < -0.3) || (glowSide > 0 && nx > 0.3))) k += 0.14;
        // Crisp glossy curved reflection patch
        const hd = Math.hypot(nx + 0.36, ny + 0.38);
        if (hd < 0.22) k = 0.98;
        else if (hd < 0.36) k += 0.24;
        grid[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.abs(Math.sin(u * Math.PI));
    const minSep = 0.35;
    const theta = minSep + Math.pow(swing, 0.72) * 0.92;
    const len = 53.0;
    const ox = 81.5, oy = 56;
    const lx = ox - Math.sin(theta) * len, ly = oy + Math.cos(theta) * len;
    const rx = ox + Math.sin(theta) * len, ry = oy + Math.cos(theta) * len;
    const clack = theta < 0.43;

    grid.fill(0);

    // 1. Taut white braided cords
    line(ox - 3, oy, lx, ly);
    line(ox + 3, oy, rx, ry);

    // 2. Molded cobalt-blue finger ring handle with smooth torus shading
    const hCx = ox, hCy = 35;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 17.5 || d < 8.8) continue;
        const tubePos = (d - 8.8) / 8.7;
        const bump = Math.sin(tubePos * Math.PI);
        const lit = (-dx * 0.48 - dy * 0.78) / 17.5;
        const x = Math.round(hCx + dx), y = Math.round(hCy + dy);
        grid[y * S + x] = at(BL, cl(0.32 + bump * 0.36 + lit * 0.32, 0, 0.999), x, y);
      }
    }
    // Connector hub collar beneath ring
    for (let y = 50; y <= 60; y++) {
      for (let x = Math.round(ox - 9); x <= Math.round(ox + 9); x++) {
        const u2 = (x - (ox - 9)) / 18;
        grid[y * S + x] = at(BL, cl(0.76 - Math.abs(u2 - 0.32) * 0.95 - (y === 60 ? 0.24 : 0), 0, 0.999), x, y);
      }
    }

    // 3. Two glossy vivid red resin clacker spheres
    drawBall(lx, ly, 1);
    drawBall(rx, ry, -1);

    // 4. Crisp golden-white impact clack sparks at collision!
    if (clack) {
      const mx = Math.round(ox), my = Math.round((ly + ry) * 0.5);
      for (let i = 0; i < 8; i++) {
        grid[(my - 21 - i) * S + mx] = i < 4 ? WH : YL[2];
        grid[(my + 21 + i) * S + mx] = i < 4 ? WH : YL[2];
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          grid[(my - 19 - i) * S + (mx + s * (5 + i))] = i < 3 ? WH : YL[1];
          grid[(my + 19 + i) * S + (mx + s * (5 + i))] = i < 3 ? WH : YL[1];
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
return clackertoy_hi;
},
function(){
const stackingrings_hi = (() => {
  // 輪積みタワー 12fps・48コマ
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
  function grain(x, y, fy, fx) { return 0.5 + 0.5 * Math.sin(y * fy + 4.2 * vn(x * fx, y * fx * 0.35)); }

  const WD = R("#522e14", "#865226", "#bc7e40", "#e2ac68", "#f6d292", "#fff0ca");
  const BL = R("#102868", "#1a4ca8", "#2c82e8", "#68b8ff", "#bce6ff");
  const GN = R("#0e4422", "#187640", "#2ebe62", "#6ee48c", "#c0fad0");
  const YL = R("#7a4a0c", "#c08016", "#f4be2c", "#ffe66c", "#fffbd0");
  const OR = R("#642008", "#aa3e10", "#ec721e", "#ffa644", "#ffdaa0");
  const RD = R("#520a18", "#8e1628", "#ce2436", "#f6585c", "#ffb2ae");
  const WH = C("#ffffff"), INK = C("#221626");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function drawTorus(buf, cx, cy, rx, ry, thick, ramp, holeRx, holeRy, showHole) {
    // 1. Curved vertical side wall
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      const botY = cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry;
      for (let yy = Math.round(botY); yy <= Math.round(botY + thick); yy++) {
        const x = Math.round(cx + dx);
        if (x < 3 || yy < 3 || x >= S - 3 || yy >= S - 3) continue;
        const u2 = dx / rx;
        const v2 = (yy - botY) / thick;
        let k = 0.56 - u2 * 0.28 - v2 * 0.34;
        if (v2 > 0.85) k -= 0.16;
        buf[yy * S + x] = at(ramp, cl(k, 0, 0.999), x, yy);
      }
    }
    // 2. Plump rounded top ring surface with crisp specular arc
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        const dh = (dx * dx) / (holeRx * holeRx) + (dy * dy) / (holeRy * holeRy);
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (dh < 1.0) {
          if (showHole) buf[y * S + x] = 0;
          continue;
        }
        const nx = dx / rx, ny = dy / ry;
        const tubePos = (Math.sqrt(d) - Math.sqrt((holeRx * holeRx) / (rx * rx))) / (1 - Math.sqrt((holeRx * holeRx) / (rx * rx)));
        const dome = Math.sin(cl(tubePos, 0, 1) * Math.PI);
        let k = 0.42 + dome * 0.34 - nx * 0.18 - ny * 0.24;
        if (nx > -0.58 && nx < -0.22 && ny > 0.10 && ny < 0.58 && dome > 0.55) {
          buf[y * S + x] = dome > 0.82 ? WH : ramp[4];
          continue;
        }
        buf[y * S + x] = at(ramp, cl(k, 0, 0.999), x, y);
      }
    }
  }

  function drawPeg(buf, cx, yTop, yBot) {
    for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
      for (let dx = -9.5; dx <= 9.5; dx++) {
        const x = Math.round(cx + dx);
        const u2 = (dx + 9.5) / 19;
        const gr = (grain(y, x, 0.7, 0.08) - 0.5) * 0.14;
        buf[y * S + x] = at(WD, cl(0.84 - Math.abs(u2 - 0.30) * 1.15 + gr, 0, 0.999), x, y);
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -9.5; dx <= 9.5; dx++) {
        if ((dx * dx) / 90 + (dy * dy) / 22 <= 1.0) {
          const x = Math.round(cx + dx), y = Math.round(yTop + dy);
          buf[y * S + x] = at(WD, cl(0.80 - dy * 0.06 - dx * 0.025, 0, 0.999), x, y);
        }
      }
    }
  }

  // --- Static Wooden Base & Lower 4 Stacking Rings ---
  const cx = 81.5;
  // Round natural wood base disc
  for (let dx = -59; dx <= 59; dx++) {
    const botY = 126 + Math.sqrt(Math.max(0, 1 - (dx * dx) / (59 * 59))) * 15.0;
    for (let y = 126; y <= Math.round(botY + 8); y++) {
      const x = Math.round(cx + dx);
      const u2 = dx / 59, v2 = (y - botY) / 8;
      base[y * S + x] = at(WD, cl(0.56 - u2 * 0.28 - Math.max(0, v2) * 0.34 + (grain(x, y, 0.8, 0.04) - 0.5) * 0.14, 0, 0.999), x, y);
    }
  }
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -59; dx <= 59; dx++) {
      if ((dx * dx) / (59 * 59) + (dy * dy) / (16 * 16) <= 1.0) {
        const x = Math.round(cx + dx), y = Math.round(126 + dy);
        base[y * S + x] = at(WD, cl(0.76 - dy * 0.015 - dx * 0.004 + (grain(x, y, 0.75, 0.04) - 0.5) * 0.14, 0, 0.999), x, y);
      }
    }
  }

  const rings = [
    [114, 52.0, 14.2, 13, BL],
    [98, 44.5, 12.6, 13, GN],
    [82, 37.0, 11.0, 13, YL],
    [66, 30.0, 9.5, 13, OR]
  ];
  for (const [y, rx, ry, th, ramp] of rings) {
    drawTorus(base, cx, y, rx, ry, th, ramp, 10.5, 4.4, false);
  }
  drawPeg(base, cx, 35, 67);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let lift = 0, wobble = 0;
    if (u < 0.22) lift = Math.sin((u / 0.22) * Math.PI * 0.5) * 30;
    else if (u < 0.64) {
      lift = 30 + Math.sin(((u - 0.22) / 0.42) * Math.PI * 2) * 3.5;
      wobble = Math.sin(((u - 0.22) / 0.42) * Math.PI * 4) * 5.0;
    } else if (u < 0.84) {
      const k = (u - 0.64) / 0.20;
      lift = (1 - k * k) * 30;
    } else if (u < 0.92) {
      lift = Math.sin(((u - 0.84) / 0.08) * Math.PI) * 5.0;
    }

    work.set(base);
    const rY = 53 - lift;
    const rX = cx + wobble;
    drawTorus(work, rX, rY, 23.0, 8.2, 11, RD, 10.2, 3.8, lift > 6);
    if (lift < 16) {
      drawPeg(work, cx, 35, Math.min(54, rY + 2));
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
return stackingrings_hi;
},
function(){
const shapesorter_hi = (() => {
  // 型はめパズルボックス 12fps・48コマ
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

  const WD = R("#522e14", "#865226", "#ba7c3e", "#dfa862", "#f4ce8c", "#fce8be");
  const CAV = R("#1a100c", "#2d1c14", "#462c1e", "#6a442a");
  const RD = R("#4e0a18", "#881224", "#c82234", "#f04c52", "#ff9692", "#ffe0dc");
  const WH = C("#ffffff"), INK = C("#221622");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function starTest(dx, dy, rOuter, rInner) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sector = Math.PI * 2 / 5;
    const sect = ((a % sector) + sector) % sector;
    const half = Math.PI / 5;
    const t = Math.abs(sect - half) / half;
    const rLimit = rInner + (rOuter - rInner) * t;
    return Math.hypot(dx, dy) <= rLimit;
  }

  // --- Static 3/4 Isometric Natural Wood Cube with 3 Cutout Holes ---
  const cx = 81.5, yTopMid = 46, hw = 52, hh = 21.0, faceH = 56;

  // 1. Top diamond face with recessed 5-point star cutout!
  for (let y = yTopMid; y <= yTopMid + hh * 2; y++) {
    const f = (y - yTopMid) / (hh * 2);
    const span = hw * (f < 0.5 ? f * 2 : (1 - f) * 2);
    for (let x = Math.round(cx - span); x <= Math.round(cx + span); x++) {
      const gr = (grain(x, y + x * 0.4, 0.72, 0.04) - 0.5) * 0.16;
      const edge = Math.abs(Math.abs(x - cx) - span) < 2.2 || y < yTopMid + 2 || y > yTopMid + hh * 2 - 2;
      let c = at(WD, cl((edge ? 0.94 : 0.80) + gr - (x - cx) * 0.002, 0, 0.999), x, y);
      // Recessed star socket hole
      if (starTest(x - cx, (y - (yTopMid + hh)) * 2.0, 23.5, 9.8)) {
        const innerWall = starTest(x - cx, (y - (yTopMid + hh) - 3.6) * 2.0, 23.5, 9.8);
        c = innerWall ? CAV[0] : CAV[2];
      }
      base[y * S + x] = c;
    }
  }

  // 2. Left front face (medium warm wood with recessed CIRCLE hole!)
  for (let x = Math.round(cx - hw); x <= Math.round(cx); x++) {
    const f = (x - (cx - hw)) / hw;
    const y0 = Math.round(yTopMid + hh + f * hh);
    const y1 = y0 + faceH;
    for (let y = y0; y <= y1; y++) {
      const gr = (grain(x, y - x * 0.3, 0.75, 0.04) - 0.5) * 0.16;
      let k = 0.62 + gr - (y - y0) * 0.002;
      if (x <= cx - hw + 2 || y <= y0 + 1) k += 0.22;
      if (x >= cx - 2 || y >= y1 - 2) k -= 0.22;
      let c = at(WD, cl(k, 0, 0.999), x, y);
      const lx = x - (cx - 27), ly = y - (y0 + 31);
      if (Math.hypot(lx * 1.15, ly) <= 13.8) {
        c = Math.hypot((lx - 3.2) * 1.15, ly - 3.2) <= 12.8 ? CAV[0] : CAV[2];
      }
      base[y * S + x] = c;
    }
  }

  // 3. Right front face (shaded deeper wood with recessed TRIANGLE hole!)
  for (let x = Math.round(cx); x <= Math.round(cx + hw); x++) {
    const f = (x - cx) / hw;
    const y0 = Math.round(yTopMid + hh * 2 - f * hh);
    const y1 = y0 + faceH;
    for (let y = y0; y <= y1; y++) {
      const gr = (grain(x, y + x * 0.3, 0.75, 0.04) - 0.5) * 0.16;
      let k = 0.42 + gr - (y - y0) * 0.002;
      if (y <= y0 + 1) k += 0.18;
      if (x >= cx + hw - 2 || y >= y1 - 2) k -= 0.20;
      let c = at(WD, cl(k, 0, 0.999), x, y);
      const lx = x - (cx + 27), ly = y - (y0 + 31);
      if (ly >= -13 && ly <= 12 && Math.abs(lx) <= (ly + 13) * 0.62) {
        c = (lx > -6.5 && ly > -9) ? CAV[0] : CAV[2];
      }
      base[y * S + x] = c;
    }
  }

  // Crisp corner seam line
  for (let i = 0; i <= faceH; i++) {
    base[Math.round(yTopMid + hh * 2 + i) * S + Math.round(cx)] = WD[0];
    base[Math.round(yTopMid + hh * 2 + i) * S + Math.round(cx) - 1] = WD[4];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let drop = 0;
    if (u < 0.30) drop = u / 0.30;
    else if (u < 0.55) drop = 1;
    else if (u < 0.85) drop = 1 - (u - 0.55) / 0.30;
    const ease = drop * drop * (3 - 2 * drop);
    const starY = 23 + ease * 43.0;

    work.set(base);

    // Glossy beveled red wooden star block floating -> snapping into top star hole!
    const visSide = Math.round((1 - ease) * 12);
    if (visSide > 0) {
      for (let sy = Math.round(starY + visSide); sy >= Math.round(starY + 1); sy--) {
        for (let dy = -13; dy <= 13; dy++) {
          for (let dx = -22; dx <= 22; dx++) {
            if (starTest(dx, dy * 2.0, 21.6, 8.8)) {
              const x = Math.round(cx + dx), y = sy + dy;
              if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
                work[y * S + x] = at(RD, cl(sy > starY + visSide - 3 ? 0.16 : 0.36 - dx * 0.012, 0, 0.999), x, y);
              }
            }
          }
        }
      }
    }
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        if (starTest(dx, dy * 2.0, 21.6, 8.8)) {
          const x = Math.round(cx + dx), y = Math.round(starY + dy);
          if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
            let k = 0.60 - dx * 0.018 - dy * 0.042;
            if (dx > -7 && dx < -1 && dy > -6 && dy < -1) k = 0.96;
            work[y * S + x] = at(RD, cl(k, 0, 0.999), x, y);
          }
        }
      }
    }
    // Sparkle ticks when star snaps snugly into the wooden socket!
    if (ease > 0.92 && (t % 6) < 3) {
      const sy = Math.round(starY);
      for (let i = 0; i < 5; i++) {
        work[(sy - 4) * S + (54 - i)] = WH;
        work[(sy - 4) * S + (109 + i)] = WH;
        work[(sy - 14 - i) * S + 81] = WH;
      }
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
return shapesorter_hi;
},
function(){
const beadcoaster_hi = (() => {
  // ルーピングビーズ玩具 12fps・48コマ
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

  const WD = R("#522e14", "#865226", "#bc7e40", "#e2ac68", "#f6d292", "#fff0ca");
  const RD = R("#4e0a18", "#881224", "#ce2436", "#f65a5e", "#ffb6b2");
  const BL = R("#102868", "#1a4ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const YL = R("#7a4a0c", "#c08218", "#f4be2c", "#ffe66c", "#fffbd0");
  const GN = R("#0e4422", "#187640", "#2ebe62", "#6ee48c", "#c0fad0");
  const PK = R("#7a284e", "#be4674", "#ee76a4", "#ffc2d8");
  const GD = R("#7a4a0c", "#c48418", "#f4c438", "#fff09c");
  const WH = C("#ffffff"), INK = C("#221626");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function ell(buf, cx, cy, rx, ry, fn) {
    const isF = typeof fn === "function";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        buf[y * S + x] = isF ? fn(x, y, nx, ny, Math.sqrt(1 - d)) : fn;
      }
    }
  }
  function drawBead(buf, cx, cy, r, ramp) {
    ell(buf, cx, cy, r + 1.4, r + 1.4, INK);
    ell(buf, cx, cy, r, r, (x, y, nx, ny, nz) => {
      let k = 0.34 + nz * 0.46 - nx * 0.24 - ny * 0.28;
      if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) return WH;
      return at(ramp, cl(k, 0, 0.999), x, y);
    });
  }

  const redPt = (f) => [
    39 + f * 86,
    114 - Math.sin(f * Math.PI) * 74 - Math.sin(f * Math.PI * 3) * 16.5
  ];
  const bluePt = (f) => [
    35 + f * 94,
    122 - Math.sin(f * Math.PI) * 48 + Math.cos(f * Math.PI * 3 - 0.6) * 19.0
  ];
  function drawWire(buf, ptFn, ramp) {
    for (let i = 0; i <= 280; i++) {
      const [x, y] = ptFn(i / 280);
      ell(buf, x, y, 4.4, 4.4, (px0, py0, nx, ny, nz) =>
        at(ramp, cl(0.32 + nz * 0.44 - ny * 0.30 - nx * 0.14, 0, 0.999), px0, py0));
    }
  }

  // --- Static Wooden Base, Anchor Collars & Fixed Wire Tracks ---
  const bCx = 81.5, bCy = 122.0;
  for (let dx = -61; dx <= 61; dx++) {
    const botY = bCy + Math.sqrt(Math.max(0, 1 - (dx * dx) / (61 * 61))) * 17.5;
    for (let y = Math.round(bCy); y <= Math.round(botY + 9); y++) {
      const x = Math.round(bCx + dx);
      const u2 = dx / 61, v2 = (y - botY) / 9;
      base[y * S + x] = at(WD, cl(0.56 - u2 * 0.28 - Math.max(0, v2) * 0.34 + (grain(x, y, 0.8, 0.04) - 0.5) * 0.14, 0, 0.999), x, y);
    }
  }
  for (let dy = -18; dy <= 18; dy++) {
    for (let dx = -61; dx <= 61; dx++) {
      if ((dx * dx) / (61 * 61) + (dy * dy) / (18 * 18) <= 1.0) {
        const x = Math.round(bCx + dx), y = Math.round(bCy + dy);
        base[y * S + x] = at(WD, cl(0.76 - dy * 0.015 - dx * 0.004 + (grain(x, y, 0.75, 0.04) - 0.5) * 0.14, 0, 0.999), x, y);
      }
    }
  }
  // Red back track & brass base anchor collars
  drawWire(base, redPt, RD);
  for (const [ax, ay] of [[39, 114], [125, 114]]) {
    ell(base, ax, ay, 5.2, 3.8, (x, y, nx, ny, nz) => at(GD, cl(0.42 + nz * 0.48 - ny * 0.22, 0, 0.999), x, y));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yPos = 0.16 + (Math.sin(u * TAU) * 0.5 + 0.5) * 0.70;
    const pPos = 0.26 + (Math.sin(u * TAU + 2.0) * 0.5 + 0.5) * 0.48;
    const gPos = 0.84 - (Math.sin(u * TAU + 0.8) * 0.5 + 0.5) * 0.70;

    work.set(base);

    // Sliding pink & yellow beads riding the red back track
    const [px1, py1] = redPt(pPos);
    const [yx, yy] = redPt(yPos);
    drawBead(work, px1, py1, 9.2, PK);
    drawBead(work, yx, yy, 11.2, YL);

    // Front blue wire track & anchor collars
    drawWire(work, bluePt, BL);
    for (const [ax, ay] of [[35, 122], [129, 122]]) {
      ell(work, ax, ay, 5.2, 3.8, (x, y, nx, ny, nz) => at(GD, cl(0.42 + nz * 0.48 - ny * 0.22, 0, 0.999), x, y));
    }

    // Sliding green bead & parked yellow bead on front blue track
    const [bx, by] = bluePt(0.11);
    const [gx, gy] = bluePt(gPos);
    drawBead(work, bx, by, 9.0, YL);
    drawBead(work, gx, gy, 11.2, GN);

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
return beadcoaster_hi;
}
]);
