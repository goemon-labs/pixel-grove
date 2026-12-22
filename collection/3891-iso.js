window.pixelBatch("3891-iso",[
function(){
const sulfur_crystal_iso = (() => {
  // 硫黄の結晶 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#221a16"), // 1 outline
    hex("#a47a12"), // 2 deep sulfur ochre shadow
    hex("#dcb41c"), // 3 sulfur crystal dark yellow
    hex("#f8e036"), // 4 vivid lemon yellow mid
    hex("#fff67e"), // 5 bright translucent lemon light
    hex("#ffffd4"), // 6 sharp crystal highlight flash
    hex("#ffffff"), // 7 crisp tip sparkle glint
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

  function drawIsoPrism(bx, by, len, wid, ang, glint, brightBoost) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        const hw = f < 0.72 ? wid : wid * (1 - (f - 0.72) / 0.28);
        if (Math.abs(v) > hw) continue;
        // 3 distinct planar crystal facets (left bright, center mid, right ochre shadow)
        let c = v < -hw * 0.22 ? 5 : v > hw * 0.30 ? 3 : 4;
        if (v > hw * 0.65 || (f < 0.16 && v > 0)) c = 2;
        if (brightBoost && c < 5 && c >= 3) c++;
        if (Math.abs(v) < 0.7 && f < 0.85) c = v < 0 ? 6 : 5;
        if (f > 0.72 && v < 0) c = glint ? 7 : 6;
        if (glint && f > 0.82) c = 7;
        px(layer, Math.round(bx + dx), Math.round(by + dy), c);
      }
    }
    stampLayer();
    return [Math.round(bx + ca * len), Math.round(by + sa * len)];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gIdx = Math.floor((t / N) * 5);
    const brightBoost = Math.sin((t / N) * Math.PI * 2) > 0.3;
    grid.fill(0);

    // Back jutting sharp lemon crystal prisms
    const t0 = drawIsoPrism(28, 52, 31, 7.0, -2.16, gIdx === 0, brightBoost);
    const t1 = drawIsoPrism(52, 51, 29, 6.6, -0.98, gIdx === 4, brightBoost);
    // Main hero tall translucent sulfur spire
    const t2 = drawIsoPrism(40, 54, 37, 8.6, -1.60, gIdx === 2, brightBoost);
    // Front flanking stubby sharp prisms
    const t3 = drawIsoPrism(24, 56, 21, 5.8, -2.52, gIdx === 1, brightBoost);
    const t4 = drawIsoPrism(56, 56, 22, 5.6, -0.62, gIdx === 3, brightBoost);

    // Lower compact crusty 2:1 isometric sulfur rock matrix base
    layer.fill(0);
    for (let h = 9; h >= 0; h--) {
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -23; dx <= 23; dx++) {
          const ang = Math.atan2(dy, dx);
          const rx = 21.5 + 1.8 * Math.sin(ang * 5);
          const ry = 8.0 + 1.2 * Math.cos(ang * 4);
          if (Math.hypot(dx / rx, dy / ry) > 1.0) continue;
          let c = h > 3 ? (dx > 4 ? 2 : 3) : (dy > 2 ? 2 : dx < -5 ? 4 : 3);
          if (((dx * 7 + dy * 11 + h) & 7) === 0) c = h > 2 ? 2 : 5;
          px(layer, 40 + dx, 57 + dy + h, c);
        }
      }
    }
    stampLayer();

    const tips = [t0, t3, t2, t4, t1];
    const [gx, gy] = tips[gIdx];
    px(grid, gx, gy, 7);
    px(grid, gx - 1, gy, 6);
    px(grid, gx + 1, gy, 6);
    px(grid, gx, gy - 1, 6);
    px(grid, gx, gy + 1, 6);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sulfur_crystal_iso;
},
function(){
const mandrake_root_iso = (() => {
  // マンドレイクの根 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#20141a"), // 1 outline
    hex("#623e26"), // 2 root deep brown shadow
    hex("#92623a"), // 3 root warm tan-brown mid
    hex("#c08a58"), // 4 root sunlit highlight
    hex("#dcae7a"), // 5 root rounded bump rim
    hex("#1c582a"), // 6 crown leaf dark green
    hex("#3a983e"), // 7 crown leaf vivid green
    hex("#76ce56"), // 8 crown leaf bright lime highlight
    hex("#baf28c"), // 9 fresh top leaf glint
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

  function drawLimb(pts, w0, w1) {
    layer.fill(0);
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 14; k++) {
        const f = k / 14;
        const g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            px(layer, Math.round(x + dx), Math.round(y + dy), dx > r * 0.35 || dy > r * 0.45 ? 2 : dx < -r * 0.2 && dy < 0 ? 4 : 3);
          }
        }
      }
    }
    stampLayer();
  }

  function drawLeaf(bx, by, len, wid, ang, curve) {
    layer.fill(0);
    for (let k = 0; k <= 20; k++) {
      const f = k / 20;
      const a = ang + curve * f * f;
      const lx = bx + Math.cos(a) * len * f;
      const ly = by + Math.sin(a) * len * f * 0.85;
      const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
      const nx = -Math.sin(a), ny = Math.cos(a) * 0.85;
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wrigA = Math.sin(ph) * 2.4;
    const wrigL = Math.sin(ph + 1.4) * 2.1;
    const tremble = Math.sin(ph * 4) * 0.09;
    grid.fill(0);

    // 2:1 iso stance: back-right leg higher/behind, front-left leg lower/forward
    drawLimb([[45, 53], [50, 60], [52 - wrigL * 0.6, 67]], 4.6, 1.5);
    drawLimb([[34, 54], [29, 62], [27 + wrigL * 0.6, 70]], 4.8, 1.6);

    // Twisted stubby root arms in oblique 2:1 perspective
    drawLimb([[51, 41], [59, 43 - wrigA * 0.5], [62, 48 - wrigA]], 3.8, 1.4);
    drawLimb([[29, 42], [20, 44 + wrigA * 0.5], [17, 50 + wrigA]], 3.9, 1.4);

    // Plump 3D rounded mandrake root torso + blank head bulb (NO face, NO soil!)
    layer.fill(0);
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const taper = dy < 0 ? 0.85 : 1.0 - (dy / 13) * 0.08;
        const d = Math.hypot(dx / (11.5 * taper), dy / 12.2);
        if (d > 1.0) continue;
        let c = 3;
        if (dx > 4.0 || dy > 6) c = 2;
        else if (dx < -3.0 && dy < 3) c = 4;
        if (dx < -5.2 && dy < -2 && dy > -7) c = 5;
        if ((dy === -4 || dy === 5) && Math.abs(dx) < 7) c = 2;
        px(layer, 40 + dx, 45 + dy, c);
      }
    }
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.hypot(dx / 9.4, dy / 8.2) > 1.0) continue;
        let c = 3;
        if (dx > 3.5 || dy > 4.5) c = 2;
        else if (dx < -2.5 && dy < 2.2) c = 4;
        if (dx < -3.8 && dy < -2.5) c = 5;
        px(layer, 40 + dx, 31 + dy, c);
      }
    }
    stampLayer();

    // Lush crown tuft of 5 trembling lime-green leaves
    drawLeaf(37, 25, 20, 4.8, -2.35 + tremble, -0.35);
    drawLeaf(43, 25, 20, 4.8, -0.80 - tremble, 0.35);
    drawLeaf(40, 24, 21, 5.1, -1.57 + tremble * 0.8, 0.12);
    drawLeaf(36, 26, 16, 4.0, -2.85 + tremble, -0.2);
    drawLeaf(44, 26, 16, 4.0, -0.30 - tremble, 0.2);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_root_iso;
},
function(){
const stardust_vial_iso = (() => {
  // 星屑の小瓶 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#161226"), // 1 outline
    hex("#885834"), // 2 cork shadow
    hex("#bc844e"), // 3 cork mid
    hex("#e2b278"), // 4 cork highlight
    hex("#7a94bc"), // 5 glass rim cool blue-slate
    hex("#bcd6f0"), // 6 glass clear rim light
    hex("#ffffff"), // 7 pure crisp glass reflection / silver glint
    hex("#101844"), // 8 deep indigo cosmic mist base
    hex("#20347e"), // 9 swirling indigo galaxy mid
    hex("#4c60c0"), // 10 lighter indigo nebula wisp
    hex("#e8ba3e"), // 11 golden stardust dim
    hex("#ffe87e"), // 12 golden stardust bright
    hex("#cee0ff"), // 13 silver stardust
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  const stars = [
    { r: 10, a0: 0.0, y0: 49, spd: 1, col: 12 },
    { r: 12, a0: 1.5, y0: 43, spd: 1, col: 13 },
    { r: 7,  a0: 2.8, y0: 53, spd: -1, col: 12 },
    { r: 13, a0: 4.1, y0: 47, spd: 1, col: 11 },
    { r: 6,  a0: 5.2, y0: 41, spd: 1, col: 13 },
    { r: 11, a0: 0.8, y0: 56, spd: -1, col: 12 },
    { r: 5,  a0: 3.4, y0: 45, spd: 1, col: 7 },
    { r: 14, a0: 2.1, y0: 51, spd: 1, col: 13 },
  ];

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 40, asp = 0.45;
    grid.fill(0);

    // 2:1 isometric cork stopper with flat oval top face!
    layer.fill(0);
    for (let y = 10; y <= 21; y++) {
      const rx = y < 16 ? 7.2 - (16 - y) * 0.14 : 6.4;
      const ry = rx * asp;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        let c = 3;
        if (u > 0.35 || y > 19) c = 2;
        else if (u < -0.25) c = 4;
        if (y === 14 && (dx === -2 || dx === 3)) c = 2;
        px(layer, cx + dx, Math.round(y + arc * 0.65), c);
      }
    }
    for (let dy = -Math.ceil(6.6 * asp); dy <= Math.ceil(6.6 * asp); dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.6, dy / (6.6 * asp));
        if (d > 1.0) continue;
        px(layer, cx + dx, 11 + dy, d > 0.72 && dy > 0 ? 3 : ((dx + dy) & 3) === 0 ? 3 : 4);
      }
    }
    stampLayer();

    // Crisp 2:1 isometric glass bottle neck & flared collar ellipse
    layer.fill(0);
    for (let y = 19; y <= 29; y++) {
      const rx = y <= 22 ? 9.8 : 7.8;
      const ry = rx * asp;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / rx;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        let c = 6;
        if (u > 0.45 || y === 23) c = 5;
        else if (u < -0.35 && u > -0.80) c = 7;
        px(layer, cx + dx, Math.round(y + arc * 0.55), c);
      }
    }
    stampLayer();

    // Round 2:1 isometric glass flask filled with swirling deep indigo galaxy nebula!
    layer.fill(0);
    const bcy = 48, br = 22.0;
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -23; dx <= 23; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        let c = 6;
        if (d > br - 3.0) {
          c = (dx < -5 && dy < -2) ? 7 : 5;
        } else {
          const meniscusY = -12 + Math.sin(dx * 0.14) * 1.2 + Math.sqrt(Math.max(0, 1 - (dx / 18) ** 2)) * 2.5;
          if (dy < meniscusY) {
            c = dx < -3 ? 7 : 6;
          } else {
            const swirl = Math.sin(dx * 0.22 + dy * 0.18 + ph) * Math.cos(dy * 0.24 - dx * 0.14);
            c = 8;
            if (swirl > 0.25) c = 9;
            if (swirl > 0.62) c = 10;
            // Curved 2:1 isometric meniscus surface highlight!
            if (Math.abs(dy - meniscusY) < 1.5) c = 10;
          }
        }
        px(layer, cx + dx, bcy + dy, c);
      }
    }
    stampLayer();

    // Orbiting swirling gold & silver stardust specks inside cosmic globe
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const a = s.a0 + ph * s.spd;
      const sx = Math.round(cx + Math.cos(a) * s.r);
      const sy = Math.round(s.y0 + Math.sin(a * 2 + i) * 3.8 - ((t / N) * 16 + i * 3) % 16 + 8);
      if (Math.hypot(sx - cx, sy - bcy) < br - 4.2 && sy >= 38) {
        const tw = Math.sin(ph * 2 + i * 1.4) > 0.2;
        px(grid, sx, sy, tw ? 7 : s.col);
        if (tw && i % 2 === 0 && Math.hypot(sx + 1 - cx, sy - bcy) < br - 4.0) {
          px(grid, sx + 1, sy, s.col);
        }
      }
    }

    // Thick clear glass curved specular highlight arc + lower bounce arc
    const hl = [
      [25, 38], [24, 40], [23, 42], [23, 45], [24, 48],
      [26, 39], [25, 41], [24, 43], [24, 46], [25, 49],
      [26, 54], [28, 57], [30, 59],
    ];
    for (const [hx, hy] of hl) px(grid, hx, hy, 7);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stardust_vial_iso;
},
function(){
const dragon_resin_iso = (() => {
  // 竜血の樹脂 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#220c14"), // 1 outline
    hex("#580c1a"), // 2 deep crimson resin edge shadow
    hex("#921422"), // 3 translucent blood-red resin mid
    hex("#ce2a2e"), // 4 glowing ruby-amber translucent core
    hex("#f85e4a"), // 5 warm crimson backlit highlight
    hex("#ffded8"), // 6 glossy white sliding resin reflection
    hex("#ffffff"), // 7 pure crisp highlight glint
    hex("#e8a226"), // 8 golden trapped bubble rim
    hex("#ffe060"), // 9 glowing golden bubble mid
    hex("#fffccc"), // 10 incandescent bubble core pulse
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenPos = ((t / N) * 102) - 22;
    const cx = 40, cy = 40;
    grid.fill(0);

    // Thick 2:1 isometric translucent crimson amber dome resting on broad rounded base
    layer.fill(0);
    for (let h = 12; h >= 1; h--) {
      for (let dy = -20; dy <= 20; dy++) {
        for (let dx = -29; dx <= 29; dx++) {
          const wy = dy / 0.62;
          const ang = Math.atan2(wy, dx);
          const rx = 26.5 + 2.2 * Math.sin(ang * 3 + 0.6);
          const ry = 26.0 + 2.2 * Math.cos(ang * 2 - 0.5);
          if (Math.hypot(dx / rx, wy / ry) > 1.0) continue;
          px(layer, cx + dx, cy + dy + h, dx > 6 || h > 8 ? 2 : 3);
        }
      }
    }
    for (let dy = -26; dy <= 20; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const yEff = dy < 0 ? dy / 0.90 : dy / 0.62;
        const ang = Math.atan2(yEff, dx);
        const rx = 26.5 + 2.2 * Math.sin(ang * 3 + 0.6);
        const ry = 26.0 + 2.2 * Math.cos(ang * 2 - 0.5);
        const d = Math.hypot(dx / rx, yEff / ry);
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.80 && (dx > 2 || dy > 2)) c = 2;
        else if (d < 0.62) c = 4;
        if (d < 0.38 && dy > 0) c = 5;
        if (d > 0.68 && d < 0.86 && dy > 6 && dx > -4) c = 5;
        const diag = (cx + dx) + (cy + dy) * 0.7;
        const dS = Math.abs(diag - sheenPos);
        if (dS < 2.2 && d < 0.9 && dy < 10) c = 7;
        else if (dS < 4.4 && d < 0.9 && dy < 12) c = 6;
        if (Math.hypot((dx + 11) / 5.5, (dy + 11) / 6.5) < 1.0 && dx + dy < -14) c = 7;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    // 3 golden glowing trapped air bubbles suspended at varied 3D depths
    drawBubble(31, 44, 5.2, Math.sin(ph));
    drawBubble(48, 33, 4.2, Math.sin(ph + 2.1));
    drawBubble(45, 51, 3.3, Math.sin(ph + 4.2));

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragon_resin_iso;
},
function(){
const ebony_timber_iso = (() => {
  // 黒檀の角材 (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#100c12"), // 1 outline
    hex("#201a1e"), // 2 ink-black ebony deep shadow
    hex("#342826"), // 3 polished ebony charcoal mid
    hex("#52382a"), // 4 fine dark espresso wood grain
    hex("#765238"), // 5 warm end-grain growth ring accent
    hex("#68606c"), // 6 subtle pale sheen over black wood
    hex("#a29eae"), // 7 crisp polished wood sheen peak
    hex("#281c1a"), // 8 deep end-grain ring dark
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.04;
    const sheenPos = ((t / N) * 108) - 14;
    const cx = 41, cy = 41;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (x, y) => {
      const dx = x - cx, dy = y - cy;
      return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
    };
    grid.fill(0);

    // Razor-sharp exact 2:1 isometric diagonal square ebony timber beam!
    const fBL = rot(12, 55), fBR = rot(30, 64), fTR = rot(30, 44), fTL = rot(12, 35);
    const bTL = rot(52, 15), bTR = rot(70, 24), bBR = rot(70, 44);

    layer.fill(0);
    for (let y = 10; y <= 72; y++) {
      for (let x = 8; x <= 74; x++) {
        if (inTri(x, y, fTL, bTL, bTR) || inTri(x, y, fTL, bTR, fTR)) {
          const u = (x - fTL[0]) * 0.72 + (y - fTL[1]) * -0.45;
          const v = (x - fTL[0]) * 0.45 + (y - fTL[1]) * 0.72;
          let c = 3;
          const grain = Math.sin(v * 0.90 + Math.sin(u * 0.13) * 1.4);
          if (grain > 0.45) c = 4;
          else if (grain < -0.55) c = 2;
          const dS = Math.abs((x + y * 0.5) - sheenPos);
          if (dS < 2.6) c = 7;
          else if (dS < 5.8) c = 6;
          px(layer, x, y, c);
        } else if (inTri(x, y, fTR, bTR, bBR) || inTri(x, y, fTR, bBR, fBR)) {
          let c = 2;
          const v = y + x * 0.5;
          if (Math.round(v) % 4 === 0) c = 8;
          else if (Math.round(v) % 7 === 0) c = 3;
          px(layer, x, y, c);
        } else if (inTri(x, y, fTL, fTR, fBR) || inTri(x, y, fTL, fBR, fBL)) {
          const ecx = (fBL[0] + fTR[0]) * 0.5;
          const ecy = (fBL[1] + fTR[1]) * 0.5;
          const d = Math.hypot(x - ecx, (y - ecy) * 0.9);
          const ring = (d / 2.6) % 1;
          let c = ring < 0.48 ? 5 : 8;
          if (d < 2.3) c = 4;
          px(layer, x, y, c);
        }
      }
    }
    function line(a, b, col) {
      for (let k = 0; k <= 32; k++) {
        const f = k / 32;
        px(layer, Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), col);
      }
    }
    line(fTL, fTR, 6);
    line(fTR, bTR, 6);
    line(fTR, fBR, 1);
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ebony_timber_iso;
},
function(){
const bamboo_bundle_iso = (() => {
  // 青竹の束 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#16141c"), // 1 outline
    hex("#164e26"), // 2 bamboo deep green shade
    hex("#2c8838"), // 3 bamboo vivid green mid
    hex("#5ebe4a"), // 4 bamboo sunlit bright green
    hex("#b0e476"), // 5 bamboo glossy highlight / node rim
    hex("#faffe2"), // 6 glossy white sliding sheen
    hex("#624224"), // 7 rough hemp rope shadow
    hex("#9a6c3a"), // 8 hemp rope mid brown
    hex("#ce9e5c"), // 9 hemp rope twist highlight
    hex("#c6b076"), // 10 hollow cut bamboo top edge pale buff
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

  function drawIsoCulm(cx, topY, botY, r, sheenY) {
    const ry = r * 0.48;
    layer.fill(0);
    for (let y = topY; y <= botY; y++) {
      const isNode = y === topY + 15 || y === topY + 34;
      const isNodeShadow = y === topY + 16 || y === topY + 35;
      const hw = isNode ? r + 1.0 : r;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        const arc = Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        let c = 3;
        if (nx > 0.38) c = 2;
        else if (nx < -0.25) c = 4;
        if (nx < -0.52 && nx > -0.78) c = 5;
        if (isNode) c = nx > 0.35 ? 3 : 5;
        if (isNodeShadow) c = 2;
        if (sheenY >= topY && Math.abs(y - sheenY) < 3.8 && nx < 0.28) c = 6;
        px(layer, Math.round(cx + dx), Math.round(y + arc * 0.8), c);
      }
    }
    // Hollow 2:1 isometric cut-top ring
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / r, dy / ry);
        if (d > 1.0) continue;
        px(layer, Math.round(cx + dx), topY + dy, d < 0.52 ? 2 : 10);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tighten = Math.sin(ph) > 0.25 ? 1 : 0;
    const phase = (t / N) * 3;
    const active = Math.floor(phase);
    const localF = phase - active;
    grid.fill(0);

    // Triangular 2:1 isometric bundle of 3 green bamboo culms!
    drawIsoCulm(25, 16, 63, 6.4, active === 0 ? 15 + localF * 50 : -99);
    drawIsoCulm(55, 14, 62, 6.4, active === 2 ? 13 + localF * 50 : -99);
    drawIsoCulm(40, 12, 67, 7.2, active === 1 ? 12 + localF * 55 : -99);

    // Thick curved twisted hemp rope wrapping around the 2:1 iso waist!
    layer.fill(0);
    const rw = 24 - tighten;
    for (let y = 36; y <= 45; y++) {
      const bandTop = y <= 40;
      for (let dx = -rw; dx <= rw; dx++) {
        const nx = dx / rw;
        if (Math.abs(nx) > 0.96 && (y === 36 || y === 45)) continue;
        const dyArc = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 5.0);
        const coil = (dx + y * (bandTop ? 1 : -1)) & 3;
        let c = coil === 0 ? 7 : coil === 2 ? 9 : 8;
        if ((y === 40 || y === 41) && Math.abs(dx) > 6) c = 7;
        if (nx > 0.50) c = 7;
        px(layer, 40 + dx, y + dyArc, c);
      }
    }
    // Chunky front knot & frayed short tails
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 4.4, dy / 3.8) > 1) continue;
        px(layer, 40 + dx, 45 + dy, dx + dy > 1 ? 7 : dx < -1 ? 9 : 8);
      }
    }
    for (let k = 0; k <= 6; k++) {
      px(layer, 35 - k, 49 + Math.round(k * 0.7), k % 2 === 0 ? 9 : 8);
      px(layer, 45 + k, 49 + Math.round(k * 0.8), k % 2 === 0 ? 8 : 7);
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bundle_iso;
},
function(){
const gold_brocade_iso = (() => {
  // 金襴の織物 (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#200c18"), // 1 outline
    hex("#58101c"), // 2 deep crimson silk shadow
    hex("#921826"), // 3 rich crimson brocade mid
    hex("#c22a36"), // 4 sunlit crimson silk roll highlight
    hex("#ba8016"), // 5 gold thread shadow
    hex("#eebc34"), // 6 gold diamond lattice thread
    hex("#ffe876"), // 7 bright shimmering gold flash
    hex("#ffffdc"), // 8 peak sparkle glint
    hex("#c09e6c"), // 9 wooden inner core roll edge
    hex("#886640"), // 10 wooden inner roll dark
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
    const mu = ((Math.round(u) % 10) + 10) % 10;
    const mv = ((Math.round(v) % 10) + 10) % 10;
    const md = Math.abs(mu - 5) + Math.abs(mv - 5);
    return md === 5 || md === 0 || md === 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph) * 2.4;
    const flashX = 12 + ((t / N) * 62);
    grid.fill(0);

    // Unrolled crimson silk brocade cloth spilling forward-right along 2:1 ground plane!
    layer.fill(0);
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let v = 0; v <= 28; v++) {
        const f = v / 28;
        const waveY = Math.sin(f * Math.PI * 1.5 + ph) * (f * 2.5) + flutter * f * 0.4;
        for (let u = 0; u <= 38; u++) {
          const sx = Math.round(16 + u * 0.88 + v * 0.58);
          const sy = Math.round(40 - u * 0.44 + v * 0.90 + waveY + oy);
          let c = 2;
          if (pass === 0) {
            c = v > 23 || u > 31 ? 2 : (u < 8 && v < 13 ? 4 : 3);
            if (isGoldDiamond(u, v)) {
              const dF = Math.abs(sx - flashX);
              c = dF < 4.0 ? 8 : dF < 8.5 ? 7 : v > 20 ? 5 : 6;
            }
          }
          px(layer, sx, sy, c);
          if (pass === 0) px(layer, sx + 1, sy, c);
        }
      }
    }
    stampLayer();

    // Diagonal exact 2:1 isometric rolled silk brocade cylinder!
    layer.fill(0);
    for (let s = 0; s <= 46; s++) {
      const cx = 20 + s * 0.90;
      const cy = 40 - s * 0.45;
      for (let a = -11; a <= 11; a++) {
        const rx = cx + a * 0.45;
        const ry = cy + a * 0.90;
        const nx = a / 11;
        let c = nx > 0.35 ? 2 : nx < -0.25 ? 4 : 3;
        if (isGoldDiamond(s, a + 11)) {
          const dF = Math.abs(rx - flashX);
          c = dF < 4.0 ? 8 : dF < 8.5 ? 7 : nx > 0.45 ? 5 : 6;
        }
        px(layer, Math.round(rx), Math.round(ry), c);
        px(layer, Math.round(rx) + 1, Math.round(ry), c);
      }
    }
    // Crisp rolled spiral wooden-core end cap on lower-left
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 8.0, dy / 10.6);
        if (d > 1.0) continue;
        let c = (d < 0.35) ? 10 : (d < 0.52) ? 9 : ((Math.round(d * 6) % 2 === 0) ? 2 : 3);
        px(layer, 19 + dx, 40 + dy, c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gold_brocade_iso;
},
function(){
const denim_bolt_iso = (() => {
  // デニム生地 (iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#121222"), // 1 outline
    hex("#162652"), // 2 deep indigo denim shadow
    hex("#24407e"), // 3 indigo denim twill mid
    hex("#3e62a8"), // 4 sunlit indigo denim light
    hex("#7696d0"), // 5 pale moving weave sheen
    hex("#c2c8da"), // 6 creamy-white back-side lining shadow
    hex("#eaeef6"), // 7 crisp white cotton underside lining
    hex("#ffffff"), // 8 bright highlight edge
    hex("#9a723a"), // 9 subtle golden-ochre stitch detail hem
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;
    const sheenPos = ((t / N) * 108) - 22;
    grid.fill(0);

    // Draped indigo twill tail spilling forward-right along 2:1 ground plane with white cotton flip!
    layer.fill(0);
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let v = 0; v <= 34; v++) {
        const f = v / 34;
        const sxOff = sway * f * f;
        for (let u = 0; u <= 34; u++) {
          const sx = Math.round(21 + u * 0.88 + v * 0.42 + sxOff);
          const sy = Math.round(32 - u * 0.44 + v * 1.02 + oy);
          let c = 2;
          if (pass === 0) {
            const isBacking = u > 23 && v > 13 && v < 33 && (v - 13) + (u - 23) * 0.9 > 6;
            if (isBacking) {
              c = v > 27 || u === 24 ? 6 : 7;
            } else {
              const twill = ((sx + sy) % 3) === 0;
              c = twill ? 4 : 3;
              if (v > 28 || u > 21) c = twill ? 3 : 2;
              else if (u < 6) c = twill ? 4 : 3;
              if (Math.abs((sx + sy * 0.5) - sheenPos) < 5.0) c = twill ? 5 : 4;
              if (v === 33 && (sx % 3 === 0)) c = 9;
            }
          }
          px(layer, sx, sy, c);
          if (pass === 0) px(layer, sx + 1, sy, c);
        }
      }
    }
    stampLayer();

    // Thick 2:1 isometric diagonal rolled indigo denim cylinder bolt
    layer.fill(0);
    for (let s = 0; s <= 44; s++) {
      const cx = 19 + s * 0.90;
      const cy = 32 - s * 0.45;
      for (let a = -12; a <= 12; a++) {
        const rx = cx + a * 0.42;
        const ry = cy + a * 0.92;
        const ny = a / 12;
        const twill = ((Math.round(rx) + Math.round(ry)) % 3) === 0;
        let c = twill ? 4 : 3;
        if (ny > 0.38) c = twill ? 3 : 2;
        else if (ny < -0.32) c = twill ? 5 : 4;
        if (Math.abs((rx + ry * 0.6) - sheenPos) < 4.8 && ny < 0.25) c = 5;
        px(layer, Math.round(rx), Math.round(ry), c);
        px(layer, Math.round(rx) + 1, Math.round(ry), c);
      }
    }
    // Spiral blue & creamy-white layered end cap on lower-left
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 8.2, dy / 11.4);
        if (d > 1.0) continue;
        const ang = Math.atan2(dy, dx);
        const sp = ((d * 3.8 + ang / (Math.PI * 2)) % 1 + 1) % 1;
        let c = sp < 0.42 ? (dy > 2 ? 6 : 7) : (dy > 2 ? 2 : 3);
        if (d < 0.22) c = 2;
        px(layer, 19 + dx, 32 + dy, c);
      }
    }
    px(layer, 62, 11, 8);
    px(layer, 62, 12, 7);
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denim_bolt_iso;
},
function(){
const linen_skein_iso = (() => {
  // 麻糸の綛 (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#241a1c"), // 1 outline
    hex("#887052"), // 2 deep flax shadow
    hex("#b69e78"), // 3 natural unbleached linen mid
    hex("#dcc8a4"), // 4 soft warm flax light
    hex("#f4e8cc"), // 5 creamy fiber highlight
    hex("#fffcee"), // 6 pale moving luster sheen
    hex("#684e34"), // 7 darker tie band shadow
    hex("#9a7852"), // 8 tie band mid twine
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

  function drawTwistTube(sign, bounce, sheenF) {
    // 2:1 isometric diagonal figure-8 twisted linen strand!
    layer.fill(0);
    for (let k = 0; k <= 52; k++) {
      const f = k / 52;
      // Axis runs lower-left (17, 63) -> upper-right (63, 17)
      const ax = 17 + f * 46;
      const ay = 63 - f * 46 + Math.round(bounce * Math.sin(f * Math.PI));
      const loopAmp = 10.5 * Math.sin(f * Math.PI * 2) * sign;
      const nxAxis = -0.71, nyAxis = -0.71;
      const cx = ax + nxAxis * loopAmp;
      const cy = ay + nyAxis * loopAmp;
      const r = (f < 0.14 || f > 0.86) ? 8.6 : 6.8 - Math.abs(f - 0.5) * 0.7;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const rel = (dx + dy) / r;
          const thread = ((Math.round(dx - dy + f * 18 * sign)) % 3 + 3) % 3;
          let c = thread === 0 ? 2 : thread === 2 ? 4 : 3;
          if (rel > 0.42) c = 2;
          else if (rel < -0.35 && thread !== 0) c = 5;
          if (Math.abs(f - sheenF) < 0.12 && rel < 0.35) c = 6;
          px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 1.6;
    const sheenF = (t / N);
    grid.fill(0);

    // Rounded thick folded loop caps at diagonal ends
    layer.fill(0);
    for (const [cx, cy, isTop] of [[60, 20, true], [20, 60, false]]) {
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          const u = dx * 0.72 + dy * 0.70;
          const v = -dx * 0.70 + dy * 0.72;
          const d = Math.hypot(u / 13.0, v / 8.0);
          if (d > 1.0) continue;
          const th = ((dx + dy) & 3) === 0;
          let c = th ? 2 : isTop ? 4 : 3;
          if (dy > 2 || dx > 5) c = 2;
          else if (dy < -1 && dx < 3 && !th) c = 5;
          px(layer, cx + dx, cy + dy + Math.round(bounce * (isTop ? -0.4 : 0.4)), c);
        }
      }
    }
    stampLayer();

    // Two intertwined diagonal braided flax fiber loops
    drawTwistTube(-1, bounce, sheenF);
    drawTwistTube(1, -bounce * 0.6, (sheenF + 0.15) % 1);

    // Middle cinching brown twine tie band angled perpendicular across waist!
    layer.fill(0);
    for (let s = -13; s <= 13; s++) {
      for (let w = -3; w <= 3; w++) {
        if (Math.abs(s) === 13 && Math.abs(w) === 3) continue;
        const bx = Math.round(40 + s * 0.72 + w * 0.70);
        const by = Math.round(40 + s * 0.70 - w * 0.72);
        px(layer, bx, by, s > 4 || w === 3 ? 7 : s < -2 ? 5 : 8);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_skein_iso;
},
function(){
const patchwork_felt_iso = (() => {
  // フェルト布の重ね (iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const PAL = [
    0,
    hex("#20141e"), // 1 outline
    // Teal bottom felt
    hex("#165e60"), // 2 teal thick edge shade
    hex("#24908c"), // 3 teal felt mid
    hex("#4cbcb2"), // 4 teal fuzzy highlight
    // Mustard middle felt
    hex("#a47216"), // 5 mustard thick edge shade
    hex("#dea426"), // 6 mustard felt mid
    hex("#f8d05c"), // 7 mustard fuzzy highlight
    // Red top felt
    hex("#901826"), // 8 red thick edge shade
    hex("#ce2e38"), // 9 red felt mid
    hex("#f2605e"), // 10 red fuzzy highlight
    hex("#68101c"), // 11 curled underside shadow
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

  // Thick exact 2:1 isometric felt sheet square fanned at angle `rot`
  function drawIsoFelt(cx, cy, hw, hh, rot, palBase, curlCorner) {
    layer.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let pass = 4; pass >= 0; pass--) {
      const oy = pass;
      for (let v = -hh - 2; v <= hh + 2; v += 0.5) {
        for (let u = -hw - 2; u <= hw + 2; u += 0.5) {
          const qx = Math.max(0, Math.abs(u) - (hw - 2.2));
          const qy = Math.max(0, Math.abs(v) - (hh - 2.2));
          if (Math.hypot(qx, qy) > 2.2) continue;
          const ru = u * ca - v * sa;
          const rv = u * sa + v * ca;
          let liftY = 0;
          if (curlCorner > 0 && u > hw - 15 && v > hh - 15) {
            const distC = Math.max(0, (u + v) - (hw + hh - 15));
            liftY = Math.round(distC * curlCorner * 0.55);
          }
          const sx = Math.round(cx + (ru - rv) * 0.85);
          const sy = Math.round(cy + (ru + rv) * 0.43 + oy - liftY);
          let c;
          if (pass > 0) {
            c = palBase;
          } else {
            c = palBase + 1;
            if (((sx * 7 + sy * 13) & 15) === 0) c = palBase;
            else if (((sx * 11 + sy * 5) & 15) === 0) c = palBase + 2;
            if (u < -hw + 2.5 || v < -hh + 2.5) c = palBase + 2;
            if (liftY >= 2 && (u + v) > (hw + hh - 8)) c = 11;
          }
          px(layer, sx, sy, c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);
    grid.fill(0);

    // Three thick stacked 2:1 isometric felt squares fanning upward-left -> lower-right
    drawIsoFelt(44, 45, 16, 16, 0.22, 2, 0);
    drawIsoFelt(40, 38, 16, 16, -0.06, 5, 0);
    drawIsoFelt(36, 31, 16, 16, -0.22, 8, curl);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patchwork_felt_iso;
}
]);
