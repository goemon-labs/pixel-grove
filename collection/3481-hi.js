window.pixelBatch("3481-hi",[
function(){
const plasma_arc_burst_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const pink = makeRamp(["#421452", "#9624a8", "#e84ec8", "#ff9ce6", "#fff0fb", "#ffffff"]);
  const cyan = makeRamp(["#103060", "#1c74bd", "#38c0ff", "#a4efff", "#f0feff", "#ffffff"]);
  const core = makeRamp(["#34186b", "#7c42d9", "#c29eff", "#f0e8ff", "#ffffff"]);
  const cx = 82, cy = 82;

  function drawBolt(x0, y0, x1, y1, ramp, seed, thick) {
    const segs = 7;
    let px0 = x0, py0 = y0;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let s = 1; s <= segs; s++) {
      const u = s / segs;
      const jit = s === segs ? 0 : (hash2(seed, s * 13) - 0.5) * 18 * Math.sin(u * Math.PI);
      const px1 = x0 + dx * u + nx * jit;
      const py1 = y0 + dy * u + ny * jit;
      // Glow halo
      if (thick) line(px0, py0, px1, py1, ramp[1], 2);
      line(px0, py0, px1, py1, ramp[2], 1);
      line(px0, py0, px1, py1, ramp[3], 0);
      if (u < 0.78) line(px0, py0, px1, py1, ramp[5], 0);
      // Tiny secondary forked branch off middle joints
      if (thick && (s === 3 || s === 5)) {
        const ba = Math.atan2(dy, dx) + (hash2(seed + s, 7) > 0.5 ? 0.65 : -0.65);
        const bl = 10 + hash2(seed, s + 31) * 10;
        const bx = px1 + Math.cos(ba) * bl, by = py1 + Math.sin(ba) * bl;
        line(px1, py1, bx, by, ramp[2], 0);
        if (bl > 14) line(px1, py1, (px1 + bx) * 0.5, (py1 + by) * 0.5, ramp[4], 0);
      }
      px0 = px1; py0 = py1;
    }
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 2);
    curKind = 2;

    // 6 snapping pink & cyan branching plasma arcs radiating outward
    for (let i = 0; i < 6; i++) {
      const baseA = i * Math.PI / 3 + (hash2(step * 7 + i * 3, 19) - 0.5) * 0.42;
      const len = 46 + hash2(step * 11 + i * 5, 29) * 20;
      const ex = clamp(cx + Math.cos(baseA) * len, 14, S - 15);
      const ey = clamp(cy + Math.sin(baseA) * len, 14, S - 15);
      drawBolt(cx, cy, ex, ey, (i & 1) === 0 ? pink : cyan, step * 17 + i * 31, true);
    }
    // 2 extra short crackling secondary whips
    for (let i = 0; i < 2; i++) {
      const a = hash2(step * 23, i + 7) * Math.PI * 2;
      const ex = clamp(cx + Math.cos(a) * 38, 16, S - 17);
      const ey = clamp(cy + Math.sin(a) * 38, 16, S - 17);
      drawBolt(cx, cy, ex, ey, i ? pink : cyan, step * 43 + i, false);
    }

    // Pulsing central violet-white plasma core sphere
    const pulse = (t % 4 < 2) ? 1.0 : 0.85;
    const rCore = Math.round(20 * pulse);
    ellipse(cx, cy, rCore + 8, rCore + 8, (x, y, nx, ny, d) => {
      if (d > 0.65 && bayer(x, y) > (1 - d) * 2.4) return 0;
      return dRamp(core, x, y, clamp(1 - d * 0.85, 0.1, 1));
    });
    ellipse(cx, cy, Math.round(rCore * 0.65), Math.round(rCore * 0.65), (x, y, nx, ny, d) => d < 0.55 ? core[4] : core[3]);

    // Crackling outer plasma sparks
    for (let k = 0; k < 14; k++) {
      const a = hash2(step * 31 + k, 11) * Math.PI * 2;
      const r = 34 + hash2(step * 17 + k, 23) * 30;
      const sx = clamp(Math.round(cx + Math.cos(a) * r), 12, S - 13);
      const sy = clamp(Math.round(cy + Math.sin(a) * r), 12, S - 13);
      const c = k % 3 === 0 ? hex("#ffffff") : (k % 2 ? cyan[3] : pink[3]);
      px(sx, sy, c);
      if (k % 4 === 0) { px(sx + 1, sy, c); px(sx, sy + 1, c); }
    }

    flush();
    return canvas;
  };
})();
return plasma_arc_burst_hi;
},
function(){
const holo_glitch_wave_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const cyan = makeRamp(["#11365e", "#1d7cb8", "#3ed0ff", "#a8f0ff", "#ffffff"]);
  const pink = makeRamp(["#4f143e", "#a82474", "#f04ea8", "#ffa6db", "#fff0f8"]);

  const bands = [
    [28, 12, 82, 1],
    [42, 14, 112, -1],
    [58, 10, 68, 1],
    [70, 16, 122, -1],
    [88, 12, 96, 1],
    [102, 15, 118, -1],
    [119, 12, 86, 1]
  ];

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    // Crisp digital snap-to-alignment every 24 frames!
    const snap = (t % 24) >= 20;
    const amt = snap ? 0 : (Math.sin(t * 0.9) * 8.0 + Math.cos(t * 2.1) * 4.5);
    curKind = 2;

    for (let i = 0; i < bands.length; i++) {
      const [y0, h, w, dir] = bands[i];
      const jit = snap ? 0 : Math.round(amt * dir * (0.55 + (i % 3) * 0.25));
      const x0 = clamp(Math.round(82 - w / 2) + jit, 18, S - 18 - w);
      const shiftPink = snap ? 0 : (dir > 0 ? 7 : -7);

      // Rear chromatic-aberration magenta echo band
      for (let yy = y0 + 1; yy < y0 + h + 1; yy++) {
        if ((yy + t) % 4 === 0) continue;
        for (let xx = x0 + shiftPink; xx < x0 + w + shiftPink; xx++) {
          if (xx < 14 || xx > S - 15) continue;
          if (!snap && ((xx + yy * 3 + t) % 13 === 0)) continue;
          const u = (xx - (x0 + shiftPink)) / w;
          const edge = (u < 0.06 || u > 0.94);
          if (edge || ((xx + yy) & 1) === 0) px(xx, yy, edge ? pink[3] : pink[2]);
        }
      }

      // Foreground bright cyan scanline glitch bar
      for (let yy = y0; yy < y0 + h; yy++) {
        const isScan = ((yy + t) % 3) === 0;
        const border = (yy === y0 || yy === y0 + h - 1);
        for (let xx = x0; xx < x0 + w; xx++) {
          if (xx < 14 || xx > S - 15) continue;
          if (!snap && ((xx * 3 + yy * 5 + t * 7) % 19 === 0)) continue;
          if (border) {
            px(xx, yy, snap ? cyan[4] : cyan[3]);
          } else if (isScan) {
            px(xx, yy, (snap || ((xx + yy) % 5 === 0)) ? cyan[4] : cyan[2]);
          } else if (((xx + yy) & 1) === 0) {
            px(xx, yy, cyan[1]);
          }
        }
      }
      // Crisp glowing white end caps
      rect(x0, y0, 3, h, cyan[4]);
      rect(x0 + w - 3, y0, 3, h, pink[3]);
    }

    // Crisp horizontal white glitch tracking slice streaks
    if (!snap) {
      const sy1 = 30 + ((t * 13) % 98);
      const sy2 = 34 + ((t * 19 + 41) % 92);
      rect(22, sy1, 120, 2, (x) => ((x + t) % 7 === 0) ? 0 : cyan[4]);
      rect(26, sy2, 112, 2, (x) => ((x + t) % 5 === 0) ? 0 : pink[4]);
      // Detached floating pixel glitch debris
      for (let k = 0; k < 12; k++) {
        const dx = 18 + Math.round(hash2(t * 7 + k, 13) * 126);
        const dy = 26 + Math.round(hash2(t * 5 + k, 29) * 108);
        const bw = 4 + (k % 5) * 3;
        rect(dx, dy, bw, 2 + (k % 2), k % 2 ? cyan[3] : pink[2]);
      }
    } else {
      // Momentary aligned dazzling cyan-white lock flash!
      for (let k = 0; k < 3; k++) {
        const fy = 40 + k * 40;
        rect(28, fy, 108, 3, cyan[4]);
      }
    }

    flush();
    return canvas;
  };
})();
return holo_glitch_wave_hi;
},
function(){
const ion_thruster_plume_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const plume = makeRamp(["#1a143e", "#36247d", "#5246c9", "#2c7be8", "#3cbdf7", "#9eeeff", "#e6fbff", "#ffffff"]);
  const cy = 82;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const flick = Math.sin(t * 1.45) * 7.0;
    const len = Math.round(126 + flick);
    curKind = 2;

    // Supersonic blue-violet ion exhaust plume fanning rightward from x=18
    for (let dx = 0; dx <= len; dx++) {
      const u = dx / len;
      const x = 18 + dx;
      if (x > MAX - 2) break;
      // Sleek flared nozzle expansion tapering smoothly into tail
      const half = Math.max(2, Math.sin(Math.pow(u, 0.52) * Math.PI) * 34 + (1 - u) * 8);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        const ad = Math.abs(dy) / half;
        // Feathered tail & outer edge dithering
        const edgeFade = (1 - ad) * (1 - u * 0.65);
        if (ad > 0.72 && bayer(x, cy + dy) > edgeFade * 2.2) continue;
        if (u > 0.76 && bayer(x, cy + dy) > (1 - u) * 3.8) continue;
        // Core hot white-cyan -> cobalt -> violet outer sheath
        const coreV = clamp((1 - ad * 0.92) * (1 - u * 0.42) + (u < 0.14 ? 0.35 : 0), 0.05, 1.0);
        // Subtle supersonic ripple texture
        const wave = Math.sin(u * 26 - t * 0.9) * 0.07;
        px(x, cy + dy, dRamp(plume, x, cy + dy, clamp(coreV + wave, 0.04, 1.0)));
      }
    }

    // Three vivid cyan/white Mach shock-diamonds gliding rightward inside plume!
    const shift = ((t * 3) % 34) - 17;
    for (let k = 0; k < 3; k++) {
      const dcx = 46 + k * 34 + shift * 0.45;
      const rx = 14 - k * 2.0;
      const ry = 13 - k * 2.2;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.abs(dx) / rx + Math.abs(dy) / ry;
          if (d <= 1.0) {
            const c = d < 0.38 ? plume[7] : (d < 0.72 ? plume[6] : plume[5]);
            px(dcx + dx, cy + dy, c);
          }
        }
      }
    }

    // Traveling pulsing vertical Mach ring bands sliding rightward
    for (let k = 0; k < 4; k++) {
      const u = ((t / N) * 3 + k / 4) % 1;
      const rx = Math.round(22 + u * (len - 18));
      const ry = Math.round(Math.sin(Math.pow(u, 0.52) * Math.PI) * 28 + 3);
      for (let dy = -ry; dy <= ry; dy++) {
        if ((dy & 1) === 0 || Math.abs(dy) > ry - 3) {
          px(rx, cy + dy, Math.abs(dy) < ry * 0.5 ? plume[6] : plume[4]);
        }
      }
    }

    // Blazing white thruster ignition source star on left edge
    ellipse(20, cy, 8, 12, (x, y, nx, ny, d) => d < 0.6 ? plume[7] : plume[5]);

    flush();
    return canvas;
  };
})();
return ion_thruster_plume_hi;
},
function(){
const hyperdrive_rings_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const warp = makeRamp(["#11224f", "#1e4ba6", "#2e96f0", "#7ae0ff", "#ccf7ff", "#ffffff"]);
  const cx = 82, cy = 82;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    curKind = 2;

    // Radial hyperspace light streaks bursting outward
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12 + 0.08;
      const u = ((t / N) * 3 + (i % 6) / 6) % 1;
      const r0 = 10 + u * 34;
      const r1 = Math.min(68, r0 + 12 + u * 16);
      const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0;
      const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1;
      line(x0, y0, x1, y1, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const f = (d - r0) / Math.max(1, r1 - r0);
        return dRamp(warp, x, y, clamp(0.35 + f * 0.65, 0.2, 1));
      }, 0);
    }

    // 5 nested concentric expanding warp rings (back -> front perspective!)
    const ringCount = 5;
    for (let k = 0; k < ringCount; k++) {
      const u = ((t / N) * 2 + k / ringCount) % 1;
      const r = 8 + Math.pow(u, 1.32) * 58;
      const thick = 2.4 + u * 5.0;
      const bright = clamp(1.0 - u * 0.42, 0.45, 1.0);
      ring(cx, cy, r, r, thick, (x, y, nx, ny, d) => {
        const ang = Math.atan2(ny, nx);
        const seg = Math.sin(ang * 8 + k * 1.1 + t * 0.25) > 0.2 ? 0.14 : -0.06;
        const innerEdge = (d < 1 - (thick / r) * 0.35) ? 0.15 : 0;
        if (u > 0.85 && bayer(x, y) > (1 - u) * 5.5) return 0;
        return dRamp(warp, x, y, clamp(bright + seg + innerEdge, 0.2, 1.0));
      });
    }

    // Blazing central vanishing point star & cross lens flare
    ellipse(cx, cy, 12, 12, (x, y, nx, ny, d) => {
      if (d > 0.7 && bayer(x, y) > (1 - d) * 3) return 0;
      return d < 0.5 ? warp[5] : warp[3];
    });
    const fl = 20 + Math.round(Math.sin(t * 0.5) * 4);
    for (let k = 1; k <= fl; k++) {
      const c = k < 10 ? warp[5] : warp[3];
      px(cx + k, cy, c); px(cx - k, cy, c);
      px(cx, cy + k, c); px(cx, cy - k, c);
    }

    flush();
    return canvas;
  };
})();
return hyperdrive_rings_hi;
},
function(){
const emp_pulse_dome_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const emp = makeRamp(["#0f2d52", "#175e9e", "#26a8ee", "#7ae4ff", "#d4f9ff", "#ffffff"]);
  const cx = 82, cy = 112;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    // Start mid-large on frame 0 for bold silhouette!
    const u = ((t + 12) % 24) / 24;
    const R = 28 + Math.pow(u, 0.72) * 32;
    const ry = R * 0.94;
    const fade = u > 0.72 ? (1 - (u - 0.72) / 0.28) : 1.0;

    curKind = 2;
    // Grounded elliptical shockwave base ring (3D hemisphere illusion)
    ring(cx, cy, R + 2, R * 0.30, 4.2, (x, y, nx, ny) => {
      if (bayer(x, y) > fade * 1.25) return 0;
      return dRamp(emp, x, y, clamp(0.88 - u * 0.30 - Math.abs(ny) * 0.15, 0.25, 1));
    });
    ring(cx, cy, R * 0.65, R * 0.18, 2.2, (x, y) => ((x + y + t) & 1) ? emp[3] : emp[2]);

    // Expanding translucent hemispherical electric dome!
    const y0 = Math.max(MIN, Math.floor(cy - ry - 4));
    const y1 = Math.min(MAX, Math.ceil(cy + 2));
    const x0 = Math.max(MIN, Math.floor(cx - R - 4));
    const x1 = Math.min(MAX, Math.ceil(cx + R + 4));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy > 0) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / R;
        const d = Math.hypot(dx, dy);
        if (d > 1.03) continue;
        // Sharp bright outer shell rim
        if (d > 0.90) {
          if (bayer(x, y) > fade * 1.35) continue;
          const rimV = d > 0.96 ? 1.0 : 0.78 - u * 0.2;
          px(x, y, dRamp(emp, x, y, clamp(rimV, 0.25, 1)));
        } else {
          // Subtle dithered translucent shell Fresnel curvature
          const shell = Math.pow(d, 2.4) * 0.85 * fade;
          const lat = Math.abs(Math.sin(dy * 14 + u * 4)) < 0.08;
          if (lat && ((x + y) & 1) === 0 && fade > 0.35) {
            px(x, y, emp[2]);
          } else if (shell > 0.18 && bayer(x, y) < shell) {
            px(x, y, dRamp(emp, x, y, clamp(0.26 + shell * 0.52, 0.15, 0.82)));
          }
        }
      }
    }

    // Center ground blast core flash on hemisphere base
    ellipse(cx, cy - 2, 16 * (1 - u * 0.4), 7 * (1 - u * 0.4), (x, y, nx, ny, d) => d < 0.5 ? emp[5] : emp[3]);

    // Jagged white electric arcs crawling dynamically across curved dome surface
    for (let s = 0; s < 5; s++) {
      const a0 = Math.PI + 0.25 + s * 0.56 + Math.sin(t * 0.7 + s * 1.9) * 0.22;
      const a1 = a0 + 0.48;
      const x0s = cx + Math.cos(a0) * R, y0s = cy + Math.sin(a0) * ry;
      const xm = cx + Math.cos((a0 + a1) * 0.5) * (R + ((t + s) & 1 ? 5 : -4));
      const ym = cy + Math.sin((a0 + a1) * 0.5) * (ry + ((t + s) & 1 ? -4 : 5));
      const x1s = cx + Math.cos(a1) * R, y1s = cy + Math.sin(a1) * ry;
      line(x0s, y0s, xm, ym, emp[5], 0);
      line(xm, ym, x1s, y1s, emp[4], 0);
      px(xm, ym, hex("#ffffff"));
    }

    // Tiny flying electric sparks popping off dissipating rim
    for (let k = 0; k < 8; k++) {
      const a = Math.PI + 0.15 + (k / 7) * (Math.PI - 0.3);
      const rr = R + 4 + ((t * 2 + k * 5) % 10);
      const sx = Math.round(cx + Math.cos(a) * rr);
      const sy = Math.round(cy + Math.sin(a) * rr * 0.94);
      if (sx >= MIN && sx <= MAX && sy >= MIN) px(sx, sy, k % 2 ? emp[5] : emp[3]);
    }

    flush();
    return canvas;
  };
})();
return emp_pulse_dome_hi;
},
function(){
const cyber_data_stream_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const cyan = makeRamp(["#0f2d52", "#18629c", "#2bb4f2", "#88ecff", "#e0fcff", "#ffffff"]);
  const lime = makeRamp(["#164222", "#268f40", "#5ee36c", "#b8ffad", "#efffeb", "#ffffff"]);
  const cx = 82;

  function drawCube(x, y, sz, ramp, front) {
    const h = sz;
    rect(x - h, y - h, h * 2, h * 2, (px0, py0) => {
      const lx = (px0 - (x - h)) / (h * 2);
      const ly = (py0 - (y - h)) / (h * 2);
      if (ly < 0.25 || lx < 0.22) return front ? ramp[4] : ramp[2];
      if (ly > 0.78 || lx > 0.78) return front ? ramp[1] : ramp[0];
      return front ? ramp[3] : ramp[1];
    });
    if (front) px(x - h + 1, y - h + 1, ramp[5]);
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    curKind = 2;

    // Back-half ascending translucent double-helix ribbons
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 144; y >= 22; y--) {
        const u = (144 - y) / 122;
        const amp = 44 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.88));
        for (let lane = 0; lane < 2; lane++) {
          const ang = u * Math.PI * 3.0 - ph * 2 + lane * Math.PI;
          const front = Math.cos(ang) >= 0;
          if ((pass === 0 && front) || (pass === 1 && !front)) continue;
          const rx = cx + Math.sin(ang) * amp;
          const ramp = lane === 0 ? cyan : lime;
          const w = front ? 4.2 : 2.8;
          for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
            const ad = Math.abs(ox) / w;
            if (bayer(Math.round(rx + ox), y) < (1 - ad * 0.5) * (front ? 1.0 : 0.72)) {
              px(rx + ox, y, dRamp(ramp, rx + ox, y, clamp((front ? 0.76 : 0.36) - ad * 0.25, 0.15, 0.96)));
            }
          }
        }
      }
      // Rising crisp shaded square voxel data cubes in depth order
      const count = 28;
      for (let i = 0; i < count; i++) {
        const u = ((t / N) * 2 + i / count) % 1;
        const y = Math.round(142 - u * 116);
        const lane = i & 1;
        const amp = 44 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.88));
        const ang = u * Math.PI * 3.0 - ph * 2 + lane * Math.PI + (i % 3) * 0.22;
        const front = Math.cos(ang) >= 0;
        if ((pass === 0 && front) || (pass === 1 && !front)) continue;
        const x = Math.round(cx + Math.sin(ang) * amp);
        const sz = front ? (u > 0.82 ? 3 : 5) : 3;
        drawCube(x, y, sz, lane === 0 ? cyan : lime, front);
        // Short rising trail beneath each cube
        if (y + sz + 4 < 146) {
          line(x, y + sz, x, y + sz + (front ? 8 : 4), lane === 0 ? cyan[2] : lime[2], 0);
        }
      }
    }

    // Fine digital sparkle motes rising up core
    for (let k = 0; k < 12; k++) {
      const u = ((t / N) * 3 + k / 12) % 1;
      const sy = Math.round(140 - u * 112);
      const sx = Math.round(cx + Math.sin(u * 10 + k) * 22);
      px(sx, sy, k % 2 ? cyan[4] : lime[4]);
    }

    flush();
    return canvas;
  };
})();
return cyber_data_stream_hi;
},
function(){
const quantum_orbit_link_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const cyan = makeRamp(["#103060", "#1c6ebd", "#3cc2ff", "#a4efff", "#f0feff", "#ffffff"]);
  const pink = makeRamp(["#4f1442", "#9e247a", "#ed4eb4", "#ffa6e0", "#fff0fa", "#ffffff"]);
  const white = hex("#ffffff");

  function drawOrb(ox, oy, r, ramp, seed) {
    // Dithered luminous aura
    ellipse(ox, oy, r + 9, r + 9, (x, y, nx, ny, d) => {
      if (d < r / (r + 9)) return 0;
      const f = 1 - (d - r / (r + 9)) / (1 - r / (r + 9));
      if (bayer(x, y) > f * 0.9) return 0;
      return dRamp(ramp, x, y, clamp(f * 0.65, 0.08, 0.72));
    });
    // Tilted orbiting halo ring
    ring(ox, oy, r + 7, r * 0.36, 1.5, (x, y) => ((x + y) & 1) ? ramp[3] : ramp[2]);
    // 3D quantum energy sphere
    drawDisc3D(ox, oy, r, (x, y, nx, ny, nz) => {
      const swirl = Math.sin(nx * 4 + seed) * 0.12;
      return dRamp(ramp, x, y, clamp(nz * 0.78 - nx * 0.16 - ny * 0.18 + 0.18 + swirl, 0.18, 1.0));
    });
    ellipse(ox - r * 0.25, oy - r * 0.25, r * 0.25, r * 0.22, white);
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const lx = 38 + Math.round(Math.cos(ph) * 4);
    const ly = 82 + Math.round(Math.sin(ph) * 9);
    const rx = 126 + Math.round(Math.cos(ph + Math.PI) * 4);
    const ry = 82 + Math.round(Math.sin(ph + Math.PI) * 9);
    curKind = 2;

    // Intertwining twin sine-wave quantum entanglement ribbons
    const segs = 80;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = lerp(lx, rx, u);
      const baseY = lerp(ly, ry, u);
      const env = Math.sin(u * Math.PI);
      const w = Math.sin(u * Math.PI * 2 - ph * 3) * (22 * env);
      const y1 = baseY + w;
      const y2 = baseY - w;
      const c1 = dRamp(cyan, Math.round(x), Math.round(y1), clamp(0.4 + u * 0.45, 0.2, 0.95));
      const c2 = dRamp(pink, Math.round(x), Math.round(y2), clamp(0.85 - u * 0.45, 0.2, 0.95));
      ellipse(x, y1, 2.2, 2.2, (px0, py0, nx, ny, d) => d < 0.5 ? white : c1);
      ellipse(x, y2, 2.2, 2.2, (px0, py0, nx, ny, d) => d < 0.5 ? white : c2);
      // Secondary faint harmonic echo thread
      if (i % 2 === 0) {
        px(x, baseY + w * 0.5, cyan[2]);
        px(x, baseY - w * 0.5, pink[2]);
      }
      // Sparkling white starburst flash where waves cross!
      if (Math.abs(w) < 1.6 && u > 0.14 && u < 0.86) {
        ellipse(x, baseY, 4.5, 4.5, (px0, py0, nx, ny, d) => d < 0.55 ? white : cyan[3]);
        for (let k = 1; k <= 8; k++) {
          const fc = k < 4 ? white : (k % 2 ? cyan[3] : pink[3]);
          px(x + k, baseY, fc); px(x - k, baseY, fc);
          px(x, baseY + k, fc); px(x, baseY - k, fc);
        }
      }
    }

    // Left cyan orb & right magenta orb
    drawOrb(lx, ly, 16, cyan, ph * 2);
    drawOrb(rx, ry, 16, pink, -ph * 2);

    flush();
    return canvas;
  };
})();
return quantum_orbit_link_hi;
},
function(){
const hex_forcefield_hit_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const shield = makeRamp(["#0f2d52", "#175e9e", "#28acee", "#7ae4ff", "#d4f9ff", "#ffffff"]);
  const cx = 82, cy = 82;
  const rx = 58, ry = 60;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const u = (t % 24) / 24;
    const waveR = u * 72;
    const fade = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1.0;
    curKind = 2;

    // Precompute smooth honeycomb edge distance per pixel inside oval shield
    for (let y = cy - ry; y <= cy + ry; y++) {
      const dy = (y - cy) / ry;
      for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = (x - cx) / rx;
        const dShield = Math.hypot(dx, dy);
        if (dShield > 1.0) continue;

        // Crisp true hexagonal grid lattice (axial rounding approximation)
        const s = 12.0;
        const q = (x - cx) / s;
        const r = (y - cy) / (s * 0.866);
        const row = Math.floor(r);
        const fx = (((q + ((row & 1) ? 0.5 : 0)) % 1) + 1) % 1;
        const fy = ((r % 1) + 1) % 1;
        const edge = (fx < 0.13 || fy < 0.13 || (Math.abs(fx - fy) < 0.12 && fy < 0.28) || (Math.abs(fx + fy - 1) < 0.12 && fy < 0.28));

        const dHit = Math.hypot(x - cx, y - cy);
        const nearWave = Math.abs(dHit - waveR);

      const rim = Math.abs(dShield - 0.94);
      if (rim < 0.04) {
          px(x, y, dRamp(shield, x, y, clamp(0.75 + (nearWave < 10 ? 0.25 : 0), 0.3, 1)));
          continue;
        }
        // Impact shockwave ripple illuminating hexes!
        if (edge) {
          if (nearWave < 8) {
            px(x, y, nearWave < 3 ? shield[5] : shield[4]);
          } else {
            const base = clamp(0.28 + (dShield > 0.72 ? 0.28 : 0) + (dHit < waveR ? 0.12 * fade : 0), 0.15, 0.85);
            px(x, y, dRamp(shield, x, y, base));
          }
        } else {
          // Subtle glowing hex cell fill as wave passes!
          if (nearWave < 7 && bayer(x, y) < (1 - nearWave / 7) * 0.85) {
            px(x, y, dRamp(shield, x, y, clamp(0.42 + (1 - nearWave / 7) * 0.48, 0.25, 0.95)));
          } else if (dHit < waveR && fade > 0.2 && ((x + y) & 1) === 0) {
            px(x, y, shield[1]);
          } else if (dShield > 0.80 && ((x + y) & 1) === 0) {
            px(x, y, shield[1]);
          }
        }
      }
    }

    // Dazzling central white impact burst flare right after hit!
    if (u < 0.52) {
      const f = 1 - u / 0.52;
      const fr = Math.round(13 * f + 4);
      ellipse(cx, cy, fr, fr, (x, y, nx, ny, d) => d < 0.58 ? shield[5] : shield[3]);
      for (let k = 1; k <= Math.round(fr * 1.9); k++) {
        const c = k < fr ? shield[5] : shield[3];
        px(cx + k, cy, c); px(cx - k, cy, c);
        px(cx, cy + k, c); px(cx, cy - k, c);
      }
    } else {
      ellipse(cx, cy, 4, 4, shield[5]);
      px(cx - 5, cy, shield[3]); px(cx + 5, cy, shield[3]);
      px(cx, cy - 5, shield[3]); px(cx, cy + 5, shield[3]);
    }

    flush();
    return canvas;
  };
})();
return hex_forcefield_hit_hi;
},
function(){
const plasma_fuel_cell_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const metal = makeRamp(["#151424", "#272c42", "#444d6b", "#6c789c", "#98a6c7", "#c6d2e8", "#eef3fc"]);
  const plasma = makeRamp(["#42124d", "#8a1e88", "#d63cc2", "#ff84e0", "#ffd4f4", "#ffffff"]);
  const glass = makeRamp(["#1c3861", "#488cd1", "#b0e4ff", "#ffffff"]);
  const green = makeRamp(["#0f4224", "#1fb058", "#68f29e", "#dbffe6"]);
  const darkInk = hex("#141124");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const ledOn = (t % 16) < 8 ? 1.0 : 0.24;

    // Clear cylindrical inner tube filled with bubbling magenta-purple plasma!
    curKind = 1;
    for (let y = 34; y <= 130; y++) {
      for (let x = 56; x <= 108; x++) {
        const nx = (x - 82) / 26;
        const wave = Math.sin(x * 0.18 + ph * 2) * 3.0;
        const glow = 0.5 + 0.5 * Math.sin((y + wave) * 0.14 - ph * 2);
        const rimDark = Math.abs(nx) > 0.78 ? -0.22 : 0;
        const v = clamp(0.45 + glow * 0.38 - Math.abs(nx) * 0.28 + rimDark, 0.10, 0.96);
        px(x, y, dRamp(plasma, x, y, v));
      }
    }
    // Rising luminous plasma bubbles inside cylinder
    for (let b = 0; b < 7; b++) {
      const u = ((t / N) * 2 + b * 0.14) % 1;
      const bx = Math.round(62 + (b * 13) % 40 + Math.sin(u * Math.PI * 2 + b) * 4);
      const by = Math.round(126 - u * 88);
      const br = 2.5 + (b % 3) * 1.4;
      ellipse(bx, by, br, br, (x, y, nx, ny, d) => d < 0.55 ? plasma[5] : plasma[4]);
    }
    // Vertical glass glare reflection streaks over plasma
    for (let y = 36; y <= 128; y++) {
      if (y % 5 !== 0) pxBlend(65, y, glass[3], 0.58);
      pxBlend(67, y, glass[2], 0.28);
      if ((y + 2) % 6 !== 0) pxBlend(99, y, glass[2], 0.22);
    }

    // Protective outer silver cage struts & horizontal bolted rings
    [54, 78, 102].forEach(ry => {
      rect(46, ry, 72, 6, (x, y) => {
        const nx = (x - 82) / 36;
        return dRamp(metal, x, y, (y === ry ? 0.78 : (y === ry + 5 ? 0.22 : 0.48)) - nx * 0.24);
      });
      px(52, ry + 3, metal[6]); px(111, ry + 3, metal[5]);
    });
    // Left & right armored protective vertical cage bars
    rect(46, 30, 10, 104, (x, y) => dRamp(metal, x, y, x === 48 ? 0.76 : (x === 55 ? 0.18 : 0.48)));
    rect(108, 30, 10, 104, (x, y) => dRamp(metal, x, y, x === 110 ? 0.60 : (x === 117 ? 0.14 : 0.36)));

    // Heavy machined top & bottom silver metallic caps
    rrect(44, 20, 76, 18, 5, (x, y) => {
      const nx = (x - 82) / 38;
      return dRamp(metal, x, y, (y < 25 ? 0.72 : (y > 33 ? 0.22 : 0.46)) - nx * 0.20);
    });
    rrect(44, 126, 76, 18, 5, (x, y) => {
      const nx = (x - 82) / 38;
      return dRamp(metal, x, y, (y < 131 ? 0.62 : (y > 139 ? 0.16 : 0.40)) - nx * 0.20);
    });
    // Top & bottom power terminal contact nubs
    rrect(66, 13, 32, 9, 2, (x, y) => dRamp(metal, x, y, 0.56 - (x - 82) * 0.02));
    rrect(66, 142, 32, 9, 2, (x, y) => dRamp(metal, x, y, 0.42 - (x - 82) * 0.02));

    // Blinking emerald green status LEDs on both end caps
    [29, 135].forEach(ly => {
      rrect(72, ly - 3, 20, 6, 2, metal[0]);
      rect(74, ly - 2, 16, 4, (x, y) => dRamp(green, x, y, ledOn));
      if (ledOn > 0.6) px(76, ly - 1, green[3]);
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return plasma_fuel_cell_hi;
},
function(){
const carbon_fiber_sheet_hi = (() => {
  const S = 164;
  const N = 48;
  const MIN = 4;
  const MAX = S - 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const buf = new Uint32Array(S * S);
  const kind = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const baseKind = new Uint8Array(S * S);
  let curKind = 1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function pack(r, g, b) {
    return (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = clamp(t, 0, 1);
    const r = (c1 & 255) + ((c2 & 255) - (c1 & 255)) * k;
    const g = ((c1 >>> 8) & 255) + (((c2 >>> 8) & 255) - ((c1 >>> 8) & 255)) * k;
    const b = ((c1 >>> 16) & 255) + (((c2 >>> 16) & 255) - ((c1 >>> 16) & 255)) * k;
    return pack(Math.round(r), Math.round(g), Math.round(b));
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    if (!steps || steps === src.length) return src;
    const arr = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const lo = Math.floor(f), hi = Math.min(src.length - 1, lo + 1);
      arr[i] = mixC(src[lo], src[hi], f - lo);
    }
    return arr;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 3) {
    let val = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      val += snoise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return val / norm;
  }
  const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16; }
  function dRamp(r, x, y, v, spread = 0.48) {
    const f = clamp(v, 0, 1) * (r.length - 1) + (bayer(x, y) - 0.5) * spread;
    return r[clamp(Math.round(f), 0, r.length - 1)];
  }
  function px(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = c;
    kind[i] = curKind;
  }
  function pxIf(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxOver(x, y, c) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (buf[i]) { buf[i] = c; kind[i] = curKind; }
  }
  function pxBlend(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    buf[i] = buf[i] ? mixC(buf[i], c, amt) : c;
    kind[i] = curKind;
  }
  function pxGlow(x, y, c, amt) {
    if (!c) return;
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!buf[i]) return;
    buf[i] = mixC(buf[i], c, amt);
  }
  function dith(x, y, c, p = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (((ix + iy + p) & 1) === 0) px(ix, iy, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const fn = typeof c === "function";
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) px(i, j, fn ? c(i, j) : c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k][1] < minY) minY = pts[k][1];
      if (pts[k][1] > maxY) maxY = pts[k][1];
    }
    const y0 = Math.max(MIN, Math.floor(minY));
    const y1 = Math.min(MAX, Math.ceil(maxY));
    const fn = typeof c === "function";
    const xs = [];
    for (let j = y0; j <= y1; j++) {
      xs.length = 0;
      const sy = j + 0.001;
      for (let k = 0, n = pts.length; k < n; k++) {
        const a = pts[k], b = pts[(k + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(MIN, Math.round(xs[k]));
        const xb = Math.min(MAX, Math.round(xs[k + 1]));
        for (let i = xa; i <= xb; i++) px(i, j, fn ? c(i, j) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const fn = typeof c === "function";
    const r2 = rad * rad + 0.4;
    for (;;) {
      if (rad <= 0) px(ax, ay, fn ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= r2) px(ax + ox, ay + oy, fn ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + 1));
    const fn = typeof c === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      const ny2 = ny * ny;
      if (ny2 > 1.02) continue;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const d = nx * nx + ny2;
        if (d <= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.max(MIN, Math.floor(cx - rx - thick - 1));
    const x1 = Math.min(MAX, Math.ceil(cx + rx + thick + 1));
    const y0 = Math.max(MIN, Math.floor(cy - ry - thick - 1));
    const y1 = Math.min(MAX, Math.ceil(cy + ry + thick + 1));
    const fn = typeof c === "function";
    const irx = Math.max(0.5, rx - thick), iry = Math.max(0.5, ry - thick);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d1 = nx * nx + ny * ny;
        const ix = (i - cx) / irx, iy = (j - cy) / iry;
        const d2 = ix * ix + iy * iy;
        if (d1 <= 1.0 && d2 >= 1.0) px(i, j, fn ? c(i, j, nx, ny, Math.sqrt(d1)) : c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, rad, c) {
    const minX = Math.max(MIN, Math.floor(Math.min(x0, x1) - rad - 1));
    const maxX = Math.min(MAX, Math.ceil(Math.max(x0, x1) + rad + 1));
    const minY = Math.max(MIN, Math.floor(Math.min(y0, y1) - rad - 1));
    const maxY = Math.min(MAX, Math.ceil(Math.max(y0, y1) + rad + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const fn = typeof c === "function";
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / len2, 0, 1);
        const px0 = x0 + dx * t, py0 = y0 + dy * t;
        const dist = Math.hypot(i - px0, j - py0);
        if (dist <= rad) px(i, j, fn ? c(i, j, dist / rad, t) : c);
      }
    }
  }
  function saveBase() {
    baseBuf.set(buf);
    baseKind.set(kind);
  }
  function loadBase() {
    buf.set(baseBuf);
    kind.set(baseKind);
    curKind = 1;
  }
  function clearBuf() {
    buf.fill(0);
    kind.fill(0);
  }
  function selOut(outDark, outMid, outLit, skipKind = 2) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const kL = kind[i - 1], kR = kind[i + 1], kU = kind[i - S], kD = kind[i + S];
        const hL = buf[i - 1], hR = buf[i + 1], hU = buf[i - S], hD = buf[i + S];
        if (!hL && !hR && !hU && !hD) continue;
        if ((hL && kL === skipKind) || (hR && kR === skipKind) || (hU && kU === skipKind) || (hD && kD === skipKind)) {
          if (!((hL && kL !== skipKind) || (hR && kR !== skipKind) || (hU && kU !== skipKind) || (hD && kD !== skipKind))) continue;
        }
        const nCol = hD || hR || hL || hU;
        const lum = ((nCol & 255) * 3 + ((nCol >>> 8) & 255) * 6 + ((nCol >>> 16) & 255)) / 2550;
        if (hU && !hD) out[i] = outDark;
        else if (hD && !hU && lum > 0.42) out[i] = outLit;
        else if (hL && !hR) out[i] = outDark;
        else if (hR && !hL && lum > 0.42) out[i] = outLit;
        else out[i] = outMid;
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function selOutAuto(skipKind = 2, amtDark = 0.62, amtLit = 0.38, inkBase = hex("#141122")) {
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (buf[i]) continue;
        let nb = 0, nk = 0, solidNb = 0, solidK = 0;
        const dirs = [-1, 1, -S, S];
        for (let d = 0; d < 4; d++) {
          const j = i + dirs[d];
          if (buf[j]) {
            if (!nb) { nb = buf[j]; nk = kind[j]; }
            if (kind[j] !== skipKind && !solidNb) { solidNb = buf[j]; solidK = kind[j]; }
          }
        }
        if (!solidNb) continue;
        const hU = buf[i - S] && kind[i - S] !== skipKind;
        const hL = buf[i - 1] && kind[i - 1] !== skipKind;
        const amt = (hU || hL) ? amtDark : amtLit;
        out[i] = mixC(solidNb, inkBase, amt);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  function flush() {
    out.set(buf);
    ctx.putImageData(frameData, 0, 0);
  }
  function drawDisc3D(cx, cy, r, fn) {
    const x0 = Math.max(MIN, Math.floor(cx - r));
    const x1 = Math.min(MAX, Math.ceil(cx + r));
    const y0 = Math.max(MIN, Math.floor(cy - r));
    const y1 = Math.min(MAX, Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / r;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / r;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const nz = Math.sqrt(1 - r2);
          px(i, j, fn(i, j, nx, ny, nz, Math.sqrt(r2)));
        }
      }
    }
  }

const carb = makeRamp(["#11111c", "#1a1c29", "#25293b", "#333950", "#49526e", "#6d7899", "#a4b1cf", "#dfe7f7", "#ffffff"]);
  const darkInk = hex("#0f0f1a");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    // Diagonal white glossy sheen sweeping corner-to-corner (shifted so f=0 shows vivid sheen!)
    const pt = (t + 20) % N;
    const sweep = -10 + (pt / N) * 320;
    curKind = 1;

    // Thick beveled 3/4 slab thickness edge underneath
    rrect(20, 42, 124, 90, 10, (x, y) => {
      const bevel = (y > 122) ? 0.14 : 0.06;
      return dRamp(carb, x, y, bevel + (x < 50 ? 0.08 : 0));
    });

    // Main matte-black rounded-rectangle carbon composite plate
    rrect(20, 32, 124, 88, 10, (x, y) => {
      // Crisp 2x2 twill diagonal carbon-fiber woven lattice!
      const u = (x + y) & 11;
      const v = (x - y + 400) & 11;
      const weaveA = ((x + y) >> 2) & 1;
      const weaveB = ((x - y + 400) >> 2) & 1;
      const tile = (weaveA ^ weaveB);
      const grain = tile ? (((x - y) & 1) ? 0.16 : 0.08) : (((x + y) & 1) ? 0.09 : 0.00);
      const rim = (y < 36 || x < 24) ? 0.18 : (y > 116 || x > 140 ? -0.10 : 0);

      // Distance to traveling diagonal glossy white reflection band
      const d = Math.abs((x * 1.15 + y * 0.92) - sweep);
      let sheen = 0;
      if (d < 8) sheen = 0.80 * (tile ? 1.0 : 0.72);
      else if (d < 20) sheen = 0.48 * (1 - (d - 8) / 12) * (tile ? 1.05 : 0.65);
      else if (d < 34) sheen = 0.22 * (1 - (d - 20) / 14);

      const base = 0.14 + grain + rim + sheen + (y - 32) * -0.0005;
      return dRamp(carb, x, y, clamp(base, 0.02, 0.99));
    });

    // Precision machined corner mounting rivet holes
    [[30,42],[134,42],[30,110],[134,110]].forEach(([rx, ry]) => {
      ellipse(rx, ry, 5, 5, carb[0]);
      ring(rx, ry, 4.5, 4.5, 1.2, (x, y, nx, ny) => nx + ny < 0 ? carb[5] : carb[2]);
      ellipse(rx, ry, 2, 2, carb[1]);
    });

    // Crisp traveling specular sparkle glint riding along top bevel
    const gx = Math.round((sweep - 32 * 0.92) / 1.15);
    if (gx > 30 && gx < 134) {
      curKind = 2;
      ellipse(gx, 34, 2.5, 2.0, carb[8]);
      for (let k = 1; k <= 5; k++) {
        px(gx + k, 34, carb[7]); px(gx - k, 34, carb[7]);
        px(gx, 34 + k, carb[6]); px(gx, 34 - k, carb[6]);
      }
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return carbon_fiber_sheet_hi;
}
]);
