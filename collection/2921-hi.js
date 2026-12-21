window.pixelBatch("2921-hi",[
function(){
const doubledecker_hi = (() => {
  // 二階建てバス　12fps・48コマ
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

  const R_RED   = makeRamp(["#590e1c", "#961826", "#cf2531", "#f24844", "#ff9180", "#ffdcd4"], 12);
  const R_CRM   = makeRamp(["#c9c0a9", "#f5eed9", "#ffffff"], 6);
  const R_GLASS = makeRamp(["#1a2742", "#2f5d8f", "#5bb0ed", "#c2ecff", "#ffffff"], 10);
  const R_TIRE  = makeRamp(["#161824", "#282c3d", "#454c61"], 6);
  const R_STEEL = makeRamp(["#69758f", "#a6b5cc", "#e3ebf5"], 6);
  const OUT_D = hex("#1b1019"), COL_Y = hex("#ffef8c");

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

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bounce = Math.sin(ph * 2) * 2.4;
    const by = 29 + Math.round(bounce);
    const spin = ph * 1;

    // 1. Tall vivid red double-decker bus body (no text)
    rbox(20, by, 123, 94, 9, (u, v, x, y, d) => {
      if (v < 0.08) return shade(R_RED, 0.94 - v * 2.2, d);
      if (y >= by + 43 && y <= by + 47) return shade(R_CRM, y === by + 43 ? 0.95 : 0.65, d);
      if (v > 0.88) return shade(R_RED, 0.22, d);
      const seam = (x === 45 || x === 117) && v > 0.5 && v < 0.88;
      return shade(R_RED, clamp(0.76 - v * 0.36 + (u > 0.88 && v < 0.5 ? 0.12 : 0) - (seam ? 0.18 : 0), 0.1, 0.96), d);
    });

    // Upper-deck 5 blue-tinted glossy panes
    for (let k = 0; k < 5; k++) {
      const wx = 27 + k * 23;
      const w = k === 4 ? 17 : 19;
      rbox(wx, by + 13, w, 23, 3, (u, v, x, y, d) => {
        if (u < 0.08 || u > 0.92 || v < 0.08 || v > 0.92) return R_GLASS[0];
        const glint = Math.abs((u - 0.3) + (v - 0.25) * 0.6) < 0.14;
        if (glint) return R_GLASS[9];
        return shade(R_GLASS, 0.72 - v * 0.45, d);
      });
    }

    // Lower-deck open rear boarding entrance + chrome handrail pole
    rbox(25, by + 52, 18, 39, 2, (u, v, x, y, d) => {
      if (x >= 31 && x <= 33) return shade(R_STEEL, 0.9 - (x - 31) * 0.25, d);
      return shade(R_GLASS, 0.1 + v * 0.08, d);
    });
    // Lower-deck passenger panes & front driver windscreen
    for (let k = 0; k < 3; k++) {
      rbox(50 + k * 23, by + 54, 19, 21, 3, (u, v, x, y, d) => {
        if (u < 0.08 || u > 0.92 || v < 0.08 || v > 0.92) return R_GLASS[0];
        const glint = Math.abs((u - 0.3) + (v - 0.25) * 0.6) < 0.14;
        return glint ? R_GLASS[9] : shade(R_GLASS, 0.72 - v * 0.45, d);
      });
    }
    rbox(121, by + 54, 20, 23, 3, (u, v, x, y, d) => {
      const glint = u > 0.38 && v < 0.42;
      return glint ? R_GLASS[9] : shade(R_GLASS, 0.66 - v * 0.48, d);
    });

    // Front chrome radiator grille, bumper & warm headlight
    rbox(134, by + 80, 12, 9, 2, (u, v, x, y, d) => shade(R_STEEL, 0.72 - v * 0.35, d));
    rbox(135, by + 82, 8, 5, 1, () => COL_Y);
    rbox(125, by + 91, 23, 5, 2, (u, v, x, y, d) => shade(R_STEEL, 0.92 - v * 0.5, d));
    commit(OUT_D);

    // 2. Spinning front & rear rubber tires with chrome hubcaps
    for (const wx of [50, 116]) {
      ell(wx, 123, 16.5, 16.5, (nx, ny, nd, x, y, d) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.68) return shade(R_TIRE, Math.sin(ang * 8) > 0.28 ? 0.92 : 0.22, d);
        if (nd > 0.34) return shade(R_TIRE, 0.26 - ny * 0.14, d);
        if (nd > 0.12) return shade(R_STEEL, Math.cos(ang * 4) > 0.1 ? 0.94 : 0.42, d);
        return shade(R_RED, 0.55 - ny * 0.2, d);
      });
      commit(OUT_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doubledecker_hi;
},
function(){
const limousine_hi = (() => {
  // リムジン　12fps・48コマ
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

  const R_BLK   = makeRamp(["#11121c", "#1c2030", "#2f364d", "#4b5573", "#7987a8"], 10);
  const R_SILV  = makeRamp(["#697896", "#a4b6d4", "#d9e5f7", "#ffffff"], 8);
  const R_GLASS = makeRamp(["#191e2e", "#2d3b59", "#4f658f", "#9cb4db"], 8);
  const OUT_D = hex("#0f0f1a"), COL_Y = hex("#fff096"), COL_R = hex("#e33a40");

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
    const cy = 86;
    const spin = ph * 4;
    const shineX = 152 - ((t * 4.4) % 168);

    // 1. Stretched glossy black limousine chassis facing right
    poly([
      [13, cy + 0], [24, cy - 2], [32, cy - 17], [106, cy - 17],
      [121, cy - 2], [149, cy + 0], [151, cy + 15], [142, cy + 17], [15, cy + 17]
    ], (u, v, x, y, d) => {
      const dy = y - cy;
      const dist = Math.abs((x + dy * 1.1) - shineX);
      // Sweeping glossy white sheen band gliding front -> back
      if (dist < 4.5 && dy < 15) return R_SILV[7];
      if (dist < 9.5 && dy <= -10) return shade(R_SILV, 0.72, d);
      // Silver chrome side beltline trim
      if (dy >= 4 && dy <= 6 && x >= 17 && x <= 145) return shade(R_SILV, dy === 4 ? 0.92 : 0.45, d);
      // Tinted dark passenger panes with crisp B/C pillars
      if (dy >= -13 && dy <= -2 && x >= 35 && x <= 110) {
        if ((x >= 55 && x <= 57) || (x >= 81 && x <= 83) || (x >= 96 && x <= 98)) return R_BLK[0];
        return shade(R_GLASS, dist < 11 ? 0.95 : clamp(0.62 - (dy + 13) * 0.04, 0.12, 0.92), d);
      }
      if (dy <= -15) return shade(R_BLK, 0.85, d);
      if (dy >= 12) return shade(R_BLK, 0.14, d);
      return shade(R_BLK, clamp(0.58 - v * 0.38 + (dist < 10 ? 0.28 : 0), 0.1, 0.92), d);
    });
    // Taillight, headlight & chrome bumpers
    for (let y = cy + 3; y <= cy + 7; y++) {
      lyr[y * S + 15] = 1; tmp[y * S + 15] = COL_R;
      lyr[y * S + 16] = 1; tmp[y * S + 16] = COL_R;
      lyr[y * S + 147] = 1; tmp[y * S + 147] = COL_Y;
      lyr[y * S + 148] = 1; tmp[y * S + 148] = R_SILV[7];
    }
    for (let y = cy + 14; y <= cy + 16; y++) {
      for (let x = 13; x <= 22; x++) { lyr[y * S + x] = 1; tmp[y * S + x] = R_SILV[5]; }
      for (let x = 138; x <= 150; x++) { lyr[y * S + x] = 1; tmp[y * S + x] = R_SILV[5]; }
    }
    commit(OUT_D);

    // 2. Gleaming silver spoked alloy wheels (stretched wheelbase)
    for (const wx of [33, 125]) {
      ell(wx, cy + 17, 13.5, 13.5, (nx, ny, nd, x, y, d) => {
        if (nd > 0.56) return shade(R_BLK, 0.24 - ny * 0.12, d);
        if (nd < 0.12) return shade(R_BLK, 0.45, d);
        const ang = Math.atan2(ny, nx) - spin;
        return shade(R_SILV, Math.cos(ang * 5) > 0.15 ? 0.96 : 0.35, d);
      });
      commit(OUT_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return limousine_hi;
},
function(){
const sidecar_hi = (() => {
  // サイドカー付きバイク　12fps・48コマ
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

  const R_GRN   = makeRamp(["#10291e", "#1d4a32", "#31734a", "#5ca16d", "#a6d1a4"], 10);
  const R_LEATH = makeRamp(["#3e2212", "#6e3e20", "#a66638", "#d4945e"], 8);
  const R_STEEL = makeRamp(["#262b38", "#505a70", "#95a5bd", "#dce6f5", "#ffffff"], 10);
  const R_GLASS = makeRamp(["#367dc4", "#8fd4fa", "#e6faff"], 6);
  const R_YELL  = makeRamp(["#ebb830", "#ffed8a", "#ffffff"], 6);
  const OUT_D = hex("#131718");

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
    const bob = Math.sin(ph * 4) * 1.6;
    const spin = ph * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd, x, y, d) => {
        if (nd > 0.60) return shade(R_STEEL, 0.16 - ny * 0.1, d);
        if (nd < 0.16) return shade(R_STEEL, 0.62 - ny * 0.25, d);
        const ang = Math.atan2(ny, nx) - spin;
        return Math.abs(Math.sin(ang * 4)) < 0.16 ? shade(R_STEEL, 0.78, d) : shade(R_STEEL, 0.08, d);
      });
      commit(OUT_D);
    };

    // 1. Far-side motorcycle rear & front spoked wheels
    drawWheel(36, 105, 18.5);
    drawWheel(125, 105, 18.5);

    // 2. Classic frame, finned engine block & chrome exhaust pipe
    cap(36, 95 + bob, 107, 82 + bob, 5.0, (u, r, dx, dy, x, y, d) => shade(R_GRN, 0.35 - dy * 0.08, d));
    ell(70, 93 + bob, 14, 10.5, (nx, ny, nd, x, y, d) => {
      const fin = (Math.floor(ny * 10) & 1) ? -0.18 : 0;
      return shade(R_STEEL, clamp(0.75 - ny * 0.35 + fin, 0.1, 0.96), d);
    });
    cap(45, 100 + bob, 100, 100 + bob, 4.0, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.92 - dy * 0.16, d));
    commit(OUT_D);

    // 3. Green fuel tank, brown leather saddle, fork, handlebars & round headlight
    ell(86, 66 + bob, 19.5, 11, (nx, ny, nd, x, y, d) => shade(R_GRN, 0.88 - ny * 0.45 - Math.abs(nx) * 0.15, d));
    ell(54, 68 + bob, 16.5, 6.8, (nx, ny, nd, x, y, d) => shade(R_LEATH, 0.82 - ny * 0.42, d));
    cap(105, 57 + bob, 125, 102 + bob, 4.0, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.82 - dx * 0.12, d));
    cap(95, 48 + bob, 109, 59 + bob, 3.6, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.65 - dy * 0.12, d));
    ell(128, 66 + bob, 9.5, 9.5, (nx, ny, nd, x, y, d) => nx > 0.15 ? shade(R_YELL, 0.6 + glow * 0.4, d) : shade(R_STEEL, 0.68 - ny * 0.3, d));
    commit(OUT_D);

    if (glow > 0.3) {
      ell(142, 66 + bob, 9, 7.5, (nx, ny, nd, x, y, d) => {
        if (d > glow * 0.72) return 0;
        return shade(R_YELL, 0.82 - nd * 0.35, d);
      });
      commit(0);
    }

    // 4. Streamlined canoe-shaped forest-green sidecar tub on near side
    cap(66, 109 + bob, 96, 109 + bob, 3.2, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.65 - dy * 0.1, d));
    poly([
      [32, 84 + bob], [70, 84 + bob], [77, 91 + bob], [116, 93 + bob],
      [128, 102 + bob], [118, 112 + bob], [36, 112 + bob], [27, 100 + bob]
    ], (u, v, x, y, d) => {
      if (Math.abs(y - (95 + bob)) < 1.8 && x >= 34 && x <= 114) return shade(R_GRN, 0.96, d);
      return shade(R_GRN, clamp(0.86 - v * 0.68, 0.08, 0.96), d);
    });
    // Sidecar brown seat edge & curved glass windscreen
    poly([[48, 84 + bob], [66, 84 + bob], [64, 77 + bob], [50, 77 + bob]], (u, v, x, y, d) => shade(R_LEATH, 0.84 - v * 0.45, d));
    poly([[77, 89 + bob], [86, 75 + bob], [96, 82 + bob], [89, 91 + bob]], (u, v, x, y, d) => shade(R_GLASS, 0.92 - v * 0.55, d));
    commit(OUT_D);

    // 5. Near-side sidecar spoked wheel
    drawWheel(77, 118, 16.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sidecar_hi;
},
function(){
const cruiseship_hi = (() => {
  // 豪華客船　12fps・48コマ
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

  const R_BLUE  = makeRamp(["#0f2d6e", "#1d57b5", "#3489e0", "#7bc2ff"], 10);
  const R_WHITE = makeRamp(["#7c91b5", "#b2c4de", "#dfe9f7", "#ffffff"], 8);
  const R_RED   = makeRamp(["#691421", "#b02532", "#e33f44", "#ff7f75"], 8);
  const R_SMOKE = makeRamp(["#aebed4", "#d1deed", "#edf3fa", "#ffffff"], 8);
  const R_DARK  = makeRamp(["#222c45", "#435275"], 4);
  const OUT_D = hex("#14182c"), OUT_S = hex("#7f94b8"), COL_Y = hex("#ffe675");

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
    const bob = Math.sin(ph) * 2.0;
    const sy = Math.round(104 + bob);

    // 1. Rising pale white steam puffs from the large red funnel
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const p = u / 0.85;
      const px = 63 - p * 24;
      const py = sy - 58 - p * 28;
      const rad = 5.6 + p * 6.5;
      if (py - rad >= 10) {
        ell(px, py, rad, rad * 0.78, (nx, ny, nd, x, y, d) => shade(R_SMOKE, clamp(0.68 - ny * 0.36 - nx * 0.14, 0.12, 0.99), d));
        commit(OUT_S);
      }
    }

    // 2. Large red funnel with white band & dark cap
    poly([[56, sy - 54], [80, sy - 54], [84, sy - 34], [52, sy - 34]], (u, v, x, y, d) => {
      if (v < 0.24) return shade(R_DARK, 0.75 - u * 0.5, d);
      if (v > 0.34 && v < 0.48) return shade(R_WHITE, 0.95 - u * 0.25, d);
      return shade(R_RED, 0.86 - u * 0.52, d);
    });
    commit(OUT_D);

    // 3. Multi-tier stacked white passenger decks
    rbox(34, sy - 39, 65, 13, 2, (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.42, d));
    rbox(28, sy - 28, 84, 13, 2, (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.42, d));
    rbox(21, sy - 17, 106, 15, 2, (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.42, d));
    commit(OUT_D);

    // Twinkling rows of cabin lights on all three tiers
    const drawRow = (x0, x1, py, step, seed) => {
      for (let x = x0; x <= x1; x += step) {
        const blink = Math.sin(ph * 2 + x * 0.35 + seed);
        const col = blink > 0.35 ? COL_Y : blink > -0.2 ? R_BLUE[6] : R_DARK[0];
        for (let dy = 0; dy < 4; dy++) {
          data[(py + dy) * S + x] = col;
          data[(py + dy) * S + x + 1] = col;
          data[(py + dy) * S + x + 2] = col;
        }
      }
    };
    drawRow(40, 92, sy - 35, 8, 0.2);
    drawRow(34, 100, sy - 24, 8, 1.4);
    drawRow(28, 118, sy - 13, 8, 2.7);
    // Bridge visor pane
    for (let y = sy - 24; y <= sy - 20; y++) {
      for (let x = 96; x <= 108; x++) data[y * S + x] = y < sy - 22 ? R_BLUE[8] : R_DARK[0];
    }

    // 4. Royal blue lower hull curving to sharp right bow + portholes
    poly([
      [17, sy - 4], [140, sy - 6], [149, sy - 2],
      [131, sy + 22], [26, sy + 22], [19, sy + 11]
    ], (u, v, x, y, d) => {
      const stripe = v > 0.14 && v < 0.20;
      if (stripe) return shade(R_WHITE, 0.9, d);
      return shade(R_BLUE, clamp(0.92 - v * 0.65, 0.1, 0.96), d);
    });
    for (let x = 32; x <= 124; x += 12) {
      const lit = Math.sin(ph * 2 + x * 0.3) > 0;
      ell(x, sy + 8, 2.2, 2.2, () => lit ? COL_Y : R_WHITE[3]);
    }
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cruiseship_hi;
},
function(){
const icebreaker_hi = (() => {
  // 砕氷船　12fps・48コマ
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

  const R_RED   = makeRamp(["#5e131e", "#a8242e", "#db3e3c", "#ff725e", "#ffb8a6"], 12);
  const R_WHITE = makeRamp(["#7a8fad", "#b3c5de", "#e0ebf7", "#ffffff"], 8);
  const R_DARK  = makeRamp(["#1c2438", "#35415e", "#5b6d8f"], 6);
  const R_GLASS = makeRamp(["#22528f", "#5eb8f7", "#d4f2ff"], 6);
  const R_SMOKE = makeRamp(["#b0c0d6", "#dce6f5", "#ffffff"], 6);
  const OUT_D = hex("#1b121c"), OUT_S = hex("#7f94b5"), COL_Y = hex("#ffd452");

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
    src.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const sy = 93;

    // 1. Single rising white smoke puff from funnel
    const u = ((t + 10) % N) / N;
    if (u < 0.85) {
      const p = u / 0.85;
      const sx = 66 - p * 24;
      const py = sy - 44 - p * 28;
      const rad = 6.2 + p * 5.6;
      if (py - rad >= 12) {
        ell(sx, py, rad, rad * 0.8, (nx, ny, nd, x, y, d) => shade(R_SMOKE, clamp(0.75 - ny * 0.35 - nx * 0.15, 0.15, 0.99), d));
        commit(OUT_S);
      }
    }

    // 2. Rear red cargo crane
    rbox(33, sy - 14, 9, 18, 2, (u, v, x, y, d) => shade(R_RED, 0.65 - u * 0.3, d));
    cap(38, sy - 13, 20, sy - 31, 3.4, (u, r, dx, dy, x, y, d) => shade(R_RED, 0.78 - dy * 0.12, d));
    commit(OUT_D);

    // 3. Funnel & mast beacon
    rbox(66, sy - 42, 14, 18, 2, (u, v, x, y, d) => v < 0.28 ? shade(R_DARK, 0.72 - u * 0.45, d) : shade(R_RED, 0.85 - u * 0.45, d));
    cap(93, sy - 36, 93, sy - 55, 2.0, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.65 - dx * 0.2, d));
    ell(93, sy - 56, 3.5, 3.5, () => (t % 12 < 6) ? COL_Y : R_RED[6]);
    commit(OUT_D);

    // 4. Blocky white superstructure bridge cabin
    rbox(60, sy - 22, 49, 26, 3, (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.42, d));
    rbox(71, sy - 38, 33, 18, 3, (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.4, d));
    rbox(78, sy - 33, 24, 9, 1, (u, v, x, y, d) => shade(R_GLASS, v < 0.5 ? 0.9 - u * 0.25 : 0.22, d));
    for (const px of [68, 79, 90, 99]) rbox(px, sy - 14, 6, 5, 1, (u, v, x, y, d) => shade(R_GLASS, 0.8 - v * 0.4, d));
    commit(OUT_D);

    // 5. Heavy rounded red icebreaking bow hull
    poly([
      [24, sy + 0], [111, sy + 0], [139, sy - 5], [144, sy + 7],
      [133, sy + 24], [116, sy + 34], [31, sy + 34], [22, sy + 18]
    ], (u, v, x, y, d) => {
      if (v > 0.76) return shade(R_DARK, 0.45 - (v - 0.76) * 1.4, d);
      if (u > 0.78 && v < 0.48) return shade(R_RED, 0.94 - v * 0.4, d);
      const seam = (v > 0.16 && v < 0.72 && (x % 26 === 0)) ? -0.14 : 0;
      return shade(R_RED, clamp(0.86 - v * 0.65 + seam, 0.1, 0.96), d);
    });
    commit(OUT_D);

    // Pitch upward decisively
    data.fill(0);
    const angle = -0.105 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph) * 3.0);
    const cx = 82, cy = 88;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    for (let y = 6; y < S - 6; y++) {
      const dy = y - (cy + bob);
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const dx = x - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy0 = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy0 >= 0 && sx < S && sy0 < S) {
          const c = src[sy0 * S + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icebreaker_hi;
},
function(){
const venetiangondola_hi = (() => {
  // ゴンドラ舟　12fps・48コマ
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

  const R_HULL = makeRamp(["#11121c", "#212536", "#3d455e", "#697596"], 8);
  const R_SILV = makeRamp(["#5e6c8a", "#9fb0cc", "#dce6f5", "#ffffff"], 8);
  const R_VELV = makeRamp(["#52101d", "#941c2d", "#d4333d", "#ff7870"], 8);
  const R_GOLD = makeRamp(["#7a5010", "#cf9a24", "#ffdb6b"], 6);
  const OUT_D = hex("#10101a");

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

  const cy = 94;
  // Pre-render static gondola body
  poly([[60, cy - 25], [78, cy - 25], [84, cy - 9], [102, cy - 9], [104, cy + 5], [62, cy + 5]], (u, v, x, y, d) => {
    const tuft = (Math.sin(u * 12) * Math.sin(v * 8)) > 0.6 ? -0.14 : 0;
    return shade(R_VELV, clamp(0.88 - v * 0.56 + tuft, 0.1, 0.96), d);
  });
  ell(91, cy - 9, 4.8, 4.8, (nx, ny, nd, x, y, d) => shade(R_GOLD, 0.92 - (nx + ny) * 0.35, d));
  ell(64, cy - 4, 4.2, 4.2, (nx, ny, nd, x, y, d) => shade(R_GOLD, 0.92 - (nx + ny) * 0.35, d));
  commit(OUT_D);

  const hull = [];
  for (let k = 0; k <= 20; k++) {
    const u = k / 20, curve = Math.pow((u - 0.5) * 2, 2);
    hull.push([20 + u * 120, cy - curve * 25]);
  }
  for (let k = 20; k >= 0; k--) {
    const u = k / 20, curve = Math.pow((u - 0.5) * 2, 2);
    hull.push([22 + u * 116, cy + 20 - curve * 29]);
  }
  poly(hull, (u, v, x, y, d) => {
    if (y >= cy + 4 && y <= cy + 6 && x > 48 && x < 116) return shade(R_GOLD, 0.85 - (y - cy - 4) * 0.15, d);
    return shade(R_HULL, clamp(0.85 - v * 0.68, 0.08, 0.95), d);
  });
  commit(OUT_D);

  // Iconic tall toothed silver ferro prow ornament
  poly([
    [133, cy - 20], [142, cy - 20], [144, cy - 42], [151, cy - 47],
    [149, cy - 56], [135, cy - 53], [135, cy - 42], [138, cy - 31]
  ], (u, v, x, y, d) => shade(R_SILV, clamp(0.62 + u * 0.38 - v * 0.18, 0.18, 1.0), d));
  for (const ty of [cy - 40, cy - 33, cy - 26]) {
    for (let dx = 0; dx < 5; dx++) for (let dy = -1; dy <= 1; dy++) {
      const i = (ty + dy) * S + 144 + dx;
      lyr[i] = 1; tmp[i] = dy < 0 ? R_SILV[7] : R_SILV[4];
    }
  }
  commit(OUT_D);

  const staticBuf = new Uint32Array(src);

  return function(frame = 0) {
    src.set(staticBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const glint = 0.5 + 0.5 * Math.sin(ph * 4 + 0.9);
    if (glint > 0.35) {
      const gx = 144, gy = cy - 49;
      const rad = Math.round(3 + glint * 5);
      for (let d = -rad; d <= rad; d++) {
        const col = Math.abs(d) <= 2 ? R_SILV[7] : R_SILV[4];
        src[gy * S + gx + d] = col;
        src[(gy + d) * S + gx] = col;
      }
    }

    data.fill(0);
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 5.0);
    const cx = 82, centerY = 82;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    for (let y = 6; y < S - 6; y++) {
      const dy = y - (centerY + bob);
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const dx = x - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + centerY);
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
return venetiangondola_hi;
},
function(){
const funicular_hi = (() => {
  // 登山ケーブルカー　12fps・48コマ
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

  const R_BLUE  = makeRamp(["#0f357a", "#1a5cb8", "#2d87e3", "#7bc2ff", "#dcf2ff"], 10);
  const R_WHITE = makeRamp(["#8ba0c2", "#c4d4eb", "#edf4fc", "#ffffff"], 8);
  const R_DARK  = makeRamp(["#1a2033", "#323c59", "#657499", "#b3c3db"], 8);
  const R_YELL  = makeRamp(["#f0bc2e", "#ffeb8a", "#ffffff"], 6);
  const OUT_D = hex("#14182b");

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

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const climb = Math.sin(ph) * 4.5;
    const ox = climb, oy = -climb;
    const spin = ph * 4;
    const lamp = 0.5 + 0.5 * Math.sin(ph * 4);

    // 1. Sloped steel undercarriage truss
    cap(36 + ox, 123 + oy, 123 + ox, 75 + oy, 5.5, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.58 - dy * 0.1, d));
    commit(OUT_D);

    // 2. Spinning flanged steel wheels
    for (const [wx, wy] of [[50 + ox, 127 + oy], [112 + ox, 91 + oy]]) {
      ell(wx, wy, 10.5, 10.5, (nx, ny, nd, x, y, d) => {
        if (nd > 0.65) return shade(R_DARK, 0.72 - ny * 0.25, d);
        const ang = Math.atan2(ny, nx) - spin;
        return shade(R_DARK, Math.cos(ang * 4) > 0.18 ? 0.92 : 0.24, d);
      });
      commit(OUT_D);
    }

    // 3. 3 stepped alpine blue & white compartments climbing up-right
    const steps = [
      [25 + ox, 75 + oy],
      [59 + ox, 54 + oy],
      [93 + ox, 34 + oy]
    ];
    for (let k = 0; k < 3; k++) {
      const [sx, sy] = steps[k];
      rbox(sx, sy, 43, 45, 5, (u, v, x, y, d) => {
        if (v < 0.44) return shade(R_WHITE, 0.99 - v * 0.55, d);
        if (v > 0.44 && v < 0.49) return R_WHITE[0];
        return shade(R_BLUE, clamp(0.68 - (v - 0.49) * 0.9, 0.08, 0.9), d);
      });
      // Panoramic alpine glass pane
      rbox(sx + 7, sy + 11, 29, 19, 3, (u, v, x, y, d) => {
        if (u < 0.07 || u > 0.93 || v < 0.1 || v > 0.9) return R_DARK[0];
        const glint = Math.abs((u - 0.3) + (v - 0.2) * 0.5) < 0.14;
        if (glint) return R_WHITE[3];
        return shade(R_BLUE, v < 0.5 ? 0.76 - u * 0.2 : 0.28, d);
      });
    }
    commit(OUT_D);

    // 4. Front round glowing headlight lamp
    const lx = 136 + ox, ly = 66 + oy;
    ell(lx, ly, 6.8, 6.8, (nx, ny, nd, x, y, d) => shade(R_YELL, clamp(0.75 + lamp * 0.25 - nd * 0.25, 0.4, 1.0), d));
    commit(OUT_D);
    if (lamp > 0.2) {
      ell(lx + 9, ly - 2, 6, 5.5, (nx, ny, nd, x, y, d) => {
        if (d > lamp * 0.72) return 0;
        return shade(R_YELL, 0.85 - nd * 0.3, d);
      });
      commit(0);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return funicular_hi;
},
function(){
const snowcat_hi = (() => {
  // 雪上車　12fps・48コマ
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

  const R_ORG   = makeRamp(["#69200a", "#b53f16", "#e86e1e", "#ffaa3d", "#ffe39e"], 12);
  const R_TRACK = makeRamp(["#161924", "#282e3d", "#485166", "#7a879e"], 8);
  const R_STEEL = makeRamp(["#5c6882", "#9aa9c4", "#dbe6f5"], 6);
  const R_GLASS = makeRamp(["#1f4b80", "#5ab8f7", "#e6faff"], 6);
  const R_BEAC  = makeRamp(["#e09a1e", "#ffde4d", "#ffffff"], 6);
  const OUT_D = hex("#1a1218");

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
    const rumble = Math.sin(ph * 8) * 1.6;
    const by = 50 + Math.round(rumble);
    const spin = ph * 4;
    const flash = 0.5 + 0.5 * Math.sin(ph * 4 + 0.9);

    // 1. Rear slatted cargo bed + silver supply crate
    rbox(22, by + 25, 55, 21, 3, (u, v, x, y, d) => {
      if (v < 0.22) return shade(R_STEEL, 0.85 - v, d);
      const slat = (x % 11 < 2);
      return slat ? R_TRACK[1] : shade(R_ORG, 0.28 + (1 - v) * 0.25, d);
    });
    rbox(30, by + 13, 27, 14, 2, (u, v, x, y, d) => shade(R_STEEL, 0.92 - v * 0.52, d));
    commit(OUT_D);

    // 2. Angular orange forward cab facing right
    poly([
      [70, by], [114, by], [132, by + 22], [137, by + 48], [70, by + 48]
    ], (u, v, x, y, d) => {
      if (v > 0.62 && v < 0.69) return shade(R_STEEL, 0.78, d);
      return shade(R_ORG, clamp(0.95 - v * 0.72 + (u > 0.8 && v < 0.4 ? 0.1 : 0), 0.1, 0.98), d);
    });
    // Sloped cab windshield & side glass
    poly([[105, by + 7], [116, by + 7], [128, by + 25], [105, by + 25]], (u, v, x, y, d) => shade(R_GLASS, v < 0.4 ? 0.95 : 0.48 - v * 0.2, d));
    rbox(80, by + 7, 20, 18, 2, (u, v, x, y, d) => shade(R_GLASS, v < 0.35 ? 0.92 : 0.5 - v * 0.2, d));
    commit(OUT_D);

    // 3. Rotating yellow warning beacon on cab roof
    rbox(89, by - 12, 14, 12, 3, (u, v, x, y, d) => {
      if (flash > 0.62 && u > 0.22 && u < 0.78) return R_BEAC[5];
      return shade(R_BEAC, flash > 0.35 ? 0.75 : 0.25, d);
    });
    commit(OUT_D);
    if (flash > 0.48) {
      const bx = 96, by0 = by - 7;
      for (const [dx, dy] of [[-12, 0], [12, 0], [0, -10], [-9, -8], [9, -8]]) {
        ell(bx + dx, by0 + dy, 3.0, 2.2, () => flash > 0.75 ? R_BEAC[5] : R_BEAC[2]);
      }
      commit(0);
    }

    // 4. Huge continuous black rubber track treads wrapping around 4 steel bogies
    const lugOff = (t * 1.8) % 13;
    rbox(18, 93, 126, 37, 16, (u, v, x, y, d) => {
      const rim = v < 0.19 || v > 0.81 || u < 0.08 || u > 0.92;
      if (rim) {
        const edge = (x + y + (v < 0.5 ? -lugOff : lugOff) + 260) % 13;
        return shade(R_TRACK, edge < 6.5 ? 0.85 : 0.22, d);
      }
      return R_TRACK[0];
    });
    for (const wx of [36, 64, 96, 124]) {
      ell(wx, 111.5, 10.6, 10.6, (nx, ny, nd, x, y, d) => {
        if (nd < 0.18) return shade(R_ORG, 0.72, d);
        const ang = Math.atan2(ny, nx) - spin;
        return shade(R_STEEL, Math.cos(ang * 4) > 0.2 ? 0.95 : 0.35, d);
      });
    }
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snowcat_hi;
},
function(){
const paraglider_hi = (() => {
  // パラグライダー　12fps・48コマ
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
  function makeRamp(stops, n = 6) {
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

  const stripes = [
    makeRamp(["#8a1822", "#e8383e", "#ff9d94"], 6),
    makeRamp(["#9e4210", "#f88626", "#ffd08a"], 6),
    makeRamp(["#9e7312", "#fcd438", "#fff6b0"], 6),
    makeRamp(["#1a6e34", "#44c662", "#a8f5b8"], 6),
    makeRamp(["#14699e", "#30b8f0", "#b8efff"], 6),
    makeRamp(["#1a2d85", "#3a62e0", "#9cb8ff"], 6),
    makeRamp(["#4b1d85", "#984ade", "#dba8ff"], 6)
  ];
  const R_SEAT = makeRamp(["#1d2236", "#353e59", "#69779c", "#a8b6d1"], 8);
  const OUT_D = hex("#161326"), COL_CORD = hex("#363e59");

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
  function line(x0, y0, x1, y1, col) {
    const vx = x1 - x0, vy = y1 - y0, len = Math.max(1, Math.ceil(Math.hypot(vx, vy)));
    for (let k = 0; k <= len; k++) {
      const px = Math.round(x0 + vx * k / len), py = Math.round(y0 + vy * k / len);
      if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) data[py * S + px] = col;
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
    const swell = Math.sin(ph * 2) * 4.5;
    const swing = Math.sin(ph + 0.35) * 14.0;
    const cx = 82, topY = 51;
    const seatX = cx + swing;
    const seatY = 130 - Math.abs(swing) * 0.22;

    // 1. Thin suspension riser cords down to harness seat pod
    for (const u of [0.12, 0.26, 0.42, 0.58, 0.74, 0.88]) {
      const ang = (u - 0.5) * 2.1;
      const wx = cx + Math.sin(ang) * 65;
      const wy = topY + (1 - Math.cos(ang)) * 30 + 18 + swell * 0.3;
      line(wx, wy, seatX, seatY - 7, COL_CORD);
    }

    // 2. Curved rainbow half-moon wing canopy with billowing fabric cells
    const outer = [], inner = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const ang = (u - 0.5) * 2.28;
      const radOut = 72 + Math.cos(ang) * (swell * 0.65);
      const radIn = 48 - Math.cos(ang) * (2.6 + swell * 0.22);
      outer.push([cx + Math.sin(ang) * radOut, topY + (1 - Math.cos(ang)) * 50 - 30 - swell * 0.4]);
      inner.unshift([cx + Math.sin(ang) * radIn, topY + (1 - Math.cos(ang)) * 34 - 7 + swell * 0.3]);
    }
    poly(outer.concat(inner), (u, v, x, y, d) => {
      const cell = Math.min(6, Math.max(0, Math.floor(u * 7)));
      const localU = (u * 7) % 1;
      const puff = Math.sin(localU * Math.PI) * 0.22;
      const seam = localU < 0.06 || localU > 0.94;
      if (seam && v > 0.16) return shade(R_SEAT, 0.18, d);
      const lit = clamp(0.76 - v * 0.42 + puff + (v < 0.16 ? 0.22 : 0), 0.1, 0.98);
      return shade(stripes[cell], lit, d);
    });
    commit(OUT_D);

    // 3. Compact dark hanging harness seat pod (no person)
    ell(seatX, seatY, 12.5, 9.0, (nx, ny, nd, x, y, d) => shade(R_SEAT, 0.72 - ny * 0.45, d));
    poly([
      [seatX - 5, seatY - 7], [seatX + 7, seatY - 7],
      [seatX + 2, seatY - 18], [seatX - 9, seatY - 18]
    ], (u, v, x, y, d) => shade(R_SEAT, 0.80 - v * 0.45, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paraglider_hi;
},
function(){
const balancewheel_hi = (() => {
  // 立ち乗り二輪車　12fps・48コマ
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

  const R_TIRE = makeRamp(["#151724", "#242938", "#414a63", "#6e7a96"], 8);
  const R_SILV = makeRamp(["#5c6c8a", "#9cb0cf", "#d6e3f5", "#ffffff"], 8);
  const R_CYAN = makeRamp(["#1b78d1", "#54c8ff", "#d4f7ff"], 6);
  const OUT_D = hex("#141526"), COL_G = hex("#30db94");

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
    const lean = 0.14 * (0.5 - 0.5 * Math.cos(ph));
    const spin = ph * 4;

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd, x, y, d) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.60) return shade(R_TIRE, Math.sin(ang * 10) > 0.25 ? 0.88 : 0.20, d);
        if (nd > 0.44) return shade(R_CYAN, 0.72 - ny * 0.28, d);
        if (nd < 0.16) return shade(R_SILV, 0.45 - ny * 0.2, d);
        return shade(R_SILV, Math.cos(ang * 5) > 0.18 ? 0.96 : 0.36, d);
      });
      commit(OUT_D);
    };

    // 1. Far-side big black wheel
    drawWheel(106, 108, 26.2);

    // 2. Center standing footplate deck
    poly([[58, 105], [109, 98], [114, 114], [63, 121]], (u, v, x, y, d) => {
      const grip = ((x + y) % 8 < 2) ? -0.14 : 0;
      return shade(R_TIRE, clamp(0.68 - v * 0.42 + grip, 0.08, 0.92), d);
    });
    commit(OUT_D);

    // 3. Long silver handlebar column leaning forward gently
    const bx = 86, by = 105;
    const tx = bx + Math.sin(lean) * 78;
    const ty = by - Math.cos(lean) * 78;
    cap(bx, by, tx, ty, 4.8, (u, r, dx, dy, x, y, d) => shade(R_SILV, clamp(0.75 - dx * 0.16, 0.1, 0.99), d));
    cap(tx - 23, ty + 4.5, tx + 21, ty - 4.5, 4.2, (u, r, dx, dy, x, y, d) => {
      if (u < 0.25 || u > 0.75) return shade(R_TIRE, 0.58 - dy * 0.14, d);
      return shade(R_SILV, 0.85 - dy * 0.14, d);
    });
    ell(bx + 2, by - 12, 3.8, 3.8, () => (t % 12 < 6) ? COL_G : R_CYAN[4]);
    commit(OUT_D);

    // 4. Near-side big black wheel
    drawWheel(60, 119, 28.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balancewheel_hi;
}
]);
