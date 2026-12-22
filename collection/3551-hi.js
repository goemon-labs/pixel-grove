window.pixelBatch("3551-hi",[
function(){
const mangrove_tidal_flat_hi = (() => {
  // マングローブの干潟　12fps・48コマ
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.58);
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
      const tx = 2 * u * (mx - x0) + 2 * t * (x1 - mx);
      const ty = 2 * u * (my - y0) + 2 * t * (y1 - my);
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const r = r0 + (r1 - r0) * t;
      const xa = Math.max(2, Math.floor(cx - r - 1)), xb = Math.min(S - 3, Math.ceil(cx + r + 1));
      const ya = Math.max(2, Math.floor(cy - r - 1)), yb = Math.min(S - 3, Math.ceil(cy + r + 1));
      touch(xa, ya, xb, yb);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > r * r) continue;
          const side = cl((dx * nx + dy * ny) / Math.max(0.5, r), -1, 1);
          const c = fn(x, y, t, side, dx, dy, r);
          if (c) T[y * S + x] = c;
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

  const MUD = R("#2f1f19", "#4b3225", "#6c4b36", "#8d6346", "#ad7e5b", "#c89a73");
  const WAT = R("#1e3d49", "#2e5c68", "#417f89", "#5ea4aa", "#87c9c7", "#bce6e0", "#e6faf6");
  const BARK = R("#2b1612", "#47271c", "#6a3c28", "#8f5538", "#b2704b", "#d09266");
  const LEAF = R("#0f2c1e", "#18462c", "#26683a", "#3d9046", "#60b852", "#90d86a", "#c4ee8c");
  const OUT_M = C("#1d131a"), OUT_B = C("#221216"), OUT_L = C("#10241c");

  function barkShade(x, y, t, side) {
    const ridge = Math.sin(side * 4.5 + vn(x * 0.25, y * 0.25) * 3.0) * 0.14;
    const fine = (vn(x * 0.6, y * 0.6) - 0.5) * 0.12;
    const l = 0.56 - side * 0.42 + ridge + fine - (t > 0.72 ? (t - 0.72) * 0.65 : 0);
    return at(BARK, cl(l, 0.02, 0.98), x, y);
  }

  function waterEdgeCheck(x, y) {
    const nx = (x - 82) / 60, ny = (y - 111) / 24.5;
    return nx * nx + ny * ny <= 0.94;
  }

  function drawCanopy(sway, sway2) {
    part(() => {
      const clusters = [
        [52 + sway2, 54, 24, 16, 0.0],
        [111 + sway2, 53, 24, 16, 1.3],
        [63 + sway, 40, 23, 15, 2.4],
        [100 + sway, 41, 23, 15, 3.7],
        [82 + sway, 37, 29, 19, 0.8],
        [82 + sway, 51, 26, 14, 4.5],
        [59 + sway2, 47, 17, 12, 2.0],
        [106 + sway2, 48, 17, 12, 5.1],
      ];
      for (const [cx, cy, rx, ry, seed] of clusters) {
        ell(cx, cy, rx, ry, (x, y, nx, ny, d) => {
          const lobe = Math.sin(Math.atan2(ny, nx) * 9 + seed) * 0.09
            + (vn(x * 0.24 + seed, y * 0.24) - 0.5) * 0.18;
          if (d + lobe > 0.97) return 0;
          const tuft = vn(x * 0.38 + seed * 2, y * 0.38);
          const leafCrease = Math.abs(Math.sin(nx * 5.2 + ny * 3.8 + tuft * 2.2));
          let lum = 0.56 - ny * 0.42 - nx * 0.20 + (1 - d) * 0.14 + (tuft - 0.5) * 0.34;
          if (leafCrease < 0.12 && d < 0.85) lum -= 0.24;
          if (ny > 0.52 && d > 0.62) lum -= 0.22;
          return at(LEAF, cl(lum, 0.02, 0.98), x, y);
        });
      }
      // Crisp individual leaf-tip highlights along upper canopy silhouette
      const tips = [
        [68, 22], [75, 20], [83, 19], [91, 21], [98, 25],
        [55, 34], [47, 45], [116, 36], [122, 46], [76, 30], [88, 29], [66, 36],
      ];
      for (const [tx, ty] of tips) {
        const s = ty > 40 ? sway2 : sway;
        dot(tx + s, ty, LEAF[6]);
        dot(tx + s + 1, ty, LEAF[5]);
        dot(tx + s, ty + 1, LEAF[5]);
      }
    }, (x, y) => (y < 36 ? C("#163826") : OUT_L));
  }

  function buildBase() {
    T = base;
    // Cutaway mud-soil bank rim underneath water
    part(() => {
      ell(82, 118, 63, 27, (x, y, nx, ny, d) => {
        if (ny < -0.05) return 0;
        const strata = Math.sin(y * 0.55 + vn(x * 0.12, y * 0.12) * 3.0) * 0.12;
        const grit = (vn(x * 0.42, y * 0.42) - 0.5) * 0.26;
        let lum = 0.52 - ny * 0.44 - nx * 0.14 + strata + grit;
        if (d > 0.91) lum -= 0.22;
        return at(MUD, cl(lum, 0.02, 0.95), x, y);
      });
      // Shallow tidal water flat surface
      ell(82, 110, 62, 26, (x, y, nx, ny, d) => {
        const shore = d + (vn(x * 0.18, y * 0.22) - 0.5) * 0.12;
        if (shore > 0.92) {
          const wet = 0.48 - ny * 0.26 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.22;
          return at(MUD, cl(wet, 0.08, 0.85), x, y);
        }
        const wave = Math.sin(y * 0.52 + vn(x * 0.16, y * 0.26) * 2.5) * 0.09;
        const caustic = vn(x * 0.28 + 3, y * 0.48 - 1);
        let lum = 0.48 - ny * 0.24 - d * 0.22 + wave;
        if (caustic > 0.68 && ny < 0.25) lum += 0.18;
        if (d > 0.78) lum -= 0.14;
        // Soft reflected canopy tint under center roots
        if (Math.hypot(nx * 1.15, (ny + 0.1) * 1.6) < 0.68) lum -= 0.14;
        return at(WAT, cl(lum, 0.05, 0.90), x, y);
      });
      // Small muddy sandbars / islets
      const islets = [[49, 102, 16, 6.8], [116, 104, 14, 6.0], [82, 95, 19, 7.2]];
      for (const [ix, iy, rx, ry] of islets) {
        ell(ix, iy, rx, ry, (x, y, nx, ny, d) => {
          const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.22;
          if (ny > 0.45) return at(MUD, cl(0.28 + grit, 0.04, 0.65), x, y);
          return at(MUD, cl(0.68 - ny * 0.28 - nx * 0.16 - d * 0.14 + grit, 0.12, 0.98), x, y);
        });
      }
      // Subtle mud pebbles on islets
      const peb = [[44, 101], [54, 103], [112, 103], [120, 105], [76, 94], [89, 96]];
      for (const [px0, py0] of peb) {
        dot(px0, py0, MUD[5]); dot(px0 + 1, py0 + 1, MUD[1]);
      }
    }, OUT_M);

    // Back arching prop roots
    part(() => {
      bez(74, 78, 54, 83, 52, 107, 4.2, 2.5, 40, barkShade);
      bez(90, 78, 110, 83, 112, 107, 4.2, 2.5, 40, barkShade);
      bez(80, 80, 68, 88, 69, 104, 3.3, 2.0, 32, barkShade);
      bez(84, 80, 96, 89, 95, 105, 3.3, 2.0, 32, barkShade);
    }, OUT_B);

    // Main twisted trunk and upper boughs
    part(() => {
      bez(83, 50, 77, 68, 82, 85, 6.2, 9.2, 34, (x, y, t, side) => {
        const knot = vn(x * 0.34, y * 0.34);
        const l = 0.56 - side * 0.44 + (knot - 0.5) * 0.20 + Math.sin(side * 5.0) * 0.10;
        return at(BARK, cl(l, 0.04, 0.98), x, y);
      });
      bez(78, 60, 65, 53, 51, 50, 4.6, 2.8, 28, barkShade);
      bez(86, 58, 99, 51, 112, 49, 4.6, 2.8, 28, barkShade);
      bez(80, 56, 74, 48, 67, 43, 3.4, 2.0, 22, barkShade);
      bez(85, 56, 91, 48, 98, 43, 3.4, 2.0, 22, barkShade);
    }, OUT_B);

    // Signature arching octopus front prop roots plunging into tidal water
    part(() => {
      bez(77, 75, 42, 83, 36, 114, 4.8, 2.8, 48, barkShade);
      bez(78, 79, 59, 94, 57, 121, 4.5, 2.6, 42, barkShade);
      bez(82, 80, 79, 99, 82, 124, 4.8, 2.8, 42, barkShade);
      bez(86, 79, 101, 94, 103, 121, 4.5, 2.6, 42, barkShade);
      bez(87, 75, 118, 82, 126, 114, 4.8, 2.8, 48, barkShade);
    }, OUT_B);

    // Tiny pale barnacle / waterline collars where roots enter mud water
    const feet = [[36, 114], [57, 121], [82, 124], [103, 121], [126, 114], [52, 107], [112, 107]];
    for (const [fx, fy] of feet) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) <= 2) dot(fx + dx, fy + 1, WAT[1]);
        else dot(fx + dx, fy + 1, WAT[5]);
      }
      dot(fx - 2, fy + 2, WAT[6]);
      dot(fx + 2, fy + 2, WAT[6]);
      dot(fx, fy, BARK[1]);
    }
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.round(Math.sin(ph) * 2.2);
    const sway2 = Math.round(Math.sin(ph + 1.1) * 1.9);
    g.set(base);
    T = g;

    // Gentle expanding ripples on shallow water
    for (let k = 0; k < 3; k++) {
      const rp = (t / N + k / 3) % 1;
      if (rp > 0.88) continue;
      const cx = k === 0 ? 63 : k === 1 ? 105 : 83;
      const cy = k === 0 ? 116 : k === 1 ? 118 : 112;
      const rx = 5 + rp * 20;
      const ry = 2.2 + rp * 7.6;
      const c1 = rp < 0.45 ? WAT[6] : WAT[5];
      const c2 = rp < 0.45 ? WAT[5] : WAT[4];
      const segs = 44;
      for (let i = 0; i < segs; i++) {
        if ((i + (t >> 1)) % 5 === 0) continue;
        const a = (i / segs) * TAU;
        const x = Math.round(cx + Math.cos(a) * rx);
        const y = Math.round(cy + Math.sin(a) * ry);
        if (waterEdgeCheck(x, y)) dot(x, y, (i & 1) === 0 ? c1 : c2);
      }
    }

    // Hanging swaying mangrove propagules (seedlings)
    const drops = [[51 + sway2, 68], [112 + sway2, 67], [68 + sway, 62], [97 + sway, 62]];
    for (const [dx0, dy0] of drops) {
      const tip = Math.round(Math.sin(ph + dx0 * 0.1) * 1.2);
      dot(dx0, dy0, LEAF[3]); dot(dx0, dy0 + 1, LEAF[4]);
      dot(dx0 + 1, dy0 + 1, LEAF[2]);
      dot(dx0 + tip, dy0 + 2, LEAF[4]); dot(dx0 + tip, dy0 + 3, LEAF[5]);
      dot(dx0 + tip, dy0 + 4, LEAF[2]); dot(dx0 + tip, dy0 + 5, OUT_L);
    }

    drawCanopy(sway, sway2);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mangrove_tidal_flat_hi;
},
function(){
const hydrothermal_vent_hi = (() => {
  // 深海熱水噴出孔　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), base = new Uint32Array(S * S), front = new Uint32Array(S * S), lay = new Uint32Array(S * S);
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
    const i = Math.floor(v * (n - 1) + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * 0.58);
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

  const ROCK = R("#1a1c2a", "#262a3d", "#3a4058", "#535b76", "#707996", "#939db8");
  const CHIM = R("#171724", "#242436", "#37364d", "#514e67", "#6f6a82", "#948da0", "#bcb3c4");
  const SMK = R("#13111c", "#1e1b2b", "#2d2940", "#423e57", "#5c5772", "#7d7792");
  const GLOW = R("#8e2518", "#c8461e", "#ee7d28", "#ffbb42", "#fff098");
  const BUB = R("#587ea4", "#98cbe8", "#d6f2ff", "#ffffff");
  const OUT = C("#100e1a");

  function drawChimney(cx, baseY, topY, baseW, topW) {
    const h = baseY - topY;
    part(() => {
      for (let y = topY; y <= baseY; y++) {
        const k = (y - topY) / h;
        const flange = Math.sin(k * 16 + cx * 0.1) * 1.9 + (Math.sin(k * 31) > 0.65 ? 1.8 : 0);
        const hw = topW + (baseW - topW) * Math.pow(k, 0.85) + flange;
        const xa = Math.max(2, Math.floor(cx - hw - 1)), xb = Math.min(S - 3, Math.ceil(cx + hw + 1));
        touch(xa, y, xb, y);
        for (let x = xa; x <= xb; x++) {
          const u = (x - cx) / Math.max(1, hw);
          if (Math.abs(u) > 1) continue;
          const pore = vn(x * 0.44 + cx, y * 0.44);
          const ridge = Math.sin(k * 16 + cx * 0.1) * 0.14;
          let lum = 0.48 - u * 0.42 + ridge + (pore - 0.5) * 0.26;
          // Pale mineral sulfide crust near crater rim
          if (y < topY + 14 && u < 0.15) lum += (1 - (y - topY) / 14) * 0.24;
          // Deep horizontal shelf crevice lines
          if (Math.sin(k * 16 + cx * 0.1) < -0.78 && Math.abs(u) < 0.85) lum -= 0.24;
          // Faint warm under-bounce near main vent rim
          const col = (y < topY + 8 && Math.abs(u) < 0.55 && lum < 0.36 && cx === 82)
            ? GLOW[0]
            : at(CHIM, cl(lum, 0.02, 0.98), x, y);
          T[y * S + x] = col;
        }
      }
      // Mineral flange crater lip
      ell(cx, topY, topW + 2.5, 5.8, (x, y, nx, ny, d) => {
        if (d < 0.58) {
          return at(GLOW, cl(0.65 - d * 0.65 + (ny > 0 ? 0.18 : -0.1), 0.1, 0.95), x, y);
        }
        const n = (vn(x * 0.45, y * 0.45) - 0.5) * 0.24;
        return at(CHIM, cl(0.64 - ny * 0.34 - nx * 0.22 + n, 0.05, 0.98), x, y);
      });
    }, OUT);
  }

  function buildFront() {
    T = front;
    // Craggy basalt seabed mound & buttresses
    part(() => {
      ell(82, 128, 59, 20, (x, y, nx, ny, d) => {
        if (ny < -0.15) return 0;
        const n = (vn(x * 0.25, y * 0.25) - 0.5) * 0.28;
        return at(ROCK, cl(0.42 - ny * 0.42 - nx * 0.14 - d * 0.1 + n, 0.02, 0.9), x, y);
      });
      ell(82, 121, 56, 18, (x, y, nx, ny, d) => {
        const crag = Math.sin(nx * 9.0 + ny * 3.0) * 0.05 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.14;
        if (d + crag > 0.98) return 0;
        const n = (vn(x * 0.36, y * 0.36) - 0.5) * 0.26;
        let lum = 0.52 - ny * 0.40 - nx * 0.18 + n;
        if (Math.abs(ny + 0.15) < 0.08 && nx > -0.6 && nx < 0.7) lum -= 0.20;
        return at(ROCK, cl(lum, 0.04, 0.96), x, y);
      });
      ell(41, 118, 18, 11, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.38, y * 0.38) - 0.5) * 0.25;
        return at(ROCK, cl(0.56 - ny * 0.44 - nx * 0.2 - d * 0.12 + n, 0.04, 0.96), x, y);
      });
      ell(122, 119, 20, 12, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.38, y * 0.38) - 0.5) * 0.25;
        return at(ROCK, cl(0.50 - ny * 0.42 - nx * 0.22 - d * 0.12 + n, 0.04, 0.92), x, y);
      });
    }, OUT);

    // Three black smoker chimneys (left, right, tall center)
    drawChimney(48, 122, 92, 11.5, 5.8);
    drawChimney(114, 124, 96, 12.2, 6.2);
    drawChimney(82, 124, 70, 19.0, 9.6);

    // Subtle sulfur mineral crust flecks on lower rocks
    const flecks = [[62, 115], [64, 116], [99, 114], [101, 116], [35, 117], [128, 118]];
    for (const [fx, fy] of flecks) dot(fx, fy, CHIM[5]);
  }

  buildFront();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    g.fill(0);
    T = g;

    // Billowing dark thermal smoke plumes rising behind chimney rims
    part(() => {
      for (let i = 0; i < 10; i++) {
        const p = (t / N + i / 10) % 1;
        const sx = 82 + Math.sin(p * TAU * 1.3 + i * 1.1) * (4 + p * 11) + p * 6;
        const sy = 67 - p * 44;
        const r = 7.5 + Math.sin(p * Math.PI) * 8.2 + p * 2.8;
        if (sy - r > 8) {
          ell(sx, sy, r * 1.12, r * 0.88, (x, y, nx, ny, d) => {
            const billow = (vn(x * 0.25 + i, y * 0.25 - t * 0.08) - 0.5) * 0.28;
            let lum = 0.28 - ny * 0.34 - nx * 0.24 + (1 - d) * 0.16 + billow;
            if (p < 0.22 && ny > 0.35 && Math.abs(nx) < 0.55) {
              return at(GLOW, cl(0.18 + (1 - p / 0.22) * 0.28, 0.0, 0.65), x, y);
            }
            return at(SMK, cl(lum, 0.02, 0.92), x, y);
          });
        }
      }
      // Secondary plume from left chimney
      for (let i = 0; i < 5; i++) {
        const p = (t / N + i / 5 + 0.14) % 1;
        const sx = 48 + Math.sin(p * TAU + i * 1.4) * 5 - p * 4;
        const sy = 90 - p * 34;
        const r = 4.6 + p * 4.8;
        ell(sx, sy, r, r * 0.85, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28, y * 0.28 + i) - 0.5) * 0.24;
          return at(SMK, cl(0.32 - ny * 0.32 - nx * 0.22 + (1 - d) * 0.12 + n, 0.04, 0.90), x, y);
        });
      }
      // Small wisp from right chimney
      for (let i = 0; i < 4; i++) {
        const p = (t / N + i / 4 + 0.4) % 1;
        const sx = 114 + Math.cos(p * TAU + i) * 4.2 + p * 3;
        const sy = 94 - p * 26;
        const r = 4.0 + p * 3.8;
        ell(sx, sy, r, r * 0.85, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28, y * 0.28 + i * 2) - 0.5) * 0.22;
          return at(SMK, cl(0.30 - ny * 0.3 - nx * 0.2 + (1 - d) * 0.12 + n, 0.04, 0.88), x, y);
        });
      }
    }, OUT);

    // Composite static basalt seabed + chimneys over smoke base
    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Pulsing molten amber throat on main and side vents
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(82, 70, 5.2, 2.8, (x, y, nx, ny, d) => {
      return at(GLOW, cl(0.72 + pulse * 0.28 - d * 0.42, 0.25, 0.99), x, y);
    });
    ell(48, 92, 3.0, 1.8, (x, y, nx, ny, d) => {
      return at(GLOW, cl(0.55 + pulse * 0.25 - d * 0.45, 0.15, 0.92), x, y);
    });
    ell(114, 96, 3.0, 1.8, (x, y, nx, ny, d) => {
      return at(GLOW, cl(0.50 + pulse * 0.22 - d * 0.45, 0.12, 0.90), x, y);
    });

    // Glossy rising white bubbles with dark outer ring & specular dot
    const bubbles = [
      [68, 0.00, 3.2], [97, 0.19, 3.6], [76, 0.42, 2.4], [91, 0.58, 3.0],
      [54, 0.72, 2.6], [108, 0.31, 2.8], [86, 0.84, 2.2], [62, 0.51, 2.1],
      [102, 0.91, 2.3],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = (t / N + off) % 1;
      const by = 96 - p * 74;
      const bx = bx0 + Math.sin(p * TAU * 1.5 + off * 9) * 4.5;
      if (by > 16 && by < 116) {
        part(() => {
          ell(bx, by, br, br, (x, y, nx, ny, d) => {
            if (nx < -0.1 && ny < -0.1 && d < 0.65) return BUB[3];
            if (ny > 0.35 || nx > 0.35) return BUB[0];
            return d < 0.6 ? BUB[2] : BUB[1];
          });
        }, C("#1a2e46"));
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydrothermal_vent_hi;
},
function(){
const frozen_waterfall_wall_hi = (() => {
  // 氷瀑の絶壁　12fps・48コマ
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

  const ROCK = R("#262a3c", "#3a4056", "#535b74", "#707a94", "#929db4");
  const ICE = R("#1a3868", "#275896", "#3d82c6", "#64b2e6", "#9ad9f8", "#cceeff", "#f2fbff", "#ffffff");
  const MIST = R("#88bede", "#bce4f6", "#e4f6ff", "#ffffff");
  const OUT = C("#161b2c");

  // Track ice pixels for fast sliding sheen highlight in draw(frame)
  const iceMask = new Uint8Array(S * S);
  const iceVal = new Uint8Array(S * S);

  const pillars = [
    [40, 36, 106, 8.2], [51, 30, 122, 10.2], [63, 28, 112, 8.8],
    [75, 26, 130, 11.0], [89, 26, 126, 10.6], [102, 29, 114, 9.2],
    [114, 32, 120, 9.2], [125, 38, 102, 7.6],
    [46, 44, 96, 6.4], [69, 39, 118, 7.0], [95, 37, 123, 7.2],
    [119, 42, 98, 6.0], [57, 46, 98, 5.8], [82, 42, 114, 6.6],
  ];

  function buildBase() {
    T = base;
    // Tall craggy slate rock cliff wall
    part(() => {
      for (let y = 22; y <= 134; y++) {
        const k = (y - 22) / 112;
        const half = 49 + Math.sin(k * 3.2) * 7.2 + (k > 0.7 ? (k - 0.7) * 34 : 0);
        const xL = Math.round(82 - half + (vn(y * 0.12, 1.3) - 0.5) * 4);
        const xR = Math.round(82 + half + (vn(y * 0.12, 4.7) - 0.5) * 4);
        touch(xL, y, xR, y);
        for (let x = xL; x <= xR; x++) {
          if (y < 30 && (x < 42 || x > 122)) continue;
          if (y > 128 && Math.abs(x - 82) > 50) continue;
          const crag = (vn(x * 0.24, y * 0.16) - 0.5) * 0.34;
          const strata = Math.sin(y * 0.32 + vn(x * 0.08, y * 0.08) * 3) * 0.14;
          let lum = 0.44 - ((x - 82) / half) * 0.24 + crag + strata;
          if (y > 114) lum -= (y - 114) * 0.015;
          base[y * S + x] = at(ROCK, cl(lum, 0.02, 0.94), x, y);
        }
      }
    }, OUT);

    // Frozen basin slab at waterfall foot
    part(() => {
      ell(82, 129, 54, 14, (x, y, nx, ny, d) => {
        if (ny > 0.42) {
          return at(ROCK, cl(0.28 - ny * 0.22 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.2, 0.02, 0.65), x, y);
        }
        const crack = Math.abs(Math.sin(nx * 7 + ny * 3)) < 0.07 ? -0.25 : 0;
        const frost = (vn(x * 0.25, y * 0.25) - 0.5) * 0.24;
        const lum = 0.66 - ny * 0.36 - d * 0.18 + frost + crack;
        const i = y * S + x;
        iceMask[i] = 1;
        iceVal[i] = Math.round(cl(lum, 0.08, 0.96) * 255);
        return at(ICE, cl(lum, 0.08, 0.96), x, y);
      });
    }, OUT);

    // Deep vertical frozen recess wall behind columns
    for (let y = 34; y <= 124; y++) {
      for (let x = 38; x <= 126; x++) {
        const u = (x - 82) / 44;
        const d = Math.abs(u);
        const lum = 0.22 - d * 0.16 + Math.sin(x * 0.45) * 0.05;
        base[y * S + x] = at(ICE, cl(lum, 0.0, 0.38), x, y);
      }
    }

    // Huge overlapping faceted ice pillars & icicles
    for (const [cx, topY, botY, w] of pillars) {
      const h = botY - topY;
      for (let y = topY; y <= botY; y++) {
        const k = (y - topY) / h;
        const ridgeW = w * (1 - 0.76 * Math.pow(k, 1.38)) + Math.sin(k * 10 + cx * 0.3) * 0.9;
        const hw = Math.max(0.8, ridgeW);
        const xa = Math.max(2, Math.floor(cx - hw)), xb = Math.min(S - 3, Math.ceil(cx + hw));
        for (let x = xa; x <= xb; x++) {
          const u = (x - cx) / Math.max(0.8, hw);
          if (Math.abs(u) > 1) continue;
          const i = y * S + x;
          // Deep crevice shadow along right outer edge
          if (u > 0.84 && y < botY - 8) {
            base[i] = ICE[0];
            iceMask[i] = 0;
            continue;
          }
          // Faceted crystal bevel shading
          let lum;
          if (u < -0.45) lum = 0.76 + (vn(x * 0.4, y * 0.16) - 0.5) * 0.12;
          else if (u < -0.08) lum = 0.90;
          else if (u < 0.25) lum = 0.58 - (u + 0.08) * 0.45;
          else lum = 0.30 - (u - 0.25) * 0.22;
          // Trapped vertical air streaks & icy ribs
          if (Math.abs(Math.sin(x * 0.9 + y * 0.05)) > 0.94 && u < 0.3) lum += 0.16;
          if (y < topY + 10 && u < 0.25) lum += (1 - (y - topY) / 10) * 0.18;
          // Specular ridge rib near center-left
          if (Math.abs(u + 0.18) < 0.14) lum = Math.max(lum, 0.86);
          lum = cl(lum, 0.05, 0.99);
          iceMask[i] = 1;
          iceVal[i] = Math.round(lum * 255);
          base[i] = at(ICE, lum, x, y);
        }
      }
    }

    // Thick snowy overhanging crest cap draped across the cliff top
    part(() => {
      const caps = [[82, 28, 46, 11.5], [48, 35, 19, 9.2], [116, 35, 19, 9.2], [68, 25, 22, 8.2], [96, 25, 22, 8.2]];
      for (const [cx, cy, rx, ry] of caps) {
        ell(cx, cy, rx, ry, (x, y, nx, ny, d) => {
          const drift = (vn(x * 0.22, y * 0.32) - 0.5) * 0.18;
          if (d + drift * 0.4 > 0.98) return 0;
          let lum = 0.88 - ny * 0.24 - nx * 0.08 + drift;
          if (ny > 0.48) lum -= 0.22;
          return at(ICE, cl(lum, 0.42, 0.99), x, y);
        });
      }
    }, C("#2b4a78"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = 10 + (t / N) * 185;
    g.set(base);
    T = g;

    // Sliding crisp diagonal specular sheen sweeping smoothly across ice facets
    for (let y = 26; y <= 136; y++) {
      const row = y * S;
      for (let x = 32; x <= 132; x++) {
        const i = row + x;
        if (!iceMask[i]) continue;
        const diag = (x + (y - 26) * 0.68) - sweep;
        const ad = Math.abs(diag);
        if (ad < 5.5) {
          g[i] = ICE[7];
        } else if (ad < 11.0 && iceVal[i] > 80) {
          g[i] = at(ICE, cl(iceVal[i] / 255 + 0.30, 0.5, 0.99), x, y);
        }
      }
    }

    // Fine white-blue cold mist billowing gently across the bottom edge
    part(() => {
      for (let i = 0; i < 8; i++) {
        const p = (t / N + i / 8) % 1;
        const mx = 36 + p * 92;
        const my = 126 - Math.sin(p * Math.PI) * 11.5 + (i % 2) * 4.5;
        const r = 6.2 + Math.sin(p * Math.PI) * 6.5;
        ell(mx, my, r * 1.45, r * 0.72, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.3, y * 0.3 + i) - 0.5) * 0.24;
          return at(MIST, cl(0.66 - ny * 0.32 - d * 0.16 + n, 0.08, 0.99), x, y);
        });
      }
    }, C("#92c4e2"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frozen_waterfall_wall_hi;
},
function(){
const tide_pool_rocks_hi = (() => {
  // 潮だまりの磯岩　12fps・48コマ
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
  function sparkle(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    dot(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const cc = k === 1 ? c1 : c2;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }

  const ROCK = R("#1a141b", "#292026", "#42363c", "#5f4f53", "#847276", "#b2a8ad", "#dce0e8");
  const POOL = R("#0e405e", "#186488", "#2a92b4", "#4ec0dc", "#8ae0f2", "#cbf6ff", "#ffffff");
  const STAR = R("#7a1b25", "#b2282f", "#e2423c", "#ff7258", "#ffb292", "#ffe2cf");
  const MOSS = R("#183e28", "#29663a", "#48984c", "#7ec462");
  const OUT = C("#140e18");

  function poolInside(x, y) {
    const nx = (x - 82) / 36.5, ny = (y - 87) / 23.0;
    const wob = Math.sin(nx * 2.8 - ny * 2.1) * 0.05;
    return Math.hypot(nx, ny) + wob <= 0.94;
  }

  function buildBase() {
    T = base;
    // Wet coastal rocky outcrop silhouette
    part(() => {
      ell(82, 95, 64, 40, (x, y, nx, ny, d) => {
        if (ny < -0.05) return 0;
        const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.26;
        return at(ROCK, cl(0.36 - ny * 0.34 - d * 0.14 + n, 0.02, 0.72), x, y);
      });
      ell(82, 82, 64, 43, (x, y, nx, ny, d) => {
        const lump = Math.sin(nx * 5.2 + ny * 3.0) * 0.06 + Math.cos(nx * 3.8 - ny * 4.5) * 0.05;
        if (d + lump > 0.98) return 0;
        const n = (vn(x * 0.24, y * 0.24) - 0.5) * 0.26;
        let lum = 0.44 - ny * 0.32 - nx * 0.16 + n;
        if (d > 0.85 || ny > 0.46) lum -= 0.18;
        return at(ROCK, cl(lum, 0.04, 0.86), x, y);
      });
      // Sculpted wet boulder ridges wrapping the pool rim
      const boulders = [
        [40, 66, 22, 17], [71, 46, 28, 15], [116, 58, 24, 17],
        [124, 91, 20, 19], [40, 97, 22, 17], [60, 114, 20, 12], [104, 113, 21, 12],
      ];
      for (const [bx, by, rx, ry] of boulders) {
        ell(bx, by, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.32 + bx, y * 0.32) - 0.5) * 0.24;
          let lum = 0.46 - ny * 0.42 - nx * 0.22 - d * 0.12 + n;
          if (ny < -0.45 && nx < 0.25) lum += 0.22; // wet specular band
          return at(ROCK, cl(lum, 0.04, 0.96), x, y);
        });
      }
      // Subtle barnacle clusters on damp outer rock
      const barns = [[26, 78], [29, 80], [27, 83], [134, 82], [136, 85], [50, 56], [53, 55]];
      for (const [bx, by] of barns) {
        base[by * S + bx] = ROCK[5];
        base[(by + 1) * S + bx] = ROCK[2];
        base[by * S + bx + 1] = ROCK[4];
      }
    }, OUT);

    // Clear turquoise seawater hollow with recessed rock ledge shadow
    part(() => {
      ell(82, 87, 39.5, 25.5, (x, y, nx, ny, d) => {
        const wob = Math.sin(nx * 2.8 - ny * 2.1) * 0.05;
        if (d + wob > 0.99) return 0;
        if (d + wob > 0.89 && ny < 0.1) {
          return at(ROCK, cl(0.24 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.2, 0.02, 0.45), x, y);
        }
        const caustic = vn(x * 0.24 + 2, y * 0.34 - 1);
        let lum = 0.72 - d * 0.48 + (ny > 0 ? -0.06 : 0.08) + (caustic - 0.5) * 0.22;
        if (d < 0.85 && ny < -0.58) lum -= 0.18;
        return at(POOL, cl(lum, 0.04, 0.88), x, y);
      });
      // Smooth submerged pebbles visible through clear water
      const pebs = [[66, 94, 7.5, 4.8], [103, 81, 6.2, 4.0], [92, 99, 5.2, 3.4]];
      for (const [px0, py0, rx, ry] of pebs) {
        ell(px0, py0, rx, ry, (x, y, nx, ny, d) => at(POOL, cl(0.18 - ny * 0.18 - d * 0.08, 0.02, 0.38), x, y));
      }
    }, C("#1a222b"));

    // Vivid red 5-arm starfish resting clearly inside the pool
    part(() => {
      const sx = 80, sy = 89;
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI / 2 + a * (TAU / 5) + 0.08;
        for (let r = 0; r <= 14.5; r += 0.6) {
          const ax = sx + Math.cos(ang) * r;
          const ay = sy + Math.sin(ang) * r * 0.74;
          const thick = r < 4.8 ? 4.4 - r * 0.22 : Math.max(1.2, 3.3 - (r - 4.8) * 0.23);
          ell(ax, ay, thick, thick * 0.82, (x, y, nx, ny, d) => {
            const lum = 0.56 - ny * 0.36 - nx * 0.16 - d * 0.14;
            return at(STAR, cl(lum, 0.04, 0.90), x, y);
          });
        }
      }
      // Raised pale cream tubercles down each arm & central disc
      dot(sx, sy, STAR[5]); dot(sx - 1, sy, STAR[4]);
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI / 2 + a * (TAU / 5) + 0.08;
        for (const r of [4.2, 7.6, 10.6]) {
          dot(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r * 0.74 - 0.5, r < 8 ? STAR[5] : STAR[4]);
        }
      }
    }, C("#3a1220"));

    // Small lush moss tufts tucked onto damp rock shelves
    const mosses = [[49, 53, 8.2, 5.2], [111, 49, 7.4, 4.6], [34, 83, 6.2, 3.8], [128, 72, 6.0, 3.6]];
    part(() => {
      for (const [mx, my, rx, ry] of mosses) {
        ell(mx, my, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.5, y * 0.5) - 0.5) * 0.34;
          if (d + n * 0.25 > 0.95) return 0;
          return at(MOSS, cl(0.60 - ny * 0.44 - nx * 0.16 + n, 0.05, 0.98), x, y);
        });
      }
    }, C("#102418"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    g.set(base);
    T = g;

    // Animated circular glistening light ripples gliding across clear seawater
    for (let k = 0; k < 3; k++) {
      const rp = (t / N + k / 3) % 1;
      if (rp > 0.88) continue;
      const rx = 5 + rp * 27;
      const ry = 3.2 + rp * 16;
      const c1 = rp < 0.46 ? POOL[6] : POOL[5];
      const c2 = rp < 0.46 ? POOL[5] : POOL[4];
      const segs = 56;
      for (let i = 0; i < segs; i++) {
        if ((i + (t >> 1)) % 4 === 0) continue;
        const a = (i / segs) * TAU;
        const x = Math.round(86 + Math.cos(a) * rx);
        const y = Math.round(84 + Math.sin(a) * ry);
        if (poolInside(x, y)) dot(x, y, (i & 1) === 0 ? c1 : c2);
      }
    }

    // Wet boulder specular glints softly pulsing
    const g1 = Math.sin(ph) > 0.25;
    const g2 = Math.cos(ph) > 0.3;
    const g3 = Math.sin(ph + 2.1) > 0.3;
    sparkle(38, 56, g1 ? 2 : 1, g1 ? ROCK[6] : ROCK[5], ROCK[5]);
    sparkle(66, 39, g2 ? 2 : 1, g2 ? ROCK[6] : ROCK[5], ROCK[5]);
    sparkle(113, 50, g3 ? 2 : 1, g3 ? ROCK[6] : ROCK[5], ROCK[5]);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tide_pool_rocks_hi;
},
function(){
const crystal_cliff_ridge_hi = (() => {
  // 水晶の断崖　12fps・48コマ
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
    dot(x - 1, y - 1, c2); dot(x + 1, y - 1, c2); dot(x - 1, y + 1, c2); dot(x + 1, y + 1, c2);
  }

  const ROCK = R("#1a1026", "#2a1a3e", "#41295c", "#5b3d7d", "#7857a0", "#9c78c2");
  const CYAN = R("#1b3578", "#2d60b4", "#449ee0", "#76cff4", "#b4ecff", "#e8fbff", "#ffffff");
  const VIOL = R("#381a64", "#5c2aa0", "#8a48d2", "#b97af0", "#dfb8ff", "#f6e8ff", "#ffffff");
  const OUT = C("#160c24");

  const prisms = [
    [48, 102, -2.05, 43, 8.2, VIOL],
    [64, 85, -1.72, 58, 10.4, CYAN],
    [87, 79, -1.35, 65, 11.4, CYAN],
    [108, 89, -1.05, 52, 9.6, VIOL],
    [117, 109, -0.78, 39, 7.6, CYAN],
    [75, 107, -1.52, 37, 8.0, VIOL],
    [98, 114, -1.16, 32, 7.0, CYAN],
    [56, 112, -1.86, 28, 6.2, CYAN],
  ];

  function drawCrystal(x0, y0, ang, len, w, ramp, gleam) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const nx = -dy, ny = dx;
    const tipStart = len * 0.72;
    const minX = Math.max(2, Math.floor(Math.min(x0, x0 + dx * len) - w - 3));
    const maxX = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + dx * len) + w + 3));
    const minY = Math.max(2, Math.floor(Math.min(y0, y0 + dy * len) - w - 3));
    const maxY = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + dy * len) + w + 3));
    part(() => {
      touch(minX, minY, maxX, maxY);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const rx = x - x0, ry = y - y0;
          const s = rx * dx + ry * dy;
          if (s < 0 || s > len) continue;
          const lat = rx * nx + ry * ny;
          const k = s > tipStart ? 1 - (s - tipStart) / (len - tipStart) : 1;
          const hw = w * k;
          if (Math.abs(lat) > hw) continue;
          const u = lat / Math.max(0.2, hw);
          const sp = s / len;
          // Three crisp hexagonal facets + pyramidal cap bevel
          let lum;
          if (s > tipStart) {
            lum = u < -0.22 ? 0.90 : u < 0.28 ? 0.68 : 0.24;
            if (Math.abs(s - tipStart) < 1.2) lum += 0.16;
          } else {
            if (u < -0.34) lum = 0.72 + (1 - sp) * 0.08 + sp * 0.12;
            else if (u < 0.26) lum = 0.44 + (0.26 - u) * 0.34 + sp * 0.18;
            else lum = 0.16 + (1 - u) * 0.18;
          }
          // Translucent internal refraction bands
          if (Math.abs(Math.sin(sp * 11 + u * 2.2)) > 0.90 && u < 0.3) lum += 0.14;
          // Sharp ridge facet highlight line running down prism
          const onRidge = Math.abs(u + 0.30) < 0.11 || Math.abs(u - 0.24) < 0.08;
          if (onRidge && s > len * 0.08) lum = gleam ? 1.0 : Math.max(lum, 0.80);
          // Soft bottom glow where prism embeds in dark cliff
          if (sp < 0.14) lum -= (0.14 - sp) * 1.4;
          if (gleam && sp > 0.62 && u < 0.1) lum = 1.0;
          T[y * S + x] = at(ramp, cl(lum, 0.02, 0.99), x, y);
        }
      }
    }, OUT);
  }

  function buildBase() {
    T = base;
    // Rugged angular dark purple cliff slope
    part(() => {
      ell(82, 117, 58, 27, (x, y, nx, ny, d) => {
        const jag = (vn(x * 0.16, y * 0.16) - 0.5) * 0.14;
        if (d + jag > 0.98) return 0;
        const n = (vn(x * 0.28, y * 0.28) - 0.5) * 0.28;
        const ledge = Math.sin(y * 0.38 + nx * 2.5) > 0.72 ? 0.14 : 0;
        let lum = 0.44 - ny * 0.38 - nx * 0.16 + n + ledge;
        if (d > 0.85 || ny > 0.45) lum -= 0.18;
        return at(ROCK, cl(lum, 0.02, 0.92), x, y);
      });
      const ledges = [[58, 102, 31, 22], [102, 104, 33, 24], [82, 88, 31, 20]];
      for (const [lx, ly, rx, ry] of ledges) {
        ell(lx, ly, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28 + lx, y * 0.28) - 0.5) * 0.26;
          return at(ROCK, cl(0.46 - ny * 0.38 - nx * 0.16 - d * 0.10 + n, 0.03, 0.92), x, y);
        });
      }
    }, OUT);

    // Draw crystal prisms baked into static base first (gleam overlaid in draw)
    for (const [x0, y0, ang, len, w, ramp] of prisms) {
      drawCrystal(x0, y0, ang, len, w, ramp, false);
    }

    // Overlapping front rock shelves anchoring the crystal bases
    part(() => {
      ell(60, 117, 21, 10.5, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.34, y * 0.34) - 0.5) * 0.26;
        return at(ROCK, cl(0.52 - ny * 0.44 - nx * 0.18 - d * 0.10 + n, 0.02, 0.94), x, y);
      });
      ell(107, 119, 19, 9.8, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.34 + 3, y * 0.34) - 0.5) * 0.26;
        return at(ROCK, cl(0.48 - ny * 0.44 - nx * 0.20 - d * 0.10 + n, 0.02, 0.92), x, y);
      });
      ell(83, 126, 26, 9, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.32 + 6, y * 0.32) - 0.5) * 0.24;
        return at(ROCK, cl(0.42 - ny * 0.36 - d * 0.16 + n, 0.02, 0.85), x, y);
      });
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const active = Math.floor((t / N) * 7) % 7;
    g.set(base);
    T = g;

    // Sequential gleaming ridge lines on the two currently lit crystals
    for (const idx of [active, (active + 1) % 7]) {
      const [x0, y0, ang, len, w] = prisms[idx];
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      for (let s = len * 0.18; s < len * 0.96; s += 1) {
        const k = s > len * 0.72 ? 1 - (s - len * 0.72) / (len * 0.28) : 1;
        const rx = x0 + dx * s - nx * (w * k * 0.30);
        const ry = y0 + dy * s - ny * (w * k * 0.30);
        dot(rx, ry, CYAN[6]);
        if (idx === active) dot(rx + nx, ry + ny, CYAN[5]);
      }
    }

    // Crisp 4-point star sparkle flash on the active crystal tip
    const ap = prisms[active];
    const tx = ap[0] + Math.cos(ap[2]) * (ap[3] * 0.88);
    const ty = ap[1] + Math.sin(ap[2]) * (ap[3] * 0.88);
    sparkle(tx, ty, 4, CYAN[6], CYAN[4]);

    // Two softly floating crystal light motes
    const m1x = 42 + Math.sin(ph) * 5.2;
    const m1y = 43 + Math.cos(ph) * 6.8;
    const m2x = 124 + Math.cos(ph) * 4.8;
    const m2y = 53 + Math.sin(ph) * 6.2;
    sparkle(m1x, m1y, 2, CYAN[6], CYAN[4]);
    sparkle(m2x, m2y, 2, VIOL[6], VIOL[4]);

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_cliff_ridge_hi;
},
function(){
const cenote_sinkhole_hi = (() => {
  // 泉の陥没穴セノーテ　12fps・48コマ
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

  const LIME = R("#38312b", "#544940", "#76695b", "#9b8e7b", "#c0b29b", "#ded2ba", "#f2ead6");
  const GRASS = R("#112e1d", "#1c4d2d", "#2c743c", "#46a24c", "#74c860", "#aae480");
  const POOL = R("#0a325c", "#0f548c", "#1a84bc", "#34b8de", "#72e2f6", "#c2f7ff", "#ffffff");
  const OUT = C("#181924");

  function poolInside(x, y) {
    const nx = (x - 82) / 36.5, ny = (y - 84) / 20.5;
    return nx * nx + ny * ny <= 0.94;
  }

  function buildBase() {
    T = base;
    // Cutaway limestone outer cliff body
    part(() => {
      for (let x = 21; x <= 143; x++) {
        const u = (x - 82) / 61;
        if (Math.abs(u) > 0.995) continue;
        const vMax = Math.sqrt(Math.max(0, 1 - u * u));
        const yTop = Math.round(70 + vMax * 31);
        const yBot = Math.round(96 + vMax * 39);
        touch(x, yTop, x, yBot);
        for (let y = yTop; y <= yBot; y++) {
          const strata = Math.sin(y * 0.42 + vn(x * 0.1, y * 0.1) * 3.0) * 0.16;
          const grit = (vn(x * 0.34, y * 0.34) - 0.5) * 0.24;
          const vert = (y - yTop) / Math.max(1, yBot - yTop);
          let lum = 0.60 - u * 0.32 - vert * 0.26 + strata + grit;
          if (y > yBot - 5) lum -= 0.18;
          base[y * S + x] = at(LIME, cl(lum, 0.04, 0.95), x, y);
        }
      }
      // Upper grass plateau rim around sinkhole mouth
      ell(82, 70, 61, 38, (x, y, nx, ny, d) => {
        const wob = Math.sin(nx * 5.2) * 0.03 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08;
        if (d + wob > 0.98) return 0;
        const blade = (vn(x * 0.55, y * 0.55) - 0.5) * 0.32;
        let lum = 0.60 - ny * 0.32 - nx * 0.16 + blade;
        if (d > 0.87 && ny > 0.15) lum -= 0.24;
        return at(GRASS, cl(lum, 0.05, 0.98), x, y);
      });
    }, OUT);

    // Inner vertical limestone sinkhole cavity walls
    part(() => {
      ell(82, 70, 44, 27.5, (x, y, nx, ny, d) => {
        if (d > 0.93) {
          return at(LIME, cl(0.76 - ny * 0.24 - nx * 0.14 + (vn(x * 0.38, y * 0.38) - 0.5) * 0.2, 0.22, 0.96), x, y);
        }
        const strata = Math.sin(y * 0.45 + vn(x * 0.15, y * 0.15) * 2.5) * 0.18;
        const grit = (vn(x * 0.35, y * 0.35) - 0.5) * 0.22;
        let lum = 0.36 - nx * 0.34 - ny * 0.12 + strata + grit;
        if (y > 68 && nx > 0.15) lum -= 0.18;
        return at(LIME, cl(lum, 0.02, 0.82), x, y);
      });
    }, C("#1b221e"));

    // Deep glowing turquoise cenote pool at bottom of shaft
    part(() => {
      ell(82, 84, 38.5, 21.5, (x, y, nx, ny, d) => {
        const caustic = vn(x * 0.22 + 1, y * 0.36 + 3);
        let lum = 0.78 - d * 0.56 + (caustic - 0.5) * 0.22;
        if (d < 0.55) lum += 0.10;
        if (nx > 0.35 && ny < 0.1) lum -= 0.16;
        return at(POOL, cl(lum, 0.04, 0.88), x, y);
      });
    }, C("#0d2846"));

    // Lush grass tufts framing the sinkhole lip
    const tufts = [[34, 65, 8.2, 5.2], [44, 44, 7.6, 5.0], [120, 46, 8.0, 5.0], [131, 69, 7.8, 5.0], [59, 101, 8.5, 5.0], [106, 100, 8.2, 5.0], [82, 34, 7.4, 4.4]];
    part(() => {
      for (const [tx, ty, rx, ry] of tufts) {
        ell(tx, ty, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.45, y * 0.45) - 0.5) * 0.34;
          if (d + n * 0.25 > 0.96) return 0;
          return at(GRASS, cl(0.62 - ny * 0.44 - nx * 0.16 + n, 0.06, 0.98), x, y);
        });
      }
    }, C("#11261a"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.1;
    g.set(base);
    T = g;

    // Animated shimmering water rings on pool surface
    for (let k = 0; k < 3; k++) {
      const rp = (t / N + k / 3) % 1;
      if (rp > 0.88) continue;
      const rx = 6 + rp * 26;
      const ry = 3.2 + rp * 13;
      const c1 = rp < 0.44 ? POOL[6] : POOL[5];
      const c2 = rp < 0.44 ? POOL[5] : POOL[4];
      const segs = 50;
      for (let i = 0; i < segs; i++) {
        if ((i + (t >> 1)) % 3 === 0) continue;
        const a = (i / segs) * TAU;
        const x = Math.round(86 + Math.cos(a) * rx);
        const y = Math.round(86 + Math.sin(a) * ry);
        if (poolInside(x, y)) dot(x, y, (i & 1) === 0 ? c1 : c2);
      }
    }

    // Crisp opaque-dithered diagonal white sunbeam slanting into the pool
    const beamShift = Math.sin(ph) * 2.6;
    for (let y = 26; y <= 92; y++) {
      const k = (y - 26) / 66;
      const bx = 56 + k * 33 + beamShift;
      const hw = 5.5 + k * 7.8;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        if (y > 50) {
          const nx = (x - 82) / 42.5, ny = (y - 72) / 27.5;
          if (nx * nx + ny * ny > 1.0) continue;
        } else if (Math.abs(x - bx) > hw * 0.72) continue;
        const edge = Math.abs(x - bx) / hw;
        const bayer = BAY[((y & 3) << 2) | ((x + (t >> 1)) & 3)] / 16;
        if (edge < 0.35 || bayer > edge * 0.85) {
          dot(x, y, y > 76 && edge < 0.65 ? POOL[6] : POOL[5]);
        }
      }
    }

    // Swaying hanging green vines with small leaf pairs along upper lip
    const vines = [
      [50, 48, 22, 1], [64, 43, 29, -1], [80, 41, 18, 1],
      [97, 43, 26, -1], [112, 49, 20, 1],
    ];
    for (const [vx, vy0, len, dir] of vines) {
      part(() => {
        for (let j = 0; j < len; j++) {
          const dx = j > 5 ? Math.round(((j - 5) / len) * sway * dir) : 0;
          const x = vx + dx, y = vy0 + j;
          dot(x, y, j % 2 === 0 ? GRASS[3] : GRASS[2]);
          dot(x + 1, y, GRASS[1]);
          if (j % 4 === 2) {
            dot(x + 2, y, GRASS[4]); dot(x + 3, y, GRASS[5]);
            dot(x - 1, y + 1, GRASS[4]); dot(x - 2, y + 1, GRASS[3]);
          }
        }
      }, C("#11281c"));
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cenote_sinkhole_hi;
},
function(){
const sunken_wreck_seabed_hi = (() => {
  // 沈没船のある海底　12fps・48コマ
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

  const SAND = R("#6a5638", "#947a50", "#bea16e", "#ddc48c", "#f2dfa8", "#fcf0c8");
  const WOOD = R("#2d1b12", "#4a2e1d", "#6d452a", "#92603a", "#b47e50", "#cfa070");
  const ROCK = R("#2a323f", "#404d5e", "#5b6c80", "#7c8ea4", "#a4b6c8");
  const KELP = R("#0e3826", "#185c3a", "#2a8c50", "#4ec068", "#88e084", "#bef4aa");
  const BUB = R("#588ab0", "#a6d8f2", "#e2f8ff", "#ffffff");
  const OUT = C("#18131d");

  function drawKelp(bx, by, h, phase, ph) {
    part(() => {
      for (let j = 0; j < h; j++) {
        const k = j / h;
        const sx = bx + Math.sin(ph + phase + k * 3.1) * (6.2 * k);
        const sy = by - j;
        const w = 1.6 + Math.sin(k * Math.PI) * 1.4;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const lum = 0.56 - dx * 0.22 + k * 0.16 + Math.sin(j * 0.5) * 0.12;
          dot(sx + dx, sy, at(KELP, cl(lum, 0.08, 0.96), Math.round(sx + dx), sy));
        }
        // Alternating small kelp leaf blades
        if (j > 5 && j % 8 === 0) {
          const side = ((j >> 3) & 1) ? 1 : -1;
          for (let b = 1; b <= 4; b++) {
            dot(sx + side * (w + b), sy - b * 0.5, KELP[b < 3 ? 3 : 4]);
          }
        }
      }
    }, C("#0d2219"));
  }

  function buildBase() {
    T = base;
    // Bright warm sandy seabed diorama mound with current ripples
    part(() => {
      ell(82, 117, 62, 23, (x, y, nx, ny, d) => {
        const rip = Math.sin(x * 0.22 + y * 0.18 + vn(x * 0.1, y * 0.1) * 2.4) * 0.10;
        const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.20;
        let lum = 0.62 - ny * 0.42 - d * 0.14 + rip + grit;
        if (ny > 0.45) lum -= 0.22;
        return at(SAND, cl(lum, 0.04, 0.98), x, y);
      });
    }, OUT);

    // Broken tilted wooden mast & snapped diagonal spar
    part(() => {
      for (let s = 0; s <= 58; s += 0.7) {
        const mx = 75 + s * 0.22, my = 104 - s;
        for (let dx = -3; dx <= 3; dx++) {
          const lum = 0.56 - dx * 0.14 + (vn(mx * 0.4, my * 0.4) - 0.5) * 0.22;
          dot(mx + dx, my, at(WOOD, cl(lum, 0.06, 0.92), Math.round(mx + dx), Math.round(my)));
        }
      }
      // Snapped rope lashing collar near crossbeam
      for (let dx = -4; dx <= 4; dx++) dot(84 + dx, 67 + Math.round(dx * 0.3), SAND[2]);
      for (let s = -21; s <= 21; s += 0.7) {
        const sx = 84 + s, sy = 67 + s * 0.35;
        dot(sx, sy - 1, WOOD[4]);
        dot(sx, sy, WOOD[3]);
        dot(sx, sy + 1, WOOD[2]);
        dot(sx, sy + 2, WOOD[1]);
      }
    }, OUT);

    // Tilted weathered wooden shipwreck hull half buried in sand
    part(() => {
      for (let u = -46; u <= 46; u += 0.6) {
        const curve = (u * u) / 138;
        const tilt = u * 0.26;
        const x = Math.round(82 + u);
        const topY = 86 + tilt + (u < -32 ? (u + 32) * 0.92 : 0);
        const botY = 119 + tilt * 0.35 - curve * 0.54;
        for (let y = Math.round(topY); y <= Math.round(botY); y++) {
          if (y > 122) continue;
          const ry = y - topY;
          const inGap = u > 3 && u < 26 && ry > 4 && ry < 22;
          if (inGap) {
            // Exposed curved rib beams inside dark hull breach
            const rib = Math.abs(((u - 4) % 7) - 3.5) > 2.2;
            dot(x, y, rib ? WOOD[3] : C("#1e1618"));
            continue;
          }
          // Round brass/dark portholes on intact bow side
          const p1 = Math.hypot(u + 23, ry - 14);
          const p2 = Math.hypot(u + 7, ry - 15);
          if (p1 < 4.5 || p2 < 4.1) {
            const pd = Math.min(p1, p2);
            dot(x, y, pd > 3.1 ? WOOD[4] : C("#1a151b"));
            continue;
          }
          // Individual weathered horizontal hull planks with seams & nails
          const plank = Math.floor(ry / 6);
          const seam = (Math.floor(ry) % 6) === 0;
          const joint = ((Math.round(u) + plank * 19) % 24) === 0;
          const grain = (vn(x * 0.22, y * 0.55) - 0.5) * 0.24;
          let lum = 0.52 - (ry / Math.max(1, botY - topY)) * 0.24 + grain;
          if (ry < 3) lum = 0.84;
          else if (seam || joint) lum = 0.14;
          // Subtle green moss patina near buried lower hull
          const col = (ry > botY - topY - 6 && vn(x * 0.3, y * 0.3) > 0.62)
            ? at(KELP, 0.38, x, y)
            : at(WOOD, cl(lum, 0.04, 0.96), x, y);
          dot(x, y, col);
        }
      }
      // Subtle rusted rail rivets along top gunwale
      for (let u = -38; u <= 38; u += 10) {
        const rx = Math.round(82 + u), ry = Math.round(88 + u * 0.26);
        if (Math.abs(u - 14) > 12) dot(rx, ry, WOOD[5]);
      }
    }, OUT);

    // Sand drifts banking gently over lower hull edge
    part(() => {
      ell(103, 118, 32, 11.2, (x, y, nx, ny, d) => {
        const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.20;
        return at(SAND, cl(0.70 - ny * 0.42 - d * 0.12 + grit, 0.08, 0.98), x, y);
      });
      ell(53, 119, 27, 10.2, (x, y, nx, ny, d) => {
        const grit = (vn(x * 0.45, y * 0.45) - 0.5) * 0.20;
        return at(SAND, cl(0.68 - ny * 0.40 - d * 0.12 + grit, 0.08, 0.98), x, y);
      });
      // Small pale seashells scattered in foreground sand
      dot(74, 127, SAND[5]); dot(75, 127, SAND[4]);
      dot(96, 125, SAND[5]); dot(97, 126, SAND[3]);
    }, C("#4d3f2c"));

    // Seabed rocks beside the wreck
    part(() => {
      ell(39, 109, 12.8, 9.2, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.35, y * 0.35) - 0.5) * 0.26;
        return at(ROCK, cl(0.56 - ny * 0.44 - nx * 0.18 + n, 0.04, 0.94), x, y);
      });
      ell(123, 109, 13.8, 9.6, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.35 + 4, y * 0.35) - 0.5) * 0.26;
        return at(ROCK, cl(0.52 - ny * 0.44 - nx * 0.20 + n, 0.04, 0.92), x, y);
      });
    }, OUT);
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    g.set(base);
    T = g;

    // Four gracefully swaying kelp seaweed fronds
    drawKelp(35, 107, 36, 0.0, ph);
    drawKelp(44, 109, 29, 1.4, ph);
    drawKelp(118, 105, 38, 0.8, ph);
    drawKelp(127, 109, 27, 2.2, ph);

    // Fine white glossy air bubbles escaping hull gap
    const bubbles = [
      [91, 0.00, 3.0], [96, 0.22, 2.2], [87, 0.46, 2.6],
      [98, 0.68, 2.0], [93, 0.84, 3.2], [89, 0.34, 1.9],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = (t / N + off) % 1;
      const by = 96 - p * 74;
      const bx = bx0 + Math.sin(p * TAU * 1.5 + off * 7) * 4.5;
      if (by > 16) {
        part(() => {
          ell(bx, by, br, br, (x, y, nx, ny, d) => {
            if (nx < -0.1 && ny < -0.1 && d < 0.62) return BUB[3];
            if (ny > 0.35 || nx > 0.35) return BUB[0];
            return d < 0.62 ? BUB[2] : BUB[1];
          });
        }, C("#20405e"));
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunken_wreck_seabed_hi;
},
function(){
const canyon_stone_bridge_hi = (() => {
  // 渓谷の天然岩橋　12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), front = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  const rockMask = new Uint8Array(S * S), rockVal = new Uint8Array(S * S);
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

  const CAN = R("#38181c", "#5e2524", "#8a392c", "#b45236", "#d67746", "#eea664", "#fad094");
  const MIST = R("#9ebbd4", "#c4d8ea", "#e2edf7", "#f8fcff");
  const OUT = C("#24121a");

  function setRock(x, y, lum, allowSun) {
    const i = y * S + x;
    const lv = cl(lum, 0.02, 0.96);
    front[i] = at(CAN, lv, x, y);
    if (allowSun) {
      rockMask[i] = 1;
      rockVal[i] = Math.round(lv * 255);
    }
    touch(x, y, x, y);
  }

  function buildFront() {
    T = front;
    part(() => {
      // Solid floor chasm bridge connecting base of both cliffs
      for (let y = 116; y <= 134; y++) {
        const k = (y - 116) / 18;
        for (let x = 31; x <= 133; x++) {
          if (k > 0.72 && (x < 40 || x > 124)) continue;
          const n = (vn(x * 0.25, y * 0.25) - 0.5) * 0.22;
          let lum = 0.36 - k * 0.22 + n;
          if (Math.abs(x - 82) < 22 && y < 121) lum -= 0.16;
          setRock(x, y, lum, false);
        }
      }
      // Left steep stratified sandstone cliff
      for (let y = 34; y <= 134; y++) {
        const k = (y - 34) / 100;
        const innerX = 63 - Math.sin(k * 2.1) * 7.8 + (y > 102 ? (y - 102) * 0.25 : 0);
        const outerX = 27 + (k < 0.2 ? (0.2 - k) * 32 : 0) - Math.sin(k * 2.4) * 3.6;
        for (let x = Math.round(outerX); x <= Math.round(innerX); x++) {
          const strata = Math.sin((y + x * 0.08) * 0.36) * 0.20 + Math.sin(y * 0.9) * 0.06;
          const crack = (vn(x * 0.42, y * 0.14) - 0.5) * 0.24;
          let lum = 0.48 + strata + crack;
          if (y < 43) lum = 0.78 + crack * 0.5;
          if (x > innerX - 7) lum -= 0.28;
          setRock(x, y, lum, y < 86 && x <= innerX - 6);
        }
      }
      // Right steep stratified sandstone cliff
      for (let y = 32; y <= 134; y++) {
        const k = (y - 32) / 102;
        const innerX = 101 + Math.sin(k * 2.2) * 7.8 - (y > 102 ? (y - 102) * 0.25 : 0);
        const outerX = 137 - (k < 0.2 ? (0.2 - k) * 32 : 0) + Math.sin(k * 2.5) * 3.6;
        for (let x = Math.round(innerX); x <= Math.round(outerX); x++) {
          const strata = Math.sin((y - x * 0.08) * 0.36) * 0.20 + Math.sin(y * 0.9) * 0.06;
          const crack = (vn(x * 0.42 + 4, y * 0.14) - 0.5) * 0.24;
          let lum = 0.46 + strata + crack;
          if (y < 41) lum = 0.76 + crack * 0.5;
          if (x < innerX + 7) lum -= 0.28;
          setRock(x, y, lum, y < 84 && x >= innerX + 6);
        }
      }
      // Thin graceful spanning natural sandstone arch bridge
      for (let x = 44; x <= 120; x++) {
        const u = (x - 82) / 38;
        const topY = 46 + u * u * 8.4 + Math.sin(x * 0.20) * 1.4;
        const thick = 10.2 + u * u * 16.0;
        for (let y = Math.round(topY); y <= Math.round(topY + thick); y++) {
          const v = (y - topY) / thick;
          const n = (vn(x * 0.3, y * 0.35) - 0.5) * 0.22;
          let lum = 0.54 - v * 0.40 + n;
          if (v < 0.18) lum = 0.80 + n * 0.4;
          else if (v > 0.78) lum = 0.16;
          else if (Math.abs(u) > 0.6 && (y % 8 === 0)) lum -= 0.20;
          setRock(x, y, lum, v < 0.52);
        }
      }
      // Base connecting shadow rocks
      ell(49, 129, 26, 9.2, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.32, y * 0.32) - 0.5) * 0.22;
        return at(CAN, cl(0.40 - ny * 0.34 - d * 0.12 + n, 0.02, 0.68), x, y);
      });
      ell(115, 129, 26, 9.2, (x, y, nx, ny, d) => {
        const n = (vn(x * 0.32 + 2, y * 0.32) - 0.5) * 0.22;
        return at(CAN, cl(0.38 - ny * 0.34 - d * 0.12 + n, 0.02, 0.65), x, y);
      });
    }, OUT);
  }

  // Copy rock pixels from lay into front inside part()
  T = front;
  part(() => {
    for (let y = 116; y <= 134; y++) {
      for (let x = 31; x <= 133; x++) {
        const k = (y - 116) / 18;
        if (k > 0.72 && (x < 40 || x > 124)) continue;
        const n = (vn(x * 0.25, y * 0.25) - 0.5) * 0.22;
        let lum = 0.36 - k * 0.22 + n;
        if (Math.abs(x - 82) < 22 && y < 121) lum -= 0.16;
        T[y * S + x] = at(CAN, cl(lum, 0.02, 0.65), x, y);
        touch(x, y, x, y);
      }
    }
    for (let y = 34; y <= 134; y++) {
      const k = (y - 34) / 100;
      const innerX = 63 - Math.sin(k * 2.1) * 7.8 + (y > 102 ? (y - 102) * 0.25 : 0);
      const outerX = 27 + (k < 0.2 ? (0.2 - k) * 32 : 0) - Math.sin(k * 2.4) * 3.6;
      touch(Math.floor(outerX), y, Math.ceil(innerX), y);
      for (let x = Math.round(outerX); x <= Math.round(innerX); x++) {
        const strata = Math.sin((y + x * 0.08) * 0.36) * 0.20 + Math.sin(y * 0.9) * 0.06;
        const crack = (vn(x * 0.42, y * 0.14) - 0.5) * 0.24;
        let lum = 0.48 + strata + crack;
        if (y < 43) lum = 0.78 + crack * 0.5;
        if (x > innerX - 7) lum -= 0.28;
        const lv = cl(lum, 0.02, 0.94);
        T[y * S + x] = at(CAN, lv, x, y);
        if (y < 88 && x <= innerX - 6) { rockMask[y * S + x] = 1; rockVal[y * S + x] = Math.round(lv * 255); }
      }
    }
    for (let y = 32; y <= 134; y++) {
      const k = (y - 32) / 102;
      const innerX = 101 + Math.sin(k * 2.2) * 7.8 - (y > 102 ? (y - 102) * 0.25 : 0);
      const outerX = 137 - (k < 0.2 ? (0.2 - k) * 32 : 0) + Math.sin(k * 2.5) * 3.6;
      touch(Math.floor(innerX), y, Math.ceil(outerX), y);
      for (let x = Math.round(innerX); x <= Math.round(outerX); x++) {
        const strata = Math.sin((y - x * 0.08) * 0.36) * 0.20 + Math.sin(y * 0.9) * 0.06;
        const crack = (vn(x * 0.42 + 4, y * 0.14) - 0.5) * 0.24;
        let lum = 0.46 + strata + crack;
        if (y < 41) lum = 0.76 + crack * 0.5;
        if (x < innerX + 7) lum -= 0.28;
        const lv = cl(lum, 0.02, 0.94);
        T[y * S + x] = at(CAN, lv, x, y);
        if (y < 86 && x >= innerX + 6) { rockMask[y * S + x] = 1; rockVal[y * S + x] = Math.round(lv * 255); }
      }
    }
    for (let x = 44; x <= 120; x++) {
      const u = (x - 82) / 38;
      const topY = 46 + u * u * 8.4 + Math.sin(x * 0.20) * 1.4;
      const thick = 10.2 + u * u * 16.0;
      touch(x, Math.floor(topY), x, Math.ceil(topY + thick));
      for (let y = Math.round(topY); y <= Math.round(topY + thick); y++) {
        const v = (y - topY) / thick;
        const n = (vn(x * 0.3, y * 0.35) - 0.5) * 0.22;
        let lum = 0.54 - v * 0.40 + n;
        if (v < 0.18) lum = 0.80 + n * 0.4;
        else if (v > 0.78) lum = 0.16;
        else if (Math.abs(u) > 0.6 && (y % 8 === 0)) lum -= 0.20;
        const lv = cl(lum, 0.02, 0.94);
        T[y * S + x] = at(CAN, lv, x, y);
        if (v < 0.52) { rockMask[y * S + x] = 1; rockVal[y * S + x] = Math.round(lv * 255); }
      }
    }
    ell(49, 129, 26, 9.2, (x, y, nx, ny, d) => {
      const n = (vn(x * 0.32, y * 0.32) - 0.5) * 0.22;
      return at(CAN, cl(0.40 - ny * 0.34 - d * 0.12 + n, 0.02, 0.68), x, y);
    });
    ell(115, 129, 26, 9.2, (x, y, nx, ny, d) => {
      const n = (vn(x * 0.32 + 2, y * 0.32) - 0.5) * 0.22;
      return at(CAN, cl(0.38 - ny * 0.34 - d * 0.12 + n, 0.02, 0.65), x, y);
    });
  }, OUT);
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sunX = 36 + (t / N) * 96;
    g.fill(0);
    T = g;

    // Back mist drifting slowly through the canyon chasm behind cliffs
    part(() => {
      for (let i = 0; i < 6; i++) {
        const p = (t / N + i / 6) % 1;
        const mx = 48 + p * 68;
        const my = 96 + Math.sin(p * TAU + i) * 5.2;
        ell(mx, my, 16, 6.4, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.25 + i, y * 0.25) - 0.5) * 0.22;
          return at(MIST, cl(0.68 - ny * 0.36 - d * 0.16 + n, 0.1, 0.99), x, y);
        });
      }
    }, C("#b6cde2"));

    // Composite canyon rock structure
    for (let i = 0; i < front.length; i++) if (front[i]) g[i] = front[i];

    // Soft shifting warm golden sun patch gliding across cliff faces & bridge crest
    for (let y = 32; y <= 88; y++) {
      const row = y * S;
      for (let x = 26; x <= 138; x++) {
        const i = row + x;
        if (!rockMask[i]) continue;
        const dist = Math.abs(x - sunX);
        if (dist < 18) {
          const boost = (1 - dist / 18) * 0.26;
          g[i] = at(CAN, cl(rockVal[i] / 255 + boost, 0.1, 0.99), x, y);
        }
      }
    }

    // Foreground wispy mist ribbon gliding calmly across chasm floor
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = (t / N + i / 4 + 0.15) % 1;
        const mx = 56 + p * 52;
        const my = 109 + Math.cos(ph + i * 1.6) * 3.4;
        ell(mx, my, 13.8, 5.2, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.28 + i * 2, y * 0.28) - 0.5) * 0.22;
          return at(MIST, cl(0.72 - ny * 0.36 - d * 0.16 + n, 0.12, 0.99), x, y);
        });
      }
    }, C("#b6cde2"));

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canyon_stone_bridge_hi;
},
function(){
const meteor_impact_basin_hi = (() => {
  // 隕石クレーター盆地　12fps・48コマ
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

  const SOIL = R("#38191a", "#5c2824", "#843d30", "#ab583e", "#cf7b52", "#eaab7a");
  const MET = R("#262f46", "#3d4d6b", "#5d7398", "#88a4c8");
  const GLOW = R("#2578b8", "#48b6ec", "#96e4ff", "#daf8ff", "#ffffff");
  const OUT = C("#1e131e");

  function buildBase() {
    T = base;
    // Outer raised crater soil cutaway rim
    part(() => {
      ell(82, 100, 63, 34, (x, y, nx, ny, d) => {
        if (ny < -0.15) return 0;
        const grit = (vn(x * 0.36, y * 0.36) - 0.5) * 0.24;
        return at(SOIL, cl(0.42 - ny * 0.38 - nx * 0.12 - d * 0.10 + grit, 0.02, 0.72), x, y);
      });
      // Outer raised ejecta slope with radial debris streaks
      ell(82, 80, 63, 38, (x, y, nx, ny, d) => {
        const wob = Math.sin(nx * 5.2 + ny * 3.1) * 0.04;
        if (d + wob > 0.98) return 0;
        const ang = Math.atan2(ny, nx);
        const ejecta = Math.sin(ang * 14 + vn(x * 0.18, y * 0.18) * 2.2) * 0.12;
        const grit = (vn(x * 0.38, y * 0.38) - 0.5) * 0.24;
        let lum = 0.54 + ejecta * (d > 0.65 ? 1.0 : 0.4) + grit;
        if (d > 0.64 && d < 0.85) {
          lum += (ny < -0.18 && nx < 0.4 ? 0.22 : ny > 0.22 ? -0.14 : 0.08);
        }
        if (d > 0.86 && ny > 0.12) lum -= 0.24;
        return at(SOIL, cl(lum, 0.04, 0.96), x, y);
      });
      // Hollowed recessed crater bowl
      ell(82, 80, 39.5, 24.0, (x, y, nx, ny, d) => {
        const grit = (vn(x * 0.38, y * 0.38) - 0.5) * 0.20;
        if (d > 0.91 && ny > 0) return at(SOIL, cl(0.84 + grit, 0.6, 0.98), x, y);
        if (d > 0.82) return at(SOIL, cl(ny < 0 ? 0.14 : 0.64, 0.02, 0.82), x, y);
        if (d > 0.55) return at(SOIL, cl(0.28 + ny * 0.24 + grit, 0.02, 0.62), x, y);
        return at(SOIL, cl(0.16 + grit * 0.5, 0.0, 0.32), x, y);
      });
      // Scattered angular ejecta boulders perched along crater ridge
      const boulders = [[33, 75, 6.2, 4.4], [129, 73, 6.6, 4.6], [49, 105, 5.8, 4.0], [114, 102, 6.0, 4.2], [66, 46, 5.5, 3.8], [103, 49, 4.8, 3.4]];
      for (const [bx, by, rx, ry] of boulders) {
        ell(bx, by, rx, ry, (x, y, nx, ny, d) => {
          const n = (vn(x * 0.5, y * 0.5) - 0.5) * 0.22;
          return at(SOIL, cl(0.58 - ny * 0.44 - nx * 0.20 + n, 0.04, 0.96), x, y);
        });
      }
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

    // Soft dithered cyan-white glow cast onto crater bowl floor around meteorite
    ell(82, 82, 26, 15.5, (x, y, nx, ny, d) => {
      const bayer = BAY[((y & 3) << 2) | (x & 3)] / 16;
      const strength = (1 - d) * (0.42 + pulse * 0.42);
      if (strength < 0.22 || bayer > strength) return 0;
      return at(GLOW, cl(strength * 0.72, 0.02, 0.78), x, y);
    });

    // Embedded craggy metallic meteorite chunk with pulsing glowing energy fissures
    part(() => {
      ell(82, 78, 18.5, 15.2, (x, y, nx, ny, d) => {
        const jag = Math.sin(nx * 5.2 - ny * 3.8) * 0.09 + (vn(x * 0.28, y * 0.28) - 0.5) * 0.14;
        if (d + jag > 0.97) return 0;
        // Organic jagged glowing fissures branching from center
        const w1 = (vn(x * 0.22, y * 0.22) - 0.5) * 0.42;
        const w2 = (vn(x * 0.24 + 7, y * 0.24 - 3) - 0.5) * 0.38;
        const c1 = Math.abs(nx + ny * 0.52 + w1) < 0.085 && ny < 0.65;
        const c2 = Math.abs(nx - ny * 0.78 + 0.24 + w2) < 0.075 && nx > -0.2;
        const c3 = Math.hypot(nx * 1.15 + w1 * 0.35, ny * 1.15 + w2 * 0.35) < 0.25;
        if (c1 || c2 || c3) {
          const core = c3 ? 0.68 + pulse * 0.32 : 0.42 + pulse * 0.48;
          return at(GLOW, cl(core, 0.28, 0.99), x, y);
        }
        const n = (vn(x * 0.4, y * 0.4) - 0.5) * 0.26;
        let lum = 0.52 - ny * 0.44 - nx * 0.20 + n;
        if (pulse > 0.45 && d < 0.68) lum += 0.16;
        return at(MET, cl(lum, 0.04, 0.96), x, y);
      });
    }, C("#182032"));

    // Fine warm sand dust motes drifting across the crater rim
    const dusts = [
      [31, 56, 0.00], [128, 52, 0.32], [54, 44, 0.66], [108, 60, 0.50],
      [42, 88, 0.18], [130, 90, 0.82], [72, 108, 0.41], [95, 38, 0.75],
    ];
    for (const [dx0, dy0, off] of dusts) {
      const p = (t / N + off) % 1;
      const w = Math.sin(p * Math.PI);
      if (w < 0.25) continue;
      const mx = Math.round(dx0 + Math.sin(p * TAU) * 7.2);
      const my = Math.round(dy0 - p * 11.5);
      dot(mx, my, w > 0.6 ? SOIL[5] : SOIL[4]);
      if (w > 0.7) dot(mx + 1, my, SOIL[4]);
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteor_impact_basin_hi;
},
function(){
const vine_terrace_ruin_hi = (() => {
  // 苔むす段丘遺跡　12fps・48コマ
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

  const STN = R("#4d504e", "#727570", "#999b94", "#bebfb6", "#dfdfd6", "#f4f3ea");
  const SOIL = R("#382820", "#583e2f", "#785742");
  const MOSS = R("#112d1d", "#1c4d2d", "#2c743c", "#4aa64c", "#7cce62", "#b4ec86");
  const POLL = R("#d49e2a", "#ffd84c", "#fff8a8");
  const OUT = C("#191d22");

  function drawTerrace(x0, y0, x1, y1, topH) {
    part(() => {
      touch(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / (x1 - x0);
          const grit = (vn(x * 0.35, y * 0.35) - 0.5) * 0.16;
          if (y < y0 + topH) {
            const topV = (y - y0) / topH;
            let lum = 0.86 - topV * 0.16 - u * 0.14 + grit;
            if (y === y0) lum = 0.96;
            else if (y === y0 + topH - 1) lum = 0.62;
            dot(x, y, at(STN, cl(lum, 0.25, 0.99), x, y));
          } else {
            const row = Math.floor((y - y0 - topH) / 8);
            const off = (row & 1) * 10;
            const bx = Math.floor((x - x0 + off) / 20);
            const mortar = ((y - y0 - topH) % 8 === 7) || ((x - x0 + off) % 20 === 19);
            const tint = (hash(bx + row * 7, row * 11) - 0.5) * 0.22;
            let lum = mortar ? 0.18 : 0.56 - u * 0.24 + tint + grit;
            if (y === y1) lum -= 0.18;
            if (x > x1 - 7) lum -= 0.14;
            dot(x, y, at(STN, cl(lum, 0.04, 0.94), x, y));
          }
        }
      }
    }, OUT);
  }

  function drawColumn(cx, baseY, h, hw, broken) {
    part(() => {
      for (let y = baseY - h; y <= baseY; y++) {
        const k = y - (baseY - h);
        for (let dx = -hw; dx <= hw; dx++) {
          if (broken && k < 7 && dx > k - 2) continue;
          const u = dx / hw;
          // Fluted vertical column grooves
          const flute = Math.sin(u * Math.PI * 2.5) * 0.12;
          let lum = 0.68 - u * 0.34 + flute;
          if (k === 0 || y === baseY) lum = 0.92;
          dot(cx + dx, y, at(STN, cl(lum, 0.08, 0.98), cx + dx, y));
        }
      }
      // Carved stone base pedestal
      for (let y = baseY + 1; y <= baseY + 5; y++) {
        for (let dx = -hw - 3; dx <= hw + 3; dx++) {
          dot(cx + dx, y, at(STN, cl(0.68 - (dx / (hw + 3)) * 0.32 - (y - baseY) * 0.08, 0.1, 0.94), cx + dx, y));
        }
      }
    }, OUT);
  }

  function buildBase() {
    T = base;
    // Soil cutaway strip beneath lowest terrace
    part(() => {
      for (let y = 130; y <= 135; y++) {
        for (let x = 26; x <= 138; x++) {
          const n = (vn(x * 0.4, y * 0.4) - 0.5) * 0.3;
          dot(x, y, at(SOIL, cl(0.54 - (y - 130) * 0.1 + n, 0.06, 0.92), x, y));
        }
      }
    }, OUT);

    // Three stepped ancient stone terraces
    drawTerrace(24, 104, 140, 131, 9);
    drawTerrace(35, 80, 129, 105, 9);
    drawTerrace(48, 57, 116, 81, 9);

    // Center mossy stone staircase descending all 3 tiers
    part(() => {
      for (let s = 0; s < 11; s++) {
        const sy = 61 + s * 6.5;
        for (let x = 69; x <= 95; x++) {
          const u = (x - 82) / 13;
          const n = (vn(x * 0.4, sy * 0.4) - 0.5) * 0.14;
          dot(x, sy, at(STN, cl(0.92 - Math.abs(u) * 0.12 + n, 0.5, 0.99), x, Math.round(sy)));
          dot(x, sy + 1, at(STN, cl(0.76 - u * 0.12 + n, 0.4, 0.94), x, Math.round(sy + 1)));
          dot(x, sy + 2, at(STN, cl(0.50 - u * 0.14 + n, 0.2, 0.80), x, Math.round(sy + 2)));
          dot(x, sy + 3, at(STN, cl(0.28 + n, 0.08, 0.55), x, Math.round(sy + 3)));
          dot(x, sy + 4, at(STN, cl(0.20 + n, 0.04, 0.45), x, Math.round(sy + 4)));
        }
      }
      // Side balustrade bevel strips
      for (let y = 61; y <= 130; y++) {
        dot(67, y, STN[4]); dot(68, y, STN[3]);
        dot(96, y, STN[2]); dot(97, y, STN[1]);
      }
    }, OUT);

    // Broken fluted white stone columns on top terrace
    drawColumn(59, 55, 29, 5, false);
    drawColumn(105, 55, 21, 5, true);

    // Fallen broken column drum resting on middle terrace
    part(() => {
      for (let x = 97; x <= 119; x++) {
        for (let y = 74; y <= 82; y++) {
          const v = (y - 74) / 8;
          const flute = Math.sin(v * Math.PI * 2.5) * 0.12;
          dot(x, y, at(STN, cl(0.86 - v * 0.64 + flute, 0.1, 0.98), x, y));
        }
      }
      ell(97, 78, 2.2, 4, (x, y, nx, ny, d) => at(STN, cl(0.56 - ny * 0.2, 0.2, 0.8), x, y));
    }, OUT);

    // Lush thick jungle moss draping over terrace lips
    const patches = [
      [27, 105, 36], [102, 105, 36], [38, 81, 27], [98, 81, 28],
      [51, 58, 21], [94, 58, 19],
    ];
    part(() => {
      for (const [mx, my, mw] of patches) {
        for (let i = 0; i < mw; i++) {
          const drop = 5 + Math.round(vn((mx + i) * 0.35, my * 0.3) * 7.5);
          for (let j = -1; j < drop; j++) {
            const v = j / Math.max(1, drop);
            const n = (vn((mx + i) * 0.45, (my + j) * 0.45) - 0.5) * 0.26;
            dot(mx + i, my + j, at(MOSS, cl(0.84 - v * 0.68 + n, 0.06, 0.98), mx + i, my + j));
          }
        }
      }
    }, C("#102418"));
  }

  buildBase();
  T = g;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 2.2;
    g.set(base);
    T = g;

    // Hanging swaying vines with distinct tiny leaves down terrace walls
    const vines = [
      [40, 107, 21, 1], [58, 83, 18, -1], [116, 107, 22, 1],
      [108, 83, 20, -1], [64, 60, 16, 1], [100, 60, 17, -1],
    ];
    for (const [vx, vy, vl, dir] of vines) {
      for (let j = 0; j < vl; j++) {
        const dx = j > 4 ? Math.round(((j - 4) / vl) * sway * dir) : 0;
        const x = vx + dx, y = vy + j;
        dot(x, y, j % 2 === 0 ? MOSS[3] : MOSS[2]);
        dot(x + 1, y, MOSS[1]);
        if (j % 5 === 2) {
          dot(x + 2, y, MOSS[4]); dot(x + 3, y, MOSS[5]);
          dot(x - 1, y + 1, MOSS[4]);
        }
      }
    }

    // Tiny glowing golden pollen motes rising gracefully near stone step corners
    const motes = [
      [63, 118, 0.00], [102, 116, 0.30], [72, 92, 0.55],
      [94, 70, 0.78], [50, 99, 0.15], [112, 94, 0.63],
    ];
    for (const [mx0, my0, off] of motes) {
      const p = (t / N + off) % 1;
      const w = Math.sin(p * Math.PI);
      if (w < 0.2) continue;
      const mx = Math.round(mx0 + Math.sin(p * TAU + off * 7) * 5.2);
      const my = Math.round(my0 - p * 26);
      dot(mx, my, w > 0.55 ? POLL[2] : POLL[1]);
      if (w > 0.7) {
        dot(mx + 1, my, POLL[1]); dot(mx, my + 1, POLL[0]);
      }
    }

    px.set(g);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vine_terrace_ruin_hi;
}
]);
