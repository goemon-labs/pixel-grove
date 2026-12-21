window.pixelBatch("2661-hi",[
function(){
const warp_floor_hi = (() => {
  // ワープの魔法床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ST = makeRamp(["#383a4c", "#4e5268", "#656a82", "#8288a2", "#a2a8c2"], 10);
  const R_RUNE = makeRamp(["#1f4684", "#2e6ec2", "#4caae8", "#8ce0ff", "#e8fbff", "#ffffff"], 12);
  const OUT = hex("#161624"), RUNE_M = hex("#4eaae8"), RUNE_L = hex("#96e2ff"), RUNE_W = hex("#f0fcff");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  const cx = 81.5, cy = 69;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  function runeType(x, y) {
    const dx = x - cx, dy = (y - cy) * 1.24;
    const r = Math.hypot(dx, dy);
    const adx = Math.abs(dx), ady = Math.abs(dy);
    if (r < 7.2) return 2;
    const outer = Math.abs(r - 36.5) < 1.9;
    const inner = Math.abs(r - 25.8) < 1.6;
    const star = Math.abs(adx * 0.707 + ady * 0.707 - 18.2) < 1.5 && r <= 26.2;
    const cross = (adx < 1.8 || ady < 1.8) && r > 7.8 && r <= 26.0;
    const tick = (Math.abs(r - 31.2) < 3.6) && ((Math.abs(dx) < 1.4 && ady > 26) || (Math.abs(dy) < 1.4 && adx > 26));
    return (outer || inner || star || cross || tick) ? 1 : 0;
  }

  const base = new Uint32Array(S * S);
  const runeIdx = [], runeAng = [], runeKind = [];
  const sideRuneIdx = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      const n = snoise(x * 0.14, y * 0.14);
      if (y <= TY1) {
        const rn = runeType(x, y);
        if (rn > 0) {
          runeIdx.push(i);
          runeAng.push(Math.atan2(y - cy, x - cx));
          runeKind.push(rn);
          base[i] = R_RUNE[4];
        } else {
          const border = Math.abs(x - X0 - 5) <= 1 || Math.abs(x - X1 + 5) <= 1 || Math.abs(y - TY0 - 5) <= 1 || Math.abs(y - TY1 + 3) <= 1;
          let sv = border ? 0.16 : 0.56 + (n - 0.5) * 0.22;
          if (y <= TY0 + 3 || y >= TY1 - 2) sv = 0.86;
          // Subtle blue ambient glow in stone near rune lines
          const r = Math.hypot(x - cx, (y - cy) * 1.24);
          let col = R_ST[clamp((sv * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
          if (r < 42 && Math.abs(r - 36.5) < 5.5) col = mix(col, RUNE_M, 0.20 * (1 - Math.abs(r - 36.5) / 5.5));
          else if (r < 14) col = mix(col, RUNE_M, 0.30 * (1 - r / 14));
          base[i] = col;
        }
      } else {
        const dy = y - TY1;
        const sideGlow = (Math.abs(x - 52) <= 2 || Math.abs(x - 82) <= 2 || Math.abs(x - 111) <= 2) && dy >= 7 && dy <= 16;
        if (sideGlow) {
          sideRuneIdx.push(i);
          base[i] = RUNE_M;
        } else {
          base[i] = (dy <= 2 || dy >= 22) ? R_ST[0] : R_ST[clamp(((0.46 - dy / 48 + (n - 0.5) * 0.22) * 9 + (dit - 0.5) * 0.4) | 0, 0, 6)];
        }
      }
    }
  }

  const motes = [[70, 0], [80, 8], [92, 16], [75, 24], [88, 32], [82, 40], [66, 20], [97, 12]];
  const rLen = runeIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(sweep * 2);
    data.set(base);

    // Clockwise sweeping rune luminescence
    for (let k = 0; k < rLen; k++) {
      const i = runeIdx[k];
      const kind = runeKind[k];
      const diff = ((runeAng[k] - sweep) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (kind === 2) {
        data[i] = pulse > 0.55 ? RUNE_W : RUNE_L;
      } else if (diff < 0.52) {
        data[i] = RUNE_W;
      } else if (diff < 1.35) {
        data[i] = RUNE_L;
      } else if (diff < 2.8) {
        data[i] = RUNE_M;
      } else {
        data[i] = R_RUNE[1];
      }
    }

    const sideCol = pulse > 0.5 ? RUNE_L : RUNE_M;
    for (let k = 0; k < sideRuneIdx.length; k++) data[sideRuneIdx[k]] = sideCol;

    // Rising cyan magic particles floating upward from portal center
    for (const [mx, delay] of motes) {
      const mt = (t + delay) % N;
      if (mt >= 42) continue;
      const py = Math.round(74 - (mt / N) * 56);
      const px = Math.round(mx + Math.sin(mt * 0.25 + mx) * 2.8);
      if (py < 18) continue;
      const col = mt < 14 ? RUNE_W : mt < 28 ? RUNE_L : RUNE_M;
      plot(px, py, col); plot(px + 1, py, col);
      if (mt < 22) { plot(px, py + 1, RUNE_M); plot(px, py + 2, R_RUNE[2]); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warp_floor_hi;
},
function(){
const ancient_ruin_floor_hi = (() => {
  // 古代遺跡の床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ST = makeRamp(["#6e563c", "#8f7250", "#b08e66", "#ccb082", "#e2caa0", "#f0e2c2"], 12);
  const R_SIDE = makeRamp(["#463525", "#604b36", "#80664a", "#9c805e"], 8);
  const OUT = hex("#30241a"), GROOVE = hex("#473726");
  const GOLD_D = hex("#c28e2a"), GOLD_M = hex("#eaba3e"), GOLD_H = hex("#ffe876"), GOLD_W = hex("#fffcd6");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    if (x > X1 - 16 && y < TY0 + 16 && (x - (X1 - 16)) + (TY0 + 16 - y) > 13) return false;
    if (x < X0 + 13 && y > SY1 - 13 && (X0 + 13 - x) + (y - (SY1 - 13)) > 10) return false;
    if (x <= X0 + 3 && y >= 58 && y <= 67) return false;
    const tl = (x - X0) + (y - TY0), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && br >= 6;
  }

  const grooveMap = new Int16Array(S * S);
  grooveMap.fill(-1);
  const groovePath = [];
  function addSeg(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, y = cy + dy;
          const idx = y * S + x;
          if (grooveMap[idx] === -1) {
            grooveMap[idx] = groovePath.length;
            groovePath.push(idx);
          }
        }
      }
    }
  }
  addSeg(34, 42, 118, 42);
  addSeg(118, 42, 118, 94);
  addSeg(118, 94, 34, 94);
  addSeg(34, 94, 34, 56);
  addSeg(34, 56, 102, 56);
  addSeg(102, 56, 102, 80);
  addSeg(102, 80, 52, 80);
  addSeg(52, 80, 52, 69);
  addSeg(52, 69, 88, 69);
  const pathLen = groovePath.length;

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      const n1 = snoise(x * 0.11, y * 0.11);
      const n2 = hash2(x, y);
      if (y <= TY1) {
        if (grooveMap[i] >= 0) {
          base[i] = GROOVE;
        } else {
          const nearTop = grooveMap[(y - 2) * S + x] >= 0 || grooveMap[(y - 1) * S + x] >= 0;
          const nearBot = grooveMap[(y + 1) * S + x] >= 0;
          let v = 0.56 + (n1 - 0.5) * 0.30 + (n2 > 0.92 ? -0.18 : n2 < 0.06 ? 0.14 : 0);
          if (nearTop || y <= TY0 + 3 || y >= TY1 - 2) v += 0.24;
          else if (nearBot) v -= 0.16;
          // Hairline weathered crack top-right
          if (x > 106 && y < 56 && Math.abs((x + y) - 156) <= 0.8) base[i] = GROOVE;
          else base[i] = R_ST[clamp((v * 11 + (dit - 0.5) * 0.45) | 0, 0, 11)];
        }
      } else {
        const dy = y - TY1;
        const crack = (Math.abs(x - 62) <= 1 && dy > 6) || (Math.abs(x - 106) <= 1 && dy < 16);
        base[i] = (crack || dy <= 2 || dy >= 22) ? R_SIDE[0] : R_SIDE[clamp(((0.62 - dy / 34 + (n1 - 0.5) * 0.26) * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const head = ((t + 16) % N) / N * (pathLen + 420) - 100;
    data.set(base);

    // Single luminous golden trail gliding along carved meander groove
    for (let k = 0; k < pathLen; k++) {
      const dist = head - k;
      if (dist >= 0 && dist < 340) {
        const idx = groovePath[k];
        if (dist < 65) data[idx] = GOLD_W;
        else if (dist < 165) data[idx] = GOLD_H;
        else if (dist < 255) data[idx] = GOLD_M;
        else data[idx] = GOLD_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_ruin_floor_hi;
},
function(){
const coral_reef_bed_hi = (() => {
  // サンゴ礁の海底 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_SAND = makeRamp(["#8eb4b0", "#b8ccb4", "#dfdcb8", "#f0e8ca"], 8);
  const R_SIDE = makeRamp(["#426476", "#648a94", "#82a8ac"], 6);
  const R_ROCK = makeRamp(["#384660", "#556882", "#788fa8", "#9cb4c8"], 8);
  const R_PK = makeRamp(["#9e2d60", "#d44c80", "#f478a4", "#ffb4cc", "#ffe2ec"], 10);
  const R_OR = makeRamp(["#9f3d1d", "#d4622c", "#f49242", "#ffc878", "#ffeed0"], 10);
  const OUT = hex("#1a2e44"), CAUS = hex("#78e0f6"), CAUS_W = hex("#d4faff"), WHITE = hex("#ffffff");

  const X0 = 18, X1 = 145, TY0 = 52, TY1 = 122, SY1 = 144;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }

  const base = new Uint32Array(S * S);
  const sandIdx = [];
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }
      const n = snoise(x * 0.14, y * 0.14);
      if (y <= TY1) {
        sandIdx.push(i);
        base[i] = R_SAND[clamp(((0.46 + (n - 0.5) * 0.45 + (y >= TY1 - 3 ? 0.25 : 0)) * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      } else {
        const dy = y - TY1;
        base[i] = (dy <= 2 || dy >= 18) ? R_SIDE[0] : R_SIDE[clamp(((0.7 - dy / 26 + (n - 0.5) * 0.28) * 5) | 0, 0, 5)];
      }
    }
  }

  // Precompute foreground reef rocks + branching pink & orange corals into static overlay
  const overOcc = new Uint8Array(S * S);
  const overCol = new Uint32Array(S * S);
  const rocks = [[55, 96, 22, 12], [102, 100, 20, 12], [80, 107, 15, 9]];
  for (const [rx, ry, rw, rh] of rocks) {
    for (let dy = -rh; dy <= rh; dy++) {
      for (let dx = -rw; dx <= rw; dx++) {
        const d = Math.hypot(dx / rw, dy / rh);
        if (d > 1.0) continue;
        const x = rx + dx, y = ry + dy, i = y * S + x;
        overOcc[i] = 1;
        if (d > 0.85) overCol[i] = OUT;
        else {
          const n = snoise(x * 0.22, y * 0.22);
          const lit = clamp(0.55 - dx / (rw * 2.2) - dy / (rh * 1.4) + (n - 0.5) * 0.35, 0, 1);
          overCol[i] = R_ROCK[clamp((lit * 7) | 0, 0, 7)];
        }
      }
    }
  }

  function stampCoral(segments, ramp) {
    const mask = new Uint8Array(S * S);
    const cols = new Uint32Array(S * S);
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [ax, ay, bx, by, r] of segments) {
      const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2;
      for (let s = 0; s <= steps; s++) {
        const cx = ax + (bx - ax) * s / steps, cy = ay + (by - ay) * s / steps;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy);
            if (dist > r) continue;
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            const i = y * S + x;
            const bump = (hash2(x, y) > 0.86 ? 0.14 : hash2(x + 9, y + 3) < 0.1 ? -0.14 : 0);
            const lit = clamp(0.58 - (dx / r) * 0.42 - (dy / r) * 0.35 + bump, 0, 1);
            mask[i] = 1;
            cols[i] = ramp[clamp((lit * 9) | 0, 0, 9)];
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (mask[i]) { overOcc[i] = 1; overCol[i] = cols[i]; }
        else if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) { overOcc[i] = 1; overCol[i] = OUT; }
      }
    }
  }
  stampCoral([
    [55, 94, 52, 62, 6.0], [53, 74, 36, 52, 4.6], [36, 52, 31, 40, 3.6],
    [53, 66, 68, 44, 4.4], [68, 44, 71, 33, 3.4], [52, 64, 48, 42, 3.8]
  ], R_PK);
  stampCoral([
    [104, 99, 106, 68, 5.4], [105, 79, 122, 60, 4.3], [122, 60, 128, 49, 3.2],
    [105, 74, 90, 54, 4.0], [90, 54, 88, 42, 3.1]
  ], R_OR);

  const overIdx = [];
  for (let i = 0; i < S * S; i++) if (overOcc[i]) overIdx.push(i);
  const sandFiltered = sandIdx.filter(i => !overOcc[i]);
  const sLen = sandFiltered.length, oLen = overIdx.length;
  const bubbles = [[74, 0, 2], [62, 12, 1], [98, 24, 2], [82, 36, 1], [114, 18, 2], [68, 40, 1]];

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Undulating blue-white caustic light web across seabed sand
    for (let k = 0; k < sLen; k++) {
      const i = sandFiltered[k];
      const x = i % S, y = (i / S) | 0;
      const w1 = Math.sin(x * 0.1 + y * 0.09 + ph);
      const w2 = Math.cos(x * 0.08 - y * 0.13 - ph);
      const net = Math.abs(w1 + w2);
      if (net < 0.18) data[i] = CAUS_W;
      else if (net < 0.36) {
        const dit = BAYER[y & 3][x & 3] / 16;
        if (dit < 0.65) data[i] = CAUS;
      }
    }

    // Stamp reef rocks & branching corals
    for (let k = 0; k < oLen; k++) {
      const i = overIdx[k];
      data[i] = overCol[i];
    }

    // Rising fine white bubbles drifting upward between corals
    for (const [bx0, delay, r] of bubbles) {
      const bt = (t + delay) % N;
      if (bt >= 44) continue;
      const by = Math.round(92 - (bt / N) * 68);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 3.5);
      if (r === 2) {
        plot(bx, by, WHITE); plot(bx + 1, by, CAUS_W);
        plot(bx, by + 1, CAUS_W); plot(bx + 1, by + 1, CAUS);
      } else {
        plot(bx, by, WHITE); plot(bx + 1, by, CAUS);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_bed_hi;
},
function(){
const waterfall_basin_hi = (() => {
  // 滝つぼ 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ROCK = makeRamp(["#303542", "#4a5160", "#687080", "#8991a0", "#aab2c0"], 10);
  const R_WATER = makeRamp(["#0a3e64", "#12688d", "#1e96b2", "#50c6d4", "#baf0ff", "#ffffff"], 12);
  const OUT = hex("#141a26"), FOAM = hex("#d8f6ff"), WHITE = hex("#ffffff");

  const cx = 81.5, cy = 82;
  function inOuter(x, y) {
    const nx = (x - cx) / 62, ny = (y - cy) / 51;
    const bump = Math.sin(x * 0.14 + 0.5) * 0.08 + Math.cos(y * 0.16 - 0.3) * 0.08 + (snoise(x * 0.09, y * 0.09) - 0.5) * 0.1;
    return nx * nx + ny * ny + bump < 1.0;
  }
  function inPool(x, y) {
    const nx = (x - cx) / 44, ny = (y - (cy - 2)) / 32.5;
    const bump = Math.sin(x * 0.13) * 0.05 + Math.cos(y * 0.15) * 0.05;
    return nx * nx + ny * ny + bump < 1.0;
  }

  const base = new Uint32Array(S * S);
  const poolIdx = [], poolPD = [], poolAng = [], poolNorth = [];

  for (let y = 22; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      if (!inOuter(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !inOuter(x - 1, y) || !inOuter(x + 1, y) || !inOuter(x, y - 1) || !inOuter(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      if (inPool(x, y)) {
        const pd = Math.hypot((x - cx) / 42.5, (y - (cy - 2)) / 31);
        poolIdx.push(i);
        poolPD.push(pd);
        poolAng.push(Math.atan2(y - (cy - 2), x - cx));
        poolNorth.push(!inPool(x, y - 3) || !inPool(x, y - 6));
        base[i] = R_WATER[2];
      } else {
        const rim = inPool(x - 1, y) || inPool(x + 1, y) || inPool(x, y - 1) || inPool(x, y + 1);
        if (rim) { base[i] = OUT; continue; }
        const n = snoise(x * 0.12, y * 0.12);
        const strata = Math.sin(x * 0.11 + y * 0.18 + n * 2.0) * 0.24;
        const lit = clamp(0.46 + (y < 58 ? 0.22 : y > 114 ? -0.26 : 0) + strata + (n - 0.5) * 0.22, 0, 1);
        base[i] = R_ROCK[clamp((lit * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
      }
    }
  }

  const pLen = poolIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    for (let k = 0; k < pLen; k++) {
      const i = poolIdx[k];
      const x = i % S, y = (i / S) | 0;
      const pd = poolPD[k], ang = poolAng[k];
      const dit = BAYER[y & 3][x & 3] / 16;
      const churn = Math.sin(ang * 6 + ph * 2) * 0.045;

      if (pd < 0.26 + churn) {
        data[i] = (dit < 0.55 || pd < 0.16) ? WHITE : FOAM;
        continue;
      }
      let v = poolNorth[k] ? 0.08 : clamp(0.18 + pd * 0.58 + Math.sin(ang * 4 - ph) * 0.05, 0, 0.85);
      let col = R_WATER[clamp((v * 9 + (dit - 0.5) * 0.42) | 0, 0, 8)];
      for (const off of [0, 24]) {
        const rp = ((t + off) % N) / N;
        const rr = 0.22 + rp * 0.72;
        if (Math.abs(pd - rr) < 0.058 && rp < 0.94) {
          col = rp < 0.46 ? WHITE : FOAM;
        }
      }
      data[i] = col;
    }

    // Active jumping white splash droplets popping around the plunge center
    for (let d = 0; d < 8; d++) {
      const ang = (d / 8) * Math.PI * 2 + t * 0.05;
      const dt = (t + d * 6) % 16;
      const dist = 7 + dt * 1.18;
      const sx = Math.round(cx + Math.cos(ang) * dist);
      const sy = Math.round(cy - 2 + Math.sin(ang) * dist * 0.55 - (dt * 2.0 - dt * dt * 0.155));
      plot(sx, sy, WHITE); plot(sx + 1, sy, WHITE);
      if (dt < 9) { plot(sx, sy + 1, FOAM); plot(sx + 1, sy + 1, FOAM); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterfall_basin_hi;
},
function(){
const hot_spring_pool_hi = (() => {
  // 露天の岩湯 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ROCK = makeRamp(["#3e3c46", "#585660", "#76747f", "#9896a0", "#bcbac2"], 10);
  const R_WATER = makeRamp(["#86b6c4", "#b2d6dc", "#d2eaec", "#eaf6f8", "#ffffff"], 10);
  const OUT = hex("#1e202a"), WHITE = hex("#ffffff"), STEAM_EDGE = hex("#b4c8dc");

  const cx = 81.5, cy = 96;
  const boulders = [
    [34, 92, 18.5, 15.2], [53, 72, 20.0, 14.5], [82, 65, 23.0, 15.0], [111, 72, 20.0, 15.0],
    [129, 94, 17.5, 15.8], [114, 116, 20.0, 15.8], [84, 123, 22.5, 15.0], [53, 118, 20.5, 15.8],
    [36, 108, 16.5, 14.0]
  ];

  const base = new Uint32Array(S * S);
  const waterIdx = [];
  const frontMask = new Uint8Array(S * S);

  function paintBoulder(bx, by, rx, ry, targetBuf, maskBuf) {
    const x0 = Math.floor(bx - rx - 2), x1 = Math.ceil(bx + rx + 2);
    const y0 = Math.floor(by - ry - 2), y1 = Math.ceil(by + ry + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - bx) / rx, ny = (y - by) / ry;
        const n = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16;
        const d = nx * nx + ny * ny + n;
        if (d > 1.0) continue;
        const i = y * S + x;
        if (maskBuf) maskBuf[i] = 1;
        if (d > 0.84) targetBuf[i] = OUT;
        else {
          const dit = BAYER[y & 3][x & 3] / 16;
          const lit = clamp(0.48 - nx * 0.36 - ny * 0.52 + (n) * 1.4, 0, 1);
          targetBuf[i] = R_ROCK[clamp((lit * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
        }
      }
    }
  }

  // 1. Back boulders
  for (let b = 0; b < 5; b++) paintBoulder(...boulders[b], base, null);

  // 2. Water basin pixel list
  for (let y = 66; y <= 126; y++) {
    for (let x = 34; x <= 130; x++) {
      if (Math.hypot((x - cx) / 42.5, (y - cy) / 25.5) < 1.0) {
        const i = y * S + x;
        waterIdx.push(i);
        base[i] = R_WATER[5];
      }
    }
  }

  // 3. Front boulders (stored separately so ripples stay cleanly behind them)
  const frontBuf = new Uint32Array(S * S);
  for (let b = 5; b < boulders.length; b++) paintBoulder(...boulders[b], frontBuf, frontMask);
  const waterFiltered = waterIdx.filter(i => !frontMask[i]);
  for (let i = 0; i < S * S; i++) if (frontMask[i]) base[i] = frontBuf[i];
  const wLen = waterFiltered.length;

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Milky-white gently rippling hot spring surface
    for (let k = 0; k < wLen; k++) {
      const i = waterFiltered[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const w = Math.sin(x * 0.11 + ph) * 0.5 + Math.cos(y * 0.19 - ph) * 0.5;
      let v = clamp(0.56 + w * 0.42, 0, 1);
      if (y < 79) v *= 0.45;
      data[i] = R_WATER[clamp((v * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
    }

    // Two curling opaque white steam ribbons rising lazily upward
    for (const [rx, off] of [[65, 0], [99, 18]]) {
      for (let s = 0; s < 58; s++) {
        const y = 90 - s;
        if (y < 24) continue;
        const sway = Math.sin(ph - s * 0.095 + off) * (4.2 + s * 0.24);
        const cxS = Math.round(rx + sway);
        const hw = s < 14 ? 3 : s < 38 ? 5 : 3;
        const fade = s < 38 ? 1.0 : 1 - (s - 38) / 22;
        for (let dx = -hw; dx <= hw; dx++) {
          const x = cxS + dx;
          const dit = BAYER[y & 3][x & 3] / 16;
          if (fade < 1.0 && dit > fade * 0.92) continue;
          const isEdge = Math.abs(dx) >= hw - 1;
          if (isEdge && s > 30 && dit > 0.55) continue;
          plot(x, y, isEdge ? STEAM_EDGE : WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spring_pool_hi;
},
function(){
const spike_floor_hi = (() => {
  // とげの罠床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ST = makeRamp(["#30303e", "#464858", "#5e6274", "#7a8094", "#989eb2"], 10);
  const R_SP = makeRamp(["#4e5b73", "#798aa8", "#aabbd6", "#dce8f8", "#ffffff"], 10);
  const OUT = hex("#16141e"), HOLE = hex("#0d0b14"), WHITE = hex("#ffffff");

  const X0 = 18, X1 = 145, TY0 = 32, TY1 = 114, SY1 = 138;
  const holes = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push([44 + c * 37.5, 50 + r * 24]);

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }
      const n = snoise(x * 0.14, y * 0.14);
      if (y <= TY1) {
        let hit = 0;
        for (const [hx, hy] of holes) {
          const d = Math.hypot((x - hx) / 8.8, (y - hy) / 6.3);
          if (d < 1.0) { hit = 2; break; }
          if (d < 1.32) { hit = y > hy ? 3 : 1; break; }
        }
        if (hit === 2) base[i] = HOLE;
        else if (hit === 1) base[i] = R_ST[1];
        else if (hit === 3) base[i] = R_ST[7];
        else {
          const border = Math.abs(x - X0 - 5) <= 1 || Math.abs(x - X1 + 5) <= 1 || Math.abs(y - TY0 - 5) <= 1 || Math.abs(y - TY1 + 3) <= 1;
          let v = border ? 0.18 : 0.56 + (n - 0.5) * 0.22;
          if (y <= TY0 + 3 || y >= TY1 - 2) v = 0.84;
          base[i] = R_ST[clamp((v * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
        }
      } else {
        const dy = y - TY1;
        const seam = dy <= 2 || dy >= 20 || (x % 34 === 0);
        base[i] = seam ? R_ST[0] : R_ST[clamp(((0.46 - dy / 42 + (n - 0.5) * 0.22) * 9 + (dit - 0.5) * 0.4) | 0, 0, 6)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 14) % N;
    let ext = 0;
    if (kt < 6) ext = kt / 6;
    else if (kt < 24) ext = 1.0;
    else if (kt < 32) ext = 1 - (kt - 24) / 8;

    data.set(base);

    const spikeH = Math.round(ext * 27);
    if (spikeH > 0) {
      for (const [hxf, hyf] of holes) {
        const hx = Math.round(hxf), hy = Math.round(hyf);
        for (let h = 0; h < spikeH; h++) {
          const y = hy - h;
          const hw = Math.floor((1 - h / (spikeH + 1.0)) * 6.5);
          plot(hx - hw - 1, y, OUT); plot(hx + hw + 1, y, OUT);
          for (let dx = -hw; dx <= hw; dx++) {
            const dit = BAYER[y & 3][(hx + dx) & 3] / 16;
            const lit = h >= spikeH - 2 ? 1.0 : dx < 0 ? clamp(0.84 - (dx / (hw + 1)) * -0.1, 0, 1) : dx === 0 ? 0.68 : clamp(0.28 - dx * 0.04, 0, 0.5);
            plot(hx + dx, y, R_SP[clamp((lit * 9 + (dit - 0.5) * 0.36) | 0, 0, 9)]);
          }
        }
        // Metallic tip glint cross while fully extended
        if (ext >= 0.99 && kt >= 10 && kt <= 20) {
          const tipY = hy - spikeH + 1;
          const f = kt - 10;
          if (f >= 2 && f <= 8) {
            const r = f >= 4 && f <= 6 ? 4 : 2;
            for (let k = -r; k <= r; k++) { plot(hx + k, tipY, WHITE); plot(hx, tipY + k, WHITE); }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spike_floor_hi;
},
function(){
const crumbling_floor_hi = (() => {
  // 崩れる石床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ST = makeRamp(["#383644", "#545260", "#727080", "#9290a0", "#b2b0c0"], 10);
  const OUT = hex("#181620"), CRACK = hex("#121018");
  const X0 = 18, X1 = 145, TY0 = 28, TY1 = 108, SY1 = 132;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    if ((x <= X0 + 2 || x >= X1 - 2) && (Math.abs(y - 48) <= 3 || Math.abs(y - 74) <= 2 || Math.abs(y - 94) <= 2)) return false;
    if (x > X1 - 12 && y < TY0 + 12 && (x - (X1 - 12)) + (TY0 + 12 - y) > 10) return false;
    if (x < X0 + 10 && y > SY1 - 10 && (X0 + 10 - x) + (y - (SY1 - 10)) > 8) return false;
    const tl = (x - X0) + (y - TY0), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && br >= 6;
  }

  const crackMask = new Uint8Array(S * S);
  function line(x0, y0, x1, y1, w = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const bx = Math.round(x0 + (x1 - x0) * i / steps + (snoise(i * 0.25, x0) - 0.5) * 2.2);
      const by = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= w + 0.5) {
          const x = bx + dx, y = by + dy;
          if (x >= 0 && x < S && y >= 0 && y < S) crackMask[y * S + x] = 1;
        }
      }
    }
  }
  line(44, 28, 64, 52, 2); line(64, 52, 82, 70, 2); line(82, 70, 72, 108, 2); line(72, 108, 75, 130, 1);
  line(82, 70, 118, 60, 2); line(118, 60, 141, 72, 1);
  line(64, 52, 26, 68, 1);
  line(82, 70, 108, 99, 2); line(108, 99, 112, 126, 1);
  line(54, 82, 32, 106, 1); line(90, 30, 95, 65, 1);

  const sprite = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { sprite[i] = OUT; continue; }
      if (crackMask[i]) { sprite[i] = CRACK; continue; }
      const n = snoise(x * 0.14, y * 0.14);
      if (y <= TY1) {
        const bevel = crackMask[(y - 2) * S + x] || crackMask[(y - 1) * S + x] || y <= TY0 + 3 || y >= TY1 - 2;
        const v = bevel ? 0.86 : 0.56 + (n - 0.5) * 0.28 + (hash2(x, y) > 0.92 ? -0.18 : 0);
        sprite[i] = R_ST[clamp((v * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
      } else {
        const dy = y - TY1;
        sprite[i] = (dy <= 2 || dy >= 20) ? R_ST[0] : R_ST[clamp(((0.46 - dy / 42 + (n - 0.5) * 0.24) * 9 + (dit - 0.5) * 0.4) | 0, 0, 6)];
      }
    }
  }

  let sx0 = S, sy0 = S, sx1 = 0, sy1 = 0;
  for (let y = TY0; y <= SY1; y++) for (let x = X0; x <= X1; x++) if (sprite[y * S + x]) {
    if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
  }

  const pebbles = [[32, 118, 0, 4], [70, 126, 8, 5], [116, 118, 18, 4], [136, 102, 26, 4], [46, 122, 34, 4]];
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jitterX = (t % 4 === 1) ? -2 : (t % 4 === 3) ? 2 : 0;
    let sy = 0;
    if (t >= 26 && t <= 30) sy = 7;
    else if (t === 25 || t === 31 || t === 32) sy = 3;
    else if (t >= 18 && t < 25 && (t & 1)) sy = 2;
    const ox = t < 33 ? jitterX : 0;

    data.fill(0);
    for (let y = sy0; y <= sy1; y++) {
      const dstRow = (y + sy) * S;
      const srcRow = y * S;
      for (let x = sx0; x <= sx1; x++) {
        const c = sprite[srcRow + x];
        if (c) data[dstRow + x + ox] = c;
      }
    }

    // Small pebbles tumbling downward from fractured edges
    for (const [bx, by, delay, sz] of pebbles) {
      const pt = (t + delay) % 24;
      if (pt > 14) continue;
      const py = Math.round(by + pt * pt * 0.14);
      if (py >= S - 10) continue;
      const px = bx + (delay & 1 ? -1 : 1) * Math.floor(pt * 0.35);
      for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) {
        const edge = dx === 0 || dy === 0 || dx === sz - 1 || dy === sz - 1;
        plot(px + dx, py + dy, edge ? OUT : dx === 1 && dy === 1 ? R_ST[8] : R_ST[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_floor_hi;
},
function(){
const mossy_brick_wall_hi = (() => {
  // 苔むす石レンガ壁 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_BR = makeRamp(["#3e4048", "#585b64", "#747782", "#9497a2", "#b4b7c2"], 10);
  const R_MOSS = makeRamp(["#164020", "#266832", "#40963d", "#72c44c", "#a4e068"], 10);
  const OUT = hex("#181820"), MORT = hex("#2d3038");
  const DROP_M = hex("#74d4f8"), DROP_W = hex("#eefcff");

  const X0 = 18, X1 = 145, Y0 = 24, Y1 = 138;
  const rows = [
    [28, 17, [36, 26, 32, 30]],
    [48, 17, [24, 38, 22, 40]],
    [68, 17, [34, 29, 36, 25]],
    [88, 17, [27, 36, 29, 32]],
    [108, 17, [38, 24, 32, 30]],
    [128, 9, [31, 34, 27, 32]]
  ];

  const base = new Uint32Array(S * S);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const i = y * S + x;
      if (x === X0 || x === X1 || y === Y0 || y === Y1) base[i] = OUT;
      else base[i] = MORT;
    }
  }
  for (const [ry, rh, widths] of rows) {
    let bx = X0 + 2;
    for (let wIdx = 0; wIdx < widths.length; wIdx++) {
      const bw = Math.min(widths[wIdx], X1 - bx - 1);
      for (let dy = 0; dy < rh; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          const cxD = Math.min(dx, bw - 1 - dx), cyD = Math.min(dy, rh - 1 - dy);
          if (cxD === 0 && cyD === 0) continue;
          const x = bx + dx, y = ry + dy;
          if (y >= Y1) continue;
          const dit = BAYER[y & 3][x & 3] / 16;
          const n = snoise(x * 0.16, y * 0.16);
          let lit = 0.50 + (n - 0.5) * 0.30 + (hash2(x, y) > 0.92 ? -0.18 : 0);
          if (dy <= 1 || dx <= 1) lit += 0.25;
          else if (dy >= rh - 2 || dx >= bw - 2) lit -= 0.28;
          base[y * S + x] = R_BR[clamp((lit * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
        }
      }
      bx += widths[wIdx];
    }
  }

  // Lush hanging moss carpet along top ridge & dripping vines
  for (let x = X0 + 1; x <= X1 - 1; x++) {
    const h = 5 + Math.round(snoise(x * 0.18, 0.5) * 6);
    for (let dy = 0; dy < h; dy++) {
      const mv = clamp(0.85 - (dy / h) * 0.7 + (hash2(x, dy) - 0.5) * 0.25, 0, 1);
      base[(Y0 + 1 + dy) * S + x] = R_MOSS[clamp((mv * 9) | 0, 0, 9)];
    }
  }
  const vines = [
    [32, 26, 28], [43, 26, 17], [58, 26, 36], [78, 26, 21],
    [98, 26, 46], [112, 26, 26], [128, 26, 34],
    [46, 65, 22], [87, 85, 26], [117, 65, 19]
  ];
  for (const [vx, vy, len] of vines) {
    for (let k = 0; k < len; k++) {
      const u = k / len;
      const waveX = Math.round(Math.sin(k * 0.28 + vx) * 1.4);
      const hw = u < 0.55 ? 2.6 + Math.sin(k * 0.65) * 0.6 : u < 0.82 ? 1.6 : 0.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const x = vx + waveX + dx, y = vy + k;
        if (y >= Y1) continue;
        const mv = clamp(0.68 - u * 0.36 - dx * 0.14 + (hash2(x, y) - 0.5) * 0.24, 0, 1);
        base[y * S + x] = R_MOSS[clamp((mv * 9) | 0, 0, 9)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Sparkling clear water droplet forming at tip of longest moss vine (x=98, y=72) & falling
    const tx = 98, ty = 72;
    const dt = (t + 16) % N;
    if (dt < 14) {
      const r = dt < 6 ? 1 : 2;
      for (let dy = 0; dy <= r + 1; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + (dy - 1) * (dy - 1) <= r * r + 0.5) {
          plot(tx + dx, ty + dy, dx < 0 || dy === 0 ? DROP_W : DROP_M);
        }
      }
    } else if (dt < 38) {
      const k = dt - 14;
      const py = Math.min(134, Math.round(ty + 4 + k * k * 0.11));
      if (py < 131) {
        plot(tx, py - 2, DROP_W); plot(tx, py - 1, DROP_W);
        plot(tx - 1, py, DROP_W); plot(tx, py, DROP_M); plot(tx + 1, py, OUT);
        plot(tx - 1, py + 1, DROP_M); plot(tx, py + 1, DROP_M); plot(tx + 1, py + 1, OUT);
        plot(tx, py + 2, OUT);
      } else {
        plot(tx - 5, 134, DROP_W); plot(tx - 4, 133, DROP_M);
        plot(tx + 5, 134, DROP_W); plot(tx + 4, 133, DROP_M);
        plot(tx, 132, DROP_W); plot(tx - 1, 133, DROP_M); plot(tx + 1, 133, DROP_M);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_brick_wall_hi;
},
function(){
const wooden_floor_tile_hi = (() => {
  // 木の板張り床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_WD = makeRamp(["#58321b", "#7a4926", "#9f6434", "#bf8048", "#d89c60", "#ecc088"], 14);
  const R_SIDE = makeRamp(["#3e2212", "#59331c", "#7c4b2a", "#9c663b"], 8);
  const OUT = hex("#2c180e"), SEAM = hex("#3f2414"), NAIL = hex("#36323a"), NAIL_HI = hex("#b0b4c0");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  const rowJoints = [[78], [52, 112], [88], [46, 104], [70]];

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const topIdx = [];
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      if (y <= TY1) {
        topIdx.push(i);
        const ry = y - (TY0 + 1);
        const row = Math.min(4, (ry / 17) | 0);
        const ly = ry - row * 17;
        const joints = rowJoints[row];
        const isH = ly === 16 && row < 4;
        const isV = joints.some(j => Math.abs(x - j) <= 0);
        if (isH || isV) {
          base[i] = SEAM;
        } else {
          const plankShift = ((row * 3 + joints.filter(j => x > j).length) % 5 - 2) * 0.04;
          const warp = snoise(x * 0.04, y * 0.22 + row * 3.1) * 1.6;
          const grain = Math.sin(ly * 1.15 + warp * 3.4 + row) * 0.14;
          let v = 0.56 + plankShift + grain;
          if (ly === 0 || ly === 1) v += 0.18;
          else if (ly === 15) v -= 0.18;
          if (y >= TY1 - 2) v += 0.18;
          let col = R_WD[clamp((v * 13 + (dit - 0.5) * 0.44) | 0, 0, 13)];
          for (const j of joints) {
            if ((x === j - 6 || x === j - 5 || x === j + 5 || x === j + 6) && (ly === 3 || ly === 4 || ly === 12 || ly === 13)) {
              const isLeft = (x === j - 6 || x === j + 5);
              const isTop = (ly === 3 || ly === 12);
              col = (isLeft && isTop) ? NAIL_HI : NAIL;
            }
          }
          base[i] = col;
        }
      } else {
        const dy = y - TY1;
        const endJoint = Math.abs(x - 70) <= 0 || dy <= 2 || dy >= 22;
        const g = snoise(x * 0.08, dy * 0.5) * 0.22;
        base[i] = endJoint ? R_SIDE[0] : R_SIDE[clamp(((0.62 - dy / 34 + g) * 7) | 0, 0, 7)];
      }
    }
  }

  const tLen = topIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bandC = 80 + Math.sin(ph) * 20;
    data.set(base);

    // Warm diagonal sunlight band swaying subtly across floorboards
    for (let k = 0; k < tLen; k++) {
      const i = topIdx[k];
      const x = i % S, y = (i / S) | 0;
      const diag = (x - bandC) + (y - 69) * 0.72;
      if (Math.abs(diag) < 18) {
        const s = (1 - Math.abs(diag) / 18) * 0.44;
        const dit = BAYER[y & 3][x & 3] / 16;
        if (s > 0.14 || dit < s * 2.5) {
          data[i] = mixRGB(data[i], 255, 232, 178, s);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_floor_tile_hi;
},
function(){
const checker_tile_floor_hi = (() => {
  // 市松模様の床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_WH = makeRamp(["#aebcd2", "#cbd6e6", "#e4ecf6", "#f5f8fc", "#ffffff"], 10);
  const R_BL = makeRamp(["#1c2844", "#28385e", "#384e7c", "#4e689c", "#6c88bc"], 10);
  const OUT = hex("#161d30"), SHEEN_B = hex("#a8c8ee"), WHITE = hex("#ffffff");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const topIdx = [], isWhiteMask = new Uint8Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      const sx = clamp(x - 22, 0, 119);
      const sy = clamp(y - 30, 0, 79);
      const cx = (sx / 30) | 0;
      const cy = (sy / 20) | 0;
      const isW = ((cx + cy) & 1) === 0;
      if (y <= TY1) {
        topIdx.push(i);
        isWhiteMask[i] = isW ? 1 : 0;
        const lx = sx % 30, ly = sy % 20;
        const rim = x < 22 || x > 141 || y < 30 || y > 109;
        const n = snoise(x * 0.08 + snoise(x * 0.05, y * 0.05) * 2.5, y * 0.12);
        const vein = Math.abs(Math.sin(x * 0.11 + y * 0.16 + n * 4.2)) < 0.11;
        let v = rim ? (y >= 110 ? 0.85 : 0.25) : 0.58 + (n - 0.5) * 0.18 + (vein ? -0.32 : 0);
        if (!rim && (lx === 0 || ly === 0)) v = 0.88;
        else if (!rim && (lx === 29 || ly === 19)) v = 0.18;
        base[i] = (isW ? R_WH : R_BL)[clamp((v * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)];
      } else {
        const dy = y - TY1;
        const wSide = ((cx + 3) & 1) === 0;
        base[i] = dy <= 2 || dy >= 22 ? (wSide ? R_WH[0] : OUT) : (wSide ? R_WH[1] : R_BL[1]);
      }
    }
  }

  const tLen = topIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenPos = -16 + u * 218;
    data.set(base);

    // Polished marble diagonal white reflection sweeping across and back
    for (let k = 0; k < tLen; k++) {
      const i = topIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dp = (x - X0) + (y - TY0) * 0.88 - sheenPos;
      if (Math.abs(dp) < 8.4) {
        data[i] = isWhiteMask[i] ? WHITE : (Math.abs(dp) < 3.4 ? R_WH[6] : SHEEN_B);
      } else if (Math.abs(dp - 13.5) < 3.2) {
        data[i] = isWhiteMask[i] ? WHITE : R_BL[8];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return checker_tile_floor_hi;
}
]);
