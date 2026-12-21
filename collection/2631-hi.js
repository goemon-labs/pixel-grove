window.pixelBatch("2631-hi",[
function(){
const flower_shop_hi = (() => {
  // 花屋　12fps・48コマ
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
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_MINT = makeRamp(["#1d4234", "#2c6b4d", "#459c6c", "#74cc8c", "#b4ebc0"], 8);
  const R_CREAM = makeRamp(["#8c7d7c", "#b8a7a3", "#dfd0c5", "#f7ece0", "#fff7eb"], 8);
  const R_WHITE = makeRamp(["#a6b5b0", "#d4e3dd", "#f2faf6", "#ffffff"], 6);
  const R_WOOD = makeRamp(["#381f1a", "#6e3e28", "#a35e36", "#d48c57"], 6);
  const R_GLASS = makeRamp(["#123845", "#247180", "#55b8bd", "#baf0f2", "#e8ffff"], 8);
  const R_RED = makeRamp(["#8a1e2a", "#d4333b", "#ff756e"], 5);
  const R_YEL = makeRamp(["#9e6e18", "#e6b42e", "#fff080"], 5);
  const R_PNK = makeRamp(["#9e4260", "#f285a8", "#ffd4e1"], 5);
  const OUT_D = hex("#162426"), OUT_M = hex("#364d47"), OUT_L = hex("#598c72");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Main cozy cream plaster florist facade (x=22..142, y=38..140)
  for (let y = 38; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      if (y <= 52) {
        setPx(x, y, shade(R_MINT, y <= 40 ? 0.86 : y >= 50 ? 0.24 : 0.62, d));
      } else {
        const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.10;
        let v = 0.82 - (x - 22) * 0.0014 + mott;
        if (y < 82) v -= 0.18; // awning cast shadow
        setPx(x, y, shade(R_CREAM, clamp(v, 0.2, 0.99), d));
      }
    }
  }

  // Wide display storefront glass pane on left (x=30..98, y=82..118)
  for (let y = 80; y <= 120; y++) {
    for (let x = 28; x <= 100; x++) {
      if (x <= 30 || x >= 98 || y <= 82 || y >= 118) {
        setPx(x, y, R_WOOD[y <= 82 ? 3 : 1]);
      } else {
        const sheen = ((x - 30) + (y - 82)) % 14 < 4 ? 0.28 : 0;
        setPx(x, y, shade(R_GLASS, clamp(0.38 + sheen + (118 - y) * 0.008, 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Wooden right-side shop door with small glass pane (x=108..134, y=82..140)
  for (let y = 82; y <= 140; y++) {
    for (let x = 108; x <= 134; x++) {
      if (x <= 111 || x >= 131 || y <= 84) setPx(x, y, R_WOOD[0]);
      else if (x >= 114 && x <= 128 && y >= 90 && y <= 112) {
        setPx(x, y, shade(R_GLASS, 0.55 - (x - 120) * 0.02, BAYER[y & 3][x & 3] / 16));
      } else setPx(x, y, shade(R_WOOD, 0.52 - (y - 82) * 0.002, BAYER[y & 3][x & 3] / 16));
    }
  }
  setPx(113, 120, R_YEL[2]); setPx(114, 120, R_YEL[1]);

  // Outdoor wooden flower-display stand shelf + colorful red, yellow & pink flower pots! (x=28..100, y=114..139)
  for (let y = 123; y <= 140; y++) {
    for (let x = 28; x <= 100; x++) {
      if (y <= 126 || x <= 32 || x >= 96 || y >= 136) {
        setPx(x, y, shade(R_WOOD, y === 123 ? 0.85 : 0.42, BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  const pots = [
    [38, R_RED], [52, R_YEL], [66, R_PNK], [80, R_RED], [92, R_YEL]
  ];
  for (const [px, r] of pots) {
    // Terracotta pot
    for (let y = 117; y <= 124; y++) {
      const hw = y < 120 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx++) setPx(px + dx, y, R_WOOD[dx < 0 ? 3 : 1]);
    }
    // Green leafy foliage
    for (let dy = -6; dy <= 0; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx * 0.9, dy * 1.1) <= 4.6) setPx(px + dx, 115 + dy, R_MINT[dy < -2 ? 4 : 2]);
    }
    // Crisp flower blossoms clustered atop leaves!
    for (const [fx, fy] of [[0, -5], [-3, -2], [3, -2]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) setPx(px + fx + dx, 115 + fy + dy, r[dx + dy < 0 ? 2 : 1]);
      }
      setPx(px + fx, 115 + fy, R_YEL[2]);
    }
  }

  // Ground stone curb foundation
  for (let y = 138; y <= 145; y++) {
    for (let x = 18; x <= 146; x++) {
      setPx(x, y, shade(R_CREAM, clamp((y === 138 ? 0.88 : y === 145 ? 0.25 : 0.56) + ((x % 16 === 0) ? -0.18 : 0), 0.14, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  // Precompute scalloped pale-mint & white striped awning (130 x 26)
  const awW = 132, awH = 26;
  const awBuf = new Uint32Array(awW * awH);
  for (let j = 0; j < awH; j++) {
    for (let i = 0; i < awW; i++) {
      const stripe = Math.floor(i / 13.2);
      const isMint = (stripe & 1) === 0;
      const localX = (i % 13.2) / 13.2 - 0.5;
      const droop = Math.sqrt(Math.max(0, 0.25 - localX * localX)) * 11;
      if (j > 19 + droop) continue;
      let v = 0.72 - j * 0.02 + (j < 4 ? 0.18 : 0) + (j > 16 ? -0.16 : 0);
      awBuf[j * awW + i] = isMint
        ? shade(R_MINT, clamp(v, 0.12, 0.98), BAYER[j & 3][i & 3] / 16)
        : shade(R_WHITE, clamp(v + 0.1, 0.2, 0.99), BAYER[j & 3][i & 3] / 16);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const breeze = Math.sin(t * (Math.PI * 2 / 48));

    // Gently fluttering scalloped pale-mint & white striped awning!
    const curH = Math.round(awH * (1 + 0.08 * breeze));
    const awX0 = cx - (awW >> 1), awY0 = 54;
    for (let j = 0; j < curH; j++) {
      const sj = Math.min(awH - 1, Math.round(j * (awH - 1) / Math.max(1, curH - 1)));
      const ty = awY0 + j;
      for (let i = 0; i < awW; i++) {
        const c = awBuf[sj * awW + i];
        if (c) data[ty * S + awX0 + i] = c;
      }
    }

    // Single delicate pink flower petal drifting gracefully downward from flower shelf!
    const prog = (t % 48) / 48;
    const px = Math.round(66 + Math.sin(prog * Math.PI * 4) * 12 + prog * 18);
    const py = Math.round(108 + prog * 36);
    if (py < 146) {
      data[py * S + px] = R_PNK[2];
      data[py * S + px + 1] = R_PNK[1];
      data[(py + 1) * S + px] = R_PNK[1];
      data[(py + 1) * S + px - 1] = R_PNK[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flower_shop_hi;
},
function(){
const cafe_bistro_hi = (() => {
  // 街角のカフェ　12fps・48コマ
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
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_WOOD = makeRamp(["#261522", "#3b1f23", "#5c2f2a", "#824632", "#a86240", "#cf895a"], 10);
  const R_CREAM = makeRamp(["#8c7d7c", "#b8a7a3", "#dfd0c5", "#f5e8d8", "#fff5e6"], 8);
  const R_WHITE = makeRamp(["#929db8", "#bcc6dc", "#dfe6f2", "#f7faff", "#ffffff"], 8);
  const R_WARM = makeRamp(["#9e5214", "#de8a1e", "#ffca4d", "#fff099", "#fff9d4"], 8);
  const R_STEAM = makeRamp(["#9ea8bd", "#c9d2e3", "#edf2fa", "#ffffff"], 6);
  const R_STONE = makeRamp(["#38313b", "#5c5059", "#8c7c80", "#bfb0af"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#452b29"), OUT_L = hex("#7d625e");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Rooftop giant white coffee-cup emblem sign sitting cleanly on flat cornice (cx=82, y=32..59)
  for (let y = 32; y <= 59; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      const dx = x - cx;
      // Cup body (tapers slightly downward)
      const hw = 16 - Math.max(0, y - 34) * 0.14;
      const inCup = y >= 34 && y <= 54 && Math.abs(dx) <= hw;
      const inRim = y >= 32 && y <= 36 && Math.abs(dx) <= 17;
      const inSaucer = y >= 55 && y <= 59 && Math.abs(dx) <= 21 - (y - 55) * 1.5;
      const inHandle = dx > hw - 1 && dx <= hw + 7 && y >= 38 && y <= 49 && Math.hypot(dx - hw - 1, y - 43.5) <= 6.2 && Math.hypot(dx - hw - 1, y - 43.5) >= 3.2;
      if (inRim) setPx(x, y, y === 34 ? R_WOOD[3] : R_WHITE[4]);
      else if (inSaucer) setPx(x, y, shade(R_WHITE, y === 55 ? 0.92 : 0.45, BAYER[y & 3][x & 3] / 16));
      else if (inCup || inHandle) setPx(x, y, shade(R_WHITE, clamp(0.84 - dx * 0.018, 0.25, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Main cozy cafe facade walls (x=22..142, y=58..140)
  for (let y = 58; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      if (y <= 70) {
        setPx(x, y, shade(R_WOOD, y <= 60 ? 0.72 : y >= 68 ? 0.18 : 0.44, d));
      } else {
        const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.10;
        let v = 0.80 - (x - 22) * 0.0014 + mott;
        if (y < 92) v -= 0.16;
        setPx(x, y, shade(R_CREAM, clamp(v, 0.18, 0.99), d));
      }
    }
  }

  // Striped cream-and-espresso cafe awning (y=70..91, x=18..146)
  for (let y = 70; y <= 91; y++) {
    for (let x = 18; x <= 146; x++) {
      const stripe = Math.floor((x - 18) / 12.8);
      const isDark = (stripe & 1) === 0;
      const localX = ((x - 18) % 12.8) / 12.8 - 0.5;
      const droop = Math.sqrt(Math.max(0, 0.25 - localX * localX)) * 10;
      if (y > 85 + droop) continue;
      let v = 0.72 - (y - 70) * 0.02 + (y < 73 ? 0.16 : 0);
      setPx(x, y, isDark ? shade(R_WOOD, clamp(v, 0.16, 0.9), BAYER[y & 3][x & 3] / 16) : shade(R_CREAM, clamp(v + 0.12, 0.2, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Wooden right entrance door (x=108..134, y=94..140)
  for (let y = 94; y <= 140; y++) {
    for (let x = 108; x <= 134; x++) {
      if (x <= 111 || x >= 131 || y <= 97) setPx(x, y, R_WOOD[1]);
      else if (x >= 115 && x <= 127 && y >= 102 && y <= 122) setPx(x, y, R_WARM[1]);
      else setPx(x, y, shade(R_WOOD, 0.52, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Small outdoor round cafe sidewalk bistro table & chairs in lower right/center-right
  for (let y = 123; y <= 140; y++) {
    // Table top & central pedestal leg at x=96
    if (y >= 123 && y <= 126) {
      for (let x = 84; x <= 108; x++) setPx(x, y, y === 123 ? R_WHITE[4] : R_WOOD[3]);
    } else {
      setPx(95, y, R_WOOD[2]); setPx(96, y, R_WOOD[1]);
      if (y >= 138) for (let x = 90; x <= 102; x++) setPx(x, y, R_WOOD[1]);
    }
  }

  // Dark wood frame for wide warm cafe pane (x=30..78, y=96..132)
  for (let y = 94; y <= 134; y++) {
    for (let x = 28; x <= 80; x++) {
      if (x <= 31 || x >= 77 || y <= 97 || y >= 131) setPx(x, y, R_WOOD[y <= 97 ? 4 : 1]);
    }
  }

  // Stone base sidewalk curb
  for (let y = 138; y <= 145; y++) {
    for (let x = 18; x <= 146; x++) {
      setPx(x, y, shade(R_STONE, clamp((y === 138 ? 0.82 : y === 145 ? 0.22 : 0.54) + ((x % 16 === 0) ? -0.18 : 0), 0.14, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 16));

    // Gently flickering warm amber interior lights inside cafe pane!
    for (let y = 98; y <= 130; y++) {
      for (let x = 32; x <= 76; x++) {
        if (x === 54 || y === 114) data[y * S + x] = R_WOOD[1];
        else {
          const g = 1 - Math.hypot((x - 54) / 26, (y - 114) / 19);
          data[y * S + x] = shade(R_WARM, clamp(0.42 + g * 0.42 + flick * 0.18, 0.1, 0.99), BAYER[y & 3][x & 3] / 16);
        }
      }
    }

    // Soft curling opaque white steam rising gracefully from rooftop coffee cup!
    for (let s = 0; s < 3; s++) {
      const prog = ((t + s * 16) % 48) / 48;
      const baseX = cx - 8 + s * 8;
      const sy = Math.round(31 - prog * 23);
      const sx = Math.round(baseX + Math.sin(prog * Math.PI * 2.5 + s) * 3.5);
      const rad = 2.8 + prog * 3.5;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.max(5, Math.floor(sy - rad)); y <= Math.min(33, Math.ceil(sy + rad)); y++) {
        for (let x = Math.max(cx - 24, Math.floor(sx - rad)); x <= Math.min(cx + 24, Math.ceil(sx + rad)); x++) {
          const dist = Math.hypot(x - sx, y - sy) / rad;
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade > d * 0.72) {
            data[y * S + x] = dist < 0.45 ? R_STEAM[3] : R_STEAM[2];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cafe_bistro_hi;
},
function(){
const used_bookstore_hi = (() => {
  // 古書店　12fps・48コマ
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

  const R_GREEN = makeRamp(["#122624", "#183736", "#1f594f", "#2d826c", "#4fb08a", "#8cd9b2"], 10);
  const R_WOOD = makeRamp(["#36191a", "#5c2f2a", "#824632", "#a86240", "#cf895a"], 8);
  const R_LAMP = makeRamp(["#8c4d14", "#d98e1e", "#ffca4d", "#fff7ba"], 6);
  const R_STONE = makeRamp(["#2f2b3d", "#4c475e", "#76738f", "#a3a4bd"], 6);
  const BOOK_COLS = [
    hex("#c92a38"), hex("#f25750"), hex("#ffd147"), hex("#459c6c"),
    hex("#3a62ab"), hex("#995dc4"), hex("#e6d6c3"), hex("#cc7a44")
  ];
  const OUT_D = hex("#162426"), OUT_M = hex("#2d4743"), OUT_L = hex("#5c4138");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Deep forest-green wood-paneled bookstore facade (x=24..140, y=68..140)
  for (let y = 68; y <= 140; y++) {
    for (let x = 24; x <= 140; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const trim = x <= 30 || x >= 134 || y <= 76 || (y >= 88 && y <= 92);
      const plank = (x % 9 === 0) ? -0.18 : 0;
      let v = (trim ? 0.60 : 0.46) + plank - (x - 24) * 0.0014;
      setPx(x, y, shade(R_GREEN, clamp(v, 0.06, 0.96), d));
    }
  }

  // Slanted wooden shingled eave roof (y=36..70)
  for (let y = 36; y <= 70; y++) {
    const t = (y - 36) / 34;
    const hw = Math.round(52 + t * 12);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const row = Math.floor((y - 36) / 6), py = (y - 36) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.62 - ((x - cx) / 64) * 0.18 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.24;
      if (y <= 40) v = 0.80;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Left deep-green framed shop glass door (x=34..68, y=94..140)
  for (let y = 94; y <= 140; y++) {
    for (let x = 34; x <= 68; x++) {
      if (x <= 37 || x >= 65 || y <= 97 || y >= 136) setPx(x, y, R_GREEN[1]);
      else setPx(x, y, R_LAMP[0]);
    }
  }

  // Right outdoor wooden bookstall shelves filled with vibrant colorful book spines! (x=76..132, y=96..138)
  for (let y = 96; y <= 138; y++) {
    for (let x = 76; x <= 132; x++) {
      const isShelf = x <= 78 || x >= 130 || y <= 98 || y >= 135 || (y >= 116 && y <= 119);
      if (isShelf) setPx(x, y, R_WOOD[y <= 98 || y === 116 ? 6 : 2]);
      else setPx(x, y, hex("#1a1414"));
    }
  }
  // Draw rows of books on upper & lower shelves
  for (const [sy0, sy1] of [[99, 115], [120, 134]]) {
    let bx = 80;
    while (bx < 127) {
      const bw = 4 + Math.floor(hash2(bx, sy0) * 3);
      const bh = (sy1 - sy0) - Math.floor(hash2(bx, sy1) * 4);
      const col = BOOK_COLS[Math.floor(hash2(bx + 3, sy0 + 7) * BOOK_COLS.length)];
      for (let y = sy1 - bh; y <= sy1; y++) {
        for (let x = bx; x < Math.min(129, bx + bw - 1); x++) {
          setPx(x, y, x === bx ? mix(col, hex("#ffffff"), 0.28) : y === sy1 - bh + 2 ? hex("#fff7ba") : col);
        }
      }
      bx += bw;
    }
  }

  // Stone base sidewalk curb
  for (let y = 138; y <= 145; y++) {
    for (let x = 20; x <= 144; x++) {
      setPx(x, y, shade(R_STONE, clamp((y === 138 ? 0.80 : y === 145 ? 0.20 : 0.48) + ((x % 16 === 0) ? -0.20 : 0), 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 140 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Warm yellow glowing lamp inside glass shop door!
    const warmth = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    for (let y = 98; y <= 135; y++) {
      for (let x = 38; x <= 64; x++) {
        const g = 1 - Math.hypot((x - 51) / 16, (y - 109) / 22);
        data[y * S + x] = shade(R_LAMP, clamp(0.28 + g * 0.52 + warmth * 0.24, 0.1, 0.99), BAYER[y & 3][x & 3] / 16);
      }
    }
    // Small hanging blank wooden plaque on glass door swaying gently left-right!
    const sway = Math.round(Math.sin(t * (Math.PI * 2 / 24)) * 2.0);
    const px = 51 + sway, py = 114;
    data[107 * S + 51] = R_WOOD[1];
    data[108 * S + 51 + (sway > 0 ? 1 : sway < 0 ? -1 : 0)] = R_WOOD[1];
    for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) {
      const border = Math.abs(dy) === 4 || Math.abs(dx) === 6;
      data[(py + dy) * S + px + dx] = border ? R_WOOD[1] : R_WOOD[5];
    }
    // Tiny hanging lantern bulb inside door pane top
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) data[(101 + dy) * S + 51 + dx] = R_LAMP[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return used_bookstore_hi;
},
function(){
const convenience_store_hi = (() => {
  // コンビニエンスストア　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_WHITE = makeRamp(["#7d89a3", "#b4bfd4", "#dde4f0", "#f5f8fc", "#ffffff"], 8);
  const R_ORANGE = makeRamp(["#9e4b14", "#e07b20", "#ff9e38", "#ffc470"], 6);
  const R_GREEN = makeRamp(["#1d4a35", "#2c6b4d", "#459c6c", "#74cc8c"], 6);
  const R_GLASS = makeRamp(["#123845", "#246e80", "#51b4bd", "#b2edf0", "#e6ffff"], 8);
  const R_DOOR = makeRamp(["#132c47", "#1d4d75", "#2a7bb0", "#54b7e8", "#b8f0ff"], 8);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#36455c"), OUT_L = hex("#65758f");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Wide single-story modern convenience store body (x=14..150, y=50..138)
  for (let y = 50; y <= 138; y++) {
    for (let x = 14; x <= 150; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      // Signature crisp striped canopy fascia band (y=50..78)!
      if (y <= 78) {
        if (y <= 53) setPx(x, y, R_WHITE[4]);
        else if (y <= 60) setPx(x, y, shade(R_ORANGE, 0.72 - (y - 54) * 0.04, d));
        else if (y <= 67) setPx(x, y, shade(R_GREEN, 0.72 - (y - 61) * 0.04, d));
        else if (y <= 74) setPx(x, y, shade(R_WHITE, 0.88 - (y - 68) * 0.02, d));
        else setPx(x, y, R_WHITE[1]);
      } else {
        const isSide = x < 18 || x > 146;
        if (isSide) continue;
        setPx(x, y, shade(R_WHITE, clamp(0.84 - (x - 18) * 0.001, 0.2, 0.99), d));
      }
    }
  }

  // Full-width storefront glass windows flanking central automatic sliding door
  for (const [wx0, wx1] of [[24, 62], [102, 140]]) {
    for (let y = 84; y <= 130; y++) {
      for (let x = wx0; x <= wx1; x++) {
        if (x === wx0 || x === wx1 || y === 84 || y === 130) setPx(x, y, R_WHITE[0]);
        else {
          const sheen = ((x - wx0) + (y - 84)) % 14 < 3 ? 0.26 : 0;
          const shelf = (y > 112 && y < 126 && (x % 8 < 5)) ? -0.14 : 0;
          setPx(x, y, shade(R_GLASS, clamp(0.56 + sheen + shelf, 0.14, 0.98), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }

  // Automatic doorway cavity (x=66..98, y=84..136)
  for (let y = 84; y <= 136; y++) {
    for (let x = 66; x <= 98; x++) {
      setPx(x, y, R_WHITE[4]); // bright interior store floor/light glow
    }
  }

  // Sidewalk curb base
  for (let y = 135; y <= 143; y++) {
    for (let x = 12; x <= 152; x++) {
      setPx(x, y, shade(R_WHITE, clamp((y === 135 ? 0.92 : y === 143 ? 0.26 : 0.62) + ((x % 20 === 0) ? -0.16 : 0), 0.16, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 148 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Bright shimmering interior ceiling light bar across windows!
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 24));
    for (const [wx0, wx1] of [[28, 58], [106, 136]]) {
      for (let x = wx0; x <= wx1; x++) {
        data[89 * S + x] = pulse > 0.4 ? R_WHITE[4] : R_GLASS[4];
        data[90 * S + x] = R_WHITE[3];
      }
    }

    // Automatic central sliding glass doors gliding smoothly open & closed!
    const open = Math.pow(Math.sin(t * (Math.PI / 48)), 1.4);
    const gap = Math.round(open * 11);
    for (let y = 85; y <= 135; y++) {
      for (let x = 66; x <= 98; x++) {
        // Warm bright convenience store interior glimpsed in open gap
        if (x >= cx - gap && x <= cx + gap) {
          data[y * S + x] = y < 94 ? R_WHITE[4] : y > 122 ? R_WHITE[2] : (y % 7 < 3 ? R_ORANGE[3] : R_WHITE[3]);
          continue;
        }
        // Left & right sliding tinted glass door leaves
        const isEdge = x === cx - gap - 1 || x === cx + gap + 1 || x === 66 || x === 98 || y === 85;
        data[y * S + x] = isEdge ? R_GREEN[2] : shade(R_DOOR, clamp(0.56 - Math.abs(x - cx) * 0.015 + ((x + y) % 10 < 2 ? 0.24 : 0), 0.14, 0.98), BAYER[y & 3][x & 3] / 16);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return convenience_store_hi;
},
function(){
const train_station_building_hi = (() => {
  // 木造駅舎　12fps・48コマ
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

  const R_ROOF = makeRamp(["#421122", "#69182e", "#942237", "#c22d3e", "#e8514d", "#ff8c78"], 10);
  const R_CREAM = makeRamp(["#75676e", "#9e8e8b", "#c9b8ad", "#ebd8c4", "#fbf0dc"], 8);
  const R_WOOD = makeRamp(["#2b161a", "#4f2720", "#7a3f2c", "#a65e39"], 6);
  const R_GLASS = makeRamp(["#132c47", "#1e4b73", "#2e82b8", "#6cc0eb", "#c7f2ff"], 8);
  const R_STONE = makeRamp(["#383345", "#5c566e", "#827c99", "#b2b6cc"], 6);
  const R_LAMP = makeRamp(["#9e5214", "#e69a28", "#ffca4d", "#fff7ba"], 6);
  const CLOCK_FACE = hex("#fffdf5"), CLOCK_INK = hex("#2b1e24");
  const OUT_D = hex("#261522"), OUT_M = hex("#45252b"), OUT_L = hex("#7d383e");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Wide retro cream clapboard wooden station wall (x=20..144, y=72..138)
  for (let y = 72; y <= 138; y++) {
    for (let x = 20; x <= 144; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const isTrim = x <= 25 || x >= 139 || (x >= 60 && x <= 63) || (x >= 101 && x <= 104);
      if (isTrim) {
        setPx(x, y, shade(R_WOOD, 0.52 - (x - 20) * 0.001, d));
      } else {
        const board = (y % 6 === 0) ? -0.14 : 0;
        let v = 0.80 - (x - 20) * 0.0014 + board;
        if (y < 82) v -= 0.16;
        setPx(x, y, shade(R_CREAM, clamp(v, 0.16, 0.98), d));
      }
    }
  }

  // Side retro station arched/framed glass windows
  for (const [wx0, wx1] of [[31, 53], [111, 133]]) {
    for (let y = 90; y <= 122; y++) {
      for (let x = wx0; x <= wx1; x++) {
        if (x <= wx0 + 2 || x >= wx1 - 2 || y <= 92 || y >= 120) setPx(x, y, R_WOOD[1]);
        else if (x === ((wx0 + wx1) >> 1) || y === 106) setPx(x, y, R_WOOD[2]);
        else {
          const sheen = ((x - wx0) + (y - 92)) % 12 < 3 ? 0.25 : 0;
          setPx(x, y, shade(R_GLASS, clamp(0.45 + sheen, 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }

  // Central dark recessed ticket gate doorway cavity (x=66..98, y=90..138)
  for (let y = 90; y <= 138; y++) {
    for (let x = 66; x <= 98; x++) {
      const border = x <= 68 || x >= 96 || y <= 92;
      setPx(x, y, border ? R_WOOD[2] : hex("#261b21"));
    }
  }
  // Low wooden ticket turnstile booths flanking center gap
  for (const bx of [70, 90]) {
    for (let y = 123; y <= 138; y++) for (let x = bx; x <= bx + 4; x++) {
      setPx(x, y, y === 123 ? R_STONE[3] : R_WOOD[1]);
    }
  }

  // Main long red shingled hipped station roof (y=40..75)
  for (let y = 40; y <= 75; y++) {
    const t = (y - 40) / 35;
    const hw = Math.round(54 + t * 14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const row = Math.floor((y - 40) / 6), py = (y - 40) % 6;
      const stag = (row & 1) ? 5 : 0;
      const tx = Math.floor((x + stag) / 10), px = (x + stag) % 10;
      let v = 0.64 - ((x - cx) / 70) * 0.20 + (hash2(tx, row) - 0.5) * 0.14;
      if (py === 5 || px === 0) v -= 0.24;
      if (y <= 44) v = 0.80;
      if (y >= 72) v = 0.22;
      setPx(x, y, shade(R_ROOF, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Central triangular entrance gable peak housing large round station clock! (peak cx=82, y=24)
  for (let y = 24; y <= 76; y++) {
    const hw = Math.min(28, Math.round(4 + (y - 24) * 0.85));
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = Math.abs(x - cx);
      if (dx >= hw - 5 || y <= 31) {
        setPx(x, y, shade(R_ROOF, clamp(0.72 - (x - cx) * 0.014, 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_CREAM, 0.86 - (y < 40 ? 0.12 : 0), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Ornate brass-rimmed round station clock face (cx=82, cy=56, r=12)
  const clCy = 56, clR = 12;
  for (let y = clCy - clR - 2; y <= clCy + clR + 2; y++) {
    for (let x = cx - clR - 2; x <= cx + clR + 2; x++) {
      const dist = Math.hypot(x - cx, y - clCy);
      if (dist <= clR + 2 && dist > clR - 0.5) setPx(x, y, R_WOOD[1]);
      else if (dist <= clR - 0.5) setPx(x, y, CLOCK_FACE);
    }
  }
  for (let h = 0; h < 12; h++) {
    const a = h * (Math.PI / 6);
    setPx(Math.round(cx + Math.cos(a) * (clR - 2.5)), Math.round(clCy + Math.sin(a) * (clR - 2.5)), CLOCK_INK);
  }

  // Stone platform base curb
  for (let y = 136; y <= 144; y++) {
    for (let x = 16; x <= 148; x++) {
      setPx(x, y, shade(R_STONE, clamp((y === 136 ? 0.82 : y === 144 ? 0.22 : 0.50) + ((x % 18 === 0) ? -0.20 : 0), 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 144 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  function drawLine(x0, y0, x1, y1, col) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    while (true) {
      data[y * S + x] = col;
      if (x === x1 && y === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Animated station clock hands (hour steady near 3, minute advances cleanly!)
    drawLine(cx, clCy, cx + 5, clCy - 2, CLOCK_INK);
    const mAng = -Math.PI / 2 + (t / 48) * (Math.PI * 2);
    drawLine(cx, clCy, Math.round(cx + Math.cos(mAng) * 8.5), Math.round(clCy + Math.sin(mAng) * 8.5), R_ROOF[3]);
    data[clCy * S + cx] = CLOCK_INK;

    // Warmly glowing pendant station lamp inside ticket gate doorway!
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 24));
    for (let y = 93; y <= 122; y++) {
      for (let x = 69; x <= 95; x++) {
        const dist = Math.hypot((x - cx) / 15, (y - 101) / 16);
        if (dist >= 1) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        const g = (1 - dist) * (0.58 + pulse * 0.28);
        if (g > d * 0.9) data[y * S + x] = g > 0.58 ? R_LAMP[3] : g > 0.34 ? R_LAMP[2] : R_LAMP[1];
      }
    }
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) data[(99 + dy) * S + cx + dx] = Math.hypot(dx, dy) < 2 ? R_LAMP[3] : R_LAMP[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return train_station_building_hi;
},
function(){
const airport_terminal_hi = (() => {
  // 空港ターミナル　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_SILVER = makeRamp(["#3e4961", "#667491", "#91a1bd", "#c2cfe3", "#e2ebf7", "#ffffff"], 10);
  const R_GLASS = makeRamp(["#10233b", "#1a4269", "#2a7bb0", "#54b7e8", "#b8f0ff", "#ffffff"], 10);
  const R_LIGHT = makeRamp(["#9e6e18", "#ffca4d", "#fff7ba", "#ffffff"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#3b4463"), OUT_L = hex("#7d8fa8");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Boarding jet bridge corridor extending cleanly right (x=114..150, y=92..116)
  for (let y = 92; y <= 116; y++) {
    for (let x = 114; x <= 150; x++) {
      const win = (y >= 98 && y <= 106 && x >= 118 && x <= 145 && ((x - 118) % 9 < 6));
      if (win) setPx(x, y, R_GLASS[3]);
      else setPx(x, y, shade(R_SILVER, y <= 94 ? 0.90 : y >= 114 ? 0.28 : 0.62, BAYER[y & 3][x & 3] / 16));
    }
  }
  // Jet bridge vertical steel support column
  for (let y = 116; y <= 138; y++) {
    for (let x = 136; x <= 142; x++) setPx(x, y, R_SILVER[x < 139 ? 4 : 1]);
  }

  // Main expansive curved glass facade hall (x=18..116, y=72..138)
  const glassPts = [];
  for (let y = 72; y <= 138; y++) {
    for (let x = 18; x <= 116; x++) {
      const isMullion = (x === 18 || x === 116 || (x - 18) % 14 === 0 || (y - 72) % 16 === 0);
      if (isMullion) {
        setPx(x, y, R_SILVER[2]);
      } else {
        occ[y * S + x] = 1;
        base[y * S + x] = R_GLASS[1];
        glassPts.push([x, y]);
      }
    }
  }

  // Sweeping aerodynamic arched silver roof canopy spanning terminal hall (x=12..122, y=38..80)
  const lightPos = [];
  for (let x = 12; x <= 122; x++) {
    const f = (x - 67) / 55;
    const archY = Math.round(42 + f * f * 30);
    for (let y = archY; y <= archY + 13; y++) {
      const rel = (y - archY) / 13;
      const rib = ((x - 12) % 16 === 0) ? -0.14 : 0;
      let v = 0.94 - rel * 0.62 + rib - f * 0.08;
      if (y <= archY + 2) v = 0.98;
      if (y >= archY + 11) v = 0.22;
      setPx(x, y, shade(R_SILVER, clamp(v, 0.08, 0.99), BAYER[y & 3][x & 3] / 16));
    }
    if ((x - 16) % 14 === 0 && x <= 118) lightPos.push([x, archY + 9]);
  }

  // Crisp concrete apron base terrace
  for (let y = 136; y <= 143; y++) {
    for (let x = 12; x <= 152; x++) {
      setPx(x, y, shade(R_SILVER, clamp((y === 136 ? 0.88 : y === 143 ? 0.26 : 0.56) + ((x % 20 === 0) ? -0.16 : 0), 0.14, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 148 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Diagonal glossy reflection band gliding smoothly across terminal glass curtain wall!
    const sweepPos = -20 + (t / 48) * 145;
    for (const [x, y] of glassPts) {
      const diag = (x - 18) + (y - 72) * 0.7 - sweepPos;
      const glint = Math.abs(diag) < 9 ? (1 - Math.abs(diag) / 9) * 0.58 : 0;
      const v = clamp(0.32 + (138 - y) * 0.004 + glint, 0.08, 0.99);
      data[y * S + x] = shade(R_GLASS, v, BAYER[y & 3][x & 3] / 16);
    }

    // Sequential amber-white beacon guidance lights running left-to-right along curved silver roof rim!
    const activeIdx = Math.floor((t / 48) * lightPos.length);
    for (let k = 0; k < lightPos.length; k++) {
      const [lx, ly] = lightPos[k];
      const on = (k === activeIdx || k === (activeIdx + 1) % lightPos.length);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        data[(ly + dy) * S + lx + dx] = on ? (dx === 0 && dy === 0 ? R_LIGHT[3] : R_LIGHT[1]) : R_LIGHT[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_terminal_hi;
},
function(){
const power_plant_hi = (() => {
  // 火力発電所　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_CONC = makeRamp(["#2f2b3d", "#444056", "#5c5872", "#7b7892", "#9ea0b6", "#c5cad9"], 10);
  const R_RED = makeRamp(["#541428", "#942130", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_WHITE = makeRamp(["#929db8", "#bcc6dc", "#dfe6f2", "#f7faff", "#ffffff"], 8);
  const R_BLUE = makeRamp(["#132c47", "#1e5b8f", "#2d8ac4", "#6ef5ff", "#dcffff"], 8);
  const R_STEEL = makeRamp(["#232638", "#3a4159", "#586480", "#8190ab", "#c2cfe3"], 8);
  const R_STEAM = makeRamp(["#adb7cc", "#d4dce8", "#f2f6fc", "#ffffff"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#383a52"), OUT_L = hex("#656e87");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Twin tall red-and-white striped industrial smokestacks on right (x=104, 130, y=38..140)
  for (const sx of [104, 130]) {
    for (let y = 38; y <= 140; y++) {
      const t = (y - 38) / 102;
      const hw = Math.round(6.5 + t * 3.5);
      const isRed = Math.floor((y - 38) / 12) % 2 === 0;
      const ramp = isRed ? R_RED : R_WHITE;
      for (let x = sx - hw; x <= sx + hw; x++) {
        const nx = (x - sx) / hw;
        let v = 0.68 - nx * 0.30;
        if (y <= 41) v = 0.25;
        setPx(x, y, shade(ramp, clamp(v, 0.12, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
    // Rim lip cap
    for (let x = sx - 8; x <= sx + 8; x++) setPx(x, 38, R_CONC[1]);
  }

  // Large grey concrete power plant turbine hall (x=42..118, y=72..140)
  for (let y = 72; y <= 140; y++) {
    for (let x = 42; x <= 118; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const isRoof = y <= 78;
      const seam = ((x - 42) % 16 === 0 || (y - 78) % 18 === 0) ? -0.14 : 0;
      let v = isRoof ? (y <= 74 ? 0.86 : 0.28) : 0.62 - (x - 42) * 0.002 + seam;
      setPx(x, y, shade(R_CONC, clamp(v, 0.1, 0.96), d));
    }
  }
  // Industrial blue-tinted bay windows along turbine hall
  for (const wx of [52, 74, 96]) {
    for (let y = 90; y <= 114; y++) {
      for (let x = wx; x <= wx + 14; x++) {
        if (x === wx || x === wx + 14 || y === 90 || y === 114) setPx(x, y, R_STEEL[1]);
        else setPx(x, y, (x === wx + 7 || y === 102) ? R_STEEL[2] : R_BLUE[1]);
      }
    }
  }

  // Left steel electrical transformer yard structure (x=16..42, y=104..140)
  for (let y = 104; y <= 140; y++) {
    for (let x = 16; x <= 42; x++) {
      const girder = x <= 19 || x >= 39 || y <= 107 || y === 122 || Math.abs((x - 16) - (y - 104) * 0.72) < 1.5;
      if (girder) setPx(x, y, R_STEEL[2]);
      else if (x >= 22 && x <= 36 && y >= 118) setPx(x, y, R_CONC[1]); // transformer tank
    }
  }

  // Heavy concrete base foundation plinth
  for (let y = 138; y <= 145; y++) {
    for (let x = 12; x <= 148; x++) {
      setPx(x, y, shade(R_CONC, clamp((y === 138 ? 0.80 : y === 145 ? 0.18 : 0.48) + ((x % 18 === 0) ? -0.18 : 0), 0.06, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 144 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Electric cyan pulse glowing on left transformer steel cage!
    const elec = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 12));
    for (let y = 108; y <= 126; y++) {
      for (let x = 20; x <= 38; x++) {
        const dist = Math.hypot(x - 29, y - 115) / 10;
        if (dist < 1 && (1 - dist) * (0.45 + elec * 0.5) > (BAYER[y & 3][x & 3] / 16)) {
          data[y * S + x] = dist < 0.4 ? R_BLUE[4] : R_BLUE[3];
        }
      }
    }

    // White opaque steam billows drifting slowly up from twin red-and-white chimneys!
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const cxS = sIdx === 0 ? 104 : 130;
      for (let p = 0; p < 3; p++) {
        const prog = ((t + p * 16 + sIdx * 8) % 48) / 48;
        const sy = Math.round(35 - prog * 24);
        const sx = Math.round(cxS + Math.sin(prog * 4.5 + p) * 3.5 + prog * 8);
        const rad = 5.5 + prog * 7.5;
        const fade = Math.sin(prog * Math.PI);
        for (let y = Math.max(5, Math.floor(sy - rad)); y <= Math.min(38, Math.ceil(sy + rad)); y++) {
          for (let x = Math.max(cxS - 18, Math.floor(sx - rad)); x <= Math.min(S - 5, Math.ceil(sx + rad)); x++) {
            const dist = Math.hypot((x - sx) * 0.9, y - sy) / rad;
            if (dist >= 1) continue;
            const d = BAYER[y & 3][x & 3] / 16;
            if ((1 - dist) * fade * 1.1 > d * 0.85) {
              data[y * S + x] = shade(R_STEAM, clamp(0.42 + (sy - y) * 0.06 + fade * 0.3, 0.14, 0.99), d);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return power_plant_hi;
},
function(){
const solar_power_station_hi = (() => {
  // 太陽光発電所　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_SOLAR = makeRamp(["#162040", "#253159", "#3a62ab", "#5470a8", "#8ec2f5", "#e8f7ff"], 10);
  const R_WHITE = makeRamp(["#6e7b94", "#a3b0c7", "#d4deed", "#f5f8fc", "#ffffff"], 8);
  const R_STEEL = makeRamp(["#2f394f", "#566380", "#8d9bb8", "#c2cfe3"], 6);
  const R_LED = makeRamp(["#1d4a30", "#45cc79", "#b4ffd0", "#ffffff"], 5);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#364566"), OUT_L = hex("#687b9e");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Three slanted rows of deep-navy photovoltaic solar panel arrays (left 2/3 of frame!)
  const panelCells = [];
  for (let r = 0; r < 3; r++) {
    const y0 = 38 + r * 30;
    const xOffset = 22 - r * 4;
    // Steel support rack legs beneath row
    for (const lx of [xOffset + 14, xOffset + 68]) {
      for (let y = y0 + 21; y <= y0 + 29; y++) {
        if (y <= 136) { setPx(lx, y, R_STEEL[1]); setPx(lx + 1, y, R_STEEL[2]); }
      }
    }
    // Slanted parallelogram solar panel frame
    for (let j = 0; j < 22; j++) {
      const slant = Math.round((21 - j) * 0.45);
      const xStart = xOffset + slant;
      const xEnd = xStart + 76;
      const y = y0 + j;
      for (let x = xStart; x <= xEnd; x++) {
        const border = j <= 1 || j >= 20 || x <= xStart + 1 || x >= xEnd - 1;
        if (border) {
          setPx(x, y, R_WHITE[j <= 1 ? 4 : 2]);
        } else {
          const grid = ((x - xStart) % 15 === 0) || (j === 10);
          if (grid) {
            setPx(x, y, R_WHITE[3]);
          } else {
            occ[y * S + x] = 1;
            base[y * S + x] = R_SOLAR[1];
            panelCells.push([x, y, 0.34 - (j / 22) * 0.14]);
          }
        }
      }
    }
  }

  // Small white energy control station booth on right side (x=112..148, y=72..136)
  for (let y = 72; y <= 136; y++) {
    for (let x = 112; x <= 148; x++) {
      if (y <= 78) setPx(x, y, shade(R_WHITE, y <= 74 ? 0.96 : 0.36, BAYER[y & 3][x & 3] / 16));
      else {
        const v = 0.84 - (x - 112) * 0.004;
        setPx(x, y, shade(R_WHITE, clamp(v, 0.25, 0.99), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Control booth steel service door & vent grille
  for (let y = 96; y <= 136; y++) {
    for (let x = 122; x <= 138; x++) {
      if (x === 122 || x === 138 || y === 96) setPx(x, y, R_STEEL[1]);
      else setPx(x, y, R_STEEL[3]);
    }
  }
  setPx(134, 116, R_STEEL[0]);

  // Concrete pad platform base
  for (let y = 134; y <= 142; y++) {
    for (let x = 12; x <= 152; x++) {
      setPx(x, y, shade(R_WHITE, clamp((y === 134 ? 0.92 : y === 142 ? 0.26 : 0.60) + ((x % 20 === 0) ? -0.14 : 0), 0.16, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 148 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Crisp diagonal glossy reflection band sweeping smoothly across all 3 solar panel arrays!
    const sweepPos = -20 + (t / 48) * 165;
    for (const [x, y, bv] of panelCells) {
      const diag = (x - 14) + (y - 38) * 0.72 - sweepPos;
      const glint = Math.abs(diag) < 8.5 ? (1 - Math.abs(diag) / 8.5) * 0.72 : 0;
      const v = clamp(bv + glint, 0.08, 0.99);
      data[y * S + x] = shade(R_SOLAR, v, BAYER[y & 3][x & 3] / 16);
    }

    // Rhythmic blinking green status indicator LED atop control booth doorway!
    const on = (t % 16) < 8;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) {
        data[(86 + dy) * S + 130 + dx] = on ? (dx === 0 && dy === 0 ? R_LED[3] : R_LED[1]) : R_LED[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_power_station_hi;
},
function(){
const zoo_entrance_hi = (() => {
  // 動物園の正門　12fps・48コマ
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

  const R_GREEN = makeRamp(["#163329", "#1f594f", "#2c6b4d", "#459c6c", "#74cc8c", "#b4ebc0"], 10);
  const R_STONE = makeRamp(["#5c3c31", "#8c6147", "#bd8c5c", "#e0b37e", "#f5d7a8"], 8);
  const R_RED = makeRamp(["#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 6);
  const R_YEL = makeRamp(["#a86b1e", "#dba127", "#ffd147", "#fff29c"], 6);
  const R_STEEL = makeRamp(["#2f394f", "#586480", "#8190ab", "#c2cfe3"], 6);
  const R_GLASS = makeRamp(["#132c47", "#2a7bb0", "#63c0eb", "#c4f0ff"], 6);
  const OUT_D = hex("#162426"), OUT_M = hex("#364538"), OUT_L = hex("#458059");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Flagpoles flanking top of zoo entrance arch (x=42, 122, y=14..42)
  for (const fx of [42, 122]) {
    for (let y = 16; y <= 46; y++) { setPx(fx - 1, y, R_STEEL[1]); setPx(fx, y, R_STEEL[3]); }
    setPx(fx, 15, R_YEL[3]);
  }

  // Curved thick green leafy arched roof gate canopy (cx=82, cy=88, rx=64, ry=52)
  for (let y = 32; y <= 88; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - cx) / 64, dy = (y - 88) / 54;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.0 || dist < 0.72) continue;
      let v = 0.72 - dx * 0.22 - (dist - 0.72) * 0.8 + (dist < 0.78 ? 0.14 : 0);
      if (Math.hypot(x - cx, y - 41) <= 9.5) {
        // Golden medallion blank crest centerpiece atop arch (no text!)
        const rd = Math.hypot(x - cx, y - 41);
        setPx(x, y, rd > 7.2 ? R_YEL[1] : R_YEL[rd < 4 ? 3 : 2]);
      } else {
        setPx(x, y, shade(R_GREEN, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Twin stout warm sandstone gate pillars (left x=24..46, right x=118..140, y=72..140)
  for (const px0 of [24, 118]) {
    for (let y = 72; y <= 140; y++) {
      for (let x = px0; x <= px0 + 22; x++) {
        const row = Math.floor(y / 8), py = y % 8;
        const stag = (row & 1) ? 6 : 0;
        const bx = Math.floor((x + stag) / 12), px = (x + stag) % 12;
        let v = 0.66 - ((x - px0) / 22) * 0.22 + (hash2(bx, row) - 0.5) * 0.14;
        if (py === 0 || px === 0) v -= 0.24;
        else if (py === 1) v += 0.10;
        setPx(x, y, shade(R_STONE, clamp(v, 0.08, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
    // Pillar cornice cap
    for (let y = 69; y <= 75; y++) for (let x = px0 - 3; x <= px0 + 25; x++) {
      setPx(x, y, shade(R_STONE, y <= 70 ? 0.92 : 0.42, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Cozy ticket kiosk booth tucked against inner left pillar (x=46..68, y=94..140)
  for (let y = 94; y <= 140; y++) {
    for (let x = 46; x <= 68; x++) {
      if (y <= 99) setPx(x, y, R_GREEN[4]);
      else if (y >= 104 && y <= 118 && x >= 50 && x <= 64) {
        setPx(x, y, R_GLASS[(x + y) % 8 < 2 ? 3 : 1]);
      } else setPx(x, y, shade(R_STONE, y === 119 ? 0.88 : 0.52, BAYER[y & 3][x & 3] / 16));
    }
  }

  // Low steel gate turnstile housings flanking center walkway (x=68..76 and x=106..118)
  for (const [gx0, gx1] of [[68, 76], [108, 118]]) {
    for (let y = 122; y <= 140; y++) {
      for (let x = gx0; x <= gx1; x++) setPx(x, y, R_STEEL[x === gx0 || y === 122 ? 3 : 1]);
    }
  }

  // Base stone walkway threshold
  for (let y = 138; y <= 145; y++) {
    for (let x = 16; x <= 148; x++) {
      setPx(x, y, shade(R_STEEL, clamp((y === 138 ? 0.86 : y === 145 ? 0.22 : 0.54) + ((x % 16 === 0) ? -0.18 : 0), 0.1, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 144 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  function drawPennant(px, py, phase, ramp) {
    const len = 24;
    for (let i = 0; i < len; i++) {
      const f = i / len;
      const wy = py + Math.sin(phase - f * 4.5) * (1.5 + f * 3.0);
      const hh = Math.max(0.5, (1 - f * 0.72) * 5.8);
      const y0 = Math.round(wy - hh), y1 = Math.round(wy + hh);
      for (let y = y0; y <= y1; y++) {
        if (y === y0 || y === y1) data[y * S + px + i] = OUT_D;
        else {
          const v = 0.62 + Math.cos(phase - f * 4.5) * 0.24 - ((y - y0) / Math.max(1, y1 - y0)) * 0.20;
          data[y * S + px + i] = shade(ramp, clamp(v, 0.12, 0.98), BAYER[y & 3][(px + i) & 3] / 16);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const phase = t * (Math.PI * 2 / 24);

    // Fluttering red & yellow festive zoo flags atop arch poles!
    drawPennant(43, 21, phase, R_RED);
    drawPennant(123, 21, phase + 1.0, R_YEL);

    // Smoothly rotating central 3-spoke silver metal turnstile gate bar!
    const tCx = 92, tCy = 131;
    for (let k = 0; k < 3; k++) {
      const a = (t / 48) * (Math.PI * 2) + k * (Math.PI * 2 / 3);
      for (let r = 0; r <= 14; r++) {
        const bx = Math.round(tCx + Math.cos(a) * r);
        const by = Math.round(tCy + Math.sin(a) * 5.5 * (r / 14));
        data[by * S + bx] = R_STEEL[3];
        data[(by + 1) * S + bx] = R_STEEL[1];
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) data[(tCy + dy) * S + tCx + dx] = R_YEL[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return zoo_entrance_hi;
},
function(){
const concert_hall_hi = (() => {
  // コンサートホール　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_SHELL = makeRamp(["#49526b", "#6e7994", "#929db8", "#bcc6dc", "#dfe6f2", "#f7faff", "#ffffff"], 10);
  const R_GLASS = makeRamp(["#10233b", "#1a4269", "#2a7bb0", "#54b7e8", "#b8f0ff"], 8);
  const R_GOLD = makeRamp(["#9e6e18", "#de982b", "#ffca4d", "#fff7ba", "#ffffff"], 8);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#3b4463"), OUT_L = hex("#7d89a6");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Broad modern blue-glass grand foyer lobby (x=22..142, y=82..136)
  for (let y = 82; y <= 136; y++) {
    for (let x = 22; x <= 142; x++) {
      const mullion = x <= 25 || x >= 139 || ((x - 22) % 20 === 0) || y === 82 || y === 108;
      if (mullion) setPx(x, y, R_SHELL[2]);
      else {
        const sheen = ((x - 22) + (y - 82)) % 14 < 3 ? 0.22 : 0;
        setPx(x, y, shade(R_GLASS, clamp(0.32 + sheen + (136 - y) * 0.005, 0.08, 0.9), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Central double golden lobby entrance canopy doors
  for (let y = 109; y <= 136; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      if (x === cx - 14 || x === cx + 14 || x === cx || y === 109) setPx(x, y, R_GOLD[2]);
      else setPx(x, y, R_GOLD[1]);
    }
  }

  // Dramatic sculptural white fan-shaped curved acoustic shell roof! (3 sweeping overlapping shells)
  const rimLights = [];
  for (let x = 14; x <= 150; x++) {
    const f = (x - cx) / 68;
    const hCenter = 30 + f * f * 48;
    const topY = Math.round(hCenter);
    const botY = Math.round(85 - Math.abs(f) * 3);
    for (let y = topY; y <= botY; y++) {
      const rel = (y - topY) / Math.max(1, botY - topY);
      const rib = Math.abs(Math.sin(f * Math.PI * 3.5)) < 0.08 ? -0.14 : 0;
      let v = 0.94 - rel * 0.36 - Math.abs(f) * 0.16 + rib;
      if (y <= topY + 2) v = 0.99;
      if (y >= botY - 2) v = 0.30;
      setPx(x, y, shade(R_SHELL, clamp(v, 0.14, 0.99), BAYER[y & 3][x & 3] / 16));
    }
    if (x >= 20 && x <= 144 && (x - 20) % 15 === 0) rimLights.push([x, botY - 2]);
  }

  // Wide white marble concert hall podium & grand terrace steps
  for (let y = 135; y <= 144; y++) {
    for (let x = 16; x <= 148; x++) {
      setPx(x, y, shade(R_SHELL, clamp((y === 135 ? 0.94 : y === 144 ? 0.28 : 0.62) + ((x % 20 === 0) ? -0.14 : 0), 0.16, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 148 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Warm golden chandelier halos softly pulsing behind lobby glass!
    const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    for (const lx of [52, 82, 112]) {
      const ly = 96;
      for (let y = ly - 12; y <= ly + 12; y++) {
        for (let x = lx - 14; x <= lx + 14; x++) {
          const dist = Math.hypot((x - lx) / 14, (y - ly) / 12);
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * (0.45 + pulse * 0.48) > d * 0.85) {
            data[y * S + x] = dist < 0.35 ? R_GOLD[4] : dist < 0.65 ? R_GOLD[2] : R_GOLD[1];
          }
        }
      }
    }

    // Sequential warm golden edge lights illuminating along curved roofline!
    const active = Math.floor((t / 48) * rimLights.length);
    for (let k = 0; k < rimLights.length; k++) {
      const [rx, ry] = rimLights[k];
      const lit = Math.abs(k - active) <= 1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        data[(ry + dy) * S + rx + dx] = lit ? R_GOLD[4] : R_GOLD[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return concert_hall_hi;
}
]);
