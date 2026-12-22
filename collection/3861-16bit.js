window.pixelBatch("3861-16bit",[
function(){
const strelitzia_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,16,32],       // 1 outline
    [28,92,50],       // 2 stem/spathe dark green
    [54,148,74],      // 3 stem/spathe mid green
    [104,194,96],     // 4 spathe light green highlight
    [118,38,76],      // 5 spathe red-purple shadow edge
    [186,62,102],     // 6 spathe magenta-red rim
    [206,76,22],      // 7 orange sepal deep shade
    [248,128,28],     // 8 orange sepal vivid
    [255,190,62],     // 9 orange sepal bright crest
    [255,238,148],    // 10 orange glint
    [24,48,142],      // 11 royal blue petal shade
    [42,98,224],      // 12 royal blue vivid
    [108,176,255],    // 13 bright sky blue highlight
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

  function drawBlade(bx, by, len, wid, ang, curve, cDark, cMid, cHi, cGlint) {
    layer.fill(0);
    const steps = 32;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const x = bx + Math.cos(a) * len * f;
      const y = by + Math.sin(a) * len * f;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const hw = wid * Math.sin(Math.pow(f, 0.52) * Math.PI * 0.94);
      const iw = Math.ceil(hw);
      for (let s = -iw; s <= iw; s++) {
        let c = cMid;
        if (s > hw * 0.35 || f < 0.14) c = cDark;
        else if (s < -hw * 0.15) c = cHi;
        if (cGlint && f > 0.35 && f < 0.72 && s < -hw * 0.45) c = cGlint;
        px(layer, Math.round(x + nx * s), Math.round(y + ny * s), c);
      }
    }
    stampLayer();
  }

  function drawSpathe(bx, by) {
    layer.fill(0);
    // Pointed boat-shaped spathe extending right & slightly up like bird jaw/neck
    const steps = 34;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const x = bx + f * 37;
      const y = by - f * 10 + Math.sin(f * Math.PI) * 1.6;
      const hwTop = (1 - f) * 5.2 + 0.3;
      const hwBot = (1 - Math.pow(f, 1.3)) * 5.8 + 0.3;
      for (let dy = -Math.ceil(hwTop); dy <= Math.ceil(hwBot); dy++) {
        let c = 3;
        if (dy < -hwTop + 2.2) c = f > 0.45 ? 6 : 5; // red-purple top rim
        else if (dy > hwBot * 0.38) c = 2;
        else if (dy < 0 && f < 0.55) c = 4;
        if (f > 0.72 && dy < 0.5) c = 6;
        px(layer, Math.round(x), Math.round(y + dy), c);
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
    const flex = Math.sin(ph) * 1.6;
    const flap = Math.sin(ph - 0.5) * 0.14;
    grid.fill(0);

    // Curved upright green stem supporting the flower head
    layer.fill(0);
    for (let y = 38; y <= 60; y++) {
      const f = (60 - y) / 22;
      const sx = 24 - Math.sin(f * Math.PI * 0.55) * 3.5 + flex * f;
      const r = 2.6 - f * 0.3;
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) > r) continue;
        px(layer, Math.round(sx + dx), y, dx < -0.5 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    stampLayer();

    const hx = 21 + flex;
    const hy = 39 + Math.round(Math.abs(flex) * 0.25);

    // 3 vivid orange upward-swept sepals fanning like paradise bird crown!
    drawBlade(hx + 7, hy - 3, 28, 4.6, -2.05 + flap * 0.7, 0.28, 7, 8, 9, 10);
    drawBlade(hx + 12, hy - 4, 30, 5.0, -1.48 - flap * 0.85, 0.20, 7, 8, 9, 10);
    drawBlade(hx + 17, hy - 5, 25, 4.5, -1.02 + flap * 0.9, 0.15, 7, 8, 9, 10);

    // Royal blue arrowhead petal projecting sharply right like bird beak/wing
    drawBlade(hx + 14, hy - 2, 29, 4.2, -0.58 - flap * 0.95, 0.18, 11, 12, 13, 0);
    drawBlade(hx + 16, hy - 1, 22, 3.0, -0.32 - flap * 0.6, 0.10, 11, 12, 13, 0);

    // Pointed boat spathe in green + magenta/red-purple edges drawn in front
    drawSpathe(hx, hy);

    flush();
    return canvas;
  };
})();
return strelitzia_flower_16bit;
},
function(){
const sundew_plant_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [30,18,32],       // 1 outline
    [28,86,44],       // 2 leaf dark green shade
    [54,142,60],      // 3 leaf mid green
    [108,192,78],     // 4 leaf bright green highlight
    [144,24,44],      // 5 red tentacle deep base
    [218,46,62],      // 6 red tentacle vivid shaft
    [255,108,108],    // 7 red tentacle bright tip
    [156,222,248],    // 8 dew droplet cool aqua rim
    [224,248,255],    // 9 dew droplet clear sheen
    [255,255,255],    // 10 crisp sparkling dew glint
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

  function drawSpoonLeaf(cx, cy, ang, len, curl, dewPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Bold crisp red glandular tentacles radiating from spoon pad (with dark outline!)
    const pxTip = cx + ca * (len * 0.78);
    const pyTip = cy + sa * (len * 0.78) * 0.80;
    const tCount = 5;
    layer.fill(0);
    for (let i = 0; i < tCount; i++) {
      const ta = ang + (i - (tCount - 1) / 2) * 0.65;
      const tx0 = pxTip + Math.cos(ta) * 3.8;
      const ty0 = pyTip + Math.sin(ta) * 3.2;
      const tLen = 5.8 + (i % 2) * 1.4;
      const ex = tx0 + Math.cos(ta) * tLen - Math.cos(ang) * curl * 1.8;
      const ey = ty0 + Math.sin(ta) * tLen * 0.82 - curl * 1.3;
      for (let k = 0; k <= 10; k++) {
        const g = k / 10;
        const hx = Math.round(tx0 + (ex - tx0) * g);
        const hy = Math.round(ty0 + (ey - ty0) * g);
        px(layer, hx, hy, g < 0.35 ? 5 : 6);
      }
      // Round shiny dew pearl on tip!
      const dx = Math.round(ex), dy = Math.round(ey);
      const bright = Math.sin(dewPhase + i * 1.2) > 0.3;
      px(layer, dx, dy, bright ? 10 : 9);
      px(layer, dx + 1, dy, 8);
      px(layer, dx, dy + 1, 8);
      px(layer, dx + 1, dy + 1, 8);
      if (bright) px(layer, dx, dy, 10);
    }
    // Spoon-shaped green leaf pad underneath red tentacles
    for (let k = 0; k <= 20; k++) {
      const f = k / 20;
      const bx = cx + ca * (f * len);
      const by = cy + sa * (f * len) * 0.80;
      const r = f < 0.42 ? 2.0 : (f < 0.96 ? 2.0 + Math.sin(((f - 0.42) / 0.54) * Math.PI * 0.85) * 4.4 : 1.8);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          let c = dy > r * 0.35 || f < 0.25 ? 2 : (dy < -r * 0.2 && dx < r * 0.2 && f > 0.5 ? 4 : 3);
          px(layer, Math.round(bx + dx), Math.round(by + dy), c);
        }
      }
    }
    // Inner face crimson bristle dots on top of spoon pad
    for (let i = 0; i < 4; i++) {
      const a2 = ang + (i - 1.5) * 0.7;
      px(layer, Math.round(pxTip + Math.cos(a2) * 2.2), Math.round(pyTip + Math.sin(a2) * 1.8), 7);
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
    const curl = 0.5 - 0.5 * Math.cos(ph);
    grid.fill(0);

    const cx = 33, cy = 34;
    const leaves = [
      { a: -1.57, len: 16.5 },
      { a: -2.42, len: 16.5 },
      { a: -0.72, len: 16.5 },
      { a: 3.12,  len: 17.5 },
      { a: 0.02,  len: 17.5 },
      { a: 2.30,  len: 16.5 },
      { a: 0.84,  len: 16.5 },
      { a: 1.57,  len: 15.0 },
    ];
    for (let i = 0; i < leaves.length; i++) {
      drawSpoonLeaf(cx, cy, leaves[i].a, leaves[i].len, curl * 0.9, ph + i * 0.9);
    }

    // Lush compact green rosette center heart
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 4) > 1) continue;
        px(layer, cx + dx, cy + dy, dy < 0 ? 4 : dy > 1 ? 2 : 3);
      }
    }
    stampLayer();
    px(grid, cx - 1, cy - 1, 7);
    px(grid, cx + 1, cy, 6);
    px(grid, cx, cy - 2, 10);

    flush();
    return canvas;
  };
})();
return sundew_plant_16bit;
},
function(){
const protea_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,18,32],       // 1 outline
    [32,88,52],       // 2 stem/leaf dark green
    [60,142,74],      // 3 stem/leaf mid green
    [116,192,102],    // 4 leaf light highlight
    [146,66,92],      // 5 bract deep rose shadow
    [206,110,136],    // 6 bract dusty pink mid
    [244,164,182],    // 7 bract pale pink
    [255,212,222],    // 8 bract frosted blush edge
    [194,188,200],    // 9 white center fluff shadow
    [232,228,236],    // 10 white center soft mid
    [255,254,252],    // 11 snowy white fluff tip
    [255,232,238],    // 12 warm inner core glow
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

  function drawBract(bx, by, len, wid, ang, tipHighlight) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 1;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        // Stiff pointed boat-shaped crown petal/bract
        const hw = wid * (f < 0.55 ? 0.65 + (f / 0.55) * 0.35 : Math.pow(1 - (f - 0.55) / 0.45, 0.78));
        if (Math.abs(v) > hw) continue;
        let c = 6;
        if (Math.abs(v) > hw * 0.62) c = tipHighlight ? 8 : 7;
        else if (f > 0.76) c = 8;
        else if (v > 0.25 && f < 0.6) c = 5;
        else if (f < 0.3) c = 5;
        else if (v < -0.25) c = 7;
        px(layer, Math.round(bx + dx), Math.round(by + dy), c);
      }
    }
    stampLayer();
  }

  function drawStemAndLeaves() {
    layer.fill(0);
    // Thick stout green protea stem
    for (let y = 41; y <= 60; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        px(layer, 34 + dx, y, dx < -1 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    stampLayer();
    // Stiff angled protea leaves flanking the thick stem
    const leaves = [
      { bx: 31, by: 52, ang: -2.65, len: 13 },
      { bx: 37, by: 52, ang: -0.49, len: 13 },
    ];
    for (const lf of leaves) {
      layer.fill(0);
      const ca = Math.cos(lf.ang), sa = Math.sin(lf.ang);
      for (let k = 0; k <= 16; k++) {
        const f = k / 16;
        const hw = 3.2 * Math.sin(Math.pow(f, 0.65) * Math.PI);
        const lx = lf.bx + ca * lf.len * f, ly = lf.by + sa * lf.len * f;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
          px(layer, Math.round(lx - sa * s), Math.round(ly + ca * s), s < -0.5 ? 4 : s > 1 ? 2 : 3);
        }
      }
      stampLayer();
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
    const open = (0.5 - 0.5 * Math.cos(ph)) * 0.16; // gentle crown breath
    const glow = Math.sin(ph) > 0.25;
    grid.fill(0);

    drawStemAndLeaves();

    // Back row of tall pointed pale-pink crown bracts
    drawBract(28, 36, 26, 4.6, -1.88 - open * 0.6, true);
    drawBract(34, 34, 27, 4.8, -1.57, true);
    drawBract(40, 36, 26, 4.6, -1.26 + open * 0.6, true);

    // Wide outer flaring pink bracts
    drawBract(25, 39, 25, 4.8, -2.35 - open * 1.1, true);
    drawBract(43, 39, 25, 4.8, -0.79 + open * 1.1, true);

    // Snowy fluffy white dome center peeking inside crown!
    layer.fill(0);
    for (let dy = -11; dy <= 10; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const ang = Math.atan2(dy, dx);
        const fluff = 1 + 0.08 * Math.sin(ang * 11 + t * 0.0);
        const d = Math.hypot(dx / (11.5 * fluff), dy / (10.5 * fluff));
        if (d > 1.0) continue;
        let c = 10;
        if (d > 0.78 && dy > 2) c = 9;
        else if (dy < -2 && d < 0.78) c = 11;
        else if (glow && d < 0.52) c = 12;
        if (((dx * 7 + dy * 11) & 7) === 0 && dy < 3) c = 11;
        px(layer, 34 + dx, 29 + dy, c);
      }
    }
    stampLayer();

    // Front overlapping cup-shaped crown bracts clasping the white center
    drawBract(24, 42, 19, 4.5, -2.18 - open * 0.85, false);
    drawBract(44, 42, 19, 4.5, -0.96 + open * 0.85, false);
    drawBract(29, 43, 16, 4.6, -1.78 - open * 0.35, true);
    drawBract(39, 43, 16, 4.6, -1.36 + open * 0.35, true);
    drawBract(34, 44, 15, 5.2, -1.57, true);

    // Rounded calyx base connecting crown neatly to stem
    for (let dy = 0; dy <= 5; dy++) {
      const hw = 10 - dy * 1.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(layer, 34 + dx, 39 + dy, dx < -1 ? 7 : dx > 3 ? 5 : 6);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return protea_flower_16bit;
},
function(){
const blue_poppy_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [24,18,36],       // 1 outline
    [32,92,48],       // 2 stem/leaf dark green
    [62,146,68],      // 3 stem/leaf mid green
    [116,198,96],     // 4 stem/leaf bright highlight
    [34,116,204],     // 5 petal deep sky-blue shadow
    [66,174,244],     // 6 petal vivid Himalayan sky blue
    [126,216,255],    // 7 petal airy translucent light blue
    [198,244,255],    // 8 petal papery backlit edge
    [206,126,18],     // 9 stamen deep gold
    [250,200,42],     // 10 stamen vivid golden
    [255,244,142],    // 11 stamen glowing highlight
    [255,255,255],    // 12 crisp sparkle glint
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

  function drawPetal(cx, cy, ang, rx, ry, flutter) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.max(rx, ry) * 1.4) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const crinkle = 1 + 0.08 * Math.sin(Math.atan2(v, u) * 7 + flutter);
        const d = Math.hypot((u - rx * 0.62) / (rx * crinkle), v / (ry * crinkle));
        if (d > 1.0) continue;
        let c = 6;
        if (u < rx * 0.35) c = 5;
        else if (d > 0.72 && dy < 4) c = 8;
        else if (u > rx * 0.65 || v < -ry * 0.1) c = 7;
        // Delicate papery crinkle crease lines radiating from center
        if (u > 3 && Math.abs(v) / (u + 1) > 0.18 && Math.abs(Math.sin(Math.atan2(v, u) * 6)) < 0.12) {
          c = u > rx * 0.7 ? 7 : 5;
        }
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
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
    const sway = Math.sin(ph) * 2.1;
    const fl = Math.sin(ph * 2) * 0.45;
    const sparkle = Math.sin(ph + 0.5) > 0.45;
    grid.fill(0);

    // Slender gracefully curving stem + pair of small delicate leaves
    layer.fill(0);
    for (let y = 29; y <= 58; y++) {
      const f = (58 - y) / 29;
      const sx = 33 + sway * f * f;
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx - 1), y, 4);
      px(layer, Math.round(sx + 1), y, 2);
    }
    // Small stem leaves
    for (let k = 0; k <= 9; k++) {
      const g = k / 9;
      const w = Math.sin(g * Math.PI) * 2.2;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        px(layer, Math.round(32 + sway * 0.1 - k * 0.9), Math.round(49 - k * 0.5 + s), s < 0 ? 4 : 2);
        px(layer, Math.round(34 + sway * 0.15 + k * 0.8), Math.round(46 - k * 0.45 + s), s < 0 ? 4 : 2);
      }
    }
    stampLayer();

    const hx = 33 + sway;
    const hy = 26 + Math.round(Math.abs(sway) * 0.25);

    // 4 delicate translucent sky-blue poppy petals
    drawPetal(hx, hy, -Math.PI * 0.5 + sway * 0.04, 14.5, 13.0, fl);         // top
    drawPetal(hx, hy, Math.PI + 0.15 + sway * 0.05, 14.5, 12.2, -fl);        // left
    drawPetal(hx, hy, -0.15 + sway * 0.05, 14.5, 12.2, fl * 0.8);            // right
    drawPetal(hx, hy, Math.PI * 0.5 + sway * 0.03, 13.5, 12.8, -fl * 0.7);   // bottom

    // Vivid golden-yellow stamen crown radiating at the heart!
    layer.fill(0);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        let c = 9;
        if (d < 2.2) c = 3; // tiny green seed-pod heart
        else if (d > 3.6) c = sparkle ? 12 : 11;
        else if ((dx + dy) % 2 === 0) c = 10;
        px(layer, Math.round(hx + dx), Math.round(hy + dy), c);
      }
    }
    // Crisp tiny stamen filament dots
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      px(layer, Math.round(hx + Math.cos(a) * 5.8), Math.round(hy + Math.sin(a) * 5.5), sparkle && i % 2 === 0 ? 12 : 11);
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return blue_poppy_16bit;
},
function(){
const edelweiss_flower_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,26,42],       // 1 outline
    [48,96,68],       // 2 sage stem dark
    [82,140,98],      // 3 sage stem mid
    [136,184,142],    // 4 frosty sage leaf light
    [176,186,204],    // 5 woolly white shadow
    [216,224,238],    // 6 silver-tinted woolly mid
    [244,246,252],    // 7 pure soft white fluff
    [255,255,255],    // 8 crisp silver sparkle rim
    [186,128,22],     // 9 golden disc floret shadow
    [238,186,44],     // 10 golden disc floret mid
    [255,232,108],    // 11 golden floret highlight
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
    const rad = Math.ceil(len + wid) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        // Soft furry lance-shaped star bract
        const fuzz = 1 + 0.08 * Math.sin(f * 18);
        const hw = wid * Math.sin(Math.pow(f, 0.6) * Math.PI) * fuzz;
        if (Math.abs(v) > hw) continue;
        let c = 7;
        if (v > hw * 0.42 || f < 0.22) c = 5;
        else if (v > 0.2) c = 6;
        // Passing silver light along fuzzy edge
        const dS = Math.abs(f - silverPos);
        if (dS < 0.14 && Math.abs(v) > hw * 0.35) c = 8;
        else if (dS < 0.24 && c === 6) c = 7;
        if (f > 0.85) c = 8;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  function drawFlorets(cx, cy) {
    // Cluster of tiny round yellow alpine disc flower heads in the center
    const clusters = [
      [0, 0, 3.8], [-4.2, 1.0, 2.8], [4.2, 0.8, 2.8],
      [-2.0, -3.5, 2.5], [2.4, -3.2, 2.5], [0, 3.5, 2.6],
    ];
    for (const [ox, oy, r] of clusters) {
      layer.fill(0);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          let c = 10;
          if (dx > r * 0.3 || dy > r * 0.35) c = 9;
          else if (dx < 0 && dy < 0) c = 11;
          px(layer, Math.round(cx + ox + dx), Math.round(cy + oy + dy), c);
        }
      }
      stampLayer();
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
    const sway = Math.sin(ph) * 1.4;
    const silverPos = (t / N) * 1.4 - 0.15;
    grid.fill(0);

    // Subtle frosted sage stem + small narrow woolly leaves below (no rock!)
    layer.fill(0);
    for (let y = 37; y <= 58; y++) {
      const f = (58 - y) / 21;
      const sx = 33 + sway * 0.6 * f;
      px(layer, Math.round(sx - 1), y, 4);
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx + 1), y, 2);
    }
    for (let k = 0; k <= 10; k++) {
      const g = k / 10;
      const w = Math.sin(g * Math.PI) * 1.8;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        px(layer, Math.round(32 - k * 1.1), Math.round(52 - k * 0.55 + s), s < 0 ? 4 : 2);
        px(layer, Math.round(34 + k * 1.1), Math.round(49 - k * 0.5 + s), s < 0 ? 4 : 2);
      }
    }
    stampLayer();

    const cx = 33 + sway;
    const cy = 28 + Math.round(Math.abs(sway) * 0.2);

    // Iconic asymmetrical 9-pointed woolly white edelweiss star bracts
    const bracts = [
      { a: -1.57, len: 20, wid: 4.5 },
      { a: -2.25, len: 18, wid: 4.1 },
      { a: -0.90, len: 21, wid: 4.4 },
      { a: -2.90, len: 22, wid: 4.6 },
      { a: -0.25, len: 20, wid: 4.2 },
      { a: 2.55,  len: 17, wid: 4.0 },
      { a: 0.52,  len: 18, wid: 4.2 },
      { a: 1.92,  len: 19, wid: 4.4 },
      { a: 1.18,  len: 17, wid: 4.0 },
    ];
    for (let i = 0; i < bracts.length; i++) {
      const b = bracts[i];
      const ang = b.a + sway * 0.035;
      drawWoolBract(cx, cy, b.len, b.wid, ang, silverPos - (i % 3) * 0.12);
    }

    drawFlorets(cx, cy);

    flush();
    return canvas;
  };
})();
return edelweiss_flower_16bit;
},
function(){
const plumeria_flower_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,22,40],       // 1 outline
    [192,198,218],    // 2 white petal cool shadow
    [228,232,244],    // 3 soft pearl white
    [255,255,255],    // 4 pure sunlit white
    [255,246,192],    // 5 creamy yellow blend
    [255,222,96],     // 6 warm yellow mid
    [248,180,32],     // 7 vivid golden heart
    [214,122,18],     // 8 deep warm amber throat
    [255,242,148],    // 9 soft glowing heart pulse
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

  function drawRoundedPetal(cx, cy, ang, warmPulse) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Iconic plump oval paddle-shaped plumeria petal shifted slightly off-center for pinwheel curl!
    const distC = 13.8;
    const pcx = cx + ca * distC - sa * 1.8;
    const pcy = cy + sa * distC + ca * 1.8;
    const rx = 12.2;
    const ry = 9.2;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const pxX = cx + dx, pxY = cy + dy;
        const ox = pxX - pcx, oy = pxY - pcy;
        const u = ox * ca + oy * sa;
        const v = -ox * sa + oy * ca;
        // Rounded teardrop plumeria silhouette (plump blunt round tip, tapered inner throat!)
        const rxEff = u > 0 ? rx : rx * 1.25;
        const d = Math.hypot(u / rxEff, v / ry);
        if (d > 1.0) continue;
        // Distance from flower center for creamy white -> glowing yellow throat gradient!
        const dCenter = Math.hypot(dx, dy);
        let c = 4;
        if (dCenter < 3.6) c = 8;
        else if (dCenter < 6.8 + warmPulse * 1.0) c = 7;
        else if (dCenter < 10.6 + warmPulse * 1.1) c = 6;
        else if (dCenter < 14.0 + warmPulse * 1.0) c = 5;
        else if (v > ry * 0.45) c = 2; // crisp curled overlap rim shade
        else if (v > ry * 0.15) c = 3;
        if (dy > 13 && c === 4) c = 3;
        px(layer, Math.round(pxX), Math.round(pxY), c);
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
    const tilt = Math.sin(ph) * 0.085;
    const warmPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    grid.fill(0);

    const cx = 32, cy = 32;
    for (let i = 0; i < 5; i++) {
      drawRoundedPetal(cx, cy, -Math.PI * 0.5 + i * (Math.PI * 2 / 5) + tilt, warmPulse);
    }

    // Crisp warm golden swirling heart center
    px(grid, cx, cy, 8);
    px(grid, cx - 1, cy, warmPulse > 0.4 ? 9 : 7);
    px(grid, cx, cy - 1, warmPulse > 0.4 ? 9 : 7);
    px(grid, cx + 1, cy, 7);
    px(grid, cx, cy + 1, 7);

    flush();
    return canvas;
  };
})();
return plumeria_flower_16bit;
},
function(){
const cosmos_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,18,34],       // 1 outline
    [30,96,46],       // 2 stem/leaf dark green
    [60,154,68],      // 3 stem/leaf mid green
    [116,204,96],     // 4 stem/leaf bright highlight
    [194,82,126],     // 5 petal deep rose shadow
    [238,132,172],    // 6 petal soft pink mid
    [255,186,214],    // 7 petal light blush
    [255,228,240],    // 8 petal edge highlight
    [198,128,20],     // 9 center deep amber
    [248,196,40],     // 10 center vivid yellow
    [255,240,126],    // 11 center bright highlight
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

  function drawNotchedPetal(cx, cy, ang, len, wid) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < 1 || u > len) continue;
        const f = u / len;
        // Fanning delicate cosmos petal broadening outward with a crisp scalloped notch at tip!
        const hw = wid * (0.35 + 0.65 * Math.pow(f, 0.55)) * (f > 0.85 ? 1 - (f - 0.85) * 1.4 : 1);
        if (Math.abs(v) > hw) continue;
        // Signature tiny tip notch!
        if (f > 0.87 && Math.abs(v) < 1.1) continue;
        let c = 6;
        if (f < 0.25 || v > hw * 0.45) c = 5;
        else if (f > 0.72) c = 8;
        else if (v < -hw * 0.1) c = 7;
        // Fine petal crease
        if (Math.abs(v) < 0.55 && f > 0.28 && f < 0.78) c = 5;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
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
    const sway = Math.sin(ph) * 4.2; // noticeable light breezy sway!
    grid.fill(0);

    // Delicate slender green stem curving broadly with breeze
    layer.fill(0);
    for (let y = 29; y <= 60; y++) {
      const f = (60 - y) / 31;
      const sx = 34 + sway * f * f;
      px(layer, Math.round(sx), y, 3);
      px(layer, Math.round(sx - 1), y, 4);
      if (y > 46) px(layer, Math.round(sx + 1), y, 2);
    }
    // Feathery delicate cosmos leaves branching left and right
    const twigs = [
      [33 + sway * 0.12, 52, -2.5, 9],
      [34 + sway * 0.18, 49, -0.6, 9],
      [33 + sway * 0.25, 45, -2.4, 7],
    ];
    for (const [tx, ty, a, l] of twigs) {
      for (let k = 0; k <= l; k++) {
        px(layer, Math.round(tx + Math.cos(a) * k), Math.round(ty + Math.sin(a) * k), k % 2 === 0 ? 4 : 3);
        if (k > 3 && k % 3 === 0) {
          px(layer, Math.round(tx + Math.cos(a) * k), Math.round(ty + Math.sin(a) * k - 2), 3);
        }
      }
    }
    stampLayer();

    const hx = 34 + sway;
    const hy = 26 + Math.round(Math.abs(sway) * 0.35);
    const tilt = sway * 0.045;

    // 8 airy notched pale-pink cosmos petals
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.5 + i * (Math.PI * 2 / 8) + tilt;
      drawNotchedPetal(hx, hy, a, 17.5 + (i % 2) * 0.8, 5.4);
    }

    // Round sunny yellow center button
    layer.fill(0);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.9) continue;
        let c = 10;
        if (dx > 1.8 || dy > 1.8) c = 9;
        else if (dx < -0.5 && dy < -0.5) c = 11;
        else if (((dx + dy) & 1) === 0 && d < 3.4) c = 11;
        px(layer, Math.round(hx + dx), Math.round(hy + dy), c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return cosmos_flower_16bit;
},
function(){
const anthurium_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,14,24],       // 1 outline
    [28,92,46],       // 2 stem dark green
    [58,152,66],      // 3 stem mid green
    [116,204,96],     // 4 stem highlight
    [122,18,32],      // 5 spathe deep crimson shade
    [186,28,42],      // 6 spathe rich red mid
    [234,56,64],      // 7 spathe vivid scarlet
    [255,118,118],    // 8 spathe glossy pink-red sheen
    [255,232,232],    // 9 sharp white lacquer gloss
    [255,255,255],    // 10 pure white specular glint
    [194,132,18],     // 11 yellow spadix deep shadow
    [248,200,42],     // 12 yellow spadix vivid
    [255,244,138],    // 13 yellow spadix highlight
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

  function drawGlossyHeart(cx, cy, ang, sheenPos) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const size = 20.0;
    for (let dy = -26; dy <= 28; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        // Rotate coords so heart points cleanly downward-left/downward
        const v = (dx * ca + dy * sa) / size;   // across heart
        const u = (-dx * sa + dy * ca) / size;  // down from cleft (0) toward pointed tip (+1.2)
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
        // Rich puffy red waxy heart shading
        const edgeDist = Math.abs(v);
        let c = 7;
        if (t > 1.18 || v > 0.42) c = 5;
        else if (v > 0.16 || t > 0.92) c = 6;
        else if (v < -0.22 && t < 0.78) c = 8;
        // Central dimpled vein + side curved glossy ribs
        if (Math.abs(v) < 0.065 && t > 0.28 && t < 1.38) c = 5;
        const rib = Math.sin(t * 7.5 - edgeDist * 4.5);
        if (rib > 0.75 && edgeDist > 0.12 && edgeDist < 0.62 && t > 0.35 && t < 1.0) c = v < 0 ? 8 : 6;
        // Sliding lacquer white gloss wave!
        const dS = Math.abs((t * 0.68 + v * 0.52) - sheenPos);
        if (dS < 0.08 && v < 0.35 && t > 0.22 && t < 1.15) c = 10;
        else if (dS < 0.19 && v < 0.35 && t > 0.22 && t < 1.25) c = 9;
        // Permanent crisp left-lobe specular glint
        if (v < -0.24 && v > -0.48 && t > 0.28 && t < 0.55) c = 10;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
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
    const tilt = Math.sin(ph) * 0.08;
    const sheenPos = (t / N) * 1.9 - 0.35;
    grid.fill(0);

    // Stout green stem emerging underneath the heart spathe
    layer.fill(0);
    for (let y = 39; y <= 60; y++) {
      const f = (y - 39) / 21;
      const sx = 35 - f * 2.5 + tilt * 8;
      for (let dx = -2; dx <= 2; dx++) {
        px(layer, Math.round(sx + dx), y, dx < 0 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    stampLayer();

    // Huge shiny scarlet heart-shaped spathe
    drawGlossyHeart(34, 29, tilt - 0.06, sheenPos);

    // Slender golden-yellow spadix poking diagonally up-right from the heart base!
    layer.fill(0);
    const sx0 = 33, sy0 = 26;
    for (let k = 0; k <= 24; k++) {
      const f = k / 24;
      const pxX = sx0 + f * 15 + tilt * 6;
      const pyY = sy0 - f * 14 - Math.sin(f * Math.PI) * 2.2;
      const r = f < 0.85 ? 2.4 - f * 0.5 : 1.5;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          let c = 12;
          if (dx > 0.8 || dy > 0.8) c = 11;
          else if (dx < -0.5 && dy < -0.5) c = 13;
          if (((k + dx + dy) & 3) === 0 && c === 12) c = 11; // tiny bumpy spike texture
          px(layer, Math.round(pxX + dx), Math.round(pyY + dy), c);
        }
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return anthurium_flower_16bit;
},
function(){
const lupine_flower_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [24,16,38],       // 1 outline
    [28,90,46],       // 2 stem/leaf dark green
    [58,148,68],      // 3 stem/leaf mid green
    [114,200,96],     // 4 stem/leaf bright highlight
    [54,48,144],      // 5 violet-blue deep shade
    [88,90,214],      // 6 blue-violet vivid mid
    [142,152,248],    // 7 soft periwinkle light
    [214,218,252],    // 8 crisp white-blue floret wing
    [255,255,255],    // 9 pure white tip / light wave glint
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

  function drawFloret(cx, cy, r, waveBright) {
    // Little butterfly-shaped pea flowerlet (blue-violet banner + white keel)
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / r, dy / (r * 0.85));
        if (d > 1.0) continue;
        let c = 6;
        if (dy > r * 0.25) c = 5;
        else if (dy < -r * 0.15) c = 8;
        else if (dx < 0) c = 7;
        if (waveBright) c = Math.min(9, c + 1);
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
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
    const sway = Math.sin(ph) * 2.8;
    const waveY = 50 - ((t / N) * 48); // light wave rises bottom -> top!
    grid.fill(0);

    // Upright green stem + fan of narrow lupine leaves at bottom (no ground)
    layer.fill(0);
    for (let y = 36; y <= 60; y++) {
      const f = (60 - y) / 24;
      const sx = 34 + sway * f * 0.25;
      for (let dx = -2; dx <= 2; dx++) {
        px(layer, Math.round(sx + dx), y, dx < 0 ? 4 : dx > 1 ? 2 : 3);
      }
    }
    // Palmate radiating lower green leaves
    const leafAngles = [-2.55, -2.18, -0.96, -0.58];
    for (const a of leafAngles) {
      for (let k = 0; k <= 14; k++) {
        const f = k / 14;
        const lx = 34 + Math.cos(a) * k;
        const ly = 54 + Math.sin(a) * k;
        const hw = Math.sin(f * Math.PI) * 1.9;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
          px(layer, Math.round(lx), Math.round(ly + s), s < 0 ? 4 : s > 0 ? 2 : 3);
        }
      }
    }
    stampLayer();

    // Tall conical spire packed densely with blue-violet & white pea florets!
    layer.fill(0);
    const rows = 13;
    for (let r = 0; r < rows; r++) {
      const f = r / (rows - 1); // 0 bottom -> 1 pointed tip
      const fy = 48 - f * 37;
      const fxBase = 34 + sway * Math.pow(f, 1.45);
      const halfSpan = (1 - f * 0.85) * 9.5;
      const count = r > 10 ? 1 : r > 7 ? 2 : r > 4 ? 3 : 4;
      const waveBright = Math.abs(fy - waveY) < 6.5;
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const ox = u * halfSpan;
        const oy = (i % 2 === 0 ? -0.6 : 0.9);
        const rad = 3.2 - f * 0.9;
        drawFloret(fxBase + ox, fy + oy, rad, waveBright);
      }
    }
    // Crisp tiny pale unopened bud tip at very apex
    px(layer, Math.round(34 + sway), 9, 4);
    px(layer, Math.round(34 + sway), 8, 9);
    stampLayer();

    flush();
    return canvas;
  };
})();
return lupine_flower_16bit;
},
function(){
const glowing_mushroom_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [16,28,28],       // 1 dark teal-black outline
    [26,112,68],      // 2 dim emerald stem shadow
    [52,188,96],      // 3 neon green glow base
    [104,242,124],    // 4 vivid neon green mid
    [176,255,154],    // 5 bright glowing lime-green
    [232,255,220],    // 6 luminous core / bright peak
    [255,255,250],    // 7 pure incandescent flash dot
    [34,148,92],      // 8 dim gill shade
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

  function drawGlowShroom(cx, cy, capR, stemH, lean, glowLevel) {
    // Translucent slender glowing stem curving gracefully upward
    layer.fill(0);
    for (let k = 0; k <= stemH; k++) {
      const f = k / stemH;
      const sx = cx + Math.sin(f * Math.PI * 0.7) * lean;
      const sy = cy + stemH - k;
      const r = f < 0.15 ? 2.2 : 1.5;
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) > r) continue;
        let c = dx < 0 ? 4 : dx > 0.5 ? 2 : 3;
        if (glowLevel >= 2 && c >= 3) c = Math.min(6, c + 1);
        px(layer, Math.round(sx + dx), Math.round(sy), c);
      }
    }
    stampLayer();

    // Luminous round dome cap with bright glowing gills underneath!
    layer.fill(0);
    const tx = cx + Math.sin(Math.PI * 0.7) * lean;
    const ty = cy;
    // Glowing gill underside ellipse
    for (let dy = 0; dy <= Math.ceil(capR * 0.38); dy++) {
      for (let dx = -capR; dx <= capR; dx++) {
        const d = Math.hypot(dx / (capR * 0.96), dy / (capR * 0.38));
        if (d > 1.0) continue;
        const stripe = Math.abs(dx) % 2 === 0;
        let c = stripe ? (glowLevel === 2 ? 6 : glowLevel === 1 ? 5 : 4) : 8;
        if (d < 0.45 && glowLevel >= 1) c = 6;
        px(layer, Math.round(tx + dx), Math.round(ty + dy + 1), c);
      }
    }
    // Rounded bell cap top
    for (let dy = -Math.ceil(capR * 0.85); dy <= 1; dy++) {
      const ny = dy / (capR * 0.85);
      const hw = capR * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 4;
        if (nx > 0.48) c = 3;
        else if (dy < -capR * 0.35 && nx < 0.25) c = 5;
        if (glowLevel === 2) c = Math.min(6, c + 1);
        else if (glowLevel === 0 && c > 3) c = c - 1;
        // Crisp glowing top highlight pill
        if (dx < -capR * 0.12 && dx > -capR * 0.55 && dy < -capR * 0.35 && dy > -capR * 0.65) {
          c = glowLevel === 2 ? 7 : 6;
        }
        px(layer, Math.round(tx + dx), Math.round(ty + dy), c);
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
    const pulse = Math.sin(ph);
    const glowLevel = pulse > 0.35 ? 2 : pulse < -0.35 ? 0 : 1;
    grid.fill(0);

    // Three huddling bioluminescent Mycena mushrooms (no wood!)
    drawGlowShroom(20, 32, 9, 21, -2.5, glowLevel);  // left medium
    drawGlowShroom(46, 36, 8, 17, 2.5, glowLevel);   // right smaller
    drawGlowShroom(32, 22, 12, 31, 1.2, glowLevel);  // center tall hero

    // Little rising bioluminescent glow particles drifting upward
    const motes = [
      { x: 18, phOff: 0.0 },
      { x: 35, phOff: 0.25 },
      { x: 47, phOff: 0.55 },
      { x: 26, phOff: 0.78 },
    ];
    for (const m of motes) {
      const f = ((t / N) + m.phOff) % 1;
      const mx = Math.round(m.x + Math.sin(f * Math.PI * 4) * 2.0);
      const my = Math.round(30 - f * 22);
      if (my >= 5 && my <= 35) {
        const c = f < 0.65 ? (glowLevel === 2 ? 7 : 6) : 4;
        px(grid, mx, my, c);
        if (f < 0.4 && glowLevel >= 1) {
          px(grid, mx + 1, my, 5);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return glowing_mushroom_16bit;
}
]);
