window.pixelBatch("3861-iso",[
function(){
const strelitzia_flower_iso = (() => {
  // 極楽鳥花 (iso) 12fps・48コマ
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
    hex("#20101c"), // 1 outline
    hex("#1c5c32"), // 2 stem/spathe dark green
    hex("#36944a"), // 3 stem/spathe mid green
    hex("#68c260"), // 4 spathe light green highlight
    hex("#76264c"), // 5 spathe red-purple shadow edge
    hex("#ba3e66"), // 6 spathe magenta-red rim
    hex("#ce4c16"), // 7 orange sepal deep shade
    hex("#f8801c"), // 8 orange sepal vivid
    hex("#ffbe3e"), // 9 orange sepal bright crest
    hex("#ffee94"), // 10 orange glint
    hex("#18308e"), // 11 royal blue petal shade
    hex("#2a62e0"), // 12 royal blue vivid
    hex("#6cb0ff"), // 13 bright sky blue highlight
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

  function drawBlade3D(bx, by, len, wid, ang, curve, cDark, cMid, cHi, cGlint, depthOff) {
    layer.fill(0);
    const steps = 34;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * depthOff;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const a = ang + curve * f * f;
        const x = bx + Math.cos(a) * len * f;
        const y = by + Math.sin(a) * len * f;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const hw = wid * Math.sin(Math.pow(f, 0.52) * Math.PI * 0.94);
        const iw = Math.ceil(hw);
        for (let s = -iw; s <= iw; s++) {
          let c = cDark;
          if (pass === 0) {
            c = cMid;
            if (s > hw * 0.35 || f < 0.14) c = cDark;
            else if (s < -hw * 0.15) c = cHi;
            if (cGlint && f > 0.35 && f < 0.72 && s < -hw * 0.45) c = cGlint;
          }
          px(layer, Math.round(x + nx * s + (pass ? 1 : 0)), Math.round(y + ny * s + oy), c);
        }
      }
    }
    stampLayer();
  }

  function drawIsoSpathe(bx, by) {
    layer.fill(0);
    // Boat-shaped 3D spathe slanted along 2:1 isometric diagonal (upper-right!)
    const steps = 38;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 4;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const x = bx + f * 44;
        const y = by - f * 18 + Math.sin(f * Math.PI) * 2.0;
        const hwTop = (1 - f) * 5.8 + 0.4;
        const hwBot = (1 - Math.pow(f, 1.3)) * 6.5 + 0.4;
        for (let dy = -Math.ceil(hwTop); dy <= Math.ceil(hwBot); dy++) {
          let c = pass === 1 ? 2 : 3;
          if (pass === 0) {
            if (dy < -hwTop + 2.5) c = f > 0.45 ? 6 : 5;
            else if (dy > hwBot * 0.38) c = 2;
            else if (dy < 0 && f < 0.55) c = 4;
            if (f > 0.72 && dy < 0.5) c = 6;
          } else if (dy < -hwTop + 1.5) c = 5;
          px(layer, Math.round(x), Math.round(y + dy + oy), c);
        }
      }
    }
    // Crisp dark rim crease showing hollow boat opening along top of spathe
    for (let k = 4; k <= 26; k++) {
      const f = k / steps;
      const x = Math.round(bx + f * 44);
      const y = Math.round(by - f * 18 + Math.sin(f * Math.PI) * 2.0 - (1 - f) * 4.5);
      px(layer, x, y, 5);
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flex = Math.sin(ph) * 1.8;
    const flap = Math.sin(ph - 0.5) * 0.14;
    grid.fill(0);

    // Stout curved 2:1 iso stem supporting bloom
    layer.fill(0);
    for (let y = 46; y <= 72; y++) {
      const f = (72 - y) / 26;
      const sx = 28 - Math.sin(f * Math.PI * 0.55) * 4.5 + flex * f;
      const r = 3.2 - f * 0.35;
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) > r) continue;
        px(layer, Math.round(sx + dx), y, dx < -0.6 ? 4 : dx > 1.2 ? 2 : 3);
      }
    }
    stampLayer();

    const hx = 24 + flex;
    const hy = 49 + Math.round(Math.abs(flex) * 0.25);

    // Back orange crest sepals (3D layered!)
    drawBlade3D(hx + 8, hy - 5, 33, 5.2, -2.06 + flap * 0.7, 0.28, 7, 8, 9, 10, 2);
    drawBlade3D(hx + 14, hy - 7, 36, 5.8, -1.50 - flap * 0.85, 0.20, 7, 8, 9, 10, 2);
    drawBlade3D(hx + 20, hy - 9, 30, 5.2, -1.04 + flap * 0.9, 0.15, 7, 8, 9, 10, 2);

    // Royal blue arrowhead petal projecting sharply upper-right
    drawBlade3D(hx + 16, hy - 5, 35, 4.8, -0.62 - flap * 0.95, 0.18, 11, 12, 13, 0, 2);
    drawBlade3D(hx + 19, hy - 4, 26, 3.5, -0.34 - flap * 0.6, 0.10, 11, 12, 13, 0, 2);

    // Front thick sculpted boat spathe
    drawIsoSpathe(hx, hy);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strelitzia_flower_iso;
},
function(){
const sundew_plant_iso = (() => {
  // モウセンゴケ (iso) 12fps・48コマ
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
    hex("#1e1220"), // 1 outline
    hex("#1c562c"), // 2 leaf dark green shade
    hex("#368e3c"), // 3 leaf mid green
    hex("#6cc04e"), // 4 leaf bright green highlight
    hex("#90182c"), // 5 red tentacle deep base
    hex("#da2e3e"), // 6 red tentacle vivid shaft
    hex("#ff6c6c"), // 7 red tentacle bright tip
    hex("#9cdef8"), // 8 dew droplet cool aqua rim
    hex("#e0f8ff"), // 9 dew droplet clear sheen
    hex("#ffffff"), // 10 crisp sparkling dew glint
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

  function drawIsoSpoon(cx, cy, ang, len, curl, dewPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const asp = 0.58;
    const tipX = cx + ca * (len * 0.78);
    const tipY = cy + sa * (len * 0.78) * asp;
    layer.fill(0);
    // Red glandular tentacles radiating up and curling inward
    for (let i = 0; i < 5; i++) {
      const ta = ang + (i - 2) * 0.64;
      const tx0 = tipX + Math.cos(ta) * 4.5;
      const ty0 = tipY + Math.sin(ta) * 3.0;
      const tLen = 6.8 + (i % 2) * 1.6;
      const ex = tx0 + Math.cos(ta) * tLen - Math.cos(ang) * curl * 2.2;
      const ey = ty0 + Math.sin(ta) * tLen * asp - curl * 2.4 - 2.0;
      for (let k = 0; k <= 12; k++) {
        const g = k / 12;
        px(layer, Math.round(tx0 + (ex - tx0) * g), Math.round(ty0 + (ey - ty0) * g), g < 0.35 ? 5 : 6);
      }
      const dx = Math.round(ex), dy = Math.round(ey);
      const bright = Math.sin(dewPhase + i * 1.2) > 0.3;
      px(layer, dx, dy, bright ? 10 : 9);
      px(layer, dx + 1, dy, 8);
      px(layer, dx, dy + 1, 8);
      px(layer, dx + 1, dy + 1, 8);
    }
    // Thick 3D spoon pad with lower shadow rim (isometric slab!)
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 3;
      for (let k = 0; k <= 22; k++) {
        const f = k / 22;
        const bx = cx + ca * (f * len);
        const by = cy + sa * (f * len) * asp;
        const r = f < 0.42 ? 2.4 : (f < 0.96 ? 2.4 + Math.sin(((f - 0.42) / 0.54) * Math.PI * 0.85) * 5.2 : 2.1);
        for (let dy = -Math.ceil(r * asp) - 1; dy <= Math.ceil(r * asp) + 1; dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (Math.hypot(dx / r, dy / (r * asp)) > 1.0) continue;
            let c = 2;
            if (pass === 0) {
              c = dy > r * asp * 0.35 || f < 0.25 ? 2 : (dy < -r * asp * 0.15 && dx < r * 0.25 && f > 0.48 ? 4 : 3);
            }
            px(layer, Math.round(bx + dx), Math.round(by + dy + oy), c);
          }
        }
      }
    }
    // Crimson gland bristles perched on top of spoon pad
    for (let i = 0; i < 4; i++) {
      const a2 = ang + (i - 1.5) * 0.7;
      px(layer, Math.round(tipX + Math.cos(a2) * 2.7), Math.round(tipY + Math.sin(a2) * 1.6), 7);
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);
    grid.fill(0);

    const cx = 40, cy = 43;
    // Depth-sorted rosette back -> front in 2:1 iso
    const leaves = [
      { a: -1.57, len: 20.5 },
      { a: -2.38, len: 21.0 },
      { a: -0.76, len: 21.0 },
      { a: 3.10,  len: 23.0 },
      { a: 0.04,  len: 23.0 },
      { a: 2.34,  len: 21.5 },
      { a: 0.80,  len: 21.5 },
      { a: 1.57,  len: 19.5 },
    ];
    for (let i = 0; i < leaves.length; i++) {
      drawIsoSpoon(cx, cy, leaves[i].a, leaves[i].len, curl, ph + i * 0.9);
    }

    // Compact thick center crown heart
    layer.fill(0);
    for (let pass = 1; pass >= 0; pass--) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx / 6.0, dy / 3.8) > 1) continue;
          px(layer, cx + dx, cy + dy + pass * 2, pass ? 2 : (dy < 0 ? 4 : dy > 1 ? 2 : 3));
        }
      }
    }
    stampLayer();
    px(grid, cx - 1, cy - 1, 7);
    px(grid, cx + 1, cy, 6);
    px(grid, cx, cy - 2, 10);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sundew_plant_iso;
},
function(){
const protea_flower_iso = (() => {
  // キングプロテア (iso) 12fps・48コマ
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
    hex("#201220"), // 1 outline
    hex("#205834"), // 2 stem/leaf dark green
    hex("#3c8e4a"), // 3 stem/leaf mid green
    hex("#74c066"), // 4 leaf light highlight
    hex("#92425c"), // 5 bract deep rose shadow
    hex("#ce6e88"), // 6 bract dusty pink mid
    hex("#f4a4b6"), // 7 bract pale pink
    hex("#ffd4de"), // 8 bract frosted blush edge
    hex("#c2bcc8"), // 9 white center fluff shadow
    hex("#e8e4ec"), // 10 white center soft mid
    hex("#fffefc"), // 11 snowy white fluff tip
    hex("#ffe8ee"), // 12 warm inner core glow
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

  function drawBract(bx, by, len, wid, ang, tipHi, thick) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * thick;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < 0 || u > len) continue;
          const f = u / len;
          const hw = wid * (f < 0.55 ? 0.65 + (f / 0.55) * 0.35 : Math.pow(1 - (f - 0.55) / 0.45, 0.78));
          if (Math.abs(v) > hw) continue;
          let c = 5;
          if (pass === 0) {
            c = 6;
            if (Math.abs(v) > hw * 0.62) c = tipHi ? 8 : 7;
            else if (f > 0.76) c = 8;
            else if (v > 0.25 && f < 0.6) c = 5;
            else if (f < 0.3) c = 5;
            else if (v < -0.25) c = 7;
          }
          px(layer, Math.round(bx + dx), Math.round(by + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  function drawStem() {
    layer.fill(0);
    // Thick cylindrical 2:1 iso stem
    for (let y = 49; y <= 72; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (y === 72 && Math.abs(dx) > 3) continue;
        px(layer, 41 + dx, y, dx < -1 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    stampLayer();
    const leaves = [
      { bx: 37, by: 62, ang: -2.55, len: 16 },
      { bx: 45, by: 62, ang: -0.58, len: 16 },
      { bx: 38, by: 56, ang: 2.85, len: 11 },
    ];
    for (const lf of leaves) {
      layer.fill(0);
      const ca = Math.cos(lf.ang), sa = Math.sin(lf.ang);
      for (let k = 0; k <= 18; k++) {
        const f = k / 18;
        const hw = 3.8 * Math.sin(Math.pow(f, 0.65) * Math.PI);
        const lx = lf.bx + ca * lf.len * f, ly = lf.by + sa * lf.len * f * 0.85;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
          px(layer, Math.round(lx - sa * s), Math.round(ly + ca * s), s < -0.6 ? 4 : s > 1 ? 2 : 3);
        }
      }
      stampLayer();
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const open = (0.5 - 0.5 * Math.cos(ph)) * 0.16;
    const glow = Math.sin(ph) > 0.25;
    grid.fill(0);

    drawStem();

    // Back row tall pointed pink crown bracts
    drawBract(34, 43, 30, 5.4, -1.88 - open * 0.6, true, 2);
    drawBract(41, 40, 31, 5.8, -1.57, true, 2);
    drawBract(48, 43, 30, 5.4, -1.26 + open * 0.6, true, 2);

    // Wide outer flaring side bracts creating 3D chalice volume
    drawBract(30, 47, 29, 5.6, -2.36 - open * 1.1, true, 3);
    drawBract(52, 47, 29, 5.6, -0.78 + open * 1.1, true, 3);

    // Plump domed snowy-white fluffy cushion inside the chalice!
    layer.fill(0);
    for (let dy = -13; dy <= 11; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const ang = Math.atan2(dy, dx);
        const fluff = 1 + 0.08 * Math.sin(ang * 11);
        const d = Math.hypot(dx / (14.2 * fluff), dy / (11.5 * fluff));
        if (d > 1.0) continue;
        let c = 10;
        if (d > 0.78 && (dy > 2 || dx > 5)) c = 9;
        else if (dy < -2 && d < 0.78) c = 11;
        else if (glow && d < 0.52) c = 12;
        if (((dx * 7 + dy * 11) & 7) === 0 && dy < 3) c = 11;
        px(layer, 41 + dx, 34 + dy, c);
      }
    }
    stampLayer();

    // Front clasping bracts wrapping around the front rim of the 2:1 chalice
    drawBract(29, 51, 22, 5.4, -2.18 - open * 0.85, false, 2);
    drawBract(53, 51, 22, 5.4, -0.96 + open * 0.85, false, 2);
    drawBract(35, 52, 19, 5.5, -1.78 - open * 0.35, true, 2);
    drawBract(47, 52, 19, 5.5, -1.36 + open * 0.35, true, 2);
    drawBract(41, 53, 18, 6.2, -1.57, true, 2);

    // Rounded 2:1 iso calyx cup connecting crown neatly to stem
    layer.fill(0);
    for (let dy = 0; dy <= 8; dy++) {
      const rx = 13.5 - dy * 1.45;
      const ry = rx * 0.45;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / Math.max(1, rx);
        const y = Math.round(47 + dy + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.5);
        px(layer, 41 + dx, y, dx < -1 ? 7 : u > 0.35 ? 5 : 6);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return protea_flower_iso;
},
function(){
const blue_poppy_iso = (() => {
  // ヒマラヤの青いケシ (iso) 12fps・48コマ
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
    hex("#181224"), // 1 outline
    hex("#205c30"), // 2 stem/leaf dark green
    hex("#3e9244"), // 3 stem/leaf mid green
    hex("#74c660"), // 4 stem/leaf bright highlight
    hex("#2274cc"), // 5 petal deep sky-blue shadow
    hex("#42aef4"), // 6 petal vivid sky blue
    hex("#7ed8ff"), // 7 petal airy light blue
    hex("#c6f4ff"), // 8 petal backlit edge
    hex("#ce7e12"), // 9 stamen deep gold
    hex("#fac82a"), // 10 stamen vivid golden
    hex("#fff48e"), // 11 stamen glowing highlight
    hex("#ffffff"), // 12 crisp sparkle glint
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

  function drawIsoPetal(cx, cy, ang, rx, ry, flutter, liftBack) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.max(rx, ry) * 1.45) + 2;
    const asp = 0.68;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * (liftBack ? 2 : 3);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / asp;
          const u = dx * ca + sy * sa;
          const v = -dx * sa + sy * ca;
          const crinkle = 1 + 0.08 * Math.sin(Math.atan2(v, u) * 7 + flutter);
          const d = Math.hypot((u - rx * 0.62) / (rx * crinkle), v / (ry * crinkle));
          if (d > 1.0) continue;
          let c = 5;
          if (pass === 0) {
            c = 6;
            if (u < rx * 0.35) c = 5;
            else if (d > 0.72 && dy < 4) c = 8;
            else if (u > rx * 0.65 || v < -ry * 0.1) c = 7;
            if (u > 3 && Math.abs(v) / (u + 1) > 0.18 && Math.abs(Math.sin(Math.atan2(v, u) * 6)) < 0.12) {
              c = u > rx * 0.7 ? 7 : 5;
            }
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;
    const fl = Math.sin(ph * 2) * 0.45;
    const sparkle = Math.sin(ph + 0.5) > 0.45;
    grid.fill(0);

    // Slender curving green stem + angled leaves
    layer.fill(0);
    for (let y = 36; y <= 70; y++) {
      const f = (70 - y) / 34;
      const sx = 40 + sway * f * f;
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx - 1), y, 4);
      px(layer, Math.round(sx + 1), y, 2);
    }
    for (let k = 0; k <= 12; k++) {
      const g = k / 12;
      const w = Math.sin(g * Math.PI) * 2.5;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        px(layer, Math.round(39 + sway * 0.1 - k * 1.05), Math.round(59 - k * 0.5 + s), s < 0 ? 4 : 2);
        px(layer, Math.round(41 + sway * 0.15 + k * 0.95), Math.round(55 - k * 0.45 + s), s < 0 ? 4 : 2);
      }
    }
    stampLayer();

    const hx = 40 + sway;
    const hy = 29 + Math.round(Math.abs(sway) * 0.25);

    // Oblique 2:1 iso cupped 4-petal blue poppy bloom
    drawIsoPetal(hx, hy, -Math.PI * 0.5 + sway * 0.04, 17.5, 16.0, fl, true);
    drawIsoPetal(hx, hy, Math.PI + 0.15 + sway * 0.05, 17.5, 14.5, -fl, false);
    drawIsoPetal(hx, hy, -0.15 + sway * 0.05, 17.5, 14.5, fl * 0.8, false);
    drawIsoPetal(hx, hy, Math.PI * 0.5 + sway * 0.03, 15.8, 15.2, -fl * 0.7, false);

    // Raised golden-yellow stamen cushion
    layer.fill(0);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 4.4);
        if (d > 1.0) continue;
        let c = 9;
        if (d < 0.42) c = 3;
        else if (d > 0.72) c = sparkle ? 12 : 11;
        else if ((dx + dy) % 2 === 0) c = 10;
        px(layer, Math.round(hx + dx), Math.round(hy + dy), c);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      px(layer, Math.round(hx + Math.cos(a) * 7.2), Math.round(hy + Math.sin(a) * 5.0), sparkle && i % 2 === 0 ? 12 : 11);
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_poppy_iso;
},
function(){
const edelweiss_flower_iso = (() => {
  // エーデルワイス (iso) 12fps・48コマ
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
    hex("#201a2a"), // 1 outline
    hex("#306044"), // 2 sage stem dark
    hex("#528c62"), // 3 sage stem mid
    hex("#88b88e"), // 4 frosty sage leaf light
    hex("#b0bacc"), // 5 woolly white shadow
    hex("#d8e0ee"), // 6 silver-tinted woolly mid
    hex("#f4f6fc"), // 7 pure soft white fluff
    hex("#ffffff"), // 8 crisp silver sparkle rim
    hex("#ba8016"), // 9 golden disc floret shadow
    hex("#eeba2c"), // 10 golden disc floret mid
    hex("#ffe86c"), // 11 golden floret highlight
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

  function drawWoolBract(cx, cy, len, wid, ang, silverPos) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const asp = 0.65;
    const rad = Math.ceil(len + wid) + 2;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / asp;
          const u = dx * ca + sy * sa;
          const v = -dx * sa + sy * ca;
          if (u < 0 || u > len) continue;
          const f = u / len;
          const fuzz = 1 + 0.08 * Math.sin(f * 18);
          const hw = wid * Math.sin(Math.pow(f, 0.6) * Math.PI) * fuzz;
          if (Math.abs(v) > hw) continue;
          let c = 5;
          if (pass === 0) {
            c = 7;
            if (v > hw * 0.42 || f < 0.22) c = 5;
            else if (v > 0.2) c = 6;
            const dS = Math.abs(f - silverPos);
            if (dS < 0.14 && Math.abs(v) > hw * 0.35) c = 8;
            else if (dS < 0.24 && c === 6) c = 7;
            if (f > 0.85) c = 8;
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  function drawFlorets(cx, cy) {
    const clusters = [
      [0, 0, 4.4], [-5.0, 0.8, 3.2], [5.0, 0.6, 3.2],
      [-2.4, -2.8, 3.0], [2.8, -2.6, 3.0], [0, 2.8, 3.1],
    ];
    for (const [ox, oy, r] of clusters) {
      layer.fill(0);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx / r, dy / (r * 0.8));
          if (d > 1.0) continue;
          let c = 10;
          if (dx > r * 0.28 || dy > r * 0.28) c = 9;
          else if (dx < 0 && dy < 0) c = 11;
          px(layer, Math.round(cx + ox + dx), Math.round(cy + oy + dy), c);
        }
      }
      stampLayer();
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.8;
    const silverPos = (t / N) * 1.4 - 0.15;
    grid.fill(0);

    // Sage stem & angled alpine leaves (no rock)
    layer.fill(0);
    for (let y = 41; y <= 69; y++) {
      const f = (69 - y) / 28;
      const sx = 40 + sway * 0.6 * f;
      px(layer, Math.round(sx - 1), y, 4);
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx + 1), y, 2);
    }
    for (let k = 0; k <= 13; k++) {
      const g = k / 13;
      const w = Math.sin(g * Math.PI) * 2.1;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        px(layer, Math.round(39 - k * 1.25), Math.round(62 - k * 0.55 + s), s < 0 ? 4 : 2);
        px(layer, Math.round(41 + k * 1.25), Math.round(58 - k * 0.50 + s), s < 0 ? 4 : 2);
      }
    }
    stampLayer();

    const cx = 40 + sway;
    const cy = 31 + Math.round(Math.abs(sway) * 0.2);

    const bracts = [
      { a: -1.57, len: 24, wid: 5.2 },
      { a: -2.25, len: 22, wid: 4.8 },
      { a: -0.90, len: 25, wid: 5.1 },
      { a: -2.90, len: 27, wid: 5.4 },
      { a: -0.25, len: 24, wid: 4.9 },
      { a: 2.55,  len: 21, wid: 4.7 },
      { a: 0.52,  len: 22, wid: 4.9 },
      { a: 1.92,  len: 23, wid: 5.1 },
      { a: 1.18,  len: 21, wid: 4.7 },
    ];
    for (let i = 0; i < bracts.length; i++) {
      const b = bracts[i];
      drawWoolBract(cx, cy, b.len, b.wid, b.a + sway * 0.035, silverPos - (i % 3) * 0.12);
    }

    drawFlorets(cx, cy);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return edelweiss_flower_iso;
},
function(){
const plumeria_flower_iso = (() => {
  // プルメリア (iso) 12fps・48コマ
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
    hex("#221628"), // 1 outline
    hex("#c0c6da"), // 2 white petal cool shadow
    hex("#e4e8f4"), // 3 soft pearl white
    hex("#ffffff"), // 4 pure sunlit white
    hex("#fff6c0"), // 5 creamy yellow blend
    hex("#ffde60"), // 6 warm yellow mid
    hex("#f8b420"), // 7 vivid golden heart
    hex("#d67a12"), // 8 deep warm amber throat
    hex("#fff294"), // 9 soft glowing heart pulse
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

  function drawIsoPetal(cx, cy, ang, warmPulse) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const asp = 0.62; // oblique 2:1 thickness view!
    const distC = 17.5;
    const pcx = ca * distC - sa * 2.2;
    const pcy = sa * distC + ca * 2.2;
    const rx = 15.2, ry = 11.4;
    // Pass 1: thick fleshy curved creamy underside lip (gives genuine 3D blossom body)
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 6;
      for (let dy = -34; dy <= 34; dy++) {
        for (let dx = -34; dx <= 34; dx++) {
          const sy = dy / asp;
          const ox = dx - pcx, oyLoc = sy - pcy;
          const u = ox * ca + oyLoc * sa;
          const v = -ox * sa + oyLoc * ca;
          const rxEff = u > 0 ? rx : rx * 1.25;
          const d = Math.hypot(u / rxEff, v / ry);
          if (d > 1.0) continue;
          let c;
          if (pass === 1) {
            c = dx > 0 ? 2 : 3;
          } else {
            const dCenter = Math.hypot(dx, sy);
            c = 4;
            if (dCenter < 4.5) c = 8;
            else if (dCenter < 8.5 + warmPulse * 1.2) c = 7;
            else if (dCenter < 13.4 + warmPulse * 1.3) c = 6;
            else if (dCenter < 17.8 + warmPulse * 1.2) c = 5;
            else if (v > ry * 0.45) c = 2;
            else if (v > ry * 0.15) c = 3;
            if (dy > 11 && c === 4) c = 3;
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const warmPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    grid.fill(0);

    const cx = 40, cy = 37;
    // Short stubby green-less cream receptacle underside base peeking below center
    layer.fill(0);
    for (let dy = 0; dy <= 10; dy++) {
      const rx = 8.0 - dy * 0.45;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        px(layer, cx + dx, 48 + dy, dx > 2 ? 2 : 3);
      }
    }
    stampLayer();

    for (let i = 0; i < 5; i++) {
      drawIsoPetal(cx, cy, -Math.PI * 0.5 + i * (Math.PI * 2 / 5) + tilt, warmPulse);
    }

    // Glowing swirling golden heart
    px(grid, cx, cy, 8);
    px(grid, cx - 1, cy, warmPulse > 0.4 ? 9 : 7);
    px(grid, cx, cy - 1, warmPulse > 0.4 ? 9 : 7);
    px(grid, cx + 1, cy, 7);
    px(grid, cx, cy + 1, 7);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plumeria_flower_iso;
},
function(){
const cosmos_flower_iso = (() => {
  // コスモス (iso) 12fps・48コマ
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
    hex("#221222"), // 1 outline
    hex("#1e602e"), // 2 stem/leaf dark green
    hex("#3c9a44"), // 3 stem/leaf mid green
    hex("#74cc60"), // 4 stem/leaf bright highlight
    hex("#c2527e"), // 5 petal deep rose shadow
    hex("#ee84ac"), // 6 petal soft pink mid
    hex("#ffbad6"), // 7 petal light blush
    hex("#ffe4f0"), // 8 petal edge highlight
    hex("#c68014"), // 9 center deep amber
    hex("#f8c428"), // 10 center vivid yellow
    hex("#fff07e"), // 11 center bright highlight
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

  function drawIsoPetal(cx, cy, ang, len, wid) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const asp = 0.60;
    const rad = Math.ceil(len + wid) + 2;
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 2;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const sy = dy / asp;
          const u = dx * ca + sy * sa;
          const v = -dx * sa + sy * ca;
          if (u < 1 || u > len) continue;
          const f = u / len;
          const hw = wid * (0.35 + 0.65 * Math.pow(f, 0.55)) * (f > 0.85 ? 1 - (f - 0.85) * 1.4 : 1);
          if (Math.abs(v) > hw) continue;
          if (f > 0.87 && Math.abs(v) < 1.3) continue;
          let c = 5;
          if (pass === 0) {
            c = 6;
            if (f < 0.25 || v > hw * 0.45) c = 5;
            else if (f > 0.72) c = 8;
            else if (v < -hw * 0.1) c = 7;
            if (Math.abs(v) < 0.65 && f > 0.28 && f < 0.78) c = 5;
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.8;
    grid.fill(0);

    // Slender curving green stem + feathery leaves
    layer.fill(0);
    for (let y = 32; y <= 70; y++) {
      const f = (70 - y) / 38;
      const sx = 40 + sway * f * f;
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx - 1), y, 4);
      if (y > 52) px(layer, Math.round(sx + 1), y, 2);
    }
    const twigs = [
      [39 + sway * 0.12, 61, -2.5, 11],
      [40 + sway * 0.18, 57, -0.6, 11],
      [39 + sway * 0.25, 52, -2.4, 8],
    ];
    for (const [tx, ty, a, l] of twigs) {
      for (let k = 0; k <= l; k++) {
        px(layer, Math.round(tx + Math.cos(a) * k), Math.round(ty + Math.sin(a) * k), k % 2 === 0 ? 4 : 3);
        if (k > 3 && k % 3 === 0) px(layer, Math.round(tx + Math.cos(a) * k), Math.round(ty + Math.sin(a) * k - 2), 3);
      }
    }
    stampLayer();

    const hx = 40 + sway;
    const hy = 27 + Math.round(Math.abs(sway) * 0.32);
    const tilt = sway * 0.045;

    // 8 airy notched pale-pink petals tilted cleanly in oblique 2:1 iso plane
    for (let i = 0; i < 8; i++) {
      drawIsoPetal(hx, hy, -Math.PI * 0.5 + i * (Math.PI * 2 / 8) + tilt, 22.0 + (i % 2) * 1.0, 6.4);
    }

    // Plump domed sunny yellow center button
    layer.fill(0);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.5, dy / 4.4);
        if (d > 1.0) continue;
        let c = 10;
        if (dx > 2.2 || dy > 1.6) c = 9;
        else if (dx < -0.6 && dy < -0.5) c = 11;
        else if (((dx + dy) & 1) === 0 && d < 0.72) c = 11;
        px(layer, Math.round(hx + dx), Math.round(hy + dy), c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cosmos_flower_iso;
},
function(){
const anthurium_flower_iso = (() => {
  // アンスリウム (iso) 12fps・48コマ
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
    hex("#200e18"), // 1 outline
    hex("#1c5c2e"), // 2 stem dark green
    hex("#3a9842"), // 3 stem mid green
    hex("#74cc60"), // 4 stem highlight
    hex("#7a1220"), // 5 spathe deep crimson shade
    hex("#ba1c2a"), // 6 spathe rich red mid
    hex("#ea3840"), // 7 spathe vivid scarlet
    hex("#ff7676"), // 8 spathe glossy pink-red sheen
    hex("#ffe8e8"), // 9 sharp white lacquer gloss
    hex("#ffffff"), // 10 pure white specular glint
    hex("#c28412"), // 11 yellow spadix deep shadow
    hex("#f8c82a"), // 12 yellow spadix vivid
    hex("#fff48a"), // 13 yellow spadix highlight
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

  function drawIsoHeart(cx, cy, ang, sheenPos) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const size = 24.0;
    const asp = 0.72;
    // Pass 1: thick waxy rim underside slab
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 5;
      for (let dy = -30; dy <= 34; dy++) {
        for (let dx = -30; dx <= 30; dx++) {
          const sy = dy / asp;
          const v = (dx * ca + sy * sa) / size;
          const u = (-dx * sa + sy * ca) / size;
          const t = u + 0.55;
          if (t < 0 || t > 1.72) continue;
          if (t < 0.56) {
            const av = Math.abs(v);
            const q = (av - 0.36) / 0.44;
            if (q * q + ((t - 0.42) / 0.42) ** 2 > 1.0) continue;
            if (av < 0.08 && t < 0.22) continue;
          } else {
            const s = (t - 0.56) / 1.16;
            const halfW = 0.80 * Math.pow(1 - s, 0.78);
            if (Math.abs(v) > halfW) continue;
          }
          let c = 5;
          if (pass === 0) {
            const edgeDist = Math.abs(v);
            c = 7;
            if (t > 1.18 || v > 0.42) c = 5;
            else if (v > 0.16 || t > 0.92) c = 6;
            else if (v < -0.22 && t < 0.78) c = 8;
            if (Math.abs(v) < 0.065 && t > 0.28 && t < 1.38) c = 5;
            const rib = Math.sin(t * 7.5 - edgeDist * 4.5);
            if (rib > 0.75 && edgeDist > 0.12 && edgeDist < 0.62 && t > 0.35 && t < 1.0) c = v < 0 ? 8 : 6;
            const dS = Math.abs((t * 0.68 + v * 0.52) - sheenPos);
            if (dS < 0.08 && v < 0.35 && t > 0.22 && t < 1.15) c = 10;
            else if (dS < 0.19 && v < 0.35 && t > 0.22 && t < 1.25) c = 9;
            if (v < -0.24 && v > -0.48 && t > 0.28 && t < 0.55) c = 10;
          }
          px(layer, Math.round(cx + dx), Math.round(cy + dy + oy), c);
        }
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08;
    const sheenPos = (t / N) * 1.9 - 0.35;
    grid.fill(0);

    // Stout curved green stem below spathe
    layer.fill(0);
    for (let y = 46; y <= 71; y++) {
      const f = (y - 46) / 25;
      const sx = 41 - f * 3.5 + tilt * 8;
      for (let dx = -3; dx <= 3; dx++) {
        px(layer, Math.round(sx + dx), y, dx < -0.5 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    stampLayer();

    drawIsoHeart(40, 32, tilt - 0.12, sheenPos);

    // Diagonal golden-yellow spadix projecting forward-up-right in 2:1 iso
    layer.fill(0);
    const sx0 = 38, sy0 = 28;
    for (let k = 0; k <= 28; k++) {
      const f = k / 28;
      const pxX = sx0 + f * 19 + tilt * 6;
      const pyY = sy0 - f * 17 - Math.sin(f * Math.PI) * 2.5;
      const r = f < 0.85 ? 2.9 - f * 0.6 : 1.8;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          let c = 12;
          if (dx > 0.9 || dy > 0.9) c = 11;
          else if (dx < -0.6 && dy < -0.6) c = 13;
          if (((k + dx + dy) & 3) === 0 && c === 12) c = 11;
          px(layer, Math.round(pxX + dx), Math.round(pyY + dy), c);
        }
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anthurium_flower_iso;
},
function(){
const lupine_flower_iso = (() => {
  // ルピナス (iso) 12fps・48コマ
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
    hex("#181026"), // 1 outline
    hex("#1c5a2e"), // 2 stem/leaf dark green
    hex("#3a9444"), // 3 stem/leaf mid green
    hex("#72c860"), // 4 stem/leaf bright highlight
    hex("#363090"), // 5 violet-blue deep shade
    hex("#585ad6"), // 6 blue-violet vivid mid
    hex("#8e98f8"), // 7 soft periwinkle light
    hex("#d6dafc"), // 8 crisp white-blue floret wing
    hex("#ffffff"), // 9 pure white tip / light wave glint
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

  function drawFloret(cx, cy, r, waveBright, back) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / r, dy / (r * 0.85));
        if (d > 1.0) continue;
        let c = back ? 5 : 6;
        if (!back) {
          if (dy > r * 0.25 || dx > r * 0.45) c = 5;
          else if (dy < -r * 0.15) c = 8;
          else if (dx < 0) c = 7;
        } else if (dy < -r * 0.2) c = 6;
        if (waveBright) c = Math.min(9, c + 1);
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.2;
    const waveY = 58 - ((t / N) * 56);
    grid.fill(0);

    // Upright green stem + palmate 2:1 iso lower leaves radiating cleanly
    layer.fill(0);
    for (let y = 44; y <= 70; y++) {
      const f = (70 - y) / 26;
      const sx = 40 + sway * f * 0.25;
      for (let dx = -2; dx <= 2; dx++) px(layer, Math.round(sx + dx), y, dx < 0 ? 4 : dx > 1 ? 2 : 3);
    }
    const leafAngles = [-2.55, -2.05, -1.08, -0.58, 2.75, 0.40];
    for (const a of leafAngles) {
      for (let k = 0; k <= 17; k++) {
        const f = k / 17;
        const lx = 40 + Math.cos(a) * k;
        const ly = 64 + Math.sin(a) * k * 0.55;
        const hw = Math.sin(f * Math.PI) * 2.1;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
          px(layer, Math.round(lx), Math.round(ly + s), s < 0 ? 4 : s > 0 ? 2 : 3);
        }
      }
    }
    stampLayer();

    // True 3D conical spire: whorls of butterfly florets arranged in 2:1 iso rings!
    layer.fill(0);
    const rings = 13;
    for (let r = 0; r < rings; r++) {
      const f = r / (rings - 1);
      const fy = 56 - f * 44;
      const fxBase = 40 + sway * Math.pow(f, 1.45);
      const radX = (1 - f * 0.85) * 11.2;
      const radY = radX * 0.44;
      const count = r > 10 ? 3 : r > 7 ? 5 : 7;
      const waveBright = Math.abs(fy - waveY) < 7.5;
      const pts = [];
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + r * 0.55;
        pts.push({ x: fxBase + Math.cos(a) * radX, y: fy + Math.sin(a) * radY, z: Math.sin(a) });
      }
      pts.sort((a, b) => a.z - b.z);
      for (const p of pts) drawFloret(p.x, p.y, 3.8 - f * 1.1, waveBright, p.z < -0.2);
    }
    px(layer, Math.round(40 + sway), 10, 4);
    px(layer, Math.round(40 + sway), 9, 9);
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lupine_flower_iso;
},
function(){
const glowing_mushroom_iso = (() => {
  // ヤコウタケ (iso) 12fps・48コマ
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
    hex("#101c1c"), // 1 dark teal-black outline
    hex("#1a7044"), // 2 dim emerald stem shadow
    hex("#34bc60"), // 3 neon green glow base
    hex("#68f27c"), // 4 vivid neon green mid
    hex("#b0ff9a"), // 5 bright glowing lime-green
    hex("#e8ffdc"), // 6 luminous core / bright peak
    hex("#fffffa"), // 7 pure incandescent flash dot
    hex("#22945c"), // 8 dim gill shade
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

  function drawIsoShroom(cx, cy, capR, stemH, lean, glowLevel) {
    layer.fill(0);
    // Slender translucent glowing stem grounded with tiny 2:1 iso foot
    for (let k = 0; k <= stemH; k++) {
      const f = k / stemH;
      const sx = cx + Math.sin(f * Math.PI * 0.7) * lean;
      const sy = cy + stemH - k;
      const r = f < 0.14 ? 2.6 : 1.8;
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) > r) continue;
        let c = dx < 0 ? 4 : dx > 0.6 ? 2 : 3;
        if (glowLevel >= 2 && c >= 3) c = Math.min(6, c + 1);
        px(layer, Math.round(sx + dx), Math.round(sy), c);
      }
    }
    stampLayer();

    layer.fill(0);
    const tx = cx + Math.sin(Math.PI * 0.7) * lean;
    const ty = cy;
    // Luminous 2:1 isometric gill underside ellipse!
    const gRy = capR * 0.44;
    for (let dy = -Math.ceil(gRy); dy <= Math.ceil(gRy); dy++) {
      for (let dx = -capR; dx <= capR; dx++) {
        const d = Math.hypot(dx / capR, dy / gRy);
        if (d > 1.0) continue;
        const stripe = Math.abs(Math.round(Math.atan2(dy, dx) * 6)) % 2 === 0;
        let c = stripe ? (glowLevel === 2 ? 6 : glowLevel === 1 ? 5 : 4) : 8;
        if (d < 0.42 && glowLevel >= 1) c = 6;
        px(layer, Math.round(tx + dx), Math.round(ty + dy + 1), c);
      }
    }
    // Rounded bell cap top hemisphere
    for (let dy = -Math.ceil(capR * 0.88); dy <= 1; dy++) {
      const ny = dy / (capR * 0.88);
      const hw = capR * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (nx > 0.45) c = 3;
        else if (dy < -capR * 0.35 && nx < 0.25) c = 5;
        if (glowLevel === 2) c = Math.min(6, c + 1);
        else if (glowLevel === 0 && c > 3) c -= 1;
        if (dx < -capR * 0.12 && dx > -capR * 0.55 && dy < -capR * 0.35 && dy > -capR * 0.65) {
          c = glowLevel === 2 ? 7 : 6;
        }
        px(layer, Math.round(tx + dx), Math.round(ty + dy), c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph);
    const glowLevel = pulse > 0.35 ? 2 : pulse < -0.35 ? 0 : 1;
    grid.fill(0);

    // Triangular 2:1 isometric cluster: tall back-center, medium front-left, small front-right
    drawIsoShroom(40, 26, 14, 37, 1.4, glowLevel);
    drawIsoShroom(22, 41, 11, 26, -3.0, glowLevel);
    drawIsoShroom(57, 45, 10, 21, 2.8, glowLevel);

    const motes = [{ x: 21, off: 0.0 }, { x: 43, off: 0.25 }, { x: 58, off: 0.55 }, { x: 32, off: 0.78 }];
    for (const m of motes) {
      const f = ((t / N) + m.off) % 1;
      const mx = Math.round(m.x + Math.sin(f * Math.PI * 4) * 2.4);
      const my = Math.round(35 - f * 26);
      if (my >= 6 && my <= 42) {
        px(grid, mx, my, f < 0.65 ? (glowLevel === 2 ? 7 : 6) : 4);
        if (f < 0.4 && glowLevel >= 1) px(grid, mx + 1, my, 5);
      }
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_mushroom_iso;
}
]);
