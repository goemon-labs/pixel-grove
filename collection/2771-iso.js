window.pixelBatch("2771-iso",[
function(){
const peking_duck_iso = (() => {
  // 北京ダック　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#261216",
    "#4c1218", "#881e22", "#c2342e", "#e0b24a", "#c4c6d0", "#ebe8e2",
    "#3e120c", "#702010", "#a43614", "#d6601e", "#ffde94", "#b0765c",
    "#b0b0be", "#e4e0d6", "#fcf8ee",
    "#8e9e96", "#f6faf4", "#449e3c",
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
    const shineX = -0.7 + (t / N) * 1.4;
    const cx = 41, cy = 48;
    const rx = 32.5, ry = 18.8;

    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 6); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.0)) / ry;
        if (nx * nx + ny * ny <= 1.0) put(x, y, (ny > 0.72 || nx > 0.5) ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.87) c = (ny < 0.0 || nx < -0.25) ? 4 : 3;
        else if (d > 0.82) c = 5;
        else if (ny > 0.25 || nx > 0.3) c = 6;
        put(x, y, c);
      }
    }

    for (let p = 0; p < 3; p++) {
      const px0 = 23 + p * 2.2, py0 = 51 - p * 3.4;
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = (dx / 11) ** 2 + (dy / 6.8) ** 2;
          if (d <= 1.0) put(px0 + dx, py0 + dy, (d > 0.84 || dy > 2.4) ? 14 : (dy < -1.4 && dx < 3) ? 16 : 15);
        }
      }
    }

    // Crisp julienned white scallions with deeper shadow contrast & bright green tips!
    const scs = [
      [44, 48, 59, 55], [47, 45, 62, 51], [43, 52, 56, 58],
      [49, 47, 61, 56], [45, 49, 58, 53], [51, 46, 63, 50]
    ];
    for (let s = 0; s < scs.length; s++) {
      const [x0, y0, x1, y1] = scs[s];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.6;
        put(px, py + 1.2, 17);
        put(px, py, u > 0.65 ? 19 : 18);
      }
    }

    const slices = [
      { cx: 26, cy: 35, rx: 10.6, ry: 6.2, rot: -0.25 },
      { cx: 38, cy: 31, rx: 11.6, ry: 6.5, rot: -0.1 },
      { cx: 50, cy: 33, rx: 11.0, ry: 6.2, rot: 0.18 },
      { cx: 58, cy: 38, rx: 9.6, ry: 5.5, rot: 0.35 },
      { cx: 31, cy: 40, rx: 10.8, ry: 6.0, rot: -0.15 },
      { cx: 43, cy: 38, rx: 11.2, ry: 6.1, rot: 0.08 },
      { cx: 53, cy: 42, rx: 10.2, ry: 5.4, rot: 0.25 },
      { cx: 37, cy: 44, rx: 9.8, ry: 5.2, rot: -0.05 }
    ];
    for (const sl of slices) {
      const ca = Math.cos(sl.rot), sa = Math.sin(sl.rot);
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const lx = (dx * ca + dy * sa) / sl.rx;
          const ly = (-dx * sa + dy * ca) / sl.ry;
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;
          let c = 10;
          if (d > 0.85 && ly > -0.1) c = 8;
          else if (ly > 0.56) c = 13;
          else if (ly > 0.16 || lx > 0.45) c = 9;
          else if (ly < -0.12 && lx < 0.38) c = 11;
          const uG = (sl.cx + dx - cx) / 28.0;
          if (ly < 0.1 && Math.abs(uG - shineX) < 0.18 && d < 0.82) c = 12;
          put(sl.cx + dx, sl.cy + dy, c);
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
      { bx: 33, by: 24, h: 16, off: 0.4, amp: 2.0 },
      { bx: 49, by: 25, h: 15, off: 3.1, amp: 1.8 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.5 ? 20 : 21;
        if (u < 0.56 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.3 ? 21 : 20;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peking_duck_iso;
},
function(){
const fresh_spring_roll_iso = (() => {
  // 生春巻き　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#202226",
    "#98a6ba", "#c6d2e0", "#eaf0f4", "#ffffff",
    "#b03c2a", "#e46848", "#f89a78", "#ffd4c0",
    "#2e7030", "#58ac46", "#8ed668",
    "#dcdad0", "#faf8ee"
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

  function drawRoll(cx, cy, tilt, len, rad, jig, shineU) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    // Inverse-mapped zero-pinhole cylinder!
    for (let y = Math.floor(cy - 34); y <= Math.ceil(cy + 34); y++) {
      for (let x = Math.floor(cx - 34); x <= Math.ceil(cx + 34); x++) {
        const dx = x - cx, dy = y - (cy + jig);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -len || u > len || Math.abs(v) > rad) continue;
        const f = (u + len) / (2 * len);
        const nv = v / rad;
        if (f > 0.85) {
          const cf = (f - 0.85) / 0.15;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        let c = 4;
        if (nv > 0.58) c = 2;
        else if (nv > 0.24) c = 3;
        // Soft green herb layer peeking through milky rice paper
        const herbWave = Math.sin(u * 0.38 + 0.8) * 0.14;
        if (nv > -0.10 + herbWave && nv < 0.62 && f > 0.14 && f < 0.86) {
          c = nv > 0.34 ? 10 : Math.cos(u * 0.65) > 0.1 ? 12 : 11;
        }
        // Soft coral-pink shrimp band veiled smoothly under damp wrapper (natural curves!)
        if (nv < 0.08 && nv > -0.78 && f > 0.20 && f < 0.84) {
          const seg = Math.sin((f - 0.20) * Math.PI * 5.0);
          if (seg > -0.45) {
            c = nv < -0.40 ? 8 : seg < -0.12 ? 6 : 7;
            if (nv < -0.48 && seg > 0.25) c = 9;
          }
        }
        // Translucent milky vermicelli vein lines
        if (Math.abs(nv - 0.16) < 0.16 && Math.sin(u * 0.9) > 0.25 && f > 0.12 && f < 0.85) c = 14;
        // Moving wet gloss streak along top of roll
        if (Math.abs(f - shineU) < 0.11 && nv < 0.08 && nv > -0.85) c = 5;
        else if (Math.abs(nv + 0.68) < 0.12 && f > 0.08 && f < 0.86) c = 5;
        if (Math.abs(nv) > 0.84) c = nv > 0 ? 2 : 3;
        put(x, y, c);
      }
    }

    // Crisp oblique cut cross-section face on front-left end!
    const fx = cx - len * ca, fy = cy + jig - len * sa;
    for (let dy = -Math.ceil(rad) - 1; dy <= Math.ceil(rad) + 1; dy++) {
      for (let dx = -Math.round(rad * 0.72); dx <= Math.round(rad * 0.72); dx++) {
        const nx = dx / (rad * 0.68), ny = dy / rad;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 14;
        if (d > 0.82) c = 3;
        else if (ny < -0.05 && nx < 0.35) c = ny < -0.42 ? 8 : Math.abs(nx) < 0.12 ? 6 : 7;
        else if (ny > 0.10 && nx > -0.45) c = Math.sin(dx * 1.1 + dy) > 0.2 ? 12 : 11;
        else c = Math.sin(dx * 2.0 + dy * 1.6) > 0.0 ? 14 : 13;
        put(fx + dx, fy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const j1 = Math.sin(phase * 2) * 0.65;
    const j2 = Math.cos(phase * 2) * 0.65;
    const shineU = 0.08 + (t / N) * 0.84;

    drawRoll(45, 29, -0.46, 21.5, 10.6, j1, shineU);
    drawRoll(37, 50, -0.42, 22.0, 11.0, j2, (shineU + 0.42) % 0.92);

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
return fresh_spring_roll_iso;
},
function(){
const gapao_rice_iso = (() => {
  // ガパオライス　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#241418",
    "#8498ae", "#b0c2d4", "#d8e2ec", "#f4f8fc",
    "#bac0d0", "#e2e4ea", "#fffdf6",
    "#421e12", "#70361a", "#9e5224", "#ce803c", "#da3024",
    "#226024", "#449834", "#7aca4c",
    "#92561e", "#ca8636", "#d6dae4", "#fcfcfa",
    "#d67e0e", "#f8b216", "#ffd838", "#fff8b8",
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
    const jiggle = Math.sin(phase * 2) * 0.7;
    const cx = 41, cy = 47;
    const rx = 32.5, ry = 19.2; // elevated quarter-view ceramic plate

    // 1. Celadon-white ceramic round plate base lip & surface
    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 6); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 5.0)) / ry;
        if (nx * nx + ny * ny <= 1.0) put(x, y, (ny > 0.72 || nx > 0.45) ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        put(x, y, d > 0.85 ? ((ny < 0 || nx < -0.25) ? 5 : 3) : d > 0.72 ? 3 : nx < 0.2 ? 5 : 4);
      }
    }

    // 2. Fluffy white jasmine rice dome (left side)
    for (let y = 26; y <= 57; y++) {
      for (let x = 12; x <= 44; x++) {
        const nx = (x - 27.5) / 14.8, ny = (y - 43.0) / 12.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const g = Math.sin(x * 1.45 + Math.cos(y * 1.1)) + Math.cos(y * 1.85 - x * 0.4);
        put(x, y, (ny > 0.45 || d > 0.85) ? 6 : g > 0.65 ? 8 : g < -0.8 ? 6 : 7);
      }
    }

    // 3. Savory dark-brown minced gapao with Thai basil (right side)
    for (let y = 32; y <= 61; y++) {
      for (let x = 31; x <= 68; x++) {
        const nx = (x - 51.0) / 16.8, ny = (y - 47.5) / 12.2;
        const bump = 0.1 * Math.sin(x * 0.8 + y * 0.5);
        const d = nx * nx + ny * ny;
        if (d > 1.0 + bump) continue;
        const tex = Math.sin(x * 1.6 + y * 1.2) * Math.cos(x * 0.9 - y * 1.7);
        let c = 10;
        if (d > 0.82 || ny > 0.52) c = 9;
        else if (tex > 0.55) c = 12;
        else if (tex > 0.10) c = 11;
        else if (tex < -0.58) c = 9;
        if (Math.sin(x * 2.1 - y * 2.5) > 0.92 && d < 0.72) c = 13;
        put(x, y, c);
      }
    }
    const basil = [[46, 42], [55, 40], [60, 48], [50, 52], [43, 49], [57, 45]];
    for (const [bx, by] of basil) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) / 3 + Math.abs(dy) / 2 <= 1.05) put(bx + dx, by + dy, dy > 0 ? 14 : dx < 0 ? 16 : 15);
        }
      }
    }

    // 4. Crispy lacy-edged fried sunny-side-up egg perched on rice!
    const ex = 29, ey = 34;
    for (let y = 21; y <= 46; y++) {
      for (let x = 14; x <= 44; x++) {
        const nx = (x - ex) / 14.0, ny = (y - ey) / 10.6;
        const ang = Math.atan2(ny, nx);
        const lacy = 0.14 * Math.sin(ang * 7.0 + 0.5) + 0.08 * Math.cos(ang * 13.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + lacy) continue;
        let c = 20;
        if (d > 0.88 + lacy * 0.5) c = (ny > 0.2 || nx > 0.3) ? 17 : 18;
        else if (d > 0.78 && ny > 0.2) c = 19;
        put(x, y, c);
      }
    }

    // Plump jiggling golden yolk
    const yx = ex + 0.5, yy = ey - 1.4 + jiggle * 0.7;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const nx = dx / 7.4, ny = dy / (6.0 - jiggle * 0.25);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 22;
        if (d > 0.84 || ny > 0.45) c = 21;
        else if (ny < -0.1 && nx < 0.2) c = 23;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.32) * 1.2) < 0.28) c = 24;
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
      { bx: 27, by: 23, h: 16, off: 0.2, amp: 1.9 },
      { bx: 53, by: 29, h: 17, off: 2.9, amp: 1.8 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.5 ? 25 : 26;
        if (u < 0.56 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.3 ? 26 : 25;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gapao_rice_iso;
},
function(){
const stone_bibimbap_iso = (() => {
  // 石焼ビビンバ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#18161e",
    "#202028", "#363642", "#525262", "#767688",
    "#c2c6d2", "#f6f4e8", "#b03814", "#ee7222",
    "#266222", "#56ae38", "#7a1614", "#d62a1e", "#623e24", "#986236",
    "#d67e0e", "#f8b216", "#ffde44", "#fffacc",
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
    const jiggle = Math.sin(phase * 2) * 0.7;
    const cx = 41, rimY = 41;
    const rx = 31.2, ry = 16.5; // high quarter-view dolsot stone pot!
    const botY = 70;

    // 1. Stone dolsot foot ring
    for (let y = 63; y <= botY; y++) {
      const hw = 16.5 - (y - 63) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        put(x, y, (y >= botArc - 1.2 || u > 0.35) ? 2 : u < -0.35 ? 4 : 3);
      }
    }

    // 2. Thick rounded black stone pot exterior
    for (let y = rimY; y <= 65; y++) {
      const v = (y - rimY) / (65 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1)));
      const hw = Math.max(15.2, rx * (0.48 + 0.52 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 60.0 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 3;
        if (v > 0.80 || u > 0.55) c = 2;
        else if (u < -0.30 && v < 0.72) c = 4;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.65) c = 5;
        put(x, y, c);
      }
    }

    // 3. Thick black stone bowl lip rim oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.77) {
          put(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.35 && nx > 0.3) ? 2 : 4);
        }
      }
    }

    // 4. Vibrant radial fan of namul veggies, beef, sprouts & rice!
    const irx = rx * 0.84, iry = ry * 0.83;
    for (let y = Math.round(rimY - iry - 1); y <= Math.round(rimY + iry + 1); y++) {
      for (let x = Math.round(cx - irx - 1); x <= Math.round(cx + irx + 1); x++) {
        const nx = (x - cx) / irx, ny = (y - rimY) / iry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const ang = Math.atan2(ny, nx);
        const tx = Math.sin(x * 1.6 + y * 0.7);
        let c = 7;
        if (ang >= -Math.PI && ang < -1.8) c = tx > 0.2 ? 9 : 8;
        else if (ang >= -1.8 && ang < -0.55) c = tx > 0.15 ? 11 : 10;
        else if (ang >= -0.55 && ang < 0.75) c = tx > 0.35 ? 15 : 14;
        else if (ang >= 0.75 && ang < 2.0) c = tx > 0.2 ? 13 : 12;
        else c = tx > -0.1 ? 7 : 6;
        if (d > 0.88) c = 2;
        put(x, y, c);
      }
    }

    // 5. Fiery gochujang ring around yolk
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = (dx / 10.2) ** 2 + (dy / 6.2) ** 2;
        if (d <= 1.0 && d > 0.55) put(cx + dx, rimY + dy - 1, Math.sin(dx * 0.8 + dy) > 0.1 ? 13 : 12);
      }
    }

    // 6. Plump glossy raw egg yolk bobbing gently in center
    const yx = cx, yy = rimY - 1 + jiggle * 0.6;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const nx = dx / 8.0, ny = dy / 5.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 17;
        if (d > 0.82 || ny > 0.45) c = 16;
        else if (ny < -0.1 && nx < 0.25) c = 18;
        if (Math.hypot((nx + 0.35) * 1.1, (ny + 0.30) * 1.2) < 0.28) c = 19;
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

    // Plump sizzling white steam billowing from stone rim!
    const wisps = [
      { bx: 21, by: 30, h: 18, off: 0.0, amp: 2.2 },
      { bx: 35, by: 24, h: 19, off: 1.8, amp: 2.4 },
      { bx: 49, by: 25, h: 17, off: 3.6, amp: 2.2 },
      { bx: 61, by: 31, h: 16, off: 5.0, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 6) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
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
return stone_bibimbap_iso;
},
function(){
const tteokbokki_dish_iso = (() => {
  // トッポッキ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281012",
    "#62120c", "#a42210", "#e03e16", "#fa722a", "#ffd486",
    "#d8866c", "#f8ceb8", "#fff0e0",
    "#925e30", "#c68c4c", "#e8b26c",
    "#226024", "#48a838", "#8ee060",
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

  function drawTteok(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      for (let w = -r; w <= r; w += 0.5) {
        const nw = w / r;
        if (Math.abs(nw) > 0.88) { put(px + nx * w, py + ny * w, nw > 0 ? 2 : 3); continue; }
        const isSauce = nw > 0.30 || (nw < -0.15 && Math.sin(s * 0.45) > 0.45);
        put(px + nx * w, py + ny * w, isSauce ? (nw > 0.60 ? 3 : 4) : (nw < -0.32 ? 9 : nw < 0.22 ? 8 : 7));
      }
    }
    for (let dy2 = -Math.ceil(r); dy2 <= Math.ceil(r); dy2++) {
      for (let dx2 = -Math.ceil(r); dx2 <= Math.ceil(r); dx2++) {
        const d = Math.hypot(dx2, dy2);
        if (d <= r) put(x0 + dx2, y0 + dy2, d > r - 1.0 ? 3 : d > r - 2.0 ? 7 : 9);
      }
    }
  }

  function drawFishCake(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        if (ly < -6 || ly > 7) continue;
        const hw = (ly + 6) * 0.82;
        if (Math.abs(lx) <= hw) {
          put(cx + dx, cy + dy, (ly > 5 || Math.abs(lx) > hw - 1.2) ? 10 : (ly < -1 && lx < 1) ? 12 : 11);
        }
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 41, cy = 49;

    // Thick fiery red-orange gochujang sauce mound (elevated quarter-view ellipse)
    for (let y = 29; y <= 69; y++) {
      for (let x = 10; x <= 72; x++) {
        const nx = (x - cx) / 30.0, ny = (y - cy) / 18.2;
        const lump = 0.08 * Math.sin(Math.atan2(ny, nx) * 7.0);
        const d = nx * nx + ny * ny;
        if (d > 1.0 + lump) continue;
        put(x, y, (ny > 0.45 || d > 0.86) ? 2 : (ny > 0.12 || nx > 0.50) ? 3 : (ny < -0.25 && nx < 0.25) ? 5 : 4);
      }
    }

    // Layered triangular fish cakes & sauced rice cakes angled on 2:1 axes!
    drawFishCake(52, 41, 0.35);
    drawFishCake(24, 46, -0.45);
    drawTteok(21, 38, 38, 31, 4.7);
    drawTteok(36, 34, 53, 40, 4.9);
    drawTteok(27, 51, 45, 44, 5.0);
    drawTteok(43, 55, 62, 47, 4.9);
    drawTteok(19, 55, 37, 59, 4.8);

    // Chopped green scallions
    const scs = [[32, 38], [43, 39], [50, 49], [29, 53], [40, 49], [57, 43], [24, 44]];
    for (const [sx, sy] of scs) { put(sx, sy, 14); put(sx + 1, sy, 15); put(sx, sy + 1, 13); }

    // Bubbling glossy sauce pops
    const bubs = [[18, 49, 0.0], [61, 55, 1.8], [36, 62, 3.3], [47, 33, 4.8]];
    for (const [bx, by, off] of bubs) {
      const b = Math.sin(phase * 2 + off);
      if (b > 0.12) {
        put(bx, by, 6);
        if (b > 0.55) { put(bx + 1, by, 5); put(bx - 1, by + 1, 3); put(bx, by - 1, 5); }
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
      { bx: 28, by: 26, h: 17, off: 0.2, amp: 2.1 },
      { bx: 42, by: 23, h: 18, off: 2.5, amp: 2.2 },
      { bx: 56, by: 28, h: 15, off: 4.5, amp: 1.9 }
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
return tteokbokki_dish_iso;
},
function(){
const pad_thai_iso = (() => {
  // パッタイ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281412",
    "#622e14", "#924c20", "#c27230", "#e4a24c", "#fcd686",
    "#922016", "#ce3e20", "#f4703e", "#ffd2b2",
    "#c4c6d0", "#f8f8f0", "#d6b270",
    "#226024", "#4ca834", "#b6e85c", "#e8fca4",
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
    for (let a = 0; a <= 34; a++) {
      const u = a / 34;
      const ang = -0.5 + u * Math.PI * 1.45;
      const rr = 7.0 - u * 1.6, w = 3.6 - u * 1.8;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa, py = cy + lx * sa + ly * ca;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.55;
          let c = (dy > 1 || stripe) ? 7 : dy < -0.6 ? 9 : 8;
          if (glint && u > 0.2 && u < 0.45 && dy < -0.5) c = 10;
          put(px + dx, py + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 41 + Math.sin(phase) * 20;
    const cx = 40, cy = 49;

    // 1. Heaped mound base of tamarind pad thai noodles (higher quarter-view)
    for (let y = 28; y <= 68; y++) {
      for (let x = 10; x <= 71; x++) {
        const nx = (x - cx) / 29.5, ny = (y - cy) / 18.2;
        const lump = 0.08 * Math.sin(x * 0.5) + 0.06 * Math.cos(y * 0.7);
        if (nx * nx + ny * ny <= 1.0 + lump) put(x, y, ny > 0.45 ? 2 : 3);
      }
    }

    // 2. Woven flat tamarind rice noodle ribbons
    const strands = [
      [-20, 4, -9, -5, 4, 4, 17, -2], [-18, -2, -6, -11, 7, -3, 20, -9],
      [-13, -9, -2, -17, 11, -9, 19, -2], [-21, 9, -8, 3, 6, 11, 20, 6],
      [-12, 11, 0, 4, 12, 12, 22, 7], [-8, -13, 2, -18, 12, -11, 20, -4],
      [-18, 2, -4, -7, 8, 2, 21, -3], [-11, 6, 2, -1, 13, 7, 23, 1],
      [-20, -1, -11, -9, -1, -2, 9, -8], [-16, 10, -4, 2, 7, 10, 18, 4],
      [-6, -6, 4, -13, 15, -4, 23, 1], [-14, 13, -2, 8, 10, 13, 20, 8]
    ];
    for (let s = 0; s < strands.length; s++) {
      const a = strands[s];
      for (let i = 0; i <= 32; i++) {
        const u = i / 32, mu = 1 - u;
        const x = cx + mu*mu*mu*a[0] + 3*mu*mu*u*a[2] + 3*mu*u*u*a[4] + u*u*u*a[6];
        const y = cy + mu*mu*mu*a[1] + 3*mu*mu*u*a[3] + 3*mu*u*u*a[5] + u*u*u*a[7];
        const lit = Math.abs(x - shineX) < 3.6;
        put(x, y + 1.8, 2); put(x, y + 0.8, 4);
        put(x, y - 0.3, lit ? 6 : 5); put(x, y - 1.3, 4);
      }
    }

    // 3. Crisp white bean sprouts
    const sprouts = [[19, 51, 27, 58], [39, 40, 48, 43], [32, 58, 41, 61], [53, 49, 59, 55]];
    for (const [x0, y0, x1, y1] of sprouts) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 2.0;
        put(px, py + 1, 11); put(px, py, 12);
      }
    }

    // 4. Two plump curled red-orange shrimp crowning the mound
    const gl = Math.cos(phase * 2) > 0;
    drawShrimp(29, 40, -0.3, gl);
    drawShrimp(49, 37, 0.8, !gl);

    // 5. Crushed golden peanuts
    const nuts = [[27, 48], [35, 46], [43, 52], [50, 45], [33, 54], [38, 38], [24, 55]];
    for (const [nx, ny] of nuts) { put(nx, ny, 13); put(nx + 1, ny, 5); }

    // 6. Fresh bright green lime wedge tucked front-right
    const lx = 62, ly = 56;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.4 || dy < -0.5 * dx - 1.6) continue;
        put(lx + dx, ly + dy, d > 6.6 ? (dy > 2 ? 14 : 15) : (d < 5.8 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.22) ? 17 : 16);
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
      { bx: 27, by: 26, h: 16, off: 0.3, amp: 2.0 },
      { bx: 41, by: 23, h: 17, off: 2.6, amp: 2.1 },
      { bx: 55, by: 27, h: 15, off: 4.5, amp: 1.8 }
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
return pad_thai_iso;
},
function(){
const tom_yum_soup_iso = (() => {
  // トムヤムクン　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#24141a",
    "#7a86a6", "#a8b2ce", "#d4daec", "#f6f8fe", "#ffffff",
    "#62140e", "#a82612", "#e0481a", "#f87e2e", "#ffd684",
    "#921c16", "#d63a24", "#fa7652",
    "#baa286", "#eee0c6", "#266c26", "#52b03e",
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
    const rx = 30.8, ry = 15.8; // high quarter-view ceramic soup bowl!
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

    // 2. Spicy rippling red-orange tom yum broth
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 13.0 - phase * 2.0);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (rip > 0.42 && d < 0.78) c = 10;
        else if (rip < -0.4) c = 8;
        if (Math.hypot(nx + 0.44, ny - 0.1) < 0.14 && rip > 0.05) c = 11;
        put(x, y, c);
      }
    }

    // 3. Floating sliced pale mushrooms
    const mush = [[cx - 15, rimY - 3], [cx + 14, rimY + 4]];
    for (const [mx, my] of mush) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx / 22 + dy * dy / 10 <= 1.0) put(mx + dx, my + dy, dy > 1 ? 15 : 16);
        }
      }
    }

    // 4. Big plump curled red shrimp hero floating center-right!
    const bob = Math.sin(phase) * 0.6;
    const scx = cx + 2, scy = rimY + 1 + bob;
    for (let a = 0; a <= 42; a++) {
      const u = a / 42;
      const ang = -0.7 + u * Math.PI * 1.48;
      const rr = 9.4 - u * 2.0, w = 4.4 - u * 1.9;
      const px = scx + Math.cos(ang) * rr, py = scy + Math.sin(ang) * rr * 0.72;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.5;
          let c = (dy > 1 || stripe) ? 12 : dy < -1 ? 14 : 13;
          if (u > 0.2 && u < 0.4 && dy < -1.2) c = 11;
          put(px + dx, py + dy, c);
        }
      }
    }

    // 5. Floating bright green cilantro leaves
    const herbs = [[cx - 7, rimY + 5], [cx + 12, rimY - 5], [cx - 2, rimY - 7]];
    for (const [hx, hy] of herbs) {
      put(hx, hy, 18); put(hx + 1, hy, 18);
      put(hx - 1, hy, 17); put(hx, hy + 1, 17); put(hx + 2, hy - 1, 18);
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
      { bx: 41, by: 23, h: 19, off: 2.2, amp: 2.2 },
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
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 19 : 20;
        if (u < 0.60 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 20 : 19;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tom_yum_soup_iso;
},
function(){
const butter_chicken_curry_iso = (() => {
  // バターチキンカレー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#1e1a24",
    "#58627a", "#8894ae", "#bac6de", "#e4ecfa", "#ffffff",
    "#7e280e", "#bc4614", "#e86c1c", "#f89834",
    "#a44820", "#d87e3e",
    "#d4cec8", "#fcf8f0",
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
    const rx = 28.0, ry = 15.2; // elevated quarter-view hammered silver karahi pot!
    const botY = 69;

    // 1. Two curved silver loop side handles aligned slightly diagonally on 2:1 plane!
    for (const side of [-1, 1]) {
      const yOff = side === -1 ? -2.0 : 2.5;
      for (let a = -70; a <= 70; a += 4) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (27.8 + Math.cos(ang) * 5.2);
        const hy = rimY + 5 + yOff + Math.sin(ang) * 5.8;
        put(hx, hy, a < 0 ? 5 : 2);
        put(hx, hy + 1, 3);
      }
    }

    // 2. Round hammered gleaming silver handi pot exterior
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(12.2, rx * (0.42 + 0.58 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 5.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const ham = Math.sin(x * 0.8 + y * 0.9) * Math.cos(x * 0.6 - y * 0.7);
        let c = 4;
        if (y > botArc - 1.8 || v > 0.84 || u > 0.56) c = 2;
        else if (u > 0.18 || v > 0.65) c = 3;
        else if (u < -0.25) c = 5;
        if (u > -0.68 && u < -0.50 && v > 0.15 && v < 0.72) c = 6;
        else if (ham > 0.6 && c < 5) c++;
        else if (ham < -0.65 && c > 2) c--;
        put(x, y, c);
      }
    }

    // 3. Silver pot rim collar
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          put(x, y, (nx < -0.15 || ny < -0.2) ? 6 : (ny > 0.2 && nx > 0.3) ? 3 : 5);
        }
      }
    }

    // 4. Rich velvety deep-orange butter chicken curry pool
    const crx = rx * 0.85, cry = ry * 0.83;
    for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
      for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
        const nx = (x - cx) / crx, ny = (y - rimY) / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        put(x, y, d > 0.86 ? 7 : (ny > 0.35 || nx > 0.45) ? 8 : (nx < -0.15 && ny < 0.1) ? 10 : 9);
      }
    }

    // 5. Tender roasted chicken chunks peeking above curry
    const chunks = [[cx - 12, rimY - 3], [cx + 11, rimY + 3], [cx - 4, rimY + 6], [cx + 13, rimY - 4]];
    for (const [kx, ky] of chunks) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 13 + dy * dy / 6 <= 1.0) put(kx + dx, ky + dy, dy > 0 ? 11 : 12);
        }
      }
    }

    // 6. Iconic white fresh cream swirl wobbling smoothly
    const rot = Math.sin(phase) * 0.20;
    for (let s = 0; s <= 128; s++) {
      const u = s / 128;
      const ang = u * Math.PI * 3.8 + rot;
      const rad = u * 0.72;
      const sx = cx + Math.cos(ang) * rad * crx;
      const sy = rimY + Math.sin(ang) * rad * cry;
      put(sx, sy + 1, 13); put(sx, sy, 14);
      if (u < 0.5) put(sx + 1, sy, 14);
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
      { bx: 32, by: 25, h: 17, off: 0.2, amp: 2.1 },
      { bx: 50, by: 24, h: 16, off: 3.1, amp: 1.9 }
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
        if (!out[y * size + x]) out[y * size + x] = u > 0.52 ? 15 : 16;
        if (u < 0.58 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.34 ? 16 : 15;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return butter_chicken_curry_iso;
},
function(){
const kimchi_dish_iso = (() => {
  // 白菜キムチ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#280e12",
    "#580c0e", "#901612", "#c62616", "#ea4422", "#ffc686", "#fff6e0",
    "#e0a88e", "#f8decc",
    "#205a20", "#449e30", "#7ed452"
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

  function drawFold(cx, cy, rx, ry, rot, sheenX) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 3; dy <= Math.ceil(ry) + 3; dy++) {
      for (let dx = -Math.ceil(rx) - 3; dx <= Math.ceil(rx) + 3; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ruff = 0.16 * Math.sin(Math.atan2(ly, lx) * 5.0 + 0.5);
        const d = Math.pow(Math.abs(lx), 2.3) + Math.pow(Math.abs(ly), 2.0);
        if (d > 1.0 + ruff) continue;
        let c = 4;
        if (d > 0.86 || ly > 0.58) c = 2;
        else if (ly > 0.18 || lx > 0.48) c = 3;
        else if (ly < -0.15 && lx < 0.25) c = 5;
        if (Math.abs(ly + 0.05) < 0.36 && lx > -0.78 && lx < 0.35) {
          c = Math.abs(ly + 0.05) < 0.20 ? 9 : 8;
        }
        const gx = cx + dx;
        if (Math.abs(gx - sheenX) < 2.4 && ly < 0.15 && c <= 5 && c >= 3) c = 6;
        else if (Math.abs(gx - sheenX) < 1.1 && ly < -0.12 && c === 6) c = 7;
        put(gx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sheenX = 12 + (t / N) * 56;

    // 3/4 isometric heaped mound of glossy crimson napa cabbage kimchi folds!
    drawFold(26, 52, 16.5, 9.5, -0.32, sheenX);
    drawFold(54, 52, 16.5, 9.5, 0.30, sheenX);
    drawFold(41, 35, 18.2, 9.8, -0.10, sheenX);
    drawFold(32, 43, 15.8, 8.8, 0.22, sheenX);
    drawFold(49, 44, 15.4, 8.6, -0.22, sheenX);
    drawFold(40, 56, 18.0, 8.8, 0.05, sheenX);
    drawFold(40, 26, 14.0, 7.2, 0.14, sheenX);

    // Vivid fresh green Chinese chive cut ribbons
    const chives = [
      [20, 44, 37, 36], [39, 53, 58, 45],
      [29, 30, 48, 25], [30, 57, 47, 51]
    ];
    for (const [x0, y0, x1, y1] of chives) {
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 1.4;
        put(px, py + 1.5, 10); put(px, py + 0.4, 11); put(px, py - 0.6, 12);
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
return kimchi_dish_iso;
},
function(){
const kebab_sandwich_iso = (() => {
  // ケバブサンド　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000", "#281612",
    "#76421a", "#a86c34", "#d69e5c", "#f0c686", "#fce4b2",
    "#4c2012", "#7e381c", "#b0582a",
    "#70a834", "#b2e262", "#a61818", "#e8342a", "#ff867a",
    "#b0b6c6", "#ececf0", "#ffffff",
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
    const sheenU = -0.85 + (t / N) * 1.7;
    const cx = 41, cy = 44;
    const ang = -0.22;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // Full inverse-mapped render (ZERO rotation pinholes!)
    const chars = [[-15, 11, 3.6], [2, 18, 4.2], [16, 9, 3.4], [-7, 20, 2.8], [10, 14, 2.7]];
    const strips = [
      [-16, -9, -1, -16], [-7, -14, 9, -8], [-18, -3, 0, -7],
      [-2, -6, 18, -10], [-11, -16, 4, -12], [2, -3, 17, -4]
    ];
    for (let y = 14; y <= 76; y++) {
      for (let x = 6; x <= 76; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        let c = 0;

        // 1. Back pita pocket arch
        const bnx = lx / 28.5, bny = (ly + 4) / 18.0;
        if (bnx * bnx + bny * bny <= 1.0 && bny <= 0.35 && ly >= -22 && ly <= 10) {
          c = bnx > 0.45 ? 3 : 4;
        }
        // 2. Overflowing shredded green cabbage
        const cnx = lx / 25.0, cny = (ly + 7) / 13.0;
        if (ly >= -20 && ly <= 4 && cnx * cnx + cny * cny <= 1.0 + 0.14 * Math.sin(lx * 0.9 + ly * 0.5)) {
          c = Math.sin(lx * 1.2 + ly) > 0.05 ? 11 : 10;
        }
        // 3. Sliced vivid red tomatoes
        for (const tx of [-13, 13]) {
          const tdx = lx - tx, tdy = ly + 11;
          if (tdx * tdx / 64 + tdy * tdy / 38 <= 1.0) {
            c = (tdy > 2 || tdx > 4) ? 12 : (tdx < -1 && tdy < -1) ? 14 : 13;
          }
        }
        // 4. Seared shaved kebab meat strips
        for (const [x0, y0, x1, y1] of strips) {
          const vx = x1 - x0, vy = y1 - y0;
          const u = Math.max(0, Math.min(1, ((lx - x0) * vx + (ly - y0) * vy) / (vx * vx + vy * vy)));
          const sx = x0 + vx * u;
          const sy = y0 + vy * u - Math.sin(u * Math.PI) * 1.5;
          const dly = ly - sy;
          if (Math.abs(lx - sx) <= 1.2 && dly >= -1.2 && dly <= 2.3) {
            c = dly > 1.3 ? 7 : dly > 0.3 ? 8 : dly > -0.6 ? 9 : 8;
          }
        }
        // 5. Zig-zag creamy white yogurt-garlic sauce glistening across top
        if (lx >= -18 && lx <= 18) {
          const u = lx / 18.0;
          const sy = -9 + Math.sin(u * 9.5) * 4.2;
          const dsy = ly - sy;
          if (dsy >= -1.4 && dsy <= 1.6) {
            const g = Math.abs(u - sheenU) < 0.28;
            c = dsy > 0.7 ? 15 : g ? 17 : 16;
          }
        }
        // 6. Front toasted golden semicircular pita pocket
        const pnx = lx / 29.2, pny = (ly + 1.5) / 29.0;
        const pd = pnx * pnx + pny * pny;
        const lip = -1.5 + 3.8 * (1.0 - pnx * pnx);
        if (pd <= 1.0 && ly >= lip) {
          if (ly < lip + 1.1) {
            c = 2;
          } else {
            c = 4;
            if (ly > 18 || pd > 0.88 || pnx > 0.56) c = 3;
            else if (pnx < -0.25 && ly < 14) c = 5;
            if (ly < lip + 2.8) c = pnx < 0.2 ? 6 : 5;
            for (const [bx, by, br] of chars) {
              const bd = Math.hypot((lx - bx) * 0.8, ly - by);
              if (bd < br * 0.55) c = 2;
              else if (bd < br && c > 3) c = 3;
            }
          }
        }

        if (c) put(x, y, c);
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
      { bx: 31, by: 22, h: 15, off: 0.3, amp: 1.9 },
      { bx: 48, by: 21, h: 14, off: 3.0, amp: 1.7 }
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
        if (u < 0.56 && !out[y * size + x + 1]) out[y * size + x + 1] = u < 0.3 ? 19 : 18;
      }
    }

    for (let i = 0; i < size * size; i++) {
      if (out[i]) data[i] = pal32[out[i]];
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kebab_sandwich_iso;
}
]);
