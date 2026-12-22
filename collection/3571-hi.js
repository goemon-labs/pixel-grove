window.pixelBatch("3571-hi",[
function(){
const tropical_water_villa_hi = (() => {
  // 南国の水上バンガロー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const THATCH = R("#5a3b18", "#885b27", "#b8843b", "#e0b058", "#f6d47e", "#fff0ba");
  const WOOD = R("#3d2517", "#623d25", "#8f5f38", "#bc8650", "#ddb078");
  const CURT = R("#9fb8cf", "#cce0f0", "#eef5fb", "#ffffff");
  const LAG = R("#11486b", "#1b749e", "#34a8cc", "#72d8ee", "#c8f6ff", "#ffffff");
  const DARK = C("#1e2d3d");
  const OUT = C("#181622");

  function lagoonIn(x, y) {
    const nx = (x - 82) / 59, ny = (y - 120) / 14.5;
    return nx * nx + ny * ny <= 0.94;
  }

  function buildBase() {
    T = base;
    // Lagoon base ellipse drawn first
    part(() => {
      ell(82, 120, 61, 16, (x, y, nx, ny, d) => {
        const c = vn(x * 0.25, y * 0.4);
        let lum = 0.62 - d * 0.42 - ny * 0.16 + (c - 0.5) * 0.18;
        if (d > 0.88) lum -= 0.14;
        return at(LAG, cl(lum, 0.04, 0.85), x, y);
      });
    }, OUT);

    // Timber stilt pilings standing in lagoon water
    part(() => {
      for (const sx of [38, 64, 96, 122]) {
        for (let y = 94; y <= 122; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            dot(sx + dx, y, at(WOOD, cl(0.68 - (dx + 2) * 0.18, 0.08, 0.92), sx + dx, y));
          }
        }
        for (let dx = -4; dx <= 4; dx++) dot(sx + dx, 122, Math.abs(dx) <= 2 ? LAG[0] : LAG[4]);
      }
    }, OUT);

    // Wide wooden bungalow pier deck + boardwalk steps into lagoon
    part(() => {
      for (let y = 92; y <= 102; y++) {
        for (let x = 28; x <= 134; x++) {
          const seam = (y === 96) || (y === 93 && x % 10 === 0);
          let lum = y < 95 ? 0.82 : y > 99 ? 0.24 : 0.54;
          if (seam) lum = 0.14;
          dot(x, y, at(WOOD, cl(lum, 0.06, 0.94), x, y));
        }
      }
      for (let s = 0; s < 5; s++) {
        const sy = 100 + s * 4.5, sx = 116 + s * 2.4;
        for (let dx = 0; dx < 8; dx++) {
          dot(sx + dx, sy, WOOD[3]); dot(sx + dx, sy + 1, WOOD[2]); dot(sx + dx, sy + 2, WOOD[0]);
        }
      }
    }, OUT);

    // Wooden bungalow walls with shaded interior doorway
    part(() => {
      for (let y = 63; y <= 92; y++) {
        for (let x = 42; x <= 106; x++) {
          const seam = (x % 8 === 0);
          const grain = (vn(x * 0.45, y * 0.2) - 0.5) * 0.16;
          dot(x, y, at(WOOD, cl(seam ? 0.14 : (x < 74 ? 0.72 : 0.48) + grain, 0.06, 0.94), x, y));
        }
      }
      for (let y = 70; y <= 92; y++) {
        for (let x = 55; x <= 90; x++) dot(x, y, DARK);
      }
    }, OUT);

    // Wooden deck railing posts & handrail
    part(() => {
      for (let x = 31; x <= 113; x += 11) {
        for (let y = 82; y <= 92; y++) { dot(x, y, WOOD[2]); dot(x + 1, y, WOOD[0]); }
      }
      for (let x = 31; x <= 114; x++) { dot(x, 82, WOOD[4]); dot(x, 83, WOOD[3]); dot(x, 84, WOOD[1]); }
    }, OUT);

    // Thick layered golden palm-thatch pitched roof
    part(() => {
      for (let y = 30; y <= 69; y++) {
        const k = (y - 30) / 39;
        const hw = 9 + Math.pow(k, 0.85) * 43;
        for (let x = Math.round(74 - hw); x <= Math.round(74 + hw); x++) {
          const nx = (x - 74) / hw;
          const straw = Math.sin(x * 0.8 + vn(x * 0.3, y * 0.2) * 2.2) * 0.12;
          let lum = 0.58 - nx * 0.38 - k * 0.18 + straw;
          if (y < 38 && nx < 0.25) lum += 0.22;
          if ((y === 44 || y === 55 || y === 66) && (x % 3 === 0)) lum -= 0.28;
          dot(x, y, at(THATCH, cl(lum, 0.04, 0.99), x, y));
        }
      }
      // Roof ridge beam log cap
      for (let x = 64; x <= 84; x++) {
        dot(x, 30, THATCH[5]); dot(x, 31, THATCH[4]); dot(x, 32, THATCH[2]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 3.2;
    g.set(base);
    T = g;

    // Animated lagoon ripple rings below pier deck
    for (let k = 0; k < 2; k++) {
      const rp = (t / N + k * 0.5) % 1;
      if (rp > 0.9) continue;
      const rx = 8 + rp * 24, ry = 2.6 + rp * 6.5;
      const cx = k === 0 ? 58 : 104;
      for (let i = 0; i < 36; i++) {
        if ((i + (t >> 1)) % 3 === 0) continue;
        const a = (i / 36) * TAU;
        const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(121 + Math.sin(a) * ry);
        if (lagoonIn(x, y)) dot(x, y, rp < 0.5 ? LAG[5] : LAG[4]);
      }
    }

    // Swaying breezy white porch curtains framing the dark doorway
    for (const cx0 of [55, 86]) {
      part(() => {
        for (let j = 0; j < 22; j++) {
          const k = j / 21;
          const dx = Math.round(sway * k * k);
          for (let w = 0; w < 5; w++) {
            const lum = 0.88 - w * 0.16 + Math.sin(j * 0.55 + ph) * 0.10;
            dot(cx0 + w + dx, 69 + j, at(CURT, cl(lum, 0.15, 0.99), cx0 + w + dx, 69 + j));
          }
        }
      }, C("#6f8ba6"));
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tropical_water_villa_hi;
},
function(){
const stone_abbey_island_hi = (() => {
  // 岩山の修道院尖塔　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 2 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }

  const ROCK = R("#282c38", "#3e4250", "#5b6172", "#7c8396", "#a2a9bc");
  const WALL = R("#5e5d5b", "#8a8780", "#b6b2a8", "#dbd6ca", "#efebe0");
  const SLATE = R("#25334a", "#3a5070", "#58749c", "#82a0c8");
  const SHRUB = R("#1a3e28", "#2d6a3c", "#58a454");
  const GOLD = R("#b87e1a", "#f4c63e", "#fff6a8");
  const OUT = C("#161724");

  function abbeyBlock(x0, y0, x1, y1) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / Math.max(1, x1 - x0);
          const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.16;
          const mortar = (y % 6 === 0);
          dot(x, y, at(WALL, cl(mortar ? 0.18 : 0.80 - u * 0.52 + grit, 0.08, 0.96), x, y));
        }
      }
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0);
        dot(x, y0 - 2, at(SLATE, cl(0.86 - u * 0.36, 0.18, 0.98), x, y0 - 2));
        dot(x, y0 - 1, at(SLATE, cl(0.68 - u * 0.36, 0.12, 0.92), x, y0 - 1));
        dot(x, y0, SLATE[0]);
      }
    }, OUT);
  }

  function buildBase() {
    T = base;
    // Steep rugged gray granite island crag base
    part(() => {
      for (let y = 90; y <= 136; y++) {
        const k = (y - 90) / 46;
        const hw = 31 + k * 31 + Math.sin(k * 7) * 3.0;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const u = (x - 82) / hw;
          const n = (vn(x * 0.28, y * 0.22) - 0.5) * 0.30;
          let lum = 0.52 - u * 0.38 - (y > 128 ? 0.22 : 0) + n;
          dot(x, y, at(ROCK, cl(lum, 0.02, 0.94), x, y));
        }
      }
    }, OUT);

    // Clinging hillside green moss/shrub tufts
    part(() => {
      for (const [gx, gy] of [[46, 111], [111, 109], [61, 120], [102, 118]]) {
        ell(gx, gy, 5.2, 3.6, (x, y, nx, ny) => at(SHRUB, cl(0.64 - ny * 0.42, 0.1, 0.96), x, y));
      }
    }, C("#11241a"));

    // Layered stone village & abbey buildings climbing the crag
    abbeyBlock(37, 92, 65, 110);
    abbeyBlock(98, 92, 123, 110);
    abbeyBlock(53, 78, 109, 98);
    abbeyBlock(64, 62, 100, 81);

    // Central Gothic abbey nave & buttressed bell tower
    part(() => {
      for (let y = 44; y <= 69; y++) {
        for (let x = 73; x <= 91; x++) {
          const u = (x - 73) / 18;
          const butt = (x === 74 || x === 82 || x === 90);
          dot(x, y, at(WALL, cl((butt ? 0.88 : 0.72) - u * 0.44, 0.1, 0.96), x, y));
        }
      }
    }, OUT);

    // Tall slender tapering Gothic slate spire
    part(() => {
      for (let y = 22; y <= 46; y++) {
        const hw = ((y - 22) / 24) * 10.2;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const u = (x - 82) / Math.max(1, hw);
          dot(x, y, at(SLATE, cl(0.68 - u * 0.42, 0.08, 0.96), x, y));
        }
      }
      for (let y = 16; y <= 23; y++) { dot(82, y, GOLD[1]); dot(81, y, GOLD[0]); }
      dot(82, 15, GOLD[2]);
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glint = Math.sin(ph * 2) > 0.30;
    g.set(base);
    T = g;

    // Quietly twinkling amber abbey openings across the hillside
    const wins = [[48, 100], [59, 98], [109, 100], [69, 86], [82, 86], [95, 86], [76, 71], [88, 71]];
    for (let i = 0; i < wins.length; i++) {
      const [wx, wy] = wins[i];
      const on = Math.sin(ph + i * 1.1) > -0.15;
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          dot(wx + dx, wy + dy, on ? (dy < 3 ? GOLD[2] : GOLD[1]) : C("#1e202c"));
        }
      }
    }

    // Gleaming golden finial sparkle atop Gothic spire
    if (glint) {
      sparkle(82, 16, 4, GOLD[2], GOLD[1]);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_abbey_island_hi;
},
function(){
const moroccan_riad_gate_hi = (() => {
  // モロッコのアーチ門邸　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const CLAY = R("#5e2820", "#8e3e2f", "#be5b3d", "#de8154", "#f0aa72", "#f9cea0");
  const TILE = R("#143f7d", "#246cb8", "#48a2e0", "#d4e8f8", "#ffffff");
  const PALM = R("#143e24", "#286e36", "#50aa4c", "#88d468");
  const GLOW = R("#cc7a18", "#ffb838", "#fff09c");
  const DARK = C("#20141c");
  const OUT = C("#1c1218");

  function buildBase() {
    T = base;
    // Palm trunk rising behind roof terrace
    part(() => {
      for (let y = 28; y <= 55; y++) {
        for (let x = 105; x <= 112; x++) {
          const ring = (y % 5 === 0);
          dot(x, y, at(CLAY, cl(ring ? 0.16 : 0.44 - (x - 105) * 0.05, 0.06, 0.72), x, y));
        }
      }
    }, OUT);

    // Warm terracotta courtyard mansion facade + stepped crenellations
    part(() => {
      for (let y = 51; y <= 133; y++) {
        for (let x = 22; x <= 142; x++) {
          const grit = (vn(x * 0.34, y * 0.34) - 0.5) * 0.16;
          let lum = 0.56 - (x - 22) / 120 * 0.20 + grit;
          if (x < 35 || y < 56) lum = 0.74 + grit * 0.5;
          if (x > 128 || y > 127) lum -= 0.24;
          dot(x, y, at(CLAY, cl(lum, 0.04, 0.96), x, y));
        }
      }
      // Stepped Moroccan parapet battlements along roof edge
      for (let x = 24; x <= 134; x += 13) {
        for (let dx = 0; dx < 7; dx++) {
          dot(x + dx, 48, CLAY[dx < 4 ? 5 : 4]);
          dot(x + dx, 49, CLAY[4]);
          dot(x + dx, 50, CLAY[3]);
        }
        dot(x + 2, 46, CLAY[5]); dot(x + 3, 46, CLAY[5]); dot(x + 4, 46, CLAY[4]);
        dot(x + 2, 47, CLAY[5]); dot(x + 3, 47, CLAY[4]); dot(x + 4, 47, CLAY[4]);
      }
    }, OUT);

    // Vivid blue & white geometric zellige diamond mosaic tile band
    for (let y = 62; y <= 72; y++) {
      for (let x = 25; x <= 139; x++) {
        const dx = ((x - 25) % 8) - 4, dy = (y - 67);
        const manh = Math.abs(dx) + Math.abs(dy);
        dot(x, y, manh === 0 ? TILE[4] : manh === 2 ? TILE[2] : manh === 3 ? TILE[3] : TILE[0]);
      }
    }
    // Lower mosaic wainscot panels framing gate entrance
    for (let y = 108; y <= 122; y++) {
      for (let x = 25; x <= 55; x++) {
        dot(x, y, ((x >> 1) + (y >> 1)) & 1 ? TILE[2] : TILE[1]);
      }
      for (let x = 109; x <= 139; x++) {
        dot(x, y, ((x >> 1) + (y >> 1)) & 1 ? TILE[2] : TILE[1]);
      }
    }

    // Ornate horseshoe arch gate recess framed in blue-and-white tilework
    part(() => {
      for (let y = 78; y <= 133; y++) {
        for (let x = 58; x <= 106; x++) {
          const dy = y - 96, dx = x - 82;
          const inUpper = dy <= 0 && Math.hypot(dx / 20.4, dy / 16.0) <= 1.0;
          const inLower = dy > 0 && Math.abs(dx) <= (dy < 7 ? 17.5 : 16.0);
          const rimUpper = dy <= 0 && Math.hypot(dx / 24.8, dy / 20.0) <= 1.0 && !inUpper;
          const rimLower = dy > 0 && Math.abs(dx) <= 21.5 && !inLower;
          if (inUpper || inLower) dot(x, y, DARK);
          else if (rimUpper || rimLower) {
            const p = ((x >> 1) + (y >> 1)) % 3;
            dot(x, y, p === 0 ? TILE[4] : p === 1 ? TILE[2] : TILE[0]);
          }
        }
      }
    }, OUT);

    // Terracotta front entry threshold step
    part(() => {
      for (let x = 53; x <= 111; x++) {
        dot(x, 132, CLAY[4]); dot(x, 133, CLAY[3]); dot(x, 134, CLAY[1]); dot(x, 135, CLAY[0]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.5;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    g.set(base);
    T = g;

    // Rooftop palm fronds swaying softly behind crenellations
    const fronds = [
      [-1.0, -0.45, 29], [-0.45, -0.88, 27], [0.22, -0.92, 27],
      [0.85, -0.52, 30], [1.0, -0.18, 25],
    ];
    part(() => {
      for (const [fx, fy, fl] of fronds) {
        for (let s = 0; s <= fl; s += 0.9) {
          const k = s / fl;
          const cx = 109 + fx * s + sway * k * 1.4;
          const cy = 30 + fy * s + k * k * 10.2;
          const w = 2.6 * (1 - k * 0.55);
          for (let d = -Math.ceil(w); d <= Math.ceil(w); d++) {
            dot(cx, cy + d, at(PALM, cl(0.86 - k * 0.58 - d * 0.14, 0.08, 0.98), Math.round(cx), Math.round(cy + d)));
          }
        }
      }
    }, C("#0e2618"));

    // Softly pulsing brass hanging lantern inside the horseshoe arch
    for (let y = 80; y <= 84; y++) dot(82, y, GLOW[0]);
    ell(82, 88, 5.2 + glow * 2.2, 5.2 + glow * 2.0, (x, y, nx, ny, d) => {
      return at(GLOW, cl(0.96 - d * 0.72, 0.1, 0.99), x, y);
    });
    part(() => {
      dot(82, 84, GLOW[1]);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 4) {
            dot(82 + dx, 88 + dy, Math.hypot(dx, dy) < 1.8 ? GLOW[2] : GLOW[1]);
          }
        }
      }
    }, C("#5e3610"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_riad_gate_hi;
},
function(){
const inca_stone_watchpost_hi = (() => {
  // 石積みの空中遺跡小屋　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), front = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const STN = R("#3e3c3c", "#5d5b58", "#83807b", "#aba79f", "#cecac0", "#e6e1d5");
  const THATCH = R("#5a3e1a", "#865c28", "#b6853c", "#dfb25a", "#f6d886");
  const CLOUD = R("#b8cce0", "#dce8f4", "#f4f9ff", "#ffffff");
  const GRASS = R("#22502a", "#3d823e", "#6cb852");
  const DARK = C("#1d1a22");
  const OUT = C("#19171e");

  function buildFront() {
    T = front;
    // Stepped stone terrace ledge with tiny grass tufts
    part(() => {
      for (let y = 122; y <= 134; y++) {
        for (let x = 28; x <= 136; x++) {
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.16;
          if (y < 125 && ((x / 3 | 0) % 3 === 0)) {
            dot(x, y, GRASS[y === 122 ? 2 : 1]);
          } else {
            dot(x, y, at(STN, cl(y < 124 ? 0.88 : 0.52 - (y - 122) * 0.03 + grit, 0.06, 0.96), x, y));
          }
        }
      }
    }, OUT);

    // Tightly fitted battered gray Inca ashlar stone wall
    part(() => {
      for (let y = 70; y <= 122; y++) {
        const k = (y - 70) / 52;
        const xL = Math.round(44 - k * 5.6), xR = Math.round(120 + k * 5.6);
        const row = Math.floor((y - 70) / 11);
        const seamY = (y - 70) % 11 === 0;
        for (let x = xL; x <= xR; x++) {
          const seamX = (x + row * 9) % 18 === 0;
          const bx = Math.floor((x + row * 9) / 18);
          const tint = (hash(bx + row * 5, row * 11) - 0.5) * 0.24;
          const grit = (vn(x * 0.36, y * 0.36) - 0.5) * 0.14;
          let lum = (x < 68 ? 0.72 : x > 106 ? 0.36 : 0.56) + tint + grit;
          if (seamY || seamX) lum = 0.14;
          if (x === xL && !seamY) lum = 0.90;
          dot(x, y, at(STN, cl(lum, 0.04, 0.96), x, y));
        }
      }
      // Signature Inca trapezoidal doorway & twin side openings
      for (let y = 90; y <= 122; y++) {
        const hw = 7.2 + ((y - 90) / 32) * 3.6;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) dot(x, y, DARK);
      }
      for (let x = 73; x <= 91; x++) { dot(x, 88, STN[4]); dot(x, 89, STN[3]); }
      for (const wx of [55, 109]) {
        for (let y = 84; y <= 99; y++) {
          const hw = 4.4 + ((y - 84) / 15) * 2.2;
          for (let x = Math.round(wx - hw); x <= Math.round(wx + hw); x++) dot(x, y, DARK);
        }
        for (let x = wx - 7; x <= wx + 7; x++) { dot(x, 82, STN[5]); dot(x, 83, STN[3]); }
      }
    }, OUT);

    // Tall steep triangular golden thatched Andes roof
    part(() => {
      for (let y = 29; y <= 75; y++) {
        const k = (y - 29) / 46;
        const hw = 5.4 + k * 48;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / hw;
          const straw = Math.sin(x * 0.8 + vn(x * 0.25, y * 0.25) * 2.4) * 0.14;
          let lum = 0.58 - nx * 0.36 + straw;
          if (y < 40 && nx < 0.25) lum += 0.22;
          if (y % 9 === 0 && Math.abs(nx) < 0.92) lum -= 0.26;
          if (y > 71) lum -= 0.22;
          dot(x, y, at(THATCH, cl(lum, 0.04, 0.98), x, y));
        }
      }
    }, OUT);
  }

  buildFront();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.round(Math.sin(ph) * 2.0);
    g.fill(0);
    T = g;

    // Back drifting high-Andes cloud mist behind roof
    const c1 = 35 + (t / N) * 94;
    part(() => {
      ell(c1, 52, 16.5, 6.2, (x, y, nx, ny) => at(CLOUD, cl(0.84 - ny * 0.32, 0.3, 0.99), x, y));
      ell(c1 + 9, 55, 10.2, 4.4, (x, y, nx, ny) => at(CLOUD, cl(0.84 - ny * 0.32, 0.3, 0.99), x, y));
    }, C("#9fb8cf"));

    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Swaying overhanging thatch eave fringe tips
    for (let x = 33; x <= 131; x += 4) {
      dot(x + sway, 76, (x % 8 === 0) ? THATCH[3] : THATCH[2]);
      if (x % 8 === 0) { dot(x + sway, 77, THATCH[1]); dot(x + sway, 78, OUT); }
    }

    // Small front drifting Andes cloud ribbon across lower stone seam
    const c2 = 120 - (t / N) * 86;
    part(() => {
      ell(c2, 102, 12.8, 4.6, (x, y, nx, ny) => at(CLOUD, cl(0.84 - ny * 0.34, 0.35, 0.99), x, y));
    }, C("#a8c0d6"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inca_stone_watchpost_hi;
},
function(){
const dutch_canal_house_hi = (() => {
  // 運河沿いの階段破風家　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const BRK = R("#4d1c1e", "#762a26", "#a43e32", "#c85942", "#e27d5e");
  const WHITE = R("#9fb0c6", "#c8d4e4", "#e6edf5", "#f8fafd");
  const SLATE = R("#1a2030", "#293349", "#42506e");
  const COOL = R("#2d4e6e", "#4d7ba0", "#76aac9");
  const LAMP = R("#cf841e", "#feba3e", "#fff29c");
  const IRON = R("#2b303e", "#4b5468", "#7a869e");
  const DOOR = R("#1a3c28", "#2d603e", "#4e8e5a");
  const OUT = C("#18121a");

  function brick(x, y, baseLum) {
    const row = Math.floor(y / 5);
    const off = (row & 1) * 6;
    const mortar = (y % 5 === 4) || ((x + off) % 12 === 11);
    const tint = (hash(Math.floor((x + off) / 12), row) - 0.5) * 0.22;
    return at(BRK, cl(mortar ? 0.14 : baseLum + tint, 0.04, 0.96), x, y);
  }

  function buildBase() {
    T = base;
    // Tall narrow Amsterdam red-brick facade + cool shaded depth wall
    part(() => {
      for (let y = 57; y <= 133; y++) {
        for (let x = 46; x <= 113; x++) {
          let lum = x < 60 ? 0.72 : x > 106 ? 0.36 : 0.54;
          if (y > 128) lum -= 0.18;
          dot(x, y, brick(x, y, lum));
        }
      }
      for (let y = 59; y <= 133; y++) {
        for (let x = 114; x <= 124; x++) {
          dot(x, y, at(SLATE, cl(0.28 - (x - 114) * 0.02, 0.04, 0.45), x, y));
        }
      }
      // Iconic 4-tier crow-step gable roof with white sandstone coping caps
      const steps = [
        [46, 113, 50, 59], [53, 106, 41, 50],
        [62, 97, 32, 41], [71, 88, 23, 32],
      ];
      for (const [x0, x1, y0, y1] of steps) {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            dot(x, y, brick(x, y, x < x0 + 5 ? 0.72 : 0.50));
          }
        }
        for (let x = x0 - 2; x <= x1 + 2; x++) {
          dot(x, y0 - 1, WHITE[3]); dot(x, y0, WHITE[2]); dot(x, y0 + 1, WHITE[0]);
        }
      }
      // White canal-house stoop foundation step
      for (let x = 42; x <= 126; x++) {
        dot(x, 132, x < 104 ? WHITE[3] : WHITE[1]);
        dot(x, 133, x < 104 ? WHITE[2] : WHITE[0]);
        dot(x, 134, WHITE[0]);
      }
      // Classic dark green paneled front door with brass knob
      for (let y = 113; y <= 132; y++) {
        for (let x = 55; x <= 69; x++) {
          if (x < 57 || x > 67 || y < 115) dot(x, y, WHITE[2]);
          else dot(x, y, at(DOOR, cl(x < 62 ? 0.76 : 0.36, 0.08, 0.96), x, y));
        }
      }
      dot(66, 122, LAMP[2]); dot(67, 122, LAMP[1]);
    }, OUT);

    // Projecting hoist beam at gable peak
    part(() => {
      for (let x = 77; x <= 82; x++) {
        dot(x, 26, IRON[2]); dot(x, 27, IRON[1]); dot(x, 28, IRON[0]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hookDx = Math.round(Math.sin(ph * 2) * 2.4);
    const lit1 = Math.sin(ph) > -0.15;
    const lit2 = Math.sin(ph + 2.0) > -0.1;
    const lit3 = Math.cos(ph) > 0.1;
    g.set(base);
    T = g;

    // Subtly swaying pulley hook suspended beneath hoist beam
    for (let y = 29; y <= 34; y++) dot(79, y, IRON[1]);
    dot(79 + hookDx, 35, IRON[2]);
    dot(79 + hookDx, 36, IRON[1]);
    dot(77 + hookDx, 37, IRON[2]); dot(78 + hookDx, 37, IRON[2]); dot(79 + hookDx, 37, IRON[1]);
    dot(77 + hookDx, 38, IRON[1]); dot(78 + hookDx, 38, IRON[0]);

    // Tall white-framed Dutch front openings alternating cool glass / warm cozy glow
    const rows = [{ y0: 64, y1: 82, lit: lit1 }, { y0: 89, y1: 107, lit: lit2 }];
    for (const r of rows) {
      for (const wx of [53, 75, 97]) {
        for (let y = r.y0; y <= r.y1; y++) {
          for (let x = wx; x <= wx + 12; x++) {
            const sash = (x <= wx + 1 || x >= wx + 11 || y <= r.y0 + 1 || y >= r.y1 - 1 || Math.abs(y - ((r.y0 + r.y1) >> 1)) <= 0);
            if (sash) dot(x, y, WHITE[3]);
            else dot(x, y, r.lit ? at(LAMP, cl(0.68 - Math.abs(y - (r.y0 + r.y1) * 0.5) * 0.03 + (((x + y) & 1) ? 0.1 : 0), 0.1, 0.99), x, y) : at(COOL, cl(0.62 - (y - r.y0) * 0.03, 0.1, 0.92), x, y));
          }
        }
      }
    }
    // Attic shuttered loft opening
    for (let y = 42; y <= 54; y++) {
      for (let x = 73; x <= 86; x++) {
        const rim = (x <= 74 || x >= 85 || y <= 43 || y >= 53);
        dot(x, y, rim ? WHITE[3] : lit3 ? LAMP[1] : SLATE[0]);
      }
    }
    // Large ground-floor parlor pane
    for (let y = 113; y <= 127; y++) {
      for (let x = 77; x <= 107; x++) {
        const sash = (x <= 78 || x >= 106 || y <= 114 || y >= 126 || Math.abs(x - 92) <= 0);
        if (sash) dot(x, y, WHITE[3]);
        else dot(x, y, lit3 ? at(LAMP, cl(0.75 - Math.abs(x - 92) * 0.02, 0.2, 0.99), x, y) : at(COOL, cl(0.66 - (y - 113) * 0.03, 0.1, 0.94), x, y));
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dutch_canal_house_hi;
},
function(){
const glamping_geodesic_dome_hi = (() => {
  // グランピングドーム　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) dot(x + dx, y + dy, c);
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const DOME = R("#8e9db5", "#b8c6d9", "#dce5f2", "#f2f6fc", "#ffffff");
  const STRUT = C("#6a7a94");
  const WOOD = R("#3d2517", "#623d25", "#8f5f38", "#bc8650", "#ddb078");
  const GLOW = R("#2f2434", "#9c5624", "#e49630", "#ffc858", "#fff2a8");
  const LEAF = R("#1e4828", "#3a843d", "#72be56");
  const OUT = C("#1a1622");

  const nodes = [
    [82, 51], [54, 67], [110, 67], [38, 88], [82, 79], [126, 88],
    [31, 105], [61, 105], [103, 105], [133, 105],
  ];
  const edges = [
    [0,1],[0,2],[0,4],[1,2],[1,3],[1,4],[2,4],[2,5],
    [3,6],[3,7],[1,7],[4,7],[4,8],[2,8],[5,8],[5,9],[3,4],[4,5],
  ];

  function buildBase() {
    T = base;
    // Wide wooden glamping deck platform base
    part(() => {
      for (let y = 104; y <= 128; y++) {
        const pad = y > 118 ? 3 : 0;
        for (let x = 21 + pad; x <= 143 - pad; x++) {
          const seam = (y === 116) || (y < 110 && x % 12 === 0);
          const grain = (vn(x * 0.25, y * 0.5) - 0.5) * 0.16;
          let lum = y < 107 ? 0.84 : y > 120 ? 0.28 : 0.58;
          if (seam) lum = 0.12;
          dot(x, y, at(WOOD, cl(lum + grain, 0.04, 0.96), x, y));
        }
      }
      // Short front entry step
      for (let x = 68; x <= 96; x++) {
        dot(x, 125, WOOD[4]); dot(x, 126, WOOD[3]); dot(x, 127, WOOD[1]); dot(x, 128, WOOD[0]);
      }
    }, OUT);

    // Hemisphere white canvas shell (panoramic glass painted per-frame)
    part(() => {
      ell(82, 106, 52, 56, (x, y, nx, ny, d) => {
        if (ny > 0.01) return 0;
        const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.1;
        return at(DOME, cl(0.68 - nx * 0.34 - ny * 0.36 + n, 0.08, 0.99), x, y);
      });
    }, OUT);

    // Cute potted deck plant on front-left corner
    part(() => {
      for (let y = 99; y <= 105; y++) for (let x = 35; x <= 41; x++) dot(x, y, WOOD[x < 38 ? 2 : 1]);
      ell(38, 95, 5.5, 4.6, (x, y, nx, ny) => at(LEAF, cl(0.66 - ny * 0.44, 0.1, 0.98), x, y));
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    g.set(base);
    T = g;

    // Clear panoramic triangular glass opening glowing warmly inside
    const cx = 82, cy = 104;
    for (let y = 62; y <= 104; y++) {
      for (let x = 44; x <= 120; x++) {
        if (Math.abs(x - cx) < (y - 55) * 0.65 && Math.hypot((x - cx) / 36, (y - 104) / 41) < 1.0) {
          const d = Math.hypot(x - cx, y - 84) / (28 + pulse * 4);
          dot(x, y, at(GLOW, cl(0.95 - d * 0.92, 0.02, 0.99), x, y));
        }
      }
    }

    // Crisp geodesic triangle strut mesh across exterior & glass
    for (const [a, b] of edges) {
      line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], 2, STRUT);
    }

    // Twinkling fairy string bulbs inside panoramic opening
    const bulbs = [[70, 77], [82, 70], [94, 77], [75, 91], [89, 91]];
    for (let i = 0; i < bulbs.length; i++) {
      const [bx, by] = bulbs[i];
      const on = Math.sin(ph * 2 + i * 1.1) > -0.1;
      ell(bx, by, on ? 2.4 : 1.6, on ? 2.4 : 1.6, (x, y, nx, ny, d) => at(GLOW, cl(1.0 - d * 0.35, 0.5, 0.99), x, y));
    }

    // Warm deck lantern sitting on front-right deck corner
    ell(126, 102, 4.5 + pulse * 1.6, 4.8 + pulse * 1.6, (x, y, nx, ny, d) => at(GLOW, cl(0.92 - d * 0.58, 0.25, 0.99), x, y));
    part(() => {
      for (let y = 96; y <= 108; y++) {
        for (let x = 122; x <= 130; x++) {
          dot(x, y, (y < 99 || y > 105) ? WOOD[1] : GLOW[pulse > 0.4 ? 4 : 3]);
        }
      }
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glamping_geodesic_dome_hi;
},
function(){
const mountain_refuge_hut_hi = (() => {
  // 山岳避難小屋　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const STN = R("#42403f", "#64615e", "#8a8780", "#b0aca2", "#d0cbc0");
  const WOOD = R("#462a18", "#704224", "#9e6234", "#c8884c", "#e4b272");
  const ROOF = R("#5e1418", "#941f22", "#cb342e", "#ed5846", "#fa886c");
  const SOLAR = R("#142d5e", "#204c92", "#3474c4", "#64a4e8");
  const LAMP = R("#d47418", "#ffa832", "#fff096");
  const METAL = R("#5a6274", "#909ab0", "#ced6e6", "#eef3fa");
  const OUT = C("#18161e");

  function buildBase() {
    T = base;
    // Stacked stone foundation masonry base
    part(() => {
      for (let y = 109; y <= 130; y++) {
        const row = Math.floor((y - 109) / 7);
        const off = (row & 1) * 7;
        for (let x = 28; x <= 126; x++) {
          const mortar = ((y - 109) % 7 === 6) || ((x + off) % 14 === 13);
          const tint = (hash(Math.floor((x + off) / 14), row) - 0.5) * 0.22;
          dot(x, y, at(STN, cl(mortar ? 0.14 : (y < 112 ? 0.80 : 0.52 + tint) - (y > 126 ? 0.22 : 0), 0.04, 0.94), x, y));
        }
      }
    }, OUT);

    // Timber alpine hut cabin walls meeting shed roof slope
    part(() => {
      for (let y = 51; y <= 109; y++) {
        for (let x = 33; x <= 115; x++) {
          const slopeY = 66 - ((x - 33) / 82) * 20;
          if (y < slopeY) continue;
          const seam = (y % 8 === 0);
          const grain = (vn(x * 0.28, y * 0.5) - 0.5) * 0.16;
          let lum = (x < 50 ? 0.78 : x > 105 ? 0.34 : 0.56) + grain;
          if (seam || x < 36 || x > 112) lum = 0.16;
          dot(x, y, at(WOOD, cl(lum, 0.04, 0.96), x, y));
        }
      }
      // Sturdy wooden refuge front door
      for (let y = 82; y <= 109; y++) {
        for (let x = 47; x <= 67; x++) {
          const rim = (x < 49 || x > 65 || y < 84);
          dot(x, y, at(WOOD, cl(rim ? 0.14 : (x < 57 ? 0.74 : 0.46) + (vn(x * 0.4, y * 0.2) - 0.5) * 0.14, 0.06, 0.92), x, y));
        }
      }
      dot(62, 98, LAMP[2]); dot(63, 98, LAMP[1]);
    }, OUT);

    // Bright red corrugated metal mono-pitch shed roof
    part(() => {
      for (let x = 24; x <= 125; x++) {
        const yTop = Math.round(68 - ((x - 24) / 101) * 25);
        for (let dy = 0; dy < 12; dy++) {
          const corr = ((x % 7) < 2) && dy > 2 && dy < 10;
          let lum = dy < 3 ? 0.88 : dy > 9 ? 0.18 : 0.56;
          if (corr) lum -= 0.24;
          dot(x, yTop + dy, at(ROOF, cl(lum, 0.04, 0.98), x, yTop + dy));
        }
      }
    }, OUT);

    // External tilted blue solar panel mounted on metal post
    part(() => {
      for (let y = 96; y <= 128; y++) {
        dot(132, y, METAL[2]); dot(133, y, METAL[1]); dot(134, y, METAL[0]);
      }
      for (let s = 0; s <= 17; s++) {
        for (let r = 0; r <= 10; r++) {
          const sx = 120 + s, sy = 90 + r + Math.floor(s * 0.42);
          const gridLine = (s === 0 || s === 17 || r === 0 || r === 10 || s === 8 || r === 5);
          dot(sx, sy, gridLine ? METAL[2] : at(SOLAR, cl(0.76 - r * 0.05 - s * 0.015, 0.12, 0.94), sx, sy));
        }
      }
    }, OUT);

    // Wind vane vertical mast on upper roof edge
    part(() => {
      for (let y = 29; y <= 52; y++) { dot(97, y, METAL[2]); dot(98, y, METAL[1]); }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    g.set(base);
    T = g;

    // Spinning anemometer cups atop wind vane mast
    const arm = Math.cos(ph * 3) * 10.5;
    const c1 = Math.round(97 + arm), c2 = Math.round(97 - arm);
    const lo = Math.min(c1, c2), hi = Math.max(c1, c2);
    for (let x = lo; x <= hi; x++) { dot(x, 31, METAL[3]); dot(x, 32, METAL[1]); }
    part(() => {
      ell(c1, 31, 3.0, 2.8, (x, y, nx, ny) => ny < 0 ? METAL[3] : ROOF[2]);
      ell(c2, 31, 3.0, 2.8, (x, y, nx, ny) => ny < 0 ? METAL[3] : STN[1]);
    }, OUT);

    // Warm cozy round orange-lit porthole
    part(() => {
      ell(91, 82, 9.6, 9.6, (x, y, nx, ny, d) => {
        if (d > 0.72) return at(METAL, cl(0.84 - ny * 0.25 - nx * 0.2, 0.12, 0.98), x, y);
        return at(LAMP, cl(0.68 + glow * 0.30 - d * 0.58, 0.15, 0.99), x, y);
      });
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_refuge_hut_hi;
},
function(){
const forest_fire_lookout_hi = (() => {
  // 森林の展望やぐら塔　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function strut(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            dot(cx + dx, cy + dy, ramp[dx < 0 || dy < 0 ? 3 : dx > 0 || dy > 0 ? 1 : 2]);
          }
        }
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const WOOD = R("#2f1c12", "#52311f", "#805030", "#ae7344", "#d29962");
  const ROOF = R("#232d3d", "#364458", "#51627a", "#74869e", "#9eb0c8");
  const GLASS = R("#2c5f8a", "#4a8dc0", "#82ccf0", "#d8f4ff", "#ffffff");
  const SOCK = R("#8e1e22", "#d83c36", "#f46c5c", "#f6e6de");
  const STN = R("#5a5856", "#8c8882", "#bab4aa");
  const OUT = C("#18141d");

  function buildBase() {
    T = base;
    // Tall tapered 4-leg timber truss frame & X-bracing
    part(() => {
      strut(69, 80, 56, 129, 1.8, WOOD);
      strut(93, 80, 106, 129, 1.8, WOOD);
      strut(58, 96, 106, 96, 1.5, WOOD);
      strut(46, 114, 118, 114, 1.5, WOOD);
      strut(58, 82, 106, 96, 1.2, WOOD);
      strut(104, 82, 56, 96, 1.2, WOOD);
      strut(53, 98, 116, 114, 1.2, WOOD);
      strut(110, 98, 46, 114, 1.2, WOOD);
      strut(46, 116, 122, 132, 1.2, WOOD);
      strut(116, 116, 40, 132, 1.2, WOOD);
      strut(60, 80, 38, 133, 2.3, WOOD);
      strut(102, 80, 124, 133, 2.3, WOOD);
      // Small stone footing pads
      for (const fx of [38, 56, 106, 124]) {
        for (let y = 132; y <= 136; y++) for (let dx = -3; dx <= 3; dx++) dot(fx + dx, y, STN[y === 132 ? 2 : dx > 1 ? 0 : 1]);
      }
    }, OUT);

    // Wraparound wooden catwalk balcony deck & railings
    part(() => {
      for (let y = 75; y <= 82; y++) {
        for (let x = 40; x <= 124; x++) {
          dot(x, y, at(WOOD, cl(y < 77 ? 0.84 : y > 80 ? 0.18 : 0.56, 0.06, 0.94), x, y));
        }
      }
      for (let x = 42; x <= 122; x += 13) {
        for (let y = 66; y <= 75; y++) { dot(x, y, WOOD[2]); dot(x + 1, y, WOOD[0]); }
      }
      for (let x = 42; x <= 123; x++) { dot(x, 66, WOOD[4]); dot(x, 67, WOOD[2]); }
    }, OUT);

    // Lower wooden wainscoting wall of lookout cab
    part(() => {
      for (let y = 62; y <= 75; y++) {
        for (let x = 53; x <= 111; x++) {
          const seam = (x % 6 === 0);
          dot(x, y, at(WOOD, cl(seam ? 0.14 : (x < 75 ? 0.72 : x > 100 ? 0.36 : 0.56), 0.04, 0.92), x, y));
        }
      }
    }, OUT);

    // Pyramidal hipped dark slate lookout roof + windsock mast
    part(() => {
      for (let y = 29; y <= 47; y++) {
        const k = (y - 29) / 18;
        const hw = 4.4 + k * 39;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / hw;
          const shingle = (y % 5 === 0) || ((x + (y / 5 | 0) * 4) % 9 === 0);
          dot(x, y, at(ROOF, cl(shingle ? 0.18 : 0.62 - nx * 0.36, 0.06, 0.94), x, y));
        }
      }
      for (let y = 16; y <= 30; y++) { dot(81, y, ROOF[3]); dot(82, y, ROOF[2]); }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenX = 48 + (t / N) * 72;
    g.set(base);
    T = g;

    // Panoramic glass lookout cab panes with sliding diagonal crisp sheen
    part(() => {
      for (let y = 44; y <= 63; y++) {
        for (let x = 53; x <= 111; x++) {
          const isFrame = (x <= 55 || x >= 109 || y <= 45 || y >= 62 || Math.abs(x - 67) <= 1 || Math.abs(x - 82) <= 1 || Math.abs(x - 97) <= 1);
          if (isFrame) dot(x, y, WOOD[x < 82 ? 2 : 1]);
          else {
            const diag = (x + (y - 44) * 0.8) - sheenX;
            const ad = Math.abs(diag);
            dot(x, y, ad < 5.0 ? GLASS[4] : ad < 10.0 ? GLASS[3] : GLASS[y < 52 ? 2 : 0]);
          }
        }
      }
    }, OUT);

    // Flapping red-and-white striped windsock atop roof mast
    part(() => {
      for (let i = 0; i < 24; i++) {
        const wy = 16 + Math.round(Math.sin(ph * 2 - i * 0.28) * (0.8 + i * 0.14));
        const hh = i < 9 ? 5 : i < 16 ? 4 : 3;
        const stripe = ((i / 6) | 0) % 2 === 1;
        for (let dy = 0; dy < hh; dy++) {
          dot(83 + i, wy + dy, stripe ? SOCK[3] : dy < 2 ? SOCK[2] : dy === 2 ? SOCK[1] : SOCK[0]);
        }
      }
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return forest_fire_lookout_hi;
},
function(){
const ice_crystal_hotel_hi = (() => {
  // 氷のアーチホテル　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  const iceMask = new Uint8Array(S * S), iceVal = new Uint8Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.54);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 2 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }

  const ICE = R("#1c4a8a", "#2e72bc", "#54a2e2", "#8fd2f8", "#ccf0ff", "#f2fbff", "#ffffff");
  const LOBBY = R("#13306e", "#205ca8", "#4cb8f6", "#a8e6ff", "#ffffff");
  const OUT = C("#151c33");

  function buildBase() {
    T = base;
    // Translucent packed-ice barrel-vault dome hotel
    part(() => {
      ell(82, 114, 58, 62, (x, y, nx, ny, d) => {
        if (ny > 0.22) return 0;
        const row = Math.floor((y - 50) / 11);
        const off = (row & 1) * 11;
        const mortar = ((y - 50) % 11 === 0) || ((x + off) % 22 === 0);
        const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.16;
        let lum = 0.58 - ny * 0.36 - nx * 0.28 - d * 0.10 + n;
        if (mortar) lum = 0.16;
        const lv = cl(lum, 0.04, 0.98);
        if (!mortar) {
          const i = y * S + x;
          iceMask[i] = 1;
          iceVal[i] = Math.round(lv * 255);
        }
        return at(ICE, lv, x, y);
      });
      // Snow floor cushion base edge
      for (let y = 119; y <= 132; y++) {
        for (let x = 24; x <= 140; x++) {
          dot(x, y, at(ICE, cl(y < 122 ? 0.96 : y > 128 ? 0.24 : 0.78, 0.12, 0.99), x, y));
        }
      }
    }, OUT);

    // Decorative ice crystal fin crest atop main dome
    part(() => {
      for (let dy = 0; dy < 9; dy++) {
        const hw = 1 + dy * 0.75;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          dot(82 + dx, 44 + dy, dx < 0 ? ICE[5] : dx === 0 ? ICE[6] : ICE[3]);
        }
      }
    }, C("#1f4d88"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const glintX = 32 + (t / N) * 100;
    g.set(base);
    T = g;

    // Sweeping crisp ice sheen gliding across dome blocks
    for (let y = 50; y <= 118; y++) {
      const row = y * S;
      for (let x = 24; x <= 140; x++) {
        const i = row + x;
        if (!iceMask[i]) continue;
        const d = Math.abs(x - glintX);
        if (d < 7) g[i] = ICE[6];
        else if (d < 13 && iceVal[i] > 70) g[i] = at(ICE, cl(iceVal[i] / 255 + 0.25, 0.4, 0.99), x, y);
      }
    }

    // Projecting arched ice tunnel entrance portal with pulsing pale-blue lobby glow
    part(() => {
      ell(82, 118, 27, 29, (x, y, nx, ny, d) => {
        if (ny > 0.3) return 0;
        if (d > 0.72) return at(ICE, cl(0.76 - nx * 0.36 - ny * 0.14, 0.15, 0.99), x, y);
        const lum = (1 - d * 1.15) * (0.65 + pulse * 0.35);
        return at(LOBBY, cl(lum, 0.04, 0.99), x, y);
      });
    }, OUT);

    // Glowing floor path reflection spilling outward from arched lobby
    for (let y = 119; y <= 130; y++) {
      const hw = 9 + (y - 119) * 2.4;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const d = Math.abs(x - 82) / hw;
        dot(x, y, at(LOBBY, cl(0.88 + pulse * 0.12 - d * 0.42, 0.35, 0.99), x, y));
      }
    }

    if (pulse > 0.52) {
      sparkle(53, 74, 4, ICE[6], ICE[4]);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_crystal_hotel_hi;
},
function(){
const desert_caravanserai_hi = (() => {
  // 砂漠の隊商宿砦　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = g, DX0 = 0, DY0 = 0, DX1 = 0, DY1 = 0;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function R() { return Array.prototype.map.call(arguments, C); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function at(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.55);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function touch(xa, ya, xb, yb) {
    if (xa < DX0) DX0 = xa; if (ya < DY0) DY0 = ya; if (xb > DX1) DX1 = xb; if (yb > DY1) DY1 = yb;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { T[y * S + x] = c; touch(x, y, x, y); }
  }
  function ell(cx, cy, rx, ry, fn) {
    const xa = Math.max(2, Math.floor(cx - rx - 1)), xb = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const ya = Math.max(2, Math.floor(cy - ry - 1)), yb = Math.min(S - 3, Math.ceil(cy + ry + 1));
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const c = fn(x, y, nx, ny, Math.sqrt(d2));
        if (c) T[y * S + x] = c;
      }
    }
  }
  function part(fn, oc) {
    const prev = T;
    T = lay; DX0 = S; DY0 = S; DX1 = -1; DY1 = -1;
    fn();
    T = prev;
    if (DX1 < DX0) return;
    const x0 = Math.max(2, DX0 - 1), y0 = Math.max(2, DY0 - 1);
    const x1 = Math.min(S - 3, DX1 + 1), y1 = Math.min(S - 3, DY1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (lay[i]) { T[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) {
          T[i] = typeof oc === "function" ? oc(x, y) : oc;
        }
      }
    }
    for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
  }

  const ADOBE = R("#543824", "#825838", "#b28052", "#d8a86e", "#eed098", "#fae8be");
  const FLAG = R("#143f82", "#2266c2", "#4a9ef0", "#96ceff");
  const FIRE = R("#b83814", "#ee7622", "#ffc038", "#fff6a8");
  const DARK = C("#20181e");
  const WOOD = R("#382216", "#5e3b24");
  const OUT = C("#1c1418");

  function drawTower(cx, topY, botY, hw) {
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const grit = (vn(x * 0.34, y * 0.34) - 0.5) * 0.16;
          let lum = 0.58 - nx * 0.38 + grit;
          if (y < topY + 3) lum = 0.88 - nx * 0.18;
          else if (y > topY + 6 && y < topY + 9) lum = 0.18;
          if (y > botY - 4) lum -= 0.20;
          dot(x, y, at(ADOBE, cl(lum, 0.04, 0.98), x, y));
        }
      }
      // Rounded merlon battlements across tower top
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw) - 2; x += 5) {
        for (let dx = 0; dx < 3; dx++) {
          dot(x + dx, topY - 4, ADOBE[4]);
          dot(x + dx, topY - 3, ADOBE[5]);
          dot(x + dx, topY - 2, ADOBE[3]);
          dot(x + dx, topY - 1, ADOBE[2]);
        }
      }
      // Tiny recessed arrow slit
      for (let y = topY + 18; y <= topY + 26; y++) { dot(cx - 1, y, DARK); dot(cx, y, DARK); }
    }, OUT);
  }

  function buildBase() {
    T = base;
    // Rear watchtowers
    drawTower(51, 53, 84, 8.6);
    drawTower(113, 53, 84, 8.6);

    // Thick adobe fortress curtain walls
    part(() => {
      for (let y = 74; y <= 130; y++) {
        for (let x = 38; x <= 126; x++) {
          const grit = (vn(x * 0.34, y * 0.34) - 0.5) * 0.16;
          let lum = 0.56 - (x - 38) / 88 * 0.18 + grit;
          if (y < 77) lum = 0.90;
          else if (y >= 81 && y <= 83) lum = 0.18;
          if (x < 52 && y > 77) lum += 0.14;
          if (y > 123) lum -= 0.22;
          dot(x, y, at(ADOBE, cl(lum, 0.04, 0.98), x, y));
        }
      }
      // Merlon battlements along wall parapet
      for (let x = 49; x <= 114; x += 9) {
        for (let dx = 0; dx < 5; dx++) {
          dot(x + dx, 70, ADOBE[5]); dot(x + dx, 71, ADOBE[4]);
          dot(x + dx, 72, ADOBE[3]); dot(x + dx, 73, ADOBE[2]);
        }
      }
    }, OUT);

    // Front pair of larger corner watchtowers
    drawTower(35, 64, 132, 10.6);
    drawTower(129, 64, 132, 10.6);

    // Grand Silk-Road arched entrance portal & sandy collar frame
    part(() => {
      for (let y = 90; y <= 130; y++) {
        for (let x = 64; x <= 100; x++) {
          if (y < 104 && Math.hypot((x - 82) / 18, (y - 104) / 13.5) > 1.0) continue;
          dot(x, y, DARK);
        }
      }
      for (let a = 0; a <= 44; a++) {
        const ang = Math.PI + (a / 44) * Math.PI;
        for (const dr of [0, 1.4]) {
          dot(82 + Math.cos(ang) * (19.2 + dr), 104 + Math.sin(ang) * (14.6 + dr), ADOBE[dr === 0 ? 3 : 5]);
        }
      }
    }, OUT);

    // Rooftop flagpole & desert threshold base step
    part(() => {
      for (let y = 27; y <= 74; y++) { dot(81, y, WOOD[1]); dot(82, y, WOOD[0]); }
      for (let x = 28; x <= 136; x++) {
        dot(x, 131, x < 98 ? ADOBE[4] : ADOBE[2]);
        dot(x, 132, ADOBE[1]); dot(x, 133, ADOBE[0]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const fl = 0.5 + 0.5 * Math.sin(ph * 3);
    g.set(base);
    T = g;

    // Pair of flickering wall torches flanking main gate
    for (const tx of [55, 109]) {
      for (let y = 104; y <= 111; y++) { dot(tx, y, WOOD[1]); dot(tx + 1, y, WOOD[0]); }
      ell(tx, 100, 4.2 + fl * 1.4, 5.2 + fl * 1.2, (x, y, nx, ny, d) => {
        if (d > 0.92) return 0;
        return at(FIRE, cl(0.95 - d * 0.65 - ny * 0.14, 0.08, 0.99), x, y);
      });
      dot(tx + (fl > 0.5 ? 0 : 1), 95, FIRE[3]);
    }

    // Waving vivid blue Silk-Road pennant flag
    part(() => {
      for (let i = 0; i < 27; i++) {
        const wy = 29 + Math.round(Math.sin(ph * 2 - i * 0.24) * (0.9 + i * 0.12));
        const h = i < 16 ? 9 : Math.max(2, 9 - Math.floor((i - 16) * 0.7));
        for (let dy = 0; dy < h; dy++) {
          dot(83 + i, wy + dy, at(FLAG, cl(0.84 - dy / h * 0.68 + Math.sin(ph * 2 - i * 0.24) * 0.12, 0.08, 0.98), 83 + i, wy + dy));
        }
      }
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_caravanserai_hi;
}
]);
