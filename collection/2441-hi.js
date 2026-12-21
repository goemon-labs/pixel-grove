window.pixelBatch("2441-hi",[
function(){
const orcwarrior_hi = (() => {
  // オーク戦士　12fps・48コマ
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
  const R_SKIN = mkRamp(["#1f2c24", "#384d3a", "#557350", "#799e68", "#a8cc8d"], 9);
  const R_IRON = mkRamp(["#282c3d", "#454b61", "#747d99", "#adb7d1", "#e0e6f5"], 9);
  const R_LEATH = mkRamp(["#261614", "#45271d", "#734229", "#a3643e"], 7);
  const R_TUSK = mkRamp(["#69655f", "#9e9a92", "#e0dcd2", "#fffdf5"], 6);
  const OUT_D = hex("#181c1a"), OUT_M = hex("#2e3b2f"), OUT_L = hex("#556e52");
  const EYE_O = hex("#ff5533"), EYE_W = hex("#fffef0");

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
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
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

  const spLegs = renderPart(38, 96, 108, 152, (x, y) => {
    const l1 = smin(cap(x, y, 56, 104, 52, 138, 12.6, 8.8), ell(x, y, 56, 144, 11.4, 5.0, 0.05), 1.4);
    const l2 = smin(cap(x, y, 86, 104, 90, 138, 12.0, 8.4), ell(x, y, 96, 144, 11.4, 5.0, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => y > 122 ? shade(R_LEATH, 0.24 + diff * 0.62, dit) : shade(R_SKIN, 0.22 + diff * 0.66, dit));

  const spTorso = renderPart(34, 48, 106, 124, (x, y) => {
    const ch = ell(x, y, 72, 70, 23.0, 19.0, 0.08);
    const gut = ell(x, y, 72, 94, 21.5, 16.5, 0.04);
    const cloth = ell(x, y, 72, 112, 22.0, 10.5);
    return smin(smin(ch, gut, 6.5), cloth, 2.2);
  }, (x, y, d, diff, dit) => {
    if (y >= 92 && y <= 100 && x > 50 && x < 95) return shade(R_IRON, 0.34 + diff * 0.62, dit);
    if (y > 100) return shade(R_LEATH, 0.24 + diff * 0.62 + Math.sin(x * 0.45) * 0.14, dit);
    if (y > 74 && y < 76.2 && ((x > 58 && x < 71) || (x > 75 && x < 88))) return OUT_M;
    return shade(R_SKIN, 0.26 + diff * 0.66, dit);
  });

  // Fierce tusked orc head + leather brow band
  const spHead = renderPart(52, 18, 110, 62, (x, y) => {
    const cr = ell(x, y, 76, 40, 17.5, 14.5, 0.1);
    const jaw = ell(x, y, 86, 48, 13.5, 7.6, 0.05);
    const t1 = cap(x, y, 86, 48, 88, 37, 3.0, 0.8);
    const t2 = cap(x, y, 94, 48, 97, 38, 2.8, 0.8);
    return Math.min(smin(cr, jaw, 2.0), t1, t2);
  }, (x, y, d, diff, dit) => {
    if (y < 33 && x < 92) return shade(R_IRON, 0.28 + diff * 0.64, dit);
    if ((cap(x, y, 86, 48, 88, 37, 3.0, 0.8) < 0.6 || cap(x, y, 94, 48, 97, 38, 2.8, 0.8) < 0.6) && y < 48) return shade(R_TUSK, 0.45 + diff * 0.52, dit);
    if (y > 46 && y < 48 && x > 78 && x < 98) return OUT_D;
    return shade(R_SKIN, 0.26 + diff * 0.66, dit);
  });

  // Huge double-beveled iron battleaxe gripped diagonally across chest!
  const spAxe = renderPart(66, 22, 152, 118, (x, y) => {
    const shaft = cap(x, y, 76, 108, 128, 36, 3.4, 3.4);
    const blade = polySDF(x, y, [[106, 46], [134, 28], [146, 52], [136, 78], [114, 62]]);
    return Math.min(shaft, blade);
  }, (x, y, d, diff, dit) => {
    if (x > 106 && y < 80) {
      const edge = (x > 134 || y < 38);
      return shade(R_IRON, (edge ? 0.68 : 0.34) + diff * 0.42, dit);
    }
    return shade(R_LEATH, 0.30 + diff * 0.64, dit);
  });

  // Heavy single iron spiked pauldron + muscular near arm gripping axe shaft!
  const spNearArm = renderPart(24, 36, 98, 106, (x, y) => {
    const paul = ell(x, y, 50, 62, 16.5, 13.0, -0.2);
    const spike = cap(x, y, 48, 52, 46, 38, 4.6, 0.9);
    const u = cap(x, y, 48, 70, 56, 92, 9.8, 8.2);
    const f = cap(x, y, 56, 92, 84, 86, 8.8, 7.2);
    return Math.min(smin(smin(paul, u, 2.5), f, 2.2), spike);
  }, (x, y, d, diff, dit) => {
    if (y < 70 || (y < 75 && x < 64)) return shade(R_IRON, 0.32 + diff * 0.66 + (d > -2.2 ? 0.16 : 0), dit);
    return shade(R_SKIN, 0.28 + diff * 0.66, dit);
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
    const sy = Math.round(-Math.sin(a) * 2.8);
    const axeSw = Math.round(Math.sin(a) * 3.5);

    blit(spLegs, 0, 0);
    blit(spTorso, 0, sy);
    blit(spHead, 0, sy);
    const ex = 88, ey = 39 + sy;
    for (let j = -1; j <= 1; j++) for (let i = -3; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : EYE_O);
    blit(spAxe, 0, axeSw);
    blit(spNearArm, 0, sy);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orcwarrior_hi;
},
function(){
const darkmage_hi = (() => {
  // 闇魔導士　12fps・48コマ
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
  const R_ROBE = mkRamp(["#110a1a", "#231238", "#422066", "#6c38a3", "#a66ae0"], 9);
  const R_GOLD = mkRamp(["#5c3b0e", "#996018", "#cf9323", "#ffd44a", "#fff49c"], 7);
  const R_ORB = mkRamp(["#1b0830", "#4b1480", "#7020c4", "#b04ff0", "#e29cff", "#fff2ff"], 9);
  const OUT_D = hex("#0e0814"), OUT_M = hex("#26153d"), OUT_L = hex("#583085");
  const EYE_Y = hex("#ffdd33"), EYE_W = hex("#fffef0");

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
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
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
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

  // Deep purple hooded robe with golden trim & draped cowl!
  const spRobe = renderPart(24, 18, 114, 150, (x, y) => {
    const body = polySDF(x, y, [[50, 56], [88, 56], [104, 134], [84, 144], [54, 144], [30, 138], [40, 96]]);
    const hood = polySDF(x, y, [[40, 48], [60, 22], [90, 24], [102, 46], [96, 62], [48, 62]]);
    return smin(body, hood, 4.0);
  }, (x, y, d, diff, dit) => {
    if (ell(x, y, 86, 48, 13.5, 13.5, 0.08) < 0) return OUT_D;
    const hemGold = (y > 128 && d > -7) || (Math.abs(x - 74) < 3.6 && y > 62 && y < 138);
    const hoodGold = (y < 60 && d > -4.5 && x > 62);
    if (hemGold || hoodGold) return shade(R_GOLD, 0.36 + diff * 0.62, dit);
    return shade(R_ROBE, 0.24 + diff * 0.68 + Math.sin((x - 66) * 0.26) * 0.16, dit);
  });

  // Outstretched robe sleeve framing floating orb
  const spArm = renderPart(70, 62, 120, 102, (x, y) => polySDF(x, y, [[74, 68], [108, 72], [104, 94], [70, 86]]),
    (x, y, d, diff, dit) => (x > 98 ? shade(R_GOLD, 0.42 + diff * 0.56, dit) : shade(R_ROBE, 0.28 + diff * 0.66, dit)));

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 2.5);
    const wave = Math.sin(a * 2);

    const { x0, y0, w, h, px } = spRobe;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 52) / 68), 1.5) * wave * 4.5);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    for (let j = 0; j < spArm.h; j++) {
      const ty = spArm.y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * spArm.w;
      for (let i = 0; i < spArm.w; i++) { const c = spArm.px[srow + i]; if (!c) continue; const tx = spArm.x0 + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
    // Glowing golden eyes inside dark hood void!
    const ey = 47 + bob;
    for (const ex of [82, 92]) {
      for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 0 ? EYE_W : EYE_Y);
    }
    // Floating pulsing obsidian-violet magic orb + orbiting energy sparks!
    const ox = 128, oy = Math.round(74 + Math.sin(a * 2) * 5.0);
    const R = 14 + Math.sin(a * 3) * 2.2;
    const ri = Math.ceil(R) + 1;
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const d = Math.hypot(i, j);
      if (d > R + 1.0) continue;
      if (d > R - 0.1) plot(ox + i, oy + j, OUT_D);
      else plot(ox + i, oy + j, R_ORB[clamp(((d / R) * 8) | 0, 0, 8)]);
    }
    for (let k = 0; k < 4; k++) {
      const ang = a * 2 + (k * Math.PI) / 2;
      const sx = Math.round(ox + Math.cos(ang) * (R + 6.5));
      const sy = Math.round(oy + Math.sin(ang) * (R + 5.5));
      plot(sx, sy, R_ORB[8]); plot(sx + 1, sy, R_ORB[6]); plot(sx - 1, sy, R_ORB[6]); plot(sx, sy - 1, R_ORB[6]); plot(sx, sy + 1, R_ORB[6]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkmage_hi;
},
function(){
const hellhound_hi = (() => {
  // ヘルハウンド　12fps・48コマ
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
  const R_FUR = mkRamp(["#140c1a", "#241d33", "#3d3152", "#5c4a78", "#826ba6"], 9);
  const OUT_D = hex("#120a18"), OUT_M = hex("#261c36"), OUT_L = hex("#4c3a66");
  const FL_0 = hex("#8c1524"), FL_1 = hex("#e03024"), FL_2 = hex("#ff7426"), FL_3 = hex("#ffc833"), FL_4 = hex("#fff7a8");
  const EYE_R = hex("#e6293d"), EYE_W = hex("#fff0e6");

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
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 13, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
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

  const spFarLegs = renderPart(46, 98, 128, 148, (x, y) => {
    const bh = smin(cap(x, y, 56, 106, 50, 124, 9.6, 5.8), cap(x, y, 50, 124, 58, 138, 5.6, 4.4), 2.2);
    const fh = smin(cap(x, y, 96, 102, 106, 122, 8.8, 5.4), cap(x, y, 106, 122, 110, 138, 5.2, 4.2), 2.2);
    return Math.min(smin(bh, ell(x, y, 62, 142, 8.4, 4.4), 1.4), smin(fh, ell(x, y, 115, 142, 8.6, 4.4), 1.4));
  }, (x, y, d, diff, dit) => shade(R_FUR, 0.14 + diff * 0.52, dit));

  const spBody = renderPart(34, 78, 118, 148, (x, y) => {
    const torso = smin(smin(ell(x, y, 54, 102, 18.0, 14.5, 0.16), ell(x, y, 76, 100, 21.5, 13.8, -0.08), 8.5), ell(x, y, 96, 92, 16.5, 16.5, -0.22), 7.5);
    const bh = smin(cap(x, y, 48, 106, 40, 124, 11.2, 6.2), cap(x, y, 40, 124, 46, 140, 6.0, 4.6), 2.4);
    const fh = smin(cap(x, y, 90, 100, 92, 124, 9.6, 5.6), cap(x, y, 92, 124, 94, 140, 5.4, 4.4), 2.2);
    return smin(smin(torso, smin(bh, ell(x, y, 51, 144, 9.0, 4.6), 1.4), 3.6), smin(fh, ell(x, y, 99, 144, 9.2, 4.6), 1.4), 3.4);
  }, (x, y, d, diff, dit) => shade(R_FUR, 0.24 + diff * 0.68, dit));

  const spHead = renderPart(84, 52, 146, 102, (x, y) => {
    const cr = ell(x, y, 112, 78, 14.5, 12.2, 0.12);
    const sn = cap(x, y, 118, 77, 138, 80, 7.6, 4.8);
    const jw = cap(x, y, 116, 86, 134, 88, 5.0, 3.2);
    const e1 = cap(x, y, 104, 70, 98, 54, 4.4, 0.9);
    const e2 = cap(x, y, 113, 68, 114, 53, 4.0, 0.9);
    return Math.min(smin(smin(cr, sn, 2.5), jw, 1.4), e1, e2);
  }, (x, y, d, diff, dit) => {
    if (Math.hypot(x - 139, y - 78) < 2.6) return OUT_D;
    if (y > 82.5 && y < 84.5 && x > 120 && x < 138) return OUT_D;
    if ((x === 128 || x === 134) && y >= 84 && y <= 88) return EYE_W;
    return shade(R_FUR, 0.26 + diff * 0.68, dit);
  });

  function drawFlame(cx, cy, w, h, ph) {
    for (let j = -Math.ceil(h); j <= 2; j++) {
      const frac = clamp(1 - (-j / h), 0, 1);
      const sw = Math.sin(ph + j * 0.25) * (1 - frac) * 5.0;
      const rx = w * Math.sqrt(frac + 0.08);
      for (let i = -Math.ceil(w) - 5; i <= Math.ceil(w) + 5; i++) {
        const dist = Math.abs(i - sw) / (rx + 0.01);
        if (dist <= 1.0) {
          const tx = Math.round(cx + i), ty = Math.round(cy + j);
          if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
          data[ty * S + tx] = dist < 0.30 && j > -h * 0.45 ? FL_4 : (dist < 0.56 ? FL_3 : (dist < 0.80 ? FL_2 : (dist < 0.95 ? FL_1 : FL_0)));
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
    const sy = Math.round(Math.sin(a * 2) * 2.0);

    // Roaring hellfire erupting from tail and back spine!
    drawFlame(30, 96, 12, 42 + Math.sin(a * 3) * 8, a * 3);
    drawFlame(46, 92 + sy, 14, 38 + Math.cos(a * 3) * 6, a * 3 + 1.2);
    drawFlame(64, 88 + sy, 15, 44 + Math.sin(a * 3 + 0.8) * 7, a * 3 + 2.4);
    drawFlame(82, 86 + sy, 13, 34 + Math.cos(a * 3 + 1.5) * 6, a * 3 + 3.6);
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, sy);
    blit(spHead, 0, sy);
    const ex = 119, ey = 73 + sy;
    for (let j = -1; j <= 1; j++) for (let i = -3; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : EYE_R);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hellhound_hi;
},
function(){
const bonedragon_hi = (() => {
  // ボーンドラゴン　12fps・48コマ
  const S = 168, N = 48;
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
  const R_BONE = mkRamp(["#4e5068", "#7e8099", "#b5b8cc", "#e0e3f0", "#fffef8"], 9);
  const OUT_D = hex("#191724"), OUT_M = hex("#3a3a52"), OUT_L = hex("#6c6f87");
  const FL_0 = hex("#1b6ce0"), FL_1 = hex("#58c4ff"), FL_2 = hex("#d4f8ff"), FL_3 = hex("#ffffff");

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
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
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

  // Far skeletal wing (membrane-less radiating bone fingers!)
  function buildBoneWing(ox, oy, sc, dim) {
    return renderPart(ox - 68 * sc, oy - 60 * sc, ox + 10, oy + 20 * sc, (x, y) => {
      const lx = (x - ox) / sc, ly = (y - oy) / sc;
      const arm = Math.min(cap(lx, ly, 0, 0, -28, -42, 4.4, 3.2), cap(lx, ly, -28, -42, -56, -50, 3.0, 1.4));
      const f1 = cap(lx, ly, -28, -42, -60, -26, 2.6, 1.0);
      const f2 = cap(lx, ly, -28, -42, -52, -4, 2.4, 1.0);
      const f3 = cap(lx, ly, -28, -42, -32, 10, 2.2, 1.0);
      return Math.min(arm, f1, f2, f3) * sc;
    }, (x, y, d, diff, dit) => shade(R_BONE, (dim ? 0.14 : 0.30) + diff * (dim ? 0.56 : 0.68), dit));
  }

  const spFarWing = buildBoneWing(88, 78, 0.85, true);
  const spNearWing = buildBoneWing(82, 82, 1.05, false);

  // Sweeping segmented bone dragon tail
  const tailPts = curvePts([62, 118], [24, 128], [22, 68], 12);
  const tailRs = [6.2, 5.6, 5.0, 4.6, 4.2, 3.8, 3.4, 3.0, 2.6, 2.2, 1.8, 1.4, 0.9];
  const spTail = renderPart(12, 60, 72, 140, (x, y) => {
    let d = tubeSDF(x, y, tailPts, tailRs);
    for (let i = 2; i < 10; i += 2) {
      const [sx, sy] = tailPts[i];
      d = Math.min(d, cap(x, y, sx, sy, sx - 6, sy - 7, 1.8, 0.5));
    }
    return d;
  }, (x, y, d, diff, dit) => shade(R_BONE, 0.28 + diff * 0.68, dit));

  // Exposed skeletal dragon legs, spine, curving neck & exposed ribcage!
  const spBody = renderPart(46, 52, 124, 152, (x, y) => {
    const spine = tubeSDF(x, y, [[62, 118], [76, 106], [90, 92], [98, 74], [108, 56]], [5.2, 5.4, 5.8, 5.4, 4.8]);
    // 4 curved ribs hanging beneath spine!
    let ribs = 1e9;
    for (let k = 0; k < 4; k++) {
      const rx = 74 + k * 7.5;
      ribs = Math.min(ribs, cap(x, y, rx, 98 - k * 2.5, rx + 2, 118 - k * 2, 2.4, 1.4));
    }
    const bh = Math.min(cap(x, y, 60, 116, 52, 134, 4.8, 3.2), cap(x, y, 52, 134, 62, 145, 3.0, 2.2));
    const fh = Math.min(cap(x, y, 90, 98, 96, 124, 4.6, 3.2), cap(x, y, 96, 124, 102, 145, 3.0, 2.2));
    return Math.min(spine, ribs, smin(bh, ell(x, y, 68, 146, 7.6, 3.6), 1.2), smin(fh, ell(x, y, 109, 146, 7.8, 3.6), 1.2));
  }, (x, y, d, diff, dit) => shade(R_BONE, 0.30 + diff * 0.68, dit));

  // Fierce horned dragon skull with dark socket & open toothy jaw!
  const spSkull = renderPart(88, 24, 154, 72, (x, y) => {
    const cr = ell(x, y, 114, 46, 13.0, 10.2, 0.1);
    const sn = cap(x, y, 120, 44, 144, 48, 7.4, 4.0);
    const jw = cap(x, y, 118, 56, 140, 58, 4.4, 2.4);
    const h1 = cap(x, y, 106, 40, 92, 26, 3.8, 0.8);
    const h2 = cap(x, y, 114, 38, 104, 25, 3.4, 0.8);
    return Math.min(smin(cr, sn, 2.2), jw, h1, h2);
  }, (x, y, d, diff, dit) => {
    if (Math.hypot((x - 119) / 4.2, (y - 45) / 3.8) < 1.0) return OUT_D;
    if (x > 122 && y > 49 && y < 56 && ((x | 0) % 5 === 0)) return R_BONE[8];
    return shade(R_BONE, 0.32 + diff * 0.66, dit);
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
  function drawFlame(cx, cy, h, ph) {
    for (let j = -Math.ceil(h); j <= 2; j++) {
      const frac = clamp(1 - (-j / h), 0, 1);
      const sw = Math.sin(ph + j * 0.4) * (1 - frac) * 2.0;
      const rx = 2.8 * Math.sqrt(frac + 0.12);
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i - sw) <= rx) {
          const tx = Math.round(cx + i), ty = Math.round(cy + j);
          if (tx >= 0 && tx < S && ty >= 0 && ty < S) data[ty * S + tx] = Math.abs(i - sw) < 1.1 ? FL_3 : (frac > 0.5 ? FL_2 : (frac > 0.25 ? FL_1 : FL_0));
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const flap = Math.sin(a), hy = Math.round(-Math.sin(a + 0.5) * 2.5);

    blitRot(spFarWing, 88, 78, -0.18 * flap + 0.06);
    blitRot(spTail, 62, 118, 0.12 * Math.sin(a - 0.5));
    blit(spBody, 0, 0);
    blit(spSkull, 0, hy);
    drawFlame(119, 46 + hy, 9.0 + Math.sin(a * 3) * 2.2, a * 3);
    blitRot(spNearWing, 82, 82, 0.20 * flap - 0.04);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bonedragon_hi;
},
function(){
const irongolem_hi = (() => {
  // 鉄のゴーレム　12fps・48コマ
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
  const R_IRON = mkRamp(["#1f2230", "#383d4d", "#5d657a", "#8c96ad", "#c8d1e3", "#edf2fa"], 9);
  const R_DARK = mkRamp(["#181822", "#262936", "#4a5063", "#707994"], 6);
  const OUT_D = hex("#181822");
  const CORE_0 = hex("#7d1020"), CORE_1 = hex("#de2134"), CORE_2 = hex("#ff6e5e"), CORE_3 = hex("#fff299");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  function plate(x0, y0, w, h, ramp, rivets = true) {
    const ix = Math.round(x0), iy = Math.round(y0);
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      const tx = ix + i, ty = iy + j;
      if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
      if (i === -1 || i === w || j === -1 || j === h) { data[ty * S + tx] = OUT_D; continue; }
      const bevelTop = j < 3 || i < 3;
      const bevelBot = j >= h - 3 || i >= w - 3;
      const lit = clamp(0.55 - (i / w) * 0.28 - (j / h) * 0.35 + (bevelTop ? 0.24 : 0) - (bevelBot ? 0.22 : 0), 0, 1);
      data[ty * S + tx] = ramp[clamp((lit * (ramp.length - 1)) | 0, 0, ramp.length - 1)];
    }
    if (rivets) {
      for (const [rx, ry] of [[5, 5], [w - 6, 5], [5, h - 6], [w - 6, h - 6]]) {
        plot(ix + rx, iy + ry, OUT_D); plot(ix + rx - 1, iy + ry - 1, R_IRON[8]);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sy = Math.round(Math.sin(a) * 2.5);
    const armSw = Math.round(Math.sin(a + 0.5) * 3.5);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Far giant arm
    plate(108, 48 + sy - armSw, 28, 30, R_DARK, true);
    plate(112, 80 + sy - armSw, 26, 36, R_DARK, true);
    // Thick blocky piston legs
    plate(52, 102, 26, 38, R_IRON, true);
    plate(48, 138, 34, 12, R_DARK, false);
    plate(88, 102, 26, 38, R_IRON, true);
    plate(86, 138, 36, 12, R_DARK, false);
    // Massive riveted iron chest chassis
    plate(48, 46 + sy, 68, 56, R_IRON, true);
    plate(56, 54 + sy, 52, 26, R_DARK, false);
    // Pulsing glowing red reactor core in center of chest!
    const cx = 86, cy = 67 + sy;
    const cr = 7.5 + pulse * 1.8;
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) {
      const d = Math.hypot(i, j);
      if (d <= cr + 1.5) plot(cx + i, cy + j, d > cr ? OUT_D : (d < cr * 0.35 ? CORE_3 : (d < cr * 0.65 ? CORE_2 : (d < cr * 0.88 ? CORE_1 : CORE_0))));
    }
    // Boxy riveted iron head with glowing crimson visor slit!
    plate(66, 20 + sy, 36, 26, R_IRON, true);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 24; i++) {
      plot(76 + i, 30 + sy + j, j >= 2 && j <= 4 && i >= 3 && i <= 20 ? (pulse > 0.6 && (i === 9 || i === 15) ? CORE_3 : (i % 6 < 4 ? CORE_2 : CORE_1)) : OUT_D);
    }
    // Massive near pauldron & gauntlet slab
    plate(22, 46 + sy + armSw, 30, 34, R_IRON, true);
    plate(18, 82 + sy + armSw, 34, 42, R_IRON, true);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irongolem_hi;
},
function(){
const crystalgolem_hi = (() => {
  // 水晶ゴーレム　12fps・48コマ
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
  const R_CRY = mkRamp(["#22174f", "#38287a", "#5e46b8", "#8a73e8", "#c2b8ff", "#ffffff"], 10);
  const OUT_D = hex("#18142b");
  const C_0 = hex("#3898e0"), C_1 = hex("#80e0ff"), C_2 = hex("#e8ffff"), C_3 = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  function drawShard(pts, shadeBias, edgeCol) {
    // Crisp flat-faceted crystal polygon with internal ridge shading & dark outline!
    let cx = 0, cy = 0, minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const [x, y] of pts) { cx += x; cy += y; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    cx /= pts.length; cy /= pts.length;
    const isInside = (px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
        if (((by > py) !== (ay > py)) && (px < (ax - bx) * (py - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      }
      return inside;
    };
    const x0 = Math.max(2, Math.floor(minX) - 1), x1 = Math.min(S - 3, Math.ceil(maxX) + 1);
    const y0 = Math.max(2, Math.floor(minY) - 1), y1 = Math.min(S - 3, Math.ceil(maxY) + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const mask = new Uint8Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (isInside(x, y)) mask[(y - y0) * w + (x - x0)] = 1;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const idx = j * w + i, tx = x0 + i, ty = y0 + j;
      if (mask[idx]) {
        const leftLit = (tx < cx) ? 0.24 : -0.18;
        const topLit = (ty < cy) ? 0.20 : -0.16;
        const ridge = Math.abs(tx - cx) < 1.3 && ty < cy + 8;
        const v = clamp(shadeBias + leftLit + topLit, 0, 1);
        plot(tx, ty, ridge ? edgeCol : R_CRY[clamp((v * 9) | 0, 0, 8)]);
      } else if (
        (i > 0 && mask[idx - 1]) || (i < w - 1 && mask[idx + 1]) ||
        (j > 0 && mask[idx - w]) || (j < h - 1 && mask[idx + w])
      ) plot(tx, ty, OUT_D);
    }
  }

  const glintPts = [[36, 40], [82, 22], [126, 52], [46, 118], [108, 108]];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 3.0);
    const glintIdx = Math.floor((t / N) * 10) % glintPts.length;

    // Far crystal arm
    drawShard([[106, 56 + bob], [134, 42 + bob], [142, 74 + bob], [120, 84 + bob]], 0.34, C_1);
    drawShard([[114, 80 + bob], [138, 76 + bob], [140, 118 + bob], [116, 126 + bob]], 0.30, C_1);
    // Faceted crystal pillar legs
    drawShard([[52, 98], [76, 98], [72, 146], [48, 142]], 0.44, C_1);
    drawShard([[88, 98], [112, 98], [116, 144], [92, 146]], 0.42, C_1);
    // Massive faceted crystal torso
    drawShard([[46, 52 + bob], [82, 42 + bob], [116, 54 + bob], [108, 102 + bob], [58, 102 + bob]], 0.50, C_2);
    // Floating core crystal in chest!
    const cx = 86, cy = 72 + bob;
    for (let j = -11; j <= 11; j++) for (let i = -9; i <= 9; i++) {
      const d = Math.abs(i) / 8 + Math.abs(j) / 10;
      if (d <= 1.15) plot(cx + i, cy + j, d > 0.95 ? OUT_D : (d < 0.35 ? C_3 : (d < 0.7 ? C_2 : C_1)));
    }
    // Spire crystal head cluster + glowing eyes
    drawShard([[68, 48 + bob], [74, 24 + bob], [86, 18 + bob], [98, 28 + bob], [102, 48 + bob]], 0.58, C_2);
    plot(86, 38 + bob, C_3); plot(87, 38 + bob, C_2); plot(95, 38 + bob, C_3);
    // Huge spiked crystal foreground shoulder & forearm!
    drawShard([[22, 62 + bob], [34, 34 + bob], [50, 48 + bob], [60, 26 + bob], [64, 62 + bob], [48, 76 + bob], [26, 76 + bob]], 0.56, C_2);
    drawShard([[24, 76 + bob], [50, 74 + bob], [54, 118 + bob], [34, 128 + bob], [22, 108 + bob]], 0.50, C_2);
    // Sequential bright white sparkle glints sweeping across crystal tips!
    const [gx, gy] = glintPts[glintIdx];
    for (let k = -7; k <= 7; k++) {
      plot(gx + k, gy + bob, Math.abs(k) < 3 ? C_3 : C_1);
      plot(gx, gy + bob + k, Math.abs(k) < 3 ? C_3 : C_1);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalgolem_hi;
},
function(){
const livingarmor_hi = (() => {
  // 動く鎧　12fps・48コマ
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
  const R_STEEL = mkRamp(["#2c3142", "#525870", "#8690ab", "#bec8e0", "#eef3ff"], 9);
  const OUT_D = hex("#181a28"), OUT_M = hex("#363d52"), OUT_L = hex("#6e7894");
  const G_0 = hex("#141e36"), G_1 = hex("#1e70e8"), G_2 = hex("#62c8ff"), G_3 = hex("#d4f8ff");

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
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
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

  const spFarArm = renderPart(92, 56, 130, 118, (x, y) => smin(cap(x, y, 102, 66, 110, 90, 7.2, 5.8), smin(cap(x, y, 110, 90, 114, 108, 6.2, 5.4), ell(x, y, 114, 111, 6.8, 5.8), 1.4), 2.0),
    (x, y, d, diff, dit) => shade(R_STEEL, 0.20 + diff * 0.56 + (d > -2.2 ? 0.14 : 0), dit));

  const spLegs = renderPart(56, 94, 112, 152, (x, y) => {
    const l1 = smin(cap(x, y, 70, 98, 68, 136, 8.8, 6.4), ell(x, y, 72, 143, 10.2, 5.0, 0.05), 1.4);
    const l2 = smin(cap(x, y, 92, 98, 96, 136, 8.6, 6.2), ell(x, y, 101, 143, 10.2, 5.0, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_STEEL, 0.28 + diff * 0.68 + (Math.abs(y - 118) < 2.2 ? 0.22 : 0) + (d > -2.2 ? 0.16 : 0), dit));

  const spTorso = renderPart(52, 46, 114, 102, (x, y) => polySDF(x, y, [[60, 54], [102, 54], [106, 74], [94, 96], [68, 96], [58, 76]]),
    (x, y, d, diff, dit) => {
      if (y > 88 && y < 94) return shade(R_STEEL, 0.62, dit);
      return shade(R_STEEL, 0.28 + diff * 0.68 + (d > -2.4 ? 0.18 : 0), dit);
    });

  const spHelm = renderPart(62, 16, 114, 60, (x, y) => {
    const dome = polySDF(x, y, [[68, 52], [68, 32], [84, 22], [100, 26], [106, 40], [99, 55], [78, 55]]);
    const crest = polySDF(x, y, [[72, 26], [84, 16], [96, 24]]);
    return Math.min(dome, crest);
  }, (x, y, d, diff, dit) => {
    if (y >= 38 && y <= 44 && x >= 80 && x <= 105) return G_0;
    if (y >= 47 && y <= 50 && x >= 84 && x <= 98 && ((x | 0) % 4 === 0)) return G_0;
    return shade(R_STEEL, 0.30 + diff * 0.68 + (d > -2.2 ? 0.16 : 0), dit);
  });

  const spNearArm = renderPart(38, 48, 82, 120, (x, y) => {
    const paul = ell(x, y, 58, 62, 13.8, 11.4, -0.2);
    const u = cap(x, y, 56, 68, 52, 88, 7.8, 6.4);
    const f = cap(x, y, 52, 88, 58, 108, 6.8, 5.8);
    return smin(smin(paul, u, 2.2), smin(f, ell(x, y, 60, 112, 7.2, 6.0), 1.4), 2.0);
  }, (x, y, d, diff, dit) => shade(R_STEEL, 0.30 + diff * 0.68 + (d > -2.2 ? 0.16 : 0), dit));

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
    const sy = Math.round(Math.sin(a * 2) * 2.0);
    const twitch = (t >= 18 && t <= 22) ? -2 : 0;
    const pulseCol = Math.sin(a * 3) > 0.2 ? G_3 : G_2;

    blit(spLegs, 0, 0);
    blit(spFarArm, 0, sy);
    blit(spTorso, 0, sy);
    // Glowing cyan light leaking from empty neck & waist gaps!
    for (let x = 70; x <= 96; x++) plot(x, 54 + sy, x % 3 === 0 ? pulseCol : G_1);
    for (let x = 68; x <= 96; x++) plot(x, 96 + sy, x % 4 === 0 ? pulseCol : G_1);
    blit(spHelm, 0, sy);
    for (let x = 84; x <= 102; x++) {
      plot(x, 40 + sy, (x === 89 || x === 97) ? pulseCol : G_2);
      plot(x, 41 + sy, G_1);
    }
    blit(spNearArm, 0, sy + twitch);
    for (let x = 48; x <= 68; x++) plot(x, 72 + sy + twitch, x % 3 === 0 ? pulseCol : G_1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return livingarmor_hi;
},
function(){
const shadowstalker_hi = (() => {
  // 影の魔物　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const S0 = hex("#0a0812"), S1 = hex("#141021"), S2 = hex("#231d36"), S3 = hex("#382f54"), S4 = hex("#56497d");
  const EYE_0 = hex("#dce6ff"), EYE_1 = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.sin(a) * 5.0;
    const narrow = 0.5 + 0.5 * Math.sin(a * 2);
    const cx = 80;

    // 100% opaque undulating smoky humanoid silhouette!
    for (let y = 18; y < 144; y++) {
      const fy = y - bob;
      if (fy < 22 || fy > 136) continue;
      // Head, hunched shoulders, tapering spectral smoke tail
      let halfW = 0;
      if (fy < 58) halfW = Math.sqrt(Math.max(0, 1 - Math.pow((fy - 42) / 18, 2))) * 20;
      else if (fy < 88) halfW = 20 + Math.sin(((fy - 58) / 30) * Math.PI) * 16;
      else halfW = Math.max(4, 34 * Math.pow(1 - (fy - 88) / 48, 0.85));

      const w1 = Math.sin(fy * 0.14 - a * 2) * (fy > 75 ? 9.0 : 4.5);
      const w2 = Math.cos(fy * 0.22 + a * 3) * 3.0;
      const xL = Math.round(cx - halfW + w1 * 0.7 - w2);
      const xR = Math.round(cx + halfW + w1 * 0.4 + w2);

      // Frayed curling shadow claws reaching out on sides
      if (fy > 60 && fy < 84) {
        const reach = Math.round(Math.sin(((fy - 60) / 24) * Math.PI) * 20);
        for (let x = xR; x < xR + reach; x++) {
          const edge = x > xR + reach - 4;
          if (!edge || ((x + y) & 1)) plot(x, y, edge ? S3 : S1);
        }
        for (let x = xL - Math.round(reach * 0.65); x < xL; x++) {
          const edge = x < xL - Math.round(reach * 0.65) + 4;
          if (!edge || ((x + y) & 1)) plot(x, y, edge ? S3 : S1);
        }
      }
      for (let x = xL; x <= xR; x++) {
        const dEdge = Math.min(x - xL, xR - x);
        // Bottom wisp taper perforation (100% opaque!)
        if (fy > 116 && ((x + y + t) & 1) && dEdge < 6) continue;
        if (dEdge <= 1) plot(x, y, S4);
        else if (dEdge <= 4) plot(x, y, (x < cx ? S3 : S2));
        else if (dEdge <= 10) plot(x, y, S1);
        else plot(x, y, S0);
      }
    }
    // Detached orbiting dark shadow smoke wisps!
    for (let k = 0; k < 6; k++) {
      const ang = a + (k * Math.PI * 2) / 6;
      const wx = Math.round(cx + Math.cos(ang) * 44 + Math.sin(a * 2 + k) * 4);
      const wy = Math.round(78 + bob + Math.sin(ang) * 42);
      for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i / 2.8, j / 2.0);
        if (d <= 1.0) plot(wx + i, wy + j, d > 0.6 ? S3 : S1);
      }
    }
    // Razor-sharp glowing WHITE slanted eyes narrowing & opening!
    const ey = Math.round(42 + bob);
    const eh = Math.round(1.5 + (1 - narrow) * 4.5);
    for (const [ex, dir] of [[cx + 12, -1], [cx - 2, 1]]) {
      for (let i = -5; i <= 5; i++) {
        const slope = Math.round(i * 0.25 * dir);
        const hLoc = Math.max(1, Math.round(eh * (1 - Math.abs(i) / 6.5)));
        for (let j = -hLoc; j <= hLoc; j++) {
          plot(ex + i, ey + slope + j, Math.abs(j) === hLoc ? EYE_0 : EYE_1);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowstalker_hi;
},
function(){
const giantspider_hi = (() => {
  // 大クモ　12fps・48コマ
  const S = 168, N = 48;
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
  const R_BODY = mkRamp(["#160d1c", "#291638", "#4a2661", "#754091", "#ab70c4"], 9);
  const R_RED = mkRamp(["#590b1d", "#9e1129", "#ed293c", "#ff7070"], 6);
  const OUT_D = hex("#140b1a"), FANG = hex("#d8d0e0");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };

  const lOcc = new Uint8Array(S * S);
  const lCol = new Uint32Array(S * S);
  function drawSeg(x0, y0, x1, y1, r0, r1) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (Math.hypot(i, j) > r) continue;
        const tx = Math.round(cx + i), ty = Math.round(cy + j);
        if (tx < 1 || tx >= S - 1 || ty < 1 || ty >= S - 1) continue;
        lOcc[ty * S + tx] = 1;
        lCol[ty * S + tx] = i + j < -1 ? R_BODY[6] : (i + j > 2 ? R_BODY[2] : R_BODY[4]);
      }
    }
  }
  function flushLegs() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (lOcc[i]) data[i] = lCol[i];
        else if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - S] || lOcc[i + S]) data[i] = OUT_D;
      }
    }
    lOcc.fill(0);
  }
  function drawLeg(p0, p1, p2) {
    drawSeg(p0[0], p0[1], p1[0], p1[1], 5.2, 4.0);
    drawSeg(p1[0], p1[1], p2[0], p2[1], 3.8, 1.4);
  }

  return function(frame = 0) {
    data.fill(0); lOcc.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const dip = Math.round(Math.sin(a * 2) * 3.5);
    const l1 = Math.round(Math.max(0, Math.sin(a * 2)) * 12);
    const l2 = Math.round(Math.max(0, Math.sin(a * 2 + Math.PI)) * 12);

    // 4 FAR segmented hairy chitin legs (clean union outline!)
    drawLeg([78, 86 + dip], [56, 54 + dip], [28, 88]);
    drawLeg([88, 86 + dip], [76, 48 + dip], [54, 72]);
    drawLeg([98, 88 + dip], [116, 48 + dip], [136, 76]);
    drawLeg([106, 92 + dip], [126, 66 + dip - l2], [148, 102 - l2]);
    flushLegs();

    // Bulging glossy black-violet abdomen emblazoned with crimson hourglass mark!
    const ax = 60, ay = 82 + dip, arx = 34, ary = 26;
    for (let j = -ary - 2; j <= ary + 2; j++) for (let i = -arx - 2; i <= arx + 2; i++) {
      const d = Math.hypot(i / arx, j / ary);
      if (d > 1.07) continue;
      if (d > 0.96) { plot(ax + i, ay + j, OUT_D); continue; }
      const light = clamp((-i * 0.4 - j * 0.65) / arx + 0.56, 0, 1);
      // Crimson hourglass mark on upper abdomen!
      const hx = i + 4, hy = j + 8;
      const inGlass = Math.abs(hy) < 11 && Math.abs(hx) < Math.abs(hy) * 0.65 + 2.2;
      if (inGlass) plot(ax + i, ay + j, R_RED[clamp(((1 - Math.abs(hx) / 10) * 5) | 0, 1, 5)]);
      else {
        const dit = BAYER[(ay + j) & 3][(ax + i) & 3] / 16;
        plot(ax + i, ay + j, R_BODY[clamp((light * 8 + (dit - 0.5) * 0.4) | 0, 0, 8)]);
      }
    }
    // Cephalothorax head + venomous white fangs
    const hx = 104, hy = 94 + dip, hrx = 18, hry = 16;
    for (let j = -hry - 2; j <= hry + 2; j++) for (let i = -hrx - 2; i <= hrx + 2; i++) {
      const d = Math.hypot(i / hrx, j / hry);
      if (d > 1.10) continue;
      if (d > 0.96) { plot(hx + i, hy + j, OUT_D); continue; }
      const light = clamp((-i * 0.4 - j * 0.6) / hrx + 0.58, 0, 1);
      plot(hx + i, hy + j, R_BODY[clamp((light * 8) | 0, 0, 8)]);
    }
    // Sharp fangs
    for (let s = 0; s < 10; s++) {
      plot(116 + Math.round(s * 0.3), 104 + dip + s, FANG);
      plot(122 - Math.round(s * 0.2), 103 + dip + s, FANG);
    }
    // Cluster of vivid glowing crimson spider eyes!
    for (const [ex, ey, r] of [[112, 88, 2.8], [119, 90, 2.4], [107, 92, 2.0], [115, 95, 2.4], [122, 95, 1.8]]) {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        if (Math.hypot(i, j) <= r) plot(ex + i, ey + dip + j, i === -1 && j === -1 ? R_RED[5] : R_RED[3]);
      }
    }
    // 4 NEAR articulated hairy chitin legs (front legs lift alternately!)
    drawLeg([80, 96 + dip], [52, 82 + dip], [24, 124]);
    drawLeg([90, 98 + dip], [68, 98 + dip], [46, 138]);
    drawLeg([100, 100 + dip], [88, 114 + dip], [76, 148]);
    drawLeg([110, 100 + dip], [128, 102 + dip - l1], [148, 136 - l1]);
    flushLegs();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giantspider_hi;
},
function(){
const carnivorousplant_hi = (() => {
  // 人食い花　12fps・48コマ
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
  const R_STEM = mkRamp(["#11331d", "#194d2c", "#2b823f", "#52ba50", "#96e86b"], 9);
  const R_BULB = mkRamp(["#380d22", "#591432", "#9e2348", "#d94563", "#ff8095"], 9);
  const OUT_D = hex("#1c121e"), MAW = hex("#380c24"), TONGUE = hex("#c92a4a"), TONGUE_H = hex("#ff8095");
  const SPOT = hex("#ffe870"), FANG = hex("#fffef7"), FANG_S = hex("#d8d6e0");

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
      const gl = Math.hypot(gx, gy) || 1, dep = clamp(-d / 12, 0, 1);
      const nz = Math.sqrt(Math.max(0.18, 1 - (1 - dep) * (1 - dep) * 0.55));
      const nx = (gx / gl) * (1 - dep * 0.45), ny = (gy / gl) * (1 - dep * 0.45);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const raw = clamp((-0.52 * nx - 0.62 * ny + 0.58 * nz) / nl, 0, 1);
      const idx = (y - y0 + 1) * w + (x - x0 + 1);
      occ[idx] = 1;
      col[idx] = shadeFn(x, y, d, raw, BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i; if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) out[idx] = OUT_D;
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Serrated broad green leaves & thick twisting emerald stem
  const spStem = renderPart(22, 62, 134, 150, (x, y) => {
    const stem = smin(cap(x, y, 76, 140, 56, 108, 7.6, 6.2), cap(x, y, 56, 108, 78, 76, 6.2, 7.0), 3.0);
    const leafL = polySDF(x, y, [[68, 136], [30, 134], [38, 122], [28, 114], [52, 118], [66, 128]]);
    const leafR = polySDF(x, y, [[80, 136], [126, 132], [114, 120], [128, 110], [98, 116], [84, 128]]);
    return Math.min(stem, leafL, leafR);
  }, (x, y, d, diff, dit) => shade(R_STEM, 0.28 + diff * 0.68, dit));

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };
  function tri(x0, y0, x1, y1, x2, y2, c) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(S - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(S - 1, Math.ceil(Math.max(y0, y1, y2)));
    const sgn = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const d1 = sgn(x, y, x0, y0, x1, y1), d2 = sgn(x, y, x1, y1, x2, y2), d3 = sgn(x, y, x2, y2, x0, y0);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) data[y * S + x] = c;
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const chomp = 0.5 + 0.5 * Math.sin(a * 4);
    const hx = 82, hy = Math.round(64 + Math.sin(a * 2) * 3.0);
    const jawAng = 0.25 + chomp * 0.42;

    blit(spStem, 0, 0);

    // Gaping deep-plum monster maw cavity between upper & lower jaw lobes!
    const mouthPts = [
      [hx - 6, hy - 12], [hx + 46, hy - Math.round(30 * jawAng) - 10],
      [hx + 44, hy + Math.round(28 * jawAng) + 10], [hx - 6, hy + 12]
    ];
    for (let y = hy - 34; y <= hy + 34; y++) for (let x = hx - 6; x <= hx + 50; x++) {
      let inside = false;
      for (let i = 0, j = mouthPts.length - 1; i < mouthPts.length; j = i++) {
        const ax = mouthPts[j][0], ay = mouthPts[j][1], bx = mouthPts[i][0], by = mouthPts[i][1];
        if (((by > y) !== (ay > y)) && (x < (ax - bx) * (y - by) / (ay - by + 1e-9) + bx)) inside = !inside;
      }
      if (inside) plot(x, y, MAW);
    }
    // Flickering curled crimson tongue inside mouth!
    for (let s = 0; s <= 26; s++) {
      const u = s / 25;
      const tx = hx + 4 + u * 34, ty = hy + 2 + Math.sin(u * Math.PI + a * 2) * 7;
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j) <= 4.2 - u * 1.8) plot(Math.round(tx + i), Math.round(ty + j), j < -1 ? TONGUE_H : TONGUE);
    }
    // Upper & lower spotted crimson-magenta flower head bulb jaws!
    const drawJaw = (pts) => {
      let minX = 999, maxX = -999, minY = 999, maxY = -999;
      for (const [x, y] of pts) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
      const x0 = Math.max(2, Math.floor(minX) - 1), x1 = Math.min(S - 3, Math.ceil(maxX) + 1);
      const y0 = Math.max(2, Math.floor(minY) - 1), y1 = Math.min(S - 3, Math.ceil(maxY) + 1);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, mask = new Uint8Array(w * h);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const ax = pts[j][0], ay = pts[j][1], bx = pts[i][0], by = pts[i][1];
          if (((by > y) !== (ay > y)) && (x < (ax - bx) * (y - by) / (ay - by + 1e-9) + bx)) inside = !inside;
        }
        if (inside) mask[(y - y0) * w + (x - x0)] = 1;
      }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const idx = j * w + i, tx = x0 + i, ty = y0 + j;
        if (mask[idx]) {
          const lit = clamp(0.65 - (j / h) * 0.45 - (i / w) * 0.25, 0, 1);
          plot(tx, ty, R_BULB[clamp((lit * 8) | 0, 0, 8)]);
        } else if ((i > 0 && mask[idx - 1]) || (i < w - 1 && mask[idx + 1]) || (j > 0 && mask[idx - w]) || (j < h - 1 && mask[idx + w])) plot(tx, ty, OUT_D);
      }
    };
    const upY = Math.round(jawAng * 26), loY = Math.round(jawAng * 22);
    drawJaw([[hx - 24, hy], [hx - 14, hy - 26], [hx + 14, hy - 34 - upY * 0.4], [hx + 50, hy - 14 - upY], [hx + 46, hy - 4 - upY], [hx - 4, hy - 2]]);
    drawJaw([[hx - 24, hy], [hx - 14, hy + 26], [hx + 16, hy + 32 + loY * 0.4], [hx + 48, hy + 14 + loY], [hx + 44, hy + 4 + loY], [hx - 4, hy + 2]]);
    // Sharp gleaming white fangs lining both jaws (drawn over lip rim!)
    for (let k = 0; k < 4; k++) {
      const fx = hx + 10 + k * 10;
      const uy = hy - 8 - Math.round((k + 1) * jawAng * 5.2);
      const ly = hy + 8 + Math.round((k + 1) * jawAng * 4.4);
      tri(fx - 2, uy, fx + 6, uy, fx + 2, uy + 12, OUT_D);
      tri(fx, uy, fx + 4, uy, fx + 2, uy + 9, k & 1 ? FANG : FANG_S);
      tri(fx - 2, ly, fx + 6, ly, fx + 2, ly - 12, OUT_D);
      tri(fx, ly, fx + 4, ly, fx + 2, ly - 9, k & 1 ? FANG : FANG_S);
    }
    // Pale yellow monster spots on bulb cheeks
    for (const [sx, sy, r] of [[hx - 2, hy - 18, 4.2], [hx + 16, hy - 20 - upY * 0.3, 4.8], [hx + 12, hy + 20 + loY * 0.3, 4.4]]) {
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j) <= r) plot(Math.round(sx + i), Math.round(sy + j), SPOT);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carnivorousplant_hi;
}
]);
