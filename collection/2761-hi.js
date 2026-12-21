window.pixelBatch("2761-hi",[
function(){
const mitarashi_dango_hi = (() => {
  // みたらし団子　12fps・48コマ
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
    outD: hex("#26120f"), outM: hex("#4d2518"), outL: hex("#7c4322"),
    k0: hex("#6e4c26"), k1: hex("#9e7239"), k2: hex("#cca05a"), k3: hex("#ebd08f"),
    w0: hex("#8f95ad"), w1: hex("#babfd1"), w2: hex("#e3e1dc"),
    w3: hex("#f7f4ee"), w4: hex("#ffffff"),
    c0: hex("#633014"), c1: hex("#965224"), c2: hex("#c48244"),
    t0: hex("#3b1207"), t1: hex("#69220b"), t2: hex("#9e3911"),
    t3: hex("#cf5c19"), t4: hex("#f08d28"), t5: hex("#ffd166"), t6: hex("#fff7d4")
  };
  const mochiRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const tareRamp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5, P.t6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const x0 = 22, y0 = 138, x1 = 130, y1 = 30;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;

  // Precompute bamboo skewer static layer
  const skewerBuf = new Uint32Array(size * size);
  const skewerOcc = new Uint8Array(size * size);
  for (let s = 0; s <= Math.ceil(len) + 18; s++) {
    const px = x0 + ux * s, py = y0 + uy * s;
    if (px > size - 14 || py < 14) break;
    const isTip = s > len + 6;
    const halfW = isTip ? Math.max(0.6, 3.6 * (1 - (s - (len + 6)) / 12)) : 3.6;
    for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 0.5) {
      if (Math.abs(w) > halfW) continue;
      const xi = Math.round(px + nx * w), yi = Math.round(py + ny * w);
      if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) continue;
      const i = yi * size + xi;
      skewerOcc[i] = 1;
      const fiber = Math.sin(s * 0.25 + w * 2.0) * 0.1;
      skewerBuf[i] = w < -1.1 ? P.k3 : w < 0.8 ? (fiber > 0 ? P.k2 : P.k1) : P.k0;
    }
  }

  const positions = [50, 77, 104, 131];
  const r = 19.2;
  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = (t / N) * 1.4 - 0.2;
    const bounce = Math.sin(phase) * 1.4;

    // 1. Copy skewer
    for (let i = 0; i < size * size; i++) {
      if (skewerOcc[i]) {
        occ[i] = 1;
        buf[i] = skewerBuf[i];
      }
    }

    // 2. Four plump toasted white dango balls drenched in glossy amber mitarashi tare
    for (let idx = 0; idx < positions.length; idx++) {
      const dist = positions[idx];
      const wob = Math.sin(phase * 2 + idx * 0.7) * 0.9 + bounce * (0.4 + idx * 0.14);
      const dcx = x0 + ux * dist + nx * wob * 0.45;
      const dcy = y0 + uy * dist + ny * wob * 0.45;
      const uAlong = 1.0 - idx / 3.0;

      for (let oy = -21; oy <= 21; oy++) {
        for (let ox = -21; ox <= 21; ox++) {
          const lx = ox / r;
          const ly = oy / (r * 0.94);
          const dd = lx * lx + ly * ly;
          if (dd > 1.0) continue;
          const px = Math.round(dcx + ox), py = Math.round(dcy + oy);
          const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.28;

          // Soft white toasted mochi sphere
          let mv = 0.74 - lx * 0.30 - ly * 0.32;
          if (dd > 0.80) mv -= 0.28;
          let col = mochiRamp[clamp(Math.floor(mv * 4.2 + dith), 0, 4)];

          // Toasted grill char blotches peeking out
          const charD = Math.hypot((lx - 0.20) * 1.1, (ly - 0.18) * 1.3);
          const charD2 = Math.hypot((lx + 0.38) * 1.2, (ly - 0.26) * 1.1);
          if ((idx % 2 === 0 && charD < 0.32) || charD2 < 0.25) {
            col = (charD < 0.18 || charD2 < 0.16) ? P.c0 : P.c1;
          } else if ((idx % 2 === 0 && charD < 0.46) || charD2 < 0.36) {
            col = P.c2;
          }

          // Thick glossy amber-soy mitarashi sauce draped over top/front face
          const edgeWave = 0.36 + 0.16 * Math.sin(lx * 4.6 + idx * 1.3);
          if (ly < edgeWave) {
            let tv = 0.58 - lx * 0.24 - ly * 0.34;
            if (dd > 0.84 && (lx > 0.2 || ly > 0.05)) tv = 0.08;
            else if (ly > edgeWave - 0.10) tv = 0.06;
            else if (ly > edgeWave - 0.20) tv -= 0.20;
            const glossDelta = Math.abs((uAlong - sheenPos) + (lx + ly) * 0.12);
            if (ly < edgeWave - 0.08) {
              if (glossDelta < 0.11 && lx < 0.08 && ly < -0.06) tv = 0.99;
              else if (glossDelta < 0.21 && lx < 0.22 && ly < 0.06) tv = Math.max(tv, 0.82);
              else if (Math.hypot(lx + 0.34, ly + 0.36) < 0.24) tv = Math.max(tv, 0.86);
            }
            if (hash2(px, py) > 0.985) tv += 0.1;
            col = tareRamp[clamp(Math.floor(tv * 6.0 + dith), 0, 6)];
          }
          setG(px, py, col);
        }
      }

      // Glossy dripping tare bead dangling from lower rims
      if (idx === 1 || idx === 2) {
        const dropLen = 5 + Math.round((0.5 + 0.5 * Math.sin(phase + idx * 1.8)) * 4.5);
        for (let k = 0; k <= dropLen; k++) {
          const isTip = k >= dropLen - 2;
          setG(dcx - 1, dcy + r - 2 + k, isTip ? P.t5 : P.t4);
          setG(dcx,     dcy + r - 2 + k, isTip ? P.t6 : P.t3);
          setG(dcx + 1, dcy + r - 2 + k, k === dropLen ? P.t0 : P.t2);
          setG(dcx + 2, dcy + r - 2 + k, P.t0);
        }
      }
      if (idx < 3) {
        for (let w = -4; w <= 4; w++) {
          setG(dcx + ux * 14.5 + nx * w, dcy + uy * 14.5 + ny * w, P.t0);
        }
      }
    }

    // Selective chromatic outline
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

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mitarashi_dango_hi;
},
function(){
const strawberry_daifuku_hi = (() => {
  // いちご大福　12fps・48コマ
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
    outD: hex("#26121c"), outM: hex("#4a2030"), outL: hex("#73374c"),
    m0: hex("#8a98bd"), m1: hex("#b0bcd9"), m2: hex("#d2d9ea"),
    m3: hex("#eceef5"), m4: hex("#fafafe"), m5: hex("#ffffff"),
    a0: hex("#2b0d17"), a1: hex("#4d1728"), a2: hex("#75243b"), a3: hex("#a13752"), a4: hex("#cf5570"),
    b0: hex("#6e0b22"), b1: hex("#a61230"), b2: hex("#db2242"),
    b3: hex("#f74860"), b4: hex("#ff8896"), b5: hex("#ffd6dc"), b6: hex("#fff7f8"),
    seed: hex("#ffd86b"),
    l0: hex("#235920"), l1: hex("#428c30"), l2: hex("#74c24c")
  };
  const mochiRamp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5];
  const ankoRamp = [P.a0, P.a1, P.a2, P.a3, P.a4];
  const berryRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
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

  const seeds = [
    [-9, -14], [2, -19], [12, -10],
    [-16, -3], [-3, -5], [9, -2], [18, 4],
    [-12, 9], [2, 7], [14, 11], [-5, 18], [7, 17]
  ];
  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = 58.0 + sq * 4.2;
    const ry = 47.5 - sq * 4.0;
    const cx = 80, botY = 132, cy = botY - ry;

    // 1. Plump snowy white soft mochi pillow body with dusty starch micro-texture
    for (let y = Math.round(cy - ry - 3); y <= botY + 2; y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const r = Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(ny), 2.1);
        if (r > 1.0) continue;
        if (y > botY) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        const powder = (hash2(x, y) > 0.94 && ny < 0.2) ? 0.08 : 0;
        let mv = 0.78 - ny * 0.36 - nx * 0.28 + powder;
        if (r > 0.84) mv -= (r - 0.84) * 1.4;
        setG(x, y, mochiRamp[clamp(Math.floor(mv * 5.0 + dith), 0, 5)]);
      }
    }

    // 2. Wide front cross-section slit filled with glossy dark adzuki anko paste
    const slitTop = 41.0 + sq * 1.4;
    const slitBot = 105.0 - sq * 0.8;
    const slitMid = (slitTop + slitBot) * 0.5;
    const slitRx = 45.0 + sq * 2.2;
    const slitRy = (slitBot - slitTop) * 0.5;
    for (let y = Math.round(slitTop); y <= Math.round(slitBot); y++) {
      for (let x = Math.round(cx - slitRx - 2); x <= Math.round(cx + slitRx + 2); x++) {
        const nx = (x - cx) / slitRx, ny = (y - slitMid) / slitRy;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        if (dd > 0.86) {
          setG(x, y, ny < 0 ? P.m1 : P.m0);
          continue;
        }
        const bump = smoothNoise(x * 0.22, y * 0.22) * 0.65 + hash2(x, y) * 0.35;
        let av = 0.40 + (bump - 0.5) * 0.58;
        if (dd > 0.72 || ny > 0.46) av = 0.10;
        setG(x, y, ankoRamp[clamp(Math.floor(av * 4.4 + dith), 0, 4)]);
      }
    }

    // 3. Vivid juicy red strawberry peeking proudly out
    const by = 64.0 - sq * 1.4, srx = 30.0, sry = 32.5;
    // Fresh green calyx leaves peeking at crown
    for (let dx = -10; dx <= 10; dx++) {
      const ly = Math.round(by - sry + Math.abs(dx) * 0.35 + 2);
      setG(cx + dx, ly, dx < -1 ? P.l2 : P.l1);
      setG(cx + dx, ly + 1, dx < 1 ? P.l1 : P.l0);
      setG(cx + dx, ly + 2, P.l0);
    }
    for (let y = Math.round(by - sry); y <= Math.round(by + sry); y++) {
      for (let x = Math.round(cx - srx - 2); x <= Math.round(cx + srx + 2); x++) {
        const ny = (y - by) / sry;
        const taper = ny < 0 ? (0.58 + 0.48 * (1 + ny)) : (1.0 - 0.14 * ny * ny);
        const nx = (x - cx) / (srx * Math.max(0.24, taper));
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        const frontLim = slitBot - 12.0 - 8.2 * nx * nx;
        if (y > frontLim) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let bv = 0.58 - ny * 0.32 - nx * 0.28;
        if (dd > 0.84) bv -= 0.30;
        const gloss = Math.hypot((nx + 0.34) * 1.15, (ny + 0.22) * 1.15);
        if (gloss < 0.20) bv = 0.98;
        else if (gloss < 0.34) bv = Math.max(bv, 0.80);
        setG(x, y, berryRamp[clamp(Math.floor(bv * 5.8 + dith), 0, 6)]);
      }
    }

    // Crisp twinkling golden strawberry seeds with subtle dimple shadows
    const glintIdx = Math.floor((t / N) * seeds.length) % seeds.length;
    for (let i = 0; i < seeds.length; i++) {
      const [ox, oy] = seeds[i];
      const sx = cx + ox, sy = Math.round(by + oy);
      if (sy > slitBot - 13) continue;
      const isSpark = i === glintIdx || i === (glintIdx + 5) % seeds.length;
      setG(sx, sy - 1, P.b0);
      setG(sx, sy, isSpark ? P.m5 : P.seed);
      setG(sx + 1, sy, isSpark ? P.m5 : P.seed);
      setG(sx, sy + 1, isSpark ? P.m5 : P.seed);
    }

    // Overlapping soft white mochi lower lip hugging opening
    for (let x = Math.round(cx - slitRx); x <= Math.round(cx + slitRx); x++) {
      const u = (x - cx) / slitRx;
      if (Math.abs(u) > 0.98) continue;
      const ly = Math.round(slitMid + Math.sqrt(Math.max(0, 1 - u * u)) * slitRy * 0.96);
      setG(x, ly, P.m3);
      setG(x, ly + 1, P.m4);
      setG(x, ly + 2, P.m4);
    }

    // Selective chromatic outline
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

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_daifuku_hi;
},
function(){
const monaka_sweet_hi = (() => {
  // 最中　12fps・48コマ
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
    outD: hex("#261314"), outM: hex("#4d2820"), outL: hex("#7c4932"),
    w0: hex("#6e3e22"), w1: hex("#995c34"), w2: hex("#bf814e"),
    w3: hex("#dda46b"), w4: hex("#f2c88f"), w5: hex("#ffe4b8"),
    a0: hex("#2e0d18"), a1: hex("#521a2a"), a2: hex("#7d2a3f"),
    a3: hex("#ad4058"), a4: hex("#d96a80"), a5: hex("#f7b2be")
  };
  const waferRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const ankoRamp = [P.a0, P.a1, P.a2, P.a3, P.a4, P.a5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sakuraR(ang) {
    const petal = Math.cos(ang * 5.0 - Math.PI / 2);
    const notch = Math.pow(Math.max(0, petal), 10.0) * 0.13;
    return 0.80 + 0.24 * petal - notch;
  }

  const cx = 80, rx = 59.0, ry = 38.0;
  // Precompute top wafer lid sprite & bottom wafer shell sprite for ultra-fast animation!
  const maskW = 136, maskH = 98;
  const topW = new Uint32Array(maskW * maskH);
  const botW = new Uint32Array(maskW * maskH);
  const midMask = new Uint8Array(maskW * maskH);
  const midX = 68, midY = 46;

  for (let y = 0; y < maskH; y++) {
    for (let x = 0; x < maskW; x++) {
      const nx = (x - midX) / rx;
      const ny = (y - midY) / ry;
      const ang = Math.atan2(ny, nx);
      const d = Math.hypot(nx, ny);
      const r = sakuraR(ang);
      if (d > r) continue;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      const grain = (hash2(x, y) - 0.5) * 0.12;
      const i = y * maskW + x;

      if (d <= 0.91) midMask[i] = 1;

      // Bottom shell
      let bv = 0.50 - nx * 0.16 - ny * 0.18 + grain;
      if (d > r - 0.11) bv -= 0.16;
      botW[i] = waferRamp[clamp(Math.floor(bv * 5.2 + dith), 0, 5)];

      // Top embossed sakura wafer lid
      const petalLine = Math.abs(Math.sin((ang * 5.0 - Math.PI / 2) * 0.5));
      const isRim = d > r - 0.095;
      const isCenterRing = d > 0.18 && d < 0.27;
      const isStamen = d <= 0.18;
      let tv = 0.56 - ny * 0.22 - nx * 0.20 + grain;
      if (isRim) tv = (ny > 0.25 || nx > 0.42) ? 0.14 : (ny < -0.25 ? 0.94 : 0.72);
      else if (isCenterRing) tv = ny < 0 ? 0.92 : 0.28;
      else if (isStamen) tv = d < 0.09 ? 0.92 : 0.74;
      else if (petalLine < 0.085 && d < 0.72) tv = 0.26;
      else if (Math.abs(d - r * 0.65) < 0.05 && ny < 0.15 && nx < 0.3) tv = 0.88;
      topW[i] = waferRamp[clamp(Math.floor(tv * 5.2 + dith), 0, 5)];
    }
  }

  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    const i = y * size + x;
    occ[i] = 1;
    buf[i] = col;
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase) * 2.0;
    const glossU = -0.82 + (t / N) * 1.64;
    const botCy = Math.round(98 + bounce * 0.3);
    const topCy = Math.round(62 - bounce * 0.7);
    const ankoCy = Math.round((botCy + topCy) * 0.5);
    const ox = cx - midX;

    // 1. Bottom sakura wafer shell + thick side rim
    const by0 = botCy - midY;
    for (let y = 0; y < maskH; y++) {
      const row = y * maskW;
      for (let x = 0; x < maskW; x++) {
        const col = botW[row + x];
        if (!col) continue;
        const gx = ox + x, gy = by0 + y;
        for (let k = 8; k >= 1; k--) {
          setG(gx, gy + k, k >= 6 ? P.w0 : (x < midX ? P.w2 : P.w1));
        }
        setG(gx, gy, col);
      }
    }

    // 2. Lush bulging glossy adzuki bean paste layer sandwiched inside
    const ay0 = ankoCy - midY;
    for (let y = 0; y < maskH; y++) {
      const row = y * maskW;
      const ny = (y - midY) / ry;
      for (let x = 0; x < maskW; x++) {
        if (!midMask[row + x]) continue;
        const nx = (x - midX) / rx;
        const gx = ox + x, gy = ay0 + y;
        const sd = Math.abs(nx - glossU);
        const bump = Math.sin(gx * 0.32 + gy * 0.25);
        for (let k = -6; k <= 12; k++) {
          let av = 0.36 + (bump * 0.14);
          if (k >= 9 || ny > 0.65) av = 0.06;
          if (sd < 0.14 && k > -2 && k < 8 && ny > 0.12) av = 0.98;
          else if (sd < 0.26 && k > -4 && k < 9 && ny > 0.04) av = 0.78;
          setG(gx, gy + k, ankoRamp[clamp(Math.floor(av * 5.0), 0, 5)]);
        }
      }
    }

    // 3. Top embossed sakura wafer lid + crisp side edge thickness
    const ty0 = topCy - midY;
    for (let y = 0; y < maskH; y++) {
      const row = y * maskW;
      for (let x = 0; x < maskW; x++) {
        const col = topW[row + x];
        if (!col) continue;
        const gx = ox + x, gy = ty0 + y;
        for (let k = 6; k >= 1; k--) {
          setG(gx, gy + k, k >= 5 ? P.w0 : (x < midX ? P.w3 : P.w1));
        }
        setG(gx, gy, col);
      }
    }

    // Selective chromatic outline
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) data[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return monaka_sweet_hi;
},
function(){
const strawberry_shaved_ice_hi = (() => {
  // いちごかき氷　12fps・48コマ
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
    outD: hex("#1a1629"), outM: hex("#312a47"), outL: hex("#524d70"),
    g0: hex("#4d6b99"), g1: hex("#7c9ec7"), g2: hex("#acc7e6"),
    g3: hex("#d6e6f7"), g4: hex("#f2f8ff"), g5: hex("#ffffff"),
    i0: hex("#8aa7cf"), i1: hex("#b7cce8"), i2: hex("#dce8f7"), i3: hex("#f2f7fc"), i4: hex("#ffffff"),
    s0: hex("#6e0a24"), s1: hex("#a61132"), s2: hex("#d91f42"),
    s3: hex("#f74360"), s4: hex("#ff8899"), s5: hex("#ffd1d9"),
    m0: hex("#b5b8c2"), m1: hex("#e0dfd8"), m2: hex("#f7f2e3"), m3: hex("#fffdf2")
  };
  const glassRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5];
  const iceRamp = [P.i0, P.i1, P.i2, P.i3, P.i4];
  const syrupRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
  const milkRamp = [P.m0, P.m1, P.m2, P.m3];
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

  const cx = 80, rimY = 89, rx = 54.0, topPeak = 18;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Short stemmed retro glass foot base
  for (let y = 128; y <= 147; y++) {
    const v = (y - 128) / 19;
    const hw = v < 0.35 ? 14.2 : 14.2 + (v - 0.35) * 39.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = 142.5 + 4.4 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.24;
      let val = 0.55 - u * 0.42;
      if (y >= botArc - 2.5) val = 0.08;
      else if (u < -0.3 && u > -0.68) val = 0.96;
      setB(x, y, glassRamp[clamp(Math.floor(val * 4.8 + d), 0, 5)]);
    }
  }

  // 2. Curved fluted glass bowl showing ruby syrup-soaked shaved ice inside
  for (let y = rimY; y <= 130; y++) {
    const v = (y - rimY) / (130 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(18.5, rx * (0.30 + 0.70 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const flute = Math.sin(Math.asin(clamp(u, -1, 1)) * 10.0);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let col;
      if (Math.abs(u) > 0.87 || v > 0.84) {
        col = u < 0 ? P.g3 : P.g0;
      } else {
        const soaked = 0.42 - v * 0.14 - u * 0.16 + Math.sin(x * 0.25) * 0.08;
        const fluteGlint = flute > 0.62 ? (u < -0.1 ? 0.46 : 0.24) : 0;
        if (flute > 0.72 && u < -0.16) col = P.g5;
        else if (flute > 0.78 && u > 0.15) col = P.g3;
        else {
          let sv = soaked + fluteGlint;
          if (v > 0.70 || u > 0.60) sv = 0.14;
          col = syrupRamp[clamp(Math.floor(sv * 5.0 + d), 0, 5)];
        }
      }
      setB(x, y, col);
    }
  }

  // 3. Tall fluffy pure-white shaved ice peak draped in vivid strawberry syrup
  for (let y = topPeak; y <= rimY + 12; y++) {
    const h = (y - topPeak) / (rimY + 12 - topPeak);
    const halfW = 53.0 * Math.pow(Math.min(1, h * 1.08), 0.72);
    for (let x = Math.round(cx - halfW - 4); x <= Math.round(cx + halfW + 4); x++) {
      const u = (x - cx) / Math.max(2.0, halfW);
      const puff = 0.08 * Math.sin(y * 0.38 + x * 0.14) + 0.05 * Math.cos(y * 0.65);
      if (Math.abs(u) > 1.0 + puff) continue;
      const bowlRim = rimY + 7.2 * Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
      if (y > bowlRim + 2) continue;

      const fluff = smoothNoise(x * 0.28, y * 0.32) * 0.65 + Math.sin(x * 0.35 + y * 0.22) * 0.35;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let col;
      const syrupWave = 0.24 + 0.14 * Math.sin(u * 5.2 + 0.4) + 0.09 * Math.cos(u * 9.0);
      const isSyrup = (h > syrupWave && Math.abs(u) < 0.88 + 0.16 * (h - 0.3))
        || Math.hypot((u - 0.34) * 1.4, (h - 0.28) * 1.8) < 0.21;
      if (isSyrup) {
        let sv = 0.56 - u * 0.24 - h * 0.18 + (fluff - 0.4) * 0.38;
        if (h < syrupWave + 0.06 && u < 0.42) sv = 0.82;
        if (u > 0.52 || h > 0.86) sv = 0.12;
        col = syrupRamp[clamp(Math.floor(sv * 5.2 + d), 0, 5)];
      } else {
        let iv = 0.72 - u * 0.22 - h * 0.16 + (fluff - 0.4) * 0.42;
        if (hash2(x, y) > 0.96) iv = 0.98;
        col = iceRamp[clamp(Math.floor(iv * 4.4 + d), 0, 4)];
      }
      setB(x, y, col);
    }
  }

  // 4. Static creamy white condensed milk cap at summit
  for (let y = topPeak + 2; y <= topPeak + 31; y++) {
    const h = (y - (topPeak + 2)) / 29;
    const hw = 22.8 * Math.pow(h, 0.55) + (h > 0.5 ? 3.2 : 0);
    for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
      const u = (x - cx) / Math.max(2, hw);
      if (Math.abs(u) > 1.0) continue;
      const skirt = 0.65 + 0.28 * Math.sin(u * 4.8 + 0.6);
      if (h > skirt) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.22;
      let mv = 0.78 - u * 0.24;
      if (h > skirt - 0.15 || u > 0.55) mv = 0.18;
      else if (u < -0.15 && h < 0.55) mv = 0.96;
      setB(x, y, milkRamp[clamp(Math.floor(mv * 3.2 + d), 0, 3)]);
    }
  }

  // Flared glass rim collar cleanly hugging base of ice mountain
  for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
    const u = (x - cx) / (rx + 2);
    if (Math.abs(u) > 1.0) continue;
    const rArc = rimY + 9.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
    setB(x, rArc - 3, u < 0.2 ? P.g5 : P.g4);
    setB(x, rArc - 2, u < 0.1 ? P.g5 : P.g3);
    setB(x, rArc - 1, u < -0.2 ? P.g4 : P.g2);
    setB(x, rArc, P.g1);
    setB(x, rArc + 1, P.g0);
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

  const sparkles = [[54, 48], [100, 44], [68, 30], [108, 70], [48, 74]];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // Single slow oozing condensed milk drip rolling smoothly down from milk cap
    const dripLen = 11 + Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 12);
    const dx = cx - 8, dy0 = 36;
    for (let k = 0; k <= dripLen; k++) {
      const isTip = k >= dripLen - 4;
      const flare = k < 6 ? (6 - k) * 0.85 : 0;
      const bulb = isTip ? Math.sin(((k - (dripLen - 4)) / 4) * Math.PI) * 1.4 : 0;
      const hw = 2.4 + flare + bulb;
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        if (Math.abs(ox) > hw) continue;
        let col = ox > hw - 1.2 || k === dripLen ? P.m0 : ox < -0.5 ? P.m3 : P.m2;
        if (ox === -1 && isTip && k < dripLen) col = P.m3;
        plot(dx + ox, dy0 + k, col);
      }
    }

    // Crisp twinkling ice crystal sparkles on fluffy slopes
    for (let i = 0; i < sparkles.length; i++) {
      const v = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4), 4.5);
      if (v > 0.34) {
        const [sx, sy] = sparkles[i];
        const r = v > 0.72 ? 4 : 2;
        plot(sx, sy, P.i4);
        for (let k = 1; k <= r; k++) {
          plot(sx - k, sy, k === r ? P.s5 : P.i4);
          plot(sx + k, sy, P.i4);
          plot(sx, sy - k, P.i4);
          plot(sx, sy + k, P.i4);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return strawberry_shaved_ice_hi;
},
function(){
const kashiwamochi_hi = (() => {
  // 柏餅　12fps・48コマ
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
    outD: hex("#112113"), outM: hex("#1f3b21"), outL: hex("#31572e"),
    l0: hex("#143618"), l1: hex("#225222"), l2: hex("#35732c"),
    l3: hex("#4d9438"), l4: hex("#6eb348"), l5: hex("#99d164"), l6: hex("#c4eb8d"),
    s0: hex("#4d321a"), s1: hex("#7d562d"), s2: hex("#b07e46"),
    m0: hex("#8a9ab8"), m1: hex("#b2bed9"), m2: hex("#d2d9ea"),
    m3: hex("#edeff7"), m4: hex("#ffffff")
  };
  const leafRamp = [P.l0, P.l1, P.l2, P.l3, P.l4, P.l5, P.l6];
  const mochiRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function oakLobe(u) { return 1.0 + 0.16 * Math.sin(u * 13.5); }

  const cx = 80;
  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const open = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const mochiSq = Math.sin(phase * 2) * 2.0;

    // 1. Back half of scalloped dark green oak leaf
    for (let y = 24; y <= 116; y++) {
      for (let x = 18; x <= 142; x++) {
        const nx = (x - cx) / 57.0;
        const ny = (y - (71.0 - open * 5.8)) / 42.0;
        const ang = Math.atan2(ny, nx);
        const r = Math.hypot(nx, ny);
        const maxR = oakLobe(ang) * 0.92;
        if (r > maxR || ny > 0.45) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let lv = 0.44 - nx * 0.24 - ny * 0.22;
        if (r > maxR - 0.12) lv -= 0.22;
        if (Math.abs(nx) < 0.04 || Math.abs(Math.sin(ny * 10.0 + Math.abs(nx) * 7.0)) < 0.10) {
          lv = ny < -0.18 ? 0.66 : 0.16;
        }
        setG(x, y, leafRamp[clamp(Math.floor(lv * 5.2 + dith), 0, 5)]);
      }
    }

    // 2. Plump round white mochi peeking snugly inside
    const mcy = 79.0 + mochiSq * 1.1;
    const mrx = 46.8 + mochiSq * 1.8;
    const mry = 33.2 - mochiSq * 1.8;
    for (let y = Math.round(mcy - mry - 2); y <= Math.round(mcy + mry + 2); y++) {
      for (let x = Math.round(cx - mrx - 2); x <= Math.round(cx + mrx + 2); x++) {
        const nx = (x - cx) / mrx, ny = (y - mcy) / mry;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
        let mv = 0.78 - ny * 0.34 - nx * 0.28;
        if (dd > 0.85) mv -= 0.26;
        setG(x, y, mochiRamp[clamp(Math.floor(mv * 4.2 + dith), 0, 4)]);
      }
    }

    // 3. Front folded oak leaf flap cradling lower mochi (rocks gently open)
    const flapTopBase = 78.0 + open * 8.6;
    for (let y = 60; y <= 136; y++) {
      for (let x = 16; x <= 144; x++) {
        const nx = (x - cx) / 59.5;
        const topWave = flapTopBase - 6.8 * nx * nx + 5.0 * Math.sin(nx * 10.5);
        if (y < topWave) continue;
        const botCurve = 129.0 - 13.6 * nx * nx + 3.4 * Math.cos(nx * 9.0);
        if (y > botCurve) continue;
        if (Math.abs(nx) > 0.98 + 0.04 * Math.sin(y * 0.26)) continue;

        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let lv = 0.54 - nx * 0.28 - ((y - topWave) / 48) * 0.28;
        if (y > botCurve - 5.5) lv = 0.14;
        // Crisp prominent raised main rib vein & angled lateral veins
        const midVeinY = 107.0 - nx * 10.5 + Math.sin(nx * 3.0) * 2.2;
        const dMid = Math.abs(y - midVeinY);
        const sideVein = Math.abs(Math.sin(nx * 6.5 - (y - midVeinY) * 0.11));
        if (dMid < 2.2) {
          lv = nx < 0.35 ? 0.96 : 0.72;
        } else if (dMid < 4.2 && y > midVeinY) {
          lv = 0.10;
        } else if (sideVein < 0.13 && Math.abs(y - midVeinY) < 21.5) {
          lv = y < midVeinY ? Math.max(lv, 0.74) : 0.22;
        }
        if (y < topWave + 2.4) lv = 0.08;
        setG(x, y, leafRamp[clamp(Math.floor(lv * 5.8 + dith), 0, 6)]);
      }
    }

    // Short woody stem protruding from right side
    for (let k = 0; k <= 10; k++) {
      const sy = Math.round(93 - k * 0.9);
      setG(135 + k, sy - 1, P.s2);
      setG(135 + k, sy,     P.s1);
      setG(135 + k, sy + 1, P.s0);
      setG(135 + k, sy + 2, P.s0);
    }

    // Selective chromatic outline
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

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kashiwamochi_hi;
},
function(){
const sakuramochi_hi = (() => {
  // 桜餅　12fps・48コマ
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
    outD: hex("#24121a"), outM: hex("#42202a"), outL: hex("#6b3644"),
    p0: hex("#9c4260"), p1: hex("#cc6684"), p2: hex("#e890a8"),
    p3: hex("#f7b8c7"), p4: hex("#ffd9e1"), p5: hex("#fff2f5"),
    l0: hex("#143016"), l1: hex("#244d22"), l2: hex("#3b702e"),
    l3: hex("#5a963f"), l4: hex("#85bf58"), l5: hex("#b8e084")
  };
  const pinkRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5];
  const leafRamp = [P.l0, P.l1, P.l2, P.l3, P.l4, P.l5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, botY = 123;
  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = 59.5 + sq * 3.0;
    const ry = 41.5 - sq * 2.6;
    const cy = botY - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;
    const sway = Math.sin(phase) * 2.4;

    // 1. Plump oval pale-pink grainy domyoji mochi rice cake
    for (let y = Math.round(cy - ry - 4); y <= botY + 2; y++) {
      for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const bump = 0.032 * Math.sin(ang * 15.0) + 0.020 * Math.cos(ang * 9.0);
        const r = nx * nx + ny * ny;
        if (r > 1.0 + bump) continue;
        // Distinct rounded glutinous domyoji rice grain pearls
        const gx = Math.sin(x * 0.54 + Math.cos(y * 0.42) * 1.2);
        const gy = Math.cos(y * 0.58 - Math.sin(x * 0.36) * 1.1);
        const grain = gx * gy;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let pv = 0.62 - ny * 0.28 - nx * 0.16 + grain * 0.34;
        if (r > 0.85) pv -= 0.24;
        if (grain < -0.44) pv = 0.12;
        if (Math.abs(nx - sheenU) < 0.22 && ny < 0.12 && grain > 0.18) pv = 0.96;
        setG(x, y, pinkRamp[clamp(Math.floor(pv * 4.8 + dith), 0, 5)]);
      }
    }

    // 2. Deep olive-green pickled sakura leaf curled diagonally around middle
    for (let y = Math.round(cy - ry - 5); y <= botY + 5; y++) {
      for (let x = Math.round(cx - rx - 5); x <= Math.round(cx + rx + 5); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const r = nx * nx + ny * ny;
        if (r > 1.06) continue;
        const uBelt = nx * 0.92 + ny * 0.34;
        const vBelt = -nx * 0.34 + ny * 0.92;
        const edgeFlutter = vBelt < -0.15 ? sway * 0.016 : 0;
        const beltHalf = 0.46 + 0.06 * Math.sin(vBelt * 4.5);
        if (Math.abs(uBelt) > beltHalf + edgeFlutter || vBelt < -0.78) continue;
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let lv = 0.56 - ny * 0.26 - uBelt * 0.28;
        const dMid = Math.abs(uBelt);
        const sideVein = Math.abs(Math.sin(vBelt * 8.0 - Math.abs(uBelt) * 5.4));
        if (dMid < 0.036) lv = ny < 0.2 ? 0.94 : 0.72;
        else if (sideVein < 0.12 && Math.abs(uBelt) < beltHalf - 0.06) {
          lv = ny < 0.15 ? Math.max(lv, 0.74) : 0.22;
        }
        if (Math.abs(Math.abs(uBelt) - (beltHalf + edgeFlutter)) < 0.045) lv = 0.06;
        setG(x, y, leafRamp[clamp(Math.floor(lv * 5.0 + dith), 0, 5)]);
      }
    }

    // Selective chromatic outline
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) data[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 102 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sakuramochi_hi;
},
function(){
const kintsuba_sweet_hi = (() => {
  // きんつば　12fps・48コマ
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
    outD: hex("#241218"), outM: hex("#452424"), outL: hex("#6e3e36"),
    k0: hex("#94867e"), k1: hex("#c2b4a8"), k2: hex("#e3d6c8"), k3: hex("#faf2e8"),
    s0: hex("#6e3a1a"), s1: hex("#ab6834"), s2: hex("#d9985a"),
    b0: hex("#260b14"), b1: hex("#471726"), b2: hex("#6e2639"),
    b3: hex("#993c52"), b4: hex("#c76e80"), b5: hex("#f0bcc4")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function beanField(u, v, seed) {
    const w1 = Math.sin((u * 13.0 + seed) * 1.1) * Math.cos((v * 11.5 - seed) * 1.2);
    const w2 = Math.cos(u * 16.5 - v * 12.0 + seed * 2.1);
    const w3 = Math.sin(u * 8.5 + v * 14.0 - seed);
    return Math.max(0, 0.52 + 0.34 * w1 + 0.24 * w2 + 0.16 * w3);
  }

  const topN = [80, 24], topE = [136, 55], topS = [80, 86], topW = [24, 55];
  const sideH = 48;

  function xyToTopUV(px, py) {
    const dx = px - topN[0], dy = py - topN[1];
    return [(dx / 56 + dy / 31) * 0.5, (dy / 31 - dx / 56) * 0.5];
  }

  // Precompute static base + per-pixel sheen sweep parameter & bean depth
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const sweepArr = new Float32Array(size * size);
  const beanArr = new Uint8Array(size * size); // 0 = skin, 1 = mid bean, 2 = dark bean, 3 = no sheen (edge)

  // 1. Left-front wall (W -> S)
  for (let x = topW[0]; x <= topS[0]; x++) {
    const u = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = topW[1] + (topS[1] - topW[1]) * u;
    for (let d = 0; d <= sideH; d++) {
      const v = d / sideH;
      const y = Math.round(yTop + d);
      const i = y * size + x;
      occ[i] = 1;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      const b = beanField(u, v, 1.8);
      if (edge < 0.065) {
        baseBuf[i] = v > 0.88 ? P.s0 : P.s1;
        beanArr[i] = 3;
      } else {
        sweepArr[i] = 1.0 + u * 0.7 + v * 0.3;
        if (b > 0.72) { baseBuf[i] = P.b0; beanArr[i] = 2; }
        else if (b > 0.52) { baseBuf[i] = P.b1; beanArr[i] = 2; }
        else if (b > 0.36) { baseBuf[i] = P.b2; beanArr[i] = 1; }
        else { baseBuf[i] = (bayer[y & 3][x & 3] < 6 && v > 0.65) ? P.k0 : P.k1; beanArr[i] = 0; }
      }
    }
  }

  // 2. Right-front wall (S -> E)
  for (let x = topS[0]; x <= topE[0]; x++) {
    const u = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = topS[1] + (topE[1] - topS[1]) * u;
    for (let d = 0; d <= sideH; d++) {
      const v = d / sideH;
      const y = Math.round(yTop + d);
      const i = y * size + x;
      occ[i] = 1;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      const b = beanField(u, v, 4.7);
      if (edge < 0.065 || x === topS[0]) {
        baseBuf[i] = d <= 1 && x === topS[0] ? P.s2 : P.s0;
        beanArr[i] = 3;
      } else {
        sweepArr[i] = 2.0 + u * 0.7 + v * 0.3;
        if (b > 0.62) { baseBuf[i] = P.b0; beanArr[i] = 2; }
        else if (b > 0.42) { baseBuf[i] = P.b1; beanArr[i] = 1; }
        else if (b > 0.28) { baseBuf[i] = P.b2; beanArr[i] = 1; }
        else { baseBuf[i] = P.k0; beanArr[i] = 0; }
      }
    }
  }

  // 3. Top translucent griddled flour face showing packed adzuki beans
  for (let y = topN[1] - 2; y <= topS[1] + 2; y++) {
    for (let x = topW[0] - 2; x <= topE[0] + 2; x++) {
      const [u, v] = xyToTopUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const i = y * size + x;
      occ[i] = 1;
      const edge = Math.min(u, 1 - u, v, 1 - v);
      const b = beanField(u, v, 0.5);
      if (edge < 0.065) {
        baseBuf[i] = (u > 0.85 || v > 0.85) ? P.s0 : P.s2;
        beanArr[i] = 3;
      } else {
        sweepArr[i] = u * 0.5 + v * 0.5;
        if (b > 0.74) { baseBuf[i] = P.b0; beanArr[i] = 2; }
        else if (b > 0.54) { baseBuf[i] = P.b1; beanArr[i] = 2; }
        else if (b > 0.38) { baseBuf[i] = P.b2; beanArr[i] = 1; }
        else { baseBuf[i] = (u < 0.48 && v < 0.48) ? P.k3 : P.k2; beanArr[i] = 0; }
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

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 3.0;

    // Smooth continuous sheen traveling across all 3 visible faces
    for (let y = 24; y <= 136; y++) {
      const row = y * size;
      for (let x = 24; x <= 136; x++) {
        const i = row + x;
        const bt = beanArr[i];
        if (!occ[i] || bt === 3) continue;
        let dWave = Math.abs(sweepArr[i] - sweep);
        if (dWave > 1.5) dWave = 3.0 - dWave;
        if (dWave < 0.16) {
          data[i] = bt === 2 ? P.b5 : bt === 1 ? P.b4 : P.k3;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kintsuba_sweet_hi;
},
function(){
const mizu_yokan_hi = (() => {
  // 水ようかん　12fps・48コマ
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
    outD: hex("#112116"), outM: hex("#223d28"), outL: hex("#39633e"),
    b0: hex("#173b1d"), b1: hex("#28592b"), b2: hex("#42823a"),
    b3: hex("#68ad4e"), b4: hex("#9bd173"), b5: hex("#cfe8a9"), b6: hex("#eef7d7"),
    y0: hex("#2b0b18"), y1: hex("#4a1529"), y2: hex("#6e223d"),
    y3: hex("#943656"), y4: hex("#c46883"), y5: hex("#fce3ea"), y6: hex("#ffffff")
  };
  const bamRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const yokRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, cy = 84;
  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const jellyMask = new Uint8Array(size * size);
  const jellyUV = new Float32Array(size * size * 2);

  // 1. Curved outer green bamboo half-shell
  for (let y = 26; y <= 140; y++) {
    for (let x = 14; x <= 146; x++) {
      const dx = x - cx, dy = y - (cy + 12.5);
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) > 59.5 || Math.abs(v) > 29.0) continue;
      const endCap = Math.abs(u) > 50.5 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) - 50.5) / 9.2, 2))) : 1;
      if (Math.abs(v) > 29.0 * endCap) continue;
      const i = y * size + x;
      occ[i] = 1;
      const nv = v / 29.0;
      const fiber = Math.sin(v * 0.72) * 0.05;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let bv = 0.50 - nv * 0.34 + fiber;
      if (Math.abs(u - 13.5) < 2.6) bv = nv > 0.1 ? 0.12 : 0.74;
      else if (Math.abs(u - 18.0) < 1.8) bv = 0.22;
      if (Math.abs(u) > 51.5) bv = nv < 0 ? 0.94 : 0.78;
      baseBuf[i] = bamRamp[clamp(Math.floor(bv * 5.8 + dith), 0, 6)];
    }
  }

  // 2. Smooth fresh-cut bamboo upper rim frame
  for (let y = 18; y <= 128; y++) {
    for (let x = 14; x <= 146; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) > 59.5 || Math.abs(v) > 29.0) continue;
      if (Math.abs(u) <= 49.5 && Math.abs(v) <= 21.8) continue;
      const i = y * size + x;
      occ[i] = 1;
      const nv = v / 29.0;
      baseBuf[i] = (nv < -0.65 || u < -49.5) ? P.b6 : (nv > 0.72 || u > 51.5) ? P.b3 : P.b5;
    }
  }

  // 3. Chilled glossy translucent maroon mizu-yokan jelly snugly inside bamboo
  for (let y = 24; y <= 122; y++) {
    for (let x = 20; x <= 140; x++) {
      const dx = x - cx, dy = y - (cy - 2.5);
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) > 49.2 || Math.abs(v) > 21.5) continue;
      const i = y * size + x;
      occ[i] = 1;
      jellyMask[i] = 1;
      const nu = u / 49.2, nv = v / 21.5;
      jellyUV[i * 2] = nu;
      jellyUV[i * 2 + 1] = nv;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let yv = 0.44 - nv * 0.24 - nu * 0.16;
      if (Math.abs(nu) > 0.88 || nv > 0.74) yv = 0.08;
      if (nu < -0.58 && nv < -0.45 && Math.hypot(nu + 0.68, nv + 0.55) < 0.16) yv = 0.96;
      baseBuf[i] = yokRamp[clamp(Math.floor(yv * 4.8 + dith), 0, 5)];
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

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jig = Math.round(Math.sin(phase * 2) * 1.4);
    const sheenPos = -0.78 + (t / N) * 1.56;

    // Gentle chilled jelly wobble + crisp white light streak sweeping across top
    for (let y = 26; y <= 122; y++) {
      const row = y * size;
      for (let x = 22; x <= 138; x++) {
        const i = row + x;
        if (!jellyMask[i]) continue;
        const nu = jellyUV[i * 2];
        const nv = jellyUV[i * 2 + 1];
        const sy = y - jig;
        let col = (sy >= 0 && sy < size && jellyMask[sy * size + x]) ? baseBuf[sy * size + x] : baseBuf[i];
        const streak = (nu * 0.65 + nv * 0.35) - sheenPos;
        if (Math.abs(nu) < 0.86 && Math.abs(nv) < 0.78) {
          if (Math.abs(streak) < 0.095) col = P.y6;
          else if (Math.abs(streak) < 0.19) col = P.y5;
          else if (Math.abs(streak) < 0.25 && (bayer[y & 3][x & 3] & 1)) col = P.y4;
        }
        data[i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mizu_yokan_hi;
},
function(){
const xiaolongbao_hi = (() => {
  // 小籠包　12fps・48コマ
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
    outD: hex("#241c29"), outM: hex("#403547"), outL: hex("#63576b"),
    w0: hex("#858cad"), w1: hex("#adb3cc"), w2: hex("#d1d0d6"),
    w3: hex("#ebe6df"), w4: hex("#faf6ef"), w5: hex("#ffffff"),
    s0: hex("#ba946e"), s1: hex("#d6b289"), s2: hex("#ebd0ad"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const wrapRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const soupRamp = [P.s0, P.s1, P.s2];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }

  const wisps = [
    { bx: 68, by: 46, h: 33, off: 0.2, amp: 4.4 },
    { bx: 94, by: 48, h: 31, off: 2.8, amp: 4.0 }
  ];

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase * 2) * 2.4;
    const sway = Math.sin(phase) * 1.4;
    const cx = 80 + sway * 0.4;
    const botY = 138;
    const topY = 54 + sq * 1.8;
    const rx = 56.5 + sq * 2.1;

    for (let y = Math.round(topY); y <= botY; y++) {
      const h = (y - topY) / (botY - topY);
      let hw;
      if (h < 0.14) hw = 9.5 + (h / 0.14) * 8.2;
      else if (h < 0.30) hw = 17.7 + ((h - 0.14) / 0.16) * 19.6;
      else hw = rx * Math.pow(Math.sin(Math.min(1, (h - 0.12) / 0.96) * Math.PI), 0.56);
      hw = Math.max(9.0, hw);

      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 9.0 + 9.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;
        const i = y * size + x;
        occ[i] = 1;

        const ang = Math.asin(clamp(u, -1, 1));
        const pleat = Math.sin(ang * 9.5 + h * 4.5 * (u < 0 ? 1 : 0.7));
        const pleatStr = Math.max(0, 1.0 - h * 1.25);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;

        let wv = 0.72 - u * 0.30 - h * 0.26;
        if (u < -0.18 && h > 0.28 && h < 0.62) wv += 0.16;
        if (pleatStr > 0.18) wv += pleat * 0.34 * pleatStr;
        if (h > 0.10 && h < 0.155 && Math.abs(u) < 0.88) wv = 0.08;
        if (h < 0.10 && Math.sin(u * 5.2 + 0.4) < -0.25) wv = 0.10;
        if (botArc - y < 3) wv = 0.06;

        let col = wrapRamp[clamp(Math.floor(wv * 5.2 + dith), 0, 5)];
        // Warm translucent golden broth glow softly feathered with Bayer dither
        const soupField = (1.0 - u * u * 1.15) * (1.0 - Math.pow((h - 0.74) / 0.23, 2));
        if (soupField > 0.24 && h > 0.54 && h < 0.92 && u < 0.62) {
          const blend = clamp((soupField - 0.24) / 0.36, 0, 1);
          const bVal = bayer[y & 3][x & 3] / 16;
          if (blend > bVal) {
            let sv = 0.78 - (h > 0.78 || u > 0.28 ? 0.52 : 0) + pleat * 0.14;
            col = soupRamp[clamp(Math.floor(sv * 2.6 + dith * 0.5), 0, 2)];
          }
        }
        buf[i] = col;
      }
    }

    // Selective chromatic outline
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) data[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 106 ? P.outD : y < 60 ? P.outL : P.outM;
        }
      }
    }

    // Two slender curling white opaque steam wisps rising from crown
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 5);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.52 ? P.st0 : P.st1);
        if (u < 0.64) plotSteam(x + 1, y, u < 0.34 ? P.st2 : P.st1);
        if (u < 0.38) plotSteam(x + 2, y, P.st0);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return xiaolongbao_hi;
},
function(){
const mapo_tofu_hi = (() => {
  // 麻婆豆腐　12fps・48コマ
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
    outD: hex("#21121a"), outM: hex("#3b212e"), outL: hex("#5e4354"),
    w0: hex("#6e7c9e"), w1: hex("#94a2bf"), w2: hex("#bcc6db"),
    w3: hex("#e0e4f0"), w4: hex("#f7f9fc"), w5: hex("#ffffff"),
    s0: hex("#4a0a0a"), s1: hex("#7d1310"), s2: hex("#b52014"),
    s3: hex("#de3a1b"), s4: hex("#f56627"), s5: hex("#ffc266"),
    p0: hex("#5e2c16"), p1: hex("#914824"),
    t0: hex("#a8aebf"), t1: hex("#d4d6de"), t2: hex("#edeae6"), t3: hex("#fffdf8"),
    g0: hex("#1d5e1f"), g1: hex("#3a9c32"), g2: hex("#80d952"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bowlRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const sauceRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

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

  // 1. Foot ring
  for (let y = 128; y <= botY; y++) {
    const hw = 28.5 - (y - 128) * 0.55;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setB(x, y, y >= botY - 1 ? P.w0 : u < -0.35 ? P.w3 : u > 0.35 ? P.w0 : P.w2);
    }
  }
  // 2. White ceramic bowl body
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
  // 3. White ceramic rim oval ring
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

  const cubes = [
    [cx - 29, rimY - 5, 14, 9],
    [cx - 7,  rimY - 12, 16, 11],
    [cx + 18, rimY - 7, 14, 9],
    [cx - 18, rimY + 6, 14, 9],
    [cx + 7,  rimY + 6, 14, 9],
    [cx + 30, rimY + 4, 11, 7]
  ];
  const scallions = [
    [cx - 22, rimY - 2], [cx - 4, rimY - 9], [cx + 11, rimY - 2],
    [cx + 24, rimY - 5], [cx - 13, rimY + 5], [cx + 5, rimY + 4],
    [cx + 20, rimY + 9], [cx - 31, rimY + 4], [cx + 2, rimY - 15]
  ];
  const bubbles = [
    [cx - 35, rimY - 2, 0.0], [cx + 14, rimY - 13, 1.8],
    [cx - 2, rimY + 13, 3.4], [cx + 33, rimY + 9, 5.0]
  ];
  const wisps = [
    { bx: 54, by: 58, h: 36, off: 0.0, amp: 4.2 },
    { bx: 80, by: 51, h: 38, off: 2.1, amp: 4.8 },
    { bx: 106, by: 60, h: 33, off: 4.3, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 4. Boiling fiery crimson chili oil sauce + minced pork speckles
    for (let y = Math.round(rimY - sry); y <= Math.round(rimY + sry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const i = row + x;
        if (!poolMask[i]) continue;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const dd = nx * nx + ny * ny;
        const wave = Math.sin(nx * 6.2 + phase) * Math.cos(ny * 6.2 - phase);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
        let sv = 0.50 + wave * 0.26;
        if (dd > 0.86) sv = 0.08;
        let col = sauceRamp[clamp(Math.floor(sv * 4.6 + dith), 0, 4)];
        const mHash = hash2(x >> 1, y >> 1);
        if (dd < 0.82 && mHash > 0.86) col = mHash > 0.93 ? P.p0 : P.p1;
        data[i] = col;
      }
    }

    // 5. Silky soft square white tofu cubes bobbing gently
    for (let ci = 0; ci < cubes.length; ci++) {
      const [bx, by, cw, ch] = cubes[ci];
      const bob = Math.round(Math.sin(phase + ci * 1.2) * 0.9);
      for (let dy = -1; dy <= ch + 1; dy++) {
        for (let dx = -1; dx <= cw + 1; dx++) {
          if (dx >= 0 && dx < cw && dy >= 0 && dy < ch) {
            let col = P.t2;
            if (dy <= 2) col = P.t3;
            else if (dy >= ch - 2 || dx >= cw - 2) col = P.t0;
            else if (dy >= ch - 4 || dx >= cw - 4) col = P.t1;
            plot(bx + dx, by + dy + bob, col);
          } else if (dy === ch + 1 || dx === cw + 1) {
            plot(bx + dx, by + dy + bob, P.s0);
          }
        }
      }
    }

    // 6. Fresh emerald chopped green scallions
    for (const [sx, sy] of scallions) {
      plot(sx, sy, P.g1); plot(sx + 1, sy, P.g2); plot(sx + 2, sy, P.g1);
      plot(sx, sy + 1, P.g0); plot(sx + 1, sy + 1, P.g1); plot(sx + 2, sy + 1, P.g0);
    }

    // 7. Bubbling chili oil highlights pulsing playfully
    for (const [bx, by, off] of bubbles) {
      const p = Math.sin(phase * 2 + off);
      if (p > 0.20) {
        const r = p > 0.65 ? 3 : 2;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= r * r) plot(bx + dx, by + dy, (dx < 0 && dy < 0) ? P.s5 : d2 > r * r - 2 ? P.s0 : P.s4);
          }
        }
      }
    }

    // Three slender curling opaque steam wisps
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.70 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 12) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.54 ? P.st0 : P.st1);
        if (u < 0.62) plotSteam(x + 1, y, u < 0.34 ? P.st2 : P.st1);
        if (u < 0.40) plotSteam(x + 2, y, P.st0);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mapo_tofu_hi;
}
]);
