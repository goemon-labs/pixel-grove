window.pixelBatch("2791-iso",[
function(){
const roast_beef_iso = (() => {
  // ローストビーフ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241014",
    "#421c16", "#703020", "#922434", "#c23a48", "#e45c66", "#f8989c",
    "#361812", "#622e1c", "#eac698",
    "#205c22", "#4aa236", "#88da58"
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

  function drawSlice(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const wave = 0.08 * Math.sin(lx * 4.5);
        const d = lx * lx + (ly + wave) ** 2;
        if (d > 1.0) continue;
        let c = 5;
        if (d > 0.78) c = (ly > 0.2 || lx > 0.4) ? 2 : 3;
        else if (ly > 0.35) c = 4;
        else if (ly < -0.18 && lx < 0.3) c = 6;
        if (d < 0.45 && Math.sin(lx * 6.0 - ly * 2.0) > 0.65) c = 7;
        put(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 1.0;
    const sheenX = 18 + (t / N) * 44;

    // Shingled elevated quarter-view fan of seared ruby-pink roast beef slices
    drawSlice(24, 50, 15.8, 10.6, -0.35);
    drawSlice(56, 50, 15.8, 10.6, 0.35);
    drawSlice(40, 32, 17.2, 11.4, -0.05);
    drawSlice(29, 41, 16.0, 10.4, -0.22);
    drawSlice(51, 41, 16.0, 10.4, 0.20);
    drawSlice(40, 48, 17.5, 10.8, 0.06);

    // Glossy rich brown gravy sauce ribbon flowing across meat
    for (let x = 22; x <= 58; x++) {
      const sy = 41 + Math.sin((x - 22) * 0.20) * 5.8;
      const g = Math.abs(x - sheenX) < 3.6;
      put(x, sy - 1, g ? 10 : 9);
      put(x, sy, 9); put(x, sy + 1, 8); put(x, sy + 2, 8);
    }

    // Fresh green herb sprig swaying softly at top
    const hx = 40 + sway * 0.6, hy = 24;
    for (let s = 0; s <= 14; s++) {
      const px = hx + s * 0.58 - 4;
      const py = hy + Math.sin(s * 0.5) * 1.5 - s * 0.16;
      put(px, py, 11);
      if (s % 3 === 0) {
        put(px - 1, py - 2, 13); put(px, py - 1, 12);
        put(px + 1, py + 1, 12); put(px + 2, py + 2, 11);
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
return roast_beef_iso;
},
function(){
const clam_chowder_iso = (() => {
  // クラムチャウダー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241a24",
    "#7a86a6", "#a8b2ce", "#d4daec", "#f6f8fe", "#ffffff",
    "#bab098", "#e4dabe", "#faf4de", "#fffdf4",
    "#e46c24", "#c2a27e", "#e2ba6a", "#b08442", "#349030",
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
    const cx = 41, rimY = 41;
    const rx = 30.8, ry = 15.8; // elevated quarter-view ceramic bowl
    const botY = 70;

    // 1. Foot ring & white ceramic soup bowl body
    for (let y = 63; y <= botY; y++) {
      const hw = 14.2 - (y - 63) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.6 + 3.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, y >= botArc - 1.2 ? 2 : u < -0.35 ? 4 : u > 0.35 ? 2 : 3);
      }
    }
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
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.79) {
          put(x, y, (ny > 0.2 && nx > 0.3) ? 3 : (nx < -0.2 || ny < -0.2) ? 6 : 5);
        }
      }
    }

    // 2. Velvety milky-white rippling chowder surface
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const wave = Math.sin(Math.sqrt(d) * 12.0 - phase * 2);
        put(x, y, d > 0.86 ? 7 : (wave > 0.44 && d < 0.78) ? 10 : wave < -0.35 ? 8 : 9);
      }
    }

    // 3. Diced carrots, tender clams, golden crushed oyster crackers & parsley!
    const bob = Math.round(Math.sin(phase) * 0.5);
    const carrots = [[26, 40], [53, 45], [41, 49]];
    for (const [kx, ky] of carrots) {
      for (let dy = -1; dy <= 2; dy++) for (let dx = -2; dx <= 1; dx++) put(kx + dx, ky + dy + bob, 11);
    }
    const clams = [[36, 37], [49, 36], [31, 47]];
    for (const [mx, my] of clams) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) put(mx + dx, my + dy - bob, dy > 0 ? 12 : 8);
    }
    const crackers = [[42, 40], [31, 43], [56, 41]];
    for (const [qx, qy] of crackers) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 1) continue;
          put(qx + dx, qy + dy, dy === 1 ? 14 : 13);
        }
      }
    }
    const herbs = [[40, 34], [33, 39], [47, 43], [53, 38], [36, 50], [25, 45]];
    for (const [hx, hy] of herbs) { put(hx, hy, 15); put(hx + 1, hy, 15); }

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
      { bx: 41, by: 23, h: 19, off: 2.3, amp: 2.2 },
      { bx: 54, by: 27, h: 16, off: 4.4, amp: 1.9 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 16 : 17;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 17 : 16;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clam_chowder_iso;
},
function(){
const onion_gratin_soup_iso = (() => {
  // オニオングラタンスープ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241210",
    "#442216", "#6c3822", "#985230", "#c27648",
    "#763410", "#b05618",
    "#7a340e", "#c26c16", "#eeae30", "#feda5c", "#fff8bc",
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
    const puff = Math.sin(phase) * 1.0;
    const cx = 41, rimY = 41;
    const rx = 28.0, ry = 15.0;
    const botY = 70;

    // 1. Sturdy ear handles offset slightly along 2:1 diagonal
    for (const side of [-1, 1]) {
      const yOff = side === -1 ? -2.0 : 2.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = 0; dx <= 6; dx++) {
          if (Math.abs(dy) === 3 && dx === 6) continue;
          put(cx + side * (26.5 + dx), 49 + yOff + dy, dy > 1 ? 2 : dy < -1 ? 5 : 4);
        }
      }
    }

    // 2. Rustic glazed brown earthenware crock body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(13.5, rx * (0.46 + 0.54 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 5.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, (y > botArc - 1.8 || v > 0.80 || u > 0.55) ? 2 : (u > 0.20 || v > 0.60) ? 3 : (u < -0.25 && v < 0.7) ? 5 : 4);
      }
    }

    // 3. Rim & peeking caramelized amber onion broth
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.82) put(x, y, ny > 0.2 ? 3 : 5);
        else if (d <= 0.82) put(x, y, d > 0.72 ? 6 : 7);
      }
    }

    // 4. Bubbly broiled Gruyere cheese cap with natural asymmetric crust browning (no face!)
    const crx = rx * 0.96, cry = ry * 0.94 + puff * 0.5;
    for (let y = Math.round(rimY - cry - 3); y <= Math.round(rimY + cry + 8); y++) {
      for (let x = Math.round(cx - crx - 2); x <= Math.round(cx + crx + 2); x++) {
        const nx = (x - cx) / crx, ny = (y - (rimY - 1.2 - puff * 0.4)) / cry;
        const d = nx * nx + ny * ny;
        const dripWave = 0.28 * Math.sin(nx * 5.2 + 0.6) + 0.16 * Math.cos(nx * 8.0);
        const inDrip = ny > 0.4 && Math.abs(nx) < 0.88 && ny < 1.15 + dripWave;
        if (d > 1.0 && !inDrip) continue;
        let c = 10;
        if (inDrip && ny > 0.96 + dripWave) c = 8;
        else if (d > 0.84) c = ny > 0.2 ? 8 : 9;
        else if (ny < -0.15 && nx < 0.25) c = 11;
        // Organic edge-hugging toasted blisters (top-right + lower-left edge)
        const p1 = 1 - ((nx - 0.48) / 0.48) ** 2 - ((ny + 0.20) / 0.42) ** 2;
        const p2 = 1 - ((nx + 0.62) / 0.34) ** 2 - ((ny - 0.38) / 0.30) ** 2;
        const p3 = 1 - ((nx - 0.05) / 0.28) ** 2 - ((ny + 0.68) / 0.26) ** 2;
        const bf = Math.max(p1, p2, p3) + Math.sin(nx * 5.5 + ny * 4.2) * 0.16;
        if (bf > 0.56) c = 8;
        else if (bf > 0.26) c = 9;
        if (Math.hypot((nx + 0.18) * 0.9, (ny + 0.16) * 1.1) < 0.26 && bf < 0.24) c = 12;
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

    const wisps = [
      { bx: 32, by: 25, h: 17, off: 0.3, amp: 2.0 },
      { bx: 50, by: 24, h: 17, off: 3.1, amp: 1.9 }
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
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 14 : 13;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return onion_gratin_soup_iso;
},
function(){
const caprese_salad_iso = (() => {
  // カプレーゼ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241618",
    "#7a1014", "#ba1c1c", "#ea3026", "#ff7260", "#f8c65c",
    "#9aa6c2", "#c6d0e4", "#f0f2f8", "#ffffff",
    "#1c5c22", "#44a236", "#82da58",
    "#f6d652", "#fffee0"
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

  function drawTomato(cx, cy, rx, ry, sheenPos) {
    for (let k = 5; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          if (k > 0) put(cx + dx, cy + dy + k, (k >= 3 || ny > 0.3) ? 2 : 3);
          else {
            let c = 4;
            if (d > 0.84) c = 2;
            else if (d < 0.72 && Math.abs(nx * 0.8) < 0.5 && Math.abs(ny) < 0.5) c = 3;
            else if (ny < -0.25 && nx < 0.25) c = 5;
            if (d > 0.25 && d < 0.58 && (dx % 4 === 0 && dy % 3 === 0)) c = 6;
            if (d < 0.80 && Math.abs((cx + dx) - sheenPos) < 2.2 && ny < 0.1) c = 5;
            put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawMozz(cx, cy, rx, ry, sheenPos) {
    for (let k = 5; k >= 0; k--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          if (k > 0) put(cx + dx, cy + dy + k, (k >= 3 || nx > 0.4) ? 7 : 8);
          else {
            let c = (d > 0.85 && ny > 0) ? 7 : (ny > 0.38 || nx > 0.45) ? 8 : (ny < -0.22 && nx < 0.2) ? 10 : 9;
            if (d < 0.78 && Math.abs((cx + dx) - sheenPos) < 2.2 && ny < 0.2) c = 10;
            put(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawBasil(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const lx = (dx * ca + dy * sa) / 8.0;
        const ly = (-dx * sa + dy * ca) / 4.8;
        if (lx * lx + ly * ly <= 1.0) put(cx + dx, cy + dy, ly > 0.4 ? 11 : (Math.abs(ly) < 0.16 && lx < 0.4) ? 13 : lx < -0.1 ? 13 : 12);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 5.0;
    const sheenPos = 10 + (t / N) * 62;

    drawTomato(21, 31, 13.6, 10.2, sheenPos);
    drawMozz(30, 36, 13.4, 9.8, sheenPos);
    drawBasil(26, 25, -0.5);

    drawTomato(39, 41, 13.8, 10.2, sheenPos);
    drawBasil(47, 30, 0.3);
    drawMozz(49, 46, 13.4, 9.8, sheenPos);

    drawTomato(58, 51, 13.4, 9.8, sheenPos);
    drawBasil(60, 41, -0.2);

    const glints = [[18, 29], [31, 34], [39, 40], [49, 45], [58, 50]];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      let d = Math.abs(sweep - i);
      d = Math.min(d, 5.0 - d);
      put(gx, gy, 14); put(gx + 1, gy + 1, 14);
      if (d < 1.1) {
        put(gx, gy, 15);
        if (d < 0.52) {
          put(gx - 1, gy, 15); put(gx + 1, gy, 15);
          put(gx, gy - 1, 15); put(gx, gy + 1, 15);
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
return caprese_salad_iso;
},
function(){
const quiche_slice_iso = (() => {
  // キッシュ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281612",
    "#683414", "#9a561e", "#ce8634", "#eeb658", "#fcde92",
    "#ca9e34", "#eeca5c", "#fee888", "#fff8c6",
    "#205822", "#449434", "#c25260", "#ee8892",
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
    const bounce = Math.sin(phase * 2) * 0.8;

    // 2:1 isometric pie wedge pointing front-left cleanly!
    const P = [11, 47 + bounce * 0.5];
    const B = [59, 26 + bounce * 0.3];
    const F = [66, 48 + bounce * 0.5];
    const sideH = 19;

    // 1. Thick curved back golden fluted pastry crust wall (B -> F)
    for (let s = 0; s <= 44; s++) {
      const u = s / 44;
      const x = B[0] + (F[0] - B[0]) * u;
      const yTop = B[1] + (F[1] - B[1]) * u - Math.sin(u * Math.PI) * 3.0;
      const scallop = Math.sin(u * Math.PI * 7.0);
      for (let d = 0; d <= sideH; d++) {
        let c = 4;
        if (d > sideH - 3) c = 2;
        else if (scallop < -0.4) c = 3;
        else if (d < 3 && scallop > 0.3) c = 6;
        else if (d < 5) c = 5;
        put(x + 2, yTop + d - 2, c);
      }
    }

    // 2. Exposed front triangular custard cross-section wall (P -> F)
    for (let s = 0; s <= 56; s++) {
      const u = s / 56;
      const x = P[0] + (F[0] - P[0]) * u;
      const yTop = P[1] + (F[1] - P[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const y = yTop + d;
        if (v > 0.78 || u > 0.90) { put(x, y, v > 0.90 ? 2 : u > 0.92 ? 3 : 4); continue; }
        let c = v < 0.14 ? 9 : v > 0.62 ? 7 : 8;
        const sp1 = Math.hypot((u - 0.34) * 3.0, (v - 0.44) * 2.5);
        const sp2 = Math.hypot((u - 0.70) * 3.2, (v - 0.36) * 2.8);
        const bk1 = Math.hypot((u - 0.52) * 3.5, (v - 0.55) * 3.0);
        const bk2 = Math.hypot((u - 0.22) * 3.8, (v - 0.58) * 3.2);
        if (sp1 < 0.38 || sp2 < 0.36) c = v < 0.42 ? 12 : 11;
        else if (bk1 < 0.30 || bk2 < 0.28) c = v < 0.52 ? 14 : 13;
        put(x, y, c);
      }
    }

    // 3. Smooth pale-yellow custard triangle top face
    for (let y = 22; y <= 52; y++) {
      for (let x = 10; x <= 68; x++) {
        const d1 = (x - B[0]) * (P[1] - B[1]) - (P[0] - B[0]) * (y - B[1]);
        const d2 = (x - F[0]) * (B[1] - F[1]) - (B[0] - F[0]) * (y - F[1]);
        const d3 = (x - P[0]) * (F[1] - P[1]) - (F[0] - P[0]) * (y - P[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const uBack = ((x - B[0]) * (F[0] - B[0]) + (y - B[1]) * (F[1] - B[1])) / ((F[0] - B[0]) ** 2 + (F[1] - B[1]) ** 2);
        const dBack = Math.abs(d2) / Math.hypot(F[0] - B[0], F[1] - B[1]);
        if (dBack < 5.4 && uBack >= -0.1 && uBack <= 1.1) { put(x, y, dBack < 2.5 ? 6 : 5); continue; }
        let c = 9;
        if (Math.hypot(x - 41, y - 39) < 4.5 && Math.cos(phase) > -0.1) c = 10;
        else if (dBack < 9.5) c = 8;
        if (Math.hypot(x - 39, y - 38) < 3.8 || Math.hypot(x - 51, y - 44) < 3.4) c = y < 39 ? 12 : 11;
        else if (Math.hypot(x - 29, y - 43) < 2.9 || Math.hypot(x - 49, y - 35) < 3.2) c = y < 40 ? 14 : 13;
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

    const wisps = [
      { bx: 39, by: 25, h: 16, off: 0.4, amp: 1.9 },
      { bx: 53, by: 23, h: 15, off: 3.1, amp: 1.7 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 15 : 16;
        if (u < 0.56 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.32 ? 16 : 15;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quiche_slice_iso;
},
function(){
const nachos_platter_iso = (() => {
  // ナチョス　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281610",
    "#9c6218", "#d0982a", "#f4c444", "#ffe47c",
    "#ac4810", "#e27216", "#faa42a", "#ffe486",
    "#a81816", "#ea342a", "#206024", "#52b238"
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

  function drawChip(cx, cy, sz, rot, darker) {
    const p0 = [cx + Math.cos(rot) * sz, cy + Math.sin(rot) * sz * 0.85];
    const p1 = [cx + Math.cos(rot + 2.2) * sz, cy + Math.sin(rot + 2.2) * sz * 0.85];
    const p2 = [cx + Math.cos(rot + 4.15) * sz, cy + Math.sin(rot + 4.15) * sz * 0.85];
    for (let y = Math.floor(Math.min(p0[1], p1[1], p2[1])); y <= Math.ceil(Math.max(p0[1], p1[1], p2[1])); y++) {
      for (let x = Math.floor(Math.min(p0[0], p1[0], p2[0])); x <= Math.ceil(Math.max(p0[0], p1[0], p2[0])); x++) {
        const d1 = (x - p1[0]) * (p0[1] - p1[1]) - (p0[0] - p1[0]) * (y - p1[1]);
        const d2 = (x - p2[0]) * (p1[1] - p2[1]) - (p1[0] - p2[0]) * (y - p2[1]);
        const d3 = (x - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (y - p0[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const nearEdge = Math.abs(d1) < 23 || Math.abs(d2) < 23 || Math.abs(d3) < 23;
        let c = nearEdge ? 2 : darker ? 3 : 4;
        if (!nearEdge && y < cy - 1 && x < cx + 2) c = 5;
        put(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const drip = 0.5 + 0.5 * Math.cos(phase);
    const sheenX = 20 + (t / N) * 40;

    // Comfortable ~82% occupancy heaped isometric tortilla chips!
    drawChip(20, 52, 13.4, -2.7, true);
    drawChip(60, 51, 13.4, -0.4, true);
    drawChip(32, 55, 14.0, -1.9, true);
    drawChip(48, 54, 13.8, -1.2, true);
    drawChip(24, 41, 13.4, -2.3, false);
    drawChip(54, 41, 13.8, -0.8, false);
    drawChip(34, 33, 13.2, -1.8, false);
    drawChip(46, 35, 13.0, -1.1, false);
    drawChip(40, 46, 13.6, -1.5, false);

    // Rich glossy molten orange cheddar blanket
    for (let y = 28; y <= 51; y++) {
      for (let x = 21; x <= 59; x++) {
        const nx = (x - 40) / 18.2, ny = (y - 39) / 10.8;
        const skirt = 0.28 * Math.sin(nx * 5.6 + 0.7) + 0.14 * Math.cos(nx * 9.0);
        if (Math.abs(nx) > 1.0 || ny > 0.72 + skirt || ny < -0.78) continue;
        if (nx * nx + ny * ny * 1.15 > 1.12 + skirt * 0.5) continue;
        let c = 7;
        if (ny > 0.62 + skirt * 0.8 || nx > 0.65) c = 6;
        else if (ny < -0.15 && nx < 0.3) c = 8;
        if (Math.abs(x - sheenX) < 3.0 && ny < 0.25) c = 9;
        put(x, y, c);
      }
    }

    // Smooth glossy orange cheese drips gliding down front chips
    const drips = [
      { x: 39, y0: 45, len: 5.5 + drip * 6.5 },
      { x: 29, y0: 46, len: 4.5 + (1 - drip) * 4.5 }
    ];
    for (const dr of drips) {
      const lenI = Math.round(dr.len);
      for (let k = 0; k <= lenI; k++) {
        const isTip = k >= lenI - 2;
        const w = isTip ? 1.8 : 1.1;
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) <= w) put(dr.x + ox, dr.y0 + k, ox > 0 ? 6 : (ox === -1 && isTip) ? 9 : ox === 0 ? 8 : 7);
        }
      }
    }

    // Crisp diced red tomatoes & clean bold green jalapeño rings
    const toms = [[30, 38], [48, 38], [38, 33], [45, 44]];
    for (const [tx, ty] of toms) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) put(tx + dx, ty + dy, dy > 0 ? 10 : 11);
    }
    const jals = [[41, 39], [29, 42], [51, 43]];
    for (const [jx, jy] of jals) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 0.9 && d <= 2.3) put(jx + dx, jy + dy, dy > 0 ? 12 : 13);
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
return nachos_platter_iso;
},
function(){
const borscht_soup_iso = (() => {
  // ボルシチ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#22121e",
    "#7a86a6", "#a8b2ce", "#d4daec", "#f6f8fe", "#ffffff",
    "#4c0c22", "#861234", "#ba1c48", "#e03a62",
    "#babace", "#eeeef8", "#ffffff",
    "#206024", "#4eb23e", "#8ee062",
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
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const cx = 41, rimY = 41;
    const rx = 30.8, ry = 15.8; // high quarter-view ceramic bowl!
    const botY = 70;

    // 1. Foot ring & white ceramic bowl exterior
    for (let y = 63; y <= botY; y++) {
      const hw = 14.2 - (y - 63) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.6 + 3.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, y >= botArc - 1.2 ? 2 : u < -0.35 ? 4 : u > 0.35 ? 2 : 3);
      }
    }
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
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.79) {
          put(x, y, (ny > 0.2 && nx > 0.3) ? 3 : (nx < -0.2 || ny < -0.2) ? 6 : 5);
        }
      }
    }

    // 2. Vivid deep ruby-magenta beetroot soup
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2);
        put(x, y, d > 0.86 ? 7 : (rip > 0.45 && d < 0.78) ? 10 : rip < -0.4 ? 8 : 9);
      }
    }

    // 3. Expanding pure-white sour cream dollop in center
    const crx = 10.2 + pulse * 2.0, cry = 6.0 + pulse * 1.1;
    for (let dy = -Math.ceil(cry) - 1; dy <= Math.ceil(cry) + 1; dy++) {
      for (let dx = -Math.ceil(crx) - 1; dx <= Math.ceil(crx) + 1; dx++) {
        const nx = dx / crx, ny = dy / cry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) put(cx + dx, rimY + dy, d > 0.82 ? 11 : (ny < -0.1 && nx < 0.25) ? 13 : 12);
      }
    }

    // 4. Fresh bright green dill/herb sprig perched on sour cream
    const hx = cx, hy = rimY - 1;
    put(hx - 2, hy, 14); put(hx - 1, hy - 1, 15); put(hx, hy, 15);
    put(hx + 1, hy - 1, 16); put(hx + 2, hy, 15); put(hx, hy - 2, 16);
    put(hx + 3, hy - 1, 14); put(hx - 3, hy + 1, 15);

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
      { bx: 30, by: 26, h: 17, off: 0.2, amp: 2.0 },
      { bx: 51, by: 27, h: 17, off: 2.9, amp: 1.9 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 17 : 18;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 18 : 17;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return borscht_soup_iso;
},
function(){
const prosciutto_plate_iso = (() => {
  // 生ハム盛り合わせ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#2c1218",
    "#862636", "#b84252", "#e06c78", "#f69ea6", "#fce8e0", "#fffcfa"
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

  function drawRibbon(pts, width, sheenX) {
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, mu = 1 - u;
      const cx = mu*mu*mu*pts[0] + 3*mu*mu*u*pts[2] + 3*mu*u*u*pts[4] + u*u*u*pts[6];
      const cy = mu*mu*mu*pts[1] + 3*mu*mu*u*pts[3] + 3*mu*u*u*pts[5] + u*u*u*pts[7];
      // Organically tapered curling ends (no boxy flat comb edge!)
      const w = width * Math.sin(Math.pow(u, 0.85) * Math.PI * 0.92 + 0.12);
      const rW = Math.ceil(w);
      for (let dy = -rW; dy <= rW; dy++) {
        const ny = dy / Math.max(1, w);
        let c = 4;
        if (ny > 0.62) c = 2;
        else if (ny > 0.24) c = 3;
        else if (ny < -0.58) c = 6;
        else if (Math.abs(ny + 0.08 * Math.sin(u * 12.0)) < 0.14) c = 6;
        else if (ny < -0.18) c = 5;
        if (Math.abs(cx - sheenX) < 2.8 && ny < -0.10) c = 7;
        put(cx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sheenX = 12 + (t / N) * 56;

    // Airy organically tapered ruffled prosciutto ribbons fanned asymmetrically!
    drawRibbon([10, 50, 22, 32, 38, 54, 53, 39], 8.2, sheenX);
    drawRibbon([29, 31, 42, 16, 59, 34, 69, 49], 8.0, sheenX);
    drawRibbon([14, 57, 29, 42, 47, 60, 64, 53], 8.2, sheenX);
    drawRibbon([18, 37, 32, 21, 51, 24, 60, 38], 7.4, sheenX);
    drawRibbon([23, 47, 36, 33, 50, 50, 62, 40], 7.4, sheenX);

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
return prosciutto_plate_iso;
},
function(){
const mussels_pot_iso = (() => {
  // ムール貝のワイン蒸し　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#14141e",
    "#20202a", "#363846", "#565a6c", "#82889e",
    "#ba8e2a", "#eec44a", "#fff2a8",
    "#181c2e", "#303856", "#627298",
    "#c24e16", "#f48026", "#ffc46a",
    "#226224", "#52b63e",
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

  function drawOpenMussel(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const lx = (dx * ca + dy * sa) / 7.5, ly = (-dx * sa + dy * ca) / 4.6;
        if (lx * lx + ly * ly <= 1.0) put(cx + dx, cy + dy - 3, (lx * lx + ly * ly > 0.72 && ly < 0) ? 11 : ly > 0.2 ? 9 : 10);
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const lx = (dx * ca + dy * sa) / 7.2, ly = (-dx * sa + dy * ca) / 4.4;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        put(cx + dx, cy + dy + 1, d < 0.56 ? (ly > 0.2 ? 12 : (lx < -0.1 && ly < -0.1) ? 14 : 13) : ly < -0.3 ? 11 : 9);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 41, cy = 48;
    const rx = 28.5, ry = 17.5; // elevated quarter-view iron pot!

    // 1. Side handles slightly offset on 2:1 diagonal
    for (const side of [-1, 1]) {
      const yOff = side === -1 ? -2.2 : 2.5;
      for (let a = -65; a <= 65; a += 4) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (27.5 + Math.cos(ang) * 5.6);
        const hy = cy + 2 + yOff + Math.sin(ang) * 5.6;
        put(hx, hy, a < 0 ? 5 : 2); put(hx, hy + 1, 3);
      }
    }

    // 2. Matte-black shallow iron pot body & rim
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

    // 3. Shimmering golden white-wine broth pool visible below mussels
    const brx = rx * 0.85, bry = ry * 0.82;
    for (let y = Math.round(cy - bry - 1); y <= Math.round(cy + bry + 1); y++) {
      for (let x = Math.round(cx - brx - 1); x <= Math.round(cx + brx + 1); x++) {
        const nx = (x - cx) / brx, ny = (y - cy) / bry;
        if (nx * nx + ny * ny > 1.0) continue;
        const sh = Math.sin(nx * 6.0 + phase * 2) * Math.cos(ny * 6.0 - phase);
        put(x, y, sh > 0.60 ? 8 : (nx * nx + ny * ny > 0.8) ? 6 : 7);
      }
    }

    // 4. Heaped bounty of opened blue-black mussels showing vivid orange meat
    drawOpenMussel(29, 39, -0.35);
    drawOpenMussel(52, 39, 0.35);
    drawOpenMussel(41, 34, 0.05);
    drawOpenMussel(24, 49, -0.2);
    drawOpenMussel(57, 49, 0.25);
    drawOpenMussel(34, 50, 0.12);
    drawOpenMussel(48, 51, -0.15);

    // 5. Chopped bright green parsley flecks
    const herbs = [[31, 37], [42, 38], [52, 47], [36, 48], [25, 46], [49, 37], [41, 53]];
    for (const [hx, hy] of herbs) { put(hx, hy, 16); put(hx + 1, hy + 1, 15); }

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
      { bx: 27, by: 27, h: 17, off: 0.2, amp: 2.1 },
      { bx: 41, by: 24, h: 18, off: 2.4, amp: 2.2 },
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 17 : 18;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 18 : 17;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mussels_pot_iso;
},
function(){
const katsudon_bowl_iso = (() => {
  // かつ丼　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#1c121c",
    "#181e38", "#2a3660", "#44568e", "#748ec6", "#c09844",
    "#c2c6d4", "#f6f6f2",
    "#5c280e", "#9a4e18", "#d4862e", "#f4b852",
    "#ce9218", "#f4c634", "#ffea6c", "#fffce0",
    "#226024", "#4eb23c", "#90e464",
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
    const shineX = 19 + (t / N) * 44;
    const jiggle = Math.sin(phase * 2) * 0.5;
    const cx = 41, rimY = 41;
    const rx = 31.2, ry = 15.8;
    const botY = 70;

    for (let y = 63; y <= botY; y++) {
      const hw = 15.0 - (y - 63) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.6 + 3.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, (y >= botArc - 1.2 || u > 0.35) ? 2 : u < -0.35 ? 4 : 3);
      }
    }
    const rimArcAt = (x) => {
      const u = (x - cx) / rx;
      return rimY + (ry * 0.88) * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
    };
    for (let y = rimY - 1; y <= 65; y++) {
      const v = (y - (rimY - 1)) / (65 - (rimY - 1));
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(14.0, rx * (0.45 + 0.55 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 60.5 + 5.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const rA = rimArcAt(x);
        if (y < rA) continue;
        let c = 3;
        if (v > 0.85 || u > 0.52) c = 2;
        else if (u < -0.30 && v < 0.72) c = 4;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.68) c = 5;
        if (y < rA + 2.2) c = 6;
        put(x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 1); y <= rimY + 2; y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny < 0.15 && d > 0.81) put(x, y, 6);
      }
    }

    const rLim = (x) => rimY + (ry * 0.84) * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (rx - 1.5), 2) * 0.95));

    // White fluffy rice base peeking cleanly along bowl sides
    for (let y = Math.round(rimY - ry + 2); y <= Math.round(rimY + ry - 1); y++) {
      for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
        if (y >= rLim(x)) continue;
        const nx = (x - cx) / (rx - 2.8), ny = (y - rimY) / (ry - 1.5);
        if (nx * nx + ny * ny <= 0.96) {
          const g = Math.sin(x * 1.5 + y * 0.7);
          put(x, y, (g < -0.35 || ny > 0.35) ? 7 : 8);
        }
      }
    }

    // Generous crispy golden-brown panko tonkatsu strips with clear dark crispy edges!
    const slices = [
      { x0: 17, x1: 27, h: 15 },
      { x0: 29, x1: 39, h: 18 },
      { x0: 41, x1: 51, h: 18 },
      { x0: 53, x1: 63, h: 15 }
    ];
    for (const sl of slices) {
      for (let x = sl.x0; x <= sl.x1; x++) {
        const u = (x - sl.x0) / (sl.x1 - sl.x0);
        const topY = rimY - sl.h + 4 + (u > 0.2 && u < 0.8 ? 0 : 1);
        for (let y = topY; y <= rimY + 9; y++) {
          if (y >= rLim(x)) continue;
          const panko = Math.sin(x * 1.3 + y * 1.1);
          let c = 11;
          if (x === sl.x0 || x === sl.x1 || y === topY) c = 9;
          else if (y > rimY + 3 || panko < -0.50) c = 10;
          else if (panko > 0.38 && y < rimY - 1) c = 12;
          put(x, y, c);
        }
      }
    }

    // Silky runny soft-set yellow egg draping lower/mid katsu strips so crisp tops shine!
    for (let y = rimY - 5; y <= rimY + 13; y++) {
      for (let x = cx - 25; x <= cx + 25; x++) {
        if (y >= rLim(x)) continue;
        const nx = (x - cx) / 23.5, ny = (y - (rimY + 3.0 + jiggle * 0.45)) / 9.8;
        const wave = 0.22 * Math.sin(nx * 5.2 + 0.4) + 0.14 * Math.cos(ny * 4.5);
        if (nx * nx + ny * ny > 0.90 + wave) continue;
        if (ny < -0.45 + Math.sin(nx * 6.0) * 0.22 && Math.abs(nx) < 0.72) continue;
        let c = 14;
        if (ny > 0.52 || wave < -0.18) c = 13;
        else if (Math.sin(nx * 4.5 + ny * 3.5 + phase) > 0.35) c = 15;
        if (Math.abs(x - shineX) < 3.4 && ny < 0.28) c = 16;
        put(x, y, c);
      }
    }

    // Crisp vibrant green mitsuba trefoil sprig on top
    const mx = cx + 1, my = rimY - 1 + Math.round(jiggle * 0.3);
    put(mx, my + 2, 17); put(mx, my + 1, 18); put(mx, my, 18);
    const leaves = [[-4, -2], [4, -2], [0, -5]];
    for (const [lx, ly] of leaves) {
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) put(mx + lx + dx, my + ly + dy, dy > 0 ? 17 : dx < 0 ? 19 : 18);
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
      { bx: 27, by: 26, h: 18, off: 0.0, amp: 2.1 },
      { bx: 41, by: 23, h: 19, off: 2.1, amp: 2.2 },
      { bx: 55, by: 27, h: 17, off: 4.3, amp: 2.0 }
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
return katsudon_bowl_iso;
}
]);
