window.pixelBatch("3891-16bit",[
function(){
const sulfur_crystal_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,26,22],       // 1 outline
    [164,122,18],     // 2 deep sulfur ochre shadow
    [220,180,28],     // 3 sulfur crystal dark yellow
    [248,224,54],     // 4 vivid lemon yellow mid
    [255,246,126],    // 5 bright translucent lemon light
    [255,255,212],    // 6 sharp crystal highlight flash
    [255,255,255],    // 7 crisp tip sparkle glint
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawPrism(bx, by, len, wid, ang, glint, brightBoost) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        // Sharp orthorhombic sulfur crystal prism tapering at tip
        const hw = f < 0.72 ? wid : wid * (1 - (f - 0.72) / 0.28);
        if (Math.abs(v) > hw) continue;
        let c = v < -hw * 0.22 ? 5 : v > hw * 0.35 ? 3 : 4;
        if (f < 0.16 && v > 0) c = 2;
        if (brightBoost && c < 5 && c >= 3) c++;
        // Crisp center facet ridge
        if (Math.abs(v) < 0.65 && f < 0.85) c = v < 0 ? 6 : 5;
        if (f > 0.72 && v < 0) c = glint ? 7 : 6;
        if (glint && f > 0.82) c = 7;
        px(layer, Math.round(bx + dx), Math.round(by + dy), c);
      }
    }
    stampLayer();
    return [Math.round(bx + ca * len), Math.round(by + sa * len)];
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gIdx = Math.floor((t / N) * 5);
    const brightBoost = Math.sin((t / N) * Math.PI * 2) > 0.3;
    grid.fill(0);

    // Back jutting sharp lemon crystal prisms
    const t0 = drawPrism(24, 42, 27, 6.2, -2.18, gIdx === 0, brightBoost);
    const t1 = drawPrism(43, 41, 25, 5.8, -0.95, gIdx === 4, brightBoost);

    // Main hero tall translucent sulfur crystal spire
    const t2 = drawPrism(33, 44, 34, 7.8, -1.62, gIdx === 2, brightBoost);

    // Front flanking stubbier sharp prisms
    const t3 = drawPrism(20, 46, 17, 5.2, -2.55, gIdx === 1, brightBoost);
    const t4 = drawPrism(46, 46, 18, 5.0, -0.60, gIdx === 3, brightBoost);

    // Chunky crusty yellow sulfur base matrix holding the cluster together!
    layer.fill(0);
    for (let dy = -7; dy <= 10; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 18.5 + 1.8 * Math.sin(ang * 5);
        const ry = 8.5 + 1.2 * Math.cos(ang * 4);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c = dy > 2 ? 2 : dx < -4 ? 4 : 3;
        if (((dx * 7 + dy * 11) & 7) === 0) c = dy > 0 ? 2 : 5;
        px(layer, 33 + dx, 46 + dy, c);
      }
    }
    stampLayer();

    // Crisp sequential tip cross sparkle glint!
    const tips = [t0, t3, t2, t4, t1];
    const [gx, gy] = tips[gIdx];
    px(grid, gx, gy, 7);
    px(grid, gx - 1, gy, 6);
    px(grid, gx + 1, gy, 6);
    px(grid, gx, gy - 1, 6);
    px(grid, gx, gy + 1, 6);

    flush();
    return canvas;
  };
})();
return sulfur_crystal_16bit;
},
function(){
const mandrake_root_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,20,26],       // 1 outline
    [98,62,38],       // 2 root deep brown shadow
    [146,98,58],      // 3 root warm tan-brown mid
    [192,138,88],     // 4 root sunlit highlight
    [220,174,122],    // 5 root rounded bump rim
    [28,88,42],       // 6 crown leaf dark green
    [58,152,62],      // 7 crown leaf vivid green
    [118,206,86],     // 8 crown leaf bright lime highlight
    [186,242,140],    // 9 fresh top leaf glint
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawRootLimb(pts, w0, w1) {
    layer.fill(0);
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let c = 3;
            if (dx > r * 0.35 || dy > r * 0.45) c = 2;
            else if (dx < -r * 0.2 && dy < 0) c = 4;
            px(layer, Math.round(x + dx), Math.round(y + dy), c);
          }
        }
      }
    }
    stampLayer();
  }

  function drawLeaf(bx, by, len, wid, ang, curve) {
    layer.fill(0);
    const steps = 18;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const lx = bx + Math.cos(a) * len * f;
      const ly = by + Math.sin(a) * len * f;
      const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
      const nx = -Math.sin(a), ny = Math.cos(a);
      for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
        let c = 7;
        if (s > hw * 0.35 || f < 0.16) c = 6;
        else if (s < -hw * 0.2) c = 8;
        if (f > 0.72 && s < 0) c = 9;
        px(layer, Math.round(lx + nx * s), Math.round(ly + ny * s), c);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wrigA = Math.sin(ph) * 2.1;
    const wrigL = Math.sin(ph + 1.4) * 1.8;
    const tremble = Math.sin(ph * 4) * 0.09; // quick playful leaf shake!
    grid.fill(0);

    // Forked stubby little root legs wiggling slightly!
    drawRootLimb([[29, 44], [25, 51], [23 + wrigL * 0.6, 57]], 4.0, 1.3);
    drawRootLimb([[37, 44], [41, 51], [43 - wrigL * 0.6, 57]], 4.0, 1.3);

    // Little stubby twisted root arms wiggling!
    drawRootLimb([[24, 34], [17, 36 + wrigA * 0.5], [14, 41 + wrigA]], 3.3, 1.2);
    drawRootLimb([[42, 34], [49, 36 - wrigA * 0.5], [52, 41 - wrigA]], 3.3, 1.2);

    // Plump organic human-like mandrake root torso + rounded head (NO face, NO soil!)
    layer.fill(0);
    // Torso belly
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const taper = dy < 0 ? 0.85 : 1.0 - (dy / 11) * 0.08;
        const d = Math.hypot(dx / (9.8 * taper), dy / 10.5);
        if (d > 1.0) continue;
        let c = 3;
        if (dx > 3.5 || dy > 5) c = 2;
        else if (dx < -2.5 && dy < 3) c = 4;
        if (dx < -4.5 && dy < -2 && dy > -6) c = 5;
        // Subtle natural horizontal root wrinkle bands
        if ((dy === -3 || dy === 4) && Math.abs(dx) < 6) c = 2;
        px(layer, 33 + dx, 37 + dy, c);
      }
    }
    // Rounded blank top root-head bulb (no eyes, no mouth!)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx / 7.8, dy / 7.0) > 1.0) continue;
        let c = 3;
        if (dx > 3.0 || dy > 4) c = 2;
        else if (dx < -2 && dy < 2) c = 4;
        if (dx < -3 && dy < -2) c = 5;
        px(layer, 33 + dx, 25 + dy, c);
      }
    }
    stampLayer();

    // Lush lively green leafy tuft sprouting from crown & rustling/trembling!
    drawLeaf(31, 20, 17, 4.2, -2.35 + tremble, -0.35);
    drawLeaf(35, 20, 17, 4.2, -0.80 - tremble, 0.35);
    drawLeaf(33, 19, 18, 4.4, -1.57 + tremble * 0.8, 0.12);
    drawLeaf(30, 21, 13, 3.4, -2.85 + tremble, -0.2);
    drawLeaf(36, 21, 13, 3.4, -0.30 - tremble, 0.2);

    flush();
    return canvas;
  };
})();
return mandrake_root_16bit;
},
function(){
const stardust_vial_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,18,38],       // 1 outline
    [136,88,52],      // 2 cork shadow
    [188,132,78],     // 3 cork mid
    [226,178,120],    // 4 cork highlight
    [122,148,188],    // 5 glass rim cool blue-slate
    [188,214,240],    // 6 glass clear rim light
    [255,255,255],    // 7 pure crisp glass reflection / silver glint
    [16,24,68],       // 8 deep indigo cosmic mist base
    [32,52,126],      // 9 swirling indigo galaxy mid
    [76,96,192],      // 10 lighter indigo nebula wisp
    [232,186,62],     // 11 golden stardust dim
    [255,232,126],    // 12 golden stardust bright
    [206,224,255],    // 13 silver stardust
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  // Orbiting swirling star specks inside the cosmic round bottle!
  const stars = [
    { r: 8, a0: 0.0, y0: 41, spd: 1, col: 12 },
    { r: 10, a0: 1.5, y0: 35, spd: 1, col: 13 },
    { r: 6, a0: 2.8, y0: 45, spd: -1, col: 12 },
    { r: 11, a0: 4.1, y0: 39, spd: 1, col: 11 },
    { r: 5, a0: 5.2, y0: 33, spd: 1, col: 13 },
    { r: 9, a0: 0.8, y0: 47, spd: -1, col: 12 },
    { r: 4, a0: 3.4, y0: 37, spd: 1, col: 7 },
    { r: 12, a0: 2.1, y0: 43, spd: 1, col: 13 },
  ];

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    const cx = 33;
    // Cork stopper sitting firmly on neck
    layer.fill(0);
    for (let y = 8; y <= 18; y++) {
      const hw = y < 14 ? 5.5 - (14 - y) * 0.1 : 5.0;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        let c = 3;
        if (dx > 2 || y > 16) c = 2;
        else if (dx < -1.5) c = 4;
        if (y === 11 && (dx === -2 || dx === 3)) c = 2;
        px(layer, cx + dx, y, c);
      }
    }
    stampLayer();

    // Crisp transparent glass bottle neck + round lip collar
    layer.fill(0);
    for (let y = 16; y <= 24; y++) {
      const hw = y <= 18 ? 8.2 : 6.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        let c = 6;
        if (dx > hw - 2.5 || y === 19) c = 5;
        else if (dx < -hw + 2.5 && dx > -hw + 0.5) c = 7;
        px(layer, cx + dx, y, c);
      }
    }
    stampLayer();

    // Round potion vial glass sphere brimming with deep indigo cosmic mist & swirling stars!
    layer.fill(0);
    const bcy = 40, br = 18.0;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        let c = 6;
        if (d > br - 2.6) {
          c = (dx < -4 && dy < -2) ? 7 : 5;
        } else {
          // Deep indigo cosmic galaxy nebula inside glass!
          if (dy < -11 && d < br - 2.6) {
            c = dx < -3 ? 7 : 6; // small clear glass air space near neck
          } else {
            const swirl = Math.sin(dx * 0.25 + dy * 0.2 + ph) * Math.cos(dy * 0.28 - dx * 0.15);
            c = 8;
            if (swirl > 0.25) c = 9;
            if (swirl > 0.62) c = 10;
            // Inner glass curved meniscus edge
            if (Math.abs(dy + 11) < 1.1) c = 10;
          }
        }
        px(layer, cx + dx, bcy + dy, c);
      }
    }
    stampLayer();

    // Swirling gold & silver stardust specks inside bottle!
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const a = s.a0 + ph * s.spd;
      const sx = Math.round(cx + Math.cos(a) * s.r);
      const sy = Math.round(s.y0 + Math.sin(a * 2 + i) * 3.2 - ((t / N) * 14 + i * 3) % 14 + 7);
      if (Math.hypot(sx - cx, sy - bcy) < br - 3.6 && sy >= 30) {
        const twinkle = Math.sin(ph * 2 + i * 1.4) > 0.2;
        px(grid, sx, sy, twinkle ? 7 : s.col);
        if (twinkle && i % 2 === 0 && Math.hypot(sx + 1 - cx, sy - bcy) < br - 3.5) {
          px(grid, sx + 1, sy, s.col);
        }
      }
    }

    // Crisp glossy curved glass highlight arc drawn cleanly over the nebula!
    const hl = [
      [21, 32], [20, 34], [20, 36], [20, 38], [21, 40],
      [22, 33], [21, 35], [21, 37], [22, 39],
      [22, 44], [23, 46]
    ];
    for (const [hx, hy] of hl) px(grid, hx, hy, 7);

    flush();
    return canvas;
  };
})();
return stardust_vial_16bit;
},
function(){
const dragon_resin_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,12,20],       // 1 outline
    [88,12,26],       // 2 deep crimson resin edge shadow
    [146,20,34],      // 3 translucent blood-red resin mid
    [206,42,46],      // 4 glowing ruby-amber translucent core
    [248,94,74],      // 5 warm crimson backlit highlight
    [255,222,216],    // 6 glossy white sliding resin reflection
    [255,255,255],    // 7 pure crisp highlight glint
    [232,162,38],     // 8 golden trapped bubble rim
    [255,224,96],     // 9 glowing golden bubble mid
    [255,252,204],    // 10 incandescent bubble core pulse
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawBubble(cx, cy, r, pulse) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 9;
        if (d > r * 0.72) c = 8;
        else if (dx < 0 && dy < 0) c = pulse > 0.25 ? 10 : 9;
        if (pulse > 0.65 && d < r * 0.4) c = 10;
        px(grid, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenPos = ((t / N) * 82) - 18;
    grid.fill(0);

    const cx = 32, cy = 32;
    // Plump organic rounded translucent crimson resin teardrop nugget
    layer.fill(0);
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 23.0 + 1.9 * Math.sin(ang * 3 + 0.6);
        const ry = 23.5 + 2.0 * Math.cos(ang * 2 - 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        // Rich translucent amber-crimson internal glow (darker outer rim, warm lit heart)
        let c = 3;
        if (d > 0.80 && (dx > 2 || dy > 2)) c = 2;
        else if (d < 0.62) c = 4;
        if (d < 0.38 && dy > 2) c = 5;
        // Warm bottom backlit translucency rim!
        if (d > 0.68 && d < 0.86 && dy > 8 && dx > -4) c = 5;
        // Smooth white glossy reflection gliding over dome!
        const diag = (cx + dx) + (cy + dy) * 0.7;
        const dS = Math.abs(diag - sheenPos);
        if (dS < 1.8 && d < 0.9 && dy < 10) c = 7;
        else if (dS < 3.6 && d < 0.9 && dy < 12) c = 6;
        // Permanent rounded upper-left resin gloss highlight
        if (Math.hypot((dx + 9) / 4.5, (dy + 10) / 5.8) < 1.0 && dx + dy < -12) c = 7;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    // Three golden glowing trapped air bubbles shimmering inside the crimson resin!
    drawBubble(25, 37, 4.4, Math.sin(ph));
    drawBubble(38, 28, 3.6, Math.sin(ph + 2.1));
    drawBubble(36, 44, 2.8, Math.sin(ph + 4.2));

    flush();
    return canvas;
  };
})();
return dragon_resin_16bit;
},
function(){
const ebony_timber_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [16,12,18],       // 1 outline
    [32,26,30],       // 2 ink-black ebony deep shadow
    [52,40,38],       // 3 polished ebony charcoal mid
    [82,56,42],       // 4 fine dark espresso-brown wood grain
    [118,82,56],      // 5 warm end-grain growth ring accent
    [104,96,108],     // 6 subtle pale sheen gliding over black wood
    [162,158,174],    // 7 crisp polished wood sheen peak
    [40,28,26],       // 8 deep end-grain ring dark
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function inTri(pxX, pxY, a, b, c) {
    const d1 = (pxX - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (pxY - b[1]);
    const d2 = (pxX - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (pxY - c[1]);
    const d3 = (pxX - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (pxY - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.045;
    const sheenPos = ((t / N) * 86) - 12;
    const cx = 34, cy = 34;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function rot(x, y) {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
    }

    grid.fill(0);
    // Crisp isometric diagonal square ebony timber beam!
    // Front cut end face (lower-left): p0..p3
    const fBL = rot(12, 46), fBR = rot(25, 53), fTR = rot(25, 37), fTL = rot(12, 30);
    // Back end top/right corners (upper-right)
    const bTL = rot(44, 13), bTR = rot(57, 20), bBR = rot(57, 36);

    layer.fill(0);
    for (let y = 8; y <= 59; y++) {
      for (let x = 8; x <= 60; x++) {
        // 1) Top polished face (fTL, bTL, bTR, fTR)
        if (inTri(x, y, fTL, bTL, bTR) || inTri(x, y, fTL, bTR, fTR)) {
          const u = (x - fTL[0]) * 0.72 + (y - fTL[1]) * -0.45;
          const v = (x - fTL[0]) * 0.45 + (y - fTL[1]) * 0.72;
          let c = 3;
          // Dense fine dark espresso wood grain lines flowing along beam!
          const grain = Math.sin(v * 0.95 + Math.sin(u * 0.14) * 1.4);
          if (grain > 0.45) c = 4;
          else if (grain < -0.55) c = 2;
          // Pale polished sheen gliding cleanly along ebony top face!
          const dS = Math.abs((x + y * 0.5) - sheenPos);
          if (dS < 2.1) c = 7;
          else if (dS < 5.0) c = 6;
          px(layer, x, y, c);
        }
        // 2) Right dark side face (fTR, bTR, bBR, fBR)
        else if (inTri(x, y, fTR, bTR, bBR) || inTri(x, y, fTR, bBR, fBR)) {
          let c = 2;
          const v = y + x * 0.5;
          if (Math.round(v) % 4 === 0) c = 8;
          else if (Math.round(v) % 7 === 0) c = 3;
          px(layer, x, y, c);
        }
        // 3) Crisp cut end square cross-section showing tight concentric growth rings!
        else if (inTri(x, y, fTL, fTR, fBR) || inTri(x, y, fTL, fBR, fBL)) {
          const ecx = (fBL[0] + fTR[0]) * 0.5;
          const ecy = (fBL[1] + fTR[1]) * 0.5;
          const d = Math.hypot(x - ecx, (y - ecy) * 0.9);
          const ring = (d / 2.2) % 1;
          let c = ring < 0.48 ? 5 : 8;
          if (d < 2.0) c = 4;
          px(layer, x, y, c);
        }
      }
    }
    // Crisp internal bevel seam lines separating faces
    function line(a, b, col) {
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        px(layer, Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), col);
      }
    }
    line(fTL, fTR, 6);
    line(fTR, bTR, 6);
    line(fTR, fBR, 1);
    stampLayer();

    flush();
    return canvas;
  };
})();
return ebony_timber_16bit;
},
function(){
const bamboo_bundle_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,20,28],       // 1 outline
    [22,78,38],       // 2 bamboo deep green shade
    [44,136,56],      // 3 bamboo vivid green mid
    [94,190,74],      // 4 bamboo sunlit bright green
    [176,228,118],    // 5 bamboo glossy highlight / node rim
    [250,255,226],    // 6 glossy white sliding sheen!
    [98,66,36],       // 7 rough hemp rope shadow
    [154,108,58],     // 8 hemp rope mid brown
    [206,158,92],     // 9 hemp rope twist highlight
    [198,176,118],    // 10 hollow cut bamboo top edge pale buff
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawBambooCulm(cx, topY, botY, r, sheenY) {
    layer.fill(0);
    // Bamboo cylindrical stalk with iconic raised horizontal segmented nodes!
    for (let y = topY; y <= botY; y++) {
      const isNode = y === topY + 13 || y === topY + 29;
      const isNodeShadow = y === topY + 14 || y === topY + 30;
      const hw = isNode ? r + 0.8 : r;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        let c = 3;
        if (nx > 0.42) c = 2;
        else if (nx < -0.25) c = 4;
        if (nx < -0.52 && nx > -0.78) c = 5;
        if (isNode) c = nx > 0.4 ? 3 : 5;
        if (isNodeShadow) c = 2;
        if (sheenY >= topY && Math.abs(y - sheenY) < 3.2 && nx < 0.25) c = 6;
        px(layer, Math.round(cx + dx), y, c);
      }
    }
    // Hollow pale buff cut-top ellipse!
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / r, dy / 2.4);
        if (d > 1.0) continue;
        px(layer, Math.round(cx + dx), topY + dy, d < 0.52 ? 2 : 10);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tighten = Math.sin(ph) > 0.25 ? 1 : 0; // rope knot cinches subtly!
    // White specular sheen glides sequentially down bamboo culm 0 -> 1 -> 2
    const phase = (t / N) * 3;
    const activeCulm = Math.floor(phase);
    const localF = phase - activeCulm;
    grid.fill(0);

    // Three fresh glossy green segmented bamboo culms bundled cleanly!
    drawBambooCulm(21, 13, 56, 5.2, activeCulm === 0 ? 12 + localF * 44 : -99);
    drawBambooCulm(47, 13, 56, 5.2, activeCulm === 2 ? 12 + localF * 44 : -99);
    drawBambooCulm(34, 10, 58, 5.8, activeCulm === 1 ? 10 + localF * 48 : -99);

    // Thick twisted brown rough hemp rope wrapping firmly around middle waist!
    layer.fill(0);
    const rw = 21 - tighten;
    for (let y = 31; y <= 38; y++) {
      const bandTop = y <= 34;
      for (let dx = -rw; dx <= rw; dx++) {
        const nx = dx / rw;
        if (Math.abs(nx) > 0.96 && (y === 31 || y === 38)) continue;
        // Diagonal twisted rope coil fibers!
        const coil = (dx + y * (bandTop ? 1 : -1)) & 3;
        let c = coil === 0 ? 7 : coil === 2 ? 9 : 8;
        if (y === 34 || y === 35 && Math.abs(dx) > 5) c = 7;
        if (nx > 0.55) c = 7;
        px(layer, 34 + dx, y, c);
      }
    }
    // Chunky foreground tied rope knot & short frayed tails
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 3.8, dy / 3.2) > 1) continue;
        px(layer, 34 + dx, 35 + dy, dx + dy > 1 ? 7 : dx < -1 ? 9 : 8);
      }
    }
    // Short stubby tied rope ends poking out
    for (let k = 0; k <= 5; k++) {
      px(layer, 30 - k, 38 + Math.round(k * 0.7), k % 2 === 0 ? 9 : 8);
      px(layer, 38 + k, 38 + Math.round(k * 0.8), k % 2 === 0 ? 8 : 7);
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return bamboo_bundle_16bit;
},
function(){
const gold_brocade_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,12,24],       // 1 outline
    [88,16,28],       // 2 deep crimson silk shadow
    [146,24,38],      // 3 rich crimson brocade mid
    [194,42,54],      // 4 sunlit crimson silk roll highlight
    [186,128,22],     // 5 gold thread shadow
    [238,188,52],     // 6 gold diamond lattice thread
    [255,232,118],    // 7 bright shimmering gold flash
    [255,255,220],    // 8 peak sparkle glint sweeping left->right
    [192,158,108],    // 9 wooden inner core roll edge
    [136,102,64],     // 10 wooden inner roll dark
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function isGoldDiamond(u, v) {
    // Bold clean readable 10px royal gold diamond brocade lattice + center crest dot!
    const mu = ((Math.round(u) % 10) + 10) % 10;
    const mv = ((Math.round(v) % 10) + 10) % 10;
    const md = Math.abs(mu - 5) + Math.abs(mv - 5);
    return md === 5 || md === 0 || md === 1;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph) * 2.1;
    const flashX = 10 + ((t / N) * 52);
    grid.fill(0);

    // Sweeping unrolled crimson silk brocade cloth spilling toward foreground-right!
    layer.fill(0);
    for (let v = 0; v <= 26; v++) {
      const f = v / 26;
      const waveY = Math.sin(f * Math.PI * 1.5 + ph) * (f * 2.2) + flutter * f * 0.4;
      const yRow = 33 + v * 0.85 + waveY;
      const xL = 16 + v * 0.45;
      const xR = 46 + v * 0.48;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = x - xL;
        let c = v > 22 || u > 25 ? 2 : (u < 6 && v < 12 ? 4 : 3);
        if (isGoldDiamond(u, v)) {
          const dF = Math.abs(x - flashX);
          c = dF < 3.5 ? 8 : dF < 7.5 ? 7 : v > 19 ? 5 : 6;
        }
        px(layer, x, Math.round(yRow), c);
        px(layer, x, Math.round(yRow) + 1, c);
      }
    }
    stampLayer();

    // Diagonal rolled crimson silk brocade bolt
    layer.fill(0);
    for (let s = 0; s <= 40; s++) {
      const cx = 18 + s * 0.72;
      const cy = 33 - s * 0.44;
      for (let a = -9; a <= 9; a++) {
        const rx = cx + a * 0.52;
        const ry = cy + a * 0.86;
        const nx = a / 9;
        let c = nx > 0.35 ? 2 : nx < -0.25 ? 4 : 3;
        if (isGoldDiamond(s, a + 10)) {
          const dF = Math.abs(rx - flashX);
          c = dF < 3.5 ? 8 : dF < 7.5 ? 7 : nx > 0.45 ? 5 : 6;
        }
        px(layer, Math.round(rx), Math.round(ry), c);
        px(layer, Math.round(rx) + 1, Math.round(ry), c);
      }
    }
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.5, dy / 8.8);
        if (d > 1.0) continue;
        let c = (d < 0.35) ? 10 : (d < 0.52) ? 9 : ((Math.round(d * 6) % 2 === 0) ? 2 : 3);
        px(layer, 17 + dx, 33 + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return gold_brocade_16bit;
},
function(){
const denim_bolt_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [18,18,34],       // 1 outline
    [22,38,82],       // 2 deep indigo denim shadow
    [36,64,126],      // 3 indigo denim twill mid
    [62,98,168],      // 4 sunlit indigo denim light
    [118,150,208],    // 5 pale moving weave sheen
    [194,200,218],    // 6 creamy-white back-side lining shadow
    [234,238,246],    // 7 crisp white cotton underside lining!
    [255,255,255],    // 8 bright highlight edge
    [154,114,58],     // 9 tiny golden-ochre stitch detail hem? subtle!
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const sheenPos = ((t / N) * 86) - 18;
    grid.fill(0);

    // Draped indigo twill denim tail cascading downward with soft corner wave!
    layer.fill(0);
    for (let v = 0; v <= 30; v++) {
      const f = v / 30;
      const sx = sway * f * f;
      const xL = 17 + sx + v * 0.28;
      const xR = 45 + sx + v * 0.34;
      const y = 26 + v;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        // Flip last right fold to show iconic pale creamy-white denim backing!
        const isBacking = (x - xL) > 22 && v > 12 && v < 29;
        let c;
        if (isBacking) {
          c = v > 23 ? 6 : 7;
        } else {
          // Characteristic diagonal denim twill weave!
          const twill = ((x + y) % 3) === 0;
          c = twill ? 4 : 3;
          if (v > 25 || (x - xL) > 19) c = twill ? 3 : 2;
          else if ((x - xL) < 5) c = twill ? 4 : 3;
          const diag = x + y * 0.5;
          if (Math.abs(diag - sheenPos) < 4.5) c = twill ? 5 : 4;
          if (v === 29 && (x % 3 === 0)) c = 9; // subtle selvedge stitch detail
        }
        px(layer, x, y, c);
      }
    }
    stampLayer();

    // Thick cylindrical rolled denim bolt horizontally angled across top!
    layer.fill(0);
    for (let x = 14; x <= 53; x++) {
      const f = (x - 14) / 39;
      const cy = 22 - f * 2.5;
      for (let dy = -10; dy <= 10; dy++) {
        const ny = dy / 10;
        const twill = ((x + dy) % 3) === 0;
        let c = twill ? 4 : 3;
        if (ny > 0.38) c = twill ? 3 : 2;
        else if (ny < -0.32) c = twill ? 5 : 4;
        if (Math.abs((x + dy * 0.6) - sheenPos) < 4.2 && ny < 0.25) c = 5;
        px(layer, x, Math.round(cy + dy), c);
      }
    }
    // Spiral rolled white-and-indigo layered cross-section end cap on left!
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.8, dy / 9.8);
        if (d > 1.0) continue;
        // Distinct alternating blue face + white backing spiral!
        const ang = Math.atan2(dy, dx);
        const sp = ((d * 3.8 + ang / (Math.PI * 2)) % 1 + 1) % 1;
        let c = sp < 0.42 ? (dy > 2 ? 6 : 7) : (dy > 2 ? 2 : 3);
        if (d < 0.22) c = 2;
        px(layer, 15 + dx, 22 + dy, c);
      }
    }
    // Tiny white selvedge edge curling neatly off top rim right
    px(layer, 53, 18, 8);
    px(layer, 53, 19, 7);
    stampLayer();

    flush();
    return canvas;
  };
})();
return denim_bolt_16bit;
},
function(){
const linen_skein_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [36,26,28],       // 1 outline
    [136,112,82],     // 2 deep flax shadow
    [182,158,120],    // 3 natural unbleached linen mid
    [220,200,164],    // 4 soft warm flax light
    [244,232,204],    // 5 creamy fiber highlight
    [255,252,238],    // 6 pale moving luster sheen
    [104,78,52],      // 7 darker tie band shadow
    [154,120,82],     // 8 tie band mid twine
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawTwistTube(sign, bounce, sheenY) {
    // One thick braided strand spiraling smoothly from top loop to bottom loop!
    layer.fill(0);
    for (let y = 12; y <= 55; y++) {
      const f = (y - 12) / 43; // 0 top -> 1 bottom
      const yB = y + Math.round(bounce * Math.sin(f * Math.PI));
      const loopAmp = 9.0 * Math.sin(f * Math.PI * 2) * sign;
      // Waist pinches tightly around middle (f = 0.5)!
      const r = (f < 0.14 || f > 0.86) ? 6.5 : 5.2 - Math.abs(f - 0.5) * 0.5;
      const cx = 34 + loopAmp;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const nx = dx / r;
        // Visible fine individual twisted linen thread lines!
        const thread = ((Math.round(dx + f * 18 * sign)) % 3 + 3) % 3;
        let c = thread === 0 ? 2 : thread === 2 ? 4 : 3;
        if (nx > 0.45) c = 2;
        else if (nx < -0.35 && thread !== 0) c = 5;
        if (Math.abs(yB - sheenY) < 4.0 && nx < 0.35) c = 6;
        px(layer, Math.round(cx + dx), yB, c);
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 1.4; // soft plump bounce!
    const sheenY = 10 + ((t / N) * 48);
    grid.fill(0);

    // Classic plush rounded top & bottom folded loop caps of the figure-8 skein
    layer.fill(0);
    for (const [cy, isTop] of [[15, true], [52, false]]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx / 11.2, dy / 5.8);
          if (d > 1.0) continue;
          const th = ((dx + dy) & 3) === 0;
          let c = th ? 2 : isTop ? 4 : 3;
          if (dy > 2 || dx > 5) c = 2;
          else if (dy < -1 && dx < 3 && !th) c = 5;
          px(layer, 34 + dx, cy + dy + Math.round(bounce * (isTop ? -0.4 : 0.4)), c);
        }
      }
    }
    stampLayer();

    // Two intertwined figure-8 twisted linen fiber bundles!
    drawTwistTube(-1, bounce, sheenY);
    drawTwistTube(1, -bounce * 0.6, sheenY + 6);

    // Crisp middle tie band cinching the waist of the skein!
    layer.fill(0);
    for (let y = 32; y <= 36; y++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) === 10 && (y === 32 || y === 36)) continue;
        px(layer, 34 + dx, y, dx > 4 || y === 36 ? 7 : dx < -2 ? 5 : 8);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return linen_skein_16bit;
},
function(){
const patchwork_felt_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,20,30],       // 1 outline
    // Teal / blue-green bottom felt
    [22,94,96],       // 2 teal thick edge shade
    [36,144,140],     // 3 teal felt mid
    [76,188,178],     // 4 teal fuzzy highlight
    // Mustard-yellow middle felt
    [164,114,22],     // 5 mustard thick edge shade
    [222,164,38],     // 6 mustard felt mid
    [248,208,92],     // 7 mustard fuzzy highlight
    // Red top felt
    [144,24,38],      // 8 red thick edge shade
    [206,46,56],      // 9 red felt mid
    [242,96,94],      // 10 red fuzzy highlight
    [104,16,28],      // 11 curled underside shadow
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    buf[y * S + x] = c;
  }

  function stampLayer() {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) {
          grid[i] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) grid[i] = layer[i];
    }
    layer.fill(0);
  }

  function drawFeltSheet(cx, cy, hw, hh, ang, palBase, curlCorner) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Soft thick felt sheet slab thickness (2-3px lower side lip!)
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 3;
      for (let dy = -28; dy <= 28; dy++) {
        for (let dx = -28; dx <= 28; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          // Soft slightly rounded square corner felt sheet
          const qx = Math.max(0, Math.abs(u) - (hw - 2));
          const qy = Math.max(0, Math.abs(v) - (hh - 2));
          if (Math.hypot(qx, qy) > 2.2) continue;

          // Curl lifting bottom-right corner on top red felt sheet!
          let liftedY = 0;
          if (curlCorner > 0 && u > hw - 13 && v > hh - 13) {
            const distCorner = Math.max(0, (u + v) - (hw + hh - 13));
            liftedY = Math.round(distCorner * curlCorner * 0.45);
          }
          const sx = Math.round(cx + dx), sy = Math.round(cy + dy + oy - liftedY);
          let c;
          if (pass === 1) {
            c = palBase; // dark thick fuzzy felt side edge
          } else {
            c = palBase + 1;
            // Soft mottled woolen felt fiber texture!
            if (((sx * 7 + sy * 13) & 15) === 0) c = palBase;
            else if (((sx * 11 + sy * 5) & 15) === 0) c = palBase + 2;
            // Top-left soft light rim
            if (u < -hw + 2.5 || v < -hh + 2.5) c = palBase + 2;
            // Curled underside shadow
            if (liftedY >= 2 && pass === 0 && (u + v) > (hw + hh - 7)) c = 11;
          }
          px(layer, sx, sy, c);
        }
      }
    }
    stampLayer();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph); // top red felt corner softly curls up & settles down!
    grid.fill(0);

    // Three thick soft felt squares fanning diagonally! (bottom teal -> mid mustard -> top red)
    drawFeltSheet(38, 39, 17, 14, 0.22, 2, 0);       // bottom teal / blue-green
    drawFeltSheet(32, 33, 17, 14, -0.06, 5, 0);      // middle mustard yellow
    drawFeltSheet(27, 27, 17, 14, -0.26, 8, curl);   // top vivid red (corner gently lifts!)

    flush();
    return canvas;
  };
})();
return patchwork_felt_16bit;
}
]);
