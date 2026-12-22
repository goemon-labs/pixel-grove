window.pixelBatch("3561-hi",[
function(){
const salt_crust_tile_hi = (() => {
  // 塩湖の六角塩床　12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.52);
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
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k <= 2 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }

  const SALT = R("#7c9ec2", "#a2c0de", "#c5dbf0", "#e2effa", "#f4f9ff", "#ffffff");
  const WAT = R("#487aa6", "#649ecb", "#89c2e8", "#b4ddf5", "#dff4ff", "#ffffff");
  const OUT = C("#1d2b44");

  const cx = 82, cy = 74, hw = 64, hh = 39;
  const topMask = new Uint8Array(S * S);
  const edgeMap = new Float32Array(S * S);
  const distMap = new Float32Array(S * S);

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }
  const centers = [
    [0, 0], [40, 0], [-40, 0],
    [20, 34.6], [-20, 34.6], [20, -34.6], [-20, -34.6],
    [60, 34.6], [-60, 34.6], [60, -34.6], [-60, -34.6],
  ];

  function buildBase() {
    T = base;
    part(() => {
      // Cutaway slab walls underneath front-left & front-right edges
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = Math.abs(x - cx) / hw;
        const yRim = Math.round(cy + (1 - u) * hh);
        for (let y = yRim; y <= yRim + 16; y++) {
          const left = x < cx;
          const v = (y - yRim) / 16;
          const n = (vn(x * 0.35, y * 0.35) - 0.5) * 0.16;
          let lum = left ? (0.58 - v * 0.32 + n) : (0.34 - v * 0.24 + n);
          if (v < 0.14) lum += 0.22;
          if (v > 0.85) lum -= 0.16;
          dot(x, y, at(WAT, cl(lum, 0.02, 0.92), x, y));
        }
      }
      // Mirror-thin blue brine surface + hexagonal salt crust ridges
      for (let y = cy - hh; y <= cy + hh; y++) {
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw, v = (y - cy) / hh;
          if (Math.abs(u) + Math.abs(v) > 1.0) continue;
          const i = y * S + x;
          topMask[i] = 1;
          const lx = x - cx, ly = (y - cy) * 1.65;
          let d1 = 999, d2 = 999;
          for (const [hx, hy] of centers) {
            const d = hexDist(lx - hx, ly - hy);
            if (d < d1) { d2 = d1; d1 = d; }
            else if (d < d2) { d2 = d; }
          }
          const edge = d2 - d1;
          edgeMap[i] = edge;
          distMap[i] = d1;
          const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.18;
          if (edge < 4.6) {
            const ridge = 1 - edge / 4.6;
            const lum = 0.46 + ridge * 0.54 + grit * 0.4;
            dot(x, y, at(SALT, cl(lum, 0.22, 0.99), x, y));
          } else {
            let lum = 0.54 - v * 0.22 - (d1 / 22) * 0.14 + grit * 0.5;
            if (d1 < 9) lum += 0.10;
            dot(x, y, at(WAT, cl(lum, 0.18, 0.88), x, y));
          }
          // Raised crystalline white rim around tile diamond edge
          if (Math.abs(u) + Math.abs(v) > 0.94) {
            dot(x, y, v < 0 ? SALT[5] : SALT[3]);
          }
        }
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sweep = -82 + (t / N) * 244;
    g.set(base);
    T = g;

    // Sweeping diagonal crystalline sheen along thin water & hex salt ridges
    for (let y = cy - hh; y <= cy + hh; y++) {
      const row = y * S;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        const lx = x - cx, ly = (y - cy) * 1.65;
        const diag = (lx * 0.9 + ly * 0.45) - sweep;
        const ad = Math.abs(diag);
        if (edgeMap[i] < 4.8 && ad < 12) {
          g[i] = ad < 6.5 ? SALT[5] : SALT[4];
        } else if (ad < 4.2) {
          g[i] = WAT[5];
        } else if (ad < 10.5) {
          g[i] = at(WAT, 0.78, x, y);
        }
      }
    }

    // Traveling 4-point sparkle star riding the sheen ridge
    const gx = Math.round(cx + sweep * 0.65);
    const gy = Math.round(cy + Math.sin(ph) * 11);
    if (Math.abs((gx - cx) / hw) + Math.abs((gy - cy) / hh) < 0.84) {
      sparkle(gx, gy, 4, WAT[5], WAT[3]);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_crust_tile_hi;
},
function(){
const glacier_ice_arch_hi = (() => {
  // 氷洞の入口　12fps・48コマ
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

  const CAVE = R("#0d1d42", "#16356b", "#22569a", "#367bc0");
  const ICE = R("#2d6fb8", "#4f9be0", "#7ec4f4", "#b4e2fc", "#e0f6ff", "#ffffff");
  const MIST = R("#9ad2f0", "#c8ebfc", "#e8f8ff", "#ffffff");
  const OUT = C("#151c33");

  const tips = [[58, 72, 20], [69, 66, 25], [82, 63, 28], [95, 66, 23], [105, 72, 18], [76, 65, 16], [88, 65, 15]];

  function buildBase() {
    T = base;
    // Thick polar glacier ice arch mass with angular crystal facets
    part(() => {
      ell(82, 91, 61, 49, (x, y, nx, ny, d) => {
        if (ny > 0.72) return 0;
        const facet = Math.sin(nx * 5.2 + ny * 2.5) * 0.08 + (vn(x * 0.14, y * 0.14) - 0.5) * 0.14;
        if (d + facet > 0.98) return 0;
        const vein = Math.abs(Math.sin(nx * 6.4 - ny * 4.2)) < 0.12 ? 0.14 : 0;
        const n = (vn(x * 0.25, y * 0.25) - 0.5) * 0.22;
        let lum = 0.50 - ny * 0.44 - nx * 0.24 + vein + n;
        if (ny < -0.58) lum += 0.22;
        if (d > 0.86 && nx > 0.25) lum -= 0.18;
        return at(ICE, cl(lum, 0.02, 0.99), x, y);
      });
      // Rounded snow crest drift cap across arch top
      const caps = [[56, 48, 25, 12.5], [105, 48, 23, 12.0], [82, 42, 30, 14.2]];
      for (const [cx, cy, rx, ry] of caps) {
        ell(cx, cy, rx, ry, (x, y, nx, ny, d) => {
          const drift = (vn(x * 0.22, y * 0.3) - 0.5) * 0.18;
          if (d + drift * 0.4 > 0.97) return 0;
          return at(ICE, cl(0.84 - ny * 0.28 - nx * 0.10 + drift, 0.35, 0.99), x, y);
        });
      }
      // Snow ground base shelf
      ell(82, 126, 60, 14, (x, y, nx, ny, d) => {
        if (ny > 0.55) return at(ICE, cl(0.18 - d * 0.1, 0.02, 0.45), x, y);
        const n = (vn(x * 0.32, y * 0.32) - 0.5) * 0.20;
        return at(ICE, cl(0.68 - ny * 0.36 - d * 0.16 + n, 0.1, 0.98), x, y);
      });
    }, OUT);

    // Deep sapphire rounded cave entrance mouth
    part(() => {
      ell(82, 95, 31, 31, (x, y, nx, ny, d) => {
        if (ny > 0.90) return 0;
        const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.16;
        let lum = 0.85 * (1 - (1 - d) * 1.15);
        if (d > 0.84) lum = 0.72 - ny * 0.22 + n;
        else if (d > 0.56) lum = 0.44 + n * 0.5;
        else lum = 0.10 + n * 0.3;
        return at(CAVE, cl(lum, 0.0, 0.95), x, y);
      });
      // Frosty icy floor continuing into cave mouth
      for (let y = 110; y <= 125; y++) {
        for (let x = 52; x <= 112; x++) {
          if (Math.hypot((x - 82) / 29.5, (y - 95) / 30.2) <= 1.0) {
            const v = (y - 110) / 15;
            const n = (vn(x * 0.35, y * 0.35) - 0.5) * 0.18;
            dot(x, y, at(ICE, cl(0.18 + v * 0.56 + n, 0.06, 0.92), x, y));
          }
        }
      }
    }, C("#132346"));

    // Crisp faceted vertical icicles hanging from upper cave arch
    for (const [cx, topY, len] of tips) {
      part(() => {
        for (let j = 0; j < len; j++) {
          const k = j / len;
          const hw = Math.max(0.5, 4.0 * (1 - k * 0.92));
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const u = dx / Math.max(0.5, hw);
            let lum = u < -0.25 ? 0.92 : u < 0.2 ? 0.68 : 0.28;
            if (j < 4) lum += 0.12;
            dot(cx + dx, topY + j, at(ICE, cl(lum, 0.12, 0.99), Math.round(cx + dx), topY + j));
          }
        }
      }, C("#1f4d88"));
    }
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    g.set(base);
    T = g;

    // Sequentially twinkling icicle tip sparkle
    const tw = Math.floor((t / N) * 5) % 5;
    const [tx, ty0, tlen] = tips[tw];
    sparkle(tx, ty0 + tlen, 3, ICE[5], ICE[3]);

    // Delicate pale-blue cold mist billowing softly outward from cave mouth
    part(() => {
      for (let i = 0; i < 7; i++) {
        const p = (t / N + i / 7) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const mx = 82 + Math.sin(ph + i * 1.4) * (8 + p * 11) + side * p * 15;
        const my = 109 + p * 17.5;
        const rx = 8.2 + p * 5.2, ry = 4.6 + p * 2.4;
        ell(mx, my, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28 + i, y * 0.28) - 0.5) * 0.22;
          return at(MIST, cl(0.70 - ny * 0.36 - d * 0.14 + n, 0.08, 0.99), x, y);
        });
      }
    }, C("#92c6e6"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacier_ice_arch_hi;
},
function(){
const mud_geyser_mound_hi = (() => {
  // 泥火山の丘　12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.56);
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

  const DRY = R("#382f2b", "#544740", "#76665b", "#9b897a", "#bfa997", "#ddcbb8");
  const WET = R("#2d2c2e", "#464546", "#666566", "#8c8c8b", "#b6b6b5", "#e2e2e0");
  const STEAM = R("#b8cad9", "#d8e6f2", "#eef6fc", "#ffffff");
  const OUT = C("#1c161b");

  function buildFront() {
    T = front;
    part(() => {
      // Gentle conical dry gray-brown mud volcano mound
      for (let y = 64; y <= 132; y++) {
        const k = (y - 64) / 68;
        const hw = 25.5 + Math.pow(k, 0.78) * 37.0;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / hw;
          const grit = (vn(x * 0.34, y * 0.34) - 0.5) * 0.24;
          const crack = Math.abs(Math.sin(nx * 6.0 + k * 0.8 + vn(x * 0.14, y * 0.14) * 1.4)) < 0.08 && k > 0.16 && k < 0.84;
          let lum = 0.54 - nx * 0.38 - k * 0.18 + grit;
          if (crack) lum -= 0.28;
          // Wet mud overflow dribble lips under front rim
          const drip1 = Math.abs(nx - 0.10) < 0.22 && k < 0.26 + Math.sin(nx * 14) * 0.04;
          const drip2 = Math.abs(nx + 0.34) < 0.12 && k < 0.36 + Math.sin(nx * 18) * 0.04;
          if (drip1 || drip2) {
            dot(x, y, at(WET, cl(0.42 - nx * 0.2 + grit * 0.5, 0.08, 0.68), x, y));
          } else {
            dot(x, y, at(DRY, cl(lum, 0.04, 0.96), x, y));
          }
        }
      }
      // Rounded bottom cutaway shadow ellipse
      ell(82, 128, 60, 14, (x, y, nx, ny, d) => {
        if (ny < -0.1) return 0;
        const n = (vn(x * 0.38, y * 0.38) - 0.5) * 0.22;
        return at(DRY, cl(0.44 - ny * 0.32 - d * 0.12 + n, 0.02, 0.72), x, y);
      });
      // Circular crater basin mud pool rim
      ell(82, 66, 27.5, 11.8, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.4, y * 0.4) - 0.5) * 0.2;
        if (d > 0.86) return at(DRY, cl(ny < 0 ? 0.86 : 0.24 + n, 0.04, 0.98), x, y);
        if (d > 0.66) return at(WET, cl(0.24 + n, 0.04, 0.48), x, y);
        return at(WET, cl(0.44 - ny * 0.18 + n, 0.18, 0.66), x, y);
      });
    }, OUT);
  }

  buildFront();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    g.fill(0);
    T = g;

    // Rising curling pale white steam wisp behind crater
    part(() => {
      for (let i = 0; i < 6; i++) {
        const p = (u + i / 6) % 1;
        const sx = 82 + Math.sin(p * TAU * 1.3 + i * 1.2) * (3.8 + p * 8.2);
        const sy = 59 - p * 41;
        const r = 4.8 + Math.sin(p * Math.PI) * 6.0;
        if (sy - r > 10) {
          ell(sx, sy, r * 1.18, r * 0.88, (x, y, nx, ny, d) => {
            const n = (vn(x * 0.28 + i, y * 0.28) - 0.5) * 0.22;
            return at(STEAM, cl(0.76 - ny * 0.36 - d * 0.16 + n, 0.1, 0.99), x, y);
          });
        }
      }
    }, C("#9eb4c8"));

    // Composite static conical mud mound
    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Bubbling glossy mud dome puffing up, popping, and rippling!
    if (u < 0.65) {
      const k = u / 0.65;
      const r = 3.8 + Math.sin(k * Math.PI * 0.55) * 10.6;
      part(() => {
        ell(82, 65 - r * 0.36, r * 1.16, r * 0.90, (x, y, nx, ny, d) => {
          let lum = 0.56 - ny * 0.38 - nx * 0.24 - d * 0.14;
          if (nx < -0.18 && ny < -0.22 && d < 0.55) lum = 0.98;
          else if (d < 0.58 && ny < 0) lum += 0.20;
          return at(WET, cl(lum, 0.08, 0.99), x, y);
        });
      }, C("#222024"));
    } else if (u < 0.84) {
      const k = (u - 0.65) / 0.19;
      const rr = 9.2 + k * 9.0;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        const x = 82 + Math.cos(a) * rr, y = 65 + Math.sin(a) * rr * 0.42;
        dot(x, y, WET[4]); dot(x, y + 1, WET[2]);
      }
      const dropY = 58 - Math.sin(k * Math.PI) * 12;
      ell(73 - k * 7, dropY, 2.2, 2.2, () => WET[3]);
      ell(91 + k * 7, dropY + 2, 2.0, 2.0, () => WET[3]);
      ell(82, dropY - 5, 2.4, 2.4, () => WET[4]);
    } else {
      const k = (u - 0.84) / 0.16;
      const rr = 4.5 + k * 10.5;
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU;
        dot(82 + Math.cos(a) * rr, 65.5 + Math.sin(a) * rr * 0.40, WET[4]);
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mud_geyser_mound_hi;
},
function(){
const alpine_scree_ridge_hi = (() => {
  // 岩稜の尾根道　12fps・48コマ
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

  const ROCK = R("#222633", "#343948", "#4d5466", "#6b7488", "#8b94a8", "#acb6c8");
  const TRAIL = R("#523626", "#7a5238", "#a8764f", "#cf9e6e", "#ecc898");
  const SNOW = R("#9ab2cc", "#c8dcee", "#e8f3ff", "#ffffff");
  const OUT = C("#161724");

  function ridgeTop(x) {
    const p1 = Math.max(0, 1 - Math.abs(x - 53) / 31) * 44;
    const p2 = Math.max(0, 1 - Math.abs(x - 100) / 35) * 62;
    const p3 = Math.max(0, 1 - Math.abs(x - 129) / 22) * 31;
    return 107 - Math.max(p1, p2, p3);
  }

  function buildBase() {
    T = base;
    part(() => {
      // Jagged rocky alpine twin-peak ridge
      for (let x = 22; x <= 142; x++) {
        const top = ridgeTop(x);
        const bot = 131 - Math.max(0, Math.abs(x - 82) - 40) * 0.44;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const dy = y - top;
          const leftFace = (x < 53) || (x > 73 && x < 100) || (x > 116 && x < 129);
          const n = (vn(x * 0.28, y * 0.22) - 0.5) * 0.30;
          const strata = Math.sin(y * 0.34 + (leftFace ? x * 0.14 : -x * 0.14)) * 0.12;
          let lum = (leftFace ? 0.68 : 0.24) + n + strata - (dy / 70) * 0.18;
          // Scree talus pebbles along lower flank
          if (y > 112) lum += (vn(x * 0.65, y * 0.65) - 0.5) * 0.36;
          // Remaining snow streaks inside upper gullies
          const snowMain = dy < 15 && x > 85 && x < 106 && Math.abs(x - 95) < 9.5;
          const snowLeft = dy < 10 && x > 46 && x < 62;
          const snowGully = x > 64 && x < 84 && Math.abs(y - (86 + (x - 64) * 0.65)) < 4.2;
          if (snowMain || snowLeft || snowGully) {
            dot(x, y, at(SNOW, cl(0.88 - dy * 0.03 + n * 0.5, 0.2, 0.99), x, y));
          } else {
            dot(x, y, at(ROCK, cl(lum, 0.02, 0.94), x, y));
          }
        }
      }
      // Grounded rocky scree talus apron under mountain ridge
      for (let x = 24; x <= 140; x++) {
        const u = Math.abs(x - 82) / 58;
        const yEnd = Math.round(135 - u * u * 11);
        for (let y = 115; y <= yEnd; y++) {
          const n = (vn(x * 0.55, y * 0.55) - 0.5) * 0.38;
          dot(x, y, at(ROCK, cl(0.46 - (y - 115) * 0.015 + n, 0.04, 0.92), x, y));
        }
      }
      // Winding narrow brown alpine dirt trail curving through the saddle
      for (let s = 0; s <= 120; s++) {
        const k = s / 120;
        const tx = 31 + k * 102;
        const ty = 122 - Math.sin(k * Math.PI) * 26.5 + Math.sin(k * Math.PI * 2.2) * 6.5;
        const hw = 4.2 + k * 1.6;
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          const v = (dy + hw) / (hw * 2);
          const n = (vn(tx * 0.5, (ty + dy) * 0.5) - 0.5) * 0.2;
          dot(tx, ty + dy, at(TRAIL, cl(0.82 - v * 0.62 + n, 0.08, 0.96), Math.round(tx), Math.round(ty + dy)));
        }
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glint = Math.sin(ph * 2) > 0.2;
    g.set(base);
    T = g;

    // Snow patch gleaming softly on upper peak
    if (glint) {
      sparkle(95, 51, 3, SNOW[3], SNOW[2]);
      sparkle(53, 66, 2, SNOW[3], SNOW[1]);
    }

    // Crisp soft white alpine mist wisps drifting cleanly left-to-right over ridge
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = (t / N + i / 4) % 1;
        const mx = 35 + p * 94;
        const my = 44 + (i % 2) * 20 + Math.sin(p * TAU + i) * 3.5;
        ell(mx, my, 12.2, 5.2, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28 + i, y * 0.28) - 0.5) * 0.2;
          return at(SNOW, cl(0.80 - ny * 0.32 - d * 0.14 + n, 0.25, 0.99), x, y);
        });
        ell(mx + 7.5, my + 1.4, 7.2, 3.6, (x, y, nx, ny, d) => {
          return at(SNOW, cl(0.82 - ny * 0.30, 0.3, 0.99), x, y);
        });
      }
    }, C("#b4cbe0"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alpine_scree_ridge_hi;
},
function(){
const stone_terrace_vineyard_hi = (() => {
  // 石垣の段々ぶどう畑　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  const stoneMask = new Uint8Array(S * S), stoneVal = new Uint8Array(S * S);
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

  const STN = R("#644e3a", "#8f7252", "#b99a70", "#d8be90", "#eed8ad", "#fcf0d0");
  const SOIL = R("#483020", "#68482e", "#8e6440", "#b08258");
  const LEAF = R("#14341e", "#1f592c", "#348636", "#5eb848", "#98dc64", "#ccf294");
  const GRAPE = R("#441a64", "#6e2e94", "#a454c4", "#d892f0");
  const OUT = C("#1d181e");

  const tiers = [
    { yTop: 38, xL: 35, xR: 129, wallH: 15, bedH: 17 },
    { yTop: 68, xL: 28, xR: 136, wallH: 15, bedH: 18 },
    { yTop: 100, xL: 22, xR: 142, wallH: 17, bedH: 16 },
  ];

  function buildBase() {
    T = base;
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      part(() => {
        // Warm sloped earth terrace bed
        for (let y = tr.yTop; y < tr.yTop + tr.bedH; y++) {
          const k = (y - tr.yTop) / tr.bedH;
          const xl = Math.round(tr.xL + (1 - k) * 4.5);
          const xr = Math.round(tr.xR - (1 - k) * 4.5);
          for (let x = xl; x <= xr; x++) {
            const furrow = Math.sin((y - tr.yTop) * 0.9) * 0.14;
            const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.24;
            dot(x, y, at(SOIL, cl(0.56 - k * 0.22 + furrow + grit, 0.06, 0.94), x, y));
          }
        }
        // Sandy masonry stone retaining wall below each bed
        for (let y = tr.yTop + tr.bedH; y < tr.yTop + tr.bedH + tr.wallH; y++) {
          const ry = y - (tr.yTop + tr.bedH);
          const row = Math.floor(ry / 5.5);
          const off = (row & 1) * 7;
          for (let x = tr.xL; x <= tr.xR; x++) {
            const u = (x - tr.xL) / (tr.xR - tr.xL);
            const mortar = (ry % 6 === 5) || ((x + off) % 14 === 13);
            const bx = Math.floor((x + off) / 14);
            const tint = (hash(bx + row * 7, ti * 13 + row) - 0.5) * 0.22;
            const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.16;
            let lum = mortar ? 0.14 : (ry < 2 ? 0.80 : 0.54 - u * 0.18 + tint + grit);
            if (ry === tr.wallH - 1) lum = 0.18;
            const lv = cl(lum, 0.04, 0.92);
            dot(x, y, at(STN, lv, x, y));
            if (!mortar && ry < tr.wallH - 1) {
              const i = y * S + x;
              stoneMask[i] = 1;
              stoneVal[i] = Math.round(lv * 255);
            }
          }
        }
      }, OUT);
    }
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sunX = 24 + (t / N) * 120;
    g.set(base);
    T = g;

    // Gentle sunlit warm highlight sweeping across masonry walls
    for (let y = 50; y <= 134; y++) {
      const row = y * S;
      for (let x = 22; x <= 142; x++) {
        const i = row + x;
        if (!stoneMask[i]) continue;
        const d = Math.abs(x - sunX);
        if (d < 18) {
          g[i] = at(STN, cl(stoneVal[i] / 255 + (1 - d / 18) * 0.28, 0.18, 0.99), x, y);
        }
      }
    }

    // Neatly lined wooden trellis posts & rippling grapevine leaf rows
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      const vyBase = tr.yTop + tr.bedH - 2;
      // Thin trellis wire behind vine bushes
      for (let x = tr.xL + 11; x <= tr.xR - 11; x++) {
        dot(x, vyBase - 7, SOIL[0]);
      }
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const vx = Math.round(tr.xL + 12 + r * ((tr.xR - tr.xL - 24) / (rows - 1)));
        const wave = Math.round(Math.sin(ph - r * 0.85 - ti * 0.6) * 2.0);
        // Wooden stake post
        for (let py = vyBase - 4; py <= vyBase + 2; py++) {
          dot(vx - 1, py, SOIL[2]); dot(vx, py, SOIL[1]); dot(vx + 1, py, SOIL[0]);
        }
        // Rippling lush vine bush mound
        part(() => {
          ell(vx + wave, vyBase - 9, 8.6, 6.2, (x, y, nx, ny, d) => {
            const lobe = Math.sin(Math.atan2(ny, nx) * 7 + r) * 0.10;
            if (d + lobe > 0.96) return 0;
            const n = (vn(x * 0.42 + r, y * 0.42) - 0.5) * 0.30;
            return at(LEAF, cl(0.62 - ny * 0.42 - nx * 0.16 + n, 0.04, 0.98), x, y);
          });
        }, C("#11291a"));
        // Hanging plump purple grape cluster accents
        if ((r + ti) % 2 === 0) {
          const gx = vx + wave + 1, gy = vyBase - 4;
          dot(gx, gy, GRAPE[1]); dot(gx + 2, gy, GRAPE[2]);
          dot(gx + 1, gy + 1, GRAPE[3]); dot(gx, gy + 1, GRAPE[1]); dot(gx + 2, gy + 1, GRAPE[0]);
          dot(gx + 1, gy + 2, GRAPE[1]); dot(gx + 1, gy + 3, GRAPE[0]);
        }
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_terrace_vineyard_hi;
},
function(){
const aegean_white_chapel_hi = (() => {
  // エーゲ海の青屋根教会　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  const wallMask = new Uint8Array(S * S), wallVal = new Uint8Array(S * S);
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.52);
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

  const WALL = R("#6e80a0", "#9cb0cc", "#c7d4e6", "#e4ebf5", "#f5f8fd", "#ffffff");
  const BLUE = R("#103e88", "#185cb4", "#2886db", "#5cb6f5", "#a4dbfc", "#def4ff");
  const GOLD = R("#8e5b14", "#cc8f1f", "#f2c63e", "#fff08e");
  const DARK = C("#1c2b52");
  const OUT = C("#1a2035");

  function buildBase() {
    T = base;
    // Stone terrace step foundation
    part(() => {
      for (let y = 122; y <= 136; y++) {
        for (let x = 28; x <= 136; x++) {
          const v = (y - 122) / 14;
          const n = (vn(x * 0.35, y * 0.35) - 0.5) * 0.14;
          const mortar = (y === 129 || ((x + (y > 129 ? 10 : 0)) % 20 === 0));
          let lum = mortar ? 0.16 : 0.58 - v * 0.40 + n;
          if (y < 125) lum = 0.72 + n * 0.4;
          dot(x, y, at(WALL, cl(lum, 0.04, 0.90), x, y));
        }
      }
    }, OUT);

    // Side wing cobalt barrel vault roof
    part(() => {
      ell(115, 76, 14.5, 10.5, (x, y, nx, ny, d) => {
        if (ny > 0.35) return 0;
        const rib = Math.sin(x * 0.7) * 0.08;
        return at(BLUE, cl(0.66 - ny * 0.35 - nx * 0.24 + rib, 0.08, 0.98), x, y);
      });
    }, OUT);

    // Main whitewashed chapel cube body + shaded sanctuary right wing
    part(() => {
      for (let y = 80; y <= 123; y++) {
        for (let x = 35; x <= 102; x++) {
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.12;
          let lum = 0.80 - (x - 35) / 67 * 0.14 - (y > 116 ? (y - 116) * 0.04 : 0) + grit;
          if (y < 84) lum = 0.94;
          if (x > 93) lum -= 0.18;
          const lv = cl(lum, 0.28, 0.96);
          dot(x, y, at(WALL, lv, x, y));
          const i = y * S + x;
          wallMask[i] = 1;
          wallVal[i] = Math.round(lv * 255);
        }
        // Shaded side sanctuary wall
        for (let x = 103; x <= 127; x++) {
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.12;
          let lum = 0.42 - (x > 119 ? 0.16 : 0) - (y > 117 ? 0.12 : 0) + grit;
          dot(x, y, at(WALL, cl(lum, 0.08, 0.65), x, y));
        }
      }
      // Crisp parapet lip across top edge
      for (let y = 76; y <= 81; y++) {
        for (let x = 33; x <= 129; x++) {
          const v = (y - 76) / 5;
          dot(x, y, at(WALL, cl(x < 102 ? 0.96 - v * 0.16 : 0.60 - v * 0.16, 0.22, 0.99), x, y));
        }
      }
    }, OUT);

    // Octagonal white drum supporting main dome
    part(() => {
      for (let y = 56; y <= 77; y++) {
        for (let x = 51; x <= 95; x++) {
          const u = (x - 73) / 22;
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.1;
          let lum = 0.72 - u * 0.36 + grit;
          if (Math.abs(u - 0.38) < 0.06 || Math.abs(u + 0.38) < 0.06) lum -= 0.14;
          dot(x, y, at(WALL, cl(lum, 0.20, 0.96), x, y));
        }
      }
      // Three tiny arched drum openings
      for (const ox of [61, 73, 85]) {
        for (let y = 63; y <= 73; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (y < 66 && Math.hypot(dx / 2.2, (y - 66) / 2.8) > 1.0) continue;
            dot(ox + dx, y, DARK);
          }
        }
      }
    }, OUT);

    // Iconic vivid cobalt-blue Aegean dome + golden cross finial
    part(() => {
      ell(73, 59, 29, 27, (x, y, nx, ny, d) => {
        if (ny > 0.08) return 0;
        const seam = Math.abs(Math.sin(nx * 6.5)) < 0.05 ? -0.10 : 0;
        const n = (vn(x * 0.32, y * 0.32) - 0.5) * 0.1;
        let lum = 0.58 - nx * 0.34 - ny * 0.44 - d * 0.10 + seam + n;
        if (ny < -0.45 && nx > -0.58 && nx < -0.05) lum = 0.96;
        return at(BLUE, cl(lum, 0.04, 0.99), x, y);
      });
      // White dome collar ring
      for (let x = 44; x <= 102; x++) {
        dot(x, 60, x > 86 ? WALL[2] : WALL[5]);
        dot(x, 61, x > 84 ? WALL[1] : WALL[3]);
      }
    }, OUT);

    // Golden finial + cross atop main dome
    part(() => {
      for (let y = 20; y <= 31; y++) {
        dot(72, y, GOLD[2]); dot(73, y, GOLD[3]); dot(74, y, GOLD[1]);
      }
      for (let x = 67; x <= 79; x++) {
        dot(x, 24, x < 74 ? GOLD[3] : GOLD[2]);
        dot(x, 25, GOLD[1]);
      }
      ell(73, 31, 3.0, 2.2, (x, y, nx, ny) => at(GOLD, cl(0.76 - nx * 0.3 - ny * 0.3, 0.1, 0.99), x, y));
    }, C("#4d3212"));

    // Vivid blue arched chapel front door & steps + side opening
    part(() => {
      for (let y = 94; y <= 122; y++) {
        for (let x = 59; x <= 78; x++) {
          if (y < 101 && Math.hypot((x - 68.5) / 9.8, (y - 101) / 7.2) > 1.0) continue;
          const u = (x - 68.5) / 9.8;
          let lum = 0.56 - u * 0.24;
          if (Math.abs(u) < 0.08) lum = 0.12;
          if (Math.abs(u - 0.5) < 0.06 || Math.abs(u + 0.5) < 0.06) lum -= 0.16;
          dot(x, y, at(BLUE, cl(lum, 0.05, 0.90), x, y));
        }
      }
      dot(72, 110, GOLD[2]); dot(73, 110, GOLD[3]);
    }, OUT);
    for (let y = 97; y <= 109; y++) {
      for (let x = 110; x <= 119; x++) {
        dot(x, y, (x === 110 || x === 119 || y === 97 || y === 109) ? WALL[4] : BLUE[1]);
      }
    }
    for (let x = 55; x <= 82; x++) dot(x, 121, WALL[3]);
    for (let x = 53; x <= 84; x++) { dot(x, 123, WALL[4]); dot(x, 124, WALL[2]); }

    // Left white bell-cote arch frame & top cross (bell drawn animated)
    part(() => {
      for (let y = 46; y <= 78; y++) {
        for (let x = 31; x <= 53; x++) {
          if (y < 51 && Math.hypot((x - 42) / 11.2, (y - 51) / 7.8) > 1.0) continue;
          dot(x, y, at(WALL, cl(0.84 - (x > 47 ? 0.36 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.1, 0.2, 0.98), x, y));
        }
      }
      for (let y = 55; y <= 73; y++) {
        for (let x = 37; x <= 47; x++) {
          if (y < 59 && Math.hypot((x - 42) / 5.2, (y - 59) / 4.2) > 1.0) continue;
          dot(x, y, DARK);
        }
      }
    }, OUT);
    part(() => {
      for (let y = 37; y <= 43; y++) { dot(42, y, GOLD[2]); dot(43, y, GOLD[1]); }
      for (let x = 39; x <= 45; x++) dot(x, 40, x < 42 ? GOLD[3] : GOLD[2]);
    }, C("#4d3212"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sunX = 24 + (t / N) * 124;
    const swing = Math.sin(ph * 2) * 2.2;
    g.set(base);
    T = g;

    // Sweeping dazzling sunlight band gliding across white stucco wall
    for (let y = 80; y <= 122; y++) {
      const row = y * S;
      for (let x = 35; x <= 102; x++) {
        const i = row + x;
        if (!wallMask[i]) continue;
        const d = Math.abs(x + (y - 80) * 0.45 - sunX);
        if (d < 12) {
          g[i] = at(WALL, cl(wallVal[i] / 255 + (1 - d / 12) * 0.34, 0.5, 0.99), x, y);
        }
      }
    }

    // Swinging tiny golden bell inside bell-cote arch
    const bx = 42 + swing;
    dot(42, 56, GOLD[0]);
    ell(bx, 62, 3.6, 3.8, (x, y, nx, ny, d) => {
      if (ny < -0.5 && Math.abs(nx) > 0.55) return 0;
      return at(GOLD, cl(0.72 - nx * 0.36 - ny * 0.22, 0.08, 0.99), x, y);
    });
    for (let dx = -4; dx <= 4; dx++) dot(Math.round(bx + dx), 65, GOLD[dx < 0 ? 2 : 0]);
    dot(Math.round(bx + swing * 0.3), 67, GOLD[3]);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aegean_white_chapel_hi;
},
function(){
const maya_step_temple_hi = (() => {
  // マヤの階段神殿　12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.56);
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

  const STN = R("#382f28", "#54473b", "#776653", "#9b866d", "#bba588", "#d7c3a4");
  const LEAF = R("#14341e", "#1f592c", "#348636", "#60b84e", "#9ce06c");
  const FIRE = R("#943416", "#e48024", "#ffc23e", "#fff49e");
  const DARK = C("#1e171b");
  const OUT = C("#1a1418");

  function buildBase() {
    T = base;
    // Six steep stepped pyramid stone tiers rising upward
    for (let i = 0; i < 6; i++) {
      const yBot = 132 - i * 13.5;
      const yTop = yBot - 12.5;
      const hw = 61 - i * 7.6;
      part(() => {
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const v = (y - yTop) / 12.5;
          for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
            const u = (x - 82) / hw;
            const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.16;
            const mortar = ((x + i * 7) % 13 === 0) || (y === Math.round(yBot));
            let lum = mortar ? 0.16 : 0.54 - u * 0.24 + grit;
            if (y < yTop + 3) lum = 0.84 - u * 0.14 + grit * 0.4;
            if (x > 82 + hw - 10) lum -= 0.24;
            if (v > 0.82) lum -= 0.16;
            // Decorative carved Mayan inset panel recess along each tier
            if (v > 0.3 && v < 0.68 && Math.abs(u) > 0.32 && Math.abs(u) < 0.86) {
              if (((x + i * 3) % 13) > 2 && ((x + i * 3) % 13) < 10) lum -= 0.12;
            }
            dot(x, y, at(STN, cl(lum, 0.04, 0.96), x, y));
          }
        }
      }, OUT);
    }

    // Steep central grand staircase flanked by carved stone balustrades
    part(() => {
      for (let y = 52; y <= 134; y++) {
        const k = (y - 52) / 82;
        const hw = 9.5 + k * 9.8;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const edge = Math.abs(x - 82) > hw - 3.6;
          const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.14;
          if (edge) {
            dot(x, y, at(STN, cl(x < 82 ? 0.82 + grit : 0.26 + grit, 0.06, 0.95), x, y));
          } else {
            const riser = (y % 4) < 2;
            dot(x, y, at(STN, cl((riser ? 0.78 : 0.24) + grit, 0.06, 0.92), x, y));
          }
        }
      }
    }, OUT);

    // Apex stepped stone sanctuary room with frieze cornice
    part(() => {
      for (let y = 29; y <= 53; y++) {
        for (let x = 62; x <= 102; x++) {
          const u = (x - 82) / 20;
          const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.16;
          let lum = 0.56 - u * 0.24 + grit;
          if (y < 33) lum = 0.86 - u * 0.16;
          else if (y === 34) lum = 0.18;
          else if (y === 37 || y === 38) lum = 0.74 - u * 0.2;
          else if (y === 39) lum = 0.22;
          dot(x, y, at(STN, cl(lum, 0.04, 0.96), x, y));
        }
      }
      // Projecting upper cornice cap
      for (let x = 59; x <= 105; x++) {
        dot(x, 28, x < 88 ? STN[5] : STN[3]);
        dot(x, 29, x < 88 ? STN[4] : STN[2]);
        dot(x, 30, STN[1]);
      }
      // Dark sanctuary entrance doorway
      for (let y = 41; y <= 53; y++) {
        for (let x = 75; x <= 89; x++) dot(x, y, DARK);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.1;
    const flick = 0.5 + 0.5 * (Math.sin(ph * 3) * 0.65 + Math.cos(ph * 5) * 0.35);
    g.set(base);
    T = g;

    // Warm golden flickering torchlight inside upper sanctuary doorway
    ell(82, 48, 5.2 + flick * 1.4, 4.4 + flick * 1.1, (x, y, nx, ny, d) => {
      if (x < 75 || x > 89 || y < 41 || y > 53) return 0;
      const lum = (1 - d) * (0.72 + flick * 0.28);
      if (lum < 0.22) return 0;
      return at(FIRE, cl(lum, 0.08, 0.99), x, y);
    });
    dot(82, 47, FIRE[3]); dot(82, 46, FIRE[2]);

    // Jungle foliage tufts clinging softly along pyramid step edges swaying gently
    const leaves = [
      [31, 118, 9.2, 6.2, 1], [42, 97, 8.2, 5.5, -1], [53, 73, 7.0, 4.8, 1],
      [131, 116, 9.2, 6.2, -1], [120, 91, 8.2, 5.5, 1], [109, 71, 7.0, 4.8, -1],
    ];
    part(() => {
      for (const [lx, ly, rx, ry, dir] of leaves) {
        ell(lx + sway * dir, ly, rx, ry, (x, y, nx, ny, d) => {
          const lobe = Math.sin(Math.atan2(ny, nx) * 7) * 0.12;
          if (d + lobe > 0.95) return 0;
          const n = (vn(x * 0.45, y * 0.45) - 0.5) * 0.28;
          return at(LEAF, cl(0.62 - ny * 0.44 - nx * 0.16 + n, 0.05, 0.98), x, y);
        });
      }
    }, C("#11261a"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return maya_step_temple_hi;
},
function(){
const nordic_red_boathouse_hi = (() => {
  // 北欧の赤い木造艇庫　12fps・48コマ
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

  const RED = R("#4d131a", "#781d22", "#a82928", "#cf413a", "#e66456");
  const WHITE = R("#b8c2d2", "#dde4ef", "#f4f7fc", "#ffffff");
  const SLATE = R("#1a1e2a", "#2a3142", "#414b62", "#5d6984", "#8290ad");
  const WAT = R("#133052", "#205486", "#3a80b6", "#6eb2dc");
  const REFL = R("#5a222b", "#8a363c", "#b84e4e");
  const WOOD = R("#382518", "#5c3f2a", "#825b3d");
  const GLOW = R("#d47e1f", "#ffb83e", "#fff0a0");
  const SLIP = C("#112138");
  const OUT = C("#18131d");

  function buildBase() {
    T = base;
    // Timber pilings supporting boathouse over narrow fjord strip
    part(() => {
      for (const px0 of [35, 58, 98, 126]) {
        for (let y = 104; y <= 122; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            dot(px0 + dx, y, at(WOOD, cl(0.68 - (dx + 2) * 0.16, 0.08, 0.92), px0 + dx, y));
          }
        }
      }
    }, OUT);

    // Deep Nordic red vertical-plank gable front wall + shaded right wall
    part(() => {
      for (let y = 35; y <= 113; y++) {
        const gh = y < 66 ? (y - 31) * 1.15 : 40;
        const xL = Math.round(78 - gh), xR = Math.round(78 + gh);
        for (let x = xL; x <= xR; x++) {
          const seam = (x % 6) === 0;
          const grain = (vn(x * 0.5, y * 0.16) - 0.5) * 0.16;
          let lum = seam ? 0.14 : (x < 78 ? 0.72 : 0.54) + grain;
          if (y > 107) lum -= 0.18;
          // Crisp white corner trim boards
          if (y >= 66 && (x < xL + 4 || x > xR - 4)) {
            dot(x, y, at(WHITE, cl(x < 78 ? 0.86 : 0.52, 0.25, 0.98), x, y));
          } else {
            dot(x, y, at(RED, cl(lum, 0.04, 0.96), x, y));
          }
        }
      }
      // Shaded right extension wall for 3/4 depth
      for (let y = 66; y <= 113; y++) {
        for (let x = 119; x <= 134; x++) {
          const seam = (x % 6) === 0;
          const grain = (vn(x * 0.5, y * 0.16) - 0.5) * 0.14;
          dot(x, y, at(RED, cl(seam ? 0.08 : 0.36 + grain, 0.04, 0.72), x, y));
        }
      }
    }, OUT);

    // Steep black slate gable roof overhanging front & side
    part(() => {
      for (let y = 28; y <= 68; y++) {
        const hw = (y - 28) * 1.25 + 6.8;
        const xL = Math.round(78 - hw), xR = Math.round(78 + hw);
        for (let d = 0; d < 7; d++) {
          dot(xL + d, y, at(SLATE, cl(d < 3 ? 0.82 - d * 0.16 : 0.22, 0.08, 0.96), xL + d, y));
          dot(xR - d, y, at(SLATE, cl(d < 2 ? 0.62 : 0.16, 0.06, 0.82), xR - d, y));
        }
        // Pitched slate side roof with shingle course seams
        if (y > 30 && y < 68) {
          const rx = Math.round(78 + (y - 28) * 1.15 + 6);
          for (let dx = 0; dx < 18; dx++) {
            if (rx + dx < 138) {
              const seam = (y % 7 === 0) || ((dx + (y / 7 | 0) * 4) % 9 === 0);
              dot(rx + dx, y, at(SLATE, cl(seam ? 0.12 : 0.62 - dx / 18 * 0.32, 0.04, 0.92), rx + dx, y));
            }
          }
        }
      }
      // Crisp white fascia trim rim
      for (let y = 35; y <= 66; y++) {
        const hw = (y - 35) * 1.22 + 3.2;
        for (let d = 0; d < 2; d++) {
          dot(78 - hw + d, y, WHITE[2]);
          dot(78 + hw - d, y, WHITE[1]);
        }
      }
    }, OUT);

    // Upper loft white-framed square gable pane
    part(() => {
      for (let y = 46; y <= 60; y++) {
        for (let x = 68; x <= 88; x++) {
          const rim = (y < 48 || y > 58 || x < 70 || x > 86 || Math.abs(x - 78) <= 1 || Math.abs(y - 53) <= 1);
          dot(x, y, rim ? WHITE[2] : SLIP);
        }
      }
    }, OUT);

    // Large boat slip entrance archway at water level
    part(() => {
      for (let y = 80; y <= 113; y++) {
        for (let x = 60; x <= 96; x++) {
          if (y < 91 && Math.hypot((x - 78) / 18.2, (y - 91) / 11.4) > 1.0) continue;
          dot(x, y, y < 86 ? OUT : SLIP);
        }
      }
      // White arch casing around boat entrance
      for (let y = 89; y <= 112; y++) {
        dot(58, y, WHITE[2]); dot(59, y, WHITE[1]);
        dot(97, y, WHITE[1]); dot(98, y, WHITE[0]);
      }
      for (let a = 0; a <= 42; a++) {
        const ang = Math.PI + (a / 42) * Math.PI;
        for (const r of [0, 1.3]) {
          dot(78 + Math.cos(ang) * (18.8 + r), 91 + Math.sin(ang) * (12.0 + r), WHITE[r === 0 ? 1 : 2]);
        }
      }
    }, OUT);

    // White-trimmed side wall opening
    for (let y = 80; y <= 96; y++) {
      for (let x = 122; x <= 130; x++) {
        const rim = (y < 82 || y > 94 || x < 124 || x > 128);
        dot(x, y, rim ? WHITE[1] : SLIP);
      }
    }
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    g.set(base);
    T = g;

    // Narrow fjord water strip underneath with shimmering red wall & lantern reflections
    part(() => {
      for (let y = 113; y <= 133; y++) {
        const pad = y > 126 ? (y - 126) * 6.2 : 0;
        for (let x = Math.round(28 + pad); x <= Math.round(136 - pad); x++) {
          const wave = Math.sin(x * 0.22 + ph + y * 0.35);
          const n = (vn(x * 0.3, y * 0.5) - 0.5) * 0.14;
          let col = at(WAT, cl(0.42 + wave * 0.24 - (y - 113) * 0.01 + n, 0.05, 0.92), x, y);
          // Shimmering red plank reflection streaks
          if (x > 42 && x < 114 && y > 115 && y < 130 && (x < 62 || x > 94)) {
            if (Math.sin(x * 0.5 + Math.sin(y * 0.7 + ph) * 2) > -0.25) {
              col = at(REFL, cl(0.54 + wave * 0.28, 0.08, 0.95), x, y);
            }
          }
          // Warm golden shimmer under right eave lantern
          if (Math.abs(x - 108) < 6.5 && y > 115 && y < 129 && wave > -0.2) {
            col = at(GLOW, cl(0.38 + glow * 0.38, 0.1, 0.92), x, y);
          }
          dot(x, y, col);
        }
      }
    }, OUT);

    // Warm glowing eave lantern hanging beside right side of entrance
    for (let y = 74; y <= 79; y++) { dot(108, y, SLATE[1]); dot(109, y, SLATE[0]); }
    ell(108, 82, 4.2 + glow * 1.4, 4.4 + glow * 1.2, (x, y, nx, ny, d) => {
      return at(GLOW, cl(0.95 - d * 0.65, 0.1, 0.99), x, y);
    });
    part(() => {
      for (let y = 79; y <= 85; y++) {
        for (let x = 105; x <= 111; x++) {
          dot(x, y, Math.hypot(x - 108, y - 82) < 2.2 ? GLOW[2] : GLOW[1]);
        }
      }
    }, C("#3a2210"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nordic_red_boathouse_hi;
},
function(){
const half_timber_house_hi = (() => {
  // 木組みの三角屋根家　12fps・48コマ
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
  function beam(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            dot(cx + dx, cy + dy, ramp[dy < 0 || dx < 0 ? 2 : 0]);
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

  const CREAM = R("#9a856b", "#c4ae8c", "#e4d0aa", "#f5e6c4", "#fff4dc");
  const TIMB = R("#2f1a14", "#4d2c1e", "#72442c", "#96603e");
  const ROOF = R("#5e161d", "#8d2426", "#bd3832", "#e25c46", "#f48868");
  const STN = R("#524d4d", "#746e6b", "#9b9590", "#c2bcb6");
  const LEAF = R("#1a4224", "#2c7436", "#58b048");
  const ROSE = R("#c43058", "#f45c84", "#ffaac0");
  const LAMP = R("#de8824", "#ffc242", "#fff4a4");
  const SMK = R("#bac8da", "#dce6f2", "#f6f9fd", "#ffffff");
  const OUT = C("#1e131b");

  function buildFront() {
    T = front;
    // Brick chimney peeking behind right roof slope
    part(() => {
      for (let y = 36; y <= 58; y++) {
        for (let x = 102; x <= 116; x++) {
          const mortar = (y % 5 === 0) || ((x + (y / 5 | 0) * 4) % 8 === 0);
          dot(x, y, at(ROOF, cl(mortar ? 0.14 : (y < 41 ? 0.25 : x < 109 ? 0.72 : 0.44), 0.06, 0.90), x, y));
        }
      }
      for (let x = 100; x <= 118; x++) { dot(x, 35, ROOF[1]); dot(x, 36, ROOF[0]); }
    }, OUT);

    // Stone foundation plinth
    part(() => {
      for (let y = 122; y <= 134; y++) {
        for (let x = 33; x <= 127; x++) {
          const row = Math.floor((y - 122) / 6);
          const off = (row & 1) * 7;
          const mortar = ((y - 122) % 6 === 5) || ((x + off) % 14 === 13);
          const tint = (hash(Math.floor((x + off) / 14), row) - 0.5) * 0.2;
          dot(x, y, at(STN, cl(mortar ? 0.10 : 0.58 + tint - (y > 130 ? 0.22 : 0), 0.04, 0.92), x, y));
        }
      }
    }, OUT);

    // Cream plaster front gable + shaded right wing
    part(() => {
      for (let y = 46; y <= 122; y++) {
        const half = y < 84 ? (y - 46) * 1.05 + 2.2 : 40;
        const xL = Math.round(73 - half), xR = Math.round(73 + half);
        for (let x = xL; x <= xR; x++) {
          const grit = (vn(x * 0.36, y * 0.36) - 0.5) * 0.14;
          dot(x, y, at(CREAM, cl((x < 75 ? 0.84 : 0.66) + grit, 0.25, 0.96), x, y));
        }
        if (y >= 84) {
          for (let x = 113; x <= 124; x++) {
            const grit = (vn(x * 0.36, y * 0.36) - 0.5) * 0.14;
            dot(x, y, at(CREAM, cl(x > 121 ? 0.72 : 0.38 + grit, 0.12, 0.78), x, y));
          }
        }
      }
      // Horizontal & vertical dark oak timber framing
      for (const hy of [84, 102]) {
        for (let x = 33; x <= 113; x++) {
          dot(x, hy - 1, TIMB[2]); dot(x, hy, TIMB[1]); dot(x, hy + 1, TIMB[0]);
        }
      }
      for (const vx of [34, 55, 91, 112]) {
        for (let y = 84; y <= 122; y++) {
          dot(vx - 1, y, TIMB[2]); dot(vx, y, TIMB[1]); dot(vx + 1, y, TIMB[0]);
        }
      }
      // Diagonal half-timber crossbeams
      beam(38, 86, 53, 100, 1.4, TIMB);
      beam(53, 104, 38, 120, 1.4, TIMB);
      beam(93, 86, 108, 100, 1.4, TIMB);
      beam(108, 104, 93, 120, 1.4, TIMB);
      beam(58, 66, 68, 82, 1.3, TIMB);
      beam(88, 66, 78, 82, 1.3, TIMB);
    }, OUT);

    // Steep red clay-tile gable roof overhang
    part(() => {
      for (let y = 38; y <= 87; y++) {
        const hw = (y - 38) * 1.02 + 5.5;
        const xL = Math.round(73 - hw), xR = Math.round(73 + hw);
        for (let d = 0; d < 9; d++) {
          dot(xL + d, y, at(ROOF, cl(d < 4 ? 0.84 - d * 0.14 : 0.18, 0.06, 0.96), xL + d, y));
          dot(xR - d, y, at(ROOF, cl(d < 4 ? 0.64 - d * 0.12 : 0.14, 0.06, 0.84), xR - d, y));
        }
        if (y > 42) {
          const sx = Math.round(73 + (y - 38) * 1.02 + 2);
          for (let x = sx; x <= sx + 16; x++) {
            if (x < 131) {
              const row = ((y / 6) | 0);
              const tile = (y % 6 === 0) || ((x + row * 4) % 7 === 0);
              dot(x, y, at(ROOF, cl(tile ? 0.14 : 0.72 - (x - sx) / 16 * 0.36, 0.06, 0.96), x, y));
            }
          }
        }
      }
      dot(73, 36, ROOF[3]); dot(72, 37, ROOF[3]); dot(74, 37, ROOF[2]);
    }, OUT);

    // Arched oak front door + brass knob
    part(() => {
      for (let y = 100; y <= 122; y++) {
        for (let x = 64; x <= 82; x++) {
          if (y < 107 && Math.hypot((x - 73) / 9.2, (y - 107) / 7.2) > 1.0) continue;
          const plank = (x % 4 === 0);
          dot(x, y, at(TIMB, cl(plank ? 0.12 : (x < 73 ? 0.68 : 0.42), 0.08, 0.88), x, y));
        }
      }
      dot(77, 111, LAMP[2]); dot(78, 111, LAMP[1]);
    }, OUT);
  }

  buildFront();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = 0.5 + 0.5 * Math.sin(u * TAU * 2);
    g.fill(0);
    T = g;

    // Rising wispy white chimney smoke behind right roof
    part(() => {
      for (let i = 0; i < 5; i++) {
        const p = (u + i / 5) % 1;
        const sx = 109 + p * 14 + Math.sin(p * TAU + i) * 3.8;
        const sy = 34 - p * 21;
        if (sy > 11) {
          ell(sx, sy, 4.6 + p * 3.2, 3.6 + p * 2.0, (x, y, nx, ny, d) => {
            const n = (vn(x * 0.3 + i, y * 0.3) - 0.5) * 0.2;
            return at(SMK, cl(0.82 - ny * 0.34 - d * 0.12 + n, 0.2, 0.99), x, y);
          });
        }
      }
    }, C("#9fb2c8"));

    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Warm flickering latticed openings with cute pink blossom flowerboxes
    const panes = [[66, 64, 80, 77], [41, 91, 53, 102], [93, 91, 105, 102]];
    for (const [x0, y0, x1, y1] of panes) {
      part(() => {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const isRim = (x <= x0 + 1 || x >= x1 - 1 || y <= y0 + 1 || y >= y1 - 1 || x === ((x0 + x1) >> 1) || y === ((y0 + y1) >> 1));
            if (isRim) { dot(x, y, TIMB[1]); }
            else {
              const d = Math.hypot((x - (x0 + x1) * 0.5) / 6, (y - (y0 + y1) * 0.5) / 6);
              dot(x, y, at(LAMP, cl(0.55 + pulse * 0.42 - d * 0.35, 0.1, 0.99), x, y));
            }
          }
        }
        // Flowerbox filled with green leaves & pink blossoms
        for (let x = x0 - 2; x <= x1 + 2; x++) {
          dot(x, y1 + 2, LEAF[(x & 1) ? 2 : 1]);
          dot(x, y1 + 3, LEAF[0]);
          if (x % 4 === 1) { dot(x, y1 + 1, ROSE[1]); dot(x + 1, y1 + 1, ROSE[2]); }
          dot(x, y1 + 4, TIMB[2]); dot(x, y1 + 5, TIMB[0]);
        }
      }, OUT);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return half_timber_house_hi;
},
function(){
const blue_dome_mosque_hi = (() => {
  // 青タイルのドーム寺院　12fps・48コマ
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

  const SAND = R("#6e6454", "#9c8f78", "#c8bb9e", "#e6d8be", "#f5ebd4");
  const TILE = R("#0f3a6e", "#175e9f", "#248dce", "#52bae8", "#9ee0f8", "#def7ff");
  const GOLD = R("#8e5e14", "#cc9220", "#f4c83e", "#fff49e");
  const DARK = C("#151c33");
  const OUT = C("#161a2f");

  function drawMinaret(cx) {
    part(() => {
      for (let y = 37; y <= 132; y++) {
        const hw = y < 48 ? 4.2 : 5.0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y >= 53 && y <= 58) {
            dot(x, y, at(GOLD, cl(0.68 - u * 0.36, 0.1, 0.96), x, y));
          } else if (y % 15 < 3) {
            dot(x, y, at(TILE, cl(0.56 - u * 0.32, 0.1, 0.90), x, y));
          } else {
            dot(x, y, at(SAND, cl(0.68 - u * 0.34, 0.12, 0.96), x, y));
          }
        }
      }
      // Small bulbous cyan-tiled minaret cap
      ell(cx, 37, 7.2, 9.0, (x, y, nx, ny) => at(TILE, cl(0.64 - nx * 0.36 - ny * 0.28, 0.08, 0.98), x, y));
      for (let y = 26; y <= 31; y++) dot(cx, y, GOLD[2]);
      dot(cx, 25, GOLD[3]);
    }, OUT);
  }

  function buildBase() {
    T = base;
    drawMinaret(33);
    drawMinaret(131);

    // Wide sandstone plinth base
    part(() => {
      for (let y = 130; y <= 136; y++) {
        for (let x = 26; x <= 138; x++) {
          dot(x, y, at(SAND, cl(y < 133 ? 0.72 - (x > 100 ? 0.28 : 0) : 0.24, 0.06, 0.92), x, y));
        }
      }
    }, OUT);

    // Main grand mosque tiled & sandstone facade
    part(() => {
      for (let y = 86; y <= 131; y++) {
        for (let x = 42; x <= 122; x++) {
          const u = (x - 82) / 40;
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.12;
          if (y < 97) {
            const pat = ((x >> 1) + (y >> 1)) & 1;
            dot(x, y, at(TILE, cl((pat ? 0.72 : 0.34) - u * 0.18 + grit, 0.06, 0.94), x, y));
          } else {
            let lum = 0.68 - u * 0.22 + grit;
            if (y > 126 || x > 114) lum -= 0.22;
            dot(x, y, at(SAND, cl(lum, 0.08, 0.94), x, y));
          }
        }
      }
      // Raised central iwan portal frame coated in intricate cyan tile mosaic
      for (let y = 82; y <= 131; y++) {
        for (let x = 64; x <= 100; x++) {
          const rim = (x < 68 || x > 96 || y < 86);
          const pat = ((x >> 1) + (y >> 1)) & 1;
          dot(x, y, at(TILE, cl(rim ? (pat ? 0.80 : 0.52) : (pat ? 0.46 : 0.32), 0.08, 0.96), x, y));
        }
      }
      // Pointed arcade arches (center grand + flanking galleries)
      const arches = [[82, 100, 131, 11.5], [53, 106, 131, 6.8], [111, 106, 131, 6.8]];
      for (const [ax, ay0, ay1, aw] of arches) {
        for (let y = ay0; y <= ay1; y++) {
          const k = y < ay0 + 11 ? (y - ay0) / 11 : 1;
          const hw = aw * Math.sqrt(k);
          for (let x = Math.round(ax - hw); x <= Math.round(ax + hw); x++) dot(x, y, DARK);
        }
      }
    }, OUT);

    // Tiled octagonal drum beneath main onion dome
    part(() => {
      for (let y = 71; y <= 84; y++) {
        for (let x = 53; x <= 111; x++) {
          const u = (x - 82) / 29;
          const rib = ((x - 53) % 7 === 0);
          dot(x, y, at(TILE, cl((rib ? 0.24 : 0.62) - u * 0.28, 0.06, 0.94), x, y));
        }
      }
    }, OUT);

    // Magnificent bulbous onion dome coated in fine cyan-blue mosaic ribs
    part(() => {
      for (let y = 31; y <= 75; y++) {
        const k = (y - 31) / 44;
        const hw = k < 0.25 ? 4.4 + k * 53 : Math.sin(Math.min(1, (k - 0.1) / 0.9) * Math.PI * 0.92) * 36.6;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / Math.max(1, hw);
          const rib = Math.abs(Math.sin(nx * Math.PI * 4.5)) < 0.14;
          const tile = (((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.04;
          let lum = 0.58 - nx * 0.36 + (k < 0.6 ? 0.12 : -0.14) + tile;
          if (rib && k > 0.16 && nx > -0.45) lum -= 0.22;
          if (nx < -0.34 && nx > -0.68 && k > 0.22 && k < 0.58) lum = 0.94;
          dot(x, y, at(TILE, cl(lum, 0.04, 0.99), x, y));
        }
      }
    }, OUT);

    // Golden finial shaft & crescent atop main dome
    part(() => {
      for (let y = 21; y <= 31; y++) { dot(81, y, GOLD[2]); dot(82, y, GOLD[3]); }
      ell(82, 22, 4.2, 4.0, (x, y, nx, ny) => {
        if (Math.hypot(nx - 0.25, ny + 0.18) < 0.68) return 0;
        return at(GOLD, cl(0.84 - nx * 0.25, 0.2, 0.99), x, y);
      });
    }, C("#4d3212"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glint = Math.sin(ph * 2) > 0.32;
    g.set(base);
    T = g;

    // Twinkling warm hanging archway lanterns
    const arches = [[82, 108, 0], [53, 114, 2.1], [111, 114, 4.2]];
    for (const [ax, ay, off] of arches) {
      const on = Math.sin(ph * 2 + off) > -0.1;
      ell(ax, ay, on ? 3.2 : 2.0, on ? 3.2 : 2.0, (x, y, nx, ny, d) => {
        return at(GOLD, cl((on ? 0.95 : 0.68) - d * 0.5, 0.1, 0.99), x, y);
      });
    }

    // Gleaming sparkle atop golden crescent finial
    if (glint) {
      sparkle(82, 19, 4, GOLD[3], GOLD[2]);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_dome_mosque_hi;
}
]);
