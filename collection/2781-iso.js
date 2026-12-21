window.pixelBatch("2781-iso",[
function(){
const burrito_wrap_iso = (() => {
  // ブリトー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281612",
    "#88623e", "#ba9872", "#e0c8a6", "#f8ecd4", "#fffaee",
    "#522614", "#864422", "#b66634", "#3a181e",
    "#ac1c18", "#ea362a", "#ffa294",
    "#2c7224", "#62ba38", "#a4e460", "#f6c63e",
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
    const cx = 42, cy = 46;
    const ca = Math.cos(-0.46), sa = Math.sin(-0.46); // true 2:1 isometric diagonal!
    const halfLen = 24.5, rad = 13.0;

    // 1. Cylindrical toasted white tortilla wrap body
    for (let u = -halfLen; u <= halfLen; u += 0.5) {
      const f = (u + halfLen) / (2 * halfLen);
      for (let v = -rad - 1; v <= rad + 1; v += 0.5) {
        const nv = v / rad;
        if (Math.abs(nv) > 1.0) continue;
        if (f > 0.84) {
          const cf = (f - 0.84) / 0.16;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        const px = cx + u * ca - v * sa, py = cy + u * sa + v * ca;
        let c = 5;
        if (nv > 0.55) c = 3;
        else if (nv > 0.22) c = 4;
        else if (nv < -0.35 && nv > -0.82) c = 6;
        const sear = Math.sin((u + v * 0.45) * 0.26) * Math.cos(nv * 2.2);
        if (sear > 0.62 && Math.abs(nv) < 0.78) c = 2;
        else if (sear > 0.42 && Math.abs(nv) < 0.82) c = 3;
        if (Math.abs(f - 0.76) < 0.03 && nv > -0.4) c = 3;
        put(px, py, c);
      }
    }

    // 2. Oblique sliced cross-section face on front-left exposing packed fillings!
    const fx = cx - halfLen * ca + 1.5, fy = cy - halfLen * sa + 0.5;
    const rxC = 10.2, ryC = 13.0;
    const glint = Math.sin(phase) * 0.35;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const nx = dx / rxC, ny = dy / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 8;
        if (d > 0.80) c = ny > 0.3 ? 3 : 5;
        else if (ny < -0.28) c = Math.sin(dx * 1.4 + dy) > 0.25 ? 16 : dx > 2 ? 14 : 15;
        else if (nx < -0.05 && ny < 0.32) c = ny > 0.1 ? 11 : Math.abs(nx + 0.35 - glint * 0.2) < 0.22 ? 13 : 12;
        else if (ny > 0.25) {
          const isBean = Math.hypot((nx - 0.28) * 1.4, (ny - 0.45) * 1.5) < 0.28
                      || Math.hypot((nx + 0.25) * 1.4, (ny - 0.52) * 1.5) < 0.24;
          c = isBean ? 10 : Math.sin(dx * 1.6 + dy * 1.2) > 0.2 ? 9 : ny > 0.55 ? 7 : 8;
        } else {
          const isCh = (dx + dy > 0 && Math.sin(dx * 1.1 - dy) > 0.15);
          c = isCh ? 17 : Math.sin(dx * 1.5 + dy * 1.3) > 0.3 ? 9 : 8;
        }
        put(fx + dx, fy + dy, c);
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
      { bx: 19, by: 36, h: 19, off: 0.2, amp: 2.1 },
      { bx: 28, by: 31, h: 18, off: 2.8, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 18 : 19;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.32 ? 19 : 18;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return burrito_wrap_iso;
},
function(){
const seafood_paella_iso = (() => {
  // パエリア　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#18141c",
    "#22222c", "#3a3a48", "#5a5c6c", "#868a9e",
    "#b07212", "#da9e1c", "#f8ca30", "#ffe872",
    "#921e16", "#d63e22", "#fc7e4e", "#ffe0ca",
    "#1c1e2c", "#444c66", "#f2882c",
    "#3a942c", "#ffe844", "#fffab2",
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

  function drawShrimp(cx, cy, rot, glint) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 26; a++) {
      const u = a / 26;
      const ang = -0.6 + u * Math.PI * 1.4;
      const rr = 5.8 - u * 1.3, w = 3.0 - u * 1.5;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa, py = cy + lx * sa + ly * ca;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          let c = dy > 1 ? 10 : dy < -0.6 ? 12 : 11;
          if (glint && u > 0.2 && u < 0.45 && dy < -0.4) c = 13;
          put(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawMussel(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const d = (lx / 5.9) ** 2 + (ly / 3.8) ** 2;
        if (d > 1.0) continue;
        put(cx + dx, cy + dy, (d < 0.48 && ly > -1.0) ? 16 : (d > 0.72 && ly < 0) ? 15 : 14);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 41 + Math.sin(phase) * 20;
    const cx = 41, cy = 48;
    const rx = 28.5, ry = 17.5; // elevated quarter-view iron paellera pan!

    // 1. Two sturdy loop side handles offset slightly along 2:1 iso axis
    for (const side of [-1, 1]) {
      const yOff = side === -1 ? -2.2 : 2.6;
      for (let a = -65; a <= 65; a += 4) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (27.5 + Math.cos(ang) * 5.8);
        const hy = cy + 1 + yOff + Math.sin(ang) * 5.8;
        put(hx, hy, a < 0 ? 5 : 2); put(hx, hy + 1, 3);
      }
    }

    // 2. Shallow wide matte-black iron paellera pan body & rim
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 8); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 6.2)) / ry;
        if (nx * nx + ny * ny <= 1.0) put(x, y, (ny > 0.75 || nx > 0.5) ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          put(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.3 && nx > 0.3) ? 2 : 4);
        }
      }
    }

    // 3. Vivid saffron golden-yellow rice bed
    const rrx = rx * 0.86, rry = ry * 0.83;
    for (let y = Math.round(cy - rry - 1); y <= Math.round(cy + rry + 1); y++) {
      for (let x = Math.round(cx - rrx - 1); x <= Math.round(cx + rrx + 1); x++) {
        const nx = (x - cx) / rrx, ny = (y - cy) / rry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const grain = Math.sin(x * 1.5 + Math.cos(y * 1.2)) + Math.cos(y * 1.9 - x * 0.4);
        let c = 8;
        if (d > 0.86 || grain < -0.85) c = 6;
        else if (grain < -0.15) c = 7;
        else if (grain > 0.70 && Math.abs(x - shineX) < 11) c = 9;
        put(x, y, c);
      }
    }

    // 4. Tiny vibrant green peas
    const peas = [[28, 45], [39, 41], [51, 45], [35, 54], [47, 53], [31, 50]];
    for (const [px, py] of peas) { put(px, py, 17); put(px + 1, py, 17); put(px, py + 1, 17); }

    // 5. Symmetrical black mussels & red-orange shrimp crowning the rice
    drawMussel(26, 42, -0.4); drawMussel(56, 42, 0.4); drawMussel(41, 36, 0.1);
    const gl = Math.cos(phase * 2) > 0;
    drawShrimp(31, 50, -0.6, gl); drawShrimp(51, 50, 0.7, !gl);

    // 6. Sunny yellow lemon wedge at front-center
    const lx = cx, ly = cy + 7;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (dy < -1 && Math.abs(dx) > 5.5) continue;
        if (dx * dx / 56 + dy * dy / 19 <= 1.0) put(lx + dx, ly + dy, dy > 1.5 ? 18 : 19);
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
      { bx: 27, by: 28, h: 17, off: 0.2, amp: 2.1 },
      { bx: 41, by: 24, h: 18, off: 2.4, amp: 2.3 },
      { bx: 55, by: 28, h: 16, off: 4.5, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 20 : 21;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 21 : 20;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seafood_paella_iso;
},
function(){
const shrimp_ajillo_iso = (() => {
  // えびのアヒージョ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281410",
    "#4c2414", "#7a3e22", "#a85c32", "#ce804c",
    "#a87212", "#daa21c", "#f8ce38", "#fff6ba",
    "#921c16", "#d63a22", "#fa764a",
    "#ccb274", "#f8e8b6", "#348a2c",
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

  function drawShrimp(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 26; a++) {
      const u = a / 26;
      const ang = -0.6 + u * Math.PI * 1.45;
      const rr = 5.9 - u * 1.3, w = 3.2 - u * 1.4;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa, py = cy + lx * sa + ly * ca;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= w) put(px + dx, py + dy, dy > 1 ? 10 : dy < -0.6 ? 12 : 11);
        }
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 41, rimY = 43;
    const rx = 29.8, ry = 16.5; // elevated quarter-view earthenware cazuela!
    const botY = 67;

    // 1. Terracotta earthenware cazuela body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.14 * v * v);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 7.5 + 7.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        let c = 4;
        if (y > botArc - 2.2 || v > 0.80 || u > 0.54) c = 2;
        else if (u > 0.22 || v > 0.58) c = 3;
        else if (u < -0.25 && v < 0.6) c = 5;
        put(x, y, c);
      }
    }

    // 2. Thick clay rim collar oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          put(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.3 && nx > 0.3) ? 2 : 4);
        }
      }
    }

    // 3. Glowing golden bubbling olive oil pool
    const orx = rx * 0.85, ory = ry * 0.83;
    for (let y = Math.round(rimY - ory - 1); y <= Math.round(rimY + ory + 1); y++) {
      for (let x = Math.round(cx - orx - 1); x <= Math.round(cx + orx + 1); x++) {
        const nx = (x - cx) / orx, ny = (y - rimY) / ory;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const sh = Math.sin(nx * 7.0 + phase * 2) * Math.cos(ny * 7.0 - phase * 2);
        put(x, y, d > 0.86 ? 6 : sh > 0.34 ? 8 : 7);
      }
    }

    // 4. Three plump bright red peeled shrimp in bubbling golden oil
    drawShrimp(29, 41, -0.4);
    drawShrimp(51, 39, 0.9);
    drawShrimp(40, 48, 2.2);

    // 5. Thin cream sliced garlic & parsley specks
    const garlic = [[40, 35], [24, 47], [56, 48]];
    for (const [gx, gy] of garlic) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 10 + dy * dy / 5 <= 1.0) put(gx + dx, gy + dy, dy > 0 ? 13 : 14);
        }
      }
    }
    const herbs = [[34, 37], [48, 46], [32, 50], [53, 37]];
    for (const [hx, hy] of herbs) { put(hx, hy, 15); put(hx + 1, hy, 15); }

    // 6. Sizzling golden oil bubbles popping lively
    const bubs = [
      [21, 42, 0.0], [36, 43, 1.1], [46, 36, 2.3],
      [59, 43, 3.4], [29, 51, 4.5], [50, 51, 5.4]
    ];
    for (const [bx, by, off] of bubs) {
      const p = Math.sin(phase * 3 + off);
      if (p > 0.12) {
        put(bx, by, 9);
        if (p > 0.62) { put(bx + 1, by, 8); put(bx, by - 1, 8); put(bx - 1, by, 6); }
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
      { bx: 31, by: 26, h: 17, off: 0.4, amp: 2.0 },
      { bx: 50, by: 25, h: 18, off: 2.9, amp: 2.1 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 16 : 17;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 17 : 16;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shrimp_ajillo_iso;
},
function(){
const roast_chicken_iso = (() => {
  // ローストチキン　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281210",
    "#522010", "#883a16", "#ba5c1e", "#e08630", "#f8ba56", "#ffe8a8",
    "#d6cec2", "#fcf8ee",
    "#205c22", "#449832", "#7acc4e",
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
    const shineU = -0.85 + (t / N) * 1.70;
    const cx = 38, cy = 50;
    const ang = -0.32;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // 1. Fresh green herb sprig tucked beneath right-front flank
    const sprig = [[50, 62], [56, 59], [62, 55], [66, 51]];
    for (let i = 0; i < sprig.length - 1; i++) {
      const [x0, y0] = sprig[i], [x1, y1] = sprig[i + 1];
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        put(px, py, 10);
        put(px - 1, py - 2, 12); put(px, py - 1, 11);
        put(px + 1, py + 1, 10); put(px + 2, py, 11);
      }
    }

    // 2. Inverse-mapped plump golden roasted chicken body dome (ZERO rotation pinholes!)
    for (let y = 24; y <= 70; y++) {
      for (let x = 7; x <= 72; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const nx = lx / 26.5, ny = ly / 18.0;
        const d = nx * nx + (ny < 0 ? ny * ny * 0.90 : ny * ny * 1.12);
        if (d > 1.0) continue;
        let c = 4;
        if (ny > 0.56 || d > 0.87 || nx > 0.58) c = 2;
        else if (ny > 0.22 || nx > 0.30) c = 3;
        else if (ny < -0.15 && nx < 0.22) c = 5;
        if (nx > -0.52 && nx < 0.05 && ny > -0.68 && ny < -0.22) c = 6;
        if (ny < 0.14 && Math.abs((nx * 0.8 + ny * 0.45) - shineU) < 0.18 && d < 0.82) c = 7;
        put(x, y, c);
      }
    }

    // 3. Tucked roasted wing on left-front flank (inverse-mapped)
    for (let y = 40; y <= 66; y++) {
      for (let x = 9; x <= 38; x++) {
        const dx = x - (cx - 12), dy = y - (cy + 9);
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const nx = lx / 10.6, ny = ly / 6.2;
        if (nx * nx + ny * ny <= 1.0) put(x, y, ny > 0.45 ? 2 : ny < -0.2 ? 5 : 4);
      }
    }

    // 4. Back peeking drumstick bone knob
    for (let s = 0; s <= 18; s++) {
      const k = s * 0.5;
      const bx = 55 + k, by = 37 - k * 0.32;
      put(bx, by, 9); put(bx, by + 1.2, 8);
      if (k >= 7.5) { put(bx, by - 1, 9); put(bx + 1, by - 1, 9); put(bx + 1, by + 2, 8); }
    }

    // 5. Prominent plump front roasted drumstick thigh (inverse-mapped!)
    for (let y = 36; y <= 68; y++) {
      for (let x = 32; x <= 68; x++) {
        const dx = x - (cx + 10), dy = y - (cy + 2);
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const nx = lx / 11.8, ny = ly / 8.2;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 4;
        if (ny > 0.52 || nx > 0.55) c = 2;
        else if (ny > 0.18) c = 3;
        else if (ny < -0.2 && nx < 0.25) c = 5;
        if (Math.hypot(nx + 0.22 - shineU * 0.25, ny + 0.35) < 0.32) c = 6;
        if (Math.hypot(nx + 0.22 - shineU * 0.25, ny + 0.35) < 0.16) c = 7;
        put(x, y, c);
      }
    }
    // Crisp exposed front drumstick bone shaft & double-knob knuckle
    for (let s = 0; s <= 24; s++) {
      const k = s * 0.5;
      const bx = 58 + k, by = 46 - k * 0.32;
      put(bx, by, 9); put(bx, by + 1, 8);
      if (k >= 10) {
        put(bx, by - 1, 9); put(bx + 1, by - 1, 9);
        put(bx + 1, by + 2, 8); put(bx, by + 2, 8);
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
      { bx: 30, by: 28, h: 19, off: 0.2, amp: 2.2 },
      { bx: 47, by: 25, h: 18, off: 3.1, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 13 : 14;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 14 : 13;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roast_chicken_iso;
},
function(){
const tbone_steak_iso = (() => {
  // Tボーンステーキ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241012",
    "#341410", "#5e241a", "#8a3624", "#b24c30", "#d67248",
    "#aea498", "#e4ded0", "#fffcf4",
    "#cea22a", "#f4d656", "#fff4a4", "#ffffe4",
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

  function inSteak(u, v) {
    const topFlat = v < -0.15 ? 0.92 : 1.0 - 0.14 * Math.pow(v + 0.15, 2);
    const waist = 1.0 - 0.16 * Math.exp(-Math.pow((v - 0.1) / 0.35, 2)) * (u > 0 ? 0.6 : 1.0);
    return (u / (topFlat * waist)) ** 2 + (v / 0.88) ** 2 <= 1.0;
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.cos(phase);
    const cx = 41, cy = 44;
    const rx = 28.0, ry = 19.2;
    const thick = 12;
    const ang = -0.32;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function toUV(x, y, cyOff) {
      const dx = x - cx, dy = y - (cy + cyOff);
      return [(dx * ca + dy * sa) / rx, (-dx * sa + dy * ca) / ry];
    }

    // 1. Thick juicy seared meat side wall
    for (let y = 26; y <= 72; y++) {
      for (let x = 9; x <= 73; x++) {
        const [u, v] = toUV(x, y, thick);
        if (!inSteak(u, v)) continue;
        for (let k = 0; k <= thick; k++) {
          put(x, y - k, (k <= 2 || u > 0.5) ? 2 : k < 7 ? 3 : 4);
        }
      }
    }

    // 2. Seared top surface with crisp bold steakhouse diagonal grill marks!
    for (let y = 22; y <= 62; y++) {
      for (let x = 9; x <= 73; x++) {
        const [u, v] = toUV(x, y, 0);
        if (!inSteak(u, v)) continue;
        const g1 = Math.abs(Math.sin(u * 6.8 + v * 5.2));
        const g2 = Math.abs(Math.sin(u * 6.8 - v * 5.2));
        let c = 4;
        if (v > 0.55 || u > 0.65) c = 3;
        else if (v < -0.2 && u < 0.35) c = 5;
        if (g1 < 0.14 || g2 < 0.14) c = 2;
        else if (Math.abs(u + 0.25) < 0.22 && v < -0.15) c = 6;
        put(x, y, c);
      }
    }

    // 3. Crisp bright white T-shaped bone dividing strip & tenderloin
    for (let y = 23; y <= 61; y++) {
      for (let x = 10; x <= 72; x++) {
        const [u, v] = toUV(x, y, 0);
        if (!inSteak(u, v)) continue;
        const topBar = v > -0.78 && v < -0.49 && Math.abs(u) < 0.68;
        const stem = v >= -0.58 && v < 0.78 && Math.abs(u + 0.04) < 0.12;
        if (topBar || stem) {
          put(x, y, (v > 0.65 || (u > 0.04 && stem)) ? 7 : (v > -0.55 && topBar) ? 8 : 9);
        }
      }
    }

    // 4. Melting golden butter pat perched on left seared steak side
    const bx = 27, by = 43 + melt * 1.4;
    const bh = Math.round(4.5 - melt * 1.2);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.4 > 6.5) continue;
        for (let h = 1; h <= bh; h++) put(bx + dx, by + dy + h, dx > 1 ? 10 : 11);
        put(bx + dx, by + dy, (dx < 0 && dy < 0) ? 13 : 12);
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
      { bx: 29, by: 26, h: 19, off: 0.0, amp: 2.1 },
      { bx: 50, by: 25, h: 18, off: 2.9, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 14 : 15;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 15 : 14;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tbone_steak_iso;
},
function(){
const cheese_fondue_iso = (() => {
  // チーズフォンデュ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241016",
    "#581016", "#90181c", "#c62826", "#ea5246", "#ffc6be",
    "#c08612", "#e8b21e", "#fcd63a", "#fff292",
    "#66728a", "#bac6da", "#f4f8ff",
    "#8a4e1e", "#d69e4e", "#f6d082"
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
    const lift = 0.5 + 0.5 * Math.cos(phase);
    const cx = 39, rimY = 47;
    const rx = 25.8, ry = 13.4;
    const botY = 72;

    // 1. Red ceramic handle angling back-left on 2:1 axis
    for (let s = 0; s <= 28; s++) {
      const k = s * 0.5;
      const hx = 17 - k, hy = 52 - k * 0.42;
      put(hx, hy - 2.2, 5); put(hx, hy - 1.2, 4); put(hx, hy, 4); put(hx, hy + 1.2, 3); put(hx, hy + 2.2, 2);
    }

    // 2. Round glossy red enamel fondue pot body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(13.0, rx * (0.48 + 0.52 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 5.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 4;
        if (y > botArc - 2.0 || v > 0.82 || u > 0.55) c = 2;
        else if (u > 0.20 || v > 0.58) c = 3;
        else if (u < -0.25) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.72) c = 6;
        put(x, y, c);
      }
    }

    // 3. Red enamel rim oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          put(x, y, (ny < -0.15 || nx < -0.25) ? 6 : (ny > 0.3 && nx > 0.3) ? 2 : 5);
        }
      }
    }

    // 4. Rippling molten brimming golden-yellow cheese pool!
    const crx = rx * 0.86, cry = ry * 0.83;
    const sheenX = -0.65 + (t / N) * 1.3;
    for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
      for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
        const nx = (x - cx) / crx, ny = (y - rimY) / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 11.0 - phase * 2);
        let c = 9;
        if (d > 0.85) c = 7;
        else if (ny > 0.3 || nx > 0.45 || rip < -0.6) c = 8;
        else if (Math.abs(nx - sheenX) < 0.22 || Math.hypot(nx + 0.3, ny + 0.2) < 0.28) c = 10;
        put(x, y, c);
      }
    }

    // 5. Stretchy golden cheese ribbon pulling cleanly from pool up to toasted bread cube!
    const breadX = cx + 1;
    const breadY = 27 - Math.round(lift * 6.0);
    for (let y = breadY + 5; y <= rimY + 2; y++) {
      const f = (y - (breadY + 5)) / Math.max(1, rimY + 1 - (breadY + 5));
      const pin = 1.0 - lift * 0.38;
      const w = (1.5 + 3.0 * Math.pow(Math.abs(f - 0.5) * 2.0, 2.0)) * pin;
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) <= w) put(breadX + dx, y, dx > 0.6 ? 7 : dx < -0.6 ? 10 : 9);
      }
    }

    // 6. Chunky toasted golden bread cube coated in gooey melted cheese
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) > 6 && Math.abs(dy) > 5) continue;
        let c = (dy > 3 || dx > 5) ? 14 : (dx < -2 && dy < -1) ? 16 : 15;
        if (dy > 0.2 + Math.sin(dx * 0.7) * 1.3) c = dy > 3.5 ? 8 : dx < -1 ? 10 : 9;
        put(breadX + dx, breadY + dy, c);
      }
    }

    // 7. Sleek thicker steel fondue fork & red enamel handle angling smoothly up-right!
    for (let s = 0; s <= 68; s++) {
      const d = s * 0.5;
      const fx = breadX + 4 + d * 0.78;
      const fy = breadY - 2 - d * 0.44;
      if (fx > size - 6 || fy < 6) break;
      if (d > 23) {
        put(fx, fy - 1.5, 5); put(fx, fy - 0.5, 4); put(fx, fy + 0.5, 4); put(fx, fy + 1.5, 2);
      } else {
        put(fx, fy - 0.5, 13); put(fx, fy + 0.5, 12); put(fx + 0.8, fy + 1.3, 11);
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
return cheese_fondue_iso;
},
function(){
const salmon_carpaccio_iso = (() => {
  // サーモンカルパッチョ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281414",
    "#983424", "#ce5638", "#f0764e", "#fe9e72", "#ffe0ce",
    "#226224", "#4ca838", "#8ee062",
    "#e8ba2e", "#fff8c6"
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

  function drawPetal(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const stripe = Math.sin(lx * 7.5 + ly * 1.4);
        let c = 4;
        if (d > 0.84) c = 2;
        else if (stripe > 0.72) c = 6;
        else if (ly > 0.35 || lx > 0.45) c = 3;
        else if (ly < -0.2 && lx < 0.25) c = 5;
        put(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const cx = 40, cy = 41;

    // 1. Overlapping quarter-view rosette of 8 coral-orange salmon slices!
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.25;
      drawPetal(cx + Math.cos(ang) * 17.5, cy + Math.sin(ang) * 14.0, 13.6, 8.8, ang + 0.35);
    }
    // 2. Inner ring forming lush salmon rose center
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.65;
      drawPetal(cx + Math.cos(ang) * 7.6, cy + Math.sin(ang) * 5.8, 9.4, 6.2, ang + 0.4);
    }

    // 3. Fresh green herb sprig garnish
    const herbs = [[cx, cy], [cx - 5, cy - 2], [cx + 5, cy + 2], [cx + 14, cy - 10], [cx - 15, cy + 9]];
    for (const [hx, hy] of herbs) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) / 3 + Math.abs(dy) / 2 <= 1.05) put(hx + dx, hy + dy, dy > 0 ? 7 : dx < 0 ? 9 : 8);
        }
      }
    }

    // 4. Sequentially sparkling golden olive oil droplets
    const drops = [[22, 31], [38, 22], [56, 29], [61, 45], [47, 58], [26, 55], [18, 42], [35, 36]];
    const active = (t / N) * drops.length;
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      let diff = Math.abs(active - i);
      diff = Math.min(diff, drops.length - diff);
      put(dx, dy, 10); put(dx + 1, dy + 1, 10);
      if (diff < 1.25) {
        put(dx, dy, 11);
        if (diff < 0.6) {
          put(dx - 1, dy, 11); put(dx + 1, dy, 11);
          put(dx, dy - 1, 11); put(dx, dy + 1, 11);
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
return salmon_carpaccio_iso;
},
function(){
const fish_and_chips_iso = (() => {
  // フィッシュアンドチップス　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281610",
    "#683410", "#9c5618", "#ce8626", "#f0b644", "#ffe280",
    "#a46c18", "#e2a82e", "#fcd656",
    "#d6ae18", "#fade36", "#fff8a8",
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

  function drawFry(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len * 2); s++) {
      const d = s * 0.5;
      const px = x0 + ux * d, py = y0 + uy * d;
      for (let t = -w; t <= w; t += 0.5) {
        let c = t > w * 0.36 ? 7 : t < -w * 0.34 ? 9 : 8;
        if (d < 0.8 || d > len - 0.8) c = 7;
        put(px + nx * t, py + ny * t, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 14 + (t / N) * 54;

    // 1. Thick-cut golden isometric french fries tucked snugly underneath fillet!
    drawFry(13, 55, 36, 44, 2.9);
    drawFry(18, 61, 43, 49, 3.0);
    drawFry(26, 65, 51, 52, 3.0);
    drawFry(36, 66, 61, 52, 2.9);
    drawFry(20, 48, 42, 38, 2.7);

    // 2. Plump crispy golden beer-battered fish fillet (smoother natural crunch!)
    const fcx = 40, fcy = 40;
    const ca = Math.cos(-0.36), sa = Math.sin(-0.36);
    for (let y = 16; y <= 63; y++) {
      for (let x = 7; x <= 74; x++) {
        const dx = x - fcx, dy = y - fcy;
        const u = (dx * ca + dy * sa) / 29.0;
        const v = (-dx * sa + dy * ca) / 13.6;
        const taper = 0.56 + 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 0.14) / 1.15, 2)));
        const bump = 0.055 * Math.sin(u * 5.8 + v * 3.8) + 0.035 * Math.cos(u * 12.0 - v * 6.5);
        if (Math.abs(u) > 1.0 + bump * 0.4 || Math.abs(v) > taper + bump) continue;

        const puff = Math.sin(u * 9.0 + Math.cos(v * 5.5) * 1.4) * Math.cos(v * 6.0 - Math.sin(u * 7.0));
        let c = 4;
        if (v > taper * 0.58 || u > 0.78) c = 2;
        else if (v > taper * 0.22 || puff < -0.58) c = 3;
        else if (puff > 0.30 && v < 0.28) c = 5;
        if (Math.abs(x - shineX) < 3.8 && puff > 0.12 && v < 0.10) c = 6;
        put(x, y, c);
      }
    }

    // 3. Sunny yellow lemon wedge at front-right
    const lx = 63, ly = 59;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.8 || dy < -0.5 * dx - 1.6) continue;
        put(lx + dx, ly + dy, d > 7.0 ? (dy > 2 ? 10 : 11) : (d < 6.0 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.22) ? 12 : 11);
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
      { bx: 28, by: 26, h: 17, off: 0.3, amp: 2.0 },
      { bx: 46, by: 23, h: 17, off: 2.9, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 13 : 14;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.32 ? 14 : 13;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fish_and_chips_iso;
},
function(){
const carbonara_pasta_iso = (() => {
  // カルボナーラ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#201620",
    "#222a44", "#364266", "#586a98", "#8a9cc8",
    "#b0985e", "#dcc680", "#f8e8a8", "#fffade",
    "#742a22", "#ba4c3e", "#f49e8c", "#261e20",
    "#d67c0e", "#f8b216", "#ffde44", "#ffface",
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
    const jiggle = Math.sin(phase * 2) * 0.75;
    const cx = 41, cy = 48;
    const rx = 32.5, ry = 19.0; // elevated quarter-view slate-blue pasta plate!

    // 1. Sleek dark slate-blue shallow pasta plate
    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 6); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.0)) / ry;
        if (nx * nx + ny * ny <= 1.0) put(x, y, (ny > 0.7 || nx > 0.45) ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        put(x, y, d > 0.85 ? ((ny < 0 || nx < -0.25) ? 5 : 4) : d > 0.74 ? 2 : 3);
      }
    }

    // 2. Plump twirled creamy carbonara nest
    for (let y = 26; y <= 61; y++) {
      for (let x = 15; x <= 67; x++) {
        const nx = (x - cx) / 24.5, ny = (y - (cy - 2)) / 15.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const swirl = Math.sin(Math.sqrt(d) * 18.0 + Math.atan2(ny, nx) * 2.0);
        put(x, y, (d > 0.88 || swirl < -0.58) ? 6 : (swirl > 0.48 && ny < 0.25) ? 9 : swirl > -0.05 ? 8 : 7);
      }
    }

    // 3. Crispy diced pink-brown bacon cubes tucked cleanly
    const bacons = [[26, 42], [54, 40], [31, 54], [50, 53], [35, 34], [48, 34]];
    for (const [bx, by] of bacons) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          put(bx + dx, by + dy, (dy === 2 || dx === 2) ? 10 : (dx === -2 && dy === -2) ? 12 : 11);
        }
      }
    }

    // 4. Coarsely cracked dark black pepper specks
    const pep = [
      [22, 48], [29, 38], [34, 49], [49, 47], [58, 46],
      [43, 56], [32, 34], [54, 50], [38, 53], [46, 38]
    ];
    for (const [px, py] of pep) put(px, py, 13);

    // 5. Glossy plump raw egg yolk jiggling in center!
    const yx = cx, yy = cy - 4 + jiggle * 0.7;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const nx = dx / 8.8, ny = dy / (6.6 - jiggle * 0.25);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 15;
        if (d > 0.84 || ny > 0.45) c = 14;
        else if (ny < -0.1 && nx < 0.2) c = 16;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.30) * 1.2) < 0.28) c = 17;
        put(yx + dx, yy + dy, c);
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
      { bx: 31, by: 26, h: 18, off: 0.2, amp: 2.0 },
      { bx: 49, by: 25, h: 18, off: 3.1, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 18 : 19;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 19 : 18;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return carbonara_pasta_iso;
},
function(){
const margherita_pizza_iso = (() => {
  // マルゲリータピザ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281410",
    "#582a12", "#924c1c", "#c67a30", "#eaaa52", "#fcd686",
    "#8a1612", "#ce281c", "#ec482e",
    "#c4c6d0", "#f4f0e4", "#fffff8",
    "#1c5c22", "#429e34", "#7ad452",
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
    const shineX = 41 + Math.sin(phase) * 20;
    const cx = 41, cy = 48;
    const rx = 32.0, ry = 19.6; // high quarter-view wood-fired Neapolitan pizza!

    // 1. Thick crispy bottom rim depth of crust
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 6); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / rx, ny = (y - (cy + 5.0)) / ry;
        if (nx * nx + ny * ny <= 1.0) put(x, y, (ny > 0.72 || nx > 0.5) ? 2 : 3);
      }
    }

    // 2. Puffy blistered golden cornicione outer ring
    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const puff = 0.03 * Math.sin(ang * 10.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + puff || d <= 0.78) continue;
        const blister = Math.sin(ang * 7.0 + d * 18.0);
        let c = 4;
        if (ny > 0.35 || nx > 0.52) c = blister > 0.55 ? 2 : 3;
        else if (blister > 0.68) c = 2;
        else if (ny < -0.15 && nx < 0.25) c = d < 0.90 ? 6 : 5;
        else c = 5;
        put(x, y, c);
      }
    }

    // 3. Vibrant crushed red tomato sauce base
    const srx = rx * 0.80, sry = ry * 0.79;
    for (let y = Math.round(cy - sry - 1); y <= Math.round(cy + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - cy) / sry;
        const dd = nx * nx + ny * ny;
        if (dd > 1.0) continue;
        put(x, y, dd > 0.86 ? 7 : Math.sin(nx * 6.0 + ny * 5.0) > 0.35 ? 9 : 8);
      }
    }

    // 4. Melted round pure-white mozzarella puddles
    const mozz = [
      [cx - 12, cy - 5, 6.8, 4.6], [cx + 11, cy - 6, 6.6, 4.4],
      [cx - 13, cy + 6, 6.4, 4.2], [cx + 11, cy + 6, 6.6, 4.3],
      [cx, cy, 7.2, 4.8]
    ];
    for (const [mx, my, mrx, mry] of mozz) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const lx = dx / mrx, ly = dy / mry;
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;
          let c = 11;
          if (d > 0.82 && ly > 0) c = 10;
          else if (Math.abs(mx + dx - shineX) < 3.4 && ly < 0.2) c = 12;
          else if (ly < -0.25 && lx < 0.25) c = 12;
          put(mx + dx, my + dy, c);
        }
      }
    }

    // 5. Fresh emerald green basil leaves
    const basil = [
      [cx - 2, cy - 1, -0.3], [cx + 2, cy + 2, 0.5],
      [cx - 10, cy + 1, 0.2], [cx + 11, cy, -0.4], [cx, cy - 9, 0.1]
    ];
    for (const [bx, by, rot] of basil) {
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const lx = (dx * ca + dy * sa) / 4.2;
          const ly = (-dx * sa + dy * ca) / 2.5;
          if (lx * lx + ly * ly <= 1.0) put(bx + dx, by + dy, ly > 0.35 ? 13 : lx < -0.15 ? 15 : 14);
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

    const wisps = [
      { bx: 32, by: 28, h: 17, off: 0.2, amp: 2.1 },
      { bx: 49, by: 26, h: 17, off: 2.8, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 16 : 17;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 17 : 16;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return margherita_pizza_iso;
}
]);
