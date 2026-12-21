window.pixelBatch("2161-hi",[
function(){
const beefbowl_hi = (() => {
  // 牛丼　12fps・48コマ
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
    outD: hex("#1a1324"), outM: hex("#2b1e36"), outL: hex("#45334a"),
    // Deep indigo vertical-striped ceramic bowl
    b0: hex("#101736"), b1: hex("#1a2654"), b2: hex("#263b7a"),
    b3: hex("#3b58a3"), b4: hex("#6386c7"), b5: hex("#a1c0e8"),
    // Cream ceramic stripes / inner rim
    c0: hex("#9ca1b8"), c1: hex("#c7cadb"), c2: hex("#e4e6ef"), c3: hex("#fcfaf4"),
    // Rice
    r0: hex("#b7bcc9"), r1: hex("#d9dde5"), r2: hex("#eff0f2"), r3: hex("#fffdf5"),
    // Beef slices & glossy soy tare
    m0: hex("#361510"), m1: hex("#572217"), m2: hex("#7c331e"),
    m3: hex("#a14928"), m4: hex("#c46537"), m5: hex("#de8a50"),
    m6: hex("#f2b67c"), m7: hex("#ffeac2"),
    // Caramelized golden onions
    o0: hex("#8c5514"), o1: hex("#b8791f"), o2: hex("#de9f35"),
    o3: hex("#f5c65c"), o4: hex("#ffe696"), o5: hex("#fff8d4"),
    // Steam
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const blueRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5];
  const creamRamp = [P.c0, P.c1, P.c2, P.c3];
  const riceRamp = [P.r0, P.r1, P.r2, P.r3];
  const beefRamp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6, P.m7];
  const onionRamp = [P.o0, P.o1, P.o2, P.o3, P.o4, P.o5];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, rimY = 82, rx = 62, botY = 140;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setBase(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Foot ring
  for (let y = botY - 12; y <= botY; y++) {
    const t = (y - (botY - 12)) / 12;
    const hw = 30 - t * 3.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
      let v = 0.45 - u * 0.35 - (y > botY - 3 ? 0.35 : 0) - (y < botY - 9 ? 0.30 : 0);
      setBase(x, y, blueRamp[clamp(Math.floor(v * 5 + d), 0, 5)]);
    }
  }

  // 2. Back inner rim arch
  for (let y = rimY - 26; y <= rimY + 6; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / 24;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && ny < 0.12) {
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
        if (dd > 0.85) setBase(x, y, creamRamp[clamp(Math.floor((0.75 - nx * 0.25) * 3 + d), 0, 3)]);
        else if (dd > 0.72) setBase(x, y, P.b1);
        else setBase(x, y, creamRamp[clamp(Math.floor((0.35 - nx * 0.18) * 3 + d), 0, 3)]);
      }
    }
  }

  // 3. Outer curved donburi body with perspective vertical indigo stripes & cream glaze rim
  for (let y = rimY - 2; y <= botY - 9; y++) {
    const v = (y - (rimY - 2)) / (botY - 9 - (rimY - 2));
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.25)));
    const hw = Math.max(28, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const rimArc = rimY + 19.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y < rimArc) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      const ang = Math.asin(clamp(u, -1, 1));
      const stripe = Math.sin(ang * 10.5);
      const isCream = stripe > 0.50;
      const lit = 0.55 - u * 0.44 - v * 0.26;
      const gloss = (u > -0.66 && u < -0.50 && v > 0.14 && v < 0.72) ? 0.34 : 0;

      if (y < rimArc + 4.8) {
        setBase(x, y, creamRamp[clamp(Math.floor((0.82 - u * 0.28) * 3 + d), 0, 3)]);
      } else if (isCream) {
        setBase(x, y, creamRamp[clamp(Math.floor((lit + 0.28 + gloss) * 3 + d), 0, 3)]);
      } else {
        const deep = stripe < -0.55 ? -0.14 : 0;
        setBase(x, y, blueRamp[clamp(Math.floor((lit + deep + gloss) * 5 + d), 0, 5)]);
      }
    }
  }

  // 4. Steamed white rice mound peeking around bowl edges
  for (let y = rimY - 26; y <= rimY + 20; y++) {
    for (let x = cx - 56; x <= cx + 56; x++) {
      const nx = (x - cx) / 56;
      const ny = (y - (rimY + 2)) / 27;
      const rimArc = rimY + 19.0 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.96));
      if (y >= rimArc) continue;
      if (nx * nx + ny * ny > 0.96) continue;
      const g = Math.sin(x * 0.62 + Math.cos(y * 0.48) * 1.4) + Math.cos(y * 0.78 - x * 0.22);
      const lit = clamp(0.62 + g * 0.22 - ny * 0.25 - nx * 0.12, 0, 1);
      setBase(x, y, riceRamp[clamp(Math.floor(lit * 3 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.3), 0, 3)]);
    }
  }

  // Precompute topping geometry mask & shading metadata so only tare glint moves per frame!
  const topCol = new Uint32Array(size * size);
  const topGloss = new Uint8Array(size * size); // 1 = beef lit, 2 = onion lit
  const topOcc = new Uint8Array(size * size);
  const rimLimit = x => rimY + 18.0 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 59.0, 2) * 0.95));

  function putTop(x, y, col, glossKind) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    if (yi >= rimLimit(xi)) return;
    const i = yi * size + xi;
    occ[i] = 1;
    topOcc[i] = 1;
    topCol[i] = col;
    topGloss[i] = glossKind;
  }

  function addBeef(x0, y0, xm, ym, x1, y1, w, idx) {
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * xm + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * ym + t * t * y1;
      const ww = w * (0.66 + 0.38 * Math.sin(t * Math.PI));
      const ri = Math.ceil(ww + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > ww) continue;
          const f = Math.sin(t * 7.5 + idx * 1.9 + dx * 0.22);
          const fiber = (hash2(Math.round(px + dx), Math.round(py + dy)) - 0.5) * 0.14;
          let val = 0.50 - (dy / ww) * 0.36 + f * 0.16 + fiber;
          if (d > ww - 2.0 && dy > 0) val = 0.10;
          const dith = (bayer[Math.round(py + dy) & 3][Math.round(px + dx) & 3] / 16 - 0.5) * 0.10;
          putTop(px + dx, py + dy, beefRamp[clamp(Math.floor(val * 6.2 + dith), 0, 6)], dy < 0.8 && f > -0.15 ? 1 : 0);
        }
      }
    }
  }

  function addOnion(x0, y0, xm, ym, x1, y1, w, idx) {
    const steps = 56;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * xm + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * ym + t * t * y1;
      const ww = w * (0.65 + 0.38 * Math.sin(t * Math.PI));
      const ri = Math.ceil(ww + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > ww) continue;
          let val = 0.56 - (dy / ww) * 0.38 + (idx % 2 === 0 ? 0.08 : 0);
          if (d > ww - 1.6 && dy > 0.3) val = 0.08;
          const dith = (bayer[Math.round(py + dy) & 3][Math.round(px + dx) & 3] / 16 - 0.5) * 0.10;
          putTop(px + dx, py + dy, onionRamp[clamp(Math.floor(val * 4.5 + dith), 0, 4)], dy < 0.6 ? 2 : 0);
        }
      }
    }
  }

  // Lush overlapping simmered beef & translucent golden onion mound
  addBeef(cx - 46, rimY - 5, cx - 22, rimY - 27, cx + 4, rimY - 16, 8.8, 1);
  addOnion(cx - 14, rimY - 22, cx + 9, rimY - 35, cx + 36, rimY - 20, 5.2, 2);
  addBeef(cx + 6, rimY - 18, cx + 32, rimY - 29, cx + 51, rimY - 7, 8.8, 3);
  addOnion(cx - 40, rimY - 2, cx - 18, rimY - 20, cx + 7, rimY - 9, 5.4, 4);
  addBeef(cx - 27, rimY - 2, cx - 2, rimY - 25, cx + 27, rimY - 9, 9.4, 5);
  addOnion(cx - 4, rimY - 11, cx + 20, rimY - 22, cx + 42, rimY - 2, 5.2, 6);
  addBeef(cx - 42, rimY + 4, cx - 20, rimY - 11, cx + 2, rimY + 4, 8.2, 7);
  addBeef(cx + 0, rimY + 2, cx + 22, rimY - 13, cx + 45, rimY + 4, 8.2, 8);
  addOnion(cx - 22, rimY - 4, cx - 2, rimY - 16, cx + 18, rimY - 2, 5.0, 9);
  addBeef(cx - 13, rimY + 4, cx + 4, rimY - 7, cx + 25, rimY + 7, 7.0, 10);
  addOnion(cx - 25, rimY - 18, cx - 4, rimY - 29, cx + 16, rimY - 18, 4.8, 11);

  for (let i = 0; i < size * size; i++) {
    if (topOcc[i]) baseBuf[i] = topCol[i];
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 || x > 120 ? P.outD : y < 60 ? P.outL : P.outM;
      }
    }
  }

  const strands = [
    { bx: 54, by: 54, h: 36, off: 0.0, amp: 4.4 },
    { bx: 82, by: 48, h: 39, off: 2.1, amp: 5.0 },
    { bx: 108, by: 56, h: 33, off: 4.2, amp: 4.0 }
  ];

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6) {
      if (!data[yi * size + xi]) data[yi * size + xi] = col;
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = cx - 40 + (0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 84;

    // Moving glossy soy-tare glint sweeping across beef & caramelized onions
    for (let y = 46; y < 102; y++) {
      const row = y * size;
      for (let x = 28; x < 134; x++) {
        const g = topGloss[row + x];
        if (!g) continue;
        const d = Math.abs((x - shineX) * 0.72 + (y - (rimY - 14)) * 0.55);
        if (d < 4.5) {
          data[row + x] = d < 2.2 ? (g === 2 ? P.o5 : P.m7) : (g === 2 ? P.o4 : P.m6);
        }
      }
    }

    // Three slender curling opaque steam wisps rising smoothly
    for (const st of strands) {
      const riseShift = ((t + st.off * 8) % N) / N;
      const startY = st.by - Math.round(riseShift * 6);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(startY - k);
        if (y < 14) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        plotSteam(x, y, u > 0.55 ? P.st0 : P.st1);
        if (u < 0.65) plotSteam(x + 1, y, u < 0.32 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st0);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beefbowl_hi;
},
function(){
const ochazuke_hi = (() => {
  // お茶漬け　12fps・48コマ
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
    outD: hex("#1a1f26"), outM: hex("#283a38"), outL: hex("#3b544e"),
    cel0: hex("#2c4a46"), cel1: hex("#426e65"), cel2: hex("#5e9487"),
    cel3: hex("#82b8a8"), cel4: hex("#add7c8"), cel5: hex("#d7efe6"), cel6: hex("#f4faf7"),
    clay0: hex("#82755f"), clay1: hex("#a89a81"), clay2: hex("#cebfa5"),
    tea0: hex("#6a8f49"), tea1: hex("#8ab35c"), tea2: hex("#a9cf72"),
    tea3: hex("#c7e494"), tea4: hex("#e1f4bd"), tea5: hex("#f6fee2"),
    r0: hex("#acb8ab"), r1: hex("#cfd9ce"), r2: hex("#eaefe6"), r3: hex("#fcfdf6"),
    n0: hex("#101b14"), n1: hex("#1d3023"), n2: hex("#345036"), n3: hex("#547551"),
    a0: hex("#995c1c"), a1: hex("#cc882d"), a2: hex("#f0ba4f"), a3: hex("#ffdf84"), a4: hex("#fff5c2")
  };
  const celRamp = [P.cel0, P.cel1, P.cel2, P.cel3, P.cel4, P.cel5, P.cel6];
  const teaRamp = [P.tea0, P.tea1, P.tea2, P.tea3, P.tea4, P.tea5];
  const riceRamp = [P.r0, P.r1, P.r2, P.r3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 74, rx = 62, ry = 30, botY = 128;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setBase(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Unglazed warm clay shallow foot ring
  for (let y = botY - 9; y <= botY; y++) {
    const t = (y - (botY - 9)) / 9;
    const hw = 27 - t * 2.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setBase(x, y, y > botY - 2 || u > 0.35 ? P.clay0 : u < -0.35 ? P.clay2 : P.clay1);
    }
  }

  // 2. Exterior shallow fluted celadon ceramic bowl
  for (let y = rimY; y <= botY - 7; y++) {
    const v = (y - rimY) / (botY - 7 - rimY);
    const curve = Math.pow(Math.max(0, 1 - v * v), 0.52);
    const hw = Math.max(27, rx * curve);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      const flute = Math.sin(Math.asin(clamp(u, -1, 1)) * 12) * 0.08;
      let cv = 0.56 - u * 0.42 - v * 0.22 + flute;
      if (u > -0.68 && u < -0.50 && v > 0.15 && v < 0.65) cv += 0.24;
      setBase(x, y, celRamp[clamp(Math.floor(cv * 6 + d), 0, 6)]);
    }
  }

  // 3. Celadon rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd >= 0.77) {
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
        let cv = 0.72 - nx * 0.28 - ny * 0.18 + (dd > 0.93 && ny > 0.2 ? -0.35 : 0);
        setBase(x, y, celRamp[clamp(Math.floor(cv * 6 + d), 0, 6)]);
      } else if (dd < 0.77 && dd >= 0.66) {
        setBase(x, y, ny < 0 ? P.cel1 : P.cel2);
      }
    }
  }

  // Precompute selective outline around static bowl
  const bowlSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) bowlSprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        bowlSprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  // Precompute mound of white rice + shredded nori sitting on top
  const riceBuf = new Uint32Array(size * size);
  const riceOcc = new Uint8Array(size * size);
  for (let y = rimY - 26; y <= rimY + 12; y++) {
    for (let x = cx - 32; x <= cx + 32; x++) {
      const nx = (x - cx) / 32;
      const ny = (y - (rimY + 1)) / 27;
      if (ny > 0.34 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92))) continue;
      const dome = nx * nx + (ny < 0 ? ny * ny * 0.95 : ny * ny * 1.9);
      if (dome > 0.92) continue;
      const i = y * size + x;
      riceOcc[i] = 1;
      const g = Math.sin(x * 0.66 + Math.sin(y * 0.52) * 1.1) + Math.cos(y * 0.85 - x * 0.24);
      let rv = 0.60 + g * 0.22 - nx * 0.14 - ny * 0.18;
      if (y > rimY + 4) rv -= 0.32;
      if (dome > 0.78) rv -= 0.20;
      riceBuf[i] = riceRamp[clamp(Math.floor(rv * 3 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.28), 0, 3)];
    }
  }

  // Crisp shredded nori seaweed strips criss-crossed atop rice
  const noriStrips = [
    [cx - 14, rimY - 22, cx + 3, rimY - 20],
    [cx - 5, rimY - 24, cx + 12, rimY - 15],
    [cx - 18, rimY - 16, cx - 2, rimY - 8],
    [cx + 0, rimY - 15, cx + 16, rimY - 11],
    [cx - 10, rimY - 10, cx + 6, rimY - 4],
    [cx - 3, rimY - 22, cx + 4, rimY - 9],
    [cx - 14, rimY - 19, cx + 2, rimY - 11]
  ];
  for (let s = 0; s < noriStrips.length; s++) {
    const [x0, y0, x1, y1] = noriStrips[s];
    for (let k = 0; k <= 34; k++) {
      const u = k / 34;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (s % 2 === 0 ? -2.0 : 1.6));
      riceBuf[py * size + px] = (k % 7 === 1) ? P.n3 : (k % 3 === 0 ? P.n2 : P.n1);
      riceBuf[(py + 1) * size + px] = P.n0;
      riceBuf[(py + 2) * size + px] = P.n0;
    }
  }

  const riceSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (riceOcc[i]) riceSprite[i] = riceBuf[i];
      else if ((riceOcc[i - 1] || riceOcc[i + 1] || riceOcc[i - size] || riceOcc[i + size]) && y < rimY + 2) {
        riceSprite[i] = P.outM;
      }
    }
  }

  const arare = [
    { x: cx - 35, y: rimY - 4, p: 0.0 },
    { x: cx - 33, y: rimY + 11, p: 1.7 },
    { x: cx - 15, y: rimY + 15, p: 3.1 },
    { x: cx + 20, y: rimY + 14, p: 4.5 },
    { x: cx + 36, y: rimY + 5, p: 2.3 },
    { x: cx + 33, y: rimY - 8, p: 5.2 },
    { x: cx - 24, y: rimY - 13, p: 0.9 }
  ];

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  const teaRx = 51.5, teaRy = 23.5;

  return function(frame = 0) {
    data.set(bowlSprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const rp1 = (t / N) % 1.0;
    const rp2 = ((t / N) + 0.5) % 1.0;
    const rad1 = 0.42 + rp1 * 0.54;
    const rad2 = 0.42 + rp2 * 0.54;

    // Animated translucent pale matcha-green tea broth with expanding ripples
    for (let y = Math.round(rimY - teaRy); y <= Math.round(rimY + teaRy); y++) {
      const ny = (y - rimY) / teaRy;
      const row = y * size;
      for (let x = Math.round(cx - teaRx); x <= Math.round(cx + teaRx); x++) {
        const nx = (x - cx) / teaRx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let tv = 0.42 - ny * 0.16 - nx * 0.08;
        if (d > 0.88) tv -= 0.25;
        if ((Math.abs(d - rad1) < 0.036 && rp1 < 0.88) || (Math.abs(d - rad2) < 0.032 && rp2 < 0.88)) {
          tv = ny < 0.15 ? 0.96 : 0.78;
        } else if (ny > 0.25 && nx < -0.25 && d > 0.66 && d < 0.78) {
          tv = 0.75;
        }
        data[row + x] = teaRamp[clamp(Math.floor(tv * 5 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.22), 0, 5)];
      }
    }

    // Stamp rice mound + nori
    for (let y = rimY - 27; y <= rimY + 13; y++) {
      const row = y * size;
      for (let x = cx - 33; x <= cx + 33; x++) {
        const c = riceSprite[row + x];
        if (c) data[row + x] = c;
      }
    }

    // Floating toasted golden arare crackers bobbing softly on the ripples
    for (const k of arare) {
      const bob = Math.round(Math.sin(phase * 2 + k.p) * 1.7);
      const ax = k.x, ay = k.y + bob;
      for (let dx = -4; dx <= 4; dx++) plot(ax + dx, ay + 4, P.tea0);
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 6.5 > 1.0) continue;
          const col = dy > 1 ? P.a0 : dx < 0 && dy < 0 ? (Math.sin(phase * 2 + k.p) > 0.35 ? P.a4 : P.a3) : P.a2;
          plot(ax + dx, ay + dy, col);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ochazuke_hi;
},
function(){
const yakisoba_hi = (() => {
  // 焼きそば　12fps・48コマ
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
    outD: hex("#21141e"), outM: hex("#382328"), outL: hex("#543d44"),
    p0: hex("#7c8aa8"), p1: hex("#a5b2cc"), p2: hex("#ccd4e5"),
    p3: hex("#e8edf5"), p4: hex("#fffdf8"),
    n0: hex("#3d1810"), n1: hex("#632b16"), n2: hex("#8c441f"),
    n3: hex("#b5622a"), n4: hex("#d6843c"), n5: hex("#ebaa5d"),
    n6: hex("#ffd89b"), n7: hex("#fff1d0"),
    c0: hex("#386a18"), c1: hex("#5d9922"), c2: hex("#88c432"),
    c3: hex("#b8e65a"), c4: hex("#e0fc9a"),
    k0: hex("#992c0e"), k1: hex("#cf5016"), k2: hex("#f28228"), k3: hex("#ffbb63"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const plateRamp = [P.p0, P.p1, P.p2, P.p3, P.p4];
  const noodRamp = [P.n0, P.n1, P.n2, P.n3, P.n4, P.n5, P.n6, P.n7];
  const cabRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
  const carRamp = [P.k0, P.k1, P.k2, P.k3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, plateY = 99, rx = 64, ry = 32;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const noodGloss = new Uint8Array(size * size);

  function setBase(x, y, col, g) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
    noodGloss[i] = g || 0;
  }

  // 1. White oval ceramic plate (underside + beveled top rim)
  for (let y = plateY + 4; y <= Math.round(plateY + ry + 11.5); y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (plateY + 9.5)) / ry;
      if (nx * nx + ny * ny <= 1.0) {
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
        setBase(x, y, plateRamp[clamp(Math.floor((0.45 - nx * 0.25 - (ny > 0.72 ? 0.35 : 0)) * 4 + d), 0, 4)], 0);
      }
    }
  }
  for (let y = Math.round(plateY - ry); y <= Math.round(plateY + ry); y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - plateY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd > 1.0) continue;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      let pv = 0.78 - nx * 0.18;
      if (dd > 0.87) pv = ny < 0.1 || nx < -0.2 ? 0.98 : 0.65;
      else if (dd > 0.70) pv = ny < 0 ? 0.48 : 0.68;
      if (ny > 0.58 && dd > 0.78 && dd < 0.92) pv = 0.98;
      setBase(x, y, plateRamp[clamp(Math.floor(pv * 4 + d), 0, 4)], 0);
    }
  }

  // 2. Dark sauce-mound base under noodles
  const moundY = 86;
  for (let y = moundY - 39; y <= moundY + 23; y++) {
    for (let x = cx - 51; x <= cx + 51; x++) {
      const nx = (x - cx) / 51, ny = (y - (moundY - 3)) / 34;
      if (ny > 0.74 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))) continue;
      const hill = nx * nx + Math.pow(ny < 0 ? ny * 0.98 : ny * 1.32, 2);
      const lump = Math.sin(x * 0.25) * 0.07 + Math.cos(x * 0.42 + y * 0.2) * 0.05;
      if (hill + lump <= 0.96) {
        setBase(x, y, ny > 0.42 ? P.n0 : P.n1, 0);
      }
    }
  }

  // 3. Thick sinuous overlapping yakisoba noodle strands
  const strands = [
    [-42,  4, -22,-11,  -4,  4, 15, -7],
    [-38, -5, -15,-22,   4, -7, 29,-20],
    [-29,-18,  -9,-31,  13,-18, 33, -7],
    [-44, 11, -20,  4,   2, 18, 31,  9],
    [-26, 15,  -4,  4,  18, 18, 42,  7],
    [-18,-26,   0,-35,  20,-24, 35,-11],
    [ -7,-18,  11,-29,  29,-13, 44, -2],
    [-35,  0, -11,-13,   9,  2, 38, -7],
    [-20,  7,   2, -4,  22,  9, 42,  0],
    [-42,  2, -29,-15, -11, -2,  9,-13],
    [-31, 13, -13, -2,   7, 11, 24,  2],
    [-13, -9,   4,-22,  24, -7, 40,  4],
    [-22,-22,  -4,-15,  13,-31, 29,-20],
    [-38,  9, -22, 18,  -2,  4, 20, 15],
    [  4, 13,  20,  2,  33, 11, 44,  4],
    [ -9, -2,   9,-13,  26,  0, 38, -9]
  ];
  for (let s = 0; s < strands.length; s++) {
    const a = strands[s];
    const steps = 68;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, mt = 1 - u;
      const px = cx + mt * mt * mt * a[0] + 3 * mt * mt * u * a[2] + 3 * mt * u * u * a[4] + u * u * u * a[6];
      const py = moundY + mt * mt * mt * a[1] + 3 * mt * mt * u * a[3] + 3 * mt * u * u * a[5] + u * u * u * a[7] + Math.sin(u * Math.PI * 3 + s) * 2.6;
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx * 0.7, dy);
          if (d > 3.6) continue;
          let nv = 0.50 - dy * 0.14;
          if (dy > 2) nv = 0.08;
          else if (dy < -1) nv += 0.22;
          const dith = (bayer[Math.round(py + dy) & 3][Math.round(px + dx) & 3] / 16 - 0.5) * 0.10;
          setBase(px + dx, py + dy, noodRamp[clamp(Math.floor(nv * 6 + dith), 0, 6)], dy < 0.2 && d < 2.2 ? 1 : 0);
        }
      }
    }
  }

  // 4. Crisp ruffled yellow-green cabbage chunks & julienned carrot strips
  const cabbages = [
    { x: cx - 26, y: moundY - 7, w: 8.2, h: 6.0, rot: -0.35 },
    { x: cx + 16, y: moundY - 18, w: 7.8, h: 5.5, rot: 0.42 },
    { x: cx + 24, y: moundY + 7, w: 7.2, h: 5.0, rot: -0.25 },
    { x: cx - 2, y: moundY - 24, w: 6.8, h: 4.8, rot: 0.25 },
    { x: cx - 7, y: moundY + 9, w: 6.6, h: 4.6, rot: 0.35 }
  ];
  for (const cb of cabbages) {
    const ca = Math.cos(cb.rot), sa = Math.sin(cb.rot);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const ruff = Math.sin(lx * 0.65 + ly * 0.55) * 1.1;
        if (Math.abs(lx) > cb.w + ruff || Math.abs(ly) > cb.h + ruff * 0.6) continue;
        const edge = Math.abs(lx) > cb.w - 1.5 || Math.abs(ly) > cb.h - 1.5;
        let cv = edge && dy >= 0 ? 0.12 : 0.46 - ly / (cb.h * 2.2);
        if (Math.abs(lx + ly * 0.4) < 1.1 && ly < cb.h * 0.5) cv = 0.96;
        setBase(cb.x + dx, cb.y + dy, cabRamp[clamp(Math.floor(cv * 4), 0, 4)], 0);
      }
    }
  }
  const carrots = [
    [cx - 18, moundY - 18, cx - 2, moundY - 11],
    [cx + 2, moundY - 4, cx + 18, moundY - 9],
    [cx - 35, moundY + 4, cx - 20, moundY + 9],
    [cx + 11, moundY + 11, cx + 29, moundY + 7],
    [cx + 24, moundY - 11, cx + 38, moundY - 2]
  ];
  for (const [x0, y0, x1, y1] of carrots) {
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      setBase(px, py + 2, P.k0, 0);
      setBase(px, py + 1, P.k1, 0);
      setBase(px, py, u > 0.2 && u < 0.72 ? P.k3 : P.k2, 0);
      setBase(px, py - 1, P.k2, 0);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 112 ? P.outD : y < 60 ? P.outM : P.outL;
      }
    }
  }

  const wisps = [
    { bx: 53, by: 54, h: 35, off: 0.2, amp: 4.4 },
    { bx: 80, by: 45, h: 33, off: 2.4, amp: 4.8 },
    { bx: 107, by: 57, h: 33, off: 4.5, amp: 4.0 }
  ];

  function plotSteam(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi < size - 6 && yi >= 10 && yi < size - 6 && !data[yi * size + xi]) {
      data[yi * size + xi] = col;
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = cx - 40 + (0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 80;

    for (let y = 46; y < 110; y++) {
      const row = y * size;
      for (let x = 28; x < 134; x++) {
        if (!noodGloss[row + x]) continue;
        const d = Math.abs((x - shineX) * 0.78 + (y - (moundY - 10)) * 0.5);
        if (d < 5.5) data[row + x] = d < 2.6 ? P.n7 : P.n6;
      }
    }

    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.70 && ((k + Math.round(t / 2)) & 1) === 0) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        plotSteam(x, y, u > 0.56 ? P.st0 : P.st1);
        if (u < 0.65) plotSteam(x + 1, y, u < 0.34 ? P.st2 : P.st1);
        if (u < 0.42) plotSteam(x + 2, y, P.st0);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yakisoba_hi;
},
function(){
const sashimi_hi = (() => {
  // 刺身　12fps・48コマ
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
    outD: hex("#260c18"), outM: hex("#451422"), outL: hex("#6c202e"),
    s0: hex("#420b18"), s1: hex("#631120"), s2: hex("#871828"), s3: hex("#ab2132"),
    r0: hex("#b82433"), r1: hex("#d1303d"), r2: hex("#e6464f"),
    r3: hex("#f5686b"), r4: hex("#fc9190"), r5: hex("#ffc0ba"),
    r6: hex("#ffe3df"), white: hex("#fffbf7")
  };
  const topRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6];
  const sideRamp = [P.s0, P.s1, P.s2, P.s3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const cx = 79, cy = 78;
  const ux = 0.84, uy = -0.54;
  const nx = 0.54, ny = 0.84;
  const halfLen = 63.0;
  const thickDepth = 22.0;

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const flexAmt = Math.sin(phase) * 5.2;
    const sheenPos = (t / N) * 1.35 - 0.18;

    // Precompute spine and taper across length u in [-1..1]
    const nU = 110;
    // 1. Thick ruby-maroon vertical side wall
    for (let iu = -nU; iu <= nU; iu++) {
      const u = iu / nU;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 27.0 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      const endX = Math.round(bx + hw * nx);
      const endY = Math.round(by + hw * ny);
      for (let d = 0; d <= thickDepth; d++) {
        const px = Math.round(endX + d * 0.18);
        const py = Math.round(endY + d);
        if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
        const i = py * size + px;
        occ[i] = 1;
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14;
        let sv = 0.55 - (d / thickDepth) * 0.65 + (Math.sin(iu * 0.25 + d * 0.15) > 0.7 ? -0.20 : 0);
        grid[i] = sideRamp[clamp(Math.floor(sv * 3.5 + dith), 0, 3)];
      }
      // Small lower right rounded wall fill for full hand-sliced bevel
      if (u > -0.96) {
        const px2 = Math.round(bx - hw * nx);
        const py2 = Math.round(by - hw * ny);
        for (let k = 0; k < 2; k++) {
          const i2 = (py2 + k) * size + px2;
          if (px2 >= 4 && px2 < size - 4 && py2 + k >= 4 && py2 + k < size - 4 && !occ[i2]) {
            occ[i2] = 1;
            grid[i2] = P.r3;
          }
        }
      }
    }

    // 2. Moist rich akami top cut face with delicate pale diagonal sinew striations & wet sheen
    for (let iu = -nU; iu <= nU; iu++) {
      const u = iu / nU;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 27.0 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      const su = (u + 1) * 0.5;
      const ivMax = Math.ceil(hw);
      for (let iv = -ivMax; iv <= ivMax; iv++) {
        const v = iv / Math.max(1, hw);
        const px = Math.round(bx + iv * nx);
        const py = Math.round(by + iv * ny);
        if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
        const i = py * size + px;
        occ[i] = 1;
        const dith = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.10;

        let val = 0.36 - v * 0.26 + (u < -0.45 && v > 0.2 ? -0.14 : 0);
        if (v < -0.78) val += 0.22;

        // Soft organic diagonal sinew striations
        const sinew = u * 4.2 + v * 1.25 + Math.sin(v * 2.6 + u * 0.7) * 0.24;
        const sm = sinew - Math.floor(sinew);
        if (Math.abs(u) < 0.89 && Math.abs(v) < 0.89) {
          const ds = Math.abs(sm - 0.5);
          if (ds < 0.046) val = v < 0.12 ? 0.82 : 0.68;
          else if (ds < 0.095 && v < 0.05) val += 0.16;
        }

        // Crisp sweeping wet glossy sheen
        const sheenDist = Math.abs(su - sheenPos + v * 0.16);
        let col;
        if (sheenPos > -0.1 && sheenPos < 1.15 && sheenDist < 0.046 && v < 0.46) {
          col = P.white;
        } else if (sheenPos > -0.1 && sheenPos < 1.15 && sheenDist < 0.105 && v < 0.58) {
          col = P.r6;
        } else {
          if (sheenPos > -0.1 && sheenPos < 1.15 && sheenDist < 0.16 && v < 0.25) val += 0.18;
          col = topRamp[clamp(Math.floor(val * 6 + dith), 0, 6)];
        }
        grid[i] = col;
      }
      // Thin dark-ruby bevel lip separating top face from thick side wall
      const lipX = Math.round(bx + hw * nx);
      const lipY = Math.round(by + hw * ny) + 1;
      if (lipX >= 4 && lipX < size - 4 && lipY >= 4 && lipY < size - 4) {
        grid[lipY * size + lipX] = P.s0;
      }
    }

    // 3. Fast selective chromatic outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) {
          data[i] = grid[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 86 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sashimi_hi;
},
function(){
const cornsoup_hi = (() => {
  // コーンポタージュ　12fps・48コマ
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
    outD: hex("#1d1a2c"), outM: hex("#32344d"), outL: hex("#545b78"),
    c0: hex("#6e7a99"), c1: hex("#99a6c4"), c2: hex("#c4cee0"),
    c3: hex("#e1e6f0"), c4: hex("#f2f4f8"), c5: hex("#fffef8"),
    s0: hex("#b06e10"), s1: hex("#d6941b"), s2: hex("#f0b829"),
    s3: hex("#ffd54a"), s4: hex("#ffe780"),
    cr0: hex("#fff0bd"), cr1: hex("#fffbe8"),
    k0: hex("#cc780c"), k1: hex("#f2b41d"), k2: hex("#ffe65e"), k3: hex("#fff6b0"),
    white: hex("#ffffff")
  };
  const cupRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const soupRamp = [P.s0, P.s1, P.s2, P.s3, P.s4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 66, rx = 50, ry = 23, botY = 126;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function setBase(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Classic rounded ceramic ear handles on left & right
  for (const side of [-1, 1]) {
    const ex = cx + side * 54.5, ey = rimY + 17;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const nx = dx / 13.5, ny = dy / 9.5;
        if (nx * nx + ny * ny > 1.0) continue;
        const d = (bayer[Math.round(ey + dy) & 3][Math.round(ex + dx) & 3] / 16 - 0.5) * 0.12;
        let cv = 0.65 - (side < 0 ? 0 : 0.18) - ny * 0.32;
        if (Math.abs(nx) < 0.36 && dy > -1 && dy < 5) cv = 0.08;
        setBase(ex + dx, ey + dy, cupRamp[clamp(Math.floor(cv * 5 + d), 0, 5)]);
      }
    }
  }

  // 2. Foot ring
  for (let y = botY - 9; y <= botY; y++) {
    const t = (y - (botY - 9)) / 9;
    const hw = 28 - t * 2.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      setBase(x, y, cupRamp[clamp(Math.floor((0.46 - u * 0.25 - (y > botY - 2 ? 0.35 : 0)) * 5), 0, 5)]);
    }
  }

  // 3. Rounded white bistro soup cup belly with embossed rim band
  for (let y = rimY; y <= botY - 6; y++) {
    const v = (y - rimY) / (botY - 6 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(28, rx * (0.55 + 0.45 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      let cv = 0.68 - u * 0.40 - v * 0.22;
      if (u > -0.66 && u < -0.42 && v > 0.15 && v < 0.66) cv = 0.96;
      if (Math.abs(v - 0.18) < 0.045 && Math.abs(u) < 0.72) cv -= 0.22;
      setBase(x, y, cupRamp[clamp(Math.floor(cv * 5 + d), 0, 5)]);
    }
  }

  // 4. Cup rim ellipse
  for (let y = Math.round(rimY - ry - 3); y <= Math.round(rimY + ry + 3); y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const dd = nx * nx + ny * ny;
      if (dd <= 1.0 && dd >= 0.75) {
        let cv = 0.94 - (ny > 0.4 && nx > 0.25 ? 0.35 : 0) - (dd > 0.92 && ny > 0.15 ? 0.35 : 0);
        setBase(x, y, cupRamp[clamp(Math.floor(cv * 5), 0, 5)]);
      } else if (dd < 0.75 && dd >= 0.64) {
        setBase(x, y, ny < 0 ? P.c1 : P.c2);
      }
    }
  }

  const cupSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) cupSprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        cupSprite[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  const kernels = [
    { rad: 0.42, ang0: 0.3 }, { rad: 0.60, ang0: 1.85 }, { rad: 0.35, ang0: 3.0 },
    { rad: 0.64, ang0: 4.15 }, { rad: 0.50, ang0: 5.35 }
  ];
  const bubbles = [
    { bx: cx - 22, by: rimY + 4, off: 0 },
    { bx: cx + 20, by: rimY - 6, off: 18 },
    { bx: cx + 2, by: rimY + 9, off: 33 }
  ];
  const sRx = 42.5, sRy = 18.0;

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(cupSprite);
    const t = ((frame % N) + N) % N;
    const spin = (t / N) * Math.PI * 2;

    // Velvety golden-yellow corn potage + rotating white cream spiral
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      const row = y * size;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let sv = 0.62 - (r > 0.85 ? 0.36 : 0) - (r > 0.70 && ny < -0.15 ? 0.16 : 0);
        if (nx < -0.25 && ny > -0.1 && ny < 0.55) sv += 0.22;
        const ang = Math.atan2(ny, nx) - spin;
        const sp = Math.sin(r * 13.5 - ang);
        if (r <= 0.11 || (r < 0.77 && sp > 0.78 - (1 - r) * 0.16)) {
          data[row + x] = sp > 0.86 || r <= 0.08 ? P.cr1 : P.cr0;
        } else {
          data[row + x] = soupRamp[clamp(Math.floor(sv * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.22), 0, 4)];
        }
      }
    }

    // Five plump floating golden corn kernels drifting slowly with the swirl
    for (const k of kernels) {
      const a = k.ang0 + spin * 0.18;
      const kx = Math.round(cx + Math.cos(a) * sRx * k.rad);
      const ky = Math.round(rimY + Math.sin(a) * sRy * k.rad);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 16 + dy * dy / 9 > 1.0) continue;
          plot(kx + dx, ky + dy, dy > 1 ? P.k0 : dx < 0 && dy < 0 ? P.k3 : dy < 0 ? P.k2 : P.k1);
        }
      }
    }

    // Tiny bubbles swelling and popping cleanly
    for (const b of bubbles) {
      const bt = (t + b.off) % N;
      if (bt >= 4 && bt < 16) {
        if (bt < 12) {
          const r = bt >= 8 ? 3 : 2;
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= r) plot(b.bx + dx, b.by + dy, d < r * 0.5 ? P.white : dy > 0 ? P.s0 : P.cr1);
            }
          }
        } else {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            plot(b.bx + Math.cos(a) * 4, b.by + Math.sin(a) * 2.5, P.white);
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornsoup_hi;
},
function(){
const currypan_hi = (() => {
  // カレーパン　12fps・48コマ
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
    outD: hex("#261310"), outM: hex("#452116"), outL: hex("#6c361a"),
    p0: hex("#5e2c0f"), p1: hex("#874414"), p2: hex("#b5641b"),
    p3: hex("#d98524"), p4: hex("#f0ab3c"), p5: hex("#ffd072"), p6: hex("#ffecb0"),
    b0: hex("#a88b67"), b1: hex("#cfb68d"), b2: hex("#e8d5ad"),
    b3: hex("#f7ebd0"), b4: hex("#fff8e8"),
    c0: hex("#2b1008"), c1: hex("#4a1e0e"), c2: hex("#703114"),
    c3: hex("#9c491b"), c4: hex("#c46422"),
    pot: hex("#eb9c34"), car: hex("#e05a24"),
    gloss: hex("#ffe0a1"), white: hex("#fffef2"),
    st0: hex("#adc4e0"), st1: hex("#dceaf7"), st2: hex("#ffffff")
  };
  const pankoRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6];
  const breadRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const curryRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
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

  const cx = 80, domeY = 90, fcy = 101;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Rear plump fried panko-crusted golden dome
  for (let y = 38; y <= 136; y++) {
    for (let x = 16; x <= 144; x++) {
      const nx = (x - cx) / 56.5, ny = (y - domeY) / 44.0;
      const bump = (smoothNoise(x * 0.28, y * 0.28) - 0.5) * 0.14 + (smoothNoise(x * 0.65, y * 0.65) - 0.5) * 0.08;
      const oval = nx * nx + (ny < 0 ? ny * ny * 0.86 : ny * ny * 1.25);
      if (oval > 1.0 + bump) continue;
      const i = y * size + x;
      occ[i] = 1;
      const crumb = smoothNoise(x * 0.38, y * 0.38) * 0.65 + hash2(x, y) * 0.35;
      let pv = 0.52 - ny * 0.32 - nx * 0.22 + (crumb - 0.5) * 0.44;
      if (ny > 0.42 || nx > 0.66) pv -= 0.25;
      baseBuf[i] = pankoRamp[clamp(Math.floor(pv * 6 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.35), 0, 6)];
    }
  }

  // 2. Wide front cross-section: golden fried crust rim + thick fluffy white bread ring
  const rx = 49, ry = 28;
  for (let y = Math.round(fcy - ry - 2); y <= Math.round(fcy + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - fcy) / ry;
      const dd = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.25);
      if (dd > 1.0) continue;
      const i = y * size + x;
      occ[i] = 1;
      if (dd > 0.84) {
        const flk = hash2(x * 2, y * 2);
        baseBuf[i] = pankoRamp[clamp(Math.floor((ny > 0.25 ? 0.30 : 0.62) * 6 + (flk - 0.5) * 1.8), 0, 6)];
      } else {
        const pore = smoothNoise(x * 0.52, y * 0.52);
        const tiny = hash2(x, y);
        let bv = 0.84 - (ny > 0.4 ? 0.28 : 0) - (nx > 0.35 && ny > -0.1 ? 0.14 : 0);
        if (pore < 0.22 || tiny < 0.08) bv -= 0.36;
        else if (pore < 0.35) bv -= 0.14;
        baseBuf[i] = breadRamp[clamp(Math.floor(bv * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.25), 0, 4)];
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 ? P.outD : y < 60 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  const crx = 29, cry = 15.8;
  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const wobble = Math.sin(phase) * 1.6;
    const bulgedY = fcy + 2.0 + Math.sin(phase) * 1.5;

    // 3. Recessed dark rich glossy curry filling pulsing gently
    for (let y = Math.round(bulgedY - cry - 2); y <= Math.round(bulgedY + cry + 2); y++) {
      for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
        const nx = (x - cx) / crx;
        const ny = (y - bulgedY) / (cry + (nx * nx < 0.4 ? wobble * 0.45 : 0));
        const dd = nx * nx + (ny < 0 ? ny * ny * 0.92 : ny * ny * 1.15);
        if (dd > 1.0) continue;
        if (dd > 0.84 && ny < 0.25) {
          plot(x, y, P.b0);
          continue;
        }
        const wave = Math.sin(nx * 4.5 + phase) * 0.5 + Math.cos(ny * 4.0 - phase) * 0.5;
        let cv = dd > 0.78 || ny > 0.48 ? 0.08 : wave > 0.30 && ny < 0.25 ? 0.72 : wave > -0.15 ? 0.46 : 0.22;
        const pd = Math.hypot(x - (cx - 9.5 + Math.sin(phase) * 0.9), y - (bulgedY + 2.4));
        const cd = Math.hypot(x - (cx + 11.0), y - (bulgedY + 3.6 + Math.cos(phase) * 0.7));
        const gx = cx - 4.5 + Math.sin(phase) * 8.5;
        const gy = bulgedY - 4.2 + Math.cos(phase) * 1.8;
        const gd = Math.hypot((x - gx) * 0.7, y - gy);

        let col;
        if (gd < 3.6) col = P.white;
        else if (gd < 5.8 && ny < 0.1) col = P.gloss;
        else if (pd < 4.8) col = pd < 2.8 ? P.pot : P.c4;
        else if (cd < 3.6) col = P.car;
        else col = curryRamp[clamp(Math.floor(cv * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.30), 0, 4)];
        plot(x, y, col);
      }
    }

    // Small oozing curry bead resting neatly inside lower white bread lip
    const dripLen = 2 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 3.5);
    for (let k = 0; k <= dripLen; k++) {
      const dy = Math.round(bulgedY + cry - 2 + k);
      if (dy > 120) break;
      plot(cx - 4, dy, P.c1);
      plot(cx - 3, dy, k === dripLen ? P.gloss : P.c3);
      plot(cx - 2, dy, k === dripLen ? P.white : P.c3);
      plot(cx - 1, dy, P.c0);
    }

    // Single slender curling steam wisp rising smoothly from hot curry
    const h = 40;
    const baseY = 53 - Math.round((t / N) * 4.5);
    for (let k = 0; k < h; k++) {
      const u = k / h;
      if (u > 0.72 && ((k + Math.round(t / 2)) & 1) === 0) continue;
      const y = Math.round(baseY - k);
      if (y < 14) continue;
      const x = Math.round(cx + Math.sin(u * 5.0 - phase) * 5.6);
      if (!data[y * size + x]) plot(x, y, u > 0.52 ? P.st0 : P.st1);
      if (u < 0.65 && !data[y * size + x + 1]) plot(x + 1, y, u < 0.32 ? P.st2 : P.st1);
      if (u < 0.42 && !data[y * size + x + 2]) plot(x + 2, y, P.st0);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return currypan_hi;
},
function(){
const scone_hi = (() => {
  // スコーン　12fps・48コマ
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
    outD: hex("#261414"), outM: hex("#4d281a"), outL: hex("#764120"),
    cr0: hex("#3b1c0e"), cr1: hex("#633316"), cr2: hex("#8f4e22"),
    t0: hex("#8a481a"), t1: hex("#b56b26"), t2: hex("#d99136"),
    t3: hex("#f0b84f"), t4: hex("#ffd980"), t5: hex("#ffefba"),
    s0: hex("#a16e38"), s1: hex("#c79454"), s2: hex("#e3ba7c"),
    s3: hex("#f2d59e"), s4: hex("#fcebca"), s5: hex("#fff8e6")
  };
  const topRamp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5];
  const sideRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5];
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

  const cx = 80, baseRx = 56.5, botY = 117, crackBaseY = 80;
  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  // Precompute subtle buttery grain texture for blazing fast per-frame rendering
  const grain = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      grain[y * size + x] = (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.20 + (hash2(x, y) - 0.5) * 0.08;
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const open = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.2);
    const lift = open * 8.4;
    const swell = open * 2.0;
    const rx = baseRx + swell * 0.5;

    // 1. Lower half with laminated horizontal biscuit layers
    for (let y = crackBaseY - 2; y <= botY + 19; y++) {
      const v = clamp((y - crackBaseY) / (botY + 7 - crackBaseY), 0, 1);
      const hw = rx * (1.0 - 0.08 * Math.pow(v, 1.5));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const arcBot = botY + 19.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcCrack = crackBaseY + 17.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 1.6;
        if (y > arcBot || y < arcCrack - 2.5) continue;
        const relY = y - arcCrack;
        const tier = Math.sin(relY * 0.52);
        const i = y * size + x;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
        let sv = 0.54 - u * 0.34 + tier * 0.18 + grain[i];
        if (y > arcBot - 3.5) sv -= 0.42;
        if (relY < 2.6) sv += open > 0.25 ? 0.35 : 0.22;
        put(x, y, sideRamp[clamp(Math.floor(sv * 5 + d), 0, 5)]);
      }
    }

    // 2. Deep horizontal center crack revealing warm fluffy interior crumb
    const splitTop = crackBaseY - lift;
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.96) continue;
      const yLow = Math.round(crackBaseY + 16.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 1.5);
      const yHigh = Math.round(splitTop + 15.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 1.5);
      for (let y = yHigh; y <= yLow; y++) {
        const mid = (yHigh + yLow) * 0.5;
        let col = P.cr0;
        if (open > 0.38 && Math.abs(u) < 0.72 && Math.abs(y - mid) < 2.0) {
          col = Math.abs(u) < 0.45 && open > 0.72 ? P.s2 : P.cr2;
        } else if (y >= yLow - 2 && Math.abs(u) < 0.85) {
          col = P.cr1;
        }
        put(x, y, col);
      }
    }

    // 3. Upper half lifting plumply upward
    const topCenterY = 48 - lift;
    const topRy = 23.5;
    const upperBot = splitTop + 16.5;
    for (let y = Math.round(topCenterY); y <= Math.round(upperBot + 4); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const u = (x - cx) / (rx + swell * 0.3);
        if (Math.abs(u) > 0.99) continue;
        const arcTop = topCenterY + topRy * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcSplit = splitTop + 15.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 1.5;
        if (y < arcTop - 1 || y > arcSplit) continue;
        const relY = y - arcTop;
        const tier = Math.sin(relY * 0.52);
        const i = y * size + x;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
        let sv = 0.58 - u * 0.36 + tier * 0.18 + grain[i];
        if (relY < 4.5) sv -= 0.42;
        if (y > arcSplit - 2.6) put(x, y, P.cr2);
        else put(x, y, sideRamp[clamp(Math.floor(sv * 5 + d), 0, 5)]);
      }
    }

    // 4. Flat smooth glazed golden-brown baked top crust
    for (let y = Math.round(topCenterY - topRy - 2); y <= Math.round(topCenterY + topRy + 2); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / (rx * 0.94), ny = (y - topCenterY) / topRy;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        const i = y * size + x;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
        let tv = 0.56 - nx * 0.24 - ny * 0.22 + grain[i] * 0.7;
        if (dd > 0.85) tv += ny < 0.15 && nx < 0.15 ? 0.24 : -0.22;
        const specEll = ((nx + 0.30) / 0.34) ** 2 + ((ny + 0.34) / 0.24) ** 2;
        if (specEll < 1.0 && dd < 0.72) tv += (1 - specEll) * 0.34;
        put(x, y, topRamp[clamp(Math.floor(tv * 5 + d), 0, 5)]);
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 106 ? P.outD : y < 50 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scone_hi;
},
function(){
const brownie_hi = (() => {
  // ブラウニー　12fps・48コマ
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
    outD: hex("#1a0e12"), outM: hex("#2e1819"), outL: hex("#472620"),
    f0: hex("#261110"), f1: hex("#3b1a14"), f2: hex("#54271b"),
    f3: hex("#6e3623"), f4: hex("#8a492e"), f5: hex("#a35f3c"),
    f6: hex("#bd7952"), f7: hex("#d69a72"), f8: hex("#edc09c"),
    white: hex("#fff2e0")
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

  // Oblique diamond square brownie matching brownie_16bit geometry
  const topN = [80, 31], topE = [141, 64], topS = [80, 99], topW = [19, 64];
  const sideH = 33;

  const facets = [
    { u: 0.22, v: 0.25 }, { u: 0.56, v: 0.18 }, { u: 0.80, v: 0.34 },
    { u: 0.68, v: 0.72 }, { u: 0.34, v: 0.78 }, { u: 0.20, v: 0.52 },
    { u: 0.50, v: 0.48 }
  ];
  const order = [0, 1, 2, 6, 3, 4, 5];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const facetId = new Int8Array(size * size).fill(-1);
  const facetEdge = new Uint8Array(size * size);
  const facetDist = new Float32Array(size * size);

  function xyToUV(px, py) {
    const dx = px - topN[0], dy = py - topN[1];
    return [(dx / 61 + dy / 33) * 0.5, (dy / 33 - dx / 61) * 0.5];
  }

  // 1. Left-front & right-front moist dense fudge walls
  for (let x = topW[0]; x <= topS[0]; x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const i = y * size + x;
      occ[i] = 1;
      const pore = smoothNoise(x * 0.45, y * 0.45) * 0.6 + hash2(x, y) * 0.4;
      let val = 0.34 - (d / sideH) * 0.18 + (pore - 0.5) * 0.28;
      if (d < 2) val = 0.62;
      else if (d >= sideH - 3) val = 0.08;
      else if (pore < 0.22) val = 0.06;
      else if (pore > 0.84) val = 0.52;
      baseBuf[i] = ramp[clamp(Math.floor(val * 8 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.35), 0, 8)];
    }
  }
  for (let x = topS[0]; x <= topE[0]; x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const i = y * size + x;
      occ[i] = 1;
      const pore = smoothNoise(x * 0.45, y * 0.45) * 0.6 + hash2(x, y) * 0.4;
      let val = 0.20 - (d / sideH) * 0.14 + (pore - 0.5) * 0.24;
      if (d < 2) val = 0.50;
      else if (x === topS[0]) val = 0.06;
      else if (pore < 0.24) val = 0.05;
      baseBuf[i] = ramp[clamp(Math.floor(val * 8 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.35), 0, 8)];
    }
  }

  // 2. Crinkly papery chocolate top crust precomputed into Voronoi facets
  for (let y = topN[1] - 1; y <= topS[1] + 1; y++) {
    for (let x = topW[0] - 1; x <= topE[0] + 1; x++) {
      const [u, v] = xyToUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const i = y * size + x;
      occ[i] = 1;
      const wu = u + Math.sin(v * 18) * 0.018 + (smoothNoise(u * 12, v * 12) - 0.5) * 0.02;
      const wv = v + Math.cos(u * 18) * 0.018 + (smoothNoise(u * 12 + 3, v * 12 - 2) - 0.5) * 0.02;
      let d1 = 9, d2 = 9, idx = 0;
      for (let k = 0; k < facets.length; k++) {
        const dd = Math.hypot(wu - facets[k].u, wv - facets[k].v);
        if (dd < d1) { d2 = d1; d1 = dd; idx = k; }
        else if (dd < d2) d2 = dd;
      }
      const gap = d2 - d1;
      const isCrack = gap < 0.032;
      const isLip = u < 0.04 || u > 0.96 || v < 0.04 || v > 0.96;
      facetId[i] = isCrack || isLip ? -1 : idx;
      facetEdge[i] = gap < 0.072 && u < 0.72 && v < 0.72 ? 1 : 0;
      facetDist[i] = d1;
      const tex = (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.14;
      let val = isCrack ? 0.08 : isLip ? ((u < 0.05 || v > 0.95) ? 0.58 : 0.34) : (idx % 2 === 0 ? 0.42 : 0.36) + tex;
      if (facetEdge[i] && !isCrack) val += 0.16;
      baseBuf[i] = ramp[clamp(Math.floor(val * 8 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.35), 0, 8)];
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
    const pos = (t / N) * order.length;

    // Sequential shimmering sugar-crust gloss across individual top facets
    for (let y = topN[1]; y <= topS[1]; y++) {
      const row = y * size;
      for (let x = topW[0]; x <= topE[0]; x++) {
        const i = row + x;
        const fid = facetId[i];
        if (fid < 0) continue;
        const rank = order.indexOf(fid);
        let diff = Math.abs(pos - rank);
        diff = Math.min(diff, order.length - diff);
        const sheen = Math.max(0, 1 - diff / 1.45);
        if (sheen <= 0.10) continue;
        const d1 = facetDist[i];
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
        if (sheen > 0.72) data[i] = d1 < 0.09 ? P.f8 : d1 < 0.24 ? P.f7 : P.f6;
        else if (sheen > 0.36) data[i] = d1 < 0.16 + d ? P.f6 : P.f5;
        else data[i] = P.f5;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brownie_hi;
},
function(){
const icecreamcup_hi = (() => {
  // カップアイス　12fps・48コマ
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
    outD: hex("#181a2c"), outM: hex("#2e3852"), outL: hex("#50607c"),
    c0: hex("#3b6d96"), c1: hex("#639ec7"), c2: hex("#94c9e6"),
    c3: hex("#c4e6f7"), c4: hex("#e8f7ff"),
    v0: hex("#9e8462"), v1: hex("#c7af88"), v2: hex("#e3d1ae"),
    v3: hex("#f2e6cc"), v4: hex("#fcf4e2"), v5: hex("#fffef5"),
    bean: hex("#66442d")
  };
  const cupRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
  const vanRamp = [P.v0, P.v1, P.v2, P.v3, P.v4, P.v5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, rimY = 80, botY = 142;
  const topHW = 53, botHW = 37;
  const cupBuf = new Uint32Array(size * size);
  const cupOcc = new Uint8Array(size * size);

  // Static pleated sky-blue paper cup
  for (let y = rimY + 2; y <= botY + 10; y++) {
    const v = clamp((y - (rimY + 2)) / (botY - (rimY + 2)), 0, 1);
    const hw = topHW + (botHW - topHW) * v;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 10 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      const rimArc = rimY + 8 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
      if (y > botArc || y < rimArc) continue;
      const i = y * size + x;
      cupOcc[i] = 1;
      const pleat = Math.sin(Math.asin(clamp(u, -1, 1)) * 14.0);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
      let cv = 0.55 - u * 0.34 + pleat * 0.22;
      if (y < rimArc + 5.2) cv = 0.88 - u * 0.24;
      else if (y < rimArc + 7.8) cv = 0.08;
      if (y > botArc - 3) cv = 0.08;
      cupBuf[i] = cupRamp[clamp(Math.floor(cv * 4 + d), 0, 4)];
    }
  }

  const beans = [[68, 44], [96, 60], [62, 67], [87, 39], [74, 58], [92, 47], [65, 53]];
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
    grid.set(cupBuf);
    occ.set(cupOcc);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 - 0.5 * Math.cos(phase);
    const sink = melt * 5.0;

    // 1. Plump sculpted vanilla scoop sinking slightly
    const scoopY = 54 + sink;
    const sRx = 48.0 + sink * 1.0;
    const sRy = 41.0 - sink * 1.4;
    for (let y = Math.round(scoopY - sRy - 2); y <= rimY + 5; y++) {
      for (let x = Math.round(cx - sRx - 2); x <= Math.round(cx + sRx + 2); x++) {
        const nx = (x - cx) / sRx, ny = (y - (scoopY + 3.5)) / sRy;
        const skirt = ny > 0.3 ? Math.sin(nx * 14.0) * 0.065 : 0;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0 + skirt) continue;
        const ridge = Math.sin(nx * 5.2 + ny * 4.4 + Math.sin(ny * 3.6) * 0.55);
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
        let vv = 0.62 - nx * 0.24 - ny * 0.22 + ridge * 0.22;
        if (nx > -0.58 && nx < -0.14 && ny > -0.78 && ny < -0.26 && ridge > -0.3) vv = 0.96;
        put(x, y, vanRamp[clamp(Math.floor(vv * 5 + d), 0, 5)]);
      }
    }
    for (const [bx, by] of beans) {
      const py = Math.round(by + sink * 0.8);
      put(bx, py, P.bean);
      put(bx + 1, py, P.bean);
    }

    // 2. Ruffled scoop skirt hugging the rolled cup rim
    for (let x = cx - 50; x <= cx + 50; x++) {
      const nx = (x - cx) / 50;
      const lipY = rimY + 8.0 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.94));
      const puff = Math.round(Math.sin(nx * 11.0) * 2.6);
      for (let dy = -7; dy <= puff; dy++) {
        const col = dy === puff ? P.v0 : nx < -0.2 ? P.v4 : nx > 0.5 ? P.v1 : P.v3;
        put(x, lipY + dy, col);
      }
    }

    // 3. Organic curving glossy vanilla drip melting down front cup rim
    const dripX = cx - 10;
    const dripStart = rimY + 8;
    const dripLen = 6 + melt * 27;
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const px = dripX + Math.sin(u * Math.PI * 1.1) * 2.0;
      const py = dripStart + u * dripLen;
      const r = u > 0.72 ? 5.6 * Math.sin(((1 - u) / 0.28) * Math.PI * 0.5 + 0.35) : (u < 0.2 ? 5.0 - u * 9 : 3.2);
      const ri = Math.ceil(r + 1);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r + 0.4) continue;
          const col = dx >= ri - 1.5 ? P.v0 : dx < 0 && u > 0.60 ? P.v5 : dx < 0 ? P.v4 : P.v3;
          put(px + dx, py + dy, col);
        }
      }
      put(px + ri + 1, py, P.c0);
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icecreamcup_hi;
},
function(){
const ohagi_hi = (() => {
  // おはぎ　12fps・48コマ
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
    outD: hex("#210c17"), outM: hex("#3b1627"), outL: hex("#5e2438"),
    a0: hex("#3b1022"), a1: hex("#571830"), a2: hex("#76243e"),
    a3: hex("#943450"), a4: hex("#b54865"), a5: hex("#d16580"),
    a6: hex("#e88ba0"), a7: hex("#f7b7c6"), a8: hex("#ffe0e8"),
    white: hex("#fff7f9")
  };
  const ramp = [P.a0, P.a1, P.a2, P.a3, P.a4, P.a5, P.a6, P.a7, P.a8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const beans = [
    [-0.64, -0.35, 0.24], [-0.30, -0.56, 0.25], [0.06, -0.62, 0.24], [0.42, -0.47, 0.24], [0.68, -0.18, 0.24],
    [-0.76,  0.08, 0.24], [-0.38, -0.16, 0.26], [-0.04, -0.22, 0.27], [0.30, -0.14, 0.25], [0.64,  0.16, 0.24],
    [-0.56,  0.38, 0.25], [-0.16,  0.18, 0.26], [0.18,  0.20, 0.26], [0.54,  0.40, 0.24],
    [-0.28,  0.60, 0.24], [0.08,  0.62, 0.24], [-0.56, -0.02, 0.22], [0.46,  0.04, 0.22],
    [-0.48, -0.52, 0.22], [0.24, -0.56, 0.22], [-0.04, 0.40, 0.22], [0.34, 0.36, 0.22],
    [-0.78, -0.24, 0.22], [0.78, -0.04, 0.22], [-0.66, 0.56, 0.22], [0.66, 0.52, 0.22],
    [-0.42, 0.68, 0.22], [0.36, 0.64, 0.22]
  ];

  const cx = 80, botAnchor = 126;
  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.4);
    const rx = 58.0 + sq * 5.2;
    const ry = 46.0 - sq * 5.5;
    const cy = botAnchor - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;

    // 1. Plump rounded bale-shaped (tawara-gata) body
    for (let y = Math.round(cy - ry - 4); y <= Math.round(botAnchor + 2); y++) {
      for (let x = Math.round(cx - rx - 4); x <= Math.round(cx + rx + 4); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const bump = 0.045 * Math.sin(ang * 13.0) + 0.03 * Math.cos(ang * 7.0);
        const r = Math.pow(Math.abs(nx), 2.35) + Math.pow(Math.abs(ny), 2.25);
        if (r > 1.0 + bump) continue;
        if (y > botAnchor - 2 && Math.abs(nx) < 0.72 && y > botAnchor) continue;
        const i = y * size + x;
        occ[i] = 1;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
        let val = 0.42 - ny * 0.22 - nx * 0.14;
        if (ny > 0.60 || r > 0.88) val = 0.14;
        grid[i] = ramp[clamp(Math.floor(val * 8 + d), 0, 8)];
      }
    }

    // 2. Sculpted glossy whole boiled adzuki bean bumps with traveling red-purple highlights
    for (let bi = 0; bi < beans.length; bi++) {
      const [bu, bv, br] = beans[bi];
      const bx = cx + bu * rx, by = cy + bv * ry;
      const radX = br * rx * 0.92, radY = br * ry * 0.78;
      const distSheen = Math.abs(bu - sheenU + bv * 0.35);
      const glow = Math.max(0, 1 - distSheen / 0.52);
      const riX = Math.ceil(radX) + 1, riY = Math.ceil(radY) + 1;
      for (let dy = -riY; dy <= riY; dy++) {
        const py = Math.round(by + dy);
        if (py < 4 || py >= size - 4) continue;
        for (let dx = -riX; dx <= riX; dx++) {
          const lx = dx / radX, ly = dy / radY;
          const d2 = lx * lx + ly * ly;
          if (d2 > 1.0) continue;
          const px = Math.round(bx + dx);
          if (px < 4 || px >= size - 4) continue;
          const onx = (px - cx) / rx, ony = (py - cy) / ry;
          if (Math.pow(Math.abs(onx), 2.35) + Math.pow(Math.abs(ony), 2.25) > 1.03) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          let val = 0.16 + clamp(-lx * 0.45 - ly * 0.48 + nz * 0.72, 0, 1) * 0.50;
          if (bv > 0.32 || bu > 0.45) val -= 0.18;
          if (d2 > 0.78 && (ly > 0.1 || lx > 0.25)) val = 0.05;
          const spec = Math.hypot(lx + 0.26, ly + 0.34);
          if (spec < 0.24 && glow > 0.52) grid[py * size + px] = P.white;
          else if (spec < 0.42 && glow > 0.22) grid[py * size + px] = P.a8;
          else {
            if (spec < 0.48 && bv < 0.12 && bu < 0.28) val += 0.22;
            val += glow * 0.16 * (spec < 0.65 ? 1 : 0);
            const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.10;
            grid[py * size + px] = ramp[clamp(Math.floor(val * 8 + d), 0, 8)];
          }
        }
      }
    }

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
return ohagi_hi;
}
]);
