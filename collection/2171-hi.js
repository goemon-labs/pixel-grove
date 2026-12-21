window.pixelBatch("2171-hi",[
function(){
const beluga_hi = (() => {
  // シロイルカ　12fps・48コマ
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
    outD: hex("#1a2236"), outM: hex("#2d3d5c"), outL: hex("#4d6285"),
    w0: hex("#6383a8"), w1: hex("#86a6ca"), w2: hex("#acc6df"),
    w3: hex("#cce0f0"), w4: hex("#e4f0fa"), w5: hex("#f5fbff"), w6: hex("#ffffff"),
    crease: hex("#8ea0b8"), cheek: hex("#f2c2cc"), eye: hex("#141926")
  };
  const ramp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shadeWhite(val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
    return ramp[clamp(Math.floor(val * 6 + d), 0, 6)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, shadeFn) {
    const rm = Math.max(r0, r1);
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - rm - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + rm + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - rm - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + rm + 1));
    const vx = x1 - x0, vy = y1 - y0, vl2 = Math.max(0.001, vx * vx + vy * vy);
    for (let py = minY; py <= maxY; py++) {
      const row = py * size;
      for (let px = minX; px <= maxX; px++) {
        const u = clamp(((px - x0) * vx + (py - y0) * vy) / vl2, 0, 1);
        const r = r0 + (r1 - r0) * u;
        const dx = px - (x0 + u * vx), dy = py - (y0 + u * vy);
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        occ[row + px] = 1;
        grid[row + px] = shadeWhite(shadeFn(u, dx / r, dy / r, Math.sqrt(d2) / r), px, py);
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tailBeat = Math.sin(phase) * 16.5;
    const midWave = Math.sin(phase - 0.7) * 5.5;
    const smile = 0.5 + 0.5 * Math.sin(phase - 0.3);
    const bodyBob = Math.sin(phase + 0.4) * 2.5;
    const blinking = t >= 34 && t <= 37;

    // 1. Far pectoral flipper behind chest
    capsule(94, 91 + bodyBob, 83, 108 + bodyBob + Math.sin(phase) * 3.0, 9.5, 4.8, (u, nx, ny) => ny > 0.3 ? 0.14 : 0.30);

    // 2. Wide flat horizontal tail fluke swinging up & down
    const tx = 31, ty = 89 + tailBeat + bodyBob;
    const tilt = Math.cos(phase) * 0.25;
    capsule(tx, ty, tx - 14 + tilt * 8, ty - 17 + tailBeat * 0.15, 8.8, 3.8, (u, nx, ny) => clamp(0.72 - ny * 0.36 - u * 0.10, 0.1, 1.0));
    capsule(tx, ty, tx - 12 - tilt * 6, ty + 16 + tailBeat * 0.15, 8.8, 3.8, (u, nx, ny) => clamp(0.45 - ny * 0.35 - u * 0.12, 0.05, 0.85));
    capsule(tx + 2, ty, tx - 9, ty + tailBeat * 0.08, 7.2, 3.4, (u, nx, ny) => clamp(0.62 - ny * 0.34, 0.15, 0.92));

    // 3. Smooth dorsal-less arching white beluga body spine
    const pts = [
      [31, 89 + tailBeat + bodyBob, 5.6],
      [47, 86 + tailBeat * 0.55 + midWave * 0.4 + bodyBob, 10.2],
      [65, 80 + midWave * 0.8 + bodyBob, 17.5],
      [85, 73 + bodyBob, 24.0],
      [105, 71 + bodyBob, 25.8]
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny) => {
        let v = 0.62 - ny * 0.42 - nx * 0.08;
        if (ny < -0.52) v += 0.18;
        return clamp(v, 0.04, 1.0);
      });
    }

    // 4. Prominent rounded bulging forehead ("melon") facing right
    const hx = 117, hy = 70 + bodyBob;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const nx = dx / 23.5, ny = dy / 22.8;
        if (nx * nx + ny * ny > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.54 - ny * 0.38 - nx * 0.12 + nz * 0.18;
        if (nx > -0.25 && nx < 0.58 && ny > -0.78 && ny < -0.18) v = 0.98;
        put(hx + dx, hy + dy, shadeWhite(v, hx + dx, hy + dy));
      }
    }

    // 5. Short cute stubby rostrum beak projecting right
    capsule(124, 79 + bodyBob, 140, 81 + bodyBob, 11.8, 6.8, (u, nx, ny) => clamp(0.62 - ny * 0.44, 0.06, 0.98));

    // Subtle flexible neck crease behind head
    for (let k = -9; k <= 12; k++) {
      put(102 + Math.sin(k * 0.18) * 2.5, 82 + k + bodyBob, P.crease);
    }

    // 6. Front paddle-shaped pectoral flipper
    const fSwing = Math.sin(phase + 0.9) * 4.5;
    capsule(98, 88 + bodyBob, 81 + fSwing * 0.5, 108 + bodyBob + fSwing * 0.4, 10.6, 5.2, (u, nx, ny) => clamp(0.66 - ny * 0.46 - u * 0.08, 0.06, 0.96));
    for (let k = 0; k < 7; k++) {
      put(94 - k * 0.8, 80 + k * 0.9 + bodyBob, P.w2);
    }

    // 7. Gentle smiling mouth line lifting slightly upward
    const mLift = smile * 3.0;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const mx = 142 - u * 15;
      const my = 80.5 + bodyBob - Math.pow(u, 1.5) * mLift;
      put(mx, my, u > 0.72 ? P.crease : P.outD);
      if (u < 0.75) put(mx, my + 1, P.outM);
    }

    // Rosy cheek blush
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx / 16 + dy * dy / 4 <= 1.0) put(121 + dx, 80 + dy + bodyBob, P.cheek);
      }
    }

    // Expressive small eye with crisp catchlight (blinks!)
    const ex = 123, ey = Math.round(71 + bodyBob);
    if (blinking) {
      for (let dx = -3; dx <= 3; dx++) put(ex + dx, ey + 1, P.outD);
      put(ex, ey - 1, P.crease);
    } else {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) put(ex + dx, ey + dy, P.eye);
        }
      }
      put(ex - 1, ey - 1, P.w6);
      put(ex, ey - 1, P.w6);
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 92 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beluga_hi;
},
function(){
const aardvark_hi = (() => {
  // ツチブタ　12fps・48コマ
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
    outD: hex("#1f1515"), outM: hex("#382624"), outL: hex("#573c36"),
    b0: hex("#382824"), b1: hex("#543d35"), b2: hex("#73564b"),
    b3: hex("#947464"), b4: hex("#b39380"), b5: hex("#ccb09c"), b6: hex("#e3cbb8"),
    p0: hex("#8c4f49"), p1: hex("#ba736b"), p2: hex("#d99a91"), p3: hex("#f2c2b8"),
    claw0: hex("#9c8f7a"), claw1: hex("#ded4c2"),
    eye: hex("#181214"), white: hex("#ffffff")
  };
  const bodyRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const pinkRamp = [P.p0, P.p1, P.p2, P.p3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    const f = (hash2(x, y) - 0.5) * 0.08;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d + f), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1);
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - rm - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + rm + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - rm - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + rm + 1));
    const vx = x1 - x0, vy = y1 - y0, vl2 = Math.max(0.001, vx * vx + vy * vy);
    for (let py = minY; py <= maxY; py++) {
      const row = py * size;
      for (let px = minX; px <= maxX; px++) {
        const u = clamp(((px - x0) * vx + (py - y0) * vy) / vl2, 0, 1);
        const r = r0 + (r1 - r0) * u;
        const dx = px - (x0 + u * vx), dy = py - (y0 + u * vy);
        if (dx * dx + dy * dy > r * r) continue;
        occ[row + px] = 1;
        grid[row + px] = fn(u, dx / r, dy / r, px, py);
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function drawClaws(bx, by) {
    capsule(bx, by, bx + 5, by + 1, 2.0, 0.9, (u, nx, ny) => ny < 0 ? P.claw1 : P.claw0);
    capsule(bx + 2, by + 2, bx + 7, by + 3, 2.0, 0.8, (u, nx, ny) => ny < 0 ? P.claw1 : P.claw0);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const br = Math.sin(phase) * 1.9;
    const sniff = pulse(t, 6, 16, 26, 38);
    const twitch = pulse(t, 18, 22, 24, 29);
    const wag = Math.sin(phase) * 3.2;

    // 1. Far legs
    capsule(60, 93, 56, 122, 7.2, 4.6, (u, nx, ny, x, y) => shade(bodyRamp, 0.22 - u * 0.14 - ny * 0.12, x, y));
    capsule(93, 91, 98, 122, 6.4, 4.5, (u, nx, ny, x, y) => shade(bodyRamp, 0.22 - u * 0.14 - ny * 0.12, x, y));
    drawClaws(57, 123); drawClaws(99, 123);

    // 2. Far long tubular ear separated cleanly behind head
    capsule(105, 63, 101, 27, 7.0, 3.0, (u, nx, ny, x, y) =>
      nx > -0.1 && u > 0.2 && u < 0.86 ? shade(pinkRamp, 0.24 + u * 0.18, x, y) : shade(bodyRamp, 0.22 - nx * 0.14, x, y));

    // 3. Thick kangaroo-like tapering tail sloping down-left
    capsule(49, 87 + br * 0.3, 18, 118 + wag, 13.0, 3.4, (u, nx, ny, x, y) => shade(bodyRamp, 0.50 - ny * 0.38 - u * 0.16, x, y));

    // 4. Arched rounded gray-brown torso
    const backPts = [
      [51, 87 + br * 0.4, 17.4],
      [67, 76 + br * 0.7, 24.8],
      [84, 78 + br * 0.7, 22.8],
      [98, 82 + br * 0.4, 17.2]
    ];
    for (let s = 0; s < backPts.length - 1; s++) {
      const a = backPts[s], b = backPts[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny, x, y) => shade(bodyRamp, 0.58 - ny * 0.46 - nx * 0.10, x, y));
    }

    // 5. Near muscular hind & front legs + digging claws
    capsule(53, 91 + br * 0.3, 48, 109, 9.8, 6.8, (u, nx, ny, x, y) => shade(bodyRamp, 0.52 - nx * 0.34, x, y));
    capsule(48, 109, 48, 124, 6.4, 4.9, (u, nx, ny, x, y) => shade(bodyRamp, 0.48 - nx * 0.32, x, y));
    capsule(87, 91 + br * 0.3, 89, 124, 7.6, 4.9, (u, nx, ny, x, y) => shade(bodyRamp, 0.50 - nx * 0.32, x, y));
    drawClaws(49, 124); drawClaws(90, 124);

    // 6. Head tilting slightly downward while sniffing
    const hx = 108, hy = 74 + br * 0.3 + sniff * 2.8;
    capsule(93, 80 + br * 0.3, hx, hy, 14.2, 11.6, (u, nx, ny, x, y) => shade(bodyRamp, 0.56 - ny * 0.42, x, y));

    // Long tubular cylindrical snout dipping downward
    const sAng = 0.22 + sniff * 0.36;
    const tx = hx + Math.cos(sAng) * 32.5;
    const ty = hy + Math.sin(sAng) * 32.5;
    capsule(hx, hy + 1, tx, ty, 10.0, 6.2, (u, nx, ny, x, y) => {
      if (u > 0.78) return shade(pinkRamp, 0.65 - ny * 0.35, x, y);
      return shade(bodyRamp, 0.56 - ny * 0.42 + u * 0.08, x, y);
    });
    // Pink pig-like nostril disc tip
    put(tx + 3, ty, P.p0); put(tx + 2, ty - 2, P.p3); put(tx + 1, ty + 1, P.outD);

    // Large long front ear perking straighter during twitch
    const eAng = -2.02 + twitch * 0.48;
    const exTip = hx - 5.5 + Math.cos(eAng) * 36.0;
    const eyTip = hy - 7.8 + Math.sin(eAng) * 36.0;
    capsule(hx - 5.5, hy - 7.8, exTip, eyTip, 8.6, 4.0, (u, nx, ny, x, y) => {
      if (nx > -0.1 && u > 0.16 && u < 0.86) return shade(pinkRamp, 0.42 + u * 0.42, x, y);
      return shade(bodyRamp, 0.50 - nx * 0.32, x, y);
    });

    // Small expressive dark eye with crisp catchlight
    const eyeX = Math.round(hx + 3.5), eyeY = Math.round(hy - 3.5 + sniff * 0.9);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(eyeX + dx, eyeY + dy, P.eye);
      }
    }
    put(eyeX - 1, eyeY - 1, P.white);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aardvark_hi;
},
function(){
const palmcivet_hi = (() => {
  // ハクビシン　12fps・48コマ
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
    outD: hex("#17121a"), outM: hex("#2b2330"), outL: hex("#493e4f"),
    f0: hex("#3b302a"), f1: hex("#57493e"), f2: hex("#786655"),
    f3: hex("#99846f"), f4: hex("#b8a38b"), f5: hex("#d4c2a8"), f6: hex("#e8dbc6"),
    d0: hex("#1d1822"), d1: hex("#2f2736"), d2: hex("#483e52"), d3: hex("#6c6178"),
    w0: hex("#c7cedb"), w1: hex("#eaedf5"), w2: hex("#fffef8"),
    nose: hex("#bf7078"), eye: hex("#121017")
  };
  const furRamp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5, P.f6];
  const darkRamp = [P.d0, P.d1, P.d2, P.d3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    const g = (hash2(x, y) - 0.5) * 0.08;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d + g), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const rm = Math.max(r0, r1);
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - rm - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + rm + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - rm - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + rm + 1));
    const vx = x1 - x0, vy = y1 - y0, vl2 = Math.max(0.001, vx * vx + vy * vy);
    for (let py = minY; py <= maxY; py++) {
      const row = py * size;
      for (let px = minX; px <= maxX; px++) {
        const u = clamp(((px - x0) * vx + (py - y0) * vy) / vl2, 0, 1);
        const r = r0 + (r1 - r0) * u;
        const dx = px - (x0 + u * vx), dy = py - (y0 + u * vy);
        if (dx * dx + dy * dy > r * r) continue;
        occ[row + px] = 1;
        grid[row + px] = fn(u, dx / r, dy / r, px, py);
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const headBob = Math.sin(phase) * 1.9;
    const blink = t >= 30 && t <= 33;

    // 1. Long sleek swishing charcoal-black tail curving gracefully up-left
    let prevX = 58, prevY = 87;
    for (let i = 1; i <= 32; i++) {
      const u = i / 32;
      const tx = 58 - u * 41 + Math.sin(u * Math.PI * 1.5 - phase) * (5.5 * u);
      const ty = 87 - u * 39 + Math.cos(u * Math.PI * 1.6 - phase) * (7.5 * u);
      const r = 8.0 * (1 - u * 0.56) + 1.2;
      capsule(prevX, prevY, tx, ty, r, r, (s, nx, ny, x, y) => shade(darkRamp, 0.50 - ny * 0.45 - u * 0.14, x, y));
      prevX = tx; prevY = ty;
    }

    // 2. Far-side slim agile legs
    capsule(67, 93, 64, 122, 5.0, 3.4, (u, nx, ny, x, y) => u > 0.4 ? shade(darkRamp, 0.25, x, y) : shade(furRamp, 0.25, x, y));
    capsule(102, 93, 104, 122, 5.0, 3.4, (u, nx, ny, x, y) => u > 0.4 ? shade(darkRamp, 0.25, x, y) : shade(furRamp, 0.25, x, y));

    // 3. Sleek elongated gray-brown torso
    const spine = [[58, 89, 11.6], [73, 84, 13.8], [89, 85, 13.4], [104, 83, 12.6]];
    for (let s = 0; s < spine.length - 1; s++) {
      const a = spine[s], b = spine[s + 1];
      capsule(a[0], a[1], b[0], b[1], a[2], b[2], (u, nx, ny, x, y) => shade(furRamp, 0.56 - ny * 0.46, x, y));
    }

    // 4. Near-side slender legs tapering into dark paws
    capsule(61, 92, 59, 123, 5.8, 3.6, (u, nx, ny, x, y) =>
      u > 0.58 ? shade(darkRamp, 0.42 - nx * 0.3, x, y) : shade(furRamp, 0.52 - nx * 0.32, x, y));
    capsule(97, 92, 98, 123, 5.6, 3.6, (u, nx, ny, x, y) =>
      u > 0.58 ? shade(darkRamp, 0.42 - nx * 0.3, x, y) : shade(furRamp, 0.52 - nx * 0.32, x, y));
    capsule(58, 124, 63, 124, 3.2, 2.5, () => P.d1);
    capsule(97, 124, 103, 124, 3.2, 2.5, () => P.d1);

    // 5. Neck & rounded masked head facing right
    const hx = 119, hy = 70 + headBob;
    capsule(103, 81, hx - 4, hy + 3, 10.6, 9.0, (u, nx, ny, x, y) => shade(furRamp, 0.52 - ny * 0.38, x, y));

    // Rounded cute dark ears with crisp white rims
    capsule(hx - 9, hy - 10, hx - 11.5, hy - 18.5, 5.8, 3.4, (u, nx, ny, x, y) => nx > 0.25 ? P.w1 : shade(darkRamp, 0.42 - nx * 0.2, x, y));
    capsule(hx + 1, hy - 10.5, hx + 2.6, hy - 18.0, 4.9, 2.9, (u, nx, ny, x, y) => nx > 0.25 ? P.w1 : shade(darkRamp, 0.48 - nx * 0.2, x, y));

    // Dark charcoal head mask + pale lower cheek patch
    for (let dy = -15; dy <= 14; dy++) {
      for (let dx = -16; dx <= 18; dx++) {
        const nx = dx / 16.0, ny = dy / 13.0;
        if (nx * nx + ny * ny > 1.0) continue;
        let col = shade(darkRamp, 0.46 - ny * 0.38 - nx * 0.14, hx + dx, hy + dy);
        if (dx >= -7 && dx <= 3 && dy >= 4 && dy <= 9.5) col = dy > 7 ? P.w0 : P.w2;
        put(hx + dx, hy + dy, col);
      }
    }

    // Tapered dark muzzle extending right
    capsule(hx + 9, hy + 2, hx + 22.5, hy + 5, 7.4, 4.0, (u, nx, ny, x, y) => shade(darkRamp, 0.40 - ny * 0.35, x, y));

    // Unmistakable bright white central forehead-to-nose stripe ("hakubishin")
    capsule(hx - 4, hy - 11, hx + 18, hy + 2.5, 2.8, 2.0, (u, nx, ny) => ny < 0.2 ? P.w2 : P.w1);

    // Cute tiny pink-brown nose tip
    put(hx + 22, hy + 4.5, P.nose);
    put(hx + 23, hy + 4.5, P.nose);
    put(hx + 22, hy + 5.5, P.nose);

    // Expressive eye inside black mask (blinks cleanly!)
    const ex = Math.round(hx + 5.5), ey = Math.round(hy + 2.0);
    if (blink) {
      for (let dx = -2; dx <= 2; dx++) put(ex + dx, ey + 1, P.outD);
    } else {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) put(ex + dx, ey + dy, P.eye);
        }
      }
      put(ex - 1, ey - 1, P.w2);
      put(ex, ey - 1, P.w2);
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return palmcivet_hi;
},
function(){
const magpie_hi = (() => {
  // カササギ　12fps・48コマ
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
    outD: hex("#121521"), outM: hex("#1d2438"), outL: hex("#32405e"),
    k0: hex("#151b2c"), k1: hex("#232d48"), k2: hex("#384a70"), k3: hex("#5772a3"),
    w0: hex("#a8b8d0"), w1: hex("#ccd7e6"), w2: hex("#e8eff7"), w3: hex("#fffef8"),
    t0: hex("#113945"), t1: hex("#185e66"), t2: hex("#228b87"),
    t3: hex("#37b8a8"), t4: hex("#6ee0cb"), t5: hex("#b2f7e8"),
    leg: hex("#3a3d4d"), white: hex("#ffffff")
  };
  const blkRamp = [P.k0, P.k1, P.k2, P.k3];
  const whtRamp = [P.w0, P.w1, P.w2, P.w3];
  const tealRamp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(cy + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx);
          if (px < 4 || px >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          grid[idx] = fn(u, dx / r, dy / r, px, py);
        }
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tailAng = -0.34 + Math.sin(phase) * 0.22;
    const headTilt = pulse(t, 12, 20, 28, 36);
    const bob = Math.sin(phase) * 1.6;

    // 1. Long dramatic stepped iridescent blue-green tail bobbing smoothly
    const px0 = 74, py0 = 93 + bob;
    const feathers = [
      { len: 64, off: -0.05, r0: 6.2, r1: 3.4 },
      { len: 51, off:  0.07, r0: 5.8, r1: 3.0 },
      { len: 38, off:  0.19, r0: 5.2, r1: 2.6 }
    ];
    for (let f = feathers.length - 1; f >= 0; f--) {
      const fe = feathers[f];
      const ang = Math.PI + tailAng + fe.off;
      const tx = px0 + Math.cos(ang) * fe.len;
      const ty = py0 + Math.sin(ang) * fe.len;
      capsule(px0, py0, tx, ty, fe.r0, fe.r1, (u, nx, ny, x, y) => {
        if (u > 0.84) return shade(blkRamp, 0.25, x, y);
        return shade(tealRamp, 0.50 - ny * 0.36 + u * 0.22, x, y);
      });
    }

    // 2. Slender dark legs & separated splayed toes (no branch!)
    capsule(93, 106, 91, 134, 2.0, 1.6, () => P.k1);
    capsule(104, 106, 104, 134, 2.0, 1.6, () => P.leg);
    capsule(91, 134, 85, 136, 1.5, 1.0, () => P.k1);
    capsule(91, 134, 97, 136, 1.5, 1.0, () => P.k1);
    capsule(104, 134, 98, 136, 1.5, 1.0, () => P.k1);
    capsule(104, 134, 110, 136, 1.5, 1.0, () => P.k1);

    // 3. Plump oval body: glossy blue-black breast/vent & crisp bright white belly
    const bx = 94, by = 87 + bob;
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const nx = dx / 24.8, ny = dy / 21.8;
        if (nx * nx + ny * ny > 1.0) continue;
        const blackChest = ny < -0.20 || (nx > 0.42 && ny < 0.08);
        const blackRump = (nx < -0.58 && ny > 0) || (ny > 0.65 && nx < 0.1);
        const px = Math.round(bx + dx), py = Math.round(by + dy);
        if (blackChest || blackRump) {
          put(px, py, shade(blkRamp, 0.34 - ny * 0.36, px, py));
        } else {
          put(px, py, shade(whtRamp, 0.66 + nx * 0.24 - ny * 0.32, px, py));
        }
      }
    }

    // 4. Crisp bright white shoulder scapular sweeping back into iridescent teal wing
    capsule(98, 76 + bob, 72, 87 + bob, 9.8, 6.2, (u, nx, ny, x, y) => {
      if (u < 0.36) return shade(whtRamp, 0.78 - ny * 0.35, x, y);
      if (u > 0.80) return shade(blkRamp, 0.25, x, y);
      return shade(tealRamp, 0.56 - ny * 0.38 - (u - 0.5) * 0.25, x, y);
    });
    for (let k = 0; k < 18; k++) {
      put(88 - k, 82 + k * 0.45 + bob, P.t0);
    }

    // 5. Glossy blue-black head & sharp pointed bill tilting inquisitively
    const hx = 111 + headTilt * 2.4;
    const hy = 61 - headTilt * 3.1 + bob;
    capsule(105, 72 + bob, hx - 2, hy + 4, 12.0, 10.8, (u, nx, ny, x, y) => shade(blkRamp, 0.28 - nx * 0.3, x, y));
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if ((dx / 14.5) ** 2 + (dy / 13.4) ** 2 > 1.0) continue;
        const px = Math.round(hx + dx), py = Math.round(hy + dy);
        put(px, py, shade(blkRamp, 0.32 - dy * 0.032 - dx * 0.015, px, py));
      }
    }
    capsule(hx + 11.5, hy + 1, hx + 27, hy + 3 - headTilt * 2.6, 5.2, 1.5, (u, nx, ny, x, y) => shade(blkRamp, 0.45 - ny * 0.45, x, y));

    // Alert glossy eye with crisp catchlight
    const ex = Math.round(hx + 4.5), ey = Math.round(hy - 2.2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) put(ex + dx, ey + dy, P.outD);
      }
    }
    put(ex - 1, ey - 1, P.white);
    put(ex, ey - 1, P.white);
    put(ex - 3, ey + 2, P.k3);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magpie_hi;
},
function(){
const canary_hi = (() => {
  // カナリア　12fps・48コマ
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
    outD: hex("#261913"), outM: hex("#4d321a"), outL: hex("#76521e"),
    y0: hex("#9e6714"), y1: hex("#c48b18"), y2: hex("#e3af20"),
    y3: hex("#f5cb32"), y4: hex("#ffdf54"), y5: hex("#ffef8c"), y6: hex("#fffad1"),
    w0: hex("#a67a1c"), w1: hex("#cca42a"), w2: hex("#ebd04d"),
    b0: hex("#a66649"), b1: hex("#d6916a"), b2: hex("#f5c29c"),
    mouth: hex("#8f3234"), eye: hex("#1a1414"), white: hex("#ffffff")
  };
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6];
  const wRamp = [P.w0, P.w1, P.w2];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(cy + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx);
          if (px < 4 || px >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          grid[idx] = fn(u, dx / r, dy / r, px, py);
        }
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const breath = Math.sin(phase) * 1.5;
    const chirp = Math.max(pulse(t, 6, 10, 12, 17), pulse(t, 22, 26, 29, 35));
    const puff = chirp * 5.6 + Math.max(0, breath) * 0.45;
    const headLift = chirp * 3.2 + breath * 0.35;
    const tailDip = chirp * 5.2 + breath * 1.6;

    // 1. Delicate perched legs & splayed toes (no perch!)
    capsule(80, 114, 77, 137, 2.2, 1.8, () => P.b0);
    capsule(92, 114, 92, 137, 2.2, 1.8, () => P.b1);
    capsule(77, 137, 70, 139, 1.7, 1.0, () => P.b0);
    capsule(77, 137, 84, 139, 1.7, 1.0, () => P.b1);
    capsule(92, 137, 85, 139, 1.7, 1.0, () => P.b0);
    capsule(92, 137, 99, 139, 1.7, 1.0, () => P.b1);

    // 2. Slender canary tail angled down-left
    capsule(63, 98, 20, 125 + tailDip, 8.8, 3.2, (u, nx, ny, x, y) => shade(yRamp, 0.56 - ny * 0.35 - u * 0.25, x, y));

    // 3. Plump yellow chest & body puffing when singing
    const bx = 83 + puff * 0.45, by = 86;
    const rx = 29.8 + puff * 0.72, ry = 30.2 + puff * 0.22;
    for (let dy = -35; dy <= 35; dy++) {
      for (let dx = -35; dx <= 35; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        const px = Math.round(bx + dx), py = Math.round(by + dy);
        let v = 0.58 + nx * 0.20 - ny * 0.26;
        const bellyGlow = Math.max(0, 1 - Math.hypot((nx - 0.36) * 1.3, ny * 1.1));
        v += bellyGlow * 0.24;
        if (nx < -0.58 || ny > 0.62) v -= 0.22;
        put(px, py, shade(yRamp, v, px, py));
      }
    }

    // 4. Neat folded olive-gold wing with layered feather creases
    capsule(84, 82, 52, 100, 12.0, 4.6, (u, nx, ny, x, y) => {
      const feather = Math.sin(u * 14.0) * 0.12;
      return shade(wRamp, 0.56 - ny * 0.42 - u * 0.18 + feather, x, y);
    });
    for (let k = 0; k < 4; k++) {
      capsule(76 - k * 6, 87 + k * 2.6, 68 - k * 6, 91 + k * 2.6, 0.8, 0.6, () => P.y0);
    }

    // 5. Rounded cheerful yellow head
    const hx = 102, hy = 54 - headLift;
    capsule(94, 67, hx - 2, hy + 4, 14.5, 13.5, (u, nx, ny, x, y) => shade(yRamp, 0.66 + nx * 0.22, x, y));
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        if ((dx / 20.0) ** 2 + (dy / 19.2) ** 2 > 1.0) continue;
        const px = Math.round(hx + dx), py = Math.round(hy + dy);
        let v = 0.66 - dy / 34.0 + dx / 48.0;
        if (dy < -6) v += 0.18;
        put(px, py, shade(yRamp, v, px, py));
      }
    }

    // 6. Petite conical beak opening cleanly twice to sing!
    const open = chirp > 0.30 ? (chirp > 0.72 ? 5.8 : 3.4) : 0;
    capsule(hx + 17, hy - 1.5, hx + 29, hy - 1.5 - open * 0.65, 3.6, 0.8, (u, nx, ny) => ny < -0.1 ? P.b2 : P.b1);
    if (open > 1.2) {
      capsule(hx + 18, hy + 1.2, hx + 25, hy + 1.0 + open * 0.12, 2.6, 1.0, () => P.mouth);
    }
    capsule(hx + 17, hy + 2.2, hx + 27, hy + 2.2 + open * 0.78, 2.8, 0.8, () => P.b0);

    // Bright glossy eye with crisp catchlight
    const ex = Math.round(hx + 7), ey = Math.round(hy - 4.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) put(ex + dx, ey + dy, P.eye);
      }
    }
    put(ex - 1, ey - 1, P.white);
    put(ex, ey - 1, P.white);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return canary_hi;
},
function(){
const arowana_hi = (() => {
  // アロワナ　12fps・48コマ
  const size = 164;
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
    outD: hex("#221418"), outM: hex("#42221a"), outL: hex("#66391c"),
    g0: hex("#6e3a10"), g1: hex("#995816"), g2: hex("#c4801e"),
    g3: hex("#e3a82c"), g4: hex("#f7cc4a"), g5: hex("#ffe782"), g6: hex("#fffad4"),
    belly: hex("#f0dfb4"),
    f0: hex("#661a14"), f1: hex("#96281c"), f2: hex("#c44224"),
    f3: hex("#e66932"), f4: hex("#ff9f56"), f5: hex("#ffd08c"),
    mouth: hex("#5e1a1e"), white: hex("#ffffff")
  };
  const goldRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6];
  const finRamp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(cy + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx);
          if (px < 4 || px >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          grid[idx] = fn(u, dx / r, dy / r, px, py);
        }
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jawOpen = pulse(t, 12, 20, 26, 36);
    const glide = Math.sin(phase) * 2.4;
    const sheenX = 36 + (t / N) * 86;

    // 1. Long flowing reddish-orange dorsal & anal fins undulating backward
    for (let x = 36; x <= 84; x++) {
      const u = (x - 36) / 48;
      const wave = Math.sin(phase * 2 - x * 0.13) * (3.6 * (1 - u * 0.45));
      const spineY = 82 + glide + Math.sin(phase - x * 0.065) * (2.8 * (1 - u));
      const dorsalH = (1 - u * 0.35) * 14.0;
      for (let k = 0; k <= dorsalH; k++) {
        const py = spineY - 15.0 * (0.65 + 0.35 * u) - k + wave * (k / Math.max(1, dorsalH));
        const ray = (x % 6) === 0;
        const fv = k > dorsalH - 3.0 ? 0.92 : ray ? 0.16 : 0.45 + (k / dorsalH) * 0.30;
        put(x, py, shade(finRamp, fv, x, Math.round(py)));
      }
      const analH = (1 - Math.abs(u - 0.35) * 0.55) * 15.5;
      for (let k = 0; k <= analH; k++) {
        const py = spineY + 15.5 * (0.65 + 0.35 * u) + k + wave * (k / Math.max(1, analH)) * 0.9;
        const ray = (x % 6) === 0;
        const fv = k > analH - 3.0 ? 0.92 : ray ? 0.16 : 0.42 + (k / analH) * 0.30;
        put(x, py, shade(finRamp, fv, x, Math.round(py)));
      }
    }

    // 2. Broad rounded reddish-gold fan tail
    const tailY = 82 + glide + Math.sin(phase - 36 * 0.065) * 2.8;
    for (let dx = -22; dx <= 4; dx++) {
      const u = (4 - dx) / 26;
      const wave = Math.sin(phase * 2 + u * 2.2) * (4.8 * u);
      const halfH = 8.5 + u * 13.8;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        if (Math.hypot(dx / 22.8, dy / (halfH + 1.5)) > 1.0) continue;
        const ray = Math.sin(dy * 0.72) > 0.65;
        const col = u < 0.25 && Math.abs(dy) < 7 ? shade(goldRamp, 0.55, 39 + dx, Math.round(tailY + dy))
          : shade(finRamp, u > 0.78 ? 0.94 : ray ? 0.14 : 0.42 + u * 0.32, 39 + dx, Math.round(tailY + dy));
        put(39 + dx, tailY + dy + wave, col);
      }
    }

    // 3. Sleek metallic-gold armored body with large crisp overlapping crescent scales
    for (let x = 37; x <= 123; x++) {
      const u = (x - 37) / 86;
      const spineY = 82 + glide + Math.sin(phase - x * 0.065) * (2.8 * (1 - u));
      const topR = 7.8 + Math.pow(u, 0.45) * 9.8 - (u > 0.88 ? (u - 0.88) * 34 : 0);
      const botR = 8.6 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 11.4 + (u > 0.75 ? (1 - u) * 11 : 0);
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(spineY + dy);
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        let gv = 0.55 - ny * 0.18;
        if (x < 104) {
          const rowH = 8.4, colW = 11.0;
          const ry = (dy + 18) / rowH;
          const rIdx = Math.floor(ry);
          const rx = (x - 37) / colW + (rIdx & 1) * 0.5;
          const fx = rx - Math.floor(rx);
          const fy = ry - rIdx - 0.5;
          const dc = Math.hypot((fx - 0.62) * 1.15, fy);
          if (Math.abs(dc - 0.52) < 0.095 && fx < 0.55) gv = 0.08;
          else if (ny < -0.58) gv = 0.34;
          else if (ny > 0.70) { put(x, py, P.belly); continue; }
          else if (fx > 0.42 && ny < 0.25) gv = 0.68;
          if (Math.abs(x - sheenX + dy * 0.42) < 6.4 && ny < 0.45 && gv > 0.15) {
            gv = Math.abs(x - sheenX + dy * 0.42) < 2.8 ? 0.98 : 0.82;
          }
        } else {
          if (Math.abs(x - 104) < 1.8) gv = 0.12;
          else if (Math.abs(x - 110) < 1.5 && dy > -7 && dy < 9) gv = 0.25;
          else gv = ny < -0.45 ? 0.72 : ny > 0.65 ? 0.32 : 0.56;
        }
        put(x, py, shade(goldRamp, gv, x, py));
      }
    }

    // 4. Upper head & upturned hinged lower jaw + twin golden barbels
    const hy = 80 + glide;
    capsule(116, hy - 6.5, 134, hy - 4.2 - jawOpen * 2.4, 8.8, 3.8, (u, nx, ny, x, y) => shade(goldRamp, 0.68 - ny * 0.36, x, y));
    if (jawOpen > 0.18) {
      capsule(121, hy + 1, 132, hy + 2.5, 3.2 + jawOpen * 2.5, 2.0, () => P.mouth);
    }
    const jDrop = jawOpen * 8.5;
    capsule(117, hy + 6.5, 136, hy - 1.0 + jDrop, 7.6, 3.2, (u, nx, ny, x, y) => shade(goldRamp, 0.56 - ny * 0.42, x, y));
    const tipX = 136, tipY = hy - 0.5 + jDrop;
    capsule(tipX - 1, tipY, tipX + 10.5, tipY - 5.2 + jawOpen * 1.1, 2.2, 1.0, () => P.f3);
    capsule(tipX - 1, tipY + 2.4, tipX + 9.2, tipY + 2.2 + jawOpen * 2.6, 2.2, 1.0, () => P.f4);

    // Sweeping pointed pectoral fin
    const fSwing = Math.sin(phase + 0.8) * 3.0;
    capsule(104, hy + 11, 79, hy + 24 + fSwing, 5.8, 2.2, (u, nx, ny, x, y) => shade(finRamp, 0.45 + u * 0.42 - ny * 0.15, x, y));

    // Regal eye with bright golden iris ring
    const ex = Math.round(120), ey = Math.round(hy - 5.4);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.3 && d > 2.4) put(ex + dx, ey + dy, P.g5);
        else if (d <= 2.4) put(ex + dx, ey + dy, P.outD);
      }
    }
    put(ex - 1, ey - 1, P.white);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return arowana_hi;
},
function(){
const bettafish_hi = (() => {
  // ベタ　12fps・48コマ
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
    outD: hex("#141126"), outM: hex("#261c42"), outL: hex("#422d63"),
    b0: hex("#0e2461"), b1: hex("#164399"), b2: hex("#1f6ed1"),
    b3: hex("#3b9df2"), b4: hex("#7ecaff"), b5: hex("#cceeff"),
    f0: hex("#1f59cc"), f1: hex("#4b46c4"), f2: hex("#7d33a8"),
    f3: hex("#ad247c"), f4: hex("#d4224f"), f5: hex("#ed455e"),
    f6: hex("#ff858a"), f7: hex("#ffc4c2"),
    white: hex("#ffffff")
  };
  const bodyRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const finRamp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5, P.f6, P.f7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shadeFin(u, ray, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    if (ray && u > 0.16 && u < 0.90) {
      return u < 0.40 ? P.b0 : u < 0.68 ? P.f3 : P.f4;
    }
    return finRamp[clamp(Math.floor(u * 7.2 + d), 0, 7)];
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bloom = 0.72 + 0.28 * Math.sin(phase);
    const bob = Math.sin(phase + 0.6) * 2.2;
    const rx = 89, ry = 78 + bob;

    // 1. Giant spectacular fan tail fin (blue -> violet -> crimson -> rosy ruffle)
    const halfAng = 0.92 + bloom * 0.42;
    const fanLen = 58 + bloom * 8.2;
    for (let ia = -110; ia <= 110; ia++) {
      const f = ia / 110;
      const ang = Math.PI + f * halfAng;
      const ruffle = Math.sin(f * 15.0 + phase) * 2.8;
      const maxR = fanLen * (0.86 + 0.14 * Math.cos(f * 1.3)) + ruffle;
      const isRay = Math.abs(Math.sin(f * 16.0)) < 0.14;
      const cA = Math.cos(ang), sA = Math.sin(ang);
      for (let r = 4; r <= maxR; r += 0.9) {
        const u = r / maxR;
        const swayY = Math.sin(phase - u * 2.1 + f * 1.8) * (5.6 * u);
        const px = Math.round(rx + cA * r);
        const py = Math.round(ry + sA * r + swayY);
        put(px, py, shadeFin(u, isRay, px, py));
      }
    }

    // 2. Tall billowing dorsal fin
    for (let i = 0; i <= 76; i++) {
      const s = i / 76;
      const bx = 99 - s * 24, by = 66 + bob + s * 2.6;
      const ang = -1.78 - s * 0.85;
      const len = 29 + Math.sin(s * Math.PI) * 11 + Math.sin(s * 12 + phase) * 2.2;
      const isRay = (i % 5) === 0;
      const cA = Math.cos(ang), sA = Math.sin(ang);
      for (let r = 0; r <= len; r += 0.9) {
        const u = r / len;
        const bx2 = Math.round(bx + cA * r + Math.sin(phase - u * 2.0) * (4.0 * u));
        const by2 = Math.round(by + sA * r);
        put(bx2, by2, shadeFin(u, isRay, bx2, by2));
      }
    }

    // 3. Dramatic sweeping anal fin billowing underneath
    for (let i = 0; i <= 78; i++) {
      const s = i / 78;
      const bx = 101 - s * 28, by = 89 + bob - s * 3.0;
      const ang = 1.65 + s * 0.82;
      const len = 30 + Math.sin(s * Math.PI) * 13 + Math.cos(s * 11 - phase) * 2.2;
      const isRay = (i % 5) === 0;
      const cA = Math.cos(ang), sA = Math.sin(ang);
      for (let r = 0; r <= len; r += 0.9) {
        const u = r / len;
        const bx2 = Math.round(bx + cA * r + Math.sin(phase - u * 2.3 + 0.5) * (4.6 * u));
        const by2 = Math.round(by + sA * r);
        put(bx2, by2, shadeFin(u, isRay, bx2, by2));
      }
    }

    // 4. Two slender waving ventral ribbon fins positioned cleanly below chest
    for (let k = 0; k < 2; k++) {
      const ox = 117 - k * 5.2, oy = 87 + bob;
      for (let i = 0; i <= 52; i++) {
        const u = i / 52;
        const px = Math.round(ox - u * (14 + k * 5.0) + Math.sin(phase - u * 3.8 + k * 1.1) * (6.2 * u));
        const py = Math.round(oy + u * (36 - k * 3.5));
        const col = shadeFin(u, false, px, py);
        put(px, py, col);
        put(px + 1, py, u < 0.35 ? P.b3 : P.f5);
        if (u < 0.55) put(px + 2, py, u < 0.25 ? P.b1 : P.f3);
      }
    }

    // 5. Compact iridescent royal-blue scaled body
    for (let x = 82; x <= 138; x++) {
      const u = (x - 82) / 56;
      const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
      const topR = 7.0 + taper * 9.5, botR = 6.5 + taper * 8.8;
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(ry + dy);
        const ny = dy < 0 ? dy / topR : dy / botR;
        const scale = x < 116 && Math.hypot(((x % 6) - 3) / 3, ((dy % 5) - 2.5) / 2.5) > 0.72;
        let bv = 0.45 - ny * 0.42;
        if (x < 90 || Math.abs(x - 116) < 1.8 && Math.abs(dy) < 10) bv = 0.08;
        if (scale && ny < 0.30) bv += 0.22;
        if (x > 116 && ny < -0.2 && ny > -0.65) bv = 0.85;
        const d = (bayer[py & 3][x & 3] / 16 - 0.5) * 0.14;
        put(x, py, bodyRamp[clamp(Math.floor(bv * 5 + d), 0, 5)]);
      }
    }

    // Small translucent blue pectoral fin
    for (let dy = -5; dy <= 7; dy++) {
      for (let dx = -9; dx <= 0; dx++) {
        if (dx * dx * 0.4 + dy * dy * 0.9 <= 26) {
          put(110 + dx, ry + 4 + dy + Math.sin(phase) * 1.6, dx < -4 ? P.b4 : P.b3);
        }
      }
    }

    // Upturned betta mouth & gleaming eye
    put(136, ry - 2, P.b0); put(138, ry, P.b0);
    const ex = 126, ey = Math.round(ry - 3.2);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) put(ex + dx, ey + dy, P.outD);
      }
    }
    put(ex - 1, ey - 1, P.white); put(ex, ey - 1, P.white);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bettafish_hi;
},
function(){
const nudibranch_hi = (() => {
  // ウミウシ　12fps・48コマ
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
    outD: hex("#141530"), outM: hex("#1d2852"), outL: hex("#2c417a"),
    b0: hex("#0e2a73"), b1: hex("#1747a8"), b2: hex("#246fd9"),
    b3: hex("#429df5"), b4: hex("#85c8ff"),
    y0: hex("#a3690c"), y1: hex("#cf9512"), y2: hex("#f2c21c"),
    y3: hex("#ffe24f"), y4: hex("#fff6a3"),
    o0: hex("#9e2e0f"), o1: hex("#cf5016"), o2: hex("#f28222"),
    o3: hex("#ffb947"), o4: hex("#ffe794"),
    s0: hex("#cfe5ff"), s1: hex("#fffef8")
  };
  const blueRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const yelRamp = [P.y0, P.y1, P.y2, P.y3, P.y4];
  const orgRamp = [P.o0, P.o1, P.o2, P.o3, P.o4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(ramp, val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(cy + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx);
          if (px < 4 || px >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          grid[idx] = fn(u, dx / r, dy / r, px, py);
        }
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  const spots = [
    [64, 79, 5.8, 4.4], [82, 74, 6.8, 4.8], [100, 79, 5.6, 4.4],
    [71, 93, 5.0, 3.6], [91, 91, 5.8, 3.8], [114, 89, 4.4, 3.4],
    [50, 93, 4.6, 3.4], [34, 98, 3.6, 2.8]
  ];

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const baseY = 107;

    // 1. Rear feathery orange-gold gill rosette fluttering gently
    const gx = 43, gy = 76;
    const pAngs = [-2.5, -2.0, -1.5, -1.0, -0.55];
    for (let i = 0; i < pAngs.length; i++) {
      const ang = pAngs[i] + Math.sin(phase - i * 0.7) * 0.16;
      const len = 19.5 + (i === 2 ? 6.0 : i === 1 || i === 3 ? 3.5 : 0);
      capsule(gx, gy, gx + Math.cos(ang) * len, gy + Math.sin(ang) * len, 4.8, 2.3, (u, nx, ny, x, y) => shade(orgRamp, 0.35 + u * 0.62 - ny * 0.15, x, y));
    }

    // 2. Twin ringed orange-gold sensory rhinophores waving on right head
    const swayF = Math.sin(phase) * 0.22, swayB = Math.sin(phase + 0.8) * 0.18;
    capsule(117, 72, 126 + swayB * 14, 44, 4.6, 2.5, (u, nx, ny, x, y) => shade(orgRamp, 0.35 + u * 0.60, x, y));
    capsule(109, 74, 115 + swayF * 16, 43, 5.1, 2.8, (u, nx, ny, x, y) =>
      shade(orgRamp, 0.32 + u * 0.56 + (Math.sin(u * 18) > 0.45 ? 0.24 : 0), x, y));

    // 3. Plump domed cobalt-azure body
    for (let x = 20; x <= 137; x++) {
      const u = (x - 20) / 117;
      const arch = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const topY = baseY - 9.0 - arch * 33.0;
      const footY = baseY + 2.5;
      for (let y = Math.round(topY); y <= Math.round(footY); y++) {
        const v = (y - topY) / Math.max(1, footY - topY);
        let bv = 0.68 - v * 0.62;
        if (v < 0.24 && u > 0.16 && u < 0.84) bv += 0.24;
        put(x, y, shade(blueRamp, bv, x, y));
      }
    }

    // 4. Crisp bright white oval dorsal spots
    for (const [sx, sy, rx, ry] of spots) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const dd = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (dd <= 1.0) put(sx + dx, sy + dy, dd > 0.72 || dy > 1.2 ? P.s0 : P.s1);
        }
      }
    }

    // 5. Vivid wavy yellow mantle skirt rippling continuously along bottom
    for (let x = 18; x <= 139; x++) {
      const u = (x - 18) / 121;
      const wave = Math.sin(u * Math.PI * 6.5 - phase) * 5.0;
      const midY = baseY + wave * 0.85;
      const skH = 7.2 + Math.sin(u * Math.PI) * 3.2;
      for (let dy = -Math.ceil(skH); dy <= Math.ceil(skH); dy++) {
        const py = Math.round(midY + dy);
        if (py >= size - 6) continue;
        let yv = 0.56 - (dy / skH) * 0.42 + (wave < 0.6 ? 0.16 : 0);
        put(x, py, shade(yelRamp, yv, x, py));
      }
      put(x, midY - skH - 1, P.b0);
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nudibranch_hi;
},
function(){
const seacucumber_hi = (() => {
  // ナマコ　12fps・48コマ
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
    outD: hex("#1d0d0f"), outM: hex("#381a18"), outL: hex("#5e2c24"),
    r0: hex("#361513"), r1: hex("#57221c"), r2: hex("#7c3326"),
    r3: hex("#a34734"), r4: hex("#c75f44"), r5: hex("#de8164"),
    r6: hex("#f2ae92"), r7: hex("#ffdfd1"),
    t0: hex("#996e59"), t1: hex("#c4967c"), t2: hex("#e6c1a8"), t3: hex("#f7dec9")
  };
  const ramp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7];
  const tubeRamp = [P.t0, P.t1, P.t2, P.t3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bumps = [
    [0.14, -0.76, 4.6], [0.29, -0.86, 7.2], [0.45, -0.82, 5.2], [0.60, -0.87, 7.0], [0.76, -0.76, 4.8], [0.87, -0.62, 4.2],
    [0.21, -0.34, 6.2], [0.38, -0.36, 4.6], [0.54, -0.32, 6.8], [0.70, -0.28, 5.2], [0.82, -0.20, 4.4],
    [0.26,  0.14, 4.8], [0.45,  0.18, 5.8], [0.63,  0.15, 4.6]
  ];

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const stretch = Math.sin(phase);
    const leftX = 20 + (stretch < 0 ? -stretch * 7.0 : 0);
    const rightX = 132 + (stretch > 0 ? stretch * 10.0 : -stretch * 1.2);
    const len = rightX - leftX;
    const midY = 86 - stretch * 3.0;
    const baseFootY = 107;

    // 1. Row of tiny stubby tube feet rippling along bottom
    const footCount = 9;
    for (let i = 0; i < footCount; i++) {
      const u = 0.14 + (i / (footCount - 1)) * 0.72;
      const fx = leftX + u * len;
      const fw = Math.sin(phase * 2 - i * 0.95);
      const stepX = fw * 3.0;
      const footLen = 9.5 - Math.max(0, fw) * 2.5;
      for (let k = 0; k <= footLen; k++) {
        const vv = k / Math.max(1, footLen);
        const cx = fx + stepX * vv;
        const py = baseFootY - 3 + k;
        for (let dx = -2; dx <= 2; dx++) {
          put(cx + dx, py, tubeRamp[clamp(Math.floor((0.45 + vv * 0.45 - Math.abs(dx) * 0.25) * 3), 0, 3)]);
        }
      }
    }

    // 2. Plump thick curved red-brown torso with inchworm peristalsis
    for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
      const u = (x - leftX) / Math.max(1, len);
      const endRound = Math.pow(Math.max(0.02, Math.sin(u * Math.PI)), 0.34);
      const hump = stretch < 0 ? -stretch * 6.8 * Math.sin(u * Math.PI) : 0;
      const topR = (23.5 + hump) * endRound;
      const botR = (20.5 - stretch * 1.4) * endRound;
      const cy = midY - Math.sin(u * Math.PI) * (5.8 + hump * 0.45);
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const py = Math.round(cy + dy);
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        if (ny > 0.74) {
          put(x, py, P.t0);
          continue;
        }
        let rv = 0.46 - ny * 0.36;
        if (ny > -0.68 && ny < -0.35 && u > 0.14 && u < 0.84) {
          rv += Math.sin(u * 11 - phase) > 0.35 ? 0.24 : 0.12;
        }
        if (stretch < -0.25 && Math.sin(u * 26) > 0.75 && ny > -0.3 && ny < 0.5) rv -= 0.18;
        const d = (bayer[py & 3][x & 3] / 16 - 0.5) * 0.14;
        put(x, py, ramp[clamp(Math.floor(rv * 7 + d), 0, 7)]);
      }
    }

    // 3. Soft fleshy dorsal tubercles/bumps with wet specular glints
    for (const [bu, bv, br] of bumps) {
      const bx = leftX + bu * len;
      const hump = stretch < 0 ? -stretch * 6.8 * Math.sin(bu * Math.PI) : 0;
      const cy = midY - Math.sin(bu * Math.PI) * (5.8 + hump * 0.45);
      const by = cy + bv * (23.5 + hump);
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = Math.hypot(dx, dy * 0.92);
          if (dd > br) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (dd / br) ** 2));
          let rv = 0.22 + clamp(-dx / br * 0.45 - dy / br * 0.50 + nz * 0.72, 0, 1) * 0.65;
          if (bv < -0.4 && dx < -0.5 && dy < -0.5 && dd < br * 0.45) rv = 0.98;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.12;
          put(px, py, ramp[clamp(Math.floor(rv * 7 + d), 0, 7)]);
        }
      }
    }

    // Recessed oral mouth ring at front-right tip
    const mx = Math.round(rightX - 4), my = Math.round(midY + 3);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) put(mx + dx, my + dy, P.r0);
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seacucumber_hi;
},
function(){
const waterbug_hi = (() => {
  // タガメ　12fps・48コマ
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
    outD: hex("#1a120d"), outM: hex("#2e2016"), outL: hex("#4a3622"),
    c0: hex("#301f12"), c1: hex("#4d351e"), c2: hex("#6e4f2d"),
    c3: hex("#946c40"), c4: hex("#b8905c"), c5: hex("#dbbd84"), c6: hex("#f2ddb0"),
    eye: hex("#1f171c"), fringe: hex("#a68a63"), white: hex("#ffffff")
  };
  const ramp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function shade(val, x, y) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
    return ramp[clamp(Math.floor(val * 6 + d), 0, 6)];
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(cy + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx);
          if (px < 4 || px >= size - 4) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          grid[idx] = fn(u, dx / r, dy / r, px, py);
        }
      }
    }
  }

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const kick = Math.sin(phase);
    const snap = pulse(t, 10, 15, 22, 30);
    const cx = 76 + kick * 2.4;
    const cy = 80;

    // 1. Middle slender walking legs
    for (const side of [-1, 1]) {
      const kx = cx + 8, ky = cy + side * 32;
      capsule(cx + 2, cy + side * 20, kx, ky, 3.8, 2.7, (u, nx, ny, x, y) => shade(ny * side < 0 ? 0.56 : 0.25, x, y));
      capsule(kx, ky, cx - 19, cy + side * 42, 2.9, 1.7, (u, nx, ny, x, y) => shade(u > 0.7 ? 0.14 : 0.36, x, y));
    }

    // 2. Broad oar-like feathered hind swimming legs kicking back in unison
    const oar = kick * 0.42;
    for (const side of [-1, 1]) {
      const hx = cx - 15.5, hy = cy + side * 17.5;
      const a1 = side * (2.15 + oar * 0.7);
      const kx = hx + Math.cos(a1) * 21, ky = hy + Math.sin(a1) * 21;
      capsule(hx, hy, kx, ky, 4.9, 4.0, (u, nx, ny, x, y) => shade(ny * side < 0 ? 0.56 : 0.25, x, y));
      const a2 = side * (2.42 + oar * 1.0);
      const fx = kx + Math.cos(a2) * 23, fy = ky + Math.sin(a2) * 23;
      capsule(kx, ky, fx, fy, 5.2, 2.1, (u, nx, ny, x, y) => Math.abs(ny) > 0.62 && u > 0.25 ? P.fringe : shade(ny * side < 0 ? 0.54 : 0.24, x, y));
    }

    // 3. Large curved sickle-shaped raptorial front grasping legs snapping inward
    const close = snap * 0.44;
    for (const side of [-1, 1]) {
      const sx = cx + 21, sy = cy + side * 12;
      const ea = side * (0.68 - close * 0.55);
      const ex = sx + Math.cos(ea) * 23, ey = sy + Math.sin(ea) * 23;
      capsule(sx, sy, ex, ey, 7.2, 5.6, (u, nx, ny, x, y) => shade(ny * side < -0.25 ? 0.74 : ny * side > 0.42 ? 0.14 : 0.42, x, y));
      const mx = ex + Math.cos(side * (0.04 - close * 0.55)) * 13;
      const my = ey + Math.sin(side * (0.04 - close * 0.55)) * 13;
      const tx = mx + Math.cos(side * (-0.56 - close * 0.62)) * 13;
      const ty = my + Math.sin(side * (-0.56 - close * 0.62)) * 13;
      capsule(ex, ey, mx, my, 4.1, 2.9, (u, nx, ny, x, y) => shade(0.56 - ny * side * 0.15, x, y));
      capsule(mx, my, tx, ty, 2.9, 1.4, (u, nx, ny, x, y) => shade(u > 0.55 ? 0.14 : 0.74, x, y));
    }

    // 4. Broad flattened olive-brown shield abdomen & overlapping hemelytra wings
    for (let x = Math.round(cx - 42); x <= Math.round(cx + 20); x++) {
      const u = (x - (cx - 42)) / 62;
      const hw = 26.2 * Math.pow(Math.max(0.02, Math.sin(u * Math.PI * 0.88 + 0.12)), 0.55);
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const v = dy / Math.max(1, hw);
        let cv = 0.44 - v * 0.22;
        if (Math.abs(v) > 0.86) cv = 0.74;
        else if (Math.abs(v) > 0.72) cv = 0.26;
        if (u > 0.15 && u < 0.72 && Math.abs(dy) < 1.5) cv = 0.10;
        if (Math.abs(u - 0.34 - Math.abs(v) * 0.18) < 0.042) cv = 0.10;
        if (u > 0.34 && u < 0.78 && Math.abs(Math.abs(v) - 0.38) < 0.042) cv = 0.22;
        if (u < 0.30 && Math.abs(Math.abs(v) - 0.25) < 0.042) cv = 0.12;
        if (u > 0.62 && Math.abs(v) < (u - 0.62) * 1.45) {
          cv = Math.abs(Math.abs(v) - (u - 0.62) * 1.45) < 0.09 ? 0.10 : (v < 0 ? 0.58 : 0.42);
        }
        if (u > 0.45 && u < 0.72 && v > -0.58 && v < -0.32) cv = 0.90;
        put(x, cy + dy, shade(cv, x, Math.round(cy + dy)));
      }
    }

    // 5. Trapezoidal pronotum shield plate
    for (let x = Math.round(cx + 11); x <= Math.round(cx + 30); x++) {
      const u = (x - (cx + 11)) / 19;
      const hw = 21.8 - u * 8.4;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const v = dy / Math.max(1, hw);
        let cv = 0.45 - v * 0.22;
        if (u < 0.16) cv = 0.10;
        else if (Math.abs(v) > 0.84) cv = 0.74;
        else if (Math.abs(dy) < 1.3) cv = 0.24;
        if (u > 0.35 && u < 0.70 && v > -0.6 && v < -0.3) cv = 0.90;
        put(x, cy + dy, shade(cv, x, Math.round(cy + dy)));
      }
    }

    // 6. Small triangular head & glossy bead-like compound eyes
    capsule(cx + 29, cy, cx + 41, cy, 8.4, 2.8, (u, nx, ny, x, y) => shade(ny < -0.2 ? 0.58 : 0.26, x, y));
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + 33), ey = Math.round(cy + side * 6.5);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) put(ex + dx, ey + dy, P.eye);
        }
      }
      if (side < 0) put(ex - 1, ey - 1, P.white);
    }

    // Tiny breathing siphon nub at rear
    capsule(cx - 42, cy, cx - 46, cy, 2.0, 1.0, () => P.c0);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return waterbug_hi;
}
]);
