window.pixelBatch("2311-16bit",[
function(){
const promptmagic_16bit = (() => {
  // AI自動生成　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 18, 40],      // 1: dark outline
    // Slim dark-navy wand shaft
    [22, 28, 58],      // 2: shaft deep shadow
    [38, 48, 92],      // 3: shaft mid navy
    [76, 94, 148],     // 4: shaft upper bevel
    // Metallic silver-white tip ferrule
    [122, 138, 174],   // 5: tip shade
    [206, 222, 246],   // 6: tip bright
    [255, 255, 255],   // 7: pure white
    // Cyan 4-point star
    [28, 118, 212],    // 8: cyan deep shadow
    [74, 202, 255],    // 9: cyan vivid
    [176, 242, 255],   // 10: cyan ice highlight
    // Gold 4-point star
    [166, 96, 16],     // 11: gold bronze shadow
    [238, 174, 28],    // 12: gold mid
    [255, 228, 86],    // 13: gold bright
    [255, 255, 220],   // 14: gold flash core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawStar4(cx, cy, rx, ry, palBase, flash) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.pow(Math.abs(dx), 0.58) + Math.pow(Math.abs(dy), 0.58);
        if (d > 1.0) continue;
        const r = Math.hypot(dx, dy);
        let c = palBase + 1;
        if (r < 0.25 + flash * 0.16) c = palBase === 11 ? 14 : 7;
        else if (dx + dy < 0.05) c = palBase + 2;
        else if (d > 0.72) c = palBase;
        if (flash > 0.5 && (Math.abs(dx) < 0.1 || Math.abs(dy) < 0.1) && r < 0.85) {
          c = 7;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Gentle single wand flick wave per loop
    const flick = Math.sin(Math.min(1, Math.max(0, (t - 4) / 14)) * Math.PI) * (t >= 4 && t <= 18 ? 1 : 0);
    const tipShiftX = Math.round(flick * 2.2);
    const tipShiftY = Math.round(-flick * 2.4);

    // Diagonal slim dark-navy wand from bottom-left handle (11,55) to tip (38,28)
    const x0 = 11, y0 = 55;
    const x1 = 38 + tipShiftX, y1 = 28 + tipShiftY;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // points toward upper-left bevel

    for (let y = 20; y <= 60; y++) {
      for (let x = 6; x <= 44; x++) {
        const rx = x - x0, ry = y - y0;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -2.2 || along > len + 2.0) continue;
        // Slight taper from handle base (r=3.4) to tip (r=2.8)
        const w = 3.5 - (Math.max(0, along) / len) * 0.6;
        if (Math.abs(perp) > w) continue;
        let c;
        if (along > len - 7.5) {
          // Bright silver-white tip ferrule
          c = perp > 0.6 ? 7 : (perp < -1.0 ? 5 : 6);
        } else {
          // Dark navy shaft with crisp top-left bevel
          c = perp > 0.8 ? 4 : (perp < -1.0 ? 2 : 3);
          if (along < 3.5 && perp > -1.0) c = 5; // subtle pommel ring
        }
        grid[y * S + x] = c;
      }
    }

    // Three 4-point stars popping sequentially off the upper-right tip
    const f0 = Math.pow(Math.max(0, Math.sin(u + 0.5)), 2);
    const f1 = Math.pow(Math.max(0, Math.sin(u - 1.1)), 2);
    const f2 = Math.pow(Math.max(0, Math.sin(u - 2.6)), 2);

    // Big cyan star near tip-right, gold star upper-right, small cyan star top-center
    drawStar4(46.0 + f0 * 1.4, 21.0 - f0 * 1.2, 8.8 + f0 * 1.8, 9.6 + f0 * 1.8, 8, f0);
    drawStar4(54.0 + f1 * 1.0, 34.0 + f1 * 0.8, 6.2 + f1 * 1.6, 6.8 + f1 * 1.6, 11, f1);
    drawStar4(33.0 - f2 * 0.6, 12.5 - f2 * 1.0, 5.8 + f2 * 1.5, 6.4 + f2 * 1.5, 8, f2);

    // Subtle magic dust pixel near tip
    if (flick > 0.3) {
      grid[24 * S + 40] = 7;
      grid[17 * S + 42] = 13;
    }

    flushWithOutline();
    return canvas;
  };
})();
return promptmagic_16bit;
},
function(){
const aibrain_16bit = (() => {
  // 学習モデル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 48],      // 1: dark outline
    // Blue nodes & hex structure
    [22, 58, 148],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue rich mid
    [78, 174, 255],    // 4: blue bright bevel
    [164, 228, 255],   // 5: cyan glow
    [255, 255, 255],   // 6: pure white pulse core
    [42, 138, 214],    // 7: spoke base mid
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const cx = 33.5, cy = 33.5;
  const hexR = 22.0;
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    nodes.push([cx + Math.cos(a) * hexR, cy + Math.sin(a) * hexR]);
  }

  function stampSeg(x0, y0, x1, y1, r, c) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          if (Math.hypot(x - px, y - py) <= r) {
            grid[y * S + x] = c;
          }
        }
      }
    }
  }

  function stampNode(nx, ny, rad, glow) {
    for (let y = Math.floor(ny - rad); y <= Math.ceil(ny + rad); y++) {
      for (let x = Math.floor(nx - rad); x <= Math.ceil(nx + rad); x++) {
        const dx = x - nx, dy = y - ny;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = 3;
        if (d > 0.76 && dy > 0.15) c = 2;
        else if (lit > 0.45) c = 5;
        else if (lit > 0.12) c = 4;
        else if (lit < -0.35) c = 2;
        if (glow > 0.25) {
          if (d < 0.4 + glow * 0.22) c = 6;
          else if (d < 0.78) c = 5;
          else c = 4;
        } else if (Math.hypot(dx + rad * 0.28, dy + rad * 0.3) < rad * 0.22) {
          c = 6;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    grid.fill(0);

    // 1. Hexagonal perimeter thin links
    for (let i = 0; i < 6; i++) {
      const a = nodes[i], b = nodes[(i + 1) % 6];
      stampSeg(a[0], a[1], b[0], b[1], 1.7, 3);
    }

    // 2. Radial spokes from center node to outer 6 nodes
    for (let i = 0; i < 6; i++) {
      stampSeg(cx, cy, nodes[i][0], nodes[i][1], 1.7, 7);
    }

    // 3. Cyan radial light pulses radiating from center & lighting outer 6 nodes in sequence
    for (let i = 0; i < 6; i++) {
      // Staggered phase around the hexagon
      const lp = (p - i * (1 / 6) + 2) % 1;
      if (lp < 0.48) {
        const dist = lp / 0.48;
        const px = cx + (nodes[i][0] - cx) * dist;
        const py = cy + (nodes[i][1] - cy) * dist;
        stampSeg(
          cx + (nodes[i][0] - cx) * Math.max(0, dist - 0.22),
          cy + (nodes[i][1] - cy) * Math.max(0, dist - 0.22),
          px, py, 1.9, 5
        );
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.1) {
              grid[Math.round(py + dy) * S + Math.round(px + dx)] = 6;
            }
          }
        }
      }
    }

    // 4. Outer 6 nodes light up sequentially after pulse arrives
    for (let i = 0; i < 6; i++) {
      const lp = (p - i * (1 / 6) + 2) % 1;
      const glow = (lp >= 0.44 && lp < 0.72) ? Math.sin(((lp - 0.44) / 0.28) * Math.PI) : 0;
      stampNode(nodes[i][0], nodes[i][1], 6.0, glow);
    }

    // 5. Larger center blue node gently breathing cyan glow
    const cGlow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4));
    stampNode(cx, cy, 8.6, cGlow);

    flushWithOutline();
    return canvas;
  };
})();
return aibrain_16bit;
},
function(){
const voiceprompt_16bit = (() => {
  // 音声入力指示　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 46],      // 1: dark outline
    // Cyan-blue vertical waveform bars
    [22, 86, 178],     // 2: bar deep shadow
    [36, 150, 232],    // 3: bar mid blue-cyan
    [82, 212, 255],    // 4: bar vivid cyan
    [186, 246, 255],   // 5: bar top specular sheen
    // Golden 4-point star at upper-right
    [164, 92, 14],     // 6: gold shadow
    [234, 168, 24],    // 7: gold mid
    [255, 224, 72],    // 8: gold bright
    [255, 255, 230],   // 9: pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawStar4(cx, cy, r, flash) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
        const dx = (x - cx) / r;
        const dy = (y - cy) / (r + 0.8);
        const d = Math.pow(Math.abs(dx), 0.56) + Math.pow(Math.abs(dy), 0.56);
        if (d > 1.0) continue;
        let c = 8;
        if (Math.hypot(dx, dy) < 0.28 + flash * 0.16) c = 9;
        else if (dx + dy > 0.15 || d > 0.72) c = 6;
        else if (dx + dy > -0.1) c = 7;
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Four smooth rounded vertical cyan waveform bars
    const xs = [11, 23, 35, 47];
    const baseH = [12, 22, 16, 10];
    const phases = [0.2, 1.3, 2.5, 3.8];
    const cy = 38;

    for (let i = 0; i < 4; i++) {
      const wave = 0.5 + 0.5 * Math.sin(u * 2 + phases[i]);
      const halfH = Math.round(baseH[i] * 0.58 + wave * 9.5);
      const x0 = xs[i], x1 = xs[i] + 7;
      const y0 = Math.max(12, cy - halfH);
      const y1 = Math.min(59, cy + halfH);

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inRoundRect(x, y, x0, y0, x1, y1, 3)) continue;
          let c = 3;
          if (x <= x0 + 2) c = 4;
          if (x === x0 + 1 && y >= y0 + 2 && y <= y1 - 4) c = 5;
          if (y <= y0 + 2) c = Math.max(c, 4);
          if (x >= x1 - 1 || y >= y1 - 2) c = 2;
          grid[y * S + x] = c;
        }
      }
    }

    // Small golden 4-point star twinkling at upper-right
    const sFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.8)), 2);
    drawStar4(53.5, 16.5, 7.6 + sFlash * 2.0, sFlash);

    flushWithOutline();
    return canvas;
  };
})();
return voiceprompt_16bit;
},
function(){
const contextmemory_16bit = (() => {
  // 記憶コンテキスト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 46],      // 1: dark outline
    // Blue card theme
    [22, 60, 148],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    [176, 232, 255],   // 5: blue top highlight
    // White card theme
    [128, 150, 188],   // 6: white card deep shade
    [198, 214, 238],   // 7: white card cool mid
    [240, 246, 255],   // 8: white card bright
    [255, 255, 255],   // 9: pure white gleam
    // Subtle decorative bars (NO text)
    [62, 156, 238],    // 10: pale bar on white card
    [164, 224, 255],   // 11: pale bar on blue card
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawCard(cx, cy, w, h, isBlue, gleam) {
    const x0 = Math.round(cx - w / 2);
    const x1 = x0 + w - 1;
    const y0 = Math.round(cy - h / 2);
    const y1 = y0 + h - 1;

    // 1px dark separator border behind card so stacked edges pop clearly
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2 && inRoundRect(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, 6)) {
          grid[y * S + x] = 1;
        }
      }
    }

    const base = isBlue ? 2 : 6;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 5)) continue;
        let c = base + 1;
        if (y <= y0 + 2) c = gleam > 0.3 ? 9 : base + 2;
        if (y === y0 + 1 && x >= x0 + 4 && x <= x1 - 5) c = base + 3;
        if (y >= y1 - 3) c = base;
        else if (x >= x1 - 2) c = base;
        else if (x <= x0 + 1) c = base + 2;

        // Crisp front highlight flash when rising to front
        if (gleam > 0.45 && Math.abs((x - x0) + (y - y0) - gleam * 42) < 4.5) {
          c = 9;
        }
        grid[y * S + x] = c;
      }
    }
    // Simple minimal memory horizontal stripes (abstract bars, zero letters)
    const barCol = isBlue ? 11 : 10;
    const bars = [[x0 + 6, y0 + 9, x1 - 8], [x0 + 6, y0 + 16, x1 - 12], [x0 + 6, y0 + 23, x1 - 6]];
    for (const [bx0, by, bx1] of bars) {
      if (by < y1 - 5) {
        for (let x = bx0; x <= bx1; x++) {
          grid[by * S + x] = barCol;
          grid[(by + 1) * S + x] = gleam > 0.5 ? 9 : barCol;
        }
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Smooth 3-card cyclic slot shuffle: slots [back, mid, front]
    // Each card moves smoothly forward from slot 0->1->2, then back card arcs cleanly to front!
    const slots = [
      { cx: 43, cy: 23, w: 32, h: 30 }, // back right-top
      { cx: 34, cy: 33, w: 34, h: 32 }, // middle
      { cx: 25, cy: 43, w: 36, h: 34 }, // front left-bottom
    ];
    const cardIsBlue = [true, false, true];

    // Normalized step phase over 16 frames per cycle step
    const step = Math.floor(t / 16);
    const local = (t % 16) / 16;
    const ease = local < 0.7 ? 0.5 * (1 - Math.cos((local / 0.7) * Math.PI)) : 1;

    const drawList = [];
    for (let i = 0; i < 3; i++) {
      const curSlot = (i + step) % 3;
      const nxtSlot = (curSlot + 1) % 3;
      const a = slots[curSlot];
      const b = slots[nxtSlot];

      let cx = a.cx + (b.cx - a.cx) * ease;
      let cy = a.cy + (b.cy - a.cy) * ease;
      let w = a.w + (b.w - a.w) * ease;
      let h = a.h + (b.h - a.h) * ease;
      let depth = curSlot + (nxtSlot - curSlot) * ease;
      let gleam = 0;

      // When moving from front (2) to back (0), lift up slightly and slip behind
      if (curSlot === 2) {
        cx = a.cx + (b.cx - a.cx) * ease + Math.sin(ease * Math.PI) * 5;
        cy = a.cy + (b.cy - a.cy) * ease - Math.sin(ease * Math.PI) * 4;
        depth = ease < 0.5 ? 2.5 : -0.5;
      } else if (curSlot === 1) {
        gleam = ease > 0.35 ? Math.sin(((ease - 0.35) / 0.65) * Math.PI) : 0;
        depth = 1.0 + ease * 1.1;
      } else {
        depth = ease * 1.0;
      }

      drawList.push({ depth, cx, cy, w, h, isBlue: cardIsBlue[i], gleam });
    }

    // Sort back -> front
    drawList.sort((a, b) => a.depth - b.depth);
    grid.fill(0);
    for (const c of drawList) {
      drawCard(c.cx, c.cy, Math.round(c.w), Math.round(c.h), c.isBlue, c.gleam);
    }

    flushWithOutline();
    return canvas;
  };
})();
return contextmemory_16bit;
},
function(){
const tokenmeter_16bit = (() => {
  // 使用量メーター　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 18, 36],      // 1: dark outline
    // Dark slate outer casing bezel
    [26, 34, 62],      // 2: bezel deep shadow
    [48, 60, 102],     // 3: bezel mid
    [88, 108, 158],    // 4: bezel bevel highlight
    // Inner dark dial face
    [16, 22, 44],      // 5: dial recessed bg
    // Green left arc band
    [22, 126, 62],     // 6: green dim
    [54, 212, 98],     // 7: green bright
    [162, 252, 178],   // 8: green flash
    // Yellow middle arc band
    [176, 134, 22],    // 9: yellow dim
    [248, 210, 48],    // 10: yellow bright
    [255, 246, 164],   // 11: yellow flash
    // Orange right arc band
    [172, 72, 18],     // 12: orange dim
    [250, 128, 34],    // 13: orange bright
    [255, 206, 128],   // 14: orange flash
    // Crisp white needle & pivot hub
    [146, 164, 198],   // 15: needle cool shadow
    [255, 255, 255],   // 16: pure white needle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Needle sweeps smoothly left -> right (0..1) then gently back left
    // Phase shift so frame 0 shows needle pointing near upper-right (vivid multi-band readout!)
    const p = ((t + 16) % N) / N;
    let val;
    if (p < 0.62) {
      val = 0.5 * (1 - Math.cos((p / 0.62) * Math.PI));
    } else {
      val = 0.5 * (1 + Math.cos(((p - 0.62) / 0.38) * Math.PI));
    }

    grid.fill(0);
    const cx = 33.5, cy = 48.0;
    const outerR = 28.5, bandOut = 24.5, bandIn = 14.5;

    // 1. Semicircular dark bezel gauge body with flat bottom base lip
    for (let y = 16; y <= 55; y++) {
      for (let x = 4; x <= 63; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (dy <= 0 && r <= outerR) {
          let c = 3;
          if (r > outerR - 2.0 && dy < -8) c = 4;
          else if (r > outerR - 2.0) c = 2;
          else if (r < bandOut + 0.5) c = 5;
          grid[y * S + x] = c;
        } else if (dy > 0 && dy <= 6 && Math.abs(dx) <= outerR - 0.5) {
          grid[y * S + x] = dy >= 4 ? 2 : (dy === 1 ? 4 : 3);
        }
      }
    }

    // 2. Three bold colored arc bands: Green (left), Yellow (mid), Orange (right) — NO numbers!
    for (let y = 20; y <= 48; y++) {
      for (let x = 6; x <= 61; x++) {
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const r = Math.hypot(dx, dy);
        if (r < bandIn || r > bandOut) continue;
        // Angle normalized 0 (left) -> 1 (right)
        const angNorm = 1 - Math.atan2(-dy, dx) / Math.PI;
        // Crisp 1px dark divider slots between zones
        if (Math.abs(angNorm - 0.333) < 0.018 || Math.abs(angNorm - 0.666) < 0.018) {
          grid[y * S + x] = 1;
          continue;
        }
        const active = val >= angNorm - 0.06;
        let base, bright;
        if (angNorm < 0.333) { base = 6; bright = 7; }
        else if (angNorm < 0.666) { base = 9; bright = 10; }
        else { base = 12; bright = 13; }
        let c = active ? bright : base;
        if (active && r > bandOut - 2.2) c = bright + 1;
        else if (!active && r > bandOut - 1.5) c = base + 1;
        grid[y * S + x] = c;
      }
    }

    // 3. White beveled pointer needle sweeping left (PI) -> right (0)
    const nAng = Math.PI - val * (Math.PI - 0.24) - 0.12;
    const ux = Math.cos(nAng), uy = -Math.sin(nAng);
    const nx = -uy, ny = ux;
    const nLen = 21.5;

    // Dark backing outline behind needle for crisp contrast against yellow/orange
    for (let y = 20; y <= 52; y++) {
      for (let x = 10; x <= 57; x++) {
        const rx = x - cx, ry = y - cy;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -2 || along > nLen + 1.4) continue;
        const hw = (1 - Math.max(0, along) / (nLen + 1.5)) * 3.1 + 1.3;
        if (Math.abs(perp) <= hw) grid[y * S + x] = 1;
      }
    }
    for (let y = 20; y <= 52; y++) {
      for (let x = 10; x <= 57; x++) {
        const rx = x - cx, ry = y - cy;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -1 || along > nLen) continue;
        const hw = (1 - Math.max(0, along) / nLen) * 2.5 + 0.5;
        if (Math.abs(perp) <= hw) {
          grid[y * S + x] = perp > 0.6 ? 15 : 16;
        }
      }
    }

    // 4. Pivot hub cap at center-bottom
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        if (d > 5.0) grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = 1;
        else if (d > 3.2) grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = dy < 0 ? 4 : 2;
        else grid[Math.round(cy + dy) * S + Math.round(cx + dx)] = dx < 0 && dy < 0 ? 16 : 15;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return tokenmeter_16bit;
},
function(){
const branchfork_16bit = (() => {
  // ブランチ分岐　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 24, 42],      // 1: dark outline
    // Vertical blue trunk & nodes
    [22, 60, 148],     // 2: blue shadow
    [36, 114, 224],    // 3: blue mid
    [82, 180, 255],    // 4: blue bevel
    [176, 232, 255],   // 5: blue specular
    // Green branch & upper-right node
    [14, 82, 46],      // 6: green shadow
    [26, 156, 78],     // 7: green mid
    [76, 226, 112],    // 8: green bevel
    [174, 252, 188],   // 9: green bright sheen
    // White traveling pulse
    [255, 255, 255],   // 10: pure white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function branchPt(u) {
    // Cubic S-curve from bottom blue node (20,51) up-right to green node (49,21)
    const x0 = 20, y0 = 51, x1 = 20, y1 = 30, x2 = 49, y2 = 41, x3 = 49, y3 = 21;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  function stampNode(cx, cy, rad, base, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = base + 1;
        if (d > 0.78 && dy > 0.15) c = base;
        else if (lit > 0.48) c = base + 3;
        else if (lit > 0.15) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.2) {
          if (d < 0.36 + glow * 0.24) c = 10;
          else if (d < 0.74) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(dx + 2.6, dy + 2.6) < 2.1) {
          c = 10;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows white spark gliding up green branch toward right node
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    // 1. Vertical thick blue trunk line at x=20
    for (let y = 16; y <= 51; y++) {
      for (let x = 17; x <= 23; x++) {
        grid[y * S + x] = x <= 18 ? 4 : (x >= 22 ? 2 : 3);
      }
    }

    // 2. Curved green branch pipe splitting off to upper-right node
    for (let i = 0; i <= 90; i++) {
      const [px, py] = branchPt(i / 90);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > 3.1) continue;
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = dy < -1 ? 8 : (dy > 1 ? 6 : 7);
        }
      }
    }

    // 3. White traveling spark gliding along trunk bottom -> green branch -> right node
    let rightGlow = 0;
    let botGlow = 0;
    if (p < 0.16) botGlow = 1 - p / 0.16;
    if (p >= 0.06 && p <= 0.72) {
      const u = (p - 0.06) / 0.66;
      for (let lag = 0; lag < 12; lag++) {
        const lu = Math.max(0, u - lag * 0.018);
        const [px, py] = branchPt(lu);
        const r = lag < 4 ? 2.5 : 1.7;
        const col = lag < 5 ? 10 : 9;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx, dy) <= r && grid[Math.round(py + dy) * S + Math.round(px + dx)] !== 0) {
              grid[Math.round(py + dy) * S + Math.round(px + dx)] = col;
            }
          }
        }
      }
    }
    if (p >= 0.68 && p < 0.96) {
      rightGlow = Math.sin(((p - 0.68) / 0.28) * Math.PI);
    }

    // Crisp sparkle ticks around upper-right green node when lit
    if (rightGlow > 0.35) {
      grid[10 * S + 49] = 10;
      grid[13 * S + 59] = 9;
      grid[21 * S + 61] = 10;
    }

    // Nodes (blue trunk ends + green branch tip)
    stampNode(20, 16.5, 8.6, 2, 0);
    stampNode(20, 51.0, 8.6, 2, botGlow);
    stampNode(49, 20.5, 8.6, 6, rightGlow);

    flushWithOutline();
    return canvas;
  };
})();
return branchfork_16bit;
},
function(){
const branchmerge_16bit = (() => {
  // ブランチ合流　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 24, 42],      // 1: dark outline
    // Left blue trunk & nodes
    [22, 60, 148],     // 2: blue shadow
    [36, 114, 224],    // 3: blue mid
    [82, 180, 255],    // 4: blue bevel
    [176, 232, 255],   // 5: blue specular
    // Right green branch & bottom node
    [14, 82, 46],      // 6: green shadow
    [26, 156, 78],     // 7: green mid
    [76, 226, 112],    // 8: green bevel
    [174, 252, 188],   // 9: green bright sheen
    // White merging light beads
    [255, 255, 255],   // 10: pure white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function leftPt(u) {
    return [20, 51 - u * 34.5];
  }

  function rightPt(u) {
    // Smooth curve from bottom-right green node (49,50) up-left into top merged node (20,16.5)
    const x0 = 49, y0 = 50, x1 = 49, y1 = 29, x2 = 20, y2 = 38, x3 = 20, y3 = 16.5;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  function stampNode(cx, cy, rad, base, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = base + 1;
        if (d > 0.78 && dy > 0.15) c = base;
        else if (lit > 0.48) c = base + 3;
        else if (lit > 0.15) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.2) {
          if (d < 0.36 + glow * 0.28) c = 10;
          else if (d < 0.76) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(dx + 2.6, dy + 2.6) < 2.1) {
          c = 10;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 clearly shows both white beads ascending symmetrically toward merge!
    const p = ((t + 20) % N) / N;
    grid.fill(0);

    // 1. Blue vertical trunk
    for (let y = 16; y <= 51; y++) {
      for (let x = 17; x <= 23; x++) {
        grid[y * S + x] = x <= 18 ? 4 : (x >= 22 ? 2 : 3);
      }
    }

    // 2. Green merging branch curve
    for (let i = 0; i <= 90; i++) {
      const [px, py] = rightPt(i / 90);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > 3.1) continue;
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = dy < -1 ? 8 : (dy > 1 ? 6 : 7);
        }
      }
    }

    // 3. Two simultaneous ascending white sparks
    let topGlow = 0;
    if (p >= 0.06 && p <= 0.68) {
      const u = (p - 0.06) / 0.62;
      for (let lag = 0; lag < 11; lag++) {
        const lu = Math.max(0, u - lag * 0.018);
        const r = lag < 4 ? 2.5 : 1.7;
        for (const [fn, tailCol] of [[leftPt, 5], [rightPt, 9]]) {
          const [px, py] = fn(lu);
          const col = lag < 5 ? 10 : tailCol;
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (Math.hypot(dx, dy) <= r && grid[Math.round(py + dy) * S + Math.round(px + dx)] !== 0) {
                grid[Math.round(py + dy) * S + Math.round(px + dx)] = col;
              }
            }
          }
        }
      }
    }
    if (p >= 0.64 && p < 0.96) {
      topGlow = Math.sin(((p - 0.64) / 0.32) * Math.PI);
    }

    if (topGlow > 0.35) {
      grid[5 * S + 20] = 10;
      grid[9 * S + 9] = 5;
      grid[9 * S + 31] = 9;
    }

    stampNode(20, 51.0, 8.6, 2, 0);
    stampNode(49, 50.0, 8.6, 6, 0);
    stampNode(20, 16.5, 9.2, 2, topGlow);

    flushWithOutline();
    return canvas;
  };
})();
return branchmerge_16bit;
},
function(){
const mergerequest_16bit = (() => {
  // 変更統合リクエスト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 24, 42],      // 1: dark outline
    // Left vertical blue trunk & nodes
    [22, 60, 148],     // 2: blue shadow
    [36, 114, 224],    // 3: blue mid
    [82, 180, 255],    // 4: blue bevel
    [176, 232, 255],   // 5: blue specular
    // Right green branch + curved merge arrow
    [14, 82, 46],      // 6: green shadow
    [26, 156, 78],     // 7: green mid
    [76, 226, 112],    // 8: green bevel
    [174, 252, 188],   // 9: green flash
    [255, 255, 255],   // 10: pure white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function stampNode(cx, cy, rad, base, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = base + 1;
        if (d > 0.78 && dy > 0.15) c = base;
        else if (lit > 0.48) c = base + 3;
        else if (lit > 0.15) c = base + 2;
        else if (lit < -0.35) c = base;
        if (glow > 0.25) {
          if (d < 0.42 + glow * 0.24) c = 10;
          else if (d < 0.76) c = base + 3;
          else c = base + 2;
        } else if (Math.hypot(dx + 2.5, dy + 2.5) < 2.0) {
          c = 10;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function arrowPath(u) {
    // From right green node (49,50) straight up to (49,26), smooth 90deg bend to (39,16.5), left to (28,16.5)
    if (u < 0.44) {
      const p = u / 0.44;
      return [49, 50 - p * 23.5];
    } else if (u < 0.74) {
      const p = (u - 0.44) / 0.30;
      const ang = p * (Math.PI / 2);
      return [39 + Math.cos(ang) * 10, 26.5 - Math.sin(ang) * 10];
    } else {
      const p = (u - 0.74) / 0.26;
      return [39 - p * 10.5, 16.5];
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows crisp green bent arrow pointing cleanly at top-left node!
    const p = ((t + 28) % N) / N;
    grid.fill(0);

    // 1. Left vertical blue trunk
    for (let y = 16; y <= 51; y++) {
      for (let x = 16; x <= 22; x++) {
        grid[y * S + x] = x <= 17 ? 4 : (x >= 21 ? 2 : 3);
      }
    }

    // Green curved arrow extends progressively from 0.55 to 1.0, hits node, gleams, then resets
    let ext = 1.0;
    let nodeGlow = 0;
    if (p < 0.45) {
      ext = 0.52 + 0.48 * (p / 0.45);
    } else if (p < 0.78) {
      ext = 1.0;
      nodeGlow = Math.sin(((p - 0.45) / 0.33) * Math.PI);
    } else {
      ext = 1.0 - 0.48 * ((p - 0.78) / 0.22);
    }

    const shaftMax = Math.max(0.1, ext - 0.08);
    const steps = 80;
    for (let i = 0; i <= Math.floor(steps * shaftMax); i++) {
      const [px, py] = arrowPath(i / steps);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > 3.0) continue;
          const c = dy < -1 || dx < -1 ? 8 : (dy > 1 || dx > 1 ? 6 : 7);
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = nodeGlow > 0.65 && i > steps * 0.7 ? 9 : c;
        }
      }
    }

    // Left-pointing crisp arrowhead at tip when arrow bends across top
    if (ext > 0.68) {
      const [tx, ty] = arrowPath(ext);
      const ax = Math.round(tx);
      const ay = Math.round(ty);
      for (let d = 0; d <= 6; d++) {
        const px = ax + d;
        for (let dy = -d; dy <= d; dy++) {
          if (px >= 2 && px < S - 2 && ay + dy >= 2 && ay + dy < S - 2) {
            grid[(ay + dy) * S + px] = nodeGlow > 0.7 ? 9 : (dy < -1 ? 8 : (dy > 2 ? 6 : 7));
          }
        }
      }
    }

    // Nodes
    stampNode(19, 51, 8.2, 2, 0);
    stampNode(49, 50, 8.2, 6, 0);
    stampNode(19, 16.5, 8.4, 2, nodeGlow);

    flushWithOutline();
    return canvas;
  };
})();
return mergerequest_16bit;
},
function(){
const commitnode_16bit = (() => {
  // 変更コミット　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 46],      // 1: dark outline
    // Blue trunk & outer ring
    [22, 58, 148],     // 2: blue shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    // Cyan expanding ripple ring
    [68, 206, 255],    // 5: cyan ripple
    [176, 240, 255],   // 6: ice cyan highlight
    // White core sphere
    [176, 202, 232],   // 7: core cool shadow
    [232, 242, 255],   // 8: core bright
    [255, 255, 255],   // 9: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows plump node with bold cyan ripple ring spreading outward!
    const p = ((t + 16) % N) / N;
    grid.fill(0);

    const cx = 33.5, cy = 33.5;

    // 1. Expanding cyan ripple ring outside central node
    if (p < 0.78) {
      const rp = p / 0.78;
      const rr = 14.5 + rp * 11.5;
      const thick = rp < 0.5 ? 2.4 : 1.5;
      const col = rp < 0.35 ? 6 : 5;
      for (let y = 6; y <= 61; y++) {
        for (let x = 6; x <= 61; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (Math.abs(d - rr) <= thick * 0.6) {
            grid[y * S + x] = col;
          }
        }
      }
    }

    // 2. Vertical 3D-beveled blue trunk line (rounded pill ends)
    for (let y = 7; y <= 60; y++) {
      for (let x = 28; x <= 39; x++) {
        if (!inRoundRect(x, y, 28, 7, 39, 60, 5)) continue;
        let c = 3;
        if (x <= 30) c = 4;
        if (x === 29 && y >= 11 && y <= 55) c = 6;
        if (x >= 37) c = 2;
        if (y >= 57) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 3. Center commit node puffs up plumply when ripple launches
    const puff = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const outerR = 12.6 + puff * 2.2;
    const innerR = 7.4 + puff * 1.4;

    for (let y = 16; y <= 51; y++) {
      for (let x = 16; x <= 51; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d <= innerR) {
          // Crisp bright white spherical core
          const lit = -(dx * 0.42 + dy * 0.68) / innerR;
          grid[y * S + x] = lit > 0.1 ? 9 : (lit > -0.35 ? 8 : 7);
        } else if (d <= innerR + 1.2) {
          // Crisp 1px dark inner separation rim
          grid[y * S + x] = 1;
        } else {
          // Blue glossy outer ring collar
          const lit = -(dx * 0.45 + dy * 0.72) / outerR;
          grid[y * S + x] = lit > 0.45 ? 6 : (lit > 0.12 ? 4 : (lit < -0.35 ? 2 : 3));
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return commitnode_16bit;
},
function(){
const codediff_16bit = (() => {
  // コード差分　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 42],      // 1: dark outline
    // White rounded document cards
    [122, 144, 184],   // 2: card 3D underside shade
    [192, 208, 232],   // 3: card lower edge mid
    [238, 244, 255],   // 4: card bright paper
    [255, 255, 255],   // 5: pure white top bevel
    // Header & neutral slate bars (NO text/digits)
    [68, 86, 128],     // 6: slate header bar
    [164, 182, 212],   // 7: faint neutral line
    // Left doc red diff bands
    [158, 36, 48],     // 8: red shadow / dim state
    [224, 68, 76],     // 9: red vivid mid
    [255, 134, 136],   // 10: red faded / highlight
    // Right doc green diff bands
    [16, 108, 56],     // 11: green deep shadow
    [36, 186, 92],     // 12: green rich mid
    [108, 242, 142],   // 13: green bright highlight
    [206, 255, 214],   // 14: green glow flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function fillBar(x0, y0, x1, y1, cTop, cBot) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        grid[y * S + x] = y === y0 ? cTop : cBot;
      }
    }
  }

  function drawDoc(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 4)) continue;
        let c = 4;
        if (y <= y0 + 1) c = 5;
        else if (y >= y1 - 3) c = 2;
        else if (y === y1 - 4 || x >= x1 - 1) c = 3;
        grid[y * S + x] = c;
      }
    }
    // Thin top header trim band
    for (let y = y0 + 2; y <= y0 + 6; y++) {
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        if (inRoundRect(x, y, x0 + 2, y0 + 2, x1 - 2, y0 + 10, 2)) {
          grid[y * S + x] = 6;
        }
      }
    }
  }

  function flushWithOutline() {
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
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const diffPulse = 0.5 + 0.5 * Math.sin(u);
    grid.fill(0);

    // Two side-by-side rounded white docs (x=6..31 & x=36..61, y=12..55)
    drawDoc(6, 12, 31, 55);
    drawDoc(36, 12, 61, 55);

    // Subtle bridge dot indicator between cards
    fillBar(33, 31, 34, 34, 6, 3);

    // Neutral lines inside both docs
    fillBar(10, 22, 23, 24, 7, 7);
    fillBar(40, 22, 53, 24, 7, 7);
    fillBar(10, 44, 21, 46, 7, 7);
    fillBar(40, 44, 51, 46, 7, 7);

    // Left doc: red horizontal diff bands soften slightly as right green bands extend
    const rFade = diffPulse > 0.55;
    const rTop = rFade ? 10 : 9;
    const rBot = rFade ? 10 : 8;
    const rShrink = Math.round(diffPulse * 2.2);
    fillBar(10, 28, 27 - rShrink, 31, rTop, rBot);
    fillBar(10, 35, 25 - rShrink, 39, rTop, rBot);

    // Right doc: green horizontal diff bands brighten and extend cleanly right
    const gExtend = Math.round(diffPulse * 4.0);
    const gTop = diffPulse > 0.6 ? 14 : 13;
    const gBot = diffPulse > 0.4 ? 13 : 12;
    fillBar(40, 28, Math.min(57, 52 + gExtend), 31, gTop, gBot);
    fillBar(40, 35, Math.min(57, 51 + gExtend), 39, gTop, gBot);

    flushWithOutline();
    return canvas;
  };
})();
return codediff_16bit;
}
]);
