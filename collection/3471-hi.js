window.pixelBatch("3471-hi",[
function(){
const mag_grapple_gauntlet_hi = (() => {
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

const metal = makeRamp(["#151422", "#282e44", "#464f6e", "#6e799c", "#9aa6c7", "#c6d2e8", "#eef3fc"]);
  const orange = makeRamp(["#59220a", "#a64012", "#e86e20", "#ffac4a", "#ffe09e"]);
  const cyan = makeRamp(["#0f2d52", "#1864a3", "#2cb4f2", "#88ecff", "#e0fcff", "#ffffff"]);
  const darkInk = hex("#141222");

  curKind = 1;
  // Wrist collar & forearm vambrace (right-facing heavy gauntlet)
  rrect(16, 68, 16, 40, 4, (x, y) => dRamp(metal, x, y, 0.48 - (y - 68) * 0.01));
  poly([[28,62],[84,64],[86,110],[28,112]], (x, y) => {
    const ny = (y - 62) / 50;
    const bevel = (y < 67 || x < 31) ? 0.20 : (y > 106 ? -0.18 : 0);
    return dRamp(metal, x, y, 0.56 - ny * 0.30 + bevel + (snoise(x*0.25,y*0.25)-0.5)*0.07);
  });
  // Vivid orange tactical armor side guard plate & stripes
  poly([[36,68],[74,68],[76,92],[34,92]], (x, y) => {
    const ny = (y - 68) / 24;
    return dRamp(orange, x, y, 0.68 - ny * 0.32 + (y === 68 ? 0.16 : 0));
  });
  rect(22, 74, 6, 28, orange[2]);
  // Heavy armored clenched fist / knuckles
  poly([[82,66],[106,68],[110,88],[102,108],[82,108]], (x, y) => {
    const ny = (y - 66) / 42;
    const groove = (y === 77 || y === 87 || y === 97) ? -0.18 : 0;
    return dRamp(metal, x, y, 0.60 - ny * 0.30 + groove);
  });
  // Clenched knuckle ridge highlight
  rect(104, 71, 4, 30, metal[5]);
  // Armored thumb tuck
  rrect(82, 92, 18, 12, 3, (x, y) => dRamp(orange, x, y, 0.60 - (y - 92) * 0.03));
  // Back-mounted magnetic winch spool / reel housing
  rrect(38, 42, 32, 22, 4, (x, y) => dRamp(metal, x, y, 0.44 - (x - 54) * 0.015));
  rect(44, 45, 20, 14, (x, y) => (x % 3 === 0) ? cyan[3] : metal[1]);
  // Launcher barrel lip facing right
  rrect(68, 47, 14, 12, 2, (x, y) => dRamp(metal, x, y, 0.62 - (y - 47) * 0.03));
  // Rivets
  [[38,98],[72,98],[40,62],[76,62]].forEach(([rx, ry]) => px(rx, ry, metal[6]));
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    // Shoot forward, hold, reel back (shifted so frame 0 shows bold launched hook!)
    const gt = (t + 10) % N;
    let ext = 0;
    if (gt < 14) ext = smooth(gt / 14);
    else if (gt < 26) ext = 1;
    else if (gt < 42) ext = 1 - smooth((gt - 26) / 16);
    else ext = 0;
    const hookX = Math.round(86 + ext * 44);
    const hy = 53;

    // Crackling glowing cyan magnetic tether cable when launched
    curKind = 2;
    if (ext > 0.08) {
      for (let x = 82; x <= hookX - 4; x++) {
        const w = Math.round(Math.sin(x * 0.35 + t * 0.9) * 1.2 * ext);
        px(x, hy + w, cyan[4]);
        px(x, hy + w + 1, cyan[2]);
        if ((x + t) % 5 === 0) px(x, hy + w - 1, cyan[5]);
      }
    }

    // Blue magnetic grapple claw hook at tip
    curKind = 1;
    rrect(hookX - 6, hy - 5, 10, 10, 2, (x, y) => dRamp(metal, x, y, 0.56 - (y - hy) * 0.04));
    // Twin curved magnetic claw prongs
    capsule(hookX + 2, hy - 3, hookX + 16, hy - 12, 2.5, (x, y, d) => dRamp(cyan, x, y, 0.85 - d * 0.35));
    capsule(hookX + 16, hy - 12, hookX + 12, hy - 18, 2.0, cyan[4]);
    capsule(hookX + 2, hy + 3, hookX + 16, hy + 12, 2.5, (x, y, d) => dRamp(cyan, x, y, 0.72 - d * 0.35));
    capsule(hookX + 16, hy + 12, hookX + 12, hy + 18, 2.0, cyan[3]);
    // Center magnetic tip emitter dot
    ellipse(hookX + 6, hy, 3.2, 3.2, cyan[5]);
    if (ext > 0.4) {
      curKind = 2;
      for (let r = 1; r <= 4; r++) {
        px(hookX + 9 + r * 2, hy, r < 3 ? cyan[4] : cyan[2]);
      }
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return mag_grapple_gauntlet_hi;
},
function(){
const stealth_optic_cloak_hi = (() => {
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

const cloth = makeRamp(["#131422", "#222638", "#373e56", "#535b78", "#747e9e", "#9ca7c4", "#cbd4e8"]);
  const cyan = makeRamp(["#0f2d52", "#17629e", "#2bb0f0", "#86e8ff", "#d8faff", "#ffffff"]);
  const darkInk = hex("#131222");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const scanY = 144 - ((t / N) * 100); // sweeps bottom -> top smoothly

    curKind = 1;
    // Sweeping dark silver-grey hooded sci-fi cloak (no person inside!)
    for (let y = 20; y <= 146; y++) {
      const u = (y - 20) / 126;
      // Hood contour narrowing at neck, flaring gracefully to scalloped hem
      let half;
      if (y < 48) {
        const hu = (y - 20) / 28;
        half = Math.round(14 + Math.sin(hu * Math.PI * 0.65) * 14);
      } else {
        const cu = (y - 48) / 98;
        half = Math.round(28 + Math.pow(cu, 0.85) * 34);
      }
      const sway = y > 52 ? Math.round(Math.sin(ang + y * 0.08) * ((y - 52) * 0.085)) : 0;
      const xL = 82 - half + sway;
      const xR = 82 + half + sway;
      for (let x = xL; x <= xR; x++) {
        // Scalloped waving bottom hem edge
        const hemWave = Math.sin((x - 82 - sway) * 0.14 + ang) * 5;
        if (y > 138 + hemWave) continue;
        // Hollow dark hood opening at top (empty cloak!)
        const inHood = y > 26 && y < 52 && Math.hypot((x - 82) / 14, (y - 40) / 13) < 1;
        if (inHood) {
          const hd = Math.hypot((x - 82) / 14, (y - 40) / 13);
          px(x, y, hd < 0.72 ? cloth[0] : cloth[1]);
          continue;
        }
        // Subtle billowing vertical cloth folds
        const fold = Math.sin((x - 82 - sway) * 0.19 + (y > 60 ? Math.sin(ang) * 0.3 : 0));
        const edgeSh = Math.abs(x - (82 + sway)) / Math.max(1, half);
        const shade = clamp(0.46 + fold * 0.20 - edgeSh * 0.24 - u * 0.12 + (x < 82 ? 0.10 : -0.06), 0.10, 0.92);
        // Hexagonal optical camo grid emerging on lower cloak!
        const hxRaw = (x - sway) / 10;
        const hxCol = Math.floor(hxRaw);
        const hyRaw = (y + ((hxCol & 1) ? 5 : 0)) / 10;
        const fx = hxRaw - hxCol, fy = hyRaw - Math.floor(hyRaw);
        const hexEdge = (fx < 0.12 || fy < 0.12 || (Math.abs(fx - fy) < 0.12 && fx < 0.28) || (Math.abs(fx + fy - 1) < 0.12 && fx > 0.72));
        const camoZone = y > 82;
        const dScan = Math.abs(y - scanY);
        // Alpha-0 flickering stealth transparency near lower hem!
        if (y > 122 && (((x + y * 2 + Math.floor(t / 2)) % 3) === 0) && hexEdge === false) continue;
        if (y > 130 && ((x + y) & 1) === 0 && !hexEdge) continue;

        if (camoZone && hexEdge) {
          const b = dScan < 8 ? 0.98 : (dScan < 18 ? 0.76 : clamp(0.35 + (y - 82) * 0.008, 0.28, 0.85));
          px(x, y, dRamp(cyan, x, y, b));
        } else if (camoZone && dScan < 6) {
          px(x, y, dRamp(cyan, x, y, 0.45 + (1 - dScan / 6) * 0.4));
        } else {
          px(x, y, dRamp(cloth, x, y, shade));
        }
      }
    }
    // Crisp brushed-silver shoulder clasp bar across collar
    rrect(64, 52, 36, 6, 2, (x, y) => dRamp(cloth, x, y, y === 52 ? 0.95 : (y > 56 ? 0.35 : 0.68)));
    ellipse(82, 55, 4, 4, cyan[4]);
    px(81, 54, hex("#ffffff"));

    // Drifting optic sparkle dots rising off shimmering hem
    curKind = 2;
    for (let k = 0; k < 8; k++) {
      const u = ((t / N) * 2 + k / 8) % 1;
      const sx = Math.round(38 + k * 12 + Math.sin(u * 5 + k) * 3);
      const sy = Math.round(142 - u * 42);
      px(sx, sy, u < 0.4 ? cyan[5] : cyan[3]);
    }

    selOutAuto(2, 0.70, 0.40, darkInk);
    return canvas;
  };
})();
return stealth_optic_cloak_hi;
},
function(){
const glowing_nebula_hi = (() => {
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

const purple = makeRamp(["#1a0f33", "#2f185e", "#562394", "#8634c4", "#b85ee6"]);
  const pink = makeRamp(["#421240", "#821f6e", "#cf3c9e", "#ff72c8", "#ffc2eb", "#fff0fa"]);
  const cyan = makeRamp(["#0f2d52", "#175e96", "#2eaee8", "#88e6ff", "#dcffff"]);
  const white = hex("#ffffff");

  const lobes = [
    [82, 82, 46, 36, 0.0],
    [54, 68, 34, 28, 0.7],
    [110, 94, 34, 28, 1.5],
    [66, 108, 32, 26, 2.3],
    [108, 58, 28, 24, 3.1],
    [48, 92, 22, 20, 4.0]
  ];
  const stars = [
    [62, 62, 5, 0], [98, 72, 6, 8], [76, 98, 5, 16],
    [116, 100, 4, 24], [52, 86, 3, 32], [90, 52, 4, 40],
    [82, 80, 7, 4], [108, 60, 3, 12], [68, 114, 3, 28]
  ];

  // Precompute static base fbm texture grid for ultra-fast frames!
  const n1Grid = new Float32Array(S * S);
  const n2Grid = new Float32Array(S * S);
  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      n1Grid[y * S + x] = fbm(x * 0.045, y * 0.045, 3);
      n2Grid[y * S + x] = snoise(x * 0.08 + 7.2, y * 0.08 - 3.1);
    }
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const lox = lobes.map(l => l[0] + Math.sin(ph + l[4]) * 3.5);
    const loy = lobes.map(l => l[1] + Math.cos(ph * 2 + l[4]) * 2.5);
    const irx = lobes.map(l => 1 / (l[2] * l[2]));
    const iry = lobes.map(l => 1 / (l[3] * l[3]));

    curKind = 2; // No dark outline on cosmic nebula!
    for (let y = 16; y <= 148; y += 1) {
      const row = y * S;
      const sway = Math.sin(ph + y * 0.05) * 0.08;
      for (let x = 16; x <= 148; x++) {
        let dens = 0;
        for (let i = 0; i < 6; i++) {
          const dx = x - lox[i], dy = y - loy[i];
          const d2 = dx * dx * irx[i] + dy * dy * iry[i];
          if (d2 < 1.35) dens += Math.max(0, 1.15 - d2 * 0.85);
        }
        if (dens < 0.14) continue;
        const n1 = n1Grid[row + x];
        const n2 = n2Grid[row + x];
        const v = dens * 0.62 + n1 * 0.68 - 0.28 + sway;
        if (v < 0.18) continue;
        // Feathered Bayer-dithered nebula edges (strictly alpha 0 or 255)
        if (v < 0.44 && bayer(x, y) > (v - 0.16) / 0.28) continue;
        // Layered purple -> magenta-pink -> luminous cyan filaments
        const swirl = Math.sin((x - 82) * 0.065 + (y - 82) * 0.055 + Math.sin(ph) * 0.6 + n2 * 2.6);
        let col;
        if (v > 0.96 && swirl > 0.2) col = cyan[4];
        else if (v > 0.80 && swirl > 0.05) col = dRamp(cyan, x, y, clamp((v - 0.62) * 1.4, 0.2, 0.96));
        else if (swirl < -0.15 && v > 0.45) col = dRamp(pink, x, y, clamp((v - 0.32) * 1.15, 0.15, 0.95));
        else if (v > 0.65 && n2 > 0.48) col = dRamp(pink, x, y, clamp(v * 0.72, 0.2, 0.9));
        else col = dRamp(purple, x, y, clamp((v - 0.18) * 1.1, 0.05, 0.95));
        px(x, y, col);
      }
    }

    // Sparkling young white stars with crisp cross diffraction flares
    for (const [sx, sy, baseR, off] of stars) {
      const tw = (t + off) % 24;
      const pulse = tw < 5 ? 1.0 : (tw < 10 ? 0.65 : 0.32);
      const r = Math.round(baseR + (tw < 4 ? 4 : tw < 8 ? 2 : 0));
      ellipse(sx, sy, 2.2 + (tw < 4 ? 1.0 : 0), 2.2 + (tw < 4 ? 1.0 : 0), (x, y, nx, ny, d) => d < 0.55 ? white : cyan[3]);
      for (let k = 1; k <= r; k++) {
        const c = k < r * 0.45 ? white : (k < r * 0.75 ? cyan[3] : pink[4]);
        px(sx + k, sy, c); px(sx - k, sy, c);
        px(sx, sy + k, c); px(sx, sy - k, c);
      }
      if (pulse > 0.8 && r >= 7) {
        for (let k = 1; k <= 4; k++) {
          px(sx + k, sy + k, pink[4]); px(sx - k, sy - k, pink[4]);
          px(sx + k, sy - k, cyan[3]); px(sx - k, sy + k, cyan[3]);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return glowing_nebula_hi;
},
function(){
const pulsar_neutron_star_hi = (() => {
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

const blue = makeRamp(["#111c47", "#1e3a85", "#2d68cc", "#4ba8f5", "#9ce0ff", "#e0f7ff", "#ffffff"]);
  const violet = makeRamp(["#28185c", "#5a32ad", "#9868eb", "#d8beff"]);
  const white = hex("#ffffff");
  const cx = 82, cy = 82;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    // Fast-spinning diagonal lighthouse beam wobble
    const ang = -0.62 + Math.sin(ph * 2) * 0.34;
    const bright = 0.5 + 0.5 * Math.cos(ph * 4);
    const cosE = Math.cos(ang), sinE = Math.sin(ang);

    curKind = 2; // Luminous space object, no dark border!
    // Outer soft magnetic field dipole loops
    [-1, 1].forEach((side) => {
      for (let i = 0; i <= 50; i++) {
        const a = (i / 50 - 0.5) * Math.PI * 1.1;
        const r = 34 * Math.cos(a) * Math.cos(a) + 8;
        const lx = Math.cos(a) * r * side;
        const ly = Math.sin(a) * r * 1.05;
        const wx = cx + lx * cosE - ly * sinE;
        const wy = cy + lx * sinE + ly * cosE;
        if (((i + t) & 1) === 0) px(wx, wy, violet[2]);
      }
    });

    // Rear tilted accretion ring arc
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * Math.PI * 2;
      if (Math.sin(a) >= 0) continue;
      const rx = Math.cos(a) * 44, ry = Math.sin(a) * 13;
      const wx = cx + rx * cosE - ry * sinE;
      const wy = cy + rx * sinE + ry * cosE;
      ellipse(wx, wy, 2.0, 2.0, (x, y) => ((x + y) & 1) ? violet[2] : blue[3]);
    }

    // Twin razor-sharp diagonal relativistic polar light beams
    const bx = Math.cos(ang + Math.PI * 0.5);
    const by = Math.sin(ang + Math.PI * 0.5);
    const nx = -by, ny = bx;
    [-1, 1].forEach((dir) => {
      const maxLen = 68;
      for (let d = 4; d <= maxLen; d++) {
        const u = d / maxLen;
        const halfW = 3.0 + u * (bright > 0.45 ? 11.5 : 8.5);
        const fade = 1 - u * u * 0.72;
        const sx = cx + bx * dir * d;
        const sy = cy + by * dir * d;
        const steps = Math.ceil(halfW * 2 + 2);
        for (let k = -steps; k <= steps; k++) {
          const w = k * 0.5;
          const ad = Math.abs(w) / halfW;
          if (ad > 1) continue;
          const px0 = Math.round(sx + nx * w);
          const py0 = Math.round(sy + ny * w);
          if (ad < 0.24 && u < 0.85) px(px0, py0, u < 0.48 ? white : blue[5]);
          else if (ad < 0.55) {
            if (bayer(px0, py0) < fade * 0.95) px(px0, py0, dRamp(blue, px0, py0, clamp(0.85 - ad * 0.55 - u * 0.25, 0.25, 1)));
          } else if (bayer(px0, py0) < fade * (1 - ad) * 1.1) {
            px(px0, py0, ((px0 + py0 + t) & 1) ? blue[2] : violet[1]);
          }
        }
      }
    });

    // Front tilted accretion ring arc
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * Math.PI * 2;
      if (Math.sin(a) < 0) continue;
      const rx = Math.cos(a) * 44, ry = Math.sin(a) * 13;
      const wx = cx + rx * cosE - ry * sinE;
      const wy = cy + rx * sinE + ry * cosE;
      ellipse(wx, wy, 2.2, 2.2, (x, y) => Math.abs(Math.cos(a)) < 0.4 ? blue[5] : blue[4]);
    }

    // Dazzling compact neutron star core halo & sphere
    ellipse(cx, cy, 18 + bright * 4, 18 + bright * 4, (x, y, nx0, ny0, d) => {
      if (d > 0.72 && bayer(x, y) > (1 - d) * 3.0) return 0;
      return dRamp(blue, x, y, clamp(1.0 - d * 0.75, 0.15, 1));
    });
    ellipse(cx, cy, 10, 10, (x, y, nx0, ny0, d) => d < 0.62 ? white : blue[5]);
    // Star cross flare spikes
    const fl = 20 + Math.round(bright * 6);
    for (let k = 1; k <= fl; k++) {
      const c = k < 9 ? white : blue[4];
      px(cx + k, cy, c); px(cx - k, cy, c);
      px(cx, cy + k, c); px(cx, cy - k, c);
    }

    // Glittering cosmic dust motes orbiting star
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + ph * (i % 2 ? 1 : -1);
      const rad = 28 + (i % 4) * 11;
      const dx = Math.round(cx + Math.cos(a) * rad);
      const dy = Math.round(cy + Math.sin(a) * rad * 0.85);
      if ((t + i * 3) % 12 < 8) px(dx, dy, i % 3 === 0 ? white : (i % 2 ? blue[4] : violet[3]));
    }

    flush();
    return canvas;
  };
})();
return pulsar_neutron_star_hi;
},
function(){
const binary_star_pair_hi = (() => {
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

const blue = makeRamp(["#11214c", "#1d4ea6", "#3596ee", "#84d8ff", "#d4f6ff", "#ffffff"]);
  const orange = makeRamp(["#4f140e", "#a82d14", "#ed6c1c", "#ffb63b", "#fff09e", "#ffffff"]);
  const bridge = makeRamp(["#2f88f5", "#9d68f7", "#e870e8", "#ff9c42"]);

  const cx = 82, cy = 82;

  function drawStar(sx, sy, r, ramp, seed) {
    // Dithered luminous outer corona glow
    const halo = r + 10;
    ellipse(sx, sy, halo, halo, (x, y, nx, ny, d) => {
      if (d < r / halo) return 0;
      const fade = (1 - (d - r / halo) / (1 - r / halo));
      const flare = 0.85 + 0.15 * Math.sin(Math.atan2(ny, nx) * 8 + seed);
      if (bayer(x, y) > fade * fade * flare * 0.9) return 0;
      return dRamp(ramp, x, y, clamp(fade * 0.85, 0.05, 0.72));
    });
    // Detailed 3D turbulent solar surface sphere
    drawDisc3D(sx, sy, r, (x, y, nx, ny, nz, d) => {
      const turb = fbm((x - sx) * 0.12 + seed, (y - sy) * 0.12 - seed * 0.6, 3);
      const limb = Math.pow(nz, 0.65);
      const hot = clamp(limb * 0.78 + turb * 0.42 - 0.10, 0.15, 1.0);
      return dRamp(ramp, x, y, hot);
    });
    // Subtle specular star core highlight
    ellipse(sx - r * 0.25, sy - r * 0.25, r * 0.25, r * 0.22, ramp[ramp.length - 1]);
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const orbX = Math.cos(ph) * 33;
    const orbY = Math.sin(ph) * 18;
    const bx = cx - orbX, by = cy - orbY;
    const ox = cx + orbX, oy = cy + orbY;
    const bFront = Math.sin(ph) <= 0;
    const br = bFront ? 25 : 20;
    const or = bFront ? 20 : 25;

    curKind = 2; // Luminous stars, no dark border!
    // Faint dotted orbital path ellipse
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2;
      const ex = cx + Math.cos(a) * 35;
      const ey = cy + Math.sin(a) * 19;
      if (i % 2 === 0) px(ex, ey, i % 4 === 0 ? blue[2] : orange[2]);
    }

    // Back star drawn first
    if (bFront) drawStar(ox, oy, or, orange, ph * 0.8 + 2);
    else drawStar(bx, by, br, blue, -ph * 0.8);

    // Swaying glowing plasma stream bridge linking blue <-> orange stars
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const px0 = lerp(bx, ox, u);
      const py0 = lerp(by, oy, u) + Math.sin(u * Math.PI * 2 - ph * 3) * 7.5;
      const half = 2.0 + Math.sin(u * Math.PI) * 3.8;
      const col = dRamp(bridge, Math.round(px0), Math.round(py0), u, 0.35);
      ellipse(px0, py0, half, half, (x, y, nx, ny, d) => {
        if (d < 0.42) return mixC(col, hex("#ffffff"), 0.6);
        return bayer(x, y) < 1 - d * 0.3 ? col : 0;
      });
      // Spark droplets drifting along plasma stream
      if ((s + t * 2) % 10 === 0) {
        px(px0, py0 + Math.sin(s + t) * 5, u < 0.5 ? blue[4] : orange[4]);
      }
    }

    // Front star drawn on top
    if (bFront) drawStar(bx, by, br, blue, -ph * 0.8);
    else drawStar(ox, oy, or, orange, ph * 0.8 + 2);

    flush();
    return canvas;
  };
})();
return binary_star_pair_hi;
},
function(){
const supernova_shell_hi = (() => {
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

const cyan = makeRamp(["#0f2d52", "#16629c", "#2cb4f2", "#88ebff", "#dcffff"]);
  const orange = makeRamp(["#4f1a0a", "#a64014", "#ed8224", "#ffd048", "#fff5c4"]);
  const violet = makeRamp(["#2f145c", "#7034bd", "#ba7cff"]);
  const white = hex("#ffffff");
  const cx = 82, cy = 82;

  const dust = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + hash2(i, 7) * 0.3;
    const r = 18 + hash2(i, 13) * 46;
    dust.push([a, r, i % 3, i * 2]);
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 4.5;

    curKind = 2; // Luminous nebula shell, no dark border
    for (let y = 12; y <= 152; y++) {
      const dy = y - cy;
      for (let x = 12; x <= 152; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > 71 || r < 14) continue;
        const a = Math.atan2(dy, dx);
        const baseR = 52 + pulse + Math.sin(a * 7 + ph * 0.5) * 5.2 + Math.cos(a * 4 - ph) * 3.8;
        const dist = Math.abs(r - baseR);
        // Outer lacy multi-filament gas shockwave ring
        if (dist < 13) {
          const lace = Math.sin(a * 11 + r * 0.25) * Math.cos(a * 6 - r * 0.18 + ph);
          const f = (1 - dist / 13) * (0.68 + 0.52 * lace);
          if (f > 0.22 && (f > 0.55 || bayer(x, y) < f * 1.3)) {
            const warm = Math.sin(a * 3 + 0.6) > 0;
            const purp = Math.abs(Math.sin(a * 3 + 0.6)) < 0.22;
            const v = clamp(f, 0.12, 1.0);
            px(x, y, purp ? dRamp(violet, x, y, v) : dRamp(warm ? orange : cyan, x, y, v));
          }
        }
        // Inner wispy echo filaments
        const inR = 32 + pulse * 0.6 + Math.sin(a * 5 - ph) * 2.5;
        const inD = Math.abs(r - inR);
        if (inD < 7 && ((x + y) & 1) === 0) {
          const lace2 = Math.sin(a * 9 - r * 0.3 + ph);
          if (lace2 > 0.15) {
            const warm = Math.sin(a * 3 + 0.6) <= 0;
            px(x, y, warm ? orange[2] : cyan[2]);
          }
        }
      }
    }

    // Central dazzling white remnant neutron star
    ellipse(cx, cy, 10, 10, (x, y, nx, ny, d) => {
      if (d > 0.7 && bayer(x, y) > (1 - d) * 3) return 0;
      return d < 0.45 ? white : cyan[3];
    });
    for (let k = 1; k <= 12; k++) {
      const c = k < 5 ? white : cyan[3];
      px(cx + k, cy, c); px(cx - k, cy, c);
      px(cx, cy + k, c); px(cx, cy - k, c);
    }

    // Twinkling stardust motes floating inside & around shell
    for (const [a, r0, colT, off] of dust) {
      const tw = (t + off) % 16;
      if (tw > 12) continue;
      const rr = r0 + pulse * 0.4;
      const sx = Math.round(cx + Math.cos(a) * rr);
      const sy = Math.round(cy + Math.sin(a) * rr);
      const c = tw < 3 ? white : (colT === 0 ? cyan[3] : (colT === 1 ? orange[3] : violet[2]));
      px(sx, sy, c);
      if (tw < 2) { px(sx + 1, sy, c); px(sx - 1, sy, c); px(sx, sy + 1, c); px(sx, sy - 1, c); }
    }

    flush();
    return canvas;
  };
})();
return supernova_shell_hi;
},
function(){
const asteroid_cluster_hi = (() => {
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

const rock = makeRamp(["#1a1418", "#302322", "#4c3832", "#6b5145", "#8f6e5c", "#b5917a", "#d9baa2"]);
  const cyan = makeRamp(["#1a7ab8", "#48d2ff", "#d4fbff"]);
  const gold = makeRamp(["#9e6e18", "#f7c43e", "#fff2a6"]);
  const darkInk = hex("#181216");

  // 5 varied cratered asteroids drifting & spinning at distinct speeds
  const rocks = [
    { cx: 56, cy: 52, r: 28, spd: 1, ph: 0.2, ore: cyan },
    { cx: 112, cy: 62, r: 21, spd: -1, ph: 1.5, ore: gold },
    { cx: 90, cy: 114, r: 24, spd: 1, ph: 2.8, ore: cyan },
    { cx: 46, cy: 108, r: 14, spd: -2, ph: 0.9, ore: gold },
    { cx: 128, cy: 104, r: 12, spd: 2, ph: 3.8, ore: cyan }
  ];

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    curKind = 1;

    for (let ri = 0; ri < rocks.length; ri++) {
      const rk = rocks[ri];
      const bob = Math.round(Math.sin(ph + rk.ph) * 2.5);
      const rcx = rk.cx, rcy = rk.cy + bob;
      const rot = ph * rk.spd + rk.ph;
      const radMax = Math.ceil(rk.r * 1.15);

      for (let dy = -radMax; dy <= radMax; dy++) {
        for (let dx = -radMax; dx <= radMax; dx++) {
          const a = Math.atan2(dy, dx);
          // Irregular craggy asteroid contour rotating smoothly
          const rr = rk.r * (0.86 + 0.12 * Math.sin(a * 3 + rot) + 0.08 * Math.cos(a * 5 - rot * 0.7) + 0.04 * Math.sin(a * 7 + rot * 1.3));
          const d = Math.hypot(dx, dy);
          if (d > rr) continue;
          const x = rcx + dx, y = rcy + dy;
          const lx = dx / rr, ly = dy / rr;
          const lz = Math.sqrt(Math.max(0, 1 - lx * lx - ly * ly));
          let light = 0.42 - lx * 0.36 - ly * 0.40 + lz * 0.24;
          // Faceted rock noise
          const facet = snoise(lx * 3.5 + Math.cos(rot) * 1.5, ly * 3.5 + Math.sin(rot) * 1.5);
          light += (facet - 0.5) * 0.28;
          // Two rotating crater depressions with shadowed rim & sunlit opposite wall
          for (let ci = 0; ci < 2; ci++) {
            const cLon = rot + ci * 2.3 + rk.ph;
            const cX = Math.sin(cLon) * 0.52;
            const cY = (ci === 0 ? -0.18 : 0.28);
            if (Math.cos(cLon) > -0.2) {
              const cRad = ci === 0 ? 0.30 : 0.22;
              const cd = Math.hypot(lx - cX, ly - cY) / cRad;
              if (cd < 1.0) {
                const inside = (lx - cX) * 0.6 + (ly - cY) * 0.6;
                light += inside > 0 ? 0.18 : -0.32;
              } else if (cd < 1.18) {
                light += 0.10;
              }
            }
          }
          // Metallic glittering ore veins along rotating latitude
          const veinX = Math.sin(rot + 1.1) * 0.42;
          const veinD = Math.hypot(lx - veinX, ly - 0.08);
          if (veinD < 0.16 && facet > 0.45 && Math.cos(rot + 1.1) > 0) {
            const glit = ((t + ri * 7) % 16) < 6 ? 2 : 1;
            px(x, y, rk.ore[glit]);
          } else {
            px(x, y, dRamp(rock, x, y, clamp(light, 0.06, 0.96)));
          }
        }
      }
      // Subtle specular twinkle on metallic vein
      const glX = Math.round(rcx + Math.sin(rot + 1.1) * rk.r * 0.42);
      const glY = Math.round(rcy + rk.r * 0.08);
      if (Math.cos(rot + 1.1) > 0.2 && ((t + ri * 9) % 18) < 4) {
        px(glX, glY, hex("#ffffff"));
      }
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return asteroid_cluster_hi;
},
function(){
const volcanic_exoplanet_hi = (() => {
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

const rock = makeRamp(["#1a141e", "#282230", "#3a3242", "#524658", "#6e6073", "#918296"]);
  const lava = makeRamp(["#59110c", "#a62210", "#e85418", "#ff9e24", "#ffe866", "#fffbe0"]);
  const darkInk = hex("#1a0e16");
  const cx = 82, cy = 82, R = 60;

  // Precompute seamless equirectangular ridged lava map for blazing fast frames!
  const MAP_W = 192, MAP_H = 96;
  const lavaMap = new Float32Array(MAP_W * MAP_H);
  const rockMap = new Float32Array(MAP_W * MAP_H);
  for (let j = 0; j < MAP_H; j++) {
    const lat = (j / (MAP_H - 1) - 0.5) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < MAP_W; i++) {
      const lon = (i / MAP_W) * Math.PI * 2;
      const px3 = Math.cos(lon) * cl, py3 = sl, pz3 = Math.sin(lon) * cl;
      const w1 = fbm(px3 * 2.8 + 4.1, py3 * 2.8 + pz3 * 2.1 - 1.7, 3);
      const w2 = fbm(pz3 * 3.6 - 2.3, px3 * 3.6 - py3 * 2.5 + 3.2, 2);
      const n1 = Math.sin(lon * 3.0 + Math.sin(lat * 4.0) * 1.15 + w1 * 2.4);
      const n2 = Math.cos(lat * 4.8 - Math.cos(lon * 2.0) * 1.25 + w2 * 2.2);
      const n3 = Math.sin((px3 + pz3) * 5.2 + w1 * 3.0);
      lavaMap[j * MAP_W + i] = Math.min(Math.abs(n1 + n2 * 0.55), Math.abs(n3 * 1.15 + (w2 - 0.5) * 1.2));
      rockMap[j * MAP_W + i] = (w1 - 0.5) * 0.24 + (w2 - 0.5) * 0.14;
    }
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const breathe = 0.5 + 0.5 * Math.sin(ph * 2);
    const thresh = 0.14 + breathe * 0.05;

    // Subtle molten atmospheric heat glow fringe behind dark limb
    curKind = 2;
    ring(cx, cy, R + 3.5, R + 3.5, 3.0, (x, y) => ((x + y) & 1) ? lava[1] : 0);

    curKind = 1;
    drawDisc3D(cx, cy, R, (x, y, nx, ny, nz, d) => {
      const lon = ((Math.atan2(nx, nz) + ph) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const lat = Math.asin(clamp(ny, -1, 1));
      const mi = ((lon / (Math.PI * 2)) * MAP_W) | 0;
      const mj = clamp(((lat / Math.PI + 0.5) * (MAP_H - 1)) | 0, 0, MAP_H - 1);
      const idx = mj * MAP_W + mi;
      const ridge = lavaMap[idx];
      const light = clamp(0.42 - nx * 0.42 - ny * 0.44 + nz * 0.42, 0.02, 1.0);

      if (ridge < thresh) {
        const heat = 1.0 - (ridge / thresh);
        const lv = clamp(heat * 0.82 + breathe * 0.22 + (light > 0.3 ? 0.10 : 0), 0.15, 1.0);
        return dRamp(lava, x, y, lv);
      } else if (ridge < thresh + 0.10) {
        const ember = 1 - (ridge - thresh) / 0.10;
        const baseC = dRamp(rock, x, y, light * 0.72);
        return mixC(baseC, lava[2], ember * (0.55 + breathe * 0.25));
      }
      let col = dRamp(rock, x, y, clamp(light + rockMap[idx], 0.04, 0.96));
      if (d > 0.86) col = mixC(col, lava[1], (d - 0.86) / 0.14 * 0.55);
      return col;
    });

    selOutAuto(2, 0.70, 0.40, darkInk);
    return canvas;
  };
})();
return volcanic_exoplanet_hi;
},
function(){
const ice_exoplanet_hi = (() => {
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

const ice = makeRamp(["#173269", "#2454a3", "#3888d9", "#6ec2f5", "#b4e8ff", "#e0f7ff", "#ffffff"]);
  const atmo = makeRamp(["#1a549c", "#52bfff", "#ccf5ff"]);
  const darkInk = hex("#14224a");
  const cx = 82, cy = 88, R = 54;

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;

    // Pale-blue outer atmospheric halo ring
    curKind = 2;
    ring(cx, cy, R + 6, R + 6, 5.5, (x, y, nx, ny, d) => {
      if (d > 0.96 && bayer(x, y) > 0.45) return 0;
      const lit = clamp(0.65 - nx * 0.35 - ny * 0.35, 0.15, 1);
      return dRamp(atmo, x, y, lit);
    });

    // Main rotating frozen exoplanet sphere
    curKind = 1;
    drawDisc3D(cx, cy, R, (x, y, nx, ny, nz, d) => {
      const lon = Math.atan2(nx, nz) + ph;
      const lat = Math.asin(clamp(ny, -1, 1));
      // Deep sapphire jagged glacial fracture cracks & sweeping frost bands
      const px3 = Math.cos(lon) * Math.cos(lat);
      const py3 = Math.sin(lat);
      const pz3 = Math.sin(lon) * Math.cos(lat);
      const wIce = fbm(px3 * 3.2 + 2.4, py3 * 3.2 + pz3 * 2.6, 2);
      const c1 = Math.abs(Math.sin(lon * 3.0 + Math.cos(lat * 4.2) * 0.95 + wIce * 1.9));
      const c2 = Math.abs(Math.sin(lat * 4.8 - lon * 2.2 + 0.6 + wIce * 1.6));
      const band = Math.sin(lat * 6.0 + lon * 1.2 + wIce * 1.2) > 0.44;
      const iceN = wIce;
      const light = clamp(0.46 - nx * 0.48 - ny * 0.46 + nz * 0.40, 0.08, 1.0);
      if (c1 < 0.08 || c2 < 0.065) {
        return dRamp(ice, x, y, clamp(light * 0.42, 0.02, 0.38));
      }
      if (c1 < 0.14 || c2 < 0.12) {
        return dRamp(ice, x, y, clamp(light * 0.72 + 0.25, 0.35, 1.0));
      }
      const polar = Math.abs(ny) > 0.74 ? 0.22 : 0;
      const val = clamp(light + (band ? 0.12 : 0) + (iceN - 0.5) * 0.16 + polar, 0.14, 1.0);
      let col = dRamp(ice, x, y, val);
      // Crisp bright icy atmosphere Fresnel rim
      if (d > 0.89 && light > 0.3) col = mixC(col, ice[6], (d - 0.89) / 0.11 * 0.7);
      return col;
    });

    // Cryovolcanic white ice-plume erupting from north pole (shifted so clearly visible at frame 0!)
    curKind = 2;
    const pt = (t + 12) % N;
    const gLife = pt / N;
    if (gLife < 0.72) {
      const e = gLife / 0.72;
      const h = lerp(10, 32, Math.sin(e * Math.PI));
      const fade = Math.sin(e * Math.PI);
      for (let k = 0; k < h; k++) {
        const u = k / Math.max(1, h);
        const py = Math.round(cy - R + 2 - k);
        const spread = Math.round(u * u * 11 * fade + 1.5);
        for (let ox = -spread; ox <= spread; ox++) {
          const d = Math.abs(ox) / Math.max(1, spread);
          if (bayer(cx + ox, py) < fade * (1 - d * 0.65) * 1.15) {
            px(cx + ox, py, u < 0.35 || d < 0.35 ? ice[6] : ice[4]);
          }
        }
      }
      // Fine ejected ice crystal flecks
      for (let i = 0; i < 6; i++) {
        const fx = cx + Math.round((i - 2.5) * (3 + e * 6));
        const fy = Math.round(cy - R - 4 - e * (18 + (i % 3) * 6));
        px(fx, fy, i % 2 ? ice[6] : ice[4]);
      }
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return ice_exoplanet_hi;
},
function(){
const crystal_alien_flora_hi = (() => {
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

const stem = makeRamp(["#1a0f2e", "#341e5e", "#583494", "#8454c4", "#b488eb"]);
  const cyan = makeRamp(["#0f2d52", "#1a68a6", "#3ab8f5", "#96eaff", "#e0fcff", "#ffffff"]);
  const pink = makeRamp(["#4a143e", "#8f226c", "#de4ba6", "#ff9cd6", "#ffe8f5", "#ffffff"]);
  const darkInk = hex("#181028");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const open = Math.sin(ph * 2) * 0.08; // gentle breathing open/close

    curKind = 1;
    // Lower rounded alien root bulb node (no soil!)
    ellipse(82, 140, 14, 9, (x, y, nx, ny) => dRamp(stem, x, y, clamp(0.46 - nx * 0.22 - ny * 0.24, 0.08, 0.92)));
    // Curved deep-purple alien plant stem
    for (let y = 78; y <= 140; y++) {
      const u = (y - 78) / 62;
      const sx = 82 + Math.sin(u * Math.PI * 0.92) * 8.5;
      const w = 6.2 - (1 - u) * 1.4;
      for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
        const nx = ox / w;
        const stripe = Math.abs(Math.sin(y * 0.28)) < 0.2 ? -0.10 : 0;
        px(sx + ox, y, dRamp(stem, sx + ox, y, clamp(0.48 - nx * 0.30 + stripe, 0.1, 0.94)));
      }
    }
    // Two curled dark-purple alien leaves flanking stem
    [-1, 1].forEach((s) => {
      const pts = [
        [82 + s * 4, 118],
        [82 + s * 28, 102],
        [82 + s * 44, 108],
        [82 + s * 32, 120],
        [82 + s * 10, 126]
      ];
      poly(pts, (x, y) => {
        const edge = Math.abs(y - 114) / 12;
        const vein = Math.abs(y - (118 - Math.abs(x - 82) * 0.22)) < 1.5;
        return vein ? cyan[2] : dRamp(stem, x, y, clamp(0.56 - edge * 0.28 + (s < 0 ? 0.1 : -0.05), 0.12, 0.92));
      });
    });

    // Faceted translucent cyan & rose-pink crystal petals radiating!
    const drawPetal = (ang, len, wid, isPink) => {
      const ramp = isPink ? pink : cyan;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const cx0 = 82, cy0 = 76;
      const tipX = cx0 + dx * len, tipY = cy0 + dy * len;
      const mX = cx0 + dx * (len * 0.56), mY = cy0 + dy * (len * 0.56);
      const pts = [
        [cx0 + nx * 4, cy0 + ny * 4],
        [mX + nx * wid, mY + ny * wid],
        [tipX, tipY],
        [mX - nx * wid, mY - ny * wid],
        [cx0 - nx * 4, cy0 - ny * 4]
      ];
      poly(pts, (x, y) => {
        const along = ((x - cx0) * dx + (y - cy0) * dy) / len;
        const side = ((x - cx0) * nx + (y - cy0) * ny) / wid;
        // Crisp crystal facet ridge down center!
        const facetVal = side > 0 ? 0.68 : 0.42;
        const tipGlow = along > 0.68 ? 0.22 : 0;
        const scan = ((x + y) & 1) === 0 && along > 0.3 ? 0.08 : 0;
        return dRamp(ramp, x, y, clamp(facetVal + tipGlow + scan - Math.abs(side) * 0.14, 0.22, 0.98));
      });
      // Crisp bright ridge line & edge highlight
      line(cx0, cy0, tipX, tipY, ramp[5], 0);
      line(pts[1][0], pts[1][1], tipX, tipY, ramp[4], 0);
    };

    // Back layer petals
    drawPetal(-Math.PI * 0.80 - open, 50, 12, false);
    drawPetal(-Math.PI * 0.20 + open, 50, 12, false);
    drawPetal(-Math.PI * 0.65 - open * 0.7, 56, 13, true);
    drawPetal(-Math.PI * 0.35 + open * 0.7, 56, 13, true);
    // Tall central crystal spire petal
    drawPetal(-Math.PI * 0.50, 58, 14, false);
    // Side foreground flaring petals
    drawPetal(-Math.PI * 0.92 - open * 1.2, 42, 10, true);
    drawPetal(-Math.PI * 0.08 + open * 1.2, 42, 10, true);

    // Ornate calyx cup cradling glowing pollen core
    poly([[66,76],[98,76],[90,89],[74,89]], (x, y) => dRamp(stem, x, y, 0.46 - (x - 82) * 0.02 + (y === 76 ? 0.2 : 0)));
    ellipse(82, 74, 8, 6, (x, y, nx, ny, d) => dRamp(pink, x, y, clamp(1.0 - d * 0.4, 0.4, 1)));
    px(81, 72, hex("#ffffff"));

    // Softly rising luminous spore specks floating around crystal flower
    curKind = 2;
    for (let i = 0; i < 10; i++) {
      const u = ((t / N) * 1.5 + i * 0.11) % 1;
      const sx = Math.round(82 + Math.sin(i * 2.1 + u * 4) * (20 + i * 3));
      const sy = Math.round(86 - u * 62);
      if (sy >= MIN) px(sx, sy, i % 2 ? cyan[4] : pink[4]);
    }

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return crystal_alien_flora_hi;
}
]);
