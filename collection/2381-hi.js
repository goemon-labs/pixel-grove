window.pixelBatch("2381-hi",[
function(){
const serverrack_hi = (() => {
  // サーバーラック　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0a0c16"), outL: hex("#455070"), white: hex("#ffffff"),
    cab: [hex("#121622"), hex("#1c2233"), hex("#29324a"), hex("#3c4866"), hex("#58678f"), hex("#8293bd")],
    recess: hex("#0d101c"),
    blade: [hex("#1e2538"), hex("#2d364f"), hex("#3f4c6b"), hex("#58688c"), hex("#8293bd")],
    screwD: hex("#6e7e9e"), screwL: hex("#cbd7ed"),
    g0: hex("#114a2b"), g1: hex("#2cd46f"), g2: hex("#b8ffd0"),
    b0: hex("#123b82"), b1: hex("#3ca8ff"), b2: hex("#ccefff")
  };

  // Pre-render oblique tall black steel rack cabinet + 5 slim server blades (y=16..143 -> 128px = 80.0% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Sturdy feet
  for (let y = 135; y <= 143; y++) {
    for (let x = 38; x <= 51; x++) { occ[y * size + x] = 1; baseBuf[y * size + x] = y > 140 ? P.cab[0] : P.cab[1]; }
    for (let x = 104; x <= 117; x++) { occ[y * size + x] = 1; baseBuf[y * size + x] = y > 140 ? P.cab[0] : P.cab[1]; }
  }
  // Oblique top lid & right side panel
  for (let s = 0; s <= 11; s++) {
    const y = 27 - s;
    for (let x = 34 + s; x <= 116 + s; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = s === 11 || s === 0 ? P.cab[5] : P.cab[3];
    }
  }
  for (let s = 1; s <= 11; s++) {
    const x = 116 + s;
    const yTop = 28 - s, yBot = 134 - s;
    for (let y = yTop; y <= yBot; y++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = y === yTop ? P.cab[5] : (s >= 7 ? P.cab[0] : P.cab[1]);
    }
  }
  // Front steel frame
  for (let y = 28; y <= 134; y++) {
    for (let x = 34; x <= 116; x++) {
      occ[y * size + x] = 1;
      let col = P.recess;
      if (x <= 38 || x >= 112 || y <= 31 || y >= 131) col = P.cab[2];
      if (x === 34) col = P.cab[4];
      if (y === 28 && x < 104) col = P.cab[5];
      if (x === 116 || y === 134) col = P.cab[0];
      baseBuf[y * size + x] = col;
    }
  }
  // Five horizontal slim server units
  const bladeYs = [];
  for (let u = 0; u < 5; u++) {
    const uy0 = 33 + u * 19;
    const uy1 = uy0 + 16;
    bladeYs.push(uy0 + 8);
    for (let y = uy0; y <= uy1; y++) {
      for (let x = 40; x <= 110; x++) {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let col = P.blade[clamp(Math.round((0.56 - (y - uy0) / 16 * 0.42 + dither) * 4), 0, 4)];
        if (y === uy0) col = P.blade[4];
        else if (y >= uy1 - 1) col = P.blade[0];
        // Recessed ventilation honeycomb louver slots on left half
        if (y >= uy0 + 4 && y <= uy1 - 4 && x >= 47 && x <= 82 && ((x - 47) % 4 < 2)) {
          col = P.recess;
        }
        // Subtle rack ear brackets + silver Torx screws
        if ((x === 43 || x === 107) && Math.abs(y - (uy0 + 8)) <= 1) {
          col = y === uy0 + 7 ? P.screwL : P.screwD;
        }
        baseBuf[y * size + x] = col;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 65 && x < 105 ? P.outL : P.outD;
      }
    }
  }

  function stampLED(cx, cy, lit, hot, c0, c1, c2) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const px = cx + dx, py = cy + dy;
        const idx = py * size + px;
        if (d <= 1.5) data[idx] = lit ? (hot ? P.white : c2) : c0;
        else if (d <= 2.3) data[idx] = lit ? c1 : c0;
        else if (lit && ((px + py) & 1) === 0) data[idx] = mixC(sprite[idx], c1, 0.5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(sprite);

    for (let u = 0; u < 5; u++) {
      const ly = bladeYs[u];
      const pG = ((t + u * 7) % 12) < 5;
      const pB = ((t + u * 11 + 4) % 10) < 4;
      const p2 = ((t + u * 5 + 2) % 8) < 3;
      stampLED(88, ly, pG, ((t + u * 7) % 12) === 1, P.g0, P.g1, P.g2);
      stampLED(95, ly, pB, ((t + u * 11 + 4) % 10) === 1, P.b0, P.b1, P.b2);
      stampLED(101, ly, p2, ((t + u * 5 + 2) % 8) === 0, P.g0, P.g1, P.g2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return serverrack_hi;
},
function(){
const nasbox_hi = (() => {
  // NAS装置　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0a0c16"), outL: hex("#455070"), white: hex("#ffffff"),
    box: [hex("#111520"), hex("#1c2233"), hex("#283047"), hex("#3a4563"), hex("#546287"), hex("#7c8db5")],
    seam: hex("#0c101a"),
    tray: [hex("#1f2536"), hex("#2e364f"), hex("#414c6b"), hex("#5c6b91")],
    latchD: hex("#6e7e9e"), latchL: hex("#c4d2eb"),
    g0: hex("#114a2b"), g1: hex("#32de75"), g2: hex("#c2ffd6"),
    o0: hex("#6e300a"), o1: hex("#ff9929"), o2: hex("#ffe6b3")
  };

  // Pre-render oblique matte-black 4-bay NAS enclosure (x=22..138, y=24..135 -> 117px = 73.1% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Rubber feet
  for (let y = 128; y <= 135; y++) {
    for (let x = 28; x <= 42; x++) { occ[y * size + x] = 1; baseBuf[y * size + x] = P.box[0]; }
    for (let x = 102; x <= 116; x++) { occ[y * size + x] = 1; baseBuf[y * size + x] = P.box[0]; }
  }
  // Oblique top lid tilted back-right
  for (let s = 0; s <= 21; s++) {
    const y = 46 - s;
    for (let x = 22 + s; x <= 117 + s; x++) {
      occ[y * size + x] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      baseBuf[y * size + x] = (s === 0 || s === 21) ? P.box[5] : P.box[clamp(Math.round((0.68 - (x - 22) / 140 * 0.25 + dither) * 5), 3, 4)];
    }
  }
  // Oblique right side panel with crisp side intake vents
  for (let s = 1; s <= 21; s++) {
    const x = 117 + s;
    const yTop = 47 - s, yBot = 127 - s;
    for (let y = yTop; y <= yBot; y++) {
      occ[y * size + x] = 1;
      let col = y === yTop ? P.box[5] : (s >= 16 ? P.box[0] : P.box[1]);
      if (s >= 5 && s <= 15 && y >= 62 && y <= 102 && (y % 6 < 2)) col = P.seam;
      baseBuf[y * size + x] = col;
    }
  }
  // Front matte-black bezel face
  for (let y = 47; y <= 127; y++) {
    for (let x = 22; x <= 117; x++) {
      occ[y * size + x] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let col = P.box[clamp(Math.round((0.46 - (y - 47) / 80 * 0.26 + dither) * 5), 1, 2)];
      if (y === 47) col = P.box[5];
      else if (x === 22) col = P.box[4];
      else if (y >= 123) col = P.box[0];
      else if (x === 117) col = P.box[0];
      baseBuf[y * size + x] = col;
    }
  }
  // Four vertical drive bay caddies (x=30..109)
  const bayXs = [];
  for (let b = 0; b < 4; b++) {
    const bx0 = 30 + b * 20;
    const bx1 = bx0 + 16;
    bayXs.push(bx0);
    for (let y = 64; y <= 118; y++) {
      for (let x = bx0; x <= bx1; x++) {
        let col = P.tray[1];
        if (y === 64 || x === bx0) col = P.tray[3];
        else if (y === 118 || x === bx1) col = P.seam;
        else if (y >= 72 && y <= 98 && ((y - 72) % 4 < 2) && x >= bx0 + 2 && x <= bx1 - 2) col = P.seam;
        // Brushed metallic eject latch handle at bottom of bay
        else if (y >= 105 && y <= 112 && x >= bx0 + 3 && x <= bx1 - 3) {
          col = y === 105 ? P.latchL : (y >= 111 ? P.seam : P.latchD);
        }
        baseBuf[y * size + x] = col;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 60 ? P.outL : P.outD;
      }
    }
  }

  function stampLED(cx, cy, lit, hot, c0, c1, c2) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.0) continue;
        const px = cx + dx, py = cy + dy;
        const idx = py * size + px;
        if (d <= 1.3) data[idx] = lit ? (hot ? P.white : c2) : c0;
        else if (d <= 2.1) data[idx] = lit ? c1 : c0;
        else if (lit && ((px + py) & 1) === 0) data[idx] = mixC(sprite[idx], c1, 0.52);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBay = Math.floor((t / N) * 8) % 4;
    data.set(sprite);

    for (let b = 0; b < 4; b++) {
      const bx0 = bayXs[b];
      const gOn = b === activeBay || ((t + b * 9) % 16) < 4;
      const oOn = ((t + b * 6 + 3) % 12) < 3;
      const hotG = b === activeBay && (t % 6) < 2;
      stampLED(bx0 + 5, 56, gOn, hotG, P.g0, P.g1, P.g2);
      stampLED(bx0 + 11, 56, oOn, hotG && oOn, P.o0, P.o1, P.o2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nasbox_hi;
},
function(){
const ultrawidemonitor_hi = (() => {
  // ウルトラワイドモニター　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0a0c16"), outL: hex("#455070"), white: hex("#ffffff"),
    bz: [hex("#141824"), hex("#22283a"), hex("#343d57"), hex("#546285"), hex("#8091b5")],
    sv: [hex("#4d5a75"), hex("#7484a3"), hex("#a2b3cf"), hex("#cddaf0"), hex("#f0f6ff")],
    scD: hex("#0b1122"), scM: hex("#111b36"), scL: hex("#19294f"),
    pDim: hex("#153e8a"), pMid: hex("#226cd6"), pHi: hex("#5cb8ff"), pHot: hex("#b8e8ff")
  };

  // Pre-render curved ultra-wide black monitor + thin brushed silver stand (x=14..145 -> 132px = 82.5% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Slim brushed silver stand shaft & wide minimal foot
  for (let y = 92; y <= 119; y++) {
    for (let x = 76; x <= 83; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = P.sv[clamp(Math.round((0.85 - (x - 76) / 7 * 0.78) * 4), 0, 4)];
    }
  }
  for (let y = 117; y <= 124; y++) {
    const f = (y - 117) / 7;
    const hw = Math.round(21 + f * 10);
    for (let x = 80 - hw; x <= 79 + hw; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = y <= 119 ? P.sv[4] : (y >= 123 ? P.sv[0] : P.sv[2]);
    }
  }

  // Curved screen columns metadata
  const cols = [];
  for (let x = 14; x <= 145; x++) {
    const nx = (x - 79.5) / 65.5;
    const curve = nx * nx * 6.5;
    const yTop = Math.round(48 - curve);
    const yBot = Math.round(97 + curve * 0.72);
    cols.push([x, yTop, yBot]);
    for (let y = yTop; y <= yBot; y++) {
      occ[y * size + x] = 1;
      let col = P.bz[1];
      if (y <= yTop + 1) col = P.bz[4];
      else if (y === yTop + 2) col = P.bz[2];
      else if (y >= yBot - 2) col = P.bz[0];
      else if (x <= 15 || x >= 144) col = P.bz[2];
      else if (x >= 18 && x <= 141 && y >= yTop + 4 && y <= yBot - 5) {
        col = P.scD;
      }
      baseBuf[y * size + x] = col;
    }
  }
  // Tiny silver bottom-center status badge dot
  baseBuf[95 * size + 79] = P.sv[4];
  baseBuf[95 * size + 80] = P.sv[2];

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 65 ? P.outL : P.outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activePane = Math.floor((t / N) * 3) % 3;
    data.set(sprite);

    // 3 curved vertical blue workspace panes: [22..57], [62..97], [102..137]
    for (const [x, yTop, yBot] of cols) {
      if (x < 18 || x > 141) continue;
      const sy0 = yTop + 4, sy1 = yBot - 5;
      let pane = -1, px0 = 0, px1 = 0;
      if (x >= 22 && x <= 57) { pane = 0; px0 = 22; px1 = 57; }
      else if (x >= 62 && x <= 97) { pane = 1; px0 = 62; px1 = 97; }
      else if (x >= 102 && x <= 137) { pane = 2; px0 = 102; px1 = 137; }

      for (let y = sy0; y <= sy1; y++) {
        const dither = bayer[y & 3][x & 3] / 16;
        let col = y > (sy0 + sy1) * 0.5 ? P.scM : P.scD;
        // Subtle glossy diagonal monitor glass sheen
        if (x + y * 1.4 > 140 && x + y * 1.4 < 164 && dither > 0.42) col = P.scL;

        if (pane >= 0) {
          const pTop = sy0 + 4, pBot = sy1 - 4;
          if (y >= pTop && y <= pBot) {
            const isAct = pane === activePane;
            if (y <= pTop + 5) {
              col = isAct ? (y <= pTop + 2 ? P.pHot : P.pHi) : P.pMid;
            } else if (x === px0 || x === px1 || y === pBot) {
              col = isAct ? P.pHi : P.pDim;
            } else {
              col = isAct ? mixC(P.scM, P.pMid, 0.42) : mixC(P.scD, P.pDim, 0.30);
              // Abstract horizontal content bars inside pane (no text)
              if (y >= pTop + 10 && y <= pTop + 12 && x >= px0 + 5 && x <= px1 - 8) {
                col = isAct ? P.white : P.pHi;
              } else if (y >= pTop + 17 && y <= pTop + 19 && x >= px0 + 5 && x <= px1 - 14) {
                col = isAct ? P.pHot : P.pMid;
              } else if (y >= pTop + 24 && y <= pTop + 26 && x >= px0 + 5 && x <= px1 - 10) {
                col = isAct ? P.pHi : P.pDim;
              }
            }
          }
        }
        data[y * size + x] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ultrawidemonitor_hi;
},
function(){
const usbhub_hi = (() => {
  // USBドッキングハブ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#131828"), outL: hex("#637494"), white: hex("#ffffff"),
    al: [hex("#4d5c78"), hex("#6a7b99"), hex("#8a9cb8"), hex("#aabbd4"), hex("#c9d8ed"), hex("#e4eefb"), hex("#f5f9ff")],
    portD: hex("#0e121e"), portRim: hex("#3b4661"), brass: hex("#cf9f3c"), brassL: hex("#f0cb6e"),
    b0: hex("#123c86"), b1: hex("#3caaff"), b2: hex("#c8f0ff"),
    g0: hex("#124e2d"), g1: hex("#32e078"), g2: hex("#c6ffda")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render sleek brushed aluminum USB docking hub (x=15..144 -> 130px = 81.3% occ, NO cables!)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Slanted anodized aluminum top lid (y=54..79)
  for (let y = 54; y <= 79; y++) {
    const f = (y - 54) / 25;
    const lx = Math.round(28 - f * 13);
    const rx = Math.round(133 + f * 11);
    for (let x = lx; x <= rx; x++) {
      occ[y * size + x] = 1;
      const grain = (hash2(x >> 2, y) - 0.5) * 0.06;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const diag = ((x - lx) + (y - 54) * 1.45) / 145;
      let v = 0.72 - Math.abs(diag - 0.42) * 0.48 + grain + dither;
      if (y <= 55 || y >= 78) v = 0.96; // diamond-cut chamfer rim
      baseBuf[y * size + x] = P.al[clamp(Math.round(clamp(v, 0, 1) * 6), 0, 6)];
    }
  }
  // 2. Vertical brushed front fascia (x=15..144, y=80..107)
  for (let y = 80; y <= 107; y++) {
    for (let x = 15; x <= 144; x++) {
      if (sdfRR(x, y, 15, 76, 144, 107, 5.5) > 0) continue;
      occ[y * size + x] = 1;
      const grain = (hash2(x >> 2, y) - 0.5) * 0.06;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;
      let v = 0.44 - ((y - 80) / 27) * 0.34 - ((x - 15) / 129) * 0.14 + grain + dither;
      if (y === 80) v = 0.85;
      else if (y >= 104) v = 0.08;
      else if (x <= 18) v += 0.22;
      baseBuf[y * size + x] = P.al[clamp(Math.round(clamp(v, 0, 1) * 6), 0, 6)];
    }
  }
  // 3. Four recessed rectangular USB ports with brass contact tongues (strictly no cables!)
  const portXs = [43, 66, 89, 112];
  for (let i = 0; i < 4; i++) {
    const px0 = portXs[i], px1 = px0 + 18;
    for (let y = 90; y <= 101; y++) {
      for (let x = px0; x <= px1; x++) {
        let col = P.portD;
        if (y === 90 || x === px0 || x === px1 || y === 101) col = P.portRim;
        else if (y === 93 && x >= px0 + 3 && x <= px1 - 3) col = (x % 3 === 0) ? P.brassL : P.brass;
        else if (y === 94 && x >= px0 + 3 && x <= px1 - 3) col = P.portRim;
        baseBuf[y * size + x] = col;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 82 ? P.outL : P.outD;
      }
    }
  }

  function stampLED(cx, cy, lit, hot, c0, c1, c2) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.0) continue;
        const px = cx + dx, py = cy + dy;
        const idx = py * size + px;
        if (!occ[idx]) continue;
        if (d <= 1.6) data[idx] = lit ? (hot ? P.white : c2) : c0;
        else if (d <= 2.5) data[idx] = lit ? c1 : c0;
        else if (lit && ((px + py) & 1) === 0) data[idx] = mixC(sprite[idx], c1, 0.55);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;
    data.set(sprite);

    const blueOn = u >= 0.04 && u < 0.90;
    const blueHot = u >= 0.06 && u < 0.24;
    stampLED(28, 94, blueOn, blueHot, P.b0, P.b1, P.b2);

    for (let i = 0; i < 4; i++) {
      const litT = 0.20 + i * 0.14;
      const gOn = u >= litT && u < 0.90;
      const gHot = u >= litT && u < litT + 0.10;
      stampLED(portXs[i] + 9, 85, gOn, gHot, P.g0, P.g1, P.g2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return usbhub_hi;
},
function(){
const audiomixer_hi = (() => {
  // オーディオインターフェース　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0a0c16"), outL: hex("#455070"), white: hex("#ffffff"),
    body: [hex("#111520"), hex("#1c2233"), hex("#273047"), hex("#394563"), hex("#546287"), hex("#7e90ba")],
    well: hex("#0c0f1a"),
    sv: [hex("#4d5a75"), hex("#7283a3"), hex("#9fb0cc"), hex("#ccd9ef"), hex("#eef5ff")],
    mOff: hex("#1a262c"),
    g0: hex("#1db858"), g1: hex("#66f28d"), g2: hex("#d4ffe0"),
    y0: hex("#d9b41c"), y1: hex("#ffea5e"),
    o0: hex("#e86c1c"), o1: hex("#ffad52")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render oblique matte-black compact audio interface (x=17..142 -> 126px = 78.8% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Slanted brushed top anodized cover
  for (let y = 42; y <= 65; y++) {
    const f = (y - 42) / 23;
    const lx = Math.round(30 - f * 13);
    const rx = Math.round(130 + f * 12);
    for (let x = lx; x <= rx; x++) {
      occ[y * size + x] = 1;
      const grain = (hash2(x >> 2, y) - 0.5) * 0.07;
      baseBuf[y * size + x] = (y <= 44 || y >= 64) ? P.body[5] : P.body[clamp(Math.round((0.68 - f * 0.14 + grain) * 5), 3, 4)];
    }
  }
  // Front charcoal faceplate
  for (let y = 66; y <= 116; y++) {
    for (let x = 17; x <= 142; x++) {
      if (sdfRR(x, y, 17, 62, 142, 116, 6.5) > 0) continue;
      occ[y * size + x] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let v = 0.42 - ((y - 66) / 50) * 0.28 + dither;
      if (y === 66) v = 0.85;
      else if (y >= 111) v = 0.08;
      else if (x <= 19) v = 0.72;
      else if (x >= 140) v = 0.14;
      baseBuf[y * size + x] = P.body[clamp(Math.round(clamp(v, 0, 1) * 5), 0, 5)];
    }
  }
  // Recessed dual VU meter well on right (x=108..131, y=72..109)
  for (let y = 71; y <= 110; y++) {
    for (let x = 107; x <= 132; x++) {
      baseBuf[y * size + x] = (y === 110 || x === 132) ? P.body[3] : P.well;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 68 ? P.outL : P.outD;
      }
    }
  }

  function drawKnob(cx, cy, ang) {
    const r = 14.5;
    // Soft cast drop shadow beneath cylindrical knob
    for (let dy = -16; dy <= 20; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if (Math.hypot(dx - 1, dy - 3.5) <= r + 1.5) data[(cy + dy) * size + (cx + dx)] = P.well;
      }
    }
    // Knurled metallic rim & radial brushed silver cap
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.0) continue;
        const idx = (cy + dy) * size + (cx + dx);
        if (d > r) {
          data[idx] = dx + dy < 0 ? P.sv[4] : P.outD;
          continue;
        }
        const a = Math.atan2(dy, dx);
        if (d > r - 2.6) {
          // Delicate knurling grip grooves around edge
          const knurl = Math.sin(a * 18) > 0.2 ? 0.14 : -0.14;
          const v = clamp(0.45 - (dx + dy) / 28 + knurl, 0, 1);
          data[idx] = P.sv[clamp(Math.round(v * 4), 0, 4)];
        } else {
          // Brushed circular aluminum dial top
          const sheen = Math.cos((a + 2.3) * 2) * 0.25;
          const v = clamp(0.60 - (dx + dy) / 30 + sheen, 0, 1);
          data[idx] = P.sv[clamp(Math.round(v * 4), 0, 4)];
        }
      }
    }
    // Crisp dark pointer indicator line rotating smoothly
    for (let k = 4.0; k <= 10.2; k += 0.7) {
      const px = Math.round(cx + Math.cos(ang) * k);
      const py = Math.round(cy + Math.sin(ang) * k);
      data[py * size + px] = P.outD;
      data[py * size + px + 1] = P.outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(sprite);

    const k1Ang = -Math.PI * 0.75 + Math.sin(ph) * 0.52;
    const k2Ang = -Math.PI * 0.55 - Math.cos(ph) * 0.48;
    drawKnob(47, 90, k1Ang);
    drawKnob(85, 90, k2Ang);

    // Dual vertical green -> yellow -> orange LED level meters dancing smoothly
    const l1 = Math.max(1, Math.min(7, Math.round(4.0 + 2.8 * Math.sin(ph * 2))));
    const l2 = Math.max(1, Math.min(7, Math.round(3.6 + 2.9 * Math.cos(ph * 3 + 0.8))));
    const levels = [l1, l2];
    const barXs = [110, 121];
    for (let b = 0; b < 2; b++) {
      const lv = levels[b];
      const bx = barXs[b];
      for (let s = 0; s < 7; s++) {
        const y0 = 104 - s * 5;
        const lit = s < lv;
        let cTop = P.mOff, cBot = P.mOff;
        if (lit) {
          if (s <= 3) { cTop = s === lv - 1 ? P.g2 : P.g1; cBot = P.g0; }
          else if (s <= 5) { cTop = P.y1; cBot = P.y0; }
          else { cTop = P.o1; cBot = P.o0; }
        }
        for (let dy = 0; dy < 3; dy++) {
          for (let dx = 0; dx < 8; dx++) {
            data[(y0 + dy) * size + (bx + dx)] = dy === 0 ? cTop : cBot;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return audiomixer_hi;
},
function(){
const condensermic_hi = (() => {
  // 卓上コンデンサーマイク　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c0e18"), outL: hex("#4d5a7a"), white: hex("#ffffff"),
    body: [hex("#121624"), hex("#1c2233"), hex("#283047"), hex("#3c4866"), hex("#58688f"), hex("#8293bd")],
    sv: [hex("#45526b"), hex("#687896"), hex("#96a8c7"), hex("#c7d6ec"), hex("#ecf4ff")],
    foam: hex("#151926"), foamL: hex("#262d42"),
    r0: hex("#6e111b"), r1: hex("#e62e3d"), r2: hex("#ff9e9e")
  };

  // Pre-render desktop condenser mic (height y=19..140 -> 122px = 76.3% occ, NO desk!)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const cx = 79.5;

  // 1. Weighted circular matte-black pedestal base (y=120..140)
  for (let y = 120; y <= 140; y++) {
    for (let x = 40; x <= 119; x++) {
      const nd = Math.hypot((x - cx) / 38.5, (y - 129.5) / 10.2);
      if (nd <= 1.0) {
        occ[y * size + x] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        let v = 0.52 - ((y - 120) / 20) * 0.44 - ((x - cx) / 38.5) * 0.24 + dither;
        if (y >= 134) v *= 0.42;
        else if (y <= 122 && Math.abs(x - 70) < 22) v = 0.88;
        baseBuf[y * size + x] = P.body[clamp(Math.round(clamp(v, 0, 1) * 5), 0, 5)];
      }
    }
  }
  // Short brushed chrome stand shaft
  for (let y = 107; y <= 124; y++) {
    for (let x = 73; x <= 86; x++) {
      occ[y * size + x] = 1;
      const u = (x - 73) / 13;
      const v = clamp(0.84 - Math.abs(u - 0.30) * 1.1, 0, 1);
      baseBuf[y * size + x] = P.sv[clamp(Math.round(v * 4), 0, 4)];
    }
  }
  // 2. Sculpted U-yoke cradle arms flanking mic body
  for (let y = 78; y <= 114; y++) {
    if (y >= 108) {
      for (let x = 50; x <= 109; x++) {
        occ[y * size + x] = 1;
        baseBuf[y * size + x] = y >= 112 ? P.body[0] : (y === 108 ? P.body[4] : P.body[2]);
      }
    } else {
      for (let dx = 0; dx <= 6; dx++) {
        occ[y * size + (49 + dx)] = 1;
        baseBuf[y * size + (49 + dx)] = dx <= 1 ? P.body[4] : (dx >= 5 ? P.body[0] : P.body[2]);
        occ[y * size + (104 + dx)] = 1;
        baseBuf[y * size + (104 + dx)] = dx <= 1 ? P.body[3] : (dx >= 4 ? P.body[0] : P.body[1]);
      }
    }
  }
  // Knurled silver pivot thumb-knobs
  for (let dy = -4; dy <= 4; dy++) {
    for (let x = 44; x <= 49; x++) { occ[(83 + dy) * size + x] = 1; baseBuf[(83 + dy) * size + x] = (dy & 1) ? P.sv[3] : P.sv[1]; }
    for (let x = 110; x <= 115; x++) { occ[(83 + dy) * size + x] = 1; baseBuf[(83 + dy) * size + x] = (dy & 1) ? P.sv[2] : P.sv[0]; }
  }
  // 3. Matte-black cylindrical mic body (x=60..99, y=60..104)
  for (let y = 60; y <= 104; y++) {
    for (let x = 60; x <= 99; x++) {
      occ[y * size + x] = 1;
      const u = (x - 60) / 39;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const cyl = Math.cos((u - 0.28) * Math.PI * 1.15) * 0.44;
      let v = clamp(0.32 + cyl + dither, 0, 1);
      if (y >= 101) v *= 0.45;
      baseBuf[y * size + x] = P.body[clamp(Math.round(v * 5), 0, 5)];
    }
  }
  // Horizontal brushed chrome collar ring between body & grille
  for (let y = 57; y <= 62; y++) {
    for (let x = 58; x <= 101; x++) {
      occ[y * size + x] = 1;
      const u = (x - 58) / 43;
      const v = clamp(0.88 - Math.abs(u - 0.28) * 1.05 - (y >= 61 ? 0.28 : 0), 0, 1);
      baseBuf[y * size + x] = P.sv[clamp(Math.round(v * 4), 0, 4)];
    }
  }

  // Precompute rounded silver woven wire-mesh grille pixel metadata (x=58..101, y=20..56)
  const grillePx = [];
  for (let y = 20; y <= 56; y++) {
    for (let x = 58; x <= 101; x++) {
      const dx = x - cx;
      const dy = Math.min(0, y - 41);
      if (y < 41 && Math.hypot(dx, dy) > 21.6) continue;
      occ[y * size + x] = 1;
      // Intricate double-diagonal woven wire-mesh pattern over dark acoustic foam!
      const w1 = ((x + y) % 4 === 0);
      const w2 = (((x - y) % 4) + 4) % 4 === 0;
      const isWire = w1 || w2;
      const nx = dx / 21.6;
      grillePx.push(y * size + x, x, y, nx, isWire ? 1 : 0);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 62 ? P.outL : P.outD;
      }
    }
  }

  const ledX = 79, ledY = 78;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(ph);
    const sheenX = 62 + Math.sin(ph) * 18;
    data.set(sprite);

    // Woven silver wire-mesh grille with gliding specular studio stripe!
    for (let i = 0; i < grillePx.length; i += 5) {
      const idx = grillePx[i], x = grillePx[i + 1], y = grillePx[i + 2], nx = grillePx[i + 3], isWire = grillePx[i + 4];
      const dSheen = Math.abs(x - sheenX);
      if (!isWire) {
        data[idx] = dSheen < 4.5 ? P.foamL : P.foam;
      } else {
        let v = 0.62 - nx * 0.44 - (y < 26 ? -0.18 : 0);
        if (dSheen < 4.2) v += 0.42;
        else if (dSheen < 8.5) v += 0.22;
        const c = P.sv[clamp(Math.round(clamp(v, 0, 1) * 4), 0, 4)];
        data[idx] = dSheen < 2.2 && nx < 0.35 ? P.white : c;
      }
    }

    // Softly pulsing red recording LED + gentle dithered crimson halo on matte mic body
    const hr = 6;
    for (let dy = -hr; dy <= hr; dy++) {
      for (let dx = -hr; dx <= hr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        const px = ledX + dx, py = ledY + dy;
        const idx = py * size + px;
        if (!occ[idx]) continue;
        const dither = bayer[py & 3][px & 3] / 16;
        if (d <= 2.4) data[idx] = pulse > 0.6 ? P.white : (pulse > 0.25 ? P.r2 : P.r1);
        else if (d <= 3.6) data[idx] = pulse > 0.45 ? P.r1 : P.r0;
        else if (pulse > 0.25 && dither < pulse * 0.55) {
          data[idx] = mixC(sprite[idx], P.r1, (1 - d / hr) * pulse * 0.65);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return condensermic_hi;
},
function(){
const ringlight_hi = (() => {
  // 卓上リングライト　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c0e18"), outL: hex("#4d5878"),
    pole: [hex("#131724"), hex("#22283a"), hex("#343e59"), hex("#546287"), hex("#7c8db8")],
    rimD: hex("#32394f"), rimM: hex("#546080"), rimL: hex("#8d9ec4")
  };

  const WARM_HI = [255, 240, 194], WARM_MID = [255, 206, 126], WARM_EDGE = [235, 152, 70];
  const COOL_HI = [255, 255, 255], COOL_MID = [242, 249, 255], COOL_EDGE = [190, 220, 248];

  // Pre-render weighted round stand base, slender telescoping pole, clamp collar & ring rim
  // Total height y=18..141 -> 124px = 77.5% occ!
  const cx = 79.5, cy = 58.0;
  const rOut = 39.0, rIn = 25.0;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Round weighted matte pedestal base (y=122..141)
  for (let y = 122; y <= 141; y++) {
    for (let x = 47; x <= 112; x++) {
      const nd = Math.hypot((x - cx) / 31.8, (y - 131.5) / 8.8);
      if (nd <= 1.0) {
        occ[y * size + x] = 1;
        let v = 0.55 - ((y - 122) / 19) * 0.45 - ((x - cx) / 32) * 0.22;
        if (y >= 136) v *= 0.4;
        else if (y <= 125 && Math.abs(x - 72) < 16) v = 0.90;
        baseBuf[y * size + x] = P.pole[clamp(Math.round(clamp(v, 0, 1) * 4), 0, 4)];
      }
    }
  }
  // 2. Slender telescoping pole
  for (let y = 96; y <= 129; y++) {
    const pw = y > 112 ? 6.0 : 5.0;
    for (let x = Math.floor(cx - pw); x <= Math.ceil(cx + pw); x++) {
      occ[y * size + x] = 1;
      const u = (x - (cx - pw)) / (pw * 2);
      const v = clamp(0.84 - Math.abs(u - 0.30) * 1.15, 0, 1);
      baseBuf[y * size + x] = P.pole[clamp(Math.round(v * 4), 0, 4)];
    }
  }
  // Articulated tilt collar clamp directly below ring
  for (let y = 96; y <= 105; y++) {
    for (let x = 69; x <= 90; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = y <= 98 ? P.pole[4] : (y >= 103 ? P.pole[0] : P.pole[2]);
    }
  }

  // Ring light casing + diffuser tube pixel list
  const tubePx = [];
  for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
    for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > rOut || d < rIn) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      if (d > rOut - 2.6 || d < rIn + 2.4) {
        baseBuf[idx] = dy < -4 ? P.rimL : (dy > 14 ? P.rimD : P.rimM);
      } else {
        const midD = (rOut + rIn) * 0.5;
        const dc = Math.abs(d - midD) / ((rOut - rIn) * 0.5 - 2.4);
        const bead = Math.sin(Math.atan2(dy, dx) * 24) * 0.06;
        tubePx.push(idx, clamp(dc, 0, 1), bead, x, y);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 65 ? P.outL : P.outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Smooth color temperature cycle: 0 = soft warm amber <-> 1 = pure bright daylight white
    const temp = 0.5 - 0.5 * Math.cos(ph);
    data.set(sprite);

    const hiCol = mixRGB(WARM_HI, COOL_HI, temp);
    const midCol = mixRGB(WARM_MID, COOL_MID, temp);
    const edgeCol = mixRGB(WARM_EDGE, COOL_EDGE, temp);

    for (let i = 0; i < tubePx.length; i += 5) {
      const idx = tubePx[i], dc = tubePx[i + 1], bead = tubePx[i + 2];
      const x = tubePx[i + 3], y = tubePx[i + 4];
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
      const k = clamp(dc + bead + dither, 0, 1);
      const rgb = k < 0.45 ? mixRGB(hiCol, midCol, k / 0.45) : mixRGB(midCol, edgeCol, (k - 0.45) / 0.55);
      data[idx] = pack(Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2]));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ringlight_hi;
},
function(){
const ssddrive_hi = (() => {
  // 外付けSSD　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = [10, 14, 28], OUT_L = [66, 94, 152];
  const LIP = [15, 24, 52], BASE = [30, 48, 92], GROOVE_D = [16, 26, 56], GROOVE_L = [54, 78, 128];
  const RIM_HI = [86, 118, 180], SHEEN = [196, 226, 255], WHITE = [255, 255, 255];
  const LED_OFF = [20, 42, 92], LED_ON = [74, 188, 255], LED_HOT = [228, 250, 255];

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Precompute rounded dark-navy anodized aluminum portable SSD (x=16..143 -> 128px = 80.0% occ, NO cable!)
  const x0 = 16, y0 = 46, x1 = 143, y1 = 113, rad = 18.5;
  const pxIdx = [], pxRGB = [], pxTop = [];

  for (let y = y0 - 2; y <= y1 + 2; y++) {
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const d = sdfRR(x, y, x0, y0, x1, y1, rad);
      if (d > 1.55) continue;
      let rgb, top = 0; // -1 outline, 0 lip, 1 brushed top face
      if (d > 0.05) {
        rgb = y < 78 ? OUT_L : OUT_D;
        top = -1;
      } else if (y >= y1 - 10) {
        // Slim metallic chamfered edge wall thickness
        rgb = mixRGB(LIP, OUT_D, (y - (y1 - 10)) / 10 * 0.45);
        top = 0;
      } else {
        top = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const grain = (hash2(x >> 2, y) - 0.5) * 0.06;
        const vGrad = clamp(0.18 - ((y - y0) / (y1 - y0)) * 0.25 + grain + dither, -0.1, 0.35);
        rgb = mixRGB(BASE, RIM_HI, clamp(vGrad + 0.25, 0, 1));
        if (y >= y1 - 12 && x >= x0 + 14 && x <= x1 - 14) rgb = RIM_HI;
        else if (d > -2.5 && y < y1 - 11) rgb = mixRGB(RIM_HI, SHEEN, 0.45);
        // Sculpted industrial anodized grip ribs on left 2/3 of SSD
        if ((y === 62 || y === 72 || y === 82 || y === 92) && x >= 34 && x <= 104) rgb = GROOVE_D;
        else if ((y === 63 || y === 73 || y === 83 || y === 93) && x >= 34 && x <= 104) rgb = GROOVE_L;
        // Subtle USB-C side recess notch hint on far-right edge (no cable!)
        if (x >= x1 - 3 && y >= 72 && y <= 84) { rgb = OUT_D; top = 0; }
      }
      pxIdx.push(y * size + x);
      pxRGB.push(rgb[0], rgb[1], rgb[2]);
      pxTop.push(top);
    }
  }

  const lx = 123, ly = 78;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Blink blue communication LED crisply 3 times!
    const ledBlink = (t >= 0 && t < 3) || (t >= 6 && t < 9) || (t >= 12 && t < 15);
    const ledHot = (t === 1 || t === 7 || t === 13);
    const sweep = -20 + ((t / N) + 0.30) % 1 * 226;
    data.fill(0);

    for (let i = 0; i < pxIdx.length; i++) {
      const idx = pxIdx[i];
      const top = pxTop[i];
      let r = pxRGB[i * 3], g = pxRGB[i * 3 + 1], b = pxRGB[i * 3 + 2];

      if (top === 1) {
        const x = idx % size, y = (idx / size) | 0;
        // Gliding white diagonal metallic reflection sheen across brushed navy aluminum
        const sd = Math.abs((x + (y - 78) * 0.62) - sweep);
        if (sd < 5.2) {
          r = Math.round(r + (WHITE[0] - r) * 0.85);
          g = Math.round(g + (WHITE[1] - g) * 0.85);
          b = Math.round(b + (WHITE[2] - b) * 0.85);
        } else if (sd < 13.5) {
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
          const k = clamp(((13.5 - sd) / 8.3) * 0.62 + dither, 0, 1);
          r = Math.round(r + (SHEEN[0] - r) * k);
          g = Math.round(g + (SHEEN[1] - g) * k);
          b = Math.round(b + (SHEEN[2] - b) * k);
        }
        // Small blinking blue communication LED near right end
        const ld = Math.hypot(x - lx, y - ly);
        if (ld <= 3.6) {
          const lc = ledHot ? WHITE : (ledBlink ? LED_HOT : LED_OFF);
          r = lc[0]; g = lc[1]; b = lc[2];
        } else if (ld <= 5.4) {
          const lc = ledBlink ? LED_ON : LED_OFF;
          r = lc[0]; g = lc[1]; b = lc[2];
        } else if (ledBlink && ld <= 9.2) {
          const dither = bayer[y & 3][x & 3] / 16;
          if (dither < 0.72 * (1 - (ld - 5.4) / 3.8)) {
            const k = 0.58 * (1 - (ld - 5.4) / 3.8);
            r = Math.round(r + (LED_ON[0] - r) * k);
            g = Math.round(g + (LED_ON[1] - g) * k);
            b = Math.round(b + (LED_ON[2] - b) * k);
          }
        }
      }
      data[idx] = pack(r, g, b);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ssddrive_hi;
},
function(){
const devboard_hi = (() => {
  // シングルボード計算機　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0b1812"), outL: hex("#2e6644"), white: hex("#ffffff"),
    pcb: [hex("#104426"), hex("#186438"), hex("#228549"), hex("#32a85f"), hex("#54cf7d")],
    trace: hex("#6fe08f"), traceD: hex("#175a33"),
    goldD: hex("#a67112"), goldM: hex("#e0ac28"), goldL: hex("#ffdf73"),
    icD: hex("#11151f"), icM: hex("#22283a"), icL: hex("#455070"), icHi: hex("#6f7ea3"),
    svD: hex("#5c6b8a"), svM: hex("#9fb0cc"), svL: hex("#dbe7f7"),
    g0: hex("#124d29"), g1: hex("#4dff88"), g2: hex("#d4ffe2"),
    r0: hex("#6e141b"), r1: hex("#ff4a54"), r2: hex("#ffe0db"),
    smd: hex("#3b2c1e"), smdCap: hex("#9e845c")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render emerald green single-board computer PCB (x=18..141 -> 124px = 77.5% occ, NO enclosure/wires!)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const x0 = 18, y0 = 37, x1 = 141, y1 = 123;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = sdfRR(x, y, x0, y0, x1, y1, 9.5);
      if (d > 0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let col = P.pcb[clamp(Math.round((0.52 - ((y - y0) / (y1 - y0)) * 0.25 + dither) * 4), 1, 3)];
      if (y >= y1 - 6) col = P.pcb[0]; // board thickness edge
      else if (y === y1 - 7) col = P.pcb[3];
      else if (y <= y0 + 2 || x <= x0 + 2) col = P.pcb[3];
      baseBuf[idx] = col;
    }
  }

  // Fine etched copper traces under solder mask
  const drawTrace = (ax, ay, bx, by) => {
    const dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
    let x = ax, y = ay;
    while (true) {
      baseBuf[y * size + x] = P.trace;
      baseBuf[(y + 1) * size + x] = P.traceD;
      if (x === bx && y === by) break;
      if (x !== bx) x += dx;
      if (y !== by) y += dy;
    }
  };
  drawTrace(38, 79, 58, 79); drawTrace(92, 79, 114, 79);
  drawTrace(38, 73, 52, 73); drawTrace(52, 73, 58, 67);
  drawTrace(73, 55, 73, 66); drawTrace(73, 96, 73, 108);
  drawTrace(42, 99, 64, 99); drawTrace(92, 93, 114, 93);
  drawTrace(42, 104, 58, 104); drawTrace(58, 104, 64, 110);

  // Tiny via eyelets scattered along traces
  for (const [vx, vy] of [[52, 73], [64, 99], [42, 99], [99, 79], [99, 93], [84, 58], [64, 110]]) {
    baseBuf[vy * size + vx] = P.pcb[0];
    baseBuf[(vy - 1) * size + vx] = P.goldM; baseBuf[(vy + 1) * size + vx] = P.goldD;
    baseBuf[vy * size + (vx - 1)] = P.goldM; baseBuf[vy * size + (vx + 1)] = P.goldD;
  }

  // 4 corner ENIG gold mounting hole rings with actual punched transparent centers!
  for (const [hx, hy] of [[28, 47], [131, 47], [28, 107], [131, 107]]) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        const idx = (hy + dy) * size + (hx + dx);
        if (d <= 5.6 && d >= 2.7) baseBuf[idx] = (dx + dy < -2) ? P.goldL : (dx + dy > 2 ? P.goldD : P.goldM);
        else if (d < 2.7) { baseBuf[idx] = 0; occ[idx] = 0; }
      }
    }
  }

  // Top double-row GPIO header block & bright pins (x=42..103, y=41..54)
  for (let y = 41; y <= 54; y++) {
    for (let x = 42; x <= 103; x++) baseBuf[y * size + x] = y === 41 ? P.icL : P.icD;
  }
  for (let x = 45; x <= 100; x += 5) {
    for (const py of [44, 50]) {
      baseBuf[py * size + x] = P.svL; baseBuf[py * size + x + 1] = P.svM;
      baseBuf[(py + 1) * size + x] = P.goldL; baseBuf[(py + 1) * size + x + 1] = P.goldD;
    }
  }

  // Right-side brushed stainless USB / Ethernet port shields
  for (const [py0, py1, px1] of [[60, 85, 140], [91, 111, 138]]) {
    for (let y = py0; y <= py1; y++) {
      for (let x = 115; x <= px1; x++) {
        let col = P.svM;
        if (y <= py0 + 2 || x === 115) col = P.svL;
        else if (y >= py1 - 2 || x === px1) col = P.svD;
        else if (y === py0 + 6 && x > 119 && x < px1 - 3) col = P.svD;
        baseBuf[y * size + x] = col;
      }
    }
  }

  // Small silver micro-capacitor / connector on left + SMD resistors
  for (let y = 60; y <= 75; y++) {
    for (let x = 24; x <= 39; x++) {
      baseBuf[y * size + x] = y <= 62 ? P.svL : (y >= 73 || x >= 38 ? P.svD : P.svM);
    }
  }
  for (const [sx, sy] of [[44, 66], [44, 79], [104, 66], [104, 102], [58, 108], [86, 108]]) {
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        baseBuf[(sy + dy) * size + (sx + dx)] = (dx === 0 || dx === 4) ? P.svL : (sy % 2 ? P.smd : P.smdCap);
      }
    }
  }

  // Central matte-black QFP processor chip with silver gull-wing pins (59..90, 64..95)
  for (let i = 61; i <= 88; i += 4) {
    for (let d = 0; d < 2; d++) {
      baseBuf[61 * size + i + d] = P.svL; baseBuf[62 * size + i + d] = P.svM;
      baseBuf[96 * size + i + d] = P.svD; baseBuf[97 * size + i + d] = P.svD;
      baseBuf[(i + 5 + d) * size + 56] = P.svL; baseBuf[(i + 5 + d) * size + 57] = P.svM;
      baseBuf[(i + 5 + d) * size + 91] = P.svM; baseBuf[(i + 5 + d) * size + 92] = P.svD;
    }
  }
  for (let y = 63; y <= 95; y++) {
    for (let x = 58; x <= 90; x++) {
      let col = P.icM;
      if (y <= 64 || x <= 59) col = P.icL;
      else if (y >= 94 || x >= 89) col = P.icD;
      else if (y === 65 && x >= 62 && x <= 78) col = P.icHi;
      else if (x >= 66 && x <= 82 && y >= 71 && y <= 87) col = P.icD; // subtle silicon package inlay
      else if (Math.hypot(x - 63, y - 68) < 1.6) col = P.svM; // pin-1 bevel dot
      baseBuf[y * size + x] = col;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 65 ? P.outL : P.outD;
      }
    }
  }

  function stampLED(cx, cy, lit, pulse, c0, c1, c2) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const px = cx + dx, py = cy + dy;
        const idx = py * size + px;
        const dither = bayer[py & 3][px & 3] / 16;
        if (d <= 1.7) data[idx] = lit ? (pulse > 0.68 ? P.white : c2) : c0;
        else if (d <= 2.7) data[idx] = lit ? mixC(c1, c2, pulse * 0.5) : c0;
        else if (lit && dither < (1 - (d - 2.7) / 2.3) * (0.45 + 0.45 * pulse)) {
          data[idx] = mixC(sprite[idx], c1, 0.55 * pulse);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gOn = (t % 8) < 4;
    const rOn = !gOn;
    const pulse = 0.5 + 0.5 * Math.cos(ph * 6);
    data.set(sprite);

    // Alternating green & red status LEDs on left PCB edge with breathing halo
    stampLED(30, 84, rOn, pulse, P.r0, P.r1, P.r2);
    stampLED(30, 93, gOn, 1 - pulse * 0.6, P.g0, P.g1, P.g2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return devboard_hi;
},
function(){
const ergomouse_hi = (() => {
  // 縦型エルゴマウス　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0a0c16"), outL: hex("#4d5a7a"), white: hex("#ffffff"),
    blk: [hex("#111520"), hex("#1c2233"), hex("#283047"), hex("#3a4563"), hex("#546287")],
    gry: [hex("#4d5975"), hex("#6f7e9e"), hex("#96a6c4"), hex("#bdcde3")],
    sv: [hex("#48556e"), hex("#6f81a1"), hex("#a4b6d4"), hex("#dce8f7")],
    led0: hex("#123b8a"), led1: hex("#2688f0"), led2: hex("#72ccff"), led3: hex("#d4f6ff")
  };

  // Pre-render sculpted vertical ergonomic mouse (height y=20..138 -> 119px = 74.4% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const ledStrip = []; // precomputed curved blue LED strip pixel coordinates

  // 1. Wide flat sculpted ergonomic base skirt (y=116..136)
  for (let y = 116; y <= 136; y++) {
    const f = (y - 116) / 20;
    const lx = Math.round(24 + (f > 0.72 ? (f - 0.72) * 16 : 0));
    const rx = Math.round(129 + Math.sin(f * Math.PI) * 5 - (f > 0.72 ? (f - 0.72) * 16 : 0));
    for (let x = lx; x <= rx; x++) {
      occ[y * size + x] = 1;
      let col = y >= 129 ? P.blk[0] : P.blk[1];
      if (y === 116) col = P.blk[3];
      else if (y === 118 && x < 64) col = P.gry[1];
      baseBuf[y * size + x] = col;
    }
  }

  // 2. Asymmetrical vertical handshake dome (palm rest sloping left, smooth rounded button ridge right)
  for (let y = 21; y <= 118; y++) {
    const v = (y - 21) / 97;
    const lx = Math.round(62 - Math.pow(v, 0.68) * 38 - Math.sin(v * Math.PI) * 9.0);
    const rx = Math.round(90 + Math.sin(Math.min(1, v * 1.18) * Math.PI * 0.52) * 38 + (v > 0.72 ? (v - 0.72) * 26 : 0));
    for (let x = lx; x <= rx; x++) {
      const idx = y * size + x;
      occ[idx] = 1;
      const u = (x - lx) / Math.max(1, rx - lx);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let col;

      if (u > 0.07 && u < 0.43 && v > 0.14 && v < 0.90) {
        // Cool gray sculpted rubberized thumb-scoop saddle
        let gv = 0.64 - (v - 0.14) * 0.40 - (u - 0.07) * 0.42 + dither;
        if (v > 0.42 && v < 0.76 && u > 0.16 && u < 0.38) gv -= 0.26; // recessed thumb dish
        col = P.gry[clamp(Math.round(clamp(gv, 0, 1) * 3), 0, 3)];
      } else {
        let bv = 0.58 - u * 0.34 - v * 0.22 + dither;
        if (v < 0.14 && u > 0.20 && u < 0.85) bv = 0.88;
        else if (u <= 0.07) bv = v < 0.55 ? 0.68 : 0.22;
        else if (u >= 0.88 || v > 0.92) bv = 0.12;
        col = P.blk[clamp(Math.round(clamp(bv, 0, 1) * 4), 0, 4)];
      }
      // Crisp vertical button-split seam on front slope
      if (Math.abs(u - 0.73) < 0.022 && v > 0.07 && v < 0.88) col = P.blk[0];

      // Mark curved glowing cyan-blue LED ribbon sweeping along ridge!
      const ledCurve = 0.51 + Math.sin(v * Math.PI) * 0.07;
      const distLed = Math.abs(u - ledCurve);
      if (distLed < 0.036 && v > 0.06 && v < 0.94) {
        ledStrip.push(idx, distLed / 0.036);
      }
      baseBuf[idx] = col;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 65 ? P.outL : P.outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.cos(ph);
    data.set(sprite);

    // Pulsing blue ergonomic curve LED ribbon
    for (let i = 0; i < ledStrip.length; i += 2) {
      const idx = ledStrip[i], fd = ledStrip[i + 1];
      if (fd < 0.48) data[idx] = glow > 0.62 ? P.white : (glow > 0.25 ? P.led3 : P.led2);
      else if (fd < 0.85) data[idx] = glow > 0.4 ? P.led2 : P.led1;
      else data[idx] = glow > 0.3 ? mixC(sprite[idx], P.led1, 0.55) : P.led0;
    }

    // Spinning notched silver scroll wheel nestled on upper-right slope (cx=116, cy=58)
    const wShift = Math.floor((t / N) * 16) % 4;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -8; dx <= 10; dx++) {
        const d = Math.hypot((dx - 1) / 8.2, dy / 14.0);
        const px = 116 + dx, py = 58 + dy;
        const idx = py * size + px;
        if (d <= 1.15 && d > 0.96) {
          data[idx] = P.blk[0];
        } else if (d <= 0.96) {
          const isGroove = ((dy + 20 + wShift) % 4) === 0;
          let col = isGroove ? P.sv[0] : P.sv[2];
          if (dy < -4 && !isGroove) col = P.sv[3];
          else if (dx >= 6 || dy > 8) col = P.sv[0];
          data[idx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ergomouse_hi;
}
]);
