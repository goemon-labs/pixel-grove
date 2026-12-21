window.pixelBatch("2791-hi",[
function(){
const roast_beef_hi = (() => {
  // ローストビーフ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#210d11"), outM: hex("#451820"), outL: hex("#702b36"),
    c0: hex("#3b1610"), c1: hex("#6e2b1a"),
    r0: hex("#7d182b"), r1: hex("#b52e40"), r2: hex("#de5262"), r3: hex("#f7949b"),
    s0: hex("#2b100b"), s1: hex("#5e2918"), s2: hex("#ebd0a2"),
    h0: hex("#1d571e"), h1: hex("#40992e"), h2: hex("#85db54")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function addSlice(scx, scy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 4; dy <= Math.ceil(ry) + 4; dy++) {
      for (let dx = -Math.ceil(rx) - 4; dx <= Math.ceil(rx) + 4; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const wave = 0.08 * Math.sin(lx * 4.5);
        const dd = lx * lx + (ly + wave) ** 2;
        if (dd > 1.0) continue;
        const px = Math.round(scx + dx), py = Math.round(scy + dy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const i = py * size + px;
        occ[i] = 1;
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.24;
        let col = P.r1;
        if (dd > 0.78) col = (ly > 0.2 || lx > 0.4) ? P.c0 : P.c1;
        else if (ly > 0.35) col = P.r0;
        else if (ly < -0.18 && lx < 0.3) col = dith > -0.05 ? P.r2 : P.r1;
        if (dd < 0.46 && Math.sin(lx * 6.0 - ly * 2.0) > 0.66) col = P.r3;
        baseBuf[i] = col;
      }
    }
  }

  addSlice(49, 98, 31.2, 20.5, -0.35);
  addSlice(111, 98, 31.2, 20.5, 0.35);
  addSlice(80, 64, 33.8, 21.8, -0.05);
  addSlice(58, 80, 31.6, 20.0, -0.22);
  addSlice(102, 80, 31.6, 20.0, 0.20);
  addSlice(80, 93, 34.5, 21.0, 0.06);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 2.0;
    const shineX = 35 + (t / N) * 90;

    // Glossy savory brown gravy sauce ribbon drizzled across center
    for (let x = 44; x <= 116; x++) {
      const sy = Math.round(80 + Math.sin((x - 44) * 0.10) * 11.4);
      const isG = Math.abs(x - shineX) < 7.0;
      plot(x, sy - 2, isG ? P.s2 : P.s1);
      plot(x, sy - 1, isG ? P.s2 : P.s1);
      plot(x, sy,     P.s1);
      plot(x, sy + 1, P.s0);
      plot(x, sy + 2, P.s0);
      plot(x, sy + 3, P.s0);
    }

    // Fresh green herb sprig swaying gently atop
    const hx = 80 + sway * 0.6, hy = 49;
    for (let s = 0; s <= 26; s++) {
      const px = hx + s * 1.2 - 7;
      const py = hy + Math.sin(s * 0.23) * 3.0 - s * 0.32;
      plot(px, py, P.h0); plot(px, py + 1, P.h0);
      if (s % 6 === 0) {
        plot(px - 2, py - 4, P.h2); plot(px - 1, py - 3, P.h2);
        plot(px, py - 2, P.h1); plot(px + 2, py + 2, P.h1);
        plot(px + 3, py + 4, P.h0);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roast_beef_hi;
},
function(){
const clam_chowder_hi = (() => {
  // クラムチャウダー　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#1d1624"), outM: hex("#342b3d"), outL: hex("#574d63"),
    w0: hex("#6e7c9e"), w1: hex("#94a2bf"), w2: hex("#bcc6db"),
    w3: hex("#e0e4f0"), w4: hex("#f7f9fc"), w5: hex("#ffffff"),
    s0: hex("#b0a48a"), s1: hex("#e0d4b6"), s2: hex("#f7f0d6"), s3: hex("#fffdf2"),
    car: hex("#e3681e"),
    cl0: hex("#b59268"), cl1: hex("#e6d2b0"),
    cr0: hex("#a37533"), cr1: hex("#deb35b"),
    herb: hex("#2e8a29"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bowlRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const soupRamp = [P.s0, P.s1, P.s2, P.s3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 82, rx = 60.0, ry = 26.5, botY = 141;
  const srx = rx * 0.88, sry = ry * 0.85;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const poolMask = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  for (let y = 128; y <= botY; y++) {
    const hw = 28.5 - (y - 128) * 0.55;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setB(x, y, y >= botY - 1 ? P.w0 : u < -0.35 ? P.w3 : u > 0.35 ? P.w0 : P.w2);
    }
  }
  for (let y = rimY; y <= 130; y++) {
    const v = (y - rimY) / (130 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(27.0, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let bv = 0.66 - u * 0.36 - v * 0.24;
      if (u > -0.68 && u < -0.50 && v > 0.16 && v < 0.70) bv = 0.98;
      if (v > 0.85) bv = 0.10;
      setB(x, y, bowlRamp[clamp(Math.floor(bv * 5.0 + d), 0, 5)]);
    }
  }
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.78) {
        setB(x, y, ny > 0.2 && nx > 0.3 ? P.w2 : (nx < -0.2 || ny < -0.2 ? P.w5 : P.w4));
      } else if (dd <= 0.78) {
        const i = y * size + x;
        occ[i] = 1;
        poolMask[i] = 1;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 54, by: 58, h: 36, off: 0.0, amp: 4.2 },
    { bx: 80, by: 51, h: 38, off: 2.3, amp: 4.6 },
    { bx: 106, by: 60, h: 33, off: 4.4, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.0);

    for (let y = Math.round(rimY - sry); y <= Math.round(rimY + sry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const i = row + x;
        if (!poolMask[i]) continue;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const dd = nx * nx + ny * ny;
        const wave = Math.sin(Math.sqrt(dd) * 12.0 - phase * 2);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let sv = 0.62 + wave * 0.24;
        if (dd > 0.86) sv = 0.08;
        data[i] = soupRamp[clamp(Math.floor(sv * 3.4 + dith), 0, 3)];
      }
    }

    // Diced orange carrots, tender clams, oyster crackers & parsley
    for (const [kx, ky] of [[51, 80], [102, 89], [80, 95]]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) plot(kx + dx, ky + dy + bob, P.car);
    }
    for (const [mx, my] of [[71, 75], [95, 73], [62, 93]]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / 25 + (dy * dy) / 9 <= 1.0) plot(mx + dx, my + dy - bob, dy > 0 ? P.cl0 : P.cl1);
      }
    }
    for (const [qx, qy] of [[82, 80], [60, 86], [109, 82]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) === 5 && Math.abs(dy) === 3) continue;
          plot(qx + dx, qy + dy, dy >= 2 ? P.cr0 : P.cr1);
        }
      }
    }
    for (const [hx, hy] of [[78, 70], [64, 78], [91, 84], [102, 75], [71, 98], [49, 89]]) {
      plot(hx, hy, P.herb); plot(hx + 1, hy, P.herb); plot(hx + 2, hy + 1, P.herb);
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clam_chowder_hi;
},
function(){
const onion_gratin_soup_hi = (() => {
  // オニオングラタンスープ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#210f0d"), outM: hex("#452116"), outL: hex("#6e3c24"),
    k0: hex("#38190d"), k1: hex("#612e18"), k2: hex("#944b24"), k3: hex("#c2723e"),
    b0: hex("#692a0a"), b1: hex("#ab4f14"),
    c0: hex("#6e2908"), c1: hex("#ba6011"), c2: hex("#ebaa26"), c3: hex("#ffd859"), c4: hex("#fff7b5"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const cheeseRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const cx = 80, rimY = 82, rx = 55.5, ry = 25.0, botY = 138;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  for (const side of [-1, 1]) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = 0; dx <= 11; dx++) {
        if (Math.abs(dy) >= 6 && dx >= 10) continue;
        setB(cx + side * (53 + dx), 99 + dy, dy > 2 ? P.k0 : dy < -2 ? P.k3 : P.k2);
      }
    }
  }
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(26.5, rx * (0.46 + 0.54 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 8.8 + 8.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      setB(x, y, (v > 0.80 || u > 0.55) ? P.k0 : (u > 0.20 || v > 0.60) ? P.k1 : (u < -0.25 && v < 0.7) ? P.k3 : P.k2);
    }
  }
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.82) setB(x, y, ny > 0.2 ? P.k1 : P.k3);
      else if (dd <= 0.82) setB(x, y, dd > 0.72 ? P.b0 : P.b1);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 62, by: 52, h: 35, off: 0.3, amp: 4.2 },
    { bx: 97, by: 50, h: 35, off: 3.1, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const puff = Math.sin(phase) * 2.0;

    // Bubbly broiled gruyere cheese cap breathing gently
    const crx = rx * 0.96, cry = ry * 0.94 + puff * 1.0;
    for (let y = Math.round(rimY - cry - 6); y <= Math.round(rimY + cry + 16); y++) {
      for (let x = Math.round(cx - crx - 4); x <= Math.round(cx + crx + 4); x++) {
        const nx = (x - cx) / crx, ny = (y - (rimY - 2.6 - puff * 0.9)) / cry;
        const dd = nx * nx + ny * ny;
        const dripWave = 0.28 * Math.sin(nx * 5.2 + 0.6) + 0.16 * Math.cos(nx * 8.0);
        const inDrip = ny > 0.4 && Math.abs(nx) < 0.88 && ny < 1.15 + dripWave;
        if (dd > 1.0 && !inDrip) continue;

        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
        let cv = 0.62 - ny * 0.16 - nx * 0.14;
        if (inDrip && ny > 0.96 + dripWave) cv = 0.06;
        else if (dd > 0.84) cv = ny > 0.2 ? 0.10 : 0.28;

        const p1 = 1 - ((nx - 0.32) / 0.42) ** 2 - ((ny + 0.26) / 0.34) ** 2;
        const p2 = 1 - ((nx + 0.38) / 0.36) ** 2 - ((ny - 0.16) / 0.30) ** 2;
        const p3 = 1 - ((nx - 0.08) / 0.32) ** 2 - ((ny - 0.36) / 0.26) ** 2;
        const nWarp = (smoothNoise(x * 0.13, y * 0.13) - 0.5) * 0.42 + (smoothNoise(x * 0.30, y * 0.30) - 0.5) * 0.18;
        const bf = Math.max(p1, p2, p3) + nWarp;
        if (bf > 0.56) cv = dith > 0.08 ? 0.16 : 0.04;
        else if (bf > 0.34) cv = dith > 0.05 ? 0.34 : 0.18;
        else if (bf > 0.16) cv = Math.min(cv, 0.54);
        if (Math.hypot((nx + 0.12) * 0.9, (ny + 0.32) * 1.2) < 0.24 && bf < 0.20) cv = 0.98;
        plot(x, y, cheeseRamp[clamp(Math.floor(cv * 4.2 + dith), 0, 4)]);
      }
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return onion_gratin_soup_hi;
},
function(){
const caprese_salad_hi = (() => {
  // カプレーゼ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#210f12"), outM: hex("#451b1d"), outL: hex("#6e3130"),
    t0: hex("#6e0d12"), t1: hex("#b51b1b"), t2: hex("#e83327"), t3: hex("#ff7761"), seed: hex("#f7c85c"),
    m0: hex("#8a9ab8"), m1: hex("#b8c4db"), m2: hex("#ebeef5"), m3: hex("#ffffff"),
    b0: hex("#18541e"), b1: hex("#3b9c2f"), b2: hex("#82db54"),
    o0: hex("#e8b824"), o1: hex("#fffce0")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  function addTomato(tcx, tcy, rx, ry) {
    for (let k = 9; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const dd = nx * nx + ny * ny;
          if (dd > 1.0) continue;
          if (k > 0) {
            setB(tcx + dx, tcy + dy + k, (k >= 7 || ny > 0.3) ? P.t0 : P.t1);
          } else {
            let col = P.t2;
            const rr = Math.sqrt(dd);
            const ang = Math.atan2(ny, nx);
            const septa = Math.abs(Math.sin(ang * 2.0 + 0.3)) < 0.18;
            if (dd > 0.80) col = ny > 0.15 ? P.t0 : P.t1;
            else if (dd > 0.20 && dd < 0.68 && !septa) {
              col = P.t1;
              if (rr > 0.46 && rr < 0.66 && Math.abs(Math.sin(ang * 6.0)) > 0.82) col = P.seed;
            } else if (ny < -0.18 && nx < 0.28) {
              col = P.t3;
            }
            setB(tcx + dx, tcy + dy, col);
          }
        }
      }
    }
  }
  function addMozz(mcx, mcy, rx, ry) {
    for (let k = 9; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const dd = nx * nx + ny * ny;
          if (dd > 1.0) continue;
          if (k > 0) {
            setB(mcx + dx, mcy + dy + k, (k >= 7 || nx > 0.4) ? P.m0 : P.m1);
          } else {
            const dith = (bayer[(mcy + dy) & 3][(mcx + dx) & 3] / 16 - 0.5) * 0.25;
            let col = P.m2;
            if (dd > 0.85 && ny > 0) col = P.m0;
            else if (ny > 0.38 || nx > 0.45) col = dith > 0.08 ? P.m2 : P.m1;
            else if (ny < -0.22 && nx < 0.2) col = P.m3;
            setB(mcx + dx, mcy + dy, col);
          }
        }
      }
    }
  }
  function addBasil(bcx, bcy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const lx = (dx * ca + dy * sa) / 16.0;
        const ly = (-dx * sa + dy * ca) / 9.2;
        if (lx * lx + ly * ly > 1.0) continue;
        setB(bcx + dx, bcy + dy, ly > 0.4 ? P.b0 : (Math.abs(ly) < 0.14 && lx < 0.4 ? P.b2 : lx < -0.1 ? P.b2 : P.b1));
      }
    }
  }

  addTomato(44, 64, 27.0, 19.5);
  addMozz(60, 75, 26.5, 19.0);
  addBasil(53, 53, -0.5);
  addTomato(78, 84, 27.5, 19.5);
  addBasil(93, 64, 0.3);
  addMozz(98, 93, 26.5, 19.0);
  addTomato(115, 102, 26.5, 18.8);
  addBasil(120, 82, -0.2);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }

  const glints = [[38, 60], [62, 71], [78, 82], [98, 91], [115, 100]];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 6.0;

    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      let d = Math.abs(sweep - i * 1.1);
      d = Math.min(d, 6.0 - d);
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 5) plot(gx + ox, gy + oy, P.o0);
      }
      if (d < 1.1) {
        plot(gx - 1, gy - 1, P.o1); plot(gx, gy, P.o1);
        if (d < 0.55) {
          for (let k = 1; k <= 4; k++) {
            plot(gx - k, gy, P.o1); plot(gx + k, gy, P.o1);
            plot(gx, gy - k, P.o1); plot(gx, gy + k, P.o1);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return caprese_salad_hi;
},
function(){
const quiche_slice_hi = (() => {
  // キッシュ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#26140f"), outM: hex("#4d2a18"), outL: hex("#7c4724"),
    c0: hex("#59280e"), c1: hex("#944e1a"), c2: hex("#cc7f2e"), c3: hex("#ebb04d"), c4: hex("#ffe08f"),
    e0: hex("#c4962b"), e1: hex("#ebd05e"), e2: hex("#fff09c"), e3: hex("#fffde0"),
    s0: hex("#1d5420"), s1: hex("#409632"),
    b0: hex("#b54656"), b1: hex("#eb8691"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };

  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 78, by: 52, h: 31, off: 0.4, amp: 3.8 },
    { bx: 107, by: 48, h: 29, off: 3.1, amp: 3.6 }
  ];

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase * 2) * 1.5;

    const pt = [23, 96 + bounce * 0.5];
    const pb = [118, 55 + bounce * 0.3];
    const pf = [132, 98 + bounce * 0.5];
    const sideH = 36;

    // 1. Thick curved back golden fluted pastry crust wall
    for (let s = 0; s <= 90; s++) {
      const u = s / 90;
      const x = pb[0] + (pf[0] - pb[0]) * u;
      const yTop = pb[1] + (pf[1] - pb[1]) * u - Math.sin(u * Math.PI) * 5.6;
      const sc = Math.sin(u * Math.PI * 7.0);
      for (let d = 0; d <= sideH; d++) {
        let col = P.c2;
        if (d > sideH - 6) col = P.c0;
        else if (sc < -0.4) col = P.c1;
        else if (d < 7 && sc > 0.3) col = P.c4;
        else if (d < 11) col = P.c3;
        setG(x + 4, yTop + d - 4, col);
      }
    }

    // 2. Exposed front triangular custard cross-section wall with spinach & bacon
    for (let s = 0; s <= 112; s++) {
      const u = s / 112;
      const x = pt[0] + (pf[0] - pt[0]) * u;
      const yTop = pt[1] + (pf[1] - pt[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH, y = yTop + d;
        if (v > 0.78 || u > 0.90) {
          setG(x, y, v > 0.90 ? P.c0 : u > 0.92 ? P.c1 : P.c2);
          continue;
        }
        let col = v < 0.14 ? P.e2 : v > 0.62 ? P.e0 : P.e1;
        const sp1 = Math.hypot((u - 0.34) * 2.6 + Math.sin(v * 8) * 0.18, (v - 0.44) * 3.4);
        const sp2 = Math.hypot((u - 0.70) * 2.8 - Math.sin(v * 7) * 0.16, (v - 0.36) * 3.6);
        const bk1 = Math.abs(u - 0.52) < 0.055 && Math.abs(v - 0.55) < 0.095;
        const bk2 = Math.abs(u - 0.22) < 0.05 && Math.abs(v - 0.58) < 0.085;
        if (sp1 < 0.36 || sp2 < 0.34) col = v < 0.42 ? P.s1 : P.s0;
        else if (bk1 || bk2) col = v < 0.52 ? P.b1 : P.b0;
        setG(x, y, col);
      }
    }

    // 3. Smooth pale-yellow baked custard triangle top face
    const backLen = Math.hypot(pf[0] - pb[0], pf[1] - pb[1]);
    for (let y = 46; y <= 104; y++) {
      for (let x = 20; x <= 136; x++) {
        const d1 = (x - pb[0]) * (pt[1] - pb[1]) - (pt[0] - pb[0]) * (y - pb[1]);
        const d2 = (x - pf[0]) * (pb[1] - pf[1]) - (pb[0] - pf[0]) * (y - pf[1]);
        const d3 = (x - pt[0]) * (pf[1] - pt[1]) - (pf[0] - pt[0]) * (y - pt[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const uBack = ((x - pb[0]) * (pf[0] - pb[0]) + (y - pb[1]) * (pf[1] - pb[1])) / (backLen * backLen);
        const dBack = Math.abs(d2) / backLen;
        if (dBack < 11.0 && uBack >= -0.1 && uBack <= 1.1) {
          setG(x, y, dBack < 5.0 ? P.c4 : P.c3);
          continue;
        }
        let col = P.e2;
        if (Math.hypot(x - 82, y - 80) < 9.0 && Math.sin(phase) > 0) col = P.e3;
        else if (dBack < 19.0) col = P.e1;
        if (Math.hypot((x - 78) * 0.8 + Math.sin(y * 0.25) * 2.2, (y - 78) * 1.4) < 7.8
          || Math.hypot((x - 103) * 0.85, (y - 89) * 1.45) < 6.8) col = y < 80 ? P.s1 : P.s0;
        else if ((Math.abs(x - 59) < 5 && Math.abs(y - 87) < 4)
          || (Math.abs(x - 98) < 5 && Math.abs(y - 71) < 4)) col = y < 82 ? P.b1 : P.b0;
        setG(x, y, col);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) data[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quiche_slice_hi;
},
function(){
const nachos_platter_hi = (() => {
  // ナチョス　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#26120c"), outM: hex("#4d2814"), outL: hex("#7c4920"),
    t0: hex("#945812"), t1: hex("#cc9022"), t2: hex("#f2bd3a"), t3: hex("#ffe378"),
    c0: hex("#9e3e0b"), c1: hex("#de6812"), c2: hex("#fa9d24"), c3: hex("#ffe280"),
    r0: hex("#941210"), r1: hex("#e33024"),
    j0: hex("#1d5e20"), j1: hex("#4eb035")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function addChip(ccx, ccy, rad, rot, darker) {
    const p0 = [ccx + Math.cos(rot) * rad, ccy + Math.sin(rot) * rad * 0.85];
    const p1 = [ccx + Math.cos(rot + 2.2) * rad, ccy + Math.sin(rot + 2.2) * rad * 0.85];
    const p2 = [ccx + Math.cos(rot + 4.15) * rad, ccy + Math.sin(rot + 4.15) * rad * 0.85];
    const minX = Math.max(6, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(size - 7, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const minY = Math.max(6, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(size - 7, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = (x - p1[0]) * (p0[1] - p1[1]) - (p0[0] - p1[0]) * (y - p1[1]);
        const d2 = (x - p2[0]) * (p1[1] - p2[1]) - (p1[0] - p2[0]) * (y - p2[1]);
        const d3 = (x - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (y - p0[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const near = Math.abs(d1) < 110 || Math.abs(d2) < 110 || Math.abs(d3) < 110;
        let col = near ? P.t0 : darker ? P.t1 : P.t2;
        if (!near && y < ccy - 2 && x < ccx + 4) col = P.t3;
        const i = y * size + x;
        occ[i] = 1;
        baseBuf[i] = col;
      }
    }
  }

  addChip(38, 108, 28.8, -2.7, true);
  addChip(122, 106, 28.8, -0.4, true);
  addChip(62, 115, 30.6, -1.9, true);
  addChip(98, 113, 30.0, -1.2, true);
  addChip(46, 86, 28.8, -2.3, false);
  addChip(109, 86, 30.0, -0.8, false);
  addChip(67, 69, 28.4, -1.8, false);
  addChip(91, 73, 28.0, -1.1, false);
  addChip(80, 95, 29.2, -1.5, false);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const drip = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const sheenX = 40 + (t / N) * 80;

    // Lush molten orange cheddar blanket draped across chips
    for (let y = 57; y <= 106; y++) {
      for (let x = 40; x <= 120; x++) {
        const nx = (x - 80) / 37.8, ny = (y - 80) / 21.8;
        const skirt = 0.30 * Math.sin(nx * 5.6 + 0.7) + 0.16 * Math.cos(nx * 9.0);
        if (Math.abs(nx) > 1.0 || ny > 0.72 + skirt || ny < -0.78) continue;
        if (nx * nx + ny * ny * 1.15 > 1.12 + skirt * 0.5) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.24;
        let col = P.c1;
        if (ny > 0.62 + skirt * 0.8 || nx > 0.65) col = P.c0;
        else if (ny < -0.15 && nx < 0.3) col = dith > -0.05 ? P.c2 : P.c1;
        if (Math.abs(x - sheenX) < 6.8 && ny < 0.25) col = P.c3;
        plot(x, y, col);
      }
    }

    // Two glossy orange cheese drips gliding down front tortilla edges
    for (const dr of [
      { x: 78, y0: 93, len: 11 + drip * 14.5 },
      { x: 58, y0: 95, len: 9 + (1 - drip) * 10.0 }
    ]) {
      const lenI = Math.round(dr.len);
      for (let k = 0; k <= lenI; k++) {
        const isTip = k >= lenI - 4;
        const hw = isTip ? 4.0 : 2.5;
        for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
          if (Math.abs(ox) > hw) continue;
          plot(dr.x + ox, dr.y0 + k, ox > 1 ? P.c0 : (ox === -1 && isTip) ? P.c3 : ox === 0 ? P.c2 : P.c1);
        }
      }
    }

    // Diced vivid red tomatoes & green jalapeño rings
    for (const [tx, ty] of [[60, 78], [95, 78], [73, 69], [89, 91]]) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 3; dx++) plot(tx + dx, ty + dy, dy > 1 ? P.r0 : P.r1);
    }
    for (const [jx, jy] of [[80, 80], [55, 86], [102, 86]]) {
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 2.4 && d <= 5.2) plot(jx + dx, jy + dy, dy > 0 ? P.j0 : P.j1);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nachos_platter_hi;
},
function(){
const borscht_soup_hi = (() => {
  // ボルシチ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#1d101c"), outM: hex("#362033"), outL: hex("#5c4057"),
    w0: hex("#6e7c9e"), w1: hex("#94a2bf"), w2: hex("#bcc6db"),
    w3: hex("#e0e4f0"), w4: hex("#f7f9fc"), w5: hex("#ffffff"),
    s0: hex("#3d081c"), s1: hex("#730f2f"), s2: hex("#ab1844"), s3: hex("#d9325e"),
    c0: hex("#aeb0c7"), c1: hex("#e6e6f2"), c2: hex("#ffffff"),
    h0: hex("#1d571e"), h1: hex("#45ab34"), h2: hex("#85db54"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bowlRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const soupRamp = [P.s0, P.s1, P.s2, P.s3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 82, rx = 60.0, ry = 26.5, botY = 141;
  const srx = rx * 0.88, sry = ry * 0.85;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const poolMask = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  for (let y = 128; y <= botY; y++) {
    const hw = 28.5 - (y - 128) * 0.55;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setB(x, y, y >= botY - 1 ? P.w0 : u < -0.35 ? P.w3 : u > 0.35 ? P.w0 : P.w2);
    }
  }
  for (let y = rimY; y <= 130; y++) {
    const v = (y - rimY) / (130 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(27.0, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let bv = 0.66 - u * 0.36 - v * 0.24;
      if (u > -0.68 && u < -0.50 && v > 0.16 && v < 0.70) bv = 0.98;
      if (v > 0.85) bv = 0.10;
      setB(x, y, bowlRamp[clamp(Math.floor(bv * 5.0 + d), 0, 5)]);
    }
  }
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.78) {
        setB(x, y, ny > 0.2 && nx > 0.3 ? P.w2 : (nx < -0.2 || ny < -0.2 ? P.w5 : P.w4));
      } else if (dd <= 0.78) {
        const i = y * size + x;
        occ[i] = 1;
        poolMask[i] = 1;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 58, by: 56, h: 35, off: 0.2, amp: 4.2 },
    { bx: 97, by: 58, h: 35, off: 2.9, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    // Vivid deep ruby-magenta beetroot soup
    for (let y = Math.round(rimY - sry); y <= Math.round(rimY + sry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const i = row + x;
        if (!poolMask[i]) continue;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const dd = nx * nx + ny * ny;
        const rip = Math.sin(Math.sqrt(dd) * 14.0 - phase * 2);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let sv = 0.62 + rip * 0.24;
        if (dd > 0.86) sv = 0.08;
        data[i] = soupRamp[clamp(Math.floor(sv * 3.4 + dith), 0, 3)];
      }
    }

    // Pure white sour cream dollop expanding/contracting slowly in center
    const crx = 20.0 + pulse * 4.0, cry = 10.8 + pulse * 2.0;
    for (let dy = -Math.ceil(cry) - 1; dy <= Math.ceil(cry) + 1; dy++) {
      for (let dx = -Math.ceil(crx) - 1; dx <= Math.ceil(crx) + 1; dx++) {
        const nx = dx / crx, ny = dy / cry;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        plot(cx + dx, rimY + dy, dd > 0.82 ? P.c0 : (ny < -0.1 && nx < 0.25) ? P.c2 : P.c1);
      }
    }

    // Fresh bright green dill/herb sprig perched atop sour cream
    const hx = cx, hy = rimY - 2;
    plot(hx - 4, hy, P.h0); plot(hx - 3, hy - 1, P.h1); plot(hx - 2, hy - 2, P.h1);
    plot(hx, hy, P.h1); plot(hx, hy - 2, P.h2); plot(hx, hy - 4, P.h2);
    plot(hx + 2, hy - 2, P.h2); plot(hx + 4, hy, P.h1); plot(hx + 6, hy - 2, P.h0);
    plot(hx - 6, hy + 2, P.h1); plot(hx - 1, hy, P.h1); plot(hx + 1, hy - 1, P.h2);

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return borscht_soup_hi;
},
function(){
const prosciutto_plate_hi = (() => {
  // 生ハム盛り合わせ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#260f16"), outM: hex("#4d202b"), outL: hex("#783642"),
    p0: hex("#781f30"), p1: hex("#ad384a"), p2: hex("#d95f6e"),
    p3: hex("#f296a0"), f0: hex("#fae1d7"), gl: hex("#fffbf7")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  function addRibbon(pts, width) {
    const steps = 220;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, mu = 1 - u;
      const cx = mu*mu*mu*pts[0] + 3*mu*mu*u*pts[2] + 3*mu*u*u*pts[4] + u*u*u*pts[6];
      const cy = mu*mu*mu*pts[1] + 3*mu*mu*u*pts[3] + 3*mu*u*u*pts[5] + u*u*u*pts[7];
      const w = width * (0.72 + 0.34 * Math.sin(u * Math.PI));
      const xi = Math.round(cx);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        const ny = dy / w;
        const py = Math.round(cy + dy);
        if (xi < 6 || xi >= size - 6 || py < 6 || py >= size - 6) continue;
        const i = py * size + xi;
        occ[i] = 1;
        const dith = (bayer[py & 3][xi & 3] / 16 - 0.5) * 0.24;
        let col = P.p2;
        if (ny > 0.65) col = P.p0;
        else if (ny > 0.25) col = dith > 0.08 ? P.p2 : P.p1;
        else if (ny < -0.58) col = P.f0;
        else if (Math.abs(ny + 0.08 * Math.sin(u * 12.0)) < 0.14) col = P.f0;
        else if (ny < -0.18) col = P.p3;
        baseBuf[i] = col;
        sheenMask[i] = ny < -0.15 ? 1 : 0;
      }
    }
  }

  addRibbon([24, 102, 44, 71, 75, 106, 102, 80], 14.2);
  addRibbon([62, 66, 84, 40, 115, 75, 133, 98], 13.8);
  addRibbon([31, 115, 58, 89, 93, 120, 124, 102], 14.4);
  addRibbon([42, 75, 67, 49, 102, 53, 120, 78], 12.8);
  addRibbon([44, 93, 71, 66, 98, 102, 120, 84], 12.8);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const sheenX = 24 + (t / N) * 112;

    // Moist ruffled sheen gliding smoothly along delicate edges
    for (let y = 30; y <= 132; y++) {
      const row = y * size;
      for (let x = Math.max(16, Math.round(sheenX - 5)); x <= Math.min(144, Math.round(sheenX + 5)); x++) {
        const i = row + x;
        if (sheenMask[i]) data[i] = P.gl;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prosciutto_plate_hi;
},
function(){
const mussels_pot_hi = (() => {
  // ムール貝のワイン蒸し　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#11121c"), outM: hex("#262938"), outL: hex("#42475e"),
    p0: hex("#1a1a24"), p1: hex("#323442"), p2: hex("#525669"), p3: hex("#7d839c"),
    b0: hex("#a87b1a"), b1: hex("#ebbd38"), b2: hex("#fff2a1"),
    s0: hex("#141729"), s1: hex("#2e3759"), s2: hex("#5d709c"),
    m0: hex("#ad4010"), m1: hex("#f07c24"), m2: hex("#ffc469"),
    h0: hex("#1e5e1f"), h1: hex("#48ad36"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };

  const cx = 80, cy = 94, rx = 58.0, ry = 30.5;
  const brx = rx * 0.85, bry = ry * 0.82;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const brothMask = new Uint8Array(size * size);
  const brothXY = new Float32Array(size * size * 2);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Two iron loop handles
  for (const side of [-1, 1]) {
    for (let a = -65; a <= 65; a += 2.5) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (56.0 + Math.cos(ang) * 11.2);
      const hy = cy + 4 + Math.sin(ang) * 11.0;
      setB(hx, hy - 1, a < 0 ? P.p3 : P.p1);
      setB(hx, hy,     P.p1);
      setB(hx, hy + 1, P.p0);
      setB(hx, hy + 2, P.p0);
    }
  }
  // 2. Matte-black shallow iron pot body & rim
  for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 15); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 11.8)) / ry;
      if (nx * nx + ny * ny <= 1.0) setB(x, y, ny > 0.75 || nx > 0.5 ? P.p0 : P.p1);
    }
  }
  for (let y = Math.round(cy - ry - 2); y <= Math.round(cy + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.80) {
        setB(x, y, (ny < -0.15 || nx < -0.25) ? P.p3 : (ny > 0.3 && nx > 0.3 ? P.p0 : P.p2));
      } else if (dd <= 0.80) {
        const i = y * size + x;
        occ[i] = 1;
        brothMask[i] = 1;
        brothXY[i * 2] = (x - cx) / brx;
        brothXY[i * 2 + 1] = (y - cy) / bry;
      }
    }
  }

  // Build open mussel foreground overlay buffer
  const topBuf = new Uint32Array(size * size);
  const topOcc = new Uint8Array(size * size);
  function setT(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    topOcc[i] = 1;
    topBuf[i] = col;
  }
  function addOpenMussel(mcx, mcy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const lx = (dx * ca + dy * sa) / 14.2;
        const ly = (-dx * sa + dy * ca) / 8.8;
        const dd = lx * lx + ly * ly;
        if (dd > 1.0) continue;
        setT(mcx + dx, mcy + dy - 6, (dd > 0.72 && ly < 0) ? P.s2 : ly > 0.2 ? P.s0 : P.s1);
      }
    }
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const lx = (dx * ca + dy * sa) / 13.8;
        const ly = (-dx * sa + dy * ca) / 8.4;
        const dd = lx * lx + ly * ly;
        if (dd > 1.0) continue;
        let col = P.s0;
        if (dd < 0.56) col = ly > 0.2 ? P.m0 : (lx < -0.1 && ly < -0.1) ? P.m2 : P.m1;
        else if (ly < -0.3) col = P.s2;
        setT(mcx + dx, mcy + dy + 2, col);
      }
    }
  }
  addOpenMussel(57, 78, -0.35);
  addOpenMussel(101, 78, 0.35);
  addOpenMussel(80, 69, 0.05);
  addOpenMussel(46, 94, -0.2);
  addOpenMussel(111, 94, 0.25);
  addOpenMussel(67, 97, 0.12);
  addOpenMussel(93, 99, -0.15);

  for (const [hx, hy] of [[61, 73], [82, 76], [101, 90], [69, 92], [49, 88], [95, 73], [80, 103]]) {
    setT(hx, hy, P.h1); setT(hx + 1, hy, P.h1); setT(hx + 2, hy + 1, P.h0); setT(hx, hy + 1, P.h0);
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (topOcc[i]) sprite[i] = topBuf[i];
      else if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 53, by: 56, h: 35, off: 0.2, amp: 4.2 },
    { bx: 80, by: 50, h: 36, off: 2.4, amp: 4.6 },
    { bx: 107, by: 58, h: 33, off: 4.5, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // Shimmering golden white-wine broth peeking underneath open mussels
    for (let y = Math.round(cy - bry); y <= Math.round(cy + bry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - brx); x <= Math.round(cx + brx); x++) {
        const i = row + x;
        if (!brothMask[i] || topOcc[i]) continue;
        const nx = brothXY[i * 2], ny = brothXY[i * 2 + 1];
        const sh = Math.sin(nx * 6.0 + phase * 2) * Math.cos(ny * 6.0 - phase);
        data[i] = sh > 0.56 ? P.b2 : (nx * nx + ny * ny > 0.8 ? P.b0 : P.b1);
      }
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mussels_pot_hi;
},
function(){
const katsudon_bowl_hi = (() => {
  // かつ丼　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#15111f"), outM: hex("#261d36"), outL: hex("#453959"),
    b0: hex("#141a36"), b1: hex("#25315e"), b2: hex("#3d5091"), b3: hex("#728fd1"), gold: hex("#c99b3a"),
    r0: hex("#b5b9cc"), r1: hex("#f2f0e6"),
    k0: hex("#54250b"), k1: hex("#8f4616"), k2: hex("#cc7c26"), k3: hex("#f2b44b"),
    e0: hex("#bf8111"), e1: hex("#f0ba26"), e2: hex("#ffe666"), e3: hex("#fffce0"),
    m0: hex("#1d571e"), m1: hex("#45ab34"), m2: hex("#8ee35f"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bowlRamp = [P.b0, P.b1, P.b2, P.b3];
  const katsuRamp = [P.k0, P.k1, P.k2, P.k3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, rimY = 80, rx = 61.5, ry = 26.5, botY = 141;
  const rimLimit = x => rimY + 17.8 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 58.2, 2) * 0.95));
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Foot ring & deep indigo-lacquer donburi bowl with gold rim
  for (let y = 128; y <= botY; y++) {
    const hw = 30.0 - (y - 128) * 0.55;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setB(x, y, y >= botY - 2 || u > 0.35 ? P.b0 : u < -0.35 ? P.b2 : P.b1);
    }
  }
  for (let y = rimY - 2; y <= 130; y++) {
    const v = (y - (rimY - 2)) / (130 - (rimY - 2));
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(28.0, rx * (0.45 + 0.55 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const rimArc = rimY + 18.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y < rimArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.24;
      if (y < rimArc + 4.4) {
        setB(x, y, P.gold);
      } else {
        let bv = 0.54 - u * 0.38 - v * 0.24;
        if (u > -0.68 && u < -0.50 && v > 0.16 && v < 0.70) bv = 0.98;
        if (v > 0.85) bv = 0.08;
        setB(x, y, bowlRamp[clamp(Math.floor(bv * 3.4 + d), 0, 3)]);
      }
    }
  }
  for (let y = rimY - 26; y <= rimY + 4; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / 24.0;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && ny < 0.12 && dd > 0.82) setB(x, y, P.gold);
    }
  }

  // 2. Fluffy white rice peeking at bowl edges
  for (let y = rimY - 22; y <= rimY + 22; y++) {
    for (let x = cx - 56; x <= cx + 56; x++) {
      if (y >= rimLimit(x)) continue;
      const nx = (x - cx) / 55.0, ny = (y - rimY) / 26.0;
      if (nx * nx + ny * ny <= 0.96) {
        const g = Math.sin(x * 0.65 + y * 0.32);
        setB(x, y, (g < -0.35 || ny > 0.35) ? P.r0 : P.r1);
      }
    }
  }

  // 3. Four thick crispy golden panko-crusted tonkatsu slices
  for (const sl of [
    { x0: 34, x1: 54, h: 26 }, { x0: 56, x1: 76, h: 32 },
    { x0: 78, x1: 98, h: 32 }, { x0: 100, x1: 120, h: 26 }
  ]) {
    for (let x = sl.x0; x <= sl.x1; x++) {
      const u = (x - sl.x0) / (sl.x1 - sl.x0);
      const topY = rimY - sl.h + 8 + (u > 0.18 && u < 0.82 ? 0 : 2);
      for (let y = topY; y <= rimY + 13; y++) {
        if (y >= rimLimit(x)) continue;
        const panko = Math.sin(x * 0.58 + y * 0.48) * 0.6 + (hash2(x, y) - 0.5) * 0.4;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let kv = (x <= sl.x0 + 1 || x >= sl.x1 - 1) ? 0.08 : 0.62 + panko * 0.34;
        if (y > rimY + 4) kv -= 0.28;
        setB(x, y, katsuRamp[clamp(Math.floor(kv * 3.4 + dith), 0, 3)]);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 53, by: 52, h: 35, off: 0.0, amp: 4.2 },
    { bx: 80, by: 46, h: 37, off: 2.1, amp: 4.6 },
    { bx: 107, by: 54, h: 34, off: 4.3, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 34 + (t / N) * 92;
    const jig = Math.sin(phase * 2) * 1.0;

    // 4. Silky glossy soft-set runny egg blanket gently shimmering
    for (let y = rimY - 17; y <= rimY + 19; y++) {
      for (let x = cx - 50; x <= cx + 50; x++) {
        if (y >= rimLimit(x)) continue;
        const nx = (x - cx) / 47.8, ny = (y - (rimY + 2.2 + jig * 0.8)) / 20.0;
        const wave = 0.24 * Math.sin(nx * 5.0 + 0.4) + 0.14 * Math.cos(ny * 4.5);
        if (nx * nx + ny * ny > 0.92 + wave) continue;
        if (ny < -0.35 + Math.sin(nx * 6.0) * 0.25 && Math.abs(nx) < 0.68) continue;
        let col = P.e1;
        if (ny > 0.52 || wave < -0.18) col = P.e0;
        else if (Math.sin(nx * 4.5 + ny * 3.5 + phase) > 0.35) col = P.e2;
        if (Math.abs(x - shineX) < 6.4 && ny < 0.28) col = P.e3;
        plot(x, y, col);
      }
    }

    // 5. Crisp vibrant green trefoil mitsuba herb sprig on top
    const mx = cx + 2, my = rimY - 4 + Math.round(jig * 0.6);
    for (let k = 0; k <= 6; k++) plot(mx, my + k - 2, k > 3 ? P.m0 : P.m1);
    for (const [lx, ly] of [[-9, -4], [9, -4], [0, -11]]) {
      for (let dy = -4; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 5) continue;
          plot(mx + lx + dx, my + ly + dy, dy > 1 ? P.m0 : dx < 0 ? P.m2 : P.m1);
        }
      }
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return katsudon_bowl_hi;
}
]);
