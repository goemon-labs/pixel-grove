window.pixelBatch("2771-mono",[
function(){
const peking_duck_mono = (() => {
  // 北京ダック　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.15;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(44);
  const rx = 30.0 * sc, ry = 15.8 * sc;

  const base = new Uint8Array(S * S);
  const duckMask = new Uint8Array(S * S); // 0 none, 1..255 density code

  // 1. Underside & lacquer-rimmed oval plate with white center
  for (let y = 20; y < S - 10; y++) {
    for (let x = 8; x < S - 8; x++) {
      const idx = y * S + x;
      const nxB = (x - cx) / (rx * 0.96), nyB = (y - (cy + 4.2 * sc)) / ry;
      const dB = nxB * nxB + nyB * nyB;
      if (dB <= 1.0 && y > cy + 3) {
        if (dB > 0.92) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (nyB > 0.7 || nxB > 0.5 ? 12.2 : 8.8) ? 2 : 1;
      }
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = Math.hypot(nx, ny);
      if (d <= 1.0) {
        if (d > 0.945 || (d > 0.805 && d < 0.84)) base[idx] = 2;
        else if (d >= 0.84) {
          // Dark crimson lacquer rim
          base[idx] = bayer[y & 3][x & 3] < (ny < 0 && nx < -0.2 ? 6.8 : 10.6) ? 2 : 1;
        } else {
          // Clean pale ivory plate interior
          base[idx] = bayer[y & 3][x & 3] < (ny > 0.35 || nx > 0.42 ? 1.8 : 0.0) ? 2 : 1;
        }
      }
    }
  }

  // 2. Folded stack of 3 thin pale Mandarin pancakes
  for (let p = 0; p < 3; p++) {
    const px0 = cx + (21 + p * 2.0 - 37) * sc;
    const py0 = oy(46 - p * 3.0);
    const prx = 10 * sc, pry = 6.2 * sc;
    for (let dy = -Math.ceil(pry) - 2; dy <= Math.ceil(pry) + 2; dy++) {
      for (let dx = -Math.ceil(prx) - 2; dx <= Math.ceil(prx) + 2; dx++) {
        const d = (dx / prx) ** 2 + (dy / pry) ** 2;
        if (d > 1.0) continue;
        const xi = Math.round(px0 + dx), yi = Math.round(py0 + dy);
        base[yi * S + xi] = d > 0.80 ? 2 : (bayer[yi & 3][xi & 3] < (dy > 4 ? 3.2 : 0.2) ? 2 : 1);
      }
    }
  }

  // 3. White julienned scallion strands with crisp dark outlines
  const scStrands = [
    [40, 44, 53, 50], [42, 41, 56, 46], [39, 47, 50, 52],
    [44, 43, 55, 51], [41, 45, 52, 48], [46, 42, 57, 45]
  ];
  for (let s = 0; s < scStrands.length; s++) {
    const [x0, y0, x1, y1] = scStrands[s];
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const px = Math.round(cx + (x0 + (x1 - x0) * u - 37) * sc);
      const py = Math.round(oy(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.4));
      base[(py - 2) * S + px] = 2;
      base[(py - 1) * S + px] = 1;
      base[py * S + px] = 1;
      base[(py + 1) * S + px] = 2;
    }
  }

  // 4. Eight overlapping glossy caramelized Peking duck slices
  const slices = [
    { cx: 24, cy: 32, rx: 9.5, ry: 5.5, rot: -0.25 },
    { cx: 34, cy: 29, rx: 10.5, ry: 5.8, rot: -0.1 },
    { cx: 45, cy: 30, rx: 10.0, ry: 5.6, rot: 0.18 },
    { cx: 53, cy: 34, rx: 8.8, ry: 5.0, rot: 0.35 },
    { cx: 28, cy: 36, rx: 9.8, ry: 5.4, rot: -0.15 },
    { cx: 39, cy: 35, rx: 10.2, ry: 5.5, rot: 0.08 },
    { cx: 48, cy: 38, rx: 9.2, ry: 4.8, rot: 0.25 },
    { cx: 33, cy: 40, rx: 9.0, ry: 4.6, rot: -0.05 }
  ];
  for (const sl of slices) {
    const ca = Math.cos(sl.rot), sa = Math.sin(sl.rot);
    const sCx = cx + (sl.cx - 37) * sc, sCy = oy(sl.cy);
    const srx = sl.rx * sc, sry = sl.ry * sc;
    for (let dy = -Math.ceil(sry) - 4; dy <= Math.ceil(sry) + 4; dy++) {
      for (let dx = -Math.ceil(srx) - 4; dx <= Math.ceil(srx) + 4; dx++) {
        const lx = (dx * ca + dy * sa) / srx;
        const ly = (-dx * sa + dy * ca) / sry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const xi = Math.round(sCx + dx), yi = Math.round(sCy + dy);
        const idx = yi * S + xi;
        if (d > 0.80) { base[idx] = 2; duckMask[idx] = 0; continue; }
        let dens = ly > 0.50 ? 4.2 : ly > 0.14 || lx > 0.42 ? 12.2 : ly < -0.12 && lx < 0.38 ? 8.2 : 10.2;
        base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
        duckMask[idx] = (ly < 0.12 && d < 0.78) ? 1 : 0;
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
    const shineX = -0.7 + (t / N) * 1.6;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (duckMask[i]) {
        const x = i % S;
        const uGlob = (x - cx) / (26.0 * sc);
        if (Math.abs(uGlob - shineX) < 0.17) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const wisps = [
      { bx: cx - 15, by: oy(23), h: 34, off: 0.4, amp: 4.0 },
      { bx: cx + 15, by: oy(24), h: 31, off: 3.1, amp: 3.6 }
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
return peking_duck_mono;
},
function(){
const fresh_spring_roll_mono = (() => {
  // 生春巻き　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const sc = 2.38;
  const ox = (x) => 80 + (x - 36) * sc;
  const oy = (y) => 80 + (y - 35) * sc;

  function drawRoll(rcx, rcy, tilt, len, rad, jiggleY, shineU) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const L = len * sc, R = rad * sc;
    const minX = Math.max(8, Math.floor(rcx - L - R - 4));
    const maxX = Math.min(S - 8, Math.ceil(rcx + L + R + 4));
    const minY = Math.max(8, Math.floor(rcy + jiggleY - L * 0.5 - R - 4));
    const maxY = Math.min(S - 8, Math.ceil(rcy + jiggleY + L * 0.5 + R + 4));

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const dx = px - rcx;
        const dy = py - (rcy + jiggleY);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -L || u > L) continue;
        const f = (u + L) / (2 * L);
        const nv = v / R;
        if (Math.abs(nv) > 1.0) continue;
        if (f > 0.85) {
          const cf = (f - 0.85) / 0.15;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        const idx = py * S + px;
        const isEdge = Math.abs(nv) > 0.88 || (f > 0.85 && Math.hypot((f - 0.85) / 0.15, nv) > 0.84);
        if (isEdge) { data[idx] = BLACK; continue; }

        // Pale translucent damp rice paper base
        let dens = nv > 0.55 ? 3.8 : nv > 0.22 ? 1.8 : 0.4;
        // Dark leafy herbs band along center-bottom
        const herbWave = Math.sin(u / sc * 0.45 + 1.0) * 0.18;
        if (nv > -0.20 + herbWave && nv < 0.65 && f > 0.12 && f < 0.88) {
          dens = nv > 0.30 ? 11.4 : (Math.cos(u / sc * 0.8) > 0.2 ? 6.2 : 9.0);
        }
        // Striped boiled shrimp segments visible through upper translucent wrapper
        const shPhase = (f - 0.18) * 3.0;
        if (nv < 0.12 && nv > -0.82 && f > 0.16 && f < 0.86) {
          const seg = Math.sin(shPhase * Math.PI * 2);
          if (seg > -0.55) {
            dens = seg < -0.15 ? 11.8 : nv < -0.45 ? 4.2 : 7.4;
          }
        }
        // Pale vermicelli veil stripe
        if (Math.abs(nv - 0.15) < 0.18 && Math.sin(u / sc * 1.1) > 0.32 && f > 0.12) dens = 0.0;
        // Sweeping wet rice-paper gloss highlight
        if ((Math.abs(f - shineU) < 0.10 && nv < 0.05 && nv > -0.82) || (Math.abs(nv + 0.68) < 0.10 && f > 0.08 && f < 0.84)) {
          dens = 0.0;
        }
        data[idx] = bayer[py & 3][px & 3] < clamp(dens, 0.0, 14.0) ? BLACK : WHITE;
      }
    }

    // Diagonal open cut face exposing shrimp, herbs & vermicelli
    const fx = rcx - L * ca;
    const fy = rcy + jiggleY - L * sa;
    const frx = R * 0.68;
    for (let dy = -Math.ceil(R) - 2; dy <= Math.ceil(R) + 2; dy++) {
      for (let dx = -Math.ceil(frx) - 2; dx <= Math.ceil(frx) + 2; dx++) {
        const nx = dx / frx, ny = dy / R;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const px = Math.round(fx + dx), py = Math.round(fy + dy);
        const idx = py * S + px;
        if (d > 0.82) { data[idx] = BLACK; continue; }
        let dens;
        if (d > 0.68) dens = 0.8; // crisp pale outer rice paper cut ring
        else if (ny < -0.05 && nx < 0.35) dens = Math.abs(nx) < 0.12 ? 12.2 : ny < -0.42 ? 4.4 : 7.8;
        else if (ny > 0.10 && nx > -0.45) dens = Math.sin(dx * 0.5 + dy * 0.5) > 0.2 ? 7.8 : 11.4;
        else dens = Math.sin(dx * 0.9 + dy * 0.7) > 0.0 ? 0.0 : 3.4;
        data[idx] = bayer[py & 3][px & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const j1 = Math.sin(phase * 2) * 1.4;
    const j2 = Math.cos(phase * 2) * 1.4;
    const shineU = 0.05 + (t / N) * 0.90;

    data.fill(0);
    drawRoll(ox(39), oy(25), -0.34, 19, 9.2, j1, shineU);
    drawRoll(ox(33), oy(44), -0.30, 19.5, 9.6, j2, (shineU + 0.35) % 0.95);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fresh_spring_roll_mono;
},
function(){
const gapao_rice_mono = (() => {
  // ガパオライス　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.15;
  const ox = (x) => cx + (x - 37) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const cy = oy(44), rx = 30.0 * sc, ry = 16.5 * sc;

  const base = new Uint8Array(S * S);

  // 1. Round ceramic plate
  for (let y = 26; y < S - 10; y++) {
    for (let x = 8; x < S - 8; x++) {
      const idx = y * S + x;
      const nxB = (x - cx) / (rx * 0.96), nyB = (y - (cy + 4.4 * sc)) / ry;
      const dB = nxB * nxB + nyB * nyB;
      if (dB <= 1.0 && y > cy + 3) {
        base[idx] = dB > 0.92 ? 2 : (bayer[y & 3][x & 3] < (nyB > 0.7 || nxB > 0.45 ? 9.8 : 4.5) ? 2 : 1);
      }
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) {
        if (d > 0.91) base[idx] = 2;
        else if (d > 0.72) base[idx] = bayer[y & 3][x & 3] < (ny > 0.1 || nx > 0.25 ? 2.4 : 0.4) ? 2 : 1;
        else base[idx] = 1;
      }
    }
  }

  // 2. Fluffy white jasmine rice dome on left
  for (let y = Math.round(oy(26)); y <= Math.round(oy(54)); y++) {
    for (let x = Math.round(ox(10)); x <= Math.round(ox(40)); x++) {
      const nx = (x - ox(24.5)) / (13.5 * sc), ny = (y - oy(40.5)) / (11.2 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.87) { base[idx] = 2; continue; }
      const g = Math.sin(x / sc * 1.45 + Math.cos(y / sc * 1.1)) + Math.cos(y / sc * 1.85 - x / sc * 0.4);
      base[idx] = (g < -1.08 || (ny > 0.45 && g < -0.5)) ? 2 : 1;
    }
  }

  // 3. Savory dark minced meat stir-fry on right
  for (let y = Math.round(oy(29)); y <= Math.round(oy(57)); y++) {
    for (let x = Math.round(ox(28)); x <= Math.round(ox(63)); x++) {
      const nx = (x - ox(46.5)) / (15.5 * sc), ny = (y - oy(44.5)) / (11.0 * sc);
      const bump = 0.1 * Math.sin(x / sc * 0.8 + y / sc * 0.5);
      const d = nx * nx + ny * ny;
      if (d > 1.0 + bump) continue;
      const idx = y * S + x;
      if (d > 0.87 + bump * 0.8) { base[idx] = 2; continue; }
      const tex = Math.sin(x / sc * 1.6 + y / sc * 1.2) * Math.cos(x / sc * 0.9 - y / sc * 1.7);
      let dens = ny > 0.52 ? 12.6 : tex > 0.55 ? 4.4 : tex > 0.1 ? 8.2 : tex < -0.55 ? 12.8 : 10.6;
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // Fresh Thai basil leaves nestled across meat
  const basil = [[42, 40], [50, 38], [55, 45], [46, 48], [39, 46], [52, 43]];
  for (const [bx0, by0] of basil) {
    const bx = ox(bx0), by = oy(by0);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const md = Math.abs(dx) / 8 + Math.abs(dy) / 6;
        if (md > 1.0) continue;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        if (md > 0.72) base[yi * S + xi] = 2;
        else base[yi * S + xi] = (Math.abs(dy) < 1 && dx < 3) ? 1 : (bayer[yi & 3][xi & 3] < 7.8 ? 2 : 1);
      }
    }
  }

  // 4. Crispy lacy-edged fried egg white perched atop rice
  const ex = ox(26), ey = oy(32);
  for (let y = Math.round(oy(19)); y <= Math.round(oy(44)); y++) {
    for (let x = Math.round(ox(11)); x <= Math.round(ox(42)); x++) {
      const nx = (x - ex) / (12.6 * sc), ny = (y - ey) / (9.2 * sc);
      const ang = Math.atan2(ny, nx);
      const lacy = 0.14 * Math.sin(ang * 7.0 + 0.5) + 0.08 * Math.cos(ang * 13.0);
      const d = Math.hypot(nx, ny);
      if (d > 1.0 + lacy) continue;
      const idx = y * S + x;
      if (d > 0.90 + lacy * 0.6) base[idx] = 2;
      else if (d > 0.78 + lacy * 0.4) base[idx] = bayer[y & 3][x & 3] < (ny > 0.1 ? 8.2 : 4.8) ? 2 : 1;
      else base[idx] = 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 1.4;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Plump glossy golden yolk jiggling softly on top of fried egg
    const yx = ex + 1, yy = ey - 3 + jiggle * 0.7;
    const yrx = 6.6 * sc, yry = (5.4 - jiggle * 0.15) * sc;
    for (let dy = -Math.ceil(yry) - 2; dy <= Math.ceil(yry) + 2; dy++) {
      for (let dx = -Math.ceil(yrx) - 2; dx <= Math.ceil(yrx) + 2; dx++) {
        const nx = dx / yrx, ny = dy / yry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const xi = Math.round(yx + dx), yi = Math.round(yy + dy);
        if (d > 0.80) { data[yi * S + xi] = BLACK; continue; }
        let dens = (ny > 0.42 || nx > 0.48) ? 7.6 : (ny < -0.1 && nx < 0.2 ? 2.4 : 4.6);
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.32) * 1.2) < 0.28) dens = 0.0;
        data[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE;
      }
    }

    // 2 curling white steam wisps
    const wisps = [
      { bx: ox(24), by: oy(22), h: 34, off: 0.2, amp: 4.0 },
      { bx: ox(48), by: oy(28), h: 36, off: 2.9, amp: 3.8 }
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
return gapao_rice_mono;
},
function(){
const stone_bibimbap_mono = (() => {
  // 石焼ビビンバ　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.18;
  const oy = (y) => 82 + (y - 35) * sc;
  const rimY = oy(36);
  const rx = 28.5 * sc, ry = 13.5 * sc;
  const botY = Math.round(oy(63));

  const base = new Uint8Array(S * S);

  // 1. Stone dolsot flared base ring
  const footTop = Math.round(oy(57));
  for (let y = footTop; y <= botY; y++) {
    const hw = (15.0 - (y - footTop) / sc * 0.4) * sc;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.90 || y >= botY - 2) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (u > 0.35 ? 13.5 : u < -0.35 ? 8.2 : 11.4) ? 2 : 1;
    }
  }

  // 2. Heavy black stone bowl body with crisp left vertical highlight
  const bodyBot = Math.round(oy(58));
  for (let y = Math.round(rimY); y <= bodyBot; y++) {
    const v = (y - rimY) / (bodyBot - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1)));
    const hw = Math.max(14.0 * sc, rx * (0.48 + 0.52 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const idx = y * S + x;
      if (Math.abs(u) > 0.945 || y >= bodyBot - 2) { base[idx] = 2; continue; }
      let dens = (v > 0.80 || u > 0.55) ? 13.8 : (u < -0.30 && v < 0.72 ? 9.2 : 11.6);
      if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.65) dens = 1.6; // bold crisp rim sheen
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 3. Thick black stone bowl lip rim oval
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d > 0.76) {
        if (d > 0.93 || d < 0.80) base[y * S + x] = 2;
        else base[y * S + x] = bayer[y & 3][x & 3] < ((ny < -0.15 || nx < -0.25) ? 3.5 : 10.6) ? 2 : 1;
      }
    }
  }

  // 4. Five distinct radial namul wedges inside
  const irx = rx * 0.84, iry = ry * 0.83;
  for (let y = Math.round(rimY - iry - 2); y <= Math.round(rimY + iry + 2); y++) {
    for (let x = Math.round(cx - irx - 2); x <= Math.round(cx + irx + 2); x++) {
      const nx = (x - cx) / irx, ny = (y - rimY) / iry;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const idx = y * S + x;
      if (d > 0.89) { base[idx] = 2; continue; }
      const ang = Math.atan2(ny, nx);
      const tx = Math.sin(x / sc * 1.6 + y / sc * 0.7);
      let dens;
      if (ang >= -Math.PI && ang < -1.8) dens = tx > 0.2 ? 3.2 : 6.4; // carrot julienne
      else if (ang >= -1.8 && ang < -0.55) dens = tx > 0.15 ? 7.6 : 11.4; // spinach
      else if (ang >= -0.55 && ang < 0.75) dens = tx > 0.35 ? 6.0 : 10.8; // mushroom/beef
      else if (ang >= 0.75 && ang < 2.0) dens = tx > 0.2 ? 7.2 : 12.6; // spicy kimchi/sauce
      else dens = tx > -0.2 ? 0.4 : 2.8; // crisp pale bean sprouts & rice
      // Fine dark radial wedge divider
      if (Math.abs(ang + 1.8) < 0.06 || Math.abs(ang + 0.55) < 0.06 || Math.abs(ang - 0.75) < 0.06 || Math.abs(ang - 2.0) < 0.06) {
        dens = 14.5;
      }
      base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  // 5. Gochujang dollop ring around central yolk
  for (let dy = -14; dy <= 14; dy++) {
    for (let dx = -22; dx <= 22; dx++) {
      const d = (dx / (9.2 * sc)) ** 2 + (dy / (5.4 * sc)) ** 2;
      if (d <= 1.0 && d > 0.50) {
        const xi = Math.round(cx + dx), yi = Math.round(rimY + dy - 2);
        base[yi * S + xi] = (d > 0.90) ? 2 : (bayer[yi & 3][xi & 3] < (Math.sin(dx * 0.35 + dy * 0.4) > 0.1 ? 8.6 : 12.0) ? 2 : 1);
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
    const jiggle = Math.sin(phase * 2) * 1.2;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Plump glossy raw egg yolk bobbing in the center
    const yy = rimY - 2 + jiggle * 0.6;
    const yrx = 7.2 * sc, yry = 5.0 * sc;
    for (let dy = -Math.ceil(yry) - 2; dy <= Math.ceil(yry) + 2; dy++) {
      for (let dx = -Math.ceil(yrx) - 2; dx <= Math.ceil(yrx) + 2; dx++) {
        const nx = dx / yrx, ny = dy / yry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const xi = Math.round(cx + dx), yi = Math.round(yy + dy);
        if (d > 0.80) { data[yi * S + xi] = BLACK; continue; }
        let dens = (ny > 0.42 || nx > 0.45) ? 6.8 : (ny < -0.1 && nx < 0.25 ? 1.8 : 3.8);
        if (Math.hypot((nx + 0.35) * 1.1, (ny + 0.30) * 1.2) < 0.28) dens = 0.0;
        data[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE;
      }
    }

    // 4 sizzling curling white steam wisps
    const wisps = [
      { bx: cx - 41, by: oy(28), h: 36, off: 0.0, amp: 4.5 },
      { bx: cx - 13, by: oy(22), h: 38, off: 1.8, amp: 5.0 },
      { bx: cx + 17, by: oy(23), h: 35, off: 3.6, amp: 4.6 },
      { bx: cx + 41, by: oy(29), h: 33, off: 5.0, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.72 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 14) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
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
return stone_bibimbap_mono;
},
function(){
const tteokbokki_dish_mono = (() => {
  // トッポッキ　12fps・48コマ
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
  const sc = 2.28;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 82 + (y - 36) * sc;

  const base = new Uint8Array(S * S);

  // 1. Thick organic pool of dark red-orange gochujang sauce
  const pcy = oy(44);
  for (let y = Math.round(oy(24)); y <= Math.round(oy(62)); y++) {
    for (let x = Math.round(ox(7)); x <= Math.round(ox(65)); x++) {
      const nx = (x - cx) / (26.5 * sc), ny = (y - pcy) / (14.5 * sc);
      const lump = 0.08 * Math.sin(Math.atan2(ny, nx) * 7.0);
      const d = nx * nx + ny * ny;
      if (d > 1.0 + lump) continue;
      const idx = y * S + x;
      if (d > 0.90 + lump * 0.8) base[idx] = 2;
      else {
        const dens = (ny > 0.45 || d > 0.78) ? 12.6 : (ny > 0.12 || nx > 0.45 ? 10.2 : (ny < -0.25 && nx < 0.2 ? 6.4 : 8.6));
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  function drawFishCake(fx, fy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rx0 = ox(fx), ry0 = oy(fy);
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const lx = (dx * ca + dy * sa) / sc, ly = (-dx * sa + dy * ca) / sc;
        if (ly < -5 || ly > 6) continue;
        const halfW = (ly + 5) * 0.82;
        if (Math.abs(lx) > halfW) continue;
        const xi = Math.round(rx0 + dx), yi = Math.round(ry0 + dy);
        if (ly > 5.0 || ly < -4.0 || Math.abs(lx) > halfW - 1.0) base[yi * S + xi] = 2;
        else base[yi * S + xi] = bayer[yi & 3][xi & 3] < (ly > 2.2 ? 6.2 : 3.2) ? 2 : 1;
      }
    }
  }

  function drawTteok(x0, y0, x1, y1, r) {
    const sx0 = ox(x0), sy0 = oy(y0), sx1 = ox(x1), sy1 = oy(y1);
    const dx = sx1 - sx0, dy = sy1 - sy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const R = r * sc;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = sx0 + ux * s, py = sy0 + uy * s;
      for (let w = -R; w <= R; w += 0.6) {
        const nw = w / R;
        const xi = Math.round(px + nx * w), yi = Math.round(py + ny * w);
        const idx = yi * S + xi;
        if (Math.abs(nw) > 0.80) { base[idx] = 2; continue; }
        const isSauce = nw > 0.34 || (nw < -0.15 && Math.sin(s / sc * 0.45) > 0.52);
        let dens = nw < -0.30 ? 0.0 : nw < 0.22 ? 1.4 : 4.2;
        if (isSauce) dens = nw > 0.62 ? 10.6 : 7.8;
        base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
      }
    }
    for (let dy2 = -Math.ceil(R); dy2 <= Math.ceil(R); dy2++) {
      for (let dx2 = -Math.ceil(R); dx2 <= Math.ceil(R); dx2++) {
        const d = Math.hypot(dx2, dy2);
        if (d > R) continue;
        const xi = Math.round(sx0 + dx2), yi = Math.round(sy0 + dy2);
        base[yi * S + xi] = d > R - 2.2 ? 2 : (bayer[yi & 3][xi & 3] < (d > R - 4.2 ? 3.0 : 0.0) ? 2 : 1);
      }
    }
    for (let dy2 = -Math.ceil(R); dy2 <= Math.ceil(R); dy2++) {
      for (let dx2 = -Math.ceil(R); dx2 <= Math.ceil(R); dx2++) {
        const d = Math.hypot(dx2, dy2);
        if (d > R || d < R - 2.2) continue;
        base[Math.round(sy1 + dy2) * S + Math.round(sx1 + dx2)] = 2;
      }
    }
  }

  drawFishCake(46, 36, 0.35);
  drawFishCake(21, 41, -0.45);
  drawTteok(19, 34, 34, 29, 4.2);
  drawTteok(32, 31, 47, 36, 4.4);
  drawTteok(24, 46, 40, 40, 4.5);
  drawTteok(38, 49, 55, 43, 4.4);
  drawTteok(16, 49, 32, 52, 4.3);

  const scs = [[28, 34], [38, 35], [44, 44], [26, 47], [35, 44], [50, 39], [21, 39]];
  for (const [sx0, sy0] of scs) {
    const sx = Math.round(ox(sx0)), sy = Math.round(oy(sy0));
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 1.5) base[(sy + dy) * S + (sx + dx)] = 1;
        else if (d <= 2.9) base[(sy + dy) * S + (sx + dx)] = 2;
      }
    }
  }

  const bubbles = [[15, 44, 0.0], [54, 49, 1.8], [32, 56, 3.3], [41, 29, 4.8]];
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (const [bx0, by0, off] of bubbles) {
      const p = Math.sin(phase * 2 + off);
      if (p > 0.15) {
        const bx = Math.round(ox(bx0)), by = Math.round(oy(by0));
        const r = p > 0.58 ? 4 : 2.5;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r - 1.2) plot(bx + dx, by + dy, WHITE);
            else if (d <= r) plot(bx + dx, by + dy, BLACK);
          }
        }
      }
    }

    const wisps = [
      { bx: ox(24), by: oy(24), h: 35, off: 0.2, amp: 4.5 },
      { bx: ox(37), by: oy(21), h: 37, off: 2.5, amp: 4.8 },
      { bx: ox(50), by: oy(26), h: 32, off: 4.5, amp: 4.0 }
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
return tteokbokki_dish_mono;
},
function(){
const pad_thai_mono = (() => {
  // パッタイ　12fps・48コマ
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
  const sc = 2.18;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 84 + (y - 38) * sc;
  const ncy = oy(44);

  const base = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S);

  // 1. Heaped tamarind noodle mound base
  for (let y = Math.round(oy(25)); y <= Math.round(oy(61)); y++) {
    for (let x = Math.round(ox(7)); x <= Math.round(ox(64)); x++) {
      const nx = (x - ox(35)) / (26.0 * sc), ny = (y - ncy) / (15.5 * sc);
      const lump = 0.08 * Math.sin(x / sc * 0.5) + 0.06 * Math.cos(y / sc * 0.7);
      const d = nx * nx + ny * ny;
      if (d <= 1.0 + lump) {
        base[y * S + x] = d > 0.88 + lump * 0.8 ? 2 : (bayer[y & 3][x & 3] < (ny > 0.4 ? 10.6 : 6.4) ? 2 : 1);
      }
    }
  }

  // 2. Sculptural flat rice noodle ribbons separated by crisp dark sauce creases
  const strands = [
    [-18, 4, -8, -4, 4, 4, 15, -2],
    [-16, -2, -5, -10, 6, -3, 18, -8],
    [-12, -8, -2, -15, 10, -8, 17, -2],
    [-19, 8, -7, 3, 5, 10, 18, 5],
    [-11, 10, 0, 4, 11, 11, 20, 6],
    [-7, -12, 2, -16, 11, -10, 18, -4],
    [-16, 2, -4, -6, 7, 2, 19, -3],
    [-10, 5, 2, -1, 12, 6, 21, 1],
    [-18, -1, -10, -8, -1, -2, 8, -7],
    [-14, 9, -4, 2, 6, 9, 16, 4],
    [-5, -5, 4, -12, 13, -4, 21, 1],
    [-13, 12, -2, 7, 9, 12, 18, 7]
  ];
  for (let s = 0; s < strands.length; s++) {
    const a = strands[s];
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, mu = 1 - u;
      const x = Math.round(ox(35) + (mu*mu*mu*a[0] + 3*mu*mu*u*a[2] + 3*mu*u*u*a[4] + u*u*u*a[6]) * sc);
      const y = Math.round(ncy + (mu*mu*mu*a[1] + 3*mu*mu*u*a[3] + 3*mu*u*u*a[5] + u*u*u*a[7]) * sc);
      for (let dy = -3; dy <= 4; dy++) {
        const yi = y + dy;
        const idx = yi * S + x;
        if (dy === -3 || dy === 4) base[idx] = 2;
        else {
          const dens = dy >= 2 ? 6.2 : dy >= 0 ? 1.8 : 0.0;
          base[idx] = bayer[yi & 3][x & 3] < dens ? 2 : 1;
          sheenMask[idx] = dy <= 0 ? 1 : 0;
        }
      }
    }
  }

  // 3. Crisp white curved bean sprouts
  const sprouts = [[17, 46, 24, 52], [35, 36, 43, 39], [28, 52, 36, 55], [47, 44, 52, 50]];
  for (const [x0, y0, x1, y1] of sprouts) {
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const px = Math.round(ox(x0 + (x1 - x0) * u));
      const py = Math.round(oy(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.8));
      base[(py - 2) * S + px] = 2;
      base[(py - 1) * S + px] = 1;
      base[py * S + px] = 1;
      base[(py + 1) * S + px] = 2;
      sheenMask[py * S + px] = 0;
    }
  }

  // 4. Two plump curled striped shrimp crowning the mound (2-pass so interior isn't erased!)
  function drawShrimp(sx0, sy0, rot) {
    const scx = ox(sx0), scy = oy(sy0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a <= 60; a++) {
        const u = a / 60;
        const ang = -0.5 + u * Math.PI * 1.45;
        const rr = (6.2 - u * 1.4) * sc;
        const w = (3.2 - u * 1.6) * sc + (pass === 0 ? 1.8 : 0);
        const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
        const px = scx + lx * ca - ly * sa, py = scy + lx * sa + ly * ca;
        const ri = Math.ceil(w + 1);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) > w) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            const idx = yi * S + xi;
            sheenMask[idx] = 0;
            if (pass === 0) {
              base[idx] = 2;
            } else {
              const stripe = Math.sin(u * 18.0) < -0.58;
              const dens = stripe ? 12.2 : dy > 2.2 ? 9.0 : dy < -1.5 ? 0.6 : 4.2;
              base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
            }
          }
        }
      }
    }
  }
  drawShrimp(26, 36, -0.3);
  drawShrimp(43, 33, 0.8);

  // 5. Crushed peanuts
  const nuts = [[24, 43], [31, 41], [38, 47], [44, 41], [29, 48], [34, 34], [21, 49]];
  for (const [nx0, ny0] of nuts) {
    const px = Math.round(ox(nx0)), py = Math.round(oy(ny0));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        base[(py + dy) * S + (px + dx)] = (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? 2 : 1;
      }
    }
  }

  // 6. Fresh juicy lime wedge tucked front-right
  const lx = ox(55), ly = oy(51), lR = 7.8 * sc;
  for (let dy = -Math.ceil(lR); dy <= Math.ceil(lR); dy++) {
    for (let dx = -Math.ceil(lR); dx <= Math.ceil(lR); dx++) {
      const d = Math.hypot(dx, dy);
      if (d > lR || dy < -0.5 * dx - 3.0) continue;
      const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
      const idx = yi * S + xi;
      sheenMask[idx] = 0;
      if (d > lR - 2.0 || Math.abs(dy + 0.5 * dx + 3.0) < 1.8) base[idx] = 2;
      else if (d > lR - 4.5) base[idx] = bayer[yi & 3][xi & 3] < 9.5 ? 2 : 1;
      else {
        const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.16;
        base[idx] = spoke ? 1 : (bayer[yi & 3][xi & 3] < 2.0 ? 2 : 1);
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

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (sheenMask[i]) {
        const x = i % S;
        if (Math.abs(x - shineX) < 7.5) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    const wisps = [
      { bx: ox(24), by: oy(25), h: 34, off: 0.3, amp: 4.2 },
      { bx: ox(37), by: oy(22), h: 36, off: 2.6, amp: 4.5 },
      { bx: ox(49), by: oy(26), h: 32, off: 4.5, amp: 3.8 }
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
return pad_thai_mono;
},
function(){
const tom_yum_soup_mono = (() => {
  // トムヤムクン　12fps・48コマ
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
  const rimY = oy(36);
  const rx = 27.5 * sc, ry = 12.2 * sc;
  const botY = Math.round(oy(63));
  const srx = rx * 0.88, sry = ry * 0.85;

  const base = new Uint8Array(S * S);
  const soupMask = new Uint8Array(S * S);

  // 1. Foot ring & white ceramic soup bowl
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

  const mush = [[cx - 13 * sc, rimY - 2 * sc], [cx + 12 * sc, rimY + 3 * sc]];
  const herbs = [[cx - 6 * sc, rimY + 4 * sc], [cx + 10 * sc, rimY - 4 * sc], [cx - 2 * sc, rimY - 6 * sc]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    for (let i = 0; i < base.length; i++) {
      if (soupMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        const rip = Math.sin(Math.sqrt(d) * 13.0 - phase * 2.0);
        let dens = d > 0.86 ? 13.4 : rip > 0.45 && d < 0.78 ? 6.2 : rip < -0.4 ? 11.4 : 9.0;
        if (Math.hypot(nx + 0.45, ny - 0.1) < 0.14 && rip > 0.1) dens = 0.0;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      } else {
        const v = base[i];
        data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Pale floating sliced mushrooms
    for (const [mx, my] of mush) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = (dx * dx) / 81 + (dy * dy) / 49;
          if (d > 1.0) continue;
          const xi = Math.round(mx + dx), yi = Math.round(my + dy);
          plot(xi, yi, d > 0.72 ? BLACK : (bayer[yi & 3][xi & 3] < (dy > 2 ? 3.2 : 0.0) ? BLACK : WHITE));
        }
      }
    }

    // Big plump curled striped shrimp hero bobbing center-right (2-pass crisp outline!)
    const bob = Math.sin(phase) * 1.1;
    const scx = cx + 4, scy = rimY + 2 + bob;
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a <= 72; a++) {
        const u = a / 72;
        const ang = -0.7 + u * Math.PI * 1.48;
        const rr = (8.4 - u * 1.8) * sc;
        const w = (4.0 - u * 1.8) * sc + (pass === 0 ? 2.0 : 0);
        const px = scx + Math.cos(ang) * rr;
        const py = scy + Math.sin(ang) * rr * 0.65;
        const ri = Math.ceil(w + 1);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) > w) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (pass === 0) {
              plot(xi, yi, BLACK);
            } else {
              const stripe = Math.sin(u * 18.0) < -0.55;
              let dens = stripe ? 12.0 : dy > 2.2 ? 8.8 : dy < -1.8 ? 0.6 : 4.2;
              if (u > 0.22 && u < 0.42 && dy < -1.6) dens = 0.0;
              plot(xi, yi, bayer[yi & 3][xi & 3] < dens ? BLACK : WHITE);
            }
          }
        }
      }
    }

    // Cilantro herb sprigs
    for (const [hx0, hy0] of herbs) {
      const hx = Math.round(hx0), hy = Math.round(hy0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const md = Math.abs(dx) / 4 + Math.abs(dy) / 3;
          if (md <= 0.65) plot(hx + dx, hy + dy, WHITE);
          else if (md <= 1.0) plot(hx + dx, hy + dy, BLACK);
        }
      }
    }

    // 3 curling white woodcut steam wisps
    const wisps = [
      { bx: cx - 26, by: rimY - ry - 4, h: 38, off: 0.0, amp: 4.5 },
      { bx: cx,      by: rimY - ry - 10, h: 40, off: 2.2, amp: 5.0 },
      { bx: cx + 26, by: rimY - ry - 2, h: 34, off: 4.3, amp: 4.0 }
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
return tom_yum_soup_mono;
},
function(){
const butter_chicken_curry_mono = (() => {
  // バターチキンカレー　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.22;
  const oy = (y) => 84 + (y - 36) * sc;
  const rimY = oy(36);
  const rx = 25.0 * sc, ry = 11.4 * sc;
  const botY = Math.round(oy(61));
  const crx = rx * 0.85, cry = ry * 0.83;

  const base = new Uint8Array(S * S);

  // 1. Two curved hammered-silver loop side handles
  for (const side of [-1, 1]) {
    for (let a = -72; a <= 72; a += 2) {
      const ang = (a * Math.PI) / 180;
      const hx = cx + side * (25.2 + Math.cos(ang) * 4.5) * sc;
      const hy = oy(41 + Math.sin(ang) * 5.2);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const xi = Math.round(hx + dx), yi = Math.round(hy + dy);
          if (Math.hypot(dx, dy) > 3.0) continue;
          base[yi * S + xi] = Math.hypot(dx, dy) > 1.7 ? 2 : (a < 0 ? 1 : (bayer[yi & 3][xi & 3] < 6.0 ? 2 : 1));
        }
      }
    }
  }

  // 2. Round gleaming hammered silver karahi pot body
  for (let y = Math.round(rimY); y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = Math.max(10.5 * sc, rx * (0.40 + 0.60 * curve));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.0 * sc + 4.0 * sc * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const idx = y * S + x;
      if (Math.abs(u) > 0.945 || y > botArc - 2.6) { base[idx] = 2; continue; }
      const ham = Math.sin(x / sc * 0.8 + y / sc * 0.9) * Math.cos(x / sc * 0.6 - y / sc * 0.7);
      let dens = (v > 0.82 || u > 0.54) ? 10.6 : (u > 0.16 || v > 0.65 ? 6.8 : (u < -0.25 ? 2.6 : 4.6));
      if (u > -0.68 && u < -0.50 && v > 0.15 && v < 0.72) dens = 0.0; // crisp metal specular streak
      else if (ham > 0.58) dens -= 1.8;
      else if (ham < -0.62) dens += 2.0;
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
    }
  }

  // 3. Silver pot rim collar + velvety orange butter chicken curry pool
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      const idx = y * S + x;
      if (d <= 1.0 && d > 0.79) {
        if (d > 0.93 || d < 0.82) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < ((nx < -0.15 || ny < -0.2) ? 0.0 : (ny > 0.2 && nx > 0.3 ? 6.8 : 2.2)) ? 2 : 1;
      }
      const cnx = (x - cx) / crx, cny = (y - rimY) / cry;
      const cd = cnx * cnx + cny * cny;
      if (cd <= 1.0) {
        if (cd > 0.90) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (cny > 0.35 || cnx > 0.45 ? 10.6 : cnx < -0.15 && cny < 0.1 ? 6.4 : 8.6) ? 2 : 1;
      }
    }
  }

  // 4. Tender roasted chicken chunks peeking above curry
  const chunks = [[cx - 11 * sc, rimY - 2 * sc], [cx + 10 * sc, rimY + 2 * sc], [cx - 4 * sc, rimY + 5 * sc], [cx + 12 * sc, rimY - 3 * sc]];
  for (const [kx, ky] of chunks) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = (dx * dx) / 64 + (dy * dy) / 36;
        if (d > 1.0) continue;
        const xi = Math.round(kx + dx), yi = Math.round(ky + dy);
        base[yi * S + xi] = d > 0.70 ? 2 : (bayer[yi & 3][xi & 3] < (dy > 1 ? 5.6 : 2.2) ? 2 : 1);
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
    const rot = Math.sin(phase) * 0.16;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Iconic pure-white fresh cream spiral gently wobbling in the center (ink-rimmed!)
    for (let s = 0; s <= 180; s++) {
      const u = s / 180;
      const ang = u * Math.PI * 3.8 + rot;
      const rad = u * 0.72;
      const sx = cx + Math.cos(ang) * rad * crx;
      const sy = rimY + Math.sin(ang) * rad * cry;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7 && dx * dx + dy * dy >= 3.2) plot(sx + dx, sy + dy, BLACK);
        }
      }
    }
    for (let s = 0; s <= 180; s++) {
      const u = s / 180;
      const ang = u * Math.PI * 3.8 + rot;
      const rad = u * 0.72;
      const sx = cx + Math.cos(ang) * rad * crx;
      const sy = rimY + Math.sin(ang) * rad * cry;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.3) plot(sx + dx, sy + dy, WHITE);
        }
      }
    }

    // 2 curling white steam wisps
    const wisps = [
      { bx: cx - 18, by: rimY - ry - 6, h: 36, off: 0.2, amp: 4.5 },
      { bx: cx + 18, by: rimY - ry - 8, h: 34, off: 3.1, amp: 4.0 }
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
return butter_chicken_curry_mono;
},
function(){
const kimchi_dish_mono = (() => {
  // 白菜キムチ　12fps・48コマ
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
  const oy = (y) => 82 + (y - 36) * sc;

  const base = new Uint8Array(S * S);
  const sheenMask = new Uint8Array(S * S); // 1 glossable chili surface

  function addFold(fcx, fcy, frx, fry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const sx = ox(fcx), sy = oy(fcy);
    const rx = frx * sc, ry = fry * sc;
    for (let dy = -Math.ceil(ry) - 8; dy <= Math.ceil(ry) + 8; dy++) {
      for (let dx = -Math.ceil(rx) - 8; dx <= Math.ceil(rx) + 8; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ruff = 0.16 * Math.sin(Math.atan2(ly, lx) * 5.0 + 0.5);
        const d = Math.pow(Math.abs(lx), 2.3) + Math.pow(Math.abs(ly), 2.0);
        if (d > 1.0 + ruff) continue;
        const xi = Math.round(sx + dx), yi = Math.round(sy + dy);
        if (xi < 6 || xi >= S - 6 || yi < 6 || yi >= S - 6) continue;
        const idx = yi * S + xi;
        if (d > 0.85 + ruff * 0.85) { base[idx] = 2; sheenMask[idx] = 0; continue; }
        // Broad crunchy pale cream cabbage rib running cleanly through each leaf!
        if (Math.abs(ly + 0.05) < 0.34 && lx > -0.78 && lx < 0.35) {
          const isEdge = Math.abs(ly + 0.05) > 0.27;
          base[idx] = isEdge ? 2 : (bayer[yi & 3][xi & 3] < (Math.abs(ly + 0.05) < 0.18 ? 0.0 : 2.6) ? 2 : 1);
          sheenMask[idx] = 0;
        } else {
          const dens = ly > 0.50 ? 12.6 : ly > 0.16 || lx > 0.48 ? 10.2 : ly < -0.15 && lx < 0.25 ? 7.2 : 8.8;
          base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          sheenMask[idx] = ly < 0.18 ? 1 : 0;
        }
      }
    }
  }

  addFold(23, 45, 14.5, 8.2, -0.30);
  addFold(47, 45, 14.5, 8.2, 0.28);
  addFold(36, 31, 16.0, 8.5, -0.10);
  addFold(28, 38, 13.8, 7.6, 0.22);
  addFold(43, 39, 13.5, 7.4, -0.22);
  addFold(35, 48, 15.8, 7.6, 0.05);
  addFold(35, 24, 12.2, 6.2, 0.14);

  // Chunky fresh green chive cut ribbons (crisp pale core with dark edge)
  const chives = [
    [18, 38, 32, 31],
    [34, 46, 51, 39],
    [25, 27, 42, 23],
    [26, 49, 41, 44]
  ];
  for (const [x0, y0, x1, y1] of chives) {
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const px = Math.round(ox(x0 + (x1 - x0) * u));
      const py = Math.round(oy(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.2));
      for (let dy = -3; dy <= 3; dy++) {
        const idx = (py + dy) * S + px;
        sheenMask[idx] = 0;
        base[idx] = (Math.abs(dy) >= 2 || dy === 0) ? (Math.abs(dy) >= 2 ? 2 : 1) : (bayer[(py + dy) & 3][px & 3] < (dy > 0 ? 11.2 : 5.4) ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = ox(12) + (t / N) * 48 * sc;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (sheenMask[i]) {
        const x = i % S;
        if (Math.abs(x - sheenX) < 5.5) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kimchi_dish_mono;
},
function(){
const kebab_sandwich_mono = (() => {
  // ケバブサンド　12fps・48コマ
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80;
  const sc = 2.28;
  const ox = (x) => cx + (x - 36) * sc;
  const oy = (y) => 84 + (y - 38) * sc;

  const base = new Uint8Array(S * S);

  // 1. Back toasted pita arc peeking behind fillings
  for (let y = Math.round(oy(18)); y <= Math.round(oy(50)); y++) {
    for (let x = Math.round(ox(8)); x <= Math.round(ox(64)); x++) {
      const nx = (x - cx) / (25.5 * sc), ny = (y - oy(36)) / (14.5 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0 || ny > 0.3) continue;
      const idx = y * S + x;
      if (d > 0.90) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (nx > 0.45 ? 5.8 : 3.2) ? 2 : 1;
    }
  }

  // 2. Shredded crisp cabbage
  for (let y = Math.round(oy(21)); y <= Math.round(oy(40)); y++) {
    for (let x = Math.round(ox(12)); x <= Math.round(ox(60)); x++) {
      const nx = (x - cx) / (22.8 * sc), ny = (y - oy(33)) / (10.5 * sc);
      const ruff = 0.14 * Math.sin(x / sc * 0.9 + y / sc * 0.5);
      const d = nx * nx + ny * ny;
      if (d > 1.0 + ruff) continue;
      const idx = y * S + x;
      if (d > 0.87 + ruff * 0.8) base[idx] = 2;
      else base[idx] = bayer[y & 3][x & 3] < (Math.sin(x / sc * 1.2 + y / sc) > 0.05 ? 2.2 : 5.4) ? 2 : 1;
    }
  }

  // 3. Two plump tomato slices
  for (const tx of [24, 48]) {
    const tcx = ox(tx), tcy = oy(29);
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const d = (dx * dx) / 289 + (dy * dy) / 196;
        if (d > 1.0) continue;
        const xi = Math.round(tcx + dx), yi = Math.round(tcy + dy);
        base[yi * S + xi] = d > 0.78 ? 2 : (bayer[yi & 3][xi & 3] < ((dx < -2 && dy < -2) ? 1.8 : 8.6) ? 2 : 1);
      }
    }
  }

  // 4. Roasted shaved dark kebab meat ribbons
  const strips = [
    [22, 31, 35, 25], [30, 27, 44, 32], [20, 36, 36, 33],
    [34, 34, 52, 30], [26, 25, 39, 28], [38, 36, 51, 36]
  ];
  for (const [x0, y0, x1, y1] of strips) {
    for (let i = 0; i <= 38; i++) {
      const u = i / 38;
      const px = Math.round(ox(x0 + (x1 - x0) * u));
      const py = Math.round(oy(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.4));
      for (let dy = -4; dy <= 4; dy++) {
        const idx = (py + dy) * S + px;
        if (Math.abs(dy) >= 3) base[idx] = 2;
        else base[idx] = bayer[(py + dy) & 3][px & 3] < (dy > 0 ? 12.2 : dy < -1 ? 7.8 : 9.8) ? 2 : 1;
      }
    }
  }

  // 5. Front toasted half-circle pita pocket with organic char spots
  const chars = [[22, 48, 3.2], [38, 54, 3.8], [50, 46, 3.0], [30, 56, 2.6], [45, 51, 2.4]];
  for (let y = Math.round(oy(34)); y <= Math.round(oy(64)); y++) {
    for (let x = Math.round(ox(8)); x <= Math.round(ox(64)); x++) {
      const nx = (x - cx) / (26.2 * sc), ny = (y - oy(36.0)) / (26.2 * sc);
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const lip = oy(36.5) + 3.2 * sc * (1.0 - nx * nx);
      if (y < lip - 2.0) continue;
      const idx = y * S + x;
      if (y < lip + 1.2 || d > 0.92) { base[idx] = 2; continue; }
      let dens = (y > oy(54) || nx > 0.58) ? 5.8 : (nx < -0.25 && y < oy(50) ? 1.8 : 3.4);
      if (y < lip + 5.2) dens = 0.0; // crisp pale folded pocket rim
      for (const [bx, by, br] of chars) {
        const bd = Math.hypot((x - ox(bx)) * 0.8, y - oy(by));
        if (bd < br * sc * 0.52) dens = 10.6;
        else if (bd < br * sc) dens = Math.max(dens, 6.2);
      }
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 13.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) data[yi * S + xi] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenU = -0.6 + (t / N) * 1.2;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Thick glossy creamy white yogurt-garlic zigzag sauce ribbon across meat
    for (let x = Math.round(ox(20)); x <= Math.round(ox(52)); x++) {
      const u = (x - cx) / (16.0 * sc);
      const sy = Math.round(oy(31) + Math.sin(u * 9.5) * 3.8 * sc);
      const isGloss = Math.abs(u - sheenU) < 0.25;
      plot(x, sy - 3, BLACK);
      plot(x, sy - 2, WHITE);
      plot(x, sy - 1, WHITE);
      plot(x, sy, isGloss ? WHITE : (bayer[sy & 3][x & 3] < 1.2 ? BLACK : WHITE));
      plot(x, sy + 1, BLACK);
    }

    // 2 curling white steam wisps
    const wisps = [
      { bx: ox(28), by: oy(20), h: 32, off: 0.3, amp: 4.0 },
      { bx: ox(44), by: oy(21), h: 30, off: 3.0, amp: 3.6 }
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
return kebab_sandwich_mono;
}
]);
