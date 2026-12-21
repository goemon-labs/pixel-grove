window.pixelBatch("2421-hi",[
function(){
const manticore_hi = (() => {
  // マンティコア　12fps・48コマ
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
  const R_BODY = mkRamp(["#381418", "#59221c", "#943a2b", "#cc5c3d", "#e88459", "#f7aa7e"], 10);
  const R_MANE = mkRamp(["#240f17", "#3d1a1f", "#692a28", "#9e473a", "#bf624e"], 8);
  const R_WING = mkRamp(["#191426", "#28223a", "#3f365c", "#63568a", "#8a7ab5"], 8);
  const R_STING = mkRamp(["#420d26", "#7a1847", "#c72c6b", "#f0588d", "#ff99b8"], 7);
  const OUT_D = hex("#1c121e"), OUT_M = hex("#3d1c22"), OUT_L = hex("#6e362c");
  const EYE_Y = hex("#ffdf33"), EYE_W = hex("#fffef0");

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

  // Ribbed dark-violet bat wings sweeping up & back
  const wingPts = [[86, 86], [62, 46], [28, 38], [36, 56], [26, 70], [44, 68], [50, 82], [68, 78], [80, 92]];
  const spWing = renderPart(22, 34, 92, 98, (x, y) => polySDF(x, y, wingPts),
    (x, y, d, diff, dit) => {
      const s1 = cap(x, y, 86, 86, 62, 46, 2.4, 1.4);
      const s2 = cap(x, y, 62, 46, 29, 39, 1.9, 1.0);
      const s3 = cap(x, y, 62, 46, 28, 68, 1.6, 0.9);
      return shade(R_WING, (Math.min(s1, s2, s3) < 0.8 ? 0.72 : 0.24) + diff * 0.50, dit);
    });

  // High-arching segmented scorpion tail with curved magenta venom stinger
  const segPts = [[48, 96], [34, 86], [26, 68], [28, 48], [40, 32], [58, 26], [76, 30]];
  const spTail = renderPart(16, 16, 94, 108, (x, y) => {
    let d = 1e9;
    for (let i = 0; i < segPts.length - 1; i++) {
      d = smin(d, cap(x, y, segPts[i][0], segPts[i][1], segPts[i + 1][0], segPts[i + 1][1], 6.4 - i * 0.4, 5.8 - i * 0.4), 1.0);
    }
    const bulb = ell(x, y, 78, 31, 7.6, 5.8, 0.25);
    const barb = cap(x, y, 82, 32, 91, 41, 3.2, 0.6);
    return Math.min(smin(d, bulb, 1.4), barb);
  }, (x, y, d, diff, dit) => {
    if (x > 69 && y < 44) return shade(R_STING, 0.30 + diff * 0.68, dit);
    for (let i = 1; i < segPts.length - 1; i++) {
      if (Math.hypot(x - segPts[i][0], y - segPts[i][1]) < 1.3) return OUT_D;
    }
    return shade(R_BODY, 0.22 + diff * 0.66, dit);
  });

  // Far crouched lion legs
  const spFarLegs = renderPart(46, 98, 128, 150, (x, y) => {
    const bh = smin(cap(x, y, 56, 106, 50, 124, 9.6, 5.8), cap(x, y, 50, 124, 58, 138, 5.6, 4.4), 2.2);
    const fh = smin(cap(x, y, 96, 102, 104, 122, 8.8, 5.4), cap(x, y, 104, 122, 108, 138, 5.2, 4.2), 2.2);
    return Math.min(smin(bh, ell(x, y, 63, 142, 8.6, 4.6, 0.05), 1.4), smin(fh, ell(x, y, 113, 142, 8.8, 4.6, 0.05), 1.4));
  }, (x, y, d, diff, dit) => shade(R_BODY, 0.14 + diff * 0.56, dit));

  // Crouched crimson lion torso + near legs
  const spBody = renderPart(38, 78, 118, 152, (x, y) => {
    const torso = smin(smin(ell(x, y, 58, 102, 18.5, 14.5, 0.18), ell(x, y, 78, 100, 21.5, 13.8, -0.06), 8.5), ell(x, y, 96, 94, 17.0, 16.5, -0.2), 7.5);
    const bh = smin(cap(x, y, 48, 106, 41, 124, 11.2, 6.4), cap(x, y, 41, 124, 48, 140, 6.2, 4.8), 2.4);
    const fh = smin(cap(x, y, 88, 102, 92, 124, 9.8, 5.8), cap(x, y, 92, 124, 94, 140, 5.6, 4.6), 2.2);
    return smin(smin(torso, smin(bh, ell(x, y, 53, 144, 9.4, 4.8, 0.05), 1.4), 3.6), smin(fh, ell(x, y, 99, 144, 9.6, 4.8, 0.05), 1.4), 3.4);
  }, (x, y, d, diff, dit) => shade(R_BODY, 0.26 + diff * 0.68, dit));

  // Dark shaggy mane & horned beast-lion head
  const spHead = renderPart(82, 58, 146, 110, (x, y) => {
    const mane = ell(x, y, 102, 84, 18.0, 18.0, -0.1);
    const cr = ell(x, y, 116, 82, 14.0, 12.0, 0.08);
    const sn = cap(x, y, 122, 83, 138, 86, 7.6, 4.8);
    const ear = cap(x, y, 107, 74, 103, 62, 4.2, 1.0);
    return Math.min(smin(smin(mane, cr, 3.0), sn, 2.2), ear);
  }, (x, y, d, diff, dit) => {
    if (x < 109 || (x < 115 && y > 92)) return shade(R_MANE, 0.24 + diff * 0.66 + Math.sin((x + y) * 0.45) * 0.14, dit);
    if (Math.hypot(x - 138, y - 84) < 2.6) return OUT_D;
    if (y > 88 && y < 90 && x > 122 && x < 138) return OUT_D;
    if ((x === 129 || x === 134) && y >= 89 && y <= 92) return EYE_W;
    return shade(R_BODY, 0.28 + diff * 0.68, dit);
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
    const tailAng = Math.sin(a) * 0.14;
    const wingAng = Math.sin(a * 4) * 0.08;
    const sy = Math.round(Math.sin(a) * 1.8);

    blitRot(spWing, 86, 86, wingAng, 0, sy);
    blitRot(spTail, 48, 96, tailAng);
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, sy);
    blit(spHead, 0, sy);
    const ex = 123, ey = 78 + sy;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manticore_hi;
},
function(){
const sphinx_hi = (() => {
  // スフィンクス　12fps・48コマ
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
  const R_LION = mkRamp(["#472a14", "#7a4b1f", "#b57830", "#e3a846", "#ffd980"], 10);
  const R_BLUE = mkRamp(["#112454", "#1b3d85", "#2c68c4", "#589ef0", "#99ccff"], 8);
  const R_GOLD = mkRamp(["#5c3b0e", "#9e6816", "#dfa226", "#ffd654", "#fff49c"], 8);
  const R_SKIN = mkRamp(["#3e221b", "#5e3824", "#8f5d3e", "#c7936e", "#eab994"], 8);
  const OUT_D = hex("#231824"), OUT_M = hex("#4a3022"), OUT_L = hex("#7d562d");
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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Sweeping tufted lion tail curling quietly behind rump
  const tailPts = curvePts([44, 114], [18, 108], [22, 68], 9);
  const tailRs = [4.6, 4.0, 3.6, 3.3, 3.0, 2.8, 3.4, 5.2, 4.2, 1.8];
  const spTail = renderPart(12, 60, 52, 126, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(y < 82 ? R_BLUE : R_LION, 0.24 + diff * 0.66, dit));

  // Recumbent golden lion body + majestic stretched front paws
  const spBody = renderPart(32, 74, 146, 144, (x, y) => {
    const rump = ell(x, y, 52, 110, 20, 17, 0.12);
    const torso = ell(x, y, 76, 114, 26, 14, -0.02);
    const chest = ell(x, y, 100, 96, 16, 20, -0.1);
    const legFar = smin(cap(x, y, 104, 116, 134, 122, 6.8, 5.6), ell(x, y, 136, 122, 7.6, 4.8), 1.4);
    const legNear = smin(cap(x, y, 92, 118, 126, 130, 8.0, 6.4), ell(x, y, 130, 130, 8.8, 5.4), 1.4);
    return smin(smin(smin(rump, torso, 8.0), chest, 8.0), Math.min(legFar, legNear), 3.2);
  }, (x, y, d, diff, dit) => {
    // Ornate blue & gold Egyptian pectoral collar draped over chest
    if (y > 76 && y < 104 && x > 86 && x < 118) {
      const band = Math.floor((y - 76) / 6) % 2;
      return shade(band ? R_GOLD : R_BLUE, 0.30 + diff * 0.66, dit);
    }
    return shade(R_LION, 0.26 + diff * 0.68, dit);
  });

  // Folded layered falcon wing resting over back
  const spWing = renderPart(34, 62, 104, 112, (x, y) => polySDF(x, y, [[96, 86], [70, 68], [40, 74], [38, 86], [48, 94], [42, 102], [68, 104], [94, 98]]),
    (x, y, d, diff, dit) => {
      const rad = Math.hypot(x - 94, y - 84);
      const ang = Math.atan2(y - 84, x - 94);
      const seam = Math.abs(Math.sin(ang * 9.5));
      if (seam < 0.14 || Math.abs(rad - 24) < 1.3 || Math.abs(rad - 40) < 1.3) return OUT_M;
      return shade(rad < 24 ? R_GOLD : R_LION, 0.28 + diff * 0.66 + (rad > 40 ? -0.10 : 0.06), dit);
    });

  // Iconic blue-and-gold striped Egyptian nemes headdress + cobra uraeus + calm regal face
  const spHead = renderPart(68, 22, 126, 86, (x, y) => {
    const nemes = polySDF(x, y, [[80, 80], [72, 48], [84, 30], [108, 32], [118, 52], [108, 78], [96, 70], [88, 82]]);
    const face = ell(x, y, 102, 54, 14.5, 14.2, 0.1);
    const uraeus = cap(x, y, 102, 34, 107, 24, 3.8, 1.4);
    return Math.min(smin(nemes, face, 1.2), uraeus);
  }, (x, y, d, diff, dit) => {
    if (y < 36 && x > 98 && x < 112) return shade(R_GOLD, 0.36 + diff * 0.62, dit);
    const inFace = ell(x, y, 104, 55, 11.4, 11.0, 0.1) < 0 && y > 41 && x > 94;
    if (inFace) {
      if (y > 61 && y < 62.5 && x > 103 && x < 111) return OUT_M;
      return shade(R_SKIN, 0.32 + diff * 0.64, dit);
    }
    // Crisp horizontal gold & royal blue nemes stripes!
    const stripe = Math.floor(y / 6.2) % 2;
    return shade(stripe ? R_GOLD : R_BLUE, 0.30 + diff * 0.66, dit);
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
    const blink = t >= 34 && t <= 38;
    const wy = Math.sin(a) * 0.05;

    blitRot(spTail, 44, 114, 0.14 * Math.sin(a + 0.4));
    blit(spBody, 0, 0);
    blitRot(spWing, 94, 84, wy);
    blit(spHead, 0, 0);
    // Serene Egyptian kohl-lined eye
    const ex = 107, ey = 52;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); }
    else {
      for (let i = -4; i <= 3; i++) { plot(ex + i, ey - 1, OUT_D); }
      plot(ex - 2, ey, EYE_W); plot(ex - 1, ey, EYE_D); plot(ex, ey, EYE_D); plot(ex + 1, ey, EYE_W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sphinx_hi;
},
function(){
const cockatrice_hi = (() => {
  // コカトリス　12fps・48コマ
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
  const R_BODY = mkRamp(["#1c2424", "#364741", "#546e62", "#789685", "#9dbba6", "#c6deca"], 9);
  const R_COMB = mkRamp(["#4f0e1c", "#8c182a", "#d92b3d", "#ff6868"], 7);
  const R_BEAK = mkRamp(["#5c3d10", "#9e6c1c", "#dfab2b", "#ffe066"], 6);
  const R_FEATH = mkRamp(["#4a2c18", "#7e4f28", "#b57b42", "#e0b072"], 7);
  const OUT_D = hex("#1c1f24"), OUT_M = hex("#323d39"), OUT_L = hex("#587062");
  const EYE_Y = hex("#ffdf33"), EYE_W = hex("#fffef0");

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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Long sweeping scaly serpent tail curling behind on left
  const tailPts = curvePts([66, 98], [26, 108], [32, 48], 12);
  const tailRs = [9.5, 8.2, 7.2, 6.2, 5.4, 4.6, 4.0, 3.4, 2.8, 2.2, 1.6, 1.1, 0.7];
  const spTail = renderPart(18, 40, 74, 118, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(R_BODY, 0.22 + diff * 0.68, dit));

  // Clawed golden bird legs
  const spLegs = renderPart(66, 96, 114, 152, (x, y) => {
    const l1 = smin(cap(x, y, 78, 104, 76, 140, 4.2, 3.2), Math.min(cap(x, y, 76, 140, 88, 145, 2.4, 0.8), cap(x, y, 76, 140, 68, 145, 2.2, 0.8)), 1.2);
    const l2 = smin(cap(x, y, 92, 104, 96, 140, 4.2, 3.2), Math.min(cap(x, y, 96, 140, 108, 145, 2.4, 0.8), cap(x, y, 96, 140, 88, 145, 2.2, 0.8)), 1.2);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_BEAK, 0.26 + diff * 0.66, dit));

  // Rooster chest + brownish feathered neck base + scaled body
  const spBody = renderPart(58, 52, 114, 116, (x, y) => {
    const body = ell(x, y, 82, 92, 22.0, 18.0, -0.35);
    const neck = cap(x, y, 92, 82, 100, 56, 12.2, 9.2);
    return smin(body, neck, 6.0);
  }, (x, y, d, diff, dit) => {
    if (y < 84 && x > 76) return shade(R_FEATH, 0.28 + diff * 0.66 + (Math.sin(x * 0.5) > 0.4 ? 0.1 : 0), dit);
    return shade(R_BODY, 0.24 + diff * 0.68, dit);
  });

  // Olive dragon bat wing fluttering on back
  const spWing = renderPart(34, 46, 94, 98, (x, y) => polySDF(x, y, [[86, 86], [62, 50], [38, 60], [44, 74], [38, 86], [56, 84], [64, 94], [80, 90]]),
    (x, y, d, diff, dit) => {
      const s1 = cap(x, y, 86, 86, 62, 50, 2.2, 1.2);
      const s2 = cap(x, y, 62, 50, 39, 60, 1.6, 0.8);
      return shade(R_BODY, (Math.min(s1, s2) < 0.8 ? 0.58 : 0.22) + diff * 0.56, dit);
    });

  // Vivid crimson rooster comb, wattle, olive head & sharp golden beak
  const spHead = renderPart(82, 18, 138, 70, (x, y) => {
    const cr = ell(x, y, 102, 48, 13.8, 11.8, 0.08);
    const beak = polySDF(x, y, [[112, 44], [134, 48], [132, 53], [112, 54]]);
    const comb = polySDF(x, y, [[92, 40], [86, 26], [96, 32], [100, 21], [106, 31], [113, 25], [111, 39]]);
    const wattle = ell(x, y, 114, 59, 4.6, 6.2, 0.2);
    return Math.min(smin(cr, beak, 1.0), comb, wattle);
  }, (x, y, d, diff, dit) => {
    if (y < 39 || (x > 109 && x < 120 && y > 53)) return shade(R_COMB, 0.30 + diff * 0.66, dit);
    if (x > 113) {
      if (Math.abs(y - 49.5) < 0.9 && x < 130) return OUT_D;
      return shade(R_BEAK, 0.32 + diff * 0.66, dit);
    }
    return shade(R_BODY, 0.28 + diff * 0.68, dit);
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
    const peck = Math.round(Math.sin(a * 4) * 2.5);
    const wingAng = Math.sin(a * 2) * 0.16;
    const blink = t >= 34 && t <= 37;

    blitRot(spTail, 66, 98, 0.14 * Math.sin(a + 0.4));
    blit(spLegs, 0, 0);
    blit(spBody, 0, 0);
    blit(spHead, peck, 0);
    const ex = 107 + peck, ey = 45;
    if (blink) { for (let i = -2; i <= 2; i++) plot(ex + i, ey + 1, OUT_D); }
    else { for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y)); }
    blitRot(spWing, 86, 86, wingAng);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cockatrice_hi;
},
function(){
const behemoth_hi = (() => {
  // ベヒーモス　12fps・48コマ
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
  const R_HIDE = mkRamp(["#1a1424", "#2e253b", "#483c5c", "#695882", "#8d7aa8", "#b3a2cc"], 10);
  const R_PLATE = mkRamp(["#140f1c", "#261e33", "#3e3252", "#5e4e78", "#826fa3"], 8);
  const R_TUSK = mkRamp(["#595466", "#8c8696", "#c9c4d1", "#fffdf5"], 7);
  const OUT_D = hex("#140f1f"), OUT_M = hex("#2b223b"), OUT_L = hex("#584a70");
  const EYE_R = hex("#ff4444"), EYE_Y = hex("#ffd84d"), EYE_W = hex("#fffef5");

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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Far pillar legs
  const spFarLegs = renderPart(46, 94, 126, 152, (x, y) => {
    const bh = smin(cap(x, y, 58, 102, 58, 138, 13.0, 10.6), ell(x, y, 61, 143, 12.2, 5.2, 0.04), 1.6);
    const fh = smin(cap(x, y, 98, 102, 100, 138, 13.5, 11.2), ell(x, y, 104, 143, 12.8, 5.2, 0.04), 1.6);
    return Math.min(bh, fh);
  }, (x, y, d, diff, dit) => y > 138.5 ? shade(R_TUSK, 0.16 + diff * 0.48, dit) : shade(R_HIDE, 0.10 + diff * 0.50, dit));

  // Colossal armored quadruped body + dorsal spine ridge + near pillar legs
  const spBody = renderPart(24, 38, 126, 152, (x, y) => {
    const rump = ell(x, y, 52, 88, 22, 20, 0.15);
    const barrel = ell(x, y, 76, 86, 26, 23, -0.05);
    const hump = ell(x, y, 92, 74, 22, 22, -0.2);
    const torso = smin(smin(rump, barrel, 9.0), hump, 8.5);
    const sp1 = cap(x, y, 42, 72, 34, 52, 5.2, 1.0);
    const sp2 = cap(x, y, 60, 65, 56, 42, 5.8, 1.0);
    const sp3 = cap(x, y, 80, 60, 78, 38, 6.2, 1.0);
    const tail = cap(x, y, 36, 94, 24, 112, 4.5, 1.5);
    const bh = smin(cap(x, y, 46, 100, 44, 140, 14.2, 11.6), ell(x, y, 47, 145, 13.5, 5.6, 0.04), 1.6);
    const fh = smin(cap(x, y, 88, 100, 90, 140, 14.8, 12.2), ell(x, y, 94, 145, 14.0, 5.6, 0.04), 1.6);
    return Math.min(smin(smin(torso, Math.min(bh, fh), 4.0), tail, 2.0), sp1, sp2, sp3);
  }, (x, y, d, diff, dit) => {
    if (y < 64 && x < 88 && (cap(x, y, 42, 72, 34, 52, 5.2, 1.0) < 0.6 || cap(x, y, 60, 65, 56, 42, 5.8, 1.0) < 0.6 || cap(x, y, 80, 60, 78, 38, 6.2, 1.0) < 0.6)) {
      return shade(R_TUSK, 0.30 + diff * 0.66, dit);
    }
    if (y > 140) return shade(R_TUSK, (Math.abs((x - 40) % 10) < 1.2 ? 0.06 : 0.28) + diff * 0.62, dit);
    // Subtle diagonal shoulder armor plating contour
    const diag = Math.abs((y - 68) - (x - 74) * 0.65);
    if (y > 68 && y < 98 && x > 56 && x < 96 && diag < 1.3) return OUT_D;
    return shade(y < 82 ? R_PLATE : R_HIDE, 0.24 + diff * 0.66, dit);
  });

  // Lowered heavy armored skull + colossal sweeping ivory tusks!
  const spHead = renderPart(88, 62, 156, 124, (x, y) => {
    const cr = ell(x, y, 114, 88, 21.0, 17.5, 0.22);
    const sn = ell(x, y, 128, 96, 12.5, 9.5, 0.14);
    const tusk1 = cap(x, y, 126, 99, 148, 86, 6.8, 1.2);
    const tusk2 = cap(x, y, 120, 102, 141, 93, 5.4, 1.0);
    return Math.min(smin(cr, sn, 4.0), tusk1, tusk2);
  }, (x, y, d, diff, dit) => {
    if ((cap(x, y, 126, 99, 148, 86, 6.8, 1.2) < 0.5 || cap(x, y, 120, 102, 141, 93, 5.4, 1.0) < 0.5) && x > 125) return shade(R_TUSK, 0.36 + diff * 0.64, dit);
    if (y < 86 && x > 98 && x < 130) return shade(R_PLATE, 0.30 + diff * 0.66, dit);
    if (Math.hypot(x - 135, y - 92) < 2.2) return OUT_D;
    return shade(R_HIDE, 0.26 + diff * 0.66, dit);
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
    const breath = Math.round(Math.sin(a) * 2.5);
    const hy = Math.round(Math.sin(a + 0.5) * 3.0);

    blit(spFarLegs, 0, 0);
    blit(spBody, 0, breath);
    blit(spHead, 0, hy);
    const ex = 122, ey = 84 + hy;
    for (let j = -1; j <= 1; j++) for (let i = -3; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? EYE_Y : EYE_R));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return behemoth_hi;
},
function(){
const leviathan_hi = (() => {
  // リヴァイアサン　12fps・48コマ
  const S = 168, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fillCol = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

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
  const R_BODY = mkRamp(["#0e2452", "#13346e", "#1e5cb0", "#3896e0", "#7ad0ff", "#c4ecff"], 10);
  const R_FIN = mkRamp(["#1a4e5e", "#276b78", "#42b8c7", "#85ebff", "#d4fcff"], 8);
  const R_BELLY = mkRamp(["#425478", "#5e759e", "#94b1d9", "#c9def5", "#ebf5ff"], 8);
  const OUT_D = hex("#10172e"), OUT_M = hex("#163266");
  const EYE_Y = hex("#ffdd38"), EYE_W = hex("#fffef0");

  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };
  function stamp(cx, cy, r, colD, colM, colL) {
    const ix = Math.round(cx), iy = Math.round(cy), ri = Math.ceil(r);
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const d = Math.hypot(i, j);
      if (d > r) continue;
      const tx = ix + i, ty = iy + j;
      if (tx < 1 || tx >= S - 1 || ty < 1 || ty >= S - 1) continue;
      const idx = ty * S + tx;
      occ[idx] = 1;
      const light = (-i * 0.48 - j * 0.72) / (r + 0.1);
      fillCol[idx] = light > 0.30 ? colL : (light < -0.22 ? colD : colM);
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) data[i] = fillCol[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0); occ.fill(0); fillCol.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;

    const segs = 46;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = 22 + u * 96;
      const y = 84 + Math.sin(u * Math.PI * 2.1 - a) * (24 + (1 - u) * 7) - u * 16;
      const r = 3.0 + Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.85) * 11.2;
      pts.push([x, y, r]);
    }
    // Back tail fin & dorsal aqua sail fins (drawn behind serpent union)
    const [tx0, ty0] = pts[0];
    for (let k = -10; k <= 10; k++) {
      const len = 14 - Math.abs(k) * 0.45;
      for (let s = 0; s < len; s++) {
        plot(Math.round(tx0 - s * 0.85), Math.round(ty0 + k * (0.4 + s * 0.08)), s > len - 2 ? OUT_D : (k < 0 ? R_FIN[6] : R_FIN[3]));
      }
    }
    for (let i = 5; i < segs - 3; i += 2) {
      const [px, py, r] = pts[i];
      const fh = r * 1.15 + Math.sin(a * 2 + i * 0.4) * 2.0;
      for (let s = 0; s <= fh; s++) {
        const w = Math.max(1, (1 - s / fh) * 4.2);
        for (let dx = -w; dx <= w; dx++) {
          plot(Math.round(px - s * 0.35 + dx), Math.round(py - r - s * 0.85), Math.abs(dx) > w - 1 || s > fh - 1 ? OUT_M : (s > fh * 0.5 ? R_FIN[6] : R_FIN[4]));
        }
      }
    }
    // Seamless union-filled sea-dragon body + pale belly curve!
    for (let i = 0; i <= segs; i++) {
      const [px, py, r] = pts[i];
      stamp(px, py, r, R_BODY[2], R_BODY[5], R_BODY[8]);
    }
    for (let i = 4; i <= segs - 1; i++) {
      const [px, py, r] = pts[i];
      for (let dx = -2; dx <= 2; dx++) for (let dy = 0; dy <= Math.max(1, r * 0.42); dy++) {
        const tx = Math.round(px + dx), ty = Math.round(py + r * 0.35 + dy);
        if (tx >= 1 && tx < S - 1 && ty >= 1 && ty < S - 1) fillCol[ty * S + tx] = i % 4 === 0 ? R_BELLY[3] : R_BELLY[5];
      }
    }
    // Majestic horned azure sea-dragon head!
    const [hx, hy] = pts[segs];
    for (let s = 0; s < 22; s++) {
      const u = s / 21;
      stamp(hx - 4 - u * 24, hy - 8 - Math.sin(u * Math.PI * 0.7) * 18, 4.0 * (1 - u * 0.72), R_BELLY[3], R_BELLY[5], R_BELLY[7]);
    }
    stamp(hx, hy, 12.2, R_BODY[2], R_BODY[5], R_BODY[8]);
    stamp(hx + 12, hy + 1, 8.8, R_BODY[2], R_BODY[5], R_BODY[8]);
    stamp(hx + 20, hy + 2, 6.2, R_BODY[2], R_BODY[5], R_BODY[8]);
    stamp(hx + 10, hy + 7, 5.8, R_BELLY[2], R_BELLY[4], R_BELLY[6]);
    for (let s = 0; s < 28; s++) {
      const u = s / 27;
      stamp(hx + 16 + Math.sin(u * 3.5 + a * 2) * 8 - u * 16, hy + 5 + u * 26, 1.8 * (1 - u * 0.45), R_FIN[4], R_FIN[6], R_FIN[7]);
    }
    flush();
    // Mouth crease & glowing yellow eye drawn crisply on top
    for (let i = 4; i < 25; i++) plot(Math.round(hx + i), Math.round(hy + 5), OUT_D);
    const ex = Math.round(hx + 7), ey = Math.round(hy - 3);
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) {
      if (Math.hypot(i / 3.0, j / 2.2) <= 1) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leviathan_hi;
},
function(){
const fenrir_hi = (() => {
  // フェンリル　12fps・48コマ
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
  const R_FUR = mkRamp(["#252b3d", "#48526b", "#6e7c9c", "#98a8c7", "#c4d1eb", "#e6eef9"], 10);
  const R_MANE = mkRamp(["#1d2233", "#384057", "#596380", "#828da8", "#aeb8d1"], 8);
  const R_IRON = mkRamp(["#212636", "#404659", "#69718a", "#99a2bd", "#cfd6e8"], 7);
  const OUT_D = hex("#1a1a29"), OUT_M = hex("#323a52"), OUT_L = hex("#5c688a");
  const EYE_B = hex("#1ea8ff"), EYE_C = hex("#8ae8ff"), EYE_W = hex("#ffffff");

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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Sweeping bushy frost wolf tail
  const tailPts = curvePts([46, 94], [18, 90], [22, 50], 10);
  const tailRs = [6.6, 7.6, 8.6, 8.8, 8.2, 7.2, 6.0, 4.6, 3.2, 2.0, 1.0];
  const spTail = renderPart(10, 42, 58, 108, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(y < 76 ? R_FUR : R_MANE, 0.24 + diff * 0.70, dit));

  const spFarLegs = renderPart(46, 94, 128, 152, (x, y) => {
    const bh = smin(cap(x, y, 56, 102, 50, 124, 10.6, 6.4), cap(x, y, 50, 124, 58, 141, 6.2, 4.6), 2.4);
    const fh = smin(cap(x, y, 98, 100, 106, 124, 9.6, 5.8), cap(x, y, 106, 124, 109, 140, 5.6, 4.4), 2.4);
    return Math.min(smin(bh, ell(x, y, 63, 145, 9.0, 4.6, 0.05), 1.4), smin(fh, ell(x, y, 114, 144, 9.2, 4.8, 0.05), 1.4));
  }, (x, y, d, diff, dit) => shade(R_MANE, 0.14 + diff * 0.56, dit));

  // Bristling giant silver wolf body + jagged dorsal fur tufts + near legs
  const spBody = renderPart(34, 58, 120, 152, (x, y) => {
    const torso = smin(smin(ell(x, y, 56, 96, 19.5, 16.0, 0.15), ell(x, y, 78, 95, 22.5, 16.0, -0.06), 9.0), ell(x, y, 96, 86, 19.5, 20.5, -0.2), 8.5);
    const t1 = cap(x, y, 56, 82, 46, 70, 5.2, 1.0);
    const t2 = cap(x, y, 72, 79, 64, 64, 5.8, 1.0);
    const t3 = cap(x, y, 88, 72, 82, 58, 6.0, 1.0);
    const bh = smin(cap(x, y, 48, 102, 40, 124, 12.2, 6.8), cap(x, y, 40, 124, 46, 142, 6.6, 5.0), 2.6);
    const fh = smin(cap(x, y, 90, 98, 90, 124, 10.6, 6.4), cap(x, y, 90, 124, 92, 142, 6.2, 4.8), 2.4);
    return Math.min(smin(smin(torso, smin(bh, ell(x, y, 51, 146, 9.8, 4.8, 0.05), 1.4), 4.0), smin(fh, ell(x, y, 97, 146, 10.0, 5.0, 0.05), 1.4), 3.6), t1, t2, t3);
  }, (x, y, d, diff, dit) => {
    if (y > 90 && x > 62 && x < 104 && y < 110) return shade(R_FUR, 0.36 + diff * 0.62, dit);
    if (y < 84 && x > 42 && x < 92) return shade(R_MANE, 0.24 + diff * 0.66, dit);
    return shade(R_FUR, 0.26 + diff * 0.68, dit);
  });

  // Heavy broken iron shackle collar
  const spCollar = renderPart(84, 70, 120, 94, (x, y) => cap(x, y, 90, 86, 114, 76, 5.4, 5.4),
    (x, y, d, diff, dit) => shade(R_IRON, 0.28 + diff * 0.70, dit));

  // Fierce silver wolf head + tall pointed ears + snout & bared fang
  const spHead = renderPart(78, 20, 146, 78, (x, y) => {
    const cr = ell(x, y, 106, 54, 16.5, 14.2, 0.14);
    const ruff = ell(x, y, 96, 62, 13.5, 11.2, -0.35);
    const sn = cap(x, y, 112, 53, 136, 57, 8.8, 5.4);
    const jw = cap(x, y, 110, 62, 130, 64, 5.6, 3.6);
    const ear1 = cap(x, y, 97, 45, 92, 25, 5.2, 1.0);
    const ear2 = cap(x, y, 108, 43, 110, 24, 4.8, 1.0);
    return Math.min(smin(smin(smin(cr, ruff, 4.0), sn, 2.8), jw, 1.6), ear1, ear2);
  }, (x, y, d, diff, dit) => {
    if (Math.hypot(x - 137, y - 55) < 3.0) return OUT_D;
    if (y > 59.5 && y < 61.5 && x > 114 && x < 136) return OUT_D;
    if ((x === 125 || x === 131) && y >= 61 && y <= 65) return EYE_W;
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

  function drawChainLink(cx, cy) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let j = -5; j <= 5; j++) for (let i = -4; i <= 4; i++) {
      const d = Math.hypot(i / 3.4, j / 4.4);
      if (d > 0.5 && d <= 1.25) plot(ix + i, iy + j, d > 1.05 || d < 0.65 ? OUT_D : (i < 0 ? R_IRON[5] : R_IRON[3]));
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const breath = Math.round(-Math.sin(a) * 2.2);
    const chSw = Math.sin(a * 2 + 0.4) * 5.0;

    blitRot(spTail, 46, 94, 0.16 * Math.sin(a + 0.6));
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, breath);
    blit(spCollar, 0, breath);
    // Dangling broken iron chain links swaying beneath throat
    drawChainLink(108 + chSw * 0.25, 92 + breath);
    drawChainLink(108 + chSw * 0.6, 100 + breath);
    drawChainLink(108 + chSw, 108 + breath);
    blit(spHead, 0, breath);
    const ex = 114, ey = 48 + breath;
    for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? EYE_C : EYE_B));
    for (let i = -3; i <= 3; i++) plot(ex + i, ey - 2 + (i > 0 ? 1 : 0), OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fenrir_hi;
},
function(){
const fireslime_hi = (() => {
  // 炎スライム　12fps・36コマ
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
  const mkRamp = (s, n = 12) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_FIRE = mkRamp(["#420d1a", "#7a1820", "#b82824", "#e64a27", "#fa7b2e", "#ffb33b", "#ffe259", "#fff7a8", "#ffffff"], 12);
  const OUT_D = hex("#38111c"), OUT_M = hex("#6e1822");
  const EYE_Y = hex("#ffdd4d"), EYE_W = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const hop = Math.max(0, Math.sin(a * 2));
    const sx = 1.0 + Math.cos(a * 2) * 0.08 - hop * 0.08;
    const sy = 1.0 - Math.cos(a * 2) * 0.08 + hop * 0.12;
    const cx = 80, baseY = Math.round(130 - hop * 18);
    const rx = 52 * sx, ry = 42 * sy;
    const cy = baseY - ry;
    const tipH = 38 + Math.sin(a * 3) * 6;
    const tipSw = Math.sin(a * 3) * 7;

    const occ = new Uint8Array(S * S);
    const col = new Uint32Array(S * S);

    for (let y = 12; y <= Math.min(S - 4, baseY + 6); y++) {
      for (let x = 14; x < S - 14; x++) {
        const dx = x - cx, dy = y - cy;
        // Plump slime drop base with slightly flattened ground bottom
        let bodyR = Math.hypot(dx / rx, (dy > 0 ? dy * 1.15 : dy) / ry);
        // Licking flame crown merging smoothly from dome top!
        const fh = Math.max(0, (cy - y) / (ry + tipH));
        const flameW = rx * 0.62 * Math.pow(Math.max(0, 1 - fh), 1.4);
        const fWave = Math.sin(y * 0.13 - a * 3) * 5.0 * fh + tipSw * fh * fh;
        const inFlame = y < cy && y > (cy - ry - tipH) && Math.abs(dx - fWave) < flameW;
        if (bodyR > 1.0 && !inFlame) continue;

        const idx = y * S + x;
        occ[idx] = 1;
        // 100% opaque jewel-like subsurface glow (bright golden-yellow blazing core + hot crimson rim!)
        const coreDist = Math.hypot((dx - 4) / (rx * 0.72), (dy - 10) / (ry * 0.68));
        const tipGlow = inFlame ? clamp((cy - y) / (ry + tipH), 0, 1) * 0.55 : 0;
        const edgeRim = clamp(1 - bodyR, 0, 1);
        let v = 0.20 + (1 - clamp(coreDist, 0, 1)) * 0.68 + (y > cy + 8 ? 0.16 * edgeRim : 0) + tipGlow;
        // Inner ember wobble flecks
        if (y > cy - 8 && y < baseY - 12 && Math.hypot(dx + 18, dy - 6) < 4.5) v = 0.88;
        if (Math.hypot((dx + 22) / 14, (dy + 14) / 7.5) < 1.0 && dx < 0) v = 0.98; // curved wet specular arc!
        if (Math.hypot(dx + 30, dy - 2) < 4.2) v = 0.98;
        const dit = BAYER[y & 3][x & 3] / 16;
        col[idx] = R_FIRE[clamp((v * 11 + (dit - 0.5) * 0.42) | 0, 0, 11)];
      }
    }
    // Crisp selective outline + copy to frame buffer
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > cy ? OUT_D : OUT_M;
      }
    }
    // Glowing cute round yellow eyes facing right
    const ey = Math.round(cy + 6 * sy);
    for (const [ex, w] of [[cx + 12, 7.2], [cx + 30, 5.8]]) {
      for (let j = -10; j <= 10; j++) for (let i = -8; i <= 8; i++) {
        const d = Math.hypot(i / w, j / 9.2);
        if (d > 1.15) continue;
        const tx = Math.round(ex + i), ty = ey + j;
        if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
        data[ty * S + tx] = d > 0.92 ? OUT_D : (Math.hypot(i + 2, j + 3) < 2.8 ? EYE_W : EYE_Y);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fireslime_hi;
},
function(){
const iceslime_hi = (() => {
  // 氷スライム　12fps・48コマ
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
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 12) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_ICE = mkRamp(["#16305c", "#1b589e", "#2d8fd4", "#5bc0f0", "#99e0ff", "#d4f5ff", "#ffffff"], 12);
  const OUT_D = hex("#162440"), OUT_M = hex("#1e4478");
  const EYE_D = hex("#0e235c"), EYE_M = hex("#214596"), EYE_W = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.sin(a * 2);
    const sx = 1.0 - bob * 0.08, sy = 1.0 + bob * 0.08;
    const cx = 80, baseY = 132;
    const rx = 56 * sx, ry = 44 * sy;
    const cy = baseY - ry;
    const c1 = Math.sin(a * 2) * 3.5, c2 = Math.cos(a * 2) * 3.0;

    const occ = new Uint8Array(S * S);
    const col = new Uint32Array(S * S);

    for (let y = 20; y <= baseY + 4; y++) {
      for (let x = 12; x < S - 12; x++) {
        const dx = x - cx, dy = y - cy;
        // Iconic teardrop slime crown bump!
        const dropPeak = y < cy ? Math.pow(Math.max(0, 1 - Math.abs(dx) / (rx * 0.36)), 1.6) * 16 * sy : 0;
        const bodyR = Math.hypot(dx / rx, ((dy > 0 ? dy * 1.18 : dy) + dropPeak * 0.25) / ry);
        const inPeak = y < cy - ry * 0.5 && y > cy - ry - 15 * sy && Math.abs(dx) < (y - (cy - ry - 15 * sy)) * 0.72;
        if (bodyR > 1.0 && !inPeak) continue;

        const idx = y * S + x;
        occ[idx] = 1;
        // 100% opaque glassy Bayer refraction with internal floating ice diamond shards!
        const caustic = (y > cy + 8 ? 0.28 * (1 - clamp(Math.abs(dx) / rx, 0, 1)) : 0);
        const topShade = clamp((-dy / ry) * 0.3 + 0.55, 0, 1);
        let v = 0.22 + topShade * 0.52 + caustic;
        // Floating white faceted ice crystals suspended inside!
        const sh1 = Math.abs(dx + 16) * 0.8 + Math.abs(dy + 4 - c1) * 0.6;
        const sh2 = Math.abs(dx - 8) * 0.9 + Math.abs(dy + 16 - c2) * 0.7;
        const sh3 = Math.abs(dx + 2) * 0.9 + Math.abs(dy - 14 + c1) * 0.7;
        if (sh1 < 8.5 || sh2 < 6.5 || sh3 < 6.0) v = (sh1 < 5.0 || sh2 < 3.8 || sh3 < 3.5) ? 0.98 : 0.82;
        // Wet upper-left specular crescent
        if (Math.hypot((dx + 24) / 14, (dy + 18) / 7.5) < 1.0 && dx < 0) v = 1.0;
        if (Math.hypot(dx + 34, dy - 4) < 4.0) v = 1.0;
        const dit = BAYER[y & 3][x & 3] / 16;
        col[idx] = R_ICE[clamp((v * 11 + (dit - 0.5) * 0.42) | 0, 0, 11)];
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > cy ? OUT_D : OUT_M;
      }
    }
    // Cross sparkle passing over floating crystal
    if (t % 16 < 6) {
      const sx0 = cx - 16, sy0 = Math.round(cy - 18);
      for (let k = -6; k <= 6; k++) {
        if (sx0 + k >= 0 && sx0 + k < S) data[sy0 * S + sx0 + k] = EYE_W;
        if (sy0 + k >= 0 && sy0 + k < S) data[(sy0 + k) * S + sx0] = EYE_W;
      }
    }
    // Cute glossy deep-blue round eyes
    const ey = Math.round(cy + 6 * sy);
    for (const [ex, w] of [[cx + 12, 7.2], [cx + 32, 6.0]]) {
      for (let j = -10; j <= 10; j++) for (let i = -8; i <= 8; i++) {
        const d = Math.hypot(i / w, j / 9.2);
        if (d > 1.0) continue;
        const tx = Math.round(ex + i), ty = ey + j;
        if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
        data[ty * S + tx] = Math.hypot(i + 2, j + 3) < 2.8 ? EYE_W : (d > 0.72 ? EYE_M : EYE_D);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceslime_hi;
},
function(){
const poisonslime_hi = (() => {
  // 毒スライム　12fps・48コマ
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
  const R_PURP = mkRamp(["#211030", "#3e1c5c", "#6c2e9c", "#9d4ee0", "#cf8cff"], 10);
  const R_ACID = mkRamp(["#1a4a24", "#2e7d32", "#4db83b", "#89e848", "#d8ff78", "#ffffff"], 9);
  const OUT_D = hex("#1f1229"), OUT_M = hex("#3b1a52");
  const EYE_Y = hex("#ffdf33"), EYE_W = hex("#fffef5");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function drawBubble(bx, by, prog, maxR) {
    const ix = Math.round(bx), iy = Math.round(by);
    if (prog < 0.80) {
      const r = maxR * (0.35 + (prog / 0.80) * 0.65);
      const ri = Math.ceil(r) + 1;
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        const d = Math.hypot(i, j);
        const tx = ix + i, ty = Math.round(iy - r * 0.6 + j);
        if (tx < 1 || tx >= S - 1 || ty < 1 || ty >= S - 1) continue;
        if (d > r + 0.9) continue;
        if (d > r - 0.15) data[ty * S + tx] = OUT_D;
        else data[ty * S + tx] = Math.hypot(i + r * 0.35, j + r * 0.35) < r * 0.32 ? EYE_W : (i + j < 0 ? R_ACID[7] : R_ACID[4]);
      }
    } else {
      const pr = maxR + (prog - 0.80) * 26;
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const tx = Math.round(ix + Math.cos(ang) * pr);
        const ty = Math.round(iy - maxR * 0.5 + Math.sin(ang) * pr * 0.8);
        if (tx >= 1 && tx < S - 1 && ty >= 1 && ty < S - 1) {
          data[ty * S + tx] = R_ACID[6];
          data[ty * S + tx + 1] = R_ACID[7];
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sw = Math.sin(a * 2);
    const cx = 80 + Math.round(sw * 4), baseY = 132;
    const rx = 56, ry = 40;
    const cy = baseY - ry;

    const occ = new Uint8Array(S * S);
    const col = new Uint32Array(S * S);

    for (let y = 30; y <= baseY + 4; y++) {
      for (let x = 12; x < S - 12; x++) {
        const wobble = Math.sin(y * 0.08 + a * 2) * 3.0;
        const dx = x - cx - wobble, dy = y - cy;
        const r = Math.hypot(dx / rx, (dy > 0 ? dy * 1.18 : dy) / ry);
        if (r > 1.0) continue;
        const idx = y * S + x;
        occ[idx] = 1;
        const dit = BAYER[y & 3][x & 3] / 16;
        // Swirled toxic-green veins rippling across glossy purple slime!
        const swirl = Math.sin((dx * 0.08 + dy * 0.05) * 1.6 + Math.sin(dy * 0.12 + a) * 1.4);
        const light = clamp((-dx * 0.35 - dy * 0.55) / rx + 0.55, 0, 1);
        if (swirl > 0.32 || Math.hypot(dx + 14, dy - 14) < 13) {
          col[idx] = R_ACID[clamp(((0.28 + light * 0.65) * 8 + (dit - 0.5) * 0.45) | 0, 0, 8)];
        } else {
          col[idx] = R_PURP[clamp(((0.22 + light * 0.72) * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
        }
        if (Math.hypot((dx + 22) / 14, (dy + 16) / 7) < 1.0 && dx < 0) col[idx] = R_ACID[8];
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > cy ? OUT_D : OUT_M;
      }
    }
    // Bubbling acid domes rising & popping atop back!
    drawBubble(cx - 22, cy - 30, (t / N), 11);
    drawBubble(cx + 8, cy - 34, ((t + 18) % N) / N, 9);
    drawBubble(cx - 38, cy - 16, ((t + 32) % N) / N, 7.5);
    // Yellow round eyes
    const ey = cy + 6;
    for (const [ex, w] of [[cx + 12, 7.0], [cx + 32, 5.8]]) {
      for (let j = -9; j <= 9; j++) for (let i = -8; i <= 8; i++) {
        const d = Math.hypot(i / w, j / 8.8);
        if (d > 1.15) continue;
        const tx = Math.round(ex + i), ty = ey + j;
        if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
        data[ty * S + tx] = d > 0.92 ? OUT_D : (Math.hypot(i + 2, j + 2.5) < 2.6 ? EYE_W : EYE_Y);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poisonslime_hi;
},
function(){
const silverslime_hi = (() => {
  // 銀スライム　12fps・48コマ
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
  const mix = (a, b, t) => {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  };
  const mkRamp = (s, n = 12) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SILV = mkRamp(["#23273a", "#4f556e", "#7e86a3", "#aab3cf", "#d4def5", "#eef4ff", "#ffffff"], 12);
  const OUT_D = hex("#1d1f2e"), OUT_M = hex("#454c66");
  const EYE_D = hex("#141524"), EYE_W = hex("#ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const hop = Math.max(0, Math.sin(a * 2));
    const sx = 1.0 + Math.cos(a * 2) * 0.08 - hop * 0.06;
    const sy = 1.0 - Math.cos(a * 2) * 0.08 + hop * 0.10;
    const cx = 80, baseY = Math.round(132 - hop * 16);
    const rx = 56 * sx, ry = 44 * sy;
    const cy = baseY - ry;
    const gleamX = cx - 44 + ((t / N) * 108);

    const occ = new Uint8Array(S * S);
    const col = new Uint32Array(S * S);

    for (let y = 16; y <= Math.min(S - 4, baseY + 4); y++) {
      for (let x = 12; x < S - 12; x++) {
        const dx = x - cx, dy = y - cy;
        const dropPeak = y < cy ? Math.pow(Math.max(0, 1 - Math.abs(dx) / (rx * 0.36)), 1.6) * 15 * sy : 0;
        const bodyR = Math.hypot(dx / rx, ((dy > 0 ? dy * 1.18 : dy) + dropPeak * 0.25) / ry);
        const inPeak = y < cy - ry * 0.5 && y > cy - ry - 14 * sy && Math.abs(dx) < (y - (cy - ry - 14 * sy)) * 0.72;
        if (bodyR > 1.0 && !inPeak) continue;

        const idx = y * S + x;
        occ[idx] = 1;
        // Liquid-mercury metallic horizon reflection!
        const ny = dy / ry, nx = dx / rx;
        let v = 0.52 - ny * 0.45 - Math.abs(ny - 0.18) * 0.22 - nx * 0.12;
        if (ny > 0.15 && ny < 0.35) v -= 0.24; // sharp chrome horizon band
        if (ny >= 0.35 && ny < 0.72) v += 0.20; // sky ground bounce reflection
        // Sweeping crisp white gleam band gliding across dome!
        const gleamDist = Math.abs((x - gleamX) - (y - cy) * 0.5);
        if (gleamDist < 6.5) v = gleamDist < 3.0 ? 1.0 : Math.max(v, 0.88);
        if (Math.hypot((dx + 22) / 13, (dy + 17) / 7) < 1.0 && dx < 0) v = 1.0;
        const dit = BAYER[y & 3][x & 3] / 16;
        col[idx] = R_SILV[clamp((v * 11 + (dit - 0.5) * 0.38) | 0, 0, 11)];
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > cy ? OUT_D : OUT_M;
      }
    }
    // Small sharp glossy black eyes facing right
    const ey = Math.round(cy + 8 * sy);
    for (const [ex, w] of [[cx + 12, 5.2], [cx + 30, 4.4]]) {
      for (let j = -8; j <= 8; j++) for (let i = -6; i <= 6; i++) {
        if (Math.hypot(i / w, j / 7.2) <= 1.0) {
          const tx = Math.round(ex + i), ty = ey + j;
          if (tx >= 0 && tx < S && ty >= 0 && ty < S) data[ty * S + tx] = Math.hypot(i + 1.5, j + 2.5) < 2.1 ? EYE_W : EYE_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silverslime_hi;
}
]);
