window.pixelBatch("2901-hi",[
function(){
const spacebattleship_hi = (() => {
  // 宇宙戦艦　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_HULL = makeRamp(["#1f2438", "#323c5c", "#4d5c82", "#6e82ab", "#94a8cf", "#bccde8", "#e2edfa", "#f8fbff"], 12);
  const R_RED  = makeRamp(["#4d1422", "#87202f", "#c2373e", "#e85c54", "#ff9b87"], 8);
  const R_DARK = makeRamp(["#181b2c", "#293048", "#424c6b", "#647296"], 8);
  const R_JET  = makeRamp(["#0f386b", "#1874d4", "#36b8ff", "#99ebff", "#ffffff"], 12);
  const R_GLOW = makeRamp(["#1f72b8", "#4cc8ff", "#d4f8ff", "#ffffff"], 6);
  const OUT_D = hex("#141526"), OUT_M = hex("#2e3552"), OUT_L = hex("#5b6d96");
  const OUT_J = hex("#185ca8"), COL_Y = hex("#ffdc5c"), COL_R = hex("#ff4a4f");

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cy0 = 84;

  function inPoly(px, py, pts) {
    let ins = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
      if ((ya > py) !== (yb > py) && px < (xb - xa) * (py - ya) / (yb - ya) + xa) ins = !ins;
    }
    return ins;
  }
  function polyFill(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (inPoly(x + 0.25, y + 0.25, pts)) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; base[i] = c; occ[i] = 1; }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      if (y < 4 || y >= S - 4) continue;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (x < 4 || x >= S - 4) continue;
        const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
        const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
        if (dx * dx + dy * dy <= rad * rad + 0.35) {
          const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; base[i] = c; occ[i] = 1; }
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      const dx = x - (x0 + vx * u), dy = y - (y0 + vy * u);
      const dist = Math.hypot(dx, dy);
      if (dist <= r) {
        const c = fn(u, dist / r, dx, dy, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; base[i] = c; occ[i] = 1; }
      }
    }
  }

  // Dorsal & ventral stabilizer fins
  polyFill([[42, cy0 - 11], [63, cy0 - 11], [48, cy0 - 34], [36, cy0 - 34]], (u, v, x, y, d) => {
    const seam = Math.abs(x - (48 - (y - (cy0 - 34)) * 0.2)) < 0.8;
    const val = 0.62 - v * 0.34 + u * 0.14 - (seam ? 0.22 : 0);
    return shade(R_HULL, val, d);
  });
  polyFill([[46, cy0 + 16], [78, cy0 + 16], [64, cy0 + 37], [44, cy0 + 37]], (u, v, x, y, d) => {
    const edge = u < 0.14;
    const val = (edge ? 0.56 : 0.38) - v * 0.24 + (x % 9 === 0 ? -0.1 : 0);
    return shade(R_HULL, val, d);
  });
  // Lower keel armored fin
  polyFill([[72, cy0 + 19], [128, cy0 + 19], [116, cy0 + 32], [82, cy0 + 32]], (u, v, x, y, d) => {
    const rib = ((x - 74) % 12 === 0) ? -0.15 : 0;
    return shade(R_HULL, 0.32 - v * 0.20 + rib + (v < 0.16 ? 0.18 : 0), d);
  });

  // Rear engine nacelle bells (3 bells: upper, main center, lower)
  const drawBell = (bx, by, w, h) => {
    rbox(bx, by, w, h, 2, (u, v, x, y, d) => {
      if (u < 0.18) return shade(R_GLOW, 0.9 - Math.abs(v - 0.5) * 1.4, d);
      const ridge = ((y - by) % 4 === 0 && u > 0.3) ? -0.18 : 0;
      return shade(R_DARK, 0.86 - Math.abs(v - 0.25) * 0.95 + ridge, d);
    });
  };
  drawBell(36, cy0 - 16, 14, 9);
  drawBell(33, cy0 - 7, 17, 18);
  drawBell(36, cy0 + 11, 14, 9);

  // Main armored hull (sharp battleship prow pointing right to x=150)
  polyFill([
    [45, cy0 - 13], [92, cy0 - 18], [126, cy0 - 11], [150, cy0 + 2],
    [144, cy0 + 9], [118, cy0 + 21], [62, cy0 + 22], [45, cy0 + 13]
  ], (u, v, x, y, d) => {
    const dy = y - cy0;
    // Recessed red racing/fleet stripe along mid-lower flank
    if (dy >= 4 && dy <= 7 && x >= 56 && x <= 134) {
      const gap = (x % 18 === 0 || x % 18 === 1);
      if (gap) return shade(R_DARK, 0.3, d);
      return shade(R_RED, 0.72 - (dy - 4) * 0.16 + (u > 0.7 ? 0.12 : 0), d);
    }
    // Armor plate seam lines & subtle bevel shading
    const vSeam = (x === 70 || x === 94 || x === 116 || x === 132) && dy > -13 && dy < 18;
    const hSeam = (dy === -3 && x > 50 && x < 136) || (dy === 12 && x > 55 && x < 126);
    const rivet = ((dy === -1 || dy === 9) && x > 58 && x < 132 && x % 8 === 0);
    let val = 0.88 - v * 0.74 + u * 0.08;
    if (v < 0.14) val = 0.94;
    if (v > 0.84) val = 0.16;
    if (vSeam || hSeam) val -= 0.24;
    if (rivet) val -= 0.16;
    return shade(R_HULL, val, d);
  });

  // Upper sleek prow armor deck bevel
  polyFill([
    [98, cy0 - 14], [134, cy0 - 9], [148, cy0 + 2], [126, cy0 - 2], [98, cy0 - 3]
  ], (u, v, x, y, d) => shade(R_HULL, 0.98 - v * 0.28 - (u > 0.85 ? 0.1 : 0), d));

  // Side armored intake vents near stern
  for (let i = 0; i < 3; i++) {
    rbox(49, cy0 - 8 + i * 4, 8, 2, 0, (u, v, x, y, d) => shade(R_DARK, 0.25 + (1 - u) * 0.3, d));
  }

  // Command bridge tower & armored superstructure
  polyFill([[58, cy0 - 15], [86, cy0 - 15], [82, cy0 - 39], [66, cy0 - 39]], (u, v, x, y, d) => {
    const step = (y === cy0 - 25 || y === cy0 - 32);
    const val = 0.82 - v * 0.32 + u * 0.22 - (u < 0.22 ? 0.28 : 0) - (step ? 0.2 : 0);
    return shade(R_HULL, val, d);
  });
  // Radar mast & sensor crossbar
  cap(73, cy0 - 39, 73, cy0 - 52, 1.5, (u, r, dx, dy, x, y, d) => shade(R_HULL, 0.65 - dx * 0.2, d));
  cap(67, cy0 - 45, 79, cy0 - 45, 1.1, (u, r, dx, dy, x, y, d) => shade(R_HULL, 0.72 - dy * 0.2, d));
  // Bridge armored skirt rim
  rbox(68, cy0 - 33, 14, 7, 1, (u, v, x, y, d) => shade(R_DARK, 0.22 + v * 0.12, d));

  // Row of 3 twin-barrel deck turrets pointing right-up
  const turrets = [[94, cy0 - 19], [110, cy0 - 17], [126, cy0 - 12]];
  for (const [tx, ty] of turrets) {
    cap(tx + 5, ty - 1, tx + 16, ty - 4, 1.4, (u, r, dx, dy, x, y, d) => shade(R_HULL, 0.82 - dy * 0.28, d));
    cap(tx + 5, ty + 2, tx + 14, ty + 1, 1.3, (u, r, dx, dy, x, y, d) => shade(R_HULL, 0.56 - dy * 0.22, d));
    rbox(tx - 1, ty - 5, 10, 8, 2, (u, v, x, y, d) => shade(R_HULL, 0.90 - v * 0.48 + (u > 0.7 ? -0.1 : 0), d));
  }

  // Selective colored outline around static ship
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
      sprite[i] = (occ[i - S] && !occ[i + S]) || y > cy0 + 18 ? OUT_D : y < cy0 - 20 ? OUT_L : OUT_M;
    }
  }
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (sprite[y * S + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const sw = x1 - x0 + 1, sh = y1 - y0 + 1, px = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) px.set(sprite.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * sw);

  function drawPlume(nx, ny, len, maxH, pulse, t) {
    const lx0 = Math.max(8, Math.floor(nx - len - 2));
    const lx1 = Math.min(S - 1, Math.ceil(nx));
    const ly0 = Math.max(4, Math.floor(ny - maxH - 2));
    const ly1 = Math.min(S - 5, Math.ceil(ny + maxH + 2));
    for (let y = ly0; y <= ly1; y++) {
      const dy = Math.abs(y - ny);
      for (let x = lx0; x <= lx1; x++) {
        const dist = nx - x;
        const u = dist / len;
        if (u < 0 || u > 1) continue;
        const wave = Math.sin(u * 9 - t * 0.85) * 0.9;
        const half = Math.max(0.8, maxH * (1 - u * u * 0.88) + wave * u);
        if (dy > half + 1) continue;
        const d = BAYER[y & 3][x & 3] / 16;
        if (dy > half) {
          if (!data[y * S + x] && d < 0.72) data[y * S + x] = OUT_J;
          continue;
        }
        const rn = dy / half;
        const heat = clamp(1.0 - u * 0.72 - rn * 0.45 + pulse * 0.14, 0.05, 1.0);
        if (heat < 0.24 && d > heat / 0.24) continue;
        data[y * S + x] = shade(R_JET, heat, d);
      }
    }
  }

  function dot(cx, cy, col) {
    if (cx >= 1 && cx < S - 1 && cy >= 1 && cy < S - 1) data[cy * S + cx] = col;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 3.5);
    const f1 = 0.5 + 0.5 * Math.sin(ph * 6);
    const f2 = 0.5 + 0.5 * Math.cos(ph * 8 + 1.1);
    const lenMain = 22 + f1 * 8;
    const lenSub = 12 + f2 * 6;

    // Thruster plasma plumes (left/rear, safely >= x=8)
    drawPlume(36, cy0 - 12 + bob, lenSub, 4.2, f2, t);
    drawPlume(33, cy0 + 2 + bob, lenMain, 8.8, f1, t);
    drawPlume(36, cy0 + 15 + bob, lenSub, 4.2, f2, t + 4);

    // Composite static hull shifted by bob
    for (let j = 0; j < sh; j++) {
      const ty = y0 + j + bob;
      if (ty < 0 || ty >= S) continue;
      const sRow = j * sw, dRow = ty * S + x0;
      for (let i = 0; i < sw; i++) {
        const c = px[sRow + i];
        if (c) data[dRow + i] = c;
      }
    }

    // Animated glowing bridge visor, portholes & beacons
    const vpC = f1 > 0.5 ? R_GLOW[3] : R_GLOW[2];
    for (let y = cy0 - 31 + bob; y <= cy0 - 28 + bob; y++) {
      for (let x = 70; x <= 80; x++) {
        dot(x, y, x >= 74 && y <= cy0 - 30 + bob ? vpC : R_GLOW[x < 73 ? 0 : 1]);
      }
    }
    const portholes = [61, 77, 87, 104, 120, 128];
    for (let i = 0; i < portholes.length; i++) {
      const px0 = portholes[i], py0 = cy0 - 5 + bob;
      const blink = Math.sin(ph * 4 + i * 1.4) > 0;
      const c = blink ? R_GLOW[2] : R_GLOW[1];
      dot(px0, py0, c); dot(px0 + 1, py0, c); dot(px0, py0 + 1, R_GLOW[0]); dot(px0 + 1, py0 + 1, R_GLOW[0]);
    }
    // Mast tip beacon & bow sensor light
    const mCol = (t % 12 < 6) ? COL_R : COL_Y;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dx * dx + dy * dy <= 1) dot(73 + dx, cy0 - 53 + bob + dy, mCol);
    }
    const bCol = f1 > 0.45 ? COL_Y : COL_R;
    dot(140, cy0 + 2 + bob, bCol); dot(141, cy0 + 2 + bob, bCol);
    dot(140, cy0 + 3 + bob, bCol);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spacebattleship_hi;
},
function(){
const starfighter_hi = (() => {
  // スターファイター　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WHITE = makeRamp(["#3e4f78", "#6f86b2", "#a9c0e0", "#d9e7f8", "#f7fbff", "#ffffff"], 12);
  const R_BLUE  = makeRamp(["#0f2e70", "#1854b8", "#2b86ea", "#63c0ff", "#bff0ff"], 10);
  const R_DARK  = makeRamp(["#1a2038", "#2e395c", "#506087", "#7e90b8"], 8);
  const R_GLASS = makeRamp(["#17223a", "#1f538c", "#3aaae8", "#a8edff", "#ffffff"], 10);
  const R_JET   = makeRamp(["#12458f", "#1d8cff", "#52d2ff", "#bff5ff", "#ffffff"], 12);
  const OUT_D = hex("#14152a"), OUT_M = hex("#32416b"), OUT_L = hex("#657ca8"), OUT_J = hex("#185cb8");
  const COL_Y = hex("#ffc947");

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx0 = 84, cy0 = 82;

  function inPoly(px, py, pts) {
    let ins = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
      if ((ya > py) !== (yb > py) && px < (xb - xa) * (py - ya) / (yb - ya) + xa) ins = !ins;
    }
    return ins;
  }
  function polyFill(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (inPoly(x + 0.25, y + 0.25, pts)) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; base[i] = c; occ[i] = 1; }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; base[i] = c; occ[i] = 1; }
      }
    }
  }

  // Far upper delta wing
  polyFill([[52, cy0 - 5], [104, cy0 - 5], [47, cy0 - 44], [39, cy0 - 37]], (u, v, x, y, d) => {
    if (v < 0.22) return shade(R_BLUE, 0.72 - u * 0.25, d);
    if (v < 0.34) return shade(R_BLUE, 0.90, d);
    const seam = (x === 66 || x === 82) ? -0.14 : 0;
    return shade(R_WHITE, 0.62 + u * 0.22 - v * 0.14 + seam, d);
  });
  // Lower ventral fin
  polyFill([[52, cy0 + 10], [88, cy0 + 10], [50, cy0 + 35], [42, cy0 + 28]], (u, v, x, y, d) => {
    return shade(R_BLUE, 0.68 - v * 0.45 + (u > 0.7 ? 0.14 : 0), d);
  });
  // Engine nozzle housing
  rbox(48, cy0 - 9, 17, 21, 3, (u, v, x, y, d) => {
    if (u < 0.18) return shade(R_JET, 0.92 - Math.abs(v - 0.5) * 1.4, d);
    const fin = ((y - (cy0 - 9)) % 4 === 0) ? -0.18 : 0;
    return shade(R_DARK, 0.85 - Math.abs(v - 0.28) * 1.05 + fin, d);
  });
  // Main sleek fuselage pointing right to x=149
  polyFill([
    [57, cy0 - 11], [94, cy0 - 11], [132, cy0 - 2], [149, cy0 + 2],
    [143, cy0 + 7], [107, cy0 + 14], [57, cy0 + 14]
  ], (u, v, x, y, d) => {
    const dy = y - cy0;
    if (x > 130) return shade(R_BLUE, 0.88 - v * 0.55, d);
    if (dy >= 4 && dy <= 7 && x >= 60 && x <= 128) return shade(R_BLUE, 0.78 - (dy - 4) * 0.18, d);
    const seam = (x === 76 || x === 99 || x === 118) && dy > -10 && dy < 12;
    let val = 0.95 - v * 0.62 - (seam ? 0.20 : 0);
    if (v < 0.16) val = 0.99;
    return shade(R_WHITE, val, d);
  });
  // Translucent cockpit canopy dome with curved reflection
  polyFill([
    [78, cy0 - 9], [114, cy0 - 5], [104, cy0 - 21], [86, cy0 - 21]
  ], (u, v, x, y, d) => {
    const glint = v < 0.26 && u > 0.16 && u < 0.68;
    const streak = Math.abs((u - 0.35) + (v - 0.35) * 0.85) < 0.08;
    if (glint || streak) return shade(R_GLASS, 0.96, d);
    const frame = (Math.abs(u - 0.52) < 0.04 || v > 0.84);
    if (frame) return shade(R_DARK, 0.28, d);
    return shade(R_GLASS, 0.68 - v * 0.42 + u * 0.12, d);
  });
  // Near foreground sharp delta wing
  polyFill([[49, cy0 + 5], [112, cy0 + 5], [43, cy0 + 30], [38, cy0 + 21]], (u, v, x, y, d) => {
    const dy = y - cy0;
    if (dy <= 8) return shade(R_WHITE, 0.98 - v * 0.18, d);
    if (dy >= 17) return shade(R_BLUE, 0.66 - (dy - 17) * 0.04, d);
    if (dy >= 14 && dy <= 16) return shade(R_BLUE, 0.90, d);
    const seam = (x === 68 || x === 88) ? -0.15 : 0;
    return shade(R_WHITE, 0.78 - v * 0.22 + seam, d);
  });
  // Wingtip blaster cannon pod
  rbox(76, cy0 + 3, 29, 7, 2, (u, v, x, y, d) => shade(R_DARK, 0.90 - v * 0.68 + (u > 0.8 ? 0.12 : 0), d));
  rbox(103, cy0 + 5, 5, 3, 1, (u, v, x, y, d) => u > 0.5 ? COL_Y : R_BLUE[4]);

  // Selective outline around ship
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
      sprite[i] = (occ[i - S] && !occ[i + S]) || y > cy0 + 18 ? OUT_D : y < cy0 - 20 ? OUT_L : OUT_M;
    }
  }
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (sprite[y * S + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const sw = x1 - x0 + 1, sh = y1 - y0 + 1, px = new Uint32Array(sw * sh);
  for (let j = 0; j < sh; j++) px.set(sprite.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * sw);

  const pivX = cx0, pivY = cy0;
  const maxRad = Math.ceil(Math.hypot(sw, sh) * 0.58) + 34;

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const ang = 0.095 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 3.5);
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 6);
    const jetLen = 22 + Math.sin(ph * 4) * 9 + 7;

    // Composite rotated ship + attached dynamic rear ion plume in one fast pass
    const minY = Math.max(4, pivY + bob - 56), maxY = Math.min(S - 5, pivY + bob + 54);
    const minX = Math.max(6, pivX - 72), maxX = Math.min(S - 5, pivX + 70);
    for (let ty = minY; ty <= maxY; ty++) {
      const dyP = ty - (pivY + bob);
      const row = ty * S;
      for (let tx = minX; tx <= maxX; tx++) {
        const dxP = tx - pivX;
        const lx = cs * dxP + sn * dyP + pivX;
        const ly = -sn * dxP + cs * dyP + pivY;
        const sx = Math.round(lx - x0), sy = Math.round(ly - y0);
        if (sx >= 0 && sx < sw && sy >= 0 && sy < sh) {
          const c = px[sy * sw + sx];
          if (c) { data[row + tx] = c; continue; }
        }
        // Dynamic thruster plume attached to tail nozzle at (50, cy0 + 1.5)
        const u = (50 - lx) / jetLen;
        if (u > -0.02 && u <= 1.0) {
          const d = Math.abs(ly - (cy0 + 1.5));
          const shock = Math.sin(u * 14 - t * 0.9) * 1.1;
          const half = Math.max(0.8, 9.2 * (1 - u * u * 0.90) + shock * u);
          if (d <= half + 1.0) {
            const dit = BAYER[ty & 3][tx & 3] / 16;
            if (d > half) { if (dit < 0.7) data[row + tx] = OUT_J; }
            else {
              const heat = clamp(1.0 - u * 0.74 - (d / half) * 0.45 + pulse * 0.14, 0.05, 1.0);
              if (!(heat < 0.22 && dit > heat / 0.22)) data[row + tx] = shade(R_JET, heat, dit);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starfighter_hi;
},
function(){
const mechsuit_hi = (() => {
  // メカスーツ　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WHITE = makeRamp(["#5c6d94", "#8a9ec4", "#bacce6", "#e0ecfa", "#f8fbff", "#ffffff"], 12);
  const R_NAVY  = makeRamp(["#111833", "#1d2d5c", "#2d4988", "#4d70b5", "#7fa0dc"], 10);
  const R_STEEL = makeRamp(["#22283d", "#3c4768", "#65759c", "#9ab0d4", "#d2e2f5"], 8);
  const R_CYAN  = makeRamp(["#0f6cb5", "#24b6ff", "#8cebff", "#ffffff"], 8);
  const R_RED   = makeRamp(["#8c1f2e", "#d64040", "#ff8773"], 6);
  const COL_Y = hex("#ffc43d"), OUT_D = hex("#141226"), OUT_M = hex("#2f385c"), OUT_J = hex("#1c8ad4");

  const occ = new Uint8Array(S * S);
  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);

  function clearLayer() { lyr.fill(0); tmp.fill(0); }
  function setL(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) { const i = iy * S + ix; lyr[i] = 1; tmp[i] = c; }
  }
  function commit(outC = OUT_D) {
    for (let y = 3; y < S - 3; y++) {
      const ro = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S]) data[i] = outC;
      }
    }
    clearLayer();
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      if (y < 4 || y >= S - 4) continue;
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (x < 4 || x >= S - 4) continue;
        const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
        const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
        if (dx * dx + dy * dy <= rad * rad + 0.35) {
          const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      const dx = x - (x0 + vx * u), dy = y - (y0 + vy * u);
      const dist = Math.hypot(dx, dy);
      if (dist <= r) {
        const c = fn(u, dist / r, dx, dy, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) setL(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) setL(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearLayer();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const step = Math.sin(ph);
    const bob = Math.round(Math.abs(step) * 4.5);
    const visorPulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const jetOn = 0.5 + 0.5 * Math.sin(ph * 8);
    const cx = 86, ty = 70 - bob;

    // 1. Far arm swinging opposite
    cap(cx + 21, ty - 4, cx + 32 + step * 5, ty + 23, 8.2, (u, r, dx, dy, x, y, d) => shade(R_NAVY, 0.72 - dx * 0.06, d));
    rbox(cx + 26 + Math.round(step * 5), ty + 20, 19, 16, 4, (u, v, x, y, d) => shade(R_NAVY, 0.78 - v * 0.45, d));
    commit(OUT_D);

    // 2. Backpack thruster glow puff
    const puff = 8 + Math.round(jetOn * 10);
    poly([
      [cx - 42, ty - 2], [cx - 44 - puff, ty + 11 + puff], [cx - 29, ty + 9]
    ], (u, v, x, y, d) => {
      const heat = clamp(u * 0.8 + (1 - v) * 0.45 + jetOn * 0.15, 0.08, 1.0);
      if (heat < 0.25 && d > heat / 0.25) return 0;
      return shade(R_CYAN, heat, d);
    });
    commit(OUT_J);

    // 3. Backpack jetpack housing (back/left)
    rbox(cx - 48, ty - 25, 26, 36, 5, (u, v, x, y, d) => {
      const seam = Math.abs(v - 0.5) < 0.04 ? -0.18 : 0;
      return shade(R_NAVY, 0.82 - v * 0.4 + u * 0.18 + seam, d);
    });
    rbox(cx - 46, ty + 3, 15, 11, 2, (u, v, x, y, d) => v > 0.5 ? shade(R_CYAN, 0.7 + jetOn * 0.25, d) : shade(R_STEEL, 0.65 - u * 0.2, d));
    commit(OUT_D);

    // 4. Far leg stepping
    const fLift = Math.max(0, -step) * 9;
    const fX = cx + 14 + step * 11;
    cap(cx + 7, ty + 29, fX, ty + 52 - fLift, 9.2, (u, r, dx, dy, x, y, d) => shade(R_NAVY, 0.68 - dx * 0.05, d));
    rbox(fX - 9, ty + 49 - fLift, 26, 14, 4, (u, v, x, y, d) => shade(R_NAVY, 0.74 - v * 0.46, d));
    commit(OUT_D);

    // 5. Pelvis / waist hydraulic core
    rbox(cx - 18, ty + 23, 38, 16, 4, (u, v, x, y, d) => {
      const rib = (x % 6 === 0) ? -0.16 : 0;
      return shade(R_NAVY, 0.80 - v * 0.44 + rib, d);
    });
    commit(OUT_D);

    // 6. Near heavy armored leg
    const nLift = Math.max(0, step) * 9;
    const nX = cx - 9 - step * 11;
    cap(cx - 9, ty + 29, nX - 2, ty + 54 - nLift, 10.5, (u, r, dx, dy, x, y, d) => {
      const ridge = Math.abs(u - 0.5) < 0.05 ? -0.18 : 0;
      return shade(R_WHITE, 0.84 - dx * 0.04 + ridge, d);
    });
    // Heavy knee guard
    rbox(nX - 13, ty + 35 - Math.round(nLift * 0.6), 21, 12, 3, (u, v, x, y, d) => shade(R_NAVY, 0.90 - v * 0.52, d));
    // Thick armored mech boot
    rbox(nX - 13, ty + 52 - nLift, 31, 16, 4, (u, v, x, y, d) => {
      if (v > 0.76) return shade(R_STEEL, 0.35 + u * 0.2, d);
      if (v > 0.62) return shade(R_NAVY, 0.5, d);
      return shade(R_WHITE, 0.92 - v * 0.42 - (u > 0.8 ? 0.1 : 0), d);
    });
    commit(OUT_D);

    // 7. Thick white & navy chest torso
    poly([
      [cx - 27, ty - 25], [cx + 23, ty - 25], [cx + 32, ty - 2],
      [cx + 25, ty + 25], [cx - 23, ty + 25], [cx - 29, ty + 2]
    ], (u, v, x, y, d) => {
      if (x >= cx - 5 && x <= cx + 23 && y >= ty - 5 && y <= ty + 12) {
        return shade(R_NAVY, 0.84 - v * 0.36, d);
      }
      const seam = (Math.abs(v - 0.35) < 0.03 || Math.abs(u - 0.42) < 0.025) ? -0.16 : 0;
      return shade(R_WHITE, 0.95 - v * 0.58 - (u > 0.78 ? 0.12 : 0) + seam, d);
    });
    // Glowing chest reactor vent
    rbox(cx + 5, ty - 3, 16, 11, 2, (u, v, x, y, d) => {
      if (v < 0.2 || v > 0.8 || u < 0.1 || u > 0.9) return shade(R_NAVY, 0.25, d);
      return shade(R_CYAN, 0.65 + visorPulse * 0.32 - Math.abs(v - 0.5) * 0.4, d);
    });
    rbox(cx - 6, ty + 12, 6, 4, 1, () => COL_Y);
    commit(OUT_D);

    // 8. Rounded dome helmet, crest antenna & glowing cyan visor
    poly([[cx - 4, ty - 45], [cx - 15, ty - 57], [cx + 1, ty - 48]], (u, v, x, y, d) => shade(R_NAVY, 0.82 - v * 0.3, d));
    rbox(cx - 14, ty - 45, 39, 25, 9, (u, v, x, y, d) => {
      const seam = Math.abs(v - 0.55) < 0.035 && u < 0.5 ? -0.16 : 0;
      return shade(R_WHITE, 0.96 - v * 0.52 - u * 0.08 + seam, d);
    });
    rbox(cx + 2, ty - 39, 21, 11, 3, (u, v, x, y, d) => {
      if (v < 0.32 && u > 0.2 && u < 0.85) return shade(R_CYAN, 0.76 + visorPulse * 0.24, d);
      return shade(R_CYAN, 0.46 + visorPulse * 0.36, d);
    });
    commit(OUT_D);

    // 9. Near armored shoulder pauldron & heavy gauntlet arm
    rbox(cx - 32, ty - 23, 28, 23, 6, (u, v, x, y, d) => {
      if (v > 0.74) return shade(R_NAVY, 0.62 - (v - 0.74), d);
      const rivet = (u > 0.7 && Math.abs(v - 0.35) < 0.06) ? -0.2 : 0;
      return shade(R_WHITE, 0.98 - v * 0.48 + rivet, d);
    });
    rbox(cx - 24, ty - 14, 9, 4, 1, (u, v, x, y, d) => shade(R_RED, 0.85 - v * 0.4, d));
    cap(cx - 20, ty + 1, cx - 5 - step * 6, ty + 26, 8.8, (u, r, dx, dy, x, y, d) => shade(R_NAVY, 0.84 - dx * 0.05, d));
    rbox(cx - 12 - Math.round(step * 6), ty + 20, 23, 17, 4, (u, v, x, y, d) => {
      if (v > 0.72) return shade(R_STEEL, 0.45, d);
      return shade(R_WHITE, 0.94 - v * 0.48, d);
    });
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mechsuit_hi;
},
function(){
const hoverboard_hi = (() => {
  // ホバーボード　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_SILV = makeRamp(["#28304a", "#4b597d", "#7a8db5", "#adbfd9", "#d5e2f2", "#f5f9ff", "#ffffff"], 12);
  const R_CYAN = makeRamp(["#104d9e", "#1d9cf0", "#5ad2ff", "#bff5ff", "#ffffff"], 10);
  const R_RED  = makeRamp(["#8c1e34", "#df3d54", "#ff8794"], 6);
  const OUT_D = hex("#16162b"), OUT_B = hex("#1459a8");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 8);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const cy = 80 + bob;

    // 1. Pulsing opaque dithered energy rings floating downward beneath repulsor pods
    const drawWave = (rx0, ry0, offset) => {
      for (let k = 0; k < 2; k++) {
        const p = ((t / 24) + offset + k * 0.5) % 1;
        const drop = p * 24;
        const rad = 18 + p * 12;
        const fade = 1 - p;
        if (fade <= 0.08) continue;
        ell(rx0, ry0 + 13 + drop, rad, 5.5 + p * 2.5, (nx, ny, nd, x, y, d) => {
          if (nd < 0.52) return 0;
          if (d > fade * 0.85) return 0;
          return shade(R_CYAN, clamp(0.45 + fade * 0.48 - Math.abs(nd - 0.78) * 1.1, 0.1, 0.96), d);
        });
      }
      commit(0);
    };
    drawWave(50, cy + 16, 0.0);
    drawWave(112, cy + 2, 0.35);

    // 2. Two repulsor pod housings + glowing inner cyan cores
    const drawPod = (px, py, offset) => {
      const bright = 0.5 + 0.5 * Math.sin(ph * 4 + offset);
      ell(px, py + 5, 24, 10.5, (nx, ny, nd, x, y, d) => {
        if (nd < 0.25) return shade(R_CYAN, 0.18, d);
        return shade(R_CYAN, 0.52 + bright * 0.42 - Math.abs(nd - 0.65) * 0.9, d);
      });
      commit(OUT_B);
      ell(px, py - 2, 26, 9.8, (nx, ny, nd, x, y, d) => shade(R_SILV, 0.36 - ny * 0.34 - (nd > 0.78 ? 0.14 : 0), d));
      commit(OUT_D);
      ell(px, py + 4, 21, 7.6, (nx, ny, nd, x, y, d) => {
        return shade(R_CYAN, clamp(1.0 - nd * 0.78 + bright * 0.16, 0.15, 1.0), d);
      });
      commit(OUT_B);
    };
    drawPod(50, cy + 15, 0);
    drawPod(112, cy + 2, 1.3);

    // 3. Thick beveled metallic side edge wall
    poly([
      [14, cy + 2], [43, cy + 12], [125, cy - 5], [149, cy - 21],
      [149, cy - 9], [122, cy + 10], [41, cy + 24], [14, cy + 14]
    ], (u, v, x, y, d) => {
      const slot = (x > 38 && x < 126 && x % 14 < 4 && v > 0.42 && v < 0.78);
      if (slot) return shade(R_SILV, 0.12, d);
      return shade(R_SILV, 0.56 - v * 0.34 + (u > 0.8 ? 0.16 : 0), d);
    });
    commit(OUT_D);

    // 4. Streamlined brushed silver top deck pointing up-right
    poly([
      [14, cy + 2], [40, cy - 17], [120, cy - 30], [149, cy - 21],
      [125, cy - 5], [43, cy + 12]
    ], (u, v, x, y, d) => {
      // Racing cyan energy stripe sweeping nose to tail
      const sy = y + (x - 82) * 0.21;
      if (x > 40 && x < 126 && sy >= cy - 11 && sy <= cy - 7) {
        return shade(R_CYAN, 0.65 + pulse * 0.32, d);
      }
      // Subtle red tail accent chevron
      if (x > 28 && x < 46 && sy >= cy - 10 && sy <= cy - 2) {
        return shade(R_RED, 0.78 - v * 0.35, d);
      }
      // Grip chevrons
      const gx = (x - 54) % 18;
      if (x > 54 && x < 112 && sy >= cy - 22 && sy <= cy - 14) {
        const dist = Math.abs(gx - (sy - (cy - 18)) * 1.4 - 6);
        if (dist < 1.6) return shade(R_SILV, 0.24, d);
      }
      const brush = Math.sin(x * 0.32 + y * 0.1) * 0.03;
      const spec = u > 0.72 && v < 0.58 ? 0.16 : 0;
      return shade(R_SILV, 0.94 - v * 0.32 + brush + spec, d);
    });
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hoverboard_hi;
},
function(){
const hoverbike_hi = (() => {
  // ホバーバイク　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_RED   = makeRamp(["#4f0f1e", "#8e192d", "#c92a38", "#f04c4a", "#ff8d78", "#ffe4db"], 12);
  const R_DARK  = makeRamp(["#1a1e2e", "#2d354f", "#4e5b7d", "#7d8fb3", "#b8c8e0"], 10);
  const R_CYAN  = makeRamp(["#0f4d9e", "#1d9cf0", "#5ad2ff", "#c4f6ff", "#ffffff"], 10);
  const OUT_D = hex("#1b1020"), OUT_B = hex("#1255a6");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const rearBob = Math.round(Math.sin(ph) * 3.0);
    const frontBob = Math.round(Math.sin(ph + 0.9) * 6.5);
    const p1 = 0.5 + 0.5 * Math.sin(ph * 4);
    const p2 = 0.5 + 0.5 * Math.cos(ph * 4);
    const cy = 88;

    // 1. Wheelless front & rear glowing hover turbine pods
    const drawTurbine = (tx, ty, pulse) => {
      ell(tx, ty + 15 + Math.round(pulse * 5), 22, 6, (nx, ny, nd, x, y, d) => {
        if (nd < 0.42 || d > 0.68) return 0;
        return shade(R_CYAN, 0.5 + pulse * 0.45, d);
      });
      commit(0);
      ell(tx, ty, 24, 12.2, (nx, ny, nd, x, y, d) => shade(R_DARK, 0.52 - ny * 0.42, d));
      commit(OUT_D);
      ell(tx, ty + 4.5, 19.5, 7.8, (nx, ny, nd, x, y, d) => shade(R_CYAN, clamp(1.0 - nd * 0.72 + pulse * 0.16, 0.15, 1.0), d));
      commit(OUT_B);
    };
    drawTurbine(43, cy + 12 + rearBob, p1);
    drawTurbine(121, cy + 12 + frontBob, p2);

    // 2. Mechanical underside chassis
    poly([
      [42, cy - 2 + rearBob], [122, cy - 2 + frontBob],
      [117, cy + 10 + frontBob], [47, cy + 10 + rearBob]
    ], (u, v, x, y, d) => {
      const vent = (x > 64 && x < 102 && x % 8 < 3 && v > 0.3 && v < 0.75);
      return shade(R_DARK, vent ? 0.15 : 0.62 - v * 0.38, d);
    });
    commit(OUT_D);

    // 3. Rear exhaust jet flicker
    poly([
      [25, cy - 7 + rearBob], [11 - Math.round(p1 * 5), cy - 2 + rearBob], [25, cy + 3 + rearBob]
    ], (u, v, x, y, d) => shade(R_CYAN, clamp(u * 0.85 + p1 * 0.25 - Math.abs(v - 0.5) * 0.6, 0.2, 1.0), d));
    commit(OUT_B);

    // 4. Glossy crimson streamlined fairing cowling
    poly([
      [21, cy - 11 + rearBob], [43, cy - 26 + rearBob], [66, cy - 14 + rearBob],
      [88, cy - 14 + frontBob], [109, cy - 28 + frontBob], [139, cy - 9 + frontBob],
      [147, cy + 0 + frontBob], [124, cy + 5 + frontBob], [32, cy + 5 + rearBob]
    ], (u, v, x, y, d) => {
      const midY = cy - 4 + (rearBob + frontBob) * 0.5;
      // Sleek silver racing stripe along mid flank
      if (x > 52 && x < 114 && Math.abs(y - midY) < 2.2) return shade(R_DARK, 0.88, d);
      // Glossy curved specular highlight crest along front hood
      const glint = x > 105 && x < 134 && v < 0.34 && v > 0.14;
      if (glint) return shade(R_RED, 0.96, d);
      const seam = (x === 74 || x === 98) ? -0.14 : 0;
      return shade(R_RED, 0.90 - v * 0.68 + seam, d);
    });
    // Headlight glowing strip
    rbox(134, cy - 6 + frontBob, 11, 5, 2, (u, v, x, y, d) => shade(R_CYAN, 0.72 + u * 0.28, d));
    commit(OUT_D);

    // 5. Sculpted dark rider saddle
    poly([
      [48, cy - 18 + rearBob], [82, cy - 16 + frontBob],
      [80, cy - 7 + frontBob], [50, cy - 7 + rearBob]
    ], (u, v, x, y, d) => shade(R_DARK, 0.55 - v * 0.38, d));
    commit(OUT_D);

    // 6. Tinted cyan windscreen + handlebar grips
    poly([
      [100, cy - 25 + frontBob], [116, cy - 40 + frontBob],
      [126, cy - 30 + frontBob], [112, cy - 18 + frontBob]
    ], (u, v, x, y, d) => {
      const streak = Math.abs((u - 0.35) + (v - 0.3) * 0.7) < 0.12;
      return shade(R_CYAN, streak ? 0.98 : 0.72 - v * 0.36, d);
    });
    commit(OUT_D);
    rbox(91, cy - 30 + frontBob, 14, 7, 2, (u, v, x, y, d) => shade(R_DARK, 0.85 - v * 0.62, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hoverbike_hi;
},
function(){
const deepseasub_hi = (() => {
  // 深海探査艇　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WHITE = makeRamp(["#45567a", "#788fb8", "#b4c8e3", "#e2edfa", "#f8fbff", "#ffffff"], 12);
  const R_YELL  = makeRamp(["#7a410f", "#c7741a", "#f2b22e", "#ffe066", "#fff8cc"], 10);
  const R_GLASS = makeRamp(["#10346e", "#1d6bc7", "#48bdf7", "#b5f0ff", "#ffffff"], 10);
  const R_STEEL = makeRamp(["#1d2438", "#3a4766", "#6b7e9e", "#a9bcd6", "#e0ecfa"], 8);
  const OUT_D = hex("#14172b"), OUT_C = hex("#1f78c4");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      const dx = x - (x0 + vx * u), dy = y - (y0 + vy * u);
      const dist = Math.hypot(dx, dy);
      if (dist <= r) {
        const c = fn(u, dist / r, dx, dy, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 3.5);
    const cy = 85 + bob;
    const flicker = 0.5 + 0.5 * Math.sin(ph * 6);
    const grip = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Opaque dithered yellow searchlight cone
    const reach = 42 + Math.round(flicker * 7);
    poly([
      [105, cy - 26], [105 + reach, cy - 46], [105 + reach, cy + 4], [105, cy - 16]
    ], (u, v, x, y, d) => {
      const fade = (1 - u * 0.85) * (1 - Math.abs(v - 0.5) * 1.45);
      if (fade < 0.08 || (fade < 0.6 && d > fade / 0.6)) return 0;
      return shade(R_YELL, clamp(0.55 + fade * 0.48 + flicker * 0.1, 0.35, 0.99), d);
    });
    commit(0);

    // 2. Rear tail housing, rudder fin & spinning shrouded propeller
    poly([[20, cy - 14], [54, cy - 21], [54, cy + 19], [23, cy + 12]], (u, v, x, y, d) => shade(R_WHITE, 0.90 - v * 0.55, d));
    poly([[23, cy - 14], [38, cy - 35], [51, cy - 35], [44, cy - 14]], (u, v, x, y, d) => shade(R_YELL, 0.86 - v * 0.52, d));
    commit(OUT_D);
    const spinH = 7 + Math.round(Math.abs(Math.sin(ph * 8)) * 9);
    rbox(15, cy - spinH, 7, spinH * 2, 2, (u, v, x, y, d) => shade(R_STEEL, 0.78 - Math.abs(v - 0.5) * 0.9, d));
    commit(OUT_D);

    // 3. Far manipulator arm
    const j1 = Math.round(grip * 4.5);
    cap(90, cy + 14, 114, cy + 7, 3.8, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.55 - dy * 0.1, d));
    cap(114, cy + 7, 130, cy + 12, 3.4, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.62 - dy * 0.1, d));
    cap(130, cy + 12, 139, cy + 5 - j1, 2.5, () => R_STEEL[1]);
    cap(130, cy + 12, 139, cy + 17 + j1, 2.5, () => R_STEEL[1]);
    commit(OUT_D);

    // 4. Bottom landing skids
    rbox(41, cy + 34, 54, 7, 2, (u, v, x, y, d) => shade(R_STEEL, 0.52 - v * 0.34, d));
    rbox(49, cy + 25, 7, 11, 1, (u, v, x, y, d) => shade(R_STEEL, 0.65 - u * 0.35, d));
    rbox(79, cy + 25, 7, 11, 1, (u, v, x, y, d) => shade(R_STEEL, 0.65 - u * 0.35, d));
    commit(OUT_D);

    // 5. Top hatch tower & floodlight housing
    rbox(61, cy - 46, 27, 18, 5, (u, v, x, y, d) => shade(R_YELL, 0.90 - v * 0.54, d));
    rbox(88, cy - 30, 18, 16, 4, (u, v, x, y, d) => u > 0.72 ? shade(R_YELL, 0.85 + flicker * 0.15, d) : shade(R_STEEL, 0.62 - v * 0.36, d));
    commit(OUT_D);

    // 6. Main white pressure sphere + equatorial orange stripe + observation dome
    ell(74, cy, 36, 34, (nx, ny, nd, x, y, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - nd));
      const diff = clamp(-0.42 * nx - 0.52 * ny + 0.72 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.32 * nx - 0.42 * ny + 0.85 * nz, 0, 1), 12);
      if (ny > 0.08 && ny < 0.25) {
        return shade(R_YELL, 0.28 + diff * 0.68, d);
      }
      return shade(R_WHITE, clamp(0.18 + diff * 0.68 + spec * 0.35, 0.08, 0.99), d);
    });
    // Bolted steel ring around dome glass
    ell(92, cy - 4, 18.5, 17, (nx, ny, nd, x, y, d) => {
      if (nd > 0.76) {
        const ang = Math.atan2(ny, nx);
        const bolt = Math.abs(Math.sin(ang * 6)) < 0.16 && nd > 0.82 && nd < 0.94;
        return shade(R_STEEL, bolt ? 0.15 : 0.72 - ny * 0.3, d);
      }
      const nz = Math.sqrt(Math.max(0, 1 - nd / 0.76));
      const diff = clamp(-0.4 * nx - 0.45 * ny + 0.78 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.35 * nx - 0.4 * ny + 0.85 * nz, 0, 1), 14);
      return shade(R_GLASS, clamp(0.16 + diff * 0.65 + spec * 0.5, 0.08, 1.0), d);
    });
    commit(OUT_D);

    // 7. Near articulated manipulator arm
    const j2 = Math.round(grip * 5.5);
    cap(79, cy + 23, 108, cy + 27, 4.8, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.72 - dy * 0.08, d));
    cap(108, cy + 27, 129, cy + 23, 4.2, (u, r, dx, dy, x, y, d) => shade(R_WHITE, 0.76 - dy * 0.09, d));
    ell(108, cy + 27, 6.2, 6.2, (nx, ny, nd, x, y, d) => shade(R_YELL, 0.85 - (nx + ny) * 0.32, d));
    cap(129, cy + 23, 142, cy + 13 - j2, 3.0, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.62 - dy * 0.12, d));
    cap(129, cy + 23, 142, cy + 30 + j2, 3.0, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.48 - dy * 0.12, d));
    commit(OUT_D);

    // 8. Rising specular bubbles
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      const bx = 132 + k * 8 + Math.sin(u * Math.PI * 2 + k) * 3.5;
      const by = 92 - u * 68;
      if (by >= 16 && by <= 104) {
        const br = 5.2 - k * 1.1;
        ell(bx, by, br, br, (nx, ny, nd, x, y, d) => {
          if (nd > 0.72) return R_GLASS[2];
          if (nx < -0.1 && ny < -0.1 && Math.hypot(nx + 0.35, ny + 0.35) < 0.42) return R_GLASS[4];
          return shade(R_GLASS, 0.52 - ny * 0.25, d);
        });
        commit(OUT_C);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deepseasub_hi;
},
function(){
const balloonship_hi = (() => {
  // 気球船　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_CREAM = makeRamp(["#8a7052", "#b89c78", "#dfd0ae", "#f5ebd2", "#fffcf0"], 12);
  const R_WOOD  = makeRamp(["#361c14", "#63321c", "#965429", "#c27d42", "#e3a668"], 10);
  const R_SAIL  = makeRamp(["#8ba0bf", "#bfd1e6", "#e6effa", "#ffffff"], 8);
  const R_RED   = makeRamp(["#6e1b24", "#bd3a38", "#ee6e5c"], 6);
  const R_BRASS = makeRamp(["#6e4312", "#c78b22", "#f5ca4c", "#fff2a8"], 6);
  const OUT_D = hex("#261519"), COL_ROPE = hex("#5c321d");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, r, col) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      if (Math.hypot(x - (x0 + vx * u), y - (y0 + vy * u)) <= r) {
        const i = y * S + x; lyr[i] = 1; tmp[i] = col;
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  // Pre-build static balloon + wooden gondola hull offset around (by=54, sy=116)
  const staticBuf = new Uint32Array(S * S);
  const bx = 80, by0 = 54, sy0 = 116;

  // Suspension rigging ropes
  line(49, by0 + 25, 60, sy0 - 4, 1.0, COL_ROPE);
  line(68, by0 + 31, 73, sy0 - 4, 1.0, COL_ROPE);
  line(96, by0 + 31, 91, sy0 - 4, 1.0, COL_ROPE);
  line(114, by0 + 25, 105, sy0 - 4, 1.0, COL_ROPE);
  commit(0);

  // Rear rudder fin
  poly([[22, by0 - 9], [38, by0 - 4], [38, by0 + 12], [22, by0 + 18]], (u, v, x, y, d) => {
    return shade(v < 0.45 ? R_RED : R_WOOD, 0.78 - v * 0.42 + u * 0.14, d);
  });
  commit(OUT_D);

  // Large cream oval gasbag with longitudinal fabric gores & leather harness straps
  ell(bx, by0, 58, 34, (nx, ny, nd, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nd));
    const diff = clamp(-0.36 * nx - 0.50 * ny + 0.78 * nz, 0, 1);
    const strapH = Math.abs(ny) < 0.11;
    const strapV = Math.abs(nx - 0.48) < 0.065 || Math.abs(nx + 0.44) < 0.065;
    if (strapH || strapV) {
      const stitch = (strapH && ((x & 3) === 0)) ? -0.18 : 0;
      return shade(R_WOOD, 0.40 + diff * 0.52 + stitch, d);
    }
    const goreSeam = Math.min(Math.abs(ny - 0.42), Math.abs(ny + 0.42), Math.abs(ny - 0.76), Math.abs(ny + 0.76)) < 0.032;
    const puff = Math.cos(ny * 8.5) * 0.05;
    return shade(R_CREAM, clamp(0.18 + diff * 0.76 + puff - (goreSeam ? 0.22 : 0), 0.08, 0.99), d);
  });
  // Brass nose cap cone
  ell(bx + 54, by0, 7, 9, (nx, ny, nd, x, y, d) => shade(R_BRASS, 0.88 - (nx + ny) * 0.35, d));
  commit(OUT_D);

  // Bowsprit + planked wooden sky-ship hull
  line(110, sy0 - 4, 134, sy0 - 16, 2.2, R_WOOD[3]);
  commit(OUT_D);
  poly([
    [47, sy0 - 6], [110, sy0 - 6], [126, sy0 - 12], [114, sy0 + 11],
    [96, sy0 + 18], [58, sy0 + 18], [44, sy0 + 4]
  ], (u, v, x, y, d) => {
    const plank = ((y - sy0) % 5 === 0) ? -0.22 : 0;
    const rail = v < 0.2 ? 0.2 : 0;
    return shade(R_WOOD, clamp(0.76 - v * 0.48 + rail + plank, 0.08, 0.95), d);
  });
  // Brass portholes along wooden hull
  for (const px of [62, 78, 94]) {
    ell(px, sy0 + 3, 3.6, 3.6, (nx, ny, nd, x, y, d) => nd > 0.6 ? R_BRASS[2] : R_BRASS[3]);
  }
  commit(OUT_D);
  // Central mast pole & pennant pole
  line(82, sy0 - 31, 82, sy0 - 4, 2.2, R_WOOD[2]);
  line(49, sy0 - 20, 49, sy0 - 4, 1.5, R_WOOD[2]);
  commit(OUT_D);

  staticBuf.set(data);
  let yMin = S, yMax = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (staticBuf[y * S + x]) {
    if (y < yMin) yMin = y; if (y > yMax) yMax = y;
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 5.5);
    const swell = Math.sin(ph * 2);

    // Copy pre-baked static balloon & hull shifted vertically
    for (let y = yMin; y <= yMax; y++) {
      const ty = y + bob;
      if (ty < 0 || ty >= S) continue;
      data.set(staticBuf.subarray(y * S, y * S + S), ty * S);
    }

    // Dynamic billowing white sail between balloon & wooden hull
    const sy = sy0 + bob;
    const bulge = 5 + (swell * 0.5 + 0.5) * 8;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      pts.push([84 + Math.sin(u * Math.PI) * (15 + bulge), sy - 29 + u * 23]);
    }
    for (let k = 10; k >= 0; k--) {
      const u = k / 10;
      pts.push([82 + Math.sin(u * Math.PI) * 4.5, sy - 29 + u * 23]);
    }
    poly(pts, (u, v, x, y, d) => {
      const seam = ((y - (sy - 29)) % 6 === 0) ? -0.14 : 0;
      return shade(R_SAIL, clamp(0.42 + u * 0.54 - v * 0.22 + seam, 0.1, 0.99), d);
    });
    commit(OUT_D);

    // Rear flapping red pennant flag
    const fw = Math.sin(ph * 4) * 3.5;
    poly([[49, sy - 20], [49, sy - 8], [30, sy - 12 + fw]], (u, v, x, y, d) => shade(R_RED, 0.72 + (1 - u) * 0.25 - v * 0.25, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balloonship_hi;
},
function(){
const steamship_hi = (() => {
  // 蒸気船　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_HULL  = makeRamp(["#151624", "#24283b", "#3a415c", "#586285"], 8);
  const R_RED   = makeRamp(["#5c1721", "#a3292d", "#d9413b", "#f77d6b"], 8);
  const R_WHITE = makeRamp(["#7f91b0", "#b2c3db", "#e1ebf7", "#ffffff"], 8);
  const R_SMOKE = makeRamp(["#a6b8cf", "#cad8ea", "#e8f0fa", "#ffffff"], 8);
  const R_GLASS = makeRamp(["#1f4b87", "#48a2e6", "#bae8ff"], 6);
  const OUT_D = hex("#141221"), OUT_S = hex("#7f92b0"), COL_Y = hex("#ffde73");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function rbox(x0, y0, w, h, rad, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const dx = x < x0 + rad ? x0 + rad - x : (x > x1 - rad ? x - (x1 - rad) : 0);
      const dy = y < y0 + rad ? y0 + rad - y : (y > y1 - rad ? y - (y1 - rad) : 0);
      if (dx * dx + dy * dy <= rad * rad + 0.35) {
        const c = fn((x - x0) / Math.max(1, w - 1), (y - y0) / Math.max(1, h - 1), x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }
  function line(x0, y0, x1, y1, r, col) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      if (Math.hypot(x - (x0 + vx * u), y - (y0 + vy * u)) <= r) {
        const i = y * S + x; lyr[i] = 1; tmp[i] = col;
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bowBob = Math.round(Math.sin(ph) * 3.5);
    const sy = 102 + Math.round(Math.sin(ph - 0.5) * 2.2);

    // 1. Alternating round white steam puffs rising cleanly from twin funnels
    const puff = (fx, fy, offset) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + offset + k * 24) % 48) / 48;
        if (u > 0.86) continue;
        const p = u / 0.86;
        const px = fx - p * 16 + Math.sin(p * Math.PI * 2) * 2.5;
        const py = fy - p * 38;
        const rad = 6.2 + p * 6.8;
        if (py - rad < 10) continue;
        ell(px, py, rad, rad * 0.82, (nx, ny, nd, x, y, d) => {
          return shade(R_SMOKE, clamp(0.68 - ny * 0.36 - nx * 0.16, 0.1, 0.99), d);
        });
        commit(OUT_S);
      }
    };
    puff(59, sy - 43, 0);
    puff(86, sy - 43, 24);

    // 2. Bow mast & stay rigging line
    line(123, sy - 4 + bowBob, 123, sy - 41 + bowBob, 1.8, R_HULL[2]);
    line(123, sy - 39 + bowBob, 141, sy - 2 + bowBob, 0.9, R_WHITE[0]);
    commit(OUT_D);

    // 3. Twin red-and-black tilted ocean liner funnels
    for (const fx of [54, 82]) {
      poly([
        [fx + 1, sy - 40], [fx + 17, sy - 40], [fx + 14, sy - 13], [fx - 2, sy - 13]
      ], (u, v, x, y, d) => {
        if (v < 0.34) return shade(R_HULL, 0.78 - u * 0.56, d);
        if (v > 0.34 && v < 0.41) return shade(R_HULL, 0.25, d);
        return shade(R_RED, 0.88 - Math.abs(u - 0.32) * 0.72, d);
      });
      commit(OUT_D);
    }

    // 4. White upper superstructure cabins
    rbox(41, sy - 20, 66, 16, 2, (u, v, x, y, d) => shade(R_WHITE, 0.95 - v * 0.45, d));
    for (let x = 47; x <= 97; x += 11) {
      rbox(x, sy - 15, 7, 5, 1, (u, v, x0, y0, d) => shade(R_GLASS, 0.88 - v * 0.65, d));
    }
    commit(OUT_D);

    // 5. White lower main deck cabin
    rbox(31, sy - 7, 90, 16, 2, (u, v, x, y, d) => shade(R_WHITE, 0.96 - v * 0.42, d));
    for (let i = 0; i < 8; i++) {
      const px = 37 + i * 10;
      rbox(px, sy - 2, 5, 5, 1, (u, v, x0, y0, d) => (i % 2 === 0) ? shade(R_GLASS, 0.8 - v * 0.5, d) : COL_Y);
    }
    commit(OUT_D);

    // 6. Black riveted hull with sharp right bow & red lower waterline
    poly([
      [18, sy + 4], [132, sy + 2 + bowBob], [146, sy + 0 + bowBob],
      [132, sy + 32 + bowBob * 0.5], [29, sy + 32], [20, sy + 18]
    ], (u, v, x, y, d) => {
      if (v > 0.58) return shade(R_RED, 0.82 - (v - 0.58) * 1.45, d);
      const seam = (v > 0.14 && v < 0.55 && ((x % 22 === 0) || (y === sy + 12))) ? -0.14 : 0;
      return shade(R_HULL, clamp(0.86 - v * 0.9 + seam, 0.05, 0.95), d);
    });
    for (let px = 36; px <= 118; px += 13) {
      ell(px, sy + 13, 2.2, 2.2, () => COL_Y);
    }
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steamship_hi;
},
function(){
const yacht_hi = (() => {
  // ヨット　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_WHITE = makeRamp(["#6d87b0", "#a6bedc", "#dbe8f7", "#ffffff"], 10);
  const R_BLUE  = makeRamp(["#113f8f", "#1d6fd4", "#3ba8f5", "#99dcff"], 10);
  const R_MAST  = makeRamp(["#223052", "#475f8f", "#8ba6cc", "#d4e4f7"], 8);
  const R_RED   = makeRamp(["#8c1f2e", "#e0464c", "#ff9187"], 6);
  const OUT_D = hex("#141a33"), OUT_M = hex("#385180");

  const src = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) src[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) src[i] = outC;
      }
    }
    clearL();
  }
  function line(x0, y0, x1, y1, r, col) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      if (Math.hypot(x - (x0 + vx * u), y - (y0 + vy * u)) <= r) {
        const i = y * S + x; lyr[i] = 1; tmp[i] = col;
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    src.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const billow = Math.sin(ph * 2);
    const b1 = 7 + (billow * 0.5 + 0.5) * 8;
    const b2 = 5 + (billow * 0.5 + 0.5) * 7;
    const mx = 78, topY = 20, deckY = 112;

    // Tiny flapping red masthead pennant
    poly([[mx, topY], [mx, topY + 7], [mx - 16, topY + 2 + billow * 2.5]], (u, v, x, y, d) => shade(R_RED, 0.72 + u * 0.25, d));
    commit(OUT_D);

    // Blue-and-white billowing mainsail (left triangle)
    const mPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      mPts.push([mx - (47 * u - Math.sin(u * Math.PI) * b1 * 0.65), topY + 7 + u * (deckY - topY - 18)]);
    }
    mPts.push([mx - 2, deckY - 11]);
    poly(mPts, (u, v, x, y, d) => {
      const seam = ((y - (topY + 10)) % 14 === 0) ? -0.09 : 0;
      if (v > 0.36 && v < 0.52) return shade(R_BLUE, clamp(0.45 + u * 0.48 + seam, 0.1, 0.99), d);
      if (v > 0.66 && v < 0.78) return shade(R_BLUE, clamp(0.28 + u * 0.38 + seam, 0.08, 0.9), d);
      return shade(R_WHITE, clamp(0.48 + u * 0.50 - v * 0.12 + seam, 0.1, 0.99), d);
    });
    commit(OUT_M);

    // Crisp billowing white jib sail (right triangle)
    const jPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      jPts.push([mx + 5 + (50 * u + Math.sin(u * Math.PI) * b2 * 0.85), topY + 14 + u * (deckY - topY - 21)]);
    }
    jPts.push([mx + 5, deckY - 9]);
    poly(jPts, (u, v, x, y, d) => {
      const seam = ((y - (topY + 16)) % 15 === 0) ? -0.08 : 0;
      if (u < 0.32) return shade(R_BLUE, clamp(0.48 + u * 0.65 - v * 0.2, 0.1, 0.95), d);
      return shade(R_WHITE, clamp(0.55 + u * 0.42 - v * 0.16 + seam, 0.1, 0.99), d);
    });
    commit(OUT_M);

    // Tall metallic mast, boom & stays
    line(mx, topY, mx, deckY, 2.5, R_MAST[2]);
    line(mx - 1, topY + 2, mx - 1, deckY, 1.0, R_MAST[3]);
    line(mx - 48, deckY - 11, mx + 2, deckY - 11, 2.0, R_MAST[1]);
    line(mx + 2, topY + 12, 138, deckY - 5, 0.9, R_MAST[0]);
    commit(OUT_D);

    // Slender white yacht hull facing right with blue racing stripe
    poly([
      [25, deckY - 2], [75, deckY - 9], [106, deckY - 2], [139, deckY - 7],
      [129, deckY + 13], [109, deckY + 22], [40, deckY + 22], [27, deckY + 13]
    ], (u, v, x, y, d) => {
      const dy = y - deckY;
      if (dy >= 6 && dy <= 10) return shade(R_BLUE, 0.85 - (dy - 6) * 0.16 + (u > 0.7 ? 0.1 : 0), d);
      return shade(R_WHITE, clamp(0.98 - v * 0.68, 0.1, 0.99), d);
    });
    // Sleek cabin tinted glass
    poly([[69, deckY - 4], [97, deckY - 4], [95, deckY + 2], [71, deckY + 2]], (u, v, x, y, d) => {
      return v < 0.4 && u > 0.2 && u < 0.6 ? R_BLUE[3] : shade(R_MAST, 0.25 + (1 - v) * 0.2, d);
    });
    commit(OUT_D);

    // Gentle rolling tilt as it sails forward
    data.fill(0);
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 3.0);
    const cx = 82, cy = 84;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    for (let y = 6; y < S - 6; y++) {
      const dy = y - (cy + bob);
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const dx = x - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const c = src[sy * S + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return yacht_hi;
},
function(){
const kayak_hi = (() => {
  // カヤック　12fps・48コマ
  const S = 164, N = 48;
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
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(r, v, d) { return r[clamp((v * (r.length - 1) + (d - 0.5) * 0.42) | 0, 0, r.length - 1)]; }

  const R_ORG  = makeRamp(["#5c1c0b", "#9e3814", "#d96018", "#f79424", "#ffc75c", "#fff0cf"], 12);
  const R_DARK = makeRamp(["#181a28", "#2d3347", "#505a78", "#8896b8"], 8);
  const R_YELL = makeRamp(["#9e6412", "#d99a1e", "#fbd03a", "#fff3b5"], 8);
  const OUT_D = hex("#221216");

  const tmp = new Uint32Array(S * S);
  const lyr = new Uint8Array(S * S);
  function clearL() { lyr.fill(0); tmp.fill(0); }
  function commit(outC = OUT_D) {
    for (let y = 2; y < S - 2; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (lyr[i]) data[i] = tmp[i];
        else if (outC && (lyr[i - 1] || lyr[i + 1] || lyr[i - S] || lyr[i + S])) data[i] = outC;
      }
    }
    clearL();
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const c = fn(nx, ny, nd, x, y, BAYER[y & 3][x & 3] / 16);
          if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / l2, 0, 1);
      const dx = x - (x0 + vx * u), dy = y - (y0 + vy * u);
      const dist = Math.hypot(dx, dy);
      if (dist <= r) {
        const c = fn(u, dist / r, dx, dy, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }
  function poly(pts, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(S - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(S - 5, Math.ceil(y1));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) ins = !ins;
      }
      if (ins) {
        const c = fn((x - x0) / w, (y - y0) / h, x, y, BAYER[y & 3][x & 3] / 16);
        if (c) { const i = y * S + x; lyr[i] = 1; tmp[i] = c; }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bowLift = Math.sin(ph) * 4.5;
    const cy = 94;

    // 1. Sleek pointed glossy orange kayak hull facing right
    poly([
      [12, cy - 2 - bowLift * 0.4], [41, cy - 16], [120, cy - 16 + bowLift * 0.4],
      [150, cy - 4 + bowLift], [127, cy + 16 + bowLift * 0.4],
      [100, cy + 23], [59, cy + 23], [30, cy + 14]
    ], (u, v, x, y, d) => {
      const chine = v > 0.62 && v < 0.68 && u > 0.14 && u < 0.86;
      const spec = u > 0.56 && u < 0.84 && v > 0.14 && v < 0.30;
      if (spec) return shade(R_ORG, 0.96, d);
      return shade(R_ORG, clamp(0.86 - v * 0.72 - (chine ? 0.24 : 0), 0.08, 0.96), d);
    });
    // Deck bungee cord lashings fore & aft
    const cord = (x0, y0, x1, y1) => {
      const steps = 12;
      for (let k = 0; k <= steps; k++) {
        const px = Math.round(x0 + (x1 - x0) * k / steps);
        const py = Math.round(y0 + (y1 - y0) * k / steps);
        lyr[py * S + px] = 1; tmp[py * S + px] = R_DARK[1];
      }
    };
    cord(106, cy - 10, 122, cy - 4);
    cord(106, cy - 2, 122, cy - 8);
    cord(38, cy - 6, 52, cy - 11);
    cord(38, cy - 10, 52, cy - 3);
    commit(OUT_D);

    // 2. Dark recessed cockpit coaming rim
    ell(80, cy - 4, 26, 11, (nx, ny, nd, x, y, d) => shade(R_DARK, 0.68 - ny * 0.45, d));
    ell(80, cy - 2, 21, 7.2, (nx, ny, nd, x, y, d) => shade(ny > 0.1 ? R_DARK : R_ORG, ny > 0.1 ? 0.12 : 0.24, d));
    commit(OUT_D);

    // 3. Double-bladed yellow paddle rocking cleanly left & right
    const tilt = 0.56 * Math.sin(ph * 2 + 0.85);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const px0 = 80, py0 = 78 + Math.sin(ph) * 2.0;
    const half = 36;
    const x1 = px0 - cs * half, y1 = py0 - sn * half;
    const x2 = px0 + cs * half, y2 = py0 + sn * half;
    cap(x1, y1, x2, y2, 2.8, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.78 - dy * 0.18, d));
    commit(OUT_D);

    const drawBlade = (bx, by, sign) => {
      const ex = bx + sign * cs * 16, ey = by + sign * sn * 16;
      cap(bx, by, ex, ey, 8.6, (u, r, dx, dy, x, y, d) => {
        const rib = r < 0.22 ? 0.12 : 0;
        return shade(R_YELL, clamp(0.76 - dy * 0.06 - u * 0.08 + rib, 0.12, 0.99), d);
      });
      commit(OUT_D);
    };
    drawBlade(x1, y1, -1);
    drawBlade(x2, y2, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kayak_hi;
}
]);
