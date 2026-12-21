window.pixelBatch("2011-hi",[
function(){
const stalactite_hi = (() => {
  // 鍾乳石　12fps・54コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_STONE = makeRamp(["#493542", "#6e5157", "#9a7467", "#c49c7e", "#e3c49d", "#f4e1c2", "#fff8ea"], 12);
  const R_DROP = makeRamp(["#0f4264", "#157294", "#24b5b8", "#8cebf2", "#e8ffff", "#ffffff"], 8);
  const OUT_D = hex("#26192a"), OUT_M = hex("#4c3541"), OUT_L = hex("#7d5f5b");
  const WHITE = hex("#fffdf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Joined milky limestone cluster with 4 varied icicle tips hanging from top edge
  function stoneSDF(x, y) {
    const ridge = Math.max(cap(x, y, 22, 26, 138, 25, 11.0, 9.0), 17 - y + (snoise(x * 0.14, 0.5) - 0.5) * 4.5);
    const s1 = cap(x, y, 36, 28, 39, 98, 13.5, 2.5);
    const s2 = cap(x, y, 76, 28, 79, 121, 16.5, 2.8);
    const s3 = cap(x, y, 108, 28, 106, 88, 11.5, 2.2);
    const s4 = cap(x, y, 129, 27, 127, 65, 8.8, 2.0);
    const ripple = (snoise(x * 0.15, y * 0.08) - 0.5) * 2.4;
    return smin(smin(smin(ridge, s1, 8.0), s2, 9.0), smin(s3, s4, 7.0), 7.0) + ripple;
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 12; y < 140; y++) {
    for (let x = 10; x < S - 10; x++) {
      const d = stoneSDF(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = stoneSDF(x + 1, y) - stoneSDF(x - 1, y), gy = stoneSDF(x, y + 1) - stoneSDF(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 14, 0, 1), 0.72), 0.15, 1);
      const nx = (gx / gl) * (1 - clamp(-d / 16, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 16, 0, 0.55));
      const nl = Math.hypot(nx, ny, nz) || 1;
      const diff = clamp((-0.46 * nx - 0.48 * ny + 0.74 * nz) / nl, 0, 1);
      // Mineral vertical drip striations & calcite sheen
      const streak = Math.sin(x * 0.48 + snoise(x * 0.12, y * 0.06) * 2.8) * 0.12;
      const rings = Math.sin(y * 0.32 + snoise(x * 0.18, y * 0.18) * 1.4) * 0.06;
      const wet = Math.max(0, 1 - Math.abs(nx + 0.45) * 2.4) * 0.24 * (y < 105 ? 1 : 0.6);
      const dit = BAYER[y & 3][x & 3] / 16;
      const val = clamp(0.18 + diff * 0.64 + streak + rings + wet - (y < 23 ? 0.08 : 0), 0, 1);
      base[idx] = shade(R_STONE, val, dit);
    }
  }
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 34 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawDrop(cx, cy, sx, sy) {
    const rx = Math.max(1.5, 5.2 * sx), ry = Math.max(1.5, 7.2 * sy);
    const ix = Math.ceil(rx) + 2, iy = Math.ceil(ry) + 2;
    for (let j = -iy; j <= iy; j++) for (let i = -ix; i <= ix; i++) {
      // Teardrop profile: pinched at top, plump at bottom
      const v = j / ry;
      const taper = 0.72 + 0.34 * clamp(v, -1, 1);
      const u = i / (rx * Math.max(0.35, taper));
      const d = Math.hypot(u, v);
      if (d > 1 + 1.1 / Math.max(rx, ry)) continue;
      if (d > 1) { plot(Math.round(cx + i), Math.round(cy + j), R_DROP[0]); continue; }
      const spec = Math.hypot(u + 0.32, v + 0.25) < 0.32;
      const botGlow = Math.hypot(u, v - 0.55) < 0.42;
      const col = spec ? WHITE : botGlow ? R_DROP[5] : d > 0.75 ? R_DROP[1] : R_DROP[3];
      plot(Math.round(cx + i), Math.round(cy + j), col);
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 54;
    const fill = pulse(t, 2, 29, 42, 43);
    if (fill > 0.1) {
      const fall = Math.max(0, t - 33);
      const scale = 1 - pulse(t, 37, 43, 44, 45);
      const dy = Math.round(fall * fall * 0.24);
      const cy = 123 + fill * 5.0 + dy;
      if (cy < 149) drawDrop(79, cy, (0.38 + fill * 0.62) * scale, fill * scale);
    }
    if (t >= 21 && t <= 25) {
      const r = t === 23 ? 3 : 2;
      for (let i = -r; i <= r; i++) {
        plot(73 + i, 64, WHITE); plot(73, 64 + i, WHITE);
        plot(35 + i, 56, WHITE); plot(35, 56 + i, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stalactite_hi;
},
function(){
const pitfall_hi = (() => {
  // 落とし穴　12fps・54コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_DIRT = makeRamp(["#1a1019", "#341b25", "#5a2b27", "#84412c", "#ae5a2d", "#d47c37", "#efaa53", "#ffd98c"], 14);
  const OUT_D = hex("#20121e"), OUT_M = hex("#4c2625"), OUT_L = hex("#8a4b2f");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const cx = 80, cy = 80;
  function rimSDF(x, y) {
    const dx = x - cx, dy = y - cy;
    const ang = Math.atan2(dy, dx);
    const jagged = 0.08 * Math.sin(ang * 5 + 0.5) + 0.05 * Math.cos(ang * 9 - 1.1) + 0.04 * (snoise(Math.cos(ang) * 3.5 + 2, Math.sin(ang) * 3.5 + 2) - 0.5);
    return Math.hypot(dx / (66 * (1 + jagged)), dy / (43 * (1 + jagged))) - 1;
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 16; y < S - 16; y++) for (let x = 8; x < S - 8; x++) {
    const od = rimSDF(x, y);
    if (od > 0) continue;
    const idx = y * S + x; occ[idx] = 1;
    const dit = BAYER[y & 3][x & 3] / 16;
    const dx = x - cx, dy = y - cy;
    const ang = Math.atan2(dy, dx);
    const jit = 0.07 * Math.sin(ang * 6 - 0.4) + 0.05 * Math.cos(ang * 11 + 0.8);
    // Inner pit mouth slightly smaller than outer dirt lip
    const id = Math.hypot(dx / (54 * (1 + jit)), dy / (33 * (1 + jit)));
    const rock = (snoise(x * 0.16, y * 0.22) - 0.5) * 0.22 + (hash2(x, y) - 0.5) * 0.06;

    if (id < 1.0) {
      // Deep descending hole interior with layered earthen wall strata on back/top side!
      const wallDepth = Math.hypot(dx / 52, (dy - 14) / 30);
      const isAbyss = Math.hypot(dx / 38, (dy - 13) / 18) < 1.0;
      if (isAbyss) {
        base[idx] = shade(R_DIRT, clamp(0.02 + rock * 0.15, 0, 0.14), dit);
      } else {
        const strata = Math.sin(y * 0.55 + snoise(x * 0.12, y * 0.12) * 2.2) * 0.12;
        const backLit = dy < 6 ? 0.36 : 0.22;
        const val = clamp(backLit * clamp(wallDepth * 0.9, 0.2, 1.0) + strata + rock * 0.5 - Math.max(0, 1 - id) * 0.25, 0.04, 0.66);
        base[idx] = shade(R_DIRT, val, dit);
      }
    } else {
      // Raised broken earthen lip surrounding the hole
      const lipT = clamp((id - 1.0) / 0.26, 0, 1);
      const bevel = Math.sin(lipT * Math.PI);
      const sun = dy > 0 ? 0.18 : -0.02;
      const crack = Math.abs(Math.sin(ang * 13 + snoise(x * 0.14, y * 0.14) * 1.5)) < 0.08 ? -0.22 : 0;
      const val = clamp(0.46 + bevel * 0.28 + sun + rock + crack, 0.18, 0.96);
      base[idx] = shade(R_DIRT, val, dit);
    }
  }
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] ? OUT_D : y < 64 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawClod(px, py, s) {
    const r = 4.8 * s; if (r < 0.9) return;
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const d = Math.hypot(i * 0.95, j * 1.1) / r;
      if (d > 1.2) continue;
      plot(Math.round(px + i), Math.round(py + j), d > 1.0 ? OUT_D : i + j < 0 ? R_DIRT[10] : R_DIRT[6]);
    }
  }
  function drawDust(px, py, r) {
    for (let i = -r; i <= r; i++) {
      plot(Math.round(px + i), Math.round(py), R_DIRT[8]);
      plot(Math.round(px), Math.round(py + i), R_DIRT[7]);
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 54;
    for (const [sx, sy, delay, dir] of [[56, 56, 6, 1], [104, 58, 24, -1], [44, 68, 37, 1]]) {
      const a = (t + 54 - delay) % 54;
      if (a > 17) continue;
      const s = pulse(a, -1, 4, 11, 16);
      const px = sx + dir * a * 0.68;
      const py = sy + a * a * 0.14;
      drawClod(px, py, s);
      if (a >= 7 && a < 14) drawDust(sx + dir * 2, sy + a * 1.8, 2);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pitfall_hi;
},
function(){
const icefloe_hi = (() => {
  // 浮氷　12fps・60コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_TOP = makeRamp(["#5ebce8", "#8cdcf8", "#b9f1ff", "#e2fcff", "#fffef8"], 10);
  const R_SIDE = makeRamp(["#15336c", "#1e569e", "#2d83cf", "#5bb8f2", "#a5e8ff"], 12);
  const OUT_D = hex("#182746"), OUT_M = hex("#26497a"), OUT_L = hex("#5b94c4");
  const WHITE = hex("#ffffff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Polygonal ice floe silhouette (oblique top slab + thick vertical icy sides)
  const poly = [[28, 66], [48, 46], [88, 38], [124, 50], [136, 70], [116, 94], [64, 98], [32, 86]];
  function inPoly(px, py) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      const inter = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
      if (inter) inside = !inside;
    }
    return inside;
  }
  function distEdge(px, py) {
    let best = 999;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const ax = poly[j][0], ay = poly[j][1], bx = poly[i][0], by = poly[i][1];
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      best = Math.min(best, Math.hypot(px - (ax + vx * t), py - (ay + vy * t)));
    }
    return best;
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const thick = 26;
  // Fill thick vertical icy cliff underside first, then flat snow-rimmed top face
  for (let y = 32; y < 134; y++) {
    for (let x = 22; x < 142; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const isTop = inPoly(x, y);
      if (isTop) {
        const idx = y * S + x; occ[idx] = 1;
        const ed = distEdge(x, y);
        const frost = (snoise(x * 0.14, y * 0.18) - 0.5) * 0.18;
        const rimSnow = clamp((6.5 - ed) / 6.5, 0, 1) * 0.38;
        const crack = Math.abs(Math.sin((x - 70) * 0.18 + snoise(x * 0.1, y * 0.1) * 3.0)) < 0.05 && ed > 5 && x > 62 && x < 118 && y > 54 && y < 90;
        const val = clamp(0.45 + (1 - (y - 38) / 64) * 0.25 + frost + rimSnow - (crack ? 0.42 : 0), 0.12, 1.0);
        base[idx] = shade(R_TOP, val, dit);
      } else {
        // Check if extruded downward from top polygon (visible vertical front wall)
        let hOff = -1;
        for (let k = 1; k <= thick; k++) {
          if (inPoly(x, y - k)) { hOff = k; break; }
        }
        if (hOff > 0) {
          const idx = y * S + x; occ[idx] = 1;
          // Faceted vertical crystalline cracks & blue underwater depth gradient
          const facet = Math.sin(x * 0.22 + (snoise(x * 0.08, 0.2) - 0.5) * 1.6) * 0.18;
          const vCrack = Math.abs(Math.sin(x * 0.19 + y * 0.04 + snoise(x * 0.1, y * 0.1))) < 0.06;
          const depth = hOff / thick;
          const rightSide = x > 110 ? -0.18 : 0;
          const val = clamp(0.76 - depth * 0.62 + facet + rightSide + (vCrack ? 0.22 : 0), 0.06, 0.96);
          base[idx] = shade(R_SIDE, val, dit);
        }
      }
    }
  }
  const out = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { out[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      out[i] = occ[i - S] && !occ[i + S] || y > 106 ? OUT_D : y < 58 ? OUT_L : OUT_M;
  }
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);

  function blitRot(ang, dy) {
    const pivX = 80, pivY = 82;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.54) + 2;
    const mx = Math.round(pivX + co * cx - si * cy), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - pivX;
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const ang = t * Math.PI / 30;
    const bob = Math.round(3.0 * Math.sin(ang));
    const inc = 0.08 * Math.cos(ang);
    blitRot(inc, bob);
    // Diagonal gleaming light sweep across icy top face
    const a = pulse(t, 7, 17, 25, 37);
    if (a > 0) {
      const gx = 48 + (t - 7) * 2.1;
      const gy = 68 + bob + (gx - 80) * inc;
      for (let j = -14; j <= 14; j++) {
        const yy = Math.round(gy + j);
        const xx = Math.round(gx - j * 0.6);
        const hw = Math.round(a * 4.5);
        for (let i = -hw; i <= hw; i++) {
          const tx = xx + i, ty = yy;
          if (tx >= 0 && tx < S && ty >= 0 && ty < S && data[ty * S + tx]) {
            if (inPoly(tx, ty - bob)) plot(tx, ty, WHITE);
          }
        }
      }
    }
    if (t >= 31 && t < 37) {
      const r = t === 34 ? 5 : 2;
      for (let i = -r; i <= r; i++) { plot(108 + i, 56 + bob, WHITE); plot(108, 56 + bob + i, WHITE); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icefloe_hi;
},
function(){
const tumbleweed_hi = (() => {
  // 回転草　12fps・60コマ
  const S = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = [
    hex("#3a212e"), hex("#632f21"), hex("#8c4a24"),
    hex("#b56d2a"), hex("#d89436"), hex("#f5c252"), hex("#ffeb8a")
  ];

  // Deterministic pseudo-random generator
  let seed = 42421;
  function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }

  // Pre-build tangled 3D-like dry crisscrossing twigs (wild bush structure, open gaps!)
  const twigs = [];
  for (let i = 0; i < 84; i++) {
    const z = (i / 84); // 0=deep shadow back, 1=bright sunny front
    const r = 10 + rnd() * 36;
    const a0 = rnd() * Math.PI * 2;
    const sweep = (rnd() > 0.5 ? 1 : -1) * (0.9 + rnd() * 2.1);
    const ex = 0.35 + rnd() * 0.90;
    const ey = 0.45 + rnd() * 0.70;
    const rot = rnd() * Math.PI;
    const w = rnd() > 0.72 ? 2 : 1;
    const ox = (rnd() - 0.5) * 32, oy = (rnd() - 0.5) * 32;
    const poke = rnd() > 0.65 ? (7 + rnd() * 14) : 0;
    twigs.push({ z, r, a0, sweep, ex, ey, rot, w, ox, oy, poke });
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawSeg(x0, y0, x1, y1, col, outCol, w) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = Math.round(x0 + (x1 - x0) * f);
      const py = Math.round(y0 + (y1 - y0) * f);
      if (w >= 2) {
        plot(px, py + 1, outCol); plot(px + 1, py + 1, outCol);
        plot(px, py, col); plot(px + 1, py, col);
      } else {
        plot(px, py + 1, outCol);
        plot(px, py, col);
      }
    }
  }

  // Pre-render crisp circular tangled twig sprite once at init
  const baseBuf = new Uint32Array(S * S);
  {
    const saveData = data;
    // Draw directly into data, then copy out
    const cx = 80, cy = 80;
    for (const tw of twigs) {
      const shadeIdx = Math.min(6, Math.max(1, Math.round(1 + tw.z * 4.5)));
      const col = P[shadeIdx];
      const outCol = P[Math.max(0, shadeIdx - 2)];
      const co = Math.cos(tw.rot), si = Math.sin(tw.rot);
      const segs = 16;
      let px0 = 0, py0 = 0;
      for (let k = 0; k <= segs; k++) {
        const ang = tw.a0 + tw.sweep * (k / segs);
        const rr = tw.r + (k === segs ? tw.poke : 0);
        const lx = Math.cos(ang) * rr * tw.ex;
        const ly = Math.sin(ang) * rr * tw.ey;
        const px = cx + tw.ox + lx * co - ly * si;
        const py = cy + tw.oy + lx * si + ly * co;
        if (k > 0) drawSeg(px0, py0, px, py, col, outCol, tw.w);
        px0 = px; py0 = py;
      }
    }
    baseBuf.set(data);
    data.fill(0);
  }

  // Measure bbox for fast rotation
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (baseBuf[y * S + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) px.set(baseBuf.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const hop = Math.abs(Math.sin(a * 2.5));
    const dy = Math.round(-7.5 * hop);
    const co = Math.cos(a), si = Math.sin(a);
    const pivX = 80, pivY = 80;
    const rad = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const my = pivY + dy;
    for (let ty = my - rad; ty <= my + rad; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyp = ty - (pivY + dy);
      for (let tx = pivX - rad; tx <= pivX + rad; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxp = tx - pivX;
        const sx = Math.round(co * dxp + si * dyp + pivX - x0);
        const sy = Math.round(-si * dxp + co * dyp + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
          const c = px[sy * w + sx];
          if (c) data[ty * S + tx] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tumbleweed_hi;
},
function(){
const cattail_plain_hi = (() => {
  // ガマの穂　12fps・72コマ
  const S = 160;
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
  const R_HEAD = makeRamp(["#31161e", "#542222", "#7c3823", "#a85627", "#cf7b34", "#f0a952"], 12);
  const R_LEAF = makeRamp(["#15332d", "#245531", "#3e7e2b", "#6ba82d", "#9fd03a", "#cbe862"], 10);
  const OUT_D = hex("#1b221e"), OUT_M = hex("#362022"), OUT_L = hex("#264d2d");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderPart(sdf, shadeFn, outBrown = false) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 4; y < S - 4; y++) for (let x = 4; x < S - 4; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 8, 0, 1), 0.72), 0.18, 1);
      const nx = (gx / gl) * 0.7, ny = (gy / gl) * 0.7;
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.45 * nx - 0.45 * ny + 0.76 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = outBrown ? OUT_M : y < 80 ? OUT_L : OUT_D;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Curved slender green sword leaves (back, left, right)
  function curvedBladeSDF(x, y, bx, by, tx, ty, bend, wBase) {
    let best = 99;
    const segs = 14;
    let px0 = bx, py0 = by;
    for (let k = 1; k <= segs; k++) {
      const f = k / segs;
      const px = bx + (tx - bx) * f + Math.sin(f * Math.PI) * bend;
      const py = by + (ty - by) * f;
      const r0 = wBase * (1 - (k - 1) / segs * 0.92);
      const r1 = wBase * (1 - f * 0.92);
      best = Math.min(best, cap(x, y, px0, py0, px, py, r0, r1));
      px0 = px; py0 = py;
    }
    return best;
  }

  const backLeaf = renderPart(
    (x, y) => curvedBladeSDF(x, y, 81, 140, 108, 46, -6, 4.6),
    (x, y, d, diff, dit) => shade(R_LEAF, 0.22 + diff * 0.60, dit)
  );
  const stalkSp = renderPart(
    (x, y) => {
      const tip = cap(x, y, 80, 14, 80, 32, 1.0, 1.6);
      const head = cap(x, y, 80, 34, 80, 74, 9.2, 9.2);
      const stem = cap(x, y, 80, 74, 80, 140, 2.7, 3.6);
      return Math.min(tip, Math.min(head, stem));
    },
    (x, y, d, diff, dit) => {
      if (y >= 26 && y <= 82 && Math.abs(x - 80) <= 10.2) {
        if (y < 29) return shade(R_HEAD, 0.25 + diff * 0.5, dit);
        // Velvety fuzzy cattail cylinder grain
        const cyl = clamp(1 - Math.abs(x - 76.5) / 11.5, 0, 1);
        const fuzz = (hash2(x, y) - 0.5) * 0.18;
        return shade(R_HEAD, 0.16 + cyl * 0.68 + fuzz, dit);
      }
      const ridge = x < 80 ? 0.18 : -0.05;
      return shade(R_LEAF, 0.30 + diff * 0.58 + ridge, dit);
    }, true
  );
  const leftLeaf = renderPart(
    (x, y) => curvedBladeSDF(x, y, 79, 140, 42, 42, 12, 5.4),
    (x, y, d, diff, dit) => shade(R_LEAF, 0.32 + diff * 0.62 + (Math.abs(d) < 2.2 ? 0.08 : 0), dit)
  );
  const rightLeaf = renderPart(
    (x, y) => curvedBladeSDF(x, y, 82, 140, 121, 66, -10, 5.2),
    (x, y, d, diff, dit) => shade(R_LEAF, 0.28 + diff * 0.60, dit)
  );

  function blitBend(sp, shiftFn) {
    const { x0, y0, w, h, px } = sp;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j; if (ty < 0 || ty >= S) continue;
      const dx = Math.round(shiftFn(ty));
      const dr = ty * S, sr = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[sr + i]; if (!c) continue;
        const tx = x0 + i + dx; if (tx >= 0 && tx < S) data[dr + tx] = c;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const wv = t * Math.PI / 36;
    blitBend(backLeaf, y => Math.sin(wv + 1.0) * Math.max(0, 140 - y) * 0.075);
    blitBend(stalkSp, y => Math.sin(wv) * Math.pow(Math.max(0, 140 - y), 2) / 2100);
    blitBend(leftLeaf, y => Math.sin(wv - 0.4) * Math.max(0, 140 - y) * 0.115);
    blitBend(rightLeaf, y => Math.sin(wv - 0.9) * Math.max(0, 140 - y) * 0.10);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cattail_plain_hi;
},
function(){
const stonearch_hi = (() => {
  // 石のアーチ　12fps・84コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_STONE = makeRamp(["#3e3444", "#5c5061", "#7f7380", "#a69b9e", "#cbbfb5", "#e8dccb", "#f8f0e0"], 12);
  const R_MOSS = makeRamp(["#17422e", "#226b3b", "#45a644", "#8ce052", "#cef882"], 8);
  const OUT_D = hex("#221b2c"), OUT_M = hex("#453a4c"), OUT_L = hex("#766c75");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const cx = 80, springY = 74;
  function archMask(x, y) {
    const dx = x - cx, ax = Math.abs(dx);
    // Low base pedestals
    if (y >= 122 && y <= 138 && ax >= 34 && ax <= 64) return 4;
    // Pillar capitals (impost blocks)
    if (y >= 72 && y <= 82 && ax >= 34 && ax <= 61) return 3;
    // Vertical pillars
    if (y > 82 && y < 122 && ax >= 37 && ax <= 57) return 2;
    // Upper semicircular stone voussoirs + proud central keystone
    if (y <= 78) {
      const r = Math.hypot(dx, y - springY);
      const ang = Math.atan2(y - springY, dx); // -PI..0
      const inKey = ax <= 10.5 && y >= 15 && y <= 41;
      if (inKey) return 5;
      if (r >= 37 && r <= 58) return 1;
    }
    return 0;
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 12; y < 144; y++) for (let x = 14; x < S - 14; x++) {
    const kind = archMask(x, y);
    if (!kind) continue;
    const idx = y * S + x; occ[idx] = 1;
    const dx = x - cx, dy = y - springY, ax = Math.abs(dx);
    const dit = BAYER[y & 3][x & 3] / 16;
    const grain = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (hash2(x, y) - 0.5) * 0.08;
    // Light direction from upper-left
    const sideLit = dx < 0 ? 0.14 : -0.10;
    let val = 0.52 + sideLit + grain;

    if (kind === 1) {
      // Voussoir radial stone blocks
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const sector = Math.floor(((ang + Math.PI) / Math.PI) * 9);
      const seamAng = Math.abs((((ang + Math.PI) / Math.PI) * 9) % 1);
      val += (hash2(sector, 11) - 0.5) * 0.18 + (r > 54 ? 0.16 : r < 40 ? -0.22 : 0);
      if (seamAng < 0.06 || seamAng > 0.94) val = 0.14;
      if (r < 39 && dy < 0) val -= 0.16;
    } else if (kind === 5) {
      // Proud central keystone
      val += 0.14 + (y < 20 ? 0.16 : y > 37 ? -0.22 : 0) + (ax > 8.8 ? -0.24 : 0);
    } else if (kind === 2) {
      // Stacked ashlar pillar courses
      const row = Math.floor((y - 82) / 10);
      const ry = (y - 82) % 10;
      const sx = (dx < 0 ? -dx : dx) - 37;
      val += (hash2(row, dx < 0 ? 1 : 2) - 0.5) * 0.16;
      if (ry < 1 || ry === 9) val = 0.18;
      if (sx < 2) val += 0.10;
      if (sx > 17) val -= 0.18;
      if (y < 86) val -= 0.18; // AO under capital
    } else if (kind === 3 || kind === 4) {
      // Molded impost capital / base plinth
      const top = kind === 3 ? y < 75 : y < 126;
      const bot = kind === 3 ? y > 79 : y > 134;
      val += (top ? 0.22 : bot ? -0.24 : 0.04);
      if (kind === 4 && Math.abs(ax - 49) < 1) val -= 0.18;
    }

    // Lush mossy patches on top-left shoulder, inner-right capital, left pedestal
    const m1 = Math.hypot(x - 42, y - 39) < 11.0 + snoise(x * 0.3, y * 0.3) * 4.5 && y < 48;
    const m2 = Math.hypot(x - 122, y - 75) < 7.5 + snoise(x * 0.3, y * 0.3) * 3.0;
    const m3 = Math.hypot(x - 27, y - 123) < 8.5 + snoise(x * 0.3, y * 0.3) * 3.0;
    if (m1 || m2 || m3) {
      const mTex = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.24 + (hash2(x, y) - 0.5) * 0.12;
      base[idx] = shade(R_MOSS, clamp(0.35 + (dx < 0 ? 0.22 : 0.08) + mTex, 0, 1), dit);
    } else {
      base[idx] = shade(R_STONE, clamp(val, 0.04, 0.96), dit);
    }
  }
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] || y > 130 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 84;
    for (const [start, x, y] of [[12, 57, 46], [19, 62, 43], [22, 59, 46], [46, 86, 40], [50, 91, 41]]) {
      const k = t - start;
      if (k < 0 || k > 20) continue;
      const yy = Math.round(y + k * k * 0.22);
      const xx = Math.round(x + Math.sin(k * 0.22) * 2.5);
      if (k < 15) {
        plot(xx, yy, R_STONE[7]); plot(xx + 1, yy, R_STONE[8]);
      }
      plot(xx, yy + 1, k > 15 ? R_STONE[9] : R_STONE[4]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stonearch_hi;
},
function(){
const chimney_hi = (() => {
  // 煙突　12fps・64コマ (STRICTLY OPAQUE alpha 0 or 255!)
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_BRICK = makeRamp(["#4a1d2b", "#71272e", "#9d3930", "#c45331", "#e07542", "#f6a558", "#ffd48f"], 12);
  const R_MORTAR = makeRamp(["#462a34", "#6e4d50", "#9c7c77"], 6);
  const R_SMOKE = makeRamp(["#736a84", "#9892ad", "#bebbd2", "#dcdcef", "#eff0fa", "#ffffff"], 10);
  const OUT_D = hex("#261520"), OUT_M = hex("#4c2329"), OUT_L = hex("#7d3d30");
  const FLUE = hex("#1b131d");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Crisp oblique square red-brick chimney centered lower so smoke floats nicely above!
  // Front face: x=46..98, y=72..145; Right side face: x=99..124, shearing up slightly; Crown overhangs +6px
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function drawBrickWall(x, y, face, rowH, bw, xOff, yOff, lit) {
    const dit = BAYER[y & 3][x & 3] / 16;
    const row = Math.floor((y - yOff) / rowH);
    const ry = (y - yOff) % rowH;
    const stagger = (row & 1) ? (bw >> 1) : 0;
    const col = Math.floor((x - xOff + stagger) / bw);
    const rx = ((x - xOff + stagger) % bw + bw) % bw;
    if (ry < 1 || rx < 1) return shade(R_MORTAR, lit ? 0.62 : 0.22, dit);
    const tex = (snoise(x * 0.24, y * 0.24) - 0.5) * 0.16 + (hash2(col * 17 + face * 31, row * 13) - 0.5) * 0.20;
    const bev = (ry === 1 ? 0.14 : ry === rowH - 1 ? -0.16 : 0);
    return shade(R_BRICK, clamp((lit ? 0.62 : 0.28) + tex + bev, 0.04, 0.96), dit);
  }

  for (let y = 50; y <= 146; y++) {
    for (let x = 36; x <= 130; x++) {
      // Overhanging crown cap (y=58..82)
      const topFrontY = 66, topBackY = 53;
      const inCrownTop = y >= topBackY && y < topFrontY && x >= 38 + Math.round((topFrontY - y) * 1.45) && x <= 104 + Math.round((topFrontY - y) * 1.45);
      const inCrownFront = y >= 66 && y <= 82 && x >= 38 && x <= 104;
      const sideEdge = 104 + Math.round((82 - y) * 0.0);
      const crownSideShift = y >= 66 ? 0 : (66 - y);
      const inCrownSide = y >= 55 && y <= 82 && x > 104 && x <= 123 && (y >= 66 - (x - 104) * 0.65) && (y <= 82 - (x - 104) * 0.65);

      if (inCrownTop) {
        const idx = y * S + x; occ[idx] = 1;
        const inner = y >= 57 && y <= 63 && x >= 55 + Math.round((66 - y) * 1.2) && x <= 94 + Math.round((66 - y) * 1.2);
        base[idx] = inner ? FLUE : shade(R_BRICK, 0.78 + (hash2(x, y) - 0.5) * 0.12, BAYER[y & 3][x & 3] / 16);
        continue;
      }
      if (inCrownFront) {
        const idx = y * S + x; occ[idx] = 1;
        base[idx] = drawBrickWall(x, y, 1, 8, 17, 38, 66, true);
        continue;
      }
      if (inCrownSide) {
        const idx = y * S + x; occ[idx] = 1;
        const sy = Math.round(y + (x - 104) * 0.65);
        base[idx] = drawBrickWall(x, sy, 2, 8, 13, 104, 66, false);
        continue;
      }
      // Shaft below crown (y=83..145)
      if (y >= 83 && y <= 145 && x >= 45 && x <= 98) {
        const idx = y * S + x; occ[idx] = 1;
        let col = drawBrickWall(x, y, 3, 9, 17, 45, 83, true);
        if (y < 88) col = mix(col, OUT_D, (88 - y) / 9);
        base[idx] = col;
        continue;
      }
      // Right shaft side (perspective skewed up)
      if (x > 98 && x <= 115 && y >= 83 - (x - 98) * 0.65 && y <= 145 - (x - 98) * 0.65) {
        const idx = y * S + x; occ[idx] = 1;
        const sy = Math.round(y + (x - 98) * 0.65);
        let col = drawBrickWall(x, sy, 4, 9, 11, 98, 83, false);
        if (sy < 88) col = mix(col, OUT_D, (88 - sy) / 9);
        base[idx] = col;
      }
    }
  }
  const chimneySp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { chimneySp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      chimneySp[i] = occ[i - S] && !occ[i + S] || y > 136 ? OUT_D : y < 65 ? OUT_L : OUT_M;
  }

  // Strictly opaque airy smoke puff using Bayer-dithered silhouette falloff (NO alpha<255!)
  function drawPuff(cx, cy, r, life) {
    const fade = Math.sin(Math.PI * clamp(life, 0, 1));
    const lobes = [[0, 0, 1.0], [-0.58, 0.14, 0.72], [0.56, 0.08, 0.78], [-0.22, -0.45, 0.68], [0.34, -0.38, 0.62]];
    const rad = Math.ceil(r * 1.5);
    for (let j = -rad; j <= rad; j++) {
      const ty = Math.round(cy + j); if (ty < 2 || ty >= S - 2) continue;
      for (let i = -rad; i <= rad; i++) {
        const tx = Math.round(cx + i); if (tx < 2 || tx >= S - 2) continue;
        let density = 0;
        for (let k = 0; k < lobes.length; k++) {
          const [lx, ly, lr] = lobes[k];
          const d = Math.hypot(i - lx * r, j - ly * r) / (lr * r);
          density = Math.max(density, clamp(1 - d, 0, 1));
        }
        // Dither out gently as puff expands and dissolves!
        const dit = BAYER[ty & 3][tx & 3] / 16;
        const threshold = 0.20 + (1 - fade) * 0.58;
        if (density < threshold || (density < threshold + 0.22 && dit > (density - threshold) / 0.22)) continue;
        const shadeV = clamp(0.45 + (-j / r) * 0.32 + (-i / r) * 0.16 + density * 0.18, 0, 1);
        data[ty * S + tx] = shade(R_SMOKE, shadeV, dit);
      }
    }
  }

  return function(frame = 0) {
    data.set(chimneySp);
    const t = frame % 64;
    for (let j = 1; j >= 0; j--) {
      const k = (t + j * 32) % 64;
      if (k > 61) continue;
      const life = k / 64;
      const r = 7 + 16 * Math.sin(Math.PI * life);
      const sx = 86 + (k * k) / 145 + Math.sin(k * 0.28) * 3.5;
      const sy = 52 - k * 0.62;
      drawPuff(sx, sy, r, life);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chimney_hi;
},
function(){
const doghouse_hi = (() => {
  // 犬小屋　12fps・72コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_ROOF = makeRamp(["#5b1526", "#8c1e2e", "#be2d33", "#e14a3e", "#fb7e5c", "#ffc09e"], 12);
  const R_WOOD = makeRamp(["#542720", "#824026", "#ad612f", "#d3853c", "#f0ae5d", "#ffe0a4"], 12);
  const R_TAG = makeRamp(["#8c522c", "#c48441", "#ecc072", "#ffebb5", "#fffcf0"], 8);
  const OUT_D = hex("#261422"), OUT_M = hex("#4e2124"), OUT_L = hex("#843832");
  const INSIDE = hex("#1f1624"), INSIDE_F = hex("#362b40");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Classic oblique red-roofed wooden doghouse matching doghouse_16bit (front door facing right-front!)
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 24; y <= 138; y++) {
    for (let x = 14; x <= 146; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const idx = y * S + x;

      // 1. Left sloped shingled red roof (ridge from (56,30) to (102,30), sloping down-left to (18,88) and down-right to (142,88))
      const roofLeftY = 82 - (x - 20) * 1.32;
      // Front-right gable triangle peak at (104, 30), left eave (60, 86), right eave (142, 86)
      const inLeftRoof = y >= 30 && y <= 87 && x >= 19 + Math.round((86 - y) * 0.58) && x <= 104 - Math.round((y - 30) * 0.65);
      // Wait — cleaner oblique geometry:
      // Ridge runs from (58, 30) to (96, 30); front gable centered at x=96 from x=58..134
      // Let's draw back-to-front cleanly:
      const gableTopY = 30;
      const leftWallX = 28, cornerX = 62, rightWallX = 132;
      const baseBackY = 122, baseFrontY = 133;
      const sideBottomY = y => Math.round(baseBackY + (x - leftWallX) / (cornerX - leftWallX) * (baseFrontY - baseBackY));

      // Side wall (left receding plank wall: x=28..62)
      if (x >= leftWallX && x < cornerX && y >= 78 && y <= Math.round(baseBackY + (x - leftWallX) * 0.32)) {
        occ[idx] = 1;
        const plankRow = Math.floor((y - 78) / 8);
        const py = (y - 78) % 8;
        const grain = (snoise(x * 0.14, y * 0.72) - 0.5) * 0.14;
        let v = 0.28 + grain + (hash2(plankRow, 2) - 0.5) * 0.10;
        if (py === 0) v = 0.08;
        if (y < 86) v -= 0.16; // eave shadow
        base[idx] = shade(R_WOOD, clamp(v, 0, 1), dit);
        continue;
      }
      // Front wall (x=62..132, triangle gable peak at (97,36))
      const inGable = x >= cornerX && x <= rightWallX && y >= 36 + Math.abs(x - 97) * 1.15 && y <= baseFrontY;
      if (inGable) {
        occ[idx] = 1;
        // Arched dark doorway centered at x=97, floor at y=133
        const dx = x - 97;
        const inDoor = Math.abs(dx) <= 18 && (y >= 97 || Math.hypot(dx, y - 97) <= 18);
        if (inDoor) {
          const innerFloor = y > 121 && Math.abs(dx) < 16;
          base[idx] = innerFloor ? INSIDE_F : INSIDE;
        } else {
          // Vertical crisp wood siding planks
          const plank = Math.floor((x - cornerX) / 9);
          const px = (x - cornerX) % 9;
          const grain = (snoise(x * 0.65, y * 0.12) - 0.5) * 0.14;
          let v = 0.58 + grain + (hash2(plank, 7) - 0.5) * 0.12;
          if (px === 0) v = 0.12;
          // Darker doorway inner frame trim
          const frame = Math.abs(dx) <= 21 && (y >= 95 || Math.hypot(dx, y - 97) <= 21);
          if (frame) v = 0.42 + grain * 0.5;
          base[idx] = shade(R_WOOD, clamp(v, 0, 1), dit);
        }
        continue;
      }
    }
  }
  // Draw overlapping red shingled roof + front gable fascia trim cleanly on top!
  for (let y = 26; y <= 92; y++) {
    for (let x = 16; x <= 144; x++) {
      const idx = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      // Left-facing sloped roof panel (ridge x=57..97 at y=31, slopes down-left to x=19..56 at y=86)
      const leftEdge = 57 - (y - 30) * 0.68;
      const rightRidgeEdge = 97 - (y - 30) * 0.68;
      if (y >= 30 && y <= 84 && x >= leftEdge && x <= rightRidgeEdge) {
        occ[idx] = 1;
        const shRow = Math.floor((y - 30) / 9);
        const ry = (y - 30) % 9;
        const stagger = (shRow & 1) ? 7 : 0;
        const shCol = Math.floor((x - leftEdge + stagger) / 14);
        const rx = Math.floor((x - leftEdge + stagger) % 14);
        let v = 0.58 + (hash2(shCol, shRow) - 0.5) * 0.16 - (y - 30) / 140;
        if (ry === 8 || rx === 0) v -= 0.28;
        if (ry === 0) v += 0.16;
        base[idx] = shade(R_ROOF, clamp(v, 0.05, 0.96), dit);
      }
      // Front-facing thick gable red roof fascia bargeboards (peak at (97,30))
      const gableDist = y - (30 + Math.abs(x - 97) * 1.15);
      if (gableDist >= -2 && gableDist <= 7.5 && y <= 89) {
        occ[idx] = 1;
        const v = gableDist < 1.5 ? 0.85 : gableDist > 5.5 ? 0.24 : 0.56;
        base[idx] = shade(R_ROOF, v, dit);
      }
      // Ridge cap beam on top peak
      if (y >= 28 && y <= 33 && x >= 56 && x <= 98) {
        occ[idx] = 1;
        base[idx] = shade(R_ROOF, y < 30 ? 0.88 : 0.45, dit);
      }
    }
  }

  const houseSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { houseSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      houseSp[i] = occ[i - S] && !occ[i + S] || y > 125 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  // Hanging blank wooden nameplate sprite (pivots around nail at (97, 56))
  const tagBuf = new Uint32Array(36 * 28);
  const tw = 36, th = 28;
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
    // Twine strings V-shape from (18, 2) down to plate corners (6,12) & (30,12)
    if (j >= 2 && j < 13) {
      const f = (j - 2) / 10;
      if (Math.abs(i - (18 - f * 11)) < 0.9 || Math.abs(i - (18 + f * 11)) < 0.9)
        tagBuf[j * tw + i] = R_WOOD[2];
    }
    // Rounded blank wood plaque (i=3..32, j=12..24)
    if (i >= 3 && i <= 32 && j >= 12 && j <= 24) {
      const border = i === 3 || i === 32 || j === 12 || j === 24;
      const g = (snoise(i * 0.4, j * 0.7) - 0.5) * 0.14;
      tagBuf[j * tw + i] = border ? OUT_M : shade(R_TAG, 0.55 + (j < 15 ? 0.2 : -0.1) + g, BAYER[j & 3][i & 3] / 16);
    }
  }

  return function(frame = 0) {
    data.set(houseSp);
    const t = frame % 72;
    const breeze = Math.sin(t * Math.PI / 18) * (0.14 + 0.15 * Math.sin(t * Math.PI / 72));
    const co = Math.cos(breeze), si = Math.sin(breeze);
    const pivX = 97, pivY = 56;
    for (let ty = 52; ty <= 90; ty++) for (let tx = 70; tx <= 124; tx++) {
      const dxp = tx - pivX, dyp = ty - pivY;
      const sx = Math.round(co * dxp + si * dyp + 18);
      const sy = Math.round(-si * dxp + co * dyp + 2);
      if (sx >= 0 && sx < tw && sy >= 0 && sy < th) {
        const c = tagBuf[sy * tw + sx];
        if (c) data[ty * S + tx] = c;
      }
    }
    // Nail pin dot
    data[56 * S + 97] = OUT_D;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doghouse_hi;
},
function(){
const pyramid_hi = (() => {
  // ピラミッド　12fps・72コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_SAND = makeRamp(["#582924", "#843d23", "#b05c25", "#d8812d", "#f4ab3b", "#ffd16c", "#fff0a8", "#fffce0"], 14);
  const OUT_D = hex("#321b25"), OUT_M = hex("#612e24"), OUT_L = hex("#9d5928");
  const DOOR_VOID = hex("#1b111c");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Crisp 3/4 square pyramid: apex (80, 22), front-bottom corner (90, 134), left corner (14, 118), right corner (144, 116)
  const apexX = 80, apexY = 22, midX = 90, midY = 136, leftX = 14, leftY = 114, rightX = 144, rightY = 112;
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function edgeY(x, x0, y0, x1, y1) { return y0 + (y1 - y0) * ((x - x0) / (x1 - x0)); }

  for (let y = 20; y <= 138; y++) {
    for (let x = 12; x <= 146; x++) {
      const f = (y - apexY) / (midY - apexY);
      if (f < 0) continue;
      const lx = apexX + (leftX - apexX) * Math.min(1, (y - apexY) / (leftY - apexY));
      const rx = apexX + (rightX - apexX) * Math.min(1, (y - apexY) / (rightY - apexY));
      const mx = apexX + (midX - apexX) * f;
      const botL = edgeY(x, leftX, leftY, midX, midY);
      const botR = edgeY(x, midX, midY, rightX, rightY);
      if (x < lx || x > rx) continue;
      if (x <= midX && y > botL) continue;
      if (x > midX && y > botR) continue;
      const idx = y * S + x; occ[idx] = 1;
      const dit = BAYER[y & 3][x & 3] / 16;
      const isLeft = x <= mx;
      const tex = (snoise(x * 0.16, y * 0.18) - 0.5) * 0.16 + (hash2(x, y) - 0.5) * 0.06;

      // Golden pyramidion capstone tip!
      const capstone = y < 44;
      if (capstone) {
        base[idx] = shade(R_SAND, clamp((isLeft ? 0.86 : 0.44) + tex * 0.5, 0, 1), dit);
        continue;
      }

      // Stepped sandstone courses
      const courseH = 8;
      const sy = isLeft ? y - (mx - x) * 0.24 : y - (x - mx) * 0.22;
      const row = Math.floor(sy / courseH);
      const ry = ((sy % courseH) + courseH) % courseH;
      const bw = 15;
      const stagger = (row & 1) ? 7 : 0;
      const col = Math.floor((x + stagger) / bw);
      const bx = ((x + stagger) % bw + bw) % bw;
      let v = (isLeft ? 0.68 : 0.30) + tex + (hash2(col, row) - 0.5) * 0.14;
      if (ry < 1.1) v -= 0.22;
      if (ry > 6.8) v += 0.06;
      if (bx < 1.0) v -= 0.15;
      // Bright sun edge along front ridge
      if (Math.abs(x - mx) < 2.2) v += isLeft ? 0.18 : -0.10;
      base[idx] = shade(R_SAND, clamp(v, 0.06, 0.96), dit);
    }
  }

  // Dark carved doorway opening near bottom center of sunlit left face
  const dx0 = 56, dx1 = 78, dy0 = 102, dy1 = 128;
  for (let y = dy0 - 3; y <= dy1; y++) for (let x = dx0 - 3; x <= dx1 + 3; x++) {
    const inside = x >= dx0 && x <= dx1 && y >= dy0 && y <= dy1 - 1;
    if (inside) {
      base[y * S + x] = DOOR_VOID;
    } else if (occ[y * S + x]) {
      // Heavy stone lintel & jamb framing
      base[y * S + x] = shade(R_SAND, y < dy0 ? 0.78 : x < dx0 ? 0.64 : 0.36, BAYER[y & 3][x & 3] / 16);
    }
  }

  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] || x > 106 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 72;
    const rise = Math.round(18 * pulse(t, 9, 29, 44, 65));
    // Draw rising heavy sandstone door slab inside frame
    for (let y = dy0 + rise; y <= dy1 - 1; y++) {
      const sy = y - rise;
      const row = Math.floor((sy - dy0) / 7);
      const ry = (sy - dy0) % 7;
      for (let x = dx0; x <= dx1; x++) {
        const dit = BAYER[y & 3][x & 3] / 16;
        let v = 0.56 + (hash2(x >> 2, row) - 0.5) * 0.14;
        if (ry === 0 || x === dx0 || x === dx1) v = 0.24;
        data[y * S + x] = shade(R_SAND, v, dit);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyramid_hi;
},
function(){
const gazebo_hi = (() => {
  // あずまや　12fps・78コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_ROOF = makeRamp(["#112d3d", "#144b54", "#1b786f", "#38aa88", "#79d89c", "#bef5bc"], 12);
  const R_WOOD = makeRamp(["#441f25", "#6e3123", "#9b5028", "#c47431", "#e59c42", "#ffd27c"], 12);
  const R_GOLD = makeRamp(["#7a461f", "#c97d28", "#f7bd3d", "#fff298"], 6);
  const R_DROP = makeRamp(["#113f5c", "#197899", "#30c4c9", "#b0f8ff", "#ffffff"], 6);
  const OUT_D = hex("#22151e"), OUT_M = hex("#3d2224"), OUT_L = hex("#184f4e");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, fn(x, y));
  }

  // 1. Low octagonal stepped wooden base deck (y=114..142)
  for (let y = 114; y <= 140; y++) {
    const hw = y < 122 ? 48 : 52;
    const cy = 123;
    const edgeL = Math.round(80 - hw + Math.max(0, Math.abs(y - 126) - 6) * 1.4);
    const edgeR = Math.round(80 + hw - Math.max(0, Math.abs(y - 126) - 6) * 1.4);
    for (let x = edgeL; x <= edgeR; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const deckTop = y < 126;
      const g = (snoise(x * 0.25, y * 0.6) - 0.5) * 0.14;
      let v = deckTop ? 0.62 + g : 0.30 + g;
      if (deckTop && (y % 4 === 0)) v -= 0.18;
      if (!deckTop && (x % 10 === 0)) v -= 0.18;
      if (y > 135) v -= 0.16;
      put(x, y, shade(R_WOOD, clamp(v, 0, 1), dit));
    }
  }

  // 2. Back railing & inner posts (behind front opening)
  fillRect(46, 98, 114, 102, (x, y) => shade(R_WOOD, 0.28 + (y < 100 ? 0.14 : -0.06), 0.5));
  for (let x = 50; x <= 110; x += 7) {
    fillRect(x, 102, x + 2, 116, () => shade(R_WOOD, 0.26, 0.5));
  }

  // 3. Slender octagonal wooden columns (back pair & front pair leaving open center!)
  for (const [cx, lit] of [[36, true], [58, true], [102, false], [124, false]]) {
    fillRect(cx - 3, 66, cx + 3, 122, (x, y) => {
      const dit = BAYER[y & 3][x & 3] / 16;
      const cyl = 1 - Math.abs(x - cx + 1) / 4.5;
      const g = (snoise(x * 0.3, y * 0.4) - 0.5) * 0.12;
      return shade(R_WOOD, clamp((lit ? 0.32 : 0.18) + cyl * 0.44 + g, 0, 1), dit);
    });
  }
  // Low front-left & front-right railings flanking open front doorway!
  for (const [x0, x1] of [[36, 58], [102, 124]]) {
    fillRect(x0, 102, x1, 106, (x, y) => shade(R_WOOD, y < 104 ? 0.72 : 0.42, 0.5));
    fillRect(x0, 116, x1, 119, () => shade(R_WOOD, 0.40, 0.5));
    for (let x = x0 + 4; x < x1 - 2; x += 5) {
      fillRect(x, 106, x + 2, 116, () => shade(R_WOOD, 0.54, 0.5));
    }
  }
  // Shadowed eaves beam lintel
  fillRect(30, 66, 130, 74, (x, y) => shade(R_WOOD, y < 70 ? 0.24 : 0.42 - Math.abs(x - 68) / 140, 0.5));

  // 4. Verdigris pointed octagonal copper roof with ribbed seams & gleaming brass finial!
  for (let y = 26; y <= 71; y++) {
    const f = (y - 26) / 45;
    const hw = Math.round(6 + Math.pow(f, 0.88) * 60);
    const lx = 80 - hw, rx = 80 + hw;
    for (let x = lx; x <= rx; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      const u = (x - 80) / Math.max(1, hw); // -1..1
      // Faceted octagonal panel brightness (left bright verdigris, right deeper patina)
      let facet = u < -0.45 ? 0.74 : u < 0 ? 0.62 : u < 0.45 ? 0.42 : 0.24;
      // Crisp raised copper standing-seam ribs radiating from apex
      const seam = Math.abs(Math.abs(u) - 0.45) < 0.045 || Math.abs(u) < 0.04;
      if (seam) facet += u < 0 ? 0.22 : -0.14;
      // Weathered patina noise & eave scalloped underside
      const pat = (snoise(x * 0.20, y * 0.22) - 0.5) * 0.16;
      if (y > 65) facet -= (y - 65) * 0.08;
      put(x, y, shade(R_ROOF, clamp(facet + pat, 0.04, 0.98), dit));
    }
  }
  // Ornate brass roof finial spire
  for (let y = 14; y <= 27; y++) {
    const r = y > 22 ? 4 : y > 18 ? 2 : 1;
    for (let x = 80 - r; x <= 80 + r; x++) {
      put(x, y, shade(R_GOLD, x < 80 ? 0.86 : 0.42, 0.5));
    }
  }

  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = y < 68 ? OUT_L : y > 128 ? OUT_D : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawDrop(cx, cy, s) {
    const r = 4.0 * s; if (r < 0.8) return;
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const v = j / (r * 1.25), u = i / (r * (0.78 + 0.25 * clamp(v, -1, 1)));
      const d = Math.hypot(u, v);
      if (d > 1.2) continue;
      plot(Math.round(cx + i), Math.round(cy + j), d > 1.0 ? R_DROP[0] : (u + v < -0.25 ? R_DROP[4] : R_DROP[2]));
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 78;
    for (const [dx, offset, y0] of [[24, 5, 72], [136, 21, 72], [52, 42, 74]]) {
      const k = t - offset;
      if (k < 0 || k > 32) continue;
      const s = pulse(k, -1, 16, 27, 33);
      const y = y0 + Math.round(Math.pow(Math.max(0, k - 17), 2) * 0.26);
      if (y < 150) drawDrop(dx, y, s);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gazebo_hi;
}
]);
