window.pixelBatch("2401-hi",[
function(){
const minotaur_hi = (() => {
  // ミノタウロス　12fps・48コマ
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
  const R_HIDE = mkRamp(["#2f161e", "#4e231c", "#6c3123", "#8c4429", "#ac5d36", "#c97644", "#de965c", "#f2bc86"], 10);
  const R_FUR = mkRamp(["#200f18", "#351b1b", "#502921", "#6e3b2a", "#8d5236", "#ad6e48"], 8);
  const R_HORN = mkRamp(["#3e3852", "#696482", "#9592ad", "#c1bfd4", "#e3e2ef", "#fffdf5"], 9);
  const R_GOLD = mkRamp(["#4f2511", "#8c4c18", "#c47d20", "#e8a82e", "#ffd454", "#fff4b0"], 8);
  const R_MUZ = mkRamp(["#381724", "#662d38", "#964652", "#c46872", "#e3969a"], 7);
  const R_CLOTH = mkRamp(["#241215", "#3d221c", "#5b352a", "#7c4b39", "#9e664b", "#bd8460"], 8);
  const R_HOOF = mkRamp(["#1a0f18", "#2d1d24", "#473035", "#694c4c"], 6);
  const OUT_D = hex("#1e0f1e"), OUT_M = hex("#381d24"), OUT_L = hex("#5c312a");
  const EYE_G = hex("#ffdf33"), EYE_W = hex("#fffef0"), EYE_R = hex("#ff9626");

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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
    for (let i = 0; i < pts.length - 1; i++) {
      d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    }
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

  function renderPart(x0, y0, x1, y1, sdf, shadeFn, outDark = OUT_D, outMid = OUT_M, outLit = OUT_L) {
    x0 = Math.max(2, x0 | 0); y0 = Math.max(2, y0 | 0);
    x1 = Math.min(S - 3, x1 | 0); y1 = Math.min(S - 3, y1 | 0);
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    const occ = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = sdf(x, y);
      if (d > 0) continue;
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
      const idx = j * w + i;
      if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? outDark : (top && (y0 + j) < 88 ? outLit : outMid);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const farHornPts = curvePts([92, 34], [112, 12], [126, 20], 9);
  const farHornRs = [6.4, 5.8, 5.1, 4.4, 3.7, 3.0, 2.3, 1.6, 1.1, 0.7];
  const spFarHorn = renderPart(84, 8, 132, 42, (x, y) => tubeSDF(x, y, farHornPts, farHornRs),
    (x, y, d, diff, dit) => shade(R_HORN, 0.16 + diff * 0.68 + Math.sin(x * 0.45 - y * 0.3) * 0.06, dit));

  const nearHornPts = curvePts([72, 35], [50, 12], [33, 21], 9);
  const nearHornRs = [7.2, 6.6, 5.8, 5.0, 4.2, 3.4, 2.7, 2.0, 1.3, 0.7];
  const spNearHorn = renderPart(26, 8, 82, 46, (x, y) => tubeSDF(x, y, nearHornPts, nearHornRs),
    (x, y, d, diff, dit) => {
      const distBase = Math.hypot(x - 72, y - 35);
      const tCol = clamp((distBase - 4) / 14, 0, 1);
      const ring = Math.sin(distBase * 1.15) * 0.08 * (1 - tCol * 0.5);
      return tCol < 0.22 ? shade(R_FUR, 0.24 + diff * 0.62, dit) : shade(R_HORN, 0.24 + diff * 0.72 + ring, dit);
    });

  const spFarArm = renderPart(86, 48, 132, 118, (x, y) => {
    const sh = ell(x, y, 100, 62, 11.5, 11.5, 0.3);
    const up = cap(x, y, 101, 63, 112, 82, 9.2, 7.6);
    const fo = cap(x, y, 112, 82, 116, 101, 8.2, 6.8);
    const fist = ell(x, y, 116, 106, 8.2, 7.4, -0.2);
    return smin(smin(sh, up, 3.5), smin(fo, fist, 2.2), 2.8);
  }, (x, y, d, diff, dit) => (y > 93 && y < 100 && x > 106 && x < 126) ? shade(R_CLOTH, 0.16 + diff * 0.52, dit) : shade(R_HIDE, 0.10 + diff * 0.54, dit));

  const tailPts = curvePts([53, 98], [32, 106], [28, 127], 8);
  const tailRs = [3.6, 3.1, 2.8, 2.5, 2.2, 2.0, 2.4, 3.8, 2.0];
  const spTail = renderPart(20, 92, 62, 136, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(y > 117 ? R_FUR : R_HIDE, 0.18 + diff * 0.64, dit));

  const spFarLeg = renderPart(76, 98, 118, 152, (x, y) => {
    const th = cap(x, y, 88, 105, 96, 123, 12.2, 8.4);
    const ca = cap(x, y, 96, 123, 98, 138, 8.2, 6.2);
    const ho = ell(x, y, 101, 144, 9.2, 5.2, 0.08);
    return smin(smin(th, ca, 3.5), ho, 1.5);
  }, (x, y, d, diff, dit) => y > 138.5 ? shade(R_HOOF, 0.16 + diff * 0.52, dit) : shade(R_HIDE, 0.12 + diff * 0.56, dit));

  const spNearLeg = renderPart(42, 96, 86, 152, (x, y) => {
    const th = cap(x, y, 66, 104, 58, 124, 13.5, 9.0);
    const ca = cap(x, y, 58, 124, 58, 139, 9.0, 6.8);
    const ho = ell(x, y, 61, 145, 9.8, 5.5, 0.06);
    return smin(smin(th, ca, 3.8), ho, 1.4);
  }, (x, y, d, diff, dit) => {
    if (y > 139.5) return shade(R_HOOF, (Math.abs(x - 65) < 0.8 && y > 142 ? 0.02 : 0.24) + diff * 0.62, dit);
    return shade(R_HIDE, 0.24 + diff * 0.66 + (Math.abs(y - 122) < 3 && x > 50 && x < 64 ? 0.10 : 0), dit);
  });

  const spTorso = renderPart(42, 38, 114, 126, (x, y) => {
    const hump = ell(x, y, 71, 56, 22, 16, -0.35);
    const chest = ell(x, y, 81, 68, 23, 18.5, 0.15);
    const waist = ell(x, y, 76, 90, 17, 13, 0.08);
    const hips = ell(x, y, 76, 104, 21, 12, 0.05);
    const loin = ell(x, y, 80, 111, 15, 11, 0.1);
    return smin(smin(smin(hump, chest, 8.5), smin(waist, hips, 6.0), 6.5), loin, 2.2);
  }, (x, y, d, diff, dit, nx, ny) => {
    if (y >= 92.5 && y <= 100.5 && x > 56 && x < 98) {
      if (x >= 77 && x <= 90 && y >= 91.5 && y <= 101.5) {
        const rim = (x < 79.5 || x > 87.5 || y < 93.5 || y > 99.5) ? 0.26 : -0.28;
        return shade(R_GOLD, 0.42 + diff * 0.56 + rim, dit);
      }
      return shade(R_CLOTH, 0.24 + diff * 0.56 + (((x | 0) % 5 === 0 && (Math.abs(y - 94) < 0.7 || Math.abs(y - 99) < 0.7)) ? 0.14 : 0), dit);
    }
    if (y > 100.5) return shade(R_CLOTH, 0.22 + diff * 0.60 + Math.sin((x - 76) * 0.45) * 0.16, dit);
    if (y < 60 && x < 84 && x > 48 && (y - (44 + (84 - x) * 0.35)) < 8) return shade(R_FUR, 0.24 + diff * 0.62 + (snoise(x * 0.6, y * 0.3) - 0.5) * 0.2, dit);
    if (y > 72 && y < 74.2 && ((x > 64 && x < 79) || (x > 84 && x < 97))) return OUT_M;
    if (Math.abs(x - 81.5) < 1.1 && y > 64 && y < 91) return OUT_M;
    let sc = 0;
    if (y > 75 && y < 91 && Math.abs(x - 82) < 12) sc += Math.cos((y - 77) * 0.98) * 0.14;
    if (y > 60 && y < 72 && x > 64 && x < 96) sc += 0.10;
    return shade(R_HIDE, 0.26 + diff * 0.64 + sc + ((d > -2.5 && ny < -0.2) ? 0.10 : 0), dit);
  });

  const spNearArm = renderPart(30, 48, 86, 118, (x, y) => {
    const sh = ell(x, y, 58, 63, 13.5, 12.8, -0.35);
    const up = cap(x, y, 53, 66, 46, 86, 10.5, 8.8);
    const fo = cap(x, y, 46, 86, 51, 103, 9.6, 8.2);
    const fist = ell(x, y, 55, 107, 9.8, 8.2, 0.22);
    return smin(smin(sh, up, 3.8), smin(fo, fist, 2.2), 3.0);
  }, (x, y, d, diff, dit, nx, ny) => {
    if (y > 95 && y < 101 && x > 41 && x < 63) {
      return (Math.abs((x - 46) % 6) < 1.3 && Math.abs(y - 98) < 1.3) ? shade(R_GOLD, 0.85, dit) : shade(R_CLOTH, 0.26 + diff * 0.60, dit);
    }
    if (y > 70 && y < 72 && x > 48 && x < 63) return OUT_M;
    return shade(R_HIDE, 0.28 + diff * 0.64 + ((d > -2.5 && nx < -0.25 && ny < 0) ? 0.12 : 0), dit);
  });

  const spHead = renderPart(64, 24, 120, 66, (x, y) => {
    const cr = ell(x, y, 86, 40, 15.5, 13.5, 0.2);
    const brow = ell(x, y, 93, 35, 9.5, 5.5, 0.15);
    const sn = cap(x, y, 91, 41, 108, 49, 10.5, 8.2);
    const jaw = ell(x, y, 98, 53, 10.5, 5.5, 0.12);
    const ear = ell(x, y, 72, 42, 7.8, 3.6, -0.35);
    return Math.min(smin(smin(smin(cr, brow, 3.0), sn, 4.2), jaw, 3.2), ear);
  }, (x, y, d, diff, dit) => {
    if (y < 33 && x > 76 && x < 98) return shade(R_FUR, 0.28 + diff * 0.64, dit);
    if (x < 77 && y > 39 && y < 46) return shade(R_MUZ, 0.16 + diff * 0.50, dit);
    if (x > 98 && y > 41 && y < 56) {
      if (Math.hypot((x - 109.5) * 0.9, (y - 47.5) * 1.3) < 2.4 || Math.hypot((x - 101.5) * 1.1, (y - 49.0) * 1.3) < 1.9) return OUT_D;
      return shade(R_MUZ, 0.28 + diff * 0.64, dit);
    }
    if (y > 54.5 && y < 56.5 && x > 92 && x < 110) return OUT_D;
    if (x > 99 && x < 103 && y > 51.5 && y < 55.2) return EYE_W;
    return shade(R_HIDE, 0.26 + diff * 0.66, dit);
  });

  const spRing = renderPart(94, 48, 118, 69, (x, y) => Math.abs(Math.hypot(x - 106, y - 57) - 5.4) - 1.7,
    (x, y, d, diff, dit) => shade(R_GOLD, 0.34 + diff * 0.62 + (x < 104 && y < 56 ? 0.30 : 0), dit),
    OUT_D, hex("#5e3214"), hex("#8c521c"));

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
  function drawEye(dx, dy, blink) {
    const ex = 93 + dx, ey = 41 + dy;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); return; }
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i / 3.2, j / 2.2) <= 1) plot(ex + i, ey + j, j === -2 ? OUT_D : (i === 1 && j === 0 ? EYE_W : (j > 0 ? EYE_R : EYE_G)));
    for (let i = -4; i <= 4; i++) plot(ex + i, ey - 3 + (i > 0 ? 1 : 0), OUT_D);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const breath = Math.sin(a), sy = Math.round(-breath * 2.4), hy = Math.round(-breath * 2.8);
    const sn = Math.round(Math.sin(a * 2) > 0.65 ? 1 : 0), blink = t >= 34 && t <= 37;
    blitRot(spTail, 53, 98, 0.16 * Math.sin(a + 0.5));
    blit(spFarLeg, 0, 0);
    blit(spNearLeg, 0, 0);
    blitRot(spFarArm, 100, 62, 0.05 * breath, 0, sy);
    blit(spTorso, 0, sy);
    blit(spFarHorn, sn, hy);
    blit(spHead, sn, hy);
    blit(spNearHorn, sn, hy);
    drawEye(sn, hy, blink);
    blitRot(spRing, 106, 52, 0.08 * Math.sin(a * 2), sn, hy);
    blitRot(spNearArm, 58, 63, -0.06 * breath, 0, sy);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minotaur_hi;
},
function(){
const centaur_hi = (() => {
  // ケンタウロス　12fps・48コマ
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
  const R_COAT = mkRamp(["#2f1517", "#4e2217", "#723420", "#96492a", "#b86035", "#d47c46", "#ea9e62", "#f9c48c"], 10);
  const R_HAIR = mkRamp(["#1f1014", "#351c17", "#502b1f", "#6e3e2a", "#8d5438", "#ad704d"], 8);
  const R_SKIN = mkRamp(["#5c3128", "#8c5136", "#b26f4b", "#d08e64", "#eab082", "#fbd0a6", "#ffe8cb"], 9);
  const R_SASH = mkRamp(["#172b25", "#2d543e", "#3e7050", "#559168", "#74b580", "#9cd19c"], 8);
  const R_HOOF = mkRamp(["#1e1929", "#3c3f50", "#5f677a", "#8b94a8", "#bac2d4"], 6);
  const R_BELT = mkRamp(["#2e1a14", "#543222", "#825034", "#b57a4a", "#e8b454"], 6);
  const OUT_D = hex("#20111f"), OUT_M = hex("#3e1f22"), OUT_L = hex("#6b3928");
  const EYE_D = hex("#261c2c"), EYE_W = hex("#fffef2");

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
    for (let i = 0; i < pts.length - 1; i++) {
      d = Math.min(d, cap(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1]));
    }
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
      const d = sdf(x, y);
      if (d > 0) continue;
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
      const idx = j * w + i;
      if (occ[idx]) { out[idx] = col[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        const bot = occ[idx - w] && !occ[idx + w], top = occ[idx + w] && !occ[idx - w];
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 84 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  const tailPts = curvePts([45, 86], [24, 98], [26, 134], 10);
  const tailRs = [4.2, 6.0, 7.6, 8.2, 8.0, 7.2, 6.0, 4.6, 3.2, 2.0, 1.0];
  const spTail = renderPart(12, 78, 54, 142, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(R_HAIR, 0.22 + diff * 0.68 + Math.sin((x - 28 + Math.sin(y * 0.08) * 5) * 0.72) * 0.14, dit));

  const spFarBack = renderPart(42, 92, 80, 152, (x, y) => {
    const u = cap(x, y, 56, 98, 49, 120, 9.2, 5.2);
    const l = cap(x, y, 49, 120, 56, 138, 5.0, 3.6);
    const h = ell(x, y, 59, 143, 6.0, 4.4, 0.10);
    return smin(smin(u, l, 2.6), h, 1.2);
  }, (x, y, d, diff, dit) => y > 137.5 ? shade(R_HOOF, 0.14 + diff * 0.52, dit) : shade(R_COAT, 0.10 + diff * 0.50, dit));

  const spFarFront = renderPart(88, 88, 128, 152, (x, y) => {
    const u = cap(x, y, 100, 98, 109, 120, 7.8, 4.5);
    const l = cap(x, y, 109, 120, 111, 138, 4.3, 3.4);
    const h = ell(x, y, 114, 143, 6.2, 4.4, 0.08);
    return smin(smin(u, l, 2.5), h, 1.2);
  }, (x, y, d, diff, dit) => y > 137.5 ? shade(R_HOOF, 0.18 + diff * 0.56, dit) : shade(R_COAT, 0.14 + diff * 0.54, dit));

  const spBody = renderPart(34, 64, 122, 152, (x, y) => {
    const rump = ell(x, y, 55, 86, 20.5, 16.0, 0.22);
    const barrel = ell(x, y, 79, 89, 23.0, 14.0, -0.06);
    const chest = ell(x, y, 100, 82, 15.5, 15.8, -0.45);
    const torso = smin(smin(rump, barrel, 10.5), chest, 9.5);
    const u = cap(x, y, 47, 92, 39, 120, 10.8, 5.4);
    const l = cap(x, y, 39, 120, 46, 139, 5.2, 3.8);
    const ho = ell(x, y, 49, 144, 6.6, 4.5, 0.08);
    return smin(torso, smin(smin(u, l, 2.8), ho, 1.2), 4.5);
  }, (x, y, d, diff, dit, nx, ny) => {
    const sashY = 75 + (x - 96) * 0.28 + Math.sin(x * 0.22) * 1.5;
    if (y > 67 && y < sashY + 6 && x > 76 && x < 114) {
      if (Math.abs(y - (sashY + 5)) < 1.2) return OUT_D;
      return shade(R_SASH, 0.26 + diff * 0.64 + Math.sin(x * 0.5) * 0.10, dit);
    }
    if (y > 138.5) return shade(R_HOOF, 0.26 + diff * 0.64, dit);
    if (y > 132.5 && x < 54) return shade(R_HAIR, 0.26 + diff * 0.60, dit);
    const hi = (y > 76 && y < 86 && x > 48 && x < 98) ? 0.14 : 0;
    return shade(R_COAT, 0.24 + diff * 0.66 + hi + ((d > -2.5 && ny < -0.25) ? 0.10 : 0), dit);
  });

  const spNearFront = renderPart(82, 88, 126, 152, (x, y) => {
    const sh = ell(x, y, 97, 94, 9.2, 8.6, 0.2);
    const u = cap(x, y, 96, 97, 94, 120, 7.8, 4.5);
    const l = cap(x, y, 94, 120, 96, 139, 4.4, 3.6);
    const h = ell(x, y, 100, 144, 6.6, 4.5, 0.08);
    return smin(smin(sh, u, 3.2), smin(l, h, 1.2), 2.5);
  }, (x, y, d, diff, dit) => y > 138.5 ? shade(R_HOOF, 0.28 + diff * 0.66, dit) : (y > 132.5 ? shade(R_HAIR, 0.26 + diff * 0.60, dit) : shade(R_COAT, 0.26 + diff * 0.66, dit)));

  const spFarArm = renderPart(104, 42, 132, 74, (x, y) => {
    const u = cap(x, y, 108, 49, 118, 59, 5.2, 4.2);
    const l = cap(x, y, 118, 59, 124, 67, 4.2, 3.5);
    const ha = ell(x, y, 125, 68, 4.4, 3.8, 0.2);
    return smin(smin(u, l, 2.0), ha, 1.2);
  }, (x, y, d, diff, dit) => shade(R_SKIN, 0.14 + diff * 0.56, dit));

  const hairPts = curvePts([96, 26], [83, 44], [70, 74], 9);
  const hairRs = [9.2, 9.6, 9.4, 8.8, 8.0, 6.8, 5.4, 4.0, 2.6, 1.3];
  const spHairBack = renderPart(58, 16, 108, 80, (x, y) => tubeSDF(x, y, hairPts, hairRs),
    (x, y, d, diff, dit) => shade(R_HAIR, 0.22 + diff * 0.66 + Math.sin((x + y * 0.35) * 0.68) * 0.14, dit));

  const spTorso = renderPart(78, 38, 122, 82, (x, y) => {
    const chest = ell(x, y, 99, 51, 13.0, 11.2, 0.08);
    const waist = cap(x, y, 99, 55, 96, 73, 10.2, 9.6);
    const neck = cap(x, y, 99, 44, 101, 37, 5.0, 4.4);
    return smin(smin(chest, waist, 4.2), neck, 2.5);
  }, (x, y, d, diff, dit) => {
    const strap = Math.abs((y - 44) - (x - 89) * 0.92);
    if (strap < 2.8 && y > 43 && y < 74) return shade(R_BELT, (x > 96 && x < 103 && y > 54 && y < 60) ? 0.88 : 0.26 + diff * 0.58, dit);
    if (y > 51 && y < 53.2 && x > 92 && x < 109) return OUT_M;
    return shade(R_SKIN, 0.30 + diff * 0.64, dit);
  });

  const spHead = renderPart(84, 12, 120, 48, (x, y) => {
    const cr = ell(x, y, 101, 30, 9.8, 10.4, 0.1);
    const nose = ell(x, y, 111.5, 31, 2.5, 2.1, 0.25);
    const chin = ell(x, y, 107, 36.5, 4.8, 3.8, -0.2);
    const hair = ell(x, y, 98, 24, 11.0, 7.8, -0.15);
    return Math.min(smin(smin(cr, nose, 1.2), chin, 1.6), hair);
  }, (x, y, d, diff, dit) => {
    if (y > 22 && y < 25.2 && x > 90 && x < 110) return shade(R_SASH, 0.36 + diff * 0.58, dit);
    if (y < 23.5 || (x < 96 && y < 34)) return shade(R_HAIR, 0.24 + diff * 0.68 + Math.sin(x * 0.8) * 0.1, dit);
    if (y > 35.5 && y < 36.8 && x > 105 && x < 109) return OUT_M;
    return shade(R_SKIN, 0.32 + diff * 0.64, dit);
  });

  const spNearArm = renderPart(76, 42, 114, 78, (x, y) => {
    const sh = ell(x, y, 92, 49, 6.6, 6.2, -0.2);
    const u = cap(x, y, 91, 51, 86, 63, 5.2, 4.4);
    const l = cap(x, y, 86, 63, 98, 68, 4.4, 3.6);
    const ha = ell(x, y, 102, 68, 4.6, 3.8, 0.15);
    return smin(smin(sh, u, 2.2), smin(l, ha, 1.2), 2.0);
  }, (x, y, d, diff, dit) => (x > 91 && x < 98 && y > 63 && y < 72) ? shade(R_BELT, 0.32 + diff * 0.58, dit) : shade(R_SKIN, 0.32 + diff * 0.64, dit));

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
  function drawEye(dx, dy, blink) {
    const ex = 106 + dx, ey = 29 + dy;
    if (blink) { for (let i = -2; i <= 2; i++) plot(ex + i, ey + 1, OUT_D); return; }
    for (let j = -2; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 0 && j === -1 ? EYE_W : (j === -2 ? OUT_D : EYE_D));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const sway = Math.sin(a), hy = Math.round(sway * 2.0);
    const step = Math.max(0, Math.sin(a * 2)), liftY = Math.round(-step * 5.0), blink = t >= 35 && t <= 38;
    blitRot(spTail, 45, 86, 0.22 * sway + 0.05 * Math.sin(a * 2));
    blit(spFarBack, 0, 0);
    blit(spFarFront, 0, 0);
    blit(spBody, 0, 0);
    blitRot(spNearFront, 96, 97, -0.16 * step, 0, liftY);
    blitRot(spFarArm, 108, 49, 0.05 * sway, 0, hy);
    blitRot(spHairBack, 96, 26, 0.14 * Math.sin(a + 0.7), 0, hy);
    blit(spTorso, 0, hy);
    blit(spHead, 0, hy);
    drawEye(0, hy, blink);
    blitRot(spNearArm, 92, 49, -0.05 * sway, 0, hy);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return centaur_hi;
},
function(){
const griffin_hi = (() => {
  // グリフォン　12fps・48コマ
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
  const R_WHITE = mkRamp(["#465173", "#6e7a9e", "#99a7c7", "#c4cde3", "#e6ebf5", "#fffef8"], 10);
  const R_LION = mkRamp(["#472414", "#7a431d", "#aa6324", "#d68c2d", "#f0b446", "#ffd866", "#fff1a8"], 10);
  const R_BEAK = mkRamp(["#5c3110", "#9c5e17", "#cf881e", "#f5ba33", "#ffe478", "#fff7c8"], 8);
  const R_TUFT = mkRamp(["#381a14", "#5e3018", "#884a21", "#b56c32", "#d9944c"], 7);
  const OUT_D = hex("#201424"), OUT_M = hex("#45323b"), OUT_L = hex("#71657d");
  const EYE_G = hex("#ffd23f"), EYE_P = hex("#232136"), EYE_W = hex("#fffef0");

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

  const wingBase = [
    [0, 0], [-14, -22], [-34, -44], [-58, -56], [-64, -51],
    [-55, -39], [-68, -36], [-69, -30], [-56, -22], [-66, -16],
    [-64, -10], [-51, -5], [-57, 2], [-52, 8], [-40, 11], [-42, 16], [-28, 17], [-14, 15], [0, 12]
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
        const freq = tier === 2 ? 9.0 : tier === 1 ? 11.0 : 12.0;
        const seam = Math.abs(Math.sin(ang * freq + tier * 0.45));
        if ((seam < 0.14 && rad > 10) || Math.abs(rad - 24) < 1.3 || Math.abs(rad - 40) < 1.3) return dim ? OUT_M : shade(R_WHITE, 0.14, dit);
        return shade(R_WHITE, (dim ? 0.08 : 0.24) + diff * (dim ? 0.48 : 0.66) + (tier === 2 ? 0.18 : tier === 1 ? 0.08 : 0.0) + (seam > 0.78 ? 0.10 : 0) - (rad > 54 ? 0.12 : 0), dit);
      });
  }

  const spFarWing = buildWing(90, 74, 0.88, 0.26, true);
  const spNearWing = buildWing(86, 80, 1.02, -0.02, false);

  const tailPts = curvePts([49, 98], [26, 92], [27, 62], 10);
  const tailRs = [4.8, 4.2, 3.8, 3.5, 3.2, 3.0, 3.0, 3.6, 5.2, 4.4, 1.8];
  const spTail = renderPart(16, 50, 58, 108, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(y < 76 ? R_TUFT : R_LION, 0.24 + diff * 0.66, dit));

  const spFarLegs = renderPart(46, 92, 134, 152, (x, y) => {
    const bh = smin(cap(x, y, 60, 102, 56, 122, 9.5, 5.8), cap(x, y, 56, 122, 62, 139, 5.8, 4.4), 2.5);
    const bp = ell(x, y, 66, 143, 8.2, 4.5, 0.06);
    const fh = smin(cap(x, y, 102, 94, 110, 118, 7.6, 4.6), cap(x, y, 110, 118, 114, 138, 4.4, 3.5), 2.2);
    return Math.min(smin(bh, bp, 1.5), smin(fh, Math.min(cap(x, y, 114, 138, 124, 143, 2.8, 1.2), cap(x, y, 114, 139, 120, 146, 2.6, 1.1)), 1.4));
  }, (x, y, d, diff, dit) => shade(x > 106 && y > 130 ? R_BEAK : R_LION, 0.12 + diff * 0.54, dit));

  const spBody = renderPart(34, 48, 132, 152, (x, y) => {
    const rump = ell(x, y, 56, 95, 19, 16, 0.18), belly = ell(x, y, 78, 96, 21, 13.5, -0.05);
    const chest = ell(x, y, 96, 82, 19, 20, -0.25), neck = cap(x, y, 96, 76, 102, 48, 16.5, 13.0);
    const torso = smin(smin(smin(rump, belly, 9.0), chest, 8.5), neck, 7.0);
    const bh = smin(cap(x, y, 52, 101, 44, 122, 11.2, 6.2), cap(x, y, 44, 122, 50, 141, 6.2, 4.8), 2.8);
    const bp = ell(x, y, 55, 145, 9.2, 4.8, 0.05);
    const fh = smin(cap(x, y, 94, 96, 96, 122, 8.4, 4.8), cap(x, y, 96, 122, 101, 140, 4.5, 3.6), 2.4);
    return smin(smin(torso, smin(bh, bp, 1.5), 4.0), smin(fh, Math.min(cap(x, y, 101, 140, 114, 144, 3.0, 1.2), cap(x, y, 101, 141, 110, 147, 2.8, 1.1), cap(x, y, 99, 141, 90, 145, 2.6, 1.2)), 1.4), 3.5);
  }, (x, y, d, diff, dit, nx, ny) => {
    if (x > 90 && y > 130) return shade(R_BEAK, 0.28 + diff * 0.66, dit);
    const ruffLine = 86 + Math.abs(Math.sin((x - 80) * 0.42)) * 9.5 + (x - 95) * 0.28;
    if (y < ruffLine && x > 74) {
      return shade(R_WHITE, 0.30 + diff * 0.66 + (Math.sin((x - 90) * 0.55) > 0.4 && y > 56 && y < ruffLine - 6 ? 0.08 : 0) - (y > ruffLine - 3.5 ? 0.20 : 0), dit);
    }
    return shade(R_LION, 0.24 + diff * 0.68 + ((d > -2.5 && ny < -0.25) ? 0.10 : 0), dit);
  });

  const spHead = renderPart(74, 18, 146, 68, (x, y) => {
    const cr = ell(x, y, 105, 42, 16.5, 13.5, 0.08);
    const tuft1 = cap(x, y, 98, 33, 79, 24, 5.2, 1.2), tuft2 = cap(x, y, 95, 41, 78, 36, 4.6, 1.1);
    const bkUp = cap(x, y, 118, 39, 136, 45, 7.6, 2.2), bkHk = cap(x, y, 135, 44, 140, 52, 2.6, 0.9), bkLo = cap(x, y, 117, 47, 130, 48, 4.8, 1.8);
    return smin(smin(cr, Math.min(tuft1, tuft2), 2.5), smin(Math.min(bkUp, bkHk), bkLo, 1.2), 1.5);
  }, (x, y, d, diff, dit) => {
    if (x > 118) {
      if ((Math.abs(y - 46.2) < 0.9 && x < 134) || Math.hypot((x - 125) * 1.1, (y - 40.5) * 1.5) < 1.5) return OUT_D;
      return shade(R_BEAK, 0.30 + diff * 0.68 + (y < 42 ? 0.12 : -0.10), dit);
    }
    return shade(R_WHITE, 0.32 + diff * 0.66, dit);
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
  function drawEye(dx, dy, blink) {
    const ex = 111 + dx, ey = 39 + dy;
    if (blink) { for (let i = -3; i <= 3; i++) plot(ex + i, ey + 1, OUT_D); return; }
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i / 3.1, j / 2.2) <= 1) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (Math.abs(i - 1) <= 0.8 && Math.abs(j) <= 1 ? EYE_P : EYE_G));
    for (let i = -4; i <= 3; i++) plot(ex + i, ey - 3 + (i > 0 ? 1 : 0), OUT_D);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const flap = Math.sin(a), hy = Math.round(-Math.sin(a + 0.4) * 2.4), blink = t >= 34 && t <= 37;
    blitRot(spFarWing, 90, 74, -0.16 * flap + 0.06);
    blitRot(spTail, 49, 98, 0.14 * Math.sin(a - 0.5));
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, 0);
    blitRot(spHead, 102, 50, -0.05 * Math.sin(a + 0.6), 0, hy);
    drawEye(0, hy, blink);
    blitRot(spNearWing, 86, 80, 0.20 * flap - 0.04);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return griffin_hi;
},
function(){
const pegasus_hi = (() => {
  // ペガサス　12fps・48コマ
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
  const R_WHITE = mkRamp(["#46547a", "#6f80a8", "#9badcf", "#c4d2eb", "#e5ecfa", "#fffef8"], 10);
  const R_MANE = mkRamp(["#224d82", "#3a73b0", "#5aa0dd", "#87cbf7", "#bbe8ff", "#ebfbff"], 9);
  const R_HOOF = mkRamp(["#343952", "#5a6182", "#8891b3", "#b8c0db", "#e2e6f5"], 7);
  const OUT_D = hex("#222038"), OUT_M = hex("#454e75"), OUT_L = hex("#7182ad");
  const EYE_D = hex("#232136"), EYE_I = hex("#4a8fd6"), EYE_W = hex("#fffef0");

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

  const wingBase = [
    [0, 0], [-14, -22], [-34, -46], [-58, -58], [-65, -52],
    [-55, -39], [-68, -36], [-69, -30], [-56, -22], [-66, -16],
    [-64, -10], [-51, -5], [-57, 2], [-52, 8], [-40, 11], [-42, 16], [-28, 17], [-14, 15], [0, 12]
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
        const freq = tier === 2 ? 9.0 : tier === 1 ? 11.0 : 12.0;
        const seam = Math.abs(Math.sin(ang * freq + tier * 0.45));
        if ((seam < 0.14 && rad > 10) || Math.abs(rad - 24) < 1.3 || Math.abs(rad - 40) < 1.3) return dim ? OUT_M : shade(R_WHITE, 0.16, dit);
        return shade(R_WHITE, (dim ? 0.12 : 0.28) + diff * (dim ? 0.48 : 0.66) + (tier === 2 ? 0.18 : tier === 1 ? 0.08 : 0.0) + (seam > 0.78 ? 0.10 : 0), dit);
      });
  }

  const spFarWing = buildWing(90, 75, 0.86, 0.28, true);
  const spNearWing = buildWing(87, 81, 1.02, -0.02, false);

  const tailPts = curvePts([48, 86], [24, 96], [23, 134], 10);
  const tailRs = [4.6, 6.2, 7.6, 8.2, 8.0, 7.2, 6.0, 4.6, 3.2, 2.0, 1.0];
  const spTail = renderPart(12, 78, 56, 142, (x, y) => tubeSDF(x, y, tailPts, tailRs),
    (x, y, d, diff, dit) => shade(R_MANE, 0.26 + diff * 0.72 + Math.sin((x - 26 + Math.sin(y * 0.08) * 5) * 0.72) * 0.16, dit));

  const spFarLegs = renderPart(46, 92, 132, 152, (x, y) => {
    const bh = smin(cap(x, y, 60, 96, 56, 120, 9.0, 5.0), cap(x, y, 56, 120, 62, 139, 4.8, 3.8), 2.5);
    const fh = smin(cap(x, y, 102, 92, 111, 118, 7.2, 4.2), cap(x, y, 111, 118, 115, 138, 4.0, 3.4), 2.2);
    return Math.min(smin(bh, ell(x, y, 65, 144, 6.2, 4.6, 0.06), 1.3), smin(fh, ell(x, y, 118, 143, 6.0, 4.5, 0.08), 1.3));
  }, (x, y, d, diff, dit) => y > 138 ? shade(R_HOOF, 0.18 + diff * 0.58, dit) : shade(R_WHITE, 0.14 + diff * 0.52, dit));

  const spBody = renderPart(34, 42, 124, 152, (x, y) => {
    const rump = ell(x, y, 57, 86, 18.5, 15.0, 0.18), barrel = ell(x, y, 79, 89, 21.5, 13.8, -0.05);
    const chest = ell(x, y, 99, 83, 15.5, 16.0, -0.32), neck = cap(x, y, 99, 77, 112, 45, 13.5, 8.8);
    const torso = smin(smin(smin(rump, barrel, 9.0), chest, 8.5), neck, 7.0);
    const bh = smin(cap(x, y, 50, 93, 43, 120, 10.2, 5.4), cap(x, y, 43, 120, 49, 140, 5.2, 4.0), 2.6);
    const fh = smin(cap(x, y, 96, 95, 95, 121, 7.8, 4.4), cap(x, y, 95, 121, 98, 140, 4.2, 3.6), 2.2);
    return smin(smin(torso, smin(bh, ell(x, y, 52, 145, 6.6, 4.6, 0.05), 1.3), 3.8), smin(fh, ell(x, y, 101, 145, 6.4, 4.6, 0.05), 1.3), 3.5);
  }, (x, y, d, diff, dit, nx, ny) => {
    if (y > 139.5) return shade(R_HOOF, 0.28 + diff * 0.66, dit);
    if (y > 133 && (x < 56 || x > 92)) return shade(R_MANE, 0.30 + diff * 0.64, dit);
    return shade(R_WHITE, 0.30 + diff * 0.66 + (y > 76 && y < 86 && x > 54 && x < 104 ? 0.12 : 0) + ((d > -2.5 && ny < -0.25) ? 0.10 : 0), dit);
  });

  const manePts = curvePts([107, 32], [89, 46], [83, 72], 9);
  const maneRs = [5.2, 6.8, 7.6, 7.8, 7.2, 6.2, 5.0, 3.8, 2.5, 1.2];
  const spMane = renderPart(72, 24, 118, 78, (x, y) => tubeSDF(x, y, manePts, maneRs),
    (x, y, d, diff, dit) => shade(R_MANE, 0.28 + diff * 0.70 + Math.sin((x - 84 + y * 0.42) * 0.72) * 0.16, dit));

  const spHead = renderPart(94, 18, 146, 64, (x, y) => {
    const cr = ell(x, y, 114, 42, 11.2, 10.2, 0.22), muzzle = cap(x, y, 117, 43, 134, 51, 8.2, 5.4);
    const chin = ell(x, y, 129, 54, 4.6, 3.0, 0.15);
    return smin(smin(smin(cr, muzzle, 3.8), chin, 2.0), Math.min(cap(x, y, 108, 35, 103, 23, 3.8, 1.2), cap(x, y, 114, 34, 112, 22, 3.5, 1.1)), 1.4);
  }, (x, y, d, diff, dit) => {
    if (y < 37 && x > 107 && x < 126 && (y - 31) < (x - 106) * 0.28) return shade(R_MANE, 0.34 + diff * 0.64, dit);
    if (Math.hypot((x - 135.5) * 1.1, (y - 49.5) * 1.4) < 1.7) return OUT_D;
    if (y > 53 && y < 54.5 && x > 128 && x < 137) return OUT_M;
    return shade(R_WHITE, 0.32 + diff * 0.66, dit);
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
  function drawEye(dx, dy, blink) {
    const ex = 120 + dx, ey = 41 + dy;
    if (blink) { for (let i = -3; i <= 2; i++) plot(ex + i, ey + 1, OUT_D); return; }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i / 2.4, j / 2.5) <= 1) plot(ex + i, ey + j, i === -1 && j === -1 ? EYE_W : (j > 0 ? EYE_I : EYE_D));
    for (let i = -3; i <= 2; i++) plot(ex + i, ey - 3, OUT_D);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const flap = Math.sin(a), hy = Math.round(-Math.sin(a + 0.5) * 2.4), blink = t >= 35 && t <= 38;
    blitRot(spFarWing, 90, 75, -0.20 * flap + 0.08);
    blitRot(spTail, 48, 86, 0.22 * Math.sin(a + 0.6));
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, 0);
    blitRot(spMane, 107, 32, 0.14 * Math.sin(a + 0.4), 0, hy);
    blit(spHead, 0, hy);
    drawEye(0, hy, blink);
    blitRot(spNearWing, 87, 81, 0.24 * flap - 0.04);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pegasus_hi;
},
function(){
const cerberus_hi = (() => {
  // ケルベロス　12fps・48コマ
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
  const R_FUR = mkRamp(["#181120", "#261f36", "#39304f", "#4f446b", "#6b5d8a", "#8a7aae", "#ae9fd1"], 9);
  const R_IRON = mkRamp(["#232638", "#42485e", "#68728f", "#929eba", "#c1cbe3", "#eef2fc"], 8);
  const R_MAW = mkRamp(["#3b0a18", "#6e1326", "#a82136", "#e03848", "#ff7878"], 6);
  const OUT_D = hex("#130c1a"), OUT_M = hex("#261e36"), OUT_L = hex("#453a5e");
  const EYE_R = hex("#e62e3d"), EYE_C = hex("#ff9688"), EYE_W = hex("#fff0e6");
  const FANG = hex("#e8ecf5");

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

  function buildHead(cx, cy, open, dim) {
    return renderPart(cx - 20, cy - 26, cx + 30, cy + 20, (x, y) => {
      const cr = ell(x, y, cx, cy, 13.8, 11.4, 0.12);
      const ear1 = cap(x, y, cx - 8, cy - 6, cx - 12, cy - 20, 4.6, 1.0);
      const ear2 = cap(x, y, cx - 1, cy - 8, cx - 2, cy - 21, 4.4, 1.0);
      const ruff = ell(x, y, cx - 7, cy + 5, 10.2, 8.6, -0.3);
      const upper = cap(x, y, cx + 6, cy - 1, cx + 24, cy + 1, 8.0, 4.6);
      const jaw = cap(x, y, cx + 5, cy + (open ? 8 : 5), cx + 21, cy + (open ? 12 : 6), 5.2, 3.2);
      return smin(smin(smin(cr, ruff, 4.0), Math.min(ear1, ear2), 2.0), smin(upper, jaw, open ? 0.6 : 1.8), 2.2);
    }, (x, y, d, diff, dit) => {
      if (x > cx + 9 && x < cx + 25 && y > cy + 2.5 && y < cy + (open ? 10.5 : 5.5)) {
        if ((x === cx + 19 || x === cx + 13) && y < cy + 5.5) return FANG;
        if (open && x === cx + 17 && y > cy + 8) return FANG;
        return open ? shade(R_MAW, 0.25 + diff * 0.65, dit) : OUT_D;
      }
      if (Math.hypot(x - (cx + 24.5), y - (cy - 1)) < 2.6) return OUT_D;
      return shade(R_FUR, (dim ? 0.14 : 0.26) + diff * (dim ? 0.56 : 0.68), dit);
    });
  }

  const tailPts = curvePts([45, 92], [18, 86], [24, 52], 9);
  const tailRs = [6.2, 6.8, 6.4, 5.6, 5.0, 4.4, 3.8, 3.2, 2.2, 1.0];
  const spTail = renderPart(10, 44, 56, 104, (x, y) => tubeSDF(x, y, tailPts, tailRs), (x, y, d, diff, dit) => shade(R_FUR, 0.24 + diff * 0.68, dit));
  const spFarLegs = renderPart(46, 94, 128, 152, (x, y) => {
    const bh = smin(cap(x, y, 56, 104, 52, 124, 10.5, 6.4), cap(x, y, 52, 124, 58, 141, 6.2, 4.8), 2.5);
    const fh = smin(cap(x, y, 98, 102, 104, 124, 9.2, 6.0), cap(x, y, 104, 124, 108, 140, 5.8, 4.6), 2.5);
    return Math.min(smin(bh, ell(x, y, 63, 145, 8.8, 4.8, 0.06), 1.5), smin(fh, ell(x, y, 113, 144, 8.8, 4.8, 0.06), 1.5));
  }, (x, y, d, diff, dit) => shade(R_FUR, 0.10 + diff * 0.50, dit));
  const spBody = renderPart(34, 72, 118, 152, (x, y) => {
    const torso = smin(smin(ell(x, y, 54, 96, 19, 16, 0.15), ell(x, y, 76, 97, 22, 16, -0.05), 9.5), ell(x, y, 94, 90, 18.5, 19, -0.2), 8.0);
    const bh = smin(cap(x, y, 48, 102, 41, 124, 12.2, 6.8), cap(x, y, 41, 124, 46, 142, 6.6, 5.0), 2.6);
    const fh = smin(cap(x, y, 88, 100, 88, 124, 10.6, 6.4), cap(x, y, 88, 124, 90, 142, 6.2, 5.0), 2.4);
    return smin(smin(torso, smin(bh, ell(x, y, 51, 146, 9.6, 5.0, 0.05), 1.5), 4.0), smin(fh, ell(x, y, 96, 146, 9.8, 5.0, 0.05), 1.5), 3.6);
  }, (x, y, d, diff, dit, nx, ny) => shade(R_FUR, 0.24 + diff * 0.66 + (y > 82 && y < 94 && x > 50 && x < 98 ? 0.12 : 0) + ((d > -2.5 && ny < -0.25) ? 0.12 : 0), dit));
  const spCollar = renderPart(70, 62, 118, 92, (x, y) => Math.min(smin(cap(x, y, 78, 82, 108, 72, 5.5, 5.5), ell(x, y, 103, 84, 4.2, 4.2), 0.8), cap(x, y, 83, 81, 80, 71, 2.8, 0.6), cap(x, y, 93, 77, 94, 66, 2.9, 0.6), cap(x, y, 103, 74, 109, 65, 2.8, 0.6)),
    (x, y, d, diff, dit) => shade(R_IRON, 0.28 + diff * 0.72 + (Math.hypot(x - 103, y - 84) < 2.2 ? 0.2 : 0), dit));
  const spNeckBack = renderPart(58, 36, 94, 84, (x, y) => cap(x, y, 82, 76, 76, 46, 10.5, 8.2), (x, y, d, diff, dit) => shade(R_FUR, 0.14 + diff * 0.56, dit));
  const spNeckTop = renderPart(76, 24, 108, 80, (x, y) => cap(x, y, 88, 74, 96, 36, 11.2, 8.5), (x, y, d, diff, dit) => shade(R_FUR, 0.24 + diff * 0.66, dit));
  const spNeckLow = renderPart(84, 64, 128, 98, (x, y) => cap(x, y, 94, 82, 116, 82, 10.0, 8.0), (x, y, d, diff, dit) => shade(R_FUR, 0.24 + diff * 0.66, dit));
  const hBackC = buildHead(76, 44, false, true), hBackO = buildHead(76, 44, true, true);
  const hTopC = buildHead(98, 36, false, false), hTopO = buildHead(98, 36, true, false);
  const hLowC = buildHead(118, 82, false, false), hLowO = buildHead(118, 82, true, false);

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
  function drawRedEye(cx, cy, dx, dy) {
    const ex = cx + 6 + dx, ey = cy - 4 + dy;
    for (let j = -2; j <= 1; j++) for (let i = -3; i <= 2; i++) if (Math.hypot(i / 2.8, j / 1.8) <= 1) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? EYE_C : EYE_R));
    for (let i = -3; i <= 2; i++) plot(ex + i, ey - 2 + (i > 0 ? 1 : 0), OUT_D);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const h0 = Math.round(Math.sin(a + 2.1) * 3.0), h1 = Math.round(Math.sin(a) * 3.2), h2 = Math.round(Math.sin(a + 4.1) * 2.8);
    blitRot(spTail, 45, 92, 0.20 * Math.sin(a + 0.5));
    blit(spFarLegs, 0, 0);
    blit(spBody, 0, 0);
    blit(spNeckBack, 0, h0); blit(t >= 30 && t <= 42 ? hBackO : hBackC, 0, h0); drawRedEye(76, 44, 0, h0);
    blit(spNeckTop, 0, h1); blit(t >= 4 && t <= 16 ? hTopO : hTopC, 0, h1); drawRedEye(98, 36, 0, h1);
    blit(spCollar, 0, 0);
    blit(spNeckLow, 0, h2); blit(t >= 18 && t <= 29 ? hLowO : hLowC, 0, h2); drawRedEye(118, 82, 0, h2);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cerberus_hi;
},
function(){
const hydra_hi = (() => {
  // ヒュドラ　12fps・48コマ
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
  const mkRamp = (s, n = 10) => {
    const out = new Uint32Array(n), cs = s.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  };
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const R_SCALE = mkRamp(["#0e2b26", "#164d3b", "#22754f", "#359b5c", "#59b868", "#80d479", "#b0ed94"], 10);
  const R_FIN = mkRamp(["#1a4245", "#2d7b74", "#40a191", "#5cc7b0", "#8de8d0", "#c2fff0"], 8);
  const R_BELLY = mkRamp(["#42542b", "#718744", "#9fb85c", "#c8dd78", "#e9f7a1"], 8);
  const OUT_D = hex("#131824"), OUT_M = hex("#173633"), OUT_L = hex("#265947");
  const TONGUE = hex("#f03e4f"), TONGUE_H = hex("#ff948a"), EYE_Y = hex("#ffdd38"), EYE_W = hex("#fffef0");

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
    const row = Math.floor(y / 6.5);
    const sx = (x + (row & 1) * 3.5) / 7.0;
    const fx = sx - Math.floor(sx), fy = (y / 6.5) - row;
    const dist = Math.hypot(fx - 0.5, fy - 0.35);
    return dist > 0.52 ? -0.18 : (dist < 0.28 ? 0.10 : 0.0);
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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 90 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Coiled tail sweeping up on the left with dorsal aqua fins
  const tailPts = curvePts([66, 128], [26, 118], [32, 62], 12);
  const tailRs = [13.5, 12.2, 11.0, 9.8, 8.6, 7.4, 6.2, 5.2, 4.2, 3.2, 2.2, 1.4, 0.8];
  const spTail = renderPart(14, 52, 82, 146, (x, y) => {
    let d = tubeSDF(x, y, tailPts, tailRs);
    d = Math.min(d, cap(x, y, 27, 98, 17, 94, 4.2, 0.8), cap(x, y, 29, 82, 20, 78, 3.8, 0.8), cap(x, y, 31, 70, 24, 66, 3.0, 0.8));
    return d;
  }, (x, y, d, diff, dit) => {
    if (x < 29 && y < 104 && y > 62) return shade(R_FIN, 0.28 + diff * 0.68, dit);
    return shade(R_SCALE, 0.16 + diff * 0.68 + scalePat(x, y), dit);
  });

  // Heavy coiled serpent torso + ribbed cream belly scutes
  const spBody = renderPart(38, 86, 122, 150, (x, y) => {
    const main = ell(x, y, 76, 118, 33, 21, -0.05);
    const coil = ell(x, y, 73, 134, 28, 10.5, 0.02);
    const chest = ell(x, y, 92, 108, 18, 17, -0.35);
    return smin(smin(main, coil, 4.5), chest, 6.0);
  }, (x, y, d, diff, dit) => {
    if (y > 116 && y < 134 && x > 54 && x < 105) {
      const rib = (Math.abs((x - 54) % 8.5) < 1.2) ? -0.22 : 0.08;
      return shade(R_BELLY, 0.30 + diff * 0.62 + rib, dit);
    }
    return shade(R_SCALE, 0.22 + diff * 0.68 + scalePat(x, y), dit);
  });

  // Builder for neck + horned dragon head + dorsal spines
  function buildNeckHead(p0, p1, p2, dim, open) {
    const pts = curvePts(p0, p1, p2, 10);
    const rs = [10.5, 9.8, 9.0, 8.2, 7.6, 7.2, 6.8, 6.6, 6.4, 6.0, 5.5];
    const [hx, hy] = p2;
    const x0 = Math.min(p0[0], p1[0], hx) - 24, x1 = Math.max(p0[0], p1[0], hx) + 34;
    const y0 = Math.min(p0[1], p1[1], hy) - 24, y1 = Math.max(p0[1], p1[1], hy) + 22;
    return renderPart(x0, y0, x1, y1, (x, y) => {
      let d = tubeSDF(x, y, pts, rs);
      // Dorsal spines along neck
      for (const idx of [2, 4, 6]) {
        const [sx, sy] = pts[idx];
        d = Math.min(d, cap(x, y, sx - 3, sy - 2, sx - 13, sy - 6, 3.6, 0.7));
      }
      // Horned dragon head + jaw
      const cr = ell(x, y, hx + 4, hy, 12.2, 8.6, 0.08);
      const sn = cap(x, y, hx + 8, hy - 1, hx + 25, hy + 1, 6.6, 3.8);
      const jw = cap(x, y, hx + 7, hy + (open ? 8 : 5), hx + 23, hy + (open ? 10 : 6), 4.0, 2.5);
      const horn1 = cap(x, y, hx - 2, hy - 5, hx - 14, hy - 14, 3.2, 0.7);
      const horn2 = cap(x, y, hx + 4, hy - 6, hx - 6, hy - 16, 2.8, 0.7);
      d = smin(d, smin(smin(cr, sn, 2.8), jw, open ? 0.5 : 1.5), 3.0);
      return Math.min(d, horn1, horn2);
    }, (x, y, d, diff, dit) => {
      // Aqua dorsal fins & horns
      if (x < hx - 1 && y < hy - 4 && Math.hypot(x - hx, y - hy) > 8) return shade(R_FIN, 0.28 + diff * 0.68, dit);
      // Check neck spines
      for (const idx of [2, 4, 6]) {
        const [sx, sy] = pts[idx];
        if (x < sx - 4 && Math.hypot(x - (sx - 10), y - (sy - 4)) < 6) return shade(R_FIN, 0.26 + diff * 0.66, dit);
      }
      // Jaw slit / white fangs
      if (x > hx + 11 && x < hx + 26 && y > hy + 2.2 && y < hy + (open ? 8.5 : 4.8)) {
        if (x === hx + 21 && y < hy + 5) return EYE_W;
        return OUT_D;
      }
      // Belly throat plates on underside of neck
      if (y > p2[1] + 5 && x > p0[0] - 4 && x < hx + 6) return shade(R_BELLY, (dim ? 0.16 : 0.28) + diff * 0.62, dit);
      return shade(R_SCALE, (dim ? 0.12 : 0.24) + diff * (dim ? 0.54 : 0.68) + scalePat(x, y), dit);
    });
  }

  const hBack = buildNeckHead([76, 102], [68, 66], [84, 34], true, false);
  const hTop = buildNeckHead([86, 104], [96, 68], [108, 42], false, true);
  const hLow = buildNeckHead([96, 112], [116, 106], [122, 88], false, false);

  function blit(sp, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp, bx = x0 + (dx | 0), by = y0 + (dy | 0);
    for (let j = 0; j < h; j++) {
      const ty = by + j; if (ty < 0 || ty >= S) continue;
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) { const c = px[srow + i]; if (!c) continue; const tx = bx + i; if (tx >= 0 && tx < S) data[drow + tx] = c; }
    }
  }
  const plot = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; };
  function drawHeadFX(hx, hy, dx, dy, tongueOn) {
    const ex = hx + 10 + dx, ey = hy - 3 + dy;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_Y));
    if (tongueOn) {
      for (let i = 0; i < 11; i++) {
        const tx = hx + 25 + dx + i, ty = hy + 4 + dy + (i > 5 ? 1 : 0);
        plot(tx, ty, i > 7 ? TONGUE_H : TONGUE);
        if (i === 9 || i === 10) { plot(tx, ty - 2, TONGUE); plot(tx, ty + 2, TONGUE); }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const dx0 = Math.round(Math.sin(a + 2.1) * 3.5), dy0 = Math.round(Math.cos(a + 2.1) * 2.5);
    const dx1 = Math.round(Math.sin(a) * 4.0), dy1 = Math.round(Math.cos(a) * 2.5);
    const dx2 = Math.round(Math.sin(a + 4.2) * 3.8), dy2 = Math.round(Math.cos(a + 4.2) * 2.2);

    blit(spTail, Math.round(Math.sin(a + 1.0) * 2.0), 0);
    blit(spBody, 0, 0);
    blit(hBack, dx0, dy0); drawHeadFX(84, 34, dx0, dy0, t >= 26 && t <= 36);
    blit(hTop, dx1, dy1); drawHeadFX(108, 42, dx1, dy1, t >= 2 && t <= 14);
    blit(hLow, dx2, dy2); drawHeadFX(122, 88, dx2, dy2, t >= 15 && t <= 25);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydra_hi;
},
function(){
const medusa_hi = (() => {
  // メデューサ　12fps・48コマ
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
  const R_SNAKE = mkRamp(["#0e2b26", "#133d33", "#1e6e4e", "#38a668", "#5ec778", "#8ee694"], 9);
  const R_BELLY = mkRamp(["#39472f", "#5e704c", "#92aa68", "#bed186", "#e2f0a8"], 7);
  const R_SKIN = mkRamp(["#5f6885", "#8893b0", "#b2bdd4", "#d6deed", "#eef2fa", "#fcfdff"], 9);
  const R_DRAPE = mkRamp(["#2f1236", "#592059", "#85317d", "#b54ea8", "#db78cc"], 8);
  const R_GOLD = mkRamp(["#6e4312", "#b87a1c", "#f0b932", "#ffe570"], 6);
  const OUT_D = hex("#181226"), OUT_M = hex("#2f2442"), OUT_L = hex("#584c70");
  const EYE_G = hex("#ffd83b"), TONGUE = hex("#ff3b52"), EYE_W = hex("#fffef0");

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
    return Math.hypot(fx - 0.5, fy - 0.35) > 0.5 ? -0.16 : 0.06;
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
        out[idx] = bot ? OUT_D : (top && (y0 + j) < 76 ? OUT_L : OUT_M);
      }
    }
    return { x0: x0 - 1, y0: y0 - 1, w, h, px: out };
  }

  // Coiled emerald serpent lower body with smooth S-sweep & pale striped belly
  const tailPts = [[88, 92], [88, 108], [84, 126], [62, 137], [38, 132], [28, 114], [36, 98]];
  const tailRs = [13.5, 14.5, 14.0, 12.2, 9.6, 6.2, 2.2];
  const spTail = renderPart(18, 86, 112, 152, (x, y) => {
    const t = tubeSDF(x, y, tailPts, tailRs);
    const loop = ell(x, y, 76, 135, 34, 13.0, -0.02);
    return smin(t, loop, 4.0);
  }, (x, y, d, diff, dit) => {
    if (x > 82 && y > 94 && y < 138 && x < 104) {
      const scute = (Math.abs((y - 94) % 7.5) < 1.2) ? -0.22 : 0.08;
      return shade(R_BELLY, 0.30 + diff * 0.62 + scute, dit);
    }
    return shade(R_SNAKE, 0.22 + diff * 0.68 + scalePat(x, y), dit);
  });

  // Pale gorgon torso & draped magenta halter + golden sash
  const spTorso = renderPart(66, 48, 114, 102, (x, y) => {
    const ch = ell(x, y, 89, 68, 13.5, 12.5, 0.05);
    const w = cap(x, y, 88, 72, 88, 92, 10.2, 12.8);
    const neck = cap(x, y, 89, 58, 91, 48, 5.2, 4.6);
    return smin(smin(ch, w, 4.5), neck, 2.5);
  }, (x, y, d, diff, dit) => {
    if (y > 88) return shade(R_GOLD, 0.34 + diff * 0.62, dit);
    if (y > 66 && y < 89) {
      const fold = Math.sin((x - 89) * 0.52) * 0.14;
      return shade(R_DRAPE, 0.24 + diff * 0.66 + fold, dit);
    }
    return shade(R_SKIN, 0.30 + diff * 0.66, dit);
  });

  const spFarArm = renderPart(94, 56, 132, 86, (x, y) => smin(cap(x, y, 99, 62, 112, 71, 4.6, 3.8), smin(cap(x, y, 112, 71, 124, 68, 3.8, 3.2), ell(x, y, 126, 68, 4.2, 3.4, -0.2), 1.0), 2.0),
    (x, y, d, diff, dit) => shade(R_SKIN, 0.18 + diff * 0.58, dit));

  const spNearArm = renderPart(58, 58, 96, 90, (x, y) => smin(cap(x, y, 78, 63, 68, 74, 5.0, 4.0), smin(cap(x, y, 68, 74, 78, 82, 4.0, 3.4), ell(x, y, 82, 82, 4.4, 3.6, 0.2), 1.0), 2.0),
    (x, y, d, diff, dit) => shade(R_SKIN, 0.32 + diff * 0.66, dit));

  // Head + emerald snake-crown cap
  const spHead = renderPart(70, 20, 114, 56, (x, y) => {
    const cr = ell(x, y, 91, 39, 11.2, 11.6, 0.12);
    const sn = ell(x, y, 102, 40, 2.8, 2.2, 0.2);
    const capH = ell(x, y, 88, 31, 12.2, 8.2, -0.15);
    return Math.min(smin(cr, sn, 1.2), capH);
  }, (x, y, d, diff, dit) => {
    if (y < 32 || (x < 85 && y < 44)) return shade(R_SNAKE, 0.24 + diff * 0.68 + scalePat(x, y), dit);
    if (y > 44.5 && y < 46.2 && x > 95 && x < 101) return OUT_M;
    return shade(R_SKIN, 0.32 + diff * 0.66, dit);
  });

  // Animated hair snakes helper (draws clean integer capsules + outline directly per frame!)
  function drawSnake(sx, sy, ex, ey, dir) {
    const mx = (sx + ex) * 0.5, my = (sy + ey) * 0.5 - 5;
    const pts = curvePts([sx, sy], [mx, my], [ex, ey], 7);
    const colOut = OUT_D, colD = R_SNAKE[2], colM = R_SNAKE[5], colL = R_SNAKE[7];
    for (let i = 0; i < pts.length; i++) {
      const px = Math.round(pts[i][0]), py = Math.round(pts[i][1]);
      const r = i === pts.length - 1 ? 4 : 3;
      for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
        const d = Math.hypot(k, j);
        const tx = px + k, ty = py + j;
        if (tx < 1 || tx >= S - 1 || ty < 1 || ty >= S - 1) continue;
        if (d <= r + 0.9 && d > r - 0.1) data[ty * S + tx] = colOut;
        else if (d <= r - 0.1) data[ty * S + tx] = (k + j < -1) ? colL : (k + j > 1.5 ? colD : colM);
      }
    }
    const hx = Math.round(ex), hy = Math.round(ey);
    if (hx + dir * 2 >= 0 && hx + dir * 2 < S && hy - 1 >= 0 && hy - 1 < S) data[(hy - 1) * S + (hx + dir * 2)] = EYE_G;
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

  const snakesBack = [
    [82, 26, 62, 16, -1, 0.2], [90, 24, 84, 10, 1, 1.8], [98, 28, 120, 18, 1, 3.2]
  ];
  const snakesFront = [
    [76, 31, 48, 29, -1, 0.9], [78, 39, 52, 48, -1, 2.5],
    [94, 28, 122, 34, 1, 4.1], [83, 25, 68, 20, -1, 5.2]
  ];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const hy = Math.round(Math.sin(a) * 2.4);
    const tx = Math.round(Math.sin(a - 0.8) * 2.5);

    blit(spTail, tx, 0);
    for (const [sx, sy, ex, ey, dir, ph] of snakesBack) {
      const ox = Math.sin(a * 2 + ph) * 4.5, oy = Math.cos(a * 2 + ph) * 3.5;
      drawSnake(sx, sy + hy, ex + ox, ey + oy, dir);
    }
    blit(spFarArm, 0, hy);
    blit(spTorso, 0, hy);
    blit(spHead, 0, hy);
    // Glowing yellow gorgon eye
    const ex = 96, ey = 38 + hy;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) plot(ex + i, ey + j, i === 1 && j === -1 ? EYE_W : (i === 0 ? OUT_D : EYE_G));
    blit(spNearArm, 0, hy);
    for (const [sx, sy, ex0, ey0, dir, ph] of snakesFront) {
      const ox = Math.sin(a * 2 + ph) * 4.8, oy = Math.cos(a * 2 + ph) * 3.8;
      drawSnake(sx, sy + hy, ex0 + ox, ey0 + oy, dir);
      if (Math.sin(a * 2 + ph) > 0.55) {
        const fx = Math.round(ex0 + ox) + dir * 5, fy = Math.round(ey0 + oy);
        plot(fx, fy, TONGUE); plot(fx + dir * 2, fy - 1, TONGUE); plot(fx + dir * 2, fy + 1, TONGUE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medusa_hi;
},
function(){
const vampire_hi = (() => {
  // ヴァンパイア　12fps・48コマ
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
  const R_COAT = mkRamp(["#16111f", "#231e30", "#38304d", "#554970", "#796a99"], 8);
  const R_CAPE = mkRamp(["#380a18", "#5d1226", "#941c38", "#cf2f46", "#f05868", "#ff9494"], 9);
  const R_SKIN = mkRamp(["#6e7391", "#989eb8", "#c5cadd", "#e6e9f5", "#fffefe"], 8);
  const R_GOLD = mkRamp(["#6e4a12", "#b88220", "#e6b83e", "#fff08a"], 6);
  const OUT_D = hex("#120d1c"), OUT_M = hex("#261f38"), OUT_L = hex("#4c4266");
  const EYE_R = hex("#ff2e47"), EYE_W = hex("#fffef0");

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

  // Sweeping gothic cape with dramatic high upturned collar & crimson lining
  const capePts = [
    [76, 52], [58, 30], [72, 24], [86, 40], [108, 28], [116, 42], [104, 58],
    [108, 126], [88, 134], [62, 130], [34, 140], [26, 122], [44, 88], [62, 62]
  ];
  const spCape = renderPart(22, 20, 120, 146, (x, y) => polySDF(x, y, capePts),
    (x, y, d, diff, dit) => {
      const outerEdge = d > -5.5 && x < 72 && y > 54;
      const fold = Math.sin((x - 74) * 0.24 + y * 0.05) * 0.16;
      if (outerEdge || (y < 36 && x > 62 && x < 74)) return shade(R_COAT, 0.24 + diff * 0.64, dit);
      return shade(R_CAPE, 0.26 + diff * 0.68 + fold, dit);
    });

  // Tall gothic legs & pointed leather dress boots
  const spLegs = renderPart(66, 98, 114, 152, (x, y) => {
    const l1 = smin(cap(x, y, 78, 102, 76, 138, 6.2, 4.4), ell(x, y, 80, 144, 8.2, 4.4, 0.06), 1.4);
    const l2 = smin(cap(x, y, 95, 102, 98, 138, 6.0, 4.4), ell(x, y, 103, 144, 8.5, 4.4, 0.06), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => shade(R_COAT, (y > 128 ? 0.12 : 0.22) + diff * 0.62, dit));

  // Tailored black Victorian waistcoat, crimson vest accent, crisp white cravat & gold buttons
  const spTorso = renderPart(66, 48, 114, 120, (x, y) => {
    const sh = ell(x, y, 89, 60, 17.5, 10.5, 0.02);
    const w = cap(x, y, 89, 62, 88, 92, 13.0, 10.6);
    const tail = polySDF(x, y, [[75, 92], [102, 92], [104, 115], [90, 112], [72, 116]]);
    return Math.min(smin(sh, w, 4.0), tail);
  }, (x, y, d, diff, dit) => {
    // White cravat + ruby brooch
    if (x > 86 && x < 98 && y > 52 && y < 74) {
      if (Math.hypot(x - 93, y - 59) < 2.6) return shade(R_CAPE, 0.72, dit);
      return shade(R_SKIN, 0.68 + diff * 0.28, dit);
    }
    // Crimson waistcoat V center + gold buttons
    if (x > 84 && x < 99 && y > 68 && y < 94) {
      if (Math.hypot(x - 92, y - 78) < 1.8 || Math.hypot(x - 92, y - 86) < 1.8) return shade(R_GOLD, 0.85, dit);
      return shade(R_CAPE, 0.22 + diff * 0.56, dit);
    }
    if (y > 91 && y < 96) return shade(R_GOLD, 0.52 + diff * 0.42, dit);
    return shade(R_COAT, 0.22 + diff * 0.66, dit);
  });

  // Dramatic raised right hand inside dark cuff sleeve
  const spArm = renderPart(58, 52, 114, 96, (x, y) => {
    const u = cap(x, y, 76, 62, 69, 80, 6.8, 5.8);
    const f = cap(x, y, 69, 80, 86, 82, 5.8, 4.8);
    const h = ell(x, y, 91, 82, 4.8, 3.8, -0.2);
    return smin(smin(u, f, 2.2), h, 1.2);
  }, (x, y, d, diff, dit) => x > 84 ? shade(R_SKIN, 0.34 + diff * 0.64, dit) : shade(R_COAT, 0.24 + diff * 0.66, dit));

  // Pale aristocratic head with sharp swept widow's-peak hair & pointed ear
  const spHead = renderPart(72, 16, 114, 56, (x, y) => {
    const cr = ell(x, y, 91, 38, 11.4, 12.0, 0.12);
    const hair = polySDF(x, y, [[78, 36], [79, 24], [88, 18], [100, 21], [105, 31], [98, 30], [92, 34], [85, 30], [82, 42]]);
    const ear = cap(x, y, 81, 38, 74, 34, 2.6, 0.8);
    return Math.min(smin(cr, ear, 1.0), hair);
  }, (x, y, d, diff, dit) => {
    if (y < 32 || (x < 85 && y < 42)) return shade(R_COAT, 0.20 + diff * 0.68, dit);
    if (y > 44.5 && y < 46.2 && x > 92 && x < 101) return OUT_D;
    if ((x === 98 || x === 94) && y >= 45 && y <= 48) return EYE_W;
    return shade(R_SKIN, 0.34 + diff * 0.64, dit);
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
    const bob = Math.round(Math.sin(a) * 2.0);
    const wave = Math.sin(a * 2);
    const blink = t >= 34 && t <= 37;

    // Billowing cape bottom rows shear dynamically in wind!
    const { x0, y0, w, h, px } = spCape;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 35) / 85), 1.6) * wave * 5.0);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[srow + i]; if (!c) continue;
        const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    blit(spLegs, 0, 0);
    blit(spTorso, 0, bob);
    blit(spHead, 0, bob);
    // Crimson eyes
    const ey = 38 + bob;
    if (blink) {
      for (let i = -2; i <= 2; i++) { plot(97 + i, ey + 1, OUT_D); plot(89 + i, ey + 1, OUT_D); }
    } else {
      for (const ex of [97, 89]) {
        for (let i = -1; i <= 1; i++) { plot(ex + i, ey, EYE_R); plot(ex + i, ey - 1, OUT_D); }
        plot(ex + 1, ey, EYE_W);
      }
    }
    blit(spArm, 0, bob);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vampire_hi;
},
function(){
const lich_hi = (() => {
  // リッチ　12fps・48コマ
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
  const R_ROBE = mkRamp(["#181024", "#2d1942", "#4a286e", "#6d3da1", "#9660cc", "#bc8ee8"], 10);
  const R_GOLD = mkRamp(["#5c3510", "#995e1a", "#cf9023", "#f2bd35", "#ffe778", "#fff7c2"], 8);
  const R_BONE = mkRamp(["#4f506b", "#7c7c99", "#a9abc4", "#d1d4e6", "#eef0f8", "#fffef7"], 9);
  const OUT_D = hex("#130c1f"), OUT_M = hex("#281940"), OUT_L = hex("#513578");
  const FL_0 = hex("#1144b8"), FL_1 = hex("#2c8eff"), FL_2 = hex("#88e2ff"), FL_3 = hex("#ffffff"), RUBY = hex("#d92653");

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

  // Flowing tattered regal purple sorcerer robe + gold trim + collar mantle
  const robePts = [
    [62, 62], [82, 54], [104, 62], [116, 124], [102, 134],
    [94, 122], [84, 138], [72, 126], [58, 140], [46, 126], [38, 134], [48, 96]
  ];
  const spRobe = renderPart(34, 50, 120, 146, (x, y) => polySDF(x, y, robePts),
    (x, y, d, diff, dit) => {
      // Gold ornate collar & central stole strip
      const stole = Math.abs(x - 86) < 4.5 && y > 62 && y < 126;
      const collar = y > 58 && y < 68 && x > 62 && x < 106;
      const hemGold = y > 118 && d > -5.5;
      if (stole || collar || hemGold) {
        if (Math.hypot(x - 86, y - 64) < 3.0) return RUBY;
        return shade(R_GOLD, 0.34 + diff * 0.62, dit);
      }
      const fold = Math.sin((x - 78) * 0.28) * 0.18;
      return shade(R_ROBE, 0.24 + diff * 0.68 + fold, dit);
    });

  // Wide tattered sleeves + skeletal bony hands
  const spFarArm = renderPart(96, 62, 132, 98, (x, y) => smin(polySDF(x, y, [[99, 64], [116, 70], [118, 90], [102, 84]]), ell(x, y, 120, 79, 5.4, 4.2, 0.2), 1.5),
    (x, y, d, diff, dit) => x > 114 ? shade(R_BONE, 0.28 + diff * 0.64, dit) : shade(R_ROBE, 0.18 + diff * 0.56, dit));

  const spNearArm = renderPart(46, 62, 84, 102, (x, y) => smin(polySDF(x, y, [[66, 64], [52, 82], [62, 96], [76, 82]]), ell(x, y, 64, 92, 5.6, 4.4, -0.2), 1.5),
    (x, y, d, diff, dit) => y > 86 && x > 56 ? shade(R_BONE, 0.32 + diff * 0.66, dit) : shade(R_ROBE, 0.28 + diff * 0.66, dit));

  // Crisp ivory skull head with sunken dark sockets & grinning jaw teeth
  const spSkull = renderPart(66, 26, 110, 66, (x, y) => {
    const cr = ell(x, y, 86, 44, 14.2, 13.0, 0.08);
    const jaw = ell(x, y, 90, 56, 10.2, 6.2, 0.04);
    return smin(cr, jaw, 2.5);
  }, (x, y, d, diff, dit) => {
    // Deep pitch-dark skull eye sockets & nasal cavity
    if (Math.hypot((x - 93) / 4.2, (y - 44) / 3.8) < 1.0 || Math.hypot((x - 81) / 3.6, (y - 44) / 3.8) < 1.0) return OUT_D;
    if (Math.hypot((x - 88) / 1.8, (y - 49) / 2.2) < 1.0) return OUT_D;
    // Grinning tooth slits
    if (y > 54 && y < 59 && x > 82 && x < 98 && ((x | 0) % 3 === 0 || Math.abs(y - 56.5) < 0.7)) return OUT_D;
    return shade(R_BONE, 0.32 + diff * 0.66, dit);
  });

  // Jagged regal golden crown with ruby jewel
  const crownPts = [[72, 34], [70, 18], [79, 27], [86, 12], [93, 27], [103, 18], [100, 34]];
  const spCrown = renderPart(66, 8, 108, 38, (x, y) => polySDF(x, y, crownPts),
    (x, y, d, diff, dit) => {
      if (Math.hypot(x - 86, y - 28) < 2.8) return RUBY;
      return shade(R_GOLD, 0.36 + diff * 0.64, dit);
    });

  function drawSoulFlame(cx, cy, h, ph) {
    for (let j = -Math.ceil(h); j <= 2; j++) {
      const frac = clamp(1 - (-j / h), 0, 1);
      const sway = Math.sin(ph + j * 0.45) * (1 - frac) * 1.8;
      const rx = 2.6 * Math.sqrt(frac + 0.12);
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i - sway) <= rx) {
          const tx = Math.round(cx + i), ty = Math.round(cy + j);
          if (tx < 0 || tx >= S || ty < 0 || ty >= S) continue;
          const dist = Math.abs(i - sway) / (rx + 0.01);
          data[ty * S + tx] = dist < 0.35 && j > -h * 0.55 ? FL_3 : (frac > 0.5 ? FL_2 : (frac > 0.25 ? FL_1 : FL_0));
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % N, a = (t * Math.PI * 2) / N;
    const bob = Math.round(Math.sin(a) * 4.5);
    const wave = Math.sin(a * 2);

    // Billowing lower robe shear
    const { x0, y0, w, h, px } = spRobe;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + bob; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 42) / 50), 1.5) * wave * 4.0);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[srow + i]; if (!c) continue;
        const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    blit(spFarArm, 0, bob);
    blit(spSkull, 0, bob);
    blit(spCrown, 0, bob);
    // Vivid electric blue flames dancing in dark sockets
    drawSoulFlame(93, 45 + bob, 9.5 + Math.sin(a * 3) * 2.2, a * 3);
    drawSoulFlame(81, 45 + bob, 8.2 + Math.cos(a * 3) * 1.8, a * 3 + 1.5);
    blit(spNearArm, 0, bob);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lich_hi;
},
function(){
const deathknight_hi = (() => {
  // デスナイト　12fps・48コマ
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
  const R_ARMOR = mkRamp(["#120e1a", "#232030", "#3a354d", "#5c5578", "#847ba6", "#b2aad1"], 9);
  const R_CAPE = mkRamp(["#380a16", "#5a1122", "#8f1b33", "#c92b40", "#eb525e", "#ff8c8c"], 8);
  const OUT_D = hex("#0f0b17"), OUT_M = hex("#262038"), OUT_L = hex("#524970");
  const EYE_R = hex("#ff293b"), EYE_O = hex("#ff8547"), EYE_W = hex("#fff4a8");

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

  // Torn billowing crimson cape
  const capePts = [
    [66, 56], [84, 56], [70, 118], [58, 134], [52, 120], [42, 138], [32, 124], [24, 130], [34, 96], [52, 68]
  ];
  const spCape = renderPart(20, 52, 90, 144, (x, y) => polySDF(x, y, capePts),
    (x, y, d, diff, dit) => shade(R_CAPE, 0.26 + diff * 0.68 + Math.sin((x - 50) * 0.28) * 0.16, dit));

  // Heavy obsidian greaves & armored sabatons
  const spLegs = renderPart(58, 96, 118, 152, (x, y) => {
    const l1 = smin(cap(x, y, 72, 102, 68, 136, 9.2, 6.8), ell(x, y, 72, 143, 10.6, 5.2, 0.05), 1.4);
    const l2 = smin(cap(x, y, 96, 102, 100, 136, 8.8, 6.6), ell(x, y, 105, 143, 10.8, 5.2, 0.05), 1.4);
    return Math.min(l1, l2);
  }, (x, y, d, diff, dit) => {
    const knee = (Math.abs(y - 118) < 2.2) ? 0.28 : 0;
    const edge = (d > -2.2) ? 0.16 : 0;
    return shade(R_ARMOR, 0.22 + diff * 0.68 + knee + edge, dit);
  });

  // Broad gothic spiked breastplate + waist tassets + crimson core crack
  const spTorso = renderPart(56, 50, 120, 108, (x, y) => {
    const bp = polySDF(x, y, [[64, 56], [108, 56], [112, 76], [99, 98], [72, 98], [62, 78]]);
    const rSh = ell(x, y, 109, 64, 10.5, 9.5, 0.25);
    const spR = cap(x, y, 114, 59, 124, 46, 3.8, 0.8);
    return Math.min(smin(bp, rSh, 2.0), spR);
  }, (x, y, d, diff, dit) => {
    // Glowing crimson V-emblem on chest
    const em = Math.abs(y - (74 + Math.abs(x - 89) * 0.42)) < 2.0 && x > 76 && x < 102;
    if (em) return EYE_R;
    // Belt band & panel bevels
    if (y > 90 && y < 95) return shade(R_ARMOR, 0.62, dit);
    const bevel = d > -2.4 ? 0.20 : 0;
    return shade(R_ARMOR, 0.24 + diff * 0.66 + bevel, dit);
  });

  // Far gauntlet arm
  const spFarArm = renderPart(98, 62, 134, 118, (x, y) => {
    const u = cap(x, y, 108, 70, 116, 90, 7.6, 6.2);
    const f = cap(x, y, 116, 90, 119, 108, 6.6, 5.8);
    return smin(smin(u, f, 2.0), ell(x, y, 119, 111, 7.2, 6.2), 1.4);
  }, (x, y, d, diff, dit) => shade(R_ARMOR, 0.14 + diff * 0.56 + (d > -2.2 ? 0.14 : 0), dit));

  // Sweeping horned obsidian helm + crimson crest plume + dark T-visor
  const spHelm = renderPart(46, 12, 126, 64, (x, y) => {
    const helm = polySDF(x, y, [[68, 56], [68, 34], [84, 24], [102, 28], [108, 42], [101, 58], [80, 58]]);
    const h1 = cap(x, y, 73, 33, 52, 15, 5.0, 0.9);
    const h2 = cap(x, y, 97, 32, 118, 17, 4.8, 0.9);
    const plume = polySDF(x, y, [[75, 27], [60, 17], [84, 22]]);
    return Math.min(smin(helm, plume, 1.0), h1, h2);
  }, (x, y, d, diff, dit) => {
    if (y < 28 && x > 58 && x < 85 && y < 26 + (74 - x) * 0.1) return shade(R_CAPE, 0.34 + diff * 0.64, dit);
    // Dark menacing T-visor slit
    if ((y >= 40 && y <= 45 && x >= 82 && x <= 106) || (x >= 94 && x <= 98 && y >= 42 && y <= 55)) return OUT_D;
    return shade(R_ARMOR, 0.26 + diff * 0.68 + (d > -2.2 ? 0.18 : 0), dit);
  });

  // Massive spiked foreground pauldron & armored gauntlet
  const spNearArm = renderPart(32, 42, 88, 122, (x, y) => {
    const paul = ell(x, y, 60, 64, 15.5, 11.8, -0.2);
    const s1 = cap(x, y, 48, 57, 36, 45, 4.4, 0.8);
    const s2 = cap(x, y, 62, 54, 62, 40, 4.2, 0.8);
    const u = cap(x, y, 56, 70, 52, 90, 8.8, 7.2);
    const f = cap(x, y, 52, 90, 60, 108, 7.6, 6.4);
    const fist = ell(x, y, 64, 112, 8.0, 6.8, 0.15);
    return Math.min(smin(smin(paul, u, 2.2), smin(f, fist, 1.4), 2.2), s1, s2);
  }, (x, y, d, diff, dit) => shade(R_ARMOR, 0.26 + diff * 0.68 + (d > -2.2 ? 0.18 : 0), dit));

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
    const breath = Math.round(-Math.sin(a) * 2.2);
    const wave = Math.sin(a * 2);

    const { x0, y0, w, h, px } = spCape;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j + breath; if (ty < 0 || ty >= S) continue;
      const shift = Math.round(Math.pow(Math.max(0, (j - 20) / 68), 1.5) * wave * 5.0);
      const drow = ty * S, srow = j * w;
      for (let i = 0; i < w; i++) {
        const c = px[srow + i]; if (!c) continue;
        const tx = x0 + i + shift; if (tx >= 0 && tx < S) data[drow + tx] = c;
      }
    }
    blit(spLegs, 0, 0);
    blit(spFarArm, 0, breath);
    blit(spTorso, 0, breath);
    blit(spHelm, 0, breath);
    // Glowing blazing eyes in visor slit
    const glow = Math.sin(a * 2) > 0.15 ? EYE_W : EYE_O;
    for (const ex of [89, 101]) {
      plot(ex - 1, 42 + breath, EYE_R); plot(ex, 42 + breath, glow); plot(ex + 1, 42 + breath, EYE_R);
      plot(ex, 43 + breath, EYE_R);
    }
    blit(spNearArm, 0, breath);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deathknight_hi;
}
]);
