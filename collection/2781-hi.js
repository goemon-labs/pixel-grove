window.pixelBatch("2781-hi",[
function(){
const burrito_wrap_hi = (() => {
  // ブリトー　12fps・48コマ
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
    outD: hex("#261410"), outM: hex("#4d2a20"), outL: hex("#7a4a36"),
    t0: hex("#7d542d"), t1: hex("#b58c5e"), t2: hex("#d9ba8f"),
    t3: hex("#f2e3c4"), t4: hex("#fff8e8"),
    m0: hex("#451d0e"), m1: hex("#7d3b1b"), m2: hex("#b5622e"),
    bean: hex("#301016"),
    r0: hex("#991612"), r1: hex("#e33224"), r2: hex("#ff9e8f"),
    l0: hex("#22611b"), l1: hex("#52ad2d"), l2: hex("#9ee356"),
    che: hex("#f7bf34"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 82, cy = 91;
  const ca = Math.cos(-0.34), sa = Math.sin(-0.34);
  const halfLen = 49.5, rad = 26.0;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const fx = cx - halfLen * ca + 3.2;
  const fy = cy - halfLen * sa + 1.1;
  const rxC = 20.2, ryC = 26.0;
  const tomMask = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Cylindrical toasted flour tortilla wrap with grill sear spots
  for (let u = -halfLen; u <= halfLen; u += 0.8) {
    const f = (u + halfLen) / (2 * halfLen);
    for (let v = -rad - 1; v <= rad + 1; v += 0.8) {
      const nv = v / rad;
      if (Math.abs(nv) > 1.0) continue;
      if (f > 0.84) {
        const cf = (f - 0.84) / 0.16;
        if (cf * cf + nv * nv > 1.0) continue;
      }
      const px = Math.round(cx + u * ca - v * sa);
      const py = Math.round(cy + u * sa + v * ca);
      const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.25;
      let col = P.t3;
      if (nv > 0.55) col = P.t1;
      else if (nv > 0.22) col = dith > 0.08 ? P.t3 : P.t2;
      else if (nv < -0.35 && nv > -0.82) col = P.t4;
      const sear = Math.sin((u + v * 0.45) * 0.125) * Math.cos(nv * 2.2);
      if (sear > 0.62 && Math.abs(nv) < 0.78) col = P.t0;
      else if (sear > 0.42 && Math.abs(nv) < 0.82) col = P.t1;
      if (Math.abs(f - 0.76) < 0.028 && nv > -0.4) col = P.t1;
      setB(px, py, col);
    }
  }

  // 2. Oblique cut cross-section exposing lettuce, tomato, beef, beans & cheddar
  for (let dy = -28; dy <= 28; dy++) {
    for (let dx = -22; dx <= 22; dx++) {
      const nx = dx / rxC, ny = dy / ryC;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const px = Math.round(fx + dx), py = Math.round(fy + dy);
      const i = py * size + px;
      occ[i] = 1;
      let col;
      if (dd > 0.80) {
        col = ny > 0.3 ? P.t1 : P.t3;
      } else if (ny < -0.28) {
        col = Math.sin(dx * 0.62 + dy * 0.45) > 0.22 ? P.l2 : dx > 4 ? P.l0 : P.l1;
      } else if (nx < -0.05 && ny < 0.32) {
        col = ny > 0.1 ? P.r0 : P.r1;
        if (ny <= 0.1) tomMask[i] = 1;
      } else if (ny > 0.25) {
        const isBean = Math.hypot((nx - 0.28) * 1.4, (ny - 0.45) * 1.5) < 0.28
          || Math.hypot((nx + 0.25) * 1.4, (ny - 0.52) * 1.5) < 0.24;
        col = isBean ? P.bean : Math.sin(dx * 0.72 + dy * 0.54) > 0.2 ? P.m2 : ny > 0.55 ? P.m0 : P.m1;
      } else {
        const isCh = dx + dy > 0 && Math.sin(dx * 0.48 - dy * 0.44) > 0.15;
        col = isCh ? P.che : Math.sin(dx * 0.68 + dy * 0.58) > 0.3 ? P.m2 : P.m1;
      }
      baseBuf[i] = col;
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
    { bx: 35, by: 66, h: 35, off: 0.2, amp: 4.2 },
    { bx: 52, by: 56, h: 34, off: 2.8, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const gx = Math.round(fx - 7 + Math.sin(phase) * 3.0);

    // Subtle moving juicy tomato highlight on cut face
    for (let y = Math.round(fy - 10); y <= Math.round(fy + 8); y++) {
      const row = y * size;
      for (let x = gx - 4; x <= gx + 4; x++) {
        if (x >= 0 && x < size && tomMask[row + x]) data[row + x] = P.r2;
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
return burrito_wrap_hi;
},
function(){
const seafood_paella_hi = (() => {
  // パエリア　12fps・48コマ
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
    outD: hex("#15111a"), outM: hex("#2b2638"), outL: hex("#49445c"),
    p0: hex("#1c1c26"), p1: hex("#343442"), p2: hex("#545669"), p3: hex("#80849c"),
    r0: hex("#995c0c"), r1: hex("#cf8f15"), r2: hex("#f5c225"), r3: hex("#ffe76e"),
    s0: hex("#871912"), s1: hex("#cf361d"), s2: hex("#f77548"), s3: hex("#ffdbc4"),
    m0: hex("#161826"), m1: hex("#3e4866"), m2: hex("#f08224"),
    pea: hex("#359128"),
    l0: hex("#f7d62c"), l1: hex("#fff59e"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };

  const cx = 80, cy = 94, rx = 58.0, ry = 30.5;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const riceMask = new Uint8Array(size * size);
  const shMask = new Uint8Array(size * size);

  function setB(x, y, col, rFlag) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
    riceMask[i] = rFlag || 0;
  }

  // 1. Two sturdy black iron side loop handles
  for (const side of [-1, 1]) {
    for (let a = -66; a <= 66; a += 2.5) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (56.0 + Math.cos(ang) * 11.8);
      const hy = cy + 2 + Math.sin(ang) * 11.6;
      setB(hx, hy - 1, a < 0 ? P.p3 : P.p1);
      setB(hx, hy,     P.p1);
      setB(hx, hy + 1, P.p0);
      setB(hx, hy + 2, P.p0);
    }
  }

  // 2. Shallow wide matte-black iron paellera pan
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
      }
    }
  }

  // 3. Vivid saffron golden-yellow rice bed with grain texture
  const rrx = rx * 0.86, rry = ry * 0.83;
  for (let y = Math.round(cy - rry - 1); y <= Math.round(cy + rry + 1); y++) {
    for (let x = Math.round(cx - rrx - 1); x <= Math.round(cx + rrx + 1); x++) {
      const nx = (x - cx) / rrx, ny = (y - cy) / rry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const grain = Math.sin(x * 0.72 + Math.cos(y * 0.56)) + Math.cos(y * 0.88 - x * 0.20);
      let col = P.r2, rf = 0;
      if (dd > 0.86 || grain < -0.85) col = P.r0;
      else if (grain < -0.15) col = P.r1;
      else if (grain > 0.72) rf = 1;
      setB(x, y, col, rf);
    }
  }

  // 4. Green peas
  for (const [px, py] of [[55, 90], [76, 82], [99, 90], [69, 105], [91, 102], [61, 99]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) setB(px + dx, py + dy, P.pea, 0);
      }
    }
  }

  // 5. Three opened jet-black mussels with plump bright orange meat
  function addMussel(mcx, mcy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const dd = (lx / 11.4) ** 2 + (ly / 7.2) ** 2;
        if (dd > 1.0) continue;
        let col = P.m0;
        if (dd < 0.48 && ly > -2.0) col = P.m2;
        else if (dd > 0.72 && ly < 0) col = P.m1;
        setB(mcx + dx, mcy + dy, col, 0);
      }
    }
  }
  addMussel(51, 84, -0.4);
  addMussel(109, 84, 0.4);
  addMussel(80, 73, 0.1);

  // 6. Two plump curled red-orange shrimp
  function addShrimp(scx, scy, rot, id) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 52; a++) {
      const u = a / 52;
      const ang = -0.6 + u * Math.PI * 1.4;
      const rr = 11.4 - u * 2.5;
      const w = 6.0 - u * 3.0;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = scx + lx * ca - ly * sa, py = scy + lx * sa + ly * ca;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) continue;
          const i = yi * size + xi;
          occ[i] = 1;
          baseBuf[i] = dy > 2 ? P.s0 : dy < -1 ? P.s2 : P.s1;
          riceMask[i] = 0;
          if (u > 0.2 && u < 0.45 && dy < -1) shMask[i] = id;
        }
      }
    }
  }
  addShrimp(61, 96, -0.6, 1);
  addShrimp(99, 96, 0.7, 2);

  // 7. Sunny yellow lemon wedge at front-center
  for (let dy = -6; dy <= 9; dy++) {
    for (let dx = -15; dx <= 15; dx++) {
      if (dy < -2 && Math.abs(dx) > 10) continue;
      if ((dx * dx) / 225 + (dy * dy) / 72 > 1.0) continue;
      setB(cx + dx, cy + 13 + dy, dy > 3 ? P.l0 : P.l1, 0);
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
    { bx: 53, by: 61, h: 35, off: 0.2, amp: 4.2 },
    { bx: 80, by: 53, h: 36, off: 2.4, amp: 4.6 },
    { bx: 107, by: 61, h: 33, off: 4.5, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 30 + (t / N) * 100;
    const gl = Math.sin(phase * 2) > 0;

    for (let y = 64; y <= 122; y++) {
      const row = y * size;
      for (let x = 24; x <= 136; x++) {
        const i = row + x;
        if (riceMask[i] && Math.abs(x - shineX) < 18) data[i] = P.r3;
        if (shMask[i] === 1 && gl) data[i] = P.s3;
        if (shMask[i] === 2 && !gl) data[i] = P.s3;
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
return seafood_paella_hi;
},
function(){
const shrimp_ajillo_hi = (() => {
  // えびのアヒージョ　12fps・48コマ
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
    outD: hex("#26120e"), outM: hex("#4d2518"), outL: hex("#784026"),
    p0: hex("#3b1a0c"), p1: hex("#662f18"), p2: hex("#994e26"), p3: hex("#c4733e"),
    o0: hex("#945e0d"), o1: hex("#cc9214"), o2: hex("#f2c228"), o3: hex("#fff2a6"),
    s0: hex("#871812"), s1: hex("#cf331b"), s2: hex("#f77043"),
    g0: hex("#bfa264"), g1: hex("#f5e3ab"),
    h0: hex("#267521"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const oilRamp = [P.o0, P.o1, P.o2];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 86, rx = 56.5, ry = 27.0, botY = 133;
  const orx = rx * 0.85, ory = ry * 0.83;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const oilMask = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Rustic rounded earthenware cazuela body
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const hw = rx * (1.0 - 0.14 * v * v);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 22.0 + 22.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.98));
      if (y > botArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let col = P.p2;
      if (v > 0.78 || u > 0.54 || botArc - y < 4) col = P.p0;
      else if (u > 0.22 || v > 0.58) col = d > 0.08 ? P.p2 : P.p1;
      else if (u < -0.25 && v < 0.6) col = P.p3;
      setB(x, y, col);
    }
  }
  // 2. Thick clay rim collar
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.78) {
        setB(x, y, (ny < -0.15 || nx < -0.25) ? P.p3 : (ny > 0.3 && nx > 0.3 ? P.p0 : P.p2));
      } else if (dd <= 0.78) {
        const i = y * size + x;
        occ[i] = 1;
        oilMask[i] = 1;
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

  function drawShrimp(scx, scy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 52; a++) {
      const u = a / 52;
      const ang = -0.6 + u * Math.PI * 1.45;
      const rr = 11.4 - u * 2.6;
      const w = 6.0 - u * 2.8;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = scx + lx * ca - ly * sa, py = scy + lx * sa + ly * ca;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          plot(px + dx, py + dy, dy > 2 ? P.s0 : dy < -1 ? P.s2 : P.s1);
        }
      }
    }
  }

  const bubbles = [
    [40, 84, 0.0], [71, 86, 1.1], [89, 75, 2.3],
    [115, 86, 3.4], [55, 102, 4.5], [98, 102, 5.4]
  ];
  const wisps = [
    { bx: 62, by: 58, h: 35, off: 0.4, amp: 4.2 },
    { bx: 97, by: 55, h: 37, off: 2.9, amp: 4.4 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    // 3. Shimmering golden olive oil pool
    for (let y = Math.round(rimY - ory); y <= Math.round(rimY + ory); y++) {
      const row = y * size;
      for (let x = Math.round(cx - orx); x <= Math.round(cx + orx); x++) {
        const i = row + x;
        if (!oilMask[i]) continue;
        const nx = (x - cx) / orx, ny = (y - rimY) / ory;
        const dd = nx * nx + ny * ny;
        const sh = Math.sin(nx * 7.0 + phase * 2) * Math.cos(ny * 7.0 - phase * 2);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let ov = dd > 0.86 ? 0.08 : sh > 0.32 ? 0.90 : 0.48;
        data[i] = oilRamp[clamp(Math.floor(ov * 2.4 + dith), 0, 2)];
      }
    }

    // 4. Three plump bright red peeled shrimp
    drawShrimp(58, 82, -0.4);
    drawShrimp(100, 79, 0.9);
    drawShrimp(78, 95, 2.2);

    // 5. Thin sliced cream garlic rounds & parsley flecks
    for (const [gx, gy] of [[78, 73], [46, 93], [109, 95]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if ((dx * dx) / 36 + (dy * dy) / 16 <= 1.0) plot(gx + dx, gy + dy, dy > 1 ? P.g0 : P.g1);
        }
      }
    }
    for (const [hx, hy] of [[66, 75], [93, 93], [62, 100], [104, 75]]) {
      plot(hx, hy, P.h0); plot(hx + 1, hy, P.h0); plot(hx + 2, hy, P.h0);
      plot(hx + 1, hy + 1, P.h0);
    }

    // 6. Sizzling golden oil bubbles popping briskly
    for (const [bx, by, off] of bubbles) {
      const p = Math.sin(phase * 3 + off);
      if (p > 0.14) {
        const r = p > 0.62 ? 4 : 2;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= r * r) plot(bx + dx, by + dy, (dx < 0 && dy < 0) ? P.o3 : d2 > r * r - 2 ? P.o0 : P.o2);
          }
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
return shrimp_ajillo_hi;
},
function(){
const roast_chicken_hi = (() => {
  // ローストチキン　12fps・48コマ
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
    outD: hex("#26100f"), outM: hex("#4d2216"), outL: hex("#7c3d1e"),
    c0: hex("#451a0c"), c1: hex("#782f12"), c2: hex("#b04f18"),
    c3: hex("#de7926"), c4: hex("#f5ab42"), c5: hex("#ffd685"), c6: hex("#fff2c7"),
    b0: hex("#cfc4b2"), b1: hex("#faf5eb"),
    h0: hex("#1d571e"), h1: hex("#3d8f2d"), h2: hex("#7ad14d"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const skinRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 76, cy = 95;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const bodyMask = new Uint8Array(size * size);
  const drumMask = new Uint8Array(size * size);
  const coordU = new Float32Array(size * size);
  const coordV = new Float32Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Fresh rosemary/parsley herb sprig tucked beneath right-front flank
  const sprig = [[99, 121], [110, 117], [121, 110], [128, 104]];
  for (let i = 0; i < sprig.length - 1; i++) {
    const [x0, y0] = sprig[i], [x1, y1] = sprig[i + 1];
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      setB(px, py, P.h0); setB(px, py + 1, P.h0);
      setB(px - 2, py - 4, P.h2); setB(px - 1, py - 2, P.h1);
      setB(px + 2, py + 2, P.h0); setB(px + 4, py, P.h1);
    }
  }

  // 2. Plump golden-amber roasted whole chicken body dome
  for (let y = 56; y <= 128; y++) {
    for (let x = 24; x <= 124; x++) {
      const nx = (x - cx) / 47.5, ny = (y - cy) / 31.5;
      const dd = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.15);
      if (dd > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      const breastLit = Math.exp(-Math.pow((nx + 0.24) / 0.34, 2) - Math.pow((ny + 0.44) / 0.28, 2));
      let val = 0.52 - ny * 0.32 - nx * 0.22 + breastLit * 0.24;
      if (dd > 0.86) val -= 0.26;
      baseBuf[i] = skinRamp[clamp(Math.floor(val * 5.6 + dith), 0, 5)];
      if (ny < 0.12 && dd < 0.84) {
        bodyMask[i] = 1;
        coordU[i] = nx * 0.8 + ny * 0.5;
      }
    }
  }

  // 3. Tucked roasted wing on left-front flank
  for (let dy = -13; dy <= 13; dy++) {
    for (let dx = -19; dx <= 19; dx++) {
      const nx = dx / 19.0, ny = dy / 11.4;
      if (nx * nx + ny * ny > 1.0) continue;
      const px = 50 + dx, py = 104 + dy;
      const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.26;
      const val = ny > 0.5 ? 0.10 : 0.56 - ny * 0.28;
      setB(px, py, skinRamp[clamp(Math.floor(val * 5.4 + dith), 0, 5)]);
    }
  }

  // 4. Prominent front roasted drumstick thigh + crisp white exposed bone tips
  for (let dy = -15; dy <= 15; dy++) {
    for (let dx = -22; dx <= 22; dx++) {
      const nx = dx / 21.2, ny = dy / 14.8;
      if (nx * nx + ny * ny > 1.0) continue;
      const px = 93 + dx, py = 102 + dy;
      const i = py * size + px;
      occ[i] = 1;
      const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.26;
      const val = 0.56 - ny * 0.30 - nx * 0.22;
      baseBuf[i] = skinRamp[clamp(Math.floor(val * 5.4 + dith), 0, 5)];
      bodyMask[i] = 0;
      drumMask[i] = 1;
      coordU[i] = nx;
      coordV[i] = ny;
    }
  }
  for (let k = 0; k <= 22; k++) {
    const bx = 108 + k, by = Math.round(99 - k * 0.65);
    setB(bx, by - 1, P.b1); setB(bx, by, P.b1);
    setB(bx, by + 1, P.b0); setB(bx, by + 2, P.b0);
    if (k >= 18) {
      setB(bx, by - 3, P.b1); setB(bx + 1, by - 3, P.b1);
      setB(bx, by + 4, P.b0); setB(bx + 1, by + 4, P.b0);
    }
  }
  for (let k = 0; k <= 13; k++) {
    const bx = 106 + k, by = Math.round(76 - k * 0.45);
    setB(bx, by - 1, P.b1); setB(bx, by, P.b1); setB(bx, by + 1, P.b0);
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
    { bx: 58, by: 56, h: 37, off: 0.2, amp: 4.5 },
    { bx: 91, by: 54, h: 36, off: 3.1, amp: 4.2 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineU = -0.85 + (t / N) * 1.7;

    for (let y = 58; y <= 118; y++) {
      const row = y * size;
      for (let x = 28; x <= 116; x++) {
        const i = row + x;
        if (bodyMask[i] && Math.abs(coordU[i] - shineU) < 0.14) data[i] = P.c6;
        else if (drumMask[i]) {
          const dd = Math.hypot(coordU[i] + 0.22 - shineU * 0.3, coordV[i] + 0.35);
          if (dd < 0.15) data[i] = P.c6;
          else if (dd < 0.28) data[i] = P.c5;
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
return roast_chicken_hi;
},
function(){
const tbone_steak_hi = (() => {
  // Tボーンステーキ　12fps・48コマ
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
    outD: hex("#1f0d10"), outM: hex("#401c18"), outL: hex("#6b3224"),
    m0: hex("#2e0f0c"), m1: hex("#541f16"), m2: hex("#823220"),
    m3: hex("#ad482e"), m4: hex("#d46d46"),
    b0: hex("#a3988a"), b1: hex("#ded7c8"), b2: hex("#fffcf2"),
    y0: hex("#b88618"), y1: hex("#e8be36"), y2: hex("#fce87c"), y3: hex("#fffde0"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const meatRamp = [P.m0, P.m1, P.m2, P.m3, P.m4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function inSteak(nx, ny) {
    const topFlat = ny < -0.15 ? 0.92 : 1.0 - 0.14 * Math.pow(ny + 0.15, 2);
    const waist = 1.0 - 0.16 * Math.exp(-Math.pow((ny - 0.1) / 0.35, 2)) * (nx > 0 ? 0.6 : 1.0);
    return (nx / (topFlat * waist)) ** 2 + (ny / 0.88) ** 2 <= 1.0;
  }

  const cx = 80, cy = 88, rx = 56.5, ry = 35.5, thick = 22;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Thick juicy seared steak side wall
  for (let y = 58; y <= 140; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / rx, ny = (y - (cy + thick)) / ry;
      if (!inSteak(nx, ny)) continue;
      for (let k = 0; k <= thick; k++) {
        setB(x, y - k, (k <= 4 || nx > 0.5) ? P.m0 : k < 12 ? P.m1 : P.m2);
      }
    }
  }

  // 2. Top seared steak surface with diamond grill marks + crisp white T-bone
  for (let y = 52; y <= 124; y++) {
    for (let x = 20; x <= 140; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (!inSteak(nx, ny)) continue;
      const g1 = Math.abs(Math.sin((x + y * 1.35) * 0.22));
      const g2 = Math.abs(Math.sin((x - y * 1.35) * 0.22));
      const isSear = g1 < 0.16 || g2 < 0.16;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let col;
      const isTopBar = ny > -0.78 && ny < -0.52 && Math.abs(nx) < 0.68;
      const isStem = ny >= -0.60 && ny < 0.78 && Math.abs(nx + 0.04) < 0.11;
      if (isTopBar || isStem) {
        col = (ny > 0.64 || (nx > 0.04 && isStem)) ? P.b0 : (ny > -0.58 && isTopBar) ? P.b1 : P.b2;
      } else if (isSear) {
        col = P.m0;
      } else {
        let mv = 0.56 - ny * 0.22 - nx * 0.20;
        if (Math.abs(nx + 0.25) < 0.2 && ny < -0.15) mv += 0.24;
        col = meatRamp[clamp(Math.floor(mv * 4.2 + dith), 0, 4)];
      }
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
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }
  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 53, by: 50, h: 35, off: 0.0, amp: 4.2 },
    { bx: 97, by: 48, h: 34, off: 2.9, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    // Melting golden butter pat perched on left side
    const bx = 55, by = 81 + melt * 2.6;
    const bh = Math.round(9 - melt * 2.2);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.4 > 12.8) continue;
        for (let h = 1; h <= bh; h++) plot(bx + dx, by + dy + h, dx > 2 ? P.y0 : P.y1);
        plot(bx + dx, by + dy, (dx < 0 && dy < 0) ? P.y3 : P.y2);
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
return tbone_steak_hi;
},
function(){
const cheese_fondue_hi = (() => {
  // チーズフォンデュ　12fps・48コマ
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
    outD: hex("#210e14"), outM: hex("#45181e"), outL: hex("#6e292e"),
    r0: hex("#4d0d13"), r1: hex("#85151a"), r2: hex("#bd2422"), r3: hex("#e34c40"), r4: hex("#ffc4ba"),
    c0: hex("#ab740c"), c1: hex("#de9f18"), c2: hex("#facb2e"), c3: hex("#fff08c"),
    f0: hex("#57627a"), f1: hex("#a6b5cf"), f2: hex("#eff4fc"),
    b0: hex("#7d4217"), b1: hex("#c98d44"), b2: hex("#f2c672")
  };
  const potRamp = [P.r0, P.r1, P.r2, P.r3, P.r4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 74, rimY = 91, rx = 51.8, ry = 20.5, botY = 138;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Short stubby red ceramic pot handle extending left
  for (let k = 0; k <= 26; k++) {
    const hx = 28 - k;
    const hy = Math.round(100 - k * 0.55);
    setB(hx, hy - 4, P.r3); setB(hx, hy - 3, P.r3);
    setB(hx, hy - 2, P.r2); setB(hx, hy - 1, P.r2);
    setB(hx, hy,     P.r2); setB(hx, hy + 1, P.r1);
    setB(hx, hy + 2, P.r1); setB(hx, hy + 3, P.r0);
    setB(hx, hy + 4, P.r0);
  }
  // 2. Round glossy red enamel fondue pot body
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(25.8, rx * (0.48 + 0.52 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 8.6 + 8.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.24;
      let pv = 0.56 - u * 0.36 - v * 0.22;
      if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.72) pv = 0.98;
      if (v > 0.82) pv = 0.08;
      setB(x, y, potRamp[clamp(Math.floor(pv * 4.2 + d), 0, 4)]);
    }
  }
  // 3. Red enamel rim oval
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd > 0.80) {
        setB(x, y, (ny < -0.15 || nx < -0.25) ? P.r4 : (ny > 0.3 && nx > 0.3 ? P.r0 : P.r3));
      }
    }
  }
  // 4. Molten brimming golden-yellow cheese pool
  const crx = rx * 0.86, cry = ry * 0.83;
  for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
    for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
      const nx = (x - cx) / crx, ny = (y - rimY) / cry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      let col = P.c2;
      if (dd > 0.85) col = P.c0;
      else if (ny > 0.3 || nx > 0.45) col = P.c1;
      else if (Math.hypot(nx + 0.3, ny + 0.2) < 0.32) col = P.c3;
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
    if (xi >= 4 && xi < size - 4 && yi >= 4 && yi < size - 4) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const lift = Math.pow(0.5 + 0.5 * Math.sin(phase - Math.PI / 2), 1.1);

    const breadX = cx + 4;
    const breadY = 49 - Math.round(lift * 14.5);

    // 5. Stretchy molten golden cheese strand from pool to bobbing bread
    for (let y = breadY + 9; y <= rimY + 2; y++) {
      const f = (y - (breadY + 9)) / Math.max(1, rimY - (breadY + 9));
      const pin = 1.0 - lift * 0.45;
      const w = (2.4 + 5.6 * Math.pow(Math.abs(f - 0.5) * 2.0, 2.2)) * pin;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w) continue;
        plot(breadX + dx, y, dx > w * 0.35 ? P.c0 : dx < -w * 0.35 ? P.c3 : P.c2);
      }
    }

    // 6. Toasted bread cube dipped in molten cheese
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        if (Math.abs(dx) > 11 && Math.abs(dy) > 9) continue;
        let col = P.b1;
        if (dy > 6 || dx > 9) col = P.b0;
        else if (dx < -4 && dy < -2) col = P.b2;
        if (dy > 1 + Math.sin(dx * 0.36) * 2.6) {
          col = dy > 6 ? P.c1 : dx < 0 ? P.c3 : P.c2;
        }
        plot(breadX + dx, breadY + dy, col);
      }
    }

    // 7. Long diagonal silver fondue fork angling cleanly up-right
    for (let s = 0; s <= 70; s++) {
      const fx = breadX + 7 + s * 1.45;
      const fy = breadY - 4 - s * 1.12;
      if (fx > size - 12 || fy < 12) break;
      if (s > 52) {
        plot(fx, fy - 2, P.r3); plot(fx, fy - 1, P.r3);
        plot(fx, fy,     P.r2); plot(fx, fy + 1, P.r2);
        plot(fx, fy + 2, P.r0);
      } else {
        plot(fx, fy - 1, P.f2);
        plot(fx, fy,     P.f2);
        plot(fx, fy + 1, P.f1);
        plot(fx + 1, fy + 2, P.f0);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cheese_fondue_hi;
},
function(){
const salmon_carpaccio_hi = (() => {
  // サーモンカルパッチョ　12fps・48コマ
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
    outD: hex("#261212"), outM: hex("#4d251e"), outL: hex("#7c4334"),
    s0: hex("#872617"), s1: hex("#c44529"), s2: hex("#ed6940"),
    s3: hex("#fc9265"), s4: hex("#ffd6bf"),
    h0: hex("#1d5e1e"), h1: hex("#429e30"), h2: hex("#85db54"),
    o0: hex("#e3ad1b"), o1: hex("#fff7b8")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 80, cy = 83;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function addPetal(pcx, pcy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 4; dy <= Math.ceil(ry) + 4; dy++) {
      for (let dx = -Math.ceil(rx) - 4; dx <= Math.ceil(rx) + 4; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const dd = lx * lx + ly * ly;
        if (dd > 1.0) continue;
        const px = Math.round(pcx + dx), py = Math.round(pcy + dy);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const i = py * size + px;
        occ[i] = 1;
        const stripe = Math.sin(lx * 7.8 + ly * 1.4);
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.25;
        let col = P.s2;
        if (dd > 0.85) col = P.s0;
        else if (stripe > 0.72) col = P.s4;
        else if (ly > 0.35 || lx > 0.45) col = dith > 0.08 ? P.s2 : P.s1;
        else if (ly < -0.2 && lx < 0.25) col = P.s3;
        baseBuf[i] = col;
      }
    }
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    addPetal(cx + Math.cos(ang) * 32.8, cy + Math.sin(ang) * 24.8, 26.2, 16.8, ang + 0.35);
  }
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.6;
    addPetal(cx + Math.cos(ang) * 14.5, cy + Math.sin(ang) * 10.6, 18.2, 12.0, ang + 0.4);
  }

  for (const [hx, hy] of [[cx, cy], [cx - 9, cy - 4], [cx + 9, cy + 4], [cx + 26, cy - 20], [cx - 29, cy + 18]]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) / 7 + Math.abs(dy) / 5 > 1.05) continue;
        const px = hx + dx, py = hy + dy;
        baseBuf[py * size + px] = dy > 1 ? P.h0 : dx < -1 ? P.h2 : P.h1;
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

  const drops = [
    [44, 64], [75, 46], [111, 60], [122, 91],
    [93, 115], [53, 111], [35, 86], [71, 75]
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const active = (t / N) * drops.length;

    // Shimmering golden olive oil droplets sparkling sequentially
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      let diff = Math.abs(active - i);
      diff = Math.min(diff, drops.length - diff);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5) plot(dx + ox, dy + oy, P.o0);
        }
      }
      if (diff < 1.2) {
        plot(dx - 1, dy - 1, P.o1); plot(dx, dy, P.o1);
        if (diff < 0.55) {
          for (let k = 1; k <= 4; k++) {
            plot(dx - k, dy, P.o1); plot(dx + k, dy, P.o1);
            plot(dx, dy - k, P.o1); plot(dx, dy + k, P.o1);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salmon_carpaccio_hi;
},
function(){
const fish_and_chips_hi = (() => {
  // フィッシュアンドチップス　12fps・48コマ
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
    outD: hex("#26130e"), outM: hex("#4d2818"), outL: hex("#7c4724"),
    b0: hex("#57290b"), b1: hex("#8f4a13"), b2: hex("#c4791e"),
    b3: hex("#e8ad38"), b4: hex("#ffd96e"), b5: hex("#fff2b8"),
    f0: hex("#945b12"), f1: hex("#db9d25"), f2: hex("#f7cf4d"),
    l0: hex("#cfa415"), l1: hex("#fae034"), l2: hex("#fff7a3"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const batterRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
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

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const fishFlake = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  function addFry(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      for (let t = -w; t <= w; t += 0.6) {
        let col = t > w * 0.4 ? P.f0 : t < -w * 0.35 ? P.f2 : P.f1;
        if (s < 2 || s > len - 2) col = P.f0;
        setB(px + nx * t, py + ny * t, col);
      }
    }
  }

  // 1. Thick-cut golden french fries
  addFry(24, 113, 68, 91, 5.4);
  addFry(31, 126, 80, 102, 5.6);
  addFry(48, 133, 97, 109, 5.6);
  addFry(71, 135, 120, 104, 5.4);
  addFry(35, 100, 80, 80, 5.2);

  // 2. Plump crispy beer-battered fried white fish fillet
  const fcx = 78, fcy = 82;
  const ca = Math.cos(-0.28), sa = Math.sin(-0.28);
  for (let y = 38; y <= 122; y++) {
    for (let x = 18; x <= 142; x++) {
      const dx = x - fcx, dy = y - fcy;
      const u = (dx * ca + dy * sa) / 55.5;
      const v = (-dx * sa + dy * ca) / 24.8;
      const taper = 0.54 + 0.48 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 0.15) / 1.15, 2)));
      const bump = 0.06 * Math.sin(u * 6.0 + v * 4.0) + (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.12;
      if (Math.abs(u) > 1.0 + bump * 0.4 || Math.abs(v) > taper + bump) continue;
      const i = y * size + x;
      occ[i] = 1;
      const flake = smoothNoise(x * 0.34, y * 0.34) * 0.65 + hash2(x, y) * 0.35;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28;
      let bv = 0.54 - v * 0.28 - u * 0.14 + (flake - 0.5) * 0.46;
      if (v > taper * 0.56 || u > 0.78) bv -= 0.28;
      baseBuf[i] = batterRamp[clamp(Math.floor(bv * 5.0 + dith), 0, 4)];
      if (flake > 0.64 && v < 0.12) fishFlake[i] = 1;
    }
  }

  // 3. Sunny yellow lemon wedge
  const lx = 120, ly = 120;
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -18; dx <= 18; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 17.6 || dy < -0.5 * dx - 3.2) continue;
      let col = P.l1;
      if (d > 14.0) col = dy > 4 ? P.l0 : P.l1;
      else if (d < 12.2 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.18) col = P.l2;
      setB(lx + dx, ly + dy, col);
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
    { bx: 53, by: 54, h: 35, off: 0.3, amp: 4.2 },
    { bx: 89, by: 48, h: 35, off: 2.9, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 30 + (t / N) * 100;

    for (let y = 42; y <= 112; y++) {
      const row = y * size;
      for (let x = Math.max(20, Math.round(shineX - 8)); x <= Math.min(138, Math.round(shineX + 8)); x++) {
        if (fishFlake[row + x]) data[row + x] = P.b5;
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
return fish_and_chips_hi;
},
function(){
const carbonara_pasta_hi = (() => {
  // カルボナーラ　12fps・48コマ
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
    outD: hex("#15111f"), outM: hex("#262236"), outL: hex("#423f59"),
    d0: hex("#1a223b"), d1: hex("#2e3b61"), d2: hex("#4d6091"), d3: hex("#8196c7"),
    p0: hex("#998249"), p1: hex("#d1b96e"), p2: hex("#f2de96"), p3: hex("#fff8d4"),
    b0: hex("#632018"), b1: hex("#ad4032"), b2: hex("#eb937f"),
    pep: hex("#211a1b"),
    y0: hex("#bf6908"), y1: hex("#eb9c12"), y2: hex("#ffcf2e"), y3: hex("#fff7bd"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const pastaRamp = [P.p0, P.p1, P.p2, P.p3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, cy = 95, rx = 64.0, ry = 34.5;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Deep indigo-slate shallow pasta plate
  for (let y = Math.round(cy + 4); y <= Math.round(cy + ry + 11); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 9.5)) / ry;
      if (nx * nx + ny * ny <= 1.0) setB(x, y, ny > 0.7 || nx > 0.45 ? P.d0 : P.d1);
    }
  }
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      let col = P.d1;
      if (dd > 0.85) col = (ny < 0.0 || nx < -0.25) ? P.d3 : P.d2;
      else if (dd > 0.74) col = P.d0;
      setB(x, y, col);
    }
  }

  // 2. Plump twirled nest of thick creamy carbonara pasta
  for (let y = 56; y <= 119; y++) {
    for (let x = 30; x <= 130; x++) {
      const nx = (x - cx) / 47.5, ny = (y - (cy - 4)) / 29.2;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const swirl = Math.sin(Math.sqrt(dd) * 18.0 + Math.atan2(ny, nx) * 2.0);
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
      let pv = 0.50 + swirl * 0.34 - ny * 0.14;
      if (dd > 0.88 || swirl < -0.58) pv = 0.06;
      setB(x, y, pastaRamp[clamp(Math.floor(pv * 3.4 + dith), 0, 3)]);
    }
  }

  // 3. Crispy diced bacon chunks (varied angle & size)
  const bacons = [
    [51, 86, 6, 4, -0.35], [105, 81, 6, 4, 0.42], [61, 105, 5, 4, 0.25],
    [98, 103, 6, 4, -0.22], [68, 69, 5, 4, 0.18], [94, 70, 5, 3, -0.45]
  ];
  for (const [bx, by, rxB, ryB, rot] of bacons) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        if (Math.abs(lx) > rxB || Math.abs(ly) > ryB) continue;
        const edge = lx > rxB - 1.5 || ly > ryB - 1.3;
        const fat = lx < -rxB + 2.2 && ly < -ryB + 2.0;
        setB(bx + dx, by + dy, edge ? P.b0 : fat ? P.b2 : P.b1);
      }
    }
  }

  // 4. Coarsely cracked black pepper specks
  for (const [px, py] of [
    [43, 95], [56, 76], [67, 97], [95, 93], [112, 91],
    [84, 110], [63, 69], [106, 97], [73, 104], [89, 76]
  ]) {
    setB(px, py, P.pep); setB(px + 1, py, P.pep);
    setB(px, py + 1, P.pep);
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
    { bx: 61, by: 54, h: 35, off: 0.2, amp: 4.2 },
    { bx: 96, by: 52, h: 35, off: 3.1, amp: 4.0 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jig = Math.sin(phase * 2) * 1.5;

    // 5. Plump glossy golden raw egg yolk gently jiggling in center
    const yy = cy - 9 + jig * 1.0;
    const ryY = 12.6 - jig * 0.45;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const nx = dx / 17.4, ny = dy / ryY;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        let col = P.y1;
        if (dd > 0.84 || ny > 0.45) col = P.y0;
        else if (ny < -0.1 && nx < 0.2) col = P.y2;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.30) * 1.2) < 0.27) col = P.y3;
        plot(cx + dx, yy + dy, col);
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
return carbonara_pasta_hi;
},
function(){
const margherita_pizza_hi = (() => {
  // マルゲリータピザ　12fps・48コマ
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
    outD: hex("#26120e"), outM: hex("#4d2518"), outL: hex("#7c4324"),
    c0: hex("#4a200e"), c1: hex("#823e18"), c2: hex("#bd6e2a"),
    c3: hex("#e3a349"), c4: hex("#ffd580"),
    s0: hex("#7c120e"), s1: hex("#c42318"), s2: hex("#eb442a"),
    m0: hex("#b5b8c7"), m1: hex("#f0ecdf"), m2: hex("#ffffff"),
    b0: hex("#1a571e"), b1: hex("#3b992e"), b2: hex("#78d14b"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const cx = 80, cy = 96, rx = 64.5, ry = 36.5;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const mozzMask = new Uint8Array(size * size);

  function setB(x, y, col, isMozz) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
    mozzMask[i] = isMozz || 0;
  }

  // 1. Thick crispy bottom rim depth of wood-fired pizza
  for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 11); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / rx, ny = (y - (cy + 9.2)) / ry;
      if (nx * nx + ny * ny <= 1.0) setB(x, y, (ny > 0.72 || nx > 0.5) ? P.c0 : P.c1);
    }
  }
  // 2. Puffy blistered golden cornicione outer crust ring
  for (let y = Math.round(cy - ry - 2); y <= Math.round(cy + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const ang = Math.atan2(ny, nx);
      const puff = 0.03 * Math.sin(ang * 10.0);
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + puff) continue;
      if (d > 0.78) {
        const blister = Math.sin(ang * 9.0 + Math.sin(ang * 4.0) * 1.2) * 0.5 + Math.cos(d * 22.0 + ang * 3.0) * 0.5;
        const rimRound = Math.sin(((d - 0.78) / 0.24) * Math.PI);
        const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25;
        let col = P.c2;
        if (ny > 0.36 || nx > 0.54) col = blister > 0.56 ? P.c0 : P.c1;
        else if (blister > 0.72 && d > 0.82) col = P.c0;
        else if (rimRound > 0.65 && ny < 0.08 && nx < 0.32) col = P.c4;
        else if (rimRound > 0.35 && ny < 0.26) col = dith > -0.05 ? P.c3 : P.c2;
        else col = dith > 0.12 ? P.c2 : P.c1;
        setB(x, y, col);
      }
    }
  }
  // 3. Vibrant crushed tomato sauce base
  const srx = rx * 0.80, sry = ry * 0.79;
  for (let y = Math.round(cy - sry - 1); y <= Math.round(cy + sry + 1); y++) {
    for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
      const nx = (x - cx) / srx, ny = (y - cy) / sry;
      if (nx * nx + ny * ny > 1.0) continue;
      const swirl = Math.sin(nx * 6.0 + ny * 5.0);
      setB(x, y, nx * nx + ny * ny > 0.86 ? P.s0 : swirl > 0.35 ? P.s2 : P.s1);
    }
  }
  // 4. Five plump melted white mozzarella medallions
  for (const [mx, my, mrx, mry] of [
    [cx - 24, cy - 9, 13.8, 8.8], [cx + 22, cy - 11, 13.4, 8.4],
    [cx - 26, cy + 11, 12.8, 8.0], [cx + 22, cy + 11, 13.4, 8.2],
    [cx, cy, 14.4, 9.2]
  ]) {
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const lx = dx / mrx, ly = dy / mry;
        const dd = lx * lx + ly * ly;
        if (dd > 1.0) continue;
        let col = P.m1;
        if (dd > 0.82 && ly > 0) col = P.m0;
        else if (ly < -0.25 && lx < 0.25) col = P.m2;
        setB(mx + dx, my + dy, col, ly < 0.2 ? 1 : 0);
      }
    }
  }
  // 5. Five fresh emerald green basil leaves
  for (const [bx, by, rot] of [
    [cx - 4, cy - 2, -0.3], [cx + 4, cy + 4, 0.5],
    [cx - 20, cy + 2, 0.2], [cx + 22, cy, -0.4], [cx, cy - 18, 0.1]
  ]) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const lx = (dx * ca + dy * sa) / 8.4;
        const ly = (-dx * sa + dy * ca) / 4.8;
        if (lx * lx + ly * ly > 1.0) continue;
        setB(bx + dx, by + dy, ly > 0.35 ? P.b0 : lx < -0.15 ? P.b2 : P.b1, 0);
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

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }
  const wisps = [
    { bx: 62, by: 56, h: 35, off: 0.2, amp: 4.4 },
    { bx: 96, by: 54, h: 35, off: 2.8, amp: 4.2 }
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 30 + (t / N) * 100;

    for (let y = 72; y <= 118; y++) {
      const row = y * size;
      for (let x = Math.max(24, Math.round(shineX - 6)); x <= Math.min(136, Math.round(shineX + 6)); x++) {
        if (mozzMask[row + x]) data[row + x] = P.m2;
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
return margherita_pizza_hi;
}
]);
