window.pixelBatch("2761-iso",[
function(){
const mitarashi_dango_iso = (() => {
  // みたらし団子　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281410",
    "#886234", "#c29a58", "#e8c886",
    "#a4a8be", "#ced0e0", "#f4f0ea", "#fffcf4", "#7a421e", "#ac6c36",
    "#4c1c0a", "#80320e", "#b65414", "#e28422", "#ffd470", "#fff8d8"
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
    const sheenPos = (t / N) * 1.4 - 0.15;
    const bounce = Math.sin(phase) * 0.7;

    // 2:1 isometric diagonal bamboo skewer angling bottom-left -> top-right!
    const x0 = 9, y0 = 64;
    const x1 = 72, y1 = 21;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    // 1. Thick clean bamboo skewer shaft (zero gaps!)
    for (let s = 0; s <= Math.ceil(len * 2); s++) {
      const dist = s * 0.5;
      const px = x0 + ux * dist, py = y0 + uy * dist;
      for (let w = -2.0; w <= 2.0; w += 0.5) {
        put(px + nx * w, py + ny * w, w < -0.7 ? 4 : w > 0.7 ? 2 : 3);
      }
    }

    // 2. Four plump toasted white mochi spheres drenched in glossy amber tare glaze
    const positions = [23, 37.5, 52, 66.5];
    for (let i = 0; i < positions.length; i++) {
      const dist = positions[i];
      const wob = Math.sin(phase * 2 + i * 0.7) * 0.45 + bounce * (0.4 + i * 0.14);
      const dcx = x0 + ux * dist + nx * wob * 0.35;
      const dcy = y0 + uy * dist + ny * wob * 0.35;
      const r = 10.2;
      for (let oy = -11; oy <= 11; oy++) {
        for (let ox = -11; ox <= 11; ox++) {
          const lx = ox / r, ly = oy / (r * 0.94);
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;

          let c = 7;
          if (d > 0.80 && (lx > 0.1 || ly > 0.15)) c = 5;
          else if (lx > 0.34 || ly > 0.34) c = 6;
          else if (lx < -0.22 && ly < -0.20) c = 8;

          const char1 = Math.hypot((lx - 0.18) * 1.1, (ly - 0.18) * 1.3);
          if (char1 < 0.34 && (i % 2 === 0)) c = 9;
          else if (char1 < 0.52 && (i % 2 === 0)) c = 10;
          const char2 = Math.hypot((lx + 0.36) * 1.2, (ly - 0.28) * 1.1);
          if (char2 < 0.27) c = 9;

          const edgeWave = 0.34 + 0.16 * Math.sin(lx * 4.5 + i * 1.3);
          if (ly < edgeWave) {
            if (d > 0.82 && (lx > 0.2 || ly > 0.05)) c = 11;
            else if (lx > 0.42 || ly > edgeWave - 0.18) c = 12;
            else if (ly < -0.18 && lx < 0.25) c = 14;
            else c = 13;
            if (ly > edgeWave - 0.10) c = 11;
          }

          const uAlong = 1.0 - (i / 3.0);
          const gd = Math.abs((uAlong - sheenPos) + (lx + ly) * 0.12);
          if (ly < edgeWave - 0.06) {
            if (gd < 0.13 && lx < 0.06 && ly < -0.10) c = 16;
            else if (gd < 0.23 && lx < 0.22 && ly < 0.02) c = 15;
            else if (Math.hypot(lx + 0.34, ly + 0.34) < 0.24) c = 15;
          }
          put(dcx + ox, dcy + oy, c);
        }
      }

      if (i === 1 || i === 2) {
        const dropLen = 3 + Math.round((0.5 + 0.5 * Math.cos(phase + i * 1.8)) * 2.5);
        for (let k = 0; k <= dropLen; k++) {
          put(dcx + 1, dcy + r - 1 + k, k === dropLen ? 11 : 12);
          put(dcx, dcy + r - 1 + k, k === dropLen - 1 ? 15 : 13);
        }
      }
      if (i < 3) put(dcx + ux * 7.6, dcy + uy * 7.6, 11);
    }

    // Pointed bamboo tip poking out top-right dumpling
    for (let s = 74; s <= 81; s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      if (px > size - 6 || py < 6) break;
      put(px, py, 3);
      put(px + nx * 0.8, py + ny * 0.8, 4);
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
return mitarashi_dango_iso;
},
function(){
const strawberry_daifuku_iso = (() => {
  // いちご大福　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#28121c",
    "#98a4c2", "#c2cce2", "#e6eaf6", "#fafafe", "#ffffff",
    "#34121e", "#581e30", "#7e2e44", "#a4445a",
    "#7a0e22", "#b61830", "#ec2e46", "#fe6676", "#ffd0d6", "#fce07a",
    "#2c7028", "#5eae42"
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
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const cx = 40, botY = 67;
    const rx = 29.5 + sq * 2.0, ry = 23.5 - sq * 2.0;
    const cy = botY - ry;

    // 1. Plump spherical white mochi cushion (high quarter-view pillow)
    for (let y = Math.round(cy - ry - 2); y <= botY + 1; y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const r = Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(ny), 2.08);
        if (r > 1.0) continue;
        if (y > botY - 2 && Math.abs(nx) < 0.72 && y > botY) continue;
        let c = 5;
        if (ny > 0.58 || (ny > 0.25 && nx > 0.58)) c = 2;
        else if (ny > 0.28 || nx > 0.44) c = 3;
        else if (nx > 0.12 || ny > 0.05) c = 4;
        else if (nx < -0.25 && ny < -0.15) c = 6;
        put(x, y, c);
      }
    }

    // 2. Wide angled quarter-view slit carved across the upper mochi dome!
    const slitCx = cx, slitCy = cy - 3.5 + sq * 0.4;
    const sRx = 23.0 + sq * 1.1, sRy = 14.5 - sq * 0.5;
    for (let y = Math.round(slitCy - sRy - 1); y <= Math.round(slitCy + sRy + 1); y++) {
      for (let x = Math.round(slitCx - sRx - 1); x <= Math.round(slitCx + sRx + 1); x++) {
        const nx = (x - slitCx) / sRx, ny = (y - slitCy) / sRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.85) { put(x, y, ny < 0 ? 3 : 2); continue; }
        const bump = Math.sin(x * 0.85 + y * 0.7);
        let c = 8;
        if (d > 0.72 || ny > 0.45) c = 7;
        else if (bump > 0.45) c = 10;
        else if (bump > -0.1) c = 9;
        put(x, y, c);
      }
    }

    // 3. Big vivid red seeded strawberry peeking up out of dark maroon anko!
    const bx = cx, by = slitCy - 6.0 - sq * 0.6;
    const bRx = 15.2, bRy = 16.0;
    // Fresh green calyx crown leaves
    for (let dx = -5; dx <= 5; dx++) {
      const ly = by - bRy + Math.abs(dx) * 0.35 + 1.5;
      put(bx + dx, ly, dx < 0 ? 18 : 17);
      put(bx + dx, ly + 1, 17);
    }
    const frontLimitBase = slitCy + sRy - 5.5;
    for (let y = Math.round(by - bRy); y <= Math.round(by + bRy); y++) {
      for (let x = Math.round(bx - bRx - 1); x <= Math.round(bx + bRx + 1); x++) {
        const ny = (y - by) / bRy;
        const taper = ny < 0 ? (0.56 + 0.50 * (1 + ny)) : (1.0 - 0.14 * ny * ny);
        const nx = (x - bx) / (bRx * Math.max(0.24, taper));
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (y > frontLimitBase - 3.8 * nx * nx) continue;
        let c = 13;
        if (ny > 0.42 || nx > 0.50 || d > 0.85) c = 11;
        else if (ny > 0.14 || nx > 0.24) c = 12;
        else if (nx < -0.15 && ny < -0.08) c = 14;
        if (Math.hypot((nx + 0.34) * 1.15, (ny + 0.22) * 1.15) < 0.25) c = 15;
        put(x, y, c);
      }
    }

    // Crisp twinkling golden strawberry seeds
    const seeds = [
      [-5, -7], [1, -9], [6, -5],
      [-8, -1], [-1, -2], [5, -1], [9, 2],
      [-6, 4], [1, 3], [7, 5], [-3, 8], [3, 8]
    ];
    const glintIdx = Math.floor((t / N) * seeds.length) % seeds.length;
    for (let i = 0; i < seeds.length; i++) {
      const [ox, oy] = seeds[i];
      const sy = Math.round(by + oy);
      if (sy > frontLimitBase - 1) continue;
      put(bx + ox, sy, (i === glintIdx || i === (glintIdx + 5) % seeds.length) ? 6 : 16);
    }

    // Overlapping front white mochi lip framing the slit
    for (let x = Math.round(slitCx - sRx - 1); x <= Math.round(slitCx + sRx + 1); x++) {
      const u = (x - slitCx) / sRx;
      if (Math.abs(u) > 0.98) continue;
      const ly = Math.round(slitCy + Math.sqrt(Math.max(0, 1 - u * u)) * sRy * 0.96);
      put(x, ly, 4);
      put(x, ly + 1, 5);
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
return strawberry_daifuku_iso;
},
function(){
const monaka_sweet_iso = (() => {
  // 最中　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#2a1614",
    "#865630", "#b07a4a", "#d6a26c", "#eec68e", "#fce2b6",
    "#34121c", "#5a202e", "#843244", "#b04e60", "#ea98a8"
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

  function sakuraR(ang) {
    const petal = Math.cos(ang * 5.0 - Math.PI / 2);
    const notch = Math.pow(Math.max(0, petal), 10.0) * 0.13;
    return 0.80 + 0.24 * petal - notch;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase) * 1.1;
    const glossU = -0.88 + (t / N) * 1.76; // smooth continuous sweep across all visible anko!
    const cx = 40, rx = 30.0, ry = 20.5;
    const botY = 47.0 + bounce * 0.35;
    const topY = 29.0 - bounce * 0.75;

    // 1. Lower sakura crisp wafer base shell
    for (let y = Math.round(botY - ry - 2); y <= Math.round(botY + ry + 5); y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx, ny = (y - botY) / ry;
        const d = Math.hypot(nx, ny);
        const r = sakuraR(Math.atan2(ny, nx));
        if (d > r) continue;
        for (let k = 0; k <= 5; k++) put(x, y + k, (k >= 3 || ny > 0.3) ? 2 : nx < -0.2 ? 4 : 3);
        put(x, y, d > r - 0.12 ? 3 : 4);
      }
    }

    // 2. Bulging dark glossy adzuki bean paste band sandwiched neatly inside!
    const ankoY = (topY + botY) * 0.5;
    for (let y = Math.round(ankoY - ry * 0.90); y <= Math.round(botY + ry * 0.84); y++) {
      for (let x = Math.round(cx - rx * 0.90); x <= Math.round(cx + rx * 0.90); x++) {
        const nx = (x - cx) / (rx * 0.89), ny = (y - ankoY) / (ry * 0.90);
        const d = Math.hypot(nx, ny);
        if (d > sakuraR(Math.atan2(ny, nx))) continue;
        for (let k = 0; k <= 8; k++) {
          const bump = Math.sin(x * 0.65 + k * 0.9);
          let c = 8;
          if (k >= 6 || ny > 0.65) c = 7;
          else if (bump > 0.42) c = 9;
          const sd = Math.abs(nx - glossU);
          if (sd < 0.14 && k >= 2 && k <= 4 && ny > 0.05) c = 11;
          else if (sd < 0.28 && k >= 1 && k <= 5 && ny > 0.0) c = 10;
          put(x, y - 4 + k, c);
        }
      }
    }

    // 3. Top sakura wafer lid with embossed raised petal ridges
    for (let y = Math.round(topY - ry - 2); y <= Math.round(topY + ry + 3); y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx, ny = (y - topY) / ry;
        const ang = Math.atan2(ny, nx);
        const d = Math.hypot(nx, ny);
        const r = sakuraR(ang);
        if (d > r) continue;
        for (let k = 1; k <= 3; k++) {
          if (ny > 0.1 || d > r - 0.12) put(x, y + k, k === 3 ? 2 : nx < 0 ? 4 : 3);
        }
        const petalLine = Math.abs(Math.sin((ang * 5.0 - Math.PI / 2) * 0.5));
        let c = 4;
        if (d > r - 0.10) c = (ny > 0.25 || nx > 0.4) ? 2 : ny < -0.25 ? 6 : 5;
        else if (d > 0.18 && d < 0.27) c = ny < 0 ? 6 : 3;
        else if (d <= 0.18) c = d < 0.09 ? 6 : 5;
        else if (petalLine < 0.10 && d < 0.72) c = 3;
        else {
          if (ny > 0.35 || nx > 0.45) c = 3;
          else if (ny < -0.15 && nx < 0.22) c = 5;
          if (Math.abs(d - r * 0.65) < 0.06 && ny < 0.15 && nx < 0.3) c = 6;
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
return monaka_sweet_iso;
},
function(){
const strawberry_shaved_ice_iso = (() => {
  // いちごかき氷　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#201826",
    "#6080a8", "#92b2d6", "#c6e0f8", "#f4fbff",
    "#9cb6d8", "#c6daf2", "#e8f2fc", "#ffffff",
    "#821028", "#be1834", "#ee2c48", "#ff6c80", "#ffc6d0",
    "#ceced6", "#f8f4e8", "#fffef6"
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
    const cx = 41, rimY = 44;
    const rx = 27.5, ry = 12.2; // elevated quarter-view glass bowl!

    // 1. Short stemmed clear glass pedestal foot (isometric ellipse base)
    for (let y = 63; y <= 75; y++) {
      const v = (y - 63) / 12;
      const hw = v < 0.35 ? 7.2 : 7.2 + (v - 0.35) * 20.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 70.5 + 4.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, y >= botArc - 1.2 ? 2 : u < -0.3 ? 5 : u > 0.35 ? 2 : 4);
      }
    }

    // 2. Clear curved fluted glass bowl revealing red syrup-soaked ice inside
    for (let y = rimY; y <= 65; y++) {
      const v = (y - rimY) / (65 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(9.2, rx * (0.34 + 0.66 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 61.0 + 4.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const flute = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 10.0);
        let c = (v > 0.25 && v < 0.78) ? 11 : 12;
        if (v > 0.68 || u > 0.56) c = 10;
        else if (u < -0.32 && flute > 0.3) c = 13;
        if (Math.abs(u) > 0.85 || v > 0.82) c = u < 0 ? 4 : 2;
        else if (flute > 0.55 && u < -0.15) c = 5;
        else if (flute > 0.62) c = 4;
        put(x, y, c);
      }
    }

    // 3. Tall fluffy white shaved ice mountain draped in vivid red strawberry syrup!
    const topPeak = 9;
    for (let y = topPeak; y <= rimY + 9; y++) {
      const h = (y - topPeak) / (rimY + 9 - topPeak);
      const halfW = 26.8 * Math.pow(Math.min(1, h * 1.08), 0.72);
      for (let x = Math.round(cx - halfW - 2); x <= Math.round(cx + halfW + 2); x++) {
        const u = (x - cx) / Math.max(1.0, halfW);
        const puff = 0.08 * Math.sin(y * 0.82 + x * 0.28) + 0.05 * Math.cos(y * 1.4);
        if (Math.abs(u) > 1.0 + puff) continue;
        const bowlRim = rimY + 6.5 * Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        if (y > bowlRim + 1) continue;
        const fluff = Math.sin(x * 0.62 + Math.cos(y * 0.52) * 1.5);
        let c = 8;
        if (u > 0.45 || h > 0.78) c = fluff < -0.2 ? 6 : 7;
        else if (fluff < -0.52) c = 6;
        else if (fluff > 0.35 && u < 0.25) c = 9;
        const syrupWave = 0.24 + 0.14 * Math.sin(u * 5.2 + 0.4) + 0.09 * Math.cos(u * 9.0);
        if (h > syrupWave && Math.abs(u) < 0.86 + 0.18 * (h - 0.3)) {
          if (u > 0.52 || h > 0.84) c = 10;
          else if (fluff < -0.45) c = 10;
          else if (fluff < 0.05) c = 11;
          else if (fluff > 0.50 && u < 0.25) c = 13;
          else c = 12;
          if (h < syrupWave + 0.06 && u < 0.45) c = 13;
        }
        if (Math.hypot((u - 0.34) * 1.4, (h - 0.28) * 1.8) < 0.22) c = 12;
        put(x, y, c);
      }
    }

    // 4. Creamy glossy white condensed milk crown & oozing drip
    const dripStretch = 5 + Math.round((0.5 + 0.5 * Math.cos(phase)) * 5);
    for (let y = topPeak + 1; y <= topPeak + 16; y++) {
      const h = (y - (topPeak + 1)) / 15;
      const hw = 11.5 * Math.pow(h, 0.55) + (h > 0.5 ? 1.6 : 0);
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / Math.max(1, hw);
        if (Math.abs(u) > 1.0) continue;
        const skirt = 0.65 + 0.28 * Math.sin(u * 4.8 + 0.6);
        if (h > skirt) continue;
        put(x, y, (h > skirt - 0.15 || u > 0.55) ? 15 : (u < -0.15 && h < 0.55) ? 17 : 16);
      }
    }
    for (let k = 0; k <= dripStretch; k++) {
      const dx = cx - 4.5, dy = 21 + k;
      const isTip = k >= dripStretch - 1;
      put(dx - 1, dy, isTip ? 17 : 16);
      put(dx, dy, 16);
      put(dx + 1, dy, 15);
    }

    // Flared clear glass rim lip wrapping front of ice mountain
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const u = (x - cx) / (rx + 1);
      if (Math.abs(u) > 1.0) continue;
      const rArc = rimY + 8.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      put(x, rArc - 1, u < 0.2 ? 5 : 4);
      put(x, rArc, u < -0.2 ? 4 : 3);
      put(x, rArc + 1, 2);
    }

    // Sparkling ice crystals
    const spks = [[27, 24], [51, 22], [34, 15], [55, 36], [24, 38]];
    for (let i = 0; i < spks.length; i++) {
      const v = Math.pow(0.5 + 0.5 * Math.cos(phase * 2 + i * 1.4), 4);
      if (v > 0.40) {
        const [sx, sy] = spks[i];
        put(sx, sy, 9);
        if (v > 0.70) {
          put(sx - 1, sy, 14); put(sx + 1, sy, 9);
          put(sx, sy - 1, 9); put(sx, sy + 1, 9);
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
return strawberry_shaved_ice_iso;
},
function(){
const kashiwamochi_iso = (() => {
  // 柏餅　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#162218",
    "#1c421e", "#2e6228", "#468634", "#68a848", "#92ca66",
    "#624224", "#966c3e",
    "#9eaac4", "#c6d0e4", "#e8ecf6", "#fcfcff", "#ffffff"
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
    const open = 0.5 + 0.5 * Math.cos(phase); // starts nicely opened at f=0!
    const mochiSq = Math.sin(phase * 2) * 0.9;
    const cx = 40;

    // Angled 3/4 isometric folded scalloped oak leaf cradling white mochi
    // 1. Back half of scalloped oak leaf rising up-left
    for (let y = 12; y <= 57; y++) {
      for (let x = 8; x <= 71; x++) {
        const nx = (x - (cx - 1)) / 29.0;
        const ny = (y - (35.0 - open * 2.8)) / 21.5;
        const ang = Math.atan2(ny, nx);
        const r = Math.hypot(nx, ny);
        const maxR = (1.0 + 0.16 * Math.sin(ang * 13.5)) * 0.92;
        if (r > maxR || ny > 0.45) continue;
        let c = 3;
        if (r > maxR - 0.14 || nx > 0.45) c = 2;
        else if (ny < -0.15 && nx < 0.25) c = 4;
        if (Math.abs(nx) < 0.045 || Math.abs(Math.sin(ny * 10.0 + Math.abs(nx) * 7.0)) < 0.12) {
          c = ny < -0.2 ? 5 : 2;
        }
        put(x, y, c);
      }
    }

    // 2. Plump round white mochi peeking snugly inside
    const mcy = 39.5 + mochiSq * 0.5;
    const mrx = 23.5 + mochiSq * 0.8, mry = 16.5 - mochiSq * 0.8;
    for (let y = Math.round(mcy - mry - 1); y <= Math.round(mcy + mry + 1); y++) {
      for (let x = Math.round(cx - mrx - 1); x <= Math.round(cx + mrx + 1); x++) {
        const nx = (x - cx) / mrx, ny = (y - mcy) / mry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        put(x, y, (ny > 0.48 || d > 0.86) ? 9 : (ny > 0.15 || nx > 0.42) ? 10 : nx > 0.14 ? 11 : (nx < -0.18 && ny < -0.18) ? 13 : 12);
      }
    }

    // 3. Front folded scalloped oak leaf flap cradling lower mochi (gently rocks open/closed)
    const flapTopBase = 39.0 + open * 4.4;
    for (let y = 30; y <= 67; y++) {
      for (let x = 8; x <= 72; x++) {
        const nx = (x - cx) / 30.0;
        const topWave = flapTopBase - 3.6 * nx * nx + 2.4 * Math.sin(nx * 10.5);
        if (y < topWave) continue;
        const botCurve = 65.5 - 7.0 * nx * nx + 1.6 * Math.cos(nx * 9.0);
        if (y > botCurve) continue;
        if (Math.abs(nx) > 0.98 + 0.04 * Math.sin(y * 0.6)) continue;

        let c = 4;
        if (y > botCurve - 3.0 || nx > 0.62) c = 2;
        else if (y > botCurve - 6.0 || nx > 0.30) c = 3;
        else if (nx < -0.25 && y < topWave + 5.5) c = 5;

        const midVeinY = 54.0 - nx * 5.2 + Math.sin(nx * 3.0) * 1.1;
        const dMid = Math.abs(y - midVeinY);
        const sideVein = Math.abs(Math.sin(nx * 6.5 - (y - midVeinY) * 0.24));
        if (dMid < 1.0) c = nx < 0.35 ? 6 : 5;
        else if (dMid < 1.9 && y > midVeinY) c = 2;
        else if (sideVein < 0.14 && Math.abs(y - midVeinY) < 10.5) c = y < midVeinY ? 5 : 3;
        if (y < topWave + 1.2) c = 2;
        put(x, y, c);
      }
    }

    // Short woody stem peeking right
    for (let k = 0; k <= 5; k++) {
      put(68 + k, 46 - Math.round(k * 0.45), k % 2 === 0 ? 8 : 7);
      put(68 + k, 47 - Math.round(k * 0.45), 7);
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
return kashiwamochi_iso;
},
function(){
const sakuramochi_iso = (() => {
  // 桜餅　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#28141a",
    "#ba627a", "#e0869c", "#f4aebe", "#fed2dc", "#fff0f4",
    "#1a381c", "#2c5626", "#447832", "#669c44", "#8ebc60"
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
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = 29.5 + sq * 1.4, ry = 21.0 - sq * 1.2;
    const cx = 40, cy = 41;
    const ca = Math.cos(-0.24), sa = Math.sin(-0.24); // isometric diagonal tilt
    const sheenU = -0.3 + 0.65 * Math.sin(phase);

    // 1. Plump grainy pale-pink domyoji oval tilted on 2:1 plane
    for (let y = 14; y <= 68; y++) {
      for (let x = 7; x <= 73; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx;
        const ny = (-dx * sa + dy * ca) / ry;
        const ang = Math.atan2(ny, nx);
        const bump = 0.032 * Math.sin(ang * 16.0) + 0.022 * Math.cos(ang * 9.0);
        const r = nx * nx + ny * ny;
        if (r > 1.0 + bump) continue;
        const grain = Math.sin(x * 1.25 + Math.cos(y * 0.9) * 1.1) * Math.cos(y * 1.35 - Math.sin(x * 0.8) * 1.0);
        let c = 4;
        if (ny > 0.45 || r > 0.86) c = grain > 0.15 ? 3 : 2;
        else if (ny > 0.12 || nx > 0.45) c = grain > 0.25 ? 4 : grain < -0.35 ? 2 : 3;
        else if (grain < -0.42) c = 2;
        else if (grain > 0.28) c = 5;
        if (Math.abs(nx - sheenU) < 0.24 && ny < 0.12 && grain > 0.18) c = 6;
        put(x, y, c);
      }
    }

    // 2. Deep olive-green pickled sakura leaf curled diagonally across center
    const sway = Math.sin(phase) * 1.1;
    for (let y = 13; y <= 69; y++) {
      for (let x = 7; x <= 73; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx;
        const ny = (-dx * sa + dy * ca) / ry;
        if (nx * nx + ny * ny > 1.07) continue;
        const uBelt = nx * 0.92 + ny * 0.34;
        const vBelt = -nx * 0.34 + ny * 0.92;
        const edgeFlutter = vBelt < -0.15 ? sway * 0.045 : 0;
        const beltHalf = 0.45 + 0.06 * Math.sin(vBelt * 4.5);
        if (Math.abs(uBelt) > beltHalf + edgeFlutter || vBelt < -0.78) continue;

        let c = 9;
        if (ny > 0.48 || uBelt > beltHalf - 0.10) c = 7;
        else if (ny > 0.15 || uBelt > beltHalf - 0.22) c = 8;
        else if (uBelt < -0.05 && ny < -0.05) c = 10;

        const dMid = Math.abs(uBelt);
        const sideVein = Math.abs(Math.sin(vBelt * 7.5 - Math.abs(uBelt) * 5.0));
        if (dMid < 0.042) c = ny < 0.2 ? 11 : 10;
        else if (sideVein < 0.13 && Math.abs(uBelt) < beltHalf - 0.06) c = ny < 0.15 ? 10 : 8;
        if (Math.abs(Math.abs(uBelt) - (beltHalf + edgeFlutter)) < 0.05) c = 7;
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
return sakuramochi_iso;
},
function(){
const kintsuba_sweet_iso = (() => {
  // きんつば　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281418",
    "#a49892", "#cec2b8", "#eee4d6", "#fcf6ec",
    "#884c24", "#ba783e",
    "#34121e", "#582230", "#803848", "#ac6270", "#e4aeb4"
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

  function beanField(u, v, seed) {
    const w1 = Math.sin((u * 13.0 + seed) * 1.1) * Math.cos((v * 11.5 - seed) * 1.2);
    const w2 = Math.cos(u * 16.5 - v * 12.0 + seed * 2.1);
    const w3 = Math.sin(u * 8.5 + v * 14.0 - seed);
    return Math.max(0, 0.52 + 0.34 * w1 + 0.24 * w2 + 0.16 * w3);
  }

  // Crisp 2:1 isometric block showing dense adzuki beans on all 3 faces
  const topN = [40, 12], topE = [68, 27], topS = [40, 43], topW = [12, 27];
  const sideH = 24;

  function toUV(x, y) {
    const dx = x - topN[0], dy = y - topN[1];
    return [(dx / 28 + dy / 15.5) * 0.5, (dy / 15.5 - dx / 28) * 0.5];
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sweep = (0.4 + (t / N) * 3.0) % 3.0;

    // 1. Left-front wall (W -> S)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const u = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = topW[1] + (topS[1] - topW[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 1.8);
        let c = 3;
        if (edge < 0.08) c = v > 0.88 ? 6 : 7;
        else if (b > 0.72) c = 8;
        else if (b > 0.52) c = 9;
        else if (b > 0.36) c = 10;
        else if (v > 0.78) c = 2;
        const dw = Math.abs((1.0 + u * 0.7 + v * 0.3) - sweep);
        if (edge > 0.1 && (dw < 0.18 || Math.abs(dw - 3.0) < 0.18)) c = b > 0.52 ? 11 : b > 0.36 ? 12 : 5;
        put(x, yTop + d, c);
      }
    }

    // 2. Right-front wall (S -> E)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const u = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = topS[1] + (topE[1] - topS[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 4.7);
        let c = 2;
        if (edge < 0.08) c = 6;
        else if (b > 0.62) c = 8;
        else if (b > 0.42) c = 9;
        else if (b > 0.28) c = 10;
        const dw = Math.abs((2.0 + u * 0.7 + v * 0.3) - sweep);
        if (edge > 0.1 && (dw < 0.18 || Math.abs(dw - 3.0) < 0.18)) c = b > 0.42 ? 11 : 4;
        if (x === topS[0]) c = d === 0 ? 7 : 6;
        put(x, yTop + d, c);
      }
    }

    // 3. Top translucent flour skin showing dark adzuki beans
    for (let y = topN[1] - 1; y <= topS[1] + 1; y++) {
      for (let x = topW[0] - 1; x <= topE[0] + 1; x++) {
        const [u, v] = toUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 0.5);
        let c = 4;
        if (edge < 0.08) c = (u > 0.85 || v > 0.85) ? 6 : 7;
        else if (b > 0.74) c = 8;
        else if (b > 0.54) c = 9;
        else if (b > 0.38) c = 10;
        else if (u < 0.48 && v < 0.48) c = 5;
        const dw = Math.abs((u * 0.5 + v * 0.5) - sweep);
        if (edge > 0.1 && (dw < 0.18 || Math.abs(dw - 3.0) < 0.18)) c = b > 0.54 ? 12 : b > 0.38 ? 11 : 5;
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
return kintsuba_sweet_iso;
},
function(){
const mizu_yokan_iso = (() => {
  // 水ようかん　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#16221a",
    "#204a26", "#367234", "#589e4a", "#88c66c", "#bae098", "#def0c2",
    "#30101c", "#521a2c", "#76283e", "#9a3e56", "#ce7c90", "#fce8ee"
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
    const jiggle = Math.sin(phase * 2) * 0.7;
    const sheenPos = -0.15 + 0.7 * Math.sin(phase);

    // True 2:1 isometric split green bamboo trough (slope -0.46 = up-right!)
    const cx = 41, cy = 42;
    const ca = Math.cos(-0.46), sa = Math.sin(-0.46);

    // 1. Curved outer green bamboo cylinder half-shell
    for (let y = 13; y <= 70; y++) {
      for (let x = 7; x <= 75; x++) {
        const dx = x - cx, dy = y - (cy + 7.5);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 30.0 || Math.abs(v) > 15.0) continue;
        const endCap = Math.abs(u) > 25.5 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) - 25.5) / 4.8, 2))) : 1;
        if (Math.abs(v) > 15.0 * endCap) continue;
        const nv = v / 15.0;
        let c = 4;
        if (nv > 0.55) c = 2;
        else if (nv > 0.15) c = 3;
        else if (nv < -0.45) c = 5;
        if (Math.abs(u - 7) < 1.3) c = nv > 0.1 ? 2 : 5;
        else if (Math.abs(u - 9) < 0.8) c = 3;
        if (Math.abs(u) > 26.2) c = nv < 0 ? 7 : 6;
        put(x, y, c);
      }
    }

    // 2. Smooth glossy bamboo upper rim frame
    for (let y = 10; y <= 63; y++) {
      for (let x = 7; x <= 75; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 30.0 || Math.abs(v) > 15.0) continue;
        if (Math.abs(u) <= 25.0 && Math.abs(v) <= 11.4) continue;
        const nv = v / 15.0;
        put(x, y, (nv < -0.65 || u < -25.0) ? 7 : (nv > 0.72 || u > 26.0) ? 4 : 6);
      }
    }

    // 3. Chilled glossy maroon mizu-yokan jelly snugly filling the bamboo trough
    for (let y = 11; y <= 62; y++) {
      for (let x = 10; x <= 72; x++) {
        const dx = x - cx, dy = y - (cy - 1.4 + jiggle * 0.8);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 24.8 || Math.abs(v) > 11.0) continue;
        const nu = u / 24.8, nv = v / 11.0;
        let c = 10;
        if (Math.abs(nu) > 0.86 || nv > 0.74) c = 8;
        else if (nv > 0.30 || nu > 0.55) c = 9;
        else if (nu < -0.15 && nv < -0.15) c = 11;
        const streak = (nu * 0.65 + nv * 0.35) - sheenPos;
        if (Math.abs(streak) < 0.12 && Math.abs(nu) < 0.84 && Math.abs(nv) < 0.76) c = 13;
        else if (Math.abs(streak) < 0.22 && Math.abs(nu) < 0.88 && Math.abs(nv) < 0.80) c = 12;
        if (nu < -0.58 && nv < -0.45 && Math.hypot(nu + 0.68, nv + 0.55) < 0.18) c = 13;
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
return mizu_yokan_iso;
},
function(){
const xiaolongbao_iso = (() => {
  // 小籠包　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#28202a",
    "#9298b2", "#bcc0d4", "#e2e0e4", "#f8f4ec", "#ffffff",
    "#ceb292", "#e8d0b0",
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
    const sq = Math.sin(phase * 2) * 1.1;
    const sway = Math.sin(phase) * 0.7;
    const cx = 40 + sway * 0.4;
    const botY = 67;
    const topY = 27 + sq * 0.9;
    const rx = 28.5 + sq * 1.0;

    // 1. High quarter-view translucent plump soup dumpling belly with radial spiral pleats!
    for (let y = Math.round(topY); y <= botY; y++) {
      const h = (y - topY) / (botY - topY);
      let hw;
      if (h < 0.14) hw = 5.2 + (h / 0.14) * 4.5;
      else if (h < 0.30) hw = 9.7 + ((h - 0.14) / 0.16) * 9.8;
      else hw = rx * Math.pow(Math.sin(Math.min(1, (h - 0.12) / 0.96) * Math.PI), 0.56);
      hw = Math.max(4.5, hw);

      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        // Deeper elliptical bottom curve for authentic quarter-view volume!
        const botArc = botY - 8.5 + 8.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;

        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const pleat = Math.sin(ang * 9.5 + h * 4.5 * (u < 0 ? 1 : 0.72));
        const pStr = Math.max(0, 1.0 - h * 1.18);

        let c = 5;
        if (y > botArc - 2.6 || h > 0.85 || u > 0.65) c = 2;
        else if (h > 0.68 && pleat < 0.1) c = 3;
        else if (u > 0.32) c = 3;
        else if (u < -0.22 && h > 0.25 && h < 0.62) c = 6;
        else c = 4;

        // Warm golden broth glowing softly inside thin sagging belly
        const soup = (1.0 - u * u * 1.12) * (1.0 - Math.pow((h - 0.70) / 0.22, 2));
        if (soup > 0.35 && h > 0.52 && h < 0.88 && u < 0.62) c = (h > 0.74 || u > 0.28) ? 7 : 8;

        if (pStr > 0.18) {
          if (pleat < -0.46) c = 2;
          else if (pleat < -0.10) c = 3;
          else if (pleat > 0.45 && u < 0.35) c = h < 0.22 ? 6 : 5;
        }
        if (h > 0.10 && h < 0.17 && Math.abs(u) < 0.88) c = 2;
        if (h < 0.11 && Math.sin(u * 5.0 + 0.4) < -0.3) c = 2;
        put(x, y, c);
      }
    }

    // Raised spiral top twist knot visible from above!
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = (dx / 5.8) ** 2 + (dy / 3.0) ** 2;
        if (d > 1.0) continue;
        const sw = Math.sin(Math.atan2(dy * 1.8, dx) * 5.0 + d * 4.0);
        put(cx + dx, topY + 2.5 + dy, sw < -0.3 ? 2 : sw > 0.4 ? 6 : 4);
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

    // Fine rising white steam wisps (post-outline)
    const wisps = [
      { bx: 34, by: 24, h: 17, off: 0.2, amp: 2.1 },
      { bx: 47, by: 25, h: 16, off: 2.8, amp: 1.9 }
    ];
    for (const st of wisps) {
      const shift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(shift * 2);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.5 ? 9 : 10;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.32 ? 10 : 9;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return xiaolongbao_iso;
},
function(){
const mapo_tofu_iso = (() => {
  // 麻婆豆腐　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#24141c",
    "#7a86a6", "#a8b2ce", "#d4daec", "#f6f8fe", "#ffffff",
    "#520e0e", "#8a1812", "#c22a16", "#ea4e20", "#ffc670",
    "#6c341c", "#9c542e",
    "#c0c4d2", "#e8e8ec", "#fffcf6",
    "#226024", "#48a838", "#8ee062",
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

  function drawTofuBlock(bx, by) {
    // Crisp plump rectangular white tofu block (smooth top face + shaded front wall!)
    for (let dx = -4; dx <= 4; dx++) put(bx + dx, by + 3, 7); // chili sauce contact edge
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        let c = 15;
        if (dy <= 0) c = 16;
        else if (dy === 2 || dx === 3) c = 14;
        put(bx + dx, by + dy, c);
      }
    }
    put(bx + 3, by - 2, 15);
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 41, rimY = 41;
    const rx = 30.8, ry = 15.8;
    const botY = 70;

    // 1. Foot ring
    for (let y = 63; y <= botY; y++) {
      const hw = 14.5 - (y - 63) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.6 + 3.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, y >= botArc - 1.2 ? 2 : u < -0.35 ? 4 : u > 0.35 ? 2 : 3);
      }
    }

    // 2. White ceramic bowl exterior wall
    for (let y = rimY; y <= 65; y++) {
      const v = (y - rimY) / (65 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(13.8, rx * (0.45 + 0.55 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 60.5 + 5.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 4;
        if (v > 0.85 || u > 0.58) c = 2;
        else if (v > 0.62 || u > 0.24) c = 3;
        else if (u < -0.30 && v < 0.72) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) c = 6;
        put(x, y, c);
      }
    }

    // 3. White ceramic rim oval collar
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.79) {
          put(x, y, (ny > 0.2 && nx > 0.3) ? 3 : (nx < -0.2 || ny < -0.2) ? 6 : 5);
        }
      }
    }

    // 4. Boiling crimson chili oil & minced pork sauce pool
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const wave = Math.sin(nx * 6.0 + phase) * Math.cos(ny * 6.0 - phase);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (wave > 0.40) c = 10;
        else if (wave < -0.35) c = 8;
        if (Math.sin(x * 1.5 + y * 1.2) > 0.78 && d < 0.82) c = 12;
        else if (Math.cos(x * 1.3 - y * 1.8) > 0.85 && d < 0.8) c = 13;
        put(x, y, c);
      }
    }

    // 5. Silky white plump square tofu cubes!
    const cubes = [
      [cx - 14, rimY - 3], [cx - 2, rimY - 7], [cx + 10, rimY - 4],
      [cx - 8, rimY + 4], [cx + 4, rimY + 4], [cx + 15, rimY + 3]
    ];
    for (let i = 0; i < cubes.length; i++) {
      const [bx, by0] = cubes[i];
      drawTofuBlock(bx, by0 + Math.round(Math.sin(phase + i * 1.1) * 0.5));
    }

    // 6. Chopped bright green scallions
    const scs = [
      [cx - 11, rimY - 2], [cx - 1, rimY - 6], [cx + 6, rimY - 2],
      [cx + 12, rimY - 3], [cx - 6, rimY + 2], [cx + 3, rimY + 2],
      [cx + 10, rimY + 5], [cx - 15, rimY + 3], [cx + 2, rimY - 9]
    ];
    for (const [sx, sy] of scs) {
      put(sx, sy, 18); put(sx + 1, sy, 19); put(sx, sy + 1, 17);
    }

    // 7. Bubbling chili oil highlights
    const bubs = [
      [cx - 19, rimY - 1, 0.0], [cx + 7, rimY - 8, 1.8],
      [cx - 2, rimY + 9, 3.4], [cx + 18, rimY + 5, 5.0]
    ];
    for (const [bx, by, off] of bubs) {
      const p = Math.sin(phase * 2 + off);
      if (p > 0.20) {
        put(bx, by, 11);
        if (p > 0.62) { put(bx + 1, by, 10); put(bx, by - 1, 10); }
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

    const wisps = [
      { bx: 28, by: 26, h: 18, off: 0.0, amp: 2.1 },
      { bx: 41, by: 23, h: 19, off: 2.1, amp: 2.3 },
      { bx: 54, by: 27, h: 16, off: 4.3, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 20 : 21;
        if (u < 0.62 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 21 : 20;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mapo_tofu_iso;
}
]);
