window.pixelBatch("2611-hi",[
function(){
const cathedral_spire_hi = (() => {
  // 大聖堂　12fps・48コマ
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

  const R_STONE = makeRamp(["#42475c", "#6a738d", "#929db8", "#bcc6dc", "#dfe6f2", "#f7faff"], 10);
  const R_SLATE = makeRamp(["#171b2b", "#262c42", "#3a4563", "#57678f", "#7d92bd", "#aec2e3"], 10);
  const R_BLUE = makeRamp(["#13224d", "#1f4791", "#3a7bd6", "#7cc0ff", "#dcf7ff", "#ffffff"], 8);
  const R_GOLD = makeRamp(["#6e3b14", "#b8741e", "#e8b338", "#ffd859", "#fff7ba"], 8);
  const R_WOOD = makeRamp(["#2d161b", "#4f2720", "#753c28", "#a35733"], 6);
  const OUT_D = hex("#18182b"), OUT_M = hex("#3a4159"), OUT_L = hex("#6c7896");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function stoneWall(x, y, rowH, bw, baseL) {
    const row = Math.floor(y / rowH), py = y % rowH;
    const stag = (row & 1) ? (bw >> 1) : 0;
    const bx = Math.floor((x + stag) / bw), px = (x + stag) % bw;
    let v = baseL + (hash2(bx, row) - 0.5) * 0.10 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.06;
    if (py === 0 || px === 0) v -= 0.20;
    else if (py === 1) v += 0.08;
    return shade(R_STONE, clamp(v, 0.06, 0.98), BAYER[y & 3][x & 3] / 16);
  }

  // Central nave body (x=54..110, y=62..145) + central pitched slate roof behind rose gable
  for (let y = 50; y <= 76; y++) {
    const hw = Math.round((y - 50) * 1.15);
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (Math.abs(x - cx) < hw - 5 && y > 58) {
        setPx(x, y, stoneWall(x, y, 6, 12, 0.72 - (x - cx) * 0.004));
      } else {
        setPx(x, y, shade(R_SLATE, clamp(0.62 - (x - cx) * 0.015 + (((y % 5) === 0) ? -0.18 : 0), 0.06, 0.94), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  for (let y = 74; y <= 145; y++) {
    for (let x = 52; x <= 112; x++) {
      setPx(x, y, stoneWall(x, y, 7, 13, 0.74 - (x - 52) * 0.002));
    }
  }
  // Horizontal Gothic cornice molding lines across central nave
  for (const my of [74, 108, 141]) {
    for (let x = 50; x <= 114; x++) {
      setPx(x, my, R_STONE[9]);
      setPx(x, my + 1, R_STONE[6]);
      setPx(x, my + 2, R_STONE[3]);
    }
  }

  // Arched dark belfry opening above portal showing swinging bronze bell (x=72..92, y=109..124 -> actually put bell inside upper open arch y=58..74 OR mid arch y=110..124? In ref16bit, central gable has rose glass at y=78..102 and belfry arch sits in center or behind towers. Let's place a bright clean pointed belfry arch at y=109..125 right above the portal, wait: the rose glass is y=78..104, and bell arch sits at y=58..72 right in the upper central nave gable! Actually visible & huge!)
  for (let y = 57; y <= 73; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      const dx = x - cx;
      const inOpen = Math.abs(dx) <= 6 && (y >= 63 || Math.hypot(dx, y - 63) <= 6);
      if (inOpen) setPx(x, y, hex("#161626"));
      else if (Math.abs(dx) <= 8 && (y >= 62 || Math.hypot(dx, y - 63) <= 8)) {
        setPx(x, y, R_STONE[dx < 0 ? 8 : 4]);
      }
    }
  }

  // Grand arched Gothic portal doorway at base center (x=66..98, y=113..145)
  for (let y = 112; y <= 145; y++) {
    for (let x = 64; x <= 100; x++) {
      const dx = x - cx;
      const d = y >= 126 ? Math.abs(dx) : Math.hypot(dx * 1.08, (y - 126) * 0.92);
      if (d <= 12) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        const seam = Math.abs(dx) < 1 ? -0.26 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.48 + plank + seam, 0.05, 0.9), BAYER[y & 3][x & 3] / 16));
      } else if (d <= 17.5) {
        const archBand = Math.floor(d) % 2 === 0;
        setPx(x, y, shade(R_STONE, clamp((archBand ? 0.80 : 0.42) - dx * 0.008, 0.1, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Twin flanking white Gothic bell towers & sharp slate-blue spires
  for (const tcx of [40, 124]) {
    // Golden cross atop spire (y=12..24)
    for (let y = 12; y <= 24; y++) { setPx(tcx, y, R_GOLD[3]); setPx(tcx - 1, y, R_GOLD[4]); }
    for (let x = tcx - 4; x <= tcx + 4; x++) { setPx(x, 16, R_GOLD[3]); setPx(x, 17, R_GOLD[1]); }

    // Pointed slate steeple spire (y=24..64)
    for (let y = 24; y <= 64; y++) {
      const t = (y - 24) / 40;
      const hw = Math.round(2 + t * 17);
      for (let x = tcx - hw; x <= tcx + hw; x++) {
        const nx = (x - tcx) / Math.max(1, hw);
        const row = Math.floor((y - 24) / 5);
        let v = 0.62 - nx * 0.30 + ((row & 1) ? 0.06 : -0.06);
        if ((y - 24) % 5 === 4) v -= 0.18;
        setPx(x, y, shade(R_SLATE, clamp(v, 0.05, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }

    // Tower limestone shaft (y=64..145)
    for (let y = 64; y <= 145; y++) {
      const hw = y >= 134 ? 19 : 17;
      for (let x = tcx - hw; x <= tcx + hw; x++) {
        const nx = (x - tcx) / hw;
        let l = 0.72 - nx * 0.20;
        if (Math.abs(x - tcx) >= hw - 3) l -= 0.12; // corner buttresses
        if (y === 64 || y === 65 || y === 94 || y === 95 || y === 120 || y === 121) {
          l = y % 2 === 0 ? 0.90 : 0.38;
        }
        setPx(x, y, stoneWall(x, y, 7, 10, l));
      }
    }

    // Tall lancet arched stained-glass tower panes
    for (const [wy, wh] of [[73, 15], [102, 13], [126, 13]]) {
      for (let y = wy; y <= wy + wh; y++) {
        for (let x = tcx - 5; x <= tcx + 5; x++) {
          const dx = x - tcx;
          const inPane = Math.abs(dx) <= 3.5 && (y >= wy + 4 || Math.hypot(dx, y - (wy + 4)) <= 3.6);
          if (inPane) {
            setPx(x, y, shade(R_BLUE, 0.38 - dx * 0.06 + (wy + wh - y) * 0.02, BAYER[y & 3][x & 3] / 16));
          } else if (Math.abs(dx) <= 5 && (y >= wy + 3 || Math.hypot(dx, y - (wy + 4)) <= 5.2)) {
            setPx(x, y, R_STONE[dx < 0 ? 7 : 3]);
          }
        }
      }
    }
  }

  // Ornate carved stone surround ring for circular rose stained glass (cx=82, cy=91, r=15)
  const rCy = 91, rR = 14;
  for (let y = rCy - rR - 3; y <= rCy + rR + 3; y++) {
    for (let x = cx - rR - 3; x <= cx + rR + 3; x++) {
      const dist = Math.hypot(x - cx, y - rCy);
      if (dist <= rR + 2.8 && dist > rR - 0.6) {
        setPx(x, y, shade(R_STONE, clamp(0.76 - (x - cx + y - rCy) * 0.02, 0.2, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Base granite terrace plinth
  for (let y = 143; y <= 148; y++) {
    for (let x = 20; x <= 144; x++) {
      setPx(x, y, stoneWall(x, y, 5, 16, y === 143 ? 0.86 : y === 148 ? 0.22 : 0.56));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Rose stained-glass shimmering sequentially with blue & gold sectors!
    const sweep = (t / 48) * Math.PI * 2;
    for (let y = rCy - rR; y <= rCy + rR; y++) {
      for (let x = cx - rR; x <= cx + rR; x++) {
        const dx = x - cx, dy = y - rCy;
        const dist = Math.hypot(dx, dy);
        if (dist > rR) continue;
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 4));
        const ring = Math.abs(dist - 7) < 1.1 || dist > rR - 1.5;
        if (spoke < 0.14 || ring) {
          data[y * S + x] = R_GOLD[2];
        } else {
          const wave = 0.5 + 0.5 * Math.cos(ang - sweep);
          const sector = (Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8) & 1) === 0;
          const ramp = sector ? R_BLUE : R_GOLD;
          const v = clamp(0.42 + wave * 0.52 + (dist < 4 ? 0.2 : 0), 0.12, 0.99);
          data[y * S + x] = shade(ramp, v, BAYER[y & 3][x & 3] / 16);
        }
      }
    }

    // Swinging bronze-gold bell inside upper central belfry arch (cx=82, pivY=59)
    const swing = Math.sin(t * (Math.PI * 2 / 24)) * 2.4;
    for (let dy = 0; dy <= 11; dy++) {
      const bw = dy < 3 ? 2 : dy < 8 ? 3.5 : 5.2;
      const bx = Math.round(cx + swing * (dy / 11));
      const y = 60 + dy;
      for (let dx = -Math.ceil(bw); dx <= Math.ceil(bw); dx++) {
        if (Math.abs(dx) > bw) continue;
        data[y * S + bx + dx] = dx < 0 ? R_GOLD[3] : dx > 2 ? R_GOLD[0] : R_GOLD[2];
      }
    }
    const clX = Math.round(cx + swing * 1.2);
    data[72 * S + clX] = R_GOLD[4];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cathedral_spire_hi;
},
function(){
const colosseum_arena_hi = (() => {
  // 円形闘技場　12fps・48コマ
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

  const R_SAND = makeRamp(["#4f2d24", "#784935", "#a36c49", "#c99463", "#e6bc85", "#f7ddb0"], 10);
  const R_PIT = makeRamp(["#b07f4d", "#d4a66a", "#edd08e", "#fcf0c0"], 8);
  const R_FLAG = makeRamp(["#5e1226", "#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_GOLD = makeRamp(["#82511a", "#c98b2c", "#ffd66b", "#fff4b0"], 6);
  const ARCH_DARK = hex("#2c191a"), ARCH_MID = hex("#472924");
  const OUT_D = hex("#261522"), OUT_M = hex("#59322a"), OUT_L = hex("#946044");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;
  const rx = 64, ry = 35;
  const topY = 66, botY = 104;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Flagpoles on upper back rim (left, center, right)
  const poles = [[46, 36], [82, 27], [118, 36]];
  for (const [px, py] of poles) {
    for (let y = py; y <= py + 24; y++) {
      setPx(px - 1, y, R_GOLD[1]);
      setPx(px, y, R_GOLD[3]);
    }
    setPx(px, py - 1, R_GOLD[3]);
  }

  // Outer curved cylindrical sandstone facade wall with 3 stacked tiers of arched openings!
  for (let y = topY; y <= botY + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) > 1) continue;
      const yTopCurve = topY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
      const yBotCurve = botY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
      if (y < yTopCurve || y > yBotCurve) continue;

      const relY = y - yTopCurve;
      const tierH = 12.6;
      const tier = Math.floor(relY / tierH);
      const localY = relY - tier * tierH;
      const d = BAYER[y & 3][x & 3] / 16;

      // Angular coordinate along front facade
      const ang = Math.asin(clamp(dx, -1, 1)); // -pi/2 .. pi/2
      const numArches = 14;
      const archCoord = (ang + Math.PI / 2) / Math.PI * numArches;
      const archLocal = (archCoord - Math.floor(archCoord)) - 0.5;
      const cylLight = clamp(0.62 - dx * 0.34 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.08, 0.12, 0.94);

      if (localY < 2.2) {
        // Horizontal stone cornice ring dividing tiers
        setPx(x, y, shade(R_SAND, clamp(cylLight + 0.22, 0.15, 0.98), d));
      } else if (tier <= 2 && Math.abs(archLocal) < 0.28) {
        // Curved recessed Roman arch opening
        const ay = (localY - 6.2) / 4.2;
        const ax = archLocal / 0.28;
        const inOpening = localY >= 6.2 || Math.hypot(ax, ay) <= 1;
        if (inOpening) {
          setPx(x, y, localY > 10.6 ? ARCH_MID : ARCH_DARK);
        } else {
          setPx(x, y, shade(R_SAND, clamp(cylLight - 0.12, 0.06, 0.9), d));
        }
      } else {
        // Travertine stone piers between arches
        const seam = Math.abs(localY - 6) < 0.6 ? -0.14 : 0;
        setPx(x, y, shade(R_SAND, clamp(cylLight + seam, 0.06, 0.96), d));
      }
    }
  }

  // Elliptical upper stone rim + stepped interior seating tiers descending into central oval sand arena!
  for (let y = topY - ry - 4; y <= topY + ry + 2; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - topY) / ry;
      const rad = Math.hypot(dx, dy);
      if (rad > 1) continue;
      const d = BAYER[y & 3][x & 3] / 16;

      if (rad > 0.88) {
        // Top thick outer stone parapet wall
        const v = clamp(0.76 - dx * 0.18 + (dy < 0 ? 0.10 : -0.10), 0.2, 0.98);
        setPx(x, y, shade(R_SAND, v, d));
      } else if (rad > 0.44) {
        // Stepped tiered amphitheater seating rings sloping inward!
        const stepPos = (rad - 0.44) / 0.44 * 6;
        const stepFrac = stepPos - Math.floor(stepPos);
        const shadeDir = dy < 0 ? 0.18 : -0.16; // sunlit back seating, shaded front inner wall
        let v = 0.56 + shadeDir + (stepFrac < 0.28 ? -0.22 : 0.10) - dx * 0.10;
        const aisle = Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) < 0.06;
        if (aisle) v -= 0.14;
        setPx(x, y, shade(R_SAND, clamp(v, 0.06, 0.96), d));
      } else {
        // Central oval warm golden sand arena pit!
        const gr = (snoise(x * 0.22, y * 0.26) - 0.5) * 0.14;
        const shadowEdge = rad > 0.38 ? -0.25 : 0;
        const v = clamp(0.68 - dy * 0.28 + gr + shadowEdge, 0.10, 0.98);
        setPx(x, y, shade(R_PIT, v, d));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 106 || x > 134 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  function drawFlag(px, py, phase) {
    const len = 22;
    for (let i = 0; i < len; i++) {
      const f = i / len;
      const wy = py + Math.sin(phase - f * 4.5) * (1.2 + f * 3.0);
      const hh = Math.max(0.5, (1 - f * 0.72) * 5.2);
      const y0 = Math.round(wy - hh), y1 = Math.round(wy + hh);
      for (let y = y0; y <= y1; y++) {
        if (y < 5 || px + i >= S - 5) continue;
        if (y === y0 || y === y1) data[y * S + px + i] = OUT_D;
        else {
          const v = 0.56 + Math.cos(phase - f * 4.5) * 0.26 - ((y - y0) / Math.max(1, y1 - y0)) * 0.24;
          data[y * S + px + i] = shade(R_FLAG, clamp(v, 0.1, 0.96), BAYER[y & 3][(px + i) & 3] / 16);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const phase = t * (Math.PI * 2 / 24);

    // Three red Roman banners along upper edge waving rightward in unison
    for (let k = 0; k < poles.length; k++) {
      drawFlag(poles[k][0] + 1, poles[k][1] + 4, phase + k * 0.45);
    }

    // Light swirling sand dust wisps lifting across central oval arena floor!
    for (let k = 0; k < 4; k++) {
      const prog = ((t + k * 12) % 48) / 48;
      const dx = Math.round(cx - 10 + Math.sin(prog * 6.28 + k * 1.6) * 14 + prog * 18);
      const dy = Math.round(topY + 2 - prog * 10);
      const r = 3.5 + prog * 3.5;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.floor(dy - r); y <= Math.ceil(dy + r); y++) {
        for (let x = Math.floor(dx - r * 1.4); x <= Math.ceil(dx + r * 1.4); x++) {
          const dist = Math.hypot((x - dx) / (r * 1.4), (y - dy) / r);
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade * 0.75 > d) {
            data[y * S + x] = dist < 0.45 ? R_PIT[3] : R_PIT[2];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colosseum_arena_hi;
},
function(){
const bell_tower_hi = (() => {
  // 鐘楼　12fps・48コマ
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

  const R_CREAM = makeRamp(["#594238", "#876959", "#b5967e", "#dbbda0", "#f2dbc0", "#fff4dc"], 10);
  const R_ROOF = makeRamp(["#421122", "#6b1b2d", "#992638", "#c93640", "#ed6055", "#ff9d82"], 10);
  const R_BRONZE = makeRamp(["#382118", "#634029", "#8f623d", "#bd8c59", "#e3bc84", "#fff4b8"], 10);
  const R_RING = makeRamp(["#d48c24", "#ffc844", "#fff099", "#ffffff"], 6);
  const R_WOOD = makeRamp(["#2e1617", "#5c2f2a", "#874a34", "#b56c44"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#593a32"), OUT_L = hex("#8a5846");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function stoneWall(x, y, rowH, bw, baseL) {
    const row = Math.floor(y / rowH), py = y % rowH;
    const stag = (row & 1) ? (bw >> 1) : 0;
    const bx = Math.floor((x + stag) / bw), px = (x + stag) % bw;
    let v = baseL + (hash2(bx, row) - 0.5) * 0.12 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.08;
    if (py === 0 || px === 0) v -= 0.22;
    else if (py === 1) v += 0.10;
    return shade(R_CREAM, clamp(v, 0.06, 0.98), BAYER[y & 3][x & 3] / 16);
  }

  // Slender campanile cream stone shaft (x=54..110, y=79..146)
  for (let y = 79; y <= 146; y++) {
    const hw = y >= 134 ? 31 : 27;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / hw;
      let l = 0.68 - nx * 0.24;
      if (Math.abs(nx) > 0.78) l -= 0.10; // corner pilasters
      if (y === 80 || y === 81 || y === 133 || y === 134) l = y % 2 === 0 ? 0.90 : 0.34;
      setPx(x, y, stoneWall(x, y, 7, 11, l));
    }
  }

  // Open arched belfry stone frame pillars (y=46..80) — hollow transparent arch center for sky & swinging bell!
  for (let y = 46; y <= 80; y++) {
    for (let x = cx - 28; x <= cx + 28; x++) {
      const dx = x - cx;
      const inHole = Math.abs(dx) <= 18 && (y >= 62 || Math.hypot(dx, y - 62) <= 18);
      if (inHole) continue;
      const l = 0.68 - (dx / 28) * 0.26;
      setPx(x, y, stoneWall(x, y, 6, 9, l));
    }
  }
  // Wooden bell beam crossbar inside belfry ceiling
  for (let x = cx - 20; x <= cx + 20; x++) {
    setPx(x, 48, R_WOOD[2]); setPx(x, 49, R_WOOD[1]); setPx(x, 50, R_WOOD[0]);
  }
  // Belfry railing sill cornice
  for (let y = 78; y <= 84; y++) {
    for (let x = cx - 32; x <= cx + 32; x++) {
      setPx(x, y, shade(R_CREAM, y <= 79 ? 0.88 : y >= 83 ? 0.24 : 0.56 - (x - cx) * 0.004, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Small arched lancet stone vents & tall arched wooden door at tower base
  for (const vy of [94, 112]) {
    for (let y = vy; y <= vy + 10; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const dx = x - cx;
        if (Math.abs(dx) <= 3 && (y >= vy + 3 || Math.hypot(dx, y - (vy + 3)) <= 3)) {
          setPx(x, y, hex("#2b1f21"));
        } else if (Math.abs(dx) <= 5 && (y >= vy + 2 || Math.hypot(dx, y - (vy + 3)) <= 5)) {
          setPx(x, y, R_CREAM[dx < 0 ? 7 : 3]);
        }
      }
    }
  }
  for (let y = 128; y <= 146; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      const dx = x - cx;
      if (Math.abs(dx) <= 8 && (y >= 136 || Math.hypot(dx, y - 136) <= 8)) {
        const plank = (x % 3 === 0) ? -0.18 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.56 + plank, 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
      } else if (Math.abs(dx) <= 10 && (y >= 135 || Math.hypot(dx, y - 136) <= 10)) {
        setPx(x, y, R_CREAM[dx < 0 ? 8 : 3]);
      }
    }
  }

  // Steep red terracotta pyramidal roof (y=18..47) + gold cross finial
  for (let y = 18; y <= 47; y++) {
    const t = (y - 18) / 29;
    const hw = Math.round(3 + t * 33);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const row = Math.floor((y - 18) / 5);
      const py = (y - 18) % 5;
      const stag = (row & 1) ? 4 : 0;
      const tx = Math.floor((x + stag) / 8), px = (x + stag) % 8;
      let v = 0.64 - nx * 0.28 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 4 || px === 0) v -= 0.24;
      setPx(x, y, shade(R_ROOF, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }
  for (let y = 12; y <= 19; y++) {
    setPx(cx, y, R_RING[1]); setPx(cx - 1, y, R_RING[2]);
  }
  for (let x = cx - 4; x <= cx + 4; x++) setPx(x, 15, R_RING[2]);

  // Base step curb
  for (let y = 144; y <= 148; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      setPx(x, y, stoneWall(x, y, 4, 12, y === 144 ? 0.84 : y === 148 ? 0.22 : 0.52));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 114 ? OUT_D : y < 50 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Large bronze bell swinging powerfully left-right inside open arch (pivots at (cx, 50))
    const ang = Math.sin(t * (Math.PI * 2 / 48)) * 0.58;
    const co = Math.cos(ang), si = Math.sin(ang);
    const pivX = cx, pivY = 50;

    // Expanding golden chime ring right after swing peaks (around t=10..20 and t=34..44)
    for (const strike of [10, 34]) {
      const age = (t - strike + 48) % 48;
      if (age >= 0 && age < 13) {
        const prog = age / 13;
        const r = 10 + prog * 28;
        const ringCx = Math.round(cx + (strike === 10 ? 8 : -8));
        const ringCy = 66;
        const fade = 1 - prog;
        for (let y = Math.max(20, Math.floor(ringCy - r - 2)); y <= Math.min(115, Math.ceil(ringCy + r + 2)); y++) {
          for (let x = Math.max(10, Math.floor(ringCx - r - 2)); x <= Math.min(S - 10, Math.ceil(ringCx + r + 2)); x++) {
            const dist = Math.hypot(x - ringCx, y - ringCy);
            const band = Math.abs(dist - r);
            if (band < 2.4) {
              const d = BAYER[y & 3][x & 3] / 16;
              if ((1 - band / 2.4) * fade > d * 0.9) {
                data[y * S + x] = band < 1.0 && fade > 0.45 ? R_RING[3] : R_RING[1];
              }
            }
          }
        }
      }
    }

    // Draw rotated bronze bell body + brass clapper
    for (let dy = 0; dy <= 24; dy++) {
      const f = dy / 24;
      const bw = 4 + Math.pow(f, 1.55) * 9.5;
      for (let dx = -Math.ceil(bw); dx <= Math.ceil(bw); dx++) {
        if (Math.abs(dx) > bw) continue;
        const tx = Math.round(pivX + co * dx - si * dy);
        const ty = Math.round(pivY + si * dx + co * dy);
        if (tx < 4 || tx >= S - 4 || ty < 4 || ty >= S - 4) continue;
        const nx = dx / Math.max(1, bw);
        let v = 0.62 - nx * 0.34 + (dy > 20 ? 0.16 : 0);
        if (dy < 3) v = 0.40; // crown hanger
        if (dy === 19 || dy === 20) v -= 0.18; // embossed rim ring
        data[ty * S + tx] = shade(R_BRONZE, clamp(v, 0.08, 0.98), BAYER[ty & 3][tx & 3] / 16);
      }
    }
    // Bell clapper swinging slightly behind phase
    const cAng = ang * 1.15;
    const clX = Math.round(pivX - Math.sin(cAng) * 24);
    const clY = Math.round(pivY + Math.cos(cAng) * 24);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) data[(clY + dy) * S + clX + dx] = dy < 0 ? R_RING[2] : R_BRONZE[1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bell_tower_hi;
},
function(){
const royal_palace_hi = (() => {
  // 王宮　12fps・48コマ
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

  const R_MARBLE = makeRamp(["#49526b", "#6e7994", "#96a3bf", "#bcc6dc", "#dfe6f2", "#f7faff"], 10);
  const R_GOLD = makeRamp(["#6e3b1f", "#ab6424", "#de982b", "#ffc844", "#fff099", "#fff9d4"], 10);
  const R_BLUE = makeRamp(["#1a2b57", "#294077", "#3a62ab", "#578cd6", "#8ec2f5"], 8);
  const R_FLAG = makeRamp(["#1a3673", "#2650a3", "#3878db", "#75b3ff"], 6);
  const R_CARPET = makeRamp(["#5e1226", "#961e30", "#cf3240", "#ed5858"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#3b4463"), OUT_L = hex("#6c7d9e");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function marble(x, y, l) {
    const gr = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
    const seam = (y % 8 === 0 || (x + ((Math.floor(y / 8) & 1) * 7)) % 14 === 0) ? -0.14 : 0;
    return shade(R_MARBLE, clamp(l + gr + seam, 0.10, 0.98), BAYER[y & 3][x & 3] / 16);
  }

  // Flagpole mast atop golden dome
  for (let y = 12; y <= 34; y++) {
    setPx(cx - 1, y, R_GOLD[4]);
    setPx(cx, y, R_GOLD[2]);
  }
  setPx(cx, 11, R_GOLD[5]);

  // Flanking symmetrical palace wings (x=14..52 and x=112..150, y=82..142)
  for (const [wx0, wx1] of [[14, 52], [112, 150]]) {
    // Arched blue slate wing roof
    for (let y = 66; y <= 84; y++) {
      const t = (y - 66) / 18;
      const pad = Math.round((1 - t) * 6);
      for (let x = wx0 - 2 + pad; x <= wx1 + 2 - pad; x++) {
        let v = 0.62 - ((x - (wx0 + wx1) / 2) / 22) * 0.22 + (((y % 4) === 0) ? -0.14 : 0);
        if (y === 66 || y === 67) v = 0.88; // golden crest rim
        setPx(x, y, y <= 67 ? R_GOLD[3] : shade(R_BLUE, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
    // Wing white marble walls
    for (let y = 84; y <= 142; y++) {
      for (let x = wx0; x <= wx1; x++) {
        let l = 0.72 - ((x - wx0) / 38) * 0.16;
        if (y === 84 || y === 112 || y === 113 || y === 141) l = y % 2 === 0 ? 0.90 : 0.42;
        setPx(x, y, marble(x, y, l));
      }
    }
    // Symmetric arched blue palace panes (2 per floor)
    for (const py of [91, 119]) {
      for (const px of [wx0 + 10, wx1 - 10]) {
        for (let y = py; y <= py + 15; y++) {
          for (let x = px - 5; x <= px + 5; x++) {
            const dx = x - px;
            if (Math.abs(dx) <= 4 && (y >= py + 4 || Math.hypot(dx, y - (py + 4)) <= 4)) {
              const sheen = (x - px + y - py) % 7 < 2 ? 0.22 : 0;
              setPx(x, y, shade(R_BLUE, clamp(0.45 + sheen, 0.08, 0.95), BAYER[y & 3][x & 3] / 16));
            } else if (Math.abs(dx) <= 5 && (y >= py + 3 || Math.hypot(dx, y - (py + 4)) <= 5)) {
              setPx(x, y, R_GOLD[dx < 0 ? 3 : 1]);
            }
          }
        }
      }
    }
  }

  // Central grand marble pavilion body (x=50..114, y=68..142)
  for (let y = 68; y <= 142; y++) {
    for (let x = 50; x <= 114; x++) {
      let l = 0.76 - ((x - cx) / 36) * 0.16;
      if (y === 68 || y === 69 || y === 98 || y === 99) l = y % 2 === 0 ? 0.92 : 0.42;
      setPx(x, y, marble(x, y, l));
    }
  }

  // Classical fluted marble colonnade pillars flanking grand royal portal
  for (const px of [58, 69, 95, 106]) {
    for (let y = 100; y <= 142; y++) {
      for (let x = px - 3; x <= px + 3; x++) {
        const nx = (x - px) / 3;
        setPx(x, y, shade(R_MARBLE, clamp(0.76 - nx * 0.24, 0.2, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Grand central royal red-carpeted arched entrance portal
  for (let y = 106; y <= 142; y++) {
    for (let x = cx - 12; x <= cx + 12; x++) {
      const dx = x - cx;
      const inArch = Math.abs(dx) <= 9 && (y >= 116 || Math.hypot(dx, y - 116) <= 9);
      const inTrim = Math.abs(dx) <= 12 && (y >= 115 || Math.hypot(dx, y - 116) <= 12);
      if (inArch) {
        setPx(x, y, shade(R_CARPET, clamp(0.56 - (y - 106) * 0.01 + (Math.abs(dx) > 6 ? 0.18 : 0), 0.1, 0.92), BAYER[y & 3][x & 3] / 16));
      } else if (inTrim) {
        setPx(x, y, R_GOLD[dx < 0 ? 4 : 2]);
      }
    }
  }
  // Upper royal golden-framed blue balcony pane
  for (let y = 76; y <= 92; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const dx = x - cx;
      if (Math.abs(dx) <= 5 && (y >= 81 || Math.hypot(dx, y - 81) <= 5)) {
        setPx(x, y, shade(R_BLUE, 0.56 - dx * 0.05, BAYER[y & 3][x & 3] / 16));
      } else if (Math.abs(dx) <= 7 && (y >= 80 || Math.hypot(dx, y - 81) <= 7)) {
        setPx(x, y, R_GOLD[3]);
      }
    }
  }

  // Drum collar base under golden dome
  for (let y = 62; y <= 69; y++) {
    for (let x = cx - 26; x <= cx + 26; x++) {
      const nx = (x - cx) / 26;
      setPx(x, y, shade(R_MARBLE, clamp(0.74 - nx * 0.24, 0.2, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Marble stepped plinth terrace + red royal carpet runner
  for (let y = 141; y <= 147; y++) {
    for (let x = 10; x <= 154; x++) {
      if (Math.abs(x - cx) <= 9) {
        setPx(x, y, Math.abs(x - cx) >= 7 ? R_GOLD[3] : shade(R_CARPET, 0.62 - (y - 141) * 0.06, BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, marble(x, y, y === 141 ? 0.90 : y === 147 ? 0.26 : 0.60));
      }
    }
  }

  // Dome pixel mask (rendered dynamically with sweeping golden specular glint!)
  const domeMask = [];
  for (let y = 30; y <= 63; y++) {
    const dy = (y - 63) / 31;
    const hw = Math.round(Math.sqrt(Math.max(0, 1 - dy * dy)) * 27);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = (x - cx) / 27;
      const z = Math.sqrt(Math.max(0.02, 1 - dx * dx - dy * dy * 0.92));
      const rib = Math.sin(dx * Math.PI * 5) * 0.08;
      const baseV = clamp(0.56 - dx * 0.30 + z * 0.24 - (dy + 1) * 0.14 + rib, 0.08, 0.88);
      occ[y * S + x] = 1;
      base[y * S + x] = R_GOLD[5];
      domeMask.push([x, y, baseV]);
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 144 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Sweeping diagonal metallic sheen across golden dome!
    const sweepPos = -24 + (t / 48) * 90;
    for (const [x, y, baseV] of domeMask) {
      const diag = (x - cx) + (y - 46) * 0.9 - sweepPos;
      const glint = Math.abs(diag) < 5.5 ? (1 - Math.abs(diag) / 5.5) * 0.48 : 0;
      const v = clamp(baseV + glint, 0.08, 0.99);
      data[y * S + x] = shade(R_GOLD, v, BAYER[y & 3][x & 3] / 16);
    }

    // Blue royal banner flag atop spire waving rightward
    const phase = t * (Math.PI * 2 / 24);
    for (let i = 0; i < 24; i++) {
      const f = i / 24;
      const wy = 18 + Math.sin(phase - f * 4.2) * (1.2 + f * 3.0);
      const hh = Math.max(0.5, (1 - f * 0.72) * 5.2);
      const y0 = Math.round(wy - hh), y1 = Math.round(wy + hh);
      for (let y = y0; y <= y1; y++) {
        if (y === y0 || y === y1) data[y * S + cx + 1 + i] = OUT_D;
        else {
          const v = 0.56 + Math.cos(phase - f * 4.2) * 0.24 - ((y - y0) / Math.max(1, y1 - y0)) * 0.20;
          data[y * S + cx + 1 + i] = shade(R_FLAG, clamp(v, 0.1, 0.96), BAYER[y & 3][(cx + 1 + i) & 3] / 16);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return royal_palace_hi;
},
function(){
const witch_cottage_hi = (() => {
  // 魔女の隠れ家　12fps・48コマ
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

  const R_ROOF = makeRamp(["#11152b", "#1e294d", "#324478", "#4d67a3", "#708ecc", "#9dbbe8"], 10);
  const R_WOOD = makeRamp(["#29161b", "#472521", "#6b3b2c", "#96583b", "#c47d54"], 8);
  const R_STONE = makeRamp(["#2b283b", "#454259", "#64617d", "#8888a6", "#b2b6cc"], 8);
  const R_MOSS = makeRamp(["#213b29", "#3c6138", "#618f47", "#8cc261"], 6);
  const R_SMOKE = makeRamp(["#422661", "#643d87", "#9362ba", "#c496e3", "#ebd4fa"], 8);
  const R_GLOW = makeRamp(["#12332a", "#20664c", "#40b07a", "#8cf0ac", "#ddffdf"], 8);
  const OUT_D = hex("#241428"), OUT_M = hex("#3f2d4f"), OUT_L = hex("#586894");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Mossy crooked stone chimney on left (x=34..54, y=36..86)
  for (let y = 36; y <= 86; y++) {
    const cap = y <= 42;
    const lean = Math.round(Math.sin((86 - y) * 0.08) * 2);
    const x0 = 36 + lean - (cap ? 3 : 0), x1 = 52 + lean + (cap ? 3 : 0);
    for (let x = x0; x <= x1; x++) {
      const row = Math.floor(y / 6), sx = (x + (row & 1) * 4) % 9;
      let v = cap ? (y < 39 ? 0.82 : 0.40) : 0.56 - (x - x0) * 0.015;
      if (y % 6 === 0 || sx === 0) v -= 0.24;
      if (snoise(x * 0.2 + 3, y * 0.2) < 0.26) {
        setPx(x, y, shade(R_MOSS, 0.52, BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Timber wooden cottage walls (x=34..130, y=82..142)
  for (let y = 82; y <= 142; y++) {
    for (let x = 34; x <= 130; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const plank = (x % 8 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.35, y * 0.14) - 0.5) * 0.14;
      let v = 0.48 + plank + grain - (x - 34) * 0.002;
      if (y < 92) v -= 0.20;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.94), d));
    }
  }

  // Mossy cobblestone base foundation
  for (let y = 132; y <= 146; y++) {
    for (let x = 31; x <= 133; x++) {
      const row = Math.floor(y / 5), sx = (x + (row & 1) * 5) % 10;
      let v = y <= 133 ? 0.72 : y >= 145 ? 0.18 : 0.48;
      if (y % 5 === 0 || sx === 0) v -= 0.24;
      if (snoise(x * 0.18 + 9, y * 0.2) < 0.30) {
        setPx(x, y, shade(R_MOSS, 0.48, BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Whimsical bent witch-hat navy roof bending gently toward upper right! (y=16..87)
  for (let y = 16; y <= 87; y++) {
    const t = (y - 16) / 71;
    // Tip curves gracefully right near the top!
    const center = cx + Math.pow(1 - t, 2.2) * 26;
    const hw = Math.round(2.5 + Math.pow(t, 1.38) * 62);
    for (let x = Math.round(center - hw); x <= Math.round(center + hw); x++) {
      if (x < 10 || x >= S - 10) continue;
      const nx = (x - center) / Math.max(1, hw);
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 16) / 6), py = (y - 16) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.62 - nx * 0.26 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.24;
      if (py === 0) v += 0.14;
      if (y > 76 && snoise(x * 0.16, y * 0.22) < 0.22) {
        setPx(x, y, shade(R_MOSS, 0.52, d));
      } else {
        setPx(x, y, shade(R_ROOF, clamp(v, 0.05, 0.96), d));
      }
    }
  }
  // Curved purple witch-hat ribbon brim band
  for (let y = 78; y <= 82; y++) {
    for (let x = 22; x <= 142; x++) {
      setPx(x, y, shade(R_SMOKE, y === 78 ? 0.72 : 0.34, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Left arched plank door with brass knob
  for (let y = 98; y <= 142; y++) {
    for (let x = 44; x <= 74; x++) {
      const dx = x - 59;
      const inDoor = Math.abs(dx) <= 12 && (y >= 111 || Math.hypot(dx, y - 111) <= 12);
      const inTrim = Math.abs(dx) <= 15 && (y >= 109 || Math.hypot(dx, y - 111) <= 15);
      if (inDoor) {
        const plank = (x % 4 === 0) ? -0.18 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.58 + plank, 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
        if (dx === 7 && y === 126) setPx(x, y, hex("#ffca4d"));
      } else if (inTrim) {
        setPx(x, y, R_WOOD[1]);
      }
    }
  }

  // Round glowing pane frame on right wall (cx=103, cy=114, r=14)
  for (let y = 98; y <= 130; y++) {
    for (let x = 87; x <= 119; x++) {
      const dist = Math.hypot(x - 103, y - 114);
      if (dist <= 15.5 && dist > 12.2) {
        setPx(x, y, shade(R_WOOD, 0.65 - (x - 103 + y - 114) * 0.02, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 130 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Flickering mystical greenish lamp inside round pane (cx=103, cy=114)
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 16));
    for (let y = 101; y <= 127; y++) {
      for (let x = 90; x <= 116; x++) {
        const dx = x - 103, dy = y - 114;
        const dist = Math.hypot(dx, dy);
        if (dist > 12.3) continue;
        if (Math.abs(dx) < 1 || Math.abs(dy) < 1) {
          data[y * S + x] = R_WOOD[1];
        } else {
          const v = clamp(0.42 + (1 - dist / 12.3) * 0.45 + flick * 0.16, 0.1, 0.99);
          data[y * S + x] = shade(R_GLOW, v, BAYER[y & 3][x & 3] / 16);
        }
      }
    }

    // Soft purple dithered smoke puffs rising gently from mossy stone chimney (x~44, y=35 -> y=8)
    for (let p = 0; p < 4; p++) {
      const prog = ((t + p * 12) % 48) / 48;
      const sy = Math.round(34 - prog * 23);
      const sx = Math.round(44 + Math.sin(prog * 5 + p) * 4 + prog * 8);
      const rad = 4.2 + prog * 6.2;
      const fade = 1 - prog * 0.65;
      for (let y = Math.max(5, Math.floor(sy - rad)); y <= Math.min(37, Math.ceil(sy + rad)); y++) {
        for (let x = Math.max(6, Math.floor(sx - rad)); x <= Math.min(S - 6, Math.ceil(sx + rad)); x++) {
          const dist = Math.hypot((x - sx) * 0.9, y - sy) / rad;
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade > d * 0.85) {
            data[y * S + x] = shade(R_SMOKE, clamp(0.38 + fade * 0.4 + (sy - y) * 0.06, 0.08, 0.98), d);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return witch_cottage_hi;
},
function(){
const bandit_camp_hi = (() => {
  // 山賊の砦　12fps・48コマ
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

  const R_LOG = makeRamp(["#36191a", "#5c2f2a", "#824632", "#a86240", "#cf895a", "#e8b382"], 10);
  const R_CLOTH = makeRamp(["#786a73", "#a89899", "#d6c5b8", "#f2e4d3", "#fff5e8"], 8);
  const R_GOLD = makeRamp(["#7d5324", "#b88644", "#e6b46e", "#f7dd94"], 6);
  const R_FLAG = makeRamp(["#5e1226", "#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_FIRE = makeRamp(["#5c121f", "#b8252b", "#eb5e28", "#ffa834", "#fff49c"], 8);
  const R_STONE = makeRamp(["#2c2633", "#4b4354", "#6e6578", "#9a91a3"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#452624"), OUT_L = hex("#7a4b38");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Tall wooden banner flagpole in center (x=81..83, y=14..98)
  for (let y = 14; y <= 98; y++) {
    setPx(81, y, R_LOG[6]);
    setPx(82, y, R_LOG[4]);
    setPx(83, y, R_LOG[1]);
  }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy <= 5) setPx(82 + dx, 12 + dy, R_GOLD[dy < 0 ? 3 : 2]);
  }

  // Left tall wooden watchtower (x=28..68, y=24..96)
  // Support legs
  for (const lx of [32, 62]) {
    for (let y = 52; y <= 96; y++) {
      for (let x = lx; x <= lx + 4; x++) {
        setPx(x, y, shade(R_LOG, clamp(0.60 - (x - lx) * 0.12, 0.12, 0.9), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Wooden watchtower cross-braces
  for (let i = 0; i <= 30; i++) {
    setPx(36 + i, 56 + i, R_LOG[3]); setPx(36 + i, 57 + i, R_LOG[2]);
    setPx(62 - i, 56 + i, R_LOG[3]); setPx(62 - i, 57 + i, R_LOG[2]);
  }
  // Watchtower cabin box (x=28..70, y=42..60)
  for (let y = 42; y <= 60; y++) {
    for (let x = 28; x <= 70; x++) {
      const horiz = (y % 5 === 0);
      setPx(x, y, shade(R_LOG, clamp(0.56 - (x - 28) * 0.005 + (horiz ? -0.20 : 0), 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Watchtower pitched canvas roof
  for (let y = 24; y <= 43; y++) {
    const t = (y - 24) / 19;
    const hw = Math.round(4 + t * 22);
    for (let x = 49 - hw; x <= 49 + hw; x++) {
      setPx(x, y, shade(R_GOLD, clamp(0.76 - (x - 49) * 0.014, 0.14, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Right cloth-draped bandit tent hut behind palisade (x=94..138, y=54..100)
  for (let y = 54; y <= 100; y++) {
    const t = (y - 54) / 46;
    const hw = Math.round(3 + t * 22);
    for (let x = 116 - hw; x <= 116 + hw; x++) {
      const nx = (x - 116) / Math.max(1, hw);
      const fold = Math.sin(nx * Math.PI * 3) * 0.08;
      setPx(x, y, shade(R_CLOTH, clamp(0.68 - nx * 0.24 + fold, 0.12, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Front sharpened log palisade fence wrapping around open gateway (y=86..145)
  for (let x = 16; x <= 148; x += 8) {
    // Open camp entrance gate center (x=66..98)
    if (x >= 66 && x <= 94) continue;
    const tipH = 8 + Math.round(hash2(x, 3) * 8);
    const topY = 82 + (hash2(x, 7) > 0.5 ? 0 : 4);
    for (let y = topY; y <= 145; y++) {
      const distTop = y - topY;
      const hw = distTop < tipH ? Math.round((distTop / tipH) * 4) : 4;
      for (let lx = -hw + 1; lx <= hw; lx++) {
        const px = x + lx;
        if (px < 16 || px > 148) continue;
        const nx = lx / 4;
        const grain = (snoise(px * 0.4, y * 0.12) - 0.5) * 0.12;
        let v = (distTop < tipH ? 0.72 : 0.54) - nx * 0.24 + grain;
        if (lx === hw) v -= 0.18;
        setPx(px, y, shade(R_LOG, clamp(v, 0.06, 0.96), BAYER[y & 3][px & 3] / 16));
      }
    }
  }
  // Horizontal lashed timber rail tying log stakes together
  for (const ry of [104, 130]) {
    for (let x = 16; x <= 148; x++) {
      if (x >= 67 && x <= 95) continue;
      for (let dy = 0; dy <= 3; dy++) {
        setPx(x, ry + dy, R_LOG[dy === 0 ? 6 : dy === 3 ? 1 : 4]);
      }
    }
  }

  // Campfire stone ring & crossed firewood logs in entrance center (cx=82, y=132..144)
  for (let i = -12; i <= 12; i++) {
    setPx(82 + i, 139 + Math.round(i * 0.25), R_LOG[2]);
    setPx(82 + i, 140 + Math.round(i * 0.25), R_LOG[1]);
    setPx(82 + i, 139 - Math.round(i * 0.25), R_LOG[3]);
    setPx(82 + i, 140 - Math.round(i * 0.25), R_LOG[1]);
  }
  for (let sx = 68; sx <= 96; sx += 7) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) setPx(sx + dx, 143 + dy, R_STONE[dy < 0 ? 3 : 1]);
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Large red bandit flag flapping briskly rightward atop flagpole (y=16..38)
    const phase = t * (Math.PI * 2 / 24);
    for (let i = 0; i < 32; i++) {
      const f = i / 32;
      const wy = 24 + Math.sin(phase - f * 4.5) * (1.8 + f * 3.8);
      const hh = Math.max(0.6, (1 - f * 0.65) * 8.2);
      const y0 = Math.round(wy - hh), y1 = Math.round(wy + hh);
      for (let y = y0; y <= y1; y++) {
        if (y === y0 || y === y1) data[y * S + 84 + i] = OUT_D;
        else {
          const v = 0.56 + Math.cos(phase - f * 4.5) * 0.25 - ((y - y0) / Math.max(1, y1 - y0)) * 0.24;
          data[y * S + 84 + i] = shade(R_FLAG, clamp(v, 0.08, 0.96), BAYER[y & 3][(84 + i) & 3] / 16);
        }
      }
    }

    // Roaring campfire blazing in gateway entrance (cx=82, base y=139) + flying orange sparks
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 12));
    for (let dy = -26; dy <= 1; dy++) {
      const fh = (dy + 26) / 27;
      const sway = Math.round(Math.sin(t * 0.45 - dy * 0.22) * (1 - fh) * 4.5);
      const hw = Math.round(Math.sin(fh * Math.PI) * (10 + flick * 2.5));
      for (let dx = -hw; dx <= hw; dx++) {
        const y = 139 + dy, x = 82 + dx + sway;
        const v = clamp(1 - Math.abs(dx) / Math.max(1, hw) * 0.52 - (1 - fh) * 0.54 + flick * 0.14, 0.08, 0.99);
        data[y * S + x] = shade(R_FIRE, v, BAYER[y & 3][x & 3] / 16);
      }
    }
    for (let k = 0; k < 5; k++) {
      const prog = ((t * 1.3 + k * 9.6) % 48) / 48;
      const ex = Math.round(82 + Math.sin(prog * 8 + k * 2) * 10);
      const ey = Math.round(126 - prog * 34);
      data[ey * S + ex] = prog < 0.4 ? R_FIRE[4] : R_FIRE[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bandit_camp_hi;
},
function(){
const stable_barn_hi = (() => {
  // 馬小屋　12fps・48コマ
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

  const R_WOOD = makeRamp(["#2e1617", "#4d251d", "#753c28", "#9e5835", "#c77d48", "#eba869"], 10);
  const R_ROOF = makeRamp(["#261317", "#422021", "#66322b", "#8a4835", "#b06542"], 8);
  const R_HAY = makeRamp(["#6e4a1f", "#9e6f31", "#cc9c49", "#ecc86c", "#fff0a6"], 8);
  const R_STONE = makeRamp(["#38313b", "#594f59", "#807378", "#ab9b98", "#cfc0b8"], 8);
  const R_LAMP = makeRamp(["#8f4214", "#d9821e", "#ffc844", "#fff7ba"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#452622"), OUT_L = hex("#754230");
  const INSIDE = hex("#180f16");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Main barn vertical plank front wall + gable peak (x=28..136, y=30..138)
  for (let y = 30; y <= 138; y++) {
    const hw = y < 78 ? Math.min(54, Math.round(6 + (y - 30) * 1.15)) : 54;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const plank = (x % 8 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.42, y * 0.10) - 0.5) * 0.14;
      let v = 0.56 - (x - cx) * 0.002 + plank + grain;
      if (y > 74 && y < 84) v -= 0.18;
      if (x <= cx - 50 || x >= cx + 50) v -= 0.10;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.96), d));
    }
  }

  // Hay loft dark arched opening + golden hay spilling over sill! (x=66..98, y=52..78)
  for (let y = 52; y <= 78; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      if (x <= cx - 13 || x >= cx + 13 || y <= 54 || y >= 76) {
        setPx(x, y, R_WOOD[1]);
      } else {
        setPx(x, y, INSIDE);
      }
    }
  }
  // Golden hay straws overflowing bottom of loft ledge
  for (let y = 69; y <= 82; y++) {
    for (let x = cx - 16; x <= cx + 16; x++) {
      const straw = snoise(x * 0.6, y * 0.25);
      if (y < 76 && straw < 0.35) continue;
      if (y >= 76 && straw < 0.48 - (82 - y) * 0.07) continue;
      setPx(x, y, shade(R_HAY, clamp(0.45 + straw * 0.52 - (y - 69) * 0.02, 0.08, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Heavy shingled gable pitched roof overhang (peak at cx=82, y=24)
  for (let y = 24; y <= 88; y++) {
    const outerHW = Math.round(4 + (y - 24) * 1.12);
    if (outerHW > 72) continue;
    for (let x = cx - outerHW; x <= cx + outerHW; x++) {
      const dx = Math.abs(x - cx);
      if (y > 32 && dx < outerHW - 11) continue; // open front gable timber face
      const d = BAYER[y & 3][x & 3] / 16;
      const row = Math.floor((y - 24) / 6), py = (y - 24) % 6;
      let v = 0.68 - ((x - cx) / 72) * 0.20 + (hash2(Math.floor(x / 10), row) - 0.5) * 0.12;
      if (dx >= outerHW - 4) v = 0.86; // sunlit bargeboard edge
      if (py === 5) v -= 0.22;
      setPx(x, y, shade(R_ROOF, clamp(v, 0.08, 0.96), d));
    }
  }
  // Golden hay bale tucked outside right corner
  for (let y = 123; y <= 138; y++) {
    for (let x = 115; x <= 134; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const bind = x === 120 || x === 129;
      const straw = (snoise(x * 0.55, y * 0.3) - 0.5) * 0.24;
      setPx(x, y, bind ? R_WOOD[2] : shade(R_HAY, clamp(0.62 + straw - (y - 123) * 0.02, 0.10, 0.96), d));
    }
  }

  // Split Dutch wooden stable doorway frame & recessed shadow cavity (x=54..108, y=94..138)
  for (let y = 90; y <= 138; y++) {
    for (let x = 52; x <= 112; x++) {
      if (x <= 56 || x >= 108 || y <= 94) {
        setPx(x, y, R_WOOD[y <= 94 ? 6 : 2]);
      } else {
        setPx(x, y, INSIDE);
      }
    }
  }
  // Lower Dutch door half (permanently closed with strong X-braced timber frame!)
  for (let y = 116; y <= 138; y++) {
    for (let x = 57; x <= 107; x++) {
      const dx = x - 57, dy = y - 116;
      const border = dx < 3 || dx > 47 || dy < 2 || dy > 20;
      const brace = Math.abs(dx / 50 - dy / 22) < 0.10 || Math.abs(dx / 50 - (1 - dy / 22)) < 0.10;
      const plank = (x % 6 === 0) ? -0.18 : 0;
      let v = border || brace ? 0.72 : 0.48 + plank;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Side wooden barred stable pane on left wall
  for (let y = 100; y <= 118; y++) {
    for (let x = 35; x <= 48; x++) {
      if (x <= 36 || x >= 47 || y <= 101 || y >= 117) setPx(x, y, R_WOOD[1]);
      else setPx(x, y, (x === 40 || x === 43) ? R_WOOD[4] : INSIDE);
    }
  }

  // Stone foundation curb base
  for (let y = 136; y <= 145; y++) {
    for (let x = 25; x <= 139; x++) {
      const row = Math.floor(y / 5), sx = (x + (row & 1) * 7) % 14;
      let v = y <= 137 ? 0.78 : y >= 144 ? 0.18 : 0.48;
      if (y % 5 === 0 || sx === 0) v -= 0.22;
      setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Hook nail for hanging brass lantern above right door post
  for (let y = 81; y <= 88; y++) setPx(118, y, R_STONE[1]);

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 134 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Upper Dutch stable door swinging slightly open to reveal dark warm loft cavity inside!
    const open = 0.5 - 0.5 * Math.cos(t * (Math.PI * 2 / 48));
    const doorW = Math.round(50 - open * 16); // hinged on left side (x=57)
    for (let y = 95; y <= 115; y++) {
      for (let x = 57; x < 57 + doorW; x++) {
        const dx = x - 57, dy = y - 95;
        const border = dx < 3 || dx >= doorW - 3 || dy < 2 || dy > 18;
        const brace = Math.abs(dx / Math.max(1, doorW) - dy / 20) < 0.12;
        const plank = (x % 6 === 0) ? -0.16 : 0;
        let v = border || brace ? 0.72 : 0.48 + plank;
        data[y * S + x] = shade(R_WOOD, clamp(v, 0.08, 0.94), BAYER[y & 3][x & 3] / 16);
      }
    }
    // Hanging brass barn lantern swaying gently next to entrance (pivots at (118, 86))
    const sway = Math.round(Math.sin(t * (Math.PI * 2 / 24)) * 3.0);
    const lx = 118 + sway, ly = 96;
    // Soft warm glow halo onto adjacent wooden planks
    for (let y = ly - 12; y <= ly + 12; y++) {
      for (let x = lx - 12; x <= lx + 12; x++) {
        if (!data[y * S + x]) continue;
        const dist = Math.hypot(x - lx, y - ly) / 12;
        if (dist < 1 && (1 - dist) * 0.45 > (BAYER[y & 3][x & 3] / 16) + 0.15) {
          data[y * S + x] = mix(data[y * S + x], R_LAMP[2], 0.35);
        }
      }
    }
    // Chain + lantern cap + glass globe
    for (let y = 86; y < ly - 4; y++) data[y * S + Math.round(118 + sway * ((y - 86) / 6))] = R_STONE[1];
    for (let dy = -5; dy <= 5; dy++) {
      const w = Math.abs(dy) >= 4 ? 3 : 4;
      for (let dx = -w; dx <= w; dx++) {
        if (Math.abs(dy) >= 4) data[(ly + dy) * S + lx + dx] = R_WOOD[1];
        else data[(ly + dy) * S + lx + dx] = Math.hypot(dx, dy) < 2.2 ? R_LAMP[3] : R_LAMP[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stable_barn_hi;
},
function(){
const stone_crypt_hi = (() => {
  // 地下墓所の入口　12fps・48コマ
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

  const R_STONE = makeRamp(["#1f1c2e", "#36334a", "#524f69", "#72708c", "#989ab5", "#c2c7db"], 10);
  const R_IRON = makeRamp(["#121524", "#282e45", "#485470", "#7687a8", "#adc0db"], 6);
  const R_MOSS = makeRamp(["#203828", "#3c6138", "#618f47", "#92bf61"], 6);
  const R_MIST = makeRamp(["#143366", "#2a6cc4", "#66b8ff", "#b8ebff", "#e8faff"], 8);
  const R_FIRE = makeRamp(["#8c3818", "#d97524", "#ffca4d", "#fff7ba"], 6);
  const OUT_D = hex("#141221"), OUT_M = hex("#322f47"), OUT_L = hex("#585875");
  const CAVERN = hex("#0e0f1c");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  function stoneMoss(x, y, rowH, bw, baseL, mossP) {
    const row = Math.floor(y / rowH), py = y % rowH;
    const stag = (row & 1) ? (bw >> 1) : 0;
    const bx = Math.floor((x + stag) / bw), px = (x + stag) % bw;
    let v = baseL + (hash2(bx, row) - 0.5) * 0.14 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.08;
    if (py === 0 || px === 0) v -= 0.24;
    else if (py === 1) v += 0.10;
    if (mossP > 0 && snoise(x * 0.16 + 4, y * 0.2) < mossP) {
      return shade(R_MOSS, clamp(0.45 + (py === 1 ? 0.22 : 0), 0.1, 0.96), BAYER[y & 3][x & 3] / 16);
    }
    return shade(R_STONE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16);
  }

  // Main stone mausoleum wall block (x=30..134, y=64..136)
  for (let y = 64; y <= 136; y++) {
    for (let x = 30; x <= 134; x++) {
      let l = 0.54 - (x - 30) * 0.002;
      if (y < 72) l -= 0.18;
      // Corner carved pilasters
      if (x <= 46 || x >= 118) l += 0.08;
      if (x === 46 || x === 118) l -= 0.18;
      const moss = (y > 116 || y < 74) ? 0.28 : 0.10;
      setPx(x, y, stoneMoss(x, y, 7, 13, l, moss));
    }
  }

  // Heavy triangular stone pediment roof (peak cx=82, y=22 down to eave y=64)
  for (let y = 22; y <= 65; y++) {
    const t = (y - 22) / 43;
    const hw = Math.round(6 + t * 56);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = Math.abs(x - cx);
      const isEdge = dx >= hw - 7 || y >= 59;
      let v = isEdge ? 0.72 - (x - cx) * 0.004 : 0.44 - (x - cx) * 0.003;
      if (y >= 62) v = 0.20;
      const moss = snoise(x * 0.15 + 2, y * 0.16) < 0.26 ? 0.4 : 0;
      setPx(x, y, stoneMoss(x, y, 6, 12, v, moss));
    }
  }

  // Dark recessed doorway cavity behind wrought-iron double gates (x=58..106, y=79..136)
  for (let y = 78; y <= 136; y++) {
    for (let x = 56; x <= 108; x++) {
      const dx = x - cx;
      const dist = y >= 94 ? Math.abs(dx) : Math.hypot(dx, y - 94);
      if (dist <= 22) setPx(x, y, CAVERN);
      else if (dist <= 26) setPx(x, y, shade(R_STONE, dx < 0 ? 0.74 : 0.34, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Flanking carved stone candle pedestals (left x=32, right x=132, y=108..136)
  for (const px of [32, 132]) {
    for (let y = 108; y <= 136; y++) {
      const hw = y <= 112 || y >= 131 ? 7 : 5;
      for (let x = px - hw; x <= px + hw; x++) {
        setPx(x, y, stoneMoss(x, y, 6, 9, 0.62 - (x - px) * 0.03, y > 125 ? 0.2 : 0));
      }
    }
    // White stubby wax candle atop pedestal
    for (let y = 102; y <= 108; y++) {
      setPx(px - 1, y, R_STONE[5]); setPx(px, y, R_STONE[5]); setPx(px + 1, y, R_STONE[3]);
    }
  }

  // Two wide mossy granite foundation stairs (y=134..147)
  for (let s = 0; s < 2; s++) {
    const y0 = 134 + s * 6, y1 = y0 + 6;
    const x0 = 24 - s * 5, x1 = 140 + s * 5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setPx(x, y, stoneMoss(x, y, 5, 16, y <= y0 + 1 ? 0.78 : y === y1 ? 0.20 : 0.48, y > y0 + 2 ? 0.26 : 0.14));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 110 || x > 134 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Subtle inner cavern blue glow behind wrought-iron bars
    for (let y = 84; y <= 135; y++) {
      for (let x = cx - 21; x <= cx + 21; x++) {
        const dx = x - cx;
        if (y < 94 && Math.hypot(dx, y - 94) > 21) continue;
        const f = Math.max(0, (y - 90) / 45);
        if (f * 0.48 > (BAYER[y & 3][x & 3] / 16)) {
          data[y * S + x] = f > 0.7 ? R_MIST[1] : R_MIST[0];
        }
      }
    }

    // Iron barred double gate drawn in front of dark crypt recess
    for (let y = 78; y <= 135; y++) {
      for (let x = cx - 21; x <= cx + 21; x++) {
        const dx = x - cx;
        if (y < 94 && Math.hypot(dx, y - 94) > 21) continue;
        const isVert = Math.abs(dx) === 0 || Math.abs(dx) === 1 || ((Math.abs(dx) % 6) === 0);
        const isHoriz = y === 98 || y === 116 || y === 131;
        if (isVert || isHoriz) {
          data[y * S + x] = (Math.abs(dx) === 1 || y === 116) ? R_IRON[3] : R_IRON[1];
        }
      }
    }

    // Pale icy-blue mist curling slowly outward through the iron gates onto the steps!
    for (let p = 0; p < 5; p++) {
      const prog = ((t + p * 9.6) % 48) / 48;
      const my = Math.round(123 + prog * 18);
      const mx = Math.round(cx + Math.sin(prog * 5.0 + p * 2.1) * (12 + prog * 18));
      const rx = 10 + prog * 11, ry = 4.5 + prog * 3.5;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.floor(my - ry); y <= Math.min(145, Math.ceil(my + ry)); y++) {
        for (let x = Math.max(26, Math.floor(mx - rx)); x <= Math.min(138, Math.ceil(mx + rx)); x++) {
          const dist = Math.hypot((x - mx) / rx, (y - my) / ry);
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade * 0.88 > d * 0.85) {
            data[y * S + x] = shade(R_MIST, clamp(0.45 + (1 - dist) * 0.42, 0.1, 0.98), d);
          }
        }
      }
    }

    // Flickering small orange candle flames atop flanking stone pedestals
    for (let k = 0; k < 2; k++) {
      const px = k === 0 ? 32 : 132;
      const sway = Math.round(Math.sin(t * 0.5 + k * 2.4));
      for (let dy = -8; dy <= 0; dy++) {
        const fh = (dy + 8) / 8;
        const hw = Math.round(Math.sin(fh * Math.PI) * 2.5);
        for (let dx = -hw; dx <= hw; dx++) {
          data[(101 + dy) * S + px + dx + (dy < -4 ? sway : 0)] = dy > -4 ? R_FIRE[3] : dy > -7 ? R_FIRE[2] : R_FIRE[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_crypt_hi;
},
function(){
const five_story_pagoda_hi = (() => {
  // 五重塔　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#657496", "#8ea0c2", "#c0cee3"], 10);
  const R_RED = makeRamp(["#42121f", "#731b26", "#a8292e", "#d64238", "#f26b4e"], 8);
  const R_PLASTER = makeRamp(["#9ea6bd", "#c9d2e3", "#edf2fa"], 5);
  const R_STONE = makeRamp(["#2f2b3d", "#4c475e", "#706d87", "#9998b3", "#c5cad9"], 8);
  const R_GOLD = makeRamp(["#734014", "#c4841e", "#ffc844", "#fff099", "#ffffff"], 8);
  const OUT_D = hex("#261522"), OUT_M = hex("#3e2433"), OUT_L = hex("#5d5873");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Stone terrace podium foundation base (y=137..149)
  for (let y = 137; y <= 149; y++) {
    const hw = y >= 145 ? 46 : 42;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const seam = ((x + (y > 142 ? 8 : 0)) % 14 === 0 || y === 142 || y === 145) ? -0.22 : 0;
      const v = clamp((y === 137 ? 0.80 : y === 149 ? 0.16 : 0.48) + seam, 0.05, 0.96);
      setPx(x, y, shade(R_STONE, v, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Five gracefully tapering pagoda tiers (bottom=0 to top=4)
  const bellTips = [];
  for (let t = 0; t < 5; t++) {
    const wallY1 = 137 - t * 21;
    const wallY0 = wallY1 - 10;
    const wallHW = 31 - t * 4;
    const roofY1 = wallY0 + 1;
    const roofY0 = roofY1 - 11;
    const roofBotHW = wallHW + 20 - t * 1.4;
    const roofTopHW = wallHW - 1;

    // Vermilion red wooden tier walls with crisp white plaster infill panels & pillars
    for (let y = wallY0; y <= wallY1; y++) {
      for (let x = cx - wallHW; x <= cx + wallHW; x++) {
        const dx = Math.abs(x - cx);
        const isBeam = y <= wallY0 + 2 || y >= wallY1 - 2;
        const isPillar = (dx % Math.max(8, Math.round(wallHW / 2.2))) <= 1 || dx >= wallHW - 2;
        if (isBeam || isPillar) {
          setPx(x, y, shade(R_RED, clamp(0.64 - (x - cx) * 0.008 - (y < wallY0 + 2 ? 0.16 : 0), 0.10, 0.96), BAYER[y & 3][x & 3] / 16));
        } else {
          setPx(x, y, shade(R_PLASTER, clamp(0.76 - (x - cx) * 0.006 - (wallY1 - y < 2 ? 0.12 : 0), 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
    // Red balustrade rail along lower rim of each tier
    if (t > 0) {
      for (let x = cx - wallHW - 3; x <= cx + wallHW + 3; x++) {
        setPx(x, wallY1, R_RED[5]);
        if ((x - cx) % 5 === 0) setPx(x, wallY1 - 1, R_RED[6]);
      }
    }

    // Sweeping upturned blue-grey ceramic kawara roof eave!
    for (let y = roofY0; y <= roofY1; y++) {
      const f = (y - roofY0) / Math.max(1, roofY1 - roofY0);
      const hw = Math.round(roofTopHW + Math.pow(f, 0.85) * (roofBotHW - roofTopHW));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const normX = dx / Math.max(1, hw);
        // Dramatic Japanese upturned eave curve at outer tips!
        const lift = Math.pow(Math.max(0, normX - 0.65) / 0.35, 1.8) * 4.5;
        const ty = Math.round(y - lift);
        const rib = Math.sin((x - cx) * 0.95) * 0.18;
        let v = 0.56 - (x - cx) * 0.005 + rib - (f > 0.85 ? 0.18 : 0);
        if (y === roofY0) v = 0.82;
        if (y === roofY1) v = rib > 0.05 ? 0.78 : 0.22;
        setPx(x, ty, shade(R_TILE, clamp(v, 0.06, 0.96), BAYER[ty & 3][x & 3] / 16));
      }
    }
    // Store upturned corner eave bell anchor points
    bellTips.push([cx - Math.round(roofBotHW) + 2, roofY1 - 2]);
    bellTips.push([cx + Math.round(roofBotHW) - 2, roofY1 - 2]);
  }

  // Tall sacred golden sorin spire atop 5th roof (y=12..34)
  for (let y = 13; y <= 34; y++) {
    setPx(cx - 1, y, R_GOLD[3]); setPx(cx, y, R_GOLD[2]); setPx(cx + 1, y, R_GOLD[0]);
  }
  for (const ry of [18, 22, 26, 30]) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      setPx(x, ry, x < cx ? R_GOLD[3] : R_GOLD[1]);
    }
  }
  setPx(cx, 12, R_GOLD[4]);

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 120 || x > 128 ? OUT_D : y < 48 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Tiny golden eave wind-bells swaying gracefully at all 5 roof tier corners!
    for (let i = 0; i < bellTips.length; i++) {
      const [bx, by] = bellTips[i];
      const sway = Math.round(Math.sin(t * (Math.PI * 2 / 24) + (i >> 1) * 0.6) * 1.4);
      data[(by + 1) * S + bx] = R_GOLD[1];
      data[(by + 2) * S + bx + sway] = R_GOLD[2];
      data[(by + 3) * S + bx + sway] = R_GOLD[3];
      data[(by + 4) * S + bx + sway] = R_GOLD[1];
    }

    // Sequential shimmering glints traveling up the golden sorin spire rings!
    const ringYs = [30, 26, 22, 18, 13];
    const active = Math.floor((t / 48) * 5);
    const sy = ringYs[active];
    const sparkle = (t % 10) < 6;
    if (sparkle) {
      data[sy * S + cx] = R_GOLD[4];
      data[sy * S + cx - 2] = R_GOLD[4]; data[sy * S + cx + 2] = R_GOLD[4];
      data[(sy - 2) * S + cx] = R_GOLD[4]; data[(sy + 2) * S + cx] = R_GOLD[4];
      data[sy * S + cx - 1] = R_GOLD[3]; data[sy * S + cx + 1] = R_GOLD[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return five_story_pagoda_hi;
},
function(){
const onsen_ryokan_hi = (() => {
  // 温泉旅館　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1b29", "#2a2f45", "#434c69", "#636e91", "#8c9ab8", "#bec9de"], 10);
  const R_WOOD = makeRamp(["#2d1616", "#4d2424", "#753828", "#a35432", "#cc7a44", "#eba869"], 10);
  const R_SHOJI = makeRamp(["#9e733b", "#d9a24c", "#ffca4d", "#fff099", "#fff9d4"], 8);
  const R_NOREN = makeRamp(["#121d36", "#233966", "#385a94", "#6489c4"], 6);
  const R_STONE = makeRamp(["#2e2a3c", "#4c4761", "#76738f", "#a3a4bd", "#ced3e3"], 8);
  const R_STEAM = makeRamp(["#9ea8bd", "#c9d2e3", "#edf2fa", "#ffffff"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#3a2933"), OUT_L = hex("#585d7a");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 92;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Bathhouse stone steam wall annex behind left (x=18..48, y=94..142)
  for (let y = 94; y <= 142; y++) {
    for (let x = 18; x <= 48; x++) {
      const row = Math.floor(y / 6), sx = (x + (row & 1) * 6) % 12;
      let v = 0.48 - (x - 18) * 0.004;
      if (y % 6 === 0 || sx === 0) v -= 0.22;
      setPx(x, y, shade(R_STONE, clamp(v, 0.06, 0.94), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Low bathhouse annex wooden fence slat roof rim
  for (let y = 89; y <= 96; y++) for (let x = 15; x <= 49; x++) {
    setPx(x, y, shade(R_WOOD, y < 91 ? 0.65 : 0.25, BAYER[y & 3][x & 3] / 16));
  }

  // Main two-story ryokan timber facade (x=36..148, y=58..142)
  for (let y = 58; y <= 142; y++) {
    for (let x = 36; x <= 148; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const isUpper = y < 98;
      // Vertical wooden lattice (koshi) on ground floor & dark beams
      if (!isUpper && y >= 106) {
        const slat = (x % 4 === 0);
        setPx(x, y, shade(R_WOOD, slat ? 0.18 : 0.56 - (y - 106) * 0.004, d));
      } else {
        const panel = (x % 14 === 0);
        setPx(x, y, shade(R_WOOD, clamp(0.46 + (panel ? -0.22 : 0) - (y < 64 || (y > 96 && y < 104) ? 0.18 : 0), 0.08, 0.92), d));
      }
    }
  }

  // Main upper black kawara tiled hipped roof (y=26..61)
  for (let y = 26; y <= 61; y++) {
    const t = (y - 26) / 35;
    const hw = Math.round(32 + Math.pow(t, 0.92) * 34);
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (x < 18 || x >= S - 10) continue;
      const rib = Math.sin((x - cx) * 0.92) * 0.20;
      let v = 0.52 - ((x - cx) / 70) * 0.16 + rib;
      if (y <= 30) v = 0.80;
      if (y >= 59) v = rib > 0.05 ? 0.78 : 0.18;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Mid-level projecting tiled porch eave awning (y=93..105, x=26..152)
  for (let y = 93; y <= 105; y++) {
    const t = (y - 93) / 12;
    const pad = Math.round((1 - t) * 8);
    for (let x = 26 + pad; x <= 152 - pad; x++) {
      const rib = Math.sin(x * 0.92) * 0.20;
      let v = 0.50 + rib - (y === 105 ? 0.22 : 0);
      setPx(x, y, shade(R_TILE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Navy-blue hanging noren entrance curtain (x=72..112, y=108..126) with 3 crisp splits!
  for (let y = 108; y <= 126; y++) {
    for (let x = 72; x <= 112; x++) {
      if (y > 113 && (x === 85 || x === 98)) continue;
      const v = 0.58 - (y - 108) * 0.015 + ((x % 13 < 2) ? 0.14 : 0);
      setPx(x, y, shade(R_NOREN, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Wooden rod holding noren
  for (let x = 70; x <= 114; x++) setPx(x, 107, R_WOOD[7]);

  // Ground recessed sliding glass entrance interior glow beneath noren
  for (let y = 126; y <= 141; y++) {
    for (let x = 74; x <= 110; x++) {
      setPx(x, y, (x % 5 === 0) ? R_WOOD[1] : shade(R_SHOJI, 0.45, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Granite foundation base curb
  for (let y = 140; y <= 147; y++) {
    for (let x = 15; x <= 150; x++) {
      const seam = (x % 16 === 0) ? -0.22 : 0;
      setPx(x, y, shade(R_STONE, clamp((y === 140 ? 0.78 : y === 147 ? 0.18 : 0.46) + seam, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 144 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 16));

    // Warmly glowing 2nd floor Japanese shoji paper lattice panes!
    for (const [x0, x1] of [[46, 78], [86, 138]]) {
      for (let y = 66; y <= 88; y++) {
        for (let x = x0; x <= x1; x++) {
          const frameBar = x === x0 || x === x1 || y === 66 || y === 88 || ((x - x0) % 8 === 0) || ((y - 66) % 7 === 0);
          if (frameBar) data[y * S + x] = R_WOOD[2];
          else {
            const g = 1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) * 0.7);
            data[y * S + x] = shade(R_SHOJI, clamp(0.45 + g * 0.35 + flick * 0.22, 0.1, 0.98), BAYER[y & 3][x & 3] / 16);
          }
        }
      }
    }

    // Fluffy billowing white opaque hot-spring steam rising behind left bathhouse!
    for (let p = 0; p < 5; p++) {
      const prog = ((t + p * 9.6) % 48) / 48;
      const sy = Math.round(92 - prog * 68);
      const sx = Math.round(30 + Math.sin(prog * 5.0 + p * 1.4) * 6 - prog * 4);
      const rad = 7 + prog * 9;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.max(8, Math.floor(sy - rad)); y <= Math.min(96, Math.ceil(sy + rad)); y++) {
        for (let x = Math.max(6, Math.floor(sx - rad)); x <= Math.min(60, Math.ceil(sx + rad)); x++) {
          const dist = Math.hypot((x - sx) * 0.95, y - sy) / rad;
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade * 1.1 > d * 0.85) {
            data[y * S + x] = shade(R_STEAM, clamp(0.42 + (sy - y) * 0.05 + fade * 0.3, 0.1, 0.99), d);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return onsen_ryokan_hi;
}
]);
