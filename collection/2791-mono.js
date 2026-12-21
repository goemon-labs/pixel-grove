window.pixelBatch("2791-mono",[
function(){
const roast_beef_mono = (() => {
  // ローストビーフ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sc = 2.40;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 82 + (y - 36) * sc;

  const base = new Uint8Array(S * S);

  function addSlice(scx, scy, srx, sry, rot) {
    const cx = ox(scx), cy = oy(scy);
    const rx = srx * sc, ry = sry * sc;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 5; dy <= Math.ceil(ry) + 5; dy++) {
      for (let dx = -Math.ceil(rx) - 5; dx <= Math.ceil(rx) + 5; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const wave = 0.08 * Math.sin(lx * 4.5);
        const d = lx * lx + (ly + wave) ** 2;
        if (d > 1.0) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 8 || xi >= S - 8 || yi < 8 || yi >= S - 8) continue;
        const idx = yi * S + xi;
        if (d > 0.88) { base[idx] = 2; continue; }
        // Crisp dark seared crust border around tender mid-tone ruby-pink interior!
        let dens = d > 0.72 ? 12.2 : (ly > 0.35 ? 7.8 : (ly < -0.18 && lx < 0.3 ? 3.8 : 5.6));
        if (d < 0.45 && Math.sin(lx * 6.0 - ly * 2.0) > 0.65) dens = 1.0;
        base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      }
    }
  }

  addSlice(22, 44, 14.0, 9.2, -0.35);
  addSlice(50, 44, 14.0, 9.2, 0.35);
  addSlice(36, 29, 15.2, 9.8, -0.05);
  addSlice(26, 36, 14.2, 9.0, -0.22);
  addSlice(46, 36, 14.2, 9.0, 0.20);
  addSlice(36, 42, 15.5, 9.4, 0.06);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 2.2;
    const shineX = ox(16) + (t / N) * 40 * sc;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Glossy dark brown savory gravy ribbon drizzled across meat center
    for (let x = Math.round(ox(20)); x <= Math.round(ox(52)); x++) {
      const sy = Math.round(oy(36 + Math.sin(((x - ox(20)) / sc) * 0.22) * 5.2));
      const isGloss = Math.abs(x - shineX) < 7.5;
      plot(x, sy - 4, BLACK);
      plot(x, sy - 3, isGloss ? WHITE : (bayer[(sy - 3) & 3][x & 3] < 9.5 ? BLACK : WHITE));
      plot(x, sy - 2, isGloss ? WHITE : (bayer[(sy - 2) & 3][x & 3] < 10.6 ? BLACK : WHITE));
      plot(x, sy - 1, bayer[(sy - 1) & 3][x & 3] < 12.2 ? BLACK : WHITE);
      plot(x, sy, BLACK);
      plot(x, sy + 1, BLACK);
    }

    // Fresh green herb sprig gently swaying at top center
    const hx = ox(36) + sway * 0.65, hy = oy(22);
    for (let s = 0; s <= 28; s++) {
      const px = Math.round(hx + s * 0.55 - 7);
      const py = Math.round(hy + Math.sin(s * 0.22) * 3.0 - s * 0.14);
      plot(px, py - 1, BLACK); plot(px, py, BLACK); plot(px, py + 1, BLACK);
      if (s % 7 === 0) {
        for (let dy = -6; dy <= 5; dy++) {
          for (let dx = -3; dx <= 4; dx++) {
            const md = Math.abs(dx) / 4 + Math.abs(dy + 0.5) / 5.5;
            if (md <= 0.68) plot(px + dx, py + dy, dy < 0 ? WHITE : (bayer[(py + dy) & 3][(px + dx) & 3] < 7.5 ? BLACK : WHITE));
            else if (md <= 1.0) plot(px + dx, py + dy, BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roast_beef_mono;
},
function(){
const clam_chowder_mono = (() => {
  // クラムチャウダー　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80;
  const sc = 2.26;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36), rx = 27.5 * sc, ry = 12.2 * sc;
  const botY = Math.round(oy(63));
  const srx = rx * 0.88, sry = ry * 0.85;

  const base = new Uint8Array(S * S);
  const soupMask = new Uint8Array(S * S);

  // Foot ring & round white ceramic bowl
  const footTop = Math.round(oy(57));
  for (let y = footTop; y <= botY; y++) {
    const hw = (12.8 - (y - footTop) / sc * 0.25) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= botY - 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u < -0.35 ? 0.6 : u > 0.35 ? 6.8 : 2.8) ? 2 : 1;
    }
  }
  const bodyBot = Math.round(oy(58));
  for (let y = Math.round(rimY); y <= bodyBot; y++) {
    const v = (y - rimY) / (bodyBot - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(12.2 * sc, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.95 || y >= bodyBot - 2) { base[idx] = 2; continue; }
      let dens = (v > 0.82 || u > 0.56) ? 6.4 : (v > 0.62 || u > 0.24 ? 3.0 : 0.4);
      if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) dens = 0.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.77) {
        if (d > 0.93 || d < 0.80) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (ny > 0.2 && nx > 0.3 ? 2.4 : 0.0) ? 2 : 1;
      }
      const snx = (x - cx) / srx, sny = (y - rimY) / sry;
      if (snx * snx + sny * sny <= 1.0) { soupMask[idx] = 1; base[idx] = 1; }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  const carrots = [[23, 35], [46, 39], [36, 42]];
  const clams = [[32, 33], [43, 32], [28, 41]];
  const crackers = [[37, 35], [27, 38], [49, 36]];
  const herbs = [[35, 31], [29, 34], [41, 37], [46, 33], [32, 43], [22, 39]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 0.9);

    for (let i = 0; i < base.length; i++) {
      if (soupMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        const wave = Math.sin(Math.sqrt(d) * 12.0 - phase * 2);
        const dens = d > 0.87 ? 5.6 : wave > 0.45 && d < 0.78 ? 0.0 : wave < -0.35 ? 2.4 : 0.6;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Diced carrots (darker square bits)
    for (const [kx0, ky0] of carrots) {
      const kx = Math.round(ox(kx0)), ky = Math.round(oy(ky0) + bob);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          plot(kx + dx, ky + dy, (Math.abs(dx) === 3 || Math.abs(dy) === 3) ? BLACK : (bayer[(ky + dy) & 3][(kx + dx) & 3] < 8.6 ? BLACK : WHITE));
        }
      }
    }
    // Tender clam meat chunks
    for (const [mx0, my0] of clams) {
      const mx = Math.round(ox(mx0)), my = Math.round(oy(my0) - bob);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = (dx / 5) ** 2 + (dy / 3) ** 2;
          if (d <= 1.0) plot(mx + dx, my + dy, d > 0.6 ? BLACK : (bayer[(my + dy) & 3][(mx + dx) & 3] < 3.6 ? BLACK : WHITE));
        }
      }
    }
    // Crisp oyster crackers
    for (const [qx0, qy0] of crackers) {
      const qx = Math.round(ox(qx0)), qy = Math.round(oy(qy0));
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) + Math.abs(dy) * 1.4 > 5.8) continue;
          plot(qx + dx, qy + dy, (Math.abs(dx) + Math.abs(dy) * 1.4 > 4.2) ? BLACK : WHITE);
        }
      }
    }
    // Chopped dark parsley flecks
    for (const [hx0, hy0] of herbs) {
      const hx = Math.round(ox(hx0)), hy = Math.round(oy(hy0));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) plot(hx + dx, hy + dy, BLACK);
    }

    const wisps = [
      { bx: cx - 26, by: rimY - ry - 4, h: 38, off: 0.0, amp: 4.5 },
      { bx: cx,      by: rimY - ry - 10, h: 40, off: 2.3, amp: 5.0 },
      { bx: cx + 26, by: rimY - ry - 2, h: 34, off: 4.4, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clam_chowder_mono;
},
function(){
const onion_gratin_soup_mono = (() => {
  // オニオングラタンスープ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80;
  const sc = 2.24;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36), rx = 25.0 * sc, ry = 11.4 * sc;
  const botY = Math.round(oy(62));

  const base = new Uint8Array(S * S);

  // Side lion-head ear lugs
  for (const side of [-1, 1]) {
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = 0; dx <= 12; dx++) {
        if (Math.abs(dy) >= 7 && dx >= 10) continue;
        const xi = Math.round(cx + side * (24 * sc + dx));
        const yi = Math.round(oy(44) + dy);
        base[yi * S + xi] = (Math.abs(dy) >= 6 || dx >= 10) ? 2 : (bayer[yi & 3][xi & 3] < (dy > 2 ? 12.2 : dy < -2 ? 4.4 : 8.2) ? 2 : 1);
      }
    }
  }

  // Rustic glazed dark-brown soup crock body
  for (let y = Math.round(rimY); y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(12.0 * sc, rx * (0.46 + 0.54 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.0 * sc + 4.0 * sc * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.945 || y > botArc - 2.6) { base[idx] = 2; continue; }
      let dens = (v > 0.80 || u > 0.54) ? 12.8 : (u > 0.20 || v > 0.60 ? 9.8 : (u < -0.25 && v < 0.7 ? 5.6 : 8.0));
      if (u > -0.68 && u < -0.50 && v > 0.2 && v < 0.68) dens = 0.0; // crisp ceramic glaze highlight
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const puff = Math.sin(phase) * 2.0;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Bubbly puffed melted gruyere cheese blanket with irregular broiled patches
    const crx = rx * 0.97;
    const cry = ry * 0.94 + puff * 0.48;
    const cTopY = rimY - 2.6 - puff * 0.4;
    for (let y = Math.round(cTopY - cry - 6); y <= Math.round(cTopY + cry + 16); y++) {
      for (let x = Math.round(cx - crx - 4); x <= Math.round(cx + crx + 4); x++) {
        const nx = (x - cx) / crx, ny = (y - cTopY) / cry;
        const d = nx * nx + ny * ny;
        const dripWave = 0.28 * Math.sin(nx * 5.2 + 0.6) + 0.16 * Math.cos(nx * 8.0);
        const inFrontDrip = ny > 0.4 && Math.abs(nx) < 0.88 && ny < 1.15 + dripWave;
        if (d > 1.0 && !inFrontDrip) continue;
        const isEdge = (inFrontDrip && ny > 1.02 + dripWave) || (d > 0.89 && !inFrontDrip);
        if (isEdge) { data[y * S + x] = BLACK; continue; }

        let dens = (ny > 0.55 && inFrontDrip) ? 4.8 : (ny < -0.15 && nx < 0.25 ? 0.8 : 2.4);
        const p1 = 1 - ((nx - 0.34) / 0.42) ** 2 - ((ny + 0.28) / 0.36) ** 2;
        const p2 = 1 - ((nx + 0.40) / 0.35) ** 2 - ((ny - 0.16) / 0.32) ** 2;
        const p3 = 1 - ((nx - 0.08) / 0.30) ** 2 - ((ny - 0.38) / 0.26) ** 2;
        const bf = Math.max(p1, p2, p3) + Math.sin(nx * 4.5 + ny * 3.8) * 0.14;
        if (bf > 0.56) dens = 12.6; // rich broiled brown toast patch
        else if (bf > 0.26) dens = 7.4;
        if (Math.hypot((nx + 0.12) * 0.9, (ny + 0.32) * 1.2) < 0.26 && bf < 0.25) dens = 0.0;
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    const wisps = [
      { bx: ox(28), by: oy(23), h: 36, off: 0.3, amp: 4.2 },
      { bx: ox(44), by: oy(22), h: 36, off: 3.1, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return onion_gratin_soup_mono;
},
function(){
const caprese_salad_mono = (() => {
  // カプレーゼ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sc = 2.38;
  const ox = (x) => 80 + (x - 36.5) * sc;
  const oy = (y) => 80 + (y - 38) * sc;

  const base = new Uint8Array(S * S);

  function addTomato(tx, ty, trx, try2) {
    const cx = ox(tx), cy = oy(ty), rx = trx * sc, ry = try2 * sc;
    const thick = Math.round(4 * sc);
    for (let k = thick; k >= 0; k--) {
      for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          const xi = Math.round(cx + dx), yi = Math.round(cy + dy + k);
          if (k > 0) {
            base[yi * S + xi] = (k >= thick - 2 || d > 0.88) ? 2 : (bayer[yi & 3][xi & 3] < 11.4 ? 2 : 1);
          } else {
            if (d > 0.85) { base[yi * S + xi] = 2; continue; }
            let dens = d < 0.72 && Math.abs(nx * 0.8) < 0.5 && Math.abs(ny) < 0.5 ? 10.6 : (ny < -0.25 && nx < 0.25 ? 4.4 : 7.8);
            if (d > 0.30 && d < 0.58 && (Math.abs(dx % 8) < 2 && Math.abs(dy % 6) < 2)) dens = 0.0; // crisp pale tomato seeds
            base[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  function addMozz(mx, my, mrx, mry) {
    const cx = ox(mx), cy = oy(my), rx = mrx * sc, ry = mry * sc;
    const thick = Math.round(4 * sc);
    for (let k = thick; k >= 0; k--) {
      for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
        for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          const xi = Math.round(cx + dx), yi = Math.round(cy + dy + k);
          if (k > 0) {
            base[yi * S + xi] = (k >= thick - 2 || d > 0.88) ? 2 : (bayer[yi & 3][xi & 3] < (nx > 0.35 ? 4.2 : 1.8) ? 2 : 1);
          } else {
            if (d > 0.86) { base[yi * S + xi] = 2; continue; }
            const dens = (ny > 0.38 || nx > 0.45) ? 2.2 : (ny < -0.2 && nx < 0.2 ? 0.0 : 0.6);
            base[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          }
        }
      }
    }
  }

  function addBasil(bx, by, rot) {
    const cx = ox(bx), cy = oy(by);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rx = 7.2 * sc, ry = 4.2 * sc;
    for (let dy = -Math.ceil(ry) - 4; dy <= Math.ceil(ry) + 4; dy++) {
      for (let dx = -Math.ceil(rx) - 4; dx <= Math.ceil(rx) + 4; dx++) {
        const lx = (dx * ca + dy * sa) / rx, ly = (-dx * sa + dy * ca) / ry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        base[yi * S + xi] = d > 0.78 ? 2 : (Math.abs(ly) < 0.14 && lx < 0.45 ? 1 : (bayer[yi & 3][xi & 3] < (ly > 0.28 ? 12.2 : 8.6) ? 2 : 1));
      }
    }
  }

  addTomato(20, 29, 12.2, 8.8);
  addMozz(27, 34, 12.0, 8.6);
  addBasil(24, 24, -0.5);
  addTomato(35, 38, 12.4, 8.8);
  addBasil(42, 29, 0.3);
  addMozz(44, 42, 12.0, 8.6);
  addTomato(52, 46, 12.0, 8.5);
  addBasil(54, 37, -0.2);

  const glints = [[17, 27], [28, 32], [35, 37], [44, 41], [52, 45]];
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 6.0;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let i = 0; i < glints.length; i++) {
      const gx = Math.round(ox(glints[i][0])), gy = Math.round(oy(glints[i][1]));
      let d = Math.abs(sweep - i * 1.1);
      d = Math.min(d, 6.0 - d);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad <= 1) plot(gx + dx, gy + dy, WHITE);
          else if (ad === 2) plot(gx + dx, gy + dy, BLACK);
        }
      }
      if (d < 1.1) {
        const r = d < 0.55 ? 6 : 4;
        for (let k = -r - 1; k <= r + 1; k++) { plot(gx + k, gy, BLACK); plot(gx, gy + k, BLACK); }
        for (let k = -r; k <= r; k++) { plot(gx + k, gy, WHITE); plot(gx, gy + k, WHITE); }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return caprese_salad_mono;
},
function(){
const quiche_slice_mono = (() => {
  // キッシュ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sc = 2.40;
  const ox = (x) => 80 + (x - 35) * sc;
  const oy = (y) => 84 + (y - 36) * sc;
  const P = [ox(10), oy(42)];
  const B = [ox(52), oy(24)];
  const F = [ox(58), oy(43)];
  const sideH = Math.round(16 * sc);

  const staticBuf = new Uint8Array(S * S);

  // 1. Curved fluted golden pastry back crust wall (B -> F)
  for (let s = 0; s <= 100; s++) {
    const u = s / 100;
    const x = Math.round(B[0] + (F[0] - B[0]) * u + 4);
    const yTop = B[1] + (F[1] - B[1]) * u - Math.sin(u * Math.PI) * 6.0;
    const scallop = Math.sin(u * Math.PI * 7.0);
    for (let d = 0; d <= sideH; d++) {
      const y = Math.round(yTop + d - 4);
      const isEdge = d >= sideH - 2 || d <= 2 || s === 100 || s === 0;
      staticBuf[y * S + x] = isEdge ? 2 : (bayer[y & 3][x & 3] < (d > sideH - 7 ? 9.4 : scallop < -0.4 ? 7.2 : 3.2) ? 2 : 1);
    }
  }

  // 2. Exposed front-left triangular custard cross-section wall (P -> F)
  const pfLen = Math.round(F[0] - P[0]);
  for (let s = 0; s <= pfLen; s++) {
    const u = s / pfLen;
    const x = Math.round(P[0] + (F[0] - P[0]) * u);
    const yTop = P[1] + (F[1] - P[1]) * u;
    for (let d = 0; d <= sideH; d++) {
      const v = d / sideH;
      const y = Math.round(yTop + d);
      const idx = y * S + x;
      if (d <= 2 || d >= sideH - 2 || s <= 2 || s >= pfLen - 2) { staticBuf[idx] = 2; continue; }
      if (v > 0.78 || u > 0.90) {
        staticBuf[idx] = bayer[y & 3][x & 3] < (v > 0.88 ? 8.2 : 5.2) ? 2 : 1;
        continue;
      }
      let dens = v < 0.14 ? 0.6 : v > 0.62 ? 3.2 : 1.6;
      const sp = Math.hypot((u - 0.34) * 3.0, (v - 0.44) * 2.5);
      const sp2 = Math.hypot((u - 0.70) * 3.2, (v - 0.36) * 2.8);
      const bk = Math.hypot((u - 0.52) * 3.5, (v - 0.55) * 3.0);
      const bk2 = Math.hypot((u - 0.22) * 3.8, (v - 0.58) * 3.2);
      if (sp < 0.38 || sp2 < 0.36) dens = (sp > 0.30 && sp < 0.38) || (sp2 > 0.28 && sp2 < 0.36) ? 14.5 : 10.6; // dark spinach
      else if (bk < 0.30 || bk2 < 0.28) dens = (bk > 0.22 && bk < 0.30) || (bk2 > 0.20 && bk2 < 0.28) ? 14.5 : 6.2; // rosy bacon
      staticBuf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Smooth pale-yellow baked custard triangle top face
  const bfLen = Math.hypot(F[0] - B[0], F[1] - B[1]);
  const bfDx = F[0] - B[0], bfDy = F[1] - B[1];
  for (let y = Math.round(B[1] - 4); y <= Math.round(F[1] + 4); y++) {
    for (let x = Math.round(P[0] - 2); x <= Math.round(F[0] + 4); x++) {
      const d1 = (x - B[0]) * (P[1] - B[1]) - (P[0] - B[0]) * (y - B[1]);
      const d2 = (x - F[0]) * (B[1] - F[1]) - (B[0] - F[0]) * (y - F[1]);
      const d3 = (x - P[0]) * (F[1] - P[1]) - (F[0] - P[0]) * (y - P[1]);
      if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
      const idx = y * S + x;
      const dP = Math.abs(d1) / Math.hypot(P[0] - B[0], P[1] - B[1]);
      const dBack = Math.abs(d2) / bfLen;
      const dFront = Math.abs(d3) / Math.hypot(F[0] - P[0], F[1] - P[1]);
      if (dP < 2.2 || dBack < 2.2 || dFront < 2.2) { staticBuf[idx] = 2; continue; }
      const uBack = ((x - B[0]) * bfDx + (y - B[1]) * bfDy) / (bfLen * bfLen);
      if (dBack < 11.5 && uBack >= -0.1 && uBack <= 1.1) {
        staticBuf[idx] = dBack > 9.5 ? 2 : (bayer[y & 3][x & 3] < (dBack < 5.0 ? 1.8 : 4.8) ? 2 : 1);
        continue;
      }
      let dens = dBack < 20 ? 2.4 : 0.4;
      if (Math.hypot(x - ox(34), y - oy(34)) < 8.0 || Math.hypot(x - ox(45), y - oy(39)) < 7.0) dens = 10.6;
      else if (Math.hypot(x - ox(26), y - oy(38)) < 6.0 || Math.hypot(x - ox(43), y - oy(31)) < 6.5) dens = 6.2;
      staticBuf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(phase * 2) * 1.5);

    data.fill(0);
    for (let y = 18; y < S - 10; y++) {
      const ty = y + bounce;
      if (ty < 0 || ty >= S) continue;
      const sRow = y * S, dRow = ty * S;
      for (let x = 10; x < S - 10; x++) {
        const v = staticBuf[sRow + x];
        if (v) data[dRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    const wisps = [
      { bx: ox(34), by: oy(23), h: 34, off: 0.4, amp: 4.0 },
      { bx: ox(47), by: oy(21), h: 32, off: 3.1, amp: 3.6 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quiche_slice_mono;
},
function(){
const nachos_platter_mono = (() => {
  // ナチョス　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sc = 2.28;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 84 + (y - 38) * sc;

  const base = new Uint8Array(S * S);
  const cheeseMask = new Uint8Array(S * S);

  function addChip(ccx, ccy, size, rot, darker) {
    const cx = ox(ccx), cy = oy(ccy), r = size * sc;
    const p0 = [cx + Math.cos(rot) * r, cy + Math.sin(rot) * r * 0.85];
    const p1 = [cx + Math.cos(rot + 2.2) * r, cy + Math.sin(rot + 2.2) * r * 0.85];
    const p2 = [cx + Math.cos(rot + 4.15) * r, cy + Math.sin(rot + 4.15) * r * 0.85];
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const l2 = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
    const l3 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]);
    const minX = Math.max(8, Math.floor(Math.min(p0[0], p1[0], p2[0])));
    const maxX = Math.min(S - 8, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
    const minY = Math.max(8, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY = Math.min(S - 8, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = (x - p1[0]) * (p0[1] - p1[1]) - (p0[0] - p1[0]) * (y - p1[1]);
        const d2 = (x - p2[0]) * (p1[1] - p2[1]) - (p1[0] - p2[0]) * (y - p2[1]);
        const d3 = (x - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (y - p0[1]);
        if (((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))) continue;
        const near = Math.min(Math.abs(d1) / l1, Math.abs(d2) / l2, Math.abs(d3) / l3);
        const idx = y * S + x;
        if (near < 2.2) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (near < 4.5 ? 4.4 : darker ? 2.6 : 0.6) ? 2 : 1;
      }
    }
  }

  addChip(17, 49, 13.0, -2.7, true);
  addChip(55, 48, 13.0, -0.4, true);
  addChip(28, 52, 13.8, -1.9, true);
  addChip(44, 51, 13.5, -1.2, true);
  addChip(21, 39, 13.0, -2.3, false);
  addChip(49, 39, 13.5, -0.8, false);
  addChip(30, 31, 12.8, -1.8, false);
  addChip(41, 33, 12.6, -1.1, false);
  addChip(36, 43, 13.2, -1.5, false);

  // Molten orange cheddar cheese blanket draped across center chips
  for (let y = Math.round(oy(25)); y <= Math.round(oy(48)); y++) {
    for (let x = Math.round(ox(17)); x <= Math.round(ox(55)); x++) {
      const nx = (x - ox(36)) / (17.0 * sc), ny = (y - oy(36)) / (9.8 * sc);
      const skirt = 0.30 * Math.sin(nx * 5.6 + 0.7) + 0.16 * Math.cos(nx * 9.0);
      if (Math.abs(nx) > 1.0 || ny > 0.72 + skirt || ny < -0.78) continue;
      if (nx * nx + ny * ny * 1.15 > 1.12 + skirt * 0.5) continue;
      const idx = y * S + x;
      const isEdge = ny > 0.60 + skirt * 0.9 || ny < -0.70 || Math.abs(nx) > 0.92;
      if (isEdge) { base[idx] = 2; cheeseMask[idx] = 0; continue; }
      base[idx] = bayer[y & 3][x & 3] < (nx > 0.60 ? 9.6 : ny < -0.15 && nx < 0.3 ? 5.4 : 7.6) ? 2 : 1;
      cheeseMask[idx] = ny < 0.25 ? 1 : 0;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  const toms = [[27, 35], [43, 35], [33, 31], [40, 41]];
  const jals = [[36, 36], [25, 39], [46, 39]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const drip = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const sheenX = ox(18) + (t / N) * 36 * sc;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (cheeseMask[i]) {
        const x = i % S;
        if (Math.abs(x - sheenX) < 6.8) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    // Slow glossy cheese drips gliding down front tortilla edges
    const drips = [
      { x: Math.round(ox(35)), y0: Math.round(oy(42)), len: Math.round((5 + drip * 6.5) * sc) },
      { x: Math.round(ox(26)), y0: Math.round(oy(43)), len: Math.round((4 + (1 - drip) * 4.5) * sc) }
    ];
    for (const dr of drips) {
      for (let k = 0; k <= dr.len; k++) {
        const isTip = k >= dr.len - 4;
        const w = isTip ? 4.2 : 2.8;
        for (let ox2 = -5; ox2 <= 5; ox2++) {
          if (Math.abs(ox2) > w) continue;
          plot(dr.x + ox2, dr.y0 + k, (Math.abs(ox2) > w - 1.3 || k >= dr.len - 1) ? BLACK : (ox2 === -1 ? WHITE : (bayer[(dr.y0 + k) & 3][(dr.x + ox2) & 3] < 6.8 ? BLACK : WHITE)));
        }
      }
    }

    // Diced dark red tomatoes & crisp jalapeño rings
    for (const [tx0, ty0] of toms) {
      const tx = Math.round(ox(tx0)), ty = Math.round(oy(ty0));
      for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 4; dx++) {
        plot(tx + dx, ty + dy, (Math.abs(dy) === 4 || dx === -5 || dx === 4) ? BLACK : (bayer[(ty + dy) & 3][(tx + dx) & 3] < 10.6 ? BLACK : WHITE));
      }
    }
    for (const [jx0, jy0] of jals) {
      const jx = Math.round(ox(jx0)), jy = Math.round(oy(jy0));
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 2.2 && d <= 5.4) plot(jx + dx, jy + dy, (d < 3.0 || d > 4.6) ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nachos_platter_mono;
},
function(){
const borscht_soup_mono = (() => {
  // ボルシチ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80;
  const sc = 2.26;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36), rx = 27.5 * sc, ry = 12.2 * sc;
  const botY = Math.round(oy(63));
  const srx = rx * 0.88, sry = ry * 0.85;

  const base = new Uint8Array(S * S);
  const soupMask = new Uint8Array(S * S);

  // Foot ring & round white soup bowl
  const footTop = Math.round(oy(57));
  for (let y = footTop; y <= botY; y++) {
    const hw = (12.8 - (y - footTop) / sc * 0.25) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= botY - 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u < -0.35 ? 0.6 : u > 0.35 ? 6.8 : 2.8) ? 2 : 1;
    }
  }
  const bodyBot = Math.round(oy(58));
  for (let y = Math.round(rimY); y <= bodyBot; y++) {
    const v = (y - rimY) / (bodyBot - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(12.2 * sc, rx * (0.44 + 0.56 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.95 || y >= bodyBot - 2) { base[idx] = 2; continue; }
      let dens = (v > 0.82 || u > 0.56) ? 6.4 : (v > 0.62 || u > 0.24 ? 3.0 : 0.4);
      if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) dens = 0.0;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.77) {
        if (d > 0.93 || d < 0.80) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (ny > 0.2 && nx > 0.3 ? 2.4 : 0.0) ? 2 : 1;
      }
      const snx = (x - cx) / srx, sny = (y - rimY) / sry;
      if (snx * snx + sny * sny <= 1.0) { soupMask[idx] = 1; base[idx] = 1; }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    for (let i = 0; i < base.length; i++) {
      if (soupMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        const rip = Math.sin(Math.sqrt(d) * 14.0 - phase * 2);
        const dens = d > 0.86 ? 13.8 : rip > 0.48 && d < 0.78 ? 7.6 : rip < -0.4 ? 12.6 : 10.6;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Pure white sour cream pool gently expanding & contracting in center
    const crx = (9.0 + pulse * 1.8) * sc;
    const cry = (4.9 + pulse * 0.9) * sc;
    for (let dy = -Math.ceil(cry) - 2; dy <= Math.ceil(cry) + 2; dy++) {
      for (let dx = -Math.ceil(crx) - 2; dx <= Math.ceil(crx) + 2; dx++) {
        const nx = dx / crx, ny = dy / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const xi = Math.round(cx + dx), yi = Math.round(rimY + dy);
        plot(xi, yi, d > 0.82 ? BLACK : (bayer[yi & 3][xi & 3] < (ny > 0.42 ? 1.8 : 0.0) ? BLACK : WHITE));
      }
    }

    // Fresh dark dill/herb sprig perched right atop white sour cream
    const hx = Math.round(cx), hy = Math.round(rimY - 2);
    const pts = [[-5, 0], [-3, -2], [-1, 0], [1, -2], [3, -1], [5, -2], [0, -4], [-4, 2]];
    for (const [ox2, oy2] of pts) {
      plot(hx + ox2, hy + oy2, BLACK);
      plot(hx + ox2 + 1, hy + oy2, BLACK);
      plot(hx + ox2, hy + oy2 + 1, BLACK);
    }

    const wisps = [
      { bx: cx - 22, by: rimY - ry - 4, h: 36, off: 0.2, amp: 4.2 },
      { bx: cx + 18, by: rimY - ry - 6, h: 36, off: 2.9, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return borscht_soup_mono;
},
function(){
const prosciutto_plate_mono = (() => {
  // 生ハム盛り合わせ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const sc = 2.40;
  const ox = (x) => 80 + (x - 35.5) * sc;
  const oy = (y) => 80 + (y - 36.5) * sc;

  const base = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S);

  function addRibbon(pts, width) {
    const steps = 110;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps, mu = 1 - u;
      const rx = ox(mu*mu*mu*pts[0] + 3*mu*mu*u*pts[2] + 3*mu*u*u*pts[4] + u*u*u*pts[6]);
      const ry = oy(mu*mu*mu*pts[1] + 3*mu*mu*u*pts[3] + 3*mu*u*u*pts[5] + u*u*u*pts[7]);
      const w = width * sc * (0.72 + 0.34 * Math.sin(u * Math.PI));
      const xi = Math.round(rx);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        const ny = dy / w;
        const yi = Math.round(ry + dy);
        if (xi < 6 || xi >= S - 6 || yi < 6 || yi >= S - 6) continue;
        const idx = yi * S + xi;
        if (Math.abs(ny) > 0.88 || s <= 1 || s >= steps - 1) {
          base[idx] = 2; sheenMask[idx] = 0;
        } else if (ny < -0.58 || Math.abs(ny + 0.08 * Math.sin(u * 12.0)) < 0.13) {
          // Crisp snowy-white fat edge & inner marbling ribbon
          base[idx] = 1; sheenMask[idx] = 0;
        } else {
          const dens = ny > 0.62 ? 11.4 : ny > 0.25 ? 7.8 : ny < -0.18 ? 3.2 : 5.4;
          base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          sheenMask[idx] = ny < -0.10 ? 1 : 0;
        }
      }
    }
  }

  addRibbon([11, 46, 20, 32, 34, 48, 46, 36], 6.4);
  addRibbon([28, 30, 38, 18, 52, 34, 60, 44], 6.2);
  addRibbon([14, 52, 26, 40, 42, 54, 56, 46], 6.5);
  addRibbon([19, 34, 30, 22, 46, 24, 54, 35], 5.8);
  addRibbon([20, 42, 32, 30, 44, 46, 54, 38], 5.8);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = ox(12) + (t / N) * 48 * sc;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (sheenMask[i]) {
        const x = i % S;
        if (Math.abs(x - sheenX) < 6.0) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prosciutto_plate_mono;
},
function(){
const mussels_pot_mono = (() => {
  // ムール貝のワイン蒸し　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80;
  const sc = 2.08;
  const ox = (x) => cx + (x - 38) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(45), rx = 27.5 * sc, ry = 14.5 * sc;
  const brx = rx * 0.85, bry = ry * 0.82;

  const base = new Uint8Array(S * S);
  const brothMask = new Uint8Array(S * S);

  // Side loop handles
  for (const side of [-1, 1]) {
    for (let a = -68; a <= 68; a += 2) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (26.5 + Math.cos(ang) * 5.2) * sc;
      const hy = cy + 4 + Math.sin(ang) * 5.2 * sc;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.0) continue;
          const xi = Math.round(hx + dx), yi = Math.round(hy + dy);
          base[yi * S + xi] = d > 1.7 ? 2 : (a < 0 ? 1 : (bayer[yi & 3][xi & 3] < 10.5 ? 2 : 1));
        }
      }
    }
  }

  // Matte-black shallow iron pot body & rim
  for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 15); y++) {
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.6 * sc)) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      base[y * S + x] = d > 0.91 ? 2 : (bayer[y & 3][x & 3] < (ny > 0.72 || nx > 0.5 ? 13.5 : 10.8) ? 2 : 1);
    }
  }
  for (let y = Math.round(cy - ry - 2); y <= Math.round(cy + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.79) {
        if (d > 0.93 || d < 0.82) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < ((ny < -0.15 || nx < -0.25) ? 2.2 : 10.2) ? 2 : 1;
      }
      const bnx = (x - cx) / brx, bny = (y - cy) / bry;
      if (bnx * bnx + bny * bny <= 1.0) { brothMask[idx] = 1; base[idx] = 1; }
    }
  }

  // Open glossy black mussel shells showing plump orange-light meat!
  const mussels = [
    [27, 37, -0.35], [48, 37, 0.35], [38, 33, 0.05],
    [22, 45, -0.2], [53, 45, 0.25], [32, 46, 0.12], [44, 47, -0.15]
  ];
  const shellBuf = new Uint8Array(S * S);
  for (const [mx0, my0, rot] of mussels) {
    const mx = ox(mx0), my = oy(my0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    // Back upper opened shell valve
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const lx = (dx * ca + dy * sa) / (6.8 * sc), ly = (-dx * sa + dy * ca) / (4.2 * sc);
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy - 6);
        shellBuf[yi * S + xi] = (d > 0.72 && ly < 0) ? (bayer[yi & 3][xi & 3] < 4.0 ? 2 : 1) : (bayer[yi & 3][xi & 3] < 11.4 ? 2 : 1);
      }
    }
    // Lower shell valve cradling plump bright-mid mussel meat
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const lx = (dx * ca + dy * sa) / (6.6 * sc), ly = (-dx * sa + dy * ca) / (4.0 * sc);
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy + 2);
        if (d < 0.56) {
          shellBuf[yi * S + xi] = d > 0.44 ? 2 : (bayer[yi & 3][xi & 3] < (ly > 0.2 ? 4.8 : (lx < -0.1 && ly < -0.1 ? 0.0 : 2.2)) ? 2 : 1);
        } else if (ly < -0.3) {
          shellBuf[yi * S + xi] = bayer[yi & 3][xi & 3] < 3.5 ? 2 : 1;
        } else {
          shellBuf[yi * S + xi] = 2;
        }
      }
    }
  }
  const herbs = [[29, 35], [39, 36], [48, 43], [33, 44], [23, 42], [45, 35], [38, 49]];
  for (const [hx0, hy0] of herbs) {
    const hx = Math.round(ox(hx0)), hy = Math.round(oy(hy0));
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) shellBuf[(hy + dy) * S + (hx + dx)] = (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? 2 : 1;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (let i = 0; i < base.length; i++) {
      const sh = shellBuf[i];
      if (sh) { data[i] = sh === 2 ? BLACK : WHITE; continue; }
      if (brothMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / brx, ny = (y - cy) / bry;
        const shw = Math.sin(nx * 6.0 + phase * 2) * Math.cos(ny * 6.0 - phase);
        data[i] = bayer[y & 3][x & 3] < (shw > 0.55 ? 0.0 : 2.8) ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    const wisps = [
      { bx: ox(25), by: oy(27), h: 36, off: 0.2, amp: 4.2 },
      { bx: ox(38), by: oy(24), h: 38, off: 2.4, amp: 4.6 },
      { bx: ox(51), by: oy(28), h: 34, off: 4.5, amp: 3.8 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mussels_pot_mono;
},
function(){
const katsudon_bowl_mono = (() => {
  // かつ丼　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80;
  const sc = 2.22;
  const ox = (x) => cx + (x - 37) * sc;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36), rx = 28.5 * sc, ry = 12.2 * sc;
  const botY = Math.round(oy(64));
  const rimLimit = (x) => rimY + 8.2 * sc * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (27.0 * sc), 2) * 0.95));

  const base = new Uint8Array(S * S);

  // 1. Foot ring & dark indigo-lacquer Japanese donburi bowl
  const footTop = Math.round(oy(58));
  for (let y = footTop; y <= botY; y++) {
    const hw = (13.8 - (y - footTop) / sc * 0.25) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= botY - 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u > 0.35 ? 13.5 : u < -0.35 ? 8.2 : 11.4) ? 2 : 1;
    }
  }
  const bodyBot = Math.round(oy(59));
  for (let y = Math.round(rimY - 2); y <= bodyBot; y++) {
    const v = (y - (rimY - 2)) / (bodyBot - (rimY - 2));
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
    const hw = Math.max(13.0 * sc, rx * (0.45 + 0.55 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const rimArc = rimY + 8.5 * sc * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      if (y < rimArc - 2) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.95 || y >= bodyBot - 2 || y < rimArc) { base[idx] = 2; continue; }
      if (y < rimArc + 4.5) { base[idx] = 1; continue; } // crisp bright gold rim band
      let dens = (v > 0.85 || u > 0.52) ? 13.5 : (u < -0.30 && v < 0.72 ? 9.2 : 11.8);
      if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.68) dens = 0.0; // glossy lacquer highlight
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  for (let y = Math.round(rimY - 12 * sc); y <= Math.round(rimY + 4); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / (11.0 * sc);
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny < 0.12 && d > 0.80) base[y * S + x] = d > 0.92 ? 2 : 1;
    }
  }

  // 2. Fluffy white rice peeking at bowl edges
  for (let y = Math.round(rimY - 10 * sc); y <= Math.round(rimY + 10 * sc); y++) {
    for (let x = Math.round(cx - 26 * sc); x <= Math.round(cx + 26 * sc); x++) {
      if (y >= rimLimit(x)) continue;
      const nx = (x - cx) / (25.5 * sc), ny = (y - rimY) / (12.0 * sc);
      if (nx * nx + ny * ny <= 0.96) {
        const g = Math.sin(x / sc * 1.5 + y / sc * 0.7);
        base[y * S + x] = g < -0.6 ? 2 : 1;
      }
    }
  }

  // 3. Generous crispy panko-crusted tonkatsu slices
  const slices = [[16, 25, 12], [26, 35, 15], [36, 45, 15], [46, 56, 12]];
  for (const [x0, x1, h] of slices) {
    const sx0 = Math.round(ox(x0)), sx1 = Math.round(ox(x1));
    for (let x = sx0; x <= sx1; x++) {
      const u = (x - sx0) / (sx1 - sx0);
      const topY = Math.round(oy(36 - h + 4 + (u > 0.2 && u < 0.8 ? 0 : 1)));
      for (let y = topY; y <= Math.round(rimY + 14); y++) {
        if (y >= rimLimit(x)) continue;
        const panko = Math.sin(x / sc * 1.3 + y / sc * 1.1);
        const isEdge = x <= sx0 + 1 || x >= sx1 - 1 || y <= topY + 1;
        base[y * S + x] = isEdge ? 2 : (bayer[y & 3][x & 3] < (panko < -0.5 ? 10.6 : panko > 0.4 ? 3.2 : 6.8) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = ox(16) + (t / N) * 42 * sc;
    const jiggle = Math.sin(phase * 2) * 1.0;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Silky glossy soft-set egg (torotoro tamago) blanketing the katsu
    for (let y = Math.round(rimY - 8 * sc); y <= Math.round(rimY + 9 * sc); y++) {
      for (let x = Math.round(cx - 23 * sc); x <= Math.round(cx + 23 * sc); x++) {
        if (y >= rimLimit(x) - 1) continue;
        const nx = (x - cx) / (22.0 * sc);
        const ny = (y - (rimY + 2 + jiggle * 0.45)) / (9.2 * sc);
        const wave = 0.24 * Math.sin(nx * 5.0 + 0.4) + 0.14 * Math.cos(ny * 4.5);
        const d = nx * nx + ny * ny;
        if (d > 0.92 + wave) continue;
        if (ny < -0.35 + Math.sin(nx * 6.0) * 0.25 && Math.abs(nx) < 0.68) continue;
        const isEdge = d > 0.80 + wave || (ny < -0.25 + Math.sin(nx * 6.0) * 0.25 && Math.abs(nx) < 0.72);
        if (isEdge) { plot(x, y, BLACK); continue; }
        let dens = Math.sin(nx * 4.5 + ny * 3.5 + phase) > 0.35 ? 0.4 : (ny > 0.50 || wave < -0.18 ? 4.4 : 2.0);
        if (Math.abs(x - shineX) < 7.0 && ny < 0.28) dens = 0.0;
        plot(x, y, bayer[y & 3][x & 3] < dens ? BLACK : WHITE);
      }
    }

    // Crisp trefoil green mitsuba herb sprig nestled right on top
    const mx = Math.round(cx + 2), my = Math.round(rimY - 4 + jiggle * 0.3);
    for (let dy = 0; dy <= 5; dy++) { plot(mx - 1, my + dy, BLACK); plot(mx, my + dy, WHITE); plot(mx + 1, my + dy, BLACK); }
    for (const [lx, ly] of [[-9, -5], [9, -5], [0, -11]]) {
      for (let dy = -4; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const md = Math.abs(dx) / 5 + Math.abs(dy + 0.5) / 3.5;
          if (md <= 0.65) plot(mx + lx + dx, my + ly + dy, dy < 0 ? WHITE : (bayer[(my + ly + dy) & 3][(mx + lx + dx) & 3] < 7.8 ? BLACK : WHITE));
          else if (md <= 1.0) plot(mx + lx + dx, my + ly + dy, BLACK);
        }
      }
    }

    const wisps = [
      { bx: ox(24), by: oy(24), h: 38, off: 0.0, amp: 4.5 },
      { bx: ox(37), by: oy(21), h: 40, off: 2.1, amp: 5.0 },
      { bx: ox(50), by: oy(25), h: 36, off: 4.3, amp: 4.2 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (data[y * S + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * S + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return katsudon_bowl_mono;
}
]);
