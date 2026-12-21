window.pixelBatch("2411-hi",[
function(){
const dullahan_hi = (() => {
  // デュラハン　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_ARMOR = mkRamp(["#12101f", "#232436", "#3c3e59", "#5e6287", "#8890b8", "#b8c0e0"], 9);
  const R_TRIM = mkRamp(["#141f38", "#1f4978", "#3074a8", "#5aa4cf", "#9beeff"], 7);
  const R_GHOST = mkRamp(["#1c3866", "#2a629e", "#3ea6ff", "#88dcff", "#d4f7ff", "#ffffff"], 8);
  const OUT_D = hex("#100e1c"), OUT_M = hex("#26283f"), OUT_L = hex("#505780");
  const FL_0 = hex("#1855c9"), FL_1 = hex("#3ea6ff"), FL_2 = hex("#9beeff"), FL_3 = hex("#ffffff");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 14, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.90 : raw > 0.48 ? 0.62 : raw > 0.26 ? 0.36 : 0.14;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 82 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Flowing dark-indigo cape behind back
  const spCape = renderPart(24, 52, 92, 144, (x, y) => polySDF(x, y, [[62, 56], [84, 58], [68, 128], [50, 138], [40, 124], [28, 132], [38, 92]]),
    (x, y, d, diff, dit) => shade(R_TRIM, 0.18 + diff * 0.56 + Math.sin((x - 52) * 0.28) * 0.14, dit));

  // Heavy black-iron greaves & armored boots
  const spLegs = renderPart(56, 94, 114, 152, (x, y) => {
    const l1 = smin(cap(x, y, 70, 98, 66, 136, 9.2, 6.8), ell(x, y, 70, 143, 10.6, 5.2, 0.05), 1.4);
    const l2 = smin(cap(x, y, 92, 98, 96, 136, 8.8, 6.6), ell(x, y, 101, 143, 10.8, 5.2, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_ARMOR, 0.22 + diff * 0.68 + (Math.abs(y - 118) < 2.2 ? 0.26 : 0) + (d > -2.2 ? 0.16 : 0), dit));

  // Headless knight breastplate + glowing open collar gorget
  const spTorso = renderPart(50, 44, 114, 104, (x, y) => {
    const bp = polySDF(x, y, [[58, 50], [104, 50], [106, 72], [95, 96], [68, 96], [56, 74]]);
    const rSh = ell(x, y, 101, 58, 10.5, 9.2, 0.2);
    return smin(bp, rSh, 2.0);
  }, (x, y, d, diff, dit) => {
    if (y < 57 && x > 66 && x < 98) return y < 53 ? OUT_D : shade(R_TRIM, 0.45 + diff * 0.5, dit);
    if (y > 88 && y < 94) return shade(R_TRIM, 0.48 + diff * 0.48, dit);
    // Spectral cyan seam down center chest
    if (Math.abs(x - 84) < 1.5 && y > 58 && y < 88) return FL_1;
    return shade(R_ARMOR, 0.24 + diff * 0.66 + (d > -2.4 ? 0.18 : 0), dit);
  });

  // Glowing detached knight helmet tucked under near arm!
  const spHeldHelm = renderPart(84, 60, 134, 114, (x, y) => {
    const dome = polySDF(x, y, [[96, 102], [96, 78], [109, 68], [124, 74], [126, 98], [116, 108], [102, 106]]);
    const crest = polySDF(x, y, [[104, 72], [110, 61], [118, 72]]);
    return Math.min(dome, crest);
  }, (x, y, d, diff, dit) => {
    if (y >= 84 && y <= 90 && x >= 106 && x <= 125) return OUT_D; // dark visor slit
    if (y >= 95 && y <= 98 && x >= 110 && x <= 121 && ((x | 0) % 3 === 0)) return OUT_D; // breath vents
    return shade(R_GHOST, 0.28 + diff * 0.68 + (d > -2.2 ? 0.16 : 0), dit);
  });

  // Foreground armored pauldron & cradling arm
  const spNearArm = renderPart(38, 46, 118, 116, (x, y) => {
    const paul = ell(x, y, 58, 60, 13.8, 11.4, -0.2);
    const u = cap(x, y, 56, 66, 62, 94, 8.6, 7.2);
    const f = cap(x, y, 62, 94, 100, 102, 7.4, 6.4);
    const hand = ell(x, y, 106, 102, 7.6, 6.4, 0.1);
    return smin(smin(paul, u, 2.5), smin(f, hand, 1.5), 2.5);
  }, (x, y, d, diff, dit) => shade(R_ARMOR, 0.26 + diff * 0.68 + (d > -2.2 ? 0.18 : 0), dit));

  function drawNeckFlame(cx, cy, h, w, ph) {
    for (let j = -Math.ceil(h); j <= 4; j++) {
      const frac = clamp(1 - (-j / h), 0, 1);
      const sway = Math.sin(ph + j * 0.24) * (1 - frac) * 5.2;
      const rx = w * Math.sqrt(frac + 0.08);
      for (let i = -Math.ceil(w) - 4; i <= Math.ceil(w) + 4; i++) {
        const dist = Math.abs(i - sway) / (rx + 0.01);
        if (dist <= 1.0) {
          const tx = Math.round(cx + i), ty = Math.round(cy + j);
          if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
          data[ty * S + tx] = dist < 0.36 && j > -h * 0.55 ? FL_3 : (dist < 0.68 ? FL_2 : (dist < 0.90 ? FL_1 : FL_0));
        }
      }
    }
  }

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(-Math.sin(a) * 2.2), wave = Math.sin(a * 2);

    const { x0, y0, w, h, px } = spCape;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + sy; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 24) / 68), 1.5) * wave * 4.5);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    blit(spLegs, 0, 0);
    // Roaring cyan ghostly flames rising from headless neck!
    drawNeckFlame(81, 48 + sy, 28 + Math.sin(a * 3) * 5.0, 12.5, a * 3);
    drawNeckFlame(73, 49 + sy, 18 + Math.cos(a * 3) * 3.5, 7.5, a * 3 + 1.8);
    drawNeckFlame(90, 49 + sy, 17 + Math.sin(a * 3 + 1.0) * 3.5, 7.0, a * 3 + 3.2);
    blit(spTorso, 0, sy);
    blit(spHeldHelm, 0, sy);
    // Glowing pale-cyan eyes inside held helmet visor
    const glow = Math.sin(a * 2) > 0.2 ? FL_3 : FL_2;
    for (const ex of [112, 121]) {
      plot(ex - 1, 87 + sy, FL_1); plot(ex, 87 + sy, glow); plot(ex + 1, 87 + sy, FL_1);
    }
    blit(spNearArm, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dullahan_hi;
},
function(){
const harpy_hi = (() => {
  // ハーピー　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_WING = mkRamp(["#2e1612", "#4e2a1e", "#7d462e", "#b56e40", "#d99254", "#f0ba78"], 10);
  const R_SKIN = mkRamp(["#5c3128", "#8c5136", "#b8704a", "#db9669", "#f4be91", "#ffe0ba"], 9);
  const R_HAIR = mkRamp(["#6e4110", "#9e681c", "#d19728", "#f5c742", "#ffe67a", "#fff8bd"], 8);
  const R_PLUME = mkRamp(["#520f1c", "#82182b", "#bf293e", "#e8505e", "#ff878f"], 7);
  const R_TALON = mkRamp(["#4f3412", "#8f601d", "#cfa02e", "#ffd966"], 6);
  const OUT_D = hex("#20121f"), OUT_M = hex("#452522"), OUT_L = hex("#75432e");
  const EYE_D = hex("#232136"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const wingBase = [
    [0, 0], [-14, -22], [-34, -44], [-58, -54], [-64, -47],
    [-54, -36], [-66, -32], [-66, -25], [-52, -18], [-62, -12],
    [-58, -5], [-46, -1], [-50, 6], [-42, 12], [-28, 14], [-14, 13], [0, 10]
  ];
  function buildWing(ox, oy, sc, rot, dim) {
    const co = Math.cos(rot), si = Math.sin(rot);
    const pts = wingBase.map(([u, v]) => [ox + (u * co - v * si) * sc, oy + (u * si + v * co) * sc]);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return renderPart(x0 - 2, y0 - 2, x1 + 2, y1 + 2, (x, y) => polySDF(x, y, pts),
      (x, y, d, diff, dit) => {
        const dx = (x - ox) / sc, dy = (y - oy) / sc;
        const u = dx * co + dy * si, v = -dx * si + dy * co;
        const rad = Math.hypot(u, v + 6), ang = Math.atan2(v - 6, u + 8);
        const tier = rad < 24 ? 2 : rad < 40 ? 1 : 0;
        const seam = Math.abs(Math.sin(ang * (tier === 2 ? 9 : 11) + tier * 0.4));
        if ((seam < 0.14 && rad > 10) || Math.abs(rad - 24) < 1.2 || Math.abs(rad - 40) < 1.2) return dim ? OUT_M : shade(R_WING, 0.14, dit);
        return shade(R_WING, (dim ? 0.10 : 0.24) + diff * (dim ? 0.48 : 0.66) + (tier === 2 ? 0.16 : tier === 1 ? 0.08 : 0), dit);
      });
  }

  const spFarWing = buildWing(94, 72, 0.72, 2.52, true);
  const spNearWing = buildWing(80, 74, 0.80, 0.08, false);

  // Feathered fan tail behind hips
  const spTail = renderPart(38, 86, 86, 134, (x, y) => polySDF(x, y, [[78, 92], [58, 124], [48, 118], [52, 108], [44, 102], [68, 88]]),
    (x, y, d, diff, dit) => shade(R_WING, 0.18 + diff * 0.62 + (Math.sin((x + y) * 0.4) > 0.5 ? 0.12 : 0), dit));

  // Bird talon legs suspended gracefully in mid-flight
  const spLegs = renderPart(66, 94, 116, 152, (x, y) => {
    const l1 = smin(cap(x, y, 78, 98, 72, 122, 6.2, 3.8), cap(x, y, 72, 122, 78, 138, 3.6, 2.8), 1.8);
    const t1 = Math.min(cap(x, y, 78, 138, 88, 144, 2.4, 0.9), cap(x, y, 78, 139, 82, 147, 2.2, 0.8));
    const l2 = smin(cap(x, y, 92, 98, 94, 120, 6.0, 3.6), cap(x, y, 94, 120, 100, 136, 3.4, 2.6), 1.8);
    const t2 = Math.min(cap(x, y, 100, 136, 110, 141, 2.4, 0.9), cap(x, y, 100, 137, 104, 145, 2.2, 0.8));
    return Math.min(smin(l1, t1, 1.2), smin(l2, t2, 1.2));
  }, (x, y, d, diff, dit) => y > 114 ? shade(R_TALON, 0.28 + diff * 0.66, dit) : shade(R_WING, 0.24 + diff * 0.64, dit));

  // Slender torso & feathered waist tunic
  const spBody = renderPart(64, 52, 110, 108, (x, y) => {
    const ch = ell(x, y, 86, 70, 12.2, 11.4, 0.15);
    const hip = ell(x, y, 83, 92, 13.5, 11.5, 0.15);
    const neck = cap(x, y, 88, 60, 91, 49, 4.8, 4.4);
    return smin(smin(ch, hip, 4.8), neck, 2.4);
  }, (x, y, d, diff, dit) => {
    const skirtLine = 84 + Math.abs(Math.sin((x - 70) * 0.55)) * 5.2;
    if (y > skirtLine - 4) return shade(R_WING, 0.24 + diff * 0.66 + (y > skirtLine + 6 ? 0.1 : 0), dit);
    if (y > 68 && y < 78) return shade(R_WING, 0.28 + diff * 0.64, dit);
    return shade(R_SKIN, 0.30 + diff * 0.66, dit);
  });

  // Golden-haired head + vivid crimson feather crest!
  const spHead = renderPart(66, 18, 116, 62, (x, y) => {
    const cr = ell(x, y, 91, 42, 10.6, 10.6, 0.1);
    const nose = ell(x, y, 101.5, 42.5, 2.6, 2.0, 0.25);
    const hair = polySDF(x, y, [[79, 46], [76, 32], [86, 26], [100, 29], [103, 38], [94, 35], [88, 40], [83, 52]]);
    const plume = polySDF(x, y, [[86, 30], [72, 20], [84, 24], [80, 16], [92, 27]]);
    return Math.min(smin(cr, nose, 1.2), hair, plume);
  }, (x, y, d, diff, dit) => {
    if (y < 30 && x < 92) return shade(R_PLUME, 0.32 + diff * 0.66, dit);
    if (y < 37 || (x < 86 && y < 52)) return shade(R_HAIR, 0.30 + diff * 0.68, dit);
    if (y > 47 && y < 48.2 && x > 95 && x < 100) return OUT_M;
    return shade(R_SKIN, 0.32 + diff * 0.66, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const flap = Math.sin(a * 2), bob = Math.round(Math.sin(a * 2 - 0.6) * 4.5);
    const blink = t >= 34 && t <= 37;

    blitRot(spFarWing, 94, 72, -0.24 * flap, 0, bob);
    blitRot(spTail, 74, 92, 0.14 * Math.sin(a), 0, bob);
    blit(spLegs, 0, Math.round(Math.sin(a * 2 - 1.2) * 5.0));
    blit(spBody, 0, bob);
    blit(spHead, 0, bob);
    const ex = 96, ey = 41 + bob;
    if (blink) { for (let i = -2; i <= 2; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let j = -2; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 0 && j === -1 ? EYE_W : (j === -2 ? OUT_D : EYE_D)); }
    blitRot(spNearWing, 80, 74, 0.24 * flap, 0, bob);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harpy_hi;
},
function(){
const cyclops_hi = (() => {
  // サイクロプス　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#2f2428", "#4d3f3c", "#6c5a52", "#8c766b", "#ab9688", "#c9b4a2", "#e3d3c3"], 10);
  const R_LEATHER = mkRamp(["#2b1815", "#47291f", "#6e3f28", "#945a36", "#b87a4a"], 8);
  const R_BELT = mkRamp(["#4f2d14", "#8c5722", "#c9883a", "#f0be59"], 6);
  const R_EYE = mkRamp(["#6e4d0c", "#a87914", "#ebb926", "#ffe054", "#fff49c"], 6);
  const OUT_D = hex("#1f1722"), OUT_M = hex("#3d302f"), OUT_L = hex("#6b5952");
  const EYE_W = hex("#fffef5");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 15, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 84 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Far giant arm
  const spFarArm = renderPart(92, 46, 138, 122, (x, y) => {
    const sh = ell(x, y, 108, 62, 13.5, 12.5, 0.3);
    const up = cap(x, y, 110, 66, 120, 90, 10.6, 8.8);
    const fo = cap(x, y, 120, 90, 122, 108, 9.6, 8.2);
    return smin(smin(sh, up, 3.8), smin(fo, ell(x, y, 122, 113, 9.8, 7.6), 1.8), 2.8);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.12 + diff * 0.54, dit));

  // Heavy sturdy legs & wide bare feet
  const spLegs = renderPart(44, 96, 120, 152, (x, y) => {
    const l1 = smin(cap(x, y, 64, 104, 62, 138, 14.5, 10.6), ell(x, y, 66, 144, 13.0, 5.8, 0.05), 1.6);
    const l2 = smin(cap(x, y, 96, 104, 100, 138, 14.0, 10.2), ell(x, y, 106, 144, 13.0, 5.8, 0.05), 1.6);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => {
    const toe = y > 142 && ((x > 72 && x < 74) || (x > 112 && x < 114));
    if (toe) return OUT_D;
    return shade(R_SKIN, 0.22 + diff * 0.64, dit);
  });

  // Massive hunched torso + bald rounded dome head + leather waist skirt & brass buckle
  const spBody = renderPart(38, 16, 122, 126, (x, y) => {
    const dome = ell(x, y, 86, 40, 22, 21, 0.12);
    const hump = ell(x, y, 74, 58, 28, 21, -0.3);
    const belly = ell(x, y, 84, 86, 29, 23, 0.04);
    const skirt = ell(x, y, 82, 108, 26, 13, 0.02);
    return smin(smin(smin(dome, hump, 6.5), belly, 8.5), skirt, 3.0);
  }, (x, y, d, diff, dit) => {
    // Leather belt + buckle at y = 92..100
    if (y >= 91 && y <= 99 && x > 56 && x < 112) {
      if (x >= 84 && x <= 97) return shade(R_BELT, (x < 86 || x > 95 || y < 93 || y > 97) ? 0.85 : 0.22, dit);
      return shade(R_LEATHER, 0.24 + diff * 0.60, dit);
    }
    if (y > 99) return shade(R_LEATHER, 0.22 + diff * 0.60 + Math.sin((x - 80) * 0.4) * 0.14, dit);
    // Heavy furrowed brow crease & grim frown line
    if (y > 49 && y < 51.5 && x > 78 && x < 104) return OUT_M;
    if (y > 68 && y < 70.5 && x > 68 && x < 98) return OUT_M;
    if (y > 26 && y < 29 && x > 74 && x < 102) return OUT_D; // heavy eyebrow overhang
    return shade(R_SKIN, 0.24 + diff * 0.66, dit);
  });

  // Massive foreground hanging arm
  const spNearArm = renderPart(24, 46, 80, 126, (x, y) => {
    const sh = ell(x, y, 56, 62, 16.5, 14.5, -0.3);
    const up = cap(x, y, 50, 68, 42, 92, 12.2, 10.2);
    const fo = cap(x, y, 42, 92, 46, 112, 11.4, 9.4);
    const fist = ell(x, y, 48, 117, 11.5, 8.8, 0.18);
    return smin(smin(sh, up, 4.0), smin(fo, fist, 1.8), 3.0);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.26 + diff * 0.66 + (y > 70 && y < 73 && x > 44 && x < 60 ? -0.22 : 0), dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  function drawCyclopsEye(dy, look, blink) {
    const ex = 90, ey = 39 + dy;
    if (blink) {
      for (let i = -11; i <= 11; i++) { plot(ex + i, ey + 1, OUT_D); plot(ex + i, ey + 2, OUT_M); }
      return;
    }
    for (let j = -9; j <= 9; j++) for (let i = -12; i <= 12; i++) {
      const d = Math.hypot(i / 11.2, j / 8.5);
      if (d > 1.08) continue;
      if (d > 0.90) { plot(ex + i, ey + j, OUT_D); continue; }
      const p = Math.hypot((i - 2 - look) / 3.8, j / 4.4);
      if (p < 0.85) plot(ex + i, ey + j, OUT_D);
      else if (Math.hypot(i + 2, j + 3) < 2.3) plot(ex + i, ey + j, EYE_W);
      else plot(ex + i, ey + j, R_EYE[clamp(((1 - d) * 5.2) | 0, 0, 5)]);
    }
    for (let i = -12; i <= 12; i++) { plot(ex + i, ey - 9, OUT_D); plot(ex + i, ey - 10, OUT_D); }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(-Math.sin(a) * 2.8);
    const look = Math.round(Math.sin(a * 2) * 1.5);
    const blink = t >= 34 && t <= 38;

    blit(spLegs, 0, 0);
    blit(spFarArm, 0, sy + Math.round(Math.sin(a) * 1.2));
    blit(spBody, 0, sy);
    drawCyclopsEye(sy, look, blink);
    blit(spNearArm, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyclops_hi;
},
function(){
const troll_hi = (() => {
  // トロール　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#1d211d", "#354a2e", "#4f6e3c", "#6c914d", "#8fb562", "#b3d681"], 10);
  const R_CLOTH = mkRamp(["#2b2019", "#453528", "#6b533b", "#947350", "#b5936b"], 7);
  const R_TUSK = mkRamp(["#69645f", "#9e9890", "#dbd6cc", "#fffcf5"], 6);
  const OUT_D = hex("#181f18"), OUT_M = hex("#2e3f28"), OUT_L = hex("#537041");
  const EYE_Y = hex("#ffdf3b"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const hash2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const snoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) + (hash2(xi + 1, yi) - hash2(xi, yi)) * u + (hash2(xi, yi + 1) - hash2(xi, yi)) * v + (hash2(xi, yi) - hash2(xi + 1, yi) - hash2(xi, yi + 1) + hash2(xi + 1, yi + 1)) * u * v;
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 14, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 82 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Far long dragging arm
  const spFarArm = renderPart(88, 52, 138, 144, (x, y) => {
    const u = cap(x, y, 102, 66, 114, 98, 10.2, 8.8);
    const f = cap(x, y, 114, 98, 120, 126, 9.6, 8.4);
    return smin(smin(u, f, 3.0), ell(x, y, 121, 132, 10.2, 8.4), 1.8);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.12 + diff * 0.52, dit));

  // Heavy bent troll legs
  const spLegs = renderPart(42, 98, 114, 152, (x, y) => {
    const l1 = smin(cap(x, y, 60, 104, 58, 138, 12.2, 9.2), ell(x, y, 62, 144, 11.8, 5.4, 0.04), 1.4);
    const l2 = smin(cap(x, y, 88, 104, 90, 138, 11.8, 8.8), ell(x, y, 96, 144, 11.8, 5.4, 0.04), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.20 + diff * 0.64, dit));

  // Massive hunched mossy torso & torn hide loincloth
  const spTorso = renderPart(34, 42, 116, 126, (x, y) => {
    const hump = ell(x, y, 68, 66, 26, 22, -0.35);
    const belly = ell(x, y, 78, 92, 26, 21, 0.08);
    const cloth = ell(x, y, 76, 110, 23, 12, 0.04);
    return smin(smin(hump, belly, 7.5), cloth, 2.5);
  }, (x, y, d, diff, dit) => {
    if (y > 96) return shade(R_CLOTH, 0.24 + diff * 0.62 + Math.sin(x * 0.45) * 0.14, dit);
    const wart = snoise(x * 0.25, y * 0.25) > 0.78 ? -0.14 : 0;
    return shade(R_SKIN, 0.24 + diff * 0.66 + wart, dit);
  });

  // Heavy forward-jutting troll head + ear + massive lower jaw + two white tusks!
  const spHead = renderPart(64, 30, 132, 82, (x, y) => {
    const cr = ell(x, y, 94, 52, 18.5, 15.0, 0.18);
    const jaw = ell(x, y, 106, 65, 14.5, 8.2, 0.08);
    const nose = ell(x, y, 111, 52, 7.2, 5.2, 0.15);
    const ear = cap(x, y, 79, 50, 67, 52, 4.2, 1.4);
    const tusk1 = cap(x, y, 104, 64, 106, 51, 3.6, 0.9);
    const tusk2 = cap(x, y, 115, 63, 119, 49, 3.4, 0.9);
    return Math.min(smin(smin(smin(cr, jaw, 2.8), nose, 2.2), ear, 1.4), tusk1, tusk2);
  }, (x, y, d, diff, dit) => {
    if ((cap(x, y, 104, 64, 106, 51, 3.6, 0.9) < 0.5 || cap(x, y, 115, 63, 119, 49, 3.4, 0.9) < 0.5) && y < 64) {
      return shade(R_TUSK, 0.36 + diff * 0.64, dit);
    }
    if (y > 60 && y < 63 && x > 92 && x < 120) return OUT_D;
    if (Math.hypot(x - 114, y - 53) < 2.2) return OUT_D;
    return shade(R_SKIN, 0.24 + diff * 0.66, dit);
  });

  // Huge swaying ape-like foreground arm
  const spNearArm = renderPart(18, 52, 76, 146, (x, y) => {
    const sh = ell(x, y, 48, 66, 14.5, 13.0, -0.25);
    const u = cap(x, y, 44, 72, 34, 100, 11.4, 9.6);
    const f = cap(x, y, 34, 100, 42, 128, 10.6, 9.2);
    const hand = ell(x, y, 46, 134, 11.2, 8.8, 0.12);
    return smin(smin(sh, u, 3.5), smin(f, hand, 1.8), 2.8);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.26 + diff * 0.66, dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(Math.sin(a) * 2.5);
    const sw = Math.sin(a) * 0.08;
    const blink = t >= 34 && t <= 37;

    blit(spLegs, 0, 0);
    blitRot(spFarArm, 102, 66, -sw, 0, sy);
    blit(spTorso, 0, sy);
    blit(spHead, 0, sy);
    const ex = 101, ey = 46 + sy;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let j = -2; j <= 1; j++) for (let i = -3; i <= 3; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (j === -2 ? OUT_D : EYE_Y)); }
    blitRot(spNearArm, 48, 66, sw, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return troll_hi;
},
function(){
const imp_hi = (() => {
  // インプ　12fps・36コマ
  const S = 160, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_RED = mkRamp(["#380c1c", "#6e1628", "#b02438", "#e6424a", "#ff7466", "#ffa896"], 10);
  const R_WING = mkRamp(["#191224", "#2a203b", "#43345c", "#645282", "#8873ab"], 8);
  const R_HORN = mkRamp(["#695a4b", "#9e8b76", "#d1c2ab", "#fffdf2"], 7);
  const OUT_D = hex("#1d1221"), OUT_M = hex("#3f1a2c"), OUT_L = hex("#7a2a36");
  const EYE_Y = hex("#ffd933"), EYE_W = hex("#fffef5");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const tubeSDF = (px, py, pts, rs) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    return d;
  };
  const curvePts = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
    }
    return out;
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Crisp scalloped devil bat wings with ribbed struts
  function buildBatWing(ox, oy, dir, sc, dim) {
    const pts = [
      [0, 0], [-20 * dir, -28], [-46 * dir, -22], [-36 * dir, -8],
      [-40 * dir, 6], [-26 * dir, 2], [-22 * dir, 16], [-8 * dir, 8], [0, 10]
    ].map(([u, v]) => [ox + u * sc, oy + v * sc]);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return renderPart(x0 - 2, y0 - 2, x1 + 2, y1 + 2, (x, y) => polySDF(x, y, pts),
      (x, y, d, diff, dit) => {
        const strut1 = cap(x, y, ox, oy, ox - 20 * dir * sc, oy - 28 * sc, 2.2, 1.4);
        const strut2 = cap(x, y, ox - 18 * dir * sc, oy - 26 * sc, ox - 45 * dir * sc, oy - 22 * sc, 1.8, 1.0);
        const strut3 = cap(x, y, ox - 18 * dir * sc, oy - 26 * sc, ox - 38 * dir * sc, oy + 4 * sc, 1.5, 0.8);
        if (Math.min(strut1, strut2, strut3) < 0.8) return shade(R_WING, dim ? 0.45 : 0.78, dit);
        return shade(R_WING, (dim ? 0.14 : 0.24) + diff * (dim ? 0.44 : 0.56), dit);
      });
  }

  const spFarWing = buildBatWing(86, 74, -1, 0.90, true);
  const spNearWing = buildBatWing(74, 76, 1, 1.05, false);

  // Barbed spade-tipped mischief tail
  const tailPts = curvePts([70, 96], [30, 102], [28, 66], 10);
  const tailRs = [4.0, 3.6, 3.3, 3.0, 2.8, 2.6, 2.4, 2.3, 2.2, 2.0, 1.8];
  const spTail = renderPart(16, 48, 76, 114, (x, y) => {
    const t = tubeSDF(x, y, tailPts, tailRs);
    const spade = polySDF(x, y, [[28, 68], [18, 60], [26, 48], [38, 59]]);
    return Math.min(t, spade);
  }, (x, y, d, diff, dit) => shade(R_RED, 0.26 + diff * 0.68, dit));

  // Imp torso & floating tucked little legs
  const spBody = renderPart(58, 66, 114, 134, (x, y) => {
    const torso = ell(x, y, 82, 86, 14.5, 16.5, 0.12);
    const l1 = smin(cap(x, y, 76, 98, 70, 116, 5.2, 3.4), ell(x, y, 72, 122, 6.2, 3.8, 0.25), 1.4);
    const l2 = smin(cap(x, y, 90, 98, 96, 114, 5.0, 3.4), ell(x, y, 101, 119, 6.2, 3.8, 0.18), 1.4);
    const arm = smin(cap(x, y, 94, 80, 108, 86, 4.4, 3.2), ell(x, y, 111, 86, 4.2, 3.6), 1.2);
    return smin(smin(torso, Math.min(l1, l2), 2.5), arm, 2.0);
  }, (x, y, d, diff, dit) => shade(R_RED, 0.28 + diff * 0.68, dit));

  // Mischievous horned imp head with pointed ears & toothy smirk
  const spHead = renderPart(50, 22, 116, 76, (x, y) => {
    const cr = ell(x, y, 84, 52, 16.8, 15.2, 0.08);
    const ear = polySDF(x, y, [[69, 49], [54, 42], [67, 56]]);
    const h1 = cap(x, y, 74, 41, 66, 25, 4.8, 0.9);
    const h2 = cap(x, y, 91, 40, 100, 25, 4.6, 0.9);
    return Math.min(smin(cr, ear, 1.4), h1, h2);
  }, (x, y, d, diff, dit) => {
    if (y < 39 && (cap(x, y, 74, 41, 66, 25, 4.8, 0.9) < 0.8 || cap(x, y, 91, 40, 100, 25, 4.6, 0.9) < 0.8)) return shade(R_HORN, 0.34 + diff * 0.64, dit);
    if (y > 60 && y < 62.5 && x > 82 && x < 98) return OUT_D;
    if ((x === 86 || x === 94) && y >= 62 && y <= 65) return EYE_W;
    return shade(R_RED, 0.30 + diff * 0.68, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a * 2) * 5.5);
    const flap = Math.sin(a * 3);
    const blink = t >= 26 && t <= 28;

    blitRot(spFarWing, 86, 74, -0.35 * flap, 0, bob);
    blitRot(spTail, 70, 96, 0.25 * Math.sin(a * 2 + 0.6), 0, bob);
    blit(spBody, 0, bob);
    blit(spHead, 0, bob);
    // Bright mischievous yellow eyes
    const ey = 51 + bob;
    if (blink) {
      for (let i = -3; i <= 2; i++) { plot(91 + i, ey + 1, OUT_D); plot(79 + i, ey + 1, OUT_D); }
    } else {
      for (const ex of [92, 79]) {
        for (let j = -3; j <= 2; j++) for (let i = -3; i <= 3; i++) {
          if (Math.hypot(i / 3.0, j / 2.6) <= 1) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 1 && j === 0 ? OUT_D : EYE_Y));
        }
        for (let i = -3; i <= 3; i++) plot(ex + i, ey - 3 + (i > 0 ? 1 : 0), OUT_D);
      }
    }
    blitRot(spNearWing, 74, 76, 0.35 * flap, 0, bob);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return imp_hi;
},
function(){
const kobold_hi = (() => {
  // コボルト　12fps・36コマ
  const S = 160, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_FUR = mkRamp(["#2f161b", "#52231a", "#873d29", "#c4633b", "#e38c5a", "#f7b98c"], 9);
  const R_CREAM = mkRamp(["#5e3e2c", "#8c6042", "#bf8d65", "#e6c39c", "#faebd4"], 7);
  const R_LEATH = mkRamp(["#241614", "#3d251b", "#663c28", "#945b3b", "#b87a50"], 7);
  const R_GOLD = mkRamp(["#7a5414", "#dfb038", "#fff08a"], 5);
  const OUT_D = hex("#221424"), OUT_M = hex("#45241e"), OUT_L = hex("#7a422c");
  const EYE_Y = hex("#ffd24c"), EYE_D = hex("#232136"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const tubeSDF = (px, py, pts, rs) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    return d;
  };
  const curvePts = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
    }
    return out;
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const tailPts = curvePts([62, 102], [28, 96], [28, 66], 9);
  const tailRs = [6.2, 6.8, 7.2, 7.0, 6.4, 5.6, 4.6, 3.4, 2.2, 1.1];
  const spTail = renderPart(16, 56, 70, 114, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(y < 76 ? R_CREAM : R_FUR, 0.28 + diff * 0.68, dit));

  const spFarLeg = renderPart(78, 98, 122, 148, (x, y) => {
    const th = cap(x, y, 88, 104, 102, 120, 8.2, 5.8);
    const ca = cap(x, y, 102, 120, 98, 136, 5.6, 4.4);
    return smin(smin(th, ca, 2.2), ell(x, y, 104, 140, 8.8, 4.6, 0.08), 1.4);
  }, (x, y, d, diff, dit) => shade(R_FUR, 0.14 + diff * 0.56, dit));

  const spNearLeg = renderPart(46, 98, 92, 148, (x, y) => {
    const th = cap(x, y, 70, 104, 62, 122, 9.4, 6.2);
    const ca = cap(x, y, 62, 122, 66, 136, 6.0, 4.8);
    return smin(smin(th, ca, 2.2), ell(x, y, 72, 141, 9.2, 4.8, 0.08), 1.4);
  }, (x, y, d, diff, dit) => shade(R_FUR, 0.26 + diff * 0.66, dit));

  const spTorso = renderPart(46, 64, 116, 116, (x, y) => {
    const chest = ell(x, y, 82, 82, 17.5, 16.5, 0.22);
    const rump = ell(x, y, 70, 98, 18.0, 12.5, 0.08);
    const pouch = ell(x, y, 64, 97, 8.2, 7.2, -0.15);
    return Math.min(smin(chest, rump, 5.0), pouch);
  }, (x, y, d, diff, dit) => {
    // Leather waist belt + stitched hip pouch + brass clasp
    if (y > 92 && y < 99 && x > 56 && x < 96) return shade(R_LEATH, 0.26 + diff * 0.60, dit);
    if (ell(x, y, 64, 97, 8.2, 7.2, -0.15) < 0.8) {
      if (Math.hypot(x - 63, y - 96) < 2.2) return shade(R_GOLD, 0.85, dit);
      return shade(R_LEATH, 0.30 + diff * 0.64, dit);
    }
    if (x > 84 && y > 69 && y < 94) return shade(R_CREAM, 0.34 + diff * 0.64, dit);
    return shade(R_FUR, 0.28 + diff * 0.68, dit);
  });

  const spFarArm = renderPart(92, 70, 124, 98, (x, y) => smin(cap(x, y, 96, 76, 112, 84, 5.2, 4.0), ell(x, y, 116, 85, 5.0, 4.2), 1.4),
    (x, y, d, diff, dit) => shade(R_FUR, 0.16 + diff * 0.56, dit));

  const spNearArm = renderPart(52, 72, 92, 104, (x, y) => smin(cap(x, y, 70, 78, 60, 92, 5.8, 4.6), smin(cap(x, y, 60, 92, 76, 94, 4.6, 3.8), ell(x, y, 80, 94, 5.2, 4.2), 1.2), 2.0),
    (x, y, d, diff, dit) => shade(R_FUR, 0.28 + diff * 0.66, dit));

  // Pivoting pointed fox-dog ear
  const spEar = renderPart(52, 14, 82, 48, (x, y) => cap(x, y, 74, 42, 60, 20, 7.6, 1.4),
    (x, y, d, diff, dit) => (x > 64 && x < 74 && y > 26 && y < 40) ? shade(R_CREAM, 0.26 + diff * 0.60, dit) : shade(R_FUR, 0.28 + diff * 0.68, dit));

  const spHead = renderPart(62, 18, 134, 74, (x, y) => {
    const cr = ell(x, y, 89, 48, 17.8, 15.8, 0.12);
    const snout = cap(x, y, 98, 49, 122, 52, 9.2, 6.2);
    const earFar = cap(x, y, 90, 38, 92, 22, 6.0, 1.2);
    return Math.min(smin(cr, snout, 3.2), earFar);
  }, (x, y, d, diff, dit) => {
    if (Math.hypot(x - 124, y - 50) < 3.4) return OUT_D; // button nose
    if (y > 55 && y < 57.2 && x > 104 && x < 122) return OUT_D;
    if (x === 115 && y >= 56 && y <= 60) return EYE_W; // cute fang
    if (x > 96 && y > 48 && y < 60) return shade(R_CREAM, 0.34 + diff * 0.64, dit);
    return shade(R_FUR, 0.28 + diff * 0.68, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bounce = Math.round(-Math.abs(Math.sin(a * 2)) * 4.5);
    const earTw = (t >= 10 && t <= 16) ? -0.22 * Math.sin(((t - 10) / 6) * Math.PI) : 0;
    const blink = t >= 26 && t <= 28;

    blitRot(spTail, 62, 102, 0.28 * Math.sin(a * 2 + 0.5), 0, bounce);
    blit(spFarLeg, 0, 0);
    blit(spNearLeg, 0, 0);
    blit(spFarArm, 0, bounce);
    blit(spTorso, 0, bounce);
    blit(spHead, 0, bounce);
    blitRot(spEar, 74, 42, earTw, 0, bounce);
    const ex = 97, ey = 45 + bounce;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); }
    else {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i / 3.2, j / 3.2);
        if (d <= 1) plot(ex + i, ey + j, d < 0.52 ? EYE_D : EYE_Y);
      }
      plot(ex - 1, ey - 2, EYE_W); plot(ex, ey - 2, EYE_W);
    }
    blit(spNearArm, 0, bounce);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kobold_hi;
},
function(){
const lizardman_hi = (() => {
  // リザードマン　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SCALE = mkRamp(["#112e26", "#164234", "#247548", "#42ab59", "#69c964", "#98e07c"], 10);
  const R_BELLY = mkRamp(["#594616", "#8f7224", "#c29f34", "#e6cc56", "#fae888"], 8);
  const R_FIN = mkRamp(["#143b42", "#1e5e61", "#38a196", "#64d4c2", "#a2f5e6"], 7);
  const R_BELT = mkRamp(["#261614", "#42291c", "#73472c", "#a36b43"], 6);
  const OUT_D = hex("#18211f"), OUT_M = hex("#1f3f30"), OUT_L = hex("#3a6e4c");
  const EYE_Y = hex("#ffcf33"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const tubeSDF = (px, py, pts, rs) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    return d;
  };
  const curvePts = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
    }
    return out;
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function scalePat(x, y) {
    const row = Math.floor(y / 6.0);
    const sx = (x + (row & 1) * 3.0) / 6.0;
    const fx = sx - Math.floor(sx), fy = (y / 6.0) - row;
    return Math.hypot(fx - 0.5, fy - 0.35) > 0.5 ? -0.14 : 0.06;
  }

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 82 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Sweeping thick muscular lizard tail with teal dorsal spines
  const tailPts = curvePts([72, 108], [32, 128], [22, 82], 10);
  const tailRs = [13.0, 11.4, 9.8, 8.2, 6.8, 5.4, 4.2, 3.2, 2.2, 1.4, 0.8];
  const spTail = renderPart(12, 74, 82, 144, (x, y) => {
    let d = tubeSDF(x, y, tailPts, tailRs);
    for (const [fx, fy] of [[42, 118], [32, 108], [26, 94]]) d = Math.min(d, cap(x, y, fx, fy, fx - 8, fy - 7, 3.2, 0.6));
    return d;
  }, (x, y, d, diff, dit) => {
    if (y < 118 && x < 40 && y - 100 < (38 - x) * 1.1) return shade(R_FIN, 0.28 + diff * 0.66, dit);
    return shade(R_SCALE, 0.22 + diff * 0.68 + scalePat(x, y), dit);
  });

  const spFarLeg = renderPart(84, 98, 124, 152, (x, y) => {
    const th = cap(x, y, 94, 104, 104, 122, 9.8, 6.4);
    const ca = cap(x, y, 104, 122, 100, 140, 6.2, 4.6);
    return smin(smin(th, ca, 2.2), ell(x, y, 107, 144, 10.6, 4.8, 0.06), 1.4);
  }, (x, y, d, diff, dit) => shade(R_SCALE, 0.14 + diff * 0.56 + scalePat(x, y), dit));

  const spNearLeg = renderPart(52, 98, 96, 152, (x, y) => {
    const th = cap(x, y, 74, 104, 66, 122, 11.2, 7.2);
    const ca = cap(x, y, 66, 122, 70, 140, 6.8, 5.0);
    return smin(smin(th, ca, 2.2), ell(x, y, 76, 145, 11.2, 4.8, 0.06), 1.4);
  }, (x, y, d, diff, dit) => shade(R_SCALE, 0.24 + diff * 0.68 + scalePat(x, y), dit));

  // Torso with teal dorsal ridge fins, yellow ribbed belly plates & leather belt
  const spTorso = renderPart(52, 46, 114, 116, (x, y) => {
    const torso = smin(ell(x, y, 83, 74, 18.0, 20.0, 0.14), ell(x, y, 81, 98, 19.5, 14.0, 0.06), 6.0);
    const fin = Math.min(cap(x, y, 67, 56, 56, 49, 4.0, 0.7), cap(x, y, 65, 68, 54, 64, 4.0, 0.7), cap(x, y, 64, 82, 54, 79, 3.8, 0.7));
    return Math.min(torso, fin);
  }, (x, y, d, diff, dit) => {
    if (x < 66 && y > 47 && y < 86) return shade(R_FIN, 0.30 + diff * 0.66, dit);
    if (y >= 92 && y <= 101 && x > 62 && x < 103) return shade(R_BELT, 0.28 + diff * 0.60, dit);
    if (x > 84 && y > 56 && y < 110) {
      const scute = (Math.abs((y - 56) % 8.5) < 1.3) ? -0.22 : 0.08;
      return shade(R_BELLY, 0.32 + diff * 0.64 + scute, dit);
    }
    return shade(R_SCALE, 0.24 + diff * 0.68 + scalePat(x, y), dit);
  });

  const spFarArm = renderPart(92, 58, 128, 98, (x, y) => smin(cap(x, y, 98, 66, 114, 78, 6.2, 4.8), ell(x, y, 118, 82, 5.8, 4.8), 1.4),
    (x, y, d, diff, dit) => shade(R_SCALE, 0.16 + diff * 0.56 + scalePat(x, y), dit));

  const spNearArm = renderPart(50, 60, 92, 108, (x, y) => smin(cap(x, y, 72, 68, 60, 86, 6.8, 5.4), smin(cap(x, y, 60, 86, 76, 94, 5.4, 4.6), ell(x, y, 80, 94, 5.8, 4.8), 1.2), 2.0),
    (x, y, d, diff, dit) => shade(R_SCALE, 0.26 + diff * 0.68 + scalePat(x, y), dit));

  // Reptilian lizard head + dorsal fin crest + projecting snout + inflatable yellow throat sac
  const spHead = renderPart(58, 16, 140, 66, (x, y) => {
    const cr = ell(x, y, 92, 38, 15.8, 13.5, 0.08);
    const sn = cap(x, y, 100, 36, 128, 40, 8.8, 5.4);
    const jaw = cap(x, y, 98, 46, 122, 48, 6.2, 3.8);
    const crest = Math.min(cap(x, y, 84, 28, 70, 18, 4.5, 0.8), cap(x, y, 78, 35, 65, 29, 4.0, 0.8));
    return Math.min(smin(smin(cr, sn, 3.0), jaw, 1.8), crest);
  }, (x, y, d, diff, dit) => {
    if (x < 84 && y < 38) return shade(R_FIN, 0.30 + diff * 0.66, dit);
    if (y > 43.2 && y < 45.2 && x > 102 && x < 128) return OUT_D;
    if ((x === 113 || x === 120) && y >= 43 && y <= 46) return EYE_W;
    if (Math.hypot(x - 124, y - 37) < 2.0) return OUT_D;
    if (y > 44 && x > 90 && x < 124) return shade(R_BELLY, 0.34 + diff * 0.64, dit);
    return shade(R_SCALE, 0.26 + diff * 0.68 + scalePat(x, y), dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(-Math.sin(a) * 2.4);
    const puff = Math.max(0, Math.sin(a)) * 4.2;
    const blink = t >= 34 && t <= 37;

    blitRot(spTail, 72, 108, 0.14 * Math.sin(a + 0.5));
    blit(spFarLeg, 0, 0);
    blit(spNearLeg, 0, 0);
    blit(spFarArm, 0, sy);
    blit(spTorso, 0, sy);
    // Inflating yellow throat sac!
    const tx = 96, ty = 52 + sy + Math.round(puff * 0.4);
    const rx = 11 + puff * 0.8, ry = 5 + puff * 1.1;
    for (let j = -Math.ceil(ry) - 1; j <= Math.ceil(ry) + 1; j++) for (let i = -Math.ceil(rx) - 1; i <= Math.ceil(rx) + 1; i++) {
      const d = Math.hypot(i / rx, j / ry);
      if (d <= 1.08) plot(tx + i, ty + j, d > 0.90 ? OUT_D : (j < 0 ? R_BELLY[6] : R_BELLY[4]));
    }
    blit(spHead, 0, sy);
    const ex = 104, ey = 34 + sy;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let j = -2; j <= 1; j++) for (let i = -3; i <= 3; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y)); }
    blit(spNearArm, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lizardman_hi;
},
function(){
const ogre_hi = (() => {
  // オーガ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 10) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#2f131b", "#591e1e", "#872e29", "#b54635", "#dc6d4c", "#f2966d"], 10);
  const R_FUR = mkRamp(["#241918", "#3d2c24", "#614839", "#8c6950", "#b38c6e"], 7);
  const R_HAIR = mkRamp(["#171324", "#262038", "#3e3554", "#5c5078"], 6);
  const R_HORN = mkRamp(["#59546b", "#8c889e", "#c9c6d6", "#fffdf5"], 6);
  const OUT_D = hex("#24141d"), OUT_M = hex("#451e22"), OUT_L = hex("#7a342e");
  const EYE_Y = hex("#ffda33"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 14, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 82 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const spFarArm = renderPart(88, 52, 136, 122, (x, y) => {
    const sh = ell(x, y, 104, 66, 13.0, 12.0, 0.3);
    const u = cap(x, y, 106, 68, 116, 90, 10.2, 8.6);
    const f = cap(x, y, 116, 90, 118, 108, 9.2, 8.0);
    return smin(smin(sh, u, 3.6), smin(f, ell(x, y, 118, 113, 9.4, 7.6), 1.6), 2.8);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.14 + diff * 0.54, dit));

  const spLegs = renderPart(42, 98, 120, 152, (x, y) => {
    const l1 = smin(cap(x, y, 62, 106, 58, 138, 13.5, 9.8), ell(x, y, 62, 144, 12.0, 5.4, 0.05), 1.4);
    const l2 = smin(cap(x, y, 94, 106, 98, 138, 13.0, 9.4), ell(x, y, 104, 144, 12.0, 5.4, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.22 + diff * 0.64, dit));

  const spTorso = renderPart(38, 46, 118, 128, (x, y) => {
    const ch = ell(x, y, 80, 68, 25.5, 19.5, 0.06);
    const gut = ell(x, y, 81, 92, 24.5, 18.0, 0.04);
    const loin = ell(x, y, 80, 112, 24.0, 11.5, 0.02);
    return smin(smin(ch, gut, 7.5), loin, 2.5);
  }, (x, y, d, diff, dit) => {
    if (y > 97) return shade(R_FUR, 0.24 + diff * 0.62 + (Math.sin(x * 0.72) > 0.35 ? 0.12 : 0), dit);
    if (y > 92 && y <= 97) return shade(R_HAIR, 0.34 + diff * 0.56, dit);
    if (y > 72 && y < 74.2 && ((x > 64 && x < 79) || (x > 84 && x < 98))) return OUT_M;
    if (Math.abs(x - 81.5) < 1.1 && y > 62 && y < 90) return OUT_M;
    return shade(R_SKIN, 0.26 + diff * 0.66, dit);
  });

  // Fierce oni ogre head + shaggy indigo hair + two ivory horns + protruding lower tusks
  const spHead = renderPart(54, 12, 118, 66, (x, y) => {
    const cr = ell(x, y, 82, 42, 20.5, 16.5, 0.08);
    const hair = ell(x, y, 77, 29, 21.0, 11.2, -0.1);
    const h1 = cap(x, y, 72, 29, 63, 14, 5.2, 1.0);
    const h2 = cap(x, y, 91, 29, 102, 14, 4.8, 1.0);
    const t1 = cap(x, y, 90, 50, 91, 39, 3.2, 0.8);
    const t2 = cap(x, y, 98, 50, 101, 40, 3.0, 0.8);
    return Math.min(smin(cr, hair, 2.2), h1, h2, t1, t2);
  }, (x, y, d, diff, dit) => {
    if (y < 29 && (cap(x, y, 72, 29, 63, 14, 5.2, 1.0) < 0.8 || cap(x, y, 91, 29, 102, 14, 4.8, 1.0) < 0.8)) return shade(R_HORN, 0.34 + diff * 0.64, dit);
    if (y < 33 && x < 98) return shade(R_HAIR, 0.26 + diff * 0.66 + Math.sin(x * 0.7) * 0.14, dit);
    if (y > 49 && y < 52 && x > 80 && x < 102) return OUT_D;
    if ((cap(x, y, 90, 50, 91, 39, 3.2, 0.8) < 0.6 || cap(x, y, 98, 50, 101, 40, 3.0, 0.8) < 0.6) && y < 50) return shade(R_HORN, 0.55 + diff * 0.44, dit);
    return shade(R_SKIN, 0.26 + diff * 0.66, dit);
  });

  const spNearArm = renderPart(22, 48, 80, 124, (x, y) => {
    const sh = ell(x, y, 52, 64, 15.8, 14.0, -0.3);
    const u = cap(x, y, 48, 70, 40, 92, 12.2, 10.2);
    const f = cap(x, y, 40, 92, 46, 110, 10.8, 9.2);
    return smin(smin(sh, u, 3.8), smin(f, ell(x, y, 50, 115, 10.8, 8.6), 1.6), 2.8);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.28 + diff * 0.66, dit));

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(-Math.sin(a) * 2.8);
    const blink = t >= 34 && t <= 37;

    blit(spLegs, 0, 0);
    blit(spFarArm, 0, sy);
    blit(spTorso, 0, sy);
    blit(spHead, 0, sy);
    const ey = 39 + sy;
    if (blink) { for (let i = -3; i <= 2; i++) { plot(94 + i, ey + 1, OUT_D); plot(81 + i, ey + 1, OUT_D); } }
    else {
      for (const ex of [94, 81]) {
        for (let j = -2; j <= 1; j++) for (let i = -3; i <= 3; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (j === -2 ? OUT_D : EYE_Y));
        for (let i = -3; i <= 3; i++) plot(ex + i, ey - 3 + (i > 0 ? 1 : 0), OUT_D);
      }
    }
    blit(spNearArm, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ogre_hi;
},
function(){
const darkelf_hi = (() => {
  // ダークエルフ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SKIN = mkRamp(["#38211f", "#4f3229", "#7a5242", "#a87860", "#d1a388"], 8);
  const R_HAIR = mkRamp(["#4e5370", "#7e85a3", "#b3bad6", "#dfe3f2", "#fffefe"], 9);
  const R_ARMOR = mkRamp(["#1a1026", "#2d1b40", "#542c78", "#874cc2", "#be8cf0"], 9);
  const R_DARK = mkRamp(["#171426", "#262238", "#3d3657", "#5a507d"], 6);
  const OUT_D = hex("#191224"), OUT_M = hex("#36264a"), OUT_L = hex("#6b5982");
  const EYE_R = hex("#e63e62"), EYE_W = hex("#fffef5");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  function polySDF(px, py, pts) {
    let inside = false, minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
      if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      const dx = px - (ax + vx * t), dy = py - (ay + vy * t), d2 = dx * dx + dy * dy;
      if (d2 < minD2) minD2 = d2;
    }
    return (inside ? -1 : 1) * Math.sqrt(minD2);
  }
  const tubeSDF = (px, py, pts, rs) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    return d;
  };
  const curvePts = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
    }
    return out;
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 82 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Flowing cascading silver-white hair behind back
  const hairPts = curvePts([78, 28], [52, 46], [42, 86], 10);
  const hairRs = [10.0, 10.6, 10.8, 10.2, 9.2, 8.0, 6.6, 5.2, 3.8, 2.4, 1.2];
  const spHair = renderPart(30, 18, 92, 94, (x, y) => tubeSDF(x, y, hairPts, hairRs),
    (x, y, d, diff, dit) => shade(R_HAIR, 0.26 + diff * 0.68 + Math.sin((x + y * 0.4) * 0.72) * 0.14, dit));

  // Sleek boots & agile legs
  const spLegs = renderPart(60, 92, 114, 152, (x, y) => {
    const l1 = smin(cap(x, y, 76, 98, 70, 138, 6.2, 4.4), ell(x, y, 74, 144, 8.6, 4.2, 0.06), 1.4);
    const l2 = smin(cap(x, y, 92, 98, 98, 138, 6.0, 4.2), ell(x, y, 104, 144, 8.8, 4.2, 0.06), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => y > 118 ? shade(R_DARK, 0.24 + diff * 0.64, dit) : shade(R_SKIN, 0.28 + diff * 0.62, dit));

  // Purple & black light armor tunic + fluttering waist loin-tabard
  const spTabard = renderPart(58, 86, 108, 130, (x, y) => polySDF(x, y, [[68, 88], [98, 88], [104, 120], [88, 114], [74, 126], [62, 118]]),
    (x, y, d, diff, dit) => shade(R_ARMOR, 0.26 + diff * 0.68 + (d > -2.4 ? 0.16 : 0), dit));

  const spTorso = renderPart(66, 48, 110, 98, (x, y) => {
    const ch = ell(x, y, 86, 62, 12.8, 11.4, 0.1);
    const w = cap(x, y, 85, 66, 84, 88, 9.6, 10.6);
    const nk = cap(x, y, 86, 54, 88, 44, 4.4, 4.0);
    return smin(smin(ch, w, 4.0), nk, 2.0);
  }, (x, y, d, diff, dit) => {
    if (y > 54 && y < 90) return shade(y > 70 && y < 78 ? R_DARK : R_ARMOR, 0.28 + diff * 0.66, dit);
    return shade(R_SKIN, 0.30 + diff * 0.64, dit);
  });

  const spFarArm = renderPart(92, 54, 128, 86, (x, y) => smin(cap(x, y, 96, 60, 112, 68, 4.6, 3.8), smin(cap(x, y, 112, 68, 120, 62, 3.6, 3.0), ell(x, y, 122, 60, 4.0, 3.6), 1.0), 1.8),
    (x, y, d, diff, dit) => x > 106 && x < 118 ? shade(R_ARMOR, 0.26 + diff * 0.62, dit) : shade(R_SKIN, 0.20 + diff * 0.58, dit));

  const spNearArm = renderPart(54, 54, 96, 94, (x, y) => smin(ell(x, y, 74, 62, 7.6, 6.2, -0.2), smin(cap(x, y, 72, 66, 66, 80, 4.8, 3.8), cap(x, y, 66, 80, 82, 84, 3.8, 3.2), 1.8), 2.0),
    (x, y, d, diff, dit) => y < 68 || (x > 66 && x < 78 && y > 78) ? shade(R_ARMOR, 0.30 + diff * 0.66, dit) : shade(R_SKIN, 0.32 + diff * 0.64, dit));

  // Head + signature long pointed dark-elf ear + silver bangs
  const spHead = renderPart(46, 14, 110, 56, (x, y) => {
    const cr = ell(x, y, 88, 36, 10.6, 11.2, 0.12);
    const ear = polySDF(x, y, [[79, 36], [52, 26], [68, 40], [78, 41]]);
    const hair = polySDF(x, y, [[74, 34], [76, 20], [90, 16], [102, 24], [100, 31], [91, 28], [84, 34]]);
    return Math.min(smin(cr, ear, 1.0), hair);
  }, (x, y, d, diff, dit) => {
    if (y < 29 || (x < 81 && y < 35 && y > 18)) {
      if (y > 26 && x < 79) return shade(R_SKIN, 0.30 + diff * 0.64, dit);
      return shade(R_HAIR, 0.32 + diff * 0.66, dit);
    }
    if (y > 42.5 && y < 44 && x > 91 && x < 96) return OUT_D;
    return shade(R_SKIN, 0.32 + diff * 0.64, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  function blitRot(sp, px0, py0, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - px0, cy = y0 + h * 0.5 - py0, r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(px0 + co * cx - si * cy + dx), my = Math.round(py0 + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue; const dyP = ty - (py0 + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue; const dxP = tx - (px0 + dx);
        const sx = Math.round(co * dxP + si * dyP + px0 - x0), sy = Math.round(-si * dxP + co * dyP + py0 - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const hy = Math.round(Math.sin(a) * 2.0);
    const wave = Math.sin(a * 2);
    const blink = t >= 34 && t <= 37;

    blitRot(spHair, 78, 28, 0.14 * wave + 0.05, 0, hy);
    blit(spLegs, 0, 0);
    // Flowing waist cloth wave
    const { x0, y0, w, h, px } = spTabard;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + hy; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.max(0, (j - 10) / 30) * wave * 3.5);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    blit(spFarArm, 0, hy);
    blit(spTorso, 0, hy);
    blit(spHead, 0, hy);
    const ex = 94, ey = 36 + hy;
    if (blink) { for (let i = -2; i <= 2; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let i = -2; i <= 2; i++) { plot(ex + i, ey, EYE_R); plot(ex + i, ey - 1, OUT_D); } plot(ex + 1, ey, EYE_W); }
    blit(spNearArm, 0, hy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkelf_hi;
},
function(){
const chimera_hi = (() => {
  // キメラ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 9) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_LION = mkRamp(["#472814", "#7a491c", "#b5742c", "#e6a642", "#ffd978"], 9);
  const R_MANE = mkRamp(["#2b1414", "#4d2617", "#824322", "#b86c33", "#db934e"], 8);
  const R_GOAT = mkRamp(["#595e75", "#8c91ab", "#c4c9de", "#ebedf7", "#fffef8"], 8);
  const R_SNAKE = mkRamp(["#0f3024", "#194d36", "#2a854d", "#54c46c", "#90ed8c"], 8);
  const OUT_D = hex("#241724"), OUT_M = hex("#472c26"), OUT_L = hex("#7a4d2c");
  const EYE_Y = hex("#ffcf33"), TONGUE = hex("#f03c4e"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const cap = (px, py, ax, ay, bx, by, r0, r1) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  };
  const ell = (px, py, cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), dx = px - cx, dy = py - cy;
    return (Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry) - 1) * Math.min(rx, ry);
  };
  const tubeSDF = (px, py, pts, rs) => {
    let d = 1e9;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    return d;
  };
  const curvePts = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]);
    }
    return out;
  };
  const shade = (r, v, d) => r[clamp((v * (r.length - 1) + (d - 0.5) * 0.28) | 0, 0, r.length - 1)];

  function renderPart(x0, y0, x1, y1, sdf, shadeFn) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const diff = raw > 0.72 ? 0.88 : raw > 0.48 ? 0.64 : raw > 0.26 ? 0.40 : 0.16;
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw * 0.5 + diff * 0.5, BAYER[y & 3][x & 3] / 16, nx / nl, ny / nl);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Green serpent tail rising on left with horned snake head!
  const snakePts = curvePts([52, 92], [18, 92], [28, 52], 10);
  const snakeRs = [6.2, 5.8, 5.5, 5.2, 4.9, 4.6, 4.4, 4.0, 3.6, 3.4, 3.2];
  const spSnakeTail = renderPart(12, 38, 60, 108, (x, y) => {
    const t = tubeSDF(x, y, snakePts, snakeRs);
    const sh = ell(x, y, 30, 50, 8.8, 6.2, 0.2);
    return smin(t, sh, 2.2);
  }, (x, y, d, diff, dit) => shade(R_SNAKE, 0.26 + diff * 0.68, dit));

  // Pearl-white horned goat head & neck emerging from mid-back!
  const spGoat = renderPart(56, 20, 104, 86, (x, y) => {
    const nk = cap(x, y, 76, 82, 76, 54, 10.0, 7.6);
    const hd = ell(x, y, 81, 48, 10.2, 8.0, 0.25);
    const sn = cap(x, y, 86, 49, 98, 52, 5.6, 3.6);
    const h1 = cap(x, y, 74, 43, 62, 24, 3.2, 0.8);
    const h2 = cap(x, y, 80, 41, 74, 22, 3.0, 0.8);
    return Math.min(smin(smin(nk, hd, 3.2), sn, 2.0), h1, h2);
  }, (x, y, d, diff, dit) => {
    if (y < 41 && (cap(x, y, 74, 43, 62, 24, 3.2, 0.8) < 0.8 || cap(x, y, 80, 41, 74, 22, 3.0, 0.8) < 0.8)) return shade(R_MANE, 0.28 + diff * 0.64, dit);
    return shade(R_GOAT, 0.30 + diff * 0.66, dit);
  });

  // Far legs
  const spFarLegs = renderPart(46, 94, 128, 152, (x, y) => {
    const bh = smin(cap(x, y, 58, 104, 54, 124, 9.8, 6.0), cap(x, y, 54, 124, 60, 141, 5.8, 4.6), 2.5);
    const fh = smin(cap(x, y, 96, 102, 102, 124, 8.8, 5.6), cap(x, y, 102, 124, 106, 140, 5.4, 4.4), 2.4);
    return Math.min(smin(bh, ell(x, y, 64, 145, 8.4, 4.6, 0.05), 1.4), smin(fh, ell(x, y, 110, 144, 8.4, 4.6, 0.05), 1.4));
  }, (x, y, d, diff, dit) => shade(R_LION, 0.14 + diff * 0.56, dit));

  // Lion body + near legs
  const spBody = renderPart(38, 74, 118, 152, (x, y) => {
    const torso = smin(smin(ell(x, y, 58, 96, 18.5, 15.5, 0.15), ell(x, y, 78, 97, 21.5, 14.5, -0.04), 9.0), ell(x, y, 96, 90, 16.5, 17.5, -0.2), 8.0);
    const bh = smin(cap(x, y, 50, 102, 44, 124, 11.4, 6.4), cap(x, y, 44, 124, 49, 142, 6.2, 4.8), 2.6);
    const fh = smin(cap(x, y, 90, 100, 90, 124, 9.8, 6.0), cap(x, y, 90, 124, 92, 142, 5.8, 4.6), 2.4);
    return smin(smin(torso, smin(bh, ell(x, y, 54, 146, 9.2, 4.8, 0.05), 1.4), 4.0), smin(fh, ell(x, y, 97, 146, 9.4, 4.8, 0.05), 1.4), 3.6);
  }, (x, y, d, diff, dit) => shade(R_LION, 0.26 + diff * 0.68, dit));

  // Shaggy chestnut lion mane + fierce roaring lion head
  const spLionHead = renderPart(82, 52, 146, 106, (x, y) => {
    const mane = ell(x, y, 102, 78, 18.5, 19.5, -0.1);
    const cr = ell(x, y, 116, 76, 14.2, 12.2, 0.06);
    const sn = cap(x, y, 122, 77, 138, 80, 7.6, 5.0);
    const ear = ell(x, y, 108, 62, 5.2, 5.2);
    return Math.min(smin(smin(mane, cr, 3.0), sn, 2.2), ear);
  }, (x, y, d, diff, dit) => {
    if (x < 110 || (x < 116 && y > 86)) return shade(R_MANE, 0.24 + diff * 0.66 + Math.sin((x + y) * 0.48) * 0.14, dit);
    if (Math.hypot(x - 138, y - 78) < 2.6) return OUT_D;
    if (y > 82 && y < 84 && x > 122 && x < 138) return OUT_D;
    return shade(R_LION, 0.28 + diff * 0.68, dit);
  });

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const lhy = Math.round(Math.sin(a) * 2.4);
    const ghy = Math.round(Math.sin(a + 2.8) * 2.4);
    const sx = Math.round(Math.sin(a * 2) * 2.8);

    blit(spSnakeTail, sx, 0);
    plot(35 + sx, 49, EYE_Y); plot(36 + sx, 49, EYE_W);
    if (Math.sin(a * 2) > 0.35) {
      for (let i = 0; i < 8; i++) { plot(38 + sx + i, 52 + (i > 4 ? 1 : 0), TONGUE); }
    }
    blit(spGoat, 0, ghy);
    plot(88, 46 + ghy, OUT_D); plot(87, 46 + ghy, EYE_Y);
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, 0);
    blit(spLionHead, 0, lhy);
    const ex = 123, ey = 72 + lhy;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chimera_hi;
}
]);
