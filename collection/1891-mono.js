window.pixelBatch("1891-mono",[
function(){
const usergroup_mono = (() => {
  // グループ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawPerson(cx, cy, scale, shadeBase, highlightBoost) {
    const hr = 22 * scale;
    const sw = 34 * scale;
    const sh = 24 * scale;
    const hy = cy - 19 * scale;
    const sy = cy + 28 * scale;

    // 1. Rounded shoulders dome
    const y0 = Math.floor(sy - sh - 2), y1 = Math.ceil(sy + 4);
    const x0 = Math.floor(cx - sw - 2), x1 = Math.ceil(cx + sw + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const dx = (x - cx) / sw;
        const dy = (y - sy) / sh;
        const d = dy <= 0 ? Math.hypot(dx, dy) : Math.max(Math.abs(dx), dy * 6);
        if (d > 1.02) continue;
        const isEdge = d > 0.89 || (y >= sy + 1 && y <= sy + 3);
        if (isEdge) { data[y * size + x] = BLACK; continue; }
        const b = bayer[y & 3][x & 3];
        let den = shadeBase + dx * 3.8 + (dy + 1) * 3.2;
        if (dx < -0.25 && dy < -0.25) den -= highlightBoost;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // 2. Round glossy head sphere
    const hy0 = Math.floor(hy - hr - 2), hy1 = Math.ceil(hy + hr + 2);
    const hx0 = Math.floor(cx - hr - 2), hx1 = Math.ceil(cx + hr + 2);
    for (let y = hy0; y <= hy1; y++) {
      for (let x = hx0; x <= hx1; x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const dx = (x - cx) / hr;
        const dy = (y - hy) / hr;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        if (d > 0.86) { data[y * size + x] = BLACK; continue; }
        const b = bayer[y & 3][x & 3];
        let den = shadeBase + dx * 3.6 + dy * 3.2;
        const spec = Math.hypot(dx + 0.34, dy + 0.34);
        if (spec < 0.28) den = 0.0;
        else if (spec < 0.50) den = Math.max(0, den - highlightBoost);
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const a = pulse(t, 3, 15, 25, 43);
    const b = pulse(t, 10, 22, 32, 50);

    // Back-left person (medium-light stipple tone like green)
    drawPerson(46 - a * 6, 72 - a * 5, 0.78, 3.8, 3.8);
    // Back-right person (medium-dark stipple tone like purple)
    drawPerson(110 + b * 6, 72 - b * 5, 0.78, 8.8, 4.5);
    // Front center hero person (crisp classic mid-tone with glossy highlight like blue!)
    const bob = Math.sin(t * Math.PI / 30) * 2.0;
    drawPerson(78, 92 + bob, 1.05, 6.2, 5.0);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return usergroup_mono;
},
function(){
const hashtag_mono = (() => {
  // ハッシュタグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  function drawRoundedBarH(x0, x1, cy, hh) {
    const r = hh;
    for (let y = Math.floor(cy - hh - 1); y <= Math.ceil(cy + hh + 1); y++) {
      for (let x = Math.floor(x0 - 1); x <= Math.ceil(x1 + 1); x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.2) continue;
        if (d > r - 2.8) plot(x, y, BLACK);
        else {
          const v = (y - (cy - r)) / (2 * r);
          let den = 4.4 + v * 6.5;
          if (v < 0.30) den = 0.0; // crisp beveled top white sheen!
          else if (v > 0.78) den = 11.2;
          plot(x, y, bayer[y & 3][x & 3] < den ? BLACK : WHITE);
        }
      }
    }
  }

  function drawSlantedBarV(cx, y0, y1, hw, slope) {
    const r = hw;
    for (let y = Math.floor(y0 - 1); y <= Math.ceil(y1 + 1); y++) {
      const centerX = cx + (y - 78) * slope;
      for (let x = Math.floor(centerX - hw - 1); x <= Math.ceil(centerX + hw + 1); x++) {
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        const ccx = cx + (cy - 78) * slope;
        const d = Math.hypot(x - ccx, y - cy);
        if (d > r + 0.2) continue;
        if (d > r - 2.8) plot(x, y, BLACK);
        else {
          const u = (x - (centerX - hw)) / (2 * hw);
          let den = 4.0 + u * 6.8 + ((y - y0) / (y1 - y0)) * 2.0;
          if (u < 0.30) den = 0.2;
          else if (u > 0.78) den = 11.0;
          plot(x, y, bayer[y & 3][x & 3] < den ? BLACK : WHITE);
        }
      }
    }
  }

  function drawSpark(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK);
      plot(cx, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE);
    plot(cx + 1, cy + 1, WHITE);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const slide = Math.round(9 * (1 - pulse(t, 3, 14, 26, 42)));

    // Two bold slanted upright bars
    drawSlantedBarV(59, 18, 138, 11, -0.17);
    drawSlantedBarV(97, 18, 138, 11, -0.17);
    // Two bold horizontal crossbars sliding in from opposite sides
    drawRoundedBarH(18 - slide, 138 - slide, 58, 11);
    drawRoundedBarH(18 + slide, 138 + slide, 98, 11);

    // Subtle crisp sparkle stars lighting the 4 intersections in sequence!
    const joints = [[62, 58, 0], [100, 58, 3], [94, 98, 6], [56, 98, 9]];
    for (const [jx, jy, wait] of joints) {
      const r = Math.round(8 * pulse(t - wait, 11, 15, 16, 21));
      if (r >= 2) drawSpark(jx, jy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hashtag_mono;
},
function(){
const atsign_mono = (() => {
  // アットマーク　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Distance to a polyline / arc helper for clean @ geometry!
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  // Precompute static core @ geometry (outer ring gap, inner 'a', stem, bridge) for ultra-fast frames!
  const cx = 78, cy = 78;
  const base = new Uint8Array(size * size);
  const rCapX = cx + 50 * Math.cos(0.32), rCapY = cy + 50 * Math.sin(0.32);

  for (let y = 16; y <= 140; y++) {
    for (let x = 16; x <= 140; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      let dOuter = !(ang > 0.32 && ang < 1.88) ? Math.abs(dist - 50) - 9.2 : 99;
      dOuter = Math.min(dOuter, Math.hypot(x - rCapX, y - rCapY) - 9.2);
      const dInnerRing = Math.abs(dist - 23) - 7.8;
      const dStem = distSeg(x, y, cx + 23, cy - 23, cx + 23, cy + 20) - 7.8;
      const dBridge = distSeg(x, y, cx + 23, cy + 16, rCapX, rCapY) - 7.6;
      const d = Math.min(dOuter, dInnerRing, dStem, dBridge);
      if (d > 0.2) continue;
      if (d > -2.7) { base[y * size + x] = 2; continue; }
      let den = 5.4 + (dx / 58) * 3.8 + (dy / 58) * 3.4;
      if (d > -6.0 && (dx + dy) < -18) den = 0.0;
      else if (Math.abs(dist - 50) < 3.5 && ang > Math.PI * 0.9 && ang < Math.PI * 1.6) den = 0.6;
      base[y * size + x] = bayer[y & 3][x & 3] < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 64;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const curl = 0.3 + 0.7 * Math.sin(t * Math.PI / 32);
    const tailEndAng = 2.02 + curl * 0.28;
    // Dynamic tail curl tip extending from ang 1.88..tailEndAng (fast tiny patch!)
    for (let y = 104; y <= 140; y++) {
      for (let x = 22; x <= 74; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tCapX = cx + 50 * Math.cos(tailEndAng), tCapY = cy + 50 * Math.sin(tailEndAng);
        let d = (ang >= 1.88 && ang <= tailEndAng) ? Math.abs(dist - 50) - 9.2 : 99;
        d = Math.min(d, Math.hypot(x - tCapX, y - tCapY) - 9.2);
        if (d > 0.2) continue;
        if (d > -2.7) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (5.4 + (dx / 58) * 3.8 + (dy / 58) * 3.4) ? BLACK : WHITE;
      }
    }

    if (t < 46) {
      const a = 2.1 + t * 0.11;
      const sx = Math.round(cx + 50 * Math.cos(a));
      const sy = Math.round(cy + 50 * Math.sin(a));
      for (let i = -5; i <= 5; i++) {
        plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(sx + i, sy + j, WHITE);
      }
      for (let i = -4; i <= 4; i++) {
        plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return atsign_mono;
},
function(){
const subtitles_mono = (() => {
  // 字幕　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute rounded dark navy widescreen frame + metallic silver bezel!
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 26; y <= 130; y++) {
    for (let x = 14; x <= 142; x++) {
      const dOuter = sdRoundedBox(x, y, cx, cy, 62, 46, 11);
      if (dOuter > 0.2) continue;
      if (dOuter > -2.8) { base[y * size + x] = 2; continue; }

      const dScreen = sdRoundedBox(x, y, cx, cy, 52, 36, 5);
      const b = bayer[y & 3][x & 3];

      if (dScreen <= 0.2) {
        if (dScreen > -2.4) { base[y * size + x] = 2; continue; }
        // Dark deep navy CRT/screen backdrop with faint diagonal glass sheen strip!
        const diag = (x + y * 0.7) - 115;
        let den = 12.2 + ((y - 42) / 72) * 2.2;
        if (diag > 0 && diag < 18) den = 8.4; // glass reflection band!
        else if (diag > 23 && diag < 29) den = 9.5;
        base[y * size + x] = b < den ? 2 : 1;
      } else {
        // Metallic outer bezel with crisp bright top bevel & subtle indicator tick
        const v = (y - 32) / 92;
        let den = 4.2 + v * 5.6;
        if (y < 38) den = x < 92 ? 0.4 : 2.8;
        if (y > 116 && Math.abs(x - cx) < 12) den = 0.0; // bottom status light pill
        base[y * size + x] = b < den ? 2 : 1;
      }
    }
  }

  function drawBar(x, y, w, h) {
    const rw = Math.round(w);
    if (rw < 2) return;
    for (let j = 0; j < h; j++) {
      const py = y + j;
      if (py < 46 || py > 108) continue;
      for (let i = 0; i < rw; i++) {
        const px = x + i;
        if (px < 30 || px > 126) continue;
        data[py * size + px] = (j === h - 1) ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Two scrolling/typing lines of crisp white abstract subtitle bars!
    const cycle = (t + 24) % 72;
    const progress = cycle % 36;
    const slide = Math.round(pulse(progress, 29, 35, 36, 38) * 16);
    const setA = [[40, 20], [66, 26], [98, 18]];
    const setB = [[40, 30], [76, 14], [96, 16]];
    const active = cycle < 36 ? setA : setB;
    const next = cycle < 36 ? setB : setA;

    for (const [x, w] of active) {
      if (slide < 10) drawBar(x, 82 - slide, w, 7);
    }
    for (const [x, w] of next) {
      const shown = Math.min(w, (progress - 1) * 3.8 - (x - 40));
      if (shown > 1) drawBar(x, 97 - slide, shown, 7);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return subtitles_mono;
},
function(){
const accessibility_mono = (() => {
  // アクセシビリティ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }

  const cx = 78, cy = 78, R = 62;
  const base = new Uint8Array(size * size);
  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > R + 0.3) continue;
      if (dist > R - 3.0) { base[y * size + x] = 2; continue; }
      const nx = dx / R, ny = dy / R;
      const b = bayer[y & 3][x & 3];
      // Rich blue-tone medallion gradient with crisp top-left glazed sheen!
      let d = 6.8 + nx * 3.8 + ny * 3.8;
      if (dist > R - 7.5 && nx < -0.1 && ny < -0.1) d = 0.4;
      if (Math.hypot(nx + 0.38, ny + 0.38) < 0.24) d = 2.0;
      if (dist > R - 6.0 && (nx > 0.2 || ny > 0.2)) d = Math.max(d, 10.5);
      base[y * size + x] = b < d ? 2 : 1;
    }
  }

  // Precompute static human torso/head/legs (only arms animate!) for super fast frames!
  const fig = new Uint8Array(size * size);
  for (let y = 32; y <= 128; y++) {
    for (let x = 44; x <= 112; x++) {
      const dHead = Math.hypot(x - cx, y - 46) - 10.5;
      const dTorso = distSeg(x, y, cx, 62, cx, 92) - 9.0;
      const dLegL = distSeg(x, y, cx - 4, 88, cx - 22, 118) - 7.0;
      const dLegR = distSeg(x, y, cx + 4, 88, cx + 22, 118) - 7.0;
      const d = Math.min(dHead, dTorso, dLegL, dLegR);
      if (d > 2.2) continue;
      if (d > 0.0) fig[y * size + x] = 2;
      else fig[y * size + x] = (x > cx + 4 && y > 68 && d > -2.5) ? (bayer[y & 3][x & 3] < 2 ? 2 : 1) : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const orbAng = t * Math.PI / 36 - 2;
    for (let j = 0; j < 8; j++) {
      const a = orbAng - j * 0.085;
      const ox = Math.round(cx + 51 * Math.cos(a));
      const oy = Math.round(cy + 51 * Math.sin(a));
      const rad = j < 3 ? 3.2 : 2.0;
      for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) {
        if (Math.hypot(xx, yy) <= rad) data[(oy + yy) * size + (ox + xx)] = WHITE;
      }
    }

    const lift = pulse(t, 5, 23, 32, 57) * 10;
    const armY = 67;
    for (let y = 48; y <= 78; y++) {
      for (let x = 32; x <= 124; x++) {
        const dArmL = distSeg(x, y, cx - 6, armY, cx - 37, armY - lift) - 6.8;
        const dArmR = distSeg(x, y, cx + 6, armY, cx + 37, armY - lift) - 6.8;
        const d = Math.min(dArmL, dArmR);
        if (d > 2.2) continue;
        data[y * size + x] = d > 0.0 ? BLACK : WHITE;
      }
    }
    for (let y = 32; y <= 128; y++) {
      const row = y * size;
      for (let x = 44; x <= 112; x++) {
        const v = fig[row + x];
        if (v) data[row + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return accessibility_mono;
},
function(){
const qrcode_mono = (() => {
  // QRコード　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // White rounded QR tile card with crisp 3D shadow bevel edge
  const base = new Uint8Array(size * size);
  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = sdRoundedBox(x, y, 78, 78, 62, 62, 9);
      if (d > 0.2) continue;
      if (d > -3.0) { base[y * size + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      // Subtle lower-right inner thickness shadow on the white card
      if (y > 130 || x > 130) base[y * size + x] = b < 4.5 ? 2 : 1;
      else base[y * size + x] = 1;
    }
  }

  // Crisp 15x15 QR module grid (each module = 6x6 px, centered from 33..123!)
  const mod = 6;
  const ox = 33, oy = 33;
  // Deterministic decorative data modules (skipping 3 corner finder zones 0..5,0..5; 9..14,0..5; 0..5,9..14)
  const dataBits = [
    ".......##..#...",
    "......#.##.#...",
    "......##..##...",
    ".......#..#.##.",
    "......##.###...",
    "......#.###.##.",
    "##.#.##.##.###.",
    ".##.#.##.#..##.",
    "#.##.###.##.#..",
    "......##.##.###",
    "......#.###..##",
    "......###.##.#.",
    "......##.#.####",
    "......#.##..##.",
    "......##.###.#."
  ];

  function fillMod(mx, my, col) {
    const px = ox + mx * mod, py = oy + my * mod;
    for (let j = 0; j < mod; j++) for (let i = 0; i < mod; i++) {
      data[(py + j) * size + (px + i)] = col;
    }
  }

  function drawFinder(fx, fy, lit, scanRow) {
    const px = ox + fx * mod, py = oy + fy * mod;
    const w = 5 * mod;
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const outer = i < mod || i >= w - mod || j < mod || j >= w - mod;
        const inner = i >= mod * 2 && i < mod * 3 && j >= mod * 2 && j < mod * 3;
        if (!outer && !inner) {
          data[(py + j) * size + (px + i)] = WHITE;
        } else if (lit) {
          // Lit glowing state: crisp stippled pattern + dark outline border!
          const border = i === 0 || i === w - 1 || j === 0 || j === w - 1;
          const b = bayer[(py + j) & 3][(px + i) & 3];
          if (border) data[(py + j) * size + (px + i)] = BLACK;
          else if (inner && scanRow >= 0 && Math.abs(j - (mod * 2 + scanRow)) <= 1) data[(py + j) * size + (px + i)] = WHITE;
          else data[(py + j) * size + (px + i)] = b < 6.5 ? BLACK : WHITE;
        } else {
          data[(py + j) * size + (px + i)] = BLACK;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Draw deterministic QR data dots
    for (let my = 0; my < 15; my++) {
      for (let mx = 0; mx < 15; mx++) {
        if (dataBits[my][mx] === "#") fillMod(mx, my, BLACK);
      }
    }

    // Three corner position markers lighting up in sequence!
    const corners = [[0, 0], [10, 0], [0, 10]];
    corners.forEach(([fx, fy], idx) => {
      const age = t - idx * 14;
      const lit = age >= 5 && age < 17;
      const scanRow = (age >= 7 && age < 13) ? Math.floor((age - 7)) : -1;
      drawFinder(fx, fy, lit, scanRow);
    });

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return qrcode_mono;
},
function(){
const edit_mono = (() => {
  // 編集　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawPencil(tipX, tipY, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const minX = Math.max(4, Math.floor(tipX - 24));
    const maxX = Math.min(size - 4, Math.ceil(tipX + 94));
    const minY = Math.max(4, Math.floor(tipY - 94));
    const maxY = Math.min(size - 4, Math.ceil(tipY + 18));
    for (let y = minY; y <= maxY; y++) {
      const ry = y - tipY;
      for (let x = minX; x <= maxX; x++) {
        const rx = x - tipX;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        if (u < -2 || u > 96) continue;
        const av = Math.abs(v);
        const hw = u < 22 ? (u / 22) * 14.0 : 14.0;
        if (av > hw + 0.5) continue;
        const b = bayer[y & 3][x & 3];

        if (av > hw - 2.6 || u > 93) { data[y * size + x] = BLACK; continue; }
        if (u < 8.5) { data[y * size + x] = BLACK; continue; }
        if (u < 22) {
          if (Math.abs(u - 21.5) < 1.2) data[y * size + x] = BLACK;
          else data[y * size + x] = b < (v > 3 ? 4.0 : 0.4) ? BLACK : WHITE;
          continue;
        }
        if (u < 72) {
          if (Math.abs(av - 4.8) < 1.1) { data[y * size + x] = BLACK; continue; }
          let d = v < -4.8 ? 0.4 : (v < 4.8 ? 3.8 : 8.2);
          if (Math.abs(u - 23) < 1.5 || Math.abs(u - 71) < 1.5) d = 15;
          data[y * size + x] = b < d ? BLACK : WHITE;
          continue;
        }
        if (u < 83) {
          let d = v < -2 ? 0.6 : 6.2;
          if (Math.abs(u - 77) < 1.2 || Math.abs(u - 82.5) < 1.5) d = 15;
          data[y * size + x] = b < d ? BLACK : WHITE;
          continue;
        }
        const ed = Math.hypot((u - 84) / 10, v / 13.8);
        if (ed > 1.0) continue;
        if (ed > 0.80) data[y * size + x] = BLACK;
        else data[y * size + x] = b < (v < -3 ? 2.5 : (v > 4 ? 10.5 : 6.2)) ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const h = (t + 29) % 60;
    const write = pulse(h, 6, 28, 36, 52);
    const raise = 1 - pulse(h, 1, 6, 28, 37);

    const tipX = Math.round(34 + 34 * write);
    const tipY = Math.round(115 - 10 * raise);
    const lineEnd = Math.max(24, tipX + 4);

    for (let y = 114; y <= 128; y++) {
      for (let x = 18; x <= lineEnd; x++) {
        const edge = x <= 20 || x >= lineEnd - 2 || y <= 116 || y >= 126;
        if (edge) data[y * size + x] = BLACK;
        else {
          const v = (y - 116) / 10;
          data[y * size + x] = bayer[y & 3][x & 3] < (v < 0.35 ? 1.0 : (v > 0.72 ? 10.0 : 5.5)) ? BLACK : WHITE;
        }
      }
    }

    drawPencil(tipX, tipY, Math.PI * 0.25 - 0.04 + 0.09 * raise - 0.08 * write);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return edit_mono;
},
function(){
const applause_mono = (() => {
  // 拍手　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }

  // Build crisp open hand silhouette pointing upper-right in local coords (wrist at 0,0)
  function handDist(lx, ly) {
    // Broad rounded palm
    const palm = Math.hypot((lx - 4) / 21, (ly + 14) / 26) - 1;
    // Scale to distance approx
    let d = palm * 22;
    // Thumb sticking left-up
    d = Math.min(d, distSeg(lx, ly, -12, -16, -24, -40) - 6.8);
    // 4 fingers pointing upper-right
    d = Math.min(d, distSeg(lx, ly, -4, -32, 0, -64) - 5.6);
    d = Math.min(d, distSeg(lx, ly, 7, -34, 14, -68) - 5.7);
    d = Math.min(d, distSeg(lx, ly, 16, -29, 25, -60) - 5.3);
    d = Math.min(d, distSeg(lx, ly, 23, -19, 32, -46) - 4.7);
    return d;
  }

  function makeHandBuf(isBack) {
    const w = 88, h = 104, ox = -38, oy = -80;
    const buf = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const ly = oy + j;
      for (let i = 0; i < w; i++) {
        const lx = ox + i;
        const d = handDist(lx, ly);
        if (d > 0.2) continue;
        if (d > -2.8) { buf[j * w + i] = 2; continue; }
        const b = bayer[j & 3][i & 3];
        let den = isBack ? 7.4 : 2.6;
        // Finger crease lines separating fingers nicely
        if (ly < -30 && d < -3.0 && ((lx > 2 && lx < 4) || (lx > 13 && lx < 15) || (lx > 21 && lx < 23))) {
          den = 11.5;
        }
        // Warm palm shadow contour
        if (lx > 12 || ly > -2) den += 3.2;
        if (!isBack && lx < -4 && ly < -14) den = 0.0;
        // Curved thumb crease line on front hand!
        if (!isBack && Math.abs(Math.hypot(lx + 4, ly + 10) - 16) < 1.2 && lx < 4 && ly > -24 && ly < -4) {
          den = 13.5;
        }
        buf[j * w + i] = b < den ? 2 : 1;
      }
    }
    return { buf, w, h, ox, oy };
  }

  const backHand = makeHandBuf(true);
  const frontHand = makeHandBuf(false);

  function blitHand(hObj, wx, wy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 14; y < size - 10; y++) {
      const dy = y - wy;
      for (let x = 14; x < size - 10; x++) {
        const dx = x - wx;
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const i = Math.round(lx - hObj.ox);
        const j = Math.round(ly - hObj.oy);
        if (i >= 0 && i < hObj.w && j >= 0 && j < hObj.h) {
          const v = hObj.buf[j * hObj.w + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function drawBurst(x0, y0, x1, y1) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= len; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / len);
      const py = Math.round(y0 + (y1 - y0) * i / len);
      for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) {
        if (Math.hypot(xx, yy) <= 2.3) {
          const tx = px + xx, ty = py + yy;
          if (tx >= 2 && tx < size - 2 && ty >= 2 && ty < size - 2) {
            data[ty * size + tx] = Math.hypot(xx, yy) <= 1.2 ? WHITE : BLACK;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const clap = Math.max(pulse(t, 2, 8, 10, 16), pulse(t, 16, 21, 23, 32));
    const space = 1 - clap;

    // Back hand slightly higher/left tilted open
    blitHand(backHand, 64 - 10 * space, 114 - 4 * space, 0.36 - 0.25 * space);
    // Front hand slightly lower/right slapping together!
    blitHand(frontHand, 72 + 5 * space, 120 + 2 * space, 0.44 + 0.20 * space);

    // Three snappy comic clap motion lines popping above fingertips!
    const pop = Math.max(pulse(t, 7, 9, 10, 14), pulse(t, 20, 22, 23, 28));
    if (pop > 0.05) {
      drawBurst(38, 38, 38 - 10 * pop, 38 - 12 * pop);
      drawBurst(70, 26, 70, 26 - 13 * pop);
      drawBurst(108, 36, 108 + 11 * pop, 36 - 11 * pop);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return applause_mono;
},
function(){
const quotation_mono = (() => {
  // 引用　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute bold rounded closing quotation mark (” single comma glyph: 56x88)
  const qw = 58, qh = 88;
  const qBuf = new Uint8Array(qw * qh);
  for (let y = 0; y < qh; y++) {
    for (let x = 0; x < qw; x++) {
      // Round plump upper ball centered at (29, 28) r=25
      const dBall = Math.hypot((x - 29) / 25, (y - 28) / 25) - 1.0;
      // Sweeping tapered curved tail curving downward-left to point!
      let dTail = 99;
      if (y >= 28 && y <= 84) {
        const u = (y - 28) / 56;
        const cx = 44 - u * u * 29;
        const hw = Math.max(1.5, 11.5 * (1 - u * 0.85) + (u < 0.35 ? 2 : 0));
        dTail = (Math.abs(x - cx) - hw) / 25;
      }
      // Crisp inner cutout under ball to give elegant comma curve!
      const dCut = Math.hypot((x - 16) / 14, (y - 62) / 14) - 1.0;
      let d = Math.min(dBall, dTail);
      if (dCut < 0 && x < 24 && y > 48) d = Math.max(d, -dCut);
      if (d > 0.0) continue;
      if (d > -0.12) { qBuf[y * qw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      // Rich dark-violet halftone style with crisp glossy crescent specular on top ball!
      let den = 6.8 + ((x - 10) / 40) * 3.8 + ((y - 10) / 70) * 3.0;
      const spec = Math.hypot((x - 19) / 9, (y - 19) / 8);
      if (spec < 0.72) den = 0.0;
      else if (spec < 1.05) den = 2.2;
      qBuf[y * qw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;

    for (let idx = 0; idx < 2; idx++) {
      const h = t - idx * 7;
      const up = pulse(h, 1, 9, 10, 18);
      const lift = Math.round(Math.sin(up * Math.PI / 2) * 14);
      const squash = pulse(h, 17, 19, 20, 24);
      const sx = 1 + 0.055 * squash;
      const sy = 1 - 0.09 * squash;
      const dw = Math.round(qw * sx);
      const dh = Math.round(qh * sy);
      const baseX = idx === 0 ? 44 : 112;
      const botY = 126 - lift;
      const ox = Math.round(baseX - dw / 2);
      const oy = botY - dh;

      for (let j = 0; j < dh; j++) {
        const py = oy + j;
        if (py < 2 || py >= size - 2) continue;
        const srcY = Math.round(j * (qh - 1) / Math.max(1, dh - 1));
        for (let i = 0; i < dw; i++) {
          const px = ox + i;
          if (px < 2 || px >= size - 2) continue;
          const srcX = Math.round(i * (qw - 1) / Math.max(1, dw - 1));
          const v = qBuf[srcY * qw + srcX];
          if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
        }
      }

      // Glossy highlight glint traveling across upper ball after landing
      if (h >= 23 && h <= 33) {
        const gx = Math.round(baseX - 8 + (h - 27) * 1.8);
        const gy = oy + 14;
        for (let jj = -3; jj <= 3; jj++) for (let ii = -4; ii <= 4; ii++) {
          if (Math.hypot(ii / 4, jj / 3) <= 1.0) {
            data[(gy + jj) * size + (gx + ii)] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quotation_mono;
},
function(){
const speedometer_mono = (() => {
  // 速度計　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78, cy = 94, R = 62;
  const base = new Uint8Array(size * size);

  for (let y = 26; y <= 136; y++) {
    for (let x = 12; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // -PI (left) .. 0 (right), cut open at bottom (~0.58..PI-0.58)
      // Open-bottom semicircular gauge housing!
      const inBottomCut = dy > 22 && dist < 44;
      const maxY = 122;
      if (dist > R + 0.3 || y > maxY) continue;
      if (inBottomCut && y > 110) continue;
      // Clean beveled semicircular rim cutting off gently below center
      if (y > 108 && dist < 44) continue;
      if (y > 110 && dist < 50 && dy > 16) continue;

      const b = bayer[y & 3][x & 3];
      // Outer metallic silver casing ring
      if (dist > R - 3.0 || (y > maxY - 3 && dist >= 44)) { base[y * size + x] = 2; continue; }
      if (dist > R - 9.0) {
        let d = 3.2 + (dx / R) * 4.5 + (dy / R) * 2.5;
        if (dy < -18 && dx < 12) d = 0.0; // shiny top rim highlight
        base[y * size + x] = b < d ? 2 : 1;
        continue;
      }
      if (dist > R - 11.5) { base[y * size + x] = 2; continue; }

      // Bottom horizontal bezel lip
      if (y > 106) {
        base[y * size + x] = y < 109 ? 2 : (b < (dx > 0 ? 9.5 : 4.5) ? 2 : 1);
        continue;
      }

      // Dark navy dial face interior
      let d = 11.8 + (dy / R) * 2.0;

      // Colored speed gauge arc band (dist 36..49, ang from 2.55 (left-down) clockwise over top to 0.59 (right-down)!)
      const inGaugeAng = ang <= 0.56 || ang >= 2.58;
      if (dist >= 34 && dist <= 48 && inGaugeAng) {
        if (dist < 36 || dist > 46) { base[y * size + x] = 2; continue; }
        // Norm progress 0 (left green) -> 0.5 (top yellow) -> 1.0 (right red)
        let norm = ang >= 2.58 ? (ang - 2.58) / (Math.PI * 2 - 2.58 + 0.56) : (ang + (Math.PI * 2 - 2.58)) / (Math.PI * 2 - 2.58 + 0.56);
        // Subtle crisp tick marks dividing the arc!
        const tick = Math.abs((norm * 10) - Math.round(norm * 10)) < 0.08;
        if (tick) {
          d = 15;
        } else if (norm < 0.36) {
          d = 3.2; // light green zone
        } else if (norm < 0.72) {
          d = 0.4; // bright yellow zone
        } else {
          d = 8.4; // dark redline danger zone!
        }
      } else {
        // Subtle radial glass reflection arc inside dark dial
        if (Math.hypot(dx + 14, dy + 16) < 28 && dist < 34) d = 8.6;
      }

      base[y * size + x] = b < d ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const rate = pulse(t, 4, 27, 39, 64);
    const settle = pulse(t, 26, 29, 30, 33) - 0.6 * pulse(t, 33, 36, 37, 40);
    // Needle swings smoothly from left (-130°) to right (+40°)!
    const ang = -2.42 + 3.05 * (rate * rate * (3 - 2 * rate)) + 0.16 * settle;
    const c = Math.cos(ang), s = Math.sin(ang);

    // Draw bold bright-rimmed red needle pointer!
    for (let r = 0; r <= 44; r++) {
      const hw = 4.6 * (1 - (r / 44) * 0.72);
      const px = cx + c * r;
      const py = cy + s * r;
      for (let j = -Math.ceil(hw) - 1; j <= Math.ceil(hw) + 1; j++) {
        for (let i = -Math.ceil(hw) - 1; i <= Math.ceil(hw) + 1; i++) {
          const d = Math.hypot(i, j);
          if (d > hw + 1.4) continue;
          const tx = Math.round(px + i), ty = Math.round(py + j);
          if (tx >= 0 && tx < size && ty >= 0 && ty < size) {
            data[ty * size + tx] = d > hw - 0.2 ? BLACK : WHITE;
          }
        }
      }
    }

    // Metallic center pivot hub knob
    for (let j = -11; j <= 11; j++) {
      for (let i = -11; i <= 11; i++) {
        const d = Math.hypot(i, j);
        if (d > 10.6) continue;
        const tx = cx + i, ty = cy + j;
        if (d > 8.0) data[ty * size + tx] = BLACK;
        else data[ty * size + tx] = (i < -1 && j < -1) ? WHITE : (bayer[ty & 3][tx & 3] < (i + j > 4 ? 11 : 4.5) ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return speedometer_mono;
}
]);
