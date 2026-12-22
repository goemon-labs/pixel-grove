window.pixelBatch("3581-hi",[
function(){
const savannah_safari_lodge_hi = (() => {
  // サファリの高床ロッジ　12fps・48コマ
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
  function strut(x0, y0, x1, y1, r, ramp) {
    const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy) <= r) dot(cx + dx, cy + dy, ramp[dy < 0 || dx < 0 ? 2 : 0]);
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

  const THATCH = R("#543818", "#805525", "#b07c38", "#daaa52", "#f6d47e", "#fff0ba");
  const WOOD = R("#321f13", "#523420", "#7c5030", "#aa7346", "#ce9964");
  const CANV = R("#9a8b74", "#c4b498", "#e5dac4", "#f7f0e0");
  const GRASS = R("#385024", "#5c7a36");
  const GLOW = R("#d47e1c", "#ffbb3e", "#fff2a2");
  const DARK = C("#261d20");
  const OUT = C("#191418");

  function buildBase() {
    T = base;
    // Tall log stilts & cross diagonal bracing + savannah ground strip
    part(() => {
      strut(38, 123, 62, 102, 1.5, WOOD);
      strut(126, 123, 102, 102, 1.5, WOOD);
      for (const sx of [35, 64, 100, 129]) {
        for (let y = 100; y <= 131; y++) {
          for (let dx = -2; dx <= 2; dx++) dot(sx + dx, y, at(WOOD, cl(0.68 - (dx + 2) * 0.16, 0.08, 0.92), sx + dx, y));
        }
      }
      for (let x = 26; x <= 138; x++) {
        dot(x, 131, (x % 10 === 0) ? GRASS[1] : WOOD[1]);
        dot(x, 132, (x % 7 === 0) ? GRASS[0] : WOOD[0]);
      }
    }, OUT);

    // Open elevated timber terrace deck + wooden handrail
    part(() => {
      for (let y = 95; y <= 103; y++) {
        for (let x = 24; x <= 140; x++) {
          const seam = (y === 99);
          dot(x, y, at(WOOD, cl(seam ? 0.14 : y < 98 ? 0.84 : y > 101 ? 0.24 : 0.56, 0.06, 0.96), x, y));
        }
      }
      for (let x = 26; x <= 138; x += 13) {
        for (let y = 86; y <= 95; y++) { dot(x, y, WOOD[1]); dot(x + 1, y, WOOD[0]); }
      }
      for (let x = 26; x <= 138; x++) { dot(x, 86, WOOD[4]); dot(x, 87, WOOD[2]); }
    }, OUT);

    // Shaded lodge back wall & porch support log columns
    part(() => {
      for (let y = 66; y <= 94; y++) {
        for (let x = 42; x <= 122; x++) {
          if (y < 72 || x < 52 || x > 112) {
            const seam = (x % 7 === 0);
            dot(x, y, at(WOOD, cl(seam ? 0.16 : 0.52, 0.08, 0.84), x, y));
          } else {
            dot(x, y, DARK);
          }
        }
      }
      for (const sx of [33, 64, 100, 131]) {
        for (let y = 64; y <= 95; y++) {
          for (let dx = -2; dx <= 2; dx++) dot(sx + dx, y, at(WOOD, cl(0.76 - (dx + 2) * 0.18, 0.1, 0.96), sx + dx, y));
        }
      }
    }, OUT);

    // Broad wide pitched savannah thatch roof
    part(() => {
      for (let y = 31; y <= 69; y++) {
        const k = (y - 31) / 38;
        const hw = 16.5 + Math.pow(k, 0.85) * 46;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / hw;
          const straw = Math.sin(x * 0.8 + vn(x * 0.3, y * 0.2) * 2.2) * 0.12;
          let lum = 0.58 - nx * 0.38 - k * 0.16 + straw;
          if (y < 39 && nx < 0.3) lum += 0.22;
          if ((y === 45 || y === 56 || y === 66) && (x % 3 === 0)) lum -= 0.28;
          dot(x, y, at(THATCH, cl(lum, 0.04, 0.99), x, y));
        }
      }
      for (let x = 64; x <= 100; x++) {
        dot(x, 30, THATCH[5]); dot(x, 31, THATCH[4]); dot(x, 32, THATCH[2]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 3.0;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    g.set(base);
    T = g;

    // Gently billowing cream canvas shade drapery hanging on terrace sides
    for (const side of [0, 1]) {
      const bx = side === 0 ? 37 : 114;
      const dir = side === 0 ? 1 : -1;
      part(() => {
        for (let j = 0; j < 22; j++) {
          const k = j / 21;
          const dx = Math.round(sway * k * k * dir);
          for (let w = 0; w < 11; w++) {
            const fold = Math.sin(w * 0.75 + ph) * 0.16;
            dot(bx + w + dx, 67 + j, at(CANV, cl(0.76 - (w / 11) * 0.34 + fold, 0.12, 0.99), bx + w + dx, 67 + j));
          }
        }
      }, C("#5e4f3e"));
    }

    // Warm flickering hanging center porch lantern
    for (let y = 66; y <= 70; y++) dot(82, y, WOOD[0]);
    ell(82, 74, 5.2 + glow * 1.8, 5.2 + glow * 1.6, (x, y, nx, ny, d) => at(GLOW, cl(0.95 - d * 0.65, 0.15, 0.99), x, y));
    part(() => {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
        dot(82 + dx, 74 + dy, Math.hypot(dx, dy) < 1.8 ? GLOW[2] : GLOW[1]);
      }
    }, C("#5e3610"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return savannah_safari_lodge_hi;
},
function(){
const angkor_lotus_tower_hi = (() => {
  // 密林の石造蓮華塔　12fps・48コマ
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
  function bez(x0, y0, mx, my, x1, y1, r0, r1, steps, fn) {
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, u = 1 - t;
      const cx = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const cy = u * u * y0 + 2 * u * t * my + t * t * y1;
      const tx = 2 * u * (mx - x0) + 2 * t * (x1 - mx), ty = 2 * u * (my - y0) + 2 * t * (y1 - my);
      const tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
      const r = r0 + (r1 - r0) * t;
      const xa = Math.max(2, Math.floor(cx - r - 1)), xb = Math.min(S - 3, Math.ceil(cx + r + 1));
      const ya = Math.max(2, Math.floor(cy - r - 1)), yb = Math.min(S - 3, Math.ceil(cy + r + 1));
      touch(xa, ya, xb, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r) continue;
        const side = cl((dx * nx + dy * ny) / Math.max(0.5, r), -1, 1);
        const c = fn(x, y, t, side);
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

  const STN = R("#38312b", "#544b40", "#776c5c", "#9c8f7a", "#bfb298", "#e2d4b4");
  const ROOT = R("#28211a", "#3f3528", "#5b4d3a", "#7c684d", "#a08966");
  const LEAF = R("#112e1c", "#1c502c", "#307e3c", "#5eb24e", "#9ce06c");
  const DARK = C("#1c1718");
  const OUT = C("#18161a");

  function rootShade(x, y, t, side) {
    const grain = (vn(x * 0.4, y * 0.3) - 0.5) * 0.2;
    return at(ROOT, cl(0.56 - side * 0.42 + grain, 0.04, 0.96), x, y);
  }

  function buildBase() {
    T = base;
    // Wide stepped square sandstone base plinth
    part(() => {
      for (let y = 113; y <= 134; y++) {
        const pad = y < 122 ? 7 : 0;
        for (let x = 31 + pad; x <= 133 - pad; x++) {
          const grit = (vn(x * 0.4, y * 0.4) - 0.5) * 0.16;
          let lum = (y < 116 || (y >= 122 && y < 124)) ? 0.78 : y > 130 ? 0.22 : 0.50;
          dot(x, y, at(STN, cl(lum + grit, 0.04, 0.92), x, y));
        }
      }
    }, OUT);

    // Stacked Khmer lotus-bud prang tower tiers with carved ribs
    const tiers = [
      [90, 113, 38], [75, 90, 32], [60, 75, 27],
      [46, 60, 21], [35, 46, 15], [24, 35, 8.5],
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [y0, y1, hw] = tiers[i];
      part(() => {
        for (let y = y0; y <= y1; y++) {
          const bulge = Math.sin(((y - y0) / (y1 - y0)) * Math.PI) * 2.8;
          const w = hw + bulge;
          for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
            const nx = (x - 82) / Math.max(1, w);
            const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.18;
            const rib = Math.abs((x - 82) % 9) === 0 && y > y0 + 1 && y < y1 - 1;
            let lum = 0.54 - nx * 0.34 + grit;
            if (y < y0 + 2) lum = 0.80 - nx * 0.18;
            else if (y > y1 - 2 || rib) lum = 0.18;
            const lv = cl(lum, 0.04, 0.92);
            dot(x, y, at(STN, lv, x, y));
            if (!rib) {
              const idx = y * S + x;
              stoneMask[idx] = 1;
              stoneVal[idx] = Math.round(lv * 255);
            }
          }
        }
      }, OUT);
    }
    // Lotus bud apex finial
    part(() => {
      ell(82, 22, 3.8, 5.2, (x, y, nx, ny) => at(STN, cl(0.84 - nx * 0.3 - ny * 0.25, 0.2, 0.99), x, y));
    }, OUT);

    // Tall recessed temple sanctuary doorway
    for (let y = 94; y <= 122; y++) {
      for (let x = 73; x <= 91; x++) dot(x, y, DARK);
    }

    // Giant thick jungle tree roots cascading across left & right shoulders
    part(() => {
      bez(51, 59, 37, 91, 29, 132, 6.2, 3.8, 46, rootShade);
      bez(58, 79, 55, 106, 44, 132, 5.0, 3.0, 36, rootShade);
      bez(113, 61, 122, 97, 133, 132, 5.6, 3.4, 46, rootShade);
      bez(106, 86, 109, 108, 115, 132, 4.6, 2.8, 36, rootShade);
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.0;
    const dappleY = 38 + (t / N) * 78;
    g.set(base);
    T = g;

    // Soft dappled sunlight spots slowly gliding across carved tower tiers
    for (let y = 30; y <= 112; y++) {
      const dy = Math.abs(y - dappleY);
      if (dy > 6.5) continue;
      for (let x = 58; x <= 106; x++) {
        const i = y * S + x;
        if (!stoneMask[i]) continue;
        const d1 = Math.hypot((x - 72) / 6.2, dy / 5.5);
        const d2 = Math.hypot((x - 91) / 5.2, dy / 5.0);
        const best = Math.min(d1, d2);
        if (best < 1.0) g[i] = at(STN, cl(stoneVal[i] / 255 + (1 - best) * 0.42, 0.45, 0.99), x, y);
      }
    }

    // Lush swaying jungle leaf tufts clinging atop draping roots
    const tufts = [[44, 55, 13.5, 9.2, 1], [118, 57, 12.5, 8.6, -1], [35, 89, 10.2, 7.0, 1], [127, 93, 9.5, 6.4, -1]];
    part(() => {
      for (const [fx, fy, rx, ry, dir] of tufts) {
        ell(fx + sway * dir, fy, rx, ry, (x, y, nx, ny, d) => {
          const lobe = Math.sin(Math.atan2(ny, nx) * 7) * 0.12;
          if (d + lobe > 0.96) return 0;
          const n = (vn(x * 0.42, y * 0.42) - 0.5) * 0.28;
          return at(LEAF, cl(0.64 - ny * 0.44 - nx * 0.18 + n, 0.05, 0.98), x, y);
        });
      }
    }, C("#102619"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angkor_lotus_tower_hi;
},
function(){
const camp_cook_pavilion_hi = (() => {
  // キャンプ場の炊事棟　12fps・48コマ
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

  const ROOF = R("#113424", "#1b5438", "#2d804c", "#50b060", "#8ad686");
  const WOOD = R("#382316", "#5e3c24", "#8a5c36", "#b6804e");
  const STN = R("#484645", "#6a6864", "#92908c", "#bab8b0");
  const STEEL = R("#5a6c7e", "#8ea2b8", "#c8d8e8", "#eef5fc");
  const FIRE = R("#942812", "#e85c24", "#ffc23e");
  const SMK = R("#bac8da", "#dde7f2", "#f6fafe", "#ffffff");
  const OUT = C("#16161e");

  function buildFront() {
    T = front;
    // Stone floor slab
    part(() => {
      for (let y = 122; y <= 134; y++) {
        for (let x = 24; x <= 140; x++) {
          dot(x, y, at(STN, cl(y < 125 ? 0.88 : y > 130 ? 0.24 : 0.56 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.14, 0.04, 0.96), x, y));
        }
      }
    }, OUT);

    // Rear timber support posts
    part(() => {
      for (const sx of [42, 118]) {
        for (let y = 71; y <= 122; y++) {
          for (let dx = -2; dx <= 2; dx++) dot(sx + dx, y, at(WOOD, cl(0.54 - (dx + 2) * 0.14, 0.06, 0.78), sx + dx, y));
        }
      }
    }, OUT);

    // Row of stone campfire cook-stoves (kamado) on left
    part(() => {
      for (let y = 98; y <= 122; y++) {
        for (let x = 40; x <= 84; x++) {
          const row = Math.floor((y - 98) / 8);
          const off = (row & 1) * 6;
          const mortar = ((y - 98) % 8 === 7) || ((x + off) % 12 === 11);
          dot(x, y, at(STN, cl(mortar ? 0.14 : (y < 101 ? 0.86 : 0.54 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.18), 0.04, 0.94), x, y));
        }
      }
      for (const fx of [51, 73]) {
        for (let y = 106; y <= 122; y++) {
          for (let x = fx - 5; x <= fx + 5; x++) {
            if (y < 110 && Math.hypot((x - fx) / 5.2, (y - 110) / 4.2) > 1.0) continue;
            dot(x, y, OUT);
          }
        }
        // Iron stove grill grates across pot hole
        for (let x = fx - 7; x <= fx + 7; x++) { dot(x, 97, OUT); dot(x, 98, STEEL[0]); }
      }
    }, OUT);

    // Stainless steel camp water sink & dual faucets on right
    part(() => {
      for (let y = 102; y <= 122; y++) {
        for (let x = 93; x <= 122; x++) {
          dot(x, y, at(STEEL, cl(y < 106 ? 0.86 : y < 108 ? 0.22 : (x < 107 ? 0.62 : 0.38), 0.06, 0.96), x, y));
        }
      }
      for (const fx of [100, 113]) {
        for (let y = 95; y <= 101; y++) { dot(fx, y, STEEL[3]); dot(fx + 1, y, STEEL[1]); }
        dot(fx + 2, 95, STEEL[3]); dot(fx + 3, 96, STEEL[2]);
      }
    }, OUT);

    // Front thick log columns
    part(() => {
      for (const sx of [33, 131]) {
        for (let y = 71; y <= 123; y++) {
          for (let dx = -3; dx <= 3; dx++) dot(sx + dx, y, at(WOOD, cl(0.76 - (dx + 3) * 0.14, 0.08, 0.96), sx + dx, y));
        }
      }
    }, OUT);

    // Wide deep-green corrugated triangular metal pavilion roof
    part(() => {
      for (let y = 35; y <= 73; y++) {
        const k = (y - 35) / 38;
        const hw = 12 + k * 52;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const nx = (x - 82) / hw;
          const corr = ((x % 7) < 2) && y > 40 && y < 71;
          let lum = 0.56 - nx * 0.36;
          if (y < 41) lum = 0.84 - nx * 0.18;
          if (corr) lum -= 0.22;
          if (y > 69) lum -= 0.20;
          dot(x, y, at(ROOF, cl(lum, 0.04, 0.98), x, y));
        }
      }
      for (let x = 68; x <= 96; x++) { dot(x, 34, ROOF[4]); dot(x, 35, ROOF[3]); dot(x, 36, ROOF[1]); }
    }, OUT);
  }

  buildFront();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const lSwing = Math.round(Math.sin(ph) * 2.4);
    const u = t / N;
    g.fill(0);
    T = g;

    // Subtle rising thin white smoke wisps drifting out from left stone kamado
    part(() => {
      for (let i = 0; i < 5; i++) {
        const p = (u + i / 5) % 1;
        const sx = 53 + Math.sin(p * TAU + i) * 4.5 + p * 6;
        const sy = 93 - p * 71;
        if (sy > 14) {
          ell(sx, sy, 4.2 + p * 3.0, 3.2 + p * 2.0, (x, y, nx, ny, d) => {
            return at(SMK, cl(0.84 - ny * 0.32 - d * 0.14, 0.22, 0.99), x, y);
          });
        }
      }
    }, C("#9cb2c8"));

    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Glowing embers flickering inside left stone kamado firebox
    ell(51, 118, 4.4, 3.6, (x, y, nx, ny, d) => at(FIRE, cl(0.88 + Math.sin(ph * 3) * 0.12 - d * 0.55, 0.1, 0.99), x, y));

    // Gently swaying warm camp lantern hanging under center eave
    dot(82, 73, WOOD[0]); dot(82 + lSwing, 75, OUT);
    ell(82 + lSwing, 78, 4.0, 4.2, (x, y, nx, ny, d) => at(FIRE, cl(0.95 - d * 0.45, 0.4, 0.99), x, y));
    part(() => {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) dot(82 + lSwing + dx, 78 + dy, FIRE[dy < 0 ? 2 : 1]);
    }, C("#4d2a10"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return camp_cook_pavilion_hi;
},
function(){
const ropeway_summit_station_hi = (() => {
  // 山頂ロープウェイ駅舎　12fps・48コマ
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

  const STN = R("#424140", "#64625e", "#8c8a85", "#b3b0a8", "#d2cec4");
  const STEEL = R("#262f3e", "#3a4558", "#58667d", "#8090a8", "#b2bfd2", "#e2e8f2");
  const GLASS = R("#225686", "#3d88c2", "#7bc4ec", "#e2f7ff", "#ffffff");
  const RED = R("#64161a", "#9e1f22", "#d8322e", "#f66856");
  const BAYD = C("#1e1f28");
  const OUT = C("#161622");

  function buildBase() {
    T = base;
    // Lower stacked-stone mountain station foundation
    part(() => {
      for (let y = 90; y <= 132; y++) {
        const row = Math.floor((y - 90) / 8);
        const off = (row & 1) * 7;
        for (let x = 28; x <= 132; x++) {
          const mortar = ((y - 90) % 8 === 7) || ((x + off) % 14 === 13);
          const tint = (hash(Math.floor((x + off) / 14), row) - 0.5) * 0.2;
          dot(x, y, at(STN, cl(mortar ? 0.14 : (y < 93 ? 0.86 : 0.54 + tint) - (y > 127 ? 0.2 : 0), 0.04, 0.94), x, y));
        }
      }
      // Arched dark gondola cable-bay exit doorway on right
      for (let y = 100; y <= 132; y++) {
        for (let x = 92; x <= 126; x++) {
          if (y < 107 && Math.hypot((x - 109) / 17.5, (y - 107) / 7.5) > 1.0) continue;
          dot(x, y, BAYD);
        }
      }
      // Double steel entry doors on left lower wall
      for (let y = 104; y <= 132; y++) {
        for (let x = 40; x <= 61; x++) {
          const seam = (x === 50 || x === 51);
          dot(x, y, seam ? OUT : at(STEEL, cl(y < 107 ? 0.78 : x < 50 ? 0.52 : 0.36, 0.08, 0.90), x, y));
        }
      }
    }, OUT);

    // Steel gantry bracket holding rotating red bullwheel pulley on right side
    part(() => {
      for (let y = 66; y <= 84; y++) {
        for (let x = 115; x <= 131; x++) {
          if (y < 71 || y > 79) dot(x, y, STEEL[y < 71 ? 2 : 1]);
        }
      }
    }, OUT);

    // Slanted overhanging steel alpine summit roof + beacon antenna spire
    part(() => {
      for (let y = 44; y <= 58; y++) {
        for (let x = 22; x <= 124; x++) {
          dot(x, y, at(STEEL, cl(y < 48 ? 0.80 : y > 54 ? 0.22 : 0.50, 0.08, 0.94), x, y));
        }
      }
      for (let y = 26; y <= 44; y++) { dot(52, y, STEEL[4]); dot(53, y, STEEL[2]); }
      ell(52.5, 25, 2.4, 2.4, () => RED[2]);
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenX = 34 + (t / N) * 88;
    g.set(base);
    T = g;

    // Upper panoramic glass summit observation deck with sliding sheen
    part(() => {
      for (let y = 57; y <= 90; y++) {
        for (let x = 26; x <= 116; x++) {
          const mul = (x <= 28 || x >= 114 || y <= 59 || y >= 88 || Math.abs(x - 45) <= 1 || Math.abs(x - 63) <= 1 || Math.abs(x - 81) <= 1 || Math.abs(x - 99) <= 1);
          if (mul) dot(x, y, STEEL[y > 87 ? 1 : 2]);
          else {
            const diag = (x + (y - 57) * 0.7) - sheenX;
            const ad = Math.abs(diag);
            dot(x, y, ad < 5.0 ? GLASS[4] : ad < 10.5 ? GLASS[3] : GLASS[y < 70 ? 2 : 0]);
          }
        }
      }
    }, OUT);

    // Big rotating red ropeway bullwheel pulley mounted on right side
    const cx = 123, cy = 75, R0 = 18.2;
    part(() => {
      // Rotating spokes
      for (let s = 0; s < 6; s++) {
        const ang = ph + s * (Math.PI / 3);
        for (let r = 3; r <= R0 - 4; r += 0.8) {
          const sx = cx + Math.cos(ang) * r, sy = cy + Math.sin(ang) * r;
          dot(sx, sy, RED[2]); dot(sx + 1, sy, RED[1]); dot(sx, sy + 1, RED[0]);
        }
      }
      // Heavy outer pulley wheel rim
      ell(cx, cy, R0, R0, (x, y, nx, ny, d) => {
        if (d < 0.72) return 0;
        return at(RED, cl(0.68 - ny * 0.36 - nx * 0.24, 0.06, 0.98), x, y);
      });
      // Center steel hub cap
      ell(cx, cy, 4.8, 4.8, (x, y, nx, ny, d) => {
        if (d < 0.32) return OUT;
        return at(STEEL, cl(0.84 - ny * 0.32 - nx * 0.24, 0.12, 0.99), x, y);
      });
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ropeway_summit_station_hi;
},
function(){
const colorful_hillside_casa_hi = (() => {
  // 彩り階段の丘の家　12fps・48コマ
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

  const YEL = R("#a87612", "#d8a224", "#f8cf3b", "#ffec8c");
  const CYAN = R("#1a5e9c", "#2c8cd2", "#58bcf0", "#b2e6fc");
  const VERM = R("#7c1e1c", "#be3428", "#ea583e", "#fc9c80");
  const WHITE = R("#b0bacd", "#d8e0ed", "#f4f7fc", "#ffffff");
  const DARK = C("#222638");
  const FLAG = R("#a81e2c", "#ee3d4c", "#ff848e");
  const OUT = C("#19141d");

  function casa(x0, y0, x1, y1, ramp, doorX) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const grit = (vn(x * 0.36, y * 0.36) - 0.5) * 0.14;
          let lum = 0.66 - ((x - x0) / (x1 - x0)) * 0.24 + grit;
          if (y < y0 + 3 || x < x0 + 4) lum = 0.88;
          else if (x > x1 - 5 || y > y1 - 3) lum = 0.22;
          dot(x, y, at(ramp, cl(lum, 0.04, 0.98), x, y));
        }
      }
      // White flat roof coping lip
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        dot(x, y0 - 3, WHITE[3]); dot(x, y0 - 2, WHITE[2]); dot(x, y0 - 1, WHITE[0]);
      }
      // Recessed door
      for (let y = y1 - 15; y <= y1; y++) {
        for (let x = doorX; x <= doorX + 9; x++) dot(x, y, DARK);
      }
      // Framed small upper casement opening
      const wx = x0 + 6, wy = y0 + 11;
      if (wx + 11 < x1 && wy + 11 < y1 - 12) {
        for (let y = wy; y <= wy + 10; y++) {
          for (let x = wx; x <= wx + 10; x++) {
            const rim = (x <= wx + 1 || x >= wx + 9 || y <= wy + 1 || y >= wy + 9);
            dot(x, y, rim ? WHITE[3] : DARK);
          }
        }
      }
    }, OUT);
  }

  function buildBase() {
    T = base;
    casa(24, 75, 65, 130, YEL, 32);
    casa(56, 48, 102, 121, CYAN, 79);
    casa(93, 66, 139, 130, VERM, 112);

    // Crisp white exterior diagonal staircase weaving up across the houses
    part(() => {
      for (let s = 0; s < 10; s++) {
        const sx = 41 + s * 6.8, sy = 127 - s * 4.6;
        for (let x = Math.round(sx); x <= Math.round(sx + 16); x++) {
          dot(x, sy, WHITE[3]); dot(x, sy + 1, WHITE[2]); dot(x, sy + 2, WHITE[0]);
        }
        if (s < 9) {
          dot(sx, sy - 1, WHITE[1]); dot(sx, sy - 2, WHITE[2]); dot(sx, sy - 3, WHITE[3]);
        }
      }
    }, OUT);

    // White grounding plinth step
    part(() => {
      for (let x = 22; x <= 142; x++) {
        dot(x, 131, WHITE[2]); dot(x, 132, WHITE[1]); dot(x, 133, WHITE[0]);
      }
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sunX = 28 + (t / N) * 112;
    g.set(base);
    T = g;

    // Subtle sunlit highlight glint moving across stepped roof terraces
    for (const [rx0, rx1, ry] of [[22, 67, 72], [54, 104, 45], [91, 141, 63]]) {
      for (let x = rx0; x <= rx1; x++) {
        if (Math.abs(x - sunX) < 11) { dot(x, ry, YEL[3]); dot(x, ry + 1, WHITE[3]); }
      }
    }

    // Fluttering colorful laundry pennant flags strung from upper blue casa
    const linePts = [[52, 70], [64, 75], [76, 75], [88, 73], [100, 68]];
    for (let i = 0; i < linePts.length - 1; i++) {
      const [x0, y0] = linePts[i], [x1, y1] = linePts[i + 1];
      for (let k = 0; k <= 12; k++) {
        dot(x0 + ((x1 - x0) * k) / 12, y0 + ((y1 - y0) * k) / 12, WHITE[3]);
      }
      const flap = Math.round(Math.sin(ph * 2 - i * 1.2) * 2.0);
      const fx = Math.round((x0 + x1) * 0.5), fy = Math.round((y0 + y1) * 0.5) + 1;
      const col = i === 1 ? YEL[2] : i === 2 ? CYAN[2] : FLAG[1];
      part(() => {
        for (let dx = -2; dx <= 2; dx++) dot(fx + dx, fy, col);
        for (let dx = -1; dx <= 1; dx++) dot(fx + dx + flap, fy + 2, col);
        dot(fx + flap, fy + 4, FLAG[0]); dot(fx + flap, fy + 1, col); dot(fx + flap, fy + 3, col);
      }, OUT);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colorful_hillside_casa_hi;
},
function(){
const overland_4x4_hi = (() => {
  // ルーフテント四駆車　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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

  const SAND = R("#5e4830", "#8a6d48", "#bd9866", "#e1be88", "#f6deb0");
  const TENT = R("#143822", "#225e36", "#398849", "#6ab85e", "#9edd7c");
  const TIRE = R("#161820", "#292d3a", "#484f62");
  const METAL = R("#5e6a7e", "#96a4ba", "#ccd6e6");
  const GLASS = R("#22496e", "#3d7cb0", "#86cef0", "#dcf6ff");
  const HEAD = R("#f4b63c", "#fff098");
  const TAIL = R("#941e22", "#ea3e3a");
  const OUT = C("#18141c");

  function drawWheel(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 17.5, 17.5, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 2;
        if (d > 0.56) {
          const lug = Math.sin(ang * 10) > 0.28;
          return TIRE[lug ? 2 : ny > 0.45 ? 0 : 1];
        } else if (d > 0.24) {
          const sp = Math.sin(ang * 5) > 0.12;
          return sp ? METAL[2] : METAL[0];
        }
        return d < 0.12 ? METAL[1] : TIRE[0];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.round(Math.sin(ph * 4) * 2.0);
    const flap = Math.round(Math.sin(ph * 2) * 2.0);
    g.fill(0);
    T = g;

    // Spare offroad tire mounted at rear left tailgate
    part(() => {
      ell(25, 92 + bounce, 6.8, 14.2, (x, y, nx, ny) => {
        const lug = (y % 5 < 2);
        return TIRE[nx < -0.3 && lug ? 2 : nx > 0.3 ? 0 : 1];
      });
    }, OUT);

    // Pop-up green folding rooftop overland tent on steel rack
    part(() => {
      for (let x = 38; x <= 99; x++) {
        dot(x, 64 + bounce, METAL[2]); dot(x, 65 + bounce, METAL[0]);
      }
      for (let y = 34; y <= 63; y++) {
        const k = (y - 34) / 29;
        const xL = Math.round(39 + (1 - k) * 1.2);
        const xR = Math.round(99 - (1 - k) * 44);
        for (let x = xL; x <= xR; x++) {
          const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.16;
          let lum = 0.58 - k * 0.20 + n;
          if (y < 41 || x < xL + 9) lum = 0.80;
          else if (y > 59 || x > xR - 6) lum = 0.22;
          // Rustling tent side canvas doorway flap
          if (y > 45 && y < 62 && x > 49 && x < 68) {
            lum = Math.abs(x - (58 + flap)) < 2 ? 0.18 : 0.72;
          }
          dot(x, y + bounce, at(TENT, cl(lum, 0.04, 0.98), x, y));
        }
      }
    }, OUT);

    // Rear steel roof ladder
    part(() => {
      for (let y = 64; y <= 102; y++) {
        dot(36, y + bounce, METAL[2]); dot(37, y + bounce, METAL[1]);
        if (y % 8 === 0) { dot(38, y + bounce, METAL[2]); dot(39, y + bounce, METAL[0]); }
      }
    }, OUT);

    // Boxy right-facing sand-beige 4x4 cabin & long engine hood
    part(() => {
      for (let y = 66; y <= 108; y++) {
        for (let x = 31; x <= 136; x++) {
          if (y < 86 && x > 109) continue;
          if (y === 86 && x > 134) continue;
          const grit = (vn(x * 0.35, y * 0.35) - 0.5) * 0.08;
          let lum = 0.58 + grit;
          if (y < 69 || (y >= 86 && y < 89 && x > 108)) lum = 0.90;
          else if (y < 73 || x < 42) lum = 0.74;
          else if (y > 101 || x > 128) lum = 0.22;
          // Door vertical seam & handle
          if (x === 73 && y > 85 && y < 103) lum = 0.18;
          dot(x, y + bounce, at(SAND, cl(lum, 0.04, 0.98), x, y));
        }
      }
      dot(76, 92 + bounce, METAL[0]); dot(77, 92 + bounce, METAL[0]); dot(78, 92 + bounce, METAL[0]);
      // Slanted windshield & boxy side glass panes
      for (let y = 71; y <= 84; y++) {
        for (let x = 41; x <= 64; x++) dot(x, y + bounce, GLASS[((x + y) % 11 < 3) ? 2 : 0]);
        for (let x = 70; x <= 99; x++) dot(x, y + bounce, GLASS[((x + y) % 13 < 3) ? 2 : 0]);
        for (let x = 101; x <= 105; x++) dot(x, y + bounce, x < 104 ? GLASS[3] : GLASS[1]);
      }
      // Heavy front bullbar bumper & rear bumper
      for (let y = 100; y <= 111; y++) {
        for (let x = 129; x <= 141; x++) dot(x, y + bounce, y < 103 ? TIRE[2] : TIRE[0]);
        for (let x = 27; x <= 36; x++) dot(x, y + bounce, y < 103 ? TIRE[2] : TIRE[0]);
      }
      // Glowing headlights & red taillight
      for (let y = 90; y <= 96; y++) for (let x = 132; x <= 137; x++) dot(x, y + bounce, HEAD[x > 134 ? 1 : 0]);
      for (let y = 92; y <= 97; y++) for (let x = 30; x <= 33; x++) dot(x, y + bounce, TAIL[y < 95 ? 1 : 0]);
      // Dark circular wheel arch wells
      for (const wx of [54, 114]) {
        ell(wx, 109 + bounce, 20.2, 20.2, (x, y, nx, ny) => ny > 0.05 ? 0 : OUT);
      }
    }, OUT);

    // Spinning chunky offroad block tires
    drawWheel(54, 112, ph);
    drawWheel(114, 112, ph);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return overland_4x4_hi;
},
function(){
const safari_jeep_hi = (() => {
  // サファリ探検ジープ　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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

  const KHAKI = R("#524829", "#7c6e42", "#aea064", "#d6c886", "#f0e6b0");
  const SEAT = R("#462a18", "#784c2c", "#a86e42");
  const TIRE = R("#161820", "#292d3a", "#484f62");
  const ZEB_W = C("#eff1f7"), ZEB_B = C("#1f1e26");
  const GLASS = R("#5caae0", "#b8e8ff");
  const HEAD = R("#e8a82e", "#ffe06a", "#fffac4");
  const TAIL = C("#df3b36");
  const STEEL = R("#647086", "#aab6cc");
  const OUT = C("#18141c");

  function drawWheel(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 17, 17, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 2;
        if (d > 0.56) return TIRE[Math.sin(ang * 10) > 0.25 ? 2 : ny > 0.45 ? 0 : 1];
        if (d > 0.24) return Math.sin(ang * 5) > 0.1 ? ZEB_W : TIRE[2];
        return TIRE[0];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.round(Math.sin(ph * 4) * 1.9);
    const flex = Math.sin(ph * 2) * 5.2;
    g.fill(0);
    T = g;

    // Tall rear flexing radio whip antenna with red tip
    for (let j = 0; j < 46; j++) {
      const k = j / 45;
      dot(37 - k * k * (5.6 - flex), 86 + bounce - j, STEEL[1]);
      dot(38 - k * k * (5.6 - flex), 86 + bounce - j, STEEL[0]);
    }
    ell(37 - (5.6 - flex), 39 + bounce, 2.5, 2.5, () => TAIL);

    // Open-top steel roll cage bars
    part(() => {
      for (let y = 58; y <= 85; y++) {
        for (let dx = 0; dx < 4; dx++) {
          dot(41 + dx, y + bounce, dx < 2 ? TIRE[2] : TIRE[0]);
          dot(72 + dx, y + bounce, dx < 2 ? TIRE[2] : TIRE[0]);
        }
      }
      for (let x = 41; x <= 99; x++) {
        dot(x, 57 + bounce, TIRE[2]); dot(x, 58 + bounce, TIRE[1]); dot(x, 59 + bounce, TIRE[0]);
      }
      // Slanted upright front windshield frame
      for (let j = 0; j <= 26; j++) {
        const wx = 98 + j * 0.28, wy = 59 + j + bounce;
        dot(wx, wy, GLASS[1]); dot(wx + 1, wy, GLASS[0]); dot(wx + 2, wy, TIRE[2]);
      }
    }, OUT);

    // Tan leather safari seats inside open cabin
    part(() => {
      for (const sx of [48, 78]) {
        for (let y = 73; y <= 86; y++) for (let x = sx; x <= sx + 14; x++) {
          dot(x, y + bounce, SEAT[x < sx + 5 ? 2 : y > 82 ? 0 : 1]);
        }
      }
    }, OUT);

    // Khaki jeep body with bold zebra-stripe decal waist band
    part(() => {
      for (let y = 85; y <= 111; y++) {
        for (let x = 30; x <= 134; x++) {
          if (y < 88 && x > 127) continue;
          const grit = (vn(x * 0.35, y * 0.35) - 0.5) * 0.08;
          if (y >= 92 && y <= 99 && x >= 36 && x <= 122) {
            const z = Math.floor((x + y * 0.55) / 6.5) % 2;
            dot(x, y + bounce, z === 0 ? ZEB_W : ZEB_B);
          } else {
            let lum = 0.56 + grit;
            if (y < 89) lum = 0.88;
            else if (y > 104) lum = 0.22;
            else if (x < 44) lum = 0.72;
            dot(x, y + bounce, at(KHAKI, cl(lum, 0.04, 0.98), x, y));
          }
        }
      }
      // Front steel bumper & rear red taillight
      for (let y = 104; y <= 114; y++) for (let x = 128; x <= 141; x++) dot(x, y + bounce, y < 107 ? TIRE[2] : TIRE[0]);
      for (let y = 94; y <= 99; y++) for (let x = 30; x <= 33; x++) dot(x, y + bounce, TAIL);
      // Large round safari expedition headlight pod
      ell(133, 92 + bounce, 6.2, 6.8, (x, y, nx, ny) => nx > 0.2 ? HEAD[2] : nx > -0.2 ? HEAD[1] : HEAD[0]);
      // Wheel arch wells
      for (const wx of [52, 112]) ell(wx, 111 + bounce, 19.5, 19.5, (x, y, nx, ny) => ny > 0.05 ? 0 : OUT);
    }, OUT);

    drawWheel(52, 114, ph);
    drawWheel(112, 114, ph);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return safari_jeep_hi;
},
function(){
const travel_trailer_hi = (() => {
  // 銀の牽引トレーラー　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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

  const ALUM = R("#5e687c", "#8a95ab", "#b8c3d4", "#dde5ef", "#f4f7fb", "#ffffff");
  const RED = R("#7a1b1f", "#c82d2d", "#f0584e");
  const GLASS = R("#1e4670", "#3a7cb4", "#8cd4f8", "#e2f8ff");
  const TIRE = R("#181a24", "#323748", "#586076");
  const AMB = C("#f5c23e"), TAIL = C("#df3836");
  const OUT = C("#181824");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph * 2) * 2.4);
    const sheenX = 24 + (t / N) * 124;
    g.fill(0);
    T = g;

    // Steel tow hitch tongue extending to the right
    part(() => {
      for (let x = 126; x <= 143; x++) {
        dot(x, 105 + bob, TIRE[2]); dot(x, 106 + bob, TIRE[1]); dot(x, 107 + bob, TIRE[0]);
      }
      dot(142, 101 + bob, ALUM[4]); dot(142, 102 + bob, ALUM[2]); dot(142, 103 + bob, TIRE[2]);
    }, OUT);

    // Streamlined riveted silver aluminum camper fuselage
    part(() => {
      for (let y = 52; y <= 112; y++) {
        for (let x = 22; x <= 132; x++) {
          const nx = (x - 77) / 55, ny = (y - 84) / 33;
          const r4 = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
          if (r4 > 1.0 && y < 98) continue;
          if (y > 109 && (x < 29 || x > 125)) continue;
          if (y > 105 && (x < 25 || x > 129)) continue;
          let lum = 0.60 - ny * 0.34 - (nx > 0.65 ? (nx - 0.65) * 0.7 : 0);
          if (y === 84 || y === 85) lum = 0.24; // belt seam
          // Subtle aluminum panel rivets along belt seam
          if (y === 83 && x % 9 === 0) lum = 0.16;
          // Diagonal sweeping white metallic sheen
          const diag = (x + (y - 52) * 0.65) - sheenX;
          const ad = Math.abs(diag);
          if (ad < 6.0) lum = 1.0;
          else if (ad < 12.0) lum = Math.max(lum, 0.84);
          dot(x, y + bob, at(ALUM, cl(lum, 0.08, 0.99), x, y));
        }
      }
      // Rooftop vent hatch
      for (let x = 63; x <= 85; x++) {
        dot(x, 48 + bob, ALUM[4]); dot(x, 49 + bob, ALUM[3]); dot(x, 50 + bob, ALUM[1]);
      }
      // Red-and-white striped awning rolled over side door
      for (let y = 66; y <= 76; y++) {
        for (let x = 40; x <= 92; x++) {
          const st = Math.floor((x - 40) / 7) % 2;
          dot(x, y + bob, st === 0 ? RED[y > 72 ? 0 : y < 69 ? 2 : 1] : ALUM[y > 72 ? 2 : 5]);
        }
      }
      // Rounded entry door & handle
      for (let y = 78; y <= 110; y++) {
        for (let x = 48; x <= 66; x++) {
          if (y < 81 && (x < 50 || x > 64)) continue;
          const edge = (x === 48 || x === 66 || y === 78);
          dot(x, y + bob, edge ? ALUM[1] : ALUM[x < 57 ? 4 : 3]);
        }
      }
      dot(62, 95 + bob, TIRE[2]);
      // Three round porthole openings with bevel frames
      for (const [wx, wy, rr] of [[57, 86, 5.2], [91, 86, 8.2], [114, 86, 5.8]]) {
        ell(wx, wy + bob, rr + 2, rr + 2, (x, y, nx, ny, d) => {
          if (d > 0.78) return at(ALUM, cl(0.32 - ny * 0.25, 0.08, 0.65), x, y);
          return GLASS[nx + ny < -0.35 ? 2 : nx + ny < -0.1 ? 3 : 0];
        });
      }
      dot(125, 100 + bob, AMB); dot(126, 100 + bob, AMB);
      dot(25, 100 + bob, TAIL); dot(26, 100 + bob, TAIL);
    }, OUT);

    // Spinning trailer wheel centered cleanly
    part(() => {
      ell(77, 114, 14.2, 14.2, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 2;
        if (d > 0.56) return TIRE[Math.sin(ang * 8) > 0.3 ? 2 : ny > 0.4 ? 0 : 1];
        if (d > 0.26) return at(ALUM, cl(0.84 - ny * 0.3, 0.3, 0.99), x, y);
        return ALUM[5];
      });
    }, OUT);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return travel_trailer_hi;
},
function(){
const amphibious_tour_bus_hi = (() => {
  // 水陸両用探検バス　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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

  const BLUE = R("#0f3c7c", "#1d60b8", "#348be0", "#76c4f8");
  const YEL = R("#9a6d10", "#d89e1e", "#f9cf36", "#fff08e");
  const GLASS = R("#225180", "#4892ca", "#9ee0fa", "#e6f8ff");
  const TIRE = R("#181a22", "#2e3342", "#525a70");
  const METAL = R("#7a869c", "#bac6d9", "#eef3fa");
  const HEAD = C("#fff4a8"), TAIL = C("#df3836");
  const OUT = C("#161622");

  function drawWheel(cx, cy, ph) {
    part(() => {
      ell(cx, cy, 14.8, 14.8, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx) - ph * 2;
        if (d > 0.56) return TIRE[Math.sin(ang * 8) > 0.25 ? 2 : ny > 0.45 ? 0 : 1];
        if (d > 0.24) return METAL[Math.sin(ang * 5) > 0.1 ? 2 : 0];
        return TIRE[0];
      });
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.round(Math.sin(ph * 4) * 1.9);
    const blade = Math.sin(ph * 6);
    g.fill(0);
    T = g;

    // Rear boat screw propeller shaft spinning rapidly
    part(() => {
      for (let x = 21; x <= 32; x++) { dot(x, 100 + bounce, METAL[2]); dot(x, 101 + bounce, METAL[0]); }
      const bH = Math.round(Math.abs(blade) * 10 + 2);
      for (let dy = -bH; dy <= bH; dy++) {
        dot(20, 100 + bounce + dy, METAL[dy < 0 ? 2 : 1]);
        dot(21, 100 + bounce + dy, METAL[dy === 0 ? 0 : 1]);
      }
    }, OUT);

    // Upper sunny yellow tour cabin + lower boat-hull-shaped vivid blue chassis
    part(() => {
      for (let y = 57; y <= 84; y++) {
        const xR = y < 68 ? 120 - (68 - y) * 1.1 : 123;
        for (let x = 30; x <= Math.round(xR); x++) {
          let lum = y < 62 ? 0.90 : x > 113 ? 0.24 : 0.64;
          dot(x, y + bounce, at(YEL, lum, x, y));
        }
      }
      // Panoramic passenger side glass panes + windshield
      for (const wx of [38, 59, 80, 100]) {
        for (let y = 64; y <= 80; y++) {
          for (let x = wx; x <= wx + 15; x++) {
            if (wx === 100 && x > 112 && y < 68) continue;
            dot(x, y + bounce, GLASS[((x + y) % 10 < 3) ? 2 : (x + y) % 10 === 3 ? 3 : 0]);
          }
        }
      }
      // Blue amphibious lower boat hull curving smoothly upward to bow on right
      for (let y = 84; y <= 111; y++) {
        const k = (y - 84) / 27;
        const xR = 139 - Math.pow(k, 1.5) * 14.5;
        const xL = 28 + (k > 0.65 ? (k - 0.65) * 18 : 0);
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          let lum = y < 88 ? 0.92 : y > 104 ? 0.16 : 0.56;
          if (x > 130 && y < 95) lum = 0.88;
          dot(x, y + bounce, at(BLUE, lum, x, y));
        }
      }
      // Headlight & red taillight
      for (let dx = 0; dx < 4; dx++) for (let dy = 0; dy < 3; dy++) dot(134 + dx, 89 + dy + bounce, HEAD);
      for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 3; dx++) dot(30 + dx, 90 + dy + bounce, TAIL);
      // Wheel wells
      for (const wx of [53, 109]) ell(wx, 111 + bounce, 17, 17, (x, y, nx, ny) => ny > 0.05 ? 0 : OUT);
    }, OUT);

    drawWheel(53, 114, ph);
    drawWheel(109, 114, ph);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amphibious_tour_bus_hi;
},
function(){
const catamaran_yacht_hi = (() => {
  // 双胴ヨットカタマラン　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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

  const WHITE = R("#8fa0b8", "#c2cee0", "#e8eef7", "#ffffff");
  const NET = R("#144c98", "#2d84d6", "#64b2f0");
  const ORG = R("#a43e14", "#dc661c", "#fa962e", "#ffc868");
  const MAST = R("#48536a", "#8290aa", "#c4cfdf");
  const GLASS = R("#1d3658", "#50a4d8", "#a4e2fa");
  const OUT = C("#161a2c");

  function drawHull(x0, x1, yBase, dy) {
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) / (x1 - x0);
        const yTop = yBase + dy;
        const yBot = yBase + dy + (k > 0.85 ? 11.5 - (k - 0.85) * 44 : 11.5);
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const v = (y - yTop) / 11.5;
          if (v > 0.36 && v < 0.56 && x < x1 - 8) dot(x, y, NET[1]);
          else dot(x, y, at(WHITE, cl(0.96 - v * 0.78, 0.08, 0.99), x, y));
        }
      }
    }, OUT);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const dy1 = Math.round(Math.sin(ph * 2) * 2.5);
    const dy2 = Math.round(Math.sin(ph * 2 + 0.7) * 2.5);
    const puff = Math.sin(ph * 2) * 4.2;
    g.fill(0);
    T = g;

    // Far twin pontoon hull
    drawHull(33, 141, 98, dy2);

    // Woven blue trampoline cross-net bridging twin hulls
    part(() => {
      for (let y = 104; y <= 113; y++) {
        for (let x = 42; x <= 126; x++) {
          const mesh = ((x >> 1) + (y >> 1)) & 1;
          dot(x, y + dy1, NET[mesh ? 2 : 0]);
        }
      }
    }, OUT);

    // Compact sleek bridge cabin deck
    part(() => {
      for (let y = 90; y <= 104; y++) {
        for (let x = 44; x <= 93; x++) {
          const v = (y - 90) / 14;
          dot(x, y + dy1, at(WHITE, cl(0.95 - v * 0.65, 0.1, 0.99), x, y));
        }
      }
      for (let y = 94; y <= 98; y++) for (let x = 52; x <= 85; x++) {
        dot(x, y + dy1, GLASS[x < 68 ? (y === 94 ? 2 : 1) : 0]);
      }
    }, OUT);

    // Tall central aluminum mast + orange masthead pennant
    part(() => {
      for (let y = 19; y <= 92; y++) { dot(80, y + dy1, MAST[1]); dot(81, y + dy1, MAST[2]); dot(82, y + dy1, MAST[0]); }
      for (let i = 0; i < 15; i++) {
        const wy = 20 + dy1 + Math.round(Math.sin(ph * 2 - i * 0.45) * 1.4);
        const h = i < 7 ? 3 : 2;
        for (let dy = 0; dy < h; dy++) dot(79 - i, wy + dy, i < 8 ? ORG[2] : ORG[3]);
      }
    }, OUT);

    // Billowing white-and-orange triangular mainsail
    part(() => {
      for (let y = 23; y <= 85; y++) {
        const k = (y - 23) / 62;
        const billow = Math.sin(k * Math.PI) * (8.2 + puff);
        const xL = 78 - k * 48 - billow * 0.4;
        const xR = 78 - billow * 0.25;
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          const u = (x - xL) / Math.max(1, xR - xL);
          const band = (y >= 45 && y <= 57) || (y >= 70 && y <= 78);
          const lum = 0.90 - u * 0.48 + Math.sin(k * Math.PI) * 0.10;
          dot(x, y + dy1, at(band ? ORG : WHITE, cl(lum, 0.08, 0.99), x, y));
        }
      }
    }, OUT);

    // Front billowing white-and-orange jib sail
    part(() => {
      for (let y = 32; y <= 94; y++) {
        const k = (y - 32) / 62;
        const billow = Math.sin(k * Math.PI) * (6.8 + puff * 0.8);
        const xL = 84, xR = 84 + k * 48 + billow;
        for (let x = xL; x <= Math.round(xR); x++) {
          const u = (x - xL) / Math.max(1, xR - xL);
          const band = y >= 64 && y <= 75;
          dot(x, y + dy1, at(band ? ORG : WHITE, cl(0.92 - u * 0.56, 0.08, 0.99), x, y));
        }
      }
    }, OUT);

    // Near foreground sleek white catamaran hull
    drawHull(22, 141, 113, dy1);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return catamaran_yacht_hi;
}
]);
