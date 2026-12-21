window.pixelBatch("2751-hi",[
function(){
const maritozzo_hi = (() => {
  // マリトッツォ　12fps・48コマ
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
    outD: hex("#281316"), outM: hex("#4d2218"), outL: hex("#7c3b1e"),
    b0: hex("#522111"), b1: hex("#783217"), b2: hex("#a1491e"),
    b3: hex("#c76626"), b4: hex("#e38634"), b5: hex("#f5ab4c"),
    b6: hex("#ffd075"), b7: hex("#ffecb0"), b8: hex("#fff7d6"),
    k0: hex("#996d3c"), k1: hex("#c99d62"), k2: hex("#e8c88f"), k3: hex("#faf0cb"),
    c0: hex("#8798bd"), c1: hex("#aab8d6"), c2: hex("#cbd4e8"),
    c3: hex("#e2e7f2"), c4: hex("#f2f4fa"), c5: hex("#fbfcfe"), c6: hex("#ffffff")
  };
  const bunRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.b8];
  const crumbRamp = [P.k0, P.k1, P.k2, P.k3];
  const creamRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6];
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

  const cx = 80;
  const bunBuf = new Uint32Array(size * size);
  const bunOcc = new Uint8Array(size * size);
  const upperMask = new Uint8Array(size * size);
  const creamMask = new Uint8Array(size * size);
  const creamPos = new Float32Array(size * size * 2);

  const capY = (x) => {
    const u = (x - cx) / 59.5;
    return 62.5 - 12.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
  };
  const lowArc = (x) => {
    const u = (x - cx) / 57.5;
    return 102.0 + 10.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.90));
  };

  // Precompute static lower and upper brioche buns with baked egg-wash gloss & crumb lip
  for (let y = 84; y <= 145; y++) {
    for (let x = 18; x <= 142; x++) {
      const nx = (x - cx) / 59.5;
      const ny = (y - 106.0) / 32.2;
      const d = nx * nx + (ny < 0 ? ny * ny * 0.85 : ny * ny * 1.12);
      if (d > 1.0) continue;
      if (y > 136 && Math.abs(nx) < 0.62) continue;
      const i = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.34;
      const tex = smoothNoise(x * 0.20, y * 0.20) * 0.6 + hash2(x, y) * 0.4;
      let val = 0.52 - ny * 0.26 - nx * 0.22 + (tex - 0.5) * 0.14;
      if (d > 0.86 || ny > 0.62) val -= 0.28;
      if (nx < -0.18 && ny < 0.18 && ny > -0.4) val += 0.14;
      if (ny > 0.72) val = 0.08;
      bunBuf[i] = bunRamp[clamp(Math.floor(val * 7.2 + dither), 0, 7)];
      bunOcc[i] = 1;
    }
  }

  // Lower inner toasted crumb lip
  for (let y = 96; y <= 122; y++) {
    for (let x = 22; x <= 138; x++) {
      const u = (x - cx) / 57.5;
      if (Math.abs(u) > 0.96) continue;
      const by = lowArc(x);
      if (y >= by + 1 && y <= by + 6.8) {
        const i = y * size + x;
        const pore = smoothNoise(x * 0.55, y * 0.55);
        const tiny = hash2(x, y);
        let kv = y < by + 2.6 ? 0.08 : 0.78 - Math.abs(u) * 0.24 - ((y - by) / 7) * 0.28;
        if (pore < 0.25 || tiny < 0.10) kv -= 0.36;
        bunBuf[i] = y < by + 2.8 ? P.b0 : crumbRamp[clamp(Math.floor(kv * 3.5), 0, 3)];
        bunOcc[i] = 1;
      }
    }
  }

  // Upper plump rounded brioche dome
  for (let y = 18; y <= 82; y++) {
    for (let x = 18; x <= 142; x++) {
      const nx = (x - cx) / 60.0;
      const ny = (y - 56.5) / 36.8;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const lip = capY(x);
      if (y > lip + 4.8) continue;
      const i = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      if (y > lip + 1.4) {
        bunBuf[i] = Math.abs(nx) > 0.88 ? P.b0 : P.b1;
      } else if (y > lip - 2.6) {
        const pore = smoothNoise(x * 0.52, y * 0.52);
        let kv = 0.82 - Math.abs(nx) * 0.26;
        if (pore < 0.26 || hash2(x, y) < 0.10) kv -= 0.38;
        bunBuf[i] = crumbRamp[clamp(Math.floor(kv * 3.5), 0, 3)];
      } else {
        const tex = smoothNoise(x * 0.18, y * 0.18);
        const toast = smoothNoise(x * 0.08 + 3.1, y * 0.09 - 1.2);
        let val = 0.56 - ny * 0.32 - nx * 0.24 + (tex - 0.5) * 0.12 - (toast > 0.65 ? (toast - 0.65) * 0.55 : 0);
        if (d > 0.89 && ny < -0.1) val -= 0.18;
        // Soft glossy brioche egg-wash sheen
        const g1 = Math.hypot((nx + 0.30) * 1.15, (ny + 0.58) * 2.1);
        const g2 = Math.hypot((nx + 0.02) * 1.6, (ny + 0.68) * 2.6);
        if (g1 < 0.20) val = 0.96;
        else if (g1 < 0.34) val = Math.max(val, 0.80);
        else if (g2 < 0.16) val = Math.max(val, 0.86);
        // Tiny golden baked flour micro-specks
        if (hash2(x, y) > 0.985 && ny < 0) val += 0.16;
        bunBuf[i] = bunRamp[clamp(Math.floor(val * 8.0 + dither), 0, 8)];
      }
      bunOcc[i] = 1;
      upperMask[i] = 1;
    }
  }

  // Precompute static cream region for super fast per-frame shading & jiggle
  const baseCream = new Uint32Array(size * size);
  const creamOcc = new Uint8Array(size * size);
  for (let y = 38; y <= 116; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / 57.0;
      const ny = (y - 76.5) / 38.0;
      const frontArc = lowArc(x);
      if (y > frontArc + 1.2) continue;
      const d = nx * nx + ny * ny * (ny < 0 ? 1.12 : 0.92);
      if (d > 1.0) continue;
      const i = y * size + x;
      if (upperMask[i]) continue;
      creamOcc[i] = 1;
      creamPos[i * 2] = nx;
      creamPos[i * 2 + 1] = ny;
      const spatula = Math.sin(nx * 5.2 - ny * 1.8) * 0.055 + Math.cos(ny * 8.0 + nx * 2.0) * 0.03;
      const distLip = y - capY(x);
      const lipShade = distLip > 0 && distLip < 11 ? (1 - distLip / 11) * 0.34 : 0;
      const distBot = frontArc - y;
      const botShade = distBot < 14 ? (1 - distBot / 14) * 0.42 : 0;
      let val = 0.78 - ny * 0.24 - nx * 0.22 - lipShade - botShade + spatula;
      if (d > 0.85) val -= (d - 0.85) * 1.6;
      if (distBot < 2.2) val = 0.05;
      if (nx < -0.10 && ny < -0.10 && lipShade < 0.08) val += 0.10;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      baseCream[i] = creamRamp[clamp(Math.floor(val * 5.8 + dither), 0, 5)];
      creamMask[i] = 1;
    }
  }

  // Build composite base + selective outline cache
  const fullOcc = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    fullOcc[i] = (bunOcc[i] || creamOcc[i]) ? 1 : 0;
  }
  const baseSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (upperMask[i]) baseSprite[i] = bunBuf[i];
      else if (creamOcc[i]) baseSprite[i] = baseCream[i];
      else if (bunOcc[i]) baseSprite[i] = bunBuf[i];
      else if (fullOcc[i - 1] || fullOcc[i + 1] || fullOcc[i - size] || fullOcc[i + size]) {
        baseSprite[i] = y > 112 || x > 122 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!baseSprite[i] && y > 110 && fullOcc[i - size] && !fullOcc[i + size]) baseSprite[i] = P.outD;
    }
  }

  return function(frame = 0) {
    data.set(baseSprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jigX = Math.round(Math.sin(phase) * 1.6);
    const jigY = Math.round(Math.cos(phase * 2) * 1.0);
    const shineX = -0.62 + 1.24 * (0.5 + 0.5 * Math.sin(phase - Math.PI / 2));

    // Gently shift cream surface texture & sweep silky gloss arc
    for (let y = 44; y <= 113; y++) {
      const row = y * size;
      for (let x = 22; x <= 138; x++) {
        const i = row + x;
        if (!creamMask[i]) continue;
        const sx = x - jigX;
        const sy = y - jigY;
        let col = baseCream[i];
        if (sx >= 20 && sx <= 140 && sy >= 38 && sy <= 116) {
          const si = sy * size + sx;
          if (creamOcc[si]) col = baseCream[si];
        }
        const nx = creamPos[i * 2];
        const ny = creamPos[i * 2 + 1];
        const gd = Math.hypot((nx - shineX) * 1.22, (ny + 0.12) * 1.55);
        const rimArc = Math.abs(ny - (-0.18 + Math.sin(nx * 2.5) * 0.08));
        if (gd < 0.25 && ny < 0.45 && (y - capY(x)) > 6) {
          col = P.c6;
        } else if (gd < 0.40 && rimArc < 0.22 && (y - capY(x)) > 5) {
          col = (bayer[y & 3][x & 3] & 1) ? P.c6 : P.c5;
        }
        data[i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maritozzo_hi;
},
function(){
const egg_tart_hi = (() => {
  // エッグタルト　12fps・48コマ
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
    outD: hex("#261210"), outM: hex("#4a2216"), outL: hex("#733b1b"),
    p0: hex("#572410"), p1: hex("#7d3816"), p2: hex("#a8541f"),
    p3: hex("#cf7429"), p4: hex("#ea973c"), p5: hex("#fabb5d"),
    p6: hex("#ffdb8c"), p7: hex("#fff2bd"),
    c0: hex("#a65a0d"), c1: hex("#d18212"), c2: hex("#eda91d"),
    c3: hex("#ffcb30"), c4: hex("#ffe366"), c5: hex("#fff5a8"), c6: hex("#fffde0"),
    b0: hex("#3b150c"), b1: hex("#632511"), b2: hex("#943c16"), b3: hex("#c45c1b")
  };
  const pastryRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7];
  const custRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6];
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

  const cx = 80, rimY = 67, rxTop = 62.0, ryTop = 35.0, botY = 132;
  const rxC = rxTop * 0.76, ryC = ryTop * 0.74;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const custMask = new Uint8Array(size * size);
  const custField = new Float32Array(size * size * 3); // nx, ny, bField

  // 1. Tapered multi-layered flaky puff pastry body
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const hw = rxTop * (1.0 - 0.34 * Math.pow(v, 1.05));
    for (let x = Math.round(cx - hw - 3); x <= Math.round(cx + hw + 3); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.01) continue;
      const botArc = botY - 12.6 + 12.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y > botArc) continue;
      const ang = Math.asin(clamp(u, -1, 1));
      const flakeShift = (smoothNoise(x * 0.14, y * 0.18) - 0.5) * 2.2;
      const layerWave = Math.sin((y - rimY) * 0.68 + Math.cos(ang * 3.0) * 2.8 + u * 3.5 + flakeShift);
      const pleat = Math.sin(ang * 10.0);
      const i = y * size + x;
      occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.34;
      let val = 0.56 - u * 0.32 - v * 0.20 + layerWave * 0.18 + pleat * 0.08;
      if (layerWave < -0.58) val -= 0.24;
      if (layerWave > 0.60 && u < 0.35) val += 0.16;
      if (v > 0.84) val -= 0.28;
      if (botArc - y < 3) val = 0.08;
      if (hash2(x, y) > 0.94) val += (hash2(x + 9, y) > 0.5 ? 0.14 : -0.14);
      baseBuf[i] = pastryRamp[clamp(Math.floor(val * 6.8 + dither), 0, 7)];
    }
  }

  // 2. Crisp concentric layered puff pastry rim
  for (let y = Math.round(rimY - ryTop - 5); y <= Math.round(rimY + ryTop + 5); y++) {
    for (let x = Math.round(cx - rxTop - 5); x <= Math.round(cx + rxTop + 5); x++) {
      const nx = (x - cx) / rxTop;
      const ny = (y - rimY) / ryTop;
      const ang = Math.atan2(ny, nx);
      const ruff = 0.032 * Math.sin(ang * 14.0) + 0.018 * Math.cos(ang * 7.0) + (smoothNoise(x * 0.2, y * 0.2) - 0.5) * 0.025;
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + ruff) continue;
      const i = y * size + x;
      occ[i] = 1;
      if (d > 0.72) {
        const ring = Math.sin((d - 0.72) * 44.0 + Math.sin(ang * 7.0) * 1.4 + smoothNoise(x * 0.2, y * 0.2) * 1.6);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.32;
        let val = 0.62 - nx * 0.22 - ny * 0.18 + ring * 0.22;
        if (d > 0.94 && ny > 0.08) val -= 0.28;
        if (ring < -0.58) val -= 0.20;
        if (d < 0.76 && ny < 0.1) val = 0.14;
        if (d > 0.80 && d < 0.93 && ny < 0.12 && nx < 0.4 && ring > 0.5) val = 0.96;
        baseBuf[i] = pastryRamp[clamp(Math.floor(val * 7.0 + dither), 0, 7)];
      } else {
        custMask[i] = 1;
      }
    }
  }

  // Precompute custard fill metadata + caramelized pastel-de-nata scorch patches
  for (let y = Math.round(rimY - ryC - 3); y <= Math.round(rimY + ryC + 4); y++) {
    for (let x = Math.round(cx - rxC - 3); x <= Math.round(cx + rxC + 3); x++) {
      const nx = (x - cx) / rxC;
      const ny = (y - (rimY + 1.5)) / ryC;
      const d = nx * nx + ny * ny;
      const i = y * size + x;
      if (d <= 1.0) {
        custMask[i] = 1;
        occ[i] = 1;
        const bx1 = (nx - 0.36) / 0.44, by1 = (ny + 0.32) / 0.36;
        const bx2 = (nx + 0.42) / 0.35, by2 = (ny - 0.28) / 0.30;
        const bx3 = (nx - 0.08) / 0.28, by3 = (ny - 0.46) / 0.24;
        const nWarp = (smoothNoise(x * 0.12, y * 0.12) - 0.5) * 0.24;
        const bf = Math.max(
          1 - (bx1 * bx1 + by1 * by1),
          1 - (bx2 * bx2 + by2 * by2),
          1 - (bx3 * bx3 + by3 * by3)
        ) + nWarp;
        custField[i * 3] = nx;
        custField[i * 3 + 1] = ny;
        custField[i * 3 + 2] = bf;
      } else if (d <= 1.09 && ny < 0.20) {
        baseBuf[i] = P.p0;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = -0.32 + Math.sin(phase) * 0.26;
    const shineY = -0.20 + Math.cos(phase) * 0.14;
    const sweep = Math.sin(phase) * 0.72;

    for (let y = Math.round(rimY - ryC - 2); y <= Math.round(rimY + ryC + 4); y++) {
      const row = y * size;
      for (let x = Math.round(cx - rxC - 2); x <= Math.round(cx + rxC + 2); x++) {
        const i = row + x;
        if (!custMask[i]) continue;
        const nx = custField[i * 3];
        const ny = custField[i * 3 + 1];
        const bf = custField[i * 3 + 2];
        const d = nx * nx + ny * ny;
        const r = Math.sqrt(d);
        const ripple = Math.sin(r * 10.5 - phase) * 0.5 + 0.5;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;

        let col;
        const sd = Math.hypot((nx - shineX) * 0.85, (ny - shineY) * 1.15);
        const glint = Math.hypot((nx - 0.30 - sweep * 0.25) * 1.4, (ny + 0.26) * 2.2);
        if (bf > 0.48) {
          const edgeWarm = bf < 0.56 ? P.b2 : P.b1;
          col = (glint < 0.14 && d < 0.82 && bf < 0.72) ? P.c4 : (bf > 0.70 ? P.b0 : edgeWarm);
        } else if (bf > 0.24) {
          col = (glint < 0.16 && d < 0.82) ? P.c5 : (dith > 0.14 ? P.b1 : P.b2);
        } else if (bf > 0.06) {
          col = (sd < 0.22) ? P.c5 : (dith > 0.12 ? P.b2 : P.b3);
        } else {
          let cv = 0.56 - ny * 0.18 - nx * 0.16 + (ripple - 0.5) * 0.20 * (1 - d * 0.5);
          if (d > 0.84) cv -= 0.34;
          if (sd < 0.18) cv = 0.96;
          else if (sd < 0.36) cv = Math.max(cv, 0.80);
          col = custRamp[clamp(Math.floor(cv * 5.8 + dith), 0, 6)];
        }
        data[i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return egg_tart_hi;
},
function(){
const lemon_tart_hi = (() => {
  // レモンタルト　12fps・48コマ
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
    outD: hex("#261310"), outM: hex("#4d2518"), outL: hex("#78401e"),
    p0: hex("#592712"), p1: hex("#853f1a"), p2: hex("#b05e24"),
    p3: hex("#d48234"), p4: hex("#eba84c"), p5: hex("#ffcb72"), p6: hex("#ffebb0"),
    l0: hex("#ad6f07"), l1: hex("#d4960d"), l2: hex("#edb816"),
    l3: hex("#ffd524"), l4: hex("#ffea5e"), l5: hex("#fff6a8"), l6: hex("#ffffe8"),
    m0: hex("#8e9ec2"), m1: hex("#b2bed9"), m2: hex("#d2d9ea"),
    m3: hex("#e8ecf5"), m4: hex("#f7f9fc"), m5: hex("#ffffff"),
    t0: hex("#b36824"), t1: hex("#de9544"), t2: hex("#f5c278")
  };
  const crustRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6];
  const curdRamp = [P.l0, P.l1, P.l2, P.l3, P.l4, P.l5, P.l6];
  const merRamp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5];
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

  const cx = 80, rimY = 74, rx = 64.0, ry = 34.0, botY = 128;
  const rxC = rx * 0.80, ryC = ry * 0.79;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const curdMask = new Uint8Array(size * size);
  const merMask = new Uint8Array(size * size);

  function setB(x, y, col, isMer) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
    if (isMer) merMask[i] = 1;
  }

  // 1. Fluted scalloped golden-brown tart shell wall
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const hw = rx * (1.0 - 0.13 * v);
    for (let x = Math.round(cx - hw - 4); x <= Math.round(cx + hw + 4); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.02) continue;
      const botArc = botY - 13.5 + 13.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y > botArc) continue;
      const ang = Math.asin(clamp(u, -1, 1));
      const flute = Math.sin(ang * 13.0);
      const tex = (smoothNoise(x * 0.35, y * 0.35) - 0.5) * 0.12;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.54 - u * 0.28 - v * 0.22 + flute * 0.22 + tex;
      if (v > 0.80 || botArc - y < 3) val = 0.10;
      if (flute < -0.58) val -= 0.16;
      setB(x, y, crustRamp[clamp(Math.floor(val * 6.2 + dith), 0, 6)], false);
    }
  }

  // 2. Scalloped wavy top crust ring
  for (let y = Math.round(rimY - ry - 7); y <= Math.round(rimY + ry + 7); y++) {
    for (let x = Math.round(cx - rx - 7); x <= Math.round(cx + rx + 7); x++) {
      const nx = (x - cx) / rx;
      const ny = (y - rimY) / ry;
      const ang = Math.atan2(ny, nx);
      const scallop = 0.068 * Math.sin(ang * 14.0);
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + scallop) continue;
      if (d > 0.78) {
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        const tex = (hash2(x, y) - 0.5) * 0.10;
        let val = 0.64 - nx * 0.20 - ny * 0.20 + scallop * 3.0 + tex;
        if (d > 0.94 + scallop * 0.5 && ny < 0.12 && nx < 0.3) val = 0.94;
        if (d < 0.82 && ny < 0.15) val = 0.12;
        setB(x, y, crustRamp[clamp(Math.floor(val * 6.2 + dith), 0, 6)], false);
      } else {
        const i = y * size + x;
        occ[i] = 1;
        curdMask[i] = 1;
      }
    }
  }

  // Pre-fill curd rim border & soft shadow beneath meringue
  for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
    for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
      const nx = (x - cx) / rxC;
      const ny = (y - rimY) / ryC;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      curdMask[i] = 1;
    }
  }

  // 3. Cute plump piped white meringue rosette (3 tiers + curved kiss tip)
  const tiers = [
    { cy: 70.0, rx: 21.5, ry: 11.2 },
    { cy: 59.5, rx: 15.2, ry: 8.8 },
    { cy: 51.0, rx: 8.8, ry: 6.8 }
  ];
  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    for (let dy = -Math.ceil(tr.ry) - 3; dy <= Math.ceil(tr.ry) + 3; dy++) {
      for (let dx = -Math.ceil(tr.rx) - 3; dx <= Math.ceil(tr.rx) + 3; dx++) {
        const u = dx / tr.rx;
        const v = dy / tr.ry;
        const ang = Math.atan2(v, u);
        const ruff = 0.085 * Math.sin(ang * 7.0 + ti * 1.1);
        const d = u * u + v * v;
        if (d > 1.0 + ruff) continue;
        const px = cx + dx;
        const py = Math.round(tr.cy + dy);
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.25;
        let val = 0.78 - u * 0.28 - v * 0.30 + Math.sin(ang * 7.0 + ti) * 0.10;
        if (ti > 0 && v > 0.62) val = 0.12;
        if (d > 0.80 && (v > 0.0 || u > 0.22)) val = Math.min(val, 0.24);
        let col = merRamp[clamp(Math.floor(val * 5.0 + dith), 0, 5)];
        // Delicate golden torch toast on upper swirl edges
        if (ti >= 1 && v < -0.35 && u > 0.05) {
          col = (v < -0.62 && ti === 2) ? P.t0 : (v < -0.5 ? P.t1 : P.t2);
        } else if (ti === 0 && Math.sin(u * 5.8) > 0.74 && v < 0.05 && u > -0.2) {
          col = P.t2;
        }
        setB(px, py, col, true);
      }
    }
  }
  // Curved meringue kiss tip
  for (let dy = -9; dy <= 2; dy++) {
    const u = dy / -9;
    const tx = cx + u * 5.0;
    const tw = Math.max(0.8, 3.2 * (1 - u * 0.78));
    for (let dx = -Math.ceil(tw); dx <= Math.ceil(tw); dx++) {
      const ty = 46 + dy;
      const col = dx > 0 ? (dy < -5 ? P.t0 : P.t1) : (dx < -1 ? P.m5 : P.m4);
      setB(tx + dx, ty, col, true);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 58 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sweep = -1.6 + (t / N) * 3.2;

    // Animated diagonal glossy sheen flowing across vivid yellow lemon curd
    for (let y = Math.round(rimY - ryC); y <= Math.round(rimY + ryC); y++) {
      const row = y * size;
      for (let x = Math.round(cx - rxC); x <= Math.round(cx + rxC); x++) {
        const i = row + x;
        if (!curdMask[i] || merMask[i]) continue;
        const nx = (x - cx) / rxC;
        const ny = (y - rimY) / ryC;
        const d = nx * nx + ny * ny;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let cv = 0.56 - ny * 0.20 - nx * 0.16;
        if (d > 0.88) cv = ny < 0.08 ? 0.10 : 0.30;
        const sd = Math.hypot((x - (cx + 2)) / 24.0, (y - (rimY + 4)) / 10.0);
        if (sd < 1.0 && y > rimY - 2) cv -= (1 - sd) * 0.34;
        const diag = (nx * 0.74 + ny * 0.67) - sweep;
        if (d < 0.86) {
          if (Math.abs(diag) < 0.14) cv = 0.98;
          else if (Math.abs(diag) < 0.24) cv = Math.max(cv, 0.80);
          else if (Math.abs(diag + 0.34) < 0.07) cv = Math.max(cv, 0.84);
        }
        data[i] = curdRamp[clamp(Math.floor(cv * 5.8 + dith), 0, 6)];
      }
    }

    // Twinkling crisp star sparkle at meringue tip
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 4.5);
    if (spark > 0.26) {
      const sx = cx + 6, sy = 36;
      const r = spark > 0.78 ? 6 : spark > 0.5 ? 4 : 2;
      plot(sx, sy, P.m5);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? P.m5 : P.m4;
        plot(sx - k, sy, col); plot(sx + k, sy, col);
        plot(sx, sy - k, col); plot(sx, sy + k, col);
      }
      if (spark > 0.68) {
        plot(sx - 2, sy - 2, P.m5); plot(sx + 2, sy - 2, P.m5);
        plot(sx - 2, sy + 2, P.m5); plot(sx + 2, sy + 2, P.m5);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemon_tart_hi;
},
function(){
const madeleine_cake_hi = (() => {
  // マドレーヌ　12fps・48コマ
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
    outD: hex("#2b1510"), outM: hex("#522a1a"), outL: hex("#7c4723"),
    m0: hex("#632f14"), m1: hex("#8c4a1d"), m2: hex("#b56c29"),
    m3: hex("#d48f38"), m4: hex("#ebb04f"), m5: hex("#facc70"),
    m6: hex("#ffe29b"), m7: hex("#fff2c9"), m8: hex("#fffbe6")
  };
  const ramp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6, P.m7, P.m8];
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

  const cx = 80, cy = 83;
  const ca = Math.cos(-0.24), sa = Math.sin(-0.24);
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const topMask = new Uint8Array(size * size);
  const metaAng = new Float32Array(size * size);
  const metaRib = new Float32Array(size * size);
  const metaDome = new Float32Array(size * size);
  const metaDist = new Float32Array(size * size);

  // 1. Thick golden baked rim side beneath tilted scallop shell
  for (let y = 20; y <= 146; y++) {
    for (let x = 16; x <= 144; x++) {
      const dx = x - cx, dy = y - (cy + 11.0);
      const lx = dx * ca - dy * sa;
      const ly = dx * sa + dy * ca;
      const v = (47 - ly) / 92;
      if (v < 0 || v > 1.1) continue;
      const halfW = 12.2 + 52.0 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
      const fanAng = Math.atan2(lx, Math.max(2, 52 - ly));
      const scallop = v > 0.72 ? Math.max(0, Math.cos(fanAng * 10.6)) * 7.2 : 0;
      const topEdge = -39.5 - scallop + Math.pow(lx / 54, 2) * 20.0;
      if (Math.abs(lx) > halfW || ly < topEdge) continue;
      const i = y * size + x;
      occ[i] = 1;
      const pore = smoothNoise(x * 0.42, y * 0.42);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = (ly > 24 || lx > 16) ? 0.16 : 0.34;
      if (pore < 0.25) val -= 0.10;
      baseBuf[i] = ramp[clamp(Math.floor(val * 7.2 + dith), 0, 7)];
    }
  }

  // 2. Crisp scalloped fan shell with 7 rounded puffy ribs + baked golden butter texture
  for (let y = 16; y <= 140; y++) {
    for (let x = 16; x <= 144; x++) {
      const dx = x - cx, dy = y - (cy - 1.5);
      const lx = dx * ca - dy * sa;
      const ly = dx * sa + dy * ca;
      const v = (47 - ly) / 92;
      if (v < 0 || v > 1.1) continue;
      const halfW = 11.8 + 52.0 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
      const distFromHinge = Math.hypot(lx, 53.0 - ly);
      const fanAng = Math.atan2(lx, Math.max(3.5, 53.5 - ly));
      const rib = Math.cos(fanAng * 10.6);
      const scallop = v > 0.70 ? Math.max(0, rib) * 7.2 : 0;
      const topEdge = -39.5 - scallop + Math.pow(lx / 54, 2) * 19.6;
      if (Math.abs(lx) > halfW || ly < topEdge) continue;
      const i = y * size + x;
      occ[i] = 1;
      const edgeDist = Math.min(halfW - Math.abs(lx), ly - topEdge, v * 82);
      const isEdge = edgeDist < 4.5;
      const dome = Math.max(0, 1 - Math.pow(lx / halfW, 2) * 0.85 - Math.pow((v - 0.52) / 0.56, 2) * 0.65);
      const pore = smoothNoise(x * 0.36, y * 0.36) * 0.6 + hash2(x, y) * 0.4;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;

      let val = 0.54 + rib * 0.22 + dome * 0.16 - (lx > 12 ? 0.10 : 0) + (pore - 0.5) * 0.10;
      if (isEdge) val = Math.min(val, (lx > 12 || v < 0.14) ? 0.14 : 0.30);
      if (distFromHinge < 20) val -= (1 - distFromHinge / 20) * 0.22;
      if (pore < 0.20) val -= 0.10;
      if (rib < -0.62) val -= 0.14;
      baseBuf[i] = ramp[clamp(Math.floor(val * 7.2 + dither), 0, 7)];

      if (!isEdge && distFromHinge > 20) {
        topMask[i] = 1;
        metaAng[i] = fanAng;
        metaRib[i] = rib;
        metaDome[i] = dome;
        metaDist[i] = distFromHinge;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const sheenAng = -0.85 + (t / N) * 1.7;
    const liftMax = Math.round(puff * 4.0);

    // Subtle rising breath puff + sweeping butter sheen along scallop ribs
    for (let y = 12; y < size - 12; y++) {
      const lift = Math.round(Math.max(0, (120 - y) / 96) * liftMax);
      const sy = y + lift;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 12; x < size - 12; x++) {
        const si = srcRow + x;
        let col = sprite[si];
        if (!col) continue;
        if (topMask[si]) {
          const rib = metaRib[si];
          const dSheen = Math.abs(metaAng[si] - sheenAng);
          if (rib > 0.08 && dSheen < 0.22) {
            col = (dSheen < 0.09 && metaDome[si] > 0.28) ? P.m8 : P.m7;
          } else if (rib > -0.14 && dSheen < 0.32 && (bayer[y & 3][x & 3] & 1)) {
            col = P.m6;
          }
        }
        data[dstRow + x] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return madeleine_cake_hi;
},
function(){
const financier_cake_hi = (() => {
  // フィナンシェ　12fps・48コマ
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
    outD: hex("#26120f"), outM: hex("#4d2516"), outL: hex("#7a3e1c"),
    f0: hex("#572410"), f1: hex("#823c17"), f2: hex("#ad5821"),
    f3: hex("#d17c2b"), f4: hex("#e8a23d"), f5: hex("#f7c459"),
    f6: hex("#ffde80"), f7: hex("#fff0b5"), f8: hex("#fffce0")
  };
  const ramp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5, P.f6, P.f7, P.f8];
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

  // Oblique gold-ingot rectangle matching financier_cake_16bit
  const topN = [94, 34];
  const topE = [142, 60];
  const topS = [64, 106];
  const topW = [17, 80];
  const sideH = 29;
  const det = (topE[0] - topN[0]) * (topW[1] - topN[1]) - (topE[1] - topN[1]) * (topW[0] - topN[0]);

  function xyToUV(px, py) {
    const dx = px - topN[0], dy = py - topN[1];
    const u = (dx * (topW[1] - topN[1]) - dy * (topW[0] - topN[0])) / det;
    const v = ((topE[0] - topN[0]) * dy - (topE[1] - topN[1]) * dx) / det;
    return [u, v];
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const topMask = new Uint8Array(size * size);
  const topUV = new Float32Array(size * size * 2);

  // 1. Left-front trapezoid wall
  for (let x = topW[0]; x <= topS[0]; x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = topW[1] + (topS[1] - topW[1]) * f;
    for (let d = 0; d <= sideH; d++) {
      const taper = Math.round((d / sideH) * 5.0 * (f < 0.5 ? 1 - f : -f * 0.25));
      const xi = x + taper;
      const yi = Math.round(yTop + d);
      if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) continue;
      const i = yi * size + xi;
      occ[i] = 1;
      const pore = smoothNoise(xi * 0.42, yi * 0.42) * 0.65 + hash2(xi, yi) * 0.35;
      const dith = (bayer[yi & 3][xi & 3] / 16 - 0.5) * 0.30;
      let val = 0.46 - (d / sideH) * 0.26 + (pore - 0.5) * 0.16;
      if (d <= 2) val = 0.60;
      else if (d >= sideH - 4) val = 0.12;
      else if (pore < 0.24) val -= 0.16;
      baseBuf[i] = ramp[clamp(Math.floor(val * 7.2 + dith), 0, 7)];
    }
  }

  // 2. Right-front long trapezoid wall (rich toasted shade)
  for (let x = topS[0]; x <= topE[0]; x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = topS[1] + (topE[1] - topS[1]) * f;
    for (let d = 0; d <= sideH; d++) {
      const taper = Math.round((d / sideH) * 4.5 * f);
      const xi = x - taper;
      const yi = Math.round(yTop + d);
      if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) continue;
      const i = yi * size + xi;
      occ[i] = 1;
      const pore = smoothNoise(xi * 0.42, yi * 0.42) * 0.65 + hash2(xi, yi) * 0.35;
      const dith = (bayer[yi & 3][xi & 3] / 16 - 0.5) * 0.30;
      let val = 0.30 - (d / sideH) * 0.18 + (pore - 0.5) * 0.14;
      if (d <= 2) val = 0.48;
      else if (d >= sideH - 4) val = 0.08;
      else if (x <= topS[0] + 2) val = 0.10;
      else if (pore < 0.25) val -= 0.14;
      baseBuf[i] = ramp[clamp(Math.floor(val * 7.2 + dith), 0, 7)];
    }
  }

  // 3. Top flat caramelized golden almond butter ingot face
  for (let y = 30; y <= 112; y++) {
    for (let x = 14; x <= 146; x++) {
      const [u, v] = xyToUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const cornerCut = Math.min(u, 1 - u) + Math.min(v, 1 - v);
      if (cornerCut < 0.075) continue;
      const i = y * size + x;
      occ[i] = 1;
      const edgeDist = Math.min(u, 1 - u, v, 1 - v);
      const grain = smoothNoise(u * 14.0, v * 10.0) * 0.6 + hash2(x, y) * 0.4;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      const centerBump = Math.max(0, 1 - Math.hypot((u - 0.48) * 1.15, (v - 0.48) * 0.92) * 1.25);

      let val = 0.58 + centerBump * 0.18 + (grain - 0.5) * 0.12;
      if (edgeDist < 0.065) val = (u > 0.78 || v > 0.85) ? 0.08 : 0.20;
      else if (edgeDist < 0.15) val = (u > 0.72 || v > 0.78) ? 0.24 : 0.36;
      else if (edgeDist < 0.22) val = 0.48;
      // Subtle browned-butter toasted flecks
      if (grain > 0.82 && edgeDist > 0.14) val -= 0.10;
      baseBuf[i] = ramp[clamp(Math.floor(val * 7.5 + dither), 0, 7)];

      if (edgeDist > 0.11) {
        topMask[i] = 1;
        topUV[i * 2] = u;
        topUV[i * 2 + 1] = v;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = -0.35 + (t / N) * 1.7;

    // Silky browned-butter sheen sliding smoothly along top face
    for (let y = 32; y <= 108; y++) {
      const row = y * size;
      for (let x = 18; x <= 142; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        const u = topUV[i * 2];
        const v = topUV[i * 2 + 1];
        const dSheen = Math.abs(v - sheenPos + (u - 0.5) * 0.28);
        if (dSheen < 0.085) data[i] = dSheen < 0.04 ? P.f8 : P.f7;
        else if (dSheen < 0.16 && (bayer[y & 3][x & 3] & 1)) data[i] = P.f7;
      }
    }

    // Crisp corner sparkle glint
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 - 0.8), 5);
    if (spark > 0.30) {
      const sx = topS[0], sy = topS[1];
      const r = spark > 0.72 ? 5 : 3;
      plot(sx, sy, P.f8);
      for (let k = 1; k <= r; k++) {
        plot(sx - k, sy, k <= 2 ? P.f8 : P.f7);
        plot(sx + k, sy, k <= 2 ? P.f8 : P.f7);
        plot(sx, sy - k, k <= 2 ? P.f8 : P.f7);
        plot(sx, sy + k, k <= 2 ? P.f8 : P.f7);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return financier_cake_hi;
},
function(){
const french_toast_hi = (() => {
  // フレンチトースト　12fps・48コマ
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
    outD: hex("#26120e"), outM: hex("#4d2516"), outL: hex("#7c401e"),
    c0: hex("#4f210e"), c1: hex("#753615"), c2: hex("#a1521e"), c3: hex("#c9732b"),
    b0: hex("#a86e26"), b1: hex("#cf9538"), b2: hex("#eab84d"),
    b3: hex("#f7d572"), b4: hex("#ffeba6"), b5: hex("#fff7d4"),
    s0: hex("#571c08"), s1: hex("#852f0c"), s2: hex("#bd4d14"),
    s3: hex("#e6741e"), s4: hex("#ffad3d"), s5: hex("#ffe396"),
    t0: hex("#b88218"), t1: hex("#e3b62e"), t2: hex("#fae068"),
    t3: hex("#fff2a3"), t4: hex("#fffce0")
  };
  const breadRamp = [P.c1, P.c2, P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const syrupRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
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

  const topN = [80, 28], topE = [142, 62], topS = [80, 96], topW = [18, 62];
  const sideH = 38;

  function xyToUV(px, py) {
    const dx = px - topN[0], dy = py - topN[1];
    return [(dx / 62 + dy / 34) * 0.5, (dy / 34 - dx / 62) * 0.5];
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Thick fluffy egg-soaked left-front & right-front bread walls
  for (let x = topW[0]; x <= topS[0]; x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const i = y * size + x;
      occ[i] = 1;
      const pore = smoothNoise(x * 0.32, y * 0.32) * 0.65 + hash2(x, y) * 0.35;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.62 - (d / sideH) * 0.16 + (pore - 0.5) * 0.18;
      if (d <= 3 || d >= sideH - 3 || x <= topW[0] + 3) val = d >= sideH - 2 ? 0.06 : 0.18;
      else if (d <= 6 || d >= sideH - 6 || x <= topW[0] + 6) val = 0.34;
      else if (pore < 0.23) val -= 0.26;
      baseBuf[i] = breadRamp[clamp(Math.floor(val * 6.8 + dith), 0, 7)];
    }
  }
  for (let x = topS[0]; x <= topE[0]; x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const i = y * size + x;
      occ[i] = 1;
      const pore = smoothNoise(x * 0.32, y * 0.32) * 0.65 + hash2(x, y) * 0.35;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.44 - (d / sideH) * 0.16 + (pore - 0.5) * 0.16;
      if (d <= 3 || d >= sideH - 3 || x >= topE[0] - 3) val = 0.04;
      else if (x === topS[0]) val = 0.14;
      else if (pore < 0.25) val -= 0.22;
      baseBuf[i] = breadRamp[clamp(Math.floor(val * 6.8 + dith), 0, 7)];
    }
  }

  // 2. Top golden pan-seared eggy toast face
  for (let y = 26; y <= 98; y++) {
    for (let x = 16; x <= 144; x++) {
      const [u, v] = xyToUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const i = y * size + x;
      occ[i] = 1;
      const eDist = Math.min(u, 1 - u, v, 1 - v);
      const sear = smoothNoise(u * 6.8 + 1.2, v * 6.2 - 0.7) * 0.7 + smoothNoise(u * 15, v * 15) * 0.3;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.66 - (sear > 0.42 ? (sear - 0.42) * 0.72 : 0) + (sear < 0.30 ? 0.16 : 0);
      if (eDist < 0.07) val = (u > 0.85 || v > 0.85) ? 0.04 : 0.16;
      else if (eDist < 0.14) val = 0.32;
      baseBuf[i] = breadRamp[clamp(Math.floor(val * 7.2 + dith), 0, 7)];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const dripShift = t / N;

    // 3. Glossy amber maple syrup puddle spreading over top face
    for (let y = 34; y <= 96; y++) {
      for (let x = 28; x <= 132; x++) {
        const [u, v] = xyToUV(x, y);
        if (u < 0.03 || u > 0.98 || v < 0.03 || v > 0.98) continue;
        const d = Math.hypot((u - 0.52) * 1.04, (v - 0.52) * 1.04);
        const lobe = 0.075 * Math.sin(Math.atan2(v - 0.5, u - 0.5) * 4.0 + 0.5);
        const edge = 0.40 + lobe + melt * 0.03;
        if (d > edge) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let sv = 0.44 + (edge - d) * 1.1;
        if (d > edge - 0.045) sv = 0.06;
        if (u < 0.65 && v < 0.65) sv += 0.16;
        const ring = Math.abs(d - (0.18 + 0.16 * ((dripShift * 2) % 1)));
        if (ring < 0.032 && u < 0.72) sv = 0.98;
        plot(x, y, syrupRamp[clamp(Math.floor(sv * 5.0 + dith), 0, 5)]);
      }
    }

    // 3 thick glossy amber syrup trails dripping down bread walls
    const drips = [
      { side: "L", f: 0.66, len: 16 + melt * 6.5 },
      { side: "L", f: 0.88, len: 25 + melt * 5.5 },
      { side: "R", f: 0.20, len: 21 + melt * 6.5 }
    ];
    for (const dr of drips) {
      const x0 = dr.side === "L"
        ? Math.round(topW[0] + (topS[0] - topW[0]) * dr.f)
        : Math.round(topS[0] + (topE[0] - topS[0]) * dr.f);
      const y0 = dr.side === "L"
        ? Math.round(topW[1] + (topS[1] - topW[1]) * dr.f)
        : Math.round(topS[1] + (topE[1] - topS[1]) * dr.f);
      const lenI = Math.round(dr.len);
      const glintK = (dripShift * 22) % (lenI + 4);
      for (let k = 0; k <= lenI; k++) {
        const isTip = k >= lenI - 5;
        const hw = isTip ? 3.8 : 2.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (Math.abs(dx) > hw) continue;
          let col = dx >= hw - 1 || k === lenI ? P.s0 : dx > 0 ? P.s1 : dx === 0 ? P.s3 : P.s2;
          if (dx === -1 && (Math.abs(k - glintK) < 2.2 || (isTip && k < lenI - 1))) col = P.s5;
          else if (dx === 0 && isTip && k < lenI - 1) col = P.s4;
          plot(x0 + dx, y0 + k, col);
        }
      }
    }

    // 4. Crisp pale-yellow square butter pat melting gently on top
    const bx = 80, by = 54.0 + melt * 3.0;
    const bH = Math.round(12 - melt * 2.8);
    // Dark syrup contact edge
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const bu = (dx / 17.5 + dy / 9.8) * 0.5;
        const bv = (dy / 9.8 - dx / 17.5) * 0.5;
        if (Math.abs(bu) > 0.57 || Math.abs(bv) > 0.57) continue;
        plot(bx + dx, by + dy + bH, P.s0);
      }
    }
    // Butter vertical walls
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const bu = (dx / 17.2 + dy / 9.5) * 0.5;
        const bv = (dy / 9.5 - dx / 17.2) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        for (let h = 1; h <= bH; h++) {
          plot(bx + dx, by + dy + h, bu > 0.05 ? P.t0 : (h === bH ? P.t0 : P.t1));
        }
      }
    }
    // Butter flat top face
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const bu = (dx / 17.2 + dy / 9.5) * 0.5;
        const bv = (dy / 9.5 - dx / 17.2) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        let col = P.t3;
        if (bu > 0.36 || bv > 0.36) col = P.t2;
        else if (bu < -0.10 && bv < -0.10) col = P.t4;
        plot(bx + dx, by + dy, col);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return french_toast_hi;
},
function(){
const creme_brulee_hi = (() => {
  // クレームブリュレ　12fps・48コマ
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
    outD: hex("#1d1626"), outM: hex("#342a40"), outL: hex("#544963"),
    w0: hex("#6e7c9e"), w1: hex("#93a1bf"), w2: hex("#b7c2d9"),
    w3: hex("#d7dceb"), w4: hex("#eef0f7"), w5: hex("#ffffff"),
    c0: hex("#2e0f08"), c1: hex("#541c0c"), c2: hex("#852f11"),
    c3: hex("#b84b17"), c4: hex("#de7423"), c5: hex("#f5ab3b"),
    c6: hex("#ffe08f"), c7: hex("#fffbe0")
  };
  const ceramicRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const carRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6, P.c7];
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

  const cx = 80, rimY = 64, rx = 60.0, ry = 31.5, botY = 126;
  const rxC = rx * 0.85, ryC = ry * 0.84;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const carBase = new Uint32Array(size * size);
  const carMask = new Uint8Array(size * size);
  const carCoord = new Float32Array(size * size * 2);

  // 1. White fluted porcelain ramekin body
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const hw = rx * (1.0 - 0.14 * Math.pow(v, 1.38));
    for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const botArc = botY - 13.8 + 13.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y > botArc) continue;
      const i = y * size + x;
      occ[i] = 1;
      const ang = Math.asin(clamp(u, -1, 1));
      const rib = Math.sin(ang * 16.0);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let val = 0.62 - u * 0.34 - v * 0.18 + rib * 0.22;
      if (v > 0.84 || botArc - y < 3.5) val = 0.08;
      const frontRimArc = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y >= frontRimArc && y <= frontRimArc + 7.5) {
        val = 0.88 - u * 0.28 - ((y - frontRimArc) / 14);
      } else if (y > frontRimArc + 7.5 && y <= frontRimArc + 10.5) {
        val = 0.14;
      }
      baseBuf[i] = ceramicRamp[clamp(Math.floor(val * 5.2 + dith), 0, 5)];
    }
  }

  // 2. White glazed rim ring
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      if (d > 0.72) {
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.24;
        let val = 0.88 - nx * 0.22;
        if (ny < -0.25 && d < 0.82) val = 0.42;
        else if (d > 0.94 && ny > 0.1) val = 0.56;
        baseBuf[i] = ceramicRamp[clamp(Math.floor(val * 5.0 + dith), 0, 5)];
      }
    }
  }

  // 3. Precompute glassy burnt-sugar caramelized top crust
  for (let y = Math.round(rimY - ryC - 2); y <= Math.round(rimY + ryC + 2); y++) {
    for (let x = Math.round(cx - rxC - 2); x <= Math.round(cx + rxC + 2); x++) {
      const nx = (x - cx) / rxC, ny = (y - rimY) / ryC;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      carMask[i] = 1;
      carCoord[i * 2] = nx;
      carCoord[i * 2 + 1] = ny;
      const patch = Math.sin(nx * 5.0 + 0.8) * Math.cos(ny * 4.5 - 0.5) + (smoothNoise(x * 0.12, y * 0.12) - 0.5) * 0.95;
      const bub = smoothNoise(x * 0.45, y * 0.45);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.44 - patch * 0.30 - (bub > 0.76 ? 0.22 : 0) + (bub < 0.22 ? 0.12 : 0);
      if (d > 0.86) val = 0.06;
      if (hash2(x, y) < 0.04) val -= 0.16;
      carBase[i] = carRamp[clamp(Math.floor(val * 5.8 + dith), 0, 5)];
      baseBuf[i] = carBase[i];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sweep = -1.7 + (t / N) * 3.4;

    // Diagonal glass-like specular shine band sliding smoothly across sugar crust
    for (let y = Math.round(rimY - ryC); y <= Math.round(rimY + ryC); y++) {
      const row = y * size;
      for (let x = Math.round(cx - rxC); x <= Math.round(cx + rxC); x++) {
        const i = row + x;
        if (!carMask[i]) continue;
        const nx = carCoord[i * 2];
        const ny = carCoord[i * 2 + 1];
        if (nx * nx + ny * ny > 0.90) continue;
        const diag = (nx * 0.72 + ny * 0.68) - sweep;
        if (Math.abs(diag) < 0.11) data[i] = P.c7;
        else if (Math.abs(diag) < 0.22) data[i] = P.c6;
        else if (Math.abs(diag + 0.34) < 0.065) data[i] = P.c6;
      }
    }

    // Crisp twinkling sparkle glint on glassy caramel
    const spark = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 5.0);
    if (spark > 0.32) {
      const sx = 62, sy = 56;
      const r = spark > 0.72 ? 6 : 3;
      plot(sx, sy, P.c7);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.5 ? P.c7 : P.c6;
        plot(sx - k, sy, col); plot(sx + k, sy, col);
        plot(sx, sy - k, col); plot(sx, sy + k, col);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return creme_brulee_hi;
},
function(){
const affogato_bowl_hi = (() => {
  // アフォガート　12fps・48コマ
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
    outD: hex("#1a1426"), outM: hex("#312740"), outL: hex("#4d4466"),
    g0: hex("#526e99"), g1: hex("#7c9bc4"), g2: hex("#a8c4e3"),
    g3: hex("#d1e4f7"), g4: hex("#f2f8ff"), g5: hex("#ffffff"),
    e0: hex("#26100a"), e1: hex("#451e11"), e2: hex("#6b331a"),
    e3: hex("#995226"), e4: hex("#c77e3c"), e5: hex("#ebb26c"), e6: hex("#ffe8b8"),
    v0: hex("#909fc2"), v1: hex("#b7c2db"), v2: hex("#d8deec"),
    v3: hex("#eff1f7"), v4: hex("#ffffff"), speck: hex("#4f3524")
  };
  const glassRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5];
  const espRamp = [P.e0, P.e1, P.e2, P.e3, P.e4, P.e5, P.e6];
  const iceRamp = [P.v0, P.v1, P.v2, P.v3, P.v4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 63, rx = 57.5, ry = 23.5, botY = 135;
  const rPoolX = rx * 0.90, rPoolY = ry * 0.88;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Small rounded glass foot ring
  for (let y = 119; y <= botY; y++) {
    const v = (y - 119) / (botY - 119);
    const hw = 25.5 + v * 4.8;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.8 + 4.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let val = 0.56 - u * 0.42;
      if (botArc - y < 2.5) val = 0.08;
      else if (u < -0.35 && u > -0.68) val = 0.95;
      setB(x, y, glassRamp[clamp(Math.floor(val * 4.8 + d), 0, 5)]);
    }
  }

  // 2. Back inner glass rim arch behind ice cream
  for (let y = Math.round(rimY - ry); y <= rimY + 4; y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && ny < 0.14) {
        setB(x, y, dd > 0.80 ? (nx < 0 ? P.g4 : P.g3) : P.g1);
      }
    }
  }

  // 3. Round clear glass bowl body showing deep espresso swirling inside
  for (let y = rimY; y <= 122; y++) {
    const v = (y - rimY) / (122 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.05)));
    const hw = Math.max(23.0, rx * (0.35 + 0.65 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let col;
      if (y > rimY + 13) {
        const sw = Math.sin(u * 5.2 + v * 4.2) * 0.5 + 0.5;
        let ev = 0.26 + (v < 0.48 && sw > 0.52 ? 0.34 : sw > 0.64 ? 0.16 : 0);
        if (v > 0.80 || Math.abs(u) > 0.86) ev = 0.06;
        col = espRamp[clamp(Math.floor(ev * 5.5 + d), 0, 5)];
        // Glossy curved glass highlights along sides
        if (u > -0.78 && u < -0.58 && v > 0.30 && v < 0.78) col = u < -0.68 ? P.g5 : P.g3;
        else if (u > 0.68 && u < 0.82 && v > 0.35 && v < 0.70) col = P.g3;
      } else {
        col = glassRamp[clamp(Math.floor((0.55 - u * 0.4) * 4.6 + d), 0, 5)];
      }
      if (v > 0.86 && Math.abs(u) < 0.82) col = u < 0 ? P.g3 : P.g2;
      setB(x, y, col);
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
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  const specks = [[-13, 4], [14, 2], [5, 11], [-6, 12], [11, -2], [-17, -1], [2, 5]];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    // 4. Espresso crema pool rippling gently inside bowl
    for (let y = Math.round(rimY - rPoolY + 2); y <= Math.round(rimY + rPoolY + 2); y++) {
      for (let x = Math.round(cx - rPoolX); x <= Math.round(cx + rPoolX); x++) {
        const nx = (x - cx) / rPoolX, ny = (y - (rimY + 2.8)) / rPoolY;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.5 - phase * 2.0 + sink * 1.4);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let ev = 0.24 + (d > 0.64 && rip > 0.1 ? 0.36 : rip > 0.42 ? 0.44 : rip > 0.14 ? 0.18 : 0);
        if (d > 0.87) ev = 0.04;
        if (ny > 0.18 && nx < -0.15 && Math.abs(rip - 0.66) < 0.20) ev = 0.98;
        plot(x, y, espRamp[clamp(Math.floor(ev * 6.0 + dith), 0, 6)]);
      }
    }

    // 5. Bobbing plump white vanilla ice cream scoop with glossy espresso cascade
    const scoopY = 53.0 + sink * 4.5;
    const rxS = 33.5 + sink * 1.0;
    const ryS = 29.5 - sink * 1.1;
    for (let y = Math.round(scoopY - ryS - 2); y <= Math.round(scoopY + ryS + 4); y++) {
      for (let x = Math.round(cx - rxS - 2); x <= Math.round(cx + rxS + 2); x++) {
        const nx = (x - cx) / rxS, ny = (y - scoopY) / ryS;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const poolEdge = rimY + 8.4 + 10.2 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.6));
        if (y > poolEdge) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        const lobe = -0.34
          + 0.42 * Math.exp(-Math.pow((nx + 0.48) / 0.22, 2))
          + 0.65 * Math.exp(-Math.pow((nx - 0.04) / 0.26, 2)) * (0.9 + 0.15 * sink)
          + 0.38 * Math.exp(-Math.pow((nx - 0.50) / 0.20, 2));
        let col;
        if (ny < lobe - 0.14) {
          let ev = 0.28 - nx * 0.16 - ny * 0.24;
          const gl1 = Math.hypot((nx + 0.24) * 1.25, (ny + 0.56) * 2.1);
          const gl2 = Math.hypot((nx - 0.05) * 2.6, (ny + 0.42) * 1.6);
          if (gl1 < 0.18) ev = 0.98;
          else if (gl1 < 0.32 || gl2 < 0.16) ev = Math.max(ev, 0.78);
          col = espRamp[clamp(Math.floor(ev * 5.8 + dith), 0, 6)];
        } else if (ny < lobe - 0.02) {
          col = P.e0;
        } else if (ny < lobe + 0.08 && nx > -0.82 && nx < 0.82) {
          col = dith > 0.05 ? P.e4 : P.e3;
        } else {
          let vv = 0.78 - ny * 0.28 - nx * 0.26;
          if (d > 0.84 && (ny > 0 || nx > 0.2)) vv -= 0.26;
          col = iceRamp[clamp(Math.floor(vv * 4.2 + dith), 0, 4)];
        }
        plot(x, y, col);
      }
    }
    // Crisp dark vanilla bean flecks on scoop
    for (const [ox, oy] of specks) {
      const sx = cx + ox, sy = Math.round(scoopY + oy);
      if (data[sy * size + sx] === P.v3 || data[sy * size + sx] === P.v2 || data[sy * size + sx] === P.v4) {
        plot(sx, sy, P.speck);
        plot(sx + 1, sy, P.speck);
      }
    }

    // Crisp continuous translucent front glass lip band
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const u = (x - cx) / rx;
      const frontRim = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      plot(x, frontRim - 3, u < 0.08 ? P.g5 : P.g4);
      plot(x, frontRim - 2, u < 0.18 ? P.g5 : P.g3);
      plot(x, frontRim - 1, u < -0.22 ? P.g4 : P.g2);
      plot(x, frontRim, P.g1);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return affogato_bowl_hi;
},
function(){
const gelato_cone_hi = (() => {
  // 二段ジェラート　12fps・48コマ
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
    outD: hex("#26121a"), outM: hex("#4d2224"), outL: hex("#7c3330"),
    w0: hex("#572610"), w1: hex("#854418"), w2: hex("#b56a28"),
    w3: hex("#d9923d"), w4: hex("#f2ba63"), w5: hex("#ffdf94"),
    p0: hex("#315e26"), p1: hex("#4f8738"), p2: hex("#74b050"),
    p3: hex("#9fd172"), p4: hex("#c7eb98"), p5: hex("#ebfcc8"), nut: hex("#6b401e"),
    b0: hex("#6e0d24"), b1: hex("#a31434"), b2: hex("#d42446"),
    b3: hex("#f24966"), b4: hex("#ff7f94"), b5: hex("#ffccd4"), b6: hex("#fff5f7")
  };
  const coneRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const pistRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5];
  const berryRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, coneTop = 85, coneBot = 148;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const berryMask = new Uint8Array(size * size);
  const berryXY = new Float32Array(size * size * 2);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Crisp tapered waffle cone with deep crisscross diamond pattern
  for (let y = coneTop; y <= coneBot; y++) {
    const v = (y - coneTop) / (coneBot - coneTop);
    const hw = 32.5 * (1.0 - v * 0.90);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / Math.max(1.2, hw);
      const g1 = Math.sin((x + y) * 0.52);
      const g2 = Math.sin((x - y) * 0.52);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let val = 0.58 - u * 0.30;
      if (g1 < -0.58 || g2 < -0.58) val -= 0.36;
      else if (g1 > 0.35 && g2 > 0.35 && u < 0.08) val += 0.22;
      if (y < coneTop + 7) val -= 0.26;
      setB(x, y, coneRamp[clamp(Math.floor(val * 5.2 + d), 0, 5)]);
    }
  }
  // Rolled waffle rim collar
  for (let y = coneTop - 5; y <= coneTop + 6; y++) {
    for (let x = cx - 36; x <= cx + 36; x++) {
      const u = (x - cx) / 36.0;
      if (Math.abs(u) > 1.0) continue;
      const arc = coneTop + 6.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (Math.abs(y - arc) > 3.8) continue;
      const val = y < arc ? 0.80 - u * 0.26 : 0.34 - u * 0.28;
      setB(x, y, coneRamp[clamp(Math.floor(val * 5.0), 0, 5)]);
    }
  }

  // 2. Lower scoop: pale green pistachio gelato with crushed nuts
  const py0 = 70.5, rxP = 35.5, ryP = 28.0;
  for (let y = Math.round(py0 - ryP - 2); y <= Math.round(py0 + ryP + 2); y++) {
    for (let x = Math.round(cx - rxP - 2); x <= Math.round(cx + rxP + 2); x++) {
      const nx = (x - cx) / rxP, ny = (y - py0) / ryP;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const rimArc = coneTop + 4.0 + 5.4 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
      if (y > rimArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let val = 0.62 - ny * 0.30 - nx * 0.26;
      if (dd > 0.84) val -= 0.28;
      if (ny < -0.44) val -= 0.26;
      const col = (hash2(x >> 1, y >> 1) < 0.025 && dd < 0.78 && (x & 1) === 0)
        ? P.nut
        : pistRamp[clamp(Math.floor(val * 5.2 + d), 0, 5)];
      setB(x, y, col);
    }
  }
  // Plump pistachio skirt curls hugging cone rim
  for (let a = -3; a <= 3; a++) {
    const bx = cx + a * 10.0;
    const by = coneTop + 1.2 + (Math.abs(a) % 2) * 1.8;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) {
          const val = 0.66 - dy * 0.08 - (a + dx * 0.1) * 0.08;
          setB(bx + dx, by + dy, pistRamp[clamp(Math.floor(val * 4.8), 0, 5)]);
        }
      }
    }
  }

  // 3. Upper scoop: vivid red berry gelato
  const by0 = 40.5, rxB = 32.5, ryB = 28.0;
  for (let y = Math.round(by0 - ryB - 2); y <= Math.round(by0 + ryB + 3); y++) {
    for (let x = Math.round(cx - rxB - 2); x <= Math.round(cx + rxB + 2); x++) {
      const nx = (x - cx) / rxB, ny = (y - by0) / ryB;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      berryMask[i] = 1;
      berryXY[i * 2] = nx;
      berryXY[i * 2 + 1] = ny;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let val = 0.58 - ny * 0.30 - nx * 0.26;
      if (dd > 0.85) val -= 0.26;
      baseBuf[i] = berryRamp[clamp(Math.floor(val * 5.0 + d), 0, 4)];
    }
  }
  // Separation shadow lip beneath berry scoop
  for (let x = cx - 31; x <= cx + 31; x++) {
    const u = (x - cx) / 31.5;
    if (Math.abs(u) > 0.96) continue;
    const sy = Math.round(by0 + ryB - 2.8 - 4.8 * u * u);
    setB(x, sy + 2, P.p0);
    setB(x, sy + 3, P.p0);
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenShift = Math.sin(phase) * 0.12;

    // Moving compact curved glossy highlight on red berry gelato
    for (let y = 10; y <= 68; y++) {
      const row = y * size;
      for (let x = 44; x <= 116; x++) {
        const i = row + x;
        if (!berryMask[i]) continue;
        const nx = berryXY[i * 2];
        const ny = berryXY[i * 2 + 1];
        const hd = Math.hypot((nx + 0.34 - sheenShift) * 1.05, (ny + 0.38) * 1.65);
        if (hd < 0.15 && nx < -0.02 && ny < -0.14) data[i] = P.b6;
        else if (hd < 0.27 && ny < -0.06 && (bayer[y & 3][x & 3] & 1 || hd < 0.21)) data[i] = P.b5;
      }
    }

    // Slow glossy melting berry drip stretching smoothly from upper scoop rim
    const dripLen = Math.round(9.0 + Math.pow(Math.sin((t / N) * Math.PI), 0.8) * 14.0);
    const dx0 = cx - 11, dy0 = 59;
    for (let k = 0; k <= dripLen; k++) {
      const u = k / Math.max(1, dripLen);
      const isTip = k >= dripLen - 5;
      const rootFlare = k < 7 ? (7 - k) * 0.95 : 0;
      const tipBulge = isTip ? Math.sin(((k - (dripLen - 5)) / 5) * Math.PI) * 2.0 : 0;
      const hw = 2.6 + rootFlare + tipBulge;
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        if (Math.abs(ox) > hw) continue;
        let col = ox > hw - 1.6 ? P.b0 : ox < -0.5 ? P.b3 : P.b2;
        if (isTip && k === dripLen) col = P.b0;
        else if (ox === -1 && isTip && u < 0.96) col = P.b6;
        else if (ox === 0 && isTip && u < 0.96) col = P.b5;
        else if (ox === -1 && k > 4) col = P.b4;
        plot(dx0 + ox, dy0 + k, col);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gelato_cone_hi;
},
function(){
const cinnamon_roll_hi = (() => {
  // シナモンロール　12fps・48コマ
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
    outD: hex("#261210"), outM: hex("#4d2518"), outL: hex("#784020"),
    d0: hex("#6e3615"), d1: hex("#995120"), d2: hex("#c4732f"),
    d3: hex("#e39b49"), d4: hex("#f5c273"), d5: hex("#ffe0a1"),
    c0: hex("#2e1008"), c1: hex("#4f1f10"), c2: hex("#7a3418"),
    w0: hex("#8695ba"), w1: hex("#aebad6"), w2: hex("#d2d8e8"),
    w3: hex("#edeff7"), w4: hex("#ffffff"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const doughRamp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5];
  const icingRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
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

  const cx = 80, topY = 85, rx = 58.0, ry = 34.0, botY = 138;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const icingMask = new Uint8Array(size * size);
  const icingInfo = new Float32Array(size * size * 3); // nx, ny, minR

  // 1. Plump golden baked outer side wall
  for (let y = topY; y <= botY; y++) {
    const v = (y - topY) / (botY - topY);
    const hw = rx * (1.0 - 0.08 * v * v);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 13.5 + 13.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y > botArc) continue;
      const i = y * size + x;
      occ[i] = 1;
      const tex = smoothNoise(x * 0.25, y * 0.25);
      const fold = Math.sin(u * 4.8);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30;
      let val = 0.54 - u * 0.30 - v * 0.26 + (tex - 0.5) * 0.14;
      if (fold < -0.66) val -= 0.18;
      if (v > 0.80 || botArc - y < 3) val = 0.06;
      baseBuf[i] = doughRamp[clamp(Math.floor(val * 5.2 + dith), 0, 5)];
    }
  }

  // 2. Plump oval top face showcasing rich dark cinnamon-sugar spiral
  for (let y = Math.round(topY - ry - 2); y <= Math.round(topY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - topY) / ry;
      const d = Math.hypot(nx, ny);
      if (d > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      const ang = Math.atan2(ny, nx);
      const warp = (smoothNoise(x * 0.16, y * 0.16) - 0.5) * 0.55;
      const wave = Math.sin(d * 18.0 - ang + warp);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let col;
      if (wave < -0.44) {
        col = wave < -0.76 ? P.c0 : P.c1;
      } else if (wave < -0.18) {
        col = P.c2;
      } else {
        const tex = (smoothNoise(x * 0.28, y * 0.28) - 0.5) * 0.14;
        let val = 0.66 - ny * 0.22 - nx * 0.22 + (wave * 0.12) + tex;
        if (d > 0.84) val -= 0.24;
        col = doughRamp[clamp(Math.floor(val * 5.5 + dith), 0, 5)];
      }
      baseBuf[i] = col;

      // Mark 3 sleek curved white icing glaze ribbons
      const r1 = Math.abs((nx * 0.82 - ny * 0.56) + 0.34 - Math.sin(ny * 3.8) * 0.08);
      const r2 = Math.abs((nx * 0.82 - ny * 0.56) - 0.04 + Math.cos(ny * 3.5) * 0.07);
      const r3 = Math.abs((nx * 0.82 - ny * 0.56) - 0.40 - Math.sin(ny * 3.4) * 0.06);
      const minR = Math.min(r1, r2, r3);
      const thick = 0.088 + 0.02 * Math.sin(nx * 6.0 - ny * 5.0);
      if (d < 0.98 && minR < thick && ny > -0.82 && nx > -0.88 && nx < 0.88) {
        icingMask[i] = 1;
        icingInfo[i * 3] = nx;
        icingInfo[i * 3 + 1] = ny;
        icingInfo[i * 3 + 2] = minR / thick;
        let iv = 0.78 - (minR / thick) * 0.45 - ny * 0.14;
        if (minR > thick - 0.024) iv = 0.08;
        baseBuf[i] = icingRamp[clamp(Math.floor(iv * 4.2 + dith), 0, 4)];
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 102 ? P.outD : y < 60 ? P.outL : P.outM;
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

  const frontDrips = [
    { x: cx - 27, baseLen: 14, off: 0.0 },
    { x: cx + 2,  baseLen: 21, off: 1.5 },
    { x: cx + 30, baseLen: 16, off: 3.1 }
  ];
  const wisps = [
    { bx: 62, by: 48, h: 32, off: 0.4, amp: 4.0 },
    { bx: 99, by: 45, h: 29, off: 3.0, amp: 3.6 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ooze = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    // Moving glossy white icing highlight glint
    const glintPos = Math.sin(phase) * 0.58;
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const i = row + x;
        if (!icingMask[i]) continue;
        const nx = icingInfo[i * 3];
        const ny = icingInfo[i * 3 + 1];
        const rel = icingInfo[i * 3 + 2];
        if (rel < 0.42 && Math.abs((nx + ny) - glintPos) < 0.28) {
          data[i] = P.w4;
        }
      }
    }

    // 3 glossy white icing drips oozing smoothly down curved front flank
    for (const fd of frontDrips) {
      const u = (fd.x - cx) / rx;
      const startY = Math.round(topY + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 10);
      const len = Math.round(fd.baseLen + 6 + (0.5 + 0.5 * Math.sin(phase + fd.off)) * 5.8 + ooze * 1.0);
      for (let k = 0; k <= len; k++) {
        const isTip = k >= len - 5;
        const flare = k < 8 ? (8 - k) * 0.65 : 0;
        const bulb = isTip ? Math.sin(((k - (len - 5)) / 5) * Math.PI) * 1.8 : 0;
        const hw = 3.0 + flare + bulb;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (Math.abs(dx) > hw) continue;
          let col = dx >= hw - 1.2 || (isTip && k === len) ? P.w0 : dx > 0.6 ? P.w1 : dx < -0.5 ? P.w3 : P.w2;
          if (dx === -1 && k > 2 && k < len - 1) col = P.w4;
          plot(fd.x + dx, startY + k, col);
        }
      }
    }

    // Two slender warm curling opaque steam wisps
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.54 ? P.st0 : P.st1);
        if (u < 0.62) plotSteam(x + 1, y, u < 0.32 ? P.st2 : P.st1);
        if (u < 0.38) plotSteam(x + 2, y, P.st0);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_roll_hi;
}
]);
