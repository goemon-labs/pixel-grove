window.pixelBatch("3461-hi",[
function(){
const neon_rain_canopy_hi = (() => {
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

const metal = makeRamp(["#151424", "#25293e", "#3e4664", "#647094", "#92a0c4", "#c2cee8", "#e8eefb"]);
  const cyan = makeRamp(["#0f2d52", "#175e96", "#2eaee8", "#88e6ff", "#dcffff"]);
  const purple = makeRamp(["#38125c", "#7426b8", "#b45cf7", "#e2adff", "#f8e8ff"]);
  const darkInk = hex("#141224");

  curKind = 1;
  // Support columns & base anchor pads
  rect(32, 58, 9, 76, (x, y) => dRamp(metal, x, y, 0.42 - (x - 36) * 0.05));
  rect(123, 58, 9, 76, (x, y) => dRamp(metal, x, y, 0.36 - (x - 127) * 0.05));
  rect(26, 132, 21, 5, (x, y) => dRamp(metal, x, y, y === 136 ? 0.08 : 0.36));
  rect(117, 132, 21, 5, (x, y) => dRamp(metal, x, y, y === 136 ? 0.08 : 0.32));
  // Diagonal curved cantilever struts bracing roof
  capsule(36, 68, 22, 46, 2.5, (x, y, d) => dRamp(metal, x, y, 0.56 - d * 0.32));
  capsule(128, 68, 142, 46, 2.5, (x, y, d) => dRamp(metal, x, y, 0.48 - d * 0.32));

  // Translucent cyan tinted glass rear windscreen
  for (let y = 60; y <= 108; y++) {
    for (let x = 41; x <= 122; x++) {
      if (x === 81 || x === 82) { px(x, y, metal[3]); continue; }
      const top = y < 74;
      if (((x + y) & 1) === 0) px(x, y, top ? cyan[2] : cyan[1]);
      else if (x % 4 === 0 && y % 3 === 0) px(x, y, cyan[0]);
    }
  }
  // Sleek metallic bench beneath shelter
  rect(44, 102, 76, 5, (x, y) => dRamp(metal, x, y, y === 102 ? 0.72 : (y === 106 ? 0.24 : 0.50)));
  rect(44, 107, 76, 4, (x, y) => dRamp(metal, x, y, 0.22));
  // Bench armrests & supports
  rrect(41, 93, 5, 18, 1, metal[4]);
  rrect(80, 95, 4, 15, 1, metal[3]);
  rrect(118, 93, 5, 18, 1, metal[4]);
  rect(52, 111, 6, 17, metal[2]);
  rect(106, 111, 6, 17, metal[2]);
  // Under-bench subtle violet neon accent strip
  rect(58, 109, 48, 2, purple[2]);

  // Curved translucent glass canopy roof (x=14..150)
  for (let x = 14; x <= 150; x++) {
    const nx = (x - 82) / 68;
    const topY = Math.round(30 + nx * nx * 22);
    const botY = Math.round(48 + nx * nx * 18);
    for (let y = topY + 2; y <= botY - 2; y++) {
      const f = (y - topY) / Math.max(1, botY - topY);
      const isRib = (Math.abs(x - 36) < 2 || Math.abs(x - 82) < 2 || Math.abs(x - 128) < 2);
      if (isRib) px(x, y, dRamp(metal, x, y, 0.62 - f * 0.24));
      else if (((x + y) & 1) === 0) px(x, y, dRamp(cyan, x, y, f < 0.45 ? 0.66 : 0.42));
      else px(x, y, cyan[1]);
    }
  }
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;

    // Traveling left -> right neon wave along twin canopy edge tubes
    const waveX = 14 + ((t / N) * 2 * 136) % 136;
    curKind = 1;
    for (let x = 14; x <= 150; x++) {
      const nx = (x - 82) / 68;
      const topY = Math.round(30 + nx * nx * 22);
      const botY = Math.round(48 + nx * nx * 18);
      const dWave = Math.abs(x - waveX);
      const boost = dWave < 10 ? 1.0 : (dWave < 20 ? 0.68 : 0.36);
      // Top violet neon arch tube
      rect(x, topY - 1, 1, 3, dRamp(purple, x, topY, boost));
      if (dWave < 14) px(x, topY, purple[4]);
      // Bottom cyan neon arch tube
      rect(x, botY - 1, 1, 3, dRamp(cyan, x, botY, boost));
      if (dWave < 14) px(x, botY, cyan[4]);
    }

    // Animated diagonal glistening raindrops sliding down glass windscreen & roof
    curKind = 2;
    for (let i = 0; i < 16; i++) {
      const rx = 18 + ((i * 19 + 7) % 128);
      const speed = 1 + (i % 3) * 0.5;
      const u = ((t / N) * speed * 2 + i * 0.19) % 1;
      const ry = Math.round(36 + u * 86);
      const sx = Math.round(rx - u * 10);
      if (sx > 41 && sx < 122 && ry > 60 && ry < 108) {
        line(sx, ry, sx - 2, ry + 5, cyan[4], 0);
        px(sx - 2, ry + 5, hex("#ffffff"));
      } else if (ry > 30 && ry < 64) {
        const nxx = (rx - 82) / 68;
        const topY = Math.round(30 + nxx * nxx * 22);
        const botY = Math.round(48 + nxx * nxx * 18);
        if (ry >= topY + 2 && ry <= botY - 2) {
          line(rx, ry, rx - 1, ry + 3, cyan[4], 0);
        }
      }
    }

    // Gentle sparkle dots from under-bench violet glow
    const benchP = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2 * 2);
    rect(58, 109, 48, 2, dRamp(purple, 82, 109, 0.35 + benchP * 0.45));

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return neon_rain_canopy_hi;
},
function(){
const maglev_rail_pylon_hi = (() => {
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

const conc = makeRamp(["#1a1a2e", "#343b54", "#58627d", "#8691ad", "#b4bdd4", "#d9dfed", "#eef2fa", "#ffffff"]);
  const cyan = makeRamp(["#0f2e52", "#185e9e", "#2ba8f0", "#7fe0ff", "#d8f8ff", "#ffffff"]);
  const amber = makeRamp(["#5c350a", "#c97d16", "#ffcf48", "#fff3ba"]);
  const darkInk = hex("#161528");

  curKind = 1;
  // Grounded concrete plinth footing
  poly([[50,148],[114,148],[108,133],[56,133]], (x, y) => {
    const nx = (x - 82) / 32;
    return dRamp(conc, x, y, 0.46 - nx * 0.24 + (y === 133 ? 0.26 : (y > 143 ? -0.18 : 0)));
  });
  rect(49, 147, 66, 5, (x, y) => dRamp(conc, x, y, y === 151 ? 0.12 : 0.34));

  // Tall sculptural white Y-shaped concrete pylon shaft
  poly([[62,133],[102,133],[96,86],[68,86]], (x, y) => {
    const nx = (x - 82) / 20;
    const seam = (Math.abs(x - 82) <= 1 && y < 128 && y > 92) ? -0.20 : 0;
    const grain = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.08;
    const band = (y % 18 === 0 && y > 90) ? -0.10 : 0;
    return dRamp(conc, x, y, 0.62 - nx * 0.26 + seam + grain + band);
  });
  // Left angled Y-arm
  poly([[68,92],[82,92],[50,52],[28,52]], (x, y) => {
    const edge = (x < 40 + (y - 52) * 0.65) ? 0.18 : -0.12;
    const grain = (snoise(x * 0.3, y * 0.3) - 0.5) * 0.07;
    return dRamp(conc, x, y, 0.64 + edge + grain);
  });
  // Right angled Y-arm
  poly([[82,92],[96,92],[136,52],[114,52]], (x, y) => {
    const edge = (x > 120 - (y - 52) * 0.65) ? -0.16 : 0.06;
    const grain = (snoise(x * 0.3, y * 0.3) - 0.5) * 0.07;
    return dRamp(conc, x, y, 0.52 + edge + grain);
  });
  // Recessed dark architectural under-arm arch shadow cutout
  poly([[71,86],[93,86],[112,58],[52,58]], (x, y) => {
    const depth = (y - 58) / 28;
    return dRamp(conc, x, y, 0.22 + depth * 0.18);
  });
  // Crisp highlight chamfers on Y-arms
  line(28, 52, 68, 92, conc[7], 0);
  line(82, 92, 114, 52, conc[6], 0);

  // Perspective elevated maglev guideway deck beam
  // Side skirt thickness
  poly([[16,46],[148,46],[148,57],[16,57]], (x, y) => {
    const ny = (y - 46) / 11;
    const rib = ((x - 16) % 18 === 0) ? -0.16 : 0;
    return dRamp(conc, x, y, 0.44 - ny * 0.24 - (x - 82) * 0.001 + rib);
  });
  // Top flat concrete perspective deck surface (wide near front y=46 -> narrow far back y=18)
  poly([[40,18],[124,18],[148,46],[16,46]], (x, y) => {
    const v = (y - 18) / 28;
    const bevel = (y <= 20 || y >= 45) ? 0.20 : 0;
    const tex = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.07;
    return dRamp(conc, x, y, 0.68 - v * 0.10 - (x - 82) * 0.0015 + bevel + tex);
  });
  // Twin recessed coil bed slots
  poly([[32,45],[50,45],[60,21],[49,21]], conc[1]);
  poly([[114,45],[132,45],[115,21],[104,21]], conc[1]);
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * 3;

    // Twin pale-cyan glowing magnetic coil grooves pulsing front -> back
    curKind = 1;
    const segs = 16;
    for (let s = 0; s < segs; s++) {
      const u = s / segs; // 0 = near front (y=44), 1 = far back (y=21)
      const y = Math.round(lerp(44, 21, u));
      const lx1 = Math.round(lerp(33, 50, u));
      const lx2 = Math.round(lerp(49, 59, u));
      const rx1 = Math.round(lerp(115, 105, u));
      const rx2 = Math.round(lerp(131, 114, u));
      const w = (phase - u * 1.0) % 1;
      const dist = Math.min(Math.abs(w), Math.abs(w - 1), Math.abs(w + 1));
      const bright = dist < 0.14 ? 0.96 : (dist < 0.28 ? 0.65 : 0.28);
      const col = dRamp(cyan, 82, y, bright);
      rect(lx1, y, lx2 - lx1 + 1, 2, col);
      rect(rx1, y, rx2 - rx1 + 1, 2, col);
      if (bright > 0.8) {
        for (let ox = 1; ox <= 4; ox++) {
          pxGlow(lx2 + ox, y, cyan[3], 0.35 * (1 - ox / 5));
          pxGlow(rx1 - ox, y, cyan[3], 0.35 * (1 - ox / 5));
        }
      }
    }

    // Center subtle guideway power conduit glow
    for (let s = 0; s < 10; s++) {
      const u = s / 10;
      const y = Math.round(lerp(43, 22, u));
      const pulse = Math.abs(((phase * 2 - u) % 1 + 1) % 1 - 0.5) < 0.15;
      px(82, y, pulse ? cyan[5] : cyan[2]);
      px(81, y, pulse ? cyan[4] : cyan[1]);
    }

    // Blinking amber side aviation warning lamps
    const blink = (t % 24) < 10 ? 0.95 : 0.28;
    [21, 143].forEach(bx => {
      ellipse(bx, 52, 3, 2.5, (x, y) => dRamp(amber, x, y, blink));
      if (blink > 0.7) px(bx - 1, 51, amber[3]);
    });

    selOutAuto(2, 0.68, 0.42, darkInk);
    return canvas;
  };
})();
return maglev_rail_pylon_hi;
},
function(){
const cybernetic_arm_hi = (() => {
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

const metal = makeRamp(["#151422", "#262a3d", "#3d4460", "#5f6a8c", "#8996ba", "#b8c4de", "#dfe8f7", "#f6f9ff"]);
  const cyan = makeRamp(["#0f2d52", "#17629c", "#26aceb", "#7be4ff", "#d4f9ff", "#ffffff"]);
  const darkInk = hex("#131020");

  function drawStaticArm(pulse) {
    // Back synthetic muscle fiber bundle visible between armor plates
    poly([[26,64],[106,66],[106,102],[26,104]], (x, y) => {
      const fiber = Math.sin(y * 0.85) > 0.2;
      const band = Math.sin(x * 0.25) * 0.14;
      if (fiber) return dRamp(cyan, x, y, clamp(0.28 + pulse * 0.45 + band, 0.15, 0.92));
      return metal[1];
    });
    // Shoulder/forearm socket mounting collar on left
    rrect(16, 62, 16, 44, 4, (x, y) => {
      const ny = (y - 84) / 22;
      return dRamp(metal, x, y, 0.44 - ny * 0.26 + (x === 18 ? 0.22 : 0));
    });
    rect(21, 66, 3, 36, cyan[pulse > 0.5 ? 4 : 2]);
    // Segmented overlapping dark & silver forearm armor plates
    poly([[28,58],[62,56],[60,80],[28,82]], (x, y) => {
      const ny = (y - 56) / 26;
      const bevel = (y < 60 || x < 31) ? 0.20 : (y > 78 ? -0.18 : 0);
      return dRamp(metal, x, y, 0.58 - ny * 0.30 + bevel + (snoise(x*0.3,y*0.3)-0.5)*0.07);
    });
    poly([[28,86],[60,88],[62,108],[28,106]], (x, y) => {
      const ny = (y - 86) / 22;
      return dRamp(metal, x, y, 0.34 - ny * 0.22 + (y === 86 ? 0.16 : 0));
    });
    // Glowing cyan elbow conduit seam running horizontally
    rect(30, 81, 68, 4, (x, y) => dRamp(cyan, x, y, y === 82 ? (0.68 + pulse * 0.30) : (0.35 + pulse * 0.3)));
    // Second upper forearm armor plate & joint piston
    poly([[64,58],[92,62],[90,82],[62,80]], (x, y) => {
      const ny = (y - 58) / 24;
      const bevel = (y < 61 || x < 66) ? 0.20 : 0;
      return dRamp(metal, x, y, 0.62 - ny * 0.28 + bevel);
    });
    poly([[64,86],[92,88],[90,106],[62,104]], (x, y) => {
      const ny = (y - 86) / 20;
      return dRamp(metal, x, y, 0.32 - ny * 0.20);
    });
    // Mechanical hydraulic wrist rod
    capsule(66, 98, 94, 96, 2.2, (x, y, d) => dRamp(metal, x, y, 0.72 - d * 0.35));
    // Wrist articulated joint drum
    ellipse(92, 82, 11, 22, (x, y, nx, ny) => dRamp(metal, x, y, 0.42 - nx * 0.20 - ny * 0.22));
    // Mechanical palm chassis (chamfered)
    poly([[88,60],[114,62],[118,84],[112,104],[88,104]], (x, y) => {
      const ny = (y - 60) / 44;
      const nx = (x - 88) / 30;
      const seam = (y === 74 || y === 90) ? -0.16 : 0;
      return dRamp(metal, x, y, 0.56 - ny * 0.26 + nx * 0.08 + seam);
    });
    // Glowing palm core ring & knuckle bar
    ellipse(103, 83, 5, 5, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.65 + pulse * 0.3 - d * 0.3, 0.2, 1)));
    rect(112, 65, 3, 34, (x, y) => dRamp(cyan, x, y, 0.45 + pulse * 0.4));
    // Bolts/rivets on armor plates
    [[34,63],[54,62],[68,64],[84,66],[34,101],[84,100]].forEach(([rx, ry]) => {
      px(rx, ry, metal[7]); px(rx + 1, ry + 1, metal[0]);
    });
  }

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const grip = 0.5 - 0.5 * Math.cos(ang); // 0 open -> 1 fist -> 0 open
    const pulse = 0.5 + 0.5 * Math.sin(ang * 3);

    curKind = 1;
    drawStaticArm(pulse);

    // Thumb lower-right rotating inward when gripping
    const thAng = 0.85 - grip * 0.72;
    const thx0 = 104, thy0 = 100;
    const thx1 = thx0 + Math.cos(thAng) * 16;
    const thy1 = thy0 + Math.sin(thAng) * 14;
    const thx2 = thx1 + Math.cos(thAng - 0.55 - grip * 0.55) * 13;
    const thy2 = thy1 + Math.sin(thAng - 0.55 - grip * 0.55) * 13;
    capsule(thx0, thy0, thx1, thy1, 4.4, (x, y, d) => dRamp(metal, x, y, 0.56 - d * 0.34));
    ellipse(thx1, thy1, 4.5, 4.5, cyan[pulse > 0.5 ? 3 : 2]);
    capsule(thx1, thy1, thx2, thy2, 3.6, (x, y, d) => dRamp(metal, x, y, 0.62 - d * 0.36));

    // Four articulated metallic fingers smoothly curling inward
    const baseY = [64, 74, 85, 95];
    const lens = [[16, 13], [19, 15], [17, 14], [13, 11]];
    for (let f = 0; f < 4; f++) {
      const sx = 114, sy = baseY[f];
      const by = (f - 1.5) * 0.14;
      const a1 = by + grip * 1.15;
      const a2 = by + grip * 2.25;
      const mx = sx + Math.cos(a1) * lens[f][0];
      const my = sy + Math.sin(a1) * lens[f][0];
      const ex = mx + Math.cos(a2) * lens[f][1];
      const ey = my + Math.sin(a2) * lens[f][1];
      const shadeB = 0.64 - f * 0.05;
      // Proximal phalanx
      capsule(sx, sy, mx, my, 4.0, (x, y, d) => dRamp(metal, x, y, shadeB - d * 0.36));
      // Glowing knuckle pin
      ellipse(mx, my, 3.2, 3.2, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.62 + pulse * 0.32 - d * 0.4, 0.2, 1)));
      // Distal phalanx
      capsule(mx, my, ex, ey, 3.2, (x, y, d) => dRamp(metal, x, y, shadeB + 0.06 - d * 0.38));
      // Metallic fingertip cap glint
      px(ex - 1, ey - 1, metal[7]);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return cybernetic_arm_hi;
},
function(){
const holo_wrist_band_hi = (() => {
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

const metal = makeRamp(["#151424", "#272b40", "#424966", "#667194", "#92a0c4", "#c2cee6", "#ebf0fc"]);
  const cyan = makeRamp(["#0f2e52", "#17629e", "#28aceb", "#7ce4ff", "#d4f9ff", "#ffffff"]);
  const green = makeRamp(["#0e3e22", "#1ba852", "#68f29e", "#dbffe6"]);
  const darkInk = hex("#131020");

  curKind = 1;
  // Back inner arch of metallic wristband ring (3/4 oblique)
  ring(82, 114, 46, 22, 12, (x, y, nx, ny) => {
    if (ny > 0.15) return 0;
    return dRamp(metal, x, y, 0.22 - nx * 0.14 - ny * 0.18);
  });
  // Thick curved front wristband cuff
  ring(82, 114, 48, 23, 14, (x, y, nx, ny) => {
    if (ny < -0.1) return 0;
    const bevel = ny > 0.72 ? -0.18 : 0.10;
    const seam = (Math.abs(Math.abs(nx) - 0.55) < 0.03) ? -0.22 : 0;
    return dRamp(metal, x, y, 0.44 - nx * 0.20 + bevel + seam + (snoise(x*0.3,y*0.3)-0.5)*0.08);
  });
  // Solid front watch body thickness skirt
  poly([[34,112],[130,112],[126,138],[38,138]], (x, y) => {
    const nx = (x - 82) / 48;
    const rib = ((Math.abs(x - 82) === 24) || (Math.abs(x - 82) === 42)) ? -0.20 : 0;
    return dRamp(metal, x, y, 0.36 - nx * 0.22 - (y - 112) * 0.008 + rib);
  });
  // Rounded left & right cuff cheek caps
  ellipse(38, 123, 7, 13, (x, y, nx, ny) => dRamp(metal, x, y, 0.52 - nx * 0.22 - ny * 0.20));
  ellipse(126, 123, 7, 13, (x, y, nx, ny) => dRamp(metal, x, y, 0.38 - nx * 0.22 - ny * 0.20));
  // Raised chamfered top emitter bezel housing
  poly([[48,95],[116,95],[124,114],[40,114]], (x, y) => {
    const nx = (x - 82) / 42;
    return dRamp(metal, x, y, 0.56 - nx * 0.20 + (y === 95 ? 0.22 : 0));
  });
  // Corner clasp rivets
  [[44,128],[62,128],[102,128],[120,128]].forEach(([rx, ry]) => { px(rx, ry, metal[6]); px(rx + 1, ry + 1, metal[0]); });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const phase = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(phase * 2) * 1.5);

    // Side blinking green status LED on cuff
    const gOn = (t % 16) < 8 ? 1.0 : 0.22;
    ellipse(116, 125, 3.8, 3.2, (x, y, nx, ny, d) => dRamp(green, x, y, clamp(gOn - d * 0.3, 0.1, 1)));
    if (gOn > 0.6) px(115, 124, green[3]);

    // Glowing cyan projector aperture slit on top bezel
    curKind = 2;
    ellipse(82, 102, 26, 4.5, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.95 - d * 0.45, 0.35, 1)));
    // Soft upward volumetric projection rays
    for (let y = 78 + bob; y <= 98; y++) {
      const u = (98 - y) / 22;
      const half = Math.round(lerp(24, 52, u));
      for (let x = 82 - half; x <= 82 + half; x++) {
        if (((x + y + t) % 3 === 0) && bayer(x, y) < 0.72 - u * 0.15) {
          pxIf(x, y, u < 0.35 ? cyan[4] : cyan[2]);
        }
      }
    }

    // Floating translucent 3D holographic waveform box (x=28..136, y=24..78 + bob)
    const hx0 = 28, hx1 = 136, hy0 = 24 + bob, hy1 = 76 + bob;
    for (let y = hy0 + 2; y <= hy1 - 2; y++) {
      for (let x = hx0 + 2; x <= hx1 - 2; x++) {
        const gLine = ((y - hy0) % 10 === 0) || ((x - hx0) % 14 === 0);
        const edge = (x < hx0 + 6 || x > hx1 - 6 || y < hy0 + 5 || y > hy1 - 5);
        if (edge && ((x + y) & 1) === 0) px(x, y, cyan[2]);
        else if (gLine) px(x, y, cyan[1]);
        else if (((x + y) & 1) === 0) px(x, y, cyan[0]);
      }
    }

    // Equalizer bar columns oscillating inside hologram
    for (let b = 0; b < 11; b++) {
      const bx = 36 + b * 9;
      const bh = Math.round(10 + 22 * (0.5 + 0.5 * Math.sin(phase * 2 + b * 0.72)));
      for (let y = hy1 - 6; y >= hy1 - 6 - bh; y--) {
        if (y < hy0 + 6) break;
        const frac = (hy1 - 6 - y) / 34;
        const col = dRamp(cyan, bx, y, 0.38 + frac * 0.58);
        if (y % 3 !== 0) {
          rect(bx, y, 5, 1, col);
        }
      }
    }

    // Bright smooth sine waveform line rippling across hologram
    for (let x = hx0 + 4; x <= hx1 - 4; x++) {
      const u = (x - hx0) * 0.14;
      const wy = Math.round((hy0 + hy1) * 0.5 + Math.sin(u - phase * 2) * 12 + Math.cos(u * 0.5 + phase) * 5);
      px(x, wy, cyan[5]);
      px(x, wy + 1, cyan[4]);
      px(x, wy - 1, cyan[3]);
    }

    // Crisp floating holo corner L-brackets
    [[hx0,hy0,1,1],[hx1,hy0,-1,1],[hx0,hy1,1,-1],[hx1,hy1,-1,-1]].forEach(([cx,cy,sx,sy]) => {
      for (let k = 0; k <= 12; k++) {
        px(cx + k * sx, cy, cyan[4]); px(cx + k * sx, cy + sy, cyan[3]);
        px(cx, cy + k * sy, cyan[4]); px(cx + sx, cy + k * sy, cyan[3]);
      }
      px(cx, cy, cyan[5]);
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return holo_wrist_band_hi;
},
function(){
const gravity_boots_hi = (() => {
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

const white = makeRamp(["#222b45", "#4c5a7a", "#8393b5", "#bcc7e0", "#dfe6f5", "#f2f5fc", "#ffffff"]);
  const blue = makeRamp(["#11224a", "#1f428a", "#2b6ed4", "#55a4f7", "#a6d5ff", "#e8f4ff"]);
  const cyan = makeRamp(["#0f2d52", "#1766a3", "#2cb4f2", "#88ebff", "#e0fcff", "#ffffff"]);
  const darkInk = hex("#141428");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const by = Math.round(Math.sin(ang * 2) * 5);
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2 + 0.8);

    // Floating cyan anti-gravity ring aura beneath sole
    curKind = 2;
    const rx = 44 + Math.round(pulse * 5);
    const ry = 10 + Math.round(pulse * 2);
    ring(82, 134, rx, ry, 3.2, (x, y, nx, ny) => dRamp(cyan, x, y, 0.58 + pulse * 0.35 - ny * 0.16));
    ring(82, 141, rx * 0.72, ry * 0.72, 2.2, (x, y) => ((x + y + t) & 1) ? cyan[3] : cyan[2]);
    // Tiny rising levitation sparks
    for (let k = 0; k < 8; k++) {
      const u = ((t / N) * 2 + k / 8) % 1;
      const sx = Math.round(46 + k * 10 + Math.sin(u * 6 + k) * 3);
      const sy = Math.round(138 - u * 24);
      px(sx, sy, u < 0.5 ? cyan[5] : cyan[3]);
    }

    // Boot body shifted by hover bob (right-facing boot!)
    curKind = 1;
    // Heavy anti-gravity sole block
    poly([[40,104+by],[124,104+by],[130,115+by],[126,121+by],[40,121+by],[36,115+by]], (x, y) => {
      const ny = (y - (104 + by)) / 17;
      return dRamp(blue, x, y, (ny < 0.3 ? 0.58 : 0.24) - (x - 40) * 0.002);
    });
    // Twin glowing cyan sole thruster emitter pods
    [[54, 120+by, 15], [102, 120+by, 17]].forEach(([px0, py0, pw]) => {
      rrect(px0 - pw, py0 - 3, pw * 2, 7, 2, (x, y) => {
        const d = Math.abs(x - px0) / pw;
        return dRamp(cyan, x, y, clamp(0.95 - d * 0.35 - (y - py0) * 0.08, 0.35, 1));
      });
    });

    // Main streamlined white high-tech ankle shaft
    poly([[44,24+by],[88,24+by],[96,76+by],[126,90+by],[132,102+by],[124,108+by],[42,108+by],[38,94+by]], (x, y) => {
      const ly = y - by;
      const nx = (x - 66) / 36;
      const spec = (ly > 82 && ly < 96 && x > 86 && x < 122) ? 0.20 : 0;
      const crease = (Math.abs(ly - 72) < 2 && x > 48 && x < 92) ? -0.18 : 0;
      const tex = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.06;
      return dRamp(white, x, y, 0.72 - nx * 0.16 - (ly - 24) * 0.0025 + spec + crease + tex);
    });
    // Contoured cobalt blue armored shin guard & heel stabilizer
    poly([[70,28+by],[88,28+by],[97,80+by],[80,82+by],[72,56+by]], (x, y) => {
      const nx = (x - 84) / 14;
      return dRamp(blue, x, y, 0.56 - nx * 0.24 + (y < 36 + by ? 0.20 : 0));
    });
    poly([[38,84+by],[58,86+by],[58,108+by],[40,108+by],[36,96+by]], (x, y) => {
      return dRamp(blue, x, y, 0.48 - (y - (84 + by)) * 0.012);
    });
    // Dynamic sweeping blue aerodynamic side stripe
    poly([[58,88+by],[116,96+by],[118,101+by],[58,95+by]], (x, y) => dRamp(blue, x, y, 0.72 - (x - 58) * 0.004));
    // Padded cuff collar at top
    rrect(42, 20+by, 48, 12, 4, (x, y) => {
      const ny = (y - (20 + by)) / 12;
      return dRamp(blue, x, y, 0.62 - ny * 0.36);
    });
    // Silver buckle strap latches across instep
    [[48,46+by],[50,62+by]].forEach(([sx, sy]) => {
      rrect(sx, sy, 36, 7, 2, (x, y) => dRamp(white, x, y, y === sy ? 0.92 : (y > sy + 4 ? 0.32 : 0.62)));
      rrect(sx + 26, sy - 1, 9, 9, 1, cyan[pulse > 0.5 ? 4 : 2]);
    });
    // Glowing ankle gyro ring emblem
    ellipse(57, 94+by, 6, 6, blue[1]);
    ring(57, 94+by, 5, 5, 1.4, cyan[pulse > 0.5 ? 4 : 3]);
    px(56, 93+by, cyan[5]);

    // Bright cyan ground sheen bouncing off underside of sole
    for (let x = 44; x <= 122; x++) {
      pxGlow(x, 120 + by, cyan[4], 0.32 + pulse * 0.22);
    }

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return gravity_boots_hi;
},
function(){
const exo_harness_frame_hi = (() => {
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

const metal = makeRamp(["#151422", "#262a3d", "#424864", "#646d8c", "#929db8", "#c2cbe0", "#e6ecf7"]);
  const yellow = makeRamp(["#59380c", "#a36814", "#dc9c20", "#f7c83c", "#ffe678", "#fff6c2"]);
  const cyan = makeRamp(["#0f2d52", "#17629e", "#2cb2f0", "#88ebff", "#e0fcff"]);
  const darkInk = hex("#161224");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const pOff = Math.round(Math.sin(ang * 2) * 3);
    const charge = Math.floor((t / 6) % 5); // 0..4 bars lit

    curKind = 1;
    // Open wearable waist belt harness (empty center!)
    poly([[46,118],[118,118],[122,130],[112,136],[52,136],[42,130]], (x, y) => {
      if (x > 60 && x < 104 && y > 120 && y < 126) return 0; // open wearer space hint
      const nx = (x - 82) / 40;
      return dRamp(metal, x, y, 0.42 - nx * 0.16 + (y === 118 ? 0.18 : 0));
    });
    // Heavy yellow hip clamps & buckle plates
    rrect(40, 114, 16, 20, 3, (x, y) => dRamp(yellow, x, y, 0.62 - (y - 114) * 0.02));
    rrect(108, 114, 16, 20, 3, (x, y) => dRamp(yellow, x, y, 0.50 - (y - 114) * 0.02));
    // Hip hydraulic linkages up to dorsal spine
    capsule(50, 114, 70, 96, 3.8, (x, y, d) => dRamp(metal, x, y, 0.60 - d * 0.36));
    capsule(114, 114, 94, 96, 3.8, (x, y, d) => dRamp(metal, x, y, 0.48 - d * 0.36));

    // Twin outer mechanical arm exoskeleton struts (mirror symmetry)
    [-1, 1].forEach((s) => {
      const shX = 82 + s * 46, shY = 56 - pOff;
      const elX = 82 + s * 52, elY = 86;
      const wrX = 82 + s * 44, wrY = 114;
      // Shoulder yoke arc connecting spine -> shoulder
      capsule(82 + s * 18, 42, shX, shY, 6.2, (x, y, d) => dRamp(yellow, x, y, (s < 0 ? 0.68 : 0.54) - d * 0.32));
      // Shoulder hydraulic piston (extends & retracts slightly!)
      capsule(82 + s * 22, 28 - pOff, shX - s * 4, shY - 6, 3.2, (x, y, d) => dRamp(metal, x, y, 0.56 - d * 0.30));
      line(82 + s * 22, 28 - pOff, shX - s * 4, shY - 6, metal[6], 0);
      // Heavy industrial yellow shoulder pauldron cap
      ellipse(shX, shY, 13, 10, (x, y, nx, ny) => dRamp(yellow, x, y, 0.68 - ny * 0.30 - nx * s * 0.14));
      // Hazard black stripe on pauldron
      rect(shX - 6, shY - 2, 12, 3, metal[0]);
      // Upper arm armored actuator strut
      capsule(shX, shY + 4, elX, elY, 5.2, (x, y, d) => dRamp(metal, x, y, 0.56 - d * 0.34));
      // Elbow pivot drum
      ellipse(elX, elY, 7, 7, (x, y, nx, ny) => dRamp(yellow, x, y, 0.64 - nx * 0.22 - ny * 0.24));
      ellipse(elX, elY, 3, 3, metal[1]);
      // Forearm cuff strut
      capsule(elX, elY, wrX, wrY, 4.5, (x, y, d) => dRamp(metal, x, y, 0.52 - d * 0.34));
    });

    // Central armored dorsal spine yoke
    poly([[60,34],[104,34],[98,108],[66,108]], (x, y) => {
      const nx = (x - 82) / 22;
      const rib = (y % 12 === 0) ? -0.18 : 0;
      return dRamp(yellow, x, y, 0.62 - nx * 0.20 + rib);
    });
    // Top dorsal antenna sensor cap
    rrect(72, 22, 20, 14, 3, (x, y) => dRamp(metal, x, y, 0.58 - (x - 82) * 0.02));
    ellipse(82, 26, 4, 3, (charge === 4) ? cyan[4] : cyan[2]);

    // Back-mounted blue glowing battery core pack module
    rrect(64, 46, 36, 58, 4, (x, y) => dRamp(metal, x, y, 0.28 - (x - 82) * 0.01 + (y === 46 ? 0.24 : 0)));
    rrect(68, 50, 28, 50, 2, metal[0]);
    // 5 vertical charging glow bars lighting bottom -> top
    for (let b = 0; b < 5; b++) {
      const by = 89 - b * 9;
      const lit = b <= charge;
      rect(71, by, 22, 6, (x, y) => {
        const cx = Math.abs(x - 82) / 11;
        return lit ? dRamp(cyan, x, y, clamp(0.92 - cx * 0.28 - (y - by) * 0.06, 0.4, 1)) : cyan[0];
      });
      if (lit) px(73, by + 1, cyan[4]);
    }
    // Side rivets & hazard bars
    [[63,56],[63,92],[101,56],[101,92]].forEach(([rx, ry]) => px(rx, ry, metal[5]));

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return exo_harness_frame_hi;
},
function(){
const plasma_cutter_tool_hi = (() => {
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

const metal = makeRamp(["#151422", "#26293d", "#424864", "#667090", "#95a0be", "#c4cde3", "#ebf0fc"]);
  const yellow = makeRamp(["#59380c", "#a86c14", "#de9e20", "#f7ca3e", "#ffe87a", "#fff6c2"]);
  const cyan = makeRamp(["#0f2d52", "#1864a3", "#2cb4f2", "#88ecff", "#d8faff", "#ffffff"]);
  const darkInk = hex("#151122");

  curKind = 1;
  // Rugged industrial angled black grip handle
  poly([[30,90],[50,90],[42,134],[22,130]], (x, y) => {
    const nx = (x - 36) / 14;
    const grip = (y % 6 === 0 && y > 96 && y < 126) ? -0.18 : 0;
    return dRamp(metal, x, y, 0.30 - nx * 0.16 + grip);
  });
  // Yellow battery pommel cap
  rrect(21, 124, 22, 10, 2, (x, y) => dRamp(yellow, x, y, 0.56 - (y - 124) * 0.04));
  // Trigger guard & yellow trigger
  line(46, 94, 62, 94, metal[2], 2);
  line(62, 94, 57, 111, metal[2], 2);
  line(57, 111, 44, 111, metal[2], 2);
  rect(50, 96, 4, 8, yellow[3]);

  // Main chunky beveled industrial cutter housing body
  poly([[16,58],[82,58],[94,68],[94,94],[20,94]], (x, y) => {
    const ny = (y - 58) / 36;
    const bevel = y < 63 ? 0.22 : (y > 88 ? -0.18 : 0);
    return dRamp(yellow, x, y, 0.62 - ny * 0.24 + bevel + (snoise(x*0.28,y*0.28)-0.5)*0.07);
  });
  // Rear battery cap knob
  rrect(13, 66, 7, 22, 2, (x, y) => dRamp(metal, x, y, 0.48 - (y - 66) * 0.02));
  // Recessed black caution stripe panel
  rrect(26, 71, 34, 13, 1, metal[0]);
  for (let i = 0; i < 4; i++) {
    line(31 + i * 8, 82, 36 + i * 8, 72, yellow[3], 1);
  }
  // Brushed steel radiator cooling louver vents
  rrect(64, 64, 22, 24, 2, (x, y) => dRamp(metal, x, y, 0.44 - (y - 64) * 0.01));
  for (let y = 67; y <= 84; y += 4) rect(67, y, 16, 2, metal[0]);
  // Heavy steel emitter muzzle shroud collar
  rrect(89, 54, 11, 44, 2, (x, y) => dRamp(metal, x, y, 0.54 - Math.abs(y - 76) * 0.012));
  // Three tapered metallic emitter claws facing right
  poly([[99,52],[118,52],[124,61],[99,64]], (x, y) => dRamp(metal, x, y, y < 56 ? 0.72 : 0.42));
  poly([[99,72],[118,72],[122,76],[118,80],[99,80]], (x, y) => dRamp(metal, x, y, y < 76 ? 0.66 : 0.34));
  poly([[99,88],[124,91],[118,100],[99,100]], (x, y) => dRamp(metal, x, y, y < 94 ? 0.46 : 0.24));
  // Bolts
  [[24,63],[56,63],[93,59],[93,93]].forEach(([rx, ry]) => px(rx, ry, metal[6]));
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    // Extends smoothly, crackles, retracts (shifted so frame 0 shows bold blade!)
    const ext = clamp(0.65 + 0.45 * Math.sin(ang + 0.4), 0.12, 1.0);
    const tipX = Math.round(112 + ext * 38);

    // Inner glowing emitter chamber core
    curKind = 2;
    rect(100, 65, 16, 22, (x, y) => {
      const dy = Math.abs(y - 76) / 11;
      return dRamp(cyan, x, y, clamp(0.88 - dy * 0.45 + ext * 0.12, 0.25, 1));
    });
    // Horizontal crackling cyan plasma cutter blade
    if (ext > 0.15) {
      for (let x = 104; x <= tipX; x++) {
        const u = (x - 104) / Math.max(1, tipX - 104);
        const halfH = Math.round(lerp(8, 1.5, u * u));
        const jit = Math.round(Math.sin(x * 0.4 + t * 1.3) * 1.2 * u);
        for (let oy = -halfH - 2; oy <= halfH + 2; oy++) {
          const ad = Math.abs(oy);
          const py = 76 + jit + oy;
          if (ad <= halfH * 0.35) px(x, py, cyan[5]);
          else if (ad <= halfH * 0.72) px(x, py, cyan[4]);
          else if (ad <= halfH) px(x, py, cyan[3]);
          else if (((x + oy + t) & 1) === 0) px(x, py, cyan[2]);
        }
      }
      // Flying white-cyan plasma sparks off vibrating blade tip
      for (let k = 0; k < 5; k++) {
        const su = ((t / N) * 4 + k * 0.21) % 1;
        const sx = Math.round(lerp(114, tipX + 6, su));
        const sy = Math.round(76 + (k % 2 ? -1 : 1) * (4 + su * 10 + Math.sin(t + k) * 2));
        px(sx, sy, su < 0.5 ? cyan[5] : cyan[3]);
      }
      // Subtle cyan bounce onto inner faces of claws
      for (let x = 102; x <= 120; x++) {
        pxGlow(x, 62, cyan[4], 0.42 * ext);
        pxGlow(x, 90, cyan[4], 0.42 * ext);
      }
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return plasma_cutter_tool_hi;
},
function(){
const neural_headgear_hi = (() => {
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

const metal = makeRamp(["#151424", "#282e44", "#464e6c", "#6f7b9e", "#9aa8ca", "#c8d4eb", "#eef3fc"]);
  const cyan = makeRamp(["#0f2d52", "#18629c", "#2ab0f0", "#86e8ff", "#d8faff", "#ffffff"]);
  const darkInk = hex("#141224");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const sway = Math.round(Math.sin(ang) * 3);
    const lPulse = 0.5 + 0.5 * Math.sin(ang * 2);
    const rPulse = 0.5 + 0.5 * Math.sin(ang * 2 + Math.PI);

    curKind = 1;
    // Rear dark tension arch strap for rich 3D volume
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.08 + (i / 40) * Math.PI * 0.84;
      const rx = 82 + Math.cos(a) * 39;
      const ry = 88 + Math.sin(a) * 16 + sway;
      ellipse(rx, ry, 3.4, 3.4, (x, y, nx, ny) => dRamp(metal, x, y, 0.24 - ny * 0.14));
    }

    // Sweeping arched silver streamlined headband (no head!)
    for (let i = 0; i <= 90; i++) {
      const a = Math.PI * 1.02 + (i / 90) * Math.PI * 0.96;
      const hx = 82 + Math.cos(a) * 43;
      const hy = 84 + Math.sin(a) * 46 + sway;
      const light = 0.58 - Math.cos(a) * 0.18 - Math.sin(a) * 0.24;
      ellipse(hx, hy, 6.8, 5.8, (x, y, nx, ny, d) => dRamp(metal, x, y, clamp(light - d * 0.24 - ny * 0.14, 0.2, 0.96)));
    }
    // Inner dark cushion padding curve
    for (let i = 0; i <= 60; i++) {
      const a = Math.PI * 1.15 + (i / 60) * Math.PI * 0.70;
      const hx = 82 + Math.cos(a) * 36;
      const hy = 86 + Math.sin(a) * 39 + sway;
      ellipse(hx, hy, 3.2, 3.0, metal[1]);
    }
    // Top sleek cyan neural bridge strip across crown
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * 1.32 + (i / 26) * Math.PI * 0.36;
      const hx = 82 + Math.cos(a) * 46.5;
      const hy = 82 + Math.sin(a) * 49 + sway;
      px(hx, hy, cyan[3]); px(hx, hy + 1, cyan[2]);
    }

    // Twin left & right glowing circular temple sensor pods (alternating!)
    [[-1, lPulse], [1, rPulse]].forEach(([s, pulse]) => {
      const sx = 82 + s * 43;
      const sy = 90 + sway;
      // Outer metallic cup housing
      ellipse(sx, sy, 13, 15.5, (x, y, nx, ny) => dRamp(metal, x, y, 0.56 - nx * s * 0.20 - ny * 0.20));
      ellipse(sx + s * 2.5, sy, 9.5, 12, metal[1]);
      // Glowing cyan temple sensor core
      ellipse(sx + s * 2.5, sy, 7.5, 9.5, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.28 + pulse * 0.72 - d * 0.28, 0.14, 1)));
      ring(sx + s * 2.5, sy, 5.5, 7.0, 1.2, pulse > 0.6 ? cyan[5] : cyan[3]);
      if (pulse > 0.55) {
        px(sx + s * 2.5 - 1, sy - 2, hex("#ffffff"));
        // Expanding neural signal ripple arcs
        curKind = 2;
        const r = 12 + ((t % 16) * 0.55);
        for (let wa = -0.8; wa <= 0.8; wa += 0.12) {
          const angW = s < 0 ? Math.PI + wa : wa;
          px(sx + s * 3 + Math.cos(angW) * r, sy + Math.sin(angW) * r, ((t + Math.round(wa * 10)) & 1) ? cyan[4] : cyan[3]);
        }
        curKind = 1;
      }
    });

    // Delicate translucent-styled curving boom microphone arm from right pod
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const mx = lerp(119, 72, u);
      const my = 101 + sway + Math.sin(u * Math.PI * 0.85) * 18 - u * 5;
      ellipse(mx, my, 2.0, 2.0, ((i & 1) === 0) ? cyan[4] : metal[4]);
    }
    // Glowing mic tip capsule
    ellipse(71, 102 + sway, 4.5, 3.0, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.85 - d * 0.35, 0.3, 1)));
    px(70, 101 + sway, hex("#ffffff"));

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return neural_headgear_hi;
},
function(){
const thruster_wing_pack_hi = (() => {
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

const white = makeRamp(["#222c4a", "#4d5c82", "#8394ba", "#bcc8e0", "#dfe7f5", "#f2f6fc", "#ffffff"]);
  const navy = makeRamp(["#0f1529", "#1d2a52", "#2f4782", "#4e6fb8", "#84a5eb"]);
  const cyan = makeRamp(["#0f2d52", "#1864a3", "#2cb4f2", "#82e8ff", "#d4f9ff", "#ffffff"]);
  const darkInk = hex("#141328");

  return function(frame = 0) {
    clearBuf();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const flap = Math.sin(ang * 2);
    const spread = Math.round(flap * 6);
    const energy = 0.55 + 0.45 * flap;

    // Symmetrical sweeping translucent cyan holographic energy wings
    curKind = 2;
    [-1, 1].forEach((s) => {
      // Main sweeping upper energy wing blade
      const uPts = [
        [82 + s * 14, 62],
        [82 + s * (58 + Math.round(spread * 0.7)), 32 - Math.round(spread * 0.7)],
        [82 + s * (61 + Math.round(spread * 0.7)), 44 - Math.round(spread * 0.7)],
        [82 + s * (46 + Math.round(spread * 0.5)), 66],
        [82 + s * 16, 78]
      ];
      poly(uPts, (x, y) => {
        const d = Math.abs(x - 82) / 68;
        const vein = Math.abs(((x - 82) * s * 0.45 + (y - 50) * 0.9) % 10) < 1.6;
        if (vein) return dRamp(cyan, x, y, clamp(0.75 + energy * 0.22, 0.4, 1));
        if (((x + y) & 1) === 0 || d < 0.35) return dRamp(cyan, x, y, clamp(0.45 + (1 - d) * 0.35 + energy * 0.15, 0.2, 0.95));
        return cyan[1];
      });
      // Crisp bright wing leading edge
      line(uPts[0][0], uPts[0][1], uPts[1][0], uPts[1][1], cyan[5], 1);
      line(uPts[1][0], uPts[1][1], uPts[2][0], uPts[2][1], cyan[4], 0);
      // Lower secondary feather energy blade
      const lPts = [
        [82 + s * 15, 82],
        [82 + s * (54 + Math.round(spread * 0.8)), 76 + Math.round(spread * 0.4)],
        [82 + s * (46 + Math.round(spread * 0.5)), 96 + Math.round(spread * 0.4)],
        [82 + s * 15, 102]
      ];
      poly(lPts, (x, y) => {
        const d = Math.abs(x - 82) / 56;
        if (((x + y) & 1) === 0) return dRamp(cyan, x, y, clamp(0.55 + (1 - d) * 0.3, 0.25, 0.92));
        return cyan[2];
      });
      line(lPts[0][0], lPts[0][1], lPts[1][0], lPts[1][1], cyan[4], 0);
      // Wingtip light sparkles
      const spX = 82 + s * (58 + Math.round(spread * 0.7));
      const spY = 34 - Math.round(spread * 0.7) + ((t * 2) % 8);
      px(spX, spY, hex("#ffffff"));
      px(82 + s * (48 + spread), 92, cyan[4]);
    });

    // Twin bottom jet thruster plumes
    [-1, 1].forEach((s) => {
      const len = 16 + ((t * 2 + (s > 0 ? 5 : 0)) % 10);
      const tx = 82 + s * 11;
      poly([[tx - 4, 114], [tx + 4, 114], [tx, 114 + len]], (x, y) => {
        const u = (y - 114) / len;
        return dRamp(cyan, x, y, clamp(0.95 - u * 0.72, 0.2, 1));
      });
    });

    // Compact white & navy central flight backpack chassis
    curKind = 1;
    poly([[64,52],[100,52],[106,72],[100,108],[64,108],[58,72]], (x, y) => {
      const nx = (x - 82) / 24;
      return dRamp(white, x, y, 0.72 - nx * 0.22 - (y - 52) * 0.003);
    });
    // Navy upper cowl & side harness wing-socket trim
    poly([[66,46],[98,46],[102,58],[62,58]], (x, y) => dRamp(navy, x, y, 0.62 - (x - 82) * 0.01));
    [-1, 1].forEach((s) => {
      poly([[82 + s * 14, 58],[82 + s * 22, 62],[82 + s * 22, 102],[82 + s * 14, 104]], (x, y) => dRamp(navy, x, y, 0.48 - s * 0.14));
      // Wing emitter nozzle slits
      rect(82 + s * 19, 64, 3, 28, cyan[4]);
      // Bottom metallic exhaust cones
      poly([[82 + s * 11 - 6, 108],[82 + s * 11 + 6, 108],[82 + s * 11 + 5, 116],[82 + s * 11 - 5, 116]], navy[1]);
    });
    // Central dazzling blue-white energy reactor core disc
    ellipse(82, 79, 13, 15, navy[0]);
    ellipse(82, 79, 10, 12, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.98 - d * 0.55 + energy * 0.12, 0.35, 1)));
    ring(82, 79, 8, 9.5, 1.2, cyan[5]);
    ellipse(82, 79, 4, 5, hex("#ffffff"));

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return thruster_wing_pack_hi;
},
function(){
const cryo_blaster_hi = (() => {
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

const white = makeRamp(["#222c4a", "#4e5e84", "#8a9cc2", "#c2d0e6", "#e4ebf7", "#f8faff", "#ffffff"]);
  const metal = makeRamp(["#151424", "#282e45", "#485270", "#7682a4", "#a8b6d6"]);
  const ice = makeRamp(["#103460", "#1e6eb8", "#48b6f2", "#a2e6ff", "#dcf7ff", "#ffffff"]);
  const darkInk = hex("#14152a");

  curKind = 1;
  // Ergonomic angled dark grip & trigger guard
  poly([[38,88],[56,88],[48,130],[32,126]], (x, y) => dRamp(metal, x, y, 0.32 - (x - 44) * 0.015));
  line(52, 92, 68, 92, metal[2], 2);
  line(68, 92, 62, 108, metal[2], 2);
  line(62, 108, 48, 108, metal[2], 2);
  rect(56, 94, 4, 7, ice[3]);

  // Rounded SF white & ice-blue blaster body
  rrect(16, 62, 86, 30, 10, (x, y) => {
    const ny = (y - 62) / 30;
    const spec = ny < 0.25 ? 0.22 : (ny > 0.8 ? -0.18 : 0);
    return dRamp(white, x, y, 0.68 - ny * 0.28 + spec + (snoise(x*0.28,y*0.28)-0.5)*0.06);
  });
  // Decorative cyan energy accent stripe along barrel
  rect(22, 74, 74, 5, (x, y) => dRamp(ice, x, y, 0.62 - Math.abs(y - 76) * 0.12));
  // Flared cyan cryo emitter muzzle cone on right
  poly([[100,66],[120,60],[124,76],[120,92],[100,86]], (x, y) => {
    const ny = (y - 60) / 32;
    return dRamp(ice, x, y, 0.68 - ny * 0.32);
  });
  rrect(116, 58, 7, 36, 3, (x, y) => dRamp(white, x, y, 0.72 - Math.abs(y - 76) * 0.015));
  // Tank mounting clamps on top
  rect(42, 54, 6, 10, metal[3]);
  rect(74, 54, 6, 10, metal[3]);
  // End caps of transparent coolant cylinder
  rrect(36, 36, 8, 22, 2, (x, y) => dRamp(metal, x, y, 0.56 - (y - 36) * 0.02));
  rrect(78, 36, 8, 22, 2, (x, y) => dRamp(metal, x, y, 0.52 - (y - 36) * 0.02));
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;

    // Transparent frosted blue coolant tank with bubbling frost!
    curKind = 1;
    rect(44, 38, 34, 18, (x, y) => {
      const ny = (y - 38) / 18;
      if (ny < 0.22) return ice[4];
      if (ny > 0.78) return ice[1];
      return dRamp(ice, x, y, 0.45 + (x % 6 === 0 ? 0.08 : 0));
    });
    // Animated frost bubbles rising/drifting inside tank
    const b1x = 48 + ((t * 1.1) % 24);
    const b2x = 72 - ((t * 0.9 + 7) % 24);
    const b3x = 58 + Math.sin(t * 0.4) * 8;
    [[b1x, 45, 2.5], [b2x, 50, 2.0], [b3x, 44, 1.8]].forEach(([bx, by, br]) => {
      ellipse(bx, by, br, br, ice[5]);
    });
    // Crisp white specular streak across glass tank
    rect(46, 40, 30, 2, hex("#ffffff"));

    // Animated pale icy cold mist puffs & snowflake crystals drifting right off muzzle
    curKind = 2;
    [0, 1, 2].forEach((idx) => {
      const u = ((t / N) * 2 + idx / 3) % 1;
      const mx = Math.round(124 + u * 26);
      const my = Math.round(76 + (idx - 1) * 5 + Math.sin(u * Math.PI * 2 + idx) * 6);
      const rad = u < 0.4 ? 5 + u * 6 : 8 - u * 4;
      ellipse(mx, my, rad, rad * 0.85, (x, y, nx, ny, d) => {
        if (bayer(x, y) > (1 - u * 0.6) * (1 - d * 0.5)) return 0;
        return d < 0.45 ? ice[5] : ice[3];
      });
    });
    // Delicate cross-shaped snowflake crystals drifting & twinkling
    [0, 1].forEach((idx) => {
      const u = ((t / N) * 2 + idx * 0.5 + 0.15) % 1;
      const sx = Math.round(126 + u * 24);
      const sy = Math.round(72 + (idx === 0 ? -12 : 12) * u + Math.sin(u * 6) * 2);
      px(sx, sy, hex("#ffffff"));
      if (u < 0.78) {
        px(sx - 2, sy, ice[4]); px(sx + 2, sy, ice[4]);
        px(sx, sy - 2, ice[4]); px(sx, sy + 2, ice[4]);
        px(sx - 1, sy - 1, ice[3]); px(sx + 1, sy + 1, ice[3]);
      }
    });

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return cryo_blaster_hi;
}
]);
