window.pixelBatch("3881-16bit",[
function(){
const bismuth_crystal_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,16,36],       // 1 outline
    [48,54,158],      // 2 iridescent indigo-blue
    [42,168,204],     // 3 metallic cyan-teal
    [78,224,156],     // 4 bright mint-emerald
    [248,206,68],     // 5 gleaming gold
    [238,88,172],     // 6 vibrant rose-magenta
    [130,78,224],     // 7 rich violet
    [28,22,56],       // 8 deep stepped wall shadow
    [255,255,244],    // 9 crisp corner glint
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

  function drawIsoFrame(cx, cy, r, h, cTop, cLeft, cRight, hollow) {
    layer.fill(0);
    // Isometric diamond terrace with crisp 3D stepped side walls!
    for (let y = -r - 1; y <= r + h + 1; y++) {
      for (let x = -r - 1; x <= r + 1; x++) {
        const isoX = Math.abs(x) / r;
        const isoTopY = Math.abs(y) / (r * 0.56);
        if (isoX + isoTopY <= 1.0) {
          if (hollow && isoX + isoTopY < 0.62) continue;
          let c = cTop;
          if (isoX + isoTopY > 0.88 && y < 0) c = 9;
          px(layer, Math.round(cx + x), Math.round(cy + y), c);
        }
      }
    }
    // Lower extruded metallic vertical walls
    for (let x = -r; x <= r; x++) {
      const edgeY = Math.round((1 - Math.abs(x) / r) * (r * 0.56));
      for (let k = 1; k <= h; k++) {
        px(layer, Math.round(cx + x), Math.round(cy + edgeY + k), x < 0 ? cLeft : cRight);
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
    const shift = Math.floor((t / N) * 6);
    const glintIdx = Math.floor((t / N) * 4);
    const col = (o) => 2 + ((shift + o) % 6);
    grid.fill(0);

    // 3D stacked isometric metallic hopper-crystal pyramid spiraling inward!
    drawIsoFrame(33, 39, 22, 11, col(0), 2, 8, false);
    drawIsoFrame(45, 29, 13, 8,  col(2), 7, 8, true);
    drawIsoFrame(21, 31, 12, 8,  col(4), 3, 2, true);
    drawIsoFrame(33, 27, 17, 7,  col(1), col(3), 8, true);
    drawIsoFrame(33, 24, 11, 5,  col(3), col(5), 2, true);
    drawIsoFrame(33, 22, 6,  3,  col(5), 6, 8, false);

    // Deep dark recessed center pit glint
    px(grid, 33, 22, 8);
    px(grid, 34, 22, 8);

    // Sharp sparkling cross stars jumping across isometric metal corners
    const corners = [[33, 12], [50, 27], [15, 29], [33, 51]];
    const [gx, gy] = corners[glintIdx];
    px(grid, gx, gy, 9);
    px(grid, gx - 1, gy, 9);
    px(grid, gx + 1, gy, 9);
    px(grid, gx, gy - 1, 9);
    px(grid, gx, gy + 1, 9);

    flush();
    return canvas;
  };
})();
return bismuth_crystal_16bit;
},
function(){
const opal_gem_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [28,24,42],       // 1 outline
    [164,174,198],    // 2 milky cabochon cool shadow
    [206,214,232],    // 3 opal milky lilac-gray mid
    [238,240,248],    // 4 opal pearly white
    [255,255,255],    // 5 crisp glossy dome specular highlight
    [54,218,144],     // 6 play-of-color vivid green
    [62,172,248],     // 7 play-of-color vivid blue
    [252,138,62],     // 8 play-of-color fiery orange
    [255,212,92],     // 9 play-of-color golden flash
    [168,124,242],    // 10 subtle violet iris spark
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

  // Fixed organic internal opalescent color patches that twinkle & shift hue!
  const flecks = [
    [-8, -5, 4.5, 3.0, 0],
    [6, -7,  4.0, 3.2, 1],
    [-3, 4,  5.5, 3.5, 2],
    [9, 3,   4.2, 3.5, 3],
    [-11, 6, 3.5, 2.8, 4],
    [1, 11,  4.8, 2.6, 1],
    [1, -2,  3.8, 3.0, 2],
    [-1, -12,3.6, 2.5, 3],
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
    const hueShift = Math.floor((t / N) * 5);
    grid.fill(0);

    const cx = 32, cy = 32;
    const rx = 20.5, ry = 24.5; // classic plump oval cabochon gem (no stand!)
    layer.fill(0);
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        // Soft pearly dome shading
        let c = 4;
        if (d > 0.78 && (dx > 2 || dy > 4)) c = 2;
        else if (d > 0.62 && (dx > 4 || dy > 6)) c = 3;
        else if (dx > 8 && dy > 2) c = 3;
        // Shimmering internal opalescent fire flecks!
        if (d < 0.85) {
          for (const [fx, fy, frx, fry, fOff] of flecks) {
            const fd = Math.hypot((dx - fx) / frx, (dy - fy) / fry);
            if (fd < 1.0) {
              const twinkle = Math.sin(ph + fOff * 1.3);
              if (twinkle > -0.25) {
                c = 6 + ((fOff + hueShift) % 5);
                if (twinkle > 0.7 && fd < 0.5) c = 5;
              }
              break;
            }
          }
        }
        // Subtle cool bottom rim reflection
        if (d > 0.84 && d < 0.94 && dy > 10 && dx > 0) c = 7;
        // Crisp glossy cabochon oval highlight pill (upper-left)
        const hl = Math.hypot((dx + 8) / 4.2, (dy + 10) / 7.5);
        if (hl < 1.0 && (dx + dy) < -10) c = 5;
        if (dx === -10 && dy === -2) c = 5;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return opal_gem_16bit;
},
function(){
const lapis_lazuli_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [14,16,38],       // 1 outline
    [18,32,106],      // 2 deep ultramarine shadow
    [28,56,168],      // 3 rich lapis royal blue mid
    [52,96,218],      // 4 sunlit lapis facet blue
    [94,146,246],     // 5 crisp edge highlight blue
    [214,158,34],     // 6 pyrite gold speck dim
    [252,224,96],     // 7 pyrite gold speck bright
    [255,255,212],    // 8 sparkling golden star glint
    [176,184,214],    // 9 subtle pale calcite mineral vein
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

  // Starry pyrite gold flecks embedded in rough lapis rock
  const stars = [
    [-11, -7, 0], [-4, -12, 1], [6, -9, 2], [12, -2, 3],
    [-13, 3, 4], [-3, -2, 5], [4, 1, 6], [10, 8, 7],
    [-7, 10, 2], [1, 12, 4], [-1, 5, 0], [8, -5, 5],
    [-9, 1, 3], [6, 7, 1],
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
    const tilt = Math.sin(ph) * 0.055;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const twinkleGroup = Math.floor((t / N) * 8);
    grid.fill(0);

    const cx = 32, cy = 32;
    // Angular chipped rough lapis lazuli specimen with crisp planar rock facets!
    layer.fill(0);
    for (let dy = -25; dy <= 25; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const ang = Math.atan2(ry, rx);
        // Faceted chunky polygonal rough stone boundary
        const r = 21.5 + 2.8 * Math.cos(ang * 5 + 0.5) + 1.6 * Math.sin(ang * 3 - 0.8);
        if (Math.hypot(rx, ry) > r) continue;
        // Distinct cleaved rock planes for rich 16bit mineral depth
        let c = 3;
        if (ry > 7 || (rx > 9 && ry > -2)) c = 2;
        else if (rx < -4 && ry < -1) c = 4;
        if (ry < -10 && rx < 4 && rx > -12) c = 5;
        // Internal sharp facet ridge shadow lines
        if (Math.abs(rx * 0.6 + ry * 0.8 - 4.5) < 0.8) c = 2;
        if (Math.abs(rx - ry * 0.9 + 5.5) < 0.8 && ry < 5) c = 5;
        // Subtle natural pale white calcite streak
        if (Math.abs(rx * 0.45 - ry - 6.5) < 0.9 && rx > -10 && rx < 11) c = 9;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();

    // Starry golden pyrite grains glittering alternately!
    for (const [sx, sy, grp] of stars) {
      const x = Math.round(cx + sx * ca - sy * sa);
      const y = Math.round(cy + sx * sa + sy * ca);
      const lit = (grp === twinkleGroup) || ((grp + 4) % 8 === twinkleGroup);
      px(grid, x, y, lit ? 8 : 6);
      if (lit) {
        px(grid, x + 1, y, 7);
        px(grid, x, y - 1, 7);
      } else if (grp % 2 === 0) {
        px(grid, x + 1, y, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return lapis_lazuli_16bit;
},
function(){
const turquoise_stone_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,20,30],       // 1 outline
    [20,104,132],     // 2 deep turquoise shadow
    [32,162,192],     // 3 vivid turquoise mid
    [76,214,230],     // 4 sunlit bright sky-turquoise
    [156,242,248],    // 5 peak bright flash turquoise
    [255,255,255],    // 6 crisp diagonal white gloss sheen
    [42,28,24],       // 7 dark black-brown matrix vein core
    [82,54,42],       // 8 matrix vein warm brown edge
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

  // Deterministic dark brown-black webbing cracks across turquoise
  const veinMask = new Uint8Array(S * S);
  function drawCrack(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 20;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const x = Math.round(x0 + (x1 - x0) * f);
        const y = Math.round(y0 + (y1 - y0) * f);
        veinMask[y * S + x] = 2;
        if (k % 3 === 0) veinMask[y * S + x + 1] = Math.max(veinMask[y * S + x + 1], 1);
      }
    }
  }
  drawCrack([[16, 23], [26, 29], [36, 25], [47, 31]]);
  drawCrack([[26, 29], [23, 41], [31, 49]]);
  drawCrack([[36, 25], [32, 16], [39, 11]]);
  drawCrack([[36, 25], [41, 38], [33, 44]]);
  drawCrack([[18, 36], [23, 41]]);
  drawCrack([[41, 38], [49, 41]]);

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
    const sheenPos = ((t / N) * 84) - 20;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.35 ? 1 : 0; // brief vivid flash!
    grid.fill(0);

    const cx = 32, cy = 32;
    layer.fill(0);
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 22.0 + 1.8 * Math.cos(ang * 3 + 0.5);
        const ry = 19.5 + 1.5 * Math.sin(ang * 4 - 0.3);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.78 && (dx > 2 || dy > 3)) c = 2;
        else if (dx < -4 && dy < -3) c = 4;
        if (boost && c >= 3 && c < 5) c++;
        // Crisp dark matrix webbing
        const vm = veinMask[(cy + dy) * S + (cx + dx)];
        if (vm === 2) c = 7;
        else if (vm === 1) c = 8;
        // Diagonal smooth white gloss sliding silently across surface
        const diag = (cx + dx) + (cy + dy) * 0.85;
        const dS = Math.abs(diag - sheenPos);
        if (vm < 2 && dS < 2.2) c = 6;
        else if (vm < 2 && dS < 4.5 && c !== 2) c = 5;
        // Subtle permanent top-left highlight glint
        if (dx > -13 && dx < -8 && dy > -12 && dy < -7 && vm === 0) c = 6;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return turquoise_stone_16bit;
},
function(){
const fluorite_octahedron_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,16,38],       // 1 outline
    [58,28,118],      // 2 deep royal purple shadow
    [108,52,188],     // 3 translucent purple mid
    [172,118,242],    // 4 glowing violet highlight
    [18,108,114],     // 5 deep teal-green shadow
    [34,174,166],     // 6 vivid blue-green mid
    [98,232,208],     // 7 bright glowing aqua-green band
    [232,255,252],    // 8 luminous ridge / sheen flash
    [255,255,255],    // 9 sharp apex glint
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
    const tilt = Math.sin(ph) * 0.09; // gentle rocking diamond tilt!
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glow = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    const sheenY = 12 + ((t / N) * 44);
    grid.fill(0);

    const cx = 33, cy = 33;
    const rx = 21.5, ry = 25.0;
    const ridgeX = -2.5; // slight 3/4 view angle showing 4 crisp triangular faces!
    const ridgeY = 1.5;

    layer.fill(0);
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Perfect regular octahedron silhouette
        const d = Math.abs(u) / rx + Math.abs(v) / ry;
        if (d > 1.0) continue;
        // Determine which of the 4 visible triangular faces this pixel sits on!
        const left = u < ridgeX + (v / ry) * 0.8;
        const top = v < ridgeY + Math.abs(u) * 0.06;
        // Crisp layered translucent banding alternating deep violet & vivid blue-green!
        const bandV = (v + ry) / (ry * 2); // 0 top apex -> 1 bottom apex
        const isGreen = (bandV > 0.28 && bandV < 0.62) || (bandV > 0.82);
        let c;
        if (isGreen) {
          c = (top && left) ? 7 : (!top && !left) ? 5 : 6;
          if (glow && top && c < 7) c = 7;
        } else {
          c = (top && left) ? 4 : (!top && !left) ? 2 : 3;
          if (glow && top && c < 4) c = 4;
        }
        // Subtle crisp dark translucent facet edge lines along central ridges!
        const dVert = Math.abs(u - (ridgeX + (v / ry) * 0.8));
        const dHori = Math.abs(v - (ridgeY + Math.abs(u) * 0.06));
        if (dVert < 0.7 || dHori < 0.7) {
          c = Math.abs(cy + dy - sheenY) < 4.5 ? 9 : 8;
        }
        // Inner translucent highlight wave
        if (Math.abs((cy + dy) - sheenY) < 2.2 && top) c = 8;
        if (d < 0.14 && top && left) c = 9;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    // Crisp floating sparkle glint at top apex on peak glow
    if (glow) {
      px(grid, cx, 7, 9);
    }

    flush();
    return canvas;
  };
})();
return fluorite_octahedron_16bit;
},
function(){
const pyrite_cube_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,20,24],       // 1 outline
    [118,78,24],      // 2 bronze-gold deep shadow face
    [176,128,42],     // 3 pyrite gold mid-dark face
    [224,178,66],     // 4 bright metallic gold face
    [248,220,114],    // 5 luminous specular gold stripe
    [255,250,204],    // 6 razor-sharp pale reflection
    [255,255,255],    // 7 pure white glint spark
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

  // Draw crisp isometric metallic cube with striated gold faces & sliding glint
  function drawCube(cx, cy, r, sheenPos, rotAngle) {
    layer.fill(0);
    // 3 visible faces of a crisp rotated metallic cube
    const ca = Math.cos(rotAngle), sa = Math.sin(rotAngle);
    const verts = [
      [0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5], [0, 0]
    ].map(([vx, vy]) => [cx + (vx * ca - vy * sa) * r, cy + (vx * sa + vy * ca) * r]);

    function inTri(pxX, pxY, a, b, c) {
      const d1 = (pxX - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (pxY - b[1]);
      const d2 = (pxX - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (pxY - c[1]);
      const d3 = (pxX - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (pxY - a[1]);
      return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
    }

    function fillQuad(p0, p1, p2, p3, baseC, dir) {
      const x0 = Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0]));
      const x1 = Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0]));
      const y0 = Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1]));
      const y1 = Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1]));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inTri(x, y, p0, p1, p2) && !inTri(x, y, p0, p2, p3)) continue;
          let c = baseC;
          // Subtle characteristic pyrite metallic striations!
          const stri = Math.round(dir === 0 ? (x + y * 0.5) : dir === 1 ? y : x);
          if (stri % 5 === 0) c = Math.max(2, baseC - 1);
          // Razor-sharp sweeping white reflection across face planes!
          const diag = (x * 0.9 + y * 0.6);
          const dS = Math.abs(diag - sheenPos);
          if (dS < 1.8) c = 7;
          else if (dS < 4.2 && baseC >= 3) c = 6;
          else if (dS < 6.5 && baseC >= 3) c = 5;
          px(layer, x, y, c);
        }
      }
      // Crisp bright bevel edge highlight line
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        px(layer, Math.round(p0[0] + (p1[0] - p0[0]) * f), Math.round(p0[1] + (p1[1] - p0[1]) * f), baseC >= 4 ? 6 : 4);
      }
    }

    // Center hub is verts[6]
    fillQuad(verts[6], verts[5], verts[0], verts[1], 4, 0); // top bright face
    fillQuad(verts[6], verts[4], verts[5], verts[3], 3, 1); // Wait fix order: 6-3-4-5!
    // Redraw cleanly with exact vertex indices:
    layer.fill(0);
    fillQuad(verts[0], verts[1], verts[6], verts[5], 4, 0); // top bright gold face
    fillQuad(verts[5], verts[6], verts[3], verts[4], 3, 1); // left mid-gold face
    fillQuad(verts[6], verts[1], verts[2], verts[3], 2, 2); // right deep bronze shadow face

    // Sharp metallic bevel seams radiating from center corner!
    for (const vi of [1, 3, 5]) {
      const a = verts[6], b = verts[vi];
      for (let k = 0; k <= 20; k++) {
        const f = k / 20;
        px(layer, Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), vi === 5 ? 6 : vi === 1 ? 5 : 1);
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
    const sheenPos = ((t / N) * 86) - 6;
    const glint = (t % 24) < 5;
    grid.fill(0);

    // Smaller tilted penetrating golden pyrite cube (background-right)
    drawCube(42, 26, 13.5, sheenPos - 8, 0.42);

    // Main hero golden pyrite cube (foreground-left)
    drawCube(27, 36, 17.5, sheenPos, -0.06);

    // Sharp metallic glint cross star on corner peak
    if (glint) {
      const gx = 26, gy = 19;
      px(grid, gx, gy, 7);
      px(grid, gx - 1, gy, 6);
      px(grid, gx + 1, gy, 6);
      px(grid, gx, gy - 1, 6);
      px(grid, gx, gy + 1, 6);
    }

    flush();
    return canvas;
  };
})();
return pyrite_cube_16bit;
},
function(){
const malachite_ore_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [14,24,22],       // 1 outline
    [10,56,36],       // 2 deepest dark malachite band
    [18,98,58],       // 3 deep forest malachite
    [34,152,82],      // 4 rich emerald mid band
    [76,204,116],     // 5 vivid pale malachite swirl
    [146,238,166],    // 6 bright highlight emerald
    [244,255,248],    // 7 glossy polished white sheen wave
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
    const sheenPos = ((t / N) * 86) - 18;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.4 ? 1 : 0;
    grid.fill(0);

    const cx = 33, cy = 33;
    // Polished chunky kidney-shaped malachite slab (no stand!)
    layer.fill(0);
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 23.0 + 1.8 * Math.sin(ang * 3 + 0.2);
        const ry = 20.5 + 1.6 * Math.cos(ang * 4 - 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;

        // Dual hypnotic botryoidal bullseye concentric green swirls!
        const e1 = Math.hypot(dx + 7, dy + 4);
        const e2 = Math.hypot(dx - 9, dy - 6);
        const wave = Math.min(e1 * 0.9, e2 * 1.05);
        const band = ((wave / 4.2) % 1 + 1) % 1;
        let c;
        if (band < 0.22) c = 2;
        else if (band < 0.48) c = 3;
        else if (band < 0.78) c = 4;
        else c = 5;

        // 3D beveled stone edge lighting
        if (d > 0.85 && (dx > 0 || dy > 2)) c = Math.max(2, c - 1);
        else if (d < 0.85 && dx < -3 && dy < -2 && boost && c >= 4) c = Math.min(6, c + 1);
        // Glossy white diagonal sheen gliding over polished emerald bands
        const diag = (cx + dx) + (cy + dy) * 0.65;
        const dS = Math.abs(diag - sheenPos);
        if (dS < 2.3) c = 7;
        else if (dS < 4.8 && c >= 3) c = 6;
        // Subtle permanent curved rim gloss
        if (d > 0.72 && d < 0.86 && dx < -6 && dy < -4) c = 6;
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return malachite_ore_16bit;
},
function(){
const tourmaline_prism_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [24,16,32],       // 1 outline
    [16,74,46],       // 2 green rind deep shadow
    [28,128,68],      // 3 green rind vivid mid
    [76,192,102],     // 4 green rind sunlit highlight
    [186,238,202],    // 5 thin pale translucent zone ring!
    [182,36,84],      // 6 pink core deep shadow
    [238,76,126],     // 7 watermelon-pink translucent mid
    [255,148,178],    // 8 glowing rose-pink core light
    [255,222,232],    // 9 luminous inner pulse peak
    [255,255,255],    // 10 crisp crystal edge glint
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

  function hexDist(x, y, rx, ry) {
    const ax = Math.abs(x) / rx, ay = Math.abs(y) / ry;
    return Math.max(ax, ax * 0.5 + ay * 0.866);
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
    const sheenIdx = Math.floor((t / N) * 4);
    grid.fill(0);

    // Lower vertical hexagonal crystal prism barrel (showing green outer facets + pink glow tint!)
    layer.fill(0);
    for (let y = 27; y <= 55; y++) {
      const f = (y - 27) / 28;
      for (let dx = -19; dx <= 19; dx++) {
        let c = 3;
        if (dx < -9) c = sheenIdx === 0 ? 5 : 4;
        else if (dx > 8) c = 2;
        else if (dx < 0) c = 3;
        else c = 2;
        // Subtle pink glow shining faintly through crystal prism facets near bottom
        if (Math.abs(dx) < 8 && f > 0.35 && f < 0.78 && pulse > 0.3) c = 6;
        // Vertical facet edge lines
        if (dx === -9 || dx === 8) c = sheenIdx === 1 ? 10 : 4;
        if (y > 53 && Math.abs(dx) > 12) continue;
        px(layer, 33 + dx, y, c);
      }
    }
    stampLayer();

    // Crisp front-angled hexagonal watermelon cross-section top slice!
    layer.fill(0);
    const fcx = 33, fcy = 24;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const d = hexDist(dx, dy, 19.5, 13.5);
        if (d > 1.0) continue;
        let c;
        if (d > 0.78) {
          // Vivid emerald green rind!
          c = (dx < -3 && dy < 0) ? 4 : (dx > 5 || dy > 4) ? 2 : 3;
          if (sheenIdx === 2 && dx < -4 && dy < -3) c = 10;
        } else if (d > 0.67) {
          // Iconic thin pale whitish transition zone between green rind and pink heart!
          c = 5;
        } else {
          // Juicy translucent watermelon-pink heart pulsing gently!
          if (d < 0.25 && pulse > 0.15) c = 9;
          else if (d < 0.45) c = pulse > -0.1 ? 8 : 7;
          else if (dx > 5 || dy > 4) c = 6;
          else c = 7;
          if (sheenIdx === 3 && Math.abs(dx + dy) < 3) c = 10;
        }
        px(layer, fcx + dx, fcy + dy, c);
      }
    }
    stampLayer();

    flush();
    return canvas;
  };
})();
return tourmaline_prism_16bit;
},
function(){
const philosophers_stone_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [32,12,24],       // 1 outline
    [94,10,28],       // 2 deep wine-maroon shadow facet
    [156,18,38],      // 3 rich crimson mid facet
    [216,38,52],      // 4 vivid ruby scarlet
    [255,98,68],      // 5 glowing red-orange rim
    [248,186,48],     // 6 pulsing golden arcane heart
    [255,244,158],    // 7 incandescent gold peak
    [255,255,255],    // 8 crisp sharp diamond glint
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
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph * 0.5) * 1.0);
    const glint = (t % 24) < 6;
    grid.fill(0);

    const cx = 33, cy = 33 + bob;
    // Dramatic multi-faceted royal crimson cut gem with crisp light/dark star-cut triangles!
    layer.fill(0);
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const rx = Math.abs(dx) / 20.5;
        const ry = Math.abs(dy) / 22.5;
        // Elegant pointed oval-octagonal cut silhouette
        if (rx + ry * 0.65 > 1.06 || ry + rx * 0.68 > 1.08) continue;
        const dTable = Math.max(Math.abs(dx) / 9.5, Math.abs(dy) / 11.5);
        const tableEdge = Math.abs(dx) / 9.5 + Math.abs(dy) / 11.5;
        const ang = Math.atan2(dy, dx);
        const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
        let c;
        if (tableEdge < 1.32 && dTable < 1.0) {
          // Glowing arcane table heart!
          const dist = Math.hypot(dx / 8.0, dy / 9.5);
          if (dist < 0.36 + pulse * 0.22) c = pulse > 0.5 ? 7 : 6;
          else if (dist < 0.68 + pulse * 0.16) c = pulse > 0.35 ? 6 : 5;
          else c = 4;
          if (dx < -3 && dy < -3) c = Math.min(8, c + 1);
        } else {
          // Crisp alternating dark/light cut crown pavilion facets!
          if (sector === 1 || sector === 2) c = 5;       // bright top-left crown
          else if (sector === 0 || sector === 3) c = 4;  // upper sides
          else if (sector === 4 || sector === 7) c = 3;  // lower mid
          else c = 2;                                     // deep dark base shadow
          if (sector % 2 === 1 && dy > 2) c = Math.max(2, c - 1);
          // Razor-sharp inner facet bevel highlights!
          if (Math.abs(tableEdge - 1.34) < 0.08 && dy < 0 && dx < 0) c = 8;
        }
        px(layer, cx + dx, cy + dy, c);
      }
    }
    stampLayer();

    // Sharp sparkling cross glint on top-left cut edge!
    if (glint) {
      const gx = 24, gy = 19 + bob;
      px(grid, gx, gy, 8);
      px(grid, gx - 1, gy, 7);
      px(grid, gx + 1, gy, 7);
      px(grid, gx, gy - 1, 7);
      px(grid, gx, gy + 1, 7);
    }

    // Two tiny red-gold floating arcane motes rising and vanishing!
    for (const m of [{ x0: 14, phOff: 0.0 }, { x0: 52, phOff: 0.5 }]) {
      const f = ((t / N) + m.phOff) % 1;
      const mx = Math.round(m.x0 + Math.sin(f * Math.PI * 3) * 2.5);
      const my = Math.round(45 - f * 28);
      if (f < 0.85 && my >= 8 && my <= 52) {
        px(grid, mx, my, f < 0.45 ? 7 : f < 0.7 ? 5 : 3);
        if (f > 0.15 && f < 0.55) px(grid, mx + 1, my, 5);
      }
    }

    flush();
    return canvas;
  };
})();
return philosophers_stone_16bit;
},
function(){
const mercury_droplet_16bit = (() => {
  const S = 66, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0,0,0],
    [22,22,36],       // 1 outline
    [68,74,98],       // 2 dark mirror horizon reflection
    [118,128,154],    // 3 cool silver-slate mid shadow
    [172,182,206],    // 4 brushed liquid chrome silver
    [220,228,244],    // 5 crisp bright mirror silver
    [255,255,255],    // 6 pure gleaming mercury specular highlight
    [42,46,66],       // 7 deep chrome band underside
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

  function drawDrop(cx, cy, rx, ry, wobbleX, sheenShift) {
    layer.fill(0);
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      // Slight horizontal liquid wobble leaning top half laterally!
      const nxWobble = wobbleX * (-dy / Math.max(1, ry));
      const rowY = dy / ry;
      // Mercury heavy bead silhouette: plump flat-ish rounded bottom, silky convex dome top
      const xStretch = rowY > 0.25 ? 1.0 + (rowY - 0.25) * 0.16 : 1.0;
      for (let dx = -Math.ceil(rx * 1.25); dx <= Math.ceil(rx * 1.25); dx++) {
        const u = (dx - nxWobble) / (rx * xStretch);
        const v = dy / ry;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        // High-contrast liquid chrome mirror horizon reflection!
        let c = 4;
        if (v > 0.48) c = 7;
        else if (v > 0.18 + Math.sin(u * 2.5) * 0.08) c = 2;
        else if (v > -0.05) c = 3;
        else if (v < -0.15) c = 5;
        // Sharp curved bright lower-rim bounce reflection characteristic of liquid metal!
        if (d > 0.72 && d < 0.88 && v > 0.25) c = 5;
        // Sliding mirror specular highlight pill on upper-left dome!
        const hx = u + 0.34 - sheenShift * 0.18;
        const hy = v + 0.38;
        if (Math.hypot(hx / 0.24, hy / 0.18) < 1.0) c = 6;
        else if (Math.hypot((u + 0.28) / 0.42, (v + 0.34) / 0.28) < 1.0) c = 5;
        // Secondary crisp pinpoint glint
        if (Math.hypot(u - 0.45, v + 0.2) < 0.11) c = 6;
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
    const wob = Math.sin(ph) * 2.4;
    const squash = Math.cos(ph) * 0.9;
    grid.fill(0);

    // Big glossy silver mercury puddle bead wobbling gently! (no floor/container!)
    drawDrop(27 + wob * 0.3, 35, 19.5 + squash * 0.6, 15.0 - squash * 0.4, wob, Math.sin(ph));

    // Tiny gleaming companion silver mercury droplet beside it
    drawDrop(52, 43, 6.2, 5.2, wob * 0.25, -Math.sin(ph));

    flush();
    return canvas;
  };
})();
return mercury_droplet_16bit;
}
]);
