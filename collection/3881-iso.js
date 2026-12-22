window.pixelBatch("3881-iso",[
function(){
const bismuth_crystal_iso = (() => {
  // ビスマス結晶 (iso) 12fps・48コマ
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
    hex("#161024"), // 1 outline
    hex("#30369e"), // 2 iridescent indigo-blue
    hex("#2aa8cc"), // 3 metallic cyan-teal
    hex("#4ee09c"), // 4 bright mint-emerald
    hex("#f8ce44"), // 5 gleaming gold
    hex("#ee58ac"), // 6 vibrant rose-magenta
    hex("#824ee0"), // 7 rich violet
    hex("#1c1638"), // 8 deep stepped wall shadow
    hex("#fffff4"), // 9 crisp corner glint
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

  // Exact 2:1 isometric rectangular hopper terrace (top rim + left wall + right wall)
  function drawHopper(cx, cy, rx, h, cTop, cLeft, cRight, hollow) {
    const ry = rx * 0.5;
    layer.fill(0);
    // Extruded left & right vertical metallic walls below front chevron edges
    for (let x = -rx; x <= rx; x++) {
      const edgeY = Math.round((1 - Math.abs(x) / rx) * ry);
      for (let k = 1; k <= h; k++) {
        px(layer, cx + x, cy + edgeY + k, x < 0 ? cLeft : cRight);
      }
    }
    // Crisp 2:1 diamond terrace top face (solid or hollow stepped pit)
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
      for (let x = -rx; x <= rx; x++) {
        const d = Math.abs(x) / rx + Math.abs(y) / ry;
        if (d > 1.0) continue;
        if (hollow && d < 0.62) continue;
        let c = cTop;
        if (d > 0.88 && y < 0) c = 9;
        else if (d < 0.70 && hollow && y > 0) c = 8;
        px(layer, cx + x, cy + y, c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = Math.floor((t / N) * 6);
    const glintIdx = Math.floor((t / N) * 4);
    const col = o => 2 + ((shift + o) % 6);
    grid.fill(0);

    // Interlocking exact 2:1 isometric hopper crystal pyramid!
    drawHopper(40, 48, 28, 15, col(0), 2, 8, false);
    drawHopper(54, 36, 16, 11, col(2), 7, 8, true);
    drawHopper(26, 39, 15, 11, col(4), 3, 2, true);
    drawHopper(40, 33, 22, 10, col(1), col(3), 8, true);
    drawHopper(40, 29, 14, 7,  col(3), col(5), 2, true);
    drawHopper(40, 26, 7,  4,  col(5), 6, 8, false);

    px(grid, 40, 26, 8);
    px(grid, 41, 26, 8);

    const corners = [[40, 15], [61, 34], [19, 36], [40, 62]];
    const [gx, gy] = corners[glintIdx];
    px(grid, gx, gy, 9);
    px(grid, gx - 1, gy, 9);
    px(grid, gx + 1, gy, 9);
    px(grid, gx, gy - 1, 9);
    px(grid, gx, gy + 1, 9);

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bismuth_crystal_iso;
},
function(){
const opal_gem_iso = (() => {
  // オパール (iso) 12fps・48コマ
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
    hex("#1c182a"), // 1 outline
    hex("#a4aec6"), // 2 milky cabochon cool shadow
    hex("#ced6e8"), // 3 opal milky lilac-gray mid
    hex("#eef0f8"), // 4 opal pearly white
    hex("#ffffff"), // 5 crisp glossy dome specular highlight
    hex("#36da90"), // 6 play-of-color vivid green
    hex("#3eacf8"), // 7 play-of-color vivid blue
    hex("#fc8a3e"), // 8 play-of-color fiery orange
    hex("#ffd45c"), // 9 play-of-color golden flash
    hex("#a87cf2"), // 10 subtle violet iris spark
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

  const flecks = [
    [-11, -5, 5.5, 3.0, 0],
    [8, -6,   5.0, 2.8, 1],
    [-4, 4,   6.5, 3.2, 2],
    [12, 3,   5.0, 3.0, 3],
    [-14, 5,  4.2, 2.4, 4],
    [2, 9,    5.5, 2.4, 1],
    [1, -2,   4.6, 2.6, 2],
    [-2, -9,  4.4, 2.2, 3],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hueShift = Math.floor((t / N) * 5);
    const cx = 40, cy = 44, rx = 28.0, ry = 17.5;
    grid.fill(0);

    // 2:1 isometric oval cabochon gem resting flat with thick translucent base girdle!
    layer.fill(0);
    // Flat-ish lower bevel girdle extruded below dome equator
    for (let h = 11; h >= 1; h--) {
      const sc = 1.0 - Math.max(0, h - 5) * 0.025;
      const gx = rx * sc, gy = ry * sc;
      for (let dy = -Math.ceil(gy); dy <= Math.ceil(gy); dy++) {
        for (let dx = -Math.ceil(gx); dx <= Math.ceil(gx); dx++) {
          if (Math.hypot(dx / gx, dy / gy) > 1.0) continue;
          px(layer, cx + dx, cy + dy + h, dx > 4 || h > 7 ? 2 : 3);
        }
      }
    }
    // 3D opal cabochon dome upper surface with crisp girdle bevel shade
    for (let dy = -26; dy <= 18; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const yEff = dy < 0 ? dy / 23.0 : dy / ry;
        const d = Math.hypot(dx / rx, yEff);
        if (d > 1.0) continue;
        let c = 4;
        if (d > 0.88 && dy > 2) c = 2;
        else if (d > 0.72 && (dx > 0 || dy > 2)) c = 2;
        else if (d > 0.56 && (dx > 3 || dy > 4)) c = 3;
        else if (dx > 9 && dy > 0) c = 3;
        if (d < 0.86) {
          for (const [fx, fy, frx, fry, fOff] of flecks) {
            const fd = Math.hypot((dx - fx) / frx, (dy + 4 - fy) / fry);
            if (fd < 1.0) {
              const tw = Math.sin(ph + fOff * 1.3);
              if (tw > -0.25) {
                c = 6 + ((fOff + hueShift) % 5);
                if (tw > 0.7 && fd < 0.5) c = 5;
              }
              break;
            }
          }
        }
        if (d > 0.84 && d < 0.94 && dy > 7 && dx > 0) c = 7;
        const hl = Math.hypot((dx + 11) / 5.5, (dy + 12) / 6.2);
        if (hl < 1.0 && (dx + dy) < -13) c = 5;
        if (dx === -15 && dy === -4) c = 5;
        px(layer, cx + dx, cy + dy - 1, c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_gem_iso;
},
function(){
const lapis_lazuli_iso = (() => {
  // ラピスラズリ (iso) 12fps・48コマ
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
    hex("#0e1026"), // 1 outline
    hex("#12206a"), // 2 deep ultramarine shadow
    hex("#1c38a8"), // 3 rich lapis royal blue mid
    hex("#3460da"), // 4 sunlit lapis facet blue
    hex("#5e92f6"), // 5 crisp edge highlight blue
    hex("#d69e22"), // 6 pyrite gold speck dim
    hex("#fce060"), // 7 pyrite gold speck bright
    hex("#ffffd4"), // 8 sparkling golden star glint
    hex("#b0b8d6"), // 9 subtle pale calcite mineral vein
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  const stars = [
    [-14, -10, 0], [-5, -16, 1], [7, -11, 2], [15, -3, 3],
    [-15, 2, 4], [-3, -3, 5], [6, 2, 6], [13, 12, 7],
    [-9, 13, 2], [2, 16, 4], [-2, 6, 0], [10, -7, 5],
    [-12, 1, 3], [8, 9, 1],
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

  function inTri(pxX, pxY, a, b, c) {
    const d1 = (pxX - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (pxY - b[1]);
    const d2 = (pxX - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (pxY - c[1]);
    const d3 = (pxX - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (pxY - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function fillPoly(pts, col, vein) {
    let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 1; i < pts.length - 1; i++) {
          if (inTri(x, y, pts[0], pts[i], pts[i + 1])) { hit = true; break; }
        }
        if (!hit) continue;
        let c = col;
        if (vein && Math.abs((x - 40) * 0.45 - (y - 38) - 6.5) < 1.0) c = 9;
        px(layer, x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.055;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const twinkleGroup = Math.floor((t / N) * 8);
    const cx = 40, cy = 40;
    const tr = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    grid.fill(0);

    // Chunky faceted 2:1 isometric rough lapis lazuli crystal rock block!
    const topPeak = tr(-2, -26);
    const topLeft = tr(-26, -10);
    const topRight = tr(24, -12);
    const midCenter = tr(-1, 2);
    const botLeft = tr(-24, 16);
    const botCenter = tr(2, 28);
    const botRight = tr(27, 14);
    const farLeft = tr(-28, 3);
    const farRight = tr(29, 0);

    layer.fill(0);
    // Top bright cleavage facets
    fillPoly([topPeak, topLeft, midCenter], 5, true);
    fillPoly([topPeak, midCenter, topRight], 4, false);
    // Left mid-blue faceted sides
    fillPoly([topLeft, farLeft, botLeft, midCenter], 3, true);
    fillPoly([midCenter, botLeft, botCenter], 3, false);
    // Right deep ultramarine shadow facets
    fillPoly([topRight, midCenter, botCenter, botRight, farRight], 2, false);
    // Crisp specular edge highlights between cleaved planes
    for (let k = 0; k <= 20; k++) {
      const f = k / 20;
      px(layer, Math.round(topLeft[0] + (midCenter[0] - topLeft[0]) * f), Math.round(topLeft[1] + (midCenter[1] - topLeft[1]) * f), 5);
      px(layer, Math.round(topPeak[0] + (midCenter[0] - topPeak[0]) * f), Math.round(topPeak[1] + (midCenter[1] - topPeak[1]) * f), 5);
    }
    stampLayer();

    // Glittering golden pyrite flecks embedded across the faces
    for (const [sx, sy, grp] of stars) {
      const [x, y] = tr(sx, sy);
      const ix = Math.round(x), iy = Math.round(y);
      const lit = (grp === twinkleGroup) || ((grp + 4) % 8 === twinkleGroup);
      px(grid, ix, iy, lit ? 8 : 6);
      if (lit) {
        px(grid, ix + 1, iy, 7);
        px(grid, ix, iy - 1, 7);
      } else if (grp % 2 === 0) {
        px(grid, ix + 1, iy, 6);
      }
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lapis_lazuli_iso;
},
function(){
const turquoise_stone_iso = (() => {
  // ターコイズ (iso) 12fps・48コマ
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
    hex("#16141e"), // 1 outline
    hex("#146884"), // 2 deep turquoise shadow
    hex("#20a2c0"), // 3 vivid turquoise mid
    hex("#4cd6e6"), // 4 sunlit bright sky-turquoise
    hex("#9cf2f8"), // 5 peak bright flash turquoise
    hex("#ffffff"), // 6 crisp diagonal white gloss sheen
    hex("#2a1c18"), // 7 dark black-brown matrix vein core
    hex("#52362a"), // 8 matrix vein warm brown edge
    hex("#0e4b62"), // 9 deep right rock side shade
  ];

  const grid = new Uint8Array(S * S);
  const layer = new Uint8Array(S * S);

  const veinMask = new Uint8Array(S * S);
  function drawCrack(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        const x = Math.round(x0 + (x1 - x0) * f);
        const y = Math.round(y0 + (y1 - y0) * f);
        if (x >= 0 && x < S && y >= 0 && y < S) {
          veinMask[y * S + x] = 2;
          if (k % 3 === 0 && x + 1 < S) veinMask[y * S + x + 1] = Math.max(veinMask[y * S + x + 1], 1);
        }
      }
    }
  }
  drawCrack([[19, 30], [32, 35], [46, 31], [61, 36]]);
  drawCrack([[32, 35], [27, 46], [37, 52]]);
  drawCrack([[46, 31], [41, 23], [50, 19]]);
  drawCrack([[46, 31], [52, 43], [42, 48]]);
  drawCrack([[22, 41], [27, 46]]);
  drawCrack([[52, 43], [63, 45]]);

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
    const sheenPos = ((t / N) * 102) - 24;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.35 ? 1 : 0;
    const cx = 40, cy = 35, asp = 0.56, thick = 16;
    grid.fill(0);

    layer.fill(0);
    // Thick extruded 2:1 isometric turquoise nugget side walls
    for (let h = thick; h >= 1; h--) {
      for (let dy = -18; dy <= 18; dy++) {
        for (let dx = -30; dx <= 30; dx++) {
          const wy = dy / asp;
          const ang = Math.atan2(wy, dx);
          const rx = 27.5 + 2.2 * Math.cos(ang * 3 + 0.5);
          const ry = 24.0 + 1.8 * Math.sin(ang * 4 - 0.3);
          if (Math.hypot(dx / rx, wy / ry) > 1.0) continue;
          const sx = cx + dx, sy = cy + dy + h;
          let c = dx > 3 ? 9 : 2;
          if (h < 5 && dx < -4) c = 3;
          const vm = veinMask[(cy + dy + Math.min(4, h)) * S + sx];
          if (vm === 2 && h < 12) c = 7;
          px(layer, sx, sy, c);
        }
      }
    }
    // Rounded sunlit top turquoise dome with webbing matrix & diagonal white gloss
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const wy = dy / asp;
        const ang = Math.atan2(wy, dx);
        const rx = 27.5 + 2.2 * Math.cos(ang * 3 + 0.5);
        const ry = 24.0 + 1.8 * Math.sin(ang * 4 - 0.3);
        const d = Math.hypot(dx / rx, wy / ry);
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.78 && (dx > 2 || wy > 3)) c = 2;
        else if (dx < -4 && wy < -3) c = 4;
        if (boost && c >= 3 && c < 5) c++;
        const sx = cx + dx, sy = cy + dy;
        const vm = veinMask[sy * S + sx];
        if (vm === 2) c = 7;
        else if (vm === 1) c = 8;
        const diag = sx + sy * 0.85;
        const dS = Math.abs(diag - sheenPos);
        if (vm < 2 && dS < 2.6) c = 6;
        else if (vm < 2 && dS < 5.2 && c !== 2) c = 5;
        if (dx > -16 && dx < -10 && dy > -9 && dy < -5 && vm === 0) c = 6;
        px(layer, sx, sy, c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turquoise_stone_iso;
},
function(){
const fluorite_octahedron_iso = (() => {
  // 蛍石の八面体 (iso) 12fps・48コマ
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
    hex("#161026"), // 1 outline
    hex("#3a1c76"), // 2 deep royal purple shadow
    hex("#6c34bc"), // 3 translucent purple mid
    hex("#ac76f2"), // 4 glowing violet highlight
    hex("#126c72"), // 5 deep teal-green shadow
    hex("#22aea6"), // 6 vivid blue-green mid
    hex("#62e8d0"), // 7 bright glowing aqua-green band
    hex("#e8fffc"), // 8 luminous ridge / sheen flash
    hex("#ffffff"), // 9 sharp apex glint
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
    const tilt = Math.sin(ph) * 0.08;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glow = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    const sheenY = 12 + ((t / N) * 58);
    const cx = 40, cy = 40;
    grid.fill(0);

    // True 2:1 isometric regular octahedron with 4 crisp triangular faces visible!
    const rawPts = {
      top: [0, -30],
      bot: [0, 30],
      L: [-28, -2],
      F: [-2, 11],
      R: [28, -2],
    };
    const p = {};
    for (const [k, [x, y]] of Object.entries(rawPts)) {
      p[k] = [cx + x * ca - y * sa, cy + x * sa + y * ca];
    }

    const faces = [
      { pts: [p.top, p.L, p.F], lit: 2 },
      { pts: [p.top, p.F, p.R], lit: 1 },
      { pts: [p.bot, p.L, p.F], lit: 1 },
      { pts: [p.bot, p.F, p.R], lit: 0 },
    ];

    layer.fill(0);
    for (let y = 8; y <= 72; y++) {
      for (let x = 8; x <= 72; x++) {
        let hit = null;
        for (const f of faces) {
          if (inTri(x, y, f.pts[0], f.pts[1], f.pts[2])) { hit = f; break; }
        }
        if (!hit) continue;
        // Layered translucent violet/aqua-green bands along octahedron vertical axis
        const relY = (y - (cy - 30)) / 60;
        const isGreen = (relY > 0.28 && relY < 0.62) || (relY > 0.80);
        let c;
        if (isGreen) {
          c = hit.lit === 2 ? 7 : hit.lit === 1 ? 6 : 5;
          if (glow && hit.lit >= 1 && c < 7) c++;
        } else {
          c = hit.lit === 2 ? 4 : hit.lit === 1 ? 3 : 2;
          if (glow && hit.lit >= 1 && c < 4) c++;
        }
        if (Math.abs(y - sheenY) < 2.6 && hit.lit >= 1) c = 8;
        px(layer, x, y, c);
      }
    }
    // Crisp luminous facet ridge seams
    function line(a, b, col) {
      for (let k = 0; k <= 34; k++) {
        const f = k / 34;
        const lx = Math.round(a[0] + (b[0] - a[0]) * f);
        const ly = Math.round(a[1] + (b[1] - a[1]) * f);
        px(layer, lx, ly, Math.abs(ly - sheenY) < 5 ? 9 : col);
      }
    }
    line(p.top, p.F, 8);
    line(p.bot, p.F, 8);
    line(p.L, p.F, 8);
    line(p.F, p.R, 8);
    stampLayer();

    if (glow) {
      px(grid, Math.round(p.top[0]), Math.round(p.top[1]) - 2, 9);
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluorite_octahedron_iso;
},
function(){
const pyrite_cube_iso = (() => {
  // 黄鉄鉱の立方体 (iso) 12fps・48コマ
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
    hex("#201418"), // 1 outline
    hex("#764e18"), // 2 bronze-gold deep shadow face
    hex("#b0802a"), // 3 pyrite gold mid-dark face
    hex("#e0b242"), // 4 bright metallic gold face
    hex("#f8dc72"), // 5 luminous specular gold stripe
    hex("#fffacc"), // 6 razor-sharp pale reflection
    hex("#ffffff"), // 7 pure white glint spark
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

  // Exact 2:1 isometric cube with striated gold faces & traveling reflection
  function drawIsoCube(cx, cy, r, sheenPos, rotAngle) {
    layer.fill(0);
    const ca = Math.cos(rotAngle), sa = Math.sin(rotAngle);
    const verts = [
      [0, -1], [0.92, -0.46], [0.92, 0.54], [0, 1.0], [-0.92, 0.54], [-0.92, -0.46], [0, 0]
    ].map(([vx, vy]) => [cx + (vx * ca - vy * sa) * r, cy + (vx * sa + vy * ca) * r]);

    function fillQuad(p0, p1, p2, p3, baseC, dir) {
      const x0 = Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0]));
      const x1 = Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0]));
      const y0 = Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1]));
      const y1 = Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1]));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inTri(x, y, p0, p1, p2) && !inTri(x, y, p0, p2, p3)) continue;
          let c = baseC;
          const stri = Math.round(dir === 0 ? (x + y * 0.5) : dir === 1 ? y : x);
          if (stri % 5 === 0) c = Math.max(2, baseC - 1);
          const diag = x * 0.9 + y * 0.6;
          const dS = Math.abs(diag - sheenPos);
          if (dS < 2.2) c = 7;
          else if (dS < 4.8 && baseC >= 3) c = 6;
          else if (dS < 7.2 && baseC >= 3) c = 5;
          px(layer, x, y, c);
        }
      }
      for (let k = 0; k <= 26; k++) {
        const f = k / 26;
        px(layer, Math.round(p0[0] + (p1[0] - p0[0]) * f), Math.round(p0[1] + (p1[1] - p0[1]) * f), baseC >= 4 ? 6 : 4);
      }
    }

    fillQuad(verts[0], verts[1], verts[6], verts[5], 4, 0);
    fillQuad(verts[5], verts[6], verts[3], verts[4], 3, 1);
    fillQuad(verts[6], verts[1], verts[2], verts[3], 2, 2);

    for (const vi of [1, 3, 5]) {
      const a = verts[6], b = verts[vi];
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        px(layer, Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), vi === 5 ? 6 : vi === 1 ? 5 : 1);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t / N) * 108) - 8;
    const glint = (t % 24) < 5;
    grid.fill(0);

    // Smaller tilted penetrating rear-right golden cube
    drawIsoCube(52, 31, 16.5, sheenPos - 10, 0.36);
    // Hero front-left golden pyrite cube
    drawIsoCube(33, 44, 21.5, sheenPos, -0.04);

    if (glint) {
      const gx = 32, gy = 23;
      px(grid, gx, gy, 7);
      px(grid, gx - 1, gy, 6);
      px(grid, gx + 1, gy, 6);
      px(grid, gx, gy - 1, 6);
      px(grid, gx, gy + 1, 6);
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_cube_iso;
},
function(){
const malachite_ore_iso = (() => {
  // 孔雀石 (iso) 12fps・48コマ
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
    hex("#0e1816"), // 1 outline
    hex("#0a3824"), // 2 deepest dark malachite band
    hex("#12623a"), // 3 deep forest malachite
    hex("#229852"), // 4 rich emerald mid band
    hex("#4ccc74"), // 5 vivid pale malachite swirl
    hex("#92eea6"), // 6 bright highlight emerald
    hex("#f4fff8"), // 7 glossy polished white sheen wave
  ];

  const cx = 40, cy = 35, asp = 0.56, thick = 16;
  const raw = new Uint8Array(S * S);
  const topPixels = []; // [idx, baseC, boostable, diag, permGloss]

  for (let h = thick; h >= 1; h--) {
    for (let dy = -19; dy <= 19; dy++) {
      const wy = dy / asp;
      for (let dx = -31; dx <= 31; dx++) {
        const ang = Math.atan2(wy, dx);
        const rx = 28.5 + 2.2 * Math.sin(ang * 3 + 0.2);
        const ry = 25.0 + 2.0 * Math.cos(ang * 4 - 0.5);
        if (Math.hypot(dx / rx, wy / ry) > 1.0) continue;
        const e1 = Math.hypot(dx + 8, wy + 5);
        const e2 = Math.hypot(dx - 11, wy - 7);
        const band = ((Math.min(e1 * 0.9, e2 * 1.05) / 4.8) % 1 + 1) % 1;
        let c = band < 0.42 ? 2 : 3;
        if (dx > 4 || h > 10) c = 2;
        raw[(cy + dy + h) * S + (cx + dx)] = c;
      }
    }
  }
  for (let dy = -19; dy <= 19; dy++) {
    const wy = dy / asp;
    for (let dx = -31; dx <= 31; dx++) {
      const ang = Math.atan2(wy, dx);
      const rx = 28.5 + 2.2 * Math.sin(ang * 3 + 0.2);
      const ry = 25.0 + 2.0 * Math.cos(ang * 4 - 0.5);
      const d = Math.hypot(dx / rx, wy / ry);
      if (d > 1.0) continue;
      const e1 = Math.hypot(dx + 8, wy + 5);
      const e2 = Math.hypot(dx - 11, wy - 7);
      const band = ((Math.min(e1 * 0.9, e2 * 1.05) / 4.8) % 1 + 1) % 1;
      let c = band < 0.22 ? 2 : band < 0.48 ? 3 : band < 0.78 ? 4 : 5;
      if (d > 0.85 && (dx > 0 || wy > 2)) c = Math.max(2, c - 1);
      const boostable = (d < 0.85 && dx < -3 && wy < -2 && c >= 4) ? 1 : 0;
      const permGloss = (d > 0.72 && d < 0.86 && dx < -7 && wy < -5) ? 1 : 0;
      const sx = cx + dx, sy = cy + dy;
      const idx = sy * S + sx;
      raw[idx] = permGloss ? 6 : c;
      topPixels.push([idx, c, boostable, sx + sy * 0.65, permGloss]);
    }
  }

  const base32 = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (raw[i]) base32[i] = PAL[raw[i]];
      else if (raw[i - 1] || raw[i + 1] || raw[i - S] || raw[i + S]) base32[i] = PAL[1];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t / N) * 108) - 22;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.4;
    data.set(base32);
    for (let i = 0; i < topPixels.length; i++) {
      const [idx, baseC, boostable, diag, permGloss] = topPixels[i];
      let c = (boost && boostable) ? Math.min(6, baseC + 1) : baseC;
      const dS = Math.abs(diag - sheenPos);
      if (dS < 2.7) c = 7;
      else if (dS < 5.4 && c >= 3) c = 6;
      if (permGloss && dS >= 2.7) c = 6;
      data[idx] = PAL[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return malachite_ore_iso;
},
function(){
const tourmaline_prism_iso = (() => {
  // ウォーターメロントルマリン (iso) 12fps・48コマ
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
    hex("#181020"), // 1 outline
    hex("#104a2e"), // 2 green rind deep shadow
    hex("#1c8044"), // 3 green rind vivid mid
    hex("#4cc066"), // 4 green rind sunlit highlight
    hex("#baeeca"), // 5 thin pale translucent zone ring
    hex("#b62454"), // 6 pink core deep shadow
    hex("#ee4c7e"), // 7 watermelon-pink translucent mid
    hex("#ff94b2"), // 8 glowing rose-pink core light
    hex("#ffdee8"), // 9 luminous inner pulse peak
    hex("#ffffff"), // 10 crisp crystal edge glint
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph);
    const sheenIdx = Math.floor((t / N) * 4);
    const cx = 40, topY = 27, rx = 24.0, ry = 13.0, height = 36;
    grid.fill(0);

    layer.fill(0);
    // Upright crisp 2:1 isometric hexagonal prism barrel (3 visible vertical crystal facets!)
    for (let h = height; h >= 1; h--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          if (hexDist(dx, dy, rx, ry) > 1.0) continue;
          if (dy < 0 && h < height - 1) continue;
          let c = 3;
          if (dx < -11) c = sheenIdx === 0 ? 5 : 4;
          else if (dx > 10) c = 2;
          else if (dx < 0) c = 3;
          else c = 2;
          if (Math.abs(dx) < 10 && h > 10 && h < 28 && pulse > 0.3) c = 6;
          if (dx === -11 || dx === 10) c = sheenIdx === 1 ? 10 : 4;
          px(layer, cx + dx, topY + dy + h, c);
        }
      }
    }
    // Oblique 2:1 isometric hexagonal watermelon slice top face!
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = hexDist(dx, dy, rx, ry);
        if (d > 1.0) continue;
        let c;
        if (d > 0.78) {
          c = (dx < -3 && dy < 0) ? 4 : (dx > 6 || dy > 3) ? 2 : 3;
          if (sheenIdx === 2 && dx < -5 && dy < -2) c = 10;
        } else if (d > 0.67) {
          c = 5;
        } else {
          if (d < 0.25 && pulse > 0.15) c = 9;
          else if (d < 0.45) c = pulse > -0.1 ? 8 : 7;
          else if (dx > 6 || dy > 3) c = 6;
          else c = 7;
          if (sheenIdx === 3 && Math.abs(dx + dy) < 3) c = 10;
        }
        px(layer, cx + dx, topY + dy, c);
      }
    }
    stampLayer();

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tourmaline_prism_iso;
},
function(){
const philosophers_stone_iso = (() => {
  // 賢者の石 (iso) 12fps・48コマ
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
    hex("#200c18"), // 1 outline
    hex("#5e0a1c"), // 2 deep wine-maroon shadow facet
    hex("#9c1226"), // 3 rich crimson mid facet
    hex("#d82634"), // 4 vivid ruby scarlet
    hex("#ff6244"), // 5 glowing red-orange rim
    hex("#f8ba30"), // 6 pulsing golden arcane heart
    hex("#fff49e"), // 7 incandescent gold peak
    hex("#ffffff"), // 8 crisp sharp diamond glint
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
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph * 0.5) * 1.4);
    const glint = (t % 24) < 6;
    const cx = 40, cy = 40 + bob;
    grid.fill(0);

    // 3D isometric faceted bipyramidal alchemy gem (top table + crown facets + pointed base!)
    const ring = [
      [cx - 10, cy - 10], [cx + 10, cy - 10], [cx + 14, cy - 2],
      [cx + 10, cy + 5],  [cx - 10, cy + 5],  [cx - 14, cy - 2],
    ];
    const girdle = [
      [cx - 18, cy - 14], [cx + 18, cy - 14], [cx + 26, cy - 1],
      [cx + 18, cy + 12], [cx - 18, cy + 12], [cx - 26, cy - 1],
    ];
    const apex = [cx, cy - 25];
    const bot = [cx, cy + 29];

    layer.fill(0);
    // Lower pavilion pointed facets descending to bottom tip
    for (let i = 0; i < 6; i++) {
      const n = (i + 1) % 6;
      const col = (i === 3 || i === 4) ? 3 : (i === 5) ? 4 : 2;
      for (let y = cy - 16; y <= cy + 30; y++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          if (inTri(x, y, girdle[i], girdle[n], bot)) px(layer, x, y, col);
        }
      }
    }
    // Upper crown beveled facets rising from girdle to table ring
    for (let i = 0; i < 6; i++) {
      const n = (i + 1) % 6;
      const col = (i === 0 || i === 5) ? 5 : (i === 1 || i === 4) ? 4 : 3;
      for (let y = cy - 26; y <= cy + 14; y++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          if (inTri(x, y, girdle[i], girdle[n], ring[n]) || inTri(x, y, girdle[i], ring[n], ring[i])) {
            px(layer, x, y, col);
          }
        }
      }
    }
    // Slight upper crown cap highlight peeking toward back apex
    for (let y = cy - 26; y <= cy - 8; y++) {
      for (let x = cx - 20; x <= cx + 20; x++) {
        if (inTri(x, y, apex, girdle[0], girdle[1])) px(layer, x, y, 5);
      }
    }
    // Glowing arcane pulsing table heart inside top bevel
    for (let y = cy - 11; y <= cy + 6; y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        let hit = false;
        for (let i = 1; i < 5; i++) {
          if (inTri(x, y, ring[0], ring[i], ring[i + 1])) { hit = true; break; }
        }
        if (!hit) continue;
        const d = Math.hypot((x - cx) / 11.0, (y - (cy - 2)) / 7.5);
        let c = 4;
        if (d < 0.36 + pulse * 0.22) c = pulse > 0.5 ? 7 : 6;
        else if (d < 0.68 + pulse * 0.16) c = pulse > 0.35 ? 6 : 5;
        if (x < cx - 4 && y < cy - 5) c = Math.min(8, c + 1);
        px(layer, x, y, c);
      }
    }
    // Crisp razor ridge along front crown edges
    for (let k = 0; k <= 14; k++) {
      const f = k / 14;
      px(layer, Math.round(ring[5][0] + (ring[0][0] - ring[5][0]) * f), Math.round(ring[5][1] + (ring[0][1] - ring[5][1]) * f), 8);
      px(layer, Math.round(girdle[4][0] + (girdle[3][0] - girdle[4][0]) * f), Math.round(girdle[4][1] + (girdle[3][1] - girdle[4][1]) * f), 5);
    }
    stampLayer();

    if (glint) {
      const gx = 28, gy = 26 + bob;
      px(grid, gx, gy, 8);
      px(grid, gx - 1, gy, 7);
      px(grid, gx + 1, gy, 7);
      px(grid, gx, gy - 1, 7);
      px(grid, gx, gy + 1, 7);
    }

    // Two tiny rising red-gold arcane motes
    for (const m of [{ x0: 14, off: 0.0 }, { x0: 66, off: 0.5 }]) {
      const f = ((t / N) + m.off) % 1;
      const mx = Math.round(m.x0 + Math.sin(f * Math.PI * 3) * 2.8);
      const my = Math.round(54 - f * 34);
      if (f < 0.85 && my >= 10 && my <= 62) {
        px(grid, mx, my, f < 0.45 ? 7 : f < 0.7 ? 5 : 3);
        if (f > 0.15 && f < 0.55) px(grid, mx + 1, my, 5);
      }
    }

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return philosophers_stone_iso;
},
function(){
const mercury_droplet_iso = (() => {
  // 銀の水銀滴 (iso) 12fps・48コマ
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
    hex("#161624"), // 1 outline
    hex("#444a62"), // 2 dark mirror horizon reflection
    hex("#76809a"), // 3 cool silver-slate mid shadow
    hex("#acb6ce"), // 4 brushed liquid chrome silver
    hex("#dce4f4"), // 5 crisp bright mirror silver
    hex("#ffffff"), // 6 pure gleaming mercury specular highlight
    hex("#2a2e42"), // 7 deep chrome band underside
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

  function drawIsoDrop(cx, cy, rx, ryTop, ryBase, wobbleX, sheenShift) {
    layer.fill(0);
    // Broad 2:1 isometric heavy liquid-metal footprint base
    for (let dy = -Math.ceil(ryBase); dy <= Math.ceil(ryBase); dy++) {
      for (let dx = -Math.ceil(rx * 1.15); dx <= Math.ceil(rx * 1.15); dx++) {
        const d = Math.hypot(dx / rx, dy / ryBase);
        if (d > 1.0) continue;
        px(layer, Math.round(cx + dx), Math.round(cy + dy + 5), dy > ryBase * 0.2 ? 7 : 2);
      }
    }
    // Silky convex liquid chrome dome bulging smoothly above the iso footprint!
    for (let dy = -Math.ceil(ryTop) - 2; dy <= Math.ceil(ryBase) + 3; dy++) {
      const rowY = dy / ryTop;
      const nxWob = wobbleX * (-dy / Math.max(1, ryTop));
      const xStretch = rowY > 0.2 ? 1.0 + (rowY - 0.2) * 0.14 : 1.0;
      for (let dx = -Math.ceil(rx * 1.25); dx <= Math.ceil(rx * 1.25); dx++) {
        const u = (dx - nxWob) / (rx * xStretch);
        const v = dy < 0 ? dy / ryTop : dy / (ryBase + 5);
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        let c = 4;
        if (v > 0.48) c = 7;
        else if (v > 0.16 + Math.sin(u * 2.5) * 0.08) c = 2;
        else if (v > -0.05) c = 3;
        else if (v < -0.15) c = 5;
        if (d > 0.72 && d < 0.88 && v > 0.25) c = 5;
        const hx = u + 0.34 - sheenShift * 0.18;
        const hy = v + 0.38;
        if (Math.hypot(hx / 0.24, hy / 0.18) < 1.0) c = 6;
        else if (Math.hypot((u + 0.28) / 0.42, (v + 0.34) / 0.28) < 1.0) c = 5;
        if (Math.hypot(u - 0.45, v + 0.2) < 0.11) c = 6;
        px(layer, Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    stampLayer();
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph) * 2.8;
    const sq = Math.cos(ph) * 1.0;
    grid.fill(0);

    // Hero plump mercury puddle bead wobbling in 2:1 iso (no floor!)
    drawIsoDrop(33 + wob * 0.3, 41, 24.5 + sq * 0.7, 17.5 - sq * 0.5, 11.5, wob, Math.sin(ph));
    // Companion smaller droplet seated down-right in 2:1 iso depth
    drawIsoDrop(62, 51, 8.2, 6.2, 4.2, wob * 0.25, -Math.sin(ph));

    for (let i = 0; i < S * S; i++) data[i] = PAL[grid[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mercury_droplet_iso;
}
]);
