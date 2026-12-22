window.pixelBatch("3491-hi",[
function(){
const optical_fiber_coil_hi = (() => {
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

const fiber = makeRamp(["#0f2d52", "#175e9e", "#28acee", "#82e8ff", "#dcfaff", "#ffffff"]);
  const metal = makeRamp(["#1a1d2e", "#363e58", "#687394", "#aab6d4"]);
  const cx = 82, cy = 80;
  const darkInk = hex("#102242");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    curKind = 1;

    // Loose exiting optical fiber tail curling bottom-right emitting dazzling light!
    const tailPts = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const fx = lerp(110, 142, u);
      const fy = lerp(98, 126, u) + Math.sin(u * Math.PI * 0.7) * 14;
      tailPts.push([fx, fy]);
      capsule(fx, fy, fx, fy, 4.2, (x, y, d) => dRamp(fiber, x, y, clamp(0.66 - d * 0.36 + u * 0.14, 0.2, 0.96)));
    }
    // Second short lead tail curling upper-left
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const fx = lerp(52, 24, u);
      const fy = lerp(58, 42, u) - Math.sin(u * Math.PI * 0.65) * 10;
      capsule(fx, fy, fx, fy, 3.6, (x, y, d) => dRamp(fiber, x, y, clamp(0.60 - d * 0.36, 0.18, 0.92)));
    }

    // Neatly wound circular multi-strand translucent cyan optical fiber coil!
    const radii = [48, 39, 30];
    radii.forEach((rx, ri) => {
      const ry = rx * 0.88;
      const pAng = (ph * 2 + ri * 2.1) % (Math.PI * 2);
      ring(cx, cy, rx + 4.5, ry + 4.0, 9.0, (x, y, nx, ny, d) => {
        const ang = (Math.atan2(ny, nx) + Math.PI * 2) % (Math.PI * 2);
        let da = Math.abs(ang - pAng);
        if (da > Math.PI) da = Math.PI * 2 - da;
        const pulse = da < 0.36 ? (1 - da / 0.36) * 0.55 : 0;
        const rim = (d > 0.92 || d < 0.76) ? -0.18 : 0.10;
        const spec = ny < -0.35 ? 0.16 : 0;
        return dRamp(fiber, x, y, clamp(0.46 + rim + spec + pulse, 0.12, 1.0));
      });
    });

    // Sleek metallic binder straps holding coiled bundle neat
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([sx, sy]) => {
      const bx = cx + sx * 39;
      const by = cy + sy * 34;
      if (sx !== 0) {
        rrect(bx - 14, by - 4, 28, 8, 2, (x, y) => dRamp(metal, x, y, y === by - 4 ? 0.82 : 0.42));
      } else {
        rrect(bx - 4, by - 12, 8, 24, 2, (x, y) => dRamp(metal, x, y, x === bx - 4 ? 0.82 : 0.42));
      }
    });

    // Bright sparkling light burst leaking from open exit fiber tip!
    const [tx, ty] = tailPts[tailPts.length - 1];
    const flare = 0.55 + 0.45 * Math.sin(ph * 4);
    curKind = 2;
    ellipse(tx, ty, 6 + flare * 3, 6 + flare * 3, (x, y, nx, ny, d) => d < 0.5 ? fiber[5] : fiber[3]);
    for (let k = 1; k <= Math.round(9 + flare * 6); k++) {
      const c = k < 5 ? fiber[5] : fiber[3];
      px(tx + k, ty, c); px(tx - k, ty, c);
      px(tx, ty + k, c); px(tx, ty - k, c);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return optical_fiber_coil_hi;
},
function(){
const antimatter_capsule_hi = (() => {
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

const metal = makeRamp(["#151422", "#26283a", "#42465e", "#6e7491", "#a4abca"]);
  const gold = makeRamp(["#59380c", "#b07c1c", "#ebb838", "#ffe478", "#fff6c2"]);
  const cyan = makeRamp(["#0f2d52", "#1a68a6", "#3cc2ff", "#a4efff", "#f0feff"]);
  const violet = makeRamp(["#160726", "#3b1263", "#7c26c9", "#ca6eff", "#f5d8ff", "#ffffff"]);
  const darkInk = hex("#131020");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const jibX = ((t % 5) === 0) ? (t & 1 ? 2 : -2) : 0;
    const jibY = Math.round(Math.sin(ph * 3) * 2.5);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    curKind = 1;
    // Clear glass containment chamber interior
    for (let y = 40; y <= 124; y++) {
      for (let x = 54; x <= 110; x++) {
        const nx = (x - 82) / 28;
        if (Math.abs(nx) > 0.86) px(x, y, cyan[1]);
        else if (((x + y) & 1) === 0) px(x, y, hex("#1a2645"));
        else px(x, y, hex("#131b33"));
      }
    }

    // Upper & lower glowing cyan magnetic containment emitter cones
    for (let y = 42; y <= 64; y++) {
      const half = Math.round(lerp(24, 6, (y - 42) / 22));
      for (let x = 82 - half; x <= 82 + half; x++) {
        if (((x + y + t) & 1) === 0) px(x, y, y < 50 ? cyan[3] : cyan[2]);
      }
    }
    for (let y = 100; y <= 122; y++) {
      const half = Math.round(lerp(6, 24, (y - 100) / 22));
      for (let x = 82 - half; x <= 82 + half; x++) {
        if (((x + y + t) & 1) === 0) px(x, y, y > 114 ? cyan[3] : cyan[2]);
      }
    }

    // Floating trembling obsidian-violet antimatter singularity orb at center!
    const ox = 82 + jibX, oy = 82 + jibY;
    const hr = 18 + Math.round(pulse * 3);
    // Pulsing bright violet containment halo aura
    ellipse(ox, oy, hr + 8, hr + 8, (x, y, nx, ny, d) => {
      if (d > 0.72 && bayer(x, y) > (1 - d) * 2.5) return 0;
      return dRamp(violet, x, y, clamp(0.85 - d * 0.55, 0.2, 0.95));
    });
    // Swirling dark antimatter core void
    drawDisc3D(ox, oy, hr * 0.78, (x, y, nx, ny, nz, d) => {
      if (d > 0.80) return dRamp(violet, x, y, 0.72 + pulse * 0.24);
      const swirl = Math.sin(Math.atan2(ny, nx) * 3 + ph * 3) * 0.14;
      return dRamp(violet, x, y, clamp(0.06 + swirl + (1 - d) * 0.08, 0.0, 0.42));
    });
    // Orbiting bright energy arc rings around dark orb
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 + ph * 2;
      if (Math.sin(a * 2) > 0.1) {
        const ax = ox + Math.cos(a) * (hr + 2);
        const ay = oy + Math.sin(a) * (hr * 0.45);
        px(ax, ay, violet[4]);
      }
    }

    // Glass specular vertical highlights overlaid across cylinder
    for (let y = 42; y <= 122; y++) {
      if (y % 5 !== 0) pxBlend(61, y, cyan[4], 0.55);
      if ((y + 2) % 6 !== 0) pxBlend(103, y, cyan[3], 0.30);
    }

    // Twin heavy black & gold vertical frame struts
    [47, 109].forEach(sx => {
      rect(sx, 36, 8, 92, (x, y) => dRamp(metal, x, y, x === sx + 2 ? 0.62 : 0.26));
      rect(sx + 2, 48, 4, 68, (x, y) => dRamp(gold, x, y, 0.68 - Math.abs(y - 82) * 0.008));
    });

    // Top & bottom black & gold magnetic field clamp rings!
    [[24, 18], [122, 18]].forEach(([ry, rh]) => {
      rrect(40, ry, 84, rh, 4, (x, y) => {
        const nx = (x - 82) / 42;
        if (y >= ry + 4 && y <= ry + 10) return dRamp(gold, x, y, 0.72 - nx * 0.24);
        return dRamp(metal, x, y, (y < ry + 4 ? 0.56 : 0.24) - nx * 0.2);
      });
      // Glowing cyan magnetic ring band facing inner chamber
      rect(48, ry === 24 ? ry + rh - 2 : ry, 68, 3, (x, y) => dRamp(cyan, x, y, 0.55 + pulse * 0.42));
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return antimatter_capsule_hi;
},
function(){
const lunar_ore_sample_hi = (() => {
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

const metal = makeRamp(["#171828", "#2d334a", "#525c7a", "#8692b3", "#b8c4de", "#e4ecfa"]);
  const rock = makeRamp(["#22242b", "#3d404a", "#5f6370", "#878c9c", "#b5bac9", "#dce0eb"]);
  const cyan = makeRamp(["#103c6b", "#1c80c9", "#46d0ff", "#b8f4ff", "#f2feff"]);
  const glass = makeRamp(["#18365c", "#428fd1", "#b0e4ff", "#ffffff"]);
  const darkInk = hex("#141526");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08 - 0.16;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const cx = 82, cy = 82;
    curKind = 1;

    // Render tilted sealed glass specimen cylinder in local rotated space!
    for (let y = 16; y <= 148; y++) {
      for (let x = 24; x <= 140; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cos + dy * sin;
        const ly = -dx * sin + dy * cos;
        if (Math.abs(lx) > 36 || Math.abs(ly) > 58) continue;

        // Top & bottom silver reinforced end caps
        if (Math.abs(ly) >= 44) {
          const capT = (Math.abs(ly) - 44) / 14;
          const nx = lx / 36;
          const seam = Math.abs(ly) === 46 ? -0.22 : 0;
          px(x, y, dRamp(metal, x, y, clamp(0.58 - nx * 0.24 - capT * 0.18 + seam, 0.16, 0.96)));
          continue;
        }

        // Glass interior background tint
        let col = ((x + y) & 1) === 0 ? hex("#182845") : hex("#121e36");
        if (Math.abs(lx) > 31) col = dRamp(glass, x, y, lx < 0 ? 0.62 : 0.30);

        // Rugged jagged gray lunar rock chunk encased inside!
        const rAng = Math.atan2(ly, lx);
        const rockR = 24.5 + Math.sin(rAng * 3 + 0.4) * 4.5 + Math.cos(rAng * 5 - 0.2) * 2.5 + Math.sin(rAng * 7) * 1.4;
        const rDist = Math.hypot(lx, ly);
        if (rDist <= rockR) {
          const rx = lx / rockR, ry = ly / rockR;
          const n = snoise(lx * 0.18 + 3, ly * 0.18 - 1);
          const crater = Math.hypot(lx + 6, ly + 8) < 6.5 ? -0.22 : (Math.hypot(lx - 9, ly - 5) < 5 ? -0.18 : 0);
          const light = clamp(0.48 - rx * 0.32 - ry * 0.36 + (n - 0.5) * 0.28 + crater, 0.10, 0.96);
          // Glowing cyan mineral ore veins embedded inside rock!
          const v1 = Math.abs(lx * 0.8 + ly * 0.5 - 2 + Math.sin(ly * 0.25) * 4);
          const v2 = Math.abs(lx * -0.5 + ly * 0.8 + 8 + Math.cos(lx * 0.22) * 3);
          if (v1 < 2.2 || (v2 < 1.8 && lx < 10)) {
            col = dRamp(cyan, x, y, clamp(0.50 + glow * 0.50 - Math.min(v1, v2) * 0.12, 0.32, 1.0));
          } else {
            col = dRamp(rock, x, y, light);
          }
        }

        // Crisp glass specular streak across front of tube
        if (lx > -22 && lx < -15 && (y % 4 !== 0)) col = mixC(col, glass[3], 0.55);
        if (lx > 20 && lx < 23 && ((y + 1) % 5 !== 0)) col = mixC(col, glass[2], 0.30);

        px(x, y, col);
      }
    }

    // Subtle sparkle glint on glowing cyan vein
    if (glow > 0.72) {
      const sx = Math.round(cx + 2 * cos - 2 * sin);
      const sy = Math.round(cy + 2 * sin + 2 * cos);
      px(sx, sy, hex("#ffffff"));
      px(sx + 1, sy, cyan[3]); px(sx - 1, sy, cyan[3]);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return lunar_ore_sample_hi;
},
function(){
const nano_alloy_ingot_hi = (() => {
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

const metal = makeRamp(["#1a1a2e", "#343b54", "#5c6684", "#8c97b8", "#bac6e0", "#e2e9f7", "#f8faff"]);
  const cyan = makeRamp(["#145082", "#2eaef2", "#9cecff", "#e8fcff"]);
  const irid = [hex("#9eeeff"), hex("#ffb4e6"), hex("#ffe894"), hex("#a2f5b8")];
  const darkInk = hex("#161528");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const sheen = -24 + (t / N) * 190;
    curKind = 1;

    // Right shaded beveled side facet of trapezoidal nano-alloy ingot
    poly([[112,50],[142,76],[132,116],[104,102]], (x, y) => {
      const d = Math.abs((x * 0.9 + y * 0.6) - sheen);
      const boost = d < 8 ? 0.24 : 0;
      const col = dRamp(metal, x, y, clamp(0.42 - (y - 50) * 0.004 + boost, 0.14, 0.95));
      if (d < 8) return mixC(col, irid[Math.floor((x + y) / 14) & 3], 0.35);
      return col;
    });
    // Front angled trapezoidal face
    poly([[22,82],[104,102],[132,116],[34,124]], (x, y) => {
      const d = Math.abs((x * 0.8 + y * 0.6) - sheen);
      const col = dRamp(metal, x, y, clamp(0.32 - (y - 82) * 0.003 + (d < 8 ? 0.26 : 0), 0.12, 0.96));
      if (d < 8) return mixC(col, irid[1], 0.30);
      return col;
    });
    poly([[22,82],[104,102],[104,124],[34,124]], (x, y) => {
      const ny = (y - 82) / 42;
      const bevel = y < 86 ? 0.18 : 0;
      return dRamp(metal, x, y, clamp(0.46 - ny * 0.20 + bevel - (x > 80 ? 0.1 : 0), 0.14, 0.92));
    });

    // Main beveled bright top face etched with isometric cyan hex nano-pattern!
    poly([[50,44],[112,50],[104,102],[22,82]], (x, y) => {
      const u = (x + y * 0.36) / 14;
      const v = (y * 0.92) / 10;
      const row = Math.floor(v);
      const fx = (((u + ((row & 1) ? 0.5 : 0)) % 1) + 1) % 1;
      const fy = ((v % 1) + 1) % 1;
      const onHex = (fy < 0.14 && fx > 0.15 && fx < 0.85) || Math.abs(fx - fy * 0.35) < 0.10 || Math.abs(fx - (1 - fy * 0.35)) < 0.10;
      const d = Math.abs((x * 0.95 + y * 0.72) - sheen);
      let col = dRamp(metal, x, y, clamp(0.76 - (y - 44) * 0.003 + (x < 64 ? 0.12 : -0.06), 0.38, 0.98));
      if (onHex) {
        const pulse = d < 16 ? 0.95 : 0.45;
        col = mixC(col, dRamp(cyan, x, y, pulse), d < 16 ? 0.85 : 0.45);
      }
      if (d < 10) {
        const ir = irid[Math.floor((d + x) / 6) & 3];
        col = mixC(col, ir, (1 - d / 10) * 0.65);
      }
      return col;
    });

    // Crisp bright chamfered bevel ridges along ingot edges
    line(50, 44, 112, 50, metal[6], 0);
    line(50, 44, 22, 82, metal[6], 0);
    line(22, 82, 104, 102, metal[6], 1);
    line(104, 102, 112, 50, metal[5], 0);

    selOutAuto(2, 0.70, 0.40, darkInk);
    return canvas;
  };
})();
return nano_alloy_ingot_hi;
},
function(){
const cyber_courier_hi = (() => {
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

const suit = makeRamp(["#151422", "#24283c", "#3a415c", "#5a6385", "#8691b5", "#bbc6e0"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const pink = makeRamp(["#4f143e", "#a82476", "#f24cb2", "#ffa8df", "#fff0fa"]);
  const cyan = makeRamp(["#0f2d52", "#18629e", "#2cb4f2", "#8ceaff", "#e0fcff", "#ffffff"]);
  const darkInk = hex("#141122");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const step = Math.sin(ph * 4);
    const bob = Math.abs(Math.round(Math.cos(ph * 4) * 3));
    const caseOn = (t % 16) < 8 ? 1.0 : 0.36;
    curKind = 1;

    const fLeg = Math.round(step * 10);
    const bLeg = -fLeg;

    // Back jogging leg & cyber boot
    capsule(80, 104 - bob, 72 + bLeg, 130, 6.5, (x, y, d) => dRamp(suit, x, y, 0.34 - d * 0.18));
    rrect(62 + bLeg, 126, 20, 12, 4, (x, y) => dRamp(suit, x, y, y < 131 ? 0.32 : 0.16));
    rect(66 + bLeg, 134, 15, 3, cyan[2]);

    // Large glowing cyan courier delivery backpack box (left side!)
    const bx = 34, by = 60 - bob;
    rrect(bx, by, 38, 48, 5, (x, y) => {
      const nx = (x - bx) / 38;
      return dRamp(suit, x, y, (nx < 0.25 ? 0.62 : 0.38) - (y - by) * 0.004);
    });
    rrect(bx + 6, by + 9, 26, 28, 3, (x, y) => dRamp(cyan, x, y, clamp(caseOn * 0.88 - Math.abs(x - (bx + 19)) * 0.02, 0.28, 1)));
    rect(bx + 11, by + 15, 16, 16, (x, y) => caseOn > 0.6 ? cyan[4] : cyan[2]);
    if (caseOn > 0.6) {
      px(bx + 13, by + 17, hex("#ffffff"));
      // Soft cyan glow bounce on jacket back
      for (let y = by + 6; y <= by + 40; y++) pxGlow(bx + 39, y, cyan[3], 0.35);
    }

    // Front jogging leg & armored boot
    capsule(88, 104 - bob, 98 + fLeg, 130, 7.0, (x, y, d) => dRamp(suit, x, y, 0.52 - d * 0.24));
    rrect(90 + fLeg, 126, 22, 12, 4, (x, y) => dRamp(suit, x, y, y < 131 ? 0.48 : 0.22));
    rect(96 + fLeg, 134, 16, 3, cyan[4]);

    // Leaning dark hooded jacket torso
    poly([[70,64-bob],[102,64-bob],[106,108-bob],[68,108-bob]], (x, y) => {
      const nx = (x - 86) / 19;
      return dRamp(suit, x, y, 0.46 - nx * 0.22 + (y === 64 - bob ? 0.16 : 0));
    });
    // Diagonal glowing cyan courier strap across chest
    line(72, 66 - bob, 102, 100 - bob, cyan[3], 2);
    // Front swinging arm
    const armS = -fLeg * 0.5;
    capsule(94, 72 - bob, 108 + armS, 92 - bob, 5.2, (x, y, d) => dRamp(suit, x, y, 0.54 - d * 0.24));
    ellipse(109 + armS, 94 - bob, 4.5, 4.5, skin[2]);

    // Hood & head (leaning forward right!)
    ellipse(88, 44 - bob, 22, 22, (x, y, nx, ny) => dRamp(suit, x, y, 0.50 - nx * 0.22 - ny * 0.24));
    // Face opening inside dark hood
    ellipse(94, 46 - bob, 12, 13, (x, y, nx, ny) => dRamp(skin, x, y, 0.72 - nx * 0.20 - ny * 0.16));
    // Glowing wrap-around magenta cyber visor!
    rrect(86, 40 - bob, 22, 9, 3, (x, y) => {
      const spec = (y < 43 - bob && x > 89 && x < 102) ? 0.30 : 0;
      return dRamp(pink, x, y, clamp(0.68 + spec - (y - (40 - bob)) * 0.05, 0.35, 1));
    });
    rect(90, 41 - bob, 10, 2, pink[4]);

    // Hood trim rim highlight
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.75 + (i / 14) * Math.PI * 0.9;
      px(86 + Math.cos(a) * 21, 44 - bob + Math.sin(a) * 21, suit[4]);
    }
    // Dynamic speed dash lines trailing left behind courier
    curKind = 2;
    [68, 88, 108].forEach((sy, i) => {
      const sx = 18 + ((t * 3 + i * 7) % 14);
      line(sx, sy, sx + 10, sy, cyan[3], 0);
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return cyber_courier_hi;
},
function(){
const mecha_engineer_hi = (() => {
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

const suit = makeRamp(["#59200b", "#a63e12", "#e86c1e", "#ffac4a", "#ffe099"]);
  const metal = makeRamp(["#151422", "#282e44", "#485270", "#7682a4", "#b2bfd9", "#e4ecfa"]);
  const hair = makeRamp(["#241410", "#4d2b1c", "#7d492f", "#b0704a"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const leather = makeRamp(["#382112", "#6e4424", "#a86c3e"]);
  const cyan = makeRamp(["#103460", "#22a8ee", "#94ecff", "#ffffff"]);
  const darkInk = hex("#1a1218");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.45;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2);
    const sway = Math.round(Math.sin(ph * 2) * 4);
    curKind = 1;

    // Sturdy dark mechanic boots & jumpsuit legs
    rect(62, 108 - bob, 16, 26, (x, y) => dRamp(suit, x, y, 0.56 - (x - 62) * 0.02));
    rect(86, 108 - bob, 16, 26, (x, y) => dRamp(suit, x, y, 0.46 - (x - 86) * 0.02));
    rrect(58, 128 - bob, 22, 12, 3, (x, y) => dRamp(metal, x, y, y < 133 - bob ? 0.36 : 0.16));
    rrect(84, 128 - bob, 22, 12, 3, (x, y) => dRamp(metal, x, y, y < 133 - bob ? 0.32 : 0.14));

    // Vibrant orange jumpsuit torso
    rrect(58, 68 - bob, 48, 44, 8, (x, y) => {
      const nx = (x - 82) / 24;
      const ny = (y - (68 - bob)) / 44;
      return dRamp(suit, x, y, 0.64 - nx * 0.22 - ny * 0.14);
    });
    // Dark chest harness straps & heavy tool belt
    rect(68, 68 - bob, 6, 32, metal[1]);
    rect(90, 68 - bob, 6, 32, metal[1]);
    rect(56, 98 - bob, 52, 8, metal[1]);
    rrect(76, 97 - bob, 12, 10, 2, metal[4]);
    // Swaying leather tool pouch hanging on left hip!
    rrect(46 + sway, 98 - bob, 16, 20, 3, (x, y) => dRamp(leather, x, y, y < 103 - bob ? 0.85 : 0.42));
    rect(48 + sway, 102 - bob, 12, 3, metal[4]);

    // Left resting arm on belt
    capsule(58, 76 - bob, 48, 96 - bob, 6.0, (x, y, d) => dRamp(suit, x, y, 0.66 - d * 0.26));
    ellipse(48, 98 - bob, 5, 5, skin[2]);

    // Friendly head + fluffy layered brown hair
    ellipse(82, 46 - bob, 22, 20, (x, y, nx, ny) => dRamp(skin, x, y, 0.72 - nx * 0.18 - ny * 0.14));
    // Hair cap & spiky tufts
    ellipse(82, 36 - bob, 23, 15, (x, y, nx, ny) => {
      if (y > 42 - bob && Math.abs(x - 82) < 15) return 0;
      return dRamp(hair, x, y, 0.62 - nx * 0.22 - ny * 0.22);
    });
    poly([[60,34-bob],[68,20-bob],[78,28-bob],[86,18-bob],[96,28-bob],[104,34-bob]], (x, y) => dRamp(hair, x, y, 0.68 - (y - (18 - bob)) * 0.02));
    // Warm cheerful eyes & grin
    rrect(72, 46 - bob, 4, 6, 1, darkInk); px(73, 47 - bob, hex("#ffffff"));
    rrect(88, 46 - bob, 4, 6, 1, darkInk); px(89, 47 - bob, hex("#ffffff"));
    rect(78, 56 - bob, 8, 2, hex("#8f4438"));

    // Glowing cyan welding goggles perched on forehead!
    rect(60, 32 - bob, 44, 10, metal[1]);
    ellipse(72, 37 - bob, 8.5, 6.5, (x, y, nx, ny, d) => d < 0.72 ? dRamp(cyan, x, y, 0.78 - ny * 0.2) : metal[3]);
    ellipse(92, 37 - bob, 8.5, 6.5, (x, y, nx, ny, d) => d < 0.72 ? dRamp(cyan, x, y, 0.72 - ny * 0.2) : metal[3]);
    px(70, 35 - bob, hex("#ffffff")); px(90, 35 - bob, hex("#ffffff"));

    // Right arm raising & swinging glowing plasma wrench!
    const ax = 104, ay = 76 - bob;
    const hx = Math.round(118 + Math.cos(swing) * 6);
    const hy = Math.round(68 - Math.sin(swing) * 14);
    capsule(ax, ay, hx, hy, 6.0, (x, y, d) => dRamp(suit, x, y, 0.56 - d * 0.24));
    // Wrench handle & heavy jaws
    const wAng = -1.2 + swing;
    const wx = hx + Math.cos(wAng) * 32;
    const wy = hy + Math.sin(wAng) * 32;
    capsule(hx, hy, wx, wy, 3.8, (x, y, d) => dRamp(metal, x, y, 0.76 - d * 0.36));
    ellipse(hx, hy, 5.2, 5.2, skin[2]);
    // Open U-shaped crescent plasma wrench head with glowing cyan gap!
    const fx = Math.cos(wAng), fy = Math.sin(wAng);
    const pxN = -fy, pyN = fx;
    capsule(wx - pxN * 7, wy - pyN * 7, wx + fx * 11 - pxN * 7, wy + fy * 11 - pyN * 7, 3.6, (x, y, d) => dRamp(metal, x, y, 0.82 - d * 0.34));
    capsule(wx - pxN * -7, wy - pyN * -7, wx + fx * 11 + pxN * 7, wy + fy * 11 + pyN * 7, 3.6, (x, y, d) => dRamp(metal, x, y, 0.72 - d * 0.34));
    capsule(wx - pxN * 7, wy - pyN * 7, wx + pxN * 7, wy + pyN * 7, 3.8, (x, y, d) => dRamp(metal, x, y, 0.76 - d * 0.34));
    curKind = 2;
    line(wx + fx * 3, wy + fy * 3, wx + fx * 10, wy + fy * 10, cyan[3], 1);
    px(wx + fx * 6, wy + fy * 6, hex("#ffffff"));
    // Tiny sparks flying off wrench head
    for (let k = 0; k < 4; k++) {
      const su = ((t / N) * 4 + k * 0.25) % 1;
      const sx = Math.round(wx + Math.cos(k * 1.6 + t * 0.3) * (8 + su * 14));
      const sy = Math.round(wy + Math.sin(k * 1.6 + t * 0.3) * (8 + su * 12));
      px(sx, sy, k % 2 ? cyan[3] : cyan[2]);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return mecha_engineer_hi;
},
function(){
const orbital_navigator_hi = (() => {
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

const navy = makeRamp(["#0f152e", "#1e2a57", "#31478a", "#5270bd"]);
  const white = makeRamp(["#5c6a8c", "#a4b2cf", "#d6dff0", "#f4f7fc", "#ffffff"]);
  const gold = makeRamp(["#6e4810", "#d49c24", "#ffdb5c", "#fff5be"]);
  const hair = makeRamp(["#171a2b", "#2d334d", "#4c5478", "#747fa6"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const cyan = makeRamp(["#0f2d52", "#1a68a6", "#3cc2ff", "#9eeeff", "#e8fcff", "#ffffff"]);
  const darkInk = hex("#141226");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    const capeSway = Math.round(Math.sin(ph * 2) * 5);
    curKind = 1;

    // Flowing navy navigator mini-cape billowing behind torso!
    poly([[58,68-bob],[74,68-bob],[60+capeSway,118-bob],[32+capeSway,112-bob]], (x, y) => {
      const f = Math.sin((x - 32) * 0.22);
      return dRamp(navy, x, y, clamp(0.45 + f * 0.18 - (y - 68) * 0.004, 0.12, 0.88));
    });

    // Legs & white-trimmed starfleet boots
    rect(58, 108 - bob, 14, 24, navy[1]);
    rect(80, 108 - bob, 14, 24, navy[0]);
    rrect(54, 126 - bob, 20, 12, 3, (x, y) => dRamp(white, x, y, y < 131 - bob ? 0.82 : 0.42));
    rrect(78, 126 - bob, 20, 12, 3, (x, y) => dRamp(white, x, y, y < 131 - bob ? 0.72 : 0.35));

    // Crisp white & navy starfleet uniform jacket
    rrect(54, 68 - bob, 44, 42, 7, (x, y) => {
      const nx = (x - 76) / 22;
      return dRamp(white, x, y, 0.82 - nx * 0.20 - (y - (68 - bob)) * 0.005);
    });
    // Navy chest sash & gold starfleet belt/emblem
    rect(54, 96 - bob, 44, 6, navy[1]);
    rect(72, 95 - bob, 8, 8, gold[2]);
    // Gold shoulder epaulets
    rrect(48, 66 - bob, 14, 7, 2, (x, y) => dRamp(gold, x, y, y === 66 - bob ? 0.9 : 0.55));
    rrect(90, 66 - bob, 14, 7, 2, (x, y) => dRamp(gold, x, y, y === 66 - bob ? 0.82 : 0.48));
    // Gold chest star pin
    ellipse(84, 78 - bob, 3.2, 3.2, gold[2]);

    // Poised head & swept dark slate hair
    ellipse(76, 46 - bob, 21, 20, (x, y, nx, ny) => dRamp(skin, x, y, 0.74 - nx * 0.18 - ny * 0.12));
    ellipse(74, 38 - bob, 23, 18, (x, y, nx, ny) => {
      if (y > 42 - bob && x > 62 && x < 92) return 0;
      return dRamp(hair, x, y, 0.68 - nx * 0.22 - ny * 0.24);
    });
    poly([[54,36-bob],[68,18-bob],[92,22-bob],[98,38-bob],[82,36-bob]], (x, y) => dRamp(hair, x, y, 0.72 - (x - 54) * 0.008));
    // Calm expressive eyes
    rrect(68, 46 - bob, 4, 6, 1, darkInk); px(69, 47 - bob, hex("#ffffff"));
    rrect(84, 46 - bob, 4, 6, 1, darkInk); px(85, 47 - bob, hex("#ffffff"));
    rect(75, 56 - bob, 6, 1, hex("#9c5848"));

    // Right arm extending smoothly toward holographic star-map globe
    const fy = Math.round(Math.sin(ph * 4) * 3);
    capsule(94, 74 - bob, 114, 76 - bob + fy, 5.2, (x, y, d) => dRamp(white, x, y, 0.82 - d * 0.28));
    ellipse(115, 76 - bob + fy, 4.5, 4.5, skin[2]);

    // Rotating translucent cyan holographic star-map globe floating above hand!
    const hcx = 122, hcy = 50 + Math.round(Math.sin(ph * 2) * 3);
    curKind = 2;
    ring(hcx, hcy, 22, 22, 1.8, cyan[3]);
    ellipse(hcx, hcy, 20, 20, (x, y, nx, ny, d) => {
      // Tilted spinning latitude & longitude meridian rings!
      const lon = Math.atan2(nx, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + ph;
      const lat = Math.asin(clamp(ny, -1, 1));
      const mLine = Math.abs(Math.sin(lon * 3.0)) < 0.14 || Math.abs(Math.sin(lat * 3.0)) < 0.16;
      if (mLine) return dRamp(cyan, x, y, 0.78 - d * 0.22);
      return ((x + y) & 1) === 0 ? cyan[1] : 0;
    });
    // Orbiting bright star dots inside holo globe
    for (let i = 0; i < 6; i++) {
      const a = ph * 1.5 + i * 1.1;
      const sx = Math.round(hcx + Math.cos(a) * (8 + (i % 3) * 4));
      const sy = Math.round(hcy + Math.sin(a * 0.9) * (6 + (i % 2) * 5));
      px(sx, sy, i % 2 ? cyan[5] : cyan[4]);
    }
    // Subtle projection ray from palm to globe
    line(115, 72 - bob + fy, hcx - 6, hcy + 14, cyan[3], 0);
    line(115, 72 - bob + fy, hcx + 8, hcy + 14, cyan[2], 0);

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return orbital_navigator_hi;
},
function(){
const astro_botanist_hi = (() => {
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

const suit = makeRamp(["#3e524a", "#7aa08c", "#b8d9c4", "#e6f2ec", "#f8fcfb"]);
  const green = makeRamp(["#104022", "#248f48", "#5ee37a", "#b8ffbe", "#efffef"]);
  const glass = makeRamp(["#1c4870", "#58b8e6", "#ccf5ff", "#ffffff"]);
  const hair = makeRamp(["#382114", "#6e4228", "#a86b44"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const darkInk = hex("#182028");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    const sway = Math.round(Math.sin(ph * 2) * 3.5);
    const lampOn = (t % 16) < 8 ? 1.0 : 0.25;
    curKind = 1;

    // Legs & white lightweight env-suit boots
    rect(62, 108 - bob, 14, 24, (x, y) => dRamp(suit, x, y, 0.78 - (x - 62) * 0.02));
    rect(88, 108 - bob, 14, 24, (x, y) => dRamp(suit, x, y, 0.70 - (x - 88) * 0.02));
    rrect(58, 128 - bob, 20, 11, 3, (x, y) => dRamp(suit, x, y, y < 133 - bob ? 0.85 : 0.45));
    rrect(86, 128 - bob, 20, 11, 3, (x, y) => dRamp(suit, x, y, y < 133 - bob ? 0.78 : 0.40));

    // White & pastel-green lightweight environmental suit torso
    rrect(58, 70 - bob, 48, 42, 9, (x, y) => {
      const nx = (x - 82) / 24;
      return dRamp(suit, x, y, 0.86 - nx * 0.20 - (y - (70 - bob)) * 0.005);
    });
    // Pastel green collar yoke & waist sash
    rect(58, 70 - bob, 48, 9, (x, y) => dRamp(suit, x, y, 0.48 - (x - 82) * 0.01));
    rect(58, 98 - bob, 48, 7, green[1]);

    // Round clear astronaut helmet enclosing friendly face!
    ellipse(82, 46 - bob, 28, 26, (x, y, nx, ny, d) => {
      if (d > 0.88) return dRamp(suit, x, y, 0.72 - nx * 0.2 - ny * 0.2);
      if (d > 0.78) return dRamp(glass, x, y, 0.48 - nx * 0.2 - ny * 0.25);
      return ((x + y) & 1) === 0 ? hex("#2b455e") : hex("#1f344a");
    });
    // Head & brown hair inside helmet
    ellipse(82, 49 - bob, 17, 16, (x, y, nx, ny) => dRamp(skin, x, y, 0.74 - nx * 0.16 - ny * 0.12));
    ellipse(82, 40 - bob, 18, 11, (x, y, nx, ny) => {
      if (y > 43 - bob && Math.abs(x - 82) < 12) return 0;
      return dRamp(hair, x, y, 0.68 - nx * 0.2);
    });
    // Gentle eyes & warm smile
    rrect(74, 49 - bob, 4, 5, 1, darkInk); px(75, 50 - bob, hex("#ffffff"));
    rrect(86, 49 - bob, 4, 5, 1, darkInk); px(87, 50 - bob, hex("#ffffff"));
    rect(79, 57 - bob, 6, 1, hex("#9c5848"));
    // Curved helmet glass specular glare streak
    line(62, 36 - bob, 68, 28 - bob, glass[3], 1);
    px(60, 40 - bob, glass[2]);

    // Blinking emerald green side lamp pod mounted on helmet!
    rrect(108, 42 - bob, 8, 12, 2, suit[1]);
    ellipse(112, 46 - bob, 3.2, 3.2, (x, y, nx, ny, d) => dRamp(green, x, y, clamp(lampOn - d * 0.25, 0.15, 1)));
    if (lampOn > 0.6) px(111, 45 - bob, green[4]);

    // Both arms gently cradling round glowing plant dome in front!
    capsule(60, 82 - bob, 68, 96 - bob, 5.2, (x, y, d) => dRamp(suit, x, y, 0.84 - d * 0.28));
    capsule(104, 82 - bob, 96, 96 - bob, 5.2, (x, y, d) => dRamp(suit, x, y, 0.74 - d * 0.28));

    // Terrarium dome base plate
    ellipse(82, 102 - bob, 18, 5, suit[1]);
    // Clear glass dome sphere housing softly swaying glowing twin-leaf sprout!
    ellipse(82, 91 - bob, 16, 14, (x, y, nx, ny, d) => {
      if (d > 0.84) return glass[2];
      return ((x + y) & 1) === 0 ? hex("#244c54") : hex("#18363c");
    });
    // Glowing twin-leaf alien sprout swaying gently inside dome
    line(82, 101 - bob, 82 + sway * 0.6, 87 - bob, green[2], 1);
    ellipse(77 + sway, 86 - bob, 6.5, 4.0, (x, y, nx, ny) => dRamp(green, x, y, 0.82 - ny * 0.2));
    ellipse(87 + sway, 85 - bob, 6.5, 4.0, (x, y, nx, ny) => dRamp(green, x, y, 0.88 - ny * 0.2));
    px(82 + sway, 82 - bob, green[4]);
    // Glass dome specular glint
    line(72, 83 - bob, 76, 80 - bob, glass[3], 0);
    // Gloved hands hugging dome rim
    ellipse(69, 98 - bob, 4.5, 4.2, suit[3]);
    ellipse(95, 98 - bob, 4.5, 4.2, suit[3]);

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return astro_botanist_hi;
},
function(){
const cyborg_scout_hi = (() => {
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

const coat = makeRamp(["#15141f", "#242636", "#3a3e54", "#585e7a", "#8189a8"]);
  const metal = makeRamp(["#1e2230", "#424a64", "#7884a6", "#b8c4de", "#eaf0fc"]);
  const hair = makeRamp(["#14131c", "#262436", "#423e58"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const red = makeRamp(["#4f0d18", "#9e1c28", "#f0323e", "#ff9ea3", "#ffffff"]);
  const darkInk = hex("#13111c");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.5);
    const sway = Math.round(Math.sin(ph * 2) * 3.5);
    const eyeLock = ((t + 14) % 24) >= 12 && ((t + 14) % 24) <= 21;
    const open = 0.5 + 0.5 * Math.sin(ph * 2);
    curKind = 1;

    // Legs & heavy combat boots
    rect(64, 114 - bob, 14, 22, coat[0]);
    rect(86, 114 - bob, 14, 22, coat[0]);
    rrect(60, 128 - bob, 20, 12, 3, (x, y) => dRamp(coat, x, y, y < 133 - bob ? 0.36 : 0.14));
    rrect(84, 128 - bob, 20, 12, 3, (x, y) => dRamp(coat, x, y, y < 133 - bob ? 0.32 : 0.12));

    // Billowing dark-grey high-collar scout trench coat!
    poly([[54,68-bob],[108,68-bob],[114+sway,122-bob],[50+sway,122-bob]], (x, y) => {
      const nx = (x - 82) / 30;
      const fold = Math.sin((x - 82) * 0.24) * 0.14;
      const seam = Math.abs(x - 82) < 2 ? -0.22 : 0;
      return dRamp(coat, x, y, clamp(0.46 - nx * 0.20 + fold + seam, 0.10, 0.90));
    });
    // High dramatic flared collar & lapel accents
    poly([[60,56-bob],[104,56-bob],[108,74-bob],[82,78-bob],[56,74-bob]], (x, y) => dRamp(coat, x, y, 0.52 - (x - 82) * 0.01));
    line(62, 64 - bob, 82, 82 - bob, coat[4], 0);
    line(102, 64 - bob, 82, 82 - bob, coat[4], 0);

    // Calm composed head & messy dark hair
    ellipse(82, 44 - bob, 20, 19, (x, y, nx, ny) => dRamp(skin, x, y, 0.72 - nx * 0.18 - ny * 0.12));
    ellipse(82, 35 - bob, 22, 14, (x, y, nx, ny) => {
      if (y > 39 - bob && Math.abs(x - 82) < 14) return 0;
      return dRamp(hair, x, y, 0.62 - nx * 0.2);
    });
    poly([[60,34-bob],[70,18-bob],[84,26-bob],[96,20-bob],[104,35-bob]], (x, y) => dRamp(hair, x, y, 0.70 - (x - 60) * 0.01));

    // Left eye (viewer's left): calm natural eye
    rrect(71, 44 - bob, 4, 5, 1, darkInk); px(72, 45 - bob, hex("#ffffff"));
    // Right eye (viewer's right): cybernetic metal plate + glowing RED optical bionic eye!
    rrect(86, 40 - bob, 11, 10, 2, metal[1]);
    ellipse(91, 45 - bob, 3.8, 3.8, (x, y, nx, ny, d) => dRamp(red, x, y, clamp((eyeLock ? 1.0 : 0.72) - d * 0.28, 0.3, 1)));
    if (eyeLock) {
      curKind = 2;
      px(91, 45 - bob, red[4]);
      // Crisp targeting reticle cross glint flashing off red bionic eye!
      for (let k = 1; k <= 10; k++) {
        const c = k < 4 ? red[4] : red[2];
        px(91 + k, 45 - bob, c); px(91 - k, 45 - bob, c);
        px(91, 45 - bob + k, c); px(91, 45 - bob - k, c);
      }
      curKind = 1;
    }

    // Gleaming articulated silver cybernetic right arm smoothly opening & closing!
    capsule(104, 74 - bob, 118, 96 - bob, 5.5, (x, y, d) => dRamp(metal, x, y, 0.76 - d * 0.36));
    ellipse(118, 98 - bob, 5.5, 5.5, (x, y, nx, ny) => dRamp(metal, x, y, 0.72 - nx * 0.2 - ny * 0.2));
    // Articulated metallic fingers opening/closing
    for (let f = 0; f < 3; f++) {
      const a = 0.6 + f * 0.45 - open * 0.55;
      const fx = 118 + Math.cos(a) * 9;
      const fy = 98 - bob + Math.sin(a) * 9;
      line(118, 98 - bob, fx, fy, metal[3], 1);
      px(fx, fy, metal[4]);
    }
    // Red bionic accent indicator on wrist
    px(114, 92 - bob, red[2]);

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return cyborg_scout_hi;
},
function(){
const exo_geologist_hi = (() => {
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

const yellow = makeRamp(["#59380a", "#a66c14", "#de9e20", "#f7ca3e", "#ffe87a"]);
  const metal = makeRamp(["#151422", "#282e44", "#4a5270", "#7c87a8", "#bac6e0"]);
  const glass = makeRamp(["#1c4870", "#58b8e6", "#ccf5ff", "#ffffff"]);
  const skin = makeRamp(["#8f543e", "#c98562", "#ebb492", "#fad8be"]);
  const cyan = makeRamp(["#0f2d52", "#1a68a6", "#3cc2ff", "#9eeeff", "#e8fcff", "#ffffff"]);
  const darkInk = hex("#181524");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const scanP = ((t + 8) % 24) / 24;
    const scanning = scanP < 0.74;
    const tilt = scanning ? 0.35 : -0.14;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    curKind = 1;

    // Thick yellow hazard env-suit legs & heavy dark boots
    rect(48, 108 - bob, 16, 26, (x, y) => dRamp(yellow, x, y, 0.62 - (x - 48) * 0.02));
    rect(72, 108 - bob, 16, 26, (x, y) => dRamp(yellow, x, y, 0.54 - (x - 72) * 0.02));
    rrect(44, 128 - bob, 22, 12, 3, (x, y) => dRamp(metal, x, y, y < 133 - bob ? 0.36 : 0.14));
    rrect(70, 128 - bob, 22, 12, 3, (x, y) => dRamp(metal, x, y, y < 133 - bob ? 0.32 : 0.12));

    // Chunky bright yellow hazard environmental suit torso
    rrect(44, 68 - bob, 48, 44, 9, (x, y) => {
      const nx = (x - 68) / 24;
      return dRamp(yellow, x, y, 0.68 - nx * 0.22 - (y - (68 - bob)) * 0.005);
    });
    // Dark tactical harness straps & life-support chest unit
    rect(54, 68 - bob, 6, 36, metal[1]);
    rect(76, 68 - bob, 6, 36, metal[1]);
    rect(44, 96 - bob, 48, 7, metal[1]);
    rrect(60, 76 - bob, 16, 14, 2, metal[2]);
    rect(63, 79 - bob, 10, 4, cyan[3]);

    // Round clear glass helmet showing determined face inside!
    rrect(50, 62 - bob, 36, 9, 3, metal[2]);
    ellipse(68, 44 - bob, 26, 25, (x, y, nx, ny, d) => {
      if (d > 0.86) return dRamp(yellow, x, y, 0.68 - nx * 0.2 - ny * 0.2);
      if (d > 0.76) return dRamp(glass, x, y, 0.50 - nx * 0.2 - ny * 0.2);
      return ((x + y) & 1) === 0 ? hex("#2b455e") : hex("#1f344a");
    });
    ellipse(70, 46 - bob, 15, 14, (x, y, nx, ny) => dRamp(skin, x, y, 0.72 - nx * 0.18 - ny * 0.12));
    // Determined eyes looking forward right
    rrect(66, 44 - bob, 4, 5, 1, darkInk); px(68, 45 - bob, hex("#ffffff"));
    rrect(76, 44 - bob, 4, 5, 1, darkInk); px(78, 45 - bob, hex("#ffffff"));
    rect(70, 53 - bob, 6, 2, hex("#8f4438"));
    // Helmet curved specular glass glint
    line(48, 34 - bob, 54, 26 - bob, glass[3], 1);

    // Left resting arm
    capsule(44, 78 - bob, 36, 98 - bob, 5.5, (x, y, d) => dRamp(yellow, x, y, 0.66 - d * 0.26));
    ellipse(36, 100 - bob, 4.8, 4.8, metal[2]);

    // Right arm holding blue sci-fi geological scanner rod tilted forward!
    const ax = 88, ay = 78 - bob;
    const rx = ax + 14, ry = ay + Math.round(tilt * 14);
    capsule(ax, ay, rx, ry, 5.5, (x, y, d) => dRamp(yellow, x, y, 0.60 - d * 0.26));
    ellipse(rx, ry, 4.8, 4.8, metal[2]);

    const tx = rx + Math.round(Math.cos(tilt) * 20);
    const ty = ry + Math.round(Math.sin(tilt) * 20);
    capsule(rx, ry, tx, ty, 3.6, (x, y, d) => dRamp(metal, x, y, 0.68 - d * 0.34));
    ellipse(tx, ty, 4.5, 4.5, cyan[3]);

    // Sweeping fan-shaped translucent cyan geological scanner beam!
    if (scanning) {
      curKind = 2;
      const beamLen = 36;
      const fade = 1 - Math.abs(scanP / 0.74 - 0.5) * 1.4;
      for (let d = 5; d <= beamLen; d++) {
        const u = d / beamLen;
        const spread = u * 22;
        const bx = tx + Math.cos(tilt) * d;
        const by = ty + Math.sin(tilt) * d;
        const nx = -Math.sin(tilt), ny = Math.cos(tilt);
        const steps = Math.ceil(spread * 2);
        for (let s = -steps; s <= steps; s++) {
          const w = s * 0.5;
          const ad = Math.abs(w) / Math.max(1, spread);
          if (ad > 1) continue;
          const px0 = Math.round(bx + nx * w);
          const py0 = Math.round(by + ny * w);
          if (px0 > MAX - 1 || py0 > MAX - 1) continue;
          const isPulseArc = Math.abs(u - (scanP / 0.74)) < 0.08;
          if (isPulseArc || (bayer(px0, py0) < fade * (1 - ad * 0.6) * (1 - u * 0.45))) {
            px(px0, py0, isPulseArc ? cyan[5] : dRamp(cyan, px0, py0, clamp(0.82 - u * 0.4 - ad * 0.25, 0.22, 1)));
          }
        }
      }
      px(tx, ty, hex("#ffffff"));
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return exo_geologist_hi;
}
]);
