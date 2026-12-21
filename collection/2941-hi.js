window.pixelBatch("2941-hi",[
function(){
const microscopeslide_hi = (() => {
  // プレパラート　12fps・48コマ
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

  const R_GLASS = makeRamp(["#6e90bd", "#a6c6e6", "#d4e7f7", "#f2f8ff", "#ffffff"], 10);
  const R_SPEC  = makeRamp(["#143382", "#286ed9", "#5eb2fa", "#bce6ff"], 10);
  const OUT_D = hex("#161a30"), COL_RIM = hex("#618ec9");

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
    const sheenPos = -24 + ((t + 22) % N) / N * 224;
    const wobX = Math.sin(ph) * 3.2;
    const wobY = Math.cos(ph * 2) * 2.0;

    // 1. 3D beveled lower glass thickness rim
    rbox(18, 98, 128, 12, 2, (u, v, x, y, d) => shade(R_GLASS, v < 0.45 ? 0.45 : 0.16, d));
    // Main transparent slide glass + frosted left label tab (no text!)
    rbox(18, 57, 128, 43, 2, (u, v, x, y, d) => {
      if (x < 39) {
        const frost = ((x + y) & 1) ? 0.04 : -0.04;
        return shade(R_GLASS, clamp(0.84 - v * 0.18 + frost, 0.4, 0.99), d);
      }
      if (v < 0.08 || v > 0.92) return shade(R_GLASS, 0.25, d);
      return shade(R_GLASS, 0.62 - v * 0.14, d);
    });
    commit(OUT_D);
    for (let y = 59; y < 99; y++) data[y * S + 39] = R_GLASS[1];

    // 2. Blue stained cellular biological specimen gently shifting under coverslip
    const sx = 86 + wobX, sy = 77 + wobY;
    ell(sx, sy, 18.5, 14.5, (nx, ny, nd, x, y, d) => {
      if (nd > 0.72) return shade(R_SPEC, 0.92, d);
      const tex = Math.sin(nx * 6) * Math.cos(ny * 5) * 0.08;
      return shade(R_SPEC, clamp(0.58 - nd * 0.25 + tex, 0.18, 0.92), d);
    });
    ell(sx - 4.5, sy - 2, 6.2, 5.2, (nx, ny, nd, x, y, d) => shade(R_SPEC, 0.12 + (1 - nd) * 0.16, d));
    ell(sx + 6.5, sy + 2.5, 3.6, 3.2, (nx, ny, nd, x, y, d) => shade(R_SPEC, 0.12 + (1 - nd) * 0.16, d));
    commit(R_SPEC[0]);

    // 3. Raised square glass coverslip frame over specimen
    const cx0 = 59, cy0 = 57, cw = 54, ch = 43;
    for (let y = cy0; y <= cy0 + ch; y++) {
      for (let x = cx0; x <= cx0 + cw; x++) {
        const top = y === cy0 || y === cy0 + 1;
        const left = x === cx0 || x === cx0 + 1;
        const bot = y === cy0 + ch || y === cy0 + ch - 1;
        const right = x === cx0 + cw || x === cx0 + cw - 1;
        if (top || left) data[y * S + x] = R_GLASS[9];
        else if (bot || right) data[y * S + x] = COL_RIM;
      }
    }

    // 4. Sweeping diagonal white glass reflection ribbon gliding across slide
    for (let y = 59; y <= 98; y++) {
      for (let x = 20; x <= 144; x++) {
        const diag = (x - sheenPos) + (y - 78) * 0.85;
        if (Math.abs(diag) < 4.5 || Math.abs(diag - 10) < 2.2) {
          const cur = data[y * S + x];
          if (cur && cur !== OUT_D && cur !== R_SPEC[0] && cur !== R_SPEC[1]) {
            data[y * S + x] = R_GLASS[9];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microscopeslide_hi;
},
function(){
const barmagnet_hi = (() => {
  // 棒磁石　12fps・48コマ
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

  const R_RED  = makeRamp(["#590e1b", "#961828", "#d42a32", "#f76359", "#ffb5a8"], 10);
  const R_BLUE = makeRamp(["#0f2c70", "#1a4da8", "#2879e3", "#64b6ff", "#c4ecff"], 10);
  const R_FLUX = makeRamp(["#1155a6", "#1d91eb", "#6ee0ff", "#e8fbff"], 8);
  const OUT_D = hex("#161224");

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

  // Pre-bake chunky 3D rectangular bar magnet (LEFT red, RIGHT blue, NO text!)
  const cx = 82, cy = 82;
  const magnetBuf = new Uint32Array(S * S);
  // Top lit face
  poly([[32, cy - 25], [123, cy - 25], [137, cy - 11], [46, cy - 11]], (u, v, x, y, d) => {
    const seamX = cx + 2 + (y - (cy - 25));
    const left = x < seamX;
    return shade(left ? R_RED : R_BLUE, clamp(0.95 - v * 0.22 - (Math.abs(x - seamX) < 1.5 ? 0.5 : 0), 0.1, 0.99), d);
  });
  // Front main face
  poly([[46, cy - 11], [137, cy - 11], [137, cy + 16], [46, cy + 16]], (u, v, x, y, d) => {
    const left = x < cx + 10;
    const seam = Math.abs(x - (cx + 10)) < 1.5;
    if (seam) return OUT_D;
    const sheen = Math.abs(v - 0.18) < 0.08 ? 0.14 : 0;
    return shade(left ? R_RED : R_BLUE, clamp(0.76 - v * 0.45 + sheen, 0.08, 0.95), d);
  });
  // Left beveled end face (red)
  poly([[32, cy - 25], [46, cy - 11], [46, cy + 16], [32, cy + 2]], (u, v, x, y, d) => shade(R_RED, 0.42 - v * 0.26, d));
  commit(OUT_D);
  magnetBuf.set(data);

  return function(frame = 0) {
    data.set(magnetBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const flow = t / N;

    // Dotted cyan magnetic field arcs flowing RED (left) -> BLUE (right)
    const drawArc = (ry, dir, dots) => {
      for (let k = 0; k < dots; k++) {
        const u = ((k / dots) + flow) % 1;
        const ang = Math.PI * (1 - u);
        const px = cx + Math.cos(ang) * 63;
        const py = cy + dir * (14 + Math.sin(ang) * ry);
        const nearMid = Math.abs(u - 0.5) < 0.16;
        const r = nearMid ? 3.2 : 2.6;
        ell(px, py, r, r, (nx, ny, nd, x, y, d) => shade(R_FLUX, nearMid ? 0.95 - nd * 0.2 : ((k & 1) ? 0.68 : 0.35), d));
      }
      commit(0);
    };
    drawArc(50, -1, 14);
    drawArc(28, -1, 10);
    drawArc(50, 1, 14);
    drawArc(28, 1, 10);

    // Re-ensure magnet sits crisply in foreground over inner ends of field arcs
    for (let i = 0; i < S * S; i++) if (magnetBuf[i]) data[i] = magnetBuf[i];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barmagnet_hi;
},
function(){
const newtoncradle_hi = (() => {
  // ニュートンのゆりかご　12fps・48コマ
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

  const R_BASE = makeRamp(["#171929", "#2a3047", "#4f5978", "#8896b8"], 8);
  const R_SILV = makeRamp(["#38425c", "#6c7c9e", "#a9bdd9", "#dbe7f7", "#ffffff"], 12);
  const COL_SPARK = hex("#8ce0ff"), COL_W = hex("#ffffff"), OUT_D = hex("#141526");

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
  function line(x0, y0, x1, y1, col) {
    const vx = x1 - x0, vy = y1 - y0, len = Math.max(1, Math.ceil(Math.hypot(vx, vy)));
    for (let k = 0; k <= len; k++) {
      const px = Math.round(x0 + vx * k / len), py = Math.round(y0 + vy * k / len);
      if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) data[py * S + px] = col;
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

  // Pre-render gleaming chrome steel ball sprite
  const ballR = 8.4, bp = 11, bw = bp * 2 + 1;
  const ballBuf = new Uint32Array(bw * bw);
  for (let j = 0; j < bw; j++) for (let i = 0; i < bw; i++) {
    const dx = i - bp, dy = j - bp, dist = Math.hypot(dx, dy);
    if (dist > ballR + 1.3) continue;
    if (dist > ballR) { ballBuf[j * bw + i] = OUT_D; continue; }
    const nx = dx / ballR, ny = dy / ballR, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const diff = clamp(-0.36 * nx - 0.44 * ny + 0.82 * nz, 0, 1);
    const spec = Math.pow(clamp(-0.32 * nx - 0.40 * ny + 0.86 * nz, 0, 1), 14);
    const rim = dist / ballR > 0.72 && (nx + ny > 0.3) ? 0.18 : 0;
    ballBuf[j * bw + i] = shade(R_SILV, clamp(0.10 + diff * 0.65 + spec * 0.56 + rim, 0.04, 1.0), BAYER[j & 3][i & 3] / 16);
  }
  function stampBall(cx, cy) {
    const ox = Math.round(cx) - bp, oy = Math.round(cy) - bp;
    for (let j = 0; j < bw; j++) {
      const ty = oy + j, row = ty * S, sr = j * bw;
      for (let i = 0; i < bw; i++) {
        const c = ballBuf[sr + i];
        if (c) data[row + ox + i] = c;
      }
    }
  }

  // Pre-bake base frame
  const baseBuf = new Uint32Array(S * S);
  rbox(32, 123, 100, 12, 3, (u, v, x, y, d) => shade(R_BASE, 0.82 - v * 0.55, d));
  cap(41, 47, 36, 123, 3.5, (u, r, dx, dy, x, y, d) => shade(R_SILV, 0.82 - dx * 0.18, d));
  cap(123, 47, 128, 123, 3.5, (u, r, dx, dy, x, y, d) => shade(R_SILV, 0.72 - dx * 0.18, d));
  cap(41, 47, 123, 47, 4.0, (u, r, dx, dy, x, y, d) => shade(R_SILV, 0.88 - dy * 0.16, d));
  commit(OUT_D);
  baseBuf.set(data);

  const restX = [50, 66, 82, 98, 114];
  const barY = 44, len = 57;

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    // Slight phase offset so frame 0 shows iconic swinging steel ball!
    const s = Math.sin(ph + 1.15);
    const leftAng = s < 0 ? s * 0.45 : 0;
    const rightAng = s > 0 ? s * 0.45 : 0;
    const angles = [leftAng, 0, 0, 0, rightAng];

    for (let k = 0; k < 5; k++) {
      const ax = restX[k], ang = angles[k];
      const bx = ax + Math.sin(ang) * len, by = barY + Math.cos(ang) * len;
      line(ax - 4, barY, bx, by, R_BASE[1]);
      line(ax + 4, barY, bx, by, R_BASE[3]);
    }
    for (let k = 0; k < 5; k++) {
      const ax = restX[k], ang = angles[k];
      stampBall(ax + Math.sin(ang) * len, barY + Math.cos(ang) * len);
    }
    if (Math.abs(s) < 0.16) {
      const ix = s <= 0 ? 58 : 106, iy = Math.round(barY + len);
      for (let d = -5; d <= 5; d++) {
        data[(iy + d) * S + ix] = Math.abs(d) < 2 ? COL_W : COL_SPARK;
      }
      data[iy * S + ix - 1] = COL_SPARK;
      data[iy * S + ix + 1] = COL_SPARK;
    }
    // Front silver rail bar across top
    cap(41, 43, 123, 43, 3.2, (u, r, dx, dy, x, y, d) => shade(R_SILV, 0.94 - dy * 0.18, d));
    commit(OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newtoncradle_hi;
},
function(){
const electroscope_hi = (() => {
  // 箔検電器　12fps・48コマ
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

  const R_BASE  = makeRamp(["#1a1d2e", "#2d3247", "#525c7a", "#8a95b3"], 8);
  const R_SILV  = makeRamp(["#5d7094", "#9eb3d4", "#dde8f7", "#ffffff"], 10);
  const R_GLASS = makeRamp(["#7d9ec4", "#bed6ed", "#e8f3fc", "#ffffff"], 8);
  const R_GOLD  = makeRamp(["#8c5d0f", "#d49b1e", "#f7cc38", "#fff099", "#ffffff"], 10);
  const R_SPARK = makeRamp(["#1a88e8", "#5cd4ff", "#d4f9ff", "#ffffff"], 6);
  const OUT_D = hex("#161529"), OUT_G = hex("#916210"), OUT_C = hex("#1b7acc");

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

  const cx = 82, cy = 100;
  const baseBuf = new Uint32Array(S * S);
  // Pre-bake base ring, glass jar, neck stopper, metal rod & top collector disc
  rbox(cx - 24, 134, 49, 12, 4, (u, v, x, y, d) => shade(R_BASE, 0.78 - v * 0.5, d));
  commit(OUT_D);
  ell(cx, cy, 40, 38, (nx, ny, nd, x, y, d) => {
    if (nd > 0.85) return shade(R_GLASS, nx + ny < 0 ? 0.92 : 0.14, d);
    return shade(R_GLASS, 0.76 - nd * 0.25, d);
  });
  rbox(cx - 14, 48, 29, 24, 2, (u, v, x, y, d) => shade(R_GLASS, u < 0.24 ? 0.95 : (u > 0.76 ? 0.22 : 0.65), d));
  rbox(cx - 12, 46, 25, 16, 3, (u, v, x, y, d) => shade(R_BASE, 0.72 - v * 0.45, d));
  commit(OUT_D);
  rbox(cx - 3, 32, 7, 63, 1, (u, v, x, y, d) => shade(R_SILV, 0.92 - u * 0.65, d));
  commit(0);
  // Double-arc left glass highlight
  for (let k = 0; k <= 18; k++) {
    const a = 3.5 + k * 0.045;
    const rx1 = Math.round(cx + Math.cos(a) * 30), ry1 = Math.round(cy + Math.sin(a) * 28);
    data[ry1 * S + rx1] = R_GLASS[7]; data[ry1 * S + rx1 + 1] = R_GLASS[7];
  }
  ell(cx, 30, 30, 8.5, (nx, ny, nd, x, y, d) => shade(R_SILV, clamp(0.82 - ny * 0.45 - nx * 0.18, 0.1, 0.99), d));
  commit(OUT_D);
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    // Slight phase offset so frame 0 shows charged spark + open gold leaves!
    const charge = Math.max(0, Math.sin(ph + 1.15));
    const spread = 0.08 + charge * 0.56;

    const drawLeaf = (sign) => {
      const len = 28;
      const dx = Math.sin(spread) * len * sign, dy = Math.cos(spread) * len;
      poly([
        [cx + sign * 2, 92], [cx + sign * 4.5, 94],
        [cx + dx + sign * 4.5, 92 + dy], [cx + dx - sign * 2, 92 + dy + 2]
      ], (u, v, x, y, d) => shade(R_GOLD, clamp(0.92 - v * 0.48 - u * 0.14, 0.12, 0.99), d));
      commit(OUT_G);
    };
    drawLeaf(-1);
    drawLeaf(1);

    if (charge > 0.18) {
      const r = charge > 0.68 ? 6 : 4;
      const sx = cx + 14, sy = 19;
      for (let d = -r; d <= r; d++) {
        const col = Math.abs(d) <= 1 ? R_SPARK[5] : R_SPARK[2];
        lyr[sy * S + sx + d] = 1; tmp[sy * S + sx + d] = col;
        lyr[(sy + d) * S + sx] = 1; tmp[(sy + d) * S + sx] = col;
      }
      commit(OUT_C);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electroscope_hi;
},
function(){
const geigercounter_hi = (() => {
  // 放射線測定器　12fps・48コマ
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

  const R_YELL = makeRamp(["#754b0c", "#b87f14", "#ebb824", "#ffde59", "#fff5b5"], 12);
  const R_DARK = makeRamp(["#171a29", "#2a3045", "#4c5673", "#8390ad"], 8);
  const R_FACE = makeRamp(["#b0bfd4", "#e3ecf7", "#fffdf5"], 6);
  const R_RED  = makeRamp(["#7a1420", "#d42632", "#ff7a6e"], 6);
  const OUT_D = hex("#181320");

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
  function line(x0, y0, x1, y1, col) {
    const vx = x1 - x0, vy = y1 - y0, len = Math.max(1, Math.ceil(Math.hypot(vx, vy)));
    for (let k = 0; k <= len; k++) {
      const px = Math.round(x0 + vx * k / len), py = Math.round(y0 + vy * k / len);
      data[py * S + px] = col;
      data[py * S + px + 1] = col;
    }
  }

  // Pre-bake static Geiger counter housing, handle, cable & wand probe
  const baseBuf = new Uint32Array(S * S);
  for (let k = 0; k <= 48; k++) {
    const u = k / 48;
    const cx0 = 96 + u * 36 + Math.sin(u * Math.PI) * 7;
    const cy0 = 105 + Math.sin(u * Math.PI * 1.4) * 25;
    cap(cx0, cy0, cx0, cy0, 2.2, () => R_DARK[1]);
  }
  commit(OUT_D);
  // Wand probe detector
  cap(130, 30, 130, 107, 8.8, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.72 - dx * 0.14 - (u > 0.72 ? 0.16 : 0), d));
  rbox(121, 41, 20, 9, 1, (u, v, x, y, d) => shade(R_DARK, 0.88 - u * 0.48, d));
  rbox(121, 57, 20, 9, 1, (u, v, x, y, d) => shade(R_DARK, 0.88 - u * 0.48, d));
  commit(OUT_D);
  // Top carry handle
  cap(36, 39, 82, 39, 5.0, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.82 - dy * 0.14, d));
  cap(36, 39, 36, 52, 4.5, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.65 - dx * 0.12, d));
  cap(82, 39, 82, 52, 4.5, (u, r, dx, dy, x, y, d) => shade(R_DARK, 0.65 - dx * 0.12, d));
  commit(OUT_D);
  // Main yellow rugged housing
  rbox(18, 50, 82, 80, 11, (u, v, x, y, d) => shade(R_YELL, clamp(0.92 - v * 0.56 - (u > 0.86 ? 0.18 : 0), 0.12, 0.99), d));
  // White fan-shaped analog meter screen (no numbers!)
  rbox(27, 59, 64, 37, 6, (u, v, x, y, d) => {
    if (u < 0.06 || u > 0.94 || v < 0.1 || v > 0.9) return R_FACE[0];
    return shade(R_FACE, 0.98 - v * 0.25, d);
  });
  // Dial knob & speaker grille slots
  ell(82, 112, 8.2, 8.2, (nx, ny, nd, x, y, d) => shade(R_DARK, 0.78 - ny * 0.48, d));
  commit(OUT_D);
  // Meter ticks arc (no digits)
  for (let k = -4; k <= 4; k++) {
    const a = -Math.PI / 2 + k * 0.22;
    line(59 + Math.cos(a) * 23, 91 + Math.sin(a) * 23, 59 + Math.cos(a) * 28, 91 + Math.sin(a) * 28, k >= 2 ? R_RED[3] : R_DARK[0]);
  }
  for (const sx of [51, 58, 65]) {
    for (let y = 107; y <= 119; y++) { data[y * S + sx] = R_YELL[1]; data[y * S + sx + 1] = R_YELL[1]; }
  }
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const twitch = Math.sin(ph * 5) * 0.45 + Math.sin(ph * 11) * 0.24 + 0.12;
    const blink = (t % 6 < 3);

    // Twitchy red meter needle
    const nAng = -Math.PI / 2 + twitch * 0.80;
    line(59, 91, 59 + Math.cos(nAng) * 25, 91 + Math.sin(nAng) * 25, R_RED[3]);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy <= 18) data[(91 + dy) * S + 59 + dx] = R_DARK[0];
    }
    // Blinking red warning LED
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 6.2) {
        data[(112 + dy) * S + 36 + dx] = dist > 5.0 ? OUT_D : shade(R_RED, blink ? 0.96 - dist * 0.08 : 0.42, 0.5);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geigercounter_hi;
},
function(){
const centrifuge_hi = (() => {
  // 遠心分離機　12fps・48コマ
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

  const R_WHITE = makeRamp(["#6e85ad", "#a6bcd9", "#dbe7f5", "#ffffff"], 10);
  const R_CYAN  = makeRamp(["#104387", "#1e75c7", "#48baf5", "#b8efff", "#ffffff"], 10);
  const R_DARK  = makeRamp(["#1d263d", "#364463"], 4);
  const COL_G1 = hex("#2cd46f"), COL_G2 = hex("#baffcf"), OUT_D = hex("#14192e");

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

  const cx = 82;
  const baseBuf = new Uint32Array(S * S);
  // Pre-bake low rounded white & cyan benchtop centrifuge housing
  ell(cx, 112, 58, 27, (nx, ny, nd, x, y, d) => shade(R_WHITE, 0.72 - ny * 0.4, d));
  rbox(24, 75, 116, 40, 14, (u, v, x, y, d) => {
    if (v > 0.62) return shade(R_CYAN, clamp(0.68 - Math.abs(u - 0.35) * 0.6 - (v - 0.62) * 0.6, 0.1, 0.92), d);
    return shade(R_WHITE, clamp(0.98 - Math.abs(u - 0.3) * 0.62 - v * 0.14, 0.15, 0.99), d);
  });
  // Control panel bezel (no text)
  rbox(66, 100, 32, 16, 4, () => R_DARK[0]);
  ell(84, 108, 3.6, 3.6, () => R_CYAN[5]);
  ell(93, 108, 3.6, 3.6, () => R_WHITE[3]);
  commit(OUT_D);
  // Recessed circular blue rotor chamber
  ell(cx, 73, 57, 28, (nx, ny, nd, x, y, d) => shade(R_WHITE, clamp(0.86 - ny * 0.42, 0.12, 0.99), d));
  ell(cx, 72, 45, 21.5, (nx, ny, nd, x, y, d) => shade(ny > 0.25 ? R_DARK : R_CYAN, ny > 0.25 ? 0.2 : 0.25, d));
  commit(OUT_D);
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const spin = ph * 5;
    const ledOn = (t % 8 < 4);

    // Blinking green status LED
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy <= 16) data[(108 + dy) * S + 73 + dx] = ledOn ? COL_G2 : COL_G1;
    }

    // Rapidly spinning blue rotor disc & 6 angled micro-tubes
    ell(cx, 71, 37, 16.8, (nx, ny, nd, x, y, d) => {
      if (nd < 0.12) return R_WHITE[9];
      const ang = Math.atan2(ny, nx) - spin;
      return shade(R_CYAN, Math.cos(ang * 3) > 0.25 ? 0.85 : 0.42, d);
    });
    for (let k = 0; k < 6; k++) {
      const ang = k * Math.PI / 3 + spin;
      const tx = cx + Math.cos(ang) * 26.5;
      const ty = 71 + Math.sin(ang) * 11.2;
      ell(tx, ty, 5.2, 3.6, (nx, ny, nd, x, y, d) => shade(R_WHITE, ny < 0 ? 0.99 : 0.55, d));
    }
    commit(R_CYAN[1]);

    // Glossy translucent domed clear upper lid rim & reflection highlight
    ell(cx, 66, 51, 25.5, (nx, ny, nd, x, y, d) => {
      if (nd > 0.88) return nx + ny < 0 ? R_WHITE[9] : R_CYAN[6];
      if (nd > 0.50 && nx < -0.08 && ny < 0.15 && d < 0.48) return R_WHITE[9];
      return 0;
    });
    commit(0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return centrifuge_hi;
},
function(){
const benzenemodel_hi = (() => {
  // 分子構造模型　12fps・48コマ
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

  const R_CARB = makeRamp(["#11121c", "#232636", "#424a61", "#7885a3", "#b8c6de", "#ffffff"], 12);
  const R_HYDR = makeRamp(["#3e496b", "#7788ad", "#b5c5de", "#e6eef9", "#ffffff"], 10);
  const R_BOND = makeRamp(["#222638", "#586685", "#9fb0cc", "#e6effa"], 8);
  const OUT_D = hex("#11111f");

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
  function drawBond(x0, y0, x1, y1, r) {
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    const len = Math.sqrt(l2) || 1, ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    const bx0 = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const bx1 = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const by0 = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const by1 = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const rx = x - x0, ry = y - y0;
      const s = rx * ux + ry * uy, u = rx * nx + ry * ny;
      if (s < 0 || s > len || Math.abs(u) > r + 1.2) continue;
      const i = y * S + x; lyr[i] = 1;
      if (Math.abs(u) > r - 0.3) tmp[i] = OUT_D;
      else {
        const un = u / r, z = Math.sqrt(Math.max(0.05, 1 - un * un));
        tmp[i] = shade(R_BOND, clamp(0.2 + (-un * 0.42 + z * 0.56), 0.08, 0.99), BAYER[y & 3][x & 3] / 16);
      }
    }
  }
  function drawAtom(cx, cy, rad, ramp, shift) {
    const x0 = Math.max(4, Math.floor(cx - rad - 2)), x1 = Math.min(S - 5, Math.ceil(cx + rad + 2));
    const y0 = Math.max(4, Math.floor(cy - rad - 2)), y1 = Math.min(S - 5, Math.ceil(cy + rad + 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy);
      if (dist > rad + 1.3) continue;
      const i = y * S + x; lyr[i] = 1;
      if (dist > rad) { tmp[i] = OUT_D; continue; }
      const nx = dx / rad, ny = dy / rad, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lx = -0.38 + shift, ly = -0.44, lz = 0.80;
      const diff = clamp(lx * nx + ly * ny + lz * nz, 0, 1);
      const spec = Math.pow(clamp((lx * 0.85) * nx + ly * ny + 0.86 * nz, 0, 1), 16);
      const rim = dist / rad > 0.72 && (nx + ny > 0.35) ? 0.14 : 0;
      tmp[i] = shade(ramp, clamp(0.08 + diff * 0.62 + spec * 0.58 + rim, 0.04, 1.0), BAYER[y & 3][x & 3] / 16);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const cx = 82, cy = 82;
    const yaw = Math.sin(ph) * 0.68;
    const tilt = 0.24;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const project = (x, y, z) => {
      const rx = x * cyaw + z * syaw;
      const rz = -x * syaw + z * cyaw;
      const ry = y * ct - rz * st;
      const pz = y * st + rz * ct;
      const sc = 1 + pz * 0.004;
      return { x: cx + rx * sc, y: cy + ry * sc, z: pz, sc };
    };

    const C = [], H = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      C.push({ ...project(Math.cos(a) * 33, Math.sin(a) * 33, 0), kind: "C", r: 12.6 });
      H.push({ ...project(Math.cos(a) * 60, Math.sin(a) * 60, 0), kind: "H", r: 8.6 });
    }
    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = C[k], b = C[(k + 1) % 6], h = H[k];
      items.push({ type: "bond", p1: a, p2: b, r: 3.4, z: (a.z + b.z) * 0.5 - 1 });
      items.push({ type: "bond", p1: a, p2: h, r: 2.8, z: (a.z + h.z) * 0.5 - 1 });
      items.push({ type: "atom", p: a, z: a.z });
      items.push({ type: "atom", p: h, z: h.z });
    }
    items.sort((u, v) => u.z - v.z);
    const shift = yaw * 0.34;
    for (const it of items) {
      if (it.type === "bond") drawBond(it.p1.x, it.p1.y, it.p2.x, it.p2.y, it.r);
      else drawAtom(it.p.x, it.p.y, it.p.r * it.p.sc, it.p.kind === "C" ? R_CARB : R_HYDR, shift);
      commit(0);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return benzenemodel_hi;
},
function(){
const plantcell_hi = (() => {
  // 植物細胞　12fps・48コマ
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

  const R_WALL = makeRamp(["#163b22", "#266634", "#3ea14a", "#78cc66", "#bbf09c"], 10);
  const R_CYTO = makeRamp(["#9ad98c", "#c9edbc", "#ebfae3"], 6);
  const R_VAC  = makeRamp(["#1c7ab8", "#50bdf0", "#9ee4fc", "#e6faff"], 8);
  const R_NUC  = makeRamp(["#142c78", "#2758c9", "#5c9bf5", "#bddbff"], 10);
  const OUT_D = hex("#111f16");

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

  const cx = 82, cy = 82;
  function hexPts(rad) {
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.92]);
    }
    return pts;
  }

  // Pre-bake hexagonal cell wall, cytoplasm, central vacuole & blue nucleus
  const baseBuf = new Uint32Array(S * S);
  poly(hexPts(66), (u, v, x, y, d) => {
    const grain = Math.sin(x * 0.25 + y * 0.22) * 0.05;
    return shade(R_WALL, clamp(0.84 - v * 0.58 + grain, 0.1, 0.96), d);
  });
  commit(OUT_D);
  poly(hexPts(55), (u, v, x, y, d) => shade(R_CYTO, clamp(0.95 - (u + v) * 0.42, 0.1, 0.99), d));
  commit(R_WALL[1]);
  ell(cx + 9, cy + 5, 25.5, 22, (nx, ny, nd, x, y, d) => {
    if (nd > 0.84) return R_VAC[1];
    const nz = Math.sqrt(Math.max(0, 1 - nd));
    const diff = clamp(-0.38 * nx - 0.42 * ny + 0.8 * nz, 0, 1);
    return shade(R_VAC, clamp(0.22 + diff * 0.78, 0.1, 1.0), d);
  });
  commit(R_VAC[0]);
  ell(cx - 22, cy - 7, 14.5, 14, (nx, ny, nd, x, y, d) => {
    const nucleolus = Math.hypot(nx - 0.12, ny - 0.10) < 0.36;
    if (nucleolus) return shade(R_NUC, 0.14 + (1 - nd) * 0.1, d);
    const nz = Math.sqrt(Math.max(0, 1 - nd));
    const diff = clamp(-0.35 * nx - 0.42 * ny + 0.82 * nz, 0, 1);
    return shade(R_NUC, clamp(0.24 + diff * 0.76, 0.1, 1.0), d);
  });
  commit(R_NUC[0]);
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;

    // 5 oval green chloroplasts circulating smoothly clockwise inside cell wall
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph;
      const ox = cx + Math.cos(ang) * 42.5;
      const oy = cy + Math.sin(ang) * 37.5;
      ell(ox, oy, 8.8, 5.4, (nx, ny, nd, x, y, d) => {
        const grana = Math.abs(Math.sin(nx * 5)) < 0.25 && Math.abs(ny) < 0.55;
        if (Math.abs(ny) < 0.18 || grana) return R_WALL[1];
        return shade(R_WALL, clamp(0.75 - ny * 0.42, 0.15, 0.96), d);
      });
    }
    commit(R_WALL[0]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plantcell_hi;
},
function(){
const whitecell_hi = (() => {
  // 白血球　12fps・48コマ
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

  const R_MEM = makeRamp(["#9f92c7", "#ccc3e8", "#ebe5fc", "#ffffff"], 10);
  const R_NUC = makeRamp(["#381463", "#64269e", "#9445d4", "#d18cff"], 10);
  const OUT_D = hex("#2a1a45");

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
    const cx = 74, cy = 82;
    // Slight phase offset so frame 0 shows the pseudopod nicely extended right!
    const pod = Math.max(0, Math.sin(ph + 1.1)) * 22.5;

    // 1. Undulating translucent-look pale white-violet membrane
    for (let y = 16; y <= 148; y++) {
      const dy = y - cy;
      for (let x = 14; x <= 152; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > 76) continue;
        const ang = Math.atan2(dy, dx);
        const ca = Math.max(0, Math.cos(ang));
        const wobble = Math.sin(ang * 5 + ph * 2) * 3.2 + Math.cos(ang * 3 - ph) * 2.4;
        const c2 = ca * ca;
        const target = 49.5 + wobble + c2 * c2 * pod;
        if (r <= target) {
          const u = r / target;
          const d = BAYER[y & 3][x & 3] / 16;
          const gloss = Math.hypot(dx + 16, dy + 18) < 17 ? 0.3 : 0;
          const edge = u > 0.78 ? -0.45 * (u - 0.78) / 0.22 : 0;
          const grad = -(dx + dy) * 0.005;
          const i = y * S + x; lyr[i] = 1;
          tmp[i] = shade(R_MEM, clamp(0.76 + grad + gloss + edge, 0.05, 0.99), d);
        }
      }
    }
    commit(OUT_D);

    // 2. Deep purple 3-lobed chromatin-bridged nucleus inside cell
    const nxOff = pod * 0.25;
    cap(cx - 16 + nxOff, cy - 11, cx + 14 + nxOff, cy - 9, 5.0, () => R_NUC[0]);
    cap(cx - 16 + nxOff, cy - 11, cx - 2 + nxOff, cy + 16, 5.0, () => R_NUC[0]);
    const lobe = (lx, ly, rx, ry) => {
      ell(lx + nxOff, ly, rx, ry, (nx, ny, nd, x, y, d) => {
        const nz = Math.sqrt(Math.max(0, 1 - nd));
        const diff = clamp(-0.36 * nx - 0.42 * ny + 0.82 * nz, 0, 1);
        return shade(R_NUC, clamp(0.14 + diff * 0.82, 0.08, 0.99), d);
      });
    };
    lobe(cx - 18, cy - 11, 14.5, 12.2);
    lobe(cx + 14, cy - 9, 12.8, 11.2);
    lobe(cx - 2, cy + 16, 14.5, 11.6);
    commit(R_NUC[0]);

    // Soft glossy highlight bubble on upper-left membrane
    ell(cx - 21, cy - 25, 6.2, 4.2, () => R_MEM[9]);
    commit(0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whitecell_hi;
},
function(){
const neuron_hi = (() => {
  // 神経細胞　12fps・48コマ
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

  const R_SOMA  = makeRamp(["#112d73", "#1e56bf", "#3d8ee8", "#8ec8ff"], 10);
  const R_MYEL  = makeRamp(["#1a83ab", "#3fbbe3", "#9ee6fa", "#e6faff"], 8);
  const R_PULSE = makeRamp(["#e09a1e", "#ffd445", "#fffbe0", "#ffffff"], 8);
  const OUT_D = hex("#13172e");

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

  // Pre-bake static neuron soma, dendrites, axon & terminal twigs
  const sx = 48, sy = 82;
  const baseBuf = new Uint32Array(S * S);
  cap(sx + 13, sy, 128, sy, 3.3, (u, r, dx, dy, x, y, d) => shade(R_SOMA, 0.72 - dy * 0.14, d));
  cap(123, sy, 136, sy - 15, 2.7, (u, r, dx, dy, x, y, d) => shade(R_SOMA, 0.65 - dy * 0.1, d));
  cap(136, sy - 15, 143, sy - 20, 2.0, () => R_SOMA[7]);
  cap(126, sy, 143, sy - 2, 2.7, (u, r, dx, dy, x, y, d) => shade(R_SOMA, 0.65 - dy * 0.1, d));
  cap(123, sy, 136, sy + 15, 2.7, (u, r, dx, dy, x, y, d) => shade(R_SOMA, 0.48 - dy * 0.1, d));
  cap(136, sy + 15, 143, sy + 20, 2.0, () => R_SOMA[3]);
  ell(143, sy - 20, 4.0, 4.0, (nx, ny, nd, x, y, d) => shade(R_SOMA, 0.85 - nd * 0.3, d));
  ell(143, sy - 2, 4.0, 4.0, (nx, ny, nd, x, y, d) => shade(R_SOMA, 0.85 - nd * 0.3, d));
  ell(143, sy + 20, 4.0, 4.0, (nx, ny, nd, x, y, d) => shade(R_SOMA, 0.65 - nd * 0.3, d));
  commit(OUT_D);

  const rays = [
    [-22,-27,-29,-33],[-24,-7,-31,-4],[-22,22,-29,31],
    [-7,-29,-4,-38],[-4,29,-2,38],[9,-24,15,-31],[9,24,13,31]
  ];
  for (const [x1, y1, x2, y2] of rays) {
    cap(sx, sy, sx + x1, sy + y1, 4.8, (u, r, dx, dy, x, y, d) => shade(R_SOMA, 0.72 - dy * 0.08, d));
    cap(sx + x1, sy + y1, sx + x2, sy + y2, 2.4, () => R_SOMA[7]);
  }
  ell(sx, sy, 19.5, 19.0, (nx, ny, nd, x, y, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - nd));
    const diff = clamp(-0.36 * nx - 0.42 * ny + 0.82 * nz, 0, 1);
    return shade(R_SOMA, clamp(0.14 + diff * 0.78, 0.08, 0.99), d);
  });
  commit(OUT_D);
  baseBuf.set(data);

  return function(frame = 0) {
    data.set(baseBuf);
    clearL();
    const t = ((frame % N) + N) % N;
    // Slight phase offset so frame 0 shows the yellow signal racing visibly across axon!
    const pulseX = 44 + (((t + 16) % N) / N) * 108;

    // 3 plump sky-cyan myelin sheaths lighting up as electric pulse zips past
    for (const mx of [76, 96, 116]) {
      const lit = Math.abs(mx - pulseX) < 12;
      cap(mx - 6, sy, mx + 6, sy, 8.6, (u, r, dx, dy, x, y, d) => {
        if (lit && Math.abs(dy) < 4.5) return R_PULSE[7];
        if (lit) return shade(R_PULSE, 0.65 - Math.abs(dy) * 0.04, d);
        return shade(R_MYEL, clamp(0.82 - dy * 0.085, 0.08, 0.99), d);
      });
    }
    commit(OUT_D);

    // Soma nucleus glows golden-white when pulse originates
    const birth = pulseX < 62;
    ell(sx - 2, sy, 8.8, 8.4, (nx, ny, nd, x, y, d) => {
      if (birth) return shade(R_PULSE, clamp(1.0 - nd * 0.65, 0.25, 1.0), d);
      return shade(R_MYEL, clamp(0.95 - Math.hypot(nx + 0.25, ny + 0.25) * 0.65, 0.15, 0.99), d);
    });
    commit(0);

    // Traveling glowing golden action potential spark
    if (pulseX <= 142) {
      ell(pulseX, sy, 9.2, 6.8, (nx, ny, nd, x, y, d) => shade(R_PULSE, clamp(1.0 - nd * 0.6, 0.3, 1.0), d));
      commit(0);
      for (const tx of [pulseX - 11, pulseX - 18]) {
        if (tx >= 54 && tx <= 132) {
          const ix = Math.round(tx);
          data[sy * S + ix] = R_PULSE[4];
          data[sy * S + ix + 1] = R_PULSE[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neuron_hi;
}
]);
