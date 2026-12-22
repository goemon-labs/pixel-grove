window.pixelBatch("3641-hi",[
function(){
const drinkingbird_hi = (() => {
  // 水飲み鳥のおもちゃ 12fps・48コマ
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

  const RD = R("#520a18", "#8e1628", "#ce2438", "#f45458", "#ff9a96", "#ffe0dc");
  const GL = R("#5a8ea8", "#8ec4dc", "#c4e8f8", "#ebf8ff", "#ffffff");
  const BL = R("#0e286e", "#184ea8", "#2c82e8", "#6cbaff", "#c2e8ff");
  const GD = R("#7a4a0c", "#b87a16", "#eab428", "#ffe064", "#fff8c4");
  const DK = R("#1a1c2c", "#32364e", "#565e80");
  const WH = C("#ffffff"), INK = C("#1a1426");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  const pivX = 76, pivY = 90;

  function seg(buf, x0, y0, x1, y1, r, ramp) {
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
        const s = (qx * -dy + qy * dx) / (L * r);
        buf[y * S + x] = at(ramp, cl(0.76 - Math.abs(s + 0.30) * 1.1, 0, 0.999), x, y);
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

  // --- Static Blue Stand Base & Brass A-Frame Legs ---
  for (let y = 132; y <= 141; y++) {
    for (let x = 44; x <= 108; x++) {
      const u = (x - 44) / 64, v = (y - 132) / 9;
      let k = 0.84 - v * 0.56 - u * 0.16;
      if (y === 132) k = 0.94;
      if (y === 141) k = 0.14;
      base[y * S + x] = at(BL, cl(k, 0, 0.999), x, y);
    }
  }
  seg(base, 54, 133, pivX - 4, pivY, 2.8, GD);
  seg(base, 98, 133, pivX + 4, pivY, 2.8, GD);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let bow = 0, liqLevel = 0.25;
    if (u < 0.55) {
      const k = u / 0.55;
      bow = Math.pow(k, 1.35);
      liqLevel = 0.22 + k * 0.72;
    } else if (u < 0.68) {
      bow = 1.0;
      liqLevel = 0.94;
    } else {
      const k = (u - 0.68) / 0.32;
      bow = Math.max(0, 1 - Math.sin(k * Math.PI * 0.5) * 1.05);
      if (u > 0.90) bow = Math.sin(((u - 0.90) / 0.10) * Math.PI) * -0.08;
      liqLevel = 0.94 - k * 0.72;
    }
    const ang = bow * 1.15;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    work.set(base);
    function bput(lx, ly, c) {
      const x = Math.round(pivX + lx * ca - ly * sa);
      const y = Math.round(pivY + lx * sa + ly * ca);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) work[y * S + x] = c;
    }

    // 1. Classic red tail feather fan attached behind lower bulb
    for (let i = 0; i <= 26; i++) {
      const lx = -13 - i * 0.92, ly = 15 - i * 0.58;
      for (let w = -5; w <= 5; w++) {
        bput(lx, ly + w, at(RD, cl(0.76 - (w + 5) * 0.065, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly + w)));
      }
    }

    // 2. Lower round blown-glass bulb with world-horizontal sloshing red liquid!
    const bulbFill = 1.0 - Math.max(0, liqLevel - 0.15) * 0.82;
    const rB = 18.0;
    for (let ly = 4; ly <= 41; ly++) {
      for (let lx = -18; lx <= 18; lx++) {
        const dy = ly - 22.5;
        const d = Math.hypot(lx, dy);
        if (d > rB) continue;
        const nx = lx / rB, ny = dy / rB, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (rB * rB)));
        const wy = lx * sa + dy * ca;
        const isLiq = wy > 16.0 - bulbFill * 30.5;
        let c;
        if (isLiq) {
          let k = 0.28 + nz * 0.44 - nx * 0.22 - ny * 0.22;
          if (Math.abs(wy - (16.0 - bulbFill * 30.5)) < 1.6) k = 0.86;
          c = at(RD, cl(k, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        } else {
          let k = 0.56 + nz * 0.24 - nx * 0.24 - ny * 0.20;
          if (d > rB - 2.6) k = nx + ny < 0 ? 0.92 : 0.14;
          c = at(GL, cl(k, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        }
        if (lx >= -10 && lx <= -7 && dy >= -9 && dy <= 5) c = WH;
        bput(lx, ly, c);
      }
    }

    // 3. Slender blown-glass neck tube with rising red liquid column
    for (let ly = -35; ly <= 9; ly++) {
      const tubeFill = liqLevel > 0.25 && ((9 - ly) / 44) <= (liqLevel - 0.15) / 0.80;
      for (let lx = -5; lx <= 5; lx++) {
        const u2 = (lx + 5) / 10;
        const k = 0.86 - Math.abs(u2 - 0.28) * 1.15;
        bput(lx, ly, at(tubeFill ? RD : GL, cl(k, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }

    // 4. Round blown-glass head bulb filling near peak bow!
    const rH = 15.2;
    for (let ly = -56; ly <= -24; ly++) {
      for (let lx = -16; lx <= 16; lx++) {
        const dy = ly + 40;
        const d = Math.hypot(lx, dy);
        if (d > rH) continue;
        const nx = lx / rH, ny = dy / rH, nz = Math.sqrt(Math.max(0, 1 - (d * d) / (rH * rH)));
        const headFull = liqLevel > 0.72 && (ly > -26 - (liqLevel - 0.72) * 72);
        let c;
        if (headFull) {
          c = at(RD, cl(0.28 + nz * 0.44 - nx * 0.24 - ny * 0.22, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        } else {
          let k = 0.60 + nz * 0.24 - nx * 0.24 - ny * 0.20;
          if (d > rH - 2.4) k = nx + ny < 0 ? 0.92 : 0.14;
          c = at(GL, cl(k, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly));
        }
        if (lx >= -9 && lx <= -6 && dy >= -8 && dy <= 0) c = WH;
        bput(lx, ly, c);
      }
    }

    // 5. Pointed red fuzzy beak + glossy round eye
    for (let lx = 11; lx <= 30; lx++) {
      const hw = 6.8 * (1 - (lx - 11) / 21.0);
      for (let ly = -40 - Math.ceil(hw); ly <= -40 + Math.ceil(hw); ly++) {
        const v = (ly - (-40 - hw)) / Math.max(1, hw * 2);
        bput(lx, ly, at(RD, cl(0.84 - v * 0.56, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }
    for (let dy = -2.4; dy <= 2.4; dy++) for (let dx = -2.4; dx <= 2.4; dx++) if (dx * dx + dy * dy <= 5.6) bput(6 + dx, -44 + dy, INK);
    bput(5.2, -44.8, WH);

    // 6. Jaunty tiny crimson top hat with charcoal hatband!
    for (let ly = -58; ly <= -54; ly++) {
      for (let lx = -16; lx <= 16; lx++) {
        bput(lx, ly, at(RD, cl(0.76 - lx * 0.025 - (ly + 58) * 0.10, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }
    for (let ly = -73; ly <= -57; ly++) {
      for (let lx = -10; lx <= 10; lx++) {
        const u2 = (lx + 10) / 20;
        const onBand = ly >= -62 && ly <= -58;
        bput(lx, ly, at(onBand ? DK : RD, cl(0.82 - Math.abs(u2 - 0.30) * 1.1, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }

    // 7. Stationary brass metal clamp collar & pivot pin
    ell(work, pivX, pivY, 7.6, 7.6, INK);
    ell(work, pivX, pivY, 6.0, 6.0, (x, y, nx, ny, nz) => at(GD, cl(0.42 + nz * 0.48 - nx * 0.24 - ny * 0.24, 0, 0.999), x, y));
    work[(pivY - 2) * S + (pivX - 2)] = WH;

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
return drinkingbird_hi;
},
function(){
const sandcastlekit_hi = (() => {
  // 砂場バケツセット 12fps・48コマ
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

  const RD = R("#520a18", "#8e1628", "#ce2438", "#f45458", "#ff9a96", "#ffe0dc");
  const YL = R("#7a4a0c", "#c08216", "#f4c02e", "#ffe66c", "#fffbd0");
  const BL = R("#144e88", "#2484cc", "#4ab6f4", "#98dcff", "#daf5ff");
  const GN = R("#0e4422", "#187640", "#2ebe62", "#6ee48c", "#c0fad0");
  const WH = R("#8e9ab6", "#c4cee4", "#ffffff");
  const INK = C("#201428");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function starTest(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sector = TAU / 5;
    const sect = ((a % sector) + sector) % sector;
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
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
    const handleSway = Math.sin(u * TAU) * 5.8;
    const shovelTilt = Math.sin(u * TAU) * 0.08 - 0.30;
    const sheenPos = Math.sin(u * TAU) * 32;

    grid.fill(0);

    // 1. Sky-blue plastic toy rake sticking up from back-right!
    for (let i = 0; i <= 72; i++) {
      const rx = 95 + i * 0.30, ry = 76 - i * 0.72;
      for (let d = -4.5; d <= 4.5; d += 0.8) {
        const x = Math.round(rx + d), y = Math.round(ry);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
          grid[y * S + x] = at(BL, cl(0.84 - Math.abs((d + 4.5) / 9 - 0.30) * 1.1, 0, 0.999), x, y);
        }
      }
    }
    // Curved blue rake head & 4 rounded prongs at top-right!
    const rcx = 118, rcy = 25;
    for (let dx = -16; dx <= 16; dx++) {
      for (let dy = 3; dy <= 8; dy++) {
        grid[(rcy + dy) * S + (rcx + dx)] = at(BL, cl(0.84 - (dy - 3) * 0.14, 0, 0.999), rcx + dx, rcy + dy);
      }
    }
    for (const pxOff of [-14, -5, 5, 14]) {
      for (let dy = -9; dy <= 4; dy++) {
        for (let dx = -2.2; dx <= 2.2; dx += 0.8) {
          grid[(rcy + dy) * S + Math.round(rcx + pxOff + dx)] = at(BL, cl(0.86 - (dx + 2.2) * 0.12 - (dy + 9) * 0.02, 0, 0.999), Math.round(rcx + pxOff + dx), rcy + dy);
        }
      }
    }

    // 2. Gleaming tilting yellow beach shovel sticking up left!
    const sCx = 59, sCy = 66;
    const cs = Math.cos(shovelTilt), ss = Math.sin(shovelTilt);
    function sput(lx, ly, c) {
      const x = Math.round(sCx + lx * cs - ly * ss);
      const y = Math.round(sCy + lx * ss + ly * cs);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
    }
    // Rounded shovel scoop blade
    for (let ly = -43; ly <= -11; ly++) {
      const hw = ly < -31 ? Math.sqrt(Math.max(0, 1 - ((ly + 31) / 12.5) * ((ly + 31) / 12.5))) * 14.5 : 13.5;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const u2 = (lx + hw) / Math.max(1, hw * 2);
        let c = at(YL, cl(0.82 - Math.abs(u2 - 0.30) * 1.15 - (Math.abs(lx) < hw * 0.65 && ly > -36 ? 0.12 : 0), 0, 0.999), Math.round(sCx + lx), Math.round(sCy + ly));
        if (Math.abs((ly + 27) - sheenPos * 0.35) < 3.5) c = mix(c, WH[2], 0.72);
        sput(lx, ly, c);
      }
    }
    // Shovel shaft stem
    for (let ly = -12; ly <= 32; ly++) {
      for (let lx = -4.5; lx <= 4.5; lx++) {
        const u2 = (lx + 4.5) / 9;
        sput(lx, ly, at(YL, cl(0.86 - Math.abs(u2 - 0.30) * 1.1, 0, 0.999), Math.round(sCx + lx), Math.round(sCy + ly)));
      }
    }

    // 3. Tapered glossy crimson plastic beach bucket!
    const bCx = 79.5, bTop = 64, bBot = 132;
    // Bucket dark interior opening
    ell(bCx, bTop, 42.5, 11.5, RD[0]);
    // Front tapered wall with molded upper lip collar & glossy vertical sheen
    for (let y = bTop; y <= bBot; y++) {
      const f = (y - bTop) / (bBot - bTop);
      const rx = 42.5 - f * 10.0;
      const curve = 12.2 - f * 2.6;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * curve;
        const x = Math.round(bCx + dx), yy = Math.round(y + yOff);
        const u2 = (dx + rx) / (rx * 2);
        let k = 0.78 - Math.abs(u2 - 0.28) * 1.12;
        if (y <= bTop + 7) k += 0.14;
        else if (y <= bTop + 10) k -= 0.26;
        if (y >= bBot - 4) k -= 0.24;
        let c = at(RD, cl(k, 0, 0.999), x, yy);
        if (u2 > 0.17 && u2 < 0.25 && y > bTop + 12 && y < bBot - 10) c = mix(c, WH[2], 0.55);
        grid[yy * S + x] = c;
      }
    }
    // White swaying carry handle draped across front of bucket
    for (let i = 0; i <= 110; i++) {
      const a = Math.PI * (i / 110);
      const hx = bCx - Math.cos(a) * 43.0;
      const hy = bTop + 7 + Math.sin(a) * (38.0 + handleSway);
      ell(hx, hy, 2.8, 2.8, (x, y, nx, ny) => at(WH, cl(0.84 - ny * 0.45, 0, 0.999), x, y));
    }
    // Yellow round pivot bosses on bucket sides
    for (const sx of [bCx - 42.5, bCx + 42.5]) {
      ell(sx, bTop + 7, 5.8, 5.8, INK);
      ell(sx, bTop + 7, 4.4, 4.4, (x, y, nx, ny, nz) => at(YL, cl(0.45 + nz * 0.46 - nx * 0.2 - ny * 0.22, 0, 0.999), x, y));
    }

    // 4. Chunky green 3D star sand mold sitting in front-right!
    const mCx = 117, mCy = 123;
    for (let yOff = 7; yOff >= 0; yOff--) {
      for (let dy = -15; dy <= 15; dy++) {
        for (let dx = -22; dx <= 22; dx++) {
          if (starTest(dx, dy * 1.6, 21.0, 9.4)) {
            const x = mCx + dx, y = mCy + dy + yOff;
            if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
              grid[y * S + x] = yOff === 0 ? at(GN, cl(0.76 - dy * 0.03 - dx * 0.015, 0, 0.999), x, y) : at(GN, cl(0.32 - yOff * 0.03, 0, 0.999), x, y);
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
return sandcastlekit_hi;
},
function(){
const bathduck_hi = (() => {
  // お風呂のアヒル玩具 12fps・36コマ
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

  const YL = R("#7a4408", "#bc7810", "#eaad1e", "#ffd638", "#ffec80", "#fffbd4");
  const OR = R("#642008", "#a83e10", "#e66e1e", "#ffa244", "#ffd898");
  const DT = R("#2268a8", "#50aaf0", "#a6e0ff");
  const WH = C("#ffffff"), INK_D = C("#221828"), INK_W = C("#4a2c14");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * TAU) * 0.085;
    const bobY = Math.sin(u * TAU + 0.6) * 4.5;
    const pivX = 80, pivY = 95 + bobY;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    grid.fill(0);
    function dput(lx, ly, c) {
      const x = Math.round(pivX + lx * ct - ly * st);
      const y = Math.round(pivY + lx * st + ly * ct);
      if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) grid[y * S + x] = c;
    }

    // 1. Perky upturned yellow rubber duck tail on back-left
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const rx = -34 - f * 20, ry = 4 - f * 27;
      const rad = 11.4 - f * 6.5;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (d * d) / (rad * rad)));
          dput(rx + dx, ry + dy, at(YL, cl(0.42 + nz * 0.44 - (dy / rad) * 0.28, 0, 0.999), Math.round(pivX + rx + dx), Math.round(pivY + ry + dy)));
        }
      }
    }

    // 2. Plump flat-bottomed glossy yellow vinyl rubber ducky body!
    for (let ly = -18; ly <= 32; ly++) {
      for (let lx = -49; lx <= 45; lx++) {
        const nx = lx / 46.5, ny = (ly - 6.5) / 30.5;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let k = 0.42 + nz * 0.46 - nx * 0.14 - ny * 0.30;
        if (ly > 27) k -= 0.18;
        dput(lx, ly, at(YL, cl(k, 0, 0.999), Math.round(pivX + lx), Math.round(pivY + ly)));
      }
    }

    // 3. Plump shiny rounded head positioned forward-right
    const hx = 20, hy = -27;
    for (let dy = -29; dy <= 29; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const nx = dx / 29.0, ny = dy / 27.5;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let k = 0.42 + nz * 0.48 - nx * 0.14 - ny * 0.34;
        if (Math.hypot(nx + 0.38, ny + 0.42) < 0.24) k = 0.98;
        dput(hx + dx, hy + dy, at(YL, cl(k, 0, 0.999), Math.round(pivX + hx + dx), Math.round(pivY + hy + dy)));
      }
    }
    // Crisp vinyl glossy white highlight arc on forehead
    for (let i = -4; i <= 4; i++) {
      dput(hx - 12 + i * 1.4, hy - 16 + i * i * 0.22, WH);
      dput(hx - 12 + i * 1.4, hy - 15 + i * i * 0.22, WH);
    }

    // 4. Sculpted glossy body wing contour & shine!
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -22; dx <= 20; dx++) {
        const nx = dx / 21.5, ny = dy / 15.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.80 && ny > -0.15) {
          dput(-7 + dx, 9 + dy, INK_W);
        } else {
          const nz = Math.sqrt(1 - d);
          let k = 0.44 + nz * 0.44 - ny * 0.30 - nx * 0.10;
          if (nx > -0.68 && nx < -0.22 && ny > -0.58 && ny < -0.25) k = 0.98;
          dput(-7 + dx, 9 + dy, at(YL, cl(k, 0, 0.999), Math.round(pivX - 7 + dx), Math.round(pivY + 9 + dy)));
        }
      }
    }

    // 5. Adorable glossy orange rubber two-part bill facing right!
    for (let dx = 0; dx <= 27; dx++) {
      const f = dx / 27;
      const yT = -4.5 + Math.pow(f, 1.5) * 3.0;
      const yB = 11.5 - Math.pow(f, 2.0) * 4.5;
      for (let dy = Math.floor(yT); dy <= Math.ceil(yB); dy++) {
        const v = (dy - yT) / Math.max(1, yB - yT);
        let k = 0.88 - v * 0.62 - f * 0.10;
        if (Math.abs(dy - 4) < 1.0 && dx < 21) k = 0.16;
        else if (dy < -1 && dx > 4 && dx < 18) k = 0.98;
        dput(hx + 22 + dx, hy + 4 + dy, at(OR, cl(k, 0, 0.999), Math.round(pivX + hx + 22 + dx), Math.round(pivY + hy + 4 + dy)));
      }
    }

    // 6. Big sparkling cute dark button eye!
    for (let dy = -6.5; dy <= 6.5; dy++) {
      for (let dx = -6.5; dx <= 6.5; dx++) {
        if (dx * dx + dy * dy <= 38) dput(hx + 9 + dx, hy - 4 + dy, INK_D);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.2) dput(hx + 6.5 + dx, hy - 6.5 + dy, WH);
    dput(hx + 11.5, hy - 1.5, DT[2]); dput(hx + 12.2, hy - 1.5, DT[2]);

    // 7. Tiny sky-blue glossy water droplet jumping off duck's back & vanishing!
    if (u < 0.65) {
      const k = u / 0.65;
      const dx = 53 - k * 31;
      const dy = 74 - 4 * k * (1 - k) * 45;
      if (k < 0.56) {
        for (let oy = -6; oy <= 5; oy++) {
          const hw = oy < 0 ? Math.max(0.5, 4.4 * (1 + oy / 6.5)) : Math.sqrt(Math.max(0, 1 - (oy * oy) / 25)) * 4.4;
          for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
            const x = Math.round(dx + ox), y = Math.round(dy + oy);
            grid[y * S + x] = (ox < -1 && oy < 2 && oy > -2) ? WH : at(DT, cl(0.76 - oy * 0.08 - ox * 0.08, 0, 0.999), x, y);
          }
        }
      } else {
        const ix = Math.round(dx), iy = Math.round(dy);
        grid[iy * S + ix] = DT[2]; grid[(iy - 2) * S + (ix - 2)] = WH; grid[(iy - 2) * S + (ix + 2)] = DT[1];
      }
    }

    // Selective chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = y < 58 && x < 72 ? INK_D : INK_W;
      }
    }
    px.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bathduck_hi;
},
function(){
const playtent_hi = (() => {
  // キッズティピーテント 12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (bay[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.44);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const CR = R("#948268", "#c2b090", "#e2d4b8", "#f4ebd4", "#fff9eb");
  const BL = R("#28649a", "#4e9cd2", "#90cef6", "#d4f2ff");
  const WD = R("#482814", "#7c4a26", "#b87842", "#e2a86c");
  const IN = R("#1e1a28", "#342e44", "#4e4664");
  const RD = R("#8e2640", "#d84c68", "#ff92a8");
  const INK = C("#221826");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function pole(x0, y0, x1, y1) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let d = -3.0; d <= 3.0; d += 0.7) {
        const x = Math.round(cx + d), y = Math.round(cy);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) {
          grid[y * S + x] = at(WD, cl(0.84 - Math.abs((d + 3.0) / 6 - 0.30) * 1.1, 0, 0.999), x, y);
        }
      }
    }
  }
  function starTest(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sector = TAU / 5;
    const sect = ((a % sector) + sector) % sector;
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
  }
  function drawMiniStar(cx, cy, lit) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (!starTest(dx, dy, 5.8, 2.5)) continue;
        const x = cx + dx, y = cy + dy;
        grid[y * S + x] = at(BL, lit ? 0.92 : (0.56 - dy * 0.05), x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * TAU) * 5.6 + 3.4;
    const shineX = 36 + ((u * 108) % 98);

    grid.fill(0);

    // 1. Crossed natural wood teepee poles peeking out top peak
    pole(62, 20, 99, 54);
    pole(99, 20, 62, 54);
    pole(81, 16, 81, 51);
    pole(49, 27, 83, 52);
    // Cute coral-red twine binding knot
    for (let y = 35; y <= 41; y++) {
      for (let x = 71; x <= 91; x++) {
        grid[y * S + x] = at(RD, cl(0.76 - (y - 35) * 0.08 - Math.abs((x - 81) / 10) * 0.25, 0, 0.999), x, y);
      }
    }

    // 2. Conical cream cotton canvas tent body with linen weave & panel seams
    const cx = 81.5, topY = 40, botY = 138;
    for (let y = topY; y <= botY; y++) {
      const f = (y - topY) / (botY - topY);
      const hw = 9.0 + f * 54.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        const weave = (hash(x, y) - 0.5) * 0.04;
        let k = 0.68 - nx * 0.36 + weave;
        if (Math.abs(Math.abs(nx) - 0.54) < 0.03) k -= 0.24;
        // Soft passing light sweep across canvas
        if (Math.abs(x - shineX) < 9.0 && nx < 0.5) k += 0.20 * (1 - Math.abs(x - shineX) / 9.0);
        // Cute scalloped sky-blue hem trim
        if (y >= botY - 5) {
          grid[y * S + x] = ((x >> 3) & 1) ? BL[2] : BL[1];
        } else {
          grid[y * S + x] = at(CR, cl(k, 0, 0.999), x, y);
        }
      }
    }

    // 3. Sky-blue star patterns printed across canvas
    const stars = [[58, 90], [104, 86], [47, 116], [116, 116], [81, 63], [67, 72], [95, 72]];
    for (const [sx, sy] of stars) {
      drawMiniStar(sx, sy, Math.abs(sx - shineX) < 16);
    }

    // 4. Cozy dark triangular interior entrance opening
    const doorTopY = 80;
    for (let y = doorTopY; y <= botY; y++) {
      const f = (y - doorTopY) / (botY - doorTopY);
      const dw = 2.0 + f * (21.5 + sway * 0.65);
      for (let x = Math.round(cx - dw); x <= Math.round(cx + dw); x++) {
        const distC = Math.abs(x - cx) / Math.max(1, dw);
        grid[y * S + x] = y < doorTopY + 18 ? IN[0] : (distC < 0.55 ? IN[2] : IN[1]);
      }
    }
    // Gently billowing cloth doorway flaps framed by coral-red tie-back ribbons
    for (let y = doorTopY; y <= botY; y++) {
      const f = (y - doorTopY) / (botY - doorTopY);
      const edgeX = 2.0 + f * (21.5 + sway * 0.65);
      for (let k = 0; k <= 7; k++) {
        grid[y * S + Math.round(cx - edgeX - k)] = at(CR, cl(0.88 - k * 0.08, 0, 0.999), Math.round(cx - edgeX - k), y);
        grid[y * S + Math.round(cx + edgeX + k)] = at(CR, cl(0.68 - k * 0.08, 0, 0.999), Math.round(cx + edgeX + k), y);
      }
    }
    for (const side of [-1, 1]) {
      const rx = Math.round(cx + side * 22);
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) grid[(112 + dy) * S + (rx + dx)] = RD[dy < 0 ? 2 : 1];
      }
    }
    // Wooden pole foot tips peeking out at bottom corners
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        grid[(botY + (i >> 1)) * S + Math.round(cx + side * (62 + i))] = WD[i < 3 ? 2 : 1];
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
return playtent_hi;
},
function(){
const diecastcar_hi = (() => {
  // ダイキャストミニカー 12fps・24コマ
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

  const RD = R("#480814", "#7e0e22", "#b81a2c", "#dc2e3c", "#f45256", "#ff9692", "#ffdcd8");
  const MT = R("#1a1e2e", "#343c54", "#627092", "#9aa8c8", "#d2ddf0", "#ffffff");
  const GL = R("#1c3862", "#346ca4", "#64aee4", "#bce4ff", "#eefaff");
  const YL = R("#88580e", "#d4981c", "#ffd44c", "#fff8b8");
  const WH = C("#ffffff"), INK = C("#181424");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  function drawWheel(cx, cy, phase) {
    const r = 16.5;
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        const lit = (-dx * 0.5 - dy * 0.8) / r;
        let c;
        if (d > r * 0.64) {
          c = at(MT, cl(0.18 + lit * 0.14, 0, 0.999), x, y);
        } else if (d > r * 0.54) {
          c = INK;
        } else if (d > r * 0.22) {
          const a = Math.atan2(dy, dx) + phase;
          const spk = Math.cos(a * 5) > 0.20;
          c = spk ? at(MT, cl(0.76 + lit * 0.24, 0, 0.999), x, y) : MT[0];
        } else {
          c = d < r * 0.11 ? WH : MT[4];
        }
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * TAU * 3;
    const by = Math.round(Math.sin(u * TAU * 2) * 2.8);
    const sheenX = 44 + (Math.sin(u * TAU) * 0.5 + 0.5) * 74;

    grid.fill(0);

    // 1. Dark undercarriage shadow lip
    for (let y = 98 + by; y <= 104 + by; y++) {
      for (let x = 22; x <= 141; x++) grid[y * S + x] = y > 102 + by ? INK : MT[0];
    }

    // 2. Streamlined candy-red die-cast coupe body with twin white stripes & sliding sheen!
    for (let x = 18; x <= 145; x++) {
      let yTop;
      if (x < 31) yTop = 76 + (31 - x) * 0.5;
      else if (x < 53) yTop = 58 + (53 - x) * 0.78;
      else if (x < 87) yTop = 56;
      else if (x < 107) yTop = 56 + (x - 87) * 0.90;
      else if (x < 136) yTop = 74 + (x - 107) * 0.25;
      else yTop = 81 + (x - 136) * 0.95;
      const yBot = 100;
      for (let y = Math.round(yTop + by); y <= yBot + by; y++) {
        const h = Math.max(1, yBot - yTop);
        const v = (y - (yTop + by)) / h;
        let k = 0.86 - v * 0.68;
        if (v < 0.14) k += 0.12;
        let c = at(RD, cl(k, 0, 0.999), x, y);

        // Side character crease line & door seam
        if (Math.abs(y - (86 + by)) < 1.0 && x >= 44 && x <= 116) c = RD[1];
        if (Math.abs(y - (84 + by)) < 1.0 && x >= 44 && x <= 116) c = RD[5];
        if (x === 74 && y > 74 + by && y < 96 + by) c = RD[0];
        // Chrome door handle
        if (y >= 81 + by && y <= 83 + by && x >= 68 && x <= 76) c = MT[4];

        // Twin crisp white racing stripes along roof & hood bevel!
        if (y <= Math.round(yTop + by) + 3 && ((x >= 57 && x <= 84) || (x >= 114 && x <= 130))) {
          c = WH;
        }
        // Sliding glossy metallic roof reflection!
        const ds = Math.abs(x - sheenX);
        if (ds < 5.5 && y <= yTop + by + 7) c = mix(c, WH, 0.82);
        else if (ds < 11.0 && y <= yTop + by + 11 && v < 0.45) c = mix(c, WH, 0.35);

        // Tinted curved side cabin glass!
        if (x >= 47 && x <= 101 && y >= 61 + by && y <= 76 + by) {
          const leftSlope = x < 60 ? (60 - x) * 0.85 : 0;
          const rightSlope = x > 85 ? (x - 85) * 0.95 : 0;
          if (y >= 61 + by + leftSlope * 0.72 + rightSlope * 0.72) {
            if (x >= 73 && x <= 75) c = MT[0];
            else {
              let gk = 0.56 - (y - (61 + by)) * 0.025;
              if (x >= 63 && x <= 70 && y <= 69 + by) gk = 0.96;
              else if (x >= 87 && x <= 91 && y <= 68 + by) gk = 0.82;
              c = at(GL, cl(gk, 0, 0.999), x, y);
            }
          }
        }
        grid[y * S + x] = c;
      }
    }

    // 3. Chrome mini front & rear bumpers, glowing yellow headlight & red taillight
    for (let y = 94 + by; y <= 98 + by; y++) {
      for (let x = 15; x <= 23; x++) grid[y * S + x] = at(MT, y < 96 + by ? 0.92 : 0.48, x, y);
      for (let x = 138; x <= 147; x++) grid[y * S + x] = at(MT, y < 96 + by ? 0.92 : 0.48, x, y);
    }
    for (let y = 85 + by; y <= 90 + by; y++) {
      for (let x = 140; x <= 145; x++) grid[y * S + x] = at(YL, y < 88 + by ? 0.92 : 0.58, x, y);
    }
    for (let y = 82 + by; y <= 86 + by; y++) {
      for (let x = 17; x <= 21; x++) grid[y * S + x] = y === 83 + by ? WH : RD[5];
    }

    // 4. Wheel arches & spinning silver 5-spoke alloy wheels!
    for (const wx of [44, 116]) {
      for (let dy = -18; dy <= 0; dy++) {
        for (let dx = -19; dx <= 19; dx++) {
          if (dx * dx + dy * dy <= 350) grid[(100 + by + dy) * S + (wx + dx)] = INK;
        }
      }
    }
    drawWheel(44, 102, spin);
    drawWheel(116, 102, spin);

    // Speed ticks behind car
    const sp = t % 2;
    for (let i = 0; i < 4; i++) {
      grid[(78 + by) * S + (10 + i + sp)] = i > 1 ? WH : GL[3];
      grid[(89 + by) * S + (11 + i - sp)] = i > 1 ? MT[4] : GL[2];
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
return diecastcar_hi;
},
function(){
const coinpusher_hi = (() => {
  // メダルプッシャー機 12fps・48コマ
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

  const BL = R("#0d225c", "#163e9c", "#2466cc", "#4c9ef4", "#a4d8ff", "#e8f6ff");
  const GD = R("#643c0c", "#a46818", "#dc9e24", "#f8d04a", "#fff29c", "#ffffff");
  const MT = R("#283046", "#505c7a", "#8290b0", "#bcc8e0", "#eef4ff", "#ffffff");
  const BG = R("#141c2e", "#22304c", "#384e76", "#6488b8", "#b2d4f4");
  const RD = R("#7a1428", "#dc2e52", "#ff8aa0");
  const WH = C("#ffffff"), INK = C("#161428");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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
  function coin(buf, cx, cy, tilt) {
    const rx = 7.4, ry = 3.8;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const yT = dy - tilt * dx * 0.25;
        const d = (dx * dx) / (rx * rx) + (yT * yT) / (ry * ry);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
        if (y + 2 < S - 3) buf[(y + 2) * S + x] = GD[1];
        const k = d > 0.72 ? 0.38 : 0.76 - (dx / rx) * 0.24 - (yT / ry) * 0.24;
        buf[y * S + x] = at(GD, cl(k, 0, 0.999), x, y);
      }
    }
  }

  // --- Static Blue & Gold Arcade Cabinet Shell ---
  // 3/4 shaded right side wall
  for (let y = 24; y <= 141; y++) {
    const sh = y > 97 ? 5 : 0;
    for (let x = 123; x <= 136 + sh; x++) {
      base[y * S + x] = at(BL, cl(0.24 - (x - 123) * 0.012, 0, 0.999), x, y);
    }
  }
  // Ornate crown marquee header frame (zero text!)
  rect(base, 26, 20, 126, 44, (x, y) => {
    const v = (y - 20) / 24;
    let k = 0.72 - v * 0.34;
    if (y <= 22) k = 0.94;
    return at(BL, cl(k, 0, 0.999), x, y);
  });
  rect(base, 26, 42, 126, 46, (x, y) => at(GD, y === 42 ? 0.92 : y === 46 ? 0.22 : 0.62, x, y));

  // Lower cabinet base box + payout collection slot
  rect(base, 26, 110, 126, 142, (x, y) => {
    if (y <= 113) return at(GD, y === 110 ? 0.92 : 0.60, x, y);
    const v = (y - 110) / 32;
    return at(BL, cl(0.56 - v * 0.32 - (x > 118 ? 0.14 : 0), 0, 0.999), x, y);
  });
  // Recessed payout tray slot
  rect(base, 44, 120, 108, 136, (x, y) => {
    if (x === 44 || y === 120 || x === 108 || y === 136) return INK;
    return at(BG, cl(0.10 + (y - 120) * 0.018, 0, 0.999), x, y);
  });
  coin(base, 62, 130, 0); coin(base, 76, 131, 0); coin(base, 90, 130, 0);

  // Gold side pillars framing the glass display bay
  rect(base, 26, 46, 126, 111, (x, y) => {
    if (x >= 35 && x <= 117 && y >= 47 && y <= 109) {
      // Geometric recessed arcade diamond back panel
      const v = (y - 47) / 62;
      const diag = ((x + y) % 16 === 0) || ((x - y + 160) % 16 === 0);
      return diag && y < 80 ? BL[2] : at(BG, cl(0.42 - v * 0.26, 0, 0.999), x, y);
    }
    return at(GD, x < 35 ? 0.80 : x > 117 ? 0.42 : 0.62, x, y);
  });
  // Corner rivets
  for (const [rx, ry] of [[30, 50], [122, 50], [30, 106], [122, 106]]) {
    rect(base, rx - 1, ry - 1, rx + 1, ry + 1, GD[5]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const push = Math.sin(u * TAU) * 0.5 + 0.5;
    const shelfY = 85 + Math.round(push * 12.0);
    const tipAmt = push > 0.65 ? (push - 0.65) / 0.35 : 0;
    const marqueeLight = Math.floor(u * 6);

    work.set(base);

    // 1. Chasing glowing gem bulbs along crown marquee!
    for (let i = 0; i < 6; i++) {
      const bx = 37 + i * 14;
      const lit = (i % 6) === marqueeLight || ((i + 3) % 6) === marqueeLight;
      rect(work, bx - 1, 26, bx + 9, 36, INK);
      rect(work, bx, 27, bx + 8, 35, (x, y) => lit
        ? at(GD, cl(0.92 - Math.hypot((x - (bx + 4)) / 4, (y - 31) / 4) * 0.25, 0, 0.999), x, y)
        : at(RD, cl(0.45 - (y - 27) * 0.05, 0, 0.999), x, y));
      if (lit) work[29 * S + (bx + 3)] = WH;
    }

    // 2. Gliding brushed-silver metal pusher shelf & riding gold medals!
    rect(work, 35, shelfY - 9, 117, shelfY, (x, y) => at(MT, cl(0.92 - (y - (shelfY - 9)) * 0.06, 0, 0.999), x, y));
    rect(work, 35, shelfY, 117, shelfY + 6, (x, y) => at(MT, cl(0.48 - (y - shelfY) * 0.06, 0, 0.999), x, y));
    coin(work, 52, shelfY - 6, 0);
    coin(work, 69, shelfY - 6, 0);
    coin(work, 86, shelfY - 6, 0);
    coin(work, 102, shelfY - 6, 0);

    // 3. Stationary lower gold coin bed lip + tipping hero coin!
    rect(work, 35, 99, 117, 108, (x, y) => at(MT, y === 99 ? 0.96 : 0.44, x, y));
    rect(work, 35, 108, 117, 110, GD[1]);
    const wob = (t % 12) < 3 ? 1 : 0;
    coin(work, 46, 102, 0);
    coin(work, 62, 102, 0);
    coin(work, 78, 102 - (tipAmt > 0 ? 0 : wob), 0);
    coin(work, 96, 102, 0);
    coin(work, 109, 103, 0);

    // Hero coin tipping smoothly down off the front edge!
    const tcY = 104 + tipAmt * 11.5;
    coin(work, 78, tcY, tipAmt * 2.2);
    if (tipAmt > 0.4) {
      work[Math.round(tcY - 6) * S + 78] = WH;
      work[Math.round(tcY - 4) * S + 85] = GD[4];
    }

    // 4. Slanted translucent display glass glare across upper bay
    for (let i = 0; i < 28; i++) {
      const gx = 42 + i, gy = 52 + i;
      if (gy < 95) {
        work[gy * S + gx] = mix(work[gy * S + gx], BG[4], 0.55);
        work[gy * S + gx + 1] = mix(work[gy * S + gx + 1], WH, 0.35);
        if (i < 22) work[gy * S + gx + 5] = mix(work[gy * S + gx + 5], BL[4], 0.45);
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
return coinpusher_hi;
},
function(){
const whackamole_hi = (() => {
  // もぐらたたき台 12fps・48コマ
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

  const RD = R("#520a18", "#8e1628", "#ce2436", "#f25054", "#ff9692");
  const YL = R("#7a4a0c", "#c08216", "#f4c02e", "#ffe876", "#fffcd4");
  const GN = R("#0e4422", "#187640", "#2cb45a", "#62d87a", "#aaf4b4");
  const BR = R("#381c0e", "#6a3c22", "#9e5e38", "#ce8c58", "#eac08e");
  const MT = R("#1a1c28", "#2d3246", "#545e7c", "#98a6c4");
  const PK = R("#c44e70", "#f48ca8");
  const WH = C("#ffffff"), INK = C("#1c1424");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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

  function drawMole(buf, cx, holeY, pop) {
    const h = pop * 31;
    if (h <= 2.5) return;
    const topY = holeY - h;
    for (let y = Math.round(topY); y <= Math.round(holeY + 2); y++) {
      const f = (y - topY) / 31;
      const hw = y < topY + 9 ? 10.5 * Math.sqrt(Math.max(0.18, (y - topY) / 9)) : 11.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u2 = (dx + hw) / Math.max(1, hw * 2);
        buf[y * S + Math.round(cx + dx)] = at(BR, cl(0.84 - u2 * 0.56 - (y < topY + 2 ? -0.10 : 0), 0, 0.999), Math.round(cx + dx), y);
      }
    }
    if (h >= 15) {
      for (const side of [-1, 1]) {
        ell(buf, cx + side * 4.5, topY + 9, 2.2, 2.2, INK);
        buf[Math.round(topY + 8) * S + Math.round(cx + side * 4.5 - 1)] = WH;
      }
      ell(buf, cx, topY + 14.5, 3.2, 2.2, (x, y, nx, ny, nz) => at(PK, cl(0.35 + nz * 0.65, 0, 0.999), x, y));
    }
    if (h >= 22) {
      rect(buf, cx - 3, topY + 17.5, cx - 1, topY + 20, WH);
      rect(buf, cx + 1, topY + 17.5, cx + 3, topY + 20, WH);
    }
  }

  function drawHole(buf, cx, cy, pop) {
    // Dark recessed oval hole
    ell(buf, cx, cy, 13.8, 6.8, (x, y, nx, ny) => ny < -0.25 ? INK : MT[0]);
    drawMole(buf, cx, cy, pop);
    // Front curved green deck lip masking lower mole cleanly
    for (let dx = -14; dx <= 14; dx++) {
      const lipY = cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 196)) * 6.4;
      for (let d = 0; d <= 3; d++) {
        buf[Math.round(lipY + d) * S + Math.round(cx + dx)] = d === 0 ? GN[0] : GN[3];
      }
    }
  }

  // --- Static Red Arcade Box, Green Turf Deck & Headboard ---
  rect(base, 29, 32, 134, 70, (x, y) => {
    if (y >= 41 && y <= 49) return at(YL, y === 41 ? 0.94 : y === 49 ? 0.22 : 0.66, x, y);
    return at(RD, cl(0.76 - (y - 32) * 0.012 - (x - 29) * 0.002, 0, 0.999), x, y);
  });
  // Main lower red box base + coin slot plate
  rect(base, 22, 100, 141, 140, (x, y) => {
    if (y <= 107) return at(YL, y === 100 ? 0.94 : y === 107 ? 0.22 : 0.64, x, y);
    if (y >= 116 && y <= 124 && x >= 33 && x <= 130) return at(YL, y === 116 ? 0.92 : 0.56, x, y);
    return at(RD, cl(0.68 - (x - 22) * 0.003 - (y - 100) * 0.008, 0, 0.999), x, y);
  });
  rect(base, 72, 112, 91, 129, (x, y) => (x === 72 || y === 112 || x === 91 || y === 129) ? INK : MT[1]);
  rect(base, 77, 116, 80, 124, RD[2]);
  rect(base, 84, 117, 86, 123, MT[3]);

  // Angled lush green turf playfield deck (3/4 trapezoid view)
  for (let y = 65; y <= 101; y++) {
    const f = (y - 65) / 36;
    const xL = Math.round(29 - f * 9);
    const xR = Math.round(134 + f * 9);
    for (let x = xL; x <= xR; x++) {
      let k = 0.58 + (((x + y) & 7) < 3 ? 0.06 : 0) - f * 0.16;
      if (y <= 69 || x <= xL + 4) k += 0.22;
      if (y >= 97 || x >= xR - 4) k -= 0.22;
      base[y * S + x] = at(GN, cl(k, 0, 0.999), x, y);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let popL = 0, popR = 0;
    if (u < 0.45) popL = Math.sin((u / 0.45) * Math.PI);
    if (u >= 0.48 && u < 0.94) popR = Math.sin(((u - 0.48) / 0.46) * Math.PI);

    work.set(base);

    // Glowing arcade indicator bulbs on headboard
    const lamps = [[48, popL > 0.3], [81.5, (t % 12) < 6], [115, popR > 0.3]];
    for (const [lx, lit] of lamps) {
      ell(work, lx, 56, 6.2, 6.2, INK);
      ell(work, lx, 56, 4.8, 4.8, (x, y, nx, ny, nz) => at(YL, lit ? cl(0.65 + nz * 0.35, 0, 0.999) : cl(0.24 + nz * 0.32, 0, 0.999), x, y));
      if (lit) work[54 * S + Math.round(lx - 1)] = WH;
    }

    // 5 oval recessed mole holes (2 back row, 3 front row!)
    drawHole(work, 59, 75, popL);
    drawHole(work, 103, 75, 0);
    drawHole(work, 46, 91, 0);
    drawHole(work, 81.5, 91, 0);
    drawHole(work, 117, 91, popR);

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
return whackamole_hi;
},
function(){
const racingcabinet_hi = (() => {
  // レースゲーム筐体 12fps・24コマ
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

  const RD = R("#4e0a18", "#881426", "#c62436", "#ea464c", "#ff8e8a");
  const DK = R("#141624", "#24283c", "#3c425e", "#606a8c", "#9aa8c8", "#dce4f4");
  const SK = R("#1856b8", "#3a94ea", "#8cd4ff", "#e0f6ff");
  const GN = R("#1a662e", "#38aa48", "#74da74");
  const AS = R("#222432", "#3a3e52", "#565c74");
  const YL = R("#d49218", "#ffd03e", "#fff6a8");
  const WH = C("#ffffff"), INK = C("#161224");

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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

  // --- Static Arcade Platform, Red Monitor Shell, Dashboard & Bucket Seat ---
  // Heavy dark floor base platform joining monitor & bucket seat
  rect(base, 25, 120, 140, 139, (x, y) => {
    const v = (y - 120) / 19;
    if (y <= 122) return DK[3];
    if (y >= 136) return INK;
    return at(DK, cl(0.42 - v * 0.32, 0, 0.999), x, y);
  });
  rect(base, 38, 127, 126, 131, DK[2]);

  // Upright front red monitor cabinet body
  rect(base, 66, 30, 140, 122, (x, y) => {
    if (x > 130) return RD[1];
    if (y < 36) return RD[4];
    return at(RD, cl(0.68 - (x - 66) * 0.004 - (y - 30) * 0.002, 0, 0.999), x, y);
  });
  // Curved marquee crown cap (zero text!)
  rect(base, 64, 21, 142, 33, (x, y) => at(RD, y < 24 ? 0.88 : 0.56, x, y));
  rect(base, 71, 24, 135, 30, (x, y) => (x < 94 && y < 28) ? WH : at(YL, 0.65 - (y - 24) * 0.06, x, y));

  // Hooded dark CRT bezel framing screen
  rect(base, 69, 39, 130, 88, (x, y) => (x === 69 || y === 39 || x === 130 || y === 88) ? INK : DK[1]);

  // Iconic molded candy-red bucket seat facing monitor (left side)
  for (let y = 64; y <= 123; y++) {
    const back = y < 107 ? (107 - y) * 0.25 : 0;
    const xL = Math.round(23 - back), xR = Math.round(39 - back);
    rect(base, xL, y, xR, y, (x) => at(RD, cl(0.76 - (x - xL) * 0.035 - (y > 114 ? 0.22 : 0), 0, 0.999), x, y));
  }
  rect(base, 30, 105, 60, 122, (x, y) => at(RD, y < 109 ? 0.86 : y > 117 ? 0.26 : 0.56, x, y));
  rect(base, 37, 74, 39, 116, RD[1]);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const steerAng = Math.sin(u * TAU) * 0.55;
    const roadScroll = (t % 6) / 6;

    work.set(base);

    // 1. Animated vivid arcade racing CRT screen!
    const sx0 = 73, sy0 = 43, sx1 = 126, sy1 = 83;
    const horizonY = 59;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (y < horizonY) {
          let c = at(SK, cl(0.28 + ((y - sy0) / 16) * 0.48, 0, 0.999), x, y);
          const cx = ((x + Math.floor(u * 53)) % 53);
          if ((y >= 47 && y <= 51) && cx >= 9 && cx <= 22) c = SK[3];
          work[y * S + x] = c;
        } else if (y <= horizonY + 3) {
          work[y * S + x] = ((x >> 3) & 1) ? GN[1] : GN[2];
        } else {
          const d = (y - horizonY) / (sy1 - horizonY);
          const roadHalf = 4.5 + d * 24.0;
          const roadCx = 99.5 + Math.sin(u * TAU) * (1 - d) * 6.0;
          const dx = Math.abs(x - roadCx);
          const seg = ((Math.floor(d * 8 - roadScroll * 2) & 1) === 0);
          if (dx > roadHalf + 3.2) {
            work[y * S + x] = seg ? GN[0] : GN[1];
          } else if (dx > roadHalf - 0.6) {
            work[y * S + x] = seg ? RD[2] : WH;
          } else if (dx < 1.6 && (((d * 5 - roadScroll) % 1 + 1) % 1 < 0.55)) {
            work[y * S + x] = YL[1];
          } else {
            work[y * S + x] = (y & 1) ? AS[1] : AS[0];
          }
        }
      }
    }
    // Diagonal CRT glass reflection streak
    for (let i = 0; i < 8; i++) {
      work[(46 + i) * S + (76 + i)] = WH;
    }

    // 2. Dashboard console & shifter knob
    rect(work, 55, 82, 100, 121, (x, y) => at(DK, y < 87 ? 0.44 : 0.22, x, y));
    rect(work, 57, 82, 97, 84, DK[3]);
    rect(work, 80, 97, 91, 103, RD[2]);
    rect(work, 84, 94, 87, 97, WH);

    // 3. Turning chunky black steering wheel with rotating spokes & red horn cap!
    const wx = 64, wy = 89;
    const cs = Math.cos(steerAng), ss = Math.sin(steerAng);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      const rx = wx + Math.cos(a) * 12.0, ry = wy + Math.sin(a) * 13.5;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.6) {
            work[Math.round(ry + dy) * S + Math.round(rx + dx)] = a < 0 ? DK[3] : DK[1];
          }
        }
      }
    }
    for (let k = -10; k <= 10; k++) {
      const sx = Math.round(wx + k * cs), sy = Math.round(wy + k * ss);
      work[sy * S + sx] = DK[4];
      work[(sy + 1) * S + sx] = DK[2];
    }
    for (let k = 0; k <= 10; k++) {
      work[Math.round(wy + k * cs) * S + Math.round(wx - k * ss)] = DK[3];
    }
    rect(work, wx - 2, wy - 2, wx + 2, wy + 2, RD[2]);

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
return racingcabinet_hi;
},
function(){
const rhythmcabinet_hi = (() => {
  // 音楽ゲーム筐体 12fps・36コマ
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
  function mix(a, b, k) {
    return (0xff000000 |
      (Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k) << 16) |
      (Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k) << 8) |
      Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
  }

  const DK = R("#10101e", "#1c1e30", "#2c324a", "#465070", "#6e7aa0");
  const CY = R("#0e5494", "#24a8f0", "#7ee0ff", "#e8faff");
  const PK = R("#8e1a58", "#e83e9e", "#ff8cd0", "#ffe4f4");
  const YL = R("#8c6212", "#fcc834", "#fff6a8");
  const GN = R("#126a3a", "#38d870", "#aefcc8");
  const WH = C("#ffffff"), INK = C("#100e1c");

  const notes = [
    [0, 0.00, CY], [1, 0.20, PK], [2, 0.40, YL], [3, 0.60, GN], [4, 0.80, PK],
    [0, 0.55, CY], [2, 0.05, YL], [4, 0.30, CY], [1, 0.72, PK], [3, 0.15, GN]
  ];
  const keyRamps = [CY, PK, YL, GN, PK];

  const base = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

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

  // --- Static Sleek Black Upright Cabinet Shell ---
  rect(base, 41, 20, 122, 143, (x, y) => {
    const v = (y - 20) / 123;
    if (y <= 24) return DK[3];
    return at(DK, cl(0.42 - v * 0.22 - Math.abs((x - 81.5) / 41) * 0.14, 0, 0.999), x, y);
  });
  // Recessed lower front service door panel
  rect(base, 54, 110, 109, 137, (x, y) => {
    if (x === 54 || y === 110 || x === 109 || y === 137) return INK;
    if (y === 111) return DK[3];
    return DK[1];
  });
  // Twin circular woofer speakers flanking top header
  for (const sx of [53, 110]) {
    ell(base, sx, 31, 6.8, 6.8, INK);
    ell(base, sx, 31, 5.2, 5.2, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.72 ? DK[4] : DK[2]);
    ell(base, sx, 31, 2.2, 2.2, DK[4]);
  }
  // Dual-color top marquee neon light bar (zero text!)
  rect(base, 62, 25, 81, 34, (x, y) => at(CY, cl(0.84 - (y - 25) * 0.05, 0, 0.999), x, y));
  rect(base, 82, 25, 101, 34, (x, y) => at(PK, cl(0.84 - (y - 25) * 0.05, 0, 0.999), x, y));
  rect(base, 66, 28, 76, 29, WH);
  rect(base, 86, 28, 96, 29, WH);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const active = [0, 0, 0, 0, 0];

    work.set(base);

    // 1. Blazing electric CYAN (left) and HOT-PINK (right) neon side tubes with glow pulse!
    const pulse = (t % 6) < 3;
    rect(work, 36, 22, 44, 140, (x, y) => {
      if (x >= 38 && x <= 42) return pulse && y > 36 && y < 118 ? CY[3] : CY[2];
      return mix(work[y * S + x], CY[1], 0.55);
    });
    rect(work, 119, 22, 127, 140, (x, y) => {
      if (x >= 121 && x <= 125) return !pulse && y > 36 && y < 118 ? PK[3] : PK[2];
      return mix(work[y * S + x], PK[1], 0.55);
    });

    // 2. Vertical recessed screen with 5 backlit note lanes!
    rect(work, 50, 39, 113, 90, INK);
    const laneW = 12;
    for (let l = 0; l < 5; l++) {
      const lx = 52 + l * laneW;
      rect(work, lx, 42, lx + 9, 87, DK[1]);
      if (l < 4) rect(work, lx + 10, 42, lx + 11, 87, INK);
    }
    // Glowing judge hit line across lower screen
    rect(work, 52, 81, 111, 84, (x, y) => y === 82 ? WH : DK[4]);

    // Cascading glowing rhythm note bars in the 5 lanes!
    for (const [lane, off, ramp] of notes) {
      const prog = (u + off) % 1;
      const ny = 42 + prog * 42;
      const lx = 52 + lane * laneW;
      if (ny >= 42 && ny <= 84) {
        rect(work, lx, ny, lx + 9, Math.min(86, ny + 6), (x, y) => y <= ny + 1 ? WH : ramp[1]);
      }
      if (prog > 0.78 && prog < 0.96) active[lane] = 1;
    }

    // 3. Angled front control deck holding 5 glowing acrylic rhythm keys!
    rect(work, 34, 91, 129, 109, (x, y) => {
      if (y <= 94) return DK[4];
      if (y >= 106) return DK[0];
      return DK[2];
    });
    for (let l = 0; l < 5; l++) {
      const kx = 43 + l * 16;
      const lit = active[l] === 1;
      const ramp = keyRamps[l];
      rect(work, kx, 95, kx + 13, 105, INK);
      rect(work, kx + 2, 97, kx + 11, 103, (x, y) => lit
        ? ((y >= 99 && y <= 101) ? WH : ramp[ramp.length - 2])
        : ramp[0]);
      if (lit) {
        // Bright upward hit flash spark above key
        rect(work, kx + 4, 90, kx + 9, 93, WH);
        rect(work, kx + 3, 92, kx + 10, 93, ramp[1]);
      } else {
        rect(work, kx + 2, 97, kx + 11, 97, DK[4]);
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
return rhythmcabinet_hi;
},
function(){
const dancepad_hi = (() => {
  // ダンスゲームマット 12fps・32コマ
  const S = 164, N = 32;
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

  const MT = R("#282e40", "#4a5470", "#7c88a8", "#b2bed8", "#dde4f4", "#ffffff");
  const UP = R("#0e3882", "#1c6ee2", "#6ec6ff", "#e8f8ff");
  const LT = R("#7a1a4e", "#e63c94", "#ff9ed0", "#fff0f8");
  const DN = R("#8c5e0e", "#f4be28", "#ffea7c", "#ffffe0");
  const RT = R("#0e542e", "#28c264", "#8cf4a8", "#e8fff0");
  const WH = C("#ffffff"), INK = C("#161428");

  const grid = new Uint32Array(S * S);
  const out = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const beat = Math.floor(t / 8); // 0=UP blue, 1=RIGHT green, 2=DOWN yellow, 3=LEFT pink

    grid.fill(0);

    const yT = 43, yB = 120;
    const halfW = (v) => 44.0 + v * 20.5;

    // 1. Thick brushed metallic skirt base rim underneath platform
    for (let y = yB; y <= yB + 9; y++) {
      const hw = halfW(1);
      for (let x = Math.round(81.5 - hw); x <= Math.round(81.5 + hw); x++) {
        const u = (x - (81.5 - hw)) / (hw * 2);
        grid[y * S + x] = y >= yB + 7 ? INK : at(MT, cl(0.46 - u * 0.24 - (y - yB) * 0.04, 0, 0.999), x, y);
      }
    }

    // 2. Oblique 3x3 stainless steel & illuminated acrylic arrow panel grid!
    for (let y = yT; y <= yB; y++) {
      const v = (y - yT) / (yB - yT);
      const hw = halfW(v);
      const xL = Math.round(81.5 - hw), xR = Math.round(81.5 + hw);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        const col = u < 0.333 ? 0 : u < 0.666 ? 1 : 2;
        const row = v < 0.333 ? 0 : v < 0.666 ? 1 : 2;
        const lu = (u * 3) % 1;
        const lv = (v * 3) % 1;
        const edge = lu < 0.065 || lu > 0.935 || lv < 0.065 || lv > 0.935;
        let c;

        if (y <= yT + 2 || x <= xL + 2) {
          c = MT[4];
        } else if (edge) {
          c = MT[0];
        } else if (col === 1 && row === 0) {
          // UP Blue arrow panel
          const lit = beat === 0;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy >= -0.30 && dy <= -0.02 && Math.abs(dx) <= (dy + 0.32) * 1.1) ||
                        (dy > -0.02 && dy <= 0.28 && Math.abs(dx) <= 0.14);
          c = inArr ? (lit ? WH : UP[2]) : at(UP, lit ? 0.68 - Math.hypot(dx, dy) * 0.45 : 0.24 - lv * 0.10, x, y);
        } else if (col === 0 && row === 1) {
          // LEFT Pink arrow panel
          const lit = beat === 3;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx >= -0.30 && dx <= -0.02 && Math.abs(dy) <= (dx + 0.32) * 1.1) ||
                        (dx > -0.02 && dx <= 0.28 && Math.abs(dy) <= 0.14);
          c = inArr ? (lit ? WH : LT[2]) : at(LT, lit ? 0.68 - Math.hypot(dx, dy) * 0.45 : 0.24 - lv * 0.10, x, y);
        } else if (col === 1 && row === 2) {
          // DOWN Yellow arrow panel
          const lit = beat === 2;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy <= 0.30 && dy >= 0.02 && Math.abs(dx) <= (0.32 - dy) * 1.1) ||
                        (dy < 0.02 && dy >= -0.28 && Math.abs(dx) <= 0.14);
          c = inArr ? (lit ? WH : DN[2]) : at(DN, lit ? 0.68 - Math.hypot(dx, dy) * 0.45 : 0.24 - lv * 0.10, x, y);
        } else if (col === 2 && row === 1) {
          // RIGHT Green arrow panel
          const lit = beat === 1;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx <= 0.30 && dx >= 0.02 && Math.abs(dy) <= (0.32 - dx) * 1.1) ||
                        (dx < 0.02 && dx >= -0.28 && Math.abs(dy) <= 0.14);
          c = inArr ? (lit ? WH : RT[2]) : at(RT, lit ? 0.68 - Math.hypot(dx, dy) * 0.45 : 0.24 - lv * 0.10, x, y);
        } else if (col === 1 && row === 1) {
          // Center metallic non-slip diamond pad
          const d = Math.abs(lu - 0.5) + Math.abs(lv - 0.5);
          c = d < 0.28 ? MT[4] : d < 0.38 ? MT[1] : MT[2];
        } else {
          // Corner brushed steel diamond-plate tiles with corner hex bolts!
          const tread = (((x + y) & 7) === 0 || ((x - y + 200) & 7) === 0) ? 0.08 : 0;
          const bolt = (Math.abs(lu - 0.20) < 0.065 || Math.abs(lu - 0.80) < 0.065) &&
                       (Math.abs(lv - 0.20) < 0.065 || Math.abs(lv - 0.80) < 0.065);
          c = bolt ? MT[0] : at(MT, cl(0.68 - lv * 0.18 - lu * 0.12 + tread, 0, 0.999), x, y);
        }
        grid[y * S + x] = c;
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
return dancepad_hi;
}
]);
