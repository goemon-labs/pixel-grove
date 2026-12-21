window.pixelBatch("2911-hi",[
function(){
const waterskis_hi = (() => {
  // 水上スキー　12fps・48コマ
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

  const R_BLUE = makeRamp(["#0f3e8c", "#1b6fd4", "#3aa8f5", "#99deff", "#ffffff"], 10);
  const R_YELL = makeRamp(["#8a520d", "#d18f19", "#f7cc34", "#ffec94", "#ffffff"], 10);
  const R_DARK = makeRamp(["#171926", "#2b3042", "#4e5773", "#8592b0"], 8);
  const R_ROPE = makeRamp(["#6e5c42", "#a38d68", "#d6c39f", "#f5e8cf"], 6);
  const OUT_D = hex("#141529");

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
    const bob1 = Math.sin(ph) * 5.0;
    const bob2 = Math.sin(ph + Math.PI) * 5.0;
    const sway = Math.sin(ph * 2) * 3.5;

    const drawSki = (ox, oy, ramp) => {
      poly([
        [ox, oy + 9], [ox + 77, oy + 9], [ox + 99, oy + 0], [ox + 109, oy - 16],
        [ox + 99, oy - 19], [ox + 89, oy - 4], [ox + 70, oy - 2], [ox, oy - 2]
      ], (u, v, x, y, d) => {
        if (y >= oy + 2 && y <= oy + 4 && x >= ox + 8 && x <= ox + 82) return shade(ramp, 0.98, d);
        if (y < oy + 1) return shade(ramp, 0.94 - u * 0.14, d);
        if (y > oy + 6) return shade(ramp, 0.24, d);
        return shade(ramp, clamp(0.68 - v * 0.28 + (u > 0.72 ? 0.16 : 0), 0.1, 0.96), d);
      });
      commit(OUT_D);
      // Rubber foot binding boot sleeve + heel strap
      poly([
        [ox + 26, oy - 2], [ox + 58, oy - 2], [ox + 56, oy - 16],
        [ox + 42, oy - 19], [ox + 29, oy - 13]
      ], (u, v, x, y, d) => {
        const rib = (Math.abs(u - 0.55) < 0.06 && v > 0.2) ? -0.2 : 0;
        return shade(R_DARK, clamp(0.84 - v * 0.58 + rib, 0.08, 0.95), d);
      });
      commit(OUT_D);
    };

    // Taut braided tow rope curving up-right to T-bar handle
    const hx = 128, hy = 37 + sway;
    const rx0 = 75, ry0 = 86 + (bob1 + bob2) * 0.3;
    const midX = 102, midY = 58 + sway * 0.8;
    for (let k = 0; k <= 44; k++) {
      const u = k / 44, v = 1 - u;
      const px = v * v * rx0 + 2 * v * u * midX + u * u * hx;
      const py = v * v * ry0 + 2 * v * u * midY + u * u * hy;
      cap(px, py, px, py, 2.0, (u0, r, dx, dy, x, y, d) => shade(R_ROPE, (k % 3 === 0 ? 0.35 : 0.78) - dy * 0.14, d));
    }
    commit(OUT_D);

    // Bridle V-lines to handle bar
    cap(hx, hy, hx + 14, hy - 11, 1.8, (u, r, dx, dy, x, y, d) => shade(R_ROPE, 0.72 - dy * 0.1, d));
    cap(hx, hy, hx + 18, hy + 5, 1.8, (u, r, dx, dy, x, y, d) => shade(R_ROPE, 0.52 - dy * 0.1, d));
    commit(OUT_D);

    // T-bar tow handle grip
    cap(hx + 14, hy - 13, hx + 20, hy + 7, 4.8, (u, r, dx, dy, x, y, d) => {
      const groove = (Math.floor(u * 10) % 2 === 0) ? -0.14 : 0;
      return shade(R_DARK, clamp(0.75 - dx * 0.08 + groove, 0.1, 0.96), d);
    });
    commit(OUT_D);

    // Far yellow ski + near blue ski alternating lightly
    drawSki(18, 90 + bob1, R_YELL);
    drawSki(32, 119 + bob2, R_BLUE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterskis_hi;
},
function(){
const hydrofoil_hi = (() => {
  // 水中翼船　12fps・48コマ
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

  const R_WHITE = makeRamp(["#5c749c", "#9ab2d6", "#d4e4f7", "#ffffff"], 10);
  const R_BLUE  = makeRamp(["#0f3880", "#1a6cd1", "#3baef7", "#a6e6ff", "#ffffff"], 10);
  const R_DARK  = makeRamp(["#1a223b", "#334269", "#5c709c", "#94abc9"], 8);
  const R_FOAM  = makeRamp(["#42aee8", "#9ee6ff", "#e8faff", "#ffffff"], 8);
  const OUT_D = hex("#141a30"), OUT_C = hex("#3aa6e8");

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
    const lift = Math.sin(ph) * 6.5;
    const cy = 76 - lift;

    // 1. Flying white/cyan water spray trailing behind
    for (let k = 0; k < 7; k++) {
      const u = ((t + k * 6.85) % 48) / 48;
      const sx = 56 - u * 42;
      const sy = cy + 43 - Math.sin(u * Math.PI) * (11 + (k % 2) * 7);
      const sr = 6.2 - u * 3.4;
      if (sr > 1.5 && sx >= 10 && sy <= 146) {
        ell(sx, sy, sr, sr * 0.85, (nx, ny, nd, x, y, d) => {
          return shade(R_FOAM, clamp(0.88 - ny * 0.35 - u * 0.3, 0.2, 0.99), d);
        });
      }
    }
    commit(OUT_C);

    // 2. Rear strut & submerged foil wing
    cap(58, cy + 16, 51, cy + 44, 3.0, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.72 - dx * 0.14, d));
    poly([[40, cy + 42], [67, cy + 42], [62, cy + 49], [36, cy + 49]], (u, v, x, y, d) => shade(R_BLUE, 0.65 - v * 0.42, d));
    commit(OUT_D);

    // 3. Front V-strut & main submerged hydrofoil wing
    cap(111, cy + 16, 104, cy + 44, 3.2, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.82 - dx * 0.14, d));
    cap(95, cy + 16, 104, cy + 44, 2.8, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.42 - dx * 0.1, d));
    poly([[84, cy + 40], [129, cy + 38], [122, cy + 47], [80, cy + 49]], (u, v, x, y, d) => shade(R_BLUE, 0.78 - v * 0.52 + (u > 0.7 ? 0.12 : 0), d));
    commit(OUT_D);

    // 4. Streamlined white-and-blue hydrofoil main hull
    poly([
      [31, cy - 5], [64, cy - 9], [116, cy - 7], [149, cy + 5],
      [138, cy + 16], [113, cy + 20], [44, cy + 20], [36, cy + 9]
    ], (u, v, x, y, d) => {
      const dy = y - cy;
      if (dy >= 7 && dy <= 12 && x >= 38 && x <= 143) {
        return shade(R_BLUE, 0.82 - (dy - 7) * 0.14, d);
      }
      return shade(R_WHITE, clamp(0.98 - v * 0.58, 0.12, 0.99), d);
    });
    commit(OUT_D);

    // 5. Sleek passenger cabin, tinted glass panes & radar fin
    poly([[42, cy - 7], [60, cy - 25], [107, cy - 25], [131, cy - 5]], (u, v, x, y, d) => shade(R_WHITE, 0.98 - v * 0.42, d));
    poly([[55, cy - 20], [102, cy - 20], [120, cy - 7], [49, cy - 7]], (u, v, x, y, d) => {
      if (x === 72 || x === 73 || x === 89 || x === 90 || x === 104 || x === 105) return R_DARK[1];
      const glint = Math.abs((u - 0.35) + (v - 0.35) * 0.6) < 0.08;
      if (glint) return R_WHITE[3];
      return shade(R_BLUE, 0.65 - v * 0.48, d);
    });
    poly([[69, cy - 25], [75, cy - 34], [84, cy - 34], [87, cy - 25]], (u, v, x, y, d) => shade(v < 0.45 ? R_BLUE : R_DARK, 0.65 - v * 0.3, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydrofoil_hi;
},
function(){
const maglevtrain_hi = (() => {
  // 未来リニア　12fps・48コマ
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

  const R_WHITE = makeRamp(["#5d7094", "#98aecf", "#d2e1f5", "#f4f8ff", "#ffffff"], 12);
  const R_BLUE  = makeRamp(["#0f3880", "#1c6fd6", "#3bb6ff", "#a8efff", "#ffffff"], 10);
  const R_GLASS = makeRamp(["#151f38", "#223b6e", "#3fa3e8", "#baf0ff"], 8);
  const OUT_D = hex("#14172b");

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
    const floatY = Math.round(Math.sin(ph) * 4.5);
    const cy = 88 + floatY;
    const pulseX1 = 148 - (t * 5.6) % 134;
    const pulseX2 = 148 - ((t + 24) * 5.6) % 134;

    // 1. Subtle floating maglev energy ticks beneath skirt (no track!)
    for (let px = 20; px <= 132; px += 9) {
      const dm = Math.min(Math.abs(px - pulseX1), Math.abs(px - pulseX2));
      if (dm > 24 && px % 18 !== 2) continue;
      const col = dm < 8 ? R_BLUE[9] : dm < 17 ? R_BLUE[6] : R_BLUE[3];
      for (let dx = 0; dx < 5; dx++) {
        const yy = cy + 23;
        data[yy * S + px + dx] = col;
        data[(yy + 1) * S + px + dx] = R_BLUE[2];
      }
    }

    // 2. Ultra-long streamlined white bullet maglev lead car
    poly([
      [15, cy - 22], [60, cy - 24], [100, cy - 13], [134, cy + 0],
      [149, cy + 8], [145, cy + 15], [126, cy + 18], [15, cy + 18]
    ], (u, v, x, y, d) => {
      const dy = y - cy;
      // Glowing lower magnetic blue ribbon with flowing pulses
      if (dy >= 6 && dy <= 11 && x >= 17 && x <= 143) {
        const dm = Math.min(Math.abs(x - pulseX1), Math.abs(x - pulseX2));
        const pulse = dm < 7 ? 1.0 : dm < 18 ? 0.72 + (18 - dm) * 0.02 : 0.42;
        return shade(R_BLUE, clamp(pulse - Math.abs(dy - 8.5) * 0.08, 0.15, 1.0), d);
      }
      if (dy > 12) return shade(R_WHITE, 0.25 - (dy - 12) * 0.02, d);
      // Sleek upper blue trim stripe
      if (dy >= -5 && dy <= -3 && x >= 17 && x <= 99) return shade(R_BLUE, 0.62 - (dy + 5) * 0.1, d);
      // Rear door seam
      if (x === 22 && dy > -19 && dy < 15) return shade(R_WHITE, 0.35, d);
      return shade(R_WHITE, clamp(0.99 - v * 0.48 - (dy > 0 ? 0.14 : 0), 0.12, 0.99), d);
    });
    // Swept pilot canopy glass
    poly([[71, cy - 19], [95, cy - 11], [108, cy - 4], [76, cy - 6]], (u, v, x, y, d) => {
      const glint = Math.abs((u - 0.3) + (v - 0.2) * 0.7) < 0.12;
      return shade(R_GLASS, glint ? 0.96 : 0.56 - v * 0.36, d);
    });
    // Row of streamlined passenger panes
    for (const wx of [25, 41, 56]) {
      poly([[wx, cy - 17], [wx + 11, cy - 17], [wx + 11, cy - 8], [wx, cy - 8]], (u, v, x, y, d) => {
        if (v < 0.15 || v > 0.88 || u < 0.08 || u > 0.92) return R_GLASS[1];
        return shade(R_GLASS, v < 0.45 ? 0.88 - u * 0.2 : 0.32, d);
      });
    }
    // Nose slit headlamp
    ell(140, cy + 6, 4.5, 2.5, (nx, ny, nd, x, y, d) => shade(R_BLUE, 0.99 - nd * 0.3, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return maglevtrain_hi;
},
function(){
const armoredcar_hi = (() => {
  // 装甲車　12fps・48コマ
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

  const R_ARMOR = makeRamp(["#18241b", "#2a3e28", "#42613b", "#648554", "#91ad7b", "#cddcb9"], 12);
  const R_TIRE  = makeRamp(["#14161f", "#242836", "#3d4454", "#667085"], 8);
  const R_STEEL = makeRamp(["#3e4657", "#707d94", "#a8b6cc", "#e0e9f5"], 8);
  const R_GLASS = makeRamp(["#1d496e", "#56bde8", "#d4f7ff"], 6);
  const OUT_D = hex("#131517"), COL_Y = hex("#fff0b5");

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
    const rumble = Math.sin(ph * 4) * 1.6;
    const cy = 92 + Math.round(rumble);
    const spin = ph * 1;

    // 1. 3 peeking far-side tires (6 large tires total!)
    for (const wx of [50, 87, 124]) {
      ell(wx + 6, 114, 15.5, 15.5, (nx, ny, nd, x, y, d) => shade(R_TIRE, 0.35 - ny * 0.25, d));
    }
    commit(OUT_D);

    // 2. Thick sloped dark-green armored hull facing right
    poly([
      [21, cy - 25], [100, cy - 25], [130, cy - 12], [146, cy + 4],
      [139, cy + 22], [25, cy + 22], [16, cy + 2]
    ], (u, v, x, y, d) => {
      const dy = y - cy;
      const seam = (x === 57 || x === 95 || (dy === 4 && x > 22 && x < 138));
      const rivet = ((dy === -18 || dy === 12 || dy === 7) && x > 26 && x < 130 && x % 12 === 0);
      let val = 0.88 - v * 0.72 + (u > 0.75 && v < 0.5 ? 0.14 : 0);
      if (seam) val -= 0.24;
      if (rivet) val -= 0.18;
      return shade(R_ARMOR, clamp(val, 0.08, 0.96), d);
    });
    // Vision slits & armored side louvre
    rbox(104, cy - 16, 14, 7, 1, (u, v, x, y, d) => shade(R_GLASS, v < 0.45 ? 0.9 - u * 0.2 : 0.3, d));
    rbox(70, cy - 13, 12, 5, 1, (u, v, x, y, d) => shade(R_ARMOR, 0.18 + v * 0.1, d));
    // Armored headlight
    rbox(137, cy + 4, 7, 7, 2, () => COL_Y);
    commit(OUT_D);

    // 3. Roof hatch cupola & antenna whip
    rbox(50, cy - 41, 39, 17, 4, (u, v, x, y, d) => shade(R_ARMOR, 0.92 - v * 0.52, d));
    rbox(57, cy - 48, 23, 9, 2, (u, v, x, y, d) => shade(R_ARMOR, 0.98 - v * 0.45, d));
    poly([[32, cy - 25], [34, cy - 52], [36, cy - 25]], (u, v, x, y, d) => shade(R_ARMOR, 0.65, d));
    commit(OUT_D);

    // 4. 3 chunky rotating near-side black tires
    for (const wx of [41, 80, 118]) {
      ell(wx, 119, 17.5, 17.5, (nx, ny, nd, x, y, d) => {
        const ang = Math.atan2(ny, nx) - spin;
        const lug = Math.sin(ang * 8) > 0.25;
        if (nd > 0.68) return shade(R_TIRE, lug ? 0.88 - ny * 0.18 : 0.25, d);
        if (nd > 0.30) return shade(R_TIRE, 0.28 - ny * 0.15, d);
        if (nd > 0.12) {
          const bolt = Math.cos(ang * 5) > 0.2;
          return shade(R_STEEL, bolt ? 0.92 - ny * 0.2 : 0.36, d);
        }
        return shade(R_ARMOR, 0.45 - ny * 0.2, d);
      });
      commit(OUT_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return armoredcar_hi;
},
function(){
const royalcarriage_hi = (() => {
  // 馬車　12fps・48コマ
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

  const R_BLUE  = makeRamp(["#0f2459", "#1d469e", "#316dd1", "#6eb2f7", "#c4e4ff"], 10);
  const R_GOLD  = makeRamp(["#69400e", "#b57a18", "#ebb52d", "#ffe375", "#fff9d4"], 10);
  const R_WOOD  = makeRamp(["#381f14", "#63381e", "#995c2e", "#cc884b"], 8);
  const R_GLASS = makeRamp(["#3678ba", "#8cd4fa", "#fff8dc"], 6);
  const OUT_D = hex("#181224");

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
    const swing = Math.sin(ph) * 5.0;
    const spin = ph * 2;

    const drawWheel = (cx, cy, rad, isFar) => {
      ell(cx, cy, rad, rad, (nx, ny, nd, x, y, d) => {
        const dist = Math.sqrt(nd);
        if (dist > 0.78) return shade(isFar ? R_WOOD : R_WOOD, (isFar ? 0.32 : 0.72) - ny * 0.32, d);
        if (dist < 0.24) return shade(R_GOLD, isFar ? 0.42 : 0.85 - (nx + ny) * 0.3, d);
        const ang = Math.atan2(ny, nx) - spin;
        if (Math.abs(Math.sin(ang * 4)) < 0.16) return shade(R_WOOD, isFar ? 0.30 : 0.65 - ny * 0.25, d);
        return 0;
      });
      commit(OUT_D);
    };

    // 1. Far-side wooden spoked wheels
    drawWheel(52, 108, 22.5, true);
    drawWheel(124, 112, 18.5, true);

    // 2. Ornate curved gold chassis frame & front coachman perch
    cap(40, 105, 123, 105, 5.0, (u, r, dx, dy, x, y, d) => shade(R_GOLD, 0.78 - dy * 0.12, d));
    cap(109, 105, 132, 82, 4.5, (u, r, dx, dy, x, y, d) => shade(R_GOLD, 0.70 - dy * 0.1, d));
    cap(127, 82, 141, 82, 5.0, (u, r, dx, dy, x, y, d) => shade(R_WOOD, 0.62 - dy * 0.1, d));
    cap(134, 105, 150, 105, 3.2, (u, r, dx, dy, x, y, d) => shade(R_WOOD, 0.72 - dy * 0.12, d));
    commit(OUT_D);

    // 3. Suspended royal blue carriage cabin with gold moldings (sways fore-aft)
    const cx = 77 + swing, cy = 73;
    ell(cx, cy, 38.5, 33, (nx, ny, nd, x, y, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - nd));
      const diff = clamp(-0.38 * nx - 0.48 * ny + 0.78 * nz, 0, 1);
      const trim = Math.abs(ny - 0.10) < 0.10 || nd > 0.80 || (Math.abs(nx) < 0.08 && ny > -0.18);
      if (trim) return shade(R_GOLD, 0.30 + diff * 0.68, d);
      return shade(R_BLUE, 0.16 + diff * 0.78, d);
    });
    // Glowing arched cab glass pane
    ell(cx, cy - 8, 14, 12.2, (nx, ny, nd, x, y, d) => {
      if (nd > 0.80) return R_GOLD[4];
      return shade(R_GLASS, clamp(0.85 - ny * 0.45 - nx * 0.3, 0.1, 1.0), d);
    });
    // Roof royal gold crown finial
    poly([
      [cx - 9, cy - 32], [cx - 14, cy - 43], [cx - 3, cy - 36], [cx, cy - 45],
      [cx + 3, cy - 36], [cx + 14, cy - 43], [cx + 9, cy - 32]
    ], (u, v, x, y, d) => shade(R_GOLD, 0.96 - v * 0.48, d));
    // Hanging brass front lantern
    ell(cx + 32, cy - 5, 5.2, 6.2, (nx, ny, nd, x, y, d) => shade(R_GOLD, 0.98 - nd * 0.4, d));
    commit(OUT_D);

    // 4. Near-side large wooden spoked wheels
    drawWheel(41, 112, 25.5, false);
    drawWheel(113, 116, 21.0, false);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return royalcarriage_hi;
},
function(){
const flyingcarpet_hi = (() => {
  // 空飛ぶじゅうたん　12fps・48コマ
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

  const R_MAR  = makeRamp(["#450e1f", "#731730", "#a62241", "#cf3753", "#eb5e70"], 10);
  const R_GOLD = makeRamp(["#754b0f", "#bf8219", "#f2c130", "#ffe985", "#fff9d4"], 10);
  const R_BLUE = makeRamp(["#172d5e", "#2b52a3", "#5989de"], 6);
  const R_CRM  = makeRamp(["#b09e7e", "#f0e1bf"], 4);
  const OUT_D = hex("#210d17");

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

    const waveY = (u) => Math.sin(u * Math.PI * 2.2 + ph * 2) * 10.0;
    const slope = (u) => Math.cos(u * Math.PI * 2.2 + ph * 2);
    const mapPt = (u, v) => [
      34 + u * 82 + (v - 0.5) * 28,
      75 + (v - 0.5) * 40 - (u - 0.5) * 12 + waveY(u)
    ];

    const drawTassel = (u, v, delay) => {
      const [x0, y0] = mapPt(u, v);
      const sway = Math.sin(ph * 2 - delay) * 6.5;
      const tx = x0 + (u > 0.5 ? 5 : -5) + sway;
      const ty = y0 + 15;
      cap(x0, y0, tx, ty, 3.8, (pu, r, dx, dy, x, y, d) => {
        const strand = (Math.abs(dx) < 0.8 && pu > 0.3) ? -0.18 : 0;
        return shade(R_GOLD, clamp(0.84 - pu * 0.25 - dx * 0.08 + strand, 0.12, 0.99), d);
      });
      commit(OUT_D);
    };

    // 1. Far corner gold tassels
    drawTassel(0.02, 0.04, 1.2);
    drawTassel(0.98, 0.04, 0.4);

    // 2. Woven maroon carpet with gold geometric border & diamond medallion
    const SU = 128, SV = 64;
    for (let iu = 0; iu <= SU; iu++) {
      const u = iu / SU;
      const lit = clamp(0.55 + slope(u) * 0.42, 0.12, 0.96);
      for (let iv = 0; iv <= SV; iv++) {
        const v = iv / SV;
        const [px, py] = mapPt(u, v);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) continue;
        const d = BAYER[iy & 3][ix & 3] / 16;
        const edge = u < 0.08 || u > 0.92 || v < 0.11 || v > 0.89;
        const inner = !edge && (u < 0.12 || u > 0.88 || v < 0.17 || v > 0.83);
        const du = Math.abs(u - 0.5) * 2, dv = Math.abs(v - 0.5) * 2;
        const diam = du + dv;
        const weave = ((ix + iy) & 1) ? 0.03 : -0.03;
        let col;
        if (edge) {
          const check = (Math.floor(u * 20) + Math.floor(v * 10)) & 1;
          col = shade(R_GOLD, clamp(lit * (check ? 0.95 : 0.55), 0.12, 0.98), d);
        } else if (inner) {
          col = shade(R_CRM, lit, d);
        } else if (diam < 0.24) {
          col = shade(R_GOLD, clamp(lit + 0.12, 0.2, 1.0), d);
        } else if (diam < 0.42) {
          col = shade(R_BLUE, lit, d);
        } else if (diam < 0.54) {
          col = shade(R_GOLD, lit, d);
        } else if (diam < 0.62) {
          col = shade(R_MAR, lit * 0.4, d);
        } else {
          col = shade(R_MAR, clamp(lit + weave, 0.12, 0.96), d);
        }
        const i = iy * S + ix; lyr[i] = 1; tmp[i] = col;
        if (iv === SV) {
          for (let k = 1; k <= 5; k++) {
            const j = (iy + k) * S + ix;
            if (iy + k < S - 3) {
              lyr[j] = 1;
              tmp[j] = k <= 2 ? shade(R_GOLD, 0.55, d) : shade(R_MAR, 0.24, d);
            }
          }
        }
      }
    }
    commit(OUT_D);

    // 3. Near corner tassels (phase delayed)
    drawTassel(0.02, 0.96, 1.5);
    drawTassel(0.98, 0.96, 0.6);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flyingcarpet_hi;
},
function(){
const magicbroom_hi = (() => {
  // 魔法のほうき　12fps・48コマ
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

  const R_WOOD  = makeRamp(["#2b160e", "#4d2817", "#7d4525", "#b06a3c", "#d6945c"], 10);
  const R_STRAW = makeRamp(["#6b4512", "#a87424", "#deb047", "#f7d979", "#fff5c4"], 10);
  const R_RED   = makeRamp(["#631020", "#a61c2c", "#e0363e", "#ff7a6b", "#ffc4ba"], 10);
  const R_GOLD  = makeRamp(["#f0ad26", "#ffe366", "#fffbe0"], 6);
  const OUT_D = hex("#211216");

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
  function star(cx, cy, rad) {
    const icx = Math.round(cx), icy = Math.round(cy);
    if (icx < 6 || icx >= S - 6 || icy < 6 || icy >= S - 6) return;
    for (let d = -rad; d <= rad; d++) {
      const col = Math.abs(d) <= 1 ? R_GOLD[5] : Math.abs(d) === rad ? R_GOLD[0] : R_GOLD[2];
      data[icy * S + icx + d] = col;
      data[(icy + d) * S + icx] = col;
    }
    if (rad >= 3) {
      data[(icy - 1) * S + icx - 1] = R_GOLD[3]; data[(icy - 1) * S + icx + 1] = R_GOLD[3];
      data[(icy + 1) * S + icx - 1] = R_GOLD[3]; data[(icy + 1) * S + icx + 1] = R_GOLD[3];
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 6.5;
    const cy = 84 + bob;
    const sweep = Math.sin(ph * 2) * 2.8;

    // 1. Two golden star dust sparkles spilling from left bristles
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24 + 8) % 48) / 48;
      if (u > 0.85) continue;
      const sx = 28 - u * 11;
      const sy = cy + 14 + k * 11 + u * 24;
      const rad = u < 0.35 ? 5 : u < 0.65 ? 3 : 2;
      star(sx, sy, rad);
    }

    // 2. Thick golden straw bristle fan on left end
    poly([
      [62, cy + 2], [31, cy - 8], [17, cy + 7 + sweep],
      [15, cy + 26 + sweep], [32, cy + 32], [62, cy + 16]
    ], (u, v, x, y, d) => {
      const strand = Math.sin((y - cy + x * 0.25) * 1.15);
      const val = clamp(0.84 - v * 0.56 + strand * 0.16 + (u > 0.82 ? -0.14 : 0), 0.08, 0.99);
      return shade(R_STRAW, val, d);
    });
    commit(OUT_D);

    // 3. Long dark-brown wood-grained handle rising right-up
    cap(59, cy + 9, 144, cy - 25, 5.0, (u, r, dx, dy, x, y, d) => {
      const grain = Math.sin(u * 28 + dy * 0.4) * 0.08;
      return shade(R_WOOD, clamp(0.68 - dy * 0.12 + grain, 0.08, 0.96), d);
    });
    cap(142, cy - 25, 147, cy - 27, 6.2, (u, r, dx, dy, x, y, d) => shade(R_WOOD, 0.72 - dy * 0.1, d));
    commit(OUT_D);

    // 4. Red satin ribbon bow & fluttering tails around bristle neck
    const tail = Math.sin(ph * 2 - 0.6) * 3.5;
    poly([[57, cy - 2], [66, cy - 2], [66, cy + 21], [57, cy + 21]], (u, v, x, y, d) => shade(R_RED, 0.88 - v * 0.52 + (u < 0.3 ? 0.12 : 0), d));
    poly([[61, cy - 2], [47, cy - 14], [54, cy - 16]], (u, v, x, y, d) => shade(R_RED, 0.72 - v * 0.28, d));
    poly([[61, cy - 2], [73, cy - 12], [69, cy - 16]], (u, v, x, y, d) => shade(R_RED, 0.88 - v * 0.26, d));
    cap(59, cy + 16, 43, cy + 32 + tail, 3.2, (u, r, dx, dy, x, y, d) => shade(R_RED, 0.55 - u * 0.2, d));
    cap(64, cy + 16, 52, cy + 34 - tail, 3.2, (u, r, dx, dy, x, y, d) => shade(R_RED, 0.72 - u * 0.2, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magicbroom_hi;
},
function(){
const escapepod_hi = (() => {
  // 脱出ポッド　12fps・48コマ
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

  const R_WHITE = makeRamp(["#49587a", "#8296bd", "#bfd0e8", "#ebf2fc", "#ffffff"], 12);
  const R_ORG   = makeRamp(["#691f0b", "#b84416", "#eb7122", "#ffa83d", "#ffe88a", "#ffffff"], 12);
  const R_DARK  = makeRamp(["#1a2033", "#323d5c", "#5e6e94", "#98a9c9"], 8);
  const R_GLASS = makeRamp(["#10346e", "#2072cc", "#57c8ff", "#d4f7ff", "#ffffff"], 10);
  const OUT_D = hex("#1b1322"), OUT_F = hex("#a33a14");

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
    const bob = Math.sin(ph) * 6.0;
    const cy = 82 + bob;
    const breath = 0.5 + 0.5 * Math.sin(ph * 4);
    const fLen = 17 + breath * 14;

    // 1. Breathing orange retro-thruster flames behind left bells
    const drawFlame = (ny, rad, len) => {
      poly([[44, ny - rad], [44 - len, ny], [44, ny + rad]], (u, v, x, y, d) => {
        const rn = Math.abs(v - 0.5) * 2;
        const heat = clamp(u * 0.98 - rn * 0.34 + 0.16 + breath * 0.14, 0.22, 1.0);
        if (heat < 0.30 && d > heat / 0.30) return 0;
        return shade(R_ORG, heat, d);
      });
      commit(OUT_F);
    };
    drawFlame(cy - 12, 7.5, fLen - 3);
    drawFlame(cy + 12, 7.5, fLen);

    // 2. Twin dark metal thruster bells
    poly([[41, cy - 21], [58, cy - 21], [58, cy - 3], [41, cy - 5]], (u, v, x, y, d) => shade(R_DARK, 0.84 - v * 0.65, d));
    poly([[41, cy + 3], [58, cy + 3], [58, cy + 21], [41, cy + 21]], (u, v, x, y, d) => shade(R_DARK, 0.84 - v * 0.65, d));
    commit(OUT_D);

    // 3. Rear heat shield cap
    ell(60, cy, 18.5, 37, (nx, ny, nd, x, y, d) => shade(R_ORG, 0.72 - ny * 0.38 - nx * 0.18, d));
    commit(OUT_D);

    // 4. Main rounded white-and-orange capsule hull
    ell(96, cy, 46, 37, (nx, ny, nd, x, y, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - nd));
      const diff = clamp(-0.28 * nx - 0.48 * ny + 0.82 * nz, 0, 1);
      if ((x >= 72 && x <= 86) || nx > 0.72) {
        return shade(R_ORG, clamp(0.18 + diff * 0.62, 0.08, 0.86), d);
      }
      const seam = Math.abs(x - 103) < 0.8 ? -0.18 : 0;
      return shade(R_WHITE, clamp(0.18 + diff * 0.78 + seam, 0.08, 0.99), d);
    });
    // Bolted circular blue observation porthole
    ell(108, cy - 4, 14.5, 14.5, (nx, ny, nd, x, y, d) => {
      if (nd > 0.68) {
        const ang = Math.atan2(ny, nx);
        const bolt = Math.abs(Math.sin(ang * 4)) < 0.16 && nd > 0.76 && nd < 0.92;
        return shade(R_DARK, bolt ? 0.15 : 0.78 - ny * 0.32, d);
      }
      const nz = Math.sqrt(Math.max(0, 1 - nd / 0.68));
      const diff = clamp(-0.35 * nx - 0.42 * ny + 0.82 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.35 * nx - 0.4 * ny + 0.85 * nz, 0, 1), 14);
      return shade(R_GLASS, clamp(0.14 + diff * 0.65 + spec * 0.52, 0.08, 1.0), d);
    });
    commit(OUT_D);

    // 5. Dorsal & ventral orange stabilizer fins
    poly([[60, cy - 33], [81, cy - 33], [69, cy - 45]], (u, v, x, y, d) => shade(R_ORG, 0.78 - v * 0.35, d));
    poly([[60, cy + 33], [81, cy + 33], [69, cy + 45]], (u, v, x, y, d) => shade(R_ORG, 0.52 - v * 0.32, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return escapepod_hi;
},
function(){
const hovercar_hi = (() => {
  // 空飛ぶ車　12fps・48コマ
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

  const R_SILV  = makeRamp(["#3e4c6e", "#7688ad", "#b4c5de", "#e6eef9", "#ffffff"], 12);
  const R_CYAN  = makeRamp(["#0f4d9e", "#1d9cf0", "#5ad2ff", "#bff5ff", "#ffffff"], 10);
  const R_DARK  = makeRamp(["#1a223b", "#314066", "#586d96"], 6);
  const R_YELL  = makeRamp(["#e8b82e", "#ffea8a", "#ffffff"], 6);
  const OUT_D = hex("#14162b"), OUT_B = hex("#155eb0");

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
    const bob = Math.sin(ph) * 6.0;
    const cy = 80 + bob;
    const seq = Math.floor(t / 12);
    const hlOn = 0.5 + 0.5 * Math.sin(ph * 4);

    const drawRing = (rx, ry, idx, scale) => {
      const hot = seq === idx;
      ell(rx, ry, 17 * scale, 7.6 * scale, (nx, ny, nd, x, y, d) => shade(R_DARK, 0.72 - ny * 0.48, d));
      commit(OUT_D);
      ell(rx, ry + 3.4 * scale, 13.8 * scale, 5.6 * scale, (nx, ny, nd, x, y, d) => {
        return shade(R_CYAN, clamp((hot ? 1.0 : 0.65) - nd * 0.48, 0.2, 1.0), d);
      });
      commit(OUT_B);
      if (hot) {
        ell(rx, ry + 11.5 * scale, 14.5 * scale, 4.2 * scale, (nx, ny, nd, x, y, d) => {
          if (d > 0.65 || nd > 0.92) return 0;
          return shade(R_CYAN, 0.85 - nd * 0.3, d);
        });
        commit(0);
      }
    };

    // 1. Far pair of hover ring pods (4 rings total)
    drawRing(54, cy + 23, 0, 0.86);
    drawRing(116, cy + 23, 2, 0.86);

    // 2. Headlight soft opaque dithered glow cone
    poly([[129, cy + 5], [150, cy - 3], [150, cy + 14], [129, cy + 12]], (u, v, x, y, d) => {
      const fade = (1 - u * 0.82) * (1 - Math.abs(v - 0.5) * 1.6);
      if (fade < 0.08 || (fade < 0.58 && d > fade / 0.58)) return 0;
      return shade(R_YELL, clamp(0.45 + hlOn * 0.45 + fade * 0.1, 0.1, 0.99), d);
    });
    commit(0);

    // 3. Rounded silver & cyan retro-future car body
    poly([
      [20, cy + 0], [41, cy - 12], [107, cy - 12], [132, cy + 2],
      [136, cy + 14], [118, cy + 23], [32, cy + 23], [18, cy + 14]
    ], (u, v, x, y, d) => {
      const dy = y - cy;
      if (dy >= 9 && dy <= 14 && x >= 27 && x <= 125) {
        return shade(R_CYAN, 0.72 - (dy - 9) * 0.1, d);
      }
      const seam = (x === 66 && dy > -10 && dy < 20) ? -0.15 : 0;
      return shade(R_SILV, clamp(0.98 - v * 0.62 + seam, 0.12, 0.99), d);
    });
    ell(127, cy + 7, 6.2, 5.0, (nx, ny, nd, x, y, d) => shade(R_YELL, hlOn > 0.4 ? 0.98 - nd * 0.2 : 0.55, d));
    commit(OUT_D);

    // 4. Glossy domed blue canopy glass
    poly([[41, cy - 9], [57, cy - 30], [93, cy - 30], [111, cy - 9]], (u, v, x, y, d) => {
      const glint = Math.abs((u - 0.34) + (v - 0.3) * 0.7) < 0.11;
      if (glint) return R_CYAN[9];
      const pillar = Math.abs(u - 0.5) < 0.035;
      if (pillar) return R_DARK[1];
      return shade(R_CYAN, 0.66 - v * 0.52, d);
    });
    commit(OUT_D);

    // 5. Near pair of blue hover ring pods
    drawRing(43, cy + 27, 1, 1.0);
    drawRing(105, cy + 27, 3, 1.0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hovercar_hi;
},
function(){
const walkermech_hi = (() => {
  // 多脚歩行メカ　12fps・48コマ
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

  const R_YELL  = makeRamp(["#754209", "#bd7914", "#f0b924", "#ffe366", "#fffbe0"], 12);
  const R_STEEL = makeRamp(["#1c202e", "#353d54", "#606c87", "#99a7c2", "#d6e0f0"], 10);
  const R_GLASS = makeRamp(["#113770", "#1e71cc", "#57cbff", "#d4f7ff", "#ffffff"], 10);
  const OUT_D = hex("#18141e");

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

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 4.0;
    const cx = 82, cy = 66 + bob;

    const drawLeg = (hx, hy, kx, ky, fx, fy, isFar) => {
      const baseV = isFar ? 0.42 : 0.72;
      cap(hx, hy, kx, ky, 5.2, (u, r, dx, dy, x, y, d) => shade(R_STEEL, clamp(baseV - dy * 0.08, 0.08, 0.96), d));
      cap(kx, ky, fx, fy, 4.8, (u, r, dx, dy, x, y, d) => shade(R_STEEL, clamp(baseV - dx * 0.08, 0.08, 0.96), d));
      ell(kx, ky, 7.0, 7.0, (nx, ny, nd, x, y, d) => shade(R_YELL, clamp((isFar ? 0.48 : 0.85) - (nx + ny) * 0.35, 0.1, 0.98), d));
      ell(fx, fy, 8.0, 4.5, (nx, ny, nd, x, y, d) => shade(R_STEEL, 0.42 - ny * 0.25, d));
      commit(OUT_D);
    };

    const s1 = Math.sin(ph), l1 = Math.max(0, Math.cos(ph)) * 9;
    const s2 = Math.sin(ph + Math.PI), l2 = Math.max(0, Math.cos(ph + Math.PI)) * 9;

    // 1. 2 far-side spider legs
    drawLeg(cx - 16, cy + 16, cx - 34 + s2 * 4.5, cy + 27, cx - 32 + s2 * 9, 118 - l2, true);
    drawLeg(cx + 16, cy + 16, cx + 34 + s1 * 4.5, cy + 27, cx + 32 + s1 * 9, 118 - l1, true);

    // 2. Lower mechanical turret hub ring
    ell(cx, cy + 20, 29, 11.5, (nx, ny, nd, x, y, d) => shade(R_STEEL, 0.65 - ny * 0.42, d));
    commit(OUT_D);

    // 3. Antenna & rounded yellow cockpit pod with warning stripes + glass visor
    cap(cx - 14, cy - 25, cx - 21, cy - 45, 2.2, (u, r, dx, dy, x, y, d) => shade(R_STEEL, 0.7 - dx * 0.15, d));
    ell(cx - 21, cy - 47, 4.0, 4.0, (nx, ny, nd, x, y, d) => shade(R_YELL, (t % 12 < 6 ? 0.98 : 0.55) - nd * 0.2, d));
    commit(OUT_D);

    ell(cx, cy, 34.5, 29.5, (nx, ny, nd, x, y, d) => {
      const nz = Math.sqrt(Math.max(0, 1 - nd));
      const diff = clamp(-0.36 * nx - 0.48 * ny + 0.80 * nz, 0, 1);
      if (ny > 0.48 && ny < 0.72) {
        const stripe = ((x + y) % 14) < 7;
        return stripe ? shade(R_STEEL, 0.22 + diff * 0.25, d) : shade(R_YELL, 0.28 + diff * 0.65, d);
      }
      const seam = Math.abs(nx + 0.15) < 0.025 && ny < 0.48;
      return shade(R_YELL, clamp(0.16 + diff * 0.80 - (seam ? 0.22 : 0), 0.08, 0.99), d);
    });
    // Right-facing bolted circular blue cockpit dome glass
    ell(cx + 18, cy - 2, 14.5, 14.0, (nx, ny, nd, x, y, d) => {
      if (nd > 0.72) return shade(R_STEEL, 0.45 - ny * 0.3, d);
      const nz = Math.sqrt(Math.max(0, 1 - nd / 0.72));
      const diff = clamp(-0.35 * nx - 0.42 * ny + 0.82 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.32 * nx - 0.4 * ny + 0.86 * nz, 0, 1), 14);
      return shade(R_GLASS, clamp(0.14 + diff * 0.65 + spec * 0.52, 0.08, 1.0), d);
    });
    commit(OUT_D);

    // 4. 2 near-side articulated spider legs
    drawLeg(cx - 16, cy + 18, cx - 43 + s1 * 7, cy + 16, cx - 45 + s1 * 9, 130 - l1, false);
    drawLeg(cx + 16, cy + 18, cx + 43 + s2 * 7, cy + 16, cx + 45 + s2 * 9, 130 - l2, false);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return walkermech_hi;
}
]);
