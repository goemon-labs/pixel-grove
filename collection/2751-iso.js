window.pixelBatch("2751-iso",[
function(){
const maritozzo_iso = (() => {
  // マリトッツォ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#2a1616",
    "#662e14", "#944a1c", "#c4702a", "#e69842", "#fac266", "#ffe4a0",
    "#cea268", "#f4daa8",
    "#9aa8c4", "#c0cce2", "#e2e8f4", "#f6f8fe", "#ffffff"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jigX = Math.sin(phase) * 0.7;
    const jigY = Math.sin(phase * 2) * 0.55;
    const shineU = -0.58 + 1.16 * (t / N);

    // Unified plump 3/4 isometric round brioche cushion rotated diagonally!
    const cx = 40, cy = 42;
    const ang = -0.26;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // 1. Lower plump golden brioche base cushion
    for (let y = 26; y <= 70; y++) {
      for (let x = 6; x <= 74; x++) {
        const dx = x - (cx + 1.0), dy = y - (cy + 7.2);
        const u = (dx * ca + dy * sa) / 29.0;
        const v = (-dx * sa + dy * ca) / 17.5;
        const d = u * u + v * v * (v < 0 ? 0.96 : 1.08);
        if (d > 1.0) continue;
        let c = 4;
        if (v > 0.52 || d > 0.85 || u > 0.60) c = 2;
        else if (v > 0.16 || u > 0.30) c = 3;
        else if (v < -0.18 && u < 0.15) c = 5;
        if (d < 0.65 && u < -0.12 && v < 0.05) c = 6;
        put(x, y, c);
      }
    }

    // 2. Plump bulging pure-white whipped cream filling snug right against both bun lips!
    const ccx = cx - 1.4 + jigX * 0.5;
    const ccy = cy + 0.6 + jigY * 0.5;
    for (let y = 14; y <= 60; y++) {
      for (let x = 7; x <= 72; x++) {
        const dx = x - ccx, dy = y - ccy;
        const u = (dx * ca + dy * sa) / 27.6;
        const v = (-dx * sa + dy * ca) / 18.2;
        const lipLimit = 0.52 + 0.36 * Math.sqrt(Math.max(0, 1 - u * u * 0.90));
        const topLimit = -0.78 + 0.18 * u * u;
        if (v > lipLimit || v < topLimit) continue;
        const d = u * u + v * v * (v < 0 ? 1.02 : 0.90);
        if (d > 1.0) continue;
        let c = 13;
        if (v > lipLimit - 0.16 || (u > 0.56 && v > -0.12)) c = 10;
        else if (v > lipLimit - 0.34 || u > 0.36 || v > 0.32) c = 11;
        else if (v > 0.05 || u > 0.16 || d > 0.80) c = 12;
        else if (u < -0.16 && v < -0.16) c = 14;
        const glint = Math.hypot((u - shineU) * 1.15, (v + 0.06) * 1.55);
        if (glint < 0.24 && v < lipLimit - 0.14) c = 14;
        else if (glint < 0.42 && c < 13 && v < lipLimit - 0.12) c = 13;
        if (v > lipLimit - 0.07) c = 10;
        put(x, y, c);
      }
    }

    // Soft pale lower inner crumb edge framing cream bottom cleanly
    for (let y = 30; y <= 66; y++) {
      for (let x = 8; x <= 72; x++) {
        const dx = x - ccx, dy = y - ccy;
        const u = (dx * ca + dy * sa) / 27.8;
        if (Math.abs(u) > 0.97) continue;
        const v = (-dx * sa + dy * ca) / 18.2;
        const lipLimit = 0.52 + 0.36 * Math.sqrt(Math.max(0, 1 - u * u * 0.90));
        if (v >= lipLimit && v < lipLimit + 0.08) put(x, y, 2);
        else if (v >= lipLimit + 0.08 && v < lipLimit + 0.15) put(x, y, Math.abs(u) < 0.85 ? 9 : 8);
      }
    }

    // 3. Domed upper golden brioche hood curving warmly over the cream cushion
    const hcx = cx + 1.2, hcy = cy - 6.8;
    for (let y = 6; y <= 46; y++) {
      for (let x = 8; x <= 74; x++) {
        const dx = x - hcx, dy = y - hcy;
        const u = (dx * ca + dy * sa) / 28.6;
        const v = (-dx * sa + dy * ca) / 18.6;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const mouth = 0.24 - 0.34 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (v > mouth + 0.12) continue;
        if (v > mouth + 0.03) { put(x, y, 2); continue; }
        if (v > mouth - 0.07) { put(x, y, Math.abs(u) < 0.86 ? 9 : 8); continue; }
        let c = 5;
        if (d > 0.87 && v < -0.1) c = 4;
        if (u > 0.50 || (v > mouth - 0.18 && u > 0.26)) c = 3;
        else if (u > 0.24 || v > -0.12) c = 4;
        else if (v < -0.35 && u < 0.14) c = 6;
        if (Math.hypot((u + 0.26) * 1.15, (v + 0.50) * 1.8) < 0.25) c = 7;
        put(x, y, c);
      }
    }

    // Subtle cast shadow on top of cream right beneath upper hood lip (no gaps!)
    for (let y = 18; y <= 48; y++) {
      for (let x = 10; x <= 70; x++) {
        const dx = x - hcx, dy = y - hcy;
        const u = (dx * ca + dy * sa) / 28.6;
        if (Math.abs(u) > 0.96) continue;
        const v = (-dx * sa + dy * ca) / 18.6;
        const mouth = 0.24 - 0.34 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (v > mouth + 0.12 && v <= mouth + 0.27) {
          const idx = y * size + x;
          if (grid[idx] >= 12) grid[idx] = v < mouth + 0.20 ? 11 : 12;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maritozzo_iso;
},
function(){
const egg_tart_iso = (() => {
  // エッグタルト　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281412",
    "#663012", "#924c1a", "#c27226", "#e49c42", "#f8c66c", "#ffe8a8",
    "#bc7410", "#e4a016", "#fac62c", "#ffe25e", "#fff8ba",
    "#52220e", "#883e12", "#b86016"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 40, rimY = 33;
    const rxTop = 30.5, ryTop = 18.2; // higher quarter-view ellipse
    const botY = 63;

    // 1. Tapered flaky multi-layered puff pastry cup body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rxTop * (1.0 - 0.34 * Math.pow(v, 1.02));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 8.2 + 8.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const frontRim = rimY + ryTop * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y < frontRim - 2.0) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const layerWave = Math.sin((y - frontRim) * 1.55 + Math.cos(ang * 3.0) * 1.3 + u * 2.2);
        const pleat = Math.sin(ang * 10.0);
        let c = 4;
        if (y > botArc - 2.5 || v > 0.86) c = 2;
        else if (u > 0.54) c = layerWave > 0.42 ? 3 : 2;
        else if (u > 0.20) c = layerWave > 0.34 ? 4 : 3;
        else if (u < -0.34) c = layerWave > 0.38 ? 6 : (layerWave < -0.45 ? 3 : 5);
        else c = layerWave > 0.46 ? 5 : (layerWave < -0.48 ? 2 : 4);
        if (pleat > 0.65 && c < 6 && u < 0.35) c++;
        else if (pleat < -0.68 && c > 2) c--;
        put(x, y, c);
      }
    }

    // 2. Concentric crisp flaky puff pastry spiral rim (high quarter-view!)
    for (let y = Math.round(rimY - ryTop - 2); y <= Math.round(rimY + ryTop + 2); y++) {
      for (let x = Math.round(cx - rxTop - 2); x <= Math.round(cx + rxTop + 2); x++) {
        const nx = (x - cx) / rxTop, ny = (y - rimY) / ryTop;
        const ang = Math.atan2(ny, nx);
        const ruff = 0.032 * Math.sin(ang * 15.0) + 0.018 * Math.cos(ang * 8.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + ruff) continue;
        if (d > 0.72) {
          const ring = Math.sin((d - 0.72) * 34.0 + Math.sin(ang * 6.0));
          let c = 5;
          if (d > 0.94 && ny > 0.15) c = 3;
          else if (ring > 0.42) c = (ny < 0.2 && nx < 0.4) ? 7 : 6;
          else if (ring < -0.45) c = 3;
          else if (ny > 0.38 || nx > 0.54) c = 4;
          put(x, y, c);
        }
      }
    }

    // 3. Glossy golden custard pool with soft ripple & authentic scorched caramel patches
    const rxC = rxTop * 0.75, ryC = ryTop * 0.73;
    const shineX = -0.26 + Math.sin(phase) * 0.26;
    const shineY = -0.18 + Math.cos(phase) * 0.16;
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 2); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC, ny = (y - (rimY + 0.8)) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const ripple = Math.sin(Math.sqrt(d) * 10.0 - phase) * 0.5 + 0.5;
        let c = 10;
        if (d > 0.86) c = ny < 0.1 ? 8 : 9;
        else if (ripple > 0.58 && d < 0.62) c = 11;
        else if (ny > 0.34 || nx > 0.42) c = 9;

        // Authentic caramelized toasted blisters (pastel de nata look)
        const bx1 = (nx - 0.36) / 0.43, by1 = (ny + 0.30) / 0.37;
        const bx2 = (nx + 0.40) / 0.36, by2 = (ny - 0.28) / 0.31;
        const bx3 = (nx - 0.06) / 0.30, by3 = (ny - 0.48) / 0.25;
        const bField = Math.max(
          1 - (bx1 * bx1 + by1 * by1),
          1 - (bx2 * bx2 + by2 * by2),
          1 - (bx3 * bx3 + by3 * by3)
        ) + Math.sin(nx * 5.2 + ny * 4.2) * 0.14;
        if (bField > 0.50) c = 13;
        else if (bField > 0.25) c = 14;
        else if (bField > 0.06) c = 15;

        const sd = Math.hypot((nx - shineX) * 0.85, (ny - shineY) * 1.15);
        if (sd < 0.22 && c !== 13) c = 12;
        else if (sd < 0.39 && c < 12 && c !== 13 && c !== 14) c = 11;
        const glint = Math.abs(nx + ny * 0.65 - Math.cos(phase) * 0.65);
        if (glint < 0.08 && c === 13) c = 12;
        put(x, y, c);
      }
    }

    // Crisp recessed inner wall lip around custard
    for (let a = 0; a < 100; a++) {
      const ang = (a / 100) * Math.PI * 2;
      if (Math.sin(ang) < 0.18) {
        put(cx + Math.cos(ang) * (rxC + 0.5), rimY + 0.8 + Math.sin(ang) * (ryC + 0.3), 2);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return egg_tart_iso;
},
function(){
const lemon_tart_iso = (() => {
  // レモンタルト　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281612",
    "#683416", "#985220", "#c67a30", "#e8a64c", "#fcd07c",
    "#be840e", "#e6b216", "#fad626", "#ffec5c", "#fffab6",
    "#9ca8c2", "#c8d0e4", "#f0f2fa", "#ffffff", "#e0a85c", "#ba7630"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 40, rimY = 36;
    const rx = 31.0, ry = 18.0;
    const botY = 63;

    // 1. Scalloped fluted golden tart wall (elevated quarter-view)
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.13 * v);
      for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.03) continue;
        const botArc = botY - 9.0 + 9.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const flute = Math.sin(ang * 14.0);
        let c = 4;
        if (y > botArc - 2.4 || v > 0.85) c = 2;
        else if (u > 0.50) c = flute > 0.4 ? 3 : 2;
        else if (flute > 0.35) c = u < 0.05 ? 6 : 5;
        else if (flute < -0.45) c = 2;
        else c = u < -0.25 ? 5 : 3;
        put(x, y, c);
      }
    }

    // 2. Scalloped wavy top crust ring
    for (let y = Math.round(rimY - ry - 3); y <= Math.round(rimY + ry + 3); y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const ang = Math.atan2(ny, nx);
        const scallop = 0.068 * Math.sin(ang * 14.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + scallop) continue;
        if (d > 0.78) {
          let c = 5;
          if (ny > 0.25 || nx > 0.5) c = 3;
          else if (d > 0.92 && ny < 0.1) c = 6;
          else if (scallop > 0.03 && ny < 0.3) c = 6;
          else if (scallop < -0.03) c = 3;
          put(x, y, c);
        }
      }
    }

    // 3. Vivid yellow lemon curd pool with diagonal sliding gloss
    const rxC = rx * 0.81, ryC = ry * 0.79;
    const sweep = -0.3 + ((t / N) * 3.0);
    const wrapSweep = ((sweep + 1.5) % 3.0) - 1.5;
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC, ny = (y - rimY) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 9;
        if (d > 0.88) c = ny < 0 ? 7 : 8;
        else if (ny > 0.36 || nx > 0.45) c = 8;
        else if (nx < -0.15 && ny < 0.05) c = 10;
        const diag = (nx * 0.72 + ny * 0.68) - wrapSweep;
        if (Math.abs(diag) < 0.15 && d < 0.85) c = 11;
        else if (Math.abs(diag + 0.32) < 0.08 && d < 0.82) c = 10;
        put(x, y, c);
      }
    }

    // Inner recessed lip shadow
    for (let a = 0; a < 100; a++) {
      const ang = (a / 100) * Math.PI * 2;
      put(cx + Math.cos(ang) * (rxC + 0.4), rimY + Math.sin(ang) * (ryC + 0.3), Math.sin(ang) < 0.12 ? 2 : 7);
    }

    // Soft cast shadow under piped meringue kiss
    for (let y = 34; y <= 41; y++) {
      for (let x = 29; x <= 53; x++) {
        const dx = (x - 41.5) / 10.5, dy = (y - 37.5) / 3.8;
        if (dx * dx + dy * dy <= 1.0) put(x, y, 7);
      }
    }

    // 4. Plump piped white meringue rosette with toasted peak & twinkle star
    const tiers = [
      { cy: 34.0, rx: 10.2, ry: 5.2 },
      { cy: 29.0, rx: 7.4, ry: 4.3 },
      { cy: 24.5, rx: 4.3, ry: 3.3 }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let dy = -Math.ceil(tr.ry) - 1; dy <= Math.ceil(tr.ry) + 1; dy++) {
        for (let dx = -Math.ceil(tr.rx) - 1; dx <= Math.ceil(tr.rx) + 1; dx++) {
          const u = dx / tr.rx, v = dy / tr.ry;
          const ruff = 0.09 * Math.sin(Math.atan2(v, u) * 6.0 + ti);
          const d = u * u + v * v;
          if (d > 1.0 + ruff) continue;
          let c = 14;
          if (d > 0.80 && (v > 0.0 || u > 0.2)) c = 12;
          else if (u > 0.40 || v > 0.38) c = 13;
          else if (u < -0.15 && v < -0.15) c = 15;
          if (ti >= 1 && v < -0.45 && u > 0.0) c = ti === 2 ? 17 : 16;
          else if (ti === 0 && Math.sin(u * 5.0) > 0.72 && v < 0.1) c = 16;
          if (ti > 0 && v > 0.65) c = 12;
          put(cx + dx, tr.cy + dy, c);
        }
      }
    }
    // Delicate torched curved kiss tip
    put(cx + 1, 20, 16); put(cx + 2, 19, 17); put(cx, 20, 15); put(cx - 1, 21, 14);

    // Twinkling sparkle at meringue peak (visible nicely at frame 0!)
    const spark = Math.pow(0.5 + 0.5 * Math.cos(phase * 2), 4);
    if (spark > 0.28) {
      const sx = cx + 2, sy = 18;
      put(sx, sy, 15);
      if (spark > 0.55) {
        put(sx - 1, sy, 15); put(sx + 1, sy, 15);
        put(sx, sy - 1, 15); put(sx, sy + 1, 15);
      }
      if (spark > 0.80) {
        put(sx - 2, sy, 14); put(sx + 2, sy, 14);
        put(sx, sy - 2, 14);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemon_tart_iso;
},
function(){
const madeleine_cake_iso = (() => {
  // マドレーヌ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#2c1812",
    "#86481a", "#b06c28", "#d6943c", "#eeba5c", "#fad884", "#fff0b4", "#fffce0"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(phase);
    const sy = 1.0 + puff * 0.04;
    const sx = 1.0 - puff * 0.015;
    const sheenAng = -0.82 + (t / N) * 1.64;

    // Solid zero-pinhole 2:1 isometric scalloped madeleine shell (fan opens upper-right!)
    const cx = 40, cy = 41;
    const ca = Math.cos(0.56), sa = Math.sin(0.56);
    const squashY = 0.80;

    function shellAt(x, y, yCenter) {
      const dx = (x - cx) / sx;
      const dy = (y - yCenter) / (sy * squashY);
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      const v = (27 - ly) / 54;
      if (v < 0 || v > 1.1) return null;
      const halfW = 7.0 + 27.5 * Math.pow(Math.sin(Math.min(1, v) * Math.PI * 0.68), 0.72);
      const distHinge = Math.hypot(lx, 30.0 - ly);
      const fanAng = Math.atan2(lx, Math.max(1.5, 30.5 - ly));
      const rib = Math.cos(fanAng * 10.6);
      const scallop = v > 0.70 ? Math.max(0, rib) * 4.0 : 0;
      const topEdge = -22.5 - scallop + Math.pow(lx / 30, 2) * 10.5;
      if (Math.abs(lx) > halfW || ly < topEdge) return null;
      return { lx, ly, v, halfW, distHinge, fanAng, rib, topEdge };
    }

    // 1. Thick golden baked cake rim side wall (extruded seamlessly below)
    for (let y = 10; y <= 72; y++) {
      for (let x = 6; x <= 74; x++) {
        const s = shellAt(x, y, cy + 5.8);
        if (!s) continue;
        put(x, y, (s.ly > 14 || s.lx > 9) ? 2 : 3);
      }
    }
    // Fill vertical connecting body smoothly so zero gap ever appears
    for (let k = 4; k >= 1; k--) {
      for (let y = 10; y <= 70; y++) {
        for (let x = 6; x <= 74; x++) {
          const s = shellAt(x, y, cy + k);
          if (s) put(x, y, (s.ly > 12 || s.lx > 10) ? 2 : 3);
        }
      }
    }

    // 2. Plump scalloped top shell painted strictly per integer pixel (ZERO pinholes!)
    for (let y = 8; y <= 66; y++) {
      for (let x = 6; x <= 74; x++) {
        const s = shellAt(x, y, cy - 1.2);
        if (!s) continue;
        const { lx, ly, v, halfW, distHinge, fanAng, rib, topEdge } = s;
        const isEdge = Math.abs(lx) > halfW - 2.3 || ly < topEdge + 1.9 || v < 0.06;
        const dome = Math.max(0, 1 - Math.pow(lx / halfW, 2) * 0.85 - Math.pow((v - 0.50) / 0.54, 2) * 0.65);

        let c = 5;
        if (isEdge) {
          c = (lx > 7 || v < 0.14) ? 2 : 3;
        } else {
          if (rib < -0.58) c = 3;
          else if (rib < -0.14) c = 4;
          else if (rib > 0.36 && dome > 0.18) c = 6;
          else if (lx > 13 || v < 0.18) c = 4;
          if (distHinge < 11.5) c = Math.min(c, 4);
        }
        const dSheen = Math.abs(fanAng - sheenAng);
        if (!isEdge && rib > 0.08 && dSheen < 0.22 && distHinge > 12) {
          c = (dSheen < 0.10 && dome > 0.26) ? 8 : 7;
        } else if (!isEdge && rib > -0.12 && dSheen < 0.32 && c < 6) {
          c = 6;
        }
        put(x, y, c);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return madeleine_cake_iso;
},
function(){
const financier_cake_iso = (() => {
  // フィナンシェ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281410",
    "#683012", "#984e1a", "#c67628", "#dc9c38", "#f2c052", "#fede7c", "#fff2b2", "#fffde4"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  // Crisp 2:1 isometric gold-ingot bar aligned NW -> SE (distinct angle from 16bit!)
  const topN = [28, 17];
  const topE = [70, 38];
  const topS = [50, 48];
  const topW = [8, 27];
  const sideH = 15;
  const e1x = topE[0] - topN[0], e1y = topE[1] - topN[1]; // (42, 21)
  const e2x = topW[0] - topN[0], e2y = topW[1] - topN[1]; // (-20, 10)
  const det = e1x * e2y - e1y * e2x;

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenU = -0.25 + (t / N) * 1.5;

    // 1. Long left-front gold-ingot trapezoid wall (W -> S)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = topW[1] + (topS[1] - topW[1]) * f;
      for (let d = 0; d <= sideH; d++) {
        const taper = Math.round((d / sideH) * 2.4 * (1 - f));
        const wave = Math.sin(x * 0.6 + d * 0.85);
        let c = 4;
        if (d === 0) c = 5;
        else if (d >= sideH - 1) c = 2;
        else if (d > sideH - 4) c = 3;
        else if (d > 2 && d < sideH - 4 && wave > 0.15) c = 5;
        else if (wave < -0.62 && d > 2) c = 3;
        put(x + taper, yTop + d, c);
      }
    }

    // 2. Short right-front shaded trapezoid wall (S -> E)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = topS[1] + (topE[1] - topS[1]) * f;
      for (let d = 0; d <= sideH; d++) {
        const taper = Math.round((d / sideH) * 2.4 * f);
        const wave = Math.sin(x * 0.7 - d * 0.8);
        let c = 3;
        if (d === 0) c = 4;
        else if (d >= sideH - 2) c = 2;
        else if (wave < -0.5) c = 2;
        else if (wave > 0.65 && d < 7) c = 4;
        if (x <= topS[0] + 1) c = d === 0 ? 5 : 2;
        put(x - taper, yTop + d, c);
      }
    }

    // 3. Top flat caramelized golden-butter ingot face
    for (let y = 15; y <= 50; y++) {
      for (let x = 7; x <= 72; x++) {
        const dx = x - topN[0], dy = y - topN[1];
        const u = (dx * e2y - dy * e2x) / det;
        const v = (e1x * dy - e1y * dx) / det;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        if (Math.min(u, 1 - u) + Math.min(v, 1 - v) < 0.08) continue;

        const edge = Math.min(u, 1 - u, v, 1 - v);
        let c = 6;
        if (edge < 0.075) c = (u > 0.75 || v > 0.78) ? 2 : 3;
        else if (edge < 0.16) c = (u > 0.70 || v > 0.72) ? 3 : 4;
        else if (edge < 0.24) c = 5;
        else {
          const cd = Math.hypot((u - 0.45) * 0.9, (v - 0.46) * 1.1);
          c = cd < 0.30 ? 7 : 6;
        }
        // Subtle baked almond-butter sheen gliding lengthwise across ingot
        const ds = Math.abs(u - sheenU + (v - 0.5) * 0.25);
        if (edge > 0.12 && ds < 0.08) c = 8;
        else if (edge > 0.10 && ds < 0.16 && c < 7) c = 7;
        put(x, y, c);
      }
    }

    // Crisp corner sparkle glint on front corner
    const spark = Math.pow(0.5 + 0.5 * Math.cos(phase * 2), 4);
    if (spark > 0.32) {
      const sx = topS[0], sy = topS[1] - 1;
      put(sx, sy, 9);
      if (spark > 0.62) {
        put(sx - 1, sy, 9); put(sx + 1, sy, 9);
        put(sx, sy - 1, 9); put(sx, sy + 1, 9);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return financier_cake_iso;
},
function(){
const french_toast_iso = (() => {
  // フレンチトースト　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281410",
    "#622e12", "#924a1a", "#c2702a",
    "#d4983e", "#ecbc5c", "#fada86", "#fff0b2",
    "#74280a", "#ac4a10", "#e0781c", "#ffd874",
    "#cea02a", "#f4d858", "#fff49e", "#ffffe2"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  // Thick crisp 2:1 isometric brioche toast slab
  const topN = [40, 14], topE = [71, 30], topS = [40, 47], topW = [9, 30];
  const sideH = 20;

  function toUV(x, y) {
    const dx = x - topN[0], dy = y - topN[1];
    return [(dx / 31 + dy / 16.5) * 0.5, (dy / 16.5 - dx / 31) * 0.5];
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.cos(phase); // hero melted position nicely at f=0
    const dripShift = t / N;

    // 1. Thick fluffy egg-soaked left-front wall
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const pore = Math.sin(x * 0.85 + d * 0.78) * Math.cos(x * 0.42 - d * 1.05);
        let c = 6;
        if (d <= 1 || d >= sideH - 1 || x <= topW[0] + 1) c = d >= sideH - 1 ? 2 : 3;
        else if (d === 2 || d === sideH - 2) c = 4;
        else if (pore < -0.50) c = 5;
        else if (pore > 0.34) c = 7;
        put(x, yTop + d, c);
      }
    }

    // 2. Thick right-front shaded wall
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const pore = Math.sin(x * 0.75 - d * 0.7);
        let c = 5;
        if (d <= 1 || d >= sideH - 1 || x >= topE[0] - 1) c = 2;
        else if (x === topS[0]) c = 3;
        else if (pore < -0.48) c = 4;
        else if (pore > 0.52) c = 6;
        put(x, yTop + d, c);
      }
    }

    // 3. Top golden-toasted eggy surface
    for (let y = 13; y <= 49; y++) {
      for (let x = 8; x <= 72; x++) {
        const [u, v] = toUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const e = Math.min(u, 1 - u, v, 1 - v);
        let c = 7;
        if (e < 0.08) c = (u > 0.85 || v > 0.85) ? 2 : 3;
        else if (e < 0.16) c = 4;
        else {
          const sear = Math.sin(u * 8.2 + v * 4.5) * Math.cos(v * 6.8 - u * 4.2);
          c = sear > 0.40 ? 5 : sear > 0.02 ? 6 : sear < -0.48 ? 8 : 7;
        }
        put(x, y, c);
      }
    }

    // 4. Glossy amber maple syrup pool
    for (let y = 16; y <= 48; y++) {
      for (let x = 13; x <= 67; x++) {
        const [u, v] = toUV(x, y);
        if (u < 0.04 || u > 0.98 || v < 0.04 || v > 0.98) continue;
        const d = Math.hypot((u - 0.52) * 1.04, (v - 0.52) * 1.04);
        const lobe = 0.07 * Math.sin(Math.atan2(v - 0.5, u - 0.5) * 4.0 + 0.6);
        if (d > 0.42 + lobe + melt * 0.03) continue;
        let c = 10;
        if (d > 0.35 + lobe) c = 9;
        else if (d < 0.28 && u < 0.66 && v < 0.66) c = 11;
        if (Math.abs(d - (0.17 + 0.16 * ((dripShift * 2) % 1))) < 0.04 && u < 0.68) c = 12;
        put(x, y, c);
      }
    }

    // Slow amber syrup trails dripping down both front walls
    const drips = [
      { side: "L", f: 0.62, len: 8.5 + melt * 3.0 },
      { side: "L", f: 0.87, len: 13.0 + melt * 2.5 },
      { side: "R", f: 0.22, len: 10.5 + melt * 3.2 }
    ];
    for (const dr of drips) {
      const x0 = Math.round(dr.side === "L" ? topW[0] + (topS[0] - topW[0]) * dr.f : topS[0] + (topE[0] - topS[0]) * dr.f);
      const y0 = Math.round(dr.side === "L" ? topW[1] + (topS[1] - topW[1]) * dr.f : topS[1] + (topE[1] - topS[1]) * dr.f);
      const lenI = Math.round(dr.len);
      for (let k = 0; k <= lenI; k++) {
        const w = k >= lenI - 2 ? 2 : 1;
        const glintK = (dripShift * 14) % (lenI + 2);
        for (let dx = -1; dx <= w; dx++) {
          if (dx === w && k < lenI - 2) continue;
          let c = (dx === w || k === lenI) ? 9 : 10;
          if (dx === 0 && k < lenI) c = 11;
          if (dx === 0 && (Math.abs(k - glintK) < 1.3 || k === lenI - 1)) c = 12;
          put(x0 + dx, y0 + k, c);
        }
      }
    }

    // 5. Melting square pale-yellow butter pat sitting crisp on top
    const bx = 40, by = 27.5 + melt * 1.4;
    const bH = Math.round(5.5 - melt * 1.2);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const bu = (dx / 8.8 + dy / 4.8) * 0.5;
        const bv = (dy / 4.8 - dx / 8.8) * 0.5;
        if (Math.abs(bu) > 0.58 || Math.abs(bv) > 0.58) continue;
        put(bx + dx, by + dy + bH, 9);
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const bu = (dx / 8.8 + dy / 4.8) * 0.5;
        const bv = (dy / 4.8 - dx / 8.8) * 0.5;
        if (Math.abs(bu) > 0.50 || Math.abs(bv) > 0.50) continue;
        for (let h = 1; h <= bH; h++) put(bx + dx, by + dy + h, bu > 0 ? 13 : 14);
        put(bx + dx, by + dy, (bu > 0.36 || bv > 0.36) ? 14 : (bu < -0.1 && bv < -0.1) ? 16 : 15);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return french_toast_iso;
},
function(){
const creme_brulee_iso = (() => {
  // クレームブリュレ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#221822",
    "#7a86a4", "#a4b0cc", "#ced6e8", "#f0f2f8", "#ffffff",
    "#36120a", "#62220c", "#963e10", "#ca681a", "#ee9e34", "#ffe088", "#fffcde"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 89.3 + y * 241.9) * 43758.5453;
    return n - Math.floor(n);
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 40, rimY = 33;
    const rx = 30.8, ry = 17.6; // high quarter-view porcelain ramekin!
    const botY = 63;

    // 1. White fluted porcelain ramekin cup body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.13 * Math.pow(v, 1.4));
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 8.6 + 8.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const rib = Math.sin(ang * 16.0);
        let c = 5;
        if (y > botArc - 2.4 || v > 0.86) c = 2;
        else if (u > 0.50) c = rib > 0.45 ? 3 : 2;
        else if (u > 0.16) c = rib > 0.35 ? 4 : (rib < -0.5 ? 2 : 3);
        else if (u < -0.34) c = rib > 0.35 ? 6 : (rib < -0.55 ? 3 : 5);
        else c = rib > 0.4 ? 5 : (rib < -0.45 ? 3 : 4);
        const frontRimArc = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y >= frontRimArc && y <= frontRimArc + 3.4) c = u < -0.22 ? 6 : u < 0.38 ? 5 : 4;
        else if (y > frontRimArc + 3.4 && y <= frontRimArc + 4.8) c = 2;
        put(x, y, c);
      }
    }

    // 2. Crisp white ceramic rim oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.74) {
          let c = 6;
          if (ny > 0.25 && nx > 0.4) c = 4;
          else if (nx > 0.45 || (ny < -0.25 && d < 0.83)) c = 4;
          else if (ny < -0.45) c = 5;
          put(x, y, c);
        }
      }
    }

    // 3. Brim-full glassy caramelized amber sugar crust with diagonal gliding sheen
    const rxC = rx * 0.85, ryC = ry * 0.84;
    const sweep = -0.2 + ((t / N) * 3.2);
    const wrap = ((sweep + 1.6) % 3.2) - 1.6;
    for (let y = Math.round(rimY - ryC - 1); y <= Math.round(rimY + ryC + 1); y++) {
      for (let x = Math.round(cx - rxC - 1); x <= Math.round(cx + rxC + 1); x++) {
        const nx = (x - cx) / rxC, ny = (y - rimY) / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const patch = Math.sin(nx * 5.2 + 0.8) * Math.cos(ny * 4.8 - 0.5) + Math.sin((nx - ny) * 3.4) * 0.5;
        let c = 9;
        if (d > 0.87) c = 7;
        else if (patch > 0.62) c = 7;
        else if (patch > 0.20) c = 8;
        else if (patch < -0.52) c = 11;
        else if (patch < -0.14) c = 10;
        if (hash(x, y) < 0.05 && c > 7) c--;

        const diag = (nx * 0.72 + ny * 0.68) - wrap;
        if (d < 0.90) {
          if (Math.abs(diag) < 0.13) c = 13;
          else if (Math.abs(diag) < 0.25) c = 12;
          else if (Math.abs(diag + 0.34) < 0.07) c = 12;
        }
        put(x, y, c);
      }
    }

    for (let a = 0; a < 100; a++) {
      const ang = (a / 100) * Math.PI * 2;
      if (Math.sin(ang) < 0.10) {
        put(cx + Math.cos(ang) * (rxC + 0.4), rimY + Math.sin(ang) * (ryC + 0.2), 7);
      }
    }

    // Crisp sparkle star glint on glassy sugar
    const spark = Math.pow(0.5 + 0.5 * Math.cos(phase * 2), 4);
    if (spark > 0.35) {
      const sx = 31, sy = 28;
      put(sx, sy, 13);
      if (spark > 0.62) {
        put(sx - 1, sy, 13); put(sx + 1, sy, 13);
        put(sx, sy - 1, 13); put(sx, sy + 1, 13);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return creme_brulee_iso;
},
function(){
const affogato_bowl_iso = (() => {
  // アフォガート　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#201622",
    "#6882a8", "#98b4d6", "#c6dcf4", "#f4faff",
    "#2e160e", "#522814", "#7e4220", "#b06c36", "#e0a86a", "#fce8c0",
    "#a6b0c6", "#ced6e8", "#f2f4fa", "#fffffc", "#5c4230"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = 0.5 + 0.5 * Math.sin(phase);
    const cx = 41, rimY = 36;
    const rx = 31.0, ry = 15.6; // wider higher quarter-view clear glass bowl!
    const botY = 70;

    // 1. Thick clear rounded glass foot base
    for (let y = 62; y <= botY; y++) {
      const v = (y - 62) / 8;
      const hw = 14.5 + v * 2.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.4 + 4.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, y >= botArc - 1.2 ? 2 : u < -0.35 ? 5 : u > 0.35 ? 2 : 4);
      }
    }

    // 2. Back interior clear glass wall
    for (let y = Math.round(rimY - ry); y <= rimY + 2; y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny < 0.16) put(x, y, d > 0.84 ? (nx < 0 ? 5 : 4) : 3);
      }
    }

    // 3. Curved clear glass bowl body filled smoothly with dark espresso & crema swirl
    const liqY = 41.0 - sink * 0.8;
    for (let y = rimY; y <= 65; y++) {
      const v = (y - rimY) / (65 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(14.0, rx * (0.42 + 0.58 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 59.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 3;
        if (y > liqY && y >= rimY + 1) {
          const swirl = Math.sin(u * 5.0 + v * 4.2 + phase) * 0.5 + 0.5;
          if (v > 0.84 || Math.abs(u) > 0.87) c = 6;
          else if (v < 0.46 && swirl > 0.56) c = 9;
          else if (swirl > 0.64) c = 8;
          else c = 7;
          // Clean glass wall speculars
          if (u > -0.78 && u < -0.61 && v > 0.36 && v < 0.80) c = 5;
          else if (u > 0.67 && u < 0.81 && v > 0.38 && v < 0.72) c = 4;
        } else {
          c = u < -0.45 ? 5 : u > 0.45 ? 2 : 4;
        }
        if (y > botArc - 2.6 && Math.abs(u) < 0.88) c = u < 0 ? 4 : 3;
        put(x, y, c);
      }
    }

    // 4. Espresso surface pool rippling smoothly inside glass rim
    const pRx = rx * 0.90, pRy = ry * 0.86;
    for (let y = Math.round(rimY - pRy + 1); y <= Math.round(rimY + pRy + 2); y++) {
      for (let x = Math.round(cx - pRx); x <= Math.round(cx + pRx); x++) {
        const nx = (x - cx) / pRx, ny = (y - (rimY + 1.0)) / pRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2.0 + sink * 1.3);
        let c = 7;
        if (d > 0.86) c = 6;
        else if (d > 0.64 && rip > 0.14) c = 9;
        else if (rip > 0.44) c = 10;
        else if (rip > 0.12) c = 8;
        if (ny > 0.16 && nx < -0.15 && Math.abs(rip - 0.64) < 0.24) c = 11;
        put(x, y, c);
      }
    }

    // 5. Plump white vanilla ice cream scoop gently bobbing with glossy espresso cascade
    const scY = 26.5 + sink * 2.0;
    const sRx = 17.5 + sink * 0.4, sRy = 15.2 - sink * 0.5;
    for (let y = Math.round(scY - sRy - 1); y <= Math.round(scY + sRy + 2); y++) {
      for (let x = Math.round(cx - sRx - 1); x <= Math.round(cx + sRx + 1); x++) {
        const nx = (x - cx) / sRx, ny = (y - scY) / sRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const poolEdge = rimY + 5.2 + 5.8 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.62));
        if (y > poolEdge) continue;
        let c = 14;
        if (ny > 0.34 || nx > 0.50) c = 12;
        else if (ny > 0.08 || nx > 0.26 || d > 0.80) c = 13;
        else if (nx < -0.14 && ny < -0.18) c = 15;
        const lobe = -0.34
          + 0.44 * Math.exp(-Math.pow((nx + 0.46) / 0.22, 2))
          + 0.66 * Math.exp(-Math.pow((nx - 0.04) / 0.25, 2)) * (0.9 + 0.14 * sink)
          + 0.38 * Math.exp(-Math.pow((nx - 0.50) / 0.20, 2));
        if (ny < lobe - 0.14) {
          c = (ny < -0.58 && nx < -0.05) ? 11 : ny < -0.45 ? 8 : 7;
          if (Math.abs(nx + 0.12) < 0.09 && ny < -0.34) c = 11;
        } else if (ny < lobe - 0.02) c = 6;
        else if (ny < lobe + 0.08 && nx > -0.8 && nx < 0.8) c = 9;
        if (c >= 13 && c <= 14 && (
          (x === cx - 7 && y === Math.round(scY + 3)) ||
          (x === cx + 8 && y === Math.round(scY + 2)) ||
          (x === cx + 2 && y === Math.round(scY + 6))
        )) c = 16;
        put(x, y, c);
      }
    }

    // Crisp translucent front glass rim band wrapping cleanly across front curve
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      const frontRim = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      put(x, frontRim - 1, u < 0.12 ? 5 : 4);
      put(x, frontRim, u < -0.22 ? 5 : 3);
      put(x, frontRim + 1, 2);
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return affogato_bowl_iso;
},
function(){
const gelato_cone_iso = (() => {
  // 二段ジェラート　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281418",
    "#663414", "#98541e", "#c67e30", "#eaaa4e", "#fcd482",
    "#3e6c30", "#68a24c", "#98d070", "#c4ec98", "#eafcca", "#744a26",
    "#7a122a", "#b81e3a", "#ea3a54", "#fc7488", "#ffced8", "#fff6f8"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }
  function hash(x, y) {
    const n = Math.sin(x * 119.3 + y * 283.1) * 43758.5453;
    return n - Math.floor(n);
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 41;

    // Quarter-view elevated waffle cone (deeper rounded opening & slight dynamic lean!)
    const coneTop = 43, coneBot = 75;
    const rxC = 17.5, ryC = 6.8;
    for (let y = coneTop; y <= coneBot; y++) {
      const v = (y - coneTop) / (coneBot - coneTop);
      const lean = v * 3.0; // subtle 3/4 iso tilt toward right tip!
      const hw = rxC * (1.0 - v * 0.90);
      for (let x = Math.round(cx + lean - hw); x <= Math.round(cx + lean + hw); x++) {
        const u = (x - (cx + lean)) / Math.max(0.8, hw);
        const g1 = Math.sin((x + y * 1.15) * 1.05);
        const g2 = Math.sin((x - y * 1.15) * 1.05);
        const isLine = g1 < -0.58 || g2 < -0.58;
        let c = 4;
        if (isLine) c = u > 0.25 ? 2 : 3;
        else {
          c = u > 0.44 ? 3 : u < -0.24 ? 5 : 4;
          if (g1 > 0.44 && g2 > 0.44 && u < 0.08) c = 6;
        }
        if (y < coneTop + 4) c = Math.min(c, 3);
        put(x, y, c);
      }
    }

    // Rolled thick oval waffle collar rim (deeper quarter-view ellipse!)
    for (let a = 0; a <= Math.PI; a += 0.04) {
      const rx = rxC + 1.2, ry = ryC;
      const x = cx + Math.cos(a) * rx;
      const y = coneTop + Math.sin(a) * ry;
      put(x, y - 1, Math.cos(a) < 0.25 ? 6 : 5);
      put(x, y, Math.cos(a) < -0.1 ? 5 : 4);
      put(x, y + 1, Math.cos(a) > 0.3 ? 2 : 3);
    }

    // Lower scoop: plump pale-green pistachio gelato nestled inside rim
    const py0 = 35.5, rxP = 18.0, ryP = 13.8;
    for (let y = Math.round(py0 - ryP - 1); y <= Math.round(py0 + ryP + 2); y++) {
      for (let x = Math.round(cx - rxP - 1); x <= Math.round(cx + rxP + 1); x++) {
        const nx = (x - cx) / rxP, ny = (y - py0) / ryP;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rimArc = coneTop + 2.2 + ryC * 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92));
        if (y > rimArc) continue;
        let c = 9;
        if (ny > 0.46 || nx > 0.56 || d > 0.86) c = 7;
        else if (ny > 0.14 || nx > 0.28) c = 8;
        else if (nx < -0.18 && ny < -0.05) c = 10;
        if (nx < -0.32 && ny > -0.32 && ny < 0.05) c = 11;
        if (ny < -0.46) c = Math.min(c, 8);
        if (hash(x, y) < 0.036 && d < 0.78) c = 12;
        put(x, y, c);
      }
    }
    for (let a = -3; a <= 3; a++) {
      const bx = cx + a * 5.0;
      const by = coneTop + 1.4 + (1 - Math.abs(a) / 4) * 3.0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.4) put(bx + dx, by + dy, dy > 0 ? 7 : a < 0 ? 10 : 9);
        }
      }
    }

    // Upper scoop: plump spherical vivid red berry gelato slightly shifted back-left
    const bx0 = cx - 0.8, by0 = 20.5, rxB = 16.0, ryB = 13.8;
    const sheenShift = Math.sin(phase) * 0.14;
    for (let y = Math.round(by0 - ryB - 1); y <= Math.round(by0 + ryB + 2); y++) {
      for (let x = Math.round(bx0 - rxB - 1); x <= Math.round(bx0 + rxB + 1); x++) {
        const nx = (x - bx0) / rxB, ny = (y - by0) / ryB;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 15;
        if (ny > 0.45 || nx > 0.55 || d > 0.87) c = 13;
        else if (ny > 0.15 || nx > 0.30) c = 14;
        else if (nx < -0.15 && ny < -0.15) c = 16;
        const hd = Math.hypot((nx + 0.36 - sheenShift) * 1.15, (ny + 0.40) * 1.45);
        if (hd < 0.18 && nx < -0.05) c = 18;
        else if (hd < 0.31 && ny < -0.05) c = 17;
        put(x, y, c);
      }
    }

    // Cast shadow line beneath berry scoop
    for (let x = bx0 - 15; x <= bx0 + 15; x++) {
      const u = (x - bx0) / 15.5;
      if (Math.abs(u) > 0.96) continue;
      put(x, Math.round(by0 + ryB - 1.2 - 2.4 * u * u) + 1, 7);
    }

    // Melting berry drip (already long and juicy at frame 0!)
    const dripLen = Math.round(5.0 + 5.5 * (0.5 + 0.5 * Math.cos(phase)));
    const dx0 = bx0 - 5.5, dy0 = 31;
    for (let k = 0; k <= dripLen; k++) {
      const isTip = k >= dripLen - 2;
      const w = isTip ? 1.9 : 1.2;
      for (let ox = -2; ox <= 2; ox++) {
        if (Math.abs(ox) > w) continue;
        put(dx0 + ox, dy0 + k, ox > 0 ? 13 : (ox === 0 && isTip) ? 17 : (ox === -1 && isTip) ? 18 : ox === 0 ? 16 : 15);
      }
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }
    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gelato_cone_iso;
},
function(){
const cinnamon_roll_iso = (() => {
  // シナモンロール　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281412",
    "#7e421a", "#ac6428", "#d6903e", "#f2b862", "#feda8a",
    "#38160c", "#5e2812", "#8a421a",
    "#929ebc", "#bcc6de", "#e4e8f4", "#fcfcff", "#ffffff",
    "#a4bcdc", "#fafcff"
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) grid[yi * size + xi] = c;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ooze = 0.5 + 0.5 * Math.cos(phase);
    const cx = 41, topY = 42;
    const rx = 29.5, ry = 18.2; // high quarter-view showcasing the cinnamon swirl!
    const botY = 67;

    // 1. Plump golden baked outer cylinder side wall
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = rx * (1.0 - 0.08 * v * v);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 8.2 + 8.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        const fold = Math.sin(u * 4.5);
        let c = 4;
        if (y > botArc - 2.6 || v > 0.82 || u > 0.60) c = 2;
        else if (v > 0.52 || u > 0.28 || fold < -0.68) c = 3;
        else if (u < -0.24 && v < 0.48) c = 5;
        put(x, y, c);
      }
    }

    // 2. Plump oval top face showcasing rich dark cinnamon-brown sugar spiral
    for (let y = Math.round(topY - ry - 1); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - topY) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const ang = Math.atan2(ny, nx);
        const wave = Math.sin(d * 18.5 - ang);
        let c = 5;
        if (wave < -0.40) c = wave < -0.74 ? 7 : 8;
        else if (wave < -0.16) c = 9;
        else if (ny > 0.35 || nx > 0.54) c = 3;
        else if (d > 0.80) c = 4;
        else if (ny < -0.15 && nx < 0.20) c = 6;
        put(x, y, c);
      }
    }

    // 3. Delicate organic white icing glaze ribbons letting dark spiral shine
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - topY) / ry;
        const dTop = Math.hypot(nx, ny);
        if (dTop > 0.98) continue;
        const r1 = Math.abs((nx * 0.82 - ny * 0.56) + 0.35 - Math.sin(ny * 3.8) * 0.08);
        const r2 = Math.abs((nx * 0.82 - ny * 0.56) - 0.03 + Math.cos(ny * 3.5) * 0.07);
        const r3 = Math.abs((nx * 0.82 - ny * 0.56) - 0.40 - Math.sin(ny * 3.4) * 0.06);
        const minR = Math.min(r1, r2, r3);
        const thick = 0.085 + 0.02 * Math.sin(nx * 6.0 - ny * 5.0);
        if (minR < thick && ny > -0.84 && nx > -0.88 && nx < 0.88) {
          let c = 13;
          if (minR > thick - 0.026) c = 10;
          else if (minR > thick - 0.050 && ny > 0.05) c = 11;
          else if (minR < 0.028 && ny < 0.3) c = 14;
          else c = 12;
          if (dTop < 0.6 && minR < 0.04 && Math.abs((nx + ny) - Math.sin(phase) * 0.55) < 0.28) c = 14;
          put(x, y, c);
        }
      }
    }

    // Thick glossy white icing drips oozing gently down curved front flank
    const drips = [
      { x: cx - 14, base: 7, off: 0.0 },
      { x: cx + 1, base: 10, off: 1.6 },
      { x: cx + 15, base: 8, off: 3.1 }
    ];
    for (const fd of drips) {
      const u = (fd.x - cx) / rx;
      const sy = Math.round(topY + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 2);
      const len = Math.round(fd.base + (0.5 + 0.5 * Math.cos(phase + fd.off)) * 2.5 + ooze * 0.5);
      for (let k = 0; k <= len; k++) {
        const isTip = k >= len - 2;
        const w = isTip ? 1.9 : 1.3;
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) > w) continue;
          let c = 12;
          if (dx >= 1.5 || (isTip && k === len)) c = 10;
          else if (dx === 1) c = 11;
          else if (dx === 0 && k < len - 1) c = 13;
          else if (dx === -1 && isTip) c = 14;
          put(fd.x + dx, sy + k, c);
        }
      }
    }

    // 1px dark chromatic outline
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) {
          out[i] = 1;
        }
      }
    }

    // Delicate rising warm steam wisps (post-outline)
    const strands = [
      { bx: 31, by: 24, h: 16, off: 0.4, amp: 2.0 },
      { bx: 50, by: 23, h: 14, off: 3.0, amp: 1.8 }
    ];
    for (const st of strands) {
      const shift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(shift * 2);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.5 ? 15 : 16;
        if (u < 0.55 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.3 ? 16 : 15;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_roll_iso;
}
]);
