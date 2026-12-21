window.pixelBatch("2231-iso",[
function(){
const waterblade_iso = (() => {
  // 水流斬波（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#0e2244", "#184ea2", "#3092e2", "#6cd0f8", "#c2f2ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  const bubbles = [
    { ox: -10, oy: -18, ph: 0.00, r: 2.4 },
    { ox: -15, oy: -7,  ph: 0.22, r: 2.9 },
    { ox: -10, oy: 4,   ph: 0.44, r: 2.3 },
    { ox: -17, oy: 12,  ph: 0.66, r: 2.5 },
    { ox: -5,  oy: 18,  ph: 0.85, r: 2.1 },
    { ox: -20, oy: -12, ph: 0.35, r: 2.0 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const lunge = Math.sin(phase) * 3.0 + 1.5;
    const cx = 39 + lunge, cy = 40 + lunge * 0.35;
    const cs = Math.cos(0.24), sn = Math.sin(0.24);

    // 1. Extruded lower volume + gleaming top face of angled 2:1 water blade!
    const drawBladePass = (yOff, wall) => {
      const steps = 115;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const a = -1.24 + s * 2.48;
        const r = 26.5;
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r * 0.88;
        const bx = cx - 4 + lx * cs - ly * sn;
        const by = cy + yOff + lx * sn + ly * cs;
        const env = Math.pow(Math.sin(s * Math.PI), 0.78);
        const thick = 6.0 * env;
        if (thick < 0.6) continue;
        for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
          for (let dx = -Math.ceil(thick + 4); dx <= Math.ceil(thick); dx++) {
            const d = Math.hypot(dx < 0 ? dx * 0.74 : dx, dy);
            if (d > thick) continue;
            if (wall) {
              px(bx + dx, by + dy, dx < 0 ? 2 : 3);
              continue;
            }
            const x = bx + dx, y = by + dy;
            const edgeGlow = Math.cos(a) * dx + Math.sin(a) * dy;
            const sheen = Math.sin(s * 10 - phase * 3);
            let c;
            if (edgeGlow > thick * 0.44) c = 6;
            else if (edgeGlow > thick * 0.14) c = sheen > 0.2 ? 6 : 5;
            else if (d < thick * 0.62) c = ((Math.round(x) + Math.round(y)) & 1) === 0 ? 4 : 3;
            else if (dx < -thick * 0.35) c = 2;
            else c = 3;
            px(x, y, c);
          }
        }
      }
    };
    drawBladePass(4.2, true);
    drawBladePass(0.0, false);

    // 2. Trailing bubbly foam wake drifting toward upper-left
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = Math.max(9, cx + b.ox - bu * 11.0);
      const by = cy + b.oy - bu * 4.5 + Math.sin(bu * TAU + i) * 2.0;
      if (bu < 0.78) {
        const br = b.r * (0.65 + 0.42 * (1 - bu));
        disc(bx, by, br, 3);
        disc(bx, by - 0.3, Math.max(0.5, br * 0.7), 5);
        px(bx - 0.4, by - 0.5, 6);
      } else {
        const p = (bu - 0.78) / 0.22;
        const dr = 1.6 + p * 2.2;
        px(bx - dr, by, 5); px(bx + dr, by, 5);
        px(bx, by - dr * 0.52, 6); px(bx, by + dr * 0.52, 4);
      }
    }

    // Leading white splash droplets along curved tip
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.42 + 0.24;
      px(cx + 22.5 * Math.cos(a) + 2, cy + 20 * Math.sin(a), k === 0 ? 6 : 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterblade_iso;
},
function(){
const bubbleburst_iso = (() => {
  // 泡の破裂（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#163660", "#2e7ec6", "#74cef8", "#c2f2ff", "#f8b2d6", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawBubble(cx, cy, r) {
    const ri = Math.ceil(r + 0.5);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 1.45) {
          const pink = dx > r * 0.05 && dy > r * 0.05;
          const topLight = dx < 0 && dy < 0;
          px(cx + dx, cy + dy, pink ? 5 : (topLight ? 4 : 2));
        } else if (d > r - 2.8) {
          const pink = dx > r * 0.15 && dy > r * 0.1;
          if (pink) px(cx + dx, cy + dy, 5);
          else if (dy < -r * 0.2 && dx < 0) px(cx + dx, cy + dy, 4);
          else if (((Math.round(cx + dx) + Math.round(cy + dy)) & 1) === 0) px(cx + dx, cy + dy, 3);
        } else if (((Math.round(cx + dx) + Math.round(cy + dy)) & 3) === 0) {
          px(cx + dx, cy + dy, 4);
        }
      }
    }
    const hx = cx - r * 0.38, hy = cy - r * 0.38;
    disc(hx, hy, Math.max(0.9, r * 0.19), 6);
    if (r >= 6.8) {
      px(hx + r * 0.24, hy - r * 0.12, 6);
      px(hx - r * 0.12, hy + r * 0.24, 4);
    }
    px(cx + r * 0.42, cy + r * 0.36, 6);
  }
  function drawPopIso(cx, cy, r, k) {
    // 2:1 elliptical splash crown ring when bubble pops!
    const ringR = r * (0.9 + k * 0.56);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3;
      const px0 = cx + Math.cos(a) * ringR;
      const py0 = cy + Math.sin(a) * ringR * 0.54;
      const dr = (1 - k * 0.7) * (i % 2 === 0 ? 1.6 : 1.05);
      if (dr < 0.45) px(px0, py0, i % 2 === 0 ? 6 : 3);
      else { disc(px0, py0, dr, i % 3 === 0 ? 5 : 3); px(px0, py0, 6); }
    }
    if (k < 0.35) {
      for (let m = -2; m <= 2; m++) { px(cx + m, cy, 6); px(cx, cy + m, 6); }
    }
  }

  // 5 bubbles arranged around a 2:1 isometric cylinder (back smaller, front larger!)
  const bubbles = [
    { gx: -16, gz: -6, r: 7.4, ph: 0.72, yBot: 60, yTop: 20 },
    { gx: 15,  gz: -4, r: 8.6, ph: 0.50, yBot: 61, yTop: 21 },
    { gx: 0,   gz: 8,  r: 7.4, ph: 0.30, yBot: 62, yTop: 22 },
    { gx: -19, gz: 7,  r: 6.0, ph: 0.14, yBot: 62, yTop: 26 },
    { gx: 18,  gz: 6,  r: 6.6, ph: 0.92, yBot: 62, yTop: 24 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const sorted = bubbles.slice().sort((a, b) => a.gz - b.gz);
    for (let i = 0; i < sorted.length; i++) {
      const b = sorted[i];
      const bu = (u + b.ph) % 1;
      const bx = 40 + b.gx + Math.sin(bu * TAU * 1.5 + i * 1.7) * 2.2;
      const zOff = b.gz * 0.5;
      if (bu < 0.78) {
        const rise = bu / 0.78;
        const by = b.yBot + (b.yTop - b.yBot) * rise + zOff;
        const grow = 0.78 + 0.24 * Math.sin(Math.min(1, rise * 1.2) * (Math.PI / 2));
        drawBubble(bx, by, b.r * grow);
      } else {
        drawPopIso(bx, b.yTop + zOff, b.r, (bu - 0.78) / 0.22);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubbleburst_iso;
},
function(){
const tsunamisurge_iso = (() => {
  // 大波のうねり（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#0e1838", "#123076", "#2060bc", "#42a2e8", "#9ae0fc", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const surge = Math.sin(phase) * 2.5;
    const swell = Math.sin(phase) * 2.0;

    // Smoothly extruded 3D curling wave wall using fine 1px depth steps (no blocky staircase!)
    for (let z = 14; z >= 0; z--) {
      const f = z / 14;
      const sx = -f * 10.0 + surge + 4;
      const sy = f * 5.0;
      const isFront = z === 14;
      for (let y = 16; y <= 60; y++) {
        for (let x = 10; x <= 68; x++) {
          const lx = x - sx - 8;
          const ly = y - sy - 2;
          const backSlope = 52 - 31 * Math.pow(Math.max(0, Math.min(1, (lx - 8) / 34)), 1.35);
          const botY = 53 - Math.pow(Math.max(0, lx - 36) / 14, 2) * 3.5;
          if (ly > botY) continue;
          const hx = lx - 46, hy = ly - (39 - swell * 0.4);
          const hollow = Math.hypot(hx * 0.85, hy);
          const inBody = (ly >= backSlope - swell * 0.4) && (lx <= 44) && (hollow >= 11.5 || lx < 34);
          const crestD = Math.hypot((lx - 41) * 0.9, ly - (22 - swell * 0.6));
          const inHook = crestD <= 13.5 && (ly <= 32 || lx >= 34) && hollow >= 8.2;
          if (!inBody && !inHook) continue;
          if (lx < 13 && ly > 46 && Math.hypot(lx - 14, ly - 46) > 8.5) continue;

          let c;
          if (!isFront) {
            c = ly < backSlope + 3.0 ? 4 : (f < 0.35 ? 2 : 3);
            if (inHook && ly < 21) c = 5;
          } else {
            const stripe = Math.sin((ly - backSlope) * 0.42 + lx * 0.14 - phase * 2);
            if (ly > 49) c = 2;
            else if (hollow < 14.5 && lx > 32) c = 2;
            else if (ly < backSlope + 2.8 && lx > 18) c = 4;
            else if (stripe > 0.65 && ly < 46) c = 4;
            else if (ly > 43 && ((x + y) & 1) === 0) c = 2;
            else c = 3;
          }
          px(x, y, c);
        }
      }
    }

    // Continuous smooth frothy curling crest ribbon along top isometric ridge!
    const crest = [
      [30, 26, 3.2], [36, 21, 4.0], [43, 18, 4.6], [50, 21, 4.7],
      [55, 26, 4.2], [56, 31, 3.4], [52, 35, 2.7],
    ];
    for (let z = 12; z >= 0; z -= 2) {
      const f = z / 14;
      const sx = -f * 10.0 + surge + 4;
      const sy = f * 5.0;
      for (let i = 0; i < crest.length; i++) {
        const [ox, oy, rr] = crest[i];
        const wob = Math.sin(phase * 2 + i * 1.1 + f) * 0.8;
        disc(ox + sx, oy + sy - swell + wob, rr * (z === 12 ? 1.05 : 0.88), 4);
        disc(ox + sx + 0.3, oy + sy - 0.6 - swell + wob, rr * 0.78, 5);
        if (z === 12 || z === 0) disc(ox + sx + 0.5, oy + sy - 1.2 - swell + wob, rr * 0.52, 6);
      }
    }

    // Churning front bottom foam lip
    for (let i = 0; i < 6; i++) {
      const fx = 14 + i * 5.8 + Math.sin(phase * 2 + i) * 1.4;
      disc(fx, 59 + (i % 2), 2.3, 5);
      px(fx, 58 + (i % 2), 6);
    }

    // Flying crisp white spray claws flinging right-front
    for (let i = 0; i < 10; i++) {
      const su = (u * 1.5 + i * 0.10) % 1;
      const sx = 52 + surge + su * 14;
      const sy = 22 - swell + (i * 2.2) - Math.sin(su * Math.PI) * 6.0 + su * su * 14;
      if (sx > 75 || sy > 66 || sy < 8) continue;
      const dr = (1 - su * 0.55) * (i % 2 === 0 ? 1.7 : 1.1);
      disc(sx, sy, dr, 5);
      px(sx, sy - 0.25, 6);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tsunamisurge_iso;
},
function(){
const windblades_iso = (() => {
  // かまいたち（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#10342a", "#206c4e", "#4cba80", "#92e8b2", "#d8fce4", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawIsoSickle(cx, cy, sc, flash) {
    const cs = Math.cos(0.32), sn = Math.sin(0.32);
    const r = 15.0 * sc;
    // Extruded underside + gleaming angled wind sickle top face
    for (let pass = 0; pass < 2; pass++) {
      const yOff = pass === 0 ? 2.4 : 0;
      for (let i = 0; i <= 50; i++) {
        const s = i / 50;
        const a = -1.18 + s * 2.36;
        const lx = -4 * sc + Math.cos(a) * r;
        const ly = Math.sin(a) * r * 0.85;
        const px0 = cx + lx * cs - ly * sn;
        const py0 = cy + yOff + lx * sn + ly * cs;
        const w = 3.4 * sc * Math.sin(s * Math.PI);
        if (w < 0.4) continue;
        if (pass === 0) {
          disc(px0, py0, w, 2);
        } else {
          disc(px0, py0, w * 0.82, 3);
          disc(px0 + Math.cos(a) * w * 0.25, py0, w * 0.54, flash > 0.5 ? 5 : 4);
          if (w > 0.9) px(px0 + Math.cos(a) * w * 0.55, py0 + Math.sin(a) * w * 0.2, flash > 0.35 ? 6 : 5);
        }
      }
    }
    // 2:1 diagonal wind speed streaks trailing upper-left
    for (let k = -1; k <= 1; k++) {
      const ty = cy + k * (5.6 * sc);
      const tx1 = cx + (k === 0 ? 5 : 0) * sc;
      const len = (16 + (k === 0 ? 6 : 0)) * sc;
      for (let s = 0; s <= len; s++) {
        const f = 1 - s / len;
        if (f < 0.3 && (s & 1) === 0) continue;
        px(tx1 - s * 0.94, ty - s * 0.32, f > 0.65 && flash > 0.3 ? 6 : (f > 0.4 ? 5 : 4));
      }
    }
  }

  // Three blades staggered diagonally in isometric depth
  const blades = [
    { oy: -18, ox: -9, sc: 0.95, ph: 0.00 },
    { oy: 0,   ox: 9,  sc: 1.18, ph: 0.33 },
    { oy: 19,  ox: -4, sc: 0.92, ph: 0.67 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const bu = (u + b.ph) % 1;
      const shift = Math.sin(bu * TAU) * 8.0 + (bu - 0.5) * 8.0;
      const cx = Math.max(24, Math.min(58, 41 + b.ox + shift * 0.62));
      const cy = 40 + b.oy + shift * 0.2;
      drawIsoSickle(cx, cy, b.sc, Math.pow(Math.sin(bu * Math.PI), 2));
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windblades_iso;
},
function(){
const featherflurry_iso = (() => {
  // 羽根吹雪（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#4c381e", "#ba903e", "#eece76", "#fff2ba", "#e2ecf8", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }
  function drawFeather(cx, cy, ang, flip, scale, goldSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 9.0 * scale;
    const wid = 3.9 * scale * Math.max(0.45, Math.abs(flip));
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const curve = Math.sin(u * Math.PI) * 1.15 * scale;
        const dly = ly - curve;
        if (u < 0.20) {
          if (Math.abs(dly) <= 0.6) px(cx + dx, cy + dy, goldSide ? 2 : 5);
          continue;
        }
        const wu = (u - 0.20) / 0.80;
        const w = wid * Math.pow(Math.sin(Math.pow(wu, 0.72) * Math.PI), 0.78);
        if (Math.abs(dly) > w) continue;
        let c;
        if (Math.abs(dly) < 0.55) c = goldSide ? 4 : 5;
        else if (goldSide) c = dly < 0 ? 4 : (wu > 0.5 ? 3 : 2);
        else c = dly < -w * 0.2 ? 6 : (wu < 0.35 ? 5 : 6);
        px(cx + dx, cy + dy, c);
      }
    }
  }
  function goldMote(x, y, big) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6);
    px(ix - 1, iy, 3); px(ix + 1, iy, 3);
    px(ix, iy - 1, 3); px(ix, iy + 1, 3);
    if (big) {
      px(ix - 2, iy, 2); px(ix + 2, iy, 2);
      px(ix, iy - 2, 2); px(ix, iy + 2, 2);
    }
  }

  // 7 feathers swirling in a 2:1 elliptical helical path drifting rightward
  const feathers = [
    { ph: 0.00, oy: -12, sc: 1.04 }, { ph: 0.14, oy: 8, sc: 0.94 },
    { ph: 0.29, oy: -2, sc: 1.12 },  { ph: 0.43, oy: 13, sc: 0.88 },
    { ph: 0.57, oy: -14, sc: 0.96 }, { ph: 0.71, oy: 3, sc: 1.06 },
    { ph: 0.86, oy: -6, sc: 0.94 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const motes = [
      [20, 25, 0.1], [38, 19, 0.3], [57, 26, 0.5],
      [28, 54, 0.7], [49, 57, 0.9], [60, 44, 0.4],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph] = motes[i];
      const glow = Math.sin((u + ph) * TAU * 2) * 0.5 + 0.5;
      if (glow > 0.35) goldMote(mx + Math.sin(phase + i) * 1.5, my + Math.cos(phase + i) * 1.5, glow > 0.75);
    }

    const drawn = feathers.map((f, i) => {
      const fu = (u + f.ph) % 1;
      const a = phase + i * 0.95;
      const z = Math.sin(a);
      const x = 16 + fu * 48;
      const y = 39 + f.oy + z * 8.5 + Math.sin(fu * TAU * 1.2 - phase + i) * 3.0;
      const ang = -0.35 + Math.sin(phase + i * 1.3) * 0.55;
      const flip = Math.cos(phase + i * 1.15);
      return { x, y, ang, flip, sc: f.sc * (0.86 + (z + 1) * 0.14), z };
    });
    drawn.sort((a, b) => a.z - b.z);
    for (const d of drawn) drawFeather(d.x, d.y, d.ang, d.flip, d.sc, d.flip < 0);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return featherflurry_iso;
},
function(){
const leafstorm_iso = (() => {
  // 木の葉の嵐（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#102e18", "#1c5c28", "#349a3a", "#7ad442", "#c8f498", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 40, cy = 41, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function drawLeaf(lx0, ly0, ang, sc, bright, darkDepth) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 5.0 * sc, wid = 2.8 * sc;
    const r = Math.ceil(len + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(u * Math.PI);
        if (Math.abs(ly) > w) continue;
        let c;
        if (Math.abs(ly) < 0.45 && u > 0.15 && u < 0.85) c = 2;
        else if (darkDepth) c = ly < 0 ? 3 : 2;
        else if (bright) c = ly < 0 ? 5 : 4;
        else c = ly < 0 ? 4 : 3;
        px(lx0 + dx, ly0 + dy, c);
      }
    }
  }

  const leaves = [];
  for (let i = 0; i < 12; i++) {
    leaves.push({
      a0: (i / 12) * TAU,
      rOff: (i % 3 - 1) * 4.6,
      hOff: (i % 3 - 1) * 6.5,
      sc: 0.88 + (i % 3) * 0.16,
      bright: i % 2 === 0,
      spin: (i % 2 === 0 ? 1 : -1) * 2,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 2:1 elliptical white wind swirl arcs + vertical lift
    for (let arc = 0; arc < 3; arc++) {
      const a0 = phase + (arc / 3) * TAU;
      for (let s = 0; s <= 20; s++) {
        const f = s / 20;
        const a = a0 + f * 0.9;
        const r = 21.0 + arc * 2.5;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * aspect - (arc - 1) * 6.5, f > 0.25 && f < 0.75 ? 6 : 5);
      }
    }

    // Painter-sorted 2:1 orbital storm leaves (back darker/smaller -> front larger/bright!)
    const drawn = leaves.map(lf => {
      const a = lf.a0 + phase;
      const r = 23.5 + lf.rOff;
      const z = Math.sin(a);
      const x = cx + Math.cos(a) * r;
      const y = cy + z * r * aspect + lf.hOff + Math.sin(a * 2) * 2.5;
      return { x, y, a: a + phase * lf.spin, sc: lf.sc * (0.85 + (z + 1) * 0.15), bright: lf.bright, dark: z < -0.3, z };
    });
    drawn.sort((a, b) => a.z - b.z);
    for (const d of drawn) drawLeaf(d.x, d.y, d.a, d.sc, d.bright, d.dark);

    // Center sweeping wind curl
    for (let s = 0; s <= 22; s++) {
      const f = s / 22;
      px(26 + f * 28, cy + Math.sin(f * TAU - phase * 2) * 4.5, f > 0.25 && f < 0.75 ? 6 : 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leafstorm_iso;
},
function(){
const rockeruption_iso = (() => {
  // 岩石隆起（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#221814", "#4c3a30", "#765e4e", "#a4866e", "#c6ac90", "#e2d0b8",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function tri(ax, ay, bx, by, cx0, cy0, c, ridge) {
    const minX = Math.max(3, Math.floor(Math.min(ax, bx, cx0)));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(ax, bx, cx0)));
    const minY = Math.max(3, Math.floor(Math.min(ay, by, cy0)));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(ay, by, cy0)));
    const denom = (by - cy0) * (ax - cx0) + (cx0 - bx) * (ay - cy0);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy0) * (x - cx0) + (cx0 - bx) * (y - cy0)) / denom;
        const w2 = ((cy0 - ay) * (x - cx0) + (ax - cx0) * (y - cy0)) / denom;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) {
          let cc = c;
          if ((y + x * 2) % 13 === 0 && cc > 2) cc--;
          if (ridge && (w1 < 0.08 || w2 < 0.08 || w3 < 0.08)) cc = 1;
          px(x, y, cc);
        }
      }
    }
  }
  // True isometric basalt pyramid rock spike with lit left face & shadowed right face
  function drawIsoRock(bx, by, rx, h, leanX) {
    if (h < 8) return;
    const ry = rx * aspect;
    const tx = bx + leanX * h, ty = by - h;
    const bL = [bx - rx, by], bF = [bx, by + ry], bR = [bx + rx, by];
    tri(bL[0], bL[1], bF[0], bF[1], tx, ty, 4, false);
    tri(bF[0], bF[1], bR[0], bR[1], tx, ty, 2, false);
    // Mid-height faceted stone bevel for craggy rock feel
    const mL = [bx - rx * 0.56 + leanX * h * 0.45, by - h * 0.45];
    const mF = [bx + leanX * h * 0.45, by - h * 0.45 + ry * 0.56];
    const mR = [bx + rx * 0.56 + leanX * h * 0.45, by - h * 0.45];
    tri(mL[0], mL[1], mF[0], mF[1], tx, ty, 5, false);
    tri(mF[0], mF[1], mR[0], mR[1], tx, ty, 3, false);
    // Crisp internal facet ridge
    const steps = Math.ceil(h * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      px(bF[0] + (tx - bF[0]) * f, bF[1] + (ty - bF[1]) * f, 5);
      px(bL[0] + (tx - bL[0]) * f, bL[1] + (ty - bL[1]) * f, 1);
      px(bR[0] + (tx - bR[0]) * f, bR[1] + (ty - bR[1]) * f, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.28) emerge = 1.0 - 0.04 * Math.sin((u / 0.28) * Math.PI);
    else if (u < 0.68) {
      const k = (u - 0.28) / 0.40;
      emerge = 1.0 - 0.42 * (k * k * (3 - 2 * k));
    } else if (u < 0.82) emerge = 0.58;
    else {
      const k = (u - 0.82) / 0.18;
      emerge = 0.58 + 0.42 * (1 - Math.pow(1 - k, 3));
    }

    const baseY = 59;

    // 1. Back dust ring puffs
    const backPuffs = [[-20, -2, 6.8], [20, -2, 6.4], [-10, -7, 6.0], [10, -7, 5.8]];
    for (let i = 0; i < backPuffs.length; i++) {
      const [ox, oy, r0] = backPuffs[i];
      const swell = Math.sin(u * TAU + i * 1.4) * 1.0;
      disc(41 + ox, baseY + oy - (1 - emerge) * 3, r0 + swell, 5);
      disc(41 + ox - 0.6, baseY + oy - 1.2 - (1 - emerge) * 3, (r0 + swell) * 0.65, 6);
    }

    // 2. Back flanking rock spikes in 2:1 triangle arrangement
    drawIsoRock(25, baseY - 3, 10.2, 34 * emerge, -0.20);
    drawIsoRock(57, baseY - 3, 9.6, 30 * emerge, 0.22);

    // 3. Commanding tallest central basalt spire
    drawIsoRock(41, baseY + 2, 13.0, 50 * emerge, 0.02);

    // 4. Foreground 2:1 dust ring clouds
    const frontPuffs = [[-16, 4, 5.5], [16, 4, 5.2], [0, 7, 5.0], [-25, 2, 4.2], [25, 2, 4.2]];
    for (let i = 0; i < frontPuffs.length; i++) {
      const [ox, oy, r0] = frontPuffs[i];
      const rr = r0 + Math.cos(u * TAU + i * 1.2) * 0.85;
      disc(41 + ox, baseY + oy, rr, 4);
      disc(41 + ox, baseY + oy - 0.9, rr * 0.72, 5);
      disc(41 + ox - 0.5, baseY + oy - 1.6, rr * 0.48, 6);
    }

    // 5. Flying pebbles jumping in 3D parabolic arcs
    const pebbles = [
      { ox: -17, xSp: -10, h: 28, ph: 0.0, r: 2.3 },
      { ox: 16,  xSp: 11, h: 31, ph: 0.12, r: 2.4 },
      { ox: -8,  xSp: -13, h: 35, ph: 0.35, r: 2.0 },
      { ox: 9,   xSp: 12, h: 24, ph: 0.55, r: 2.1 },
      { ox: -20, xSp: -5, h: 20, ph: 0.72, r: 1.8 },
      { ox: 20,  xSp: 6,  h: 22, ph: 0.85, r: 1.9 },
    ];
    for (const pb of pebbles) {
      const pu = (u + pb.ph) % 1;
      const px0 = 41 + pb.ox + pb.xSp * pu;
      const py0 = baseY - 6 - 4 * pb.h * pu * (1 - pu);
      if (py0 < 7 || px0 < 6 || px0 > S - 7) continue;
      disc(px0, py0, pb.r, 2);
      disc(px0 - 0.4, py0 - 0.4, Math.max(0.5, pb.r * 0.65), 4);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rockeruption_iso;
},
function(){
const sandstorm_iso = (() => {
  // 砂嵐の渦（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#422c16", "#885e2e", "#c28e4a", "#e4ba72", "#f8dea2", "#fff6d6",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Layered diagonal ochre wind ribbons sweeping back-left -> front-right (2:1 depth!)
    const bands = [
      { oy: -18, amp: 4.0, ph: 0.0, w: 2.5 },
      { oy: -6,  amp: 4.8, ph: 1.5, w: 3.1 },
      { oy: 6,   amp: 5.0, ph: 3.1, w: 3.3 },
      { oy: 18,  amp: 3.8, ph: 4.5, w: 2.4 },
    ];
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 11 + s * 60;
        const y = 32 + bn.oy + s * 16 + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.78);
        const th = bn.w * env * (0.85 + s * 0.28);
        if (th < 0.42) continue;
        disc(x, y, th, 2);
        disc(x, y - 0.35, Math.max(0.4, th * 0.74), 3);
        disc(x, y - 0.7, Math.max(0.35, th * 0.48), b % 2 === 0 ? 5 : 4);
      }
    }

    // Billowing sand dust clouds drifting diagonally
    for (let i = 0; i < 4; i++) {
      const pu = (u + i * 0.25) % 1;
      const px0 = 15 + pu * 52;
      const py0 = 26 + (i % 2) * 16 + pu * 14 + Math.sin(pu * TAU + i) * 3.0;
      const pr = Math.sin(pu * Math.PI) * 5.6;
      if (pr < 1.2) continue;
      disc(px0, py0, pr, 3);
      disc(px0, py0 - 0.7, pr * 0.72, 4);
      disc(px0 - 0.6, py0 - 1.1, pr * 0.42, 5);
    }

    // Fine golden sand grains racing diagonally
    for (let i = 0; i < 30; i++) {
      const gu = (u * 2 + i * 0.033) % 1;
      const gx = 10 + gu * 62;
      const gy = 14 + ((i * 19) % 44) + gu * 14 + Math.sin(gu * TAU * 1.5 - phase + i) * 3.0;
      if (gy < 9 || gy > 72) continue;
      px(gx, gy, i % 4 === 0 ? 6 : i % 2 === 0 ? 5 : 4);
      if (i % 5 === 0) px(gx - 1, gy, 3);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandstorm_iso;
},
function(){
const thornbind_iso = (() => {
  // 茨の拘束（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101a12", "#163e22", "#266c34", "#4ca24a",
    "#88c672", "#761624", "#c22a3e", "#f47684",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 17, botY = 61, aspect = 0.46;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawThorn(x, y, dirX, dirY) {
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const px0 = x + dirX * 5.2 * f, py0 = y + dirY * 5.2 * f;
      disc(px0, py0, (1 - f) * 1.2, f > 0.6 ? 5 : 2);
      if (f > 0.4) px(px0, py0, 5);
    }
  }
  function drawRoseBud(bx, by, openAmt) {
    disc(bx, by, 3.0 + openAmt * 0.75, 6);
    disc(bx, by - 0.5, 2.2 + openAmt * 0.55, 7);
    if (openAmt > 0.35) {
      px(bx - 2, by - 1, 7); px(bx + 2, by - 1, 7);
      px(bx - 2, by - 2, 8); px(bx + 2, by - 2, 8);
      px(bx, by - 2, 8); px(bx, by - 1, 6);
    } else {
      px(bx - 0.5, by - 1.2, 8);
    }
  }
  function drawVine(frontPass, phase, tighten, openAmt, strandOff) {
    const samples = 145;
    const rxBase = 24.5 - tighten * 5.0;
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const a = s * TAU * 2.15 + strandOff + Math.sin(phase) * 0.25;
      const z = Math.sin(a);
      if (frontPass ? z < 0 : z >= 0) continue;
      const env = 0.72 + 0.28 * Math.sin(s * Math.PI);
      const rx = rxBase * env;
      const px0 = cx + Math.cos(a) * rx;
      // 2:1 elliptical helical projection!
      const py0 = botY - s * (botY - topY) + z * rx * aspect;
      const th = (frontPass ? 3.1 : 2.3) * (0.62 + 0.38 * Math.sin(s * Math.PI));
      if (th < 0.75) continue;
      if (frontPass) {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.5, th * 0.76, 3);
        disc(px0 - 0.35, py0 - 0.9, th * 0.45, 4);
      } else {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.45, th * 0.52, 3);
      }
      if (i > 6 && i < samples - 6 && i % 14 === 0) {
        const outX = Math.cos(a), outY = -0.35;
        const d = Math.hypot(outX, outY) || 1;
        drawThorn(px0, py0, outX / d, outY / d);
      }
      if (frontPass && (i === 34 || i === 104) && strandOff === 0) drawRoseBud(px0, py0 - 2.4, openAmt);
      if (frontPass && i === 70 && strandOff > 0) drawRoseBud(px0, py0 - 2.4, openAmt);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const tighten = Math.sin(phase) * 0.5 + 0.5;
    const openAmt = Math.pow(tighten, 1.3);

    drawVine(false, phase, tighten, openAmt, 0);
    drawVine(false, phase, tighten, openAmt, Math.PI);
    drawVine(true, phase, tighten, openAmt, 0);
    drawVine(true, phase, tighten, openAmt, Math.PI);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thornbind_iso;
},
function(){
const sunbeam_iso = (() => {
  // 閃光照射（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#684416", "#c08626", "#f2c248", "#ffe480", "#fff8c8", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  const motes = [
    { s: 0.16, p: -2.0, ph: 0.0 },  { s: 0.34, p: 4.5, ph: 0.22 },
    { s: 0.50, p: -5.5, ph: 0.44 }, { s: 0.64, p: 3.5, ph: 0.66 },
    { s: 0.78, p: -3.5, ph: 0.85 }, { s: 0.30, p: -9.0, ph: 0.35 },
    { s: 0.58, p: 9.5, ph: 0.58 },  { s: 0.42, p: 1.0, ph: 0.74 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const breath = Math.sin(phase) * 0.5 + 0.5;
    // Upper-right solar source -> lower-left 2:1 elliptical pool of light!
    const x0 = 60, y0 = 15;
    const x1 = 29, y1 = 58;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;

    // 1. Isometric 2:1 glowing floor pool where beam lands!
    const poolRx = 18.5 + breath * 1.8, poolRy = poolRx * aspect;
    for (let py = -Math.ceil(poolRy + 1); py <= Math.ceil(poolRy + 1); py++) {
      for (let pxOff = -Math.ceil(poolRx + 1); pxOff <= Math.ceil(poolRx + 1); pxOff++) {
        const d = Math.hypot(pxOff / poolRx, py / poolRy);
        if (d > 1) continue;
        const checker = ((Math.round(x1 + pxOff) + Math.round(y1 + py)) & 1) === 0;
        let c;
        if (d < 0.35 + breath * 0.08) c = 6;
        else if (d < 0.65) c = checker ? 6 : 5;
        else if (d < 0.86) c = checker ? 5 : 4;
        else c = 3;
        px(x1 + pxOff, y1 + py, c);
      }
    }

    // 2. Diagonal conical sunlit beam shaft connecting upper source to 2:1 ground pool
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const bx = x0 + dx * s, by = y0 + dy * s;
      const hw = (5.2 + s * 13.0) * (0.94 + breath * 0.1);
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        const ad = Math.abs(k);
        if (ad > hw) continue;
        const rn = ad / Math.max(1, hw);
        const wx = bx + nx * k, wy = by + ny * k;
        const checker = ((Math.round(wx) + Math.round(wy)) & 1) === 0;
        const rayBand = Math.sin(rn * 9) * 0.5 + 0.5;
        let c;
        if (rn < 0.30 + breath * 0.08) c = 6;
        else if (rn < 0.56) c = (checker || rayBand > 0.45) ? 6 : 5;
        else if (rn < 0.78) c = checker ? 5 : 4;
        else if (rn < 0.92) c = 3;
        else c = 2;
        px(wx, wy, c);
      }
    }

    // 3. Solar origin burst flare
    const flareR = 4.6 + breath * 1.5;
    disc(x0, y0, flareR + 1.0, 3);
    disc(x0, y0, flareR, 4);
    disc(x0, y0, flareR * 0.72, 5);
    disc(x0, y0, flareR * 0.48, 6);
    for (let k = -6; k <= 6; k++) {
      px(x0 + k, y0, Math.abs(k) <= 2 ? 6 : 4);
      px(x0, y0 + k, Math.abs(k) <= 2 ? 6 : 4);
    }

    // 4. Drifting sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const ms = Math.max(0.12, Math.min(0.88, m.s + Math.sin(mu * TAU) * 0.08));
      const mp = m.p + Math.cos(mu * TAU + i) * 2.0;
      const mx = x0 + dx * ms + nx * mp, my = y0 + dy * ms + ny * mp;
      px(mx, my, 6);
      if (Math.sin(mu * TAU * 2 + i) > 0.3) {
        px(mx - 1, my, 5); px(mx + 1, my, 5);
        px(mx, my - 1, 5); px(mx, my + 1, 5);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunbeam_iso;
}
]);
