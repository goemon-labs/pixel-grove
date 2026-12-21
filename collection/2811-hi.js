window.pixelBatch("2811-hi",[
function(){
const mittens_hi = (() => {
  // ミトン手袋　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const red = mk(["#450a1b","#731127","#a11932","#cc283e","#e84854","#f8787d","#ffaeae"]);
  const white = mk(["#6e80a3","#92a5c9","#b7c7e2","#d5e0f2","#edf3fc","#ffffff"]);
  const outRed = hex("#2e0a16"), outRedL = hex("#7a2032");
  const outSlate = hex("#2c3452"), outSlateL = hex("#5e6d94");

  // Build one local high-res knitted mitten sprite centered at (lx=0, ly=0) with wrist pivot (0, 34)
  function buildMitten(thumbDir) {
    const LW = 96, LH = 112, ocx = 48, ocy = 56;
    const col = new Uint32Array(LW * LH);
    const occ = new Uint8Array(LW * LH);
    const cuffCol = new Uint32Array(LW * LH);
    const cuffOcc = new Uint8Array(LW * LH);

    const rotT = thumbDir === -1 ? 0.54 : -0.54;
    const ct = Math.cos(rotT), st = Math.sin(rotT);

    for (let y = 0; y < LH; y++) {
      for (let x = 0; x < LW; x++) {
        const lx = x - ocx, ly = y - ocy;
        const mainBody = ly >= -44 && ly <= 22 && ((lx / 20.5) ** 2 + ((ly + 10) / 33.5) ** 2 <= 1.0);
        const tdx = lx - thumbDir * 20.5, tdy = ly - 3;
        const tx = tdx * ct + tdy * st, ty = -tdx * st + tdy * ct;
        const thumb = (tx / 10.2) ** 2 + (ty / 16.5) ** 2 <= 1.0;
        const cuff = ly >= 19 && ly <= 44 && Math.abs(lx) <= 23.0 - (ly === 44 ? 2 : 0) + (ly > 24 && ly < 40 ? Math.sin(ly * 0.8) * 0.8 : 0);

        if (cuff) {
          const rib = Math.cos((lx / 5.4) * Math.PI * 2);
          const fuzz = (hash2(x, y) - 0.5) * 0.08;
          let lum = 0.68 - lx * 0.012 + rib * 0.16 + fuzz;
          if (ly <= 22) lum -= 0.20;
          if (ly >= 41) lum -= 0.16;
          cuffCol[y * LW + x] = pick(white, lum, x, y, 0.28);
          cuffOcc[y * LW + x] = 2;
        }
        if (mainBody || thumb) {
          // Real knitted V-stitch texture!
          const ribP = lx / 4.2;
          const vF = Math.abs(ribP - Math.floor(ribP) - 0.5);
          const knit = Math.sin((ly + vF * 5.2) * 1.15) * 0.10 + (hash2(x, y) - 0.5) * 0.06;
          let lum = 0.56 - lx * 0.014 - ly * 0.004 + knit;
          if (thumb && !mainBody) {
            lum += (ly < -3 ? 0.10 : -0.06) - (thumbDir * lx > 25 ? 0.18 : 0);
          }
          if (thumb && mainBody && Math.abs(lx - thumbDir * 19.2) < 1.8 && ly > -8) lum -= 0.26;
          // Crisp Nordic knitted snowflake motif across back of mitten!
          if (mainBody && !thumb && ly >= -28 && ly <= 6 && Math.abs(lx) <= 15) {
            const sx = lx, sy = ly + 11;
            const ax = Math.abs(sx), ay = Math.abs(sy);
            const arm1 = ax <= 1.6 && ay <= 11;
            const arm2 = ay <= 1.6 && ax <= 11;
            const diag = Math.abs(ax - ay) <= 1.5 && ax <= 8.5;
            const barb = ((Math.abs(ax - 3.5) < 1.4 && Math.abs(ay - 8) < 1.6) ||
                          (Math.abs(ay - 3.5) < 1.4 && Math.abs(ax - 8) < 1.6));
            const dot = Math.abs(ax - 8.5) < 1.4 && Math.abs(ay - 8.5) < 1.4;
            if (arm1 || arm2 || diag || barb || dot) {
              col[y * LW + x] = pick(white, 0.88 - (sx + sy) * 0.018 + knit * 0.5, x, y, 0.2);
              occ[y * LW + x] = 1;
              continue;
            }
          }
          // Cute thin white accent band near wrist border
          if (mainBody && ly >= 15 && ly <= 18) {
            col[y * LW + x] = pick(white, 0.82 - lx * 0.012, x, y, 0.2);
          } else {
            col[y * LW + x] = pick(red, lum, x, y, 0.28);
          }
          occ[y * LW + x] = 1;
        }
      }
    }
    // Outline both main mitten & cuff cleanly
    const outM = new Uint32Array(LW * LH);
    const outC = new Uint32Array(LW * LH);
    for (let y = 1; y < LH - 1; y++) {
      for (let x = 1; x < LW - 1; x++) {
        const i = y * LW + x;
        if (occ[i]) outM[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - LW] || occ[i + LW]) {
          const lit = (occ[i + 1] || occ[i + LW]) && !(occ[i - 1] && occ[i - LW]);
          outM[i] = lit ? outRedL : outRed;
        }
        if (cuffOcc[i]) outC[i] = cuffCol[i];
        else if (cuffOcc[i - 1] || cuffOcc[i + 1] || cuffOcc[i - LW] || cuffOcc[i + LW]) {
          const lit = (cuffOcc[i + 1] || cuffOcc[i + LW]) && !(cuffOcc[i - 1] && cuffOcc[i - LW]);
          outC[i] = lit ? outSlateL : outSlate;
        }
      }
    }
    return { body: outM, cuff: outC, LW, LH, ocx, ocy, pivY: ocy + 31 };
  }

  const mitL = buildMitten(-1);
  const mitR = buildMitten(1);

  function blitMitten(m, wx, wy, ang, puff) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const scX = 1 + puff * 0.045;
    const x0 = Math.max(2, Math.floor(wx - 50)), x1 = Math.min(size - 3, Math.ceil(wx + 50));
    const y0 = Math.max(2, Math.floor(wy - 76)), y1 = Math.min(size - 3, Math.ceil(wy + 30));
    for (let y = y0; y <= y1; y++) {
      const ry = y - wy;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - wx;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const sx = Math.round(m.ocx + lx);
        const sy = Math.round(m.pivY + ly);
        if (sx < 0 || sx >= m.LW || sy < 0 || sy >= m.LH) continue;
        let c = m.body[sy * m.LW + sx];
        if (c) { data[dr + x] = c; continue; }
        // Fluffy ribbed cuff slightly stretches outward/inward!
        const cxS = Math.round(m.ocx + lx / scX);
        if (cxS >= 0 && cxS < m.LW) {
          c = m.cuff[sy * m.LW + cxS];
          if (c) data[dr + x] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const waveL = Math.sin(ph) * 0.12 - 0.05;
    const waveR = -Math.sin(ph + 1.0) * 0.12 + 0.05;
    const puffL = Math.sin(ph);
    const puffR = Math.sin(ph + 1.0);

    // Pair of knitted mittens side by side, thumbs pointing outward!
    blitMitten(mitL, 50, 114, waveL, puffL);
    blitMitten(mitR, 114, 114, waveR, puffR);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mittens_hi;
},
function(){
const pajamas_hi = (() => {
  // パジャマ　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const sky = mk(["#4e749e","#6e97c2","#92bce3","#b6d8f5","#d4ebfc","#eaf5ff"]);
  const white = mk(["#93a8c9","#bdcde3","#dfe8f5","#f4f8fd","#ffffff"]);
  const pearl = mk(["#6e80a3","#a6b8d4","#dce6f5","#ffffff"]);
  const outD = hex("#1f2847"), outM = hex("#3b4c78"), outL = hex("#6882ad");

  const cx = 82;
  const pantsCol = new Uint32Array(size * size), pantsOcc = new Uint8Array(size * size);
  const topCol = new Uint32Array(size * size), topOcc = new Uint8Array(size * size);
  const pktCol = new Uint32Array(size * size), pktOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }
  function stripeLum(x, baseLum) {
    const phase = ((x % 8) + 8) % 8;
    const isWhite = phase <= 2;
    return { isWhite, lum: baseLum + (isWhite ? 0.14 : 0) };
  }

  // 1. Long striped pajama pants (y: 92..146)
  for (let y = 92; y <= 146; y++) {
    if (y <= 100) {
      // Elastic waistband with piping edge
      for (let x = cx - 28; x <= cx + 28; x++) {
        const dx = x - cx, nx = dx / 28;
        const gath = Math.sin(dx * 0.9) * 0.08;
        if (y === 92 || y === 93) setP(pantsCol, pantsOcc, x, y, pick(white, 0.80 - nx * 0.18, x, y, 0.2));
        else if (y === 100) setP(pantsCol, pantsOcc, x, y, outM);
        else setP(pantsCol, pantsOcc, x, y, pick(sky, 0.56 - nx * 0.24 + gath, x, y, 0.24));
      }
      continue;
    }
    const u = (y - 100) / 46;
    for (const side of [-1, 1]) {
      const legCx = cx + side * (14.5 + u * 2.2);
      const hw = 12.6 - u * 0.9;
      for (let x = Math.floor(legCx - hw); x <= Math.ceil(legCx + hw); x++) {
        const lx = (x - legCx) / hw;
        const weave = ((x + y) & 1) * 0.025;
        let lum = 0.58 - lx * 0.26 - (side > 0 ? 0.08 : 0) + weave;
        if (y >= 140 && y <= 141) {
          setP(pantsCol, pantsOcc, x, y, pick(white, 0.84 - lx * 0.2, x, y, 0.18));
        } else if (y > 141) {
          setP(pantsCol, pantsOcc, x, y, pick(sky, lum - 0.08, x, y, 0.24));
        } else {
          const st = stripeLum(x, lum);
          setP(pantsCol, pantsOcc, x, y, st.isWhite ? pick(white, st.lum, x, y, 0.2) : pick(sky, st.lum, x, y, 0.24));
        }
      }
    }
  }

  // 2. Long-sleeve pajama shirt (y: 16..82, crisp gap above pants!)
  // Inside dark neck cavity
  for (let y = 16; y <= 31; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      setP(topCol, topOcc, x, y, pick(sky, 0.16 + (y - 16) * 0.015, x, y, 0.2));
    }
  }
  // Sleeves with white cuff piping
  for (const side of [-1, 1]) {
    for (let y = 23; y <= 76; y++) {
      const u = (y - 23) / 53;
      const armCx = cx + side * (30.5 + u * 18.0);
      const hw = 10.4 - u * 1.3;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const weave = ((x + y) & 1) * 0.025;
        let lum = 0.58 - lx * 0.26 - (side > 0 ? 0.08 : 0) + weave;
        if (y >= 69 && y <= 70) setP(topCol, topOcc, x, y, pick(white, 0.84 - lx * 0.2, x, y, 0.18));
        else if (y > 70) setP(topCol, topOcc, x, y, pick(sky, lum - 0.08, x, y, 0.24));
        else {
          const st = stripeLum(x, lum);
          setP(topCol, topOcc, x, y, st.isWhite ? pick(white, st.lum, x, y, 0.2) : pick(sky, st.lum, x, y, 0.24));
        }
      }
    }
  }
  // Shirt torso
  for (let y = 21; y <= 82; y++) {
    const u = (y - 21) / 61;
    const hw = 27.5 + u * 3.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const weave = ((x + y) & 1) * 0.025;
      let lum = 0.60 - nx * 0.24 + weave;
      if (y >= 80 && y <= 82) {
        setP(topCol, topOcc, x, y, y === 80 ? pick(white, 0.84 - nx * 0.18, x, y, 0.18) : pick(sky, lum - 0.14, x, y, 0.24));
        continue;
      }
      if (Math.abs(dx - 0.5) < 1.3 && y > 36) setP(topCol, topOcc, x, y, white[4]);
      else if (Math.abs(dx - 2.6) < 1.0 && y > 36) setP(topCol, topOcc, x, y, sky[1]);
      else {
        const st = stripeLum(x, lum);
        setP(topCol, topOcc, x, y, st.isWhite ? pick(white, st.lum, x, y, 0.2) : pick(sky, st.lum, x, y, 0.24));
      }
    }
  }
  // Rounded notched pajama collar with crisp white piping border
  for (const side of [-1, 1]) {
    for (let y = 18; y <= 38; y++) {
      const k = (y - 18) / 20;
      const x0 = cx + side * (4.5 + k * 1.2);
      const x1 = cx + side * (17.5 + Math.sin(k * Math.PI * 0.8) * 3.5);
      const minX = Math.floor(Math.min(x0, x1)), maxX = Math.ceil(Math.max(x0, x1));
      for (let x = minX; x <= maxX; x++) {
        const edge = x <= minX + 1 || x >= maxX - 1 || y >= 37;
        setP(topCol, topOcc, x, y, edge ? pick(white, 0.88 - (side > 0 ? 0.1 : 0), x, y, 0.18) : pick(sky, side > 0 ? 0.48 : 0.72, x, y, 0.22));
      }
    }
  }
  // Glossy pearl buttons down front placket
  for (const by of [44, 57, 70]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1) setP(topCol, topOcc, cx + dx, by + dy, d > 2.3 ? outM : pick(pearl, 0.78 - dx * 0.14 - dy * 0.14, cx + dx, by + dy, 0.18));
    }
  }

  // Cute chest pocket (separate layer for tiny bounce!)
  const px0 = cx + 9, py0 = 42;
  for (let y = py0; y <= py0 + 16; y++) {
    for (let x = px0; x <= px0 + 15; x++) {
      if (y <= py0 + 1) setP(pktCol, pktOcc, x, y, white[4]);
      else if (x === px0 || x === px0 + 15 || y === py0 + 16) setP(pktCol, pktOcc, x, y, sky[0]);
      else {
        const st = stripeLum(x, 0.64);
        setP(pktCol, pktOcc, x, y, st.isWhite ? pick(white, st.lum, x, y, 0.18) : pick(sky, st.lum, x, y, 0.22));
      }
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : (y > 100 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spP = makeOutlined(pantsCol, pantsOcc);
  const spT = makeOutlined(topCol, topOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 3.4;
    const swayLeg = Math.sin(ph - 0.8) * 3.8;
    const pktBob = Math.round(Math.sin(ph * 2) * 1.6);

    for (let y = spP.y0; y <= spP.y1; y++) {
      const u = clamp((y - 98) / 48, 0, 1);
      const dx = Math.round(swayLeg * Math.pow(u, 1.35));
      const sr = y * size;
      for (let x = spP.x0; x <= spP.x1; x++) {
        const c = spP.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }
    for (let y = spT.y0; y <= spT.y1; y++) {
      const u = clamp((y - 24) / 58, 0, 1);
      const dx = Math.round(swayTop * Math.pow(u, 1.35));
      const sr = y * size;
      for (let x = spT.x0; x <= spT.x1; x++) {
        const c = spT.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }
    const pDx = Math.round(swayTop * Math.pow((50 - 24) / 58, 1.35));
    for (let y = py0; y <= py0 + 16; y++) {
      const sr = y * size, dr = (y + pktBob) * size;
      for (let x = px0; x <= px0 + 15; x++) {
        const c = pktCol[sr + x];
        if (c) data[dr + x + pDx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pajamas_hi;
},
function(){
const cardigan_hi = (() => {
  // カーディガン　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const cream = mk(["#66513d","#8c7258","#b09574","#cfb695","#e3cfa8","#f0e0c0","#faf0d9","#fff9eb"]);
  const wood = mk(["#361c10","#592e1a","#854b28","#b36f3b","#d9985b"]);
  const outD = hex("#30221a"), outM = hex("#594230"), outL = hex("#8a6d52");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  function knitVal(x, y, baseLum, isCableCol) {
    const fuzz = (hash2(x, y) - 0.5) * 0.06;
    if (isCableCol) {
      const col = ((x - cx) % 14 + 14) % 14 - 7;
      const twist = Math.sin(y * 0.38 + col * 0.55) * 0.16;
      const edgeGroove = Math.abs(col) > 5.5 ? -0.14 : 0;
      return baseLum + twist + edgeGroove + fuzz;
    }
    // Fine chunky V-stitch
    const rp = x / 4.5;
    const vf = Math.abs(rp - Math.floor(rp) - 0.5);
    return baseLum + Math.sin((y + vf * 4.8) * 1.1) * 0.09 + fuzz;
  }

  // Sleeves (separate layers for gentle breeze sway)
  function buildSleeve(side, cB, oB) {
    for (let y = 30; y <= 122; y++) {
      const u = (y - 30) / 92;
      const armCx = cx + side * (32.5 + u * 15.0);
      const hw = 12.2 - u * 1.9;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        if (y >= 109) {
          const rib = Math.cos(((x - armCx) / 4.4) * Math.PI * 2);
          const lum = 0.50 - lx * 0.24 - (side > 0 ? 0.10 : 0) + rib * 0.18;
          setP(cB, oB, x, y, y === 109 ? outM : pick(cream, lum, x, y, 0.26));
        } else {
          const base = 0.58 - lx * 0.26 - (side > 0 ? 0.10 : 0);
          setP(cB, oB, x, y, pick(cream, knitVal(x, y, base, Math.abs(lx) < 0.38), x, y, 0.26));
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Subtle dark inner back neck visible behind upper V opening
  for (let y = 24; y <= 46; y++) {
    const gap = Math.max(4, (65 - y) * 0.42);
    for (let x = Math.round(cx - gap); x <= Math.round(cx + gap); x++) {
      setP(bodyCol, bodyOcc, x, y, pick(cream, 0.14 + (y - 24) * 0.012, x, y, 0.2));
    }
  }

  // Open-front cable-knit torso panels (left & right separate at front V!)
  for (let y = 22; y <= 140; y++) {
    const u = (y - 22) / 118;
    const hw = y < 44 ? 28.0 + (y - 22) * 0.42 : 37.2;
    const gap = y < 65 ? Math.max(3.5, (65 - y) * 0.44) : 3.5 + Math.max(0, (y - 96) * 0.22);
    for (const side of [-1, 1]) {
      const innerX = cx + side * gap;
      const outerX = cx + side * hw;
      const x0 = Math.floor(Math.min(innerX, outerX)), x1 = Math.ceil(Math.max(innerX, outerX));
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, nx = dx / hw;
        const distIn = Math.abs(x - innerX);
        if (y >= 127) {
          // Chunky ribbed bottom hem
          const rib = Math.cos((dx / 4.8) * Math.PI * 2);
          const lum = 0.50 - nx * 0.24 + rib * 0.18;
          setP(bodyCol, bodyOcc, x, y, y === 127 ? outM : pick(cream, lum, x, y, 0.26));
        } else if (distIn < 6.2) {
          // Thick ribbed front button placket band
          const rib = Math.sin(distIn * 1.45) * 0.10;
          const lum = (side < 0 ? 0.68 : 0.48) - (distIn > 5.0 ? 0.16 : 0) + rib;
          setP(bodyCol, bodyOcc, x, y, distIn > 5.3 ? outM : pick(cream, lum, x, y, 0.22));
        } else {
          const isCable = Math.abs(Math.abs(dx) - 20) < 5.6;
          const base = 0.58 - nx * 0.22;
          let lum = knitVal(x, y, base, isCable);
          // Cozy ribbed patch pockets on waist
          if (y >= 92 && y <= 116 && Math.abs(dx - side * 24) <= 9.5) {
            if (y <= 96) {
              lum = 0.64 - nx * 0.18 + Math.cos((dx / 3.8) * Math.PI * 2) * 0.14;
            } else if (y === 97 || Math.abs(dx - side * 24) >= 8.5 || y === 116) {
              lum = 0.14;
            }
          }
          // Armhole shadow seam
          if (y >= 36 && y <= 108 && Math.abs(Math.abs(dx) - hw) < 2.2) lum -= 0.22;
          setP(bodyCol, bodyOcc, x, y, pick(cream, lum, x, y, 0.26));
        }
      }
    }
  }

  // Round warm wooden buttons down viewer's left placket
  for (const by of [68, 86, 104, 121]) {
    const bx = cx - 6;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.2) continue;
      if (d > 3.2) setP(bodyCol, bodyOcc, bx + dx, by + dy, outD);
      else {
        const hole = (Math.abs(dx) === 1 && Math.abs(dy) === 1);
        setP(bodyCol, bodyOcc, bx + dx, by + dy, hole ? wood[0] : pick(wood, 0.66 - dx * 0.12 - dy * 0.12, bx + dx, by + dy, 0.2));
      }
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : (y > 110 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 128; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const breeze = Math.sin((t / N) * Math.PI * 2) * 4.6;

    for (const [sp, mult] of [[spL, 0.85], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 30) / 92, 0, 1);
        const dx = Math.round(breeze * mult * Math.pow(u, 1.4));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          const c = sp.col[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 64) / 76, 0, 1);
      const dx = Math.round(breeze * 0.65 * Math.pow(u, 1.35));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cardigan_hi;
},
function(){
const denimjacket_hi = (() => {
  // デニムジャケット　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const denim = mk(["#192747","#253b6b","#35538f","#4c71b0","#6a92cc","#8db4e3","#b5d2f2"]);
  const stitch = hex("#d99e3d"), stitchD = hex("#9e6b22");
  const copper = mk(["#4f2512","#82421e","#ba6932","#e09453","#f7cb8b","#fff8e3"]);
  const outD = hex("#14192e"), outL = hex("#3b5280");
  const sparkW = hex("#ffffff");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  function twillVal(x, y, base) {
    // Classic diagonal denim twill weave + slub grain
    const diag = (((x + y) % 3) === 0 ? 0.045 : ((x + y) % 3) === 1 ? -0.02 : 0);
    return base + diag + (hash2(x, y) - 0.5) * 0.055;
  }

  // Sleeves with vintage faded wash, elbow whiskers & ochre cuff topstitch
  function buildSleeve(side, cB, oB) {
    for (let y = 34; y <= 122; y++) {
      const u = (y - 34) / 88;
      const armCx = cx + side * (32.5 + u * 15.5);
      const hw = 12.2 - u * 1.9;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const fade = (u > 0.14 && u < 0.72 && lx < 0.25) ? 0.18 * (1 - Math.abs(u - 0.43) / 0.3) : 0;
        let lum = 0.46 - lx * 0.28 - (side > 0 ? 0.10 : 0) + fade;
        if (Math.abs(y - 78) < 2.0 && Math.abs(lx) < 0.65) lum += 0.10; // whiskering
        if (y === 110 || y === 111) {
          setP(cB, oB, x, y, (x % 4 < 3) ? stitch : denim[1]);
          continue;
        }
        if (y > 111) lum -= 0.08;
        setP(cB, oB, x, y, pick(denim, twillVal(x, y, lum), x, y));
      }
      // Copper cuff button
      if (y === 116) {
        const bx = Math.round(armCx + side * 6.5);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.3) setP(cB, oB, bx + dx, y + dy, copper[dy + dx < 0 ? 4 : 1]);
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Inner back neck cavity
  for (let y = 21; y <= 37; y++) {
    for (let x = cx - 17; x <= cx + 17; x++) setP(bodyCol, bodyOcc, x, y, denim[0]);
  }

  // Structured denim trucker jacket body (y: 30..136)
  for (let y = 30; y <= 136; y++) {
    const hw = y < 48 ? 29.5 + (y - 30) * 0.45 : (y > 121 ? 35.0 - (y - 121) * 0.25 : 37.5);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const chestFade = Math.exp(-Math.pow((dx + 10) / 18, 2) - Math.pow((y - 68) / 28, 2)) * 0.26 +
                        Math.exp(-Math.pow((dx - 11) / 16, 2) - Math.pow((y - 70) / 26, 2)) * 0.14;
      let lum = 0.46 - nx * 0.22 + chestFade;
      if (y >= 133) lum -= 0.16;
      // Waistband seam & golden-ochre stitch
      if (y === 123 || y === 124) { setP(bodyCol, bodyOcc, x, y, (x % 4 < 3) ? stitch : denim[0]); continue; }
      if (y === 122) lum -= 0.20;
      // Iconic tapered vertical trucker seams
      const seamX = 14.5 + (122 - y) * 0.10;
      if (y >= 54 && y <= 122) {
        if (Math.abs(Math.abs(dx) - seamX) < 0.85) { setP(bodyCol, bodyOcc, x, y, (y % 4 < 3) ? stitch : denim[1]); continue; }
        if (Math.abs(Math.abs(dx) - (seamX + 2.2)) < 0.85) lum -= 0.22;
      }
      setP(bodyCol, bodyOcc, x, y, pick(denim, twillVal(x, y, lum), x, y));
    }
  }

  // Twin buttoned flap chest pockets with ochre double stitch!
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? cx - 28 : cx + 8;
    for (let y = 55; y <= 81; y++) {
      for (let x = px0; x <= px0 + 20; x++) {
        const edge = x === px0 || x === px0 + 20 || y === 81;
        const flapBottom = 64 + Math.max(0, 4 - Math.abs(x - (px0 + 10)) * 0.45);
        if (edge) setP(bodyCol, bodyOcc, x, y, ((x + y) % 4 < 3) ? stitch : stitchD);
        else if (Math.abs(y - flapBottom) < 1.1) setP(bodyCol, bodyOcc, x, y, denim[0]);
        else if (y < flapBottom) setP(bodyCol, bodyOcc, x, y, pick(denim, twillVal(x, y, side < 0 ? 0.68 : 0.54), x, y));
        else setP(bodyCol, bodyOcc, x, y, pick(denim, twillVal(x, y, side < 0 ? 0.54 : 0.40), x, y));
      }
    }
  }

  // Pointed trucker collar
  for (const side of [-1, 1]) {
    for (let y = 24; y <= 45; y++) {
      const k = (y - 24) / 21;
      const x0 = cx + side * (5 + k * 1.4);
      const x1 = cx + side * (20 + k * 8.2);
      const minX = Math.floor(Math.min(x0, x1)), maxX = Math.ceil(Math.max(x0, x1));
      for (let x = minX; x <= maxX; x++) {
        const rim = y >= 44 || x === (side > 0 ? maxX : minX);
        setP(bodyCol, bodyOcc, x, y, rim ? stitch : pick(denim, twillVal(x, y, side < 0 ? 0.72 : 0.52), x, y));
      }
    }
  }

  // Front placket & brushed copper rivet buttons
  for (let y = 41; y <= 135; y++) {
    setP(bodyCol, bodyOcc, cx - 5, y, (y % 4 < 3) ? stitch : denim[1]);
    setP(bodyCol, bodyOcc, cx + 5, y, denim[0]);
    for (let dx = -4; dx <= 4; dx++) setP(bodyCol, bodyOcc, cx + dx, y, pick(denim, twillVal(cx + dx, y, 0.50 - dx * 0.04), cx + dx, y));
  }
  const btns = [[cx, 48],[cx, 66],[cx, 84],[cx, 102],[cx, 120],[cx - 18, 61],[cx + 18, 61]];
  for (const [bx, by] of btns) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1) setP(bodyCol, bodyOcc, bx + dx, by + dy, d > 2.3 ? outD : pick(copper, 0.65 - dx * 0.14 - dy * 0.14, bx + dx, by + dy, 0.18));
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 126; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cuffSway = Math.sin(ph) * 3.4;

    for (const [sp, mult] of [[spL, 0.9], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 34) / 88, 0, 1);
        const dx = Math.round(cuffSway * mult * Math.pow(u, 1.45));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          const c = sp.col[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (c) data[sr + x] = c;
      }
    }

    // Sequential glint flashing across copper buttons!
    const active = ((t / N) * 14) % 14;
    for (let i = 0; i < btns.length; i++) {
      const d = Math.abs(active - i);
      if (d < 0.9) {
        const [gx, gy] = btns[i];
        const r = Math.round((1 - d / 0.9) * 5.0);
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) <= 1 ? sparkW : copper[4];
          plot(gx + k, gy, c); plot(gx, gy + k, c);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return denimjacket_hi;
},
function(){
const overalls_hi = (() => {
  // オーバーオール　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const denim = mk(["#182542","#243866","#34508a","#496da8","#668ec7","#8bb2e0","#b2cff0"]);
  const stitch = hex("#de9f3a"), stitchD = hex("#9c6a20");
  const brass = mk(["#5c350e","#965e1a","#cc8c2a","#f2be49","#ffdf82","#fff9d1"]);
  const outD = hex("#14192e"), outL = hex("#3b5280");
  const sparkW = hex("#ffffff");

  const cx = 82;
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; bodyCol[i] = c; bodyOcc[i] = 1;
  }
  function twill(x, y, base) {
    return base + (((x + y) % 3) === 0 ? 0.042 : -0.018) + (hash2(x, y) - 0.5) * 0.05;
  }

  // 1. Shoulder straps arching cleanly over top
  for (const side of [-1, 1]) {
    for (let y = 16; y <= 46; y++) {
      const sx = cx + side * 20;
      for (let dx = -6; dx <= 6; dx++) {
        if (y <= 19) setP(sx + dx, y, denim[1]);
        else if (Math.abs(dx) === 5 && ((y % 4) < 3)) setP(sx + dx, y, stitch);
        else setP(sx + dx, y, pick(denim, twill(sx + dx, y, 0.54 - dx * 0.03 - (side > 0 ? 0.08 : 0)), sx + dx, y));
      }
    }
  }

  // 2. Square chest bib apron with large divided pocket & topstitch
  for (let y = 39; y <= 76; y++) {
    const hw = 25 + Math.max(0, (y - 64) * 1.0);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const isEdge = y === 40 || y === 41 || Math.abs(dx) >= hw - 2.0;
      if (isEdge && ((x + y) % 4 < 3)) { setP(x, y, stitch); continue; }
      const lum = 0.50 - nx * 0.24 + (y < 60 && dx < 0 ? 0.08 : 0);
      setP(x, y, pick(denim, twill(x, y, lum), x, y));
    }
  }
  // Large front bib pocket
  for (let y = 48; y <= 68; y++) {
    for (let x = cx - 13; x <= cx + 13; x++) {
      const edge = x === cx - 13 || x === cx + 13 || y === 68 || y === 48;
      if (edge && ((x + y) % 4 < 3)) setP(x, y, stitch);
      else if (x === cx && y > 49 && (y % 4 < 3)) setP(x, y, stitchD);
      else if (y === 50) setP(x, y, denim[0]);
      else setP(x, y, pick(denim, twill(x, y, 0.56 - (x - cx) * 0.015), x, y));
    }
  }

  // 3. Hip band & wide straight workwear legs with folded cuffs
  for (let y = 74; y <= 146; y++) {
    if (y <= 100) {
      const hw = 32.0 + Math.sin(((y - 74) / 26) * Math.PI * 0.5) * 4.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx, nx = dx / hw;
        let lum = 0.48 - nx * 0.24;
        if (y === 75 && (x % 4 < 3)) { setP(x, y, stitch); continue; }
        // Curved hip scoop pocket stitching
        if (y >= 78 && y <= 94 && Math.abs(Math.abs(dx) - (30 - (y - 78) * 1.4)) < 1.2 && (y % 4 < 3)) {
          setP(x, y, stitch); continue;
        }
        // Fly seam
        if (Math.abs(dx) < 1.2 && y >= 79) { setP(x, y, (y % 4 < 3) ? stitch : denim[0]); continue; }
        setP(x, y, pick(denim, twill(x, y, lum), x, y));
      }
    } else {
      const u = (y - 100) / 46;
      for (const side of [-1, 1]) {
        const legCx = cx + side * (19.6 + u * 1.4);
        const hw = 16.6 - u * 1.2;
        for (let x = Math.floor(legCx - hw); x <= Math.ceil(legCx + hw); x++) {
          const lx = (x - legCx) / hw;
          // Faded thigh highlight
          const fade = u < 0.65 ? Math.exp(-Math.pow((lx + 0.15) / 0.6, 2)) * 0.16 : 0;
          let lum = 0.46 - lx * 0.26 - (side > 0 ? 0.10 : 0) + fade;
          if (y === 136 || y === 137) { setP(x, y, (x % 4 < 3) ? stitch : denim[0]); continue; }
          if (y >= 138) lum -= 0.12;
          setP(x, y, pick(denim, twill(x, y, lum), x, y));
        }
      }
    }
  }

  // Brass clasp buckles & side hip buttons
  for (const side of [-1, 1]) {
    const bx = cx + side * 20;
    for (let dy = -4; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
      const edge = Math.abs(dx) >= 3 || dy <= -3 || dy >= 4;
      setP(bx + dx, 41 + dy, edge ? pick(brass, 0.72 - dx * 0.08 - dy * 0.08, bx + dx, 41 + dy, 0.16) : denim[1]);
    }
    const hx = cx + side * 28, hy = 79;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.0) setP(hx + dx, hy + dy, d > 2.2 ? outD : brass[dx + dy < 0 ? 4 : 1]);
    }
  }

  const out = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bodyOcc[i]) {
        out[i] = bodyCol[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - size] || bodyOcc[i + size]) {
        const lit = (bodyOcc[i + 1] || bodyOcc[i + size]) && !(bodyOcc[i - 1] && bodyOcc[i - size]);
        out[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  for (let y = 138; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!out[i] && bodyOcc[i - size] && !bodyOcc[i + size]) out[i] = outD;
    }
  }

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 4.4;

    for (let y = y0; y <= y1; y++) {
      const u = y > 82 ? clamp((y - 82) / 64, 0, 1) : 0;
      const dx = Math.round(sway * Math.pow(u, 1.35));
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        const c = out[sr + x];
        if (c) data[sr + x + dx] = c;
      }
    }

    const sp = t % 24;
    if (sp >= 6 && sp <= 13) {
      const r = sp >= 8 && sp <= 11 ? 5 : 3;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) <= 1 ? sparkW : brass[4];
        plot(cx - 20 + k, 39, c); plot(cx - 20, 39 + k, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return overalls_hi;
},
function(){
const blazer_hi = (() => {
  // ブレザー　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#0c1124","#131d3d","#1d2c59","#2c417a","#3e599e","#5878bf","#7f9ee0"]);
  const gold = mk(["#59340e","#945c17","#cc8c23","#f0ba3e","#ffdf78","#fff8d1"]);
  const crimson = mk(["#661224","#a61d34","#d93246","#ff6b72"]);
  const outD = hex("#0e1021"), outL = hex("#2f3e6e");
  const glintW = hex("#fffdf2");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const btnMask = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Tailored wool sleeves with double gold cuff buttons
  function buildSleeve(side, cB, oB) {
    for (let y = 30; y <= 122; y++) {
      const u = (y - 30) / 92;
      const armCx = cx + side * (33.5 + u * 19.5);
      const hw = 12.2 - u * 1.9;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const wool = ((x + y) & 1) * 0.025;
        let lum = 0.46 - lx * 0.28 - (side > 0 ? 0.12 : 0) + wool;
        if (Math.abs(y - 74) < 2.2) lum -= 0.12;
        setP(cB, oB, x, y, pick(navy, lum, x, y));
      }
      if (y === 112 || y === 117) {
        const bx = Math.round(armCx + side * 6);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.1) setP(cB, oB, bx + dx, y + dy, gold[dx + dy < 0 ? 4 : 1]);
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Dark hollow back collar cavity
  for (let y = 21; y <= 58; y++) {
    const hw = Math.max(2, 15.0 - (y - 21) * 0.38);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      setP(bodyCol, bodyOcc, x, y, navy[0]);
    }
  }

  // Structured tailored navy blazer body (cinched waist, subtle flared hem)
  for (let y = 28; y <= 138; y++) {
    let hw;
    if (y < 48) hw = 27.5 + (y - 28) * 0.34;
    else if (y < 86) hw = 34.3 - Math.sin(((y - 48) / 38) * Math.PI * 0.85) * 3.4;
    else hw = 31.2 + (y - 86) * 0.14;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      if (y <= 62 && Math.abs(dx) < Math.max(0, (63 - y) * 0.35)) continue;
      const wool = ((x + y) & 1) * 0.024;
      let lum = 0.46 - nx * 0.24 + wool;
      if (y >= 114 && Math.abs(dx - 1.2) < 1.3) { setP(bodyCol, bodyOcc, x, y, outD); continue; }
      if (y >= 64 && Math.abs(dx - 2.6) < 1.1) lum -= 0.22;
      if (y >= 100 && y <= 106 && Math.abs(Math.abs(dx) - 20) <= 8.2) {
        lum = y === 100 ? 0.62 : y === 106 ? 0.12 : 0.30;
      }
      if (y >= 34 && y <= 98 && Math.abs(Math.abs(dx) - hw) < 2.2) lum -= 0.20;
      setP(bodyCol, bodyOcc, x, y, pick(navy, lum, x, y));
    }
  }

  // Crisp notched navy lapels
  for (const side of [-1, 1]) {
    for (let y = 23; y <= 67; y++) {
      const k = (y - 23) / 44;
      const inner = cx + side * Math.max(1.0, (1 - k) * 12.5);
      const outer = cx + side * (13.8 + (y < 43 ? (y - 23) * 0.44 : (67 - y) * 0.44));
      const x0 = Math.floor(Math.min(inner, outer)), x1 = Math.ceil(Math.max(inner, outer));
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1;
        setP(bodyCol, bodyOcc, x, y, edge ? outD : pick(navy, side < 0 ? 0.68 : 0.54, x, y, 0.22));
      }
    }
  }

  // Left chest heraldic shield emblem crest (viewer's right, NO letters!)
  const ex = cx + 16, ey = 62;
  for (let dy = -9; dy <= 10; dy++) {
    const sw = dy < 2 ? 7.5 : Math.max(0.5, 7.5 - (dy - 2) * 0.9);
    for (let dx = -Math.round(sw); dx <= Math.round(sw); dx++) {
      const isRim = Math.abs(dx) >= Math.round(sw) - 1 || dy === -9 || dy >= 9;
      if (isRim) setP(bodyCol, bodyOcc, ex + dx, ey + dy, pick(gold, 0.72 - (dx + dy) * 0.03, ex + dx, ey + dy, 0.16));
      else {
        const diag = (dx > 0) !== (dy > 0);
        setP(bodyCol, bodyOcc, ex + dx, ey + dy, diag ? crimson[1] : navy[2]);
      }
    }
  }
  setP(ex, ey, glintW); setP(ex - 1, ey, gold[4]); setP(ex + 1, ey, gold[4]); setP(ex, ey - 1, gold[4]); setP(ex, ey + 1, gold[4]);

  // Two gleaming front gold buttons (tagged for diagonal white sheen sweep!)
  const btns = [74, 94];
  for (const by of btns) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 5.1) continue;
      if (d > 4.0) setP(bodyCol, bodyOcc, cx - 2 + dx, by + dy, outD);
      else {
        const lum = 0.68 - dx * 0.10 - dy * 0.10;
        setP(bodyCol, bodyOcc, cx - 2 + dx, by + dy, pick(gold, lum, cx - 2 + dx, by + dy, 0.16));
        btnMask[(by + dy) * size + (cx - 2 + dx)] = 1;
      }
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 128; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 3.4;
    const sheenPos = 140 + ((t % 32) / 32) * 55;

    for (const [sp, mult] of [[spL, 0.9], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 30) / 92, 0, 1);
        const dx = Math.round(sway * mult * Math.pow(u, 1.4));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          const c = sp.col[sr + x];
          if (c) data[sr + x + dx] = c;
        }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = y > 82 ? clamp((y - 82) / 56, 0, 1) : 0;
      const dx = Math.round(sway * 0.45 * Math.pow(u, 1.35));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        let c = spB.col[sr + x];
        if (!c) continue;
        if (btnMask[sr + x] && Math.abs((x + y) - sheenPos) < 3.6) c = glintW;
        data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blazer_hi;
},
function(){
const sailoruniform_hi = (() => {
  // セーラー服　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const white = mk(["#6e83a8","#91a6c9","#b8cae3","#d7e2f2","#edf3fc","#ffffff"]);
  const navy = mk(["#0f1530","#18244d","#243873","#365099","#4f6ebf","#7393de"]);
  const red = mk(["#4a0b1e","#7d122d","#b01d39","#d9324a","#f55c67","#ff969a"]);
  const outSlate = hex("#262f4d"), outNavy = hex("#111329"), outRed = hex("#380818"), outL = hex("#586891");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const colCol = new Uint32Array(size * size), colOcc = new Uint8Array(size * size);
  const scarfCol = new Uint32Array(size * size), scarfOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  // White sailor sleeves with double white-striped navy cuffs
  function buildSleeve(side, cB, oB) {
    for (let y = 34; y <= 116; y++) {
      const u = (y - 34) / 82;
      const armCx = cx + side * (33.5 + u * 19.5);
      const hw = 12.6 - u * 2.0;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        if (y >= 101) {
          if (y === 105 || y === 106 || y === 110 || y === 111) {
            setP(cB, oB, x, y, pick(white, 0.88 - lx * 0.24 - (side > 0 ? 0.08 : 0), x, y, 0.18), 1);
          } else {
            setP(cB, oB, x, y, pick(navy, 0.50 - lx * 0.26 - (side > 0 ? 0.1 : 0), x, y, 0.22), 2);
          }
        } else {
          const lum = 0.72 - lx * 0.26 - (side > 0 ? 0.1 : 0) - u * 0.06;
          setP(cB, oB, x, y, pick(white, lum, x, y, 0.24), 1);
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Boxy crisp white blouse torso
  for (let y = 30; y <= 128; y++) {
    const u = (y - 30) / 98;
    const hw = 32.5 + u * 3.8;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const fold = Math.sin(dx * 0.18) * 0.06;
      let lum = 0.72 - nx * 0.24 + fold - (y > 120 ? (y - 120) * 0.03 : 0);
      if (y >= 84 && y <= 98 && dx >= 12 && dx <= 24) {
        if (y === 84 || y === 98 || dx === 12 || dx === 24) lum = 0.30;
      }
      setP(bodyCol, bodyOcc, x, y, pick(white, lum, x, y, 0.24), 1);
    }
  }

  // Large iconic navy sailor collar with crisp double white lines!
  for (let y = 24; y <= 75; y++) {
    const u = (y - 24) / 51;
    const outerW = 35.0 + Math.sin(u * Math.PI * 0.7) * 9.0 - (y > 54 ? (y - 54) * 2.8 : 0);
    for (let x = Math.floor(cx - outerW); x <= Math.ceil(cx + outerW); x++) {
      const dx = x - cx, adx = Math.abs(dx);
      const vOpen = Math.max(0, (70 - y) * 0.35);
      if (y < 70 && adx < vOpen) {
        // White inner modesty panel below neck
        setP(colCol, colOcc, x, y, y < 32 ? navy[0] : pick(white, 0.76 - dx * 0.02, x, y, 0.2), 1);
        continue;
      }
      const edgeOut = outerW - adx;
      const s1 = edgeOut >= 2.8 && edgeOut <= 5.0 && y >= 36;
      const s2 = edgeOut >= 7.8 && edgeOut <= 10.0 && y >= 39;
      if (s1 || s2) setP(colCol, colOcc, x, y, pick(white, 0.90 - (dx > 16 ? 0.28 : 0), x, y, 0.16), 2);
      else setP(colCol, colOcc, x, y, pick(navy, 0.50 - dx * 0.008 - (edgeOut < 2.2 ? 0.18 : 0), x, y, 0.22), 2);
    }
  }

  // Red silk sailor scarf knot & twin pointed swaying tails
  for (let j = 0; j < 40; j++) {
    const u = j / 39;
    const lx = cx - 4.8 - u * 10.5;
    const rx = cx + 4.8 + u * 10.5;
    const hw = 4.8 + (1 - u) * 1.4;
    for (let w = -Math.round(hw); w <= Math.round(hw); w++) {
      const isEdge = Math.abs(w) === Math.round(hw) || j === 39;
      setP(scarfCol, scarfOcc, Math.round(lx + w), 74 + j, isEdge ? outRed : pick(red, 0.62 - w * 0.08 - u * 0.1, Math.round(lx + w), 74 + j, 0.2), 3);
      setP(scarfCol, scarfOcc, Math.round(rx + w), 74 + j, isEdge ? outRed : pick(red, 0.50 - w * 0.08 - u * 0.12, Math.round(rx + w), 74 + j, 0.2), 3);
    }
  }
  for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) {
    const d = Math.hypot(dx / 7.5, dy / 5.5);
    if (d <= 1.0) setP(scarfCol, scarfOcc, cx + dx, 71 + dy, d > 0.85 ? outRed : pick(red, 0.68 - dx * 0.04 - dy * 0.06, cx + dx, 71 + dy, 0.2), 3);
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const n = oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size];
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = n === 3 ? outRed : n === 2 ? outNavy : (lit ? outL : outSlate);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL);
  const spR = makeOutlined(slvColR, slvOccR);
  const spB = makeOutlined(bodyCol, bodyOcc);
  const spC = makeOutlined(colCol, colOcc);
  const spS = makeOutlined(scarfCol, scarfOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.8;
    const flap = Math.sin(ph - 0.3) * 2.8;

    for (const [sp, mult] of [[spL, 0.85], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 34) / 82, 0, 1);
        const dx = Math.round(sway * 0.55 * mult * Math.pow(u, 1.35));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 30) / 98, 0, 1);
      const dx = Math.round(sway * 0.35 * Math.pow(u, 1.4));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }
    for (let y = spC.y0; y <= spC.y1; y++) {
      const lift = y > 52 ? Math.round(flap * ((y - 52) / 23)) : 0;
      const sr = y * size, dr = (y - lift) * size;
      for (let x = spC.x0; x <= spC.x1; x++) { const c = spC.col[sr + x]; if (c) data[dr + x] = c; }
    }
    for (let y = spS.y0; y <= spS.y1; y++) {
      const u = clamp((y - 74) / 40, 0, 1);
      const dx = Math.round(sway * 1.1 * Math.pow(u, 1.3));
      const sr = y * size;
      for (let x = spS.x0; x <= spS.x1; x++) { const c = spS.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sailoruniform_hi;
},
function(){
const raincoat_hi = (() => {
  // レインコート　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const yellow = mk(["#6b420b","#9e6510","#cc8e14","#ebba1e","#f7d436","#ffe66e","#fff4ad","#fffdf0"]);
  const snap = mk(["#606e8c","#99a8c4","#cfd9eb","#ffffff"]);
  const outD = hex("#301d12"), outM = hex("#593918"), outL = hex("#8a5d1c");
  const glossW = hex("#fffef2"), glossM = hex("#fff0a8");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const glossMask = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, g = 0) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
    if (g) glossMask[i] = 1;
  }

  // Plump rounded vinyl rain hood on top
  for (let y = 16; y <= 49; y++) {
    const u = (y - 16) / 33;
    const hw = 14 + Math.sin(u * Math.PI * 0.72) * 19.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      if (y >= 26 && y <= 46 && ((dx / 15.8) ** 2 + ((y - 38) / 14.0) ** 2 <= 1.0)) {
        setP(bodyCol, bodyOcc, x, y, pick(yellow, 0.14 + (y - 26) * 0.015, x, y, 0.2), 0);
        continue;
      }
      const lum = 0.62 - dx * 0.014 - (y > 42 ? (y - 42) * 0.03 : 0);
      setP(bodyCol, bodyOcc, x, y, pick(yellow, lum, x, y), dx < 8 ? 1 : 0);
    }
  }

  // Smooth slicker sleeves
  function buildSleeve(side, cB, oB) {
    for (let y = 43; y <= 114; y++) {
      const u = (y - 43) / 71;
      const armCx = cx + side * (29.5 + u * 20.5);
      const hw = 12.2 - u * 1.8;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        let lum = 0.62 - lx * 0.26 - (side > 0 ? 0.10 : 0);
        if (y === 106) setP(cB, oB, x, y, outM, 0);
        else {
          if (y > 106) lum -= 0.10;
          setP(cB, oB, x, y, pick(yellow, lum, x, y), side < 0 || lx < 0.2 ? 1 : 0);
        }
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Flared smooth yellow rain slicker torso & skirt (y: 41..144)
  for (let y = 41; y <= 144; y++) {
    const u = (y - 41) / 103;
    const hw = 28.5 + Math.pow(u, 1.1) * 19.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const fold = y > 76 ? Math.sin(nx * 5.8) * 0.08 * u : 0;
      let lum = 0.62 - nx * 0.24 + fold;
      if (y > 140) lum -= 0.18;
      if (y === 138 && ((x % 5) < 3)) lum -= 0.14;
      // Placket overlap edge shadow
      if (Math.abs(dx - 2.2) < 1.1) { setP(bodyCol, bodyOcc, x, y, outM, 0); continue; }
      if (dx > -4 && dx < 1.4) lum += 0.10;
      setP(bodyCol, bodyOcc, x, y, pick(yellow, lum, x, y), nx < 0.55 ? 1 : 0);
    }
  }

  // Two large flapped vinyl pockets with white snap dots
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? cx - 29 : cx + 9;
    for (let y = 94; y <= 119; y++) {
      for (let x = px0; x <= px0 + 20; x++) {
        const edge = x === px0 || x === px0 + 20 || y === 119;
        if (edge) setP(bodyCol, bodyOcc, x, y, outM, 0);
        else if (y === 101) setP(bodyCol, bodyOcc, x, y, yellow[1], 0);
        else if (y < 101) setP(bodyCol, bodyOcc, x, y, pick(yellow, side < 0 ? 0.72 : 0.58, x, y), 1);
        else setP(bodyCol, bodyOcc, x, y, pick(yellow, side < 0 ? 0.62 : 0.46, x, y), 1);
      }
    }
    const sx = px0 + 10, sy = 98;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) setP(bodyCol, bodyOcc, sx + dx, sy + dy, snap[dx + dy < 0 ? 3 : 1], 0);
    }
  }

  // Glossy white snap buttons down center placket
  for (const by of [54, 72, 90, 108, 126]) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.1) setP(bodyCol, bodyOcc, cx - 1 + dx, by + dy, d > 2.3 ? outD : pick(snap, 0.80 - dx * 0.14 - dy * 0.14, cx - 1 + dx, by + dy, 0.18), 0);
    }
  }

  function makeOutlined(cB, oB, dbl) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : (y > 100 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (dbl) {
      for (let y = 136; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && oB[i - size] && !oB[i + size]) out[i] = outD;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL, false);
  const spR = makeOutlined(slvColR, slvOccR, false);
  const spB = makeOutlined(bodyCol, bodyOcc, true);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.8;
    const sheenX = 16 + (t / N) * 165;

    for (const [sp, mult] of [[spL, 0.9], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 43) / 71, 0, 1);
        const dx = Math.round(sway * 0.45 * mult * Math.pow(u, 1.4));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) {
          let c = sp.col[sr + x];
          if (!c) continue;
          if (glossMask[sr + x]) {
            const dist = Math.abs((x + y * 0.36) - sheenX);
            if (dist < 7.5) c = dist < 3.4 ? glossW : glossM;
          }
          data[sr + x + dx] = c;
        }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 41) / 103, 0, 1);
      const dx = Math.round(sway * Math.pow(u, 1.45));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        let c = spB.col[sr + x];
        if (!c) continue;
        if (glossMask[sr + x]) {
          const dist = Math.abs((x + y * 0.36) - sheenX);
          if (dist < 8.5) c = dist < 3.8 ? glossW : glossM;
        }
        data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return raincoat_hi;
},
function(){
const polo_hi = (() => {
  // ポロシャツ　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.28) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const green = mk(["#0c211b","#14382c","#1f5440","#2d7356","#42946e","#62b58b","#91d6b0"]);
  const white = mk(["#7e91b0","#aebfd6","#d6e1f0","#f4f7fc","#ffffff"]);
  const outD = hex("#0f1a19"), outM = hex("#19382e"), outL = hex("#2e614d");

  const cx = 82;
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const collarCol = new Uint32Array(size * size), collarOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Back neck inner opening
  for (let y = 26; y <= 41; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) setP(bodyCol, bodyOcc, x, y, green[0]);
  }

  // Short sleeves with crisp thin white cuff band
  for (const side of [-1, 1]) {
    for (let y = 39; y <= 84; y++) {
      const u = (y - 39) / 45;
      const armCx = cx + side * (36.5 + u * 20.0);
      const hw = 13.0 - u * 1.5;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const pique = (((x + y) & 1) === 0 ? 0.032 : -0.024);
        if (y >= 75 && y <= 78) {
          setP(bodyCol, bodyOcc, x, y, pick(white, 0.86 - lx * 0.24 - (side > 0 ? 0.08 : 0), x, y, 0.18));
        } else {
          setP(bodyCol, bodyOcc, x, y, pick(green, 0.50 - lx * 0.26 - (side > 0 ? 0.1 : 0) + pique, x, y));
        }
      }
    }
  }

  // Pique cotton polo torso (y: 36..136)
  for (let y = 36; y <= 136; y++) {
    const u = (y - 36) / 100;
    const hw = 35.5 + (y < 52 ? (y - 36) * 0.12 : -Math.sin(u * Math.PI * 0.8) * 1.4);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const pique = (((x + y) & 1) === 0 ? 0.032 : -0.024) + (((x * 3 + y) % 5 === 0) ? -0.015 : 0);
      let lum = 0.50 - nx * 0.24 + pique;
      if (y > 130) lum -= 0.14;
      if (y >= 124 && Math.abs(Math.abs(dx) - hw + 2.0) < 1.5) lum -= 0.26;
      if (y >= 42 && y <= 84 && Math.abs(Math.abs(dx) - 34.5) < 1.4) lum -= 0.22;
      setP(bodyCol, bodyOcc, x, y, pick(green, lum, x, y));
    }
  }

  // Short front placket with two tiny white buttons
  for (let y = 46; y <= 73; y++) {
    setP(bodyCol, bodyOcc, cx - 5, y, green[0]);
    setP(bodyCol, bodyOcc, cx + 5, y, green[0]);
    for (let dx = -4; dx <= 4; dx++) setP(bodyCol, bodyOcc, cx + dx, y, pick(green, 0.56 - dx * 0.035, cx + dx, y, 0.2));
  }
  for (const by of [55, 65]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.3) setP(bodyCol, bodyOcc, cx + dx, by + dy, white[dx + dy < 0 ? 4 : 1]);
    }
  }

  // Ribbed fold-down polo collar (separate layer for subtle lift!)
  for (const side of [-1, 1]) {
    for (let y = 26; y <= 50; y++) {
      const k = (y - 26) / 24;
      const x0 = cx + side * (4.5 + k * 1.2);
      const x1 = cx + side * (20.5 + k * 5.8);
      const minX = Math.floor(Math.min(x0, x1)), maxX = Math.ceil(Math.max(x0, x1));
      for (let x = minX; x <= maxX; x++) {
        const rib = Math.sin(x * 1.25) * 0.08;
        const rim = y >= 49 || y === 26;
        setP(collarCol, collarOcc, x, y, rim ? green[0] : pick(green, (side < 0 ? 0.64 : 0.44) + rib, x, y, 0.22));
      }
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : (y > 100 ? outD : outM);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spB = makeOutlined(bodyCol, bodyOcc);
  const spC = makeOutlined(collarCol, collarOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.round(Math.sin(ph) * 2.6);

    for (let y = spB.y0; y <= spB.y1; y++) {
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) {
        const c = spB.col[sr + x];
        if (!c) continue;
        const dx = y > 110 ? Math.round(Math.sin(ph - ((x - cx) / 40) * 1.4) * 3.2 * Math.pow((y - 110) / 26, 1.35)) : 0;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[sr + tx] = c;
      }
    }
    for (let y = spC.y0; y <= spC.y1; y++) {
      const sr = y * size;
      for (let x = spC.x0; x <= spC.x1; x++) {
        const c = spC.col[sr + x];
        if (!c) continue;
        const tip = y > 38 ? Math.round(lift * ((y - 38) / 12)) : 0;
        data[(y - tip) * size + x] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return polo_hi;
},
function(){
const tanktop_hi = (() => {
  // タンクトップ　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const sky = mk(["#1b4678","#2b6ba8","#428fd1","#63b2ed","#8fd0fc","#bde8ff","#e6f7ff"]);
  const outD = hex("#18243d"), outL = hex("#3f6fa6");

  const cx = 82;
  const col = new Uint32Array(size * size), occ = new Uint8Array(size * size);
  const ribMask = new Float32Array(size * size);

  function setP(x, y, c, r = 0) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; ribMask[i] = r;
  }

  // Hollow back neck panel visible behind deep front scoop
  for (let y = 24; y <= 46; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      setP(x, y, pick(sky, 0.14 + (y - 24) * 0.012, x, y, 0.2), 0);
    }
  }

  // Wide-strap vertical ribbed cotton tank top (y: 21..144)
  for (let y = 21; y <= 144; y++) {
    let hw;
    if (y < 56) {
      const au = (y - 21) / 35;
      hw = 35.5 + Math.pow(au, 2.2) * 8.0;
    } else {
      hw = 43.5 - Math.sin(((y - 56) / 88) * Math.PI * 0.85) * 4.5;
    }
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const neckHalf = y < 52 ? 20.5 - Math.pow((y - 21) / 31, 2.0) * 16.5 : -1;
      if (y < 52 && Math.abs(dx) < neckHalf) continue;
      const hemCut = Math.round(nx * nx * -4.0);
      if (y > 142 + hemCut) continue;

      const isEdgeTrim = (y < 53 && Math.abs(Math.abs(dx) - neckHalf) < 3.0) ||
                         (y < 56 && Math.abs(Math.abs(dx) - hw) < 3.0) ||
                         (y >= 138 + hemCut);
      const rib = Math.cos((dx / 4.2) * Math.PI * 2);
      if (isEdgeTrim) {
        const lum = 0.60 - nx * 0.24 + (y >= 138 + hemCut ? -0.10 : 0.06);
        setP(x, y, pick(sky, lum, x, y, 0.22), 0);
      } else {
        const stitch = Math.sin(y * 1.15) * 0.04;
        const lum = 0.56 - nx * 0.24 + rib * 0.18 + stitch;
        setP(x, y, pick(sky, lum, x, y, 0.24), rib);
      }
    }
  }

  const out = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        out[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
        out[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.4;
    const lightY = 18 + (t / N) * 140;

    for (let y = y0; y <= y1; y++) {
      const u = y > 78 ? clamp((y - 78) / 66, 0, 1) : 0;
      const dx = Math.round(sway * Math.pow(u, 1.4));
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        let c = out[sr + x];
        if (!c) continue;
        const r = ribMask[sr + x];
        if (r > 0.25) {
          const dist = Math.abs((y + (x - cx) * 0.2) - lightY);
          if (dist < 13.0) c = dist < 5.5 && r > 0.65 ? sky[6] : sky[5];
        }
        data[sr + x + dx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tanktop_hi;
}
]);
