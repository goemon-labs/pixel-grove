window.pixelBatch("2231-hi",[
function(){
const waterblade_hi = (() => {
  // 水流斬波　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#0e2246"), // 1 outline deep marine
    hex("#1c4a8a"), // 2 outline sapphire
    hex("#14499e"), // 3 deep translucent blue
    hex("#2474cc"), // 4 rich ocean blue
    hex("#3da4eb"), // 5 clear aqua water
    hex("#7ed2fc"), // 6 bright splash cyan
    hex("#c7f0ff"), // 7 frothy seafoam
    hex("#ffffff"), // 8 pure white crest & bubbles
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const bubbles = [
    { ox: -16, oy: -34, ph: 0.00, r: 5.0 },
    { ox: -27, oy: -11, ph: 0.22, r: 5.9 },
    { ox: -18, oy: 11, ph: 0.44, r: 4.8 },
    { ox: -32, oy: 27, ph: 0.66, r: 5.2 },
    { ox: -9, oy: 36, ph: 0.85, r: 4.3 },
    { ox: -36, oy: -23, ph: 0.35, r: 4.1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const lunge = Math.sin(phase) * 6.8 + 3.4;
    const cx = 78 + lunge, cy = 80;

    // 1. Sleek curved translucent water blade
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.24 + s * 2.48;
      const r = 51.5;
      const bx = cx - 9 + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const env = Math.pow(Math.sin(s * Math.PI), 0.78);
      const thick = 12.2 * env;
      if (thick < 1.2) continue;
      const ti = Math.ceil(thick);
      const txL = Math.ceil(thick + 7.5);
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const sheen = Math.sin(s * 10 - phase * 3);

      for (let dy = -ti; dy <= ti; dy++) {
        for (let dx = -txL; dx <= ti; dx++) {
          const d = Math.hypot(dx < 0 ? dx * 0.74 : dx, dy);
          if (d > thick) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const edgeGlow = cosA * dx + sinA * dy;
          const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
          let c;
          if (edgeGlow > thick * 0.44) c = 8;
          else if (edgeGlow > thick * 0.16) c = sheen > 0.15 ? 8 : 7;
          else if (d < thick * 0.62) c = thr > 0 ? 6 : 5;
          else if (dx < -thick * 0.35) c = 3;
          else c = 4;
          setMax(px, py, c);
        }
      }
    }

    // 2. Trailing bubbly white-cyan foam wake
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = Math.max(20, cx + b.ox - bu * 22);
      const by = cy + b.oy + Math.sin(bu * TAU + i) * 4.5;
      if (bu < 0.78) {
        const br = b.r * (0.65 + 0.42 * (1 - bu));
        discMax(bx, by, br, 5);
        discMax(bx - 0.4, by - 0.4, Math.max(1.0, br * 0.74), 7);
        discMax(bx - 1.0, by - 1.0, Math.max(0.7, br * 0.32), 8);
      } else {
        const p = (bu - 0.78) / 0.22;
        const dr = 3.2 + p * 4.6;
        setMax(Math.round(bx - dr), Math.round(by), 7);
        setMax(Math.round(bx + dr), Math.round(by), 7);
        setMax(Math.round(bx), Math.round(by - dr), 8);
        setMax(Math.round(bx), Math.round(by + dr), 6);
      }
    }

    // Leading spray droplets
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.34;
      const sx = Math.round(cx + 45 * Math.cos(a) + 4);
      const sy = Math.round(cy + 45 * Math.sin(a));
      setMax(sx, sy, k === 0 ? 8 : 7);
      setMax(sx + 1, sy, 6);
    }

    // Selective 1px deep marine outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterblade_hi;
},
function(){
const bubbleburst_hi = (() => {
  // 泡の破裂　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#163661"), // 1 outline deep cerulean
    hex("#2b64ad"), // 2 outline crisp blue
    hex("#2e7ec7"), // 3 deep blue bubble rim
    hex("#5cb0ed"), // 4 sky blue sheen
    hex("#a8e2fc"), // 5 bright icy rim
    hex("#d9f6ff"), // 6 airy inner blue tint
    hex("#f29ec8"), // 7 pink iridescence
    hex("#ffd1e8"), // 8 soft blush iridescence
    hex("#ffffff"), // 9 pure white specular glint
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function drawBubble(cx, cy, r) {
    const ri = Math.ceil(r + 0.5);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const nu = dx / r, nv = dy / r;
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16;
        if (d > r - 2.2) {
          const pink = nu > 0.08 && nv > 0.08;
          const topLight = nu < -0.1 && nv < -0.1;
          setPx(px, py, pink ? 7 : (topLight ? 6 : 3));
        } else if (d > r - 5.4) {
          const pink = nu > 0.14 && nv > 0.12;
          if (pink) setPx(px, py, d > r - 3.6 ? 7 : 8);
          else if (nv < -0.2 && nu < 0.1) setPx(px, py, 6);
          else if (thr > 0.42) setPx(px, py, 4);
          else if (thr > 0.18) setPx(px, py, 5);
        } else if (thr > 0.72) {
          setPx(px, py, 6);
        }
      }
    }
    // Curved upper-left soap specular highlight
    const hx = cx - r * 0.36, hy = cy - r * 0.36;
    disc(hx, hy, Math.max(2.0, r * 0.18), 9);
    if (r >= 13) {
      disc(hx + r * 0.24, hy - r * 0.12, 1.5, 9);
      setPx(Math.round(hx - r * 0.14), Math.round(hy + r * 0.22), 6);
    }
    // Soft bottom-right pink-white bounce glint
    disc(cx + r * 0.42, cy + r * 0.36, Math.max(1.2, r * 0.10), 9);
  }

  function drawPop(cx, cy, r, k) {
    const ringR = r * (0.85 + k * 0.52);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.3;
      const px0 = cx + Math.cos(a) * ringR;
      const py0 = cy + Math.sin(a) * ringR;
      const dr = (1 - k * 0.72) * (i % 2 === 0 ? 3.2 : 2.1);
      if (dr < 0.9) setPx(Math.round(px0), Math.round(py0), i % 2 === 0 ? 9 : 5);
      else {
        disc(px0, py0, dr, i % 3 === 0 ? 7 : 4);
        disc(px0 - 0.5, py0 - 0.5, dr * 0.55, 9);
      }
    }
    if (k < 0.35) {
      for (let m = -5; m <= 5; m++) {
        setPx(Math.round(cx + m), Math.round(cy), 9);
        setPx(Math.round(cx), Math.round(cy + m), 9);
      }
    }
  }

  const bubbles = [
    { x: 52, r: 16.0, ph: 0.72, yBot: 124, yTop: 41 },
    { x: 105, r: 18.2, ph: 0.50, yBot: 124, yTop: 43 },
    { x: 78, r: 14.2, ph: 0.30, yBot: 126, yTop: 46 },
    { x: 43, r: 12.0, ph: 0.14, yBot: 126, yTop: 55 },
    { x: 114, r: 13.2, ph: 0.92, yBot: 126, yTop: 50 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = b.x + Math.sin(bu * TAU * 1.5 + i * 1.7) * 5.0;
      if (bu < 0.78) {
        const rise = bu / 0.78;
        const by = b.yBot + (b.yTop - b.yBot) * rise;
        const grow = 0.78 + 0.24 * Math.sin(Math.min(1, rise * 1.2) * (Math.PI / 2));
        drawBubble(bx, by, b.r * grow);
      } else {
        drawPop(bx, b.yTop, b.r, (bu - 0.78) / 0.22);
      }
    }

    // Selective 1px deep cerulean outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 6 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubbleburst_hi;
},
function(){
const tsunamisurge_hi = (() => {
  // 大波のうねり　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#0e1838"), // 1 outline deep midnight navy
    hex("#1b356e"), // 2 outline ocean blue
    hex("#102c70"), // 3 deep abyssal ocean shadow
    hex("#1a4da6"), // 4 rich tidal shadow
    hex("#2878d4"), // 5 bold ocean blue
    hex("#4db0f2"), // 6 bright sea cyan
    hex("#9ee0fc"), // 7 pale seafoam crest
    hex("#dff6ff"), // 8 frothy white-blue
    hex("#ffffff"), // 9 crisp white foam & spray
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const surge = Math.sin(phase) * 5.6;
    const swell = Math.sin(phase) * 4.6;

    // 1. Broad sweeping great tidal wave body with hollowed barrel
    for (let y = 34; y <= 128; y++) {
      for (let x = 18; x <= 138; x++) {
        const lx = x - surge;
        const backSlope = 123 - 73 * Math.pow(Math.max(0, Math.min(1, (lx - 23) / 77)), 1.35);
        const botY = 126 - Math.pow(Math.max(0, lx - 87) / 32, 2) * 8.0;
        if (y > botY) continue;
        const hx = lx - 110;
        const hy = y - (94 - swell * 0.4);
        const hollow = Math.hypot(hx * 0.85, hy);
        const inBody = y >= backSlope - swell * 0.4 && lx <= 105 && (hollow >= 26.2 || lx < 82);
        const crestD = Math.hypot((lx - 98) * 0.9, y - (55 - swell * 0.6));
        const inHook = crestD <= 31 && (y <= 78 || lx >= 82) && hollow >= 18.7;
        if (!inBody && !inHook) continue;
        if (lx < 34 && y > 110 && Math.hypot(lx - 36, y - 110) > 19.4) continue;

        const stripe = Math.sin((y - backSlope) * 0.19 + lx * 0.065 - phase * 2);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        let c;
        if (y > 117) c = thr > 0 ? 4 : 3;
        else if (hollow < 33 && lx > 78) c = 3;
        else if (y < backSlope + 6.5 && lx > 46) c = 6;
        else if (stripe > 0.58 && y < 110) c = 6;
        else if (y > 103 && thr > 0.05) c = 4;
        else c = stripe > 0.05 ? 5 : 4;
        setPx(x, y, c);
      }
    }

    // 2. Sculpted frothy white curling foam wave crest
    const crest = [
      [66 + surge, 59 - swell, 7.0],
      [80 + surge, 48 - swell, 8.6],
      [96 + surge, 41 - swell, 10.0],
      [112 + surge, 48 - swell, 10.5],
      [123 + surge, 59 - swell, 9.4],
      [126 + surge, 71 - swell, 7.5],
      [116 + surge, 80 - swell, 5.7],
    ];
    for (let i = 0; i < crest.length; i++) {
      const [px0, py0, rr] = crest[i];
      const wob = Math.sin(phase * 2 + i * 1.1) * 2.0;
      discMax(px0, py0 + wob, rr, 6);
      discMax(px0 + 0.9, py0 - 1.3 + wob, rr * 0.80, 7);
      discMax(px0 + 1.3, py0 - 2.6 + wob, rr * 0.58, 9);
    }

    // Churning white foam lip along bottom base
    for (let i = 0; i < 8; i++) {
      const fx = 31 + i * 10.5 + Math.sin(phase * 2 + i) * 3.0;
      discMax(fx, 121 + (i & 1) * 2, 4.6, 7);
      discMax(fx, 119 + (i & 1) * 2, 2.8, 9);
    }

    // 3. Flying crisp white spray claws bursting rightward
    for (let i = 0; i < 14; i++) {
      const su = (u * 1.5 + i / 14) % 1;
      const sx = 114 + surge + su * 23;
      const sy = 46 - swell + i * 3.3 - Math.sin(su * Math.PI) * 12.5 + su * su * 29;
      if (sx > 144 || sy > 128 || sy < 14) continue;
      const dr = (1 - su * 0.55) * (i % 2 === 0 ? 3.5 : 2.1);
      discMax(sx, sy, dr, 7);
      discMax(sx, sy - 0.5, dr * 0.6, 9);
    }

    // Selective 1px deep midnight navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tsunamisurge_hi;
},
function(){
const windblades_hi = (() => {
  // かまいたち　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#103428"), // 1 outline deep forest teal
    hex("#1e5942"), // 2 outline jade
    hex("#1f6b4d"), // 3 shaded wind jade
    hex("#3da873"), // 4 rich wind green
    hex("#7de0a8"), // 5 crisp mint wind
    hex("#bcf7d4"), // 6 pale emerald blade
    hex("#e8fff0"), // 7 gleaming light wind
    hex("#ffffff"), // 8 pure white razor flash
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawSickle(cx, cy, scale, flash) {
    const r = 30.8 * scale;
    const steps = 82;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.18 + s * 2.36;
      const px0 = cx - 9 * scale + Math.cos(a) * r;
      const py0 = cy + Math.sin(a) * r * 0.88;
      const env = Math.sin(s * Math.PI);
      const w = 7.3 * scale * env;
      if (w < 0.8) continue;
      discMax(px0, py0, w, 3);
      discMax(px0 + 0.8, py0, w * 0.78, 4);
      discMax(px0 + Math.cos(a) * w * 0.25, py0, w * 0.56, flash > 0.5 ? 6 : 5);
      if (w > 1.8) {
        discMax(px0 + Math.cos(a) * w * 0.48, py0 + Math.sin(a) * w * 0.16, Math.max(0.8, w * 0.30), flash > 0.35 ? 8 : 7);
      }
    }
    // Thin horizontal white wind speed streaks behind blade
    for (let k = -1; k <= 1; k++) {
      const ty = Math.round(cy + k * (12 * scale));
      const tx1 = cx + (k === 0 ? 11 : 0) * scale;
      const tx0 = Math.max(12, tx1 - (32 + (k === 0 ? 14 : 0)) * scale);
      for (let x = Math.round(tx0); x <= Math.round(tx1); x++) {
        const f = (x - tx0) / Math.max(1, tx1 - tx0);
        if (f < 0.28 && (x & 1) === 0) continue;
        const c = f > 0.65 && flash > 0.3 ? 8 : (f > 0.4 ? 7 : 5);
        setMax(x, ty, c);
        if (k === 0 && f > 0.5) setMax(x, ty + 1, 6);
      }
    }
  }

  const blades = [
    { oy: -38, ox: -18, sc: 0.95, ph: 0.00 },
    { oy: 0, ox: 18, sc: 1.15, ph: 0.33 },
    { oy: 38, ox: -7, sc: 0.90, ph: 0.67 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const bu = (u + b.ph) % 1;
      const xShift = Math.sin(bu * TAU) * 19 + (bu - 0.5) * 18;
      const cx = Math.max(46, Math.min(119, 78 + b.ox + xShift * 0.65));
      const cy = 80 + b.oy;
      const flash = Math.pow(Math.sin(bu * Math.PI), 2);
      drawSickle(cx, cy, b.sc, flash);
    }

    // Selective 1px deep forest-teal outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windblades_hi;
},
function(){
const featherflurry_hi = (() => {
  // 羽根吹雪　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#4d381c"), // 1 outline deep warm bronze
    hex("#82612b"), // 2 outline antique gold
    hex("#a87f34"), // 3 deep shaded gold vane
    hex("#d6af52"), // 4 warm pale gold vane
    hex("#f2dc94"), // 5 cream gold highlight
    hex("#fff3c9"), // 6 soft ivory sheen
    hex("#c4d4e8"), // 7 cool soft white-feather shadow
    hex("#e6effa"), // 8 delicate feather mid
    hex("#ffffff"), // 9 pure white feather glow
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    grid[iy * S + ix] = c;
  }

  function drawFeather(cx, cy, ang, flip, scale, goldSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 19.2 * scale;
    const wid = 8.2 * scale * Math.max(0.45, Math.abs(flip));
    const r = Math.ceil(len + 3);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const curve = Math.sin(u * Math.PI) * 2.5 * scale;
        const dly = ly - curve;
        if (u < 0.20) {
          if (Math.abs(dly) <= 1.2) setPx(Math.round(cx + dx), Math.round(cy + dy), goldSide ? 3 : 7);
          continue;
        }
        const wu = (u - 0.20) / 0.80;
        const barb = Math.sin((wu * 18 - Math.abs(dly) * 0.45)) * 0.45;
        const w = wid * Math.pow(Math.sin(Math.pow(wu, 0.72) * Math.PI), 0.78) + (wu > 0.15 && wu < 0.9 ? barb * 0.35 : 0);
        if (Math.abs(dly) > w) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
        let c;
        if (Math.abs(dly) < 0.95) {
          c = goldSide ? 6 : 7; // central rachis quill
        } else if (goldSide) {
          if (dly < 0) c = wu > 0.35 ? 6 : 5;
          else c = wu > 0.55 + thr * 0.15 ? 4 : 3;
        } else {
          if (dly < -w * 0.22) c = 9;
          else c = wu < 0.32 + thr * 0.14 ? 7 : thr > 0.1 ? 8 : 9;
        }
        setPx(px, py, c);
      }
    }
  }

  function goldMote(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 9);
    for (let k = 1; k <= arm; k++) {
      const c = k <= 1 ? 6 : 4;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
    }
  }

  const feathers = [
    { ph: 0.00, oy: -27, sc: 1.04 }, { ph: 0.14, oy: 18, sc: 0.92 },
    { ph: 0.29, oy: -5, sc: 1.12 }, { ph: 0.43, oy: 30, sc: 0.88 },
    { ph: 0.57, oy: -32, sc: 0.96 }, { ph: 0.71, oy: 7, sc: 1.06 },
    { ph: 0.86, oy: -14, sc: 0.94 },
  ];

  const motes = [
    [41, 50, 0.1], [78, 39, 0.3], [114, 53, 0.5],
    [57, 110, 0.7], [98, 114, 0.9], [119, 87, 0.4],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph] = motes[i];
      const glow = Math.sin((u + ph) * TAU * 2) * 0.5 + 0.5;
      if (glow > 0.32) goldMote(mx + Math.sin(phase + i) * 3.4, my + Math.cos(phase + i) * 3.4, glow > 0.72 ? 4 : 2);
    }

    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const x = 32 + fu * 96;
      const y = 80 + f.oy + Math.sin(fu * TAU * 1.2 - phase + i) * 11.8;
      const ang = -0.45 + Math.sin(phase + i * 1.3) * 0.55;
      const flip = Math.cos(phase + i * 1.15);
      drawFeather(x, y, ang, flip, f.sc, flip < 0);
    }

    // Selective 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return featherflurry_hi;
},
function(){
const leafstorm_hi = (() => {
  // 木の葉の嵐　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#102e18"), // 1 outline deep forest
    hex("#21572a"), // 2 outline shadow leaf
    hex("#1a5c28"), // 3 dark leaf shadow / midrib vein
    hex("#2d8a38"), // 4 shaded emerald leaf
    hex("#44b542"), // 5 vivid emerald leaf
    hex("#7de046"), // 6 bright chartreuse leaf
    hex("#c9f598"), // 7 pale lime wind glint
    hex("#ffffff"), // 8 crisp white wind swirl
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function drawLeaf(cx, cy, ang, scale, bright) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 10.6 * scale;
    const wid = 6.0 * scale;
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(u * Math.PI);
        if (Math.abs(ly) > w) continue;
        // Central midrib vein + delicate angled side veins
        const midVein = Math.abs(ly) < 0.72 && u > 0.12 && u < 0.88;
        const sideVein = Math.abs((Math.abs(ly) - (u * 5.2 % 2.4))) < 0.42 && Math.abs(ly) < w * 0.78 && u > 0.2 && u < 0.82;
        let c;
        if (midVein) c = 3;
        else if (sideVein) c = bright ? 5 : 4;
        else if (bright) c = ly < 0 ? (u > 0.3 && u < 0.7 ? 7 : 6) : 5;
        else c = ly < 0 ? 5 : 4;
        setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  const leaves = [];
  for (let i = 0; i < 12; i++) {
    leaves.push({
      a0: (i / 12) * TAU,
      rOff: (i % 3 - 1) * 10.0,
      sc: 0.86 + (i % 3) * 0.16,
      bright: i % 2 === 0,
      spin: (i % 2 === 0 ? 1 : -1) * 2,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, cy = 80;

    // Wispy curved white wind arcs sweeping around vortex
    for (let arc = 0; arc < 3; arc++) {
      const a0 = phase + (arc / 3) * TAU;
      for (let s = 0; s <= 32; s++) {
        const f = s / 32;
        const a = a0 + f * 0.85;
        const rx = 41 + arc * 5.0;
        const ry = 33 + arc * 4.1;
        const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
        discMax(px, py, Math.sin(f * Math.PI) * 1.4 + 0.5, f > 0.25 && f < 0.75 ? 8 : 7);
      }
    }

    // Center sweeping wind curl across vortex
    for (let s = 0; s <= 38; s++) {
      const f = s / 38;
      discMax(52 + f * 55, 80 + Math.sin(f * TAU - phase * 2) * 11.4, Math.sin(f * Math.PI) * 1.4 + 0.5, f > 0.25 && f < 0.75 ? 8 : 7);
    }

    // Swirling vivid emerald & chartreuse veined leaves
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const a = lf.a0 + phase;
      const rx = 47 + lf.rOff;
      const ry = 38 + lf.rOff * 0.75;
      drawLeaf(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a + phase * lf.spin, lf.sc, lf.bright);
    }

    // Selective 1px deep forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leafstorm_hi;
},
function(){
const rockeruption_hi = (() => {
  // 岩石隆起　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#221814"), // 1 outline deep charcoal brown
    hex("#3d2c24"), // 2 outline warm dark rock
    hex("#423128"), // 3 deep shaded rock facet
    hex("#5c4639"), // 4 shaded rock mid
    hex("#7a5f4d"), // 5 mid brown-gray stone
    hex("#9e7e66"), // 6 warm lit rock facet
    hex("#bfa084"), // 7 bright rim bevel
    hex("#d6bfa4"), // 8 dust cloud mid
    hex("#ebe0cf"), // 9 sunlit dust puff highlight
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function drawRockSpike(bx, by, h, halfW, lean) {
    if (h < 18) return;
    const ty = by - h;
    const botY = by + 7;
    for (let y = Math.round(ty); y <= Math.round(botY); y++) {
      const f = (y - ty) / Math.max(1, by - ty);
      let hw;
      if (y <= by) {
        const notch = Math.sin(f * 10 + bx * 0.4) * 0.14 + Math.cos(f * 23 + bx) * 0.05;
        hw = halfW * Math.pow(f, 0.72) * (1 + notch);
      } else {
        hw = halfW * (1 - ((y - by) / 8.0) * 0.45);
      }
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - hw);
      const xR = Math.round(cx + hw);
      const ridge = cx - hw * 0.12 + Math.sin(y * 0.18 + bx) * 2.5;
      const rightRidge = cx + hw * 0.42;

      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === Math.round(ty)) {
          setPx(x, y, 1);
          continue;
        }
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        let c;
        if (x < ridge) {
          const lit = (f < 0.42 || x <= xL + 2) ? 7 : 6;
          c = thr > 0.28 && lit === 6 ? 7 : lit;
        } else if (x < rightRidge) {
          c = f < 0.28 ? 6 : thr > 0.12 ? 5 : 4;
          if (Math.abs(x - ridge) < 1.2) c = 7;
        } else {
          c = f < 0.35 && thr > 0.2 ? 4 : 3;
        }
        // Organic jagged strata cracks for craggy basalt stone
        const strata = (y + Math.sin(x * 0.25 + bx) * 3.8 + x * 0.28) % 21;
        if (strata > 0 && strata < 1.3 && x > xL + 3 && x < xR - 3) c = Math.max(3, c - 1);
        setPx(x, y, c);
      }
    }
  }

  const backPuffs = [[-39, -2, 14.2], [39, -2, 13.2], [-21, 5, 12.8], [21, 5, 12.4]];
  const frontPuffs = [[-30, 7, 11.4], [30, 7, 11.0], [0, 9, 10.5], [-48, 5, 8.6], [48, 5, 8.6]];
  const pebbles = [
    { ox: -34, xSp: -21, h: 57, ph: 0.0, r: 4.8 },
    { ox: 32, xSp: 23, h: 64, ph: 0.12, r: 5.2 },
    { ox: -16, xSp: -27, h: 73, ph: 0.35, r: 4.1 },
    { ox: 18, xSp: 25, h: 50, ph: 0.55, r: 4.3 },
    { ox: -41, xSp: -9, h: 41, ph: 0.72, r: 3.6 },
    { ox: 41, xSp: 11, h: 46, ph: 0.85, r: 3.8 },
  ];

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

    const baseY = 126;

    // 1. Billowing tan dust clouds behind rock pillars
    for (let i = 0; i < backPuffs.length; i++) {
      const [ox, oy, r0] = backPuffs[i];
      const rr = r0 + Math.sin(u * TAU + i * 1.4) * 2.0;
      const py = baseY + oy - (1 - emerge) * 7;
      discMax(80 + ox, py, rr, 7);
      discMax(80 + ox - 1.3, py - 2.6, rr * 0.68, 9);
    }

    // 2. Flanking angled basalt pillars
    drawRockSpike(48, baseY, 71 * emerge, 18.8, -0.20);
    drawRockSpike(112, baseY, 62 * emerge, 17.4, 0.22);

    // 3. Tallest central craggy spire
    drawRockSpike(80, baseY + 2, 105 * emerge, 24.2, 0.02);

    // 4. Rolling foreground dust puffs
    for (let i = 0; i < frontPuffs.length; i++) {
      const [ox, oy, r0] = frontPuffs[i];
      const rr = r0 + Math.cos(u * TAU + i * 1.2) * 1.8;
      discMax(80 + ox, baseY + oy, rr, 6);
      discMax(80 + ox, baseY + oy - 2.0, rr * 0.74, 8);
      discMax(80 + ox - 1.1, baseY + oy - 3.6, rr * 0.48, 9);
    }

    // 5. Flying tumbling stone pebbles
    for (const pb of pebbles) {
      const pu = (u + pb.ph) % 1;
      const px0 = 80 + pb.ox + pb.xSp * pu;
      const py0 = baseY - 14 - 4 * pb.h * pu * (1 - pu);
      if (py0 < 14 || px0 < 12 || px0 > S - 13) continue;
      discMax(px0, py0, pb.r, 3);
      discMax(px0 - 0.8, py0 - 0.8, pb.r * 0.72, 5);
      discMax(px0 - 1.2, py0 - 1.4, pb.r * 0.40, 7);
    }

    // Selective 1px deep charcoal-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 8 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rockeruption_hi;
},
function(){
const sandstorm_hi = (() => {
  // 砂嵐の渦　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#422c16"), // 1 outline deep warm umber
    hex("#704c24"), // 2 outline ochre brown
    hex("#7d5426"), // 3 dusty brown shadow
    hex("#ab7838"), // 4 warm shadow ochre
    hex("#d19c52"), // 5 rich ochre wind band
    hex("#ebc378"), // 6 warm pale sand
    hex("#fce3a8"), // 7 bright sunlit dust
    hex("#fff7db"), // 8 sparkling fine sand glint
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const bands = [
    { cy: 46, amp: 8.6, ph: 0.0, w: 5.2 },
    { cy: 69, amp: 10.2, ph: 1.5, w: 6.4 },
    { cy: 91, amp: 11.0, ph: 3.1, w: 6.8 },
    { cy: 114, amp: 8.0, ph: 4.5, w: 5.0 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Sleek layered horizontal sweeping ochre wind ribbons
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 150;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 20 + s * 120;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.78);
        const th = bn.w * env;
        if (th < 0.9) continue;
        discMax(x, y, th, 4);
        discMax(x, y - 0.7, th * 0.74, 5);
        discMax(x, y - 1.4, th * 0.48, b % 2 === 0 ? 7 : 6);
      }
    }

    // 2. Rolling mid-stream sand dust puffs
    for (let i = 0; i < 5; i++) {
      const pu = (u + i * 0.2) % 1;
      const px0 = 28 + pu * 102;
      const py0 = 61 + (i % 2) * 32 + Math.sin(pu * TAU + i) * 6.8;
      const pr = Math.sin(pu * Math.PI) * 11.4;
      if (pr < 2.6) continue;
      discMax(px0, py0, pr, 5);
      discMax(px0, py0 - 1.3, pr * 0.72, 6);
      discMax(px0 - 1.1, py0 - 2.2, pr * 0.42, 7);
    }

    // 3. Abundant fine golden sand grains hurtling left -> right
    for (let i = 0; i < 42; i++) {
      const gu = (u * 2 + i / 42) % 1;
      const gx = 20 + gu * 120;
      const gy = 31 + ((i * 23) % 98) + Math.sin(gu * TAU * 1.5 - phase + i) * 6.8;
      if (gy < 18 || gy > 141) continue;
      const c = i % 4 === 0 ? 8 : i % 2 === 0 ? 7 : 6;
      setMax(Math.round(gx), Math.round(gy), c);
      if (i % 3 === 0) setMax(Math.round(gx - 2), Math.round(gy), 5);
      if (i % 6 === 0) setMax(Math.round(gx - 4), Math.round(gy), 4);
    }

    // Selective 1px deep warm umber outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandstorm_hi;
},
function(){
const thornbind_hi = (() => {
  // 茨の拘束　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#101c13"), // 1 outline deep pine-black
    hex("#184525"), // 2 dark briar vine shadow
    hex("#2c7d3e"), // 3 deep forest vine green
    hex("#49ab4f"), // 4 mid briar green
    hex("#80d46a"), // 5 lit vine ridge
    hex("#b8e89e"), // 6 sharp thorn highlight
    hex("#6b1422"), // 7 dark crimson bud shadow
    hex("#bd263e"), // 8 vivid dark red rosebud
    hex("#f26b7c"), // 9 bud petal rim highlight
    hex("#ffc4cc"), // 10 bright bud sheen
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) grid[y * S + x] = c;
      }
    }
  }

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function drawThorn(x, y, dirX, dirY) {
    const len = 10.6;
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      const px0 = x + dirX * len * f;
      const py0 = y + dirY * len * f;
      const r = (1 - f) * 2.4;
      disc(px0, py0, r, f > 0.65 ? 6 : 2);
      if (f > 0.38) setPx(Math.round(px0), Math.round(py0 - 0.5), 6);
    }
  }

  function drawRoseBud(cx, cy, openAmt) {
    const r = 6.2 + openAmt * 1.6;
    disc(cx, cy, r, 7);
    disc(cx, cy - 1.1, r * 0.76, 8);
    if (openAmt > 0.32) {
      disc(cx - 4.2, cy - 2.6, 2.2, 8);
      disc(cx + 4.2, cy - 2.6, 2.2, 8);
      setPx(Math.round(cx - 4.6), Math.round(cy - 4.4), 9);
      setPx(Math.round(cx + 4.6), Math.round(cy - 4.4), 9);
      disc(cx, cy - 4.2, 1.8, 9);
      setPx(Math.round(cx), Math.round(cy - 5.2), 10);
      disc(cx, cy - 1.6, 1.8, 7); // inner fold shadow
    } else {
      disc(cx - 1.2, cy - 2.6, 1.8, 9);
      setPx(Math.round(cx - 1.5), Math.round(cy - 3.2), 10);
    }
  }

  function drawVineStrand(frontPass, phase, tighten, openAmt, strandOff) {
    const samples = 220;
    const rxBase = 49 - tighten * 10.2;
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const a = s * TAU * 2.15 + strandOff + Math.sin(phase) * 0.25;
      const z = Math.sin(a);
      if (frontPass ? z < 0 : z >= 0) continue;
      const env = 0.72 + 0.28 * Math.sin(s * Math.PI);
      const rx = rxBase * env;
      const px0 = 80 + Math.cos(a) * rx;
      const py0 = 132 - s * 109;
      const th = (frontPass ? 6.4 : 4.8) * (0.6 + 0.4 * Math.sin(s * Math.PI));
      if (th < 1.5) continue;

      if (frontPass) {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 1.0, th * 0.76, 3);
        disc(px0 - 0.6, py0 - 1.9, th * 0.48, 4);
        disc(px0 - 0.8, py0 - 2.4, th * 0.26, 5);
      } else {
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.9, th * 0.54, 3);
      }

      if (i > 10 && i < samples - 10 && i % 21 === 0) {
        const outX = Math.cos(a), outY = -0.35;
        const d = Math.hypot(outX, outY) || 1;
        drawThorn(px0, py0, outX / d, outY / d);
      }
      if (frontPass && (i === 52 || i === 160) && strandOff === 0) {
        drawRoseBud(px0, py0 - 5.0, openAmt);
      }
      if (frontPass && i === 106 && strandOff > 0) {
        drawRoseBud(px0, py0 - 5.0, openAmt);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const tighten = Math.sin(phase) * 0.5 + 0.5;
    const openAmt = Math.pow(tighten, 1.3);

    drawVineStrand(false, phase, tighten, openAmt, 0);
    drawVineStrand(false, phase, tighten, openAmt, Math.PI);
    drawVineStrand(true, phase, tighten, openAmt, 0);
    drawVineStrand(true, phase, tighten, openAmt, Math.PI);

    // Crisp 1px deep pine-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thornbind_hi;
},
function(){
const sunbeam_hi = (() => {
  // 閃光照射　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#6b4416"), // 1 outline deep amber-bronze
    hex("#9c6822"), // 2 outline warm ochre
    hex("#c48a28"), // 3 warm golden edge
    hex("#ebbc44"), // 4 rich sunlight gold
    hex("#ffdc75"), // 5 bright warm ray
    hex("#fff1b8"), // 6 pale sunlit cream
    hex("#ffffff"), // 7 pure white sun core & dust
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  const motes = [
    { s: 0.16, p: -4.5, ph: 0.0 }, { s: 0.34, p: 9.0, ph: 0.22 },
    { s: 0.50, p: -11.4, ph: 0.44 }, { s: 0.64, p: 6.8, ph: 0.66 },
    { s: 0.78, p: -6.8, ph: 0.85 }, { s: 0.30, p: -21.5, ph: 0.35 },
    { s: 0.58, p: 20.5, ph: 0.58 }, { s: 0.42, p: 2.3, ph: 0.74 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const breath = Math.sin(phase) * 0.5 + 0.5;
    const x0 = 123, y0 = 34, x1 = 34, y1 = 123;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const px = -dy / len, py = dx / len;

    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const bx = x0 + dx * s, by = y0 + dy * s;
      const hw = (11.4 + s * 31) * (0.94 + breath * 0.10);
      const tipFade = Math.min(1, (1 - s) / 0.15);
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        const ad = Math.abs(k);
        if (ad > hw) continue;
        const rn = ad / Math.max(1, hw);
        const wx = Math.round(bx + px * k), wy = Math.round(by + py * k);
        const thr = BAYER[((wy & 3) << 2) | (wx & 3)] / 16;
        if (s > 0.82 && rn > tipFade * 1.1 && thr > tipFade) continue;
        const rayBand = Math.sin(k * 0.26) * 0.06;
        const val = 1.0 - rn * 0.96 + rayBand + breath * 0.08 + (thr - 0.5) * 0.08;
        let c;
        if (val > 0.70 && s < 0.86) c = 7;
        else if (val > 0.50) c = 6;
        else if (val > 0.30) c = 5;
        else if (val > 0.14) c = 4;
        else c = 3;
        if (s > 0.88 && c > 5) c = thr > 0.5 ? 5 : 4;
        setMax(wx, wy, c);
      }
    }

    // Glowing solar burst crowning upper-right origin
    const flareR = 9.5 + breath * 3.4;
    discMax(x0, y0, flareR + 2.2, 4);
    discMax(x0, y0, flareR, 5);
    discMax(x0, y0, flareR * 0.74, 6);
    discMax(x0, y0, flareR * 0.48, 7);
    for (let k = -11; k <= 11; k++) {
      const col = Math.abs(k) <= 4 ? 7 : 5;
      setMax(x0 + k, y0, col);
      setMax(x0, y0 + k, col);
    }

    // Gently drifting white sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const ms = Math.max(0.12, Math.min(0.88, m.s + Math.sin(mu * TAU) * 0.08));
      const mp = m.p + Math.cos(mu * TAU + i) * 4.5;
      const mx = Math.round(x0 + dx * ms + px * mp);
      const my = Math.round(y0 + dy * ms + py * mp);
      const glow = Math.sin(mu * TAU * 2 + i) * 0.5 + 0.5;
      setMax(mx, my, 7);
      if (glow > 0.62) {
        setMax(mx - 1, my, 6); setMax(mx + 1, my, 6);
        setMax(mx, my - 1, 6); setMax(mx, my + 1, 6);
        setMax(mx - 2, my, 5); setMax(mx + 2, my, 5);
        setMax(mx, my - 2, 5); setMax(mx, my + 2, 5);
      }
    }

    // Selective 1px deep amber-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 6 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunbeam_hi;
}
]);
