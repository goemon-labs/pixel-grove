window.pixelBatch("3871-16bit",[
function(){
const veiled_lady_fungus_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,22,34],       // 1 outline
    [52,50,24],       // 2 cap dark olive-brown shade
    [88,82,36],       // 3 cap olive-brown mid
    [132,122,60],     // 4 cap highlight ridge
    [186,192,210],    // 5 white stem/lace cool shadow
    [224,228,240],    // 6 white lace mid
    [255,255,255],    // 7 pure crisp white lace / gleam
    [118,124,142],    // 8 inner dark shadowed mesh hole tint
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
    const sheenY = 26 + ((t / N) * 30);
    grid.fill(0);

    // Stout white stalk & rounded cream volva base (no ground)
    layer.fill(0);
    for (let y = 24; y <= 60; y++) {
      const hw = y > 54 ? 4.8 - (y - 54) * 0.45 : 3.9;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(layer, 34 + dx, y, dx > 1.5 ? 5 : dx < -1.0 ? 7 : 6);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      const hw = 6.2 - Math.abs(dy) * 0.9;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(layer, 34 + dx, 57 + dy, dy > 1 || dx > 2 ? 5 : dx < -2 ? 7 : 6);
      }
    }
    stampLayer();

    // Airy wide-open hexagonal/diamond lacy bridal skirt veil! (bigger transparent holes!)
    layer.fill(0);
    for (let y = 25; y <= 51; y++) {
      const f = (y - 25) / 26;
      const hw = 6.5 + Math.pow(f, 0.78) * 16.5;
      const sx = 34 + sway * f * f;
      const sheen = Math.abs(y - sheenY) < 4.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        const scY = y + Math.round(Math.cos(nx * Math.PI * 5) * (f > 0.85 ? 1.5 : 0));
        if (scY >= 52) continue;
        // Larger crisp 6px diamond lace holes so the skirt unmistakably reads as delicate net!
        const u = ((dx + scY) % 6 + 6) % 6;
        const v = ((dx - scY) % 6 + 6) % 6;
        const isStrand = u === 0 || v === 0 || f > 0.93 || Math.abs(dx) >= hw - 1.2;
        if (isStrand) {
          let c = 6;
          if (nx > 0.45) c = 5;
          else if (nx < -0.15 || sheen) c = 7;
          px(layer, Math.round(sx + dx), scY, c);
        } else if (u === 1 && v === 1 && Math.abs(dx) < hw - 2) {
          // Subtle inner outline rim makes lace pop crisply on light backgrounds!
          px(layer, Math.round(sx + dx), scY, 8);
        }
      }
    }
    stampLayer();

    // Small dark olive-green conical cap with crisp white apex ring
    layer.fill(0);
    for (let y = 10; y <= 26; y++) {
      const f = (y - 10) / 16;
      const hw = f < 0.16 ? 3.2 + f * 14 : 5.4 + Math.sin((f - 0.16) * Math.PI * 0.6) * 4.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 3;
        if (nx > 0.42 || f > 0.86) c = 2;
        else if (((dx * 3 + y * 5) & 3) === 0) c = 2;
        else if (nx < -0.22 && f > 0.18 && f < 0.7) c = 4;
        px(layer, 34 + dx, y, c);
      }
    }
    for (let dx = -2; dx <= 2; dx++) px(layer, 34 + dx, 10, Math.abs(dx) === 2 ? 6 : 7);
    px(layer, 34, 10, 2);
    stampLayer();

    flush();
    return canvas;
  };
})();
return veiled_lady_fungus_16bit;
},
function(){
const morel_mushroom_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [30,18,24],       // 1 outline
    [176,162,150],    // 2 white stalk shadow
    [222,212,198],    // 3 white stalk cream mid
    [252,246,236],    // 4 white stalk highlight
    [60,34,20],       // 5 deep honeycomb pit dark brown
    [98,58,32],       // 6 inner honeycomb wall brown
    [152,102,58],     // 7 raised ridge warm tan
    [198,148,92],     // 8 bright ridge crest
    [244,218,170],    // 9 pale sweeping light ridge glint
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

  // Deterministic honeycomb cell centers inside the conical cap
  const cells = [];
  for (let row = 0; row < 6; row++) {
    const u = 0.14 + row * 0.145;
    const cols = row === 0 ? 1 : row === 1 ? 2 : row === 2 ? 3 : 4;
    for (let col = 0; col < cols; col++) {
      const v = cols === 1 ? 0 : ((col / (cols - 1)) * 2 - 1) * 0.7;
      cells.push([u, v]);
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
    const bend = Math.sin(ph) * 2.2;
    const sheenY = 40 - ((t / N) * 38); // glides gently up honeycomb ridges
    grid.fill(0);

    // Thick sturdy creamy-white stalk (no soil!)
    layer.fill(0);
    for (let y = 36; y <= 58; y++) {
      const f = (58 - y) / 22;
      const hw = f < 0.25 ? 8.2 - f * 4.5 : 7.0 - f * 0.5;
      const sx = 33 + bend * f * 0.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (y === 58 && Math.abs(dx) > hw * 0.75) continue;
        const nx = dx / hw;
        let c = 3;
        if (nx > 0.42 || y > 56) c = 2;
        else if (nx < -0.25) c = 4;
        if (y === 39 && dx > -4) c = 2; // subtle cap cast shadow
        px(layer, Math.round(sx + dx), y, c);
      }
    }
    stampLayer();

    // Tall conical rich-brown honeycombed cap
    layer.fill(0);
    for (let y = 8; y <= 40; y++) {
      const f = (y - 8) / 32; // 0 apex -> 1 skirt
      const hw = f < 0.68 ? 2.5 + Math.pow(f / 0.68, 0.72) * 11.2 : 13.7 - Math.pow((f - 0.68) / 0.32, 1.3) * 3.5;
      const sx = 33 + bend * (0.4 + (1 - f) * 0.85);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        // Find distance to nearest honeycomb cell center (Voronoi ridges!)
        let d1 = 99, d2 = 99;
        for (const [cu, cv] of cells) {
          const dist = Math.hypot((f - cu) * 3.2, (nx - cv) * 1.45);
          if (dist < d1) { d2 = d1; d1 = dist; }
          else if (dist < d2) { d2 = dist; }
        }
        const edge = d2 - d1;
        let c = 5;
        if (edge < 0.24) {
          // Raised honeycomb ridge!
          c = nx > 0.45 ? 6 : nx < -0.25 ? 8 : 7;
          if (Math.abs(y - sheenY) < 4.2 && nx < 0.35) c = 9;
        } else if (edge < 0.38) {
          c = 6;
        } else {
          c = 5; // deep brown pit!
        }
        if (f > 0.92) c = 6;
        px(layer, Math.round(sx + dx), y, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return morel_mushroom_16bit;
},
function(){
const blue_entoloma_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [18,22,42],       // 1 outline
    [22,82,162],      // 2 deep sky-blue shadow
    [38,136,226],     // 3 vivid Entoloma blue mid
    [88,192,250],     // 4 bright translucent sky blue
    [164,230,255],    // 5 luminous aqua-white highlight
    [255,255,255],    // 6 crisp glossy sheen glint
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

  function drawSkyShroom(cx, capY, capH, capW, stemH, lean, sheenPos) {
    // Slender sky-blue translucent stem
    layer.fill(0);
    const botY = capY + capH + stemH;
    for (let y = capY + capH - 2; y <= botY; y++) {
      const f = (botY - y) / (stemH + 2);
      const sx = cx + lean * f;
      const hw = f < 0.14 ? 2.8 : 2.1;
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) > hw) continue;
        let c = dx < -0.5 ? 4 : dx > 0.8 ? 2 : 3;
        if (Math.abs(dx + 0.5) < 0.6 && f > 0.25 && f < 0.78) c = 5;
        px(layer, Math.round(sx + dx), y, c);
      }
    }
    stampLayer();

    // Rounded triangular conical cap with tiny signature nipple peak!
    layer.fill(0);
    const tx = cx + lean;
    // Small shadow underside
    for (let dy = 0; dy <= 3; dy++) {
      const hw = capW * (1 - dy * 0.18);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(layer, Math.round(tx + dx), capY + capH + dy - 1, dy > 1 ? 2 : 3);
      }
    }
    for (let dy = 0; dy <= capH; dy++) {
      const f = dy / capH; // 0 pointed tip -> 1 flared lip
      const hw = f < 0.15 ? 1.5 + f * 12 : 3.3 + Math.pow((f - 0.15) / 0.85, 0.78) * (capW - 3.3);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let c = 3;
        if (nx > 0.45 || f > 0.88) c = 2;
        else if (nx < -0.15) c = 4;
        if (nx < -0.35 && f > 0.22 && f < 0.78) c = 5;
        // Flowing glossy white diagonal sheen wave!
        const diag = (f * 0.7 + (nx + 1) * 0.35);
        if (Math.abs(diag - sheenPos) < 0.11 && nx < 0.4) c = 6;
        else if (Math.abs(diag - sheenPos) < 0.22 && nx < 0.4) c = 5;
        px(layer, Math.round(tx + dx), capY + dy, c);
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
    const sw1 = Math.sin(ph) * 1.4;
    const sw2 = Math.sin(ph - 0.8) * 1.3;
    const sheenPos = (t / N) * 1.65 - 0.25;
    grid.fill(0);

    // Pair of glowing fresh sky-blue Entoloma mushrooms (no moss/ground!)
    drawSkyShroom(44, 24, 15, 11.5, 19, 3.0 + sw2, sheenPos - 0.15);
    drawSkyShroom(25, 10, 19, 14.5, 29, -2.5 + sw1, sheenPos);

    flush();
    return canvas;
  };
})();
return blue_entoloma_16bit;
},
function(){
const coral_fungus_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [36,20,28],       // 1 outline
    [164,66,22],      // 2 deep burnt orange shade
    [224,112,26],     // 3 vivid orange mid
    [252,172,42],     // 4 bright yellow-orange
    [255,222,94],     // 5 warm golden tip
    [255,250,192],    // 6 luminous sequential glow tip
    [206,158,92],     // 7 paler fleshy base shade
    [238,200,140],    // 8 paler fleshy base light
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

  function drawTine(pts, w0, w1, litTip) {
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 12;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let c = g > 0.72 ? 5 : g > 0.35 ? 4 : 3;
            if (dx > r * 0.35 || dy > r * 0.5) c = Math.max(2, c - 1);
            if (litTip && g > 0.68) c = 6;
            px(layer, Math.round(x + dx), Math.round(y + dy), c);
          }
        }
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
    const sw = Math.sin(ph) * 1.4;
    const litIdx = Math.floor((t / N) * 7);
    grid.fill(0);

    // Stout pale-amber branching trunk base (no ground)
    layer.fill(0);
    for (let y = 46; y <= 59; y++) {
      const f = (59 - y) / 13;
      const hw = 5.5 + Math.sin(f * Math.PI * 0.8) * 3.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (y === 59 && Math.abs(dx) > 4) continue;
        px(layer, 34 + dx, y, dx > 2 || y > 57 ? 7 : dx < -1 ? 8 : 3);
      }
    }
    stampLayer();

    // Back row of branching coral arms
    layer.fill(0);
    drawTine([[29, 49], [20, 39], [14 + sw, 26]], 3.6, 2.0, litIdx === 0);
    drawTine([[20, 39], [18 + sw * 0.8, 30], [19 + sw, 19]], 2.8, 1.8, litIdx === 1);
    drawTine([[39, 49], [48, 39], [54 + sw, 26]], 3.6, 2.0, litIdx === 6);
    drawTine([[48, 39], [50 + sw * 0.8, 30], [49 + sw, 19]], 2.8, 1.8, litIdx === 5);
    stampLayer();

    // Middle tall coral boughs
    layer.fill(0);
    drawTine([[31, 47], [26, 33], [24 + sw * 0.9, 15]], 3.8, 2.0, litIdx === 2);
    drawTine([[26, 33], [30 + sw * 0.6, 24], [30 + sw, 12]], 2.6, 1.8, litIdx === 3);
    drawTine([[37, 47], [42, 33], [44 + sw * 0.9, 15]], 3.8, 2.0, litIdx === 4);
    drawTine([[42, 33], [38 + sw * 0.6, 24], [38 + sw, 12]], 2.6, 1.8, litIdx === 3);
    stampLayer();

    // Front short forked coral florets completing lush bouquet volume
    layer.fill(0);
    drawTine([[28, 49], [22, 43], [16 + sw * 0.5, 36]], 3.0, 1.9, litIdx === 1);
    drawTine([[34, 48], [34 + sw * 0.4, 34], [34 + sw * 0.7, 21]], 3.4, 2.0, litIdx === 3);
    drawTine([[34 + sw * 0.4, 34], [31 + sw * 0.6, 29], [28 + sw * 0.8, 26]], 2.3, 1.7, litIdx === 2);
    drawTine([[34 + sw * 0.4, 34], [37 + sw * 0.6, 29], [40 + sw * 0.8, 26]], 2.3, 1.7, litIdx === 4);
    drawTine([[40, 49], [46, 43], [52 + sw * 0.5, 36]], 3.0, 1.9, litIdx === 5);
    stampLayer();

    flush();
    return canvas;
  };
})();
return coral_fungus_16bit;
},
function(){
const lions_mane_fungus_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,26,42],       // 1 outline
    [164,174,198],    // 2 cool spine shadow
    [206,214,232],    // 3 soft white spine shade
    [238,242,250],    // 4 creamy white spine mid
    [255,255,255],    // 5 pure snowy white highlight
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

  function drawStrand(x0, y0, len, w0, sw, sheen) {
    for (let k = 0; k <= len; k++) {
      const f = k / len;
      const sx = x0 + sw * f * f;
      const sy = y0 + k;
      const hw = w0 * (1 - f * 0.85);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        let c = 4;
        if (dx > hw * 0.28 || f > 0.78) c = 3;
        if (dx > hw * 0.65) c = 2;
        if (dx < -hw * 0.2 || (sheen && f < 0.55)) c = 5;
        px(layer, Math.round(sx + dx), sy, c);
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
    const sheenX = 14 + ((t / N) * 40);
    grid.fill(0);

    // Soft round pom-pom snowy-white fungus body (rounded shoulder taper, not boxy!)
    layer.fill(0);
    for (let dy = -18; dy <= 16; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / 21.5, dy / 17.5);
        if (d > 1.0) continue;
        let c = 4;
        if (dy > 5 || dx > 12) c = 2;
        else if (dy > 0 || dx > 6) c = 3;
        else if (dy < -7 && dx < 6) c = 5;
        if (Math.abs((34 + dx) - sheenX) < 5 && dy < 4) c = 5;
        px(layer, 34 + dx, 28 + dy, c);
      }
    }
    stampLayer();

    // Cascading scalloped icicle-like white needles longest in center, tapering gracefully to sides!
    layer.fill(0);
    for (let i = 0; i < 11; i++) {
      const u = (i / 10) * 2 - 1; // -1 .. +1
      const x = 34 + u * 18.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 33 - Math.round(arch * 3);
      const len = Math.round(8 + arch * 18 + (i % 2) * 2);
      const sw = Math.sin(ph - i * 0.5) * 1.9;
      drawStrand(x, y0, len, 1.9, sw, Math.abs(x - sheenX) < 6);
    }
    stampLayer();

    layer.fill(0);
    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * 2 - 1;
      const x = 34 + u * 16.0;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 25 - Math.round(arch * 4);
      const len = Math.round(8 + arch * 13 + ((i + 1) % 2) * 2);
      const sw = Math.sin(ph - i * 0.5 + 0.6) * 1.5;
      drawStrand(x, y0, len, 1.9, sw, Math.abs(x - sheenX) < 6);
    }
    stampLayer();

    layer.fill(0);
    for (let i = 0; i < 7; i++) {
      const u = (i / 6) * 2 - 1;
      const x = 34 + u * 11.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 18 - Math.round(arch * 5);
      const len = Math.round(6 + arch * 8);
      const sw = Math.sin(ph - i * 0.5 + 1.1) * 1.0;
      drawStrand(x, y0, len, 1.8, sw, Math.abs(x - sheenX) < 6);
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return lions_mane_fungus_16bit;
},
function(){
const ammonite_fossil_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [30,22,26],       // 1 outline
    [82,70,62],       // 2 rock matrix dark grey-brown
    [122,106,92],     // 3 rock matrix mid
    [160,142,122],    // 4 rock highlight edge
    [102,78,56],      // 5 spiral groove deep shadow
    [154,126,90],     // 6 shell rib mid warm brown
    [202,174,132],    // 7 shell rib raised light buff
    [234,214,178],    // 8 shell pale ridge highlight
    [255,250,236],    // 9 crisp spiral white sheen wave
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
    const tilt = Math.sin(ph) * 0.06;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const waveR = (t / N) * 24; // pale white sheen expands center -> outer spiral rim
    grid.fill(0);

    const cx = 33, cy = 33;
    // Rounded grey-brown fossil stone slab with crisp ammonite spiral carved inside
    layer.fill(0);
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const ang = Math.atan2(ry, rx);
        // Subtle organic rounded-stone irregularity
        const rockR = 23.5 + 1.8 * Math.sin(ang * 3 + 0.6) + 1.1 * Math.cos(ang * 5 - 0.8);
        const dist = Math.hypot(rx, ry);
        if (dist > rockR) continue;
        let c = 3;
        if (dist > rockR - 3.0 && (rx > 4 || ry > 4)) c = 2;
        else if (rx < -4 && ry < -4 && dist > rockR - 5.0) c = 4;
        // Subtle rock speckle
        if (c === 3 && ((dx * 7 + dy * 13) & 15) === 0) c = 2;
        // Ammonite logarithmic spiral shell area (radius <= 18.8)
        if (dist <= 18.8) {
          // Spiral phase wrapping ~3.2 turns
          const logR = Math.log(Math.max(1.2, dist));
          const sp = ((logR * 1.48 - (ang + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1;
          const rib = Math.sin(ang * 20 + logR * 6);
          if (sp < 0.14 || sp > 0.90) {
            c = 5; // deep spiral coil suture crease
          } else if (rib > 0.25) {
            c = sp < 0.55 ? 8 : 7; // raised rib crest
          } else if (rib < -0.35) {
            c = 5; // groove between ribs
          } else {
            c = 6;
          }
          // Subtle directional shading on shell body
          if (rx > 6 && ry > 6 && c === 7) c = 6;
          if (Math.abs(dist - waveR) < 2.2 && sp >= 0.14 && sp <= 0.45) c = 9;
          if (dist < 2.6) c = 5; // crisp umbilical eye
        } else if (dist <= 20.1) {
          c = (rx < 0 && ry < 0) ? 2 : 4; // carved relief lip rim around shell
        }
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return ammonite_fossil_16bit;
},
function(){
const dino_footprint_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [34,18,24],       // 1 outline
    [82,36,28],       // 2 rock deep edge shadow
    [138,68,48],      // 3 dry reddish-brown rock mid
    [182,102,72],     // 4 sunlit rock top surface
    [212,138,100],    // 5 crisp upper-left bevel highlight
    [52,22,20],       // 6 deep footprint abyssal shade
    [98,42,32],       // 7 footprint sloped inner wall
    [238,200,148],    // 8 dry drifting sand grain
    [255,232,190],    // 9 sand grain highlight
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

  function inToe(pxX, pxY, x0, y0, x1, y1, r0, r1) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy;
    const t = Math.max(0, Math.min(1, ((pxX - x0) * vx + (pxY - y0) * vy) / len2));
    const cx = x0 + vx * t, cy = y0 + vy * t;
    const r = r0 + (r1 - r0) * t;
    return Math.hypot(pxX - cx, pxY - cy) <= r;
  }

  function inPrint(x, y) {
    // Bold iconic 3-toed theropod footprint!
    const heel = Math.hypot((x - 33) / 6.2, (y - 43) / 6.5) <= 1.0;
    const mid = inToe(x, y, 33, 39, 33, 14, 4.6, 0.8);
    const left = inToe(x, y, 30, 41, 17, 22, 4.1, 0.8);
    const right = inToe(x, y, 36, 41, 49, 22, 4.1, 0.8);
    return heel || mid || left || right;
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
    const shShift = Math.round(Math.sin(ph) * 1.4); // subtle shifting depth shadow
    grid.fill(0);

    // Dry angular reddish-brown sandstone slab
    layer.fill(0);
    for (let y = 8; y <= 57; y++) {
      for (let x = 7; x <= 59; x++) {
        const dx = x - 33, dy = y - 33;
        const ang = Math.atan2(dy, dx);
        const rad = 24.5 + 2.4 * Math.sin(ang * 4 + 0.3) + 1.5 * Math.cos(ang * 5 - 0.7);
        if (Math.hypot(dx, dy) > rad) continue;
        let c = 3;
        if (dx + dy > 16 || y > 51) c = 2;
        else if (dx + dy < -14) c = 5;
        else if (dx < 8 && dy < 10) c = 4;
        // Dry sediment crack & speckles
        if (((x * 5 + y * 9) & 15) === 0 && c === 4) c = 3;
        if (inPrint(x, y)) {
          // Deep recessed claw footprint with directional shadow shifting subtly!
          const litEdge = inPrint(x + 2 + shShift, y + 2);
          c = litEdge ? 6 : 7;
          if (!inPrint(x - 1, y - 1) && c === 6) c = 6;
          if (!inPrint(x + 1, y + 1)) c = 7;
        } else if (inPrint(x - 1, y - 1) || inPrint(x, y - 1)) {
          // Crisp lit bottom-right rock lip bordering the carved cavity!
          c = 5;
        }
        px(layer, x, y, c);
      }
    }
    stampLayer();

    // Small dry sand grain drifting along the footprint contour!
    const u = t / N;
    let gx, gy;
    if (u < 0.33) {
      const k = u / 0.33;
      gx = 19 + k * 14;
      gy = 24 + k * 16 - Math.sin(k * Math.PI) * 3;
    } else if (u < 0.66) {
      const k = (u - 0.33) / 0.33;
      gx = 33 + Math.sin(k * Math.PI) * 2.5;
      gy = 40 - k * 25;
    } else {
      const k = (u - 0.66) / 0.34;
      gx = 33 + k * 15;
      gy = 15 + k * 9 - Math.sin(k * Math.PI) * 2;
    }
    px(grid, Math.round(gx), Math.round(gy), 9);
    px(grid, Math.round(gx) + 1, Math.round(gy), 8);

    flush();
    return canvas;
  };
})();
return dino_footprint_16bit;
},
function(){
const fern_fossil_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,22,30],       // 1 outline
    [60,64,74],       // 2 dark grey shale shadow
    [94,100,112],     // 3 shale rock mid
    [134,142,156],    // 4 shale sunlit bevel
    [186,196,214],    // 5 passing pale light band on shale
    [232,240,252],    // 6 bright passing light highlight
    [26,26,34],       // 7 deep charcoal fern imprint
    [44,44,54],       // 8 charcoal frond edge soften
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

  function drawFernMask(mask) {
    // Graceful diagonal ancient pinnate fern frond impressed in charcoal black
    for (let k = 0; k <= 40; k++) {
      const f = k / 40;
      const sx = 17 + f * 31;
      const sy = 50 - f * 35 - Math.sin(f * Math.PI) * 3;
      const ix = Math.round(sx), iy = Math.round(sy);
      mask[iy * S + ix] = 2;
      if (f < 0.7) mask[iy * S + ix + 1] = 2;
      // Pairs of crisp ancient leaflets (pinnae) fanning off central stem!
      if (k >= 5 && k <= 37 && k % 4 === 0) {
        const len = (1 - Math.abs(f - 0.42) * 1.45) * 12.5;
        for (const side of [-1, 1]) {
          const ang = -0.82 + side * 0.96;
          for (let j = 1; j <= Math.ceil(len); j++) {
            const lf = j / len;
            const lx = sx + Math.cos(ang) * j;
            const ly = sy + Math.sin(ang) * j;
            const w = Math.sin(lf * Math.PI) * 1.6;
            for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
              const tx = Math.round(lx - Math.sin(ang) * s);
              const ty = Math.round(ly + Math.cos(ang) * s);
              if (tx >= 4 && tx < S - 4 && ty >= 4 && ty < S - 4) {
                mask[ty * S + tx] = Math.abs(s) < 0.7 ? 2 : 1;
              }
            }
          }
        }
      }
    }
  }

  const fernMask = new Uint8Array(S * S);
  drawFernMask(fernMask);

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
    const band = ((t / N) * 110) - 20; // diagonal pale light band sweeps smoothly across shale
    grid.fill(0);

    // Flat angular dark-grey shale slab with layered rock cleavage edge
    layer.fill(0);
    for (let y = 9; y <= 57; y++) {
      for (let x = 9; x <= 57; x++) {
        const dx = x - 33, dy = y - 33;
        const ang = Math.atan2(dy, dx);
        // Slightly rectangular chipped shale silhouette
        const edge = Math.max(Math.abs(dx) * 0.92, Math.abs(dy) * 0.92) + 2.2 * Math.sin(ang * 3 + 0.5) + 1.2 * Math.cos(ang * 5);
        if (edge > 22.8) continue;
        let c = 3;
        if (dx > 14 || dy > 16 || edge > 20.5 && (dx + dy > 4)) c = 2;
        else if (dx < -13 && dy < -10) c = 4;
        if (((x * 3 + y * 7) & 31) === 0 && c === 3) c = 2;
        // Diagonal pale light sweep making charcoal fern silhouette pop sharply!
        const diag = x + y * 0.75;
        const dB = Math.abs(diag - band);
        if (dB < 3.0) c = 6;
        else if (dB < 7.5 && c >= 3) c = 5;
        // Charcoal fern fossil imprint!
        const m = fernMask[y * S + x];
        if (m === 2) c = 7;
        else if (m === 1) c = dB < 7 ? 7 : 8;
        px(layer, x, y, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return fern_fossil_16bit;
},
function(){
const petrified_wood_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,18,24],       // 1 outline
    [76,58,52],       // 2 petrified stone bark dark
    [118,92,80],      // 3 stone bark mid
    [156,128,112],    // 4 stone bark light rim
    [126,38,34],      // 5 agate ring deep red-brown
    [186,74,44],      // 6 agate ring rust-red
    [228,136,52],     // 7 agate ring glowing amber
    [244,210,162],    // 8 agate ring warm cream
    [255,252,240],    // 9 crisp diagonal polished reflection!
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
    const sheenPos = ((t / N) * 84) - 24;
    grid.fill(0);

    // Lower angled rough petrified stone-bark log body
    layer.fill(0);
    for (let dy = 0; dy <= 24; dy++) {
      const cy = 28 + dy * 0.65;
      const cx = 30 + dy * 0.48;
      for (let a = -12; a <= 22; a++) {
        for (let b = -12; b <= 16; b++) {
          const rx = a * 0.9, ry = b * 1.15;
          const ang = Math.atan2(ry, rx);
          const barkBump = 1 + 0.08 * Math.sin(ang * 7);
          const d = Math.hypot(rx / (16.5 * barkBump), ry / (13.0 * barkBump));
          if (d > 1.0) continue;
          const sx = Math.round(cx + a * 0.72), sy = Math.round(cy + b * 0.68);
          let c = 3;
          if (dy > 14 || b > 4) c = 2;
          else if (a < -6 && b < 0) c = 4;
          if (Math.abs(a + b * 0.5) % 4 === 0 && dy > 2) c = 2; // vertical stone bark furrow
          px(layer, sx, sy, c);
        }
      }
    }
    stampLayer();

    // Diagonal polished agate-like growth ring cut face!
    layer.fill(0);
    const fcx = 28, fcy = 27;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        // Slightly tilted oblique ellipse
        const u = dx * 0.88 - dy * 0.48;
        const v = dx * 0.48 + dy * 0.88;
        const ang = Math.atan2(v, u);
        const rimBump = 1 + 0.07 * Math.sin(ang * 7 + 0.4);
        const d = Math.hypot(u / (17.5 * rimBump), v / (13.8 * rimBump));
        if (d > 1.0) continue;
        let c;
        if (d > 0.84) {
          c = (u < -3 && v < -2) ? 4 : (v > 4 ? 2 : 3); // stone-bark rim
        } else {
          // Polished gemstone growth rings in red-brown, amber, creamy white!
          const ring = (d * 6.5 + 0.22 * Math.sin(ang * 3)) % 1;
          if (d < 0.14) c = 5;
          else if (ring < 0.24) c = 5;
          else if (ring < 0.52) c = 6;
          else if (ring < 0.78) c = 7;
          else c = 8;
          // Crisp sliding white diagonal reflection across glassy agate face!
          const diag = dx + dy * 0.85;
          const dS = Math.abs(diag - sheenPos);
          if (dS < 2.2) c = 9;
          else if (dS < 4.5 && c >= 6) c = 8;
        }
        px(layer, fcx + dx, fcy + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return petrified_wood_16bit;
},
function(){
const desert_rose_stone_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [36,24,26],       // 1 outline
    [136,96,68],      // 2 deep warm sand shadow
    [184,142,102],    // 3 sand-beige mid
    [220,186,144],    // 4 pale sand crystal blade
    [244,224,188],    // 5 bright frosted sand edge
    [255,255,244],    // 6 crisp white sparkle glint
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

  function drawBlade(cx, cy, rx, ry, ang, glint) {
    layer.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Flat thin rounded crystalline gypsum petal plate
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.80) c = (dy < 2 && dx < 4) ? 5 : 4; // crisp frosted light rim!
        else if (dy > 2 || dx > 5) c = 2;
        else if (dy < -2 && d < 0.72) c = 4;
        if (glint && d > 0.72 && dy < 0) c = 6;
        // Subtle grainy sand speckle
        if (c === 3 && ((dx * 7 + dy * 11) & 15) === 0) c = 2;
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
    const tilt = Math.sin(ph) * 0.06;
    const gIdx = Math.floor((t / N) * 8);
    grid.fill(0);

    const cx = 33, cy = 34;
    // Outer natural layered rosette blades arranged like a stone rose!
    const blades = [
      { ox: 0,  oy: -10, rx: 14, ry: 9,  a: 0.05 },
      { ox: -12,oy: -6,  rx: 13, ry: 8,  a: -0.65 },
      { ox: 12, oy: -6,  rx: 13, ry: 8,  a: 0.65 },
      { ox: -15,oy: 4,   rx: 12, ry: 7.5,a: -0.25 },
      { ox: 15, oy: 4,   rx: 12, ry: 7.5,a: 0.25 },
      { ox: -6, oy: 12,  rx: 12, ry: 7.5,a: 0.45 },
      { ox: 7,  oy: 12,  rx: 12, ry: 7.5,a: -0.45 },
      { ox: 0,  oy: 1,   rx: 10.5,ry: 6.5,a: -0.15 },
      { ox: -5, oy: -2,  rx: 7.5, ry: 4.5,a: 0.8 },
      { ox: 4,  oy: 2,   rx: 7.5, ry: 4.5,a: -0.7 },
    ];
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const rx = cx + b.ox * ca - b.oy * sa;
      const ry = cy + b.ox * sa + b.oy * ca;
      drawBlade(rx, ry, b.rx, b.ry, b.a + tilt, (i % 8) === gIdx);
    }

    flush();
    return canvas;
  };
})();
return desert_rose_stone_16bit;
}
]);
