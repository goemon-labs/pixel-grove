window.pixelBatch("2601-hi",[
function(){
const fortress_citadel_hi = (() => {
  // 石造りの城塞　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STONE = makeRamp(["#262233", "#3d3952", "#595570", "#767591", "#9698b3", "#b8bfd4", "#d9e0f0"], 12);
  const R_TRIM = makeRamp(["#4a3f4a", "#6d5e64", "#928284", "#b9a8a4", "#ddd0c6", "#f2ebe1"], 10);
  const R_IRON = makeRamp(["#1a1a2e", "#2d3347", "#48526e", "#6d7c9c", "#98a8c7", "#c4d1e8"], 8);
  const R_FLAG = makeRamp(["#5e1226", "#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_MOSS = makeRamp(["#243d2b", "#3c6138", "#618f47", "#92bf61"], 6);
  const R_POLE = makeRamp(["#382e3d", "#5e5063", "#8d7e91", "#c5cad9"], 6);
  const GOLD = hex("#ffca4d"), GOLD_H = hex("#fff099"), GOLD_D = hex("#9e621c");
  const OUT_D = hex("#1b1626"), OUT_M = hex("#322c42"), OUT_L = hex("#585270");
  const DARK = hex("#12111d"), DARK_D = hex("#1b1829");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function stoneShade(x, y, rowH, blockW, baseLight, mossProb) {
    const row = Math.floor(y / rowH);
    const py = y % rowH;
    const shift = (row & 1) ? (blockW >> 1) : 0;
    const colIdx = Math.floor((x + shift) / blockW);
    const px = (x + shift) % blockW;
    const tone = (hash2(colIdx, row) - 0.5) * 0.14;
    const gr = (snoise(x * 0.18, y * 0.22) - 0.5) * 0.10;
    let v = baseLight + tone + gr;
    if (py === 0 || px === 0) v -= 0.28;
    else if (py === rowH - 1 || px === blockW - 1) v -= 0.14;
    else if (py === 1) v += 0.10;
    else if (px === 1) v += 0.05;
    if (mossProb > 0 && snoise(x * 0.16 + 7, y * 0.19 + 3) < mossProb) {
      return shade(R_MOSS, clamp(0.45 + gr * 2.4 + (py === 1 ? 0.22 : 0), 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    return shade(R_STONE, clamp(v, 0.03, 0.96), BAYER[y & 3][x & 3] / 16);
  }

  // Flagpoles behind tower tops
  for (const fx of [42, 122]) {
    for (let y = 17; y <= 46; y++) {
      setPx(fx - 1, y, R_POLE[2]);
      setPx(fx, y, R_POLE[3]);
      setPx(fx + 1, y, R_POLE[1]);
    }
    // Gold finial orb
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        setPx(fx + dx, 15 + dy, dx + dy < 0 ? GOLD_H : dx + dy > 1 ? GOLD_D : GOLD);
      }
    }
  }

  // Inner curtain wall behind towers (x=54..110, y=58..142)
  for (let y = 58; y <= 142; y++) {
    for (let x = 54; x <= 110; x++) {
      // Battlements at y=58..66
      if (y < 66) {
        const m = (x - 54) % 14;
        if (m >= 9) continue;
        const c = stoneShade(x, y, 8, 12, y < 60 ? 0.72 : 0.48 - (x - 54) * 0.002, 0);
        setPx(x, y, c);
        continue;
      }
      // Projecting parapet cornice
      if (y >= 66 && y <= 72) {
        let v = y <= 67 ? 0.80 : y >= 71 ? 0.24 : 0.56;
        if (y === 69 && (x % 8 < 3)) v = 0.20; // corbel slots
        setPx(x, y, shade(R_STONE, clamp(v - (x - 54) * 0.002, 0, 1), BAYER[y & 3][x & 3] / 16));
        continue;
      }
      let l = 0.48 - (x - 54) * 0.0028 - (y - 72) * 0.0012;
      if (y < 78) l -= 0.14;
      const moss = y > 128 ? 0.34 - (142 - y) * 0.018 : 0;
      setPx(x, y, stoneShade(x, y, 8, 14, l, moss));
    }
  }

  // Recessed central parapet stone trim & gatehouse arrow slits
  for (const sx of [66, 98]) {
    for (let y = 78; y <= 94; y++) {
      for (let x = sx - 2; x <= sx + 2; x++) {
        if (x === sx && y >= 81 && y <= 91) setPx(x, y, DARK);
        else if (Math.abs(x - sx) === 1 && y === 86) setPx(x, y, DARK);
        else setPx(x, y, shade(R_TRIM, x < sx ? 0.72 : 0.38, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Raised central gatehouse upper block (x=68..96, y=82..100)
  for (let y = 98; y <= 142; y++) {
    for (let x = 62; x <= 102; x++) {
      const dx = x - 82;
      const inArch = Math.abs(dx) <= 17 && (y >= 115 || Math.hypot(dx, y - 115) <= 17);
      if (inArch) {
        // Dark interior passage (will be redrawn behind portcullis)
        const v = (x - 65) / 34;
        setPx(x, y, y > 136 ? DARK_D : DARK);
        continue;
      }
      // Arch stone voussoir trim ring
      const dArch = y >= 115 ? Math.abs(dx) : Math.hypot(dx, y - 115);
      if (dArch > 17 && dArch <= 22 && y >= 95) {
        const ang = y < 115 ? Math.atan2(y - 115, dx) : (dx < 0 ? Math.PI : 0);
        const seg = y < 115 ? Math.floor((ang + Math.PI) / 0.34) : Math.floor(y / 6);
        const seam = y < 115 ? Math.abs(((ang + Math.PI) % 0.34) - 0.17) > 0.14 : (y % 6 === 0);
        let v = 0.62 - dx * 0.006 + (hash2(seg, 9) - 0.5) * 0.14;
        if (seam) v -= 0.25;
        if (dArch < 18.5) v -= 0.18;
        setPx(x, y, shade(R_TRIM, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Side corner towers (cylindrical illusion + crenellated crowns + corbels)
  const towers = [
    { x0: 21, x1: 59, cx: 40, topY: 36, capH: 15, baseY: 143 },
    { x0: 105, x1: 143, cx: 124, topY: 36, capH: 15, baseY: 143 }
  ];
  for (const tw of towers) {
    // Lower tapered skirt / buttress + cylindrical wall (y=51..143)
    for (let y = tw.topY; y <= tw.baseY; y++) {
      // Wide crenellated crown at y=36..52
      let x0 = tw.x0, x1 = tw.x1;
      if (y < tw.topY + 12) {
        x0 -= 4; x1 += 4;
      } else if (y < tw.topY + 17) {
        const f = (y - (tw.topY + 12)) / 5;
        x0 -= Math.round((1 - f) * 4);
        x1 += Math.round((1 - f) * 4);
      } else if (y > 125) {
        const f = (y - 125) / 18;
        x0 -= Math.round(f * 3);
        x1 += Math.round(f * 3);
      }
      for (let x = x0; x <= x1; x++) {
        // Crenellations at crown top
        if (y < tw.topY + 7) {
          const lx = x - x0;
          const totalW = x1 - x0 + 1;
          const inMerlon = (lx < 10) || (lx >= 17 && lx < 29) || (lx >= totalW - 10);
          if (!inMerlon) continue;
        }
        const nx = (x - tw.cx) / ((x1 - x0) * 0.5);
        const cylLight = clamp(0.56 - nx * 0.24 - (nx > 0.45 ? (nx - 0.45) * 0.30 : 0) + (y < tw.topY + 2 ? 0.20 : 0), 0.14, 0.86);
        let light = cylLight;
        // Corbel teeth band beneath crown
        if (y >= tw.topY + 12 && y < tw.topY + 17) {
          const dent = ((x - x0) % 7) < 4;
          light = dent ? cylLight - 0.04 : 0.16;
        } else if (y === tw.topY + 17 || y === tw.topY + 18) {
          light -= 0.18;
        }
        // Horizontal stone band molding mid-tower
        if (y === 88 || y === 89 || y === 90) {
          light = y === 88 ? cylLight + 0.18 : y === 90 ? 0.20 : cylLight;
        }
        const moss = y > 124 ? 0.38 - (143 - y) * 0.02 : (y > 110 && Math.abs(nx) > 0.6 ? 0.18 : 0);
        setPx(x, y, stoneShade(x, y, 8, 12, light, moss));
      }
    }

    // Tower arrow slits (upper & lower)
    for (const sy of [66, 104]) {
      for (let y = sy; y <= sy + 14; y++) {
        for (let x = tw.cx - 3; x <= tw.cx + 3; x++) {
          const isSlit = (Math.abs(x - tw.cx) <= 1 && y >= sy + 2 && y <= sy + 12) || (y === sy + 6 && Math.abs(x - tw.cx) <= 2);
          if (isSlit) setPx(x, y, DARK);
          else setPx(x, y, shade(R_TRIM, x < tw.cx ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
        }
      }
    }
    // Small warm lantern pane slit at upper corner tower
    for (let y = 70; y <= 75; y++) setPx(tw.cx, y, y < 72 ? GOLD_H : GOLD);
  }

  // Ground stone plinth step (x=15..149, y=141..147)
  for (let y = 141; y <= 147; y++) {
    for (let x = 15; x <= 149; x++) {
      let v = y <= 142 ? 0.78 : y >= 146 ? 0.18 : 0.48 - (x - 82) * 0.002;
      if (x % 16 === 0) v -= 0.20;
      if (y > 142 && snoise(x * 0.2, y * 0.3) < 0.22) {
        setPx(x, y, shade(R_MOSS, 0.52, BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_STONE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 130 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }

  function drawFlag(px, py, phase, len) {
    for (let i = 0; i < len; i++) {
      const f = i / len;
      const wave = Math.sin(phase - f * 4.2) * (1.5 + f * 3.8);
      const halfH = Math.max(0.5, (1 - f * 0.78) * 6.5);
      const cy = py + wave;
      const y0 = Math.round(cy - halfH), y1 = Math.round(cy + halfH);
      for (let y = y0; y <= y1; y++) {
        if (y < 4 || y >= S - 4 || px + i >= S - 4) continue;
        const slope = Math.cos(phase - f * 4.2);
        let v = 0.56 + slope * 0.24 - ((y - y0) / Math.max(1, y1 - y0)) * 0.28;
        if (y === y0 || y === y1) data[y * S + px + i] = OUT_D;
        else data[y * S + px + i] = shade(R_FLAG, clamp(v, 0.08, 0.96), BAYER[y & 3][(px + i) & 3] / 16);
      }
      if (i === len - 1) {
        const ty = Math.round(cy);
        if (px + i + 1 < S - 4 && ty > 4 && ty < S - 4) data[ty * S + px + i + 1] = OUT_D;
      }
    }
    // Gold pennant border strip along pole side
    for (let y = py - 6; y <= py + 6; y++) {
      if (y > 4 && y < S - 4) data[y * S + px] = y < py ? GOLD_H : GOLD;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const phase = t * (Math.PI * 2 / 24);

    // Moving iron portcullis gate inside central arch (x=65..99, y=98..140)
    const lift = Math.round(6 + 5 * Math.sin(t * (Math.PI * 2 / 48) - 0.3));
    const gateBot = 140 - lift;
    for (let y = 98; y <= 140; y++) {
      for (let x = 65; x <= 99; x++) {
        const dx = x - 82;
        if (y < 115 && Math.hypot(dx, y - 115) > 17) continue;
        // Dark archway background + subtle floor stone inside tunnel
        if (y > 134) {
          const depth = (y - 134) / 6;
          data[y * S + x] = shade(R_STONE, clamp(0.14 + depth * 0.22, 0.05, 0.4), BAYER[y & 3][x & 3] / 16);
        } else {
          data[y * S + x] = y < 114 ? DARK : DARK_D;
        }
        // Subtle warm glow deeper inside gate corridor
        if (y >= 122 && y <= 135 && Math.abs(dx) < 8) {
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - Math.abs(dx) / 8) * 0.45 > d) data[y * S + x] = hex("#2f232c");
        }
        if (y > gateBot) continue;
        // Vertical iron bars & horizontal crossbars
        const vx = (x - 65) % 6;
        const hy = (y - (98 - lift)) % 8;
        const isVert = vx <= 1 || x === 99;
        const isHoriz = hy <= 1 || y === gateBot - 2;
        if (isVert || isHoriz) {
          const isBottomTip = y >= gateBot - 1 && isVert;
          const v = isBottomTip ? 0.82 : (vx === 0 || hy === 0) ? 0.72 : 0.28;
          data[y * S + x] = shade(R_IRON, v, BAYER[y & 3][x & 3] / 16);
          if (isVert && isHoriz && vx === 1 && hy === 1) data[y * S + x] = R_IRON[5]; // iron rivet
        }
      }
    }
    // Iron spikes at bottom edge of portcullis
    for (let x = 66; x <= 98; x += 6) {
      if (gateBot + 1 <= 140) data[(gateBot + 1) * S + x] = R_IRON[4];
      if (gateBot + 2 <= 140) data[(gateBot + 2) * S + x] = R_IRON[1];
    }

    // Subtle warm lantern shimmer in corner tower slits
    const flicker = 0.5 + 0.5 * Math.sin(t * Math.PI / 6);
    for (const cx of [40, 124]) {
      for (let y = 70; y <= 75; y++) {
        data[y * S + cx] = flicker > 0.5 && y < 73 ? GOLD_H : GOLD;
      }
    }

    // Waving red flags flying rightward
    drawFlag(44, 23, phase, 26);
    drawFlag(124, 23, phase + 1.1, 26);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fortress_citadel_hi;
},
function(){
const wizard_tower_hi = (() => {
  // 魔導師の尖塔　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STONE = makeRamp(["#221f33", "#36334d", "#4f4d69", "#6d6d8a", "#8e91ad", "#b4b9d1"], 10);
  const R_ROOF = makeRamp(["#121b38", "#1d284c", "#294077", "#3a62ab", "#578cd6", "#8ec2f5"], 10);
  const R_GOLD = makeRamp(["#734014", "#b8741e", "#de982b", "#ffc844", "#fff099"], 8);
  const R_WOOD = makeRamp(["#2d161b", "#4f2622", "#753b29", "#9e5734"], 6);
  const R_CRYS = makeRamp(["#3e1773", "#6529a8", "#9e47e0", "#d48cff", "#f6dcff", "#ffffff"], 10);
  const R_LAMP = makeRamp(["#12225e", "#1a3b96", "#3d8cf0", "#78ccff", "#dcf7ff", "#ffffff"], 8);
  const R_MOSS = makeRamp(["#213b29", "#3c6138", "#618f47"], 5);
  const OUT_D = hex("#171426"), OUT_M = hex("#2f2945"), OUT_L = hex("#4c4c7a");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 80;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function drawStone(x, y, rowH, bw, baseL, moss) {
    const row = Math.floor(y / rowH);
    const py = y % rowH;
    const shift = (row & 1) ? (bw >> 1) : 0;
    const colIdx = Math.floor((x + shift) / bw);
    const px = (x + shift) % bw;
    let v = baseL + (hash2(colIdx, row) - 0.5) * 0.14 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
    if (py === 0 || px === 0) v -= 0.26;
    else if (py === 1) v += 0.10;
    if (moss > 0 && snoise(x * 0.18 + 5, y * 0.2) < moss) {
      return shade(R_MOSS, clamp(0.42 + (py === 1 ? 0.25 : 0), 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    return shade(R_STONE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16);
  }

  // Main slender cylindrical stone tower body (y=68..146)
  for (let y = 68; y <= 146; y++) {
    let hw = 25;
    if (y >= 130) hw += Math.round((y - 130) * 0.45); // sturdy flared plinth base
    if (y <= 78) hw += Math.round((78 - y) * 0.55); // upper parapet corbel flare
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / hw;
      let light = 0.52 - nx * 0.26 - (nx > 0.4 ? (nx - 0.4) * 0.28 : 0);
      if (y >= 74 && y <= 78) {
        light = ((x - cx) % 7 < 4) ? light + 0.04 : 0.16;
      } else if (y === 79 || y === 80) {
        light -= 0.20;
      }
      if (y === 128 || y === 129) light += y === 128 ? 0.18 : -0.15;
      const moss = y > 134 ? 0.28 - (146 - y) * 0.02 : (nx < -0.55 && y > 106 ? 0.14 : 0);
      setPx(x, y, drawStone(x, y, 7, 11, light, moss));
    }
  }

  // Arched wooden tower door at lower front-left
  for (let y = 122; y <= 146; y++) {
    for (let x = cx - 17; x <= cx - 1; x++) {
      const dx = x - (cx - 9);
      const inDoor = Math.abs(dx) <= 7 && (y >= 130 || Math.hypot(dx, y - 130) <= 7);
      const inTrim = Math.abs(dx) <= 9 && (y >= 129 || Math.hypot(dx, y - 130) <= 9);
      if (inDoor) {
        const plank = (x % 3 === 0) ? -0.18 : 0;
        let v = 0.50 + plank - (y > 140 ? 0.12 : 0);
        setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.94), BAYER[y & 3][x & 3] / 16));
        if (dx === 3 && y === 136) setPx(x, y, R_GOLD[3]); // knob
      } else if (inTrim) {
        setPx(x, y, shade(R_STONE, dx < 0 ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Exterior spiral stone staircase wrapping around tower front-right!
  const steps = [
    [101, 132, 112], [103, 126, 114], [101, 120, 113],
    [98, 114, 110], [92, 108, 106], [85, 102, 100],
    [76, 97, 94], [69, 92, 86], [62, 87, 79],
    [55, 83, 71], [50, 79, 64]
  ];
  for (let s = 0; s < steps.length; s++) {
    const [x0, y0, x1] = steps[s];
    // Draw visible stepped stone treads wrapping from right edge downward-left or up
    const sy = 136 - s * 6;
    const lx = Math.round(cx - 24 + Math.sin(s * 0.42) * 34);
    const rx = lx + 16;
    // Shadow beneath step
    for (let x = lx + 1; x <= rx; x++) {
      for (let yy = sy + 4; yy <= sy + 6; yy++) {
        if (x >= cx - 26 && x <= cx + 26 && yy < 146) {
          setPx(x, yy, shade(R_STONE, 0.14, BAYER[yy & 3][x & 3] / 16));
        }
      }
    }
    // Step stone body + bright top lip
    for (let yy = sy; yy <= sy + 3; yy++) {
      for (let x = lx; x <= rx; x++) {
        if (x > 118) continue;
        const v = yy === sy ? 0.86 : yy === sy + 3 ? 0.28 : 0.56;
        const c = drawStone(x, yy, 5, 8, v - (x - lx) * 0.01, 0);
        setPx(x, yy, c);
      }
    }
    // Tiny stone balustrade pillar
    if (s % 2 === 0 && lx > 48 && rx < 116) {
      const px = s > 5 ? lx : rx;
      for (let yy = sy - 5; yy < sy; yy++) setPx(px, yy, R_STONE[7]);
    }
  }
  // Upper stone landing ledge overhanging right side (matching ref16bit spiral stair protrusion)
  for (let y = 78; y <= 84; y++) {
    for (let x = cx + 20; x <= cx + 38; x++) {
      const v = y <= 79 ? 0.82 : y >= 83 ? 0.22 : 0.54;
      setPx(x, y, drawStone(x, y, 4, 7, v, 0));
    }
  }
  for (let y = 85; y <= 92; y++) {
    const hw = Math.round((93 - y) * 1.6);
    for (let x = cx + 20; x <= cx + 20 + hw; x++) {
      setPx(x, y, shade(R_STONE, 0.30, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Steep blue shingled conical roof (y=26..69)
  for (let y = 26; y <= 69; y++) {
    const t = (y - 26) / 43;
    // Slight graceful witch-hat concave flare near eaves!
    const hw = Math.round(4 + Math.pow(t, 1.28) * 44);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const row = Math.floor((y - 26) / 6);
      const py = (y - 26) % 6;
      const stagger = (row & 1) ? 4 : 0;
      const tx = Math.floor((x - cx + stagger) / 8);
      const lpx = ((x - cx + stagger) % 8 + 8) % 8;
      let v = 0.58 - nx * 0.28 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || lpx === 0) v -= 0.26;
      if (py === 0) v += 0.12;
      // Scalloped gold-trimmed eave rim
      if (y >= 66) {
        setPx(x, y, shade(R_GOLD, clamp(0.68 - nx * 0.28 + (y === 66 ? 0.18 : -0.18), 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_ROOF, clamp(v, 0.05, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Decorative gold star bands on blue roof cone
  for (const [gx, gy] of [[cx - 10, 48], [cx + 12, 54], [cx - 19, 59], [cx + 6, 40]]) {
    setPx(gx, gy, R_GOLD[4]);
    setPx(gx - 1, gy, R_GOLD[3]); setPx(gx + 1, gy, R_GOLD[3]);
    setPx(gx, gy - 1, R_GOLD[3]); setPx(gx, gy + 1, R_GOLD[3]);
  }
  // Gold finial spire pedestal atop roof
  for (let y = 22; y <= 27; y++) {
    const hw = y < 24 ? 2 : 4;
    for (let x = cx - hw; x <= cx + hw; x++) {
      setPx(x, y, shade(R_GOLD, 0.72 - (x - cx) * 0.08, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Round ornate brass frame for central star pane (cx, cy=96)
  const wCy = 96, wR = 14;
  for (let y = wCy - wR - 3; y <= wCy + wR + 3; y++) {
    for (let x = cx - wR - 3; x <= cx + wR + 3; x++) {
      const d = Math.hypot(x - cx, y - wCy);
      if (d <= wR + 2.6 && d > wR - 0.5) {
        const v = clamp(0.66 - (x - cx + y - wCy) * 0.02, 0.1, 0.96);
        setPx(x, y, shade(R_GOLD, v, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Bottom plinth step
  for (let y = 144; y <= 148; y++) {
    for (let x = cx - 42; x <= cx + 42; x++) {
      const v = y === 144 ? 0.78 : y === 148 ? 0.16 : 0.44;
      setPx(x, y, drawStone(x, y, 4, 12, v, 0.14));
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 108 ? OUT_D : y < 62 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    const flicker = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 16));

    // Round star-shaped blue-glowing pane (cx, wCy=96)
    for (let y = wCy - 13; y <= wCy + 13; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const dx = x - cx, dy = y - wCy;
        const r = Math.hypot(dx, dy);
        if (r > 13) continue;
        // 5-point star mask inside dark blue glass
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const starR = 5.4 + 4.8 * Math.pow(0.5 + 0.5 * Math.cos(ang * 5), 1.6);
        const d = BAYER[y & 3][x & 3] / 16;
        let v;
        if (r <= starR) {
          v = 0.72 + (1 - r / starR) * 0.25 + flicker * 0.10;
        } else {
          v = 0.22 + (1 - r / 13) * 0.34 + flicker * 0.08;
        }
        data[y * S + x] = shade(R_LAMP, clamp(v, 0.05, 0.99), d);
      }
    }

    // Floating pulsing purple crystal atop spire (y ~ 15..20)
    const cryY = Math.round(15 - pulse * 2.5);
    // Dithered opaque purple aura halo around crystal
    const haloR = Math.round(9 + pulse * 5);
    for (let y = Math.max(4, cryY - haloR); y <= Math.min(S - 4, cryY + haloR); y++) {
      for (let x = cx - haloR; x <= cx + haloR; x++) {
        const dist = Math.hypot(x - cx, y - cryY) / haloR;
        if (dist >= 1) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        if ((1 - dist) * (0.48 + pulse * 0.36) > d + 0.18 && !data[y * S + x]) {
          data[y * S + x] = dist < 0.45 ? R_CRYS[4] : dist < 0.75 ? R_CRYS[3] : R_CRYS[2];
        }
      }
    }
    // Faceted diamond purple crystal body
    for (let dy = -7; dy <= 7; dy++) {
      const hw = Math.round((1 - Math.abs(dy) / 7.5) * 4.8);
      for (let dx = -hw; dx <= hw; dx++) {
        const y = cryY + dy, x = cx + dx;
        if (y < 4 || y >= S - 4) continue;
        const facet = dx < 0 && dy < 0 ? 0.94 : dx < 0 ? 0.72 : dy < 0 ? 0.56 : 0.30;
        const v = clamp(facet + pulse * 0.18, 0.12, 0.99);
        data[y * S + x] = shade(R_CRYS, v, BAYER[y & 3][x & 3] / 16);
      }
    }
    // Tiny orbiting sparkle motes around crystal
    for (let k = 0; k < 3; k++) {
      const a = t * (Math.PI * 2 / 48) + k * 2.09;
      const sx = Math.round(cx + Math.cos(a) * 11);
      const sy = Math.round(cryY + Math.sin(a) * 5);
      if (sy >= 5 && sy < S - 5) {
        data[sy * S + sx] = R_CRYS[5];
        if (Math.sin(a * 2) > 0) {
          data[sy * S + sx - 1] = R_CRYS[4]; data[sy * S + sx + 1] = R_CRYS[4];
          data[(sy - 1) * S + sx] = R_CRYS[4]; data[(sy + 1) * S + sx] = R_CRYS[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wizard_tower_hi;
},
function(){
const guild_hall_hi = (() => {
  // 冒険者ギルド会館　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#421122", "#69182e", "#942237", "#c22d3e", "#e8514d", "#ff8c78"], 10);
  const R_PLASTER = makeRamp(["#7a6868", "#a3918e", "#c9b8b2", "#e8ded8", "#f7f3ee"], 8);
  const R_WOOD = makeRamp(["#2c1417", "#4d231f", "#733928", "#9c5634", "#c77846"], 8);
  const R_STONE = makeRamp(["#2e2a3c", "#4b465e", "#6f6d87", "#9a9ab3", "#c5cad9"], 8);
  const R_PANE = makeRamp(["#11223b", "#1e456e", "#2d7bb0", "#62c0ed", "#c7f2ff"], 8);
  const R_WARM = makeRamp(["#8c3818", "#d47324", "#f7b538", "#fff099"], 6);
  const R_SMOKE = makeRamp(["#828da6", "#adb7cc", "#d4dce8", "#f2f6fc", "#ffffff"], 6);
  const R_GOLD = makeRamp(["#703a14", "#b8741e", "#ffca4d", "#fff4ab"], 6);
  const OUT_D = hex("#22121d"), OUT_M = hex("#452126"), OUT_L = hex("#7a2e34");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 80;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Right-side stone chimney behind roof (x=108..126, y=38..74)
  for (let y = 38; y <= 76; y++) {
    const cap = y <= 43;
    const x0 = cap ? 105 : 107, x1 = cap ? 127 : 125;
    for (let x = x0; x <= x1; x++) {
      const row = Math.floor(y / 6), py = y % 6;
      const sx = (x + ((row & 1) ? 5 : 0)) % 10;
      let v = cap ? (y < 40 ? 0.84 : 0.42) : 0.54 - (x - 107) * 0.015 + (hash2(Math.floor(x / 10), row) - 0.5) * 0.14;
      if (py === 0 || sx === 0) v -= 0.24;
      setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Two-story half-timbered plaster main building (x=28..132, y=72..140)
  for (let y = 72; y <= 140; y++) {
    for (let x = 28; x <= 132; x++) {
      // Slight wider overhang on 2nd floor
      if (y > 106 && (x < 31 || x > 129)) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.12;
      let pv = 0.84 - (x - 28) * 0.0018 + mott;
      if (y < 78 || (y > 104 && y < 109)) pv -= 0.20;
      // Timber half-framing beams
      const isCorner = (x <= 34 || x >= 126);
      const isMidBeam = (y >= 103 && y <= 107) || (y >= 72 && y <= 75);
      const isPost = (x >= 59 && x <= 63) || (x >= 97 && x <= 101);
      const isDiagL = y < 104 && x > 34 && x < 59 && Math.abs((x - 34) - (103 - y) * 0.85) < 2.2;
      const isDiagR = y < 104 && x > 101 && x < 126 && Math.abs((126 - x) - (103 - y) * 0.85) < 2.2;
      if (isCorner || isMidBeam || isPost || isDiagL || isDiagR) {
        const woodGrain = (snoise(x * 0.45, y * 0.15) - 0.5) * 0.14;
        setPx(x, y, shade(R_WOOD, clamp(0.46 + woodGrain + (y === 103 ? 0.14 : 0), 0.06, 0.92), d));
      } else {
        setPx(x, y, shade(R_PLASTER, clamp(pv, 0.10, 0.98), d));
      }
    }
  }

  // Steep red-tiled triangular pitched roof (peak at cx=80, y=30, down to y=74)
  for (let y = 30; y <= 75; y++) {
    const t = (y - 30) / 45;
    const hw = Math.round(6 + t * 56);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = x - cx;
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 30) / 6), py = (y - 30) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.62 - (dx / 65) * 0.24 + (hash2(tx, row) - 0.5) * 0.12;
      if (py === 5 || px === 0) v -= 0.26;
      if (py === 0) v += 0.14;
      // Front gable triangle timber fascia & cream infill
      if (y > 42 && Math.abs(dx) < hw - 8) {
        const mott = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.1;
        // Center attic timber cross + round emblem
        if (Math.hypot(dx, y - 59) <= 7.5) {
          setPx(x, y, Math.hypot(dx, y - 59) > 5.8 ? R_GOLD[2] : shade(R_PANE, 0.56 - (dx + y - 59) * 0.04, d));
        } else if (Math.abs(dx) <= 2 || (y >= 68 && y <= 71)) {
          setPx(x, y, R_WOOD[3]);
        } else {
          setPx(x, y, shade(R_PLASTER, clamp(0.82 + mott - (y > 42 && Math.abs(dx) > hw - 13 ? 0.18 : 0), 0.1, 0.96), d));
        }
      } else {
        setPx(x, y, shade(R_ROOF, clamp(v, 0.06, 0.96), d));
      }
    }
  }
  // Golden roof peak crest finial
  for (let y = 26; y <= 31; y++) {
    setPx(cx, y, y < 29 ? R_GOLD[3] : R_GOLD[2]);
    if (y === 28) { setPx(cx - 1, y, R_GOLD[2]); setPx(cx + 1, y, R_GOLD[2]); }
  }

  // Symmetric panes (2nd floor 3 panes + ground floor 2 panes flanking arched door)
  function drawPane(x0, y0, x1, y1, warm) {
    for (let y = y0 - 2; y <= y1 + 3; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const d = BAYER[y & 3][x & 3] / 16;
        if (y > y1) {
          setPx(x, y, shade(R_STONE, y === y1 + 1 ? 0.86 : 0.42, d));
        } else if (x < x0 || x > x1 || y < y0) {
          setPx(x, y, R_WOOD[2]);
        } else {
          const mid = x === ((x0 + x1) >> 1) || y === ((y0 + y1) >> 1);
          if (mid) setPx(x, y, R_WOOD[3]);
          else if (warm) {
            const g = 1 - Math.hypot((x - (x0 + x1) / 2) / 10, (y - (y0 + y1) / 2) / 10);
            setPx(x, y, shade(R_WARM, clamp(0.45 + g * 0.52, 0.1, 0.98), d));
          } else {
            const sheen = ((x - x0) + (y - y0)) % 9 < 3 ? 0.30 : 0;
            setPx(x, y, shade(R_PANE, clamp(0.46 + sheen + (y1 - y) * 0.015, 0.08, 0.96), d));
          }
        }
      }
    }
  }
  drawPane(40, 81, 53, 95, true);
  drawPane(72, 81, 88, 95, true);
  drawPane(107, 81, 120, 95, false);
  drawPane(41, 114, 54, 128, true);
  drawPane(106, 114, 119, 128, true);

  // Arched wooden main entrance door (x=70..90, y=113..140)
  for (let y = 111; y <= 140; y++) {
    for (let x = 67; x <= 93; x++) {
      const dx = x - cx;
      const inDoor = Math.abs(dx) <= 9 && (y >= 121 || Math.hypot(dx, y - 121) <= 9);
      const inFrame = Math.abs(dx) <= 12 && (y >= 120 || Math.hypot(dx, y - 121) <= 12);
      if (inDoor) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        const brace = (y === 125 || y === 134) ? -0.14 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.54 + plank + brace, 0.08, 0.92), BAYER[y & 3][x & 3] / 16));
        if (dx === 5 && y >= 127 && y <= 129) setPx(x, y, R_GOLD[2]);
      } else if (inFrame) {
        setPx(x, y, shade(R_STONE, dx < 0 ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Stone foundation plinth & front steps
  for (let y = 138; y <= 146; y++) {
    for (let x = 28; x <= 132; x++) {
      const row = Math.floor(y / 5), py = y % 5;
      const sx = (x + (row & 1) * 7) % 14;
      let v = y <= 139 ? 0.78 : y >= 145 ? 0.20 : 0.48;
      if (py === 0 || sx === 0) v -= 0.22;
      setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Iron bracket above front door for hanging shield sign
  for (let y = 101; y <= 109; y++) setPx(cx, y, R_STONE[1]);
  for (let x = cx - 4; x <= cx + 4; x++) setPx(x, 108, R_STONE[2]);

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 124 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute shield-shaped emblem sign (16x18)
  const sw = 18, sh = 20;
  const shieldBuf = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const dx = i - 8.5, dy = j - 3;
      const halfW = j < 10 ? 7.2 : 7.2 * Math.max(0, 1 - Math.pow((j - 10) / 8.5, 1.5));
      if (j < 2 || j > 18 || Math.abs(dx) > halfW) continue;
      const border = j <= 3 || Math.abs(dx) > halfW - 1.8 || j >= 16;
      if (border) {
        shieldBuf[j * sw + i] = shade(R_GOLD, clamp(0.72 - dx * 0.04, 0.15, 0.96), BAYER[j & 3][i & 3] / 16);
      } else if (Math.abs(dx) < 1.3 && j >= 6 && j <= 13 || Math.abs(j - 9) < 1.3 && Math.abs(dx) < 4) {
        shieldBuf[j * sw + i] = R_GOLD[3]; // crossed sword/crest symbol (no text!)
      } else {
        shieldBuf[j * sw + i] = shade(R_PANE, clamp(0.45 - dy * 0.02, 0.1, 0.8), BAYER[j & 3][i & 3] / 16);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Gentle rising white smoke rings from chimney (x~116, y=38 upward to y=8)
    for (let r = 0; r < 3; r++) {
      const prog = ((t + r * 16) % 48) / 48;
      const ry = Math.round(35 - prog * 24);
      const rx = Math.round(116 + Math.sin(prog * 4.5 + r) * 3.5 + prog * 6);
      const rad = 3.5 + prog * 6.5;
      const fade = 1 - prog * 0.82;
      for (let y = Math.max(5, Math.floor(ry - rad)); y <= Math.min(39, Math.ceil(ry + rad)); y++) {
        for (let x = Math.max(6, Math.floor(rx - rad)); x <= Math.min(S - 6, Math.ceil(rx + rad)); x++) {
          const dist = Math.hypot((x - rx) * 0.85, (y - ry) * 1.2) / rad;
          if (dist > 1 || dist < 0.25 + prog * 0.28) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - Math.abs(dist - 0.65) * 2.2) * fade > d * 0.88) {
            data[y * S + x] = shade(R_SMOKE, clamp(0.42 + (ry - y) * 0.08 + fade * 0.3, 0.1, 0.98), d);
          }
        }
      }
    }

    // Swaying shield sign under front door beam
    const ang = Math.sin(t * (Math.PI * 2 / 48)) * 0.14;
    const co = Math.cos(ang), si = Math.sin(ang);
    const pivX = cx, pivY = 108;
    for (let ty = 107; ty <= 130; ty++) {
      for (let tx = cx - 14; tx <= cx + 14; tx++) {
        const dxp = tx - pivX, dyp = ty - pivY;
        const sx = Math.round(co * dxp + si * dyp + 8.5);
        const sy = Math.round(-si * dxp + co * dyp + 1);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const c = shieldBuf[sy * sw + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }
    data[pivY * S + pivX] = R_GOLD[2];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guild_hall_hi;
},
function(){
const blacksmith_shop_hi = (() => {
  // 鍛冶屋の工房　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STONE = makeRamp(["#221f30", "#3a374f", "#565370", "#767591", "#989ab5", "#c2c7db"], 10);
  const R_SLATE = makeRamp(["#1f2436", "#353d57", "#505d7d", "#7484a8", "#9eb0d1"], 8);
  const R_BRICK = makeRamp(["#3e1b1f", "#66282a", "#913b35", "#bf5642", "#e37e58"], 8);
  const R_WOOD = makeRamp(["#2e161a", "#522820", "#7a3f29", "#a35e36"], 6);
  const R_FIRE = makeRamp(["#5c121f", "#b8252b", "#eb5e28", "#ffa834", "#fff49c"], 8);
  const R_SMOKE = makeRamp(["#444056", "#6b6e87", "#9da6bf", "#cfd7e8"], 6);
  const R_IRON = makeRamp(["#1b1f2e", "#364059", "#60708f", "#9fb0cc", "#d4e0f2"], 6);
  const OUT_D = hex("#1b1521"), OUT_M = hex("#362b3b"), OUT_L = hex("#585a73");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function stoneWall(x, y, rowH, bw, baseL) {
    const row = Math.floor(y / rowH), py = y % rowH;
    const sx = (x + ((row & 1) ? (bw >> 1) : 0)) % bw;
    const colIdx = Math.floor((x + ((row & 1) ? (bw >> 1) : 0)) / bw);
    let v = baseL + (hash2(colIdx, row) - 0.5) * 0.14 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
    if (py === 0 || sx === 0) v -= 0.26;
    else if (py === 1) v += 0.10;
    return shade(R_STONE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16);
  }

  // Tall heavy stone forge chimney stack on right side (x=96..134, y=38..142)
  for (let y = 38; y <= 142; y++) {
    const cap = y <= 46;
    const x0 = cap ? 93 : (y > 90 ? 94 : 97);
    const x1 = cap ? 135 : (y > 90 ? 138 : 131);
    for (let x = x0; x <= x1; x++) {
      let l = 0.52 - (x - 96) * 0.008;
      if (cap) l = y < 42 ? 0.78 : y === 46 ? 0.20 : 0.48;
      // Iron reinforcement bands around chimney
      if (y === 60 || y === 61 || y === 78 || y === 79) {
        const rivet = x % 9 === 0;
        setPx(x, y, rivet ? R_IRON[4] : R_IRON[1]);
      } else {
        setPx(x, y, stoneWall(x, y, 7, 12, l));
      }
    }
  }

  // Main low stone workshop body on left-center (x=22..96, y=82..142)
  for (let y = 82; y <= 142; y++) {
    for (let x = 22; x <= 96; x++) {
      let l = 0.54 - (x - 22) * 0.003;
      if (y < 88) l -= 0.18;
      setPx(x, y, stoneWall(x, y, 8, 13, l));
    }
  }

  // Slanted lean-to slate roof sloping from chimney down-left!
  for (let y = 52; y <= 88; y++) {
    const topX = Math.round(98 - (y - 52) * 2.25);
    const x0 = Math.max(15, topX);
    for (let x = x0; x <= 99; x++) {
      const slopeY = 86 - (x - 16) * 0.41;
      if (y < slopeY - 3 || y > slopeY + 12) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      if (y > slopeY + 7) {
        setPx(x, y, shade(R_SLATE, y > slopeY + 9 ? 0.16 : 0.36, d));
      } else {
        const row = Math.floor((y - slopeY) / 5);
        const stag = (row & 1) ? 5 : 0;
        const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
        let v = 0.62 - (x - 16) * 0.002 + (hash2(tx, row + 10) - 0.5) * 0.14;
        if (Math.abs((y - slopeY) % 5) < 0.9 || px === 0) v -= 0.24;
        setPx(x, y, shade(R_SLATE, clamp(v, 0.06, 0.96), d));
      }
    }
  }
  // Sturdy wooden overhang fascia edge
  for (let x = 16; x <= 98; x++) {
    const sy = Math.round(86 - (x - 16) * 0.41 + 9);
    for (let dy = 0; dy <= 3; dy++) {
      if (sy + dy <= 95 && sy + dy >= 56) setPx(x, sy + dy, R_WOOD[dy === 0 ? 3 : 1]);
    }
  }

  // Left workshop arched wooden door (x=31..55, y=104..142)
  for (let y = 102; y <= 142; y++) {
    for (let x = 28; x <= 58; x++) {
      const dx = x - 43;
      const inDoor = Math.abs(dx) <= 10 && (y >= 112 || Math.hypot(dx, y - 112) <= 10);
      const inTrim = Math.abs(dx) <= 13 && (y >= 110 || Math.hypot(dx, y - 112) <= 13);
      if (inDoor) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        const strap = (y === 120 || y === 121 || y === 133 || y === 134);
        if (strap) setPx(x, y, R_IRON[dx === 7 ? 4 : 1]);
        else setPx(x, y, shade(R_WOOD, clamp(0.56 + plank, 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
      } else if (inTrim) {
        setPx(x, y, stoneWall(x, y, 6, 8, dx < 0 ? 0.68 : 0.36));
      }
    }
  }

  // Small workshop tool shutter / grate pane (x=66..85, y=104..122)
  for (let y = 102; y <= 124; y++) {
    for (let x = 64; x <= 87; x++) {
      if (y === 123 || y === 124 || x <= 65 || x >= 86 || y <= 103) {
        setPx(x, y, R_WOOD[y <= 103 ? 3 : 1]);
      } else {
        const bar = x === 72 || x === 79 || y === 113;
        setPx(x, y, bar ? R_IRON[2] : R_SLATE[0]);
      }
    }
  }

  // Heavy iron-rimmed protruding forge furnace hearth on right (x=96..139, y=98..142)
  for (let y = 96; y <= 142; y++) {
    for (let x = 96; x <= 140; x++) {
      const dx = x - 118;
      const inMouth = Math.abs(dx) <= 15 && (y >= 115 || Math.hypot(dx, y - 115) <= 15);
      const inBrick = Math.abs(dx) <= 19 && (y >= 113 || Math.hypot(dx, y - 115) <= 19);
      if (inMouth) {
        setPx(x, y, hex("#1a0e16"));
      } else if (inBrick) {
        const ang = y < 115 ? Math.atan2(y - 115, dx) : (dx < 0 ? Math.PI : 0);
        const seam = y < 115 ? Math.abs(((ang + Math.PI) % 0.38) - 0.19) > 0.16 : (y % 5 === 0);
        let v = 0.62 - dx * 0.01 - (seam ? 0.25 : 0);
        setPx(x, y, shade(R_BRICK, clamp(v, 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
      } else if (y >= 134) {
        // Hearth apron stone ledge
        setPx(x, y, stoneWall(x, y, 5, 10, 0.64 - (y - 134) * 0.04));
      }
    }
  }
  // Small iron anvil silhouette sitting on hearth apron ledge outside left
  for (let y = 132; y <= 142; y++) {
    for (let x = 70; x <= 88; x++) {
      const top = y <= 135 && x >= 70 && x <= 88;
      const waist = y > 135 && y <= 139 && x >= 76 && x <= 83;
      const foot = y > 139 && x >= 73 && x <= 86;
      if (top || waist || foot) {
        setPx(x, y, shade(R_IRON, y <= 133 ? 0.92 : y <= 135 ? 0.66 : 0.28, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Stone base plinth
  for (let y = 141; y <= 147; y++) {
    for (let x = 18; x <= 144; x++) {
      const v = y <= 142 ? 0.72 : y >= 146 ? 0.18 : 0.44;
      setPx(x, y, stoneWall(x, y, 4, 14, v));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 128 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 12));
    const flicker = 0.5 + 0.5 * Math.cos(t * (Math.PI * 2 / 8));

    // Flickering forge embers and leaping fire inside furnace mouth (cx=118, y=104..134)
    for (let y = 102; y <= 134; y++) {
      for (let x = 103; x <= 133; x++) {
        const dx = x - 118;
        if (y < 115 && Math.hypot(dx, y - 115) > 15) continue;
        const coalY = 134 - y;
        const wave = Math.sin(dx * 0.28 + t * 0.55) * 4.5 + Math.cos(dx * 0.45 - t * 0.4) * 3.0;
        const flameH = 14 + pulse * 6 + wave - Math.abs(dx) * 0.35;
        const d = BAYER[y & 3][x & 3] / 16;
        if (coalY <= flameH) {
          const v = clamp(1.0 - (coalY / Math.max(4, flameH)) * 0.72 + flicker * 0.14 - Math.abs(dx) * 0.012, 0.10, 0.99);
          data[y * S + x] = shade(R_FIRE, v, d);
        } else if (coalY <= flameH + 8) {
          // Warm glowing soot inside arch roof
          const g = (1 - (coalY - flameH) / 8) * (0.45 + pulse * 0.2);
          if (g > d) data[y * S + x] = R_FIRE[1];
        }
      }
    }
    // Glowing dark red coals at very bottom
    for (let x = 104; x <= 132; x += 2) {
      data[133 * S + x] = (x + t) % 4 < 2 ? R_FIRE[3] : R_FIRE[2];
    }

    // Dithered opaque smoke clouds drifting up from chimney (x~114, y=38 -> y=6)
    for (let p = 0; p < 4; p++) {
      const prog = ((t + p * 12) % 48) / 48;
      const sy = Math.round(35 - prog * 24);
      const sx = Math.round(114 + Math.sin(prog * 5 + p) * 4 + prog * 10);
      const rad = 5 + prog * 7.5;
      for (let y = Math.max(5, Math.floor(sy - rad)); y <= Math.min(39, Math.ceil(sy + rad)); y++) {
        for (let x = Math.max(6, Math.floor(sx - rad)); x <= Math.min(S - 6, Math.ceil(sx + rad)); x++) {
          const dist = Math.hypot((x - sx) * 0.9, y - sy) / rad;
          if (dist > 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * (1 - prog * 0.55) > d * 0.85) {
            data[y * S + x] = shade(R_SMOKE, clamp(0.32 + (sy - y) * 0.08 + (1 - prog) * 0.3, 0.08, 0.96), d);
          }
        }
      }
    }
    // Rising bright orange ember sparks above chimney
    for (let k = 0; k < 5; k++) {
      const prog = ((t * 1.4 + k * 9.6) % 48) / 48;
      const ex = Math.round(113 + Math.sin(prog * 9 + k * 2.1) * 9 + prog * 6);
      const ey = Math.round(36 - prog * 27);
      if (ey > 5 && ey < 39 && ex > 6 && ex < S - 6) {
        data[ey * S + ex] = prog < 0.45 ? R_FIRE[4] : R_FIRE[3];
        if (prog < 0.25) data[(ey + 1) * S + ex] = R_FIRE[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blacksmith_shop_hi;
},
function(){
const tavern_inn_hi = (() => {
  // 酒場兼宿屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#3e1b26", "#66282e", "#8f3b38", "#b8553b", "#db7a4a", "#f2ae6f"], 10);
  const R_PLASTER = makeRamp(["#7d6760", "#a88f80", "#cfb8a2", "#ebd8c3", "#fff0dc"], 8);
  const R_WOOD = makeRamp(["#2e1617", "#4d241d", "#753828", "#a35432", "#cc7a44"], 8);
  const R_STONE = makeRamp(["#362f3b", "#594e59", "#827478", "#b09e9b", "#d9cbc3"], 8);
  const R_WARM = makeRamp(["#8c3114", "#d46a1c", "#f5a627", "#ffdc59", "#fff7ba"], 8);
  const R_GOLD = makeRamp(["#6b3812", "#b5741d", "#e8b338", "#fff099"], 6);
  const OUT_D = hex("#24141d"), OUT_M = hex("#452124"), OUT_L = hex("#783a36");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 76;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Left stone chimney (x=34..50, y=18..58)
  for (let y = 18; y <= 58; y++) {
    const cap = y <= 23;
    const x0 = cap ? 31 : 34, x1 = cap ? 52 : 49;
    for (let x = x0; x <= x1; x++) {
      const row = Math.floor(y / 6), py = y % 6;
      const sx = (x + (row & 1) * 4) % 9;
      let v = cap ? (y < 20 ? 0.84 : 0.44) : 0.56 - (x - 34) * 0.015;
      if (py === 0 || sx === 0) v -= 0.24;
      setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Lower ground story (x=28..124, y=104..144) — slightly recessed beneath timbered overhang
  for (let y = 104; y <= 144; y++) {
    for (let x = 28; x <= 124; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const timber = x <= 34 || x >= 118 || (x >= 60 && x <= 64) || (x >= 88 && x <= 92) || y <= 107;
      if (timber) {
        const g = (snoise(x * 0.4, y * 0.14) - 0.5) * 0.14;
        setPx(x, y, shade(R_WOOD, clamp(0.46 + g - (y < 109 ? 0.14 : 0), 0.06, 0.92), d));
      } else if (y >= 131) {
        const row = Math.floor(y / 5), sx = (x + (row & 1) * 6) % 12;
        let v = 0.56 - (y - 131) * 0.025;
        if (y % 5 === 0 || sx === 0) v -= 0.22;
        setPx(x, y, shade(R_STONE, clamp(v, 0.08, 0.94), d));
      } else {
        const mott = (snoise(x * 0.15, y * 0.15) - 0.5) * 0.12;
        setPx(x, y, shade(R_PLASTER, clamp(0.82 - (x - 28) * 0.002 + mott, 0.1, 0.98), d));
      }
    }
  }

  // Overhanging upper half-timbered 2nd story (x=23..129, y=71..104)
  for (let y = 71; y <= 104; y++) {
    for (let x = 23; x <= 129; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const post = x <= 29 || x >= 123 || (x >= 52 && x <= 56) || (x >= 96 && x <= 100) || y >= 100 || y <= 74;
      const diag = (x > 29 && x < 52 && Math.abs((x - 29) - (100 - y) * 0.72) < 2.2) ||
                   (x > 100 && x < 123 && Math.abs((123 - x) - (100 - y) * 0.72) < 2.2);
      if (post || diag) {
        const g = (snoise(x * 0.42, y * 0.14) - 0.5) * 0.14;
        setPx(x, y, shade(R_WOOD, clamp(0.50 + g + (y === 100 ? 0.14 : 0), 0.06, 0.94), d));
      } else {
        const mott = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.12;
        setPx(x, y, shade(R_PLASTER, clamp(0.84 - (x - 23) * 0.0018 + mott, 0.12, 0.98), d));
      }
    }
  }

  // Warm terracotta shingled pitched roof (y=36..72) + central gable dormer (y=23..72)
  for (let y = 36; y <= 73; y++) {
    const t = (y - 36) / 37;
    const hw = Math.round(44 + t * 18);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 36) / 6), py = (y - 36) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.68 - ((x - cx) / 70) * 0.24 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.24;
      if (py === 0) v += 0.12;
      if (y <= 39) v = 0.80 - (y - 36) * 0.08; // top ridge beam
      setPx(x, y, shade(R_ROOF, clamp(v, 0.06, 0.96), d));
    }
  }

  // Central protruding dormer gable (peak at cx=76, y=22)
  for (let y = 22; y <= 71; y++) {
    const slopeHW = Math.round((y - 22) * 0.95);
    const roofHW = Math.min(27, slopeHW);
    if (y <= 50) {
      for (let x = cx - roofHW; x <= cx + roofHW; x++) {
        const dx = Math.abs(x - cx);
        const d = BAYER[y & 3][x & 3] / 16;
        if (dx >= roofHW - 5) {
          setPx(x, y, shade(R_ROOF, clamp(0.76 - (x - cx) * 0.015, 0.1, 0.96), d));
        } else {
          const mott = (snoise(x * 0.2, y * 0.2) - 0.5) * 0.12;
          setPx(x, y, shade(R_PLASTER, clamp(0.84 + mott, 0.12, 0.98), d));
        }
      }
    } else {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const timber = x <= cx - 19 || x >= cx + 19 || y === 50 || y === 51 || y >= 69;
        setPx(x, y, timber ? R_WOOD[2] : shade(R_PLASTER, 0.82 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.1, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Front arched wooden door (x=66..86, y=114..144)
  for (let y = 112; y <= 144; y++) {
    for (let x = 64; x <= 88; x++) {
      const dx = x - cx;
      const inDoor = Math.abs(dx) <= 9 && (y >= 121 || Math.hypot(dx, y - 121) <= 9);
      const inTrim = Math.abs(dx) <= 12 && (y >= 120 || Math.hypot(dx, y - 121) <= 12);
      if (inDoor) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        const brace = (y === 127 || y === 136) ? -0.12 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.56 + plank + brace, 0.08, 0.92), BAYER[y & 3][x & 3] / 16));
        if (dx === 5 && y === 130) setPx(x, y, R_GOLD[2]);
      } else if (inTrim) {
        setPx(x, y, R_WOOD[1]);
      }
    }
  }

  // Right side wrought-iron bracket supporting round swinging tavern sign (x=128..148, y=88..94)
  for (let x = 126; x <= 144; x++) {
    setPx(x, 86, R_STONE[1]);
    setPx(x, 87, R_STONE[2]);
  }
  for (let i = 0; i < 6; i++) {
    setPx(129 + i, 92 - i, R_STONE[1]);
  }

  // Stone curb foundation step
  for (let y = 143; y <= 148; y++) {
    for (let x = 25; x <= 127; x++) {
      let v = y === 143 ? 0.78 : y === 148 ? 0.18 : 0.46;
      if (x % 14 === 0) v -= 0.20;
      setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.94), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 120 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Round hanging tavern emblem sign (mug silhouette, no text)
  const sw = 24, sh = 26;
  const signBuf = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      if ((i === 11 || i === 12) && j < 6) {
        signBuf[j * sw + i] = R_STONE[1];
        continue;
      }
      const dx = i - 11.5, dy = j - 15;
      const r = Math.hypot(dx, dy);
      if (r <= 9.5) {
        if (r > 7.4) {
          signBuf[j * sw + i] = shade(R_GOLD, clamp(0.68 - (dx + dy) * 0.03, 0.12, 0.96), BAYER[j & 3][i & 3] / 16);
        } else {
          // Wooden ale mug icon centered inside sign
          const inMug = dx >= -3.5 && dx <= 2.5 && dy >= -2.5 && dy <= 4;
          const inFoam = dy >= -4 && dy < -2 && dx >= -3.8 && dx <= 2.8;
          const inHandle = dx > 2.5 && dx <= 5 && dy >= -1.2 && dy <= 2.5 && (dx > 4 || Math.abs(dy - 0.6) > 0.9);
          if (inFoam) signBuf[j * sw + i] = hex("#fff7e0");
          else if (inMug || inHandle) signBuf[j * sw + i] = R_GOLD[2];
          else signBuf[j * sw + i] = R_WOOD[1];
        }
      }
    }
  }

  function drawLitPane(x0, y0, x1, y1, flick, cross = true) {
    for (let y = y0 - 2; y <= y1 + 3; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (y > y1) {
          data[y * S + x] = y === y1 + 1 ? R_WOOD[4] : R_WOOD[1];
        } else if (x < x0 || x > x1 || y < y0) {
          data[y * S + x] = R_WOOD[1];
        } else if (cross && (x === ((x0 + x1) >> 1) || y === ((y0 + y1) >> 1))) {
          data[y * S + x] = R_WOOD[2];
        } else {
          const g = 1 - Math.hypot((x - (x0 + x1) / 2) / ((x1 - x0) * 0.65), (y - (y0 + y1) / 2) / ((y1 - y0) * 0.65));
          const v = clamp(0.45 + g * 0.45 + flick * 0.16, 0.1, 0.99);
          data[y * S + x] = shade(R_WARM, v, BAYER[y & 3][x & 3] / 16);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const flick1 = Math.sin(t * (Math.PI * 2 / 12)) * 0.5 + 0.5;
    const flick2 = Math.cos(t * (Math.PI * 2 / 16) + 0.8) * 0.5 + 0.5;

    // Glowing orange panes on 2nd floor gable & ground floor lattice
    drawLitPane(68, 48, 84, 62, flick1);
    drawLitPane(34, 80, 46, 94, flick2);
    drawLitPane(106, 80, 118, 94, flick1);
    drawLitPane(39, 113, 55, 127, flick1);
    drawLitPane(97, 113, 113, 127, flick2);

    // Subtle round lantern hanging next to right bracket swaying gently
    const ang = Math.sin(t * (Math.PI * 2 / 48)) * 0.18;
    const co = Math.cos(ang), si = Math.sin(ang);
    const pivX = 141, pivY = 88;
    for (let ty = 86; ty <= 118; ty++) {
      for (let tx = 124; tx <= 156; tx++) {
        const dxp = tx - pivX, dyp = ty - pivY;
        const sx = Math.round(co * dxp + si * dyp + 11.5);
        const sy = Math.round(-si * dxp + co * dyp + 1);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const c = signBuf[sy * sw + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }
    data[pivY * S + pivX] = R_GOLD[2];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tavern_inn_hi;
},
function(){
const alchemy_shop_hi = (() => {
  // 魔法薬屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#221236", "#382057", "#563280", "#7c4aa8", "#a973d4", "#d9aef5"], 10);
  const R_WALL = makeRamp(["#827285", "#ad9bad", "#d4c3cf", "#eddce3", "#fff2e8"], 8);
  const R_STONE = makeRamp(["#2e2a3c", "#4b4761", "#6f6d8a", "#9ea0b6", "#c5cad9"], 8);
  const R_WOOD = makeRamp(["#2e181d", "#522a24", "#7a422e", "#a86240", "#d48d59"], 8);
  const R_GLASS = makeRamp(["#10303d", "#1f6170", "#3a9da8", "#7bdbe0", "#ccfaff"], 8);
  const R_SMOKE = makeRamp(["#2c5947", "#4d8c70", "#78bd96", "#abe3bc", "#dcf7e1"], 6);
  const R_GOLD = makeRamp(["#734014", "#b8741e", "#de982b", "#fff099"], 6);
  const OUT_D = hex("#241428"), OUT_M = hex("#452754"), OUT_L = hex("#6d4685");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 78;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Crooked stone chimney on right side!
  for (let y = 32; y <= 78; y++) {
    const t = (78 - y) / 46;
    const bend = Math.round(Math.pow(t, 1.5) * 9);
    const cap = y <= 38;
    const x0 = 104 + bend - (cap ? 3 : 0);
    const x1 = 120 + bend + (cap ? 3 : 0);
    for (let x = x0; x <= x1; x++) {
      const row = Math.floor(y / 6), sx = (x + (row & 1) * 4) % 9;
      let v = cap ? (y < 35 ? 0.84 : 0.44) : 0.56 - (x - x0) * 0.015;
      if (y % 6 === 0 || sx === 0) v -= 0.24;
      setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Main plaster shop body (x=28..128, y=76..142)
  for (let y = 76; y <= 142; y++) {
    for (let x = 28; x <= 128; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.12;
      let v = 0.84 - (x - 28) * 0.002 + mott;
      if (y < 84) v -= 0.22; // deep roof overhang shadow
      if (x <= 32 || x >= 124) {
        setPx(x, y, shade(R_WOOD, 0.40 + mott, d));
      } else {
        setPx(x, y, shade(R_WALL, clamp(v, 0.10, 0.98), d));
      }
    }
  }

  // Lower stone foundation wainscot & curb
  for (let y = 132; y <= 146; y++) {
    for (let x = 26; x <= 130; x++) {
      const row = Math.floor(y / 5), sx = (x + (row & 1) * 6) % 12;
      let v = y <= 133 ? 0.78 : y >= 145 ? 0.20 : 0.48 - (y - 133) * 0.012;
      if (y % 5 === 0 || sx === 0) v -= 0.22;
      setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Steep purple ceramic tile pitched roof (peak at cx=78, y=28, flares to x=20..136 at y=79)
  for (let y = 28; y <= 79; y++) {
    const t = (y - 28) / 51;
    const hw = Math.round(5 + Math.pow(t, 1.12) * 53);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 28) / 6), py = (y - 28) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.64 - nx * 0.26 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.25;
      if (py === 0) v += 0.14;
      // Scalloped eaves trim
      if (y >= 76) {
        const arc = Math.sin((x - (cx - hw)) * 0.45);
        v = arc > 0 ? 0.78 : 0.24;
      }
      setPx(x, y, shade(R_ROOF, clamp(v, 0.05, 0.96), d));
    }
  }
  // Cute brass crescent/star finial at roof tip
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.hypot(dx, dy) <= 3.1 && Math.hypot(dx - 1.2, dy - 0.3) >= 2.2) {
      setPx(cx + dx, 25 + dy, dy < 0 ? R_GOLD[3] : R_GOLD[2]);
    }
  }

  // Left wooden arched shop door (x=38..62, y=97..142)
  for (let y = 95; y <= 142; y++) {
    for (let x = 35; x <= 65; x++) {
      const dx = x - 50;
      const inDoor = Math.abs(dx) <= 10 && (y >= 106 || Math.hypot(dx, y - 106) <= 10);
      const inTrim = Math.abs(dx) <= 13 && (y >= 104 || Math.hypot(dx, y - 106) <= 13);
      if (inDoor) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        const smallPane = Math.hypot(dx, y - 109) <= 4.5;
        if (smallPane) setPx(x, y, shade(R_GLASS, 0.72 - (dx + y - 109) * 0.05, BAYER[y & 3][x & 3] / 16));
        else setPx(x, y, shade(R_WOOD, clamp(0.56 + plank, 0.08, 0.92), BAYER[y & 3][x & 3] / 16));
        if (dx === 6 && y === 123) setPx(x, y, R_GOLD[3]);
      } else if (inTrim) {
        setPx(x, y, R_WOOD[1]);
      }
    }
  }

  // Rounded protruding wooden bay display showcase (x=72..120, y=90..130)
  for (let y = 89; y <= 130; y++) {
    for (let x = 72; x <= 120; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const bx = x - 96, by = y - 109;
      const rounded = Math.hypot(bx * 0.88, by * 1.15);
      if (rounded > 22) continue;
      if (rounded > 18.8) {
        setPx(x, y, shade(R_WOOD, clamp(0.66 - (bx + by) * 0.015, 0.14, 0.94), d));
      } else {
        // Cool aqua display glass backdrop
        const sheen = (bx + by) % 11 < 3 ? 0.24 : 0;
        setPx(x, y, shade(R_GLASS, clamp(0.32 + sheen + (126 - y) * 0.01, 0.06, 0.85), d));
      }
    }
  }
  // Wooden display shelf inside bay showcase
  for (let x = 78; x <= 114; x++) {
    if (Math.hypot((x - 96) * 0.88, 6 * 1.15) <= 18.8) {
      setPx(x, 114, R_WOOD[4]); setPx(x, 115, R_WOOD[2]); setPx(x, 116, R_WOOD[0]);
    }
  }

  // Draw cute glass potion bottles sitting on shelf (red, cyan-blue, lime-green)
  const bottles = [
    { bx: 84, col: [hex("#7a1d28"), hex("#e3494a"), hex("#ff9e94")] },
    { bx: 96, col: [hex("#164a80"), hex("#3a9ef0"), hex("#dcf7ff")] },
    { bx: 108, col: [hex("#206340"), hex("#47c979"), hex("#ddffdf")] }
  ];
  for (const bt of bottles) {
    // Round flask belly
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 22) {
        const y = 109 + dy, x = bt.bx + dx;
        setPx(x, y, dy < 0 && dx < 0 ? bt.col[2] : dx > 1 || dy > 2 ? bt.col[0] : bt.col[1]);
      }
    }
    // Neck + cork
    for (let y = 101; y <= 104; y++) {
      setPx(bt.bx - 1, y, y < 103 ? R_GOLD[2] : R_GLASS[4]);
      setPx(bt.bx, y, y < 103 ? R_GOLD[3] : R_GLASS[4]);
      setPx(bt.bx + 1, y, y < 103 ? R_GOLD[1] : R_GLASS[3]);
    }
  }
  // Wooden shelf corbel under bay showcase
  for (let y = 128; y <= 134; y++) {
    const hw = Math.round(14 - (y - 128) * 1.4);
    for (let x = 96 - hw; x <= 96 + hw; x++) {
      setPx(x, y, shade(R_WOOD, y === 128 ? 0.68 : 0.28, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 122 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Pale green smoke rings puffing out of crooked chimney (x~121, y=31 -> y=8)
    for (let r = 0; r < 3; r++) {
      const prog = ((t + r * 16) % 48) / 48;
      const ry = Math.round(30 - prog * 21);
      const rx = Math.round(121 + Math.sin(prog * 4 + r) * 3.5 + prog * 7);
      const rad = 3.2 + prog * 5.8;
      const fade = 1 - prog * 0.72;
      for (let y = Math.max(5, Math.floor(ry - rad)); y <= Math.min(35, Math.ceil(ry + rad)); y++) {
        for (let x = Math.max(6, Math.floor(rx - rad)); x <= Math.min(S - 6, Math.ceil(rx + rad)); x++) {
          const dist = Math.hypot((x - rx) * 0.85, (y - ry) * 1.25) / rad;
          if (dist > 1 || dist < 0.25 + prog * 0.28) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - Math.abs(dist - 0.65) * 2.2) * fade > d * 0.85) {
            data[y * S + x] = shade(R_SMOKE, clamp(0.4 + fade * 0.4 + (ry - y) * 0.06, 0.1, 0.98), d);
          }
        }
      }
    }

    // Sequential twinkling star sparkles on potion bottles!
    for (let i = 0; i < bottles.length; i++) {
      const phase = ((t - i * 16) + 48) % 48;
      if (phase < 10) {
        const len = phase < 5 ? phase + 1 : 10 - phase;
        const bx = bottles[i].bx - 2, by = 106;
        const col = hex("#ffffff");
        data[by * S + bx] = col;
        for (let k = 1; k <= Math.min(4, len); k++) {
          data[by * S + bx - k] = bottles[i].col[2];
          data[by * S + bx + k] = bottles[i].col[2];
          data[(by - k) * S + bx] = bottles[i].col[2];
          data[(by + k) * S + bx] = bottles[i].col[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alchemy_shop_hi;
},
function(){
const weapon_shop_hi = (() => {
  // 武器屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#11152b", "#1f2a4d", "#324578", "#4d66a3", "#708ecc", "#a0bae8"], 10);
  const R_STONE = makeRamp(["#262436", "#403e57", "#5e5c78", "#7f7e9c", "#a3a4bf", "#c9cddf"], 10);
  const R_WOOD = makeRamp(["#2b161a", "#4d251e", "#783c28", "#a35733", "#cc7a44"], 8);
  const R_STEEL = makeRamp(["#252c40", "#465470", "#7689ab", "#aec0db", "#e6eefc"], 8);
  const R_GLASS = makeRamp(["#11243d", "#1d4c73", "#2f86b8", "#6ec8f0", "#c9f4ff"], 8);
  const R_GLOW = makeRamp(["#6b2b10", "#b85818", "#f29124", "#ffc844", "#fff7ba"], 8);
  const R_MOSS = makeRamp(["#26422c", "#3c6138", "#618f47"], 5);
  const OUT_D = hex("#161526"), OUT_M = hex("#2e304a"), OUT_L = hex("#4c5980");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Main grey ashlar stone building facade (x=36..138, y=76..142)
  for (let y = 76; y <= 142; y++) {
    for (let x = 36; x <= 138; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor(y / 8), py = y % 8;
      const stag = (row & 1) ? 7 : 0;
      const tx = Math.floor((x + stag) / 14), px = (x + stag) % 14;
      let v = 0.56 - (x - 36) * 0.002 + (hash2(tx, row) - 0.5) * 0.14 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
      if (y < 84) v -= 0.20;
      if (py === 0 || px === 0) v -= 0.26;
      else if (py === 1) v += 0.10;
      if (y > 128 && snoise(x * 0.17 + 4, y * 0.2) < 0.24) {
        setPx(x, y, shade(R_MOSS, 0.50, d));
      } else {
        setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.96), d));
      }
    }
  }

  // Slanted navy-blue shingled roof with dormer gable cap (y=26..78)
  for (let y = 26; y <= 78; y++) {
    const t = (y - 26) / 52;
    const x0 = Math.round(44 - t * 18);
    const x1 = Math.round(130 + t * 14);
    for (let x = x0; x <= x1; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 26) / 6), py = (y - 26) % 6;
      const stag = (row & 1) ? 6 : 0;
      const tx = Math.floor((x + stag) / 12), px = (x + stag) % 12;
      let v = 0.62 - ((x - 86) / 65) * 0.22 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.26;
      if (py === 0) v += 0.14;
      if (y <= 30) v = 0.80 - (y - 26) * 0.08;
      if (y >= 74) v = y === 74 ? 0.80 : 0.22; // crisp fascia rim
      // Decorative tiny stone dormer pane on roof slope
      if (x >= 80 && x <= 104 && y >= 43 && y <= 60) {
        const border = x <= 82 || x >= 102 || y <= 45 || y >= 58;
        setPx(x, y, border ? R_STEEL[1] : shade(R_GLASS, 0.50 - (x - 92) * 0.02 + (((x + y) % 8 < 2) ? 0.24 : 0), d));
      } else {
        setPx(x, y, shade(R_ROOF, clamp(v, 0.04, 0.96), d));
      }
    }
  }

  // Left wrought-iron horizontal sign bracket under eave (x=14..38, y=79..85)
  for (let x = 14; x <= 38; x++) {
    setPx(x, 81, R_STEEL[2]); setPx(x, 82, R_STEEL[0]);
  }
  for (let i = 0; i < 6; i++) setPx(35 - i, 83 + i, R_STEEL[1]);
  setPx(14, 80, R_STEEL[3]);

  // Right shop display pane showing crossed steel blades silhouette (x=88..126, y=94..122)
  for (let y = 92; y <= 125; y++) {
    for (let x = 86; x <= 128; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      if (y >= 122) {
        setPx(x, y, shade(R_STONE, y === 122 ? 0.86 : 0.36, d));
      } else if (x <= 88 || x >= 126 || y <= 94) {
        setPx(x, y, R_WOOD[y <= 94 ? 3 : 1]);
      } else {
        const sheen = ((x - 88) + (y - 94)) % 14 < 3 ? 0.28 : 0;
        setPx(x, y, shade(R_GLASS, clamp(0.28 + sheen + (122 - y) * 0.01, 0.06, 0.88), d));
        // Subtle steel display rack with two upright swords inside glass
        if (Math.abs(x - 100) <= 1 && y >= 100 && y <= 116) setPx(x, y, R_STEEL[3]);
        if (y === 114 && Math.abs(x - 100) <= 4) setPx(x, y, R_STEEL[2]);
        if (Math.abs(x - 114) <= 1 && y >= 100 && y <= 116) setPx(x, y, R_STEEL[3]);
        if (y === 114 && Math.abs(x - 114) <= 4) setPx(x, y, R_STEEL[2]);
        if (x === 107 || y === 108) setPx(x, y, R_WOOD[1]); // wooden muntins
      }
    }
  }

  // Stone doorway frame (doorway interior & ajar door drawn per-frame)
  for (let y = 92; y <= 142; y++) {
    for (let x = 44; x <= 78; x++) {
      const inOpen = x >= 49 && x <= 73 && y >= 97;
      if (inOpen) {
        setPx(x, y, hex("#1a131c"));
      } else {
        setPx(x, y, shade(R_STONE, x < 61 ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Stone foundation curb
  for (let y = 141; y <= 147; y++) {
    for (let x = 32; x <= 142; x++) {
      let v = y <= 142 ? 0.76 : y >= 146 ? 0.18 : 0.46;
      if (x % 16 === 0) v -= 0.20;
      setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 130 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute hanging iron sword-shaped sign (16x34)
  const sw = 18, sh = 36;
  const swordBuf = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const dx = i - 8.5;
      // Chain link top
      if (j < 5 && Math.abs(dx) < 1.1) swordBuf[j * sw + i] = R_STEEL[1];
      // Pommel + grip
      else if (j >= 5 && j <= 7 && Math.abs(dx) <= 2.2) swordBuf[j * sw + i] = R_STEEL[dx < 0 ? 4 : 2];
      else if (j > 7 && j <= 12 && Math.abs(dx) <= 1.4) swordBuf[j * sw + i] = R_WOOD[2];
      // Crossguard
      else if (j >= 12 && j <= 14 && Math.abs(dx) <= 6.2) swordBuf[j * sw + i] = R_STEEL[j === 12 ? 4 : 1];
      // Tapered sword blade pointing down
      else if (j > 14 && j <= 33) {
        const bw = j > 27 ? 2.6 * (1 - (j - 27) / 6.5) : 2.6;
        if (Math.abs(dx) <= bw) {
          swordBuf[j * sw + i] = dx < -0.5 ? R_STEEL[4] : dx < 0.5 ? R_STEEL[3] : R_STEEL[1];
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 12));

    // Warm golden glow inside doorway & spilling across stone threshold (x=49..73, y=97..141)
    for (let y = 97; y <= 141; y++) {
      for (let x = 49; x <= 73; x++) {
        const dx = (x - 53) / 14;
        const dy = (y - 121) / 26;
        const g = clamp(1.0 - Math.hypot(dx, dy) * 0.72 + flick * 0.14, 0.08, 0.99);
        data[y * S + x] = shade(R_GLOW, g, BAYER[y & 3][x & 3] / 16);
      }
    }
    // Half-ajar wooden door hinged on RIGHT (x=60..73, slightly angled perspective leaving warm gap on left)
    for (let y = 97; y <= 141; y++) {
      for (let x = 60; x <= 73; x++) {
        const plank = (x % 3 === 0) ? -0.18 : 0;
        const strap = (y === 107 || y === 108 || y === 130 || y === 131);
        if (strap) data[y * S + x] = R_STEEL[x === 63 ? 4 : 1];
        else data[y * S + x] = shade(R_WOOD, clamp(0.46 + plank - (x === 60 ? -0.25 : 0), 0.06, 0.92), BAYER[y & 3][x & 3] / 16);
      }
    }
    // Subtle warm spill light onto stone curb outside ajar doorway
    for (let y = 141; y <= 145; y++) {
      for (let x = 44; x <= 68; x++) {
        if (!data[y * S + x]) continue;
        const fall = 1 - (y - 141) / 5;
        const dist = Math.abs(x - 54) / 13;
        const val = (1 - dist) * fall * (0.55 + flick * 0.25);
        if (val > (BAYER[y & 3][x & 3] / 16) * 0.75 + 0.12) {
          data[y * S + x] = val > 0.55 ? R_GLOW[4] : R_GLOW[3];
        }
      }
    }

    // Swaying forged iron sword sign under left eave (pivots at (22, 83))
    const ang = Math.sin(t * (Math.PI * 2 / 48)) * 0.12;
    const co = Math.cos(ang), si = Math.sin(ang);
    const pivX = 22, pivY = 83;
    for (let ty = 81; ty <= 122; ty++) {
      for (let tx = 8; tx <= 36; tx++) {
        const dxp = tx - pivX, dyp = ty - pivY;
        const sx = Math.round(co * dxp + si * dyp + 8.5);
        const sy = Math.round(-si * dxp + co * dyp + 1);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const c = swordBuf[sy * sw + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weapon_shop_hi;
},
function(){
const armor_shop_hi = (() => {
  // 防具屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_BRICK = makeRamp(["#36161d", "#5e2228", "#873332", "#b34d3e", "#d97352", "#f0a078"], 10);
  const R_SLATE = makeRamp(["#1f2333", "#363d54", "#515c7a", "#7483a6", "#9eb0d1", "#cbd8ed"], 10);
  const R_IRON = makeRamp(["#1c202e", "#384157", "#5a6782", "#8897b3", "#bfd0e8", "#edf4ff"], 10);
  const R_WOOD = makeRamp(["#2e181b", "#4f2922", "#78412d", "#a65e39"], 6);
  const R_GOLD = makeRamp(["#734014", "#b8741e", "#f2bc38", "#fff3a6"], 6);
  const OUT_D = hex("#1b1420"), OUT_M = hex("#3b232b"), OUT_L = hex("#58617d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Heavy red-brick workshop walls (x=36..138, y=75..142)
  for (let y = 75; y <= 142; y++) {
    for (let x = 36; x <= 138; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor(y / 6), py = y % 6;
      const stag = (row & 1) ? 6 : 0;
      const bx = Math.floor((x + stag) / 12), px = (x + stag) % 12;
      let v = 0.56 - (x - 36) * 0.002 + (hash2(bx, row) - 0.5) * 0.16;
      if (y < 83) v -= 0.20;
      if (py === 0 || px === 0) v -= 0.28;
      else if (py === 1) v += 0.10;
      setPx(x, y, shade(R_BRICK, clamp(v, 0.05, 0.96), d));
    }
  }

  // Bolted forged iron reinforcement straps with rivets (vertical corners + mid bands)
  for (let y = 75; y <= 142; y++) {
    for (let x = 36; x <= 138; x++) {
      const isBand = (x <= 41 || x >= 133 || (y >= 90 && y <= 94) || (y >= 135 && y <= 139));
      if (!isBand) continue;
      const rivet = (y % 10 === 4 && (x === 38 || x === 135)) || (x % 12 === 5 && (y === 92 || y === 137));
      setPx(x, y, rivet ? R_IRON[5] : shade(R_IRON, y === 90 || y === 135 ? 0.65 : 0.26, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Slanted grey-blue slate roof (y=26..76)
  for (let y = 26; y <= 76; y++) {
    const t = (y - 26) / 50;
    const x0 = Math.round(42 - t * 18);
    const x1 = Math.round(130 + t * 14);
    for (let x = x0; x <= x1; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 26) / 6), py = (y - 26) % 6;
      const stag = (row & 1) ? 6 : 0;
      const tx = Math.floor((x + stag) / 12), px = (x + stag) % 12;
      let v = 0.62 - ((x - 86) / 65) * 0.22 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.26;
      if (py === 0) v += 0.14;
      if (y <= 30) v = 0.80 - (y - 26) * 0.08;
      if (y >= 72) v = y === 72 ? 0.82 : 0.22;
      setPx(x, y, shade(R_SLATE, clamp(v, 0.05, 0.96), d));
    }
  }

  // Iron sign bracket extending left under eave
  for (let x = 14; x <= 38; x++) {
    setPx(x, 80, R_IRON[3]); setPx(x, 81, R_IRON[1]);
  }
  for (let i = 0; i < 6; i++) setPx(35 - i, 82 + i, R_IRON[1]);

  // Heavy arched wooden door center-left (x=66..96, y=97..142)
  for (let y = 95; y <= 142; y++) {
    for (let x = 63; x <= 99; x++) {
      const dx = x - 81;
      const inDoor = Math.abs(dx) <= 13 && (y >= 109 || Math.hypot(dx, y - 109) <= 13);
      const inTrim = Math.abs(dx) <= 16 && (y >= 107 || Math.hypot(dx, y - 109) <= 16);
      if (inDoor) {
        const plank = (x % 5 === 0) ? -0.18 : 0;
        const strap = (y === 116 || y === 117 || y === 132 || y === 133);
        if (strap) setPx(x, y, R_IRON[dx === 8 || dx === -8 ? 5 : 1]);
        else setPx(x, y, shade(R_WOOD, clamp(0.56 + plank, 0.08, 0.92), BAYER[y & 3][x & 3] / 16));
        if (dx === 7 && y === 124) setPx(x, y, R_GOLD[2]);
      } else if (inTrim) {
        setPx(x, y, shade(R_IRON, dx < 0 ? 0.56 : 0.24, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Right small shuttered barred armor-craft pane (x=108..126, y=103..123)
  for (let y = 102; y <= 125; y++) {
    for (let x = 106; x <= 128; x++) {
      if (x <= 108 || x >= 126 || y <= 104 || y >= 123) setPx(x, y, R_IRON[y === 123 ? 4 : 1]);
      else {
        const bar = x === 114 || x === 120 || y === 114;
        setPx(x, y, bar ? R_IRON[2] : hex("#261a24"));
      }
    }
  }

  // Stone base plinth
  for (let y = 141; y <= 147; y++) {
    for (let x = 32; x <= 142; x++) {
      let v = y <= 142 ? 0.78 : y >= 146 ? 0.18 : 0.46;
      if (x % 16 === 0) v -= 0.20;
      setPx(x, y, shade(R_SLATE, clamp(v, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 130 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute shield-shaped hanging iron sign (22x26)
  const sw = 22, sh = 26;
  const shieldBuf = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) {
    for (let i = 0; i < sw; i++) {
      const dx = i - 10.5;
      if (j < 5 && Math.abs(dx) < 1.1) { shieldBuf[j * sw + i] = R_IRON[2]; continue; }
      const halfW = j < 14 ? 8.2 : 8.2 * Math.max(0, 1 - Math.pow((j - 14) / 10.2, 1.45));
      if (j < 5 || j > 24 || Math.abs(dx) > halfW) continue;
      const border = j <= 6 || Math.abs(dx) > halfW - 2.0 || j >= 22;
      if (border) {
        shieldBuf[j * sw + i] = shade(R_IRON, clamp(0.72 - dx * 0.04, 0.14, 0.98), BAYER[j & 3][i & 3] / 16);
      } else {
        const cross = Math.abs(dx) < 1.3 || Math.abs(j - 12.5) < 1.3;
        shieldBuf[j * sw + i] = cross ? R_GOLD[2] : shade(R_IRON, 0.42 - dx * 0.03, BAYER[j & 3][i & 3] / 16);
      }
    }
  }

  // Armor stand pixels mask (polished knight helmet + pauldrons + cuirass + greaves at x=41..60, y=97..141)
  const armorMask = [];
  for (let y = 97; y <= 141; y++) {
    for (let x = 41; x <= 60; x++) {
      const dx = x - 50.5;
      let part = 0;
      if (y >= 98 && y <= 108 && Math.hypot(dx, y - 103.5) <= 5.2) part = 1; // helmet
      else if (y >= 110 && y <= 116 && Math.abs(dx) <= 9.2 && Math.hypot(Math.abs(dx) - 5.8, y - 113) <= 4.2) part = 2; // pauldrons
      else if (y >= 110 && y <= 125 && Math.abs(dx) <= 6.2 - (y - 110) * 0.12) part = 3; // cuirass
      else if (y >= 126 && y <= 130 && Math.abs(dx) <= 5.2 + (y - 126) * 0.4) part = 4; // tassets
      else if (y >= 131 && y <= 140 && Math.abs(dx) <= 1.3) part = 5; // wooden post
      else if (y >= 139 && y <= 141 && Math.abs(dx) <= 4.8) part = 6; // stand base
      if (part) {
        const nx = dx / (part === 2 ? 9.2 : 6);
        let baseV = clamp(0.60 - nx * 0.34, 0.14, 0.90);
        if (part === 1 && y === 104 && Math.abs(dx) <= 3.8) baseV = 0.08; // visor slit
        if (part === 3 && Math.abs(dx) < 0.7) baseV += 0.16; // central breastplate ridge
        armorMask.push([x, y, part, baseV]);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Gleaming metal armor stand beside doorway with diagonal specular sweep!
    const sweepPos = -20 + t * 2.1; // sweeps cleanly across x+y diagonal
    for (const [x, y, part, baseV] of armorMask) {
      if (part === 5 || part === 6) {
        data[y * S + x] = part === 6 ? R_WOOD[1] : R_WOOD[2];
        continue;
      }
      const diag = (x - 41) + (y - 97) * 0.7 - sweepPos;
      const glint = Math.abs(diag) < 4.5 ? (1 - Math.abs(diag) / 4.5) * 0.55 : 0;
      const v = clamp(baseV + glint, 0.04, 0.99);
      data[y * S + x] = shade(R_IRON, v, BAYER[y & 3][x & 3] / 16);
      if (glint > 0.42) data[y * S + x] = R_IRON[5];
    }

    // Swaying shield-shaped hanging iron sign (pivots at (22, 82))
    const ang = Math.sin(t * (Math.PI * 2 / 48)) * 0.12;
    const co = Math.cos(ang), si = Math.sin(ang);
    const pivX = 22, pivY = 82;
    for (let ty = 80; ty <= 112; ty++) {
      for (let tx = 8; tx <= 36; tx++) {
        const dxp = tx - pivX, dyp = ty - pivY;
        const sx = Math.round(co * dxp + si * dyp + 10.5);
        const sy = Math.round(-si * dxp + co * dyp + 1);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const c = shieldBuf[sy * sw + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return armor_shop_hi;
},
function(){
const ancient_shrine_ruin_hi = (() => {
  // 古代神殿の遺跡　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_MARBLE = makeRamp(["#44485c", "#6a738d", "#929db8", "#bcc6dc", "#dfe6f2", "#f7faff"], 10);
  const R_ALTAR = makeRamp(["#262436", "#3d3a52", "#5c5872", "#7b7892", "#a2a6bf"], 8);
  const R_MOSS = makeRamp(["#243d2a", "#3c6138", "#618f47", "#92bf61"], 6);
  const R_RUNE = makeRamp(["#1a428a", "#2865cc", "#57b2ff", "#9ee6ff", "#ffffff"], 8);
  const OUT_D = hex("#221c2c"), OUT_M = hex("#454861"), OUT_L = hex("#7d89a6");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function marbleCol(x, x0, x1, y, mossChance) {
    const nx = (x - (x0 + x1) / 2) / ((x1 - x0) / 2);
    const fluting = Math.sin(nx * Math.PI * 3.5) * 0.14;
    const grain = (snoise(x * 0.18, y * 0.16) - 0.5) * 0.08;
    const v = clamp(0.68 - nx * 0.24 + fluting + grain, 0.10, 0.98);
    if (mossChance > 0 && snoise(x * 0.22 + 3, y * 0.2) < mossChance) {
      return shade(R_MOSS, clamp(0.45 + grain * 2, 0.1, 0.95), BAYER[y & 3][x & 3] / 16);
    }
    return shade(R_MARBLE, v, BAYER[y & 3][x & 3] / 16);
  }

  // Mossy stepped stone plinth / base stairs (3 wide tiers y=126..146)
  for (let s = 0; s < 3; s++) {
    const y0 = 126 + s * 7, y1 = y0 + 7;
    const x0 = 28 - s * 7, x1 = 136 + s * 7;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = BAYER[y & 3][x & 3] / 16;
        const seam = ((x + s * 9) % 16 === 0) ? -0.22 : 0;
        let v = (y <= y0 + 1 ? 0.86 : y === y1 ? 0.24 : 0.54) - (x - x0) * 0.001 + seam;
        if (snoise(x * 0.16 + 2, y * 0.22 + 1) < (y < y0 + 3 ? 0.30 : 0.16)) {
          setPx(x, y, shade(R_MOSS, clamp(0.48 + (y === y0 ? 0.24 : 0), 0.1, 0.96), d));
        } else {
          setPx(x, y, shade(R_MARBLE, clamp(v, 0.06, 0.96), d));
        }
      }
    }
  }

  // Fluted marble columns (left two intact supporting broken pediment; right two snapped shorter!)
  const cols = [
    { x0: 36, x1: 48, top: 56, broken: false },
    { x0: 54, x1: 66, top: 56, broken: false },
    { x0: 98, x1: 110, top: 76, broken: true },
    { x0: 118, x1: 130, top: 96, broken: true }
  ];
  for (const col of cols) {
    for (let y = col.top; y <= 126; y++) {
      for (let x = col.x0; x <= col.x1; x++) {
        if (col.broken && y < col.top + 8) {
          const jag = Math.round(Math.sin((x - col.x0) * 0.9) * 3.5 + (x - col.x0) * 0.35);
          if (y < col.top + 4 + jag) continue;
        }
        const moss = y > 114 ? 0.32 - (126 - y) * 0.015 : (col.broken && y < col.top + 12 ? 0.26 : 0.05);
        setPx(x, y, marbleCol(x, col.x0, col.x1, y, moss));
      }
    }
    // Base pedestal ring
    for (let y = 122; y <= 126; y++) for (let x = col.x0 - 2; x <= col.x1 + 2; x++) {
      setPx(x, y, shade(R_MARBLE, y === 122 ? 0.88 : y === 126 ? 0.28 : 0.62, BAYER[y & 3][x & 3] / 16));
    }
    // Top Ionic/Doric capital for intact columns
    if (!col.broken) {
      for (let y = col.top - 5; y <= col.top + 1; y++) {
        const pad = y < col.top - 2 ? 3 : 2;
        for (let x = col.x0 - pad; x <= col.x1 + pad; x++) {
          setPx(x, y, shade(R_MARBLE, y < col.top - 2 ? 0.86 : 0.42, BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }

  // Cracked, half-collapsed white marble triangular pediment perched above left columns (x=28..104, y=20..56)
  for (let y = 20; y <= 55; y++) {
    for (let x = 28; x <= 104; x++) {
      const peakX = 76;
      const roofY = 21 + Math.abs(x - peakX) * 0.46;
      // Right half cleanly shattered off!
      const breakLine = 94 - (55 - y) * 0.62 + Math.sin(y * 0.55) * 4;
      if (y < roofY || x > breakLine) continue;
      if (y >= 46) {
        // Entablature architrave lintel band
        const v = y === 46 ? 0.88 : y === 55 ? 0.24 : 0.60 - (x - 28) * 0.002;
        const seam = x % 14 === 0 ? -0.22 : 0;
        setPx(x, y, shade(R_MARBLE, clamp(v + seam, 0.06, 0.98), BAYER[y & 3][x & 3] / 16));
      } else {
        // Recessed tympanum triangle vs raised cornice edge
        const isEdge = Math.abs(y - roofY) < 4.5 || x <= 32;
        let v = isEdge ? 0.84 - (x - 28) * 0.002 : 0.46 - (x - 28) * 0.001 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
        if (snoise(x * 0.18 + 6, y * 0.2) < (isEdge ? 0.18 : 0.12)) {
          setPx(x, y, shade(R_MOSS, 0.56, BAYER[y & 3][x & 3] / 16));
        } else {
          setPx(x, y, shade(R_MARBLE, clamp(v, 0.08, 0.98), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }

  // Central carved monolith altar stone standing between ruins (x=69..95, y=82..126)
  for (let y = 82; y <= 126; y++) {
    for (let x = 69; x <= 95; x++) {
      const top = y <= 87;
      const dx = x - 82;
      if (top && Math.abs(dx) > 13) continue;
      if (!top && Math.abs(dx) > 11) continue;
      let v = top ? (y === 82 ? 0.88 : 0.46) : 0.56 - dx * 0.02 + (snoise(x * 0.22, y * 0.2) - 0.5) * 0.10;
      if (x === 72 || x === 92) v -= 0.14;
      setPx(x, y, shade(R_ALTAR, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Small fallen column drum lying gracefully on lower right step corner
  for (let y = 117; y <= 126; y++) {
    for (let x = 132; x <= 146; x++) {
      const dy = (y - 121.5) / 4.8;
      if (Math.abs(dy) > 1) continue;
      const v = clamp(0.68 - dy * 0.35, 0.10, 0.96);
      setPx(x, y, shade(R_MARBLE, v, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 132 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Crisp glowing ancient rune glyphs carved on altar monolith (cx=82, cy=105)
  const runePts = [];
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const onDiamond = Math.abs(Math.abs(dx) * 1.45 + Math.abs(dy) - 9.5) < 1.2;
      const onAxis = Math.abs(dx) < 0.9 && Math.abs(dy) <= 11;
      const onWing = Math.abs(dy + 4) < 0.9 && Math.abs(dx) <= 6;
      const onEye = Math.hypot(dx, dy) < 2.1;
      if (onDiamond || onAxis || onWing || onEye) {
        runePts.push([82 + dx, 105 + dy, Math.hypot(dx, dy) < 2.1 ? 1.0 : 0.78]);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    // Smooth fade-in, shimmer peak, fade-out cycle (starts visible at frame=0!)
    const glow = Math.pow(0.5 + 0.5 * Math.cos(t * (Math.PI * 2 / 48) - 0.5), 1.4);

    if (glow > 0.08) {
      // Soft opaque dithered halo across altar face
      for (let y = 89; y <= 121; y++) {
        for (let x = 72; x <= 92; x++) {
          const dist = Math.hypot((x - 82) / 11, (y - 105) / 16);
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          const a = (1 - dist) * glow * 0.62;
          if (a > d + 0.14) data[y * S + x] = a > 0.42 ? R_RUNE[2] : R_RUNE[1];
        }
      }
      // Crisp lit rune glyph lines
      for (const [rx, ry, wt] of runePts) {
        const v = clamp(glow * wt * 1.15, 0.1, 0.99);
        data[ry * S + rx] = shade(R_RUNE, v, BAYER[ry & 3][rx & 3] / 16);
      }
      // Floating pale cyan spirit motes drifting gently above altar
      for (let k = 0; k < 4; k++) {
        const prog = ((t + k * 12) % 48) / 48;
        const mx = Math.round(82 + Math.sin(prog * 6.28 + k * 1.7) * 9);
        const my = Math.round(84 - prog * 22);
        if (my > 55 && prog < 0.85) {
          data[my * S + mx] = prog < 0.5 ? R_RUNE[4] : R_RUNE[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_shrine_ruin_hi;
},
function(){
const dungeon_gate_hi = (() => {
  // ダンジョンの石門　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROCK = makeRamp(["#1a1829", "#2e2a3d", "#474359", "#64617a", "#85849e", "#abb0c7"], 10);
  const R_ARCH = makeRamp(["#262436", "#444056", "#64637d", "#888ba6", "#b2b8cf", "#d5dced"], 10);
  const R_IRON = makeRamp(["#141524", "#282c40", "#46506b", "#7785a6", "#b5c4db"], 6);
  const R_FIRE = makeRamp(["#5c121f", "#b8252b", "#eb5e28", "#ffa834", "#fff49c"], 8);
  const R_MIST = makeRamp(["#163259", "#2d6ea3", "#63b7eb", "#b0e8ff", "#e8fbff"], 8);
  const R_MOSS = makeRamp(["#243d2a", "#3c6138", "#618f47"], 5);
  const OUT_D = hex("#100e1c"), OUT_M = hex("#262438"), OUT_L = hex("#45435c");
  const CAVERN = hex("#0c0b17");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Craggy monolithic cliff rock silhouette (x=14..150, y=22..144)
  for (let y = 20; y <= 144; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = (x - cx) / 68;
      const dy = (y - 96) / 76;
      const warp = (snoise(x * 0.08, y * 0.08) - 0.5) * 0.24 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
      const dist = Math.hypot(dx * 0.96, dy < 0 ? dy * 1.05 : dy * 0.25);
      if (dist + warp > 0.96 && y < 130) continue;
      if (y >= 130 && Math.abs(x - cx) > 64 + warp * 12) continue;

      const d = BAYER[y & 3][x & 3] / 16;
      // Faceted rock strata shading with crag cracks
      const strata = Math.sin(y * 0.14 + snoise(x * 0.09, y * 0.06) * 3.5) * 0.12;
      const crag = snoise(x * 0.18, y * 0.18);
      let v = 0.56 - dx * 0.22 - Math.max(0, y - 90) * 0.002 + strata + (crag - 0.5) * 0.22;
      if (crag < 0.26) v -= 0.22;
      if (y < 36 && v > 0.45) v += 0.14;
      if (y > 120 && snoise(x * 0.17 + 9, y * 0.2) < 0.25) {
        setPx(x, y, shade(R_MOSS, 0.48 + (crag - 0.5) * 0.2, d));
      } else {
        setPx(x, y, shade(R_ROCK, clamp(v, 0.04, 0.96), d));
      }
    }
  }

  // Carved heavy stone archway portal framing cavernous opening (cx=82, spring y=88, base y=144)
  for (let y = 44; y <= 144; y++) {
    for (let x = cx - 44; x <= cx + 44; x++) {
      const dx = x - cx;
      const dist = y >= 88 ? Math.abs(dx) : Math.hypot(dx, y - 88);
      if (dist <= 27) {
        setPx(x, y, CAVERN);
      } else if (dist <= 40) {
        const d = BAYER[y & 3][x & 3] / 16;
        const ang = y < 88 ? Math.atan2(y - 88, dx) : (dx < 0 ? Math.PI : 0);
        const seg = y < 88 ? Math.floor((ang + Math.PI) / 0.30) : Math.floor(y / 9);
        const seam = y < 88 ? Math.abs(((ang + Math.PI) % 0.30) - 0.15) > 0.13 : (y % 9 === 0);
        let v = 0.64 - dx * 0.008 + (hash2(seg, 4) - 0.5) * 0.16;
        if (seam) v -= 0.28;
        if (dist < 29.5) v -= 0.22; // deep inner bevel
        else if (dist > 37.5) v -= 0.14;
        // Keystone notch at top center
        if (y < 60 && Math.abs(dx) <= 6) v += 0.12;
        setPx(x, y, shade(R_ARCH, clamp(v, 0.06, 0.96), d));
      }
    }
  }

  // Wrought-iron wall torch sconces mounted left & right of stone arch (x=36, 128, y=94)
  for (const tx of [36, 128]) {
    for (let y = 94; y <= 112; y++) {
      const w = y < 98 ? 4 : y < 103 ? 3 : 2;
      for (let x = tx - w; x <= tx + w; x++) {
        setPx(x, y, shade(R_IRON, x < tx ? 0.68 : 0.24, BAYER[y & 3][x & 3] / 16));
      }
    }
    // Iron wall bracket ring
    for (let x = tx - 4; x <= tx + 4; x++) setPx(x, 100, R_IRON[3]);
  }

  // Bottom stepped threshold rock slabs
  for (let y = 138; y <= 146; y++) {
    for (let x = 20; x <= 144; x++) {
      if (y > 142 && Math.abs(x - cx) > 60) continue;
      const v = y <= 139 ? 0.72 : y >= 145 ? 0.16 : 0.44;
      setPx(x, y, shade(R_ARCH, clamp(v + ((x % 16 === 0) ? -0.20 : 0), 0.04, 0.94), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 130 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  function drawTorch(tx, ty, phase) {
    const flick = Math.sin(phase) * 0.5 + 0.5;
    // Warm dithered glow halo onto adjacent grey arch stone!
    const hr = 22;
    for (let y = ty - hr; y <= ty + hr; y++) {
      for (let x = tx - hr; x <= tx + hr; x++) {
        if (!data[y * S + x]) continue;
        const dist = Math.hypot(x - tx, y - ty) / hr;
        if (dist >= 1) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        const g = (1 - dist) * (0.42 + flick * 0.18);
        if (g > d + 0.24) data[y * S + x] = mix(data[y * S + x], R_FIRE[2], 0.35);
      }
    }
    // Blazing leaping flame core
    for (let dy = -20; dy <= 2; dy++) {
      const fh = (dy + 20) / 22;
      const hw = Math.round(Math.sin(fh * Math.PI) * (6.2 + flick * 1.4));
      const sway = Math.round(Math.sin(phase * 1.5 - dy * 0.25) * (1 - fh) * 3.5);
      for (let dx = -hw; dx <= hw; dx++) {
        const y = ty + dy, x = tx + dx + sway;
        if (y < 6 || y >= S - 6) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        const v = clamp(1 - Math.abs(dx) / Math.max(1, hw) * 0.55 - (1 - fh) * 0.55 + flick * 0.14, 0.08, 0.99);
        data[y * S + x] = shade(R_FIRE, v, d);
      }
    }
    // Rising tiny flame sparks
    for (let k = 0; k < 2; k++) {
      const sp = ((phase / (Math.PI * 2) + k * 0.5) % 1);
      const sx = Math.round(tx + Math.sin(sp * 9 + k * 3) * 5);
      const sy = Math.round(ty - 14 - sp * 14);
      if (sy > 8) data[sy * S + sx] = sp < 0.5 ? R_FIRE[4] : R_FIRE[3];
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Pale icy-blue cold mist flowing steadily out of dark cavern opening across threshold!
    for (let p = 0; p < 6; p++) {
      const prog = ((t + p * 8) % 48) / 48;
      const my = Math.round(126 + prog * 18);
      const mx = Math.round(cx + Math.sin(prog * 5.2 + p * 1.9) * (14 + prog * 18));
      const rx = 10 + prog * 14, ry = 5 + prog * 4;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.floor(my - ry); y <= Math.min(146, Math.ceil(my + ry)); y++) {
        for (let x = Math.max(24, Math.floor(mx - rx)); x <= Math.min(140, Math.ceil(mx + rx)); x++) {
          const dist = Math.hypot((x - mx) / rx, (y - my) / ry);
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade * 0.92 > d * 0.85) {
            data[y * S + x] = shade(R_MIST, clamp(0.35 + (1 - dist) * 0.45 + fade * 0.15, 0.1, 0.98), d);
          }
        }
      }
    }

    // Subtle cold inner cavern floor gradient
    for (let y = 112; y <= 140; y++) {
      for (let x = cx - 25; x <= cx + 25; x++) {
        const d = BAYER[y & 3][x & 3] / 16;
        const f = (y - 112) / 28;
        if (data[y * S + x] === CAVERN && f * 0.42 > d) {
          data[y * S + x] = f > 0.72 ? R_MIST[1] : R_MIST[0];
        }
      }
    }

    // Flanking blazing iron wall torches
    drawTorch(36, 92, t * (Math.PI * 2 / 12));
    drawTorch(128, 92, t * (Math.PI * 2 / 12) + 2.1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_gate_hi;
}
]);
