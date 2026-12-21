window.pixelBatch("2891-hi",[
function(){
const capsuletoy_hi = (() => {
  // カプセルトイ　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bluR = makeRamp(["#0c457d", "#187bc7", "#3bb3f5", "#96e0ff", "#e8f8ff"], 14);
  const clrR = makeRamp(["#4f7aa3", "#88c0e6", "#cce9fa", "#eef9ff", "#ffffff"], 12);
  const starR = makeRamp(["#82420c", "#d68b18", "#ffcf33", "#fff39c"], 12);
  const outD = hex("#161a30"), outM = hex("#2f3e66"), white = hex("#ffffff");

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rock = Math.sin(ph) * 0.16;
    const capLift = Math.max(0, Math.sin(ph + 0.65)) * 16.0;
    const ca = Math.cos(rock), sa = Math.sin(rock);
    const cx = 80, cy = 88, R = 52;
    const rot = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    workCol.fill(0);
    workOcc.fill(0);

    // Inner back rim of lower blue bowl
    for (let ly = -9; ly <= 9; ly += 0.9) for (let lx = -R + 3.5; lx <= R - 3.5; lx += 0.9) {
      if ((lx * lx) / ((R - 3.5) * (R - 3.5)) + (ly * ly) / 115 <= 1.0) {
        const [px, py] = rot(lx, ly);
        put(px, py, sample(bluR, ly < 0 ? 0.18 : 0.42, Math.round(px), Math.round(py), 0.04));
      }
    }

    // Bottom opaque sky-blue plastic hemisphere
    for (let ly = 0; ly <= R + 1; ly += 0.8) for (let lx = -R - 1; lx <= R + 1; lx += 0.8) {
      const d = Math.hypot(lx, ly);
      if (d > R) continue;
      const nx = lx / R, ny = ly / R;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let v = 0.24 + (-nx * 0.42 - ny * 0.30 + nz * 0.65) * 0.62;
      if (ly < 5.0) v += nx < 0.2 ? 0.20 : -0.16;
      if (Math.hypot((nx + 0.48) * 1.15, (ny - 0.34) * 1.45) < 0.15) v = 1.0;
      const [px, py] = rot(lx, ly);
      put(px, py, v >= 0.99 ? white : sample(bluR, clamp(v, 0.06, 0.94), Math.round(px), Math.round(py), 0.06));
    }

    // Cute yellow 5-point star toy nestled clearly inside upper clear dome!
    const starLy = -20 - capLift * 0.30;
    for (let dy = -29; dy <= 29; dy += 0.8) for (let dx = -29; dx <= 29; dx += 0.8) {
      const inStar = starCheck(dx, dy, 25.5, 11.2);
      if (inStar) {
        const [px, py] = rot(dx, starLy + dy);
        put(px, py, sample(starR, clamp(0.66 - dx * 0.015 - dy * 0.016, 0.08, 0.98), Math.round(px), Math.round(py), 0.05));
      } else if (starCheck(dx, dy, 28.0, 13.0)) {
        const [px, py] = rot(dx, starLy + dy);
        put(px, py, outD);
      }
    }

    // Upper clear transparent plastic hemisphere lid
    for (let ly = -R - 1; ly <= 2; ly += 0.8) for (let lx = -R - 1; lx <= R + 1; lx += 0.8) {
      const d = Math.hypot(lx, ly);
      if (d > R) continue;
      const nx = lx / R, ny = ly / R;
      const onRim = d > R - 4.5 || (ly > -3.5 && d > R - 13);
      const onSpecArc = Math.hypot((nx + 0.48) * 1.25, (ny + 0.46) * 1.9) < 0.18;
      const onSpecDot = Math.hypot(nx + 0.18, ny + 0.72) < 0.08;
      const onSheen = Math.abs(nx * 0.72 + ny * 0.68 + 0.25) < 0.055;
      const [px, py] = rot(lx, ly - capLift);
      if (onSpecArc || onSpecDot) put(px, py, white);
      else if (onRim) put(px, py, sample(clrR, clamp(0.54 - nx * 0.34 - ny * 0.32, 0.12, 0.94), Math.round(px), Math.round(py), 0.05));
      else if (onSheen && !starCheck(lx, ly - starLy, 26, 11.4) && ((Math.round(lx) + Math.round(ly)) & 1) === 0) put(px, py, clrR[8]);
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capsuletoy_hi;
},
function(){
const woodenblocks_hi = (() => {
  // 積み木　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bluR = makeRamp(["#0e3c82", "#1e6dd1", "#3ba2f5", "#96d6ff"], 12);
  const yelR = makeRamp(["#8c500c", "#d69214", "#fac92a", "#fff08f"], 12);
  const redR = makeRamp(["#5c0d1f", "#b01e31", "#e83b46", "#ff8d85"], 12);
  const outD = hex("#1c1621"), outM = hex("#382b33"), white = hex("#fff8ed");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  function drawBox(cb, ob, xL, xR, yT, yB, dxS, dyS, ramp) {
    for (let d = 0; d <= dxS; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) put(cb, ob, x, sy, sample(ramp, clamp(0.84 + Math.sin(x * 0.14) * 0.05, 0.5, 0.98), x, sy, 0.04));
    }
    for (let y = yT; y <= yB; y++) for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      put(cb, ob, xR + d, sy, d === 1 ? outD : sample(ramp, 0.24 - d / dxS * 0.12 + Math.sin(y * 0.2) * 0.04, xR + d, sy, 0.05));
    }
    for (let y = yT; y <= yB; y++) for (let x = xL; x <= xR; x++) {
      const g = Math.sin(y * 0.35 + Math.sin(x * 0.09) * 1.1) * 0.05;
      let v = 0.62 + g;
      if (y === yT) { put(cb, ob, x, y, outD); continue; }
      if (y <= yT + 2 || x <= xL + 2) v = 0.88;
      else if (y >= yB - 2 || x >= xR - 2) v = 0.22;
      put(cb, ob, x, y, sample(ramp, clamp(v, 0.08, 0.96), x, y, 0.05));
    }
    put(cb, ob, xL, yT + 1, white); put(cb, ob, xL + 1, yT + 1, white);
  }

  // Bottom tier: blue cube; Middle tier: yellow rectangular block (pre-baked!)
  drawBox(baseCol, baseOcc, 48, 98, 102, 139, 17, -10, bluR);
  drawBox(baseCol, baseOcc, 29, 118, 74, 102, 17, -10, yelR);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hopRaw = Math.sin(ph - 0.15);
    const hop = hopRaw > 0.25 ? Math.pow((hopRaw - 0.25) / 0.75, 0.85) * 21.0 : 0;
    const tilt = hop > 1.0 ? Math.sin(ph * 2) * 0.08 : 0;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Top tier: red painted wooden triangular prism hopping playfully!
    const baseL = 42, baseR = 105, baseY = 74 - hop;
    const peakX = 73.5 + tilt * 26.0, peakY = 34 - hop;
    const dxS = 17, dyS = -10;

    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const fx = peakX + (baseR - peakX) * u, fy = peakY + (baseY - peakY) * u;
      for (let d = 1; d <= dxS; d++) {
        put(workCol, workOcc, fx + d, fy + (d / dxS) * dyS, d === 1 ? outD : sample(redR, clamp(0.26 - d / dxS * 0.14, 0.05, 0.45), Math.round(fx + d), Math.round(fy), 0.05));
      }
    }
    const hSteps = Math.max(1, Math.ceil(baseY - peakY));
    for (let j = 0; j <= hSteps; j++) {
      const v = j / hSteps;
      const y = peakY + j;
      const x0 = peakX + (baseL - peakX) * v, x1 = peakX + (baseR - peakX) * v;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const g = Math.sin(y * 0.34 + Math.sin(x * 0.09)) * 0.05;
        let lit = 0.62 + g;
        if (x <= x0 + 3.0 || j <= 2) lit = 0.90;
        else if (x >= x1 - 3.0 || j >= hSteps - 2) lit = 0.22;
        put(workCol, workOcc, x, y, sample(redR, clamp(lit, 0.08, 0.98), x, Math.round(y), 0.05));
      }
    }
    put(workCol, workOcc, peakX, peakY + 1, white);
    if (hop < 1.8) for (let x = baseL; x <= baseR; x++) put(workCol, workOcc, x, baseY, outD);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woodenblocks_hi;
},
function(){
const rccar_hi = (() => {
  // ラジコンカー　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const redR = makeRamp(["#520b1a", "#9c162b", "#db2638", "#f7635e", "#ffaba3"], 14);
  const canR = makeRamp(["#15284d", "#2c5fa6", "#58a7eb", "#b3e2ff"], 10);
  const tirR = makeRamp(["#171824", "#292c3d", "#474d69"], 8);
  const stlR = makeRamp(["#5a6b87", "#a6bad6", "#eaf2fa", "#ffffff"], 8);
  const stripe = hex("#fff9ed"), yel = hex("#ffd442"), outD = hex("#19121a"), outM = hex("#3d222e");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function drawWheel(cx, cy, R, rot) {
    for (let dy = -R - 2; dy <= R + 2; dy++) for (let dx = -R - 2; dx <= R + 2; dx++) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tread = Math.sin(ang * 8.0 - rot) > 0.35 ? 2.2 : 0;
      if (d > R + tread) continue;
      let col;
      if (d < R * 0.48) {
        const spoke = Math.sin(ang * 4.0 - rot);
        col = d < R * 0.18 ? outD : (spoke > 0.1 ? stlR[7] : stlR[4]);
      } else if (d < R * 0.56) {
        col = outD;
      } else {
        col = sample(tirR, clamp(0.45 - dy / R * 0.25 + (tread > 0 ? 0.28 : -0.1), 0.05, 0.92), cx + dx, cy + dy, 0.04);
      }
      put(cx + dx, cy + dy, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.abs(Math.sin(ph * 4)) * -5.2;
    const rot = (t / N) * TAU * 4.0;
    const bend = 24 + Math.sin(ph * 4 - 0.6) * 8.5;
    const bodyY = bounce;

    workCol.fill(0);
    workOcc.fill(0);

    // Long slender flexible whip antenna bending backward from car roof
    const antX = 64, antY = 74 + bodyY;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const ax = antX - u * u * bend, ay = antY - u * 50;
      put(ax, ay, stlR[4]); put(ax + 1, ay, stlR[1]); put(ax + 1, ay + 1, tirR[4]);
    }
    const tx = antX - bend, ty = antY - 50;
    for (let dy = -3.8; dy <= 3.8; dy++) for (let dx = -3.8; dx <= 3.8; dx++) {
      if (dx * dx + dy * dy <= 14) put(tx + dx, ty + dy, dx + dy < -0.5 ? yel : redR[6]);
    }

    // Rear black sporty spoiler wing
    for (let j = 0; j <= 12; j++) {
      for (let w = 0; w <= 3; w++) put(27 + j * 0.3 + w, 82 + bodyY + j, w < 2 ? tirR[3] : tirR[6]);
    }
    for (let y = 76; y <= 82; y++) for (let x = 16; x <= 38; x++) put(x, y + bodyY, sample(redR, y < 78 ? 0.85 : y > 80 ? 0.22 : 0.56, x, Math.round(y + bodyY), 0.04));

    // Aerodynamic glossy red cabin roof + tinted windshield
    for (let y = 71; y <= 96; y++) {
      const u = (y - 71) / 25;
      const xL = 38 - u * 9, xR = 88 + u * 26;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let col = sample(redR, clamp(0.76 - u * 0.28, 0.2, 0.96), x, Math.round(y + bodyY), 0.05);
        if (x > 74 && y >= 76 && y <= 92) col = sample(canR, clamp(0.84 - (y - 76) * 0.045 + (x > 82 && y < 84 ? 0.22 : 0), 0.12, 0.99), x, Math.round(y + bodyY), 0.05);
        else if (x > 46 && x < 70 && y >= 78 && y <= 90) col = sample(canR, clamp(0.78 - (y - 78) * 0.05, 0.1, 0.96), x, Math.round(y + bodyY), 0.05);
        put(x, y + bodyY, col);
      }
    }
    // Muscular sculpted lower chassis + white racing stripe + yellow headlight + front bumper
    for (let y = 92; y <= 118; y++) {
      const u = (y - 92) / 26;
      const xL = 17 + (u > 0.7 ? 5 : 0), xR = 141 - Math.pow(u, 2.0) * 8;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let col = sample(redR, clamp(0.72 - u * 0.44 + (x > 88 && y <= 98 ? 0.20 : 0), 0.08, 0.96), x, Math.round(y + bodyY), 0.05);
        if (y >= 102 && y <= 106) col = stripe;
        if (x > 131 && y >= 99 && y <= 108) col = yel;
        if (x >= 135 && y >= 110) col = tirR[2];
        put(x, y + bodyY, col);
      }
    }
    // Dark recessed wheel arches
    for (const wx of [46, 114]) for (let dy = -22; dy <= 5; dy++) for (let dx = -22; dx <= 22; dx++) {
      if (Math.hypot(dx, dy) <= 22.5 && dy <= 0) put(wx + dx, 118 + bodyY + dy, outD);
    }

    // Oversized chunky knobby spinning tires
    drawWheel(46, 120, 19, rot);
    drawWheel(114, 120, 19, rot);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rccar_hi;
},
function(){
const slimejar_hi = (() => {
  // スライム壺　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const jarR = makeRamp(["#567fa8", "#94c4e8", "#cdeaff", "#ffffff"], 10);
  const slimeR = makeRamp(["#1f6912", "#4ec223", "#98eb44", "#deffa6", "#ffffff"], 16);
  const lidR = makeRamp(["#8a9eb8", "#c2d2e6", "#ebf2fa", "#ffffff"], 10);
  const outD = hex("#16211a"), outM = hex("#2e453b"), white = hex("#ffffff");

  const cx = 80;
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const raw = Math.sin(ph + 1.15);
    const open = Math.max(0, raw) * 20.0;
    const jiggle = Math.sin(ph * 3) * (1.5 + open * 0.12);

    workCol.fill(0);
    workOcc.fill(0);

    // Rear rim of clear jar neck
    for (let x = 40; x <= 120; x++) {
      const nx = (x - cx) / 40;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * -7.5);
      put(x, 67 + dy, jarR[1]); put(x, 69 + dy, jarR[4]);
    }

    // Plump glossy lime-green jelly slime bulging up over jar mouth!
    const domeH = 10 + open * 0.88 + jiggle * 0.6;
    const sW = 43.5 - open * 0.15;
    const bubbles = [
      [-0.45, 96 + Math.sin(ph) * 2.8, 4.4],
      [0.32, 108 - Math.sin(ph) * 2.4, 5.4],
      [0.08, 79 - open * 0.25, 3.6],
    ];
    for (let y = Math.floor(64 - domeH); y <= 136; y++) {
      for (let x = Math.floor(cx - sW); x <= Math.ceil(cx + sW); x++) {
        const nx = (x - cx) / sW;
        if (Math.abs(nx) > 1.0) continue;
        const botC = 130 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.8;
        if (y > botC) continue;
        const wobble = Math.sin(nx * 5.0 + ph * 2.0) * (open * 0.12);
        const topC = 68 - Math.sqrt(Math.max(0, 1 - nx * nx)) * domeH + wobble;
        if (y < topC) continue;
        const v = (y - topC) / Math.max(1, botC - topC);
        let sv = 0.56 - nx * 0.28 - v * 0.24;
        if (y < 74 && Math.hypot((nx + 0.36) * 1.1, (y - (topC + 7.5)) * 0.7) < 0.28) sv = 0.85;
        if (y < 68 && Math.hypot((nx + 0.38) * 1.4, (y - (topC + 6.0)) * 1.0) < 0.18) sv = 1.0;
        for (const [bx, by, br] of bubbles) {
          const bd = Math.hypot((nx - bx) * 38, y - by);
          if (bd <= br) sv = bd < br * 0.6 && y < by ? 1.0 : 0.84;
        }
        put(x, y, sv >= 0.99 ? white : sample(slimeR, clamp(sv, 0.08, 0.96), x, y, 0.06));
      }
    }

    // Clear plastic cylindrical jar shell highlight overlay
    for (let y = 66; y <= 136; y++) {
      const v = (y - 66) / 70;
      const hw = 45 + (v < 0.12 ? (0.12 - v) * 19 : 0);
      put(cx - hw, y, jarR[7]); put(cx - hw + 1.5, y, jarR[5]); put(cx - hw + 3, y, jarR[3]);
      put(cx + hw - 3, y, jarR[4]); put(cx + hw - 1.5, y, jarR[2]); put(cx + hw, y, jarR[0]);
      if (y > 74 && y < 126) {
        put(cx - 27, y, white); put(cx - 25.5, y, white); put(cx - 24, y, jarR[7]);
        put(cx + 29, y, jarR[7]); put(cx + 30.5, y, jarR[6]);
      }
    }
    for (let x = 35; x <= 125; x++) {
      const nx = (x - cx) / 45;
      if (Math.abs(nx) <= 1.0) {
        const dy = Math.round(Math.sqrt(1 - nx * nx) * 7.2);
        put(x, 130 + dy, jarR[4]); put(x, 131 + dy, jarR[3]); put(x, 132 + dy, jarR[1]);
        put(x, 66 + dy, jarR[8]); put(x, 67 + dy, jarR[5]); put(x, 68 + dy, jarR[3]);
      }
    }

    // Ribbed screw-on cool-white lid lifting smoothly upward!
    const ly = -open * 1.15 - 14.0;
    const tilt = Math.sin(ph + 0.45) > 0 ? Math.sin(ph * 2) * 0.08 : 0;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let j = -10; j <= 10; j += 0.8) for (let i = -44; i <= 44; i += 0.8) {
      const nx = i / 44;
      const capC = j > 3.5 ? 6.0 * Math.sqrt(Math.max(0, 1 - nx * nx)) : 0;
      if (Math.abs(j) > 9.6 && capC === 0) continue;
      const px = cx + i * ca - j * sa;
      const py = 65 + ly + i * sa + j * ca + capC * 0.25;
      let v = 0.64 - nx * 0.28 - j * 0.025;
      if (j >= -2.5 && j <= 6.0 && (Math.round(i + 48) % 9 < 2)) v -= 0.24;
      put(px, py, sample(lidR, clamp(v, 0.12, 0.98), Math.round(px), Math.round(py), 0.05));
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return slimejar_hi;
},
function(){
const bubblewand_hi = (() => {
  // シャボン玉ステッキ　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const yelR = makeRamp(["#8c500c", "#d69214", "#fac92a", "#fff08f"], 12);
  const pnkR = makeRamp(["#7a1446", "#cc327a", "#f56aa9", "#ffc2de"], 12);
  const bSky = hex("#84c8f5"), bIce = hex("#c7eeff"), bPnk = hex("#ffb5e0"), bYel = hex("#fff4a6"), bMnt = hex("#99f8d6"), white = hex("#ffffff");
  const outD = hex("#21162a"), outM = hex("#472c52");

  function starDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.8;

    workCol.fill(0);
    workOcc.fill(0);

    // 1. Diagonal sunshine-yellow handle with molded grip bumps
    const hx0 = 24, hy0 = 132 + sway * 0.4, hx1 = 63, hy1 = 84 + sway * 0.8;
    for (let i = 0; i <= 86; i++) {
      const u = i / 86;
      const px = hx0 + (hx1 - hx0) * u, py = hy0 + (hy1 - hy0) * u;
      const grip = Math.sin(u * 26) > 0.6 && u < 0.72 ? 1.8 : 0;
      const rad = (u < 0.14 ? 8.2 : 6.0 - u * 0.7) + grip;
      for (let dy = -rad; dy <= rad; dy += 0.7) for (let dx = -rad; dx <= rad; dx += 0.7) {
        if (dx * dx + dy * dy <= rad * rad) put(px + dx, py + dy, sample(yelR, clamp(0.66 - (dx + dy) / rad * 0.36, 0.08, 0.98), Math.round(px + dx), Math.round(py + dy), 0.04));
      }
    }
    put(hx0, hy0, yelR[1]); put(hx0 + 1, hy0, yelR[1]);

    // 2. Glossy pink 5-point star ring + shimmering iridescent soap film inside
    const scx = 68, scy = 63 + sway;
    const sheen = Math.sin(ph * 2) * 14.0;
    for (let dy = -42; dy <= 42; dy += 0.8) for (let dx = -42; dx <= 42; dx += 0.8) {
      const dOut = starDist(dx, dy, 39.0, 18.0);
      const dIn = starDist(dx, dy, 26.8, 12.2);
      if (dOut < 0 && dIn >= 0) {
        let v = clamp(0.60 - dx * 0.012 - dy * 0.012, 0.10, 0.96);
        if (dOut > -4.5 && dx < 0 && dy < 0) v = 1.0;
        put(scx + dx, scy + dy, v >= 1.0 ? white : sample(pnkR, v, Math.round(scx + dx), Math.round(scy + dy), 0.05));
      } else if (dIn < 0) {
        const s = Math.sin((dx * 0.18 + dy * 0.15 + sheen * 0.42));
        const col = s > 0.55 ? white : s > 0.1 ? bPnk : s > -0.35 ? bMnt : bYel;
        put(scx + dx, scy + dy, lerpC(bIce, col, 0.82));
      }
    }

    // 3. One crisp translucent iridescent soap bubble drifting off right!
    const u = ((t + 18) % N) / N;
    const bx = 90 + u * 44;
    const by = 58 - Math.sin(u * Math.PI) * 17.5 + Math.sin(u * TAU * 1.5) * 4.5;
    const br = u < 0.18 ? 8.0 + u * 60 : 19.0 + Math.sin(u * Math.PI) * 2.8;
    if (bx + br < S - 5) {
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const r = d / br, nx = dx / br, ny = dy / br;
        let col = bIce;
        if (r > 0.72) {
          const ang = Math.atan2(ny, nx);
          col = ang > -2.5 && ang < -0.9 ? bSky : ang < 0.6 ? bPnk : ang < 2.0 ? bMnt : bYel;
          if (r > 0.90) col = lerpC(col, white, 0.35);
        } else {
          if (Math.hypot((nx + 0.36) * 1.15, (ny + 0.36) * 1.45) < 0.28) col = white;
          else if (Math.hypot(nx - 0.34, ny - 0.36) < 0.14) col = white;
          else if (nx > 0.25 && ny < 0.2) col = lerpC(bIce, bPnk, 0.55);
          else if (((dx + dy) & 1) === 0 && r > 0.5) col = bSky;
        }
        put(bx + dx, by + dy, col);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubblewand_hi;
},
function(){
const toyrobot_hi = (() => {
  // ブリキロボット　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const tinR = makeRamp(["#0c457d", "#1b80cc", "#42b5f5", "#9ce0ff", "#e8f8ff"], 14);
  const redR = makeRamp(["#5c0d1f", "#b01e31", "#e83b46", "#ff8d85"], 12);
  const goldR = makeRamp(["#69380b", "#bd7716", "#f5be2c", "#fff09c"], 12);
  const metR = makeRamp(["#3c4966", "#7489ab", "#bccfe6", "#f5f9ff"], 10);
  const eyeY = hex("#fff48c"), white = hex("#ffffff"), outD = hex("#161829"), outM = hex("#2f385c");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function rect(x0, y0, x1, y1, col) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) put(x, y, col);
  }

  function drawArm(sx, sy, swing, isBack) {
    const ang = Math.PI * 0.5 + swing * 0.42;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= 36; i++) {
      const rx = sx + ca * i, ry = sy + sa * i;
      const seg = (i % 9 < 5) ? (isBack ? 0.34 : 0.62) : 0.25;
      for (let w = -5.0; w <= 5.0; w += 0.8) {
        put(rx - sa * w, ry + ca * w, sample(metR, clamp(seg - w * 0.06, 0.08, 0.98), Math.round(rx), Math.round(ry), 0.04));
      }
    }
    const hx = sx + ca * 40, hy = sy + sa * 40;
    for (let a = -1.6; a <= 1.6; a += 0.14) {
      for (let dr = -1.8; dr <= 1.8; dr += 0.9) put(hx + Math.cos(ang + a) * (7.0 + dr), hy + Math.sin(ang + a) * (7.0 + dr), isBack ? redR[2] : redR[7]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const marchL = Math.max(0, Math.sin(ph * 2)) * 8.0;
    const marchR = Math.max(0, Math.sin(ph * 2 + Math.PI)) * 8.0;
    const bob = Math.abs(Math.sin(ph * 2)) * -3.2;
    const armSw = Math.sin(ph * 2);
    const keyTurn = Math.abs(Math.cos(ph * 2));
    const cx = 86;

    workCol.fill(0);
    workOcc.fill(0);

    // 1. Revolving golden wind-up butterfly key protruding from LEFT-BACK
    const ky = 88 + bob;
    rect(43, ky - 3.5, 58, ky + 3.5, goldR[6]);
    for (let x = 43; x <= 58; x++) { put(x, ky - 3, goldR[10]); put(x, ky + 3, goldR[2]); }
    const loopH = 7.0 + keyTurn * 16.0;
    for (const sgn of [-1, 1]) {
      const ly = ky + sgn * loopH * 0.65;
      const rad = Math.max(4.6, loopH * 0.45);
      for (let dy = -rad; dy <= rad; dy += 0.7) for (let dx = -9.8; dx <= 9.8; dx += 0.7) {
        const d = Math.hypot(dx / 9.8, dy / rad);
        if (d >= 0.48 && d <= 1.0) put(33 + dx, ly + dy, sample(goldR, clamp(0.68 - dy / rad * 0.30 - dx * 0.025, 0.08, 0.99), Math.round(33 + dx), Math.round(ly + dy), 0.04));
      }
    }

    // 2. Back arm
    drawArm(114, 72 + bob, -armSw, true);

    // 3. Articulated legs & big red tin feet
    for (const [lx, march, fx0] of [[66, marchL, 62], [89, marchR, 87]]) {
      const ly = 107 + bob - march;
      for (let y = Math.round(ly); y <= Math.round(ly + 23); y++) for (let x = lx; x <= lx + 14; x++) {
        const v = (y % 7 < 2) ? 0.14 : 0.62 - (x - lx) / 14 * 0.44;
        put(x, y, sample(metR, v, x, y, 0.04));
      }
      for (let y = Math.round(ly + 21); y <= Math.round(ly + 32); y++) for (let x = fx0; x <= fx0 + 23; x++) {
        let v = 0.62 - (y - (ly + 21)) / 11 * 0.36;
        if (y < ly + 23) v = 0.90;
        put(x, y, sample(redR, clamp(v, 0.08, 0.96), x, y, 0.04));
      }
    }

    // 4. Square sky-blue tin body torso + red chest gauge meter
    const bx0 = 58, bx1 = 113, by0 = 66 + bob, by1 = 109 + bob;
    for (let y = Math.round(by0); y <= Math.round(by1); y++) {
      for (let x = bx0 - 5; x <= bx1; x++) {
        if (x < bx0) { put(x, y, tinR[2]); continue; }
        let v = 0.64 - (x - bx0) / (bx1 - bx0) * 0.28 - (y - by0) / (by1 - by0) * 0.14;
        if (x <= bx0 + 2 || y <= by0 + 2) v = 0.92;
        else if (x >= bx1 - 2 || y >= by1 - 2) v = 0.22;
        put(x, y, sample(tinR, clamp(v, 0.08, 0.98), x, y, 0.05));
      }
    }
    for (const [rx, ry] of [[bx0 + 5, by0 + 5], [bx1 - 5, by0 + 5], [bx0 + 5, by1 - 5], [bx1 - 5, by1 - 5]]) {
      put(rx, ry, white); put(rx + 1, ry, white); put(rx, ry + 1, tinR[12]);
    }
    // Red chest gauge meter
    for (let y = Math.round(by0 + 9); y <= Math.round(by0 + 31); y++) for (let x = 68; x <= 104; x++) {
      put(x, y, sample(redR, (x <= 70 || y <= by0 + 11) ? 0.86 : (x >= 102 || y >= by0 + 29) ? 0.18 : 0.60, x, y, 0.04));
    }
    rect(75, by0 + 13, 97, by0 + 21, white);
    const nX = 86 + Math.round(Math.sin(ph * 4) * 6.0);
    for (let y = Math.round(by0 + 14); y <= Math.round(by0 + 20); y++) put(nX, y, outD);
    rect(75, by0 + 24, 79, by0 + 27, eyeY);
    rect(84, by0 + 24, 88, by0 + 27, white);
    rect(93, by0 + 24, 97, by0 + 27, redR[10]);

    // 5. Ribbed metallic neck + square blue tin head + coil antenna + glowing eyes
    for (let y = Math.round(57 + bob); y <= Math.round(66 + bob); y++) for (let x = 76; x <= 95; x++) {
      put(x, y, (y % 4 < 2) ? metR[6] : metR[2]);
    }
    for (let y = Math.round(18 + bob); y <= Math.round(32 + bob); y++) { put(cx - 1, y, metR[7]); put(cx, y, metR[5]); put(cx + 1, y, metR[2]); }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25) put(cx + dx, 15 + bob + dy, sample(redR, clamp(0.70 - (dx + dy) * 0.07, 0.1, 0.98), cx + dx, Math.round(15 + bob + dy), 0.04));
    }
    const hx0 = 60, hx1 = 111, hy0 = 29 + bob, hy1 = 59 + bob;
    for (let y = Math.round(hy0); y <= Math.round(hy1); y++) for (let x = hx0; x <= hx1; x++) {
      let v = 0.66 - (x - hx0) / 51 * 0.28 - (y - hy0) / 30 * 0.16;
      if (x <= hx0 + 2 || y <= hy0 + 2) v = 0.94;
      else if (x >= hx1 - 2 || y >= hy1 - 2) v = 0.22;
      put(x, y, sample(tinR, clamp(v, 0.08, 0.98), x, y, 0.05));
    }
    rect(hx0 - 5, hy0 + 9, hx0, hy0 + 18, redR[7]);
    rect(hx1, hy0 + 9, hx1 + 5, hy0 + 18, redR[3]);
    // Glowing round yellow eyes
    for (const ex of [75, 97]) for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.2) put(ex + dx, hy0 + 12 + dy, d < 2.2 ? white : eyeY);
    }
    // Slatted mouth grill
    rect(73, hy0 + 22, 98, hy0 + 26, tinR[1]);
    for (let x = 76; x <= 95; x += 4) { put(x, hy0 + 23, white); put(x, hy0 + 24, tinR[12]); }

    // 6. Front swinging arm
    drawArm(56, 72 + bob, armSw, false);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toyrobot_hi;
},
function(){
const jackinthebox_hi = (() => {
  // びっくり箱　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const redR = makeRamp(["#5c0d1f", "#b01e31", "#e63b46", "#ff8d85"], 12);
  const yelR = makeRamp(["#8c500c", "#d69214", "#fac92a", "#fff08f"], 12);
  const bluR = makeRamp(["#0e3c82", "#1e6dd1", "#3ba2f5", "#96d6ff"], 10);
  const stlR = makeRamp(["#42506b", "#8a9fbf", "#d9e6f7", "#ffffff"], 10);
  const faceR = makeRamp(["#c7b4a3", "#f0e5da", "#fffaf2"], 8);
  const blush = hex("#ff96ad"), outD = hex("#1c121e"), outM = hex("#40262b"), white = hex("#ffffff");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pop = clamp(Math.sin(ph + 1.15) * 1.45 + 0.1, 0, 1);
    const springH = 12 + pop * 36;
    const bobX = pop > 0.2 ? Math.sin(ph * 4.0) * (pop * 6.0) : 0;
    const crankAng = ph * 2.0;

    workCol.fill(0);
    workOcc.fill(0);

    const xL = 38, xR = 102, yT = 88, yB = 140;

    // 1. Hinged red box lid flipping open leftward
    const lidAng = 0.2 + pop * 1.75;
    const caL = Math.cos(lidAng), saL = Math.sin(lidAng);
    for (let i = 0; i <= 62; i += 0.5) {
      const lx = xL + caL * i;
      const ly = yT - saL * i;
      for (let w = -3.0; w <= 3.0; w += 0.7) {
        const px = lx + saL * w, py = ly + caL * w;
        const col = w < -1.6 ? yelR[9] : w < 0.4 ? redR[7] : w < 1.8 ? redR[4] : redR[1];
        put(px, py, col);
      }
    }

    // 2. Dark interior box opening cavity
    for (let d = 0; d <= 14; d++) for (let x = xL + d; x <= xR + d - 4; x++) {
      put(x, yT - Math.round(d * 0.55), outD);
    }

    // 3. Coiled metallic spring & star-tipped jester head!
    if (pop > 0.08) {
      const cx = 70;
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const sx = cx + bobX * u + Math.sin(u * 3.5 * TAU) * 16.5;
        const sy = yT - 2 - u * springH;
        const front = Math.cos(u * 3.5 * TAU) > 0;
        for (let dy = -1.6; dy <= 1.6; dy += 0.8) put(sx, sy + dy, front ? (dy < 0 ? white : stlR[5]) : stlR[1]);
      }

      const hx = cx + bobX, hy = yT - springH - 14;
      // Ruffled red/yellow collar
      for (let i = -18; i <= 18; i++) {
        const wv = Math.abs(Math.sin(i * 0.36)) * 5.0;
        const r = Math.floor((i + 24) / 6) % 2 === 0 ? redR : yelR;
        for (let j = 0; j <= 5.5 + wv; j += 0.8) put(hx + i, hy + 11 + j, sample(r, clamp(0.75 - j * 0.04, 0.2, 0.95), Math.round(hx + i), Math.round(hy + 11 + j), 0.04));
      }
      // Twin curved jester hat lobes (red left, blue right) + yellow star tips
      for (const side of [-1, 1]) {
        const r = side < 0 ? redR : bluR;
        for (let s = 0; s <= 32; s++) {
          const u = s / 32;
          const lx = hx + side * (5 + u * 23) + bobX * u * 0.3;
          const ly = hy - 8 - Math.sin(u * Math.PI * 0.78) * 18 + u * 4.5;
          const hw = 9.5 * (1 - u * 0.70);
          for (let w = -hw; w <= hw; w += 0.7) put(lx, ly + w, sample(r, clamp(0.68 - w / hw * 0.32, 0.1, 0.96), Math.round(lx), Math.round(ly + w), 0.04));
        }
        const tx = Math.round(hx + side * 28 + bobX * 0.3), ty = Math.round(hy - 10);
        for (let k = -5; k <= 5; k++) {
          put(tx + k, ty, Math.abs(k) <= 1 ? white : yelR[9]);
          put(tx, ty + k, Math.abs(k) <= 1 ? white : yelR[9]);
        }
      }
      // Painted white jester face
      for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 15.5) put(hx + dx, hy + dy, sample(faceR, clamp(0.86 - dx * 0.025 - dy * 0.028, 0.12, 0.99), Math.round(hx + dx), Math.round(hy + dy), 0.04));
      }
      // Eyes, rosy cheeks, red nose, cheerful smile
      for (const ex of [-5, 5]) for (let dy = -2; dy <= 2; dy++) for (let dx = -1.5; dx <= 1.5; dx++) put(hx + ex + dx, hy - 2 + dy, outD);
      for (const cx0 of [-8.5, 8.5]) for (let dy = -1.5; dy <= 1.5; dy++) for (let dx = -2.2; dx <= 2.2; dx++) put(hx + cx0 + dx, hy + 3 + dy, blush);
      for (let dy = -2.2; dy <= 2.2; dy++) for (let dx = -2.2; dx <= 2.2; dx++) if (dx * dx + dy * dy <= 5.5) put(hx + dx, hy + 1 + dy, dx + dy < 0 ? redR[9] : redR[5]);
      for (let i = -5; i <= 5; i++) put(hx + i, hy + 7.5 + (1 - (i * i) / 28) * 1.5, redR[2]);
    }

    // 4. Right perspective striped panel + front red/yellow striped tin box
    for (let y = yT; y <= yB; y++) for (let d = 1; d <= 16; d++) {
      const sy = y - Math.round(d * 0.5);
      put(xR + d, sy, (d % 8 < 4) ? redR[1] : yelR[1]);
    }
    for (let y = yT; y <= yB; y++) for (let x = xL; x <= xR; x++) {
      const stripe = Math.floor((x - xL) / 11) % 2 === 0;
      const r = stripe ? redR : yelR;
      let v = 0.62;
      if (y <= yT + 4) v = 0.88;
      else if (y >= yB - 4) v = 0.24;
      else if (x <= xL + 2) v = 0.90;
      else if (x >= xR - 2) v = 0.20;
      put(x, y, sample(r, v, x, y, 0.04));
    }
    for (let x = xL; x <= xR; x++) {
      put(x, yT, yelR[10]); put(x, yT + 1, yelR[8]); put(x, yT + 2, yelR[2]);
      put(x, yB - 2, yelR[10]); put(x, yB - 1, yelR[8]); put(x, yB, yelR[2]);
    }

    // 5. Rotating metallic right-side crank handle + red grip knob
    const kx0 = 116, ky0 = 112;
    const armY = ky0 - Math.sin(crankAng) * 18;
    const armX = kx0 + 12 + Math.cos(crankAng) * 6;
    for (let y = ky0; y <= ky0 + 3; y++) for (let x = 109; x <= 120; x++) put(x, y, y < ky0 + 2 ? stlR[7] : stlR[2]);
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const px = 118 + (armX - 118) * u, py = ky0 + (armY - ky0) * u;
      put(px, py, stlR[7]); put(px, py + 1.5, stlR[4]); put(px, py + 3, stlR[1]);
    }
    for (let y = -3; y <= 3; y++) for (let x = 0; x <= 12; x++) put(armX + x, armY + y, sample(redR, clamp(0.75 - y * 0.14, 0.12, 0.96), Math.round(armX + x), Math.round(armY + y), 0.04));

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jackinthebox_hi;
},
function(){
const plushbunny_hi = (() => {
  // ウサギのぬいぐるみ　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const furR = makeRamp(["#8f7259", "#bfa386", "#e0ccb2", "#f5ead9", "#fffaf0"], 16);
  const pnkR = makeRamp(["#ba6173", "#e38c9d", "#ffb5c5"], 8);
  const ribR = makeRamp(["#104694", "#2486db", "#5cc2fa", "#b3e8ff"], 10);
  const outD = hex("#26181a"), outM = hex("#4f3834"), white = hex("#fffaf0");

  const cx = 75;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const headCol = new Uint32Array(S * S);
  const headOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }
  function fuzz(x, y) {
    return ((((x * 3) ^ (y * 5)) & 3) === 0) ? 0.032 : -0.018;
  }

  // Fluffy scalloped puff tail on back-right
  for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 12.2 + Math.sin(Math.atan2(dy, dx) * 7.0) * 1.3) {
      put(baseCol, baseOcc, cx + 34 + dx, 117 + dy, sample(furR, clamp(0.76 - (dx + dy) * 0.025 + fuzz(dx, dy), 0.12, 0.99), cx + 34 + dx, 117 + dy, 0.06));
    }
  }
  // Plump seated cream plush torso
  for (let y = 84; y <= 140; y++) {
    const u = (y - 84) / 56;
    const hw = 24 + Math.sin(u * Math.PI * 0.82) * 13.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (y > 130 && nx * nx + Math.pow((y - 130) / 10, 2) > 1.0) continue;
      const v = clamp(0.66 - nx * 0.30 - u * 0.24 + fuzz(x, y), 0.10, 0.98);
      put(baseCol, baseOcc, x, y, sample(furR, v, x, y, 0.06));
    }
  }
  // Stubby front plush arms & seated bunny feet with pink paw pads
  for (const side of [-1, 1]) {
    for (let dy = -11; dy <= 11; dy++) for (let dx = -8; dx <= 8; dx++) {
      if ((dx * dx) / 60 + (dy * dy) / 120 <= 1.0) put(baseCol, baseOcc, cx + side * 26 + dx, 108 + dy, sample(furR, clamp(0.68 - dx * side * 0.045 - dy * 0.025 + fuzz(dx, dy), 0.12, 0.98), cx + side * 26 + dx, 108 + dy, 0.05));
    }
    const fx = cx + side * 18, fy = 132;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx / 11, dy / 9);
      if (d <= 1.0) put(baseCol, baseOcc, fx + dx, fy + dy, d < 0.44 ? sample(pnkR, 0.72 - dy * 0.04, fx + dx, fy + dy, 0.04) : sample(furR, clamp(0.68 - dy * 0.045 + fuzz(dx, dy), 0.12, 0.98), fx + dx, fy + dy, 0.05));
    }
  }
  // Blue neck ribbon bow
  const rY = 85;
  for (const side of [-1, 1]) {
    for (let dy = -7; dy <= 7; dy += 0.7) for (let dx = 2; dx <= 21; dx += 0.7) {
      const u = dx / 21;
      const h = 8.2 * Math.sin(u * Math.PI * 0.85 + 0.15);
      if (Math.abs(dy) <= h) put(baseCol, baseOcc, cx + side * dx, rY + dy, sample(ribR, clamp(0.64 - dy / h * 0.34, 0.1, 0.96), Math.round(cx + side * dx), Math.round(rY + dy), 0.04));
    }
    for (let j = 2; j <= 16; j++) {
      const tx = cx + side * (5 + j * 0.95);
      for (let w = -3; w <= 3; w++) put(baseCol, baseOcc, tx + w, rY + j, sample(ribR, clamp(0.56 - w * 0.12, 0.1, 0.9), Math.round(tx + w), rY + j, 0.04));
    }
  }
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (dx * dx + dy * dy <= 25) put(baseCol, baseOcc, cx + dx, rY + dy, sample(ribR, clamp(0.66 - (dx + dy) * 0.06, 0.1, 0.96), cx + dx, rY + dy, 0.04));

  // Plump round bunny head (rendered over ear roots!)
  const hy = 59;
  for (let dy = -28; dy <= 26; dy++) for (let dx = -31; dx <= 31; dx++) {
    const nx = dx / 31, ny = dy / 26;
    if (nx * nx + ny * ny <= 1.0) put(headCol, headOcc, cx + dx, hy + dy, sample(furR, clamp(0.70 - nx * 0.28 - ny * 0.26 + fuzz(dx, dy), 0.12, 0.99), cx + dx, hy + dy, 0.06));
  }
  for (const ex of [cx - 12, cx + 12]) {
    for (let dy = -4.5; dy <= 4.5; dy++) for (let dx = -4.5; dx <= 4.5; dx++) if (dx * dx + dy * dy <= 19) put(headCol, headOcc, ex + dx, hy + 1 + dy, outD);
    put(headCol, headOcc, ex - 1.5, hy - 1.2, white); put(headCol, headOcc, ex - 0.5, hy - 1.2, white); put(headCol, headOcc, ex - 1.5, hy - 0.2, white);
  }
  for (const chx of [cx - 20, cx + 20]) for (let dy = -2.2; dy <= 2.2; dy++) for (let dx = -3.8; dx <= 3.8; dx++) if ((dx * dx) / 14 + (dy * dy) / 5 <= 1.0) put(headCol, headOcc, chx + dx, hy + 8 + dy, pnkR[5]);
  for (let dy = -2.2; dy <= 2.2; dy++) for (let dx = -3.2; dx <= 3.2; dx++) if ((dx * dx) / 10 + (dy * dy) / 5 <= 1.0) put(headCol, headOcc, cx + dx, hy + 6 + dy, dx + dy > 1 ? pnkR[1] : pnkR[5]);
  for (let dy = 8; dy <= 12; dy++) put(headCol, headOcc, cx, hy + dy, outD);
  for (let i = 1; i <= 4; i++) { put(headCol, headOcc, cx - i, hy + 12 + (i > 2 ? 0 : 0.8), outD); put(headCol, headOcc, cx + i, hy + 12 + (i > 2 ? 0 : 0.8), outD); }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawEar(bx, by, side, perk) {
    const ang = side < 0 ? (1.92 + perk * 2.10) : (1.22 - perk * 2.10);
    const len = 40;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.8) {
      const u = i / len;
      const hw = 10.5 * Math.sin(Math.pow(u, 0.65) * Math.PI * 0.90 + 0.14);
      const droop = (1 - perk) * u * u * 8.5;
      const px0 = bx + ca * i, py0 = by + sa * i + droop;
      for (let s = -hw; s <= hw; s += 0.8) {
        const px = px0 + nx * s, py = py0 + ny * s;
        if (Math.abs(s) < hw * 0.48 && u > 0.2 && u < 0.85) {
          put(workCol, workOcc, px, py, sample(pnkR, clamp(u * 0.85 + 0.1, 0.1, 0.98), Math.round(px), Math.round(py), 0.05));
        } else {
          const sn = s / Math.max(1, hw);
          put(workCol, workOcc, px, py, sample(furR, clamp(0.68 - sn * side * 0.24 - u * 0.12 + fuzz(Math.round(px), Math.round(py)), 0.12, 0.98), Math.round(px), Math.round(py), 0.05));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const perkL = Math.max(0, Math.sin(ph));
    const perkR = Math.max(0, Math.sin(ph + Math.PI));

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    drawEar(cx - 27, 50, -1, perkL);
    drawEar(cx + 27, 50,  1, perkR);

    // Overlay head crisply over ear base joints
    for (let y = 30; y <= 88; y++) {
      const row = y * S;
      for (let x = 42; x <= 108; x++) {
        const i = row + x;
        if (headOcc[i]) { workCol[i] = headCol[i]; workOcc[i] = 1; }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plushbunny_hi;
},
function(){
const toytrain_hi = (() => {
  // 木の汽車おもちゃ　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const oakR = makeRamp(["#522b12", "#8f5124", "#cc833d", "#f0ba72", "#fae0a8"], 14);
  const redR = makeRamp(["#5c0d1f", "#b01e31", "#e63b46", "#ff8d85"], 12);
  const bluR = makeRamp(["#0e3c82", "#1e6dd1", "#3ba2f5", "#96d6ff"], 12);
  const yelR = makeRamp(["#8c500c", "#d69214", "#fac92a", "#fff08f"], 12);
  const rimR = makeRamp(["#222738", "#47516e", "#7a89a8"], 8);
  const outD = hex("#211614"), outM = hex("#452b20");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function drawRect(x0, y0, x1, y1, r, horiz) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const g = (horiz ? Math.sin(y * 0.48) : Math.sin(x * 0.48)) * 0.05;
      let v = 0.62 + g;
      if (y === Math.round(y0) || x === Math.round(x0)) v = 0.88;
      else if (y === Math.round(y1) || x === Math.round(x1)) v = 0.22;
      put(x, y, sample(r, clamp(v, 0.08, 0.98), x, y, 0.04));
    }
  }
  function drawWheel(cx, cy, R, rot) {
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      let col;
      if (d < R * 0.65) {
        const dot = Math.sin(Math.atan2(dy, dx) * 2.0 - rot);
        col = d < R * 0.25 ? oakR[1] : (dot > 0.45 ? oakR[13] : oakR[9]);
      } else {
        col = dy < 0 ? rimR[5] : rimR[1];
      }
      put(cx + dx, cy + dy, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rot = (t / N) * TAU * 4.0;
    const b1 = Math.sin(ph * 4.0) * -3.0;
    const b2 = Math.sin(ph * 4.0 - 1.1) * -3.0;
    const b3 = Math.sin(ph * 4.0 - 2.2) * -3.2;

    workCol.fill(0);
    workOcc.fill(0);

    // Metallic peg couplers between cars
    drawRect(47, 94 + (b1 + b2) * 0.5, 55, 98 + (b1 + b2) * 0.5, rimR, true);
    drawRect(84, 94 + (b2 + b3) * 0.5, 92, 98 + (b2 + b3) * 0.5, rimR, true);

    // Rear yellow cargo wagon (left)
    const yx = 17, yy = 76 + b1;
    drawRect(yx, yy + 15, yx + 30, yy + 21, yelR, true);
    drawRect(yx + 2, yy, yx + 28, yy + 17, yelR, true);
    for (let x = yx + 4; x <= yx + 26; x++) put(x, yy + 8, yelR[2]);
    drawWheel(yx + 8, 102 + b1 * 0.35, 8.2, rot);
    drawWheel(yx + 22, 102 + b1 * 0.35, 8.2, rot);

    // Middle blue cargo wagon
    const bx = 54, by = 76 + b2;
    drawRect(bx, by + 15, bx + 30, by + 21, bluR, true);
    drawRect(bx + 2, by, bx + 28, by + 17, bluR, true);
    for (let x = bx + 4; x <= bx + 26; x++) put(x, by + 8, bluR[2]);
    drawWheel(bx + 8, 102 + b2 * 0.35, 8.2, rot);
    drawWheel(bx + 22, 102 + b2 * 0.35, 8.2, rot);

    // Lead right wooden locomotive engine with red smokestack
    const ex = 90, ey = 61 + b3;
    drawRect(ex, ey + 29, ex + 49, ey + 36, redR, true);
    // Red rounded front bumper / cowcatcher
    for (let i = 0; i <= 7; i++) for (let y = ey + 25 + i; y <= ey + 36; y++) put(ex + 49 + i, y, i > 4 ? redR[2] : redR[6]);
    // Tall wooden cab + red roof + glass cab glazing
    drawRect(ex + 2, ey - 5, ex + 24, ey + 29, oakR, false);
    drawRect(ex - 2, ey - 12, ex + 27, ey - 5, redR, true);
    drawRect(ex + 6, ey + 2, ex + 19, ey + 13, bluR, true);
    // Horizontal wooden boiler drum + red nose cap + steam dome
    for (let y = Math.round(ey + 8); y <= Math.round(ey + 29); y++) {
      const u = (y - (ey + 8)) / 21;
      const v = clamp(0.84 - u * 0.62, 0.14, 0.96);
      for (let x = ex + 24; x <= ex + 47; x++) put(x, y, x >= ex + 44 ? sample(redR, v, x, y, 0.04) : sample(oakR, v, x, y, 0.05));
    }
    drawRect(ex + 25, ey + 2, ex + 32, ey + 8, oakR, false);
    // Tall flared red smokestack
    drawRect(ex + 38, ey - 5, ex + 44, ey + 8, redR, false);
    drawRect(ex + 36, ey - 10, ex + 46, ey - 5, redR, true);

    drawWheel(ex + 13, 101 + b3 * 0.35, 9.8, rot);
    drawWheel(ex + 39, 102 + b3 * 0.35, 8.2, rot);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toytrain_hi;
},
function(){
const watergun_hi = (() => {
  // 水鉄砲　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const grnR = makeRamp(["#1a5c12", "#3fad22", "#87e03c", "#d6ff99"], 14);
  const orgR = makeRamp(["#8c2e08", "#e87817", "#ffb84d", "#ffefc4"], 14);
  const drpR = makeRamp(["#146dc4", "#48bdfc", "#e3f9ff"], 8);
  const yel = hex("#f7c828"), white = hex("#ffffff"), outD = hex("#162118"), outM = hex("#2a4024");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function roundRect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const cx = Math.max(x0 + r, Math.min(x1 - r, x));
      const cy = Math.max(y0 + r, Math.min(y1 - r, y));
      if (Math.hypot(x - cx, y - cy) <= r) put(x, y, fn(x, y));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const cycle = (t + 10) % 24;
    const squeeze = cycle < 10 ? Math.sin((cycle / 10) * Math.PI) * 6.8 : 0;
    const recoil = squeeze > 1.8 ? -2.2 : 0;
    const slosh = Math.sin(ph * 2.0) * 0.25;

    workCol.fill(0);
    workOcc.fill(0);

    // 1. Chunky lime-green pistol grip handle (bottom-left)
    for (let j = 0; j <= 44; j++) {
      const u = j / 44;
      const hx = 40 - u * 10 + recoil, hy = 86 + j, hw = 10.5 + u * 2.2;
      for (let i = -hw; i <= hw; i += 0.8) {
        const ni = i / hw;
        let v = 0.56 - ni * 0.34 - (j >= 42 ? 0.22 : 0);
        if (j > 8 && j < 38 && (j % 9 < 2) && Math.abs(ni) < 0.65) v -= 0.28;
        put(hx + i, hy, sample(grnR, clamp(v, 0.06, 0.96), Math.round(hx + i), hy, 0.04));
      }
    }

    // 2. Trigger guard loop & moving yellow pull trigger
    for (let y = 108; y <= 112; y++) for (let x = 48; x <= 73; x++) put(x + recoil, y, y < 110 ? grnR[7] : grnR[2]);
    for (let y = 93; y <= 112; y++) { put(72 + recoil, y, grnR[3]); put(73 + recoil, y, grnR[2]); }
    const trigX = 60 - squeeze * 0.9 + recoil;
    for (let y = 92; y <= 104; y++) {
      const c = (y - 98) * -0.4;
      put(trigX + c, y, yel); put(trigX + c + 1.5, y, orgR[6]); put(trigX + c + 3, y, orgR[3]);
    }

    // 3. Top clear orange cylindrical water tank bottle with sloshing waterline & bubble
    roundRect(45 + recoil, 58, 65 + recoil, 67, 2.0, (x, y) => y < 62 ? grnR[10] : grnR[2]);
    const tx0 = 25 + recoil, tx1 = 94 + recoil, ty0 = 32, ty1 = 62;
    roundRect(tx0, ty0, tx1, ty1, 12.0, (x, y) => {
      const u = (x - tx0) / (tx1 - tx0), v = (y - ty0) / (ty1 - ty0);
      const wl = 0.42 + slosh * (u - 0.5);
      let ov = v < wl ? 0.80 : clamp(0.56 - v * 0.24 - (u > 0.86 ? 0.25 : 0), 0.10, 0.88);
      if (Math.abs(v - wl) < 0.06) ov = 0.98;
      if (v > 0.14 && v < 0.28 && u > 0.14 && u < 0.72) ov = 1.0;
      if (Math.hypot(x - (54 + recoil), y - (49 - Math.sin(ph) * 2.0)) < 3.4) ov = 1.0;
      return ov >= 0.99 ? orgR[13] : sample(orgR, ov, x, y, 0.05);
    });

    // 4. Sculpted vivid lime-green barrel body facing RIGHT
    roundRect(18 + recoil, 64, 108 + recoil, 94, 8.5, (x, y) => {
      const v = (y - 64) / 30;
      let gv = clamp(0.76 - v * 0.52 - (x > 98 + recoil ? 0.22 : 0), 0.08, 0.98);
      if (v > 0.35 && v < 0.55 && x > 32 + recoil && x < 95 + recoil) gv = 0.78;
      return sample(grnR, gv, x, y, 0.05);
    });
    // Orange/yellow racing pump collar & ribbed muzzle tip
    roundRect(87 + recoil, 66, 102 + recoil, 92, 3.0, (x, y) => y < 72 ? yel : sample(orgR, clamp(0.62 - (y - 66) * 0.02, 0.14, 0.92), x, y, 0.04));
    roundRect(106 + recoil, 70, 122 + recoil, 88, 3.6, (x, y) => y < 75 ? yel : sample(orgR, clamp(0.60 - (y - 70) * 0.025, 0.14, 0.92), x, y, 0.04));
    for (let y = 74; y <= 84; y++) { put(122 + recoil, y, outD); put(121 + recoil, y, outD); }

    // 5. Shooting glossy cyan-blue water droplets squirting forward-right!
    if (cycle >= 2 && cycle < 20) {
      const drops = [
        { delay: 2, dx: 26, dy: -4.5, r: 4.8 },
        { delay: 5, dx: 21, dy:  2.8, r: 3.8 },
        { delay: 8, dx: 29, dy:  6.2, r: 3.2 },
      ];
      for (const dr of drops) {
        if (cycle < dr.delay) continue;
        const u = Math.min(1, (cycle - dr.delay) / 10);
        const px = 124 + u * dr.dx, py = 79 + u * dr.dy + u * u * 7.5;
        if (px < S - 6 && py < S - 6) {
          for (let dy = -Math.ceil(dr.r); dy <= Math.ceil(dr.r); dy++) for (let dx = -Math.ceil(dr.r); dx <= Math.ceil(dr.r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= dr.r) put(px + dx, py + dy, dx + dy < -0.6 ? white : sample(drpR, clamp(0.65 - (dx + dy) / dr.r * 0.35, 0.1, 0.98), Math.round(px + dx), Math.round(py + dy), 0.04));
          }
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return watergun_hi;
}
]);
