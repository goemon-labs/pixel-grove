window.pixelBatch("2771-hi",[
function(){
const peking_duck_hi = (() => {
  // 北京ダック　12fps・48コマ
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
    outD: hex("#210f14"), outM: hex("#421c1d"), outL: hex("#6e332c"),
    r0: hex("#3b0c12"), r1: hex("#70171d"), r2: hex("#ad2624"), r3: hex("#d94436"),
    gold: hex("#ebb644"),
    p0: hex("#b0b2c2"), p1: hex("#d9dadf"), p2: hex("#f7f5f0"),
    d0: hex("#360e08"), d1: hex("#631c0e"), d2: hex("#992f12"),
    d3: hex("#cc4f1a"), d4: hex("#eb7c28"), d5: hex("#ffd88f"), d6: hex("#fff5d4"),
    meat: hex("#b07458"),
    w0: hex("#9e9fa8"), w1: hex("#cfcbc0"), w2: hex("#f0ecdf"), w3: hex("#fffdf5"),
    g0: hex("#2a752e"), g1: hex("#5abf4b"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const duckRamp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, cy = 96, rx = 64.5, ry = 34.0;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const duckMask = new Uint8Array(size * size);
  const duckSpec = new Float32Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Crimson-lacquer oval plate with gold trim
  for (let y = Math.round(cy + 4); y <= Math.round(cy + ry + 11); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 9.2)) / ry;
      if (nx * nx + ny * ny <= 1.0) setB(x, y, ny > 0.72 || nx > 0.5 ? P.r0 : P.r1);
    }
  }
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = Math.hypot(nx, ny);
      if (d > 1.0) continue;
      let col = P.p2;
      if (d > 0.87) col = (ny < 0.0 || nx < -0.25) ? P.r3 : P.r2;
      else if (d > 0.82) col = P.gold;
      else if (ny > 0.35 || nx > 0.4) col = P.p1;
      setB(x, y, col);
    }
  }

  // 2. Folded stack of thin white Mandarin pancakes
  for (let p = 0; p < 3; p++) {
    const px0 = 46 + p * 4.5, py0 = 100 - p * 6.5;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const dd = (dx / 21.5) ** 2 + (dy / 13.4) ** 2;
        if (dd > 1.0) continue;
        const dith = (bayer[(py0 + dy) & 3][(px0 + dx) & 3] / 16 - 0.5) * 0.25;
        let col = dd > 0.84 || dy > 5 ? P.w0 : dy < -2 && dx < 6 ? P.w3 : (dith > 0 ? P.w2 : P.w1);
        setB(px0 + dx, py0 + dy, col);
      }
    }
  }

  // 3. Julienne white scallion threads with fresh green tips
  const scStrands = [
    [86, 95, 115, 108], [91, 89, 121, 100], [84, 102, 108, 113],
    [95, 93, 119, 110], [89, 98, 112, 104], [99, 91, 123, 98]
  ];
  for (let s = 0; s < scStrands.length; s++) {
    const [x0, y0, x1, y1] = scStrands[s];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -3.0;
      setB(px, py + 2, P.w0);
      setB(px, py + 1, u > 0.72 && s % 2 === 0 ? P.g0 : P.w2);
      setB(px, py,     u > 0.72 && s % 2 === 0 ? P.g1 : P.w3);
    }
  }

  // 4. Eight glossy lacquered mahogany-amber Peking duck slices
  const slices = [
    { cx: 52, cy: 70, rx: 20.5, ry: 12.0, rot: -0.25 },
    { cx: 74, cy: 63, rx: 22.8, ry: 12.6, rot: -0.10 },
    { cx: 97, cy: 66, rx: 21.6, ry: 12.2, rot: 0.18 },
    { cx: 114, cy: 74, rx: 19.0, ry: 11.0, rot: 0.35 },
    { cx: 61, cy: 79, rx: 21.2, ry: 11.6, rot: -0.15 },
    { cx: 84, cy: 76, rx: 22.0, ry: 12.0, rot: 0.08 },
    { cx: 104, cy: 83, rx: 20.0, ry: 10.6, rot: 0.25 },
    { cx: 72, cy: 88, rx: 19.5, ry: 10.0, rot: -0.05 }
  ];
  for (const sl of slices) {
    const ca = Math.cos(sl.rot), sa = Math.sin(sl.rot);
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const lx = (dx * ca + dy * sa) / sl.rx;
        const ly = (-dx * sa + dy * ca) / sl.ry;
        const dd = lx * lx + ly * ly;
        if (dd > 1.0) continue;
        const px = sl.cx + dx, py = sl.cy + dy;
        const i = py * size + px;
        occ[i] = 1;
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.28;
        if (ly > 0.58) {
          baseBuf[i] = P.meat;
          duckMask[i] = 0;
        } else {
          let dv = 0.56 - ly * 0.34 - lx * 0.16;
          if (dd > 0.85 && ly > -0.1) dv = 0.06;
          const pore = Math.sin(lx * 14.0) * Math.cos(ly * 11.0) * 0.05;
          baseBuf[i] = duckRamp[clamp(Math.floor((dv + pore) * 5.2 + dith), 0, 4)];
          duckMask[i] = ly < 0.14 && dd < 0.84 ? 1 : 0;
          duckSpec[i] = (px - cx) / 56.0;
        }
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

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 65, by: 50, h: 31, off: 0.4, amp: 4.0 },
    { bx: 96, by: 52, h: 29, off: 3.1, amp: 3.6 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = -0.68 + (t / N) * 1.48;

    // Hot glossy rendered fat sheen gliding smoothly over lacquered duck skin
    for (let y = 48; y <= 98; y++) {
      const row = y * size;
      for (let x = 28; x <= 134; x++) {
        const i = row + x;
        if (!duckMask[i]) continue;
        const d = Math.abs(duckSpec[i] - shineX);
        if (d < 0.08) data[i] = P.d6;
        else if (d < 0.16) data[i] = P.d5;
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
return peking_duck_hi;
},
function(){
const fresh_spring_roll_hi = (() => {
  // 生春巻き　12fps・48コマ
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
    outD: hex("#1a2029"), outM: hex("#2e3745"), outL: hex("#4d596b"),
    w0: hex("#8192ab"), w1: hex("#adbcd1"), w2: hex("#d2dde8"),
    w3: hex("#edf2f7"), w4: hex("#ffffff"),
    s0: hex("#992016"), s1: hex("#d94426"), s2: hex("#f77d4a"), s3: hex("#ffccb0"),
    h0: hex("#1c5e20"), h1: hex("#3b9631"), h2: hex("#7ed154"),
    n0: hex("#c4c2b8"), n1: hex("#f2efe6")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const buf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setG(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    buf[i] = col;
  }

  function drawRoll(cx, cy, tilt, len, rad, jiggleY, shineU) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let u = -len; u <= len; u += 0.8) {
      const f = (u + len) / (2 * len);
      for (let v = -rad - 1; v <= rad + 1; v += 0.8) {
        const nv = v / rad;
        if (Math.abs(nv) > 1.0) continue;
        if (f > 0.85) {
          const cf = (f - 0.85) / 0.15;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        const px = cx + u * ca - v * sa;
        const py = cy + jiggleY + u * sa + v * ca;
        const xi = Math.round(px), yi = Math.round(py);
        const dith = (bayer[yi & 3][xi & 3] / 16 - 0.5) * 0.25;

        let col = nv > 0.56 ? P.w0 : nv > 0.22 ? P.w1 : P.w3;
        const herbWave = Math.sin(u * 0.18 + 1.0) * 0.16;
        if (nv > -0.18 + herbWave && nv < 0.68 && f > 0.10 && f < 0.88) {
          const leaf = Math.sin(u * 0.28 + nv * 2.4);
          col = nv > 0.32 ? P.h0 : leaf > 0.22 ? P.h2 : P.h1;
        }
        // Softly rounded boiled coral-orange shrimp medallions visible beneath rice paper
        if (f > 0.14 && f < 0.86) {
          const sCenter = ((f - 0.16) * 3.0) % 1.0 - 0.5;
          const sd = Math.hypot(sCenter * 2.1, (nv + 0.34) * 2.2);
          if (sd < 0.92) {
            if (sd > 0.78 && dith > 0) col = P.w2;
            else col = nv < -0.46 ? (sd < 0.48 ? P.s3 : P.s2) : nv > -0.10 ? P.s0 : P.s1;
          }
        }
        // Subtle wavy rice vermicelli threads veiling lower edge
        if (Math.abs(nv - 0.14 + Math.sin(u * 0.22) * 0.08) < 0.12 && f > 0.10 && f < 0.86 && dith > -0.1) {
          col = P.n1;
        }
        // Smooth wet glossy rice-paper reflection band
        if (Math.abs(f - shineU) < 0.075 && nv < 0.05 && nv > -0.86) col = P.w4;
        else if (Math.abs(nv + 0.68) < 0.09 && f > 0.08 && f < 0.86 && dith > -0.05) col = P.w4;
        if (Math.abs(nv) > 0.85) col = nv > 0 ? P.w0 : P.w1;
        setG(xi, yi, col);
      }
    }

    // Diagonal open cut face exposing shrimp, fresh herbs, and vermicelli threads
    const fx = cx - len * ca, fy = cy + jiggleY - len * sa;
    const rxC = Math.round(rad * 0.68);
    for (let dy = -rad - 1; dy <= rad + 1; dy++) {
      for (let dx = -rxC - 1; dx <= rxC + 1; dx++) {
        const nx = dx / (rad * 0.68), ny = dy / rad;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        let col;
        if (dd > 0.83) col = P.w1;
        else if (ny < -0.05 && nx < 0.35) {
          col = ny < -0.42 ? P.s2 : Math.abs(nx) < 0.12 ? P.s0 : P.s1;
        } else if (ny > 0.10 && nx > -0.45) {
          col = Math.sin(dx * 0.48 + dy * 0.42) > 0.18 ? P.h2 : P.h1;
        } else {
          col = Math.sin(dx * 0.90 + dy * 0.72) > 0.0 ? P.n1 : P.n0;
        }
        setG(fx + dx, fy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const j1 = Math.sin(phase * 2) * 1.4;
    const j2 = Math.cos(phase * 2) * 1.4;
    const shineU = 0.05 + (t / N) * 0.90;

    drawRoll(89, 57, -0.34, 43.0, 21.0, j1, shineU);
    drawRoll(75, 100, -0.30, 44.0, 21.8, j2, (shineU + 0.35) % 0.95);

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
return fresh_spring_roll_hi;
},
function(){
const gapao_rice_hi = (() => {
  // ガパオライス　12fps・48コマ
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
    outD: hex("#211218"), outM: hex("#3d2224"), outL: hex("#634648"),
    p0: hex("#7388a1"), p1: hex("#9eb2c7"), p2: hex("#cad6e3"), p3: hex("#eef3f7"), p4: hex("#ffffff"),
    r0: hex("#a8b0c4"), r1: hex("#d4d7e0"), r2: hex("#edece8"), r3: hex("#fffdf5"),
    m0: hex("#36150b"), m1: hex("#612a15"), m2: hex("#8f4320"), m3: hex("#bf6830"), m4: hex("#e39552"),
    chili: hex("#de2a1d"),
    b0: hex("#1d5e20"), b1: hex("#3c9430"), b2: hex("#7ad14b"),
    e0: hex("#7a4314"), e1: hex("#b87228"), e2: hex("#cf9b54"),
    w0: hex("#bcc2d1"), w1: hex("#ebedf0"), w2: hex("#ffffff"),
    y0: hex("#bf6908"), y1: hex("#eb9c12"), y2: hex("#ffcc26"), y3: hex("#fff6b0"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const riceRamp = [P.r0, P.r1, P.r2, P.r3];
  const meatRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, cy = 95, rx = 64.8, ry = 35.5;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Celadon-white round ceramic plate
  for (let y = Math.round(cy + 4); y <= Math.round(cy + ry + 11); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 9.5)) / ry;
      if (nx * nx + ny * ny <= 1.0) setB(x, y, ny > 0.72 || nx > 0.45 ? P.p0 : P.p1);
    }
  }
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      let col = nx < 0.2 ? P.p3 : P.p2;
      if (dd > 0.85) col = (ny < 0.0 || nx < -0.25) ? P.p4 : P.p1;
      else if (dd > 0.72) col = P.p1;
      setB(x, y, col);
    }
  }

  // 2. Fluffy white jasmine rice dome on left
  for (let y = 56; y <= 114; y++) {
    for (let x = 23; x <= 84; x++) {
      const nx = (x - 53.0) / 29.2, ny = (y - 87.5) / 24.2;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const g = Math.sin(x * 0.65 + Math.cos(y * 0.50) * 1.4) + Math.cos(y * 0.82 - x * 0.22);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let rv = 0.62 + g * 0.20 - ny * 0.22;
      if (ny > 0.46 || dd > 0.85) rv -= 0.34;
      setB(x, y, riceRamp[clamp(Math.floor(rv * 3.2 + dith), 0, 3)]);
    }
  }

  // 3. Savory dark-brown minced pork/chicken gapao with Thai basil & red chili on right
  for (let y = 64; y <= 122; y++) {
    for (let x = 60; x <= 136; x++) {
      const nx = (x - 100.5) / 33.5, ny = (y - 96.0) / 24.0;
      const bump = 0.08 * Math.sin(x * 0.35 + y * 0.22);
      const dd = nx * nx + ny * ny;
      if (dd > 1.0 + bump) continue;
      const tex = Math.sin(x * 0.70 + y * 0.52) * Math.cos(x * 0.40 - y * 0.75) + (hash2(x, y) - 0.5) * 0.35;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let mv = 0.44 + tex * 0.34;
      if (dd > 0.82 || ny > 0.52) mv = 0.10;
      let col = meatRamp[clamp(Math.floor(mv * 4.2 + dith), 0, 4)];
      if (hash2(x >> 1, y >> 1) > 0.965 && dd < 0.72) col = P.chili;
      setB(x, y, col);
    }
  }

  // Fresh Thai basil leaves nestled across meat stir-fry
  const basil = [[91, 86], [108, 82], [119, 97], [100, 104], [84, 99], [112, 92]];
  for (const [bx, by] of basil) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) / 7 + Math.abs(dy) / 5 > 1.05) continue;
        setB(bx + dx, by + dy, dy > 1 ? P.b0 : dx < -1 ? P.b2 : P.b1);
      }
    }
  }

  // 4. Crispy lacy-edged fried egg white perched atop rice
  const ex = 56, ey = 69;
  for (let y = 45; y <= 94; y++) {
    for (let x = 28; x <= 86; x++) {
      const nx = (x - ex) / 27.2, ny = (y - ey) / 20.0;
      const ang = Math.atan2(ny, nx);
      const lacy = 0.14 * Math.sin(ang * 7.0 + 0.5) + 0.08 * Math.cos(ang * 13.0);
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + lacy) continue;
      let col = P.w2;
      if (d > 0.90 + lacy * 0.5) col = (ny > 0.2 || nx > 0.3) ? P.e0 : P.e1;
      else if (d > 0.84 + lacy * 0.4) col = P.e2;
      else if (d > 0.78 && ny > 0.2) col = P.w0;
      else if (d > 0.74) col = P.w1;
      setB(x, y, col);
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
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 53, by: 46, h: 31, off: 0.2, amp: 4.0 },
    { bx: 105, by: 60, h: 33, off: 2.9, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jig = Math.sin(phase * 2) * 1.4;

    // Plump glossy golden sunny-side-up yolk gently jiggling
    const yx = ex + 1.0, yy = ey - 3.2 + jig * 0.9;
    const ryY = 11.8 - jig * 0.45;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const nx = dx / 14.4, ny = dy / ryY;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        let col = P.y1;
        if (dd > 0.85 || ny > 0.46) col = P.y0;
        else if (ny < -0.1 && nx < 0.2) col = P.y2;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.32) * 1.2) < 0.27) col = P.y3;
        plot(yx + dx, yy + dy, col);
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
return gapao_rice_hi;
},
function(){
const stone_bibimbap_hi = (() => {
  // 石焼ビビンバ　12fps・48コマ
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
    outD: hex("#11101a"), outM: hex("#232230"), outL: hex("#3b3a4d"),
    s0: hex("#1a1a24"), s1: hex("#2f2f3d"), s2: hex("#49495c"), s3: hex("#6c6c82"), s4: hex("#9494ad"),
    w0: hex("#babed1"), w1: hex("#f2efe3"),
    c0: hex("#a8310f"), c1: hex("#eb681e"),
    g0: hex("#1f5e1e"), g1: hex("#4da834"),
    r0: hex("#731212"), r1: hex("#cf241c"),
    m0: hex("#57351d"), m1: hex("#945d31"),
    y0: hex("#bf6908"), y1: hex("#eb9c12"), y2: hex("#ffcf2e"), y3: hex("#fff7bd"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const stoneRamp = [P.s0, P.s1, P.s2, P.s3, P.s4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, rimY = 78, rx = 61.5, ry = 29.2, botY = 138;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Stone dolsot flared base ring
  for (let y = 124; y <= botY; y++) {
    const hw = 32.5 - (y - 124) * 0.86;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setB(x, y, y >= botY - 2 || u > 0.35 ? P.s0 : u < -0.35 ? P.s2 : P.s1);
    }
  }
  // 2. Heavy matte black stone bowl body with subtle grain
  for (let y = rimY; y <= 126; y++) {
    const v = (y - rimY) / (126 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1)));
    const hw = Math.max(30.0, rx * (0.48 + 0.52 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const speck = (hash2(x, y) - 0.5) * 0.14;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let sv = 0.42 - u * 0.34 - v * 0.20 + speck;
      if (u > -0.68 && u < -0.50 && v > 0.14 && v < 0.66) sv = 0.86;
      if (v > 0.84) sv = 0.06;
      setB(x, y, stoneRamp[clamp(Math.floor(sv * 4.2 + dith), 0, 4)]);
    }
  }
  // 3. Thick black stone bowl lip rim oval
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.76) {
        setB(x, y, (ny < -0.15 || nx < -0.25) ? P.s3 : (ny > 0.35 && nx > 0.3 ? P.s0 : P.s2));
      }
    }
  }

  // 4. Five vibrant radial wedges of namul veggies, beef, kimchi & sprouts
  const irx = rx * 0.84, iry = ry * 0.83;
  for (let y = Math.round(rimY - iry - 1); y <= Math.round(rimY + iry + 1); y++) {
    for (let x = Math.round(cx - irx - 1); x <= Math.round(cx + irx + 1); x++) {
      const nx = (x - cx) / irx, ny = (y - rimY) / iry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const ang = Math.atan2(ny, nx);
      const tx = Math.sin(x * 0.74 + y * 0.32) + (hash2(x, y) - 0.5) * 0.4;
      let col;
      if (dd > 0.88) col = P.s0;
      else if (ang >= -Math.PI && ang < -1.8) col = tx > 0.15 ? P.c1 : P.c0;
      else if (ang >= -1.8 && ang < -0.55) col = tx > 0.12 ? P.g1 : P.g0;
      else if (ang >= -0.55 && ang < 0.75) col = tx > 0.28 ? P.m1 : P.m0;
      else if (ang >= 0.75 && ang < 2.0) col = tx > 0.15 ? P.r1 : P.r0;
      else col = tx > -0.1 ? P.w1 : P.w0;
      setB(x, y, col);
    }
  }

  // 5. Fiery crimson gochujang ring framing central yolk
  for (let dy = -13; dy <= 13; dy++) {
    for (let dx = -22; dx <= 22; dx++) {
      const dd = (dx / 20.0) ** 2 + (dy / 11.8) ** 2;
      if (dd <= 1.0 && dd > 0.55) {
        setB(cx + dx, rimY + dy - 2, Math.sin(dx * 0.36 + dy * 0.45) > 0.08 ? P.r1 : P.r0);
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
    { bx: 39, by: 60, h: 35, off: 0.0, amp: 4.5 },
    { bx: 67, by: 48, h: 36, off: 1.8, amp: 4.8 },
    { bx: 97, by: 50, h: 33, off: 3.6, amp: 4.4 },
    { bx: 121, by: 62, h: 32, off: 5.0, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jig = Math.sin(phase * 2) * 1.4;

    // 6. Glossy raw golden egg yolk bobbing in center
    const yy = rimY - 2 + jig * 0.9;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const nx = dx / 15.6, ny = dy / 10.8;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        let col = P.y1;
        if (dd > 0.84 || ny > 0.45) col = P.y0;
        else if (ny < -0.1 && nx < 0.25) col = P.y2;
        if (Math.hypot((nx + 0.35) * 1.1, (ny + 0.30) * 1.2) < 0.27) col = P.y3;
        plot(cx + dx, yy + dy, col);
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
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.66) plotSteam(x + 1, y, u < 0.42 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st2);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stone_bibimbap_hi;
},
function(){
const tteokbokki_dish_hi = (() => {
  // トッポッキ　12fps・48コマ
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
    outD: hex("#260f12"), outM: hex("#4a1b17"), outL: hex("#732c1e"),
    s0: hex("#570c0a"), s1: hex("#991c10"), s2: hex("#d93616"), s3: hex("#fa6828"), s4: hex("#ffd180"),
    t0: hex("#d1785a"), t1: hex("#f2c2a7"), t2: hex("#ffebd9"),
    f0: hex("#8a5424"), f1: hex("#c48440"), f2: hex("#e8af62"),
    g0: hex("#1d5e1f"), g1: hex("#3d9e34"), g2: hex("#82db54"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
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

  function drawFishCake(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        if (ly < -11 || ly > 13) continue;
        const hw = (ly + 11) * 0.82;
        if (Math.abs(lx) > hw) continue;
        setB(cx + dx, cy + dy, (ly > 9 || Math.abs(lx) > hw - 2.6) ? P.f0 : (ly < -2 && lx < 2 ? P.f2 : P.f1));
      }
    }
  }

  function drawTteok(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      for (let w = -r; w <= r; w += 0.6) {
        const nw = w / r;
        if (Math.abs(nw) > 0.88) {
          setB(px + nx * w, py + ny * w, nw > 0 ? P.s0 : P.s1);
          continue;
        }
        const isSauce = nw > 0.30 || (nw < -0.15 && Math.sin(s * 0.20) > 0.45);
        let col = nw < -0.32 ? P.t2 : nw < 0.22 ? P.t1 : P.t0;
        if (isSauce) col = nw > 0.60 ? P.s1 : P.s2;
        setB(px + nx * w, py + ny * w, col);
      }
    }
    for (let dy2 = -Math.ceil(r); dy2 <= Math.ceil(r); dy2++) {
      for (let dx2 = -Math.ceil(r); dx2 <= Math.ceil(r); dx2++) {
        const d = Math.hypot(dx2, dy2);
        if (d > r) continue;
        setB(x0 + dx2, y0 + dy2, d > r - 2.2 ? P.s1 : d > r - 4.4 ? P.t0 : P.t2);
      }
    }
  }

  // 1. Thick fiery red-orange gochujang sauce mound
  const cx = 80, cy = 98;
  for (let y = 58; y <= 134; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / 59.0, ny = (y - cy) / 32.2;
      const lump = 0.08 * Math.sin(Math.atan2(ny, nx) * 7.0);
      const dd = nx * nx + ny * ny;
      if (dd > 1.0 + lump) continue;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let col = P.s2;
      if (ny > 0.45 || dd > 0.86) col = P.s0;
      else if (ny > 0.12 || nx > 0.50) col = dith > 0.08 ? P.s2 : P.s1;
      else if (ny < -0.25 && nx < 0.25) col = P.s3;
      setB(x, y, col);
    }
  }

  drawFishCake(102, 80, 0.35);
  drawFishCake(47, 91, -0.45);
  drawTteok(42, 76, 76, 65, 9.4);
  drawTteok(71, 69, 105, 80, 9.8);
  drawTteok(53, 102, 89, 89, 10.0);
  drawTteok(84, 109, 122, 95, 9.8);
  drawTteok(36, 109, 71, 115, 9.6);

  const scs = [[62, 76], [84, 78], [98, 98], [58, 104], [78, 98], [111, 87], [47, 87]];
  for (const [sx, sy] of scs) {
    setB(sx, sy, P.g1); setB(sx + 1, sy, P.g2); setB(sx + 2, sy, P.g1);
    setB(sx, sy + 1, P.g0); setB(sx + 1, sy + 1, P.g1); setB(sx + 2, sy + 1, P.g0);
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

  const bubbles = [[34, 98, 0.0], [120, 109, 1.8], [71, 124, 3.3], [91, 65, 4.8]];
  const wisps = [
    { bx: 53, by: 54, h: 35, off: 0.2, amp: 4.4 },
    { bx: 82, by: 48, h: 36, off: 2.5, amp: 4.6 },
    { bx: 111, by: 58, h: 31, off: 4.5, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (const [bx, by, off] of bubbles) {
      const b = Math.sin(phase * 2 + off);
      if (b > 0.14) {
        const r = b > 0.56 ? 4 : 2;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= r * r) plot(bx + dx, by + dy, (dx < 0 && dy < 0) ? P.s4 : d2 > r * r - 2 ? P.s0 : P.s3);
          }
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
return tteokbokki_dish_hi;
},
function(){
const pad_thai_hi = (() => {
  // パッタイ　12fps・48コマ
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
    outD: hex("#241210"), outM: hex("#472219"), outL: hex("#703c24"),
    n0: hex("#572610"), n1: hex("#87441c"), n2: hex("#bd6c2c"), n3: hex("#e3a046"), n4: hex("#ffd582"),
    s0: hex("#871c12"), s1: hex("#c9381c"), s2: hex("#f26c38"), s3: hex("#ffd0ad"),
    sp0: hex("#babfd1"), sp1: hex("#f7f6ed"), nut: hex("#d9b468"),
    l0: hex("#1d5e20"), l1: hex("#429e2e"), l2: hex("#aee655"), l3: hex("#e3fc9c"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const noodleMask = new Uint8Array(size * size);
  const shrimpMask = new Uint8Array(size * size); // 1 = shrimp 1, 2 = shrimp 2

  function setB(x, y, col, nFlag) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
    noodleMask[i] = nFlag || 0;
  }

  const cx = 76, cy = 96;
  // 1. Mound base
  for (let y = 58; y <= 132; y++) {
    for (let x = 20; x <= 136; x++) {
      const nx = (x - cx) / 56.5, ny = (y - cy) / 33.8;
      const lump = 0.08 * Math.sin(x * 0.22) + 0.06 * Math.cos(y * 0.30);
      if (nx * nx + ny * ny <= 1.0 + lump) setB(x, y, ny > 0.45 ? P.n0 : P.n1, 0);
    }
  }

  // 2. Woven glossy flat rice noodles
  const strands = [
    [-39, 9, -17, -9, 9, 9, 32, -4],
    [-35, -4, -11, -22, 13, -7, 39, -17],
    [-26, -17, -4, -32, 22, -17, 37, -4],
    [-41, 17, -15, 7, 11, 22, 39, 11],
    [-24, 22, 0, 9, 24, 24, 43, 13],
    [-15, -26, 4, -35, 24, -22, 39, -9],
    [-35, 4, -9, -13, 15, 4, 41, -7],
    [-22, 11, 4, -2, 26, 13, 45, 2],
    [-39, -2, -22, -17, -2, -4, 17, -15],
    [-30, 20, -9, 4, 13, 20, 35, 9],
    [-11, -11, 9, -26, 28, -9, 45, 2],
    [-28, 26, -4, 15, 20, 26, 39, 15]
  ];
  for (const a of strands) {
    for (let i = 0; i <= 56; i++) {
      const u = i / 56, mu = 1 - u;
      const x = cx + mu*mu*mu*a[0] + 3*mu*mu*u*a[2] + 3*mu*u*u*a[4] + u*u*u*a[6];
      const y = cy + mu*mu*mu*a[1] + 3*mu*mu*u*a[3] + 3*mu*u*u*a[5] + u*u*u*a[7];
      setB(x, y + 4, P.n0, 0);
      setB(x, y + 3, P.n1, 0);
      setB(x, y + 2, P.n2, 0);
      setB(x, y + 1, P.n2, 0);
      setB(x, y,     P.n3, 1);
      setB(x, y - 1, P.n3, 1);
      setB(x, y - 2, P.n2, 0);
    }
  }

  // 3. Crisp white bean sprouts
  const sprouts = [[37, 100, 52, 113], [76, 78, 93, 85], [61, 113, 78, 120], [102, 96, 113, 109]];
  for (const [x0, y0, x1, y1] of sprouts) {
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -4.0;
      setB(px, py + 2, P.sp0, 0);
      setB(px, py + 1, P.sp1, 0);
      setB(px, py,     P.sp1, 0);
    }
  }

  // 4. Two plump curled bright red-orange shrimp
  function addShrimp(scx, scy, rot, id) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 64; a++) {
      const u = a / 64;
      const ang = -0.5 + u * Math.PI * 1.45;
      const rr = 13.5 - u * 3.0;
      const w = 7.0 - u * 3.5;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = scx + lx * ca - ly * sa, py = scy + lx * sa + ly * ca;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.55;
          const col = (dy > 2 || stripe) ? P.s0 : dy < -1 ? P.s2 : P.s1;
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) continue;
          const i = yi * size + xi;
          occ[i] = 1;
          baseBuf[i] = col;
          noodleMask[i] = 0;
          if (u > 0.2 && u < 0.45 && dy < -1) shrimpMask[i] = id;
        }
      }
    }
  }
  addShrimp(56, 78, -0.3, 1);
  addShrimp(93, 72, 0.8, 2);

  // 5. Crushed golden peanuts
  const nuts = [[52, 93], [67, 89], [82, 102], [95, 89], [63, 104], [74, 74], [46, 106]];
  for (const [nx, ny] of nuts) {
    setB(nx, ny, P.nut, 0); setB(nx + 1, ny, P.n3, 0);
    setB(nx, ny + 1, P.n2, 0); setB(nx + 1, ny + 1, P.nut, 0);
  }

  // 6. Fresh green lime wedge tucked front-right
  const lx = 119, ly = 111;
  for (let dy = -15; dy <= 15; dy++) {
    for (let dx = -17; dx <= 17; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 16.5 || dy < -0.5 * dx - 3.2) continue;
      let col = P.l2;
      if (d > 13.0) col = dy > 4 ? P.l0 : P.l1;
      else if (d < 11.2 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.18) col = P.l3;
      setB(lx + dx, ly + dy, col, 0);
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

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 52, by: 56, h: 33, off: 0.3, amp: 4.0 },
    { bx: 80, by: 49, h: 35, off: 2.6, amp: 4.4 },
    { bx: 106, by: 58, h: 31, off: 4.5, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 34 + (t / N) * 92;
    const glint1 = Math.sin(phase * 2) > 0.1;

    for (let y = 58; y <= 126; y++) {
      const row = y * size;
      for (let x = 26; x <= 130; x++) {
        const i = row + x;
        if (noodleMask[i] && Math.abs(x - shineX) < 6.5) data[i] = P.n4;
        if (shrimpMask[i] === 1 && glint1) data[i] = P.s3;
        if (shrimpMask[i] === 2 && !glint1) data[i] = P.s3;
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
return pad_thai_hi;
},
function(){
const tom_yum_soup_hi = (() => {
  // トムヤムクン　12fps・48コマ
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
    s0: hex("#5c100a"), s1: hex("#a32212"), s2: hex("#de4518"), s3: hex("#fa7e2a"), s4: hex("#ffd680"),
    e0: hex("#8a1812"), e1: hex("#d43822"), e2: hex("#f7744d"),
    m0: hex("#b09675"), m1: hex("#ede0c2"),
    h0: hex("#1f6321"), h1: hex("#49ab38"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bowlRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const soupRamp = [P.s0, P.s1, P.s2, P.s3, P.s4];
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
    { bx: 80, by: 51, h: 38, off: 2.2, amp: 4.6 },
    { bx: 106, by: 60, h: 33, off: 4.3, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 2. Rippling spicy red-orange tom yum broth
    for (let y = Math.round(rimY - sry); y <= Math.round(rimY + sry); y++) {
      const row = y * size;
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const i = row + x;
        if (!poolMask[i]) continue;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const dd = nx * nx + ny * ny;
        const rip = Math.sin(Math.sqrt(dd) * 13.0 - phase * 2.0);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let sv = 0.52 + rip * 0.22;
        if (dd > 0.86) sv = 0.06;
        if (Math.hypot(nx + 0.45, ny - 0.1) < 0.13 && rip > 0.1) sv = 0.98;
        data[i] = soupRamp[clamp(Math.floor(sv * 4.2 + dith), 0, 4)];
      }
    }

    // 3. Sliced pale mushrooms
    for (const [mx, my] of [[cx - 28, rimY - 4], [cx + 26, rimY + 6]]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          if ((dx * dx) / 81 + (dy * dy) / 36 <= 1.0) {
            plot(mx + dx, my + dy, dy > 2 ? P.m0 : P.m1);
          }
        }
      }
    }

    // 4. Big plump curled red shrimp hero floating center-right
    const bob = Math.sin(phase) * 1.1;
    const scx = cx + 4, scy = rimY + 2 + bob;
    for (let a = 0; a <= 76; a++) {
      const u = a / 76;
      const ang = -0.7 + u * Math.PI * 1.48;
      const rr = 18.2 - u * 4.0;
      const w = 8.6 - u * 3.8;
      const px = scx + Math.cos(ang) * rr;
      const py = scy + Math.sin(ang) * rr * 0.65;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.5;
          let col = dy > 2 || stripe ? P.e0 : dy < -2 ? P.e2 : P.e1;
          if (u > 0.2 && u < 0.4 && dy < -2.6) col = P.s4;
          plot(px + dx, py + dy, col);
        }
      }
    }

    // 5. Floating bright green cilantro leaves
    for (const [hx, hy] of [[cx - 13, rimY + 9], [cx + 22, rimY - 9], [cx - 4, rimY - 13]]) {
      plot(hx, hy, P.h1); plot(hx + 2, hy, P.h1); plot(hx + 1, hy - 1, P.h1);
      plot(hx - 2, hy, P.h0); plot(hx, hy + 2, P.h0); plot(hx + 4, hy - 2, P.h1);
      plot(hx - 1, hy + 1, P.h0); plot(hx + 1, hy + 1, P.h0);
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
return tom_yum_soup_hi;
},
function(){
const butter_chicken_curry_hi = (() => {
  // バターチキンカレー　12fps・48コマ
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
    outD: hex("#1a1624"), outM: hex("#322c42"), outL: hex("#534a66"),
    m0: hex("#4d5670"), m1: hex("#7c89a6"), m2: hex("#aebbd4"),
    m3: hex("#dce4f5"), m4: hex("#ffffff"),
    c0: hex("#75220a"), c1: hex("#b54012"), c2: hex("#e3671b"), c3: hex("#f59431"),
    k0: hex("#993f1a"), k1: hex("#d47539"),
    w0: hex("#ccc6be"), w1: hex("#fcf9f2"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const silverRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const curryRamp = [P.c0, P.c1, P.c2, P.c3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 82, rx = 55.0, ry = 25.0, botY = 136;
  const crx = rx * 0.85, cry = ry * 0.83;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Two curved hammered silver loop side handles
  for (const side of [-1, 1]) {
    for (let a = -72; a <= 72; a += 2.5) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (55.5 + Math.cos(ang) * 10.2);
      const hy = 93 + Math.sin(ang) * 11.4;
      setB(hx, hy - 1, a < 0 ? P.m3 : P.m1);
      setB(hx, hy,     a < 0 ? P.m2 : P.m0);
      setB(hx, hy + 1, P.m1);
      setB(hx, hy + 2, P.m0);
    }
  }

  // 2. Round gleaming hammered silver karahi pot body
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(23.0, rx * (0.40 + 0.60 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 8.8 + 8.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const ham = Math.sin(x * 0.36 + y * 0.40) * Math.cos(x * 0.28 - y * 0.32);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let sv = 0.60 - u * 0.38 - v * 0.16 + ham * 0.14;
      if (u > -0.68 && u < -0.50 && v > 0.15 && v < 0.72) sv = 0.98;
      if (v > 0.84) sv = 0.08;
      setB(x, y, silverRamp[clamp(Math.floor(sv * 4.2 + d), 0, 4)]);
    }
  }

  // 3. Silver pot rim collar oval
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.80) {
        setB(x, y, (nx < -0.15 || ny < -0.2) ? P.m4 : (ny > 0.2 && nx > 0.3 ? P.m1 : P.m3));
      }
    }
  }

  // 4. Rich velvety deep-orange butter chicken curry pool
  for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
    for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
      const nx = (x - cx) / crx, ny = (y - rimY) / cry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.26;
      let cv = 0.62 - ny * 0.22 - nx * 0.18;
      if (dd > 0.86) cv = 0.08;
      setB(x, y, curryRamp[clamp(Math.floor(cv * 3.2 + d), 0, 3)]);
    }
  }

  // 5. Tender roasted chicken chunks peeking above curry
  for (const [kx, ky] of [[cx - 24, rimY - 4], [cx + 22, rimY + 4], [cx - 9, rimY + 11], [cx + 26, rimY - 7]]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / 49 + (dy * dy) / 25 <= 1.0) {
          setB(kx + dx, ky + dy, dy > 1 ? P.k0 : P.k1);
        }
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
    { bx: 62, by: 56, h: 35, off: 0.2, amp: 4.2 },
    { bx: 97, by: 54, h: 33, off: 3.1, amp: 3.8 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const rot = Math.sin(phase) * 0.16;

    // 6. Iconic white fresh cream swirl gently wobbling in center
    for (let s = 0; s <= 240; s++) {
      const u = s / 240;
      const ang = u * Math.PI * 3.8 + rot;
      const rad = u * 0.72;
      const sx = cx + Math.cos(ang) * rad * crx;
      const sy = rimY + Math.sin(ang) * rad * cry;
      plot(sx, sy + 2, P.w0);
      plot(sx, sy + 1, P.w1);
      plot(sx, sy,     P.w1);
      if (u < 0.65) { plot(sx + 1, sy, P.w1); plot(sx + 1, sy + 1, P.w0); }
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
return butter_chicken_curry_hi;
},
function(){
const kimchi_dish_hi = (() => {
  // 白菜キムチ　12fps・48コマ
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
    outD: hex("#260b0f"), outM: hex("#4a1516"), outL: hex("#752420"),
    k0: hex("#52080a"), k1: hex("#8c120e"), k2: hex("#c42214"),
    k3: hex("#eb4422"), k4: hex("#ffbd78"), k5: hex("#fff3db"),
    r0: hex("#de9f84"), r1: hex("#f7d6c3"),
    g0: hex("#1b571d"), g1: hex("#3d992e"), g2: hex("#80d450")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  function addFold(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 6; dy <= Math.ceil(ry) + 6; dy++) {
      for (let dx = -Math.ceil(rx) - 6; dx <= Math.ceil(rx) + 6; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ruff = 0.16 * Math.sin(Math.atan2(ly, lx) * 5.0 + 0.5);
        const dd = Math.pow(Math.abs(lx), 2.3) + Math.pow(Math.abs(ly), 2.0);
        if (dd > 1.0 + ruff) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const i = py * size + px;
        occ[i] = 1;
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.24;
        if (Math.abs(ly + 0.05) < 0.36 && lx > -0.78 && lx < 0.35) {
          baseBuf[i] = Math.abs(ly + 0.05) < 0.20 ? P.r1 : P.r0;
          sheenMask[i] = 0;
        } else {
          let col = P.k2;
          if (dd > 0.86 || ly > 0.58) col = P.k0;
          else if (ly > 0.18 || lx > 0.48) col = dith > 0.08 ? P.k2 : P.k1;
          else if (ly < -0.15 && lx < 0.25) col = P.k3;
          baseBuf[i] = col;
          sheenMask[i] = (ly < 0.16 && col !== P.k0) ? (ly < -0.12 ? 2 : 1) : 0;
        }
      }
    }
  }

  addFold(52, 102, 33.0, 18.8, -0.30);
  addFold(107, 102, 33.0, 18.8, 0.28);
  addFold(82, 70, 36.5, 19.4, -0.10);
  addFold(64, 86, 31.5, 17.4, 0.22);
  addFold(98, 89, 30.8, 16.9, -0.22);
  addFold(80, 109, 36.0, 17.4, 0.05);
  addFold(80, 54, 27.8, 14.2, 0.14);

  // Fresh green Chinese chive cut ribbons (nira)
  for (const [x0, y0, x1, y1] of [
    [41, 86, 73, 70], [77, 105, 116, 89], [57, 61, 96, 52], [59, 111, 93, 100]
  ]) {
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -2.8);
      for (let k = -2; k <= 3; k++) {
        const idx = (py + k) * size + px;
        occ[idx] = 1;
        baseBuf[idx] = k > 1 ? P.g0 : k < 0 ? P.g2 : P.g1;
        sheenMask[idx] = 0;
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
    const sheenX = 24 + (t / N) * 112;

    // Glossy wet chili-marinade sheen sweeping across kimchi pile
    for (let y = 36; y <= 130; y++) {
      const row = y * size;
      for (let x = 16; x <= 144; x++) {
        const i = row + x;
        const sm = sheenMask[i];
        if (!sm) continue;
        const d = Math.abs(x - sheenX);
        if (d < 2.2 && sm === 2) data[i] = P.k5;
        else if (d < 5.0) data[i] = P.k4;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kimchi_dish_hi;
},
function(){
const kebab_sandwich_hi = (() => {
  // ケバブサンド　12fps・48コマ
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
    outD: hex("#261310"), outM: hex("#4d281e"), outL: hex("#7c4a32"),
    p0: hex("#6e3914"), p1: hex("#a3632e"), p2: hex("#d19554"), p3: hex("#ebc27e"), p4: hex("#ffe3ad"),
    m0: hex("#4a1e10"), m1: hex("#7c361a"), m2: hex("#ad5528"),
    c0: hex("#68a12e"), c1: hex("#ade05e"),
    t0: hex("#991414"), t1: hex("#e33026"), t2: hex("#ff8878"),
    w0: hex("#9da4bd"), w1: hex("#e8e8ed"), w2: hex("#ffffff"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 80;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Rear pita pocket arch
  for (let y = 44; y <= 111; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / 56.5, ny = (y - 80) / 32.2;
      if (nx * nx + ny * ny > 1.0 || ny > 0.3) continue;
      setB(x, y, nx > 0.45 ? P.p1 : P.p2);
    }
  }
  // 2. Shredded crisp cabbage
  for (let y = 49; y <= 89; y++) {
    for (let x = 28; x <= 132; x++) {
      const nx = (x - cx) / 50.5, ny = (y - 73) / 23.2;
      const ruff = 0.14 * Math.sin(x * 0.40 + y * 0.22);
      if (nx * nx + ny * ny > 1.0 + ruff) continue;
      setB(x, y, Math.sin(x * 0.54 + y * 0.42) > 0.05 ? P.c1 : P.c0);
    }
  }
  // 3. Vivid red tomato slices
  for (const tx of [53, 106]) {
    for (let dy = -13; dy <= 11; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        if ((dx * dx) / 225 + (dy * dy) / 140 <= 1.0) {
          setB(tx + dx, 64 + dy, (dy > 4 || dx > 8) ? P.t0 : (dx < -2 && dy < -2) ? P.t2 : P.t1);
        }
      }
    }
  }
  // 4. Shaved seared kebab meat strips
  for (const [x0, y0, x1, y1] of [
    [49, 69, 77, 56], [66, 60, 97, 71], [44, 80, 80, 73],
    [75, 76, 115, 67], [58, 56, 86, 62], [84, 80, 113, 80]
  ]) {
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -3.0;
      setB(px, py + 4, P.m0); setB(px, py + 3, P.m0);
      setB(px, py + 2, P.m1); setB(px, py + 1, P.m2);
      setB(px, py,     P.m2); setB(px, py - 1, P.m1);
    }
  }
  // 5. Front toasted pita bread pocket with organic smooth-noise char spots
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 76; y <= 140; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / 58.2, ny = (y - 80.0) / 58.2;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const lip = 81.2 + 7.2 * (1.0 - nx * nx);
      if (y < lip) continue;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      const toast = sNoise(x * 0.095 + 1.3, y * 0.11 - 0.7) * 0.7 + sNoise(x * 0.22, y * 0.22) * 0.3;
      let col = P.p2;
      if (y > 120 || dd > 0.88 || nx > 0.58) col = dith > 0.08 ? P.p2 : P.p1;
      else if (nx < -0.25 && y < 110) col = P.p3;
      if (y < lip + 4.0) col = nx < 0.2 ? P.p4 : P.p3;
      else if (toast > 0.75) col = P.p0;
      else if (toast > 0.62 && col !== P.p0) col = dith > 0 ? P.p1 : col;
      setB(x, y, col);
    }
  }
  for (let x = 24; x <= 136; x++) {
    const u = (x - cx) / 58.2;
    const ly = Math.round(81.2 + 7.2 * (1.0 - u * u));
    setB(x, ly, P.p0);
    setB(x, ly + 1, P.p0);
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
    { bx: 62, by: 46, h: 31, off: 0.3, amp: 4.0 },
    { bx: 97, by: 48, h: 29, off: 3.0, amp: 3.6 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenU = -0.6 + (t / N) * 1.2;

    // Creamy glossy white yogurt-garlic drizzle waving across kebab filling
    for (let x = 44; x <= 116; x++) {
      const u = (x - cx) / 36.0;
      const sy = Math.round(69 + Math.sin(u * 9.5) * 8.2);
      const isG = Math.abs(u - sheenU) < 0.28;
      plot(x, sy - 2, isG ? P.w2 : P.w1);
      plot(x, sy - 1, isG ? P.w2 : P.w1);
      plot(x, sy,     P.w1);
      plot(x, sy + 1, P.w0);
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
return kebab_sandwich_hi;
}
]);
