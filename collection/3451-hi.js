window.pixelBatch("3451-hi",[
function(){
const holo_billboard_pole_hi = (() => {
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

const metal = makeRamp(["#1a1728", "#2d2f45", "#434966", "#5f688a", "#8390b4", "#adbcd9", "#d6e2f5", "#f1f6ff"]);
  const cyan = makeRamp(["#0f2d4f", "#14537d", "#1d85b8", "#32bae8", "#6fe0ff", "#b8f4ff", "#efffff"]);
  const pink = makeRamp(["#441438", "#781d5e", "#b52f88", "#e84ea8", "#ff84ca", "#ffc4e8", "#fff0f8"]);
  const darkInk = hex("#181228");

  // Build static pedestal, ribbed column, emitter dish, conduits
  curKind = 1;
  // Stepped octagonal armored pedestal base
  poly([[50,150],[114,150],[108,139],[56,139]], (x, y) => {
    const t = 1 - (x - 50) / 64;
    const band = (y >= 146) ? -0.18 : (y <= 141 ? 0.16 : 0);
    return dRamp(metal, x, y, 0.25 + t * 0.35 + band + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.12);
  });
  // Chamfered top lip & front skirt bevel
  rect(56, 138, 52, 3, (x, y) => dRamp(metal, x, y, y === 138 ? (x < 88 ? 0.78 : 0.58) : 0.34));
  rect(49, 149, 66, 4, (x, y) => dRamp(metal, x, y, y === 152 ? 0.10 : (x < 78 ? 0.36 : 0.22)));
  // Upper pedestal collar
  poly([[62,138],[102,138],[97,128],[67,128]], (x, y) => {
    const nx = (x - 82) / 20;
    return dRamp(metal, x, y, 0.42 - nx * 0.28 + (y === 128 ? 0.22 : 0));
  });
  // Corner rivets
  [[56,143],[60,143],[104,143],[108,143],[69,133],[95,133]].forEach(([rx, ry]) => {
    px(rx, ry, metal[6]); px(rx + 1, ry + 1, metal[1]);
  });
  // Vertical ribbed metal column (cylindrical Lambert + Phong shading)
  for (let y = 92; y <= 128; y++) {
    const rib = ((y - 92) % 6 === 0) ? -0.22 : ((y - 92) % 6 === 1 ? 0.14 : 0);
    const ao = (y > 123 || y < 96) ? -0.15 : 0;
    for (let x = 70; x <= 94; x++) {
      const nx = (x - 82) / 12;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      const diff = clamp(0.28 + nz * 0.42 - nx * 0.26, 0, 1);
      const spec = Math.pow(clamp(1 - Math.abs(nx + 0.35) * 3.0, 0, 1), 2) * 0.28;
      const grain = (snoise(x * 0.6, y * 0.15) - 0.5) * 0.08;
      px(x, y, dRamp(metal, x, y, diff + spec + rib + ao + grain));
    }
  }
  // Twin armored curved side conduit cables
  for (let y = 97; y <= 129; y++) {
    const wave = Math.round(Math.sin((y - 97) / 32 * Math.PI) * 3);
    const lx = 66 - wave, rx = 98 + wave;
    for (let d = 0; d < 4; d++) {
      px(lx + d, y, metal[d === 1 ? 5 : d === 0 ? 3 : 2]);
      px(rx - d, y, metal[d === 1 ? 4 : d === 0 ? 1 : 2]);
    }
    if (y % 5 === 0) {
      px(lx + 1, y, cyan[2]); px(rx - 1, y, pink[2]);
    }
  }
  // Bracket clamps tying conduits to column
  rect(66, 106, 32, 3, (x, y) => dRamp(metal, x, y, y === 106 ? 0.62 : 0.26));
  rect(66, 118, 32, 3, (x, y) => dRamp(metal, x, y, y === 118 ? 0.58 : 0.24));
  // Emitter dish neck & cooling fins
  poly([[50,84],[114,84],[102,94],[62,94]], (x, y) => {
    const nx = (x - 82) / 32;
    const fin = ((x % 6 === 0) && y > 86) ? -0.18 : 0;
    return dRamp(metal, x, y, 0.36 - nx * 0.24 + fin + (y === 84 ? 0.28 : 0));
  });
  // Top emitter bevel rim
  poly([[46,80],[118,80],[114,85],[50,85]], (x, y) => {
    const nx = (x - 82) / 36;
    return dRamp(metal, x, y, y === 80 ? (0.72 - nx * 0.25) : (0.45 - nx * 0.25));
  });
  saveBase();

  // 3D cube vertices & faces for sharp rotating hologram cube
  const cubeVerts = [
    [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
    [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1]
  ];
  const cubeEdges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  const cubeFaces = [
    [0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,4,7,3],[1,2,6,5]
  ];

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 2) * 2);

    // Pulsing pink indicator core on column
    curKind = 1;
    const ledWave = 0.5 + 0.5 * Math.sin(ang * 2);
    rect(78, 102, 8, 14, metal[0]);
    rect(79, 103, 6, 12, (x, y) => {
      const d = Math.abs(y - 109) / 6;
      return dRamp(pink, x, y, clamp(0.32 + ledWave * 0.65 - d * 0.35, 0, 1));
    });
    // Cast subtle pink bounce onto column edges
    for (let y = 100; y <= 118; y++) {
      const f = (1 - Math.abs(y - 109) / 10) * ledWave * 0.28;
      if (f > 0.02) {
        pxGlow(77, y, pink[4], f); pxGlow(86, y, pink[4], f);
        pxGlow(76, y, pink[3], f * 0.6); pxGlow(87, y, pink[3], f * 0.6);
      }
    }

    // Emitter projector lens slot
    curKind = 2;
    rect(55, 77, 54, 4, (x, y) => {
      const cx = Math.abs(x - 82) / 27;
      return dRamp(cyan, x, y, clamp(0.95 - cx * 0.45 - (y === 80 ? 0.22 : 0), 0.35, 1));
    });
    rect(66, 77, 32, 2, cyan[6]);
    // Main translucent hologram frame (x=26..138, y=fy0..fy1)
    const fy0 = 20 + bob, fy1 = 70 + bob;
    for (let y = fy1 + 1; y <= 76; y++) {
      const u = (y - fy1) / (76 - fy1);
      const half = Math.round(lerp(52, 27, u));
      for (let x = 82 - half; x <= 82 + half; x++) {
        const edge = Math.abs(x - 82) / half;
        const ray = Math.abs(((x - 82) * 0.35) % 6) < 2.2;
        if (edge > 0.94 || (ray && ((x + y + t) & 1) === 0 && bayer(x, y) < 0.72 - u * 0.1)) {
          pxIf(x, y, edge > 0.94 ? cyan[3] : (edge < 0.4 ? cyan[5] : cyan[4]));
        }
      }
    }

    // Main translucent hologram frame (x=24..140, y=fy0..fy1)
    const fx0 = 26, fx1 = 138;
    const scanY = fy1 - ((t * 2) % (fy1 - fy0));
    const scanY2 = fy1 - (((t * 2) + 26) % (fy1 - fy0));
    for (let y = fy0 + 2; y <= fy1 - 2; y++) {
      const dScan = Math.min(Math.abs(y - scanY), Math.abs(y - (scanY - (fy1 - fy0))), Math.abs(y - (scanY + (fy1 - fy0))));
      const dScan2 = Math.abs(y - scanY2);
      const scanBoost = dScan < 2 ? 0.45 : (dScan < 5 ? 0.18 : (dScan2 < 1.2 ? 0.25 : 0));
      for (let x = fx0 + 2; x <= fx1 - 2; x++) {
        const dx = Math.abs(x - 82) / 56;
        const splitX = 82 + (y - (fy0 + fy1) * 0.5) * 0.55;
        const isPink = x > splitX + 6;
        const isBand = (y % 4 === 0);
        const gridLine = (x % 12 === 0 || y % 12 === 0);
        const edgeGlow = dx > 0.88 || y < fy0 + 5 || y > fy1 - 5;
        if (dScan < 1.6 && ((x + t) & 1) === 0) {
          px(x, y, isPink ? pink[6] : cyan[6]);
          continue;
        }
        if (edgeGlow || isBand || (gridLine && ((x + y) & 1) === 0)) {
          const v = clamp(0.18 + (edgeGlow ? 0.22 : 0) + (isBand ? 0.10 : 0) + scanBoost + (dx > 0.94 ? 0.16 : 0), 0, 1);
          if (((x + y) & 1) === 0 || edgeGlow || dScan < 4) {
            px(x, y, dRamp(isPink ? pink : cyan, x, y, v, 0.25));
          }
        } else if (scanBoost > 0 && ((x + y) & 1) === 0) {
          px(x, y, dRamp(isPink ? pink : cyan, x, y, 0.35 + scanBoost));
        } else if ((x + y * 3) % 7 === 0) {
          px(x, y, isPink ? pink[0] : cyan[0]);
        }
      }
    }

    // Crisp side decorative signal bars (non-text abstract telemetry)
    for (let i = 0; i < 6; i++) {
      const len = 6 + ((i * 7 + Math.floor(t / 4)) % 12);
      rect(31, fy0 + 11 + i * 5, len, 2, i < 4 ? cyan[5] : pink[4]);
      const rlen = 6 + ((i * 5 + 3 + Math.floor(t / 5)) % 12);
      rect(133 - rlen, fy0 + 11 + i * 5, rlen, 2, i < 2 ? cyan[4] : pink[5]);
    }

    // Rotating 3D shaded geometric hologram cube inside frame
    const ry = ang;
    const rx = 0.48 + Math.sin(ang) * 0.18;
    const crx = Math.cos(rx), srx = Math.sin(rx);
    const cry = Math.cos(ry), sry = Math.sin(ry);
    const hcx = 82, hcy = (fy0 + fy1) * 0.5;
    const scale = 15.5;
    const proj = cubeVerts.map(([vx, vy, vz]) => {
      const x1 = vx * cry + vz * sry;
      const z1 = -vx * sry + vz * cry;
      const y2 = vy * crx - z1 * srx;
      const z2 = vy * srx + z1 * crx;
      const persp = 4.2 / (4.2 - z2 * 0.45);
      return [hcx + x1 * scale * persp, hcy + y2 * scale * persp, z2, x1, y2];
    });
    // Sort visible faces back to front
    const faces = cubeFaces.map((f, fi) => {
      const p0 = proj[f[0]], p1 = proj[f[1]], p2 = proj[f[2]], p3 = proj[f[3]];
      const ax = p1[0] - p0[0], ay = p1[1] - p0[1];
      const bx = p2[0] - p0[0], by = p2[1] - p0[1];
      const cross = ax * by - ay * bx;
      const zAvg = (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25;
      return { f, cross, zAvg, fi };
    }).filter(o => o.cross > 0).sort((a, b) => a.zAvg - b.zAvg);

    // Clear high-contrast backing disk behind cube so rotating facets read sharply
    ellipse(hcx, hcy, 26, 20, (x, y, nx, ny, d) => d < 0.92 && ((x + y) & 1) === 0 ? hex("#122645") : 0);
    for (const face of faces) {
      const pts = face.f.map(i => [proj[i][0], proj[i][1]]);
      const usePink = (face.fi === 2 || face.fi === 5);
      const bright = clamp(0.32 + face.zAvg * 0.30 + (face.fi === 0 ? 0.25 : 0), 0.18, 0.85);
      poly(pts, (x, y) => {
        const sl = ((y + t) % 3 === 0) ? 0.16 : 0;
        const grad = (y - hcy) / 28;
        return dRamp(usePink ? pink : cyan, x, y, clamp(bright + sl - grad * 0.25, 0.15, 0.92), 0.35);
      });
    }
    // Crisp glowing cube wireframe edges
    for (const [a, b] of cubeEdges) {
      const pa = proj[a], pb = proj[b];
      const front = (pa[2] + pb[2]) > 0;
      line(pa[0], pa[1], pb[0], pb[1], front ? cyan[6] : cyan[3], 0);
    }
    // Sparkling vertices
    for (const p of proj) {
      if (p[2] > 0.2) { px(p[0], p[1], pink[6]); }
    }

    // Outer neon split-cyan/magenta billboard bezel frame
    const topBar = (x) => x < 82 ? cyan[4] : pink[4];
    const botBar = (x) => x < 82 ? pink[3] : cyan[3];
    rect(fx0 + 4, fy0, fx1 - fx0 - 8, 3, (x, y) => y === fy0 + 1 ? (x < 82 ? cyan[6] : pink[6]) : topBar(x));
    rect(fx0 + 4, fy1 - 2, fx1 - fx0 - 8, 3, (x, y) => y === fy1 - 1 ? (x < 82 ? pink[6] : cyan[6]) : botBar(x));
    rect(fx0, fy0 + 4, 3, fy1 - fy0 - 8, (x, y) => x === fx0 + 1 ? cyan[6] : cyan[4]);
    rect(fx1 - 2, fy0 + 4, 3, fy1 - fy0 - 8, (x, y) => x === fx1 - 1 ? pink[6] : pink[4]);
    // Thick armored sci-fi corner L-brackets
    [[fx0-1,fy0-1,1,1,cyan],[fx1+1,fy0-1,-1,1,pink],[fx0-1,fy1+1,1,-1,pink],[fx1+1,fy1+1,-1,-1,cyan]].forEach(([cx,cy,sx,sy,rmp]) => {
      for (let k = 0; k <= 12; k++) {
        px(cx + k * sx, cy, rmp[5]); px(cx + k * sx, cy + sy, rmp[3]);
        px(cx, cy + k * sy, rmp[5]); px(cx + sx, cy + k * sy, rmp[3]);
      }
      px(cx + sx, cy + sy, rmp[6]);
      px(cx, cy, rmp[6]);
    });
    // Tiny floating hologram sparks rising off corners
    for (let i = 0; i < 6; i++) {
      const u = ((t / N) + i / 6) % 1;
      const sx = Math.round(fx0 + 12 + i * 20 + Math.sin(u * Math.PI * 2 + i) * 3);
      const sy = Math.round(fy0 - 2 - u * 8);
      if (sy >= MIN && sy <= fy0 - 1) px(sx, sy, i % 2 ? pink[6] : cyan[6]);
    }

    selOutAuto(2, 0.72, 0.45, darkInk);
    return canvas;
  };
})();
return holo_billboard_pole_hi;
},
function(){
const cyber_neon_lamp_hi = (() => {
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

const metal = makeRamp(["#11101d", "#1d1d30", "#2c2f48", "#424869", "#606a90", "#8996bf", "#bdc8e6", "#ebf0ff"]);
  const cyan = makeRamp(["#0f2d4f", "#145d8c", "#1b97cc", "#3ed0f5", "#96edff", "#defbff", "#ffffff"]);
  const pink = makeRamp(["#4f1038", "#8f195d", "#d42b88", "#ff5eb4", "#ff9ed4", "#ffd9f0", "#fff5fa"]);
  const darkInk = hex("#100e1c");

  curKind = 1;
  // Grounded smart base plinth (no road)
  poly([[26,149],[68,149],[61,137],[33,137]], (x, y) => {
    const nx = (x - 47) / 21;
    return dRamp(metal, x, y, 0.34 - nx * 0.24 + (y === 137 ? 0.24 : 0));
  });
  rect(25, 148, 44, 4, (x, y) => dRamp(metal, x, y, y === 151 ? 0.08 : (x < 46 ? 0.34 : 0.20)));
  rect(35, 126, 24, 12, (x, y) => {
    const nx = (x - 47) / 12;
    return dRamp(metal, x, y, 0.32 - nx * 0.26 + (y === 126 ? 0.16 : 0));
  });
  // Main lower obsidian smart column (slight crisp taper)
  for (let y = 74; y <= 126; y++) {
    const t = (y - 74) / 52;
    const xL = Math.round(lerp(36, 37, t));
    const xR = Math.round(lerp(56, 57, t));
    const seam = (y === 90 || y === 108) ? -0.22 : (y === 91 || y === 109 ? 0.14 : 0);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - (xL + xR) * 0.5) / ((xR - xL) * 0.5);
      const spec = Math.pow(clamp(1 - Math.abs(nx + 0.5) * 3.5, 0, 1), 2) * 0.24;
      const g = (snoise(x * 0.5, y * 0.12) - 0.5) * 0.07;
      px(x, y, dRamp(metal, x, y, 0.28 - nx * 0.22 + spec + seam + g));
    }
  }
  // Angled elbow knee & upper diagonal boom
  poly([[35,76],[57,76],[71,44],[50,38]], (x, y) => {
    const f = ((x - 35) * 0.4 - (y - 76) * 0.25) / 24;
    const edge = (y > 73 || x > 68) ? -0.14 : 0;
    return dRamp(metal, x, y, 0.30 + (f < 0.25 ? 0.26 : -f * 0.12) + edge + (snoise(x*0.3,y*0.3)-0.5)*0.08);
  });
  // Mechanical pivot collar joint
  ellipse(46, 75, 11, 6, (x, y, nx, ny) => dRamp(metal, x, y, 0.36 - ny * 0.25 - nx * 0.18));
  ring(46, 75, 6, 3, 1.5, metal[1]);
  px(44, 74, metal[6]);
  // Upper sleek bend into cantilevered luminaire head
  poly([[50,41],[69,46],[93,22],[79,14]], (x, y) => {
    const along = ((x - 50) + (46 - y)) / 65;
    return dRamp(metal, x, y, 0.36 - (y - (28 - (x - 50) * 0.45)) * 0.02 + along * 0.06);
  });
  // Heavy sleek cantilevered head hood with cooling fins
  poly([[74,14],[132,14],[138,26],[78,31]], (x, y) => {
    if (y <= 16) return dRamp(metal, x, y, 0.68 - (x - 74) * 0.004);
    if (y <= 21) return dRamp(metal, x, y, 0.42 - (x - 74) * 0.003);
    return dRamp(metal, x, y, 0.24 - (y - 21) * 0.02);
  });
  // Top radiator ribs
  for (let x = 84; x <= 122; x += 6) {
    rect(x, 12, 3, 3, (px0, py0) => py0 === 12 ? metal[6] : metal[3]);
  }
  // Underside reflector lip
  rect(81, 29, 54, 3, metal[1]);
  // Side bolts
  [[39,93],[39,111],[57,49],[82,19],[126,19]].forEach(([bx, by]) => {
    px(bx, by, metal[6]); px(bx + 1, by + 1, metal[0]);
  });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const breath = 0.5 + 0.5 * Math.sin(ang * 2);

    // Thin pulsing magenta neon side strip travelling bottom -> top
    const pathPts = [];
    for (let y = 123; y >= 75; y--) pathPts.push([46, y]);
    for (let i = 1; i <= 32; i++) {
      const u = i / 32;
      pathPts.push([Math.round(lerp(46, 61, u)), Math.round(lerp(75, 42, u))]);
    }
    for (let i = 1; i <= 26; i++) {
      const u = i / 26;
      pathPts.push([Math.round(lerp(61, 84, u)), Math.round(lerp(42, 21, u))]);
    }
    const plen = pathPts.length;
    const pHead = (t / N) * plen;
    const pHead2 = ((t / N) * plen + plen * 0.5) % plen;
    curKind = 1;
    for (let i = 0; i < plen; i++) {
      const [sx, sy] = pathPts[i];
      let d1 = Math.abs(i - pHead); if (d1 > plen * 0.5) d1 = plen - d1;
      let d2 = Math.abs(i - pHead2); if (d2 > plen * 0.5) d2 = plen - d2;
      const d = Math.min(d1, d2);
      const val = clamp(1.0 - d / 16, 0.20, 1.0);
      const c = dRamp(pink, sx, sy, val, 0.2);
      px(sx, sy, c); px(sx + 1, sy, d < 6 ? pink[6] : dRamp(pink, sx + 1, sy, val * 0.85, 0.2));
      // Soft magenta bounce cast onto adjacent dark metal
      for (let ox = -4; ox <= 5; ox++) {
        if (ox === 0 || ox === 1) continue;
        const f = clamp((1 - Math.abs(ox - 0.5) / 5) * val * 0.42, 0, 0.5);
        pxGlow(sx + ox, sy, pink[4], f);
      }
    }

    // Glowing cyan LED bar under luminaire head
    curKind = 2;
    rect(82, 31, 52, 6, (x, y) => {
      const u = (x - 82) / 52;
      const center = 1 - Math.abs(u - 0.5) * 1.4;
      if (y === 31) return cyan[2];
      if (y === 32 || y === 33) return dRamp(cyan, x, y, clamp(0.76 + breath * 0.22 + center * 0.14, 0, 1));
      if (y === 34) return dRamp(cyan, x, y, clamp(0.62 + breath * 0.26, 0, 1));
      if (y === 35) return cyan[4];
      return (x % 3 === 0) ? cyan[3] : 0;
    });
    // Cast subtle cyan reflection on head bottom skirt
    for (let x = 78; x <= 136; x++) {
      pxGlow(x, 29, cyan[4], 0.35 + breath * 0.18);
      pxGlow(x, 28, cyan[3], 0.18 + breath * 0.10);
    }

    // Crisp translucent cyan light cone rays cascading downward (no road)
    for (let y = 37; y <= 98; y++) {
      const u = (y - 37) / 61;
      const xL = Math.round(lerp(82, 60, u));
      const xR = Math.round(lerp(133, 144, u));
      for (let x = xL; x <= xR; x++) {
        const edge = Math.min(x - xL, xR - x) / Math.max(1, (xR - xL) * 0.5);
        const ray = Math.sin((x - 104 + u * 24) * 0.42 + u * 1.5);
        const fade = (1 - u) * (1 - u * 0.45);
        const thresh = fade * (0.55 + breath * 0.22) * (0.45 + 0.55 * clamp(edge * 2.2, 0, 1));
        if (ray > 0.25 && bayer(x, y) < thresh) {
          const ci = u < 0.22 ? 5 : (u < 0.55 ? 4 : 3);
          px(x, y, cyan[ci]);
        }
      }
    }
    // Delicate drifting luminous dust motes inside beam
    for (let i = 0; i < 8; i++) {
      const u = ((t / N) * 1.0 + i * 0.13) % 1;
      const sy = Math.round(42 + u * 50);
      const sx = Math.round(104 - u * 10 + Math.sin(u * 9 + i * 2) * (10 + u * 16));
      if (sy >= 38 && sy <= 94) px(sx, sy, u < 0.5 ? cyan[6] : cyan[4]);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return cyber_neon_lamp_hi;
},
function(){
const hover_parking_dock_hi = (() => {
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

const metal = makeRamp(["#1a1829", "#2a2f46", "#424a68", "#5f698c", "#828fb3", "#a9b6d6", "#cfd9f0", "#eef3ff"]);
  const cyan = makeRamp(["#0f2d52", "#185b9c", "#2196e0", "#4bc7ff", "#a4e9ff", "#e0f9ff", "#ffffff"]);
  const green = makeRamp(["#0d3b22", "#14753d", "#29c462", "#7cf79f", "#d8ffe2"]);
  const darkInk = hex("#161426");

  curKind = 1;
    // Slightly tighter dock footprint so occupancy sits ~80%
  poly([[26,112],[138,112],[134,129],[30,129]], (x, y) => {
    const ny = (y - 112) / 17;
    const rib = ((x - 30) % 13 === 0) ? -0.18 : 0;
    return dRamp(metal, x, y, 0.34 - ny * 0.22 + rib + (snoise(x*0.2,y*0.2)-0.5)*0.08);
  });
  // Vent grates & front corner bumper lamps
  for (let x = 44; x <= 112; x += 13) {
    rect(x, 117, 9, 6, metal[0]);
    rect(x + 1, 118, 7, 2, metal[2]);
    rect(x + 1, 121, 7, 1, metal[1]);
  }
  rect(34, 118, 6, 4, cyan[3]); px(35, 118, cyan[5]);
  rect(124, 118, 6, 4, cyan[3]); px(125, 118, cyan[5]);

  // Main slanted landing ramp plate (3/4 perspective)
  poly([[44,54],[120,54],[138,112],[26,112]], (x, y) => {
    const v = (y - 54) / 58;
    const wHalf = lerp(38, 56, v);
    const u = (x - 82) / wHalf;
    const bevel = (y <= 56 || Math.abs(u) > 0.94) ? 0.22 : (y >= 110 ? -0.18 : 0);
    const tread = (Math.abs(u) < 0.62 && v > 0.14 && v < 0.88 && ((x + y) & 3) === 0) ? -0.07 : 0;
    const seam = (Math.abs(v - 0.35) < 0.015 || Math.abs(v - 0.68) < 0.015) ? -0.16 : 0;
    const tex = (snoise(x * 0.28, y * 0.28) - 0.5) * 0.08;
    return dRamp(metal, x, y, 0.56 - u * 0.14 - v * 0.10 + bevel + tread + seam + tex);
  });
  // Recessed center parking bay rails
  line(58, 62, 48, 104, metal[2], 0);
  line(59, 62, 49, 104, metal[6], 0);
  line(106, 62, 116, 104, metal[2], 0);
  line(107, 62, 117, 104, metal[6], 0);

  // Articulated charging arm stanchion mounted back-right
  poly([[98,52],[114,52],[112,60],[96,60]], (x, y) => dRamp(metal, x, y, y === 52 ? 0.68 : 0.32));
  capsule(106, 54, 117, 35, 3.5, (x, y, d) => dRamp(metal, x, y, 0.58 - d * 0.34));
  ellipse(117, 35, 4.5, 4.5, (x, y, nx, ny) => dRamp(metal, x, y, 0.52 - nx * 0.25 - ny * 0.25));
  capsule(117, 35, 96, 32, 3.0, (x, y, d) => dRamp(metal, x, y, 0.62 - d * 0.36));
  // Coiled charging cable hanging softly
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const cx = lerp(106, 114, u) + Math.sin(u * Math.PI) * 5;
    const cy = lerp(49, 36, u) + Math.sin(u * Math.PI) * 4;
    px(cx, cy, metal[1]); px(cx + 1, cy, metal[3]);
  }
  // Charging head clamp
  rrect(88, 29, 10, 7, 2, (x, y) => dRamp(metal, x, y, y === 29 ? 0.72 : (y > 33 ? 0.22 : 0.44)));

  // Twin side guide wall housings (drawn statically; glowing lights animated)
  function drawGuideBody(side) {
    const s = side;
    const xBot = s < 0 ? 26 : 138;
    const xTop = s < 0 ? 44 : 120;
    poly([
      [xBot, 104], [xBot + s * 8, 104], [xTop + s * 7, 50], [xTop, 50]
    ], (x, y) => {
      const top = y < 56 ? 0.22 : 0;
      const sideBias = s < 0 ? 0.08 : -0.10;
      return dRamp(metal, x, y, 0.42 + sideBias + top + (snoise(x*0.3,y*0.3)-0.5)*0.08);
    });
    rrect(xBot - (s < 0 ? 1 : 8), 94, 9, 15, 2, (x, y) => dRamp(metal, x, y, y < 97 ? 0.72 : 0.32));
    rrect(xTop - (s < 0 ? 1 : 7), 43, 8, 12, 2, (x, y) => dRamp(metal, x, y, y < 46 ? 0.72 : 0.36));
  }
  drawGuideBody(-1);
  drawGuideBody(1);
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;

    // Flowing recessed cyan chevron bay arrows marching back into dock
    const activePhase = (t / N) * 3;
    for (let r = 0; r < 3; r++) {
      const v = 0.26 + r * 0.24;
      const cy = Math.round(lerp(66, 98, (2 - r) / 2));
      const w = Math.round(lerp(20, 32, (2 - r) / 2));
      const wave = Math.cos((activePhase - r) * Math.PI * 2 / 3);
      const bright = wave > 0.35 ? 0.92 : (wave > -0.2 ? 0.56 : 0.28);
      for (let d = 0; d < 2; d++) {
        const col = dRamp(cyan, 82, cy + d, bright - d * 0.14);
        line(82 - w, cy + 7 + d, 82, cy - 2 + d, col, 1);
        line(82 + w, cy + 7 + d, 82, cy - 2 + d, col, 1);
      }
      // Subtle cyan deck spill
      if (bright > 0.7) {
        for (let k = -w; k <= w; k += 2) {
          const yy = cy - 2 + Math.abs(k) * 9 / w;
          pxGlow(82 + k, yy + 3, cyan[3], 0.25);
          pxGlow(82 + k, yy - 2, cyan[3], 0.22);
        }
      }
    }

    // Flowing blue guide pillar light strips heading front -> back
    [-1, 1].forEach((s) => {
      const xB = s < 0 ? 29 : 135;
      const xT = s < 0 ? 47 : 117;
      for (let k = 0; k < 6; k++) {
        const u = ((k / 6) + (t / N) * 2) % 1;
        const gx = lerp(xB, xT, u);
        const gy = lerp(100, 52, u);
        const val = u > 0.65 ? 0.92 : (u > 0.3 ? 0.68 : 0.42);
        const rad = u < 0.5 ? 2 : 1;
        rect(gx - rad, gy - 1, rad * 2 + 1, 3, (px0, py0) => dRamp(cyan, px0, py0, val));
        // Glow onto ramp edge
        for (let ox = 1; ox <= 5; ox++) {
          pxGlow(gx - s * ox, gy, cyan[3], (1 - ox / 6) * val * 0.45);
        }
      }
      // Front/back bollard corner blue tips
      const bTip = 0.55 + 0.4 * Math.sin(ang * 2);
      rect(xB - 2, 95, 4, 2, dRamp(cyan, xB, 95, bTip));
      rect(xT - 2, 44, 4, 2, dRamp(cyan, xT, 44, bTip));
    });

    // Blinking green charging beacon on arm tip
    const gPulse = (t % 24) < 10 ? 0.95 : ((t % 24) < 14 ? 0.55 : 0.16);
    curKind = 1;
    ellipse(89, 33, 3.2, 3.2, (x, y, nx, ny, d) => dRamp(green, x, y, clamp(gPulse - d * 0.25, 0.1, 1)));
    if (gPulse > 0.5) {
      curKind = 2;
      px(85, 33, green[3]); px(93, 33, green[3]);
      px(89, 29, green[3]); px(89, 37, green[3]);
      for (let r = 0; r < 4; r++) pxGlow(91 + r, 32, green[3], 0.35 * (1 - r / 4));
      curKind = 1;
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return hover_parking_dock_hi;
},
function(){
const cyber_vend_kiosk_hi = (() => {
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

const metal = makeRamp(["#151424", "#24283e", "#3a415e", "#5b6588", "#8895b8", "#b8c4de", "#dde6f5", "#f6f9ff"]);
  const glass = makeRamp(["#0e244c", "#164682", "#2278bf", "#4ab3eb", "#9ee3ff", "#e8f8ff"]);
  const pink = makeRamp(["#4a1034", "#9e1c62", "#e83e98", "#ff9cd4", "#ffe8f5"]);
  const botCols = [
    [makeRamp(["#164878","#2ca0f0","#a6e8ff"]), makeRamp(["#7a1848","#f04698","#ffc0e0"]), makeRamp(["#125838","#38d984","#b8ffd6"]), makeRamp(["#7a480e","#f5a628","#ffe69e"])],
    [makeRamp(["#7a1820","#f04850","#ffc0c2"]), makeRamp(["#125838","#38d984","#b8ffd6"]), makeRamp(["#164878","#2ca0f0","#a6e8ff"]), makeRamp(["#7a1848","#f04698","#ffc0e0"])],
    [makeRamp(["#7a480e","#f5a628","#ffe69e"]), makeRamp(["#164878","#2ca0f0","#a6e8ff"]), makeRamp(["#7a1820","#f04850","#ffc0c2"]), makeRamp(["#125838","#38d984","#b8ffd6"])]
  ];
  const darkInk = hex("#141022");

  curKind = 1;
  // Base stabilizer feet
  rect(42, 147, 20, 6, (x, y) => dRamp(metal, x, y, y === 152 ? 0.08 : 0.25));
  rect(102, 147, 20, 6, (x, y) => dRamp(metal, x, y, y === 152 ? 0.08 : 0.22));
  // Streamlined side aerodynamic silver armor fins
  poly([[32,36],[46,18],[118,18],[132,36],[132,146],[32,146]], (x, y) => {
    const nx = (x - 82) / 50;
    const curved = Math.pow(Math.max(0, 1 - Math.abs(nx)), 0.6);
    const bevel = y < 23 ? 0.22 : (y > 140 ? -0.18 : 0);
    return dRamp(metal, x, y, 0.26 + curved * 0.42 - nx * 0.16 + bevel + (snoise(x*0.25,y*0.18)-0.5)*0.07);
  });
  // Dark aerodynamic crown cap
  rrect(44, 15, 76, 15, 5, (x, y) => {
    const nx = (x - 82) / 38;
    return dRamp(metal, x, y, (y < 19 ? 0.56 : 0.22) - nx * 0.14);
  });
  // Glowing crown accent strip
  rect(56, 22, 52, 3, (x, y) => dRamp(glass, x, y, 0.68 - Math.abs(x - 82) / 60));

  // Main black inner front bezel housing
  rrect(43, 30, 78, 114, 4, (x, y) => dRamp(metal, x, y, (y === 30 ? 0.34 : 0.12) + (x < 46 ? 0.12 : 0)));
  // Vertical brushed silver side trim armor ribs
  rect(35, 38, 9, 102, (x, y) => {
    const groove = (y % 18 === 0) ? -0.22 : 0;
    return dRamp(metal, x, y, 0.45 + (x - 35) * 0.04 + groove);
  });
  rect(120, 38, 9, 102, (x, y) => {
    const groove = (y % 18 === 0) ? -0.22 : 0;
    return dRamp(metal, x, y, 0.36 - (x - 120) * 0.03 + groove);
  });
  // Inner lit blue refrigerated bay behind bottles
  rrect(48, 35, 62, 69, 2, (x, y) => {
    const v = (y - 35) / 69;
    const h = Math.abs(x - 79) / 31;
    return dRamp(glass, x, y, 0.44 - v * 0.24 - h * 0.16);
  });
  // 3 shelves of shaded glowing beverage bottles
  const shelfY = [54, 76, 98];
  for (let r = 0; r < 3; r++) {
    const sy = shelfY[r];
    // Shelf ledge with bright front lip
    rect(50, sy, 58, 3, (x, y) => y === sy ? glass[4] : metal[1]);
    for (let b = 0; b < 4; b++) {
      const bx = 54 + b * 13;
      const ramp = botCols[r][b];
      // Bottle neck & cap
      rect(bx + 3, sy - 15, 3, 2, metal[6]);
      rect(bx + 3, sy - 13, 3, 2, ramp[1]);
      // Rounded bottle body with specular glint
      rrect(bx + 1, sy - 11, 7, 11, 1, (x, y) => {
        const lx = x - (bx + 1);
        if (lx === 1 && y < sy - 2) return ramp[2];
        if (lx >= 5) return ramp[0];
        if (y === sy - 7 || y === sy - 6) return mixC(ramp[1], metal[7], 0.45);
        return ramp[1];
      });
      px(bx + 2, sy - 9, metal[7]);
    }
  }
  // Right-side touch selector column inside bezel
  rrect(111, 35, 7, 69, 1, metal[0]);
  for (let i = 0; i < 6; i++) {
    rect(112, 41 + i * 10, 5, 5, (x, y) => (i % 2 === 0) ? glass[4] : pink[3]);
    px(113, 42 + i * 10, metal[7]);
  }
  // Card/coin NFC tap pad on lower-right bezel
  rrect(108, 111, 10, 14, 1, metal[2]);
  ellipse(113, 116, 2.5, 2.5, glass[4]);
  // Bottom dispensing flap cavity
  rrect(50, 111, 53, 25, 2, (x, y) => dRamp(metal, x, y, y < 114 ? 0.04 : (y < 128 ? 0.10 : 0.06)));
  // Inner hinged dark flap edge
  rect(52, 113, 49, 14, (x, y) => dRamp(metal, x, y, 0.16 + (y === 126 ? 0.24 : 0)));
  // Tiny rivets on outer housing
  [[37,42],[37,134],[126,42],[126,134]].forEach(([rx, ry]) => { px(rx, ry, metal[6]); px(rx + 1, ry + 1, metal[1]); });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;

    // Sweeping diagonal white glass scan reflection up & down
    const ping = Math.abs(((t / N) * 2) - 1);
    const scanY = lerp(39, 98, ping);
    for (let y = 35; y < 104; y++) {
      for (let x = 48; x < 110; x++) {
        const d = Math.abs((y - scanY) + (x - 79) * 0.16);
        if (d < 1.8) {
          pxBlend(x, y, hex("#f4fcff"), 0.85);
        } else if (d < 4.5) {
          pxBlend(x, y, glass[5], 0.42);
        } else if (d < 8.5) {
          pxBlend(x, y, glass[4], 0.20);
        }
        // Static faint diagonal specular glass sheen
        const sd = Math.abs((x - 48) * 0.85 + (y - 35) - 24);
        if (sd < 4 && ((x + y) & 1) === 0) pxBlend(x, y, glass[5], 0.22);
      }
    }

    // Softly pulsing magenta LED strip above dispensing slot
    const pWave = 0.5 + 0.5 * Math.sin(ang * 2);
    rect(53, 108, 47, 3, (x, y) => {
      const cx = Math.abs(x - 76) / 24;
      return dRamp(pink, x, y, clamp(0.26 + pWave * 0.72 - cx * 0.28, 0.12, 1));
    });
    // Cast magenta light glow into dispensing cavity & down bezel
    for (let y = 111; y <= 130; y++) {
      const f = clamp((1 - (y - 111) / 20) * (0.18 + pWave * 0.42), 0, 0.6);
      for (let x = 52; x <= 101; x++) pxGlow(x, y, pink[2], f);
    }

    // Gentle twinkle on top button strip & NFC indicator
    if ((t % 16) < 8) px(113, 116, hex("#ffffff"));
    px(113, 121, (t % 24) < 12 ? glass[4] : glass[1]);

    selOutAuto(2, 0.70, 0.42, darkInk);
    return canvas;
  };
})();
return cyber_vend_kiosk_hi;
},
function(){
const plasma_barrier_gate_hi = (() => {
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

const metal = makeRamp(["#151422", "#262a3d", "#3c4360", "#5b6588", "#8492b8", "#b4c1de", "#dfe8f7"]);
  const cyan = makeRamp(["#0f2d52", "#16629c", "#22a8e8", "#66e2ff", "#c4f8ff", "#ffffff"]);
  const red = makeRamp(["#420d18", "#821826", "#cf2a36", "#ff6660", "#ffc4be", "#fff2f0"]);
  const yellow = makeRamp(["#59380c", "#c98b18", "#ffcf48"]);
  const darkInk = hex("#141122");

  curKind = 1;
  function drawBollard(cx, isLeft) {
    const dir = isLeft ? 1 : -1;
    // Heavy stepped base collar (no floor)
    poly([[cx - 17, 134], [cx + 17, 134], [cx + 14, 121], [cx - 14, 121]], (x, y) => {
      const nx = (x - cx) / 16;
      return dRamp(metal, x, y, 0.34 - nx * 0.24 + (y === 121 ? 0.24 : (y > 130 ? -0.14 : 0)));
    });
    rect(cx - 18, 133, 36, 4, (x, y) => dRamp(metal, x, y, y === 136 ? 0.08 : 0.28));
    // Main armored cylindrical bollard body
    for (let y = 48; y <= 122; y++) {
      const rib = (y === 64 || y === 84 || y === 104) ? -0.22 : (y === 65 || y === 85 || y === 105 ? 0.14 : 0);
      for (let x = cx - 12; x <= cx + 12; x++) {
        const nx = (x - cx) / 12;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const hazard = (y >= 111 && y <= 118);
        if (hazard) {
          const st = ((x + y) >> 2) & 1;
          px(x, y, st ? dRamp(yellow, x, y, 0.45 + nz * 0.4) : metal[1]);
        } else {
          const spec = Math.pow(clamp(1 - Math.abs(nx + 0.4) * 3.2, 0, 1), 2) * 0.24;
          px(x, y, dRamp(metal, x, y, 0.22 + nz * 0.36 - nx * 0.22 + spec + rib + (snoise(x*0.5,y*0.2)-0.5)*0.07));
        }
      }
    }
    // Outer bolts
    [54, 74, 94].forEach(by => {
      px(cx - dir * 8, by, metal[6]); px(cx - dir * 7, by + 1, metal[1]);
    });
    // Three inward-facing plasma emitter nozzles with copper/cyan coils
    [58, 80, 102].forEach(ny => {
      const nx0 = isLeft ? cx + 11 : cx - 20;
      rrect(nx0, ny - 6, 9, 12, 2, (x, y) => {
        const dy = Math.abs(y - ny) / 6;
        return dRamp(metal, x, y, 0.56 - dy * 0.32 + (x === nx0 + (isLeft ? 8 : 0) ? -0.15 : 0));
      });
      // Glowing coil aperture ring
      const ax = isLeft ? nx0 + 8 : nx0;
      rect(ax - (isLeft ? 1 : 0), ny - 4, 2, 8, (x, y) => Math.abs(y - ny) < 3 ? cyan[4] : cyan[2]);
    });
    // Top lamp collar housing
    poly([[cx - 14, 48],[cx + 14, 48],[cx + 11, 41],[cx - 11, 41]], (x, y) => {
      const nx = (x - cx) / 14;
      return dRamp(metal, x, y, 0.42 - nx * 0.24 + (y === 41 ? 0.22 : 0));
    });
  }
  drawBollard(28, true);
  drawBollard(136, false);
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;

    // Alternating blinking red top warning beacons
    [28, 136].forEach((cx, idx) => {
      const phase = ((t + idx * 24) % 48) / 48;
      const on = phase < 0.45 ? 1.0 : (phase < 0.58 ? 0.52 : 0.16);
      curKind = 1;
      ellipse(cx, 35, 9, 7.5, (x, y, nx, ny, d) => {
        if (y > 41) return 0;
        const spec = (nx < -0.18 && ny < -0.18) ? 0.36 : 0;
        return dRamp(red, x, y, clamp(on * (0.85 - d * 0.42) + spec, 0.08, 1));
      });
      if (on > 0.7) {
        px(cx - 3, 32, red[5]);
        // Red sheen cast on metal collar
        for (let x = cx - 12; x <= cx + 12; x++) pxGlow(x, 42, red[3], 0.42 * (1 - Math.abs(x - cx) / 13));
        // Subtle crisp star rays
        curKind = 2;
        [[0,-1],[1,0],[-1,0],[0.7,-0.7],[-0.7,-0.7]].forEach(([dx, dy]) => {
          for (let r = 9; r <= 12; r++) {
            px(cx + dx * r, 35 + dy * r, r < 11 ? red[4] : red[2]);
          }
        });
      }
    });

    // Three crackling horizontal cyan plasma energy beams
    curKind = 2;
    [58, 80, 102].forEach((by, bi) => {
      const dir = bi === 1 ? -1 : 1;
      const p1 = 46 + ((((t * 3 * dir + bi * 23) % 72) + 72) % 72);
      const p2 = 46 + ((((t * 3 * dir + bi * 23 + 36) % 72) + 72) % 72);
      for (let x = 46; x <= 118; x++) {
        const w1 = Math.sin(x * 0.24 + t * 0.85 + bi * 2.1);
        const w2 = Math.sin(x * 0.55 - t * 1.4 + bi * 1.3);
        const jit = Math.round(w1 * 1.6 + w2 * 0.8);
        const pulse = Math.min(Math.abs(x - p1), Math.abs(x - p2));
        const boost = pulse < 5 ? 0.35 : 0;
        const flick = ((t + bi * 5 + x) % 7 === 0) ? -0.16 : 0;
        const cy = by + jit;
        // Core + bloom halo
        for (let oy = -4; oy <= 4; oy++) {
          const ad = Math.abs(oy);
          if (ad === 0) px(x, cy + oy, boost > 0 ? cyan[5] : cyan[4]);
          else if (ad === 1) px(x, cy + oy, boost > 0 ? cyan[4] : dRamp(cyan, x, cy + oy, clamp(0.76 + flick, 0.35, 1)));
          else if (ad === 2 && ((x + t + bi) % 2 === 0 || boost > 0)) px(x, cy + oy, cyan[2]);
          else if (ad >= 3 && boost > 0 && ((x + oy + t) & 1) === 0) px(x, cy + oy, cyan[1]);
        }
        // Cast cyan bounce onto nozzles
        if (x < 52) pxGlow(x - 4, cy, cyan[4], 0.32);
        if (x > 112) pxGlow(x + 4, cy, cyan[4], 0.32);
      }
      // Travelling bright plasma spark packets
      [p1, p2].forEach(sp => {
        ellipse(sp, by, 4, 3, (x, y, nx, ny, d) => d < 0.45 ? cyan[5] : cyan[3]);
      });
      // Occasional tiny jagged electric fork leaping off beam
      const fx = 52 + ((t * 17 + bi * 29) % 58);
      const fyDir = ((t + bi) & 1) ? -1 : 1;
      line(fx, by, fx + 4, by + fyDir * 5, cyan[4], 0);
      line(fx + 4, by + fyDir * 5, fx + 9, by + fyDir * 2, cyan[5], 0);
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return plasma_barrier_gate_hi;
},
function(){
const drone_landing_pad_hi = (() => {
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

const metal = makeRamp(["#171626", "#25293e", "#3a405a", "#566080", "#7b87ab", "#a4b2d4", "#cdd8ef", "#edf3ff"]);
  const cyan = makeRamp(["#0f2b4a", "#175a8e", "#22a0dc", "#5cdbff", "#baf4ff", "#f0feff"]);
  const amber = makeRamp(["#5c350a", "#c97d16", "#ffcf48", "#fff3ba"]);
  const darkInk = hex("#141224");

  const cx = 82, cy = 78;
  const rx = 64, ry = 40;

  curKind = 1;
  // Thick metallic circular drum pedestal skirt
  for (let y = cy; y <= cy + 20; y++) {
    const t = (y - cy) / 20;
    const curRy = ry + 1;
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1) continue;
      const edgeY = cy + Math.sqrt(Math.max(0, 1 - nx * nx)) * curRy;
      if (y < edgeY - 1 || y > edgeY + 19) continue;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      const rib = (Math.abs(nx * 10 - Math.round(nx * 10)) < 0.08 && y > edgeY + 3 && y < edgeY + 16) ? -0.22 : 0;
      const vent = (y > edgeY + 7 && y < edgeY + 13 && Math.abs((x - cx) % 14) < 5 && Math.abs(nx) < 0.78);
      if (vent) { px(x, y, metal[0]); continue; }
      const bevel = y < edgeY + 2 ? 0.16 : (y > edgeY + 16 ? -0.20 : 0);
      px(x, y, dRamp(metal, x, y, 0.16 + nz * 0.28 - nx * 0.16 + rib + bevel));
    }
  }
  // Flat dark-slate armored landing platform deck (3/4 ellipse)
  ellipse(cx, cy, rx, ry, (x, y, nx, ny, d) => {
    const bevel = d > 0.94 ? 0.22 : (d > 0.88 ? -0.18 : 0);
    const angle = Math.atan2(ny, nx);
    const radial = (Math.abs(Math.sin(angle * 4)) < 0.03 && d > 0.35 && d < 0.92) ? -0.14 : 0;
    const tread = (((x + y) % 5 === 0) && d < 0.88 && d > 0.2) ? -0.04 : 0;
    const tex = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
    return dRamp(metal, x, y, 0.42 - nx * 0.12 - ny * 0.16 + bevel + radial + tread + tex);
  });
  // Hazard yellow-black subtle notch markers along rim
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const mx = cx + Math.cos(a) * rx * 0.91;
    const my = cy + Math.sin(a) * ry * 0.91;
    if (i % 4 === 0) {
      ellipse(mx, my, 3, 2, amber[2]);
    } else {
      px(mx, my, metal[5]);
    }
  }
  // Recessed corner beacon housing pods (4 corners around rim)
  const corners = [
    [cx - 49, cy - 22], [cx + 49, cy - 22],
    [cx - 52, cy + 25], [cx + 52, cy + 25]
  ];
  corners.forEach(([bx, by]) => {
    ellipse(bx, by + 3, 7, 4.5, metal[1]);
    ellipse(bx, by, 6, 4, (x, y, nx, ny) => dRamp(metal, x, y, 0.56 - nx * 0.22 - ny * 0.24));
  });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * 2;

    // Converging outer -> inner concentric cyan ripple rings
    curKind = 1;
    ellipse(cx, cy, rx * 0.82, ry * 0.82, (x, y, nx, ny, d) => {
      if (d > 1) return 0;
      const dist = Math.hypot(nx, ny);
      // Ripple wave traveling inward (dist decreases with time)
      const w1 = ((dist + phase) % 1);
      const waveVal = Math.pow(clamp(1 - Math.abs(w1 - 0.5) * 4.5, 0, 1), 1.6);
      const baseRing = (Math.abs(dist - 0.92) < 0.055 || Math.abs(dist - 0.62) < 0.05 || Math.abs(dist - 0.30) < 0.065);
      const cross = (Math.abs(nx) < 0.03 || Math.abs(ny) < 0.04) && dist > 0.14 && dist < 0.86;
      if (baseRing) {
        return dRamp(cyan, x, y, clamp(0.45 + waveVal * 0.55, 0.32, 1));
      }
      if (cross) {
        return dRamp(cyan, x, y, clamp(0.32 + waveVal * 0.42, 0.20, 0.9));
      }
      if (dist < 0.14) {
        const core = 0.72 + 0.25 * Math.sin(phase * Math.PI * 2);
        return dRamp(cyan, x, y, clamp(core - dist * 1.4, 0.4, 1));
      }
      if (waveVal > 0.35 && ((x + y) & 1) === 0) {
        return dRamp(cyan, x, y, waveVal * 0.58);
      }
      return 0;
    });

    // Sequential blinking corner guide beacons
    const active = Math.floor((t / N) * 8) % 4;
    corners.forEach(([bx, by], i) => {
      const dist = (i - active + 4) % 4;
      const bright = dist === 0 ? 1.0 : (dist === 1 ? 0.52 : 0.22);
      ellipse(bx, by - 2, 4.2, 3.0, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(bright - d * 0.25, 0.12, 1)));
      if (dist === 0) {
        curKind = 2;
        px(bx, by - 2, cyan[5]);
        px(bx - 1, by - 2, cyan[5]); px(bx + 1, by - 2, cyan[5]);
        px(bx, by - 5, cyan[4]);
        for (let oy = -6; oy <= 6; oy++) {
          for (let ox = -8; ox <= 8; ox++) {
            const d = Math.hypot(ox / 8, oy / 6);
            if (d < 1) pxGlow(bx + ox, by + oy, cyan[4], (1 - d) * 0.38);
          }
        }
        curKind = 1;
      }
    });

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return drone_landing_pad_hi;
},
function(){
const holo_wayfinder_pillar_hi = (() => {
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

const metal = makeRamp(["#151424", "#23273b", "#3a415c", "#5d678a", "#8a98bd", "#bac6e0", "#e2e9f7", "#f8faff"]);
  const cyan = makeRamp(["#0e2e52", "#17639e", "#24abe8", "#69e3ff", "#c4f7ff", "#f2feff"]);
  const darkInk = hex("#131122");

  curKind = 1;
  // Grounded stepped rectangular base plinth
  poly([[52,150],[112,150],[105,137],[59,137]], (x, y) => {
    const nx = (x - 82) / 30;
    return dRamp(metal, x, y, 0.34 - nx * 0.24 + (y === 137 ? 0.26 : (y > 146 ? -0.14 : 0)));
  });
  rect(51, 149, 62, 4, (x, y) => dRamp(metal, x, y, y === 152 ? 0.08 : (x < 82 ? 0.34 : 0.18)));

  // Tall rectilinear chamfered silver-and-black monolith body
  for (let y = 58; y <= 137; y++) {
    const taper = (y - 58) / 79;
    const xL = Math.round(lerp(64, 62, taper));
    const xR = Math.round(lerp(100, 102, taper));
    const panelSeam = (y === 74 || y === 106 || y === 126) ? -0.18 : (y === 75 || y === 107 ? 0.14 : 0);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - 82) / ((xR - xL) * 0.5);
      // Center obsidian sensor glass face
      if (x >= xL + 7 && x <= xR - 7 && y >= 66 && y <= 122) {
        const glassV = 0.08 + (y < 84 ? 0.12 : 0) + (((x + y) & 3) === 0 ? 0.04 : 0);
        const glint = Math.abs((x - xL) * 1.1 + (y - 66) - 20) < 3 ? 0.14 : 0;
        px(x, y, dRamp(metal, x, y, glassV + glint));
      } else {
        // Chamfered silver armor side rails
        const chamfer = (Math.abs(nx) > 0.85) ? (nx < 0 ? 0.16 : -0.16) : 0;
        px(x, y, dRamp(metal, x, y, 0.54 - nx * 0.24 + chamfer + panelSeam + (snoise(x*0.3,y*0.18)-0.5)*0.07));
      }
    }
  }
  // Top emitter collar & metallic rim
  poly([[58,53],[106,53],[102,60],[62,60]], (x, y) => {
    const nx = (x - 82) / 24;
    return dRamp(metal, x, y, y === 53 ? 0.72 - nx * 0.2 : 0.42 - nx * 0.24);
  });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 2) * 3);

    // Flowing side vertical light strips climbing upward
    curKind = 1;
    const pulseY = 132 - ((t * 2) % 68);
    for (let y = 64; y <= 132; y++) {
      let d = Math.abs(y - pulseY);
      if (d > 34) d = 68 - d;
      const v = clamp(0.95 - d / 16, 0.22, 1.0);
      const c = dRamp(cyan, 66, y, v);
      px(66, y, c); px(67, y, dRamp(cyan, 67, y, v * 0.78));
      px(97, y, dRamp(cyan, 97, y, v * 0.78)); px(98, y, c);
    }

    // Abstract non-text telemetry indicator bars inside front glass
    const scanBar = Math.floor((t / N) * 6);
    for (let i = 0; i < 6; i++) {
      const y = 74 + i * 8;
      const active = i === scanBar || i === (scanBar + 1) % 6;
      const w = 10 + ((i * 5) % 9);
      rect(73, y, w, 3, active ? cyan[4] : cyan[1]);
      if (active) rect(73, y, Math.min(w, 6), 1, cyan[5]);
    }

    // Top glowing projector lens aperture
    curKind = 2;
    ellipse(82, 52, 17, 4.5, (x, y, nx, ny, d) => dRamp(cyan, x, y, clamp(0.96 - d * 0.42, 0.38, 1)));
    // Soft upward projection cone
    for (let y = 39 + bob; y <= 50; y++) {
      const u = (50 - y) / 14;
      const half = Math.round(lerp(16, 30, u));
      for (let x = 82 - half; x <= 82 + half; x++) {
        if ((x + y + t) % 3 === 0 && bayer(x, y) < 0.78 - u * 0.2) {
          pxIf(x, y, u < 0.4 ? cyan[4] : cyan[2]);
        }
      }
    }

    // Hovering miniature tilted holo-map disc under arrow
    const my = 42 + bob;
    ring(82, my, 27, 7, 1.5, (x, y) => ((x + y) & 1) ? cyan[3] : cyan[4]);
    ellipse(82, my, 25, 6, (x, y, nx, ny, d) => {
      const grid = (Math.abs((x - 82) % 8) === 0 || Math.abs(y - my) === 2);
      if (grid && bayer(x, y) < 0.8) return cyan[3];
      return ((x + y) & 1) === 0 && d > 0.6 ? cyan[1] : 0;
    });

    // Crisp translucent 3D floating holographic right-pointing arrow icon
    const ay = 26 + bob;
    const arrowPts = [
      [56, ay - 6], [84, ay - 6], [84, ay - 13], [110, ay], [84, ay + 13], [84, ay + 6], [56, ay + 6]
    ];
    // Shaded bevel depth clone offset slightly down-left
    const depthPts = arrowPts.map(([px0, py0]) => [px0 - 2, py0 + 3]);
    poly(depthPts, (x, y) => ((x + y) & 1) === 0 ? cyan[1] : cyan[2]);
    // Main luminous holo arrow face with traveling shimmer & scanlines
    const shimX = 56 + ((t * 3) % 60);
    poly(arrowPts, (x, y) => {
      const dShim = Math.abs(x - shimX);
      const scan = (y + t) % 3 === 0;
      const border = Math.abs(y - ay) > 4.5 && x < 84;
      if (dShim < 4) return cyan[5];
      if (scan) return dRamp(cyan, x, y, 0.72 + (border ? 0.2 : 0));
      return ((x + y) & 1) === 0 ? dRamp(cyan, x, y, 0.56 + (x > 84 ? 0.16 : 0)) : cyan[2];
    });
    // Crisp glowing rim outline around arrow
    for (let i = 0; i < arrowPts.length; i++) {
      const a = arrowPts[i], b = arrowPts[(i + 1) % arrowPts.length];
      line(a[0], a[1], b[0], b[1], cyan[5], 0);
    }

    // Small floating data pin dots orbiting holo map
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI * 0.5;
      const ox = Math.round(82 + Math.cos(a) * 29);
      const oy = Math.round(my + Math.sin(a) * 7.5);
      px(ox, oy, cyan[5]); px(ox, oy - 1, cyan[4]);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return holo_wayfinder_pillar_hi;
},
function(){
const pneumatic_tube_post_hi = (() => {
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

const metal = makeRamp(["#171626", "#2a2f46", "#454e6e", "#697599", "#94a2c4", "#becbe6", "#e2ebf9", "#f8fbff"]);
  const glass = makeRamp(["#18365c", "#2d6ea3", "#64b2e6", "#b8e6ff", "#eefaff"]);
  const red = makeRamp(["#42101a", "#851828", "#cc2a3c", "#f7525e", "#ff9ea3", "#ffe8ea"]);
  const amber = makeRamp(["#59380c", "#c98b18", "#ffcf48", "#fff3ba"]);
  const darkInk = hex("#141224");

  curKind = 1;
  // Base receiver cabinet plinth
  poly([[50,150],[114,150],[108,131],[56,131]], (x, y) => {
    const nx = (x - 82) / 32;
    return dRamp(metal, x, y, 0.36 - nx * 0.24 + (y === 131 ? 0.28 : (y > 145 ? -0.16 : 0)));
  });
  rect(56, 122, 52, 10, (x, y) => {
    const nx = (x - 82) / 26;
    return dRamp(metal, x, y, 0.44 - nx * 0.26 + (y === 122 ? 0.2 : 0));
  });
  // Dark recessed receiving slot
  rrect(64, 134, 36, 10, 2, metal[0]);
  rect(66, 136, 32, 2, metal[2]);

  // Top domed silver cap
  ellipse(82, 28, 25, 13, (x, y, nx, ny) => {
    if (y > 32) return 0;
    const spec = Math.pow(clamp(1 - Math.hypot(nx + 0.35, ny + 0.35) * 1.4, 0, 1), 2) * 0.38;
    return dRamp(metal, x, y, 0.46 - nx * 0.20 - ny * 0.26 + spec);
  });
  rect(56, 28, 52, 9, (x, y) => {
    const nx = (x - 82) / 26;
    return dRamp(metal, x, y, 0.42 - nx * 0.26 + (y === 36 ? -0.16 : 0));
  });

  // Back side structural rails (behind tube)
  rect(60, 36, 5, 86, metal[2]);
  rect(99, 36, 5, 86, metal[1]);
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;

    // Back transparent glass cylinder interior shading
    for (let y = 37; y <= 121; y++) {
      for (let x = 65; x <= 99; x++) {
        const nx = (x - 82) / 17;
        const rim = Math.abs(nx) > 0.80;
        if (rim) px(x, y, dRamp(glass, x, y, nx < 0 ? 0.65 : 0.32));
        else if (((x + y) & 1) === 0) px(x, y, dRamp(glass, x, y, 0.14 + (nx < -0.2 ? 0.16 : 0)));
        else px(x, y, glass[0]);
      }
    }

    // Shift phase so capsule is clearly visible zooming in lower-mid tube at frame 0!
    const pt = (t + 10) % N;
    let capY = -999;
    if (pt <= 30) {
      const u = pt / 30;
      const e = 0.25 * u + 0.75 * u * u;
      capY = Math.round(lerp(132, 10, e));
    }
    if (capY > 14 && capY < 134) {
      // Motion trail rings behind fast capsule
      for (let tr = 1; tr <= 4; tr++) {
        const ty = capY + 24 + tr * 6;
        if (ty > 37 && ty < 121) {
          for (let x = 70; x <= 94; x++) {
            if (((x + ty + t) & 1) === 0 && Math.abs(x - 82) < 12 - tr) {
              px(x, ty, tr < 3 ? cyanMix(glass[4], red[3], 0.35) : glass[2]);
            }
          }
        }
      }
      // Red glossy capsule body clipped to inside tube (y=37..121)
      for (let dy = -16; dy <= 16; dy++) {
        const y = capY + dy;
        if (y < 37 || y > 121) continue;
        const capCurve = Math.abs(dy) > 10 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(dy) - 10) / 6.5, 2))) : 1;
        const halfW = Math.round(12 * capCurve);
        const isSealRing = Math.abs(dy) === 8;
        for (let x = 82 - halfW; x <= 82 + halfW; x++) {
          const nx = (x - 82) / Math.max(1, halfW);
          if (isSealRing) {
            px(x, y, dRamp(metal, x, y, 0.45 - nx * 0.28));
          } else {
            const spec = Math.pow(clamp(1 - Math.abs(nx + 0.38) * 3.0, 0, 1), 2) * 0.42;
            px(x, y, dRamp(red, x, y, 0.48 - nx * 0.28 + spec));
          }
        }
      }
    }

    // Front glass specular vertical reflection streaks (drawn over capsule)
    for (let y = 37; y <= 121; y++) {
      if (y % 4 !== 0) pxBlend(71, y, glass[4], 0.62);
      pxBlend(72, y, glass[3], 0.35);
      if ((y + 2) % 6 !== 0) pxBlend(93, y, glass[3], 0.28);
    }

    // Sleek bolted silver clamp rings across tube
    [54, 79, 104].forEach(ry => {
      rect(57, ry, 50, 5, (x, y) => {
        const nx = (x - 82) / 25;
        return dRamp(metal, x, y, (y === ry ? 0.72 : (y === ry + 4 ? 0.22 : 0.48)) - nx * 0.24);
      });
      px(61, ry + 2, metal[7]); px(102, ry + 2, metal[6]);
    });

    // Twin front silver structural outer frame columns
    rect(55, 36, 6, 87, (x, y) => dRamp(metal, x, y, x === 56 ? 0.72 : (x === 60 ? 0.22 : 0.46)));
    rect(103, 36, 6, 87, (x, y) => dRamp(metal, x, y, x === 104 ? 0.56 : (x === 108 ? 0.16 : 0.36)));

    // Dispatch status lamps (top arrival flashes at end of travel; bottom launch flashes at start)
    const topFlash = pt >= 26 && pt <= 35;
    const botFlash = pt <= 8 || pt >= 43;
    ellipse(82, 32, 4, 3, topFlash ? amber[3] : amber[1]);
    ellipse(82, 127, 4, 3, botFlash ? amber[3] : amber[1]);
    if (topFlash) { px(81, 31, hex("#ffffff")); pxGlow(82, 27, amber[2], 0.45); }
    if (botFlash) { px(81, 126, hex("#ffffff")); }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
  function cyanMix(a, b, t) { return mixC(a, b, t); }
})();
return pneumatic_tube_post_hi;
},
function(){
const airlock_blast_door_hi = (() => {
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

const hull = makeRamp(["#1a192a", "#32374f", "#565f7d", "#848ead", "#b5bed6", "#dce2f0", "#f5f8ff"]);
  const yellow = makeRamp(["#59380a", "#c48414", "#f0b826", "#ffe36e"]);
  const cyan = makeRamp(["#103460", "#1874ba", "#3ec2ff", "#a6ecff", "#efffff"]);
  const green = makeRamp(["#124f2c", "#2dc96c", "#9effc2"]);
  const red = makeRamp(["#521218", "#db303c", "#ff9e9e"]);
  const darkInk = hex("#141224");

  const cx = 82, cy = 82;
  // Helper: octagonal SDF (flat top/bottom/left/right)
  function octD(x, y, rad) {
    const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
    return Math.max(ax, ay, (ax + ay) * 0.7071) - rad;
  }

  curKind = 1;
  // Precompute static outer hull octagonal bulkhead + hazard bezel
  for (let y = 14; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const d = octD(x, y, 66);
      if (d > 0) continue;
      // Outer heavy white/grey beveled bulkhead frame
      if (d > -14) {
        const light = 0.56 - (x - cx) * 0.0022 - (y - cy) * 0.0028;
        const rim = d > -2 ? 0.16 : (d < -12 ? -0.18 : 0);
        const tex = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.06;
        // Panel seam grooves at cardinals
        const seam = (Math.abs(x - cx) === 0 || Math.abs(y - cy) === 0) && d < -3 && d > -12 ? -0.24 : 0;
        px(x, y, dRamp(hull, x, y, clamp(light + rim + tex + seam, 0.18, 0.96)));
      } else if (d > -23) {
        // Bold yellow & black diagonal hazard warning border ring
        const stripe = ((x + y) >> 3) & 1;
        const shade = 0.78 - (x - cx) * 0.0025 - (y - cy) * 0.0025;
        const innerBevel = d < -21 ? -0.22 : (d > -16 ? 0.12 : 0);
        if (stripe) {
          px(x, y, dRamp(yellow, x, y, clamp(shade + innerBevel, 0.22, 0.98)));
        } else {
          px(x, y, dRamp(hull, x, y, clamp(0.16 + innerBevel * 0.5, 0.04, 0.34)));
        }
      }
    }
  }
  // Recessed corner bolts around outer octagon
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI * 0.25;
    const bx = Math.round(cx + Math.cos(a) * 60);
    const by = Math.round(cy + Math.sin(a) * 60);
    ellipse(bx, by, 3, 3, hull[2]);
    px(bx - 1, by - 1, hull[6]);
  }
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;

    // Animation timeline: spin lock -> slide twin doors open -> reveal bright blue interior -> close
    let rot = 0, open = 0;
    if (t >= 4 && t < 16) rot = ((t - 4) / 12) * Math.PI * 0.5;
    else if (t >= 16 && t < 24) { rot = Math.PI * 0.5; open = smooth((t - 16) / 8); }
    else if (t >= 24 && t < 32) { rot = Math.PI * 0.5; open = 1; }
    else if (t >= 32 && t < 40) { rot = Math.PI * 0.5; open = 1 - smooth((t - 32) / 8); }
    else if (t >= 40) rot = (1 - (t - 40) / 8) * Math.PI * 0.5;
    const shift = Math.round(open * 20);

    // Bright cyan glowing interior chamber revealed inside doorway
    for (let y = 34; y <= 130; y++) {
      for (let x = 34; x <= 130; x++) {
        if (octD(x, y, 43) > 0) continue;
        const d = Math.hypot((x - cx) / 28, (y - cy) / 38);
        const rays = Math.abs((x - cx) % 10) < 2;
        const depth = clamp(0.95 - d * 0.62 + (rays ? 0.08 : 0), 0.16, 1.0);
        px(x, y, dRamp(cyan, x, y, depth));
      }
    }

    // Twin sliding heavy steel blast doors clipped inside doorway octagon
    for (let y = 34; y <= 130; y++) {
      for (let x = 34; x <= 130; x++) {
        if (octD(x, y, 43) > 0) continue;
        const leftDoor = x < cx - shift;
        const rightDoor = x >= cx + shift;
        if (!leftDoor && !rightDoor) continue;
        const localX = leftDoor ? (cx - shift - x) : (x - (cx + shift));
        const bevel = localX < 3 ? (localX === 0 ? 0.18 : -0.10) : 0;
        // Horizontal reinforcement armor ribs
        const rib = (Math.abs(y - 58) < 3 || Math.abs(y - 106) < 3) ? -0.16 : 0;
        const seam = (localX === 18 || Math.abs(y - cy) === 0) ? -0.18 : 0;
        const baseL = 0.52 - (x - cx) * 0.002 - (y - cy) * 0.003;
        // Subtle cyan glow reflected on inner door edges when open
        let c = dRamp(hull, x, y, clamp(baseL + bevel + rib + seam, 0.16, 0.90));
        if (open > 0.1 && localX < 6) {
          c = mixC(c, cyan[3], open * (1 - localX / 6) * 0.55);
        }
        // Interlocking tooth seam near center
        if (localX <= 1 && Math.abs(y - cy) > 16) c = hull[1];
        px(x, y, c);
      }
    }

    // Center rotating mechanical wheel lock disc (slides with left door)
    const lx = cx - shift;
    if (lx > 42) {
      ellipse(lx, cy, 17, 17, (x, y, nx, ny, d) => {
        if (octD(x, y, 43) > 0) return 0;
        const rim = d > 0.80 ? 0.18 : (d > 0.66 ? -0.22 : 0);
        return dRamp(hull, x, y, clamp(0.46 - nx * 0.22 - ny * 0.24 + rim, 0.12, 0.90));
      });
      // Rotating wheel spokes
      for (let k = 0; k < 4; k++) {
        const a = rot + k * Math.PI * 0.5;
        const sx = lx + Math.cos(a) * 14, sy = cy + Math.sin(a) * 14;
        line(lx, cy, sx, sy, hull[5], 1);
      }
      ellipse(lx, cy, 5, 5, (x, y, nx, ny) => dRamp(open > 0.2 ? cyan : red, x, y, 0.65 - nx * 0.2 - ny * 0.2));
      px(lx - 1, cy - 1, hex("#ffffff"));
    }

    // Top bulkhead status beacon
    const isUnlocked = open > 0.1;
    rrect(cx - 10, 21, 20, 6, 2, hull[0]);
    rect(cx - 8, 22, 16, 4, (x, y) => dRamp(isUnlocked ? green : red, x, y, 0.72 + (y === 22 ? 0.2 : 0)));

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return airlock_blast_door_hi;
},
function(){
const cyber_data_booth_hi = (() => {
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

const metal = makeRamp(["#151424", "#24283d", "#3d4462", "#5f698c", "#8a97bc", "#bcc8e3", "#e6eefb"]);
  const glass = makeRamp(["#0f2d52", "#175a8e", "#289ad4", "#72dcff", "#ccf5ff", "#f2fcff"]);
  const pink = makeRamp(["#52123c", "#9c1e66", "#ea3da0", "#ff9cd6", "#ffeaf5"]);
  const darkInk = hex("#131022");

  curKind = 1;
  // Hexagonal base pedestal platform
  poly([[32,134],[54,124],[110,124],[132,134],[114,149],[50,149]], (x, y) => {
    const nx = (x - 82) / 50;
    return dRamp(metal, x, y, (y > 138 ? 0.24 : 0.42) - nx * 0.16);
  });
  poly([[36,134],[56,125],[108,125],[128,134],[110,142],[54,142]], (x, y) => {
    const nx = (x - 82) / 46;
    return dRamp(metal, x, y, 0.48 - nx * 0.16 + (y === 125 ? 0.18 : 0));
  });
  // Back interior dark glass backdrop panes
  poly([[38,48],[60,40],[60,124],[38,132]], (x, y) => dRamp(glass, x, y, ((x + y) & 1) ? 0.16 : 0.26));
  poly([[60,40],[104,40],[104,124],[60,124]], (x, y) => dRamp(glass, x, y, ((x + y) & 1) ? 0.14 : 0.22));
  poly([[104,40],[126,48],[126,132],[104,124]], (x, y) => dRamp(glass, x, y, ((x + y) & 1) ? 0.12 : 0.20));

  // Inside black operation console pedestal
  rect(70, 92, 24, 38, (x, y) => dRamp(metal, x, y, 0.16 - (x - 82) * 0.01));
  poly([[58,88],[106,88],[99,98],[65,98]], (x, y) => dRamp(metal, x, y, y === 88 ? 0.42 : 0.24));
  // Subtle console illuminated pads (no text)
  [[68,91,glass[3]],[76,91,pink[3]],[84,91,glass[4]],[92,91,glass[2]]].forEach(([cx0,cy0,c]) => {
    rect(cx0, cy0, 5, 3, c);
  });
  // Back vertical structural mullions
  line(38, 48, 38, 132, metal[2], 1);
  line(60, 40, 60, 124, metal[1], 0);
  line(104, 40, 104, 124, metal[1], 0);
  line(126, 48, 126, 132, metal[2], 1);
  // Hexagonal roof cap body
  poly([[26,43],[52,24],[112,24],[138,43],[116,52],[48,52]], (x, y) => {
    const nx = (x - 82) / 56;
    return dRamp(metal, x, y, (y < 33 ? 0.56 : 0.28) - nx * 0.16);
  });
  // Top roof bevel cap
  poly([[40,28],[58,20],[106,20],[124,28],[106,36],[58,36]], (x, y) => {
    return dRamp(metal, x, y, 0.62 - (x - 82) * 0.004);
  });
  saveBase();

  return function(frame = 0) {
    loadBase();
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;

    // Flickering circular holographic comms screen floating inside booth
    const holoPulse = 0.5 + 0.5 * Math.sin(ang * 3);
    const hcx = 82, hcy = 68;
    ellipse(hcx, hcy, 19, 17, (x, y, nx, ny, d) => {
      const scan = ((y + t) % 3 === 0);
      if (d > 0.88) return dRamp(glass, x, y, clamp(0.65 + holoPulse * 0.3, 0, 1));
      if (scan) return dRamp(glass, x, y, clamp(0.45 + holoPulse * 0.25, 0, 1));
      return ((x + y) & 1) === 0 ? glass[1] : 0;
    });
    ring(hcx, hcy, 12, 11, 1.4, holoPulse > 0.4 ? glass[4] : glass[2]);
    ring(hcx, hcy, 6, 5.5, 1.0, pink[3]);
    // Animated non-text waveform pulse line inside hologram
    for (let dx = -13; dx <= 13; dx++) {
      const wy = Math.round(Math.sin(dx * 0.45 + t * 0.6) * (4 + holoPulse * 3));
      px(hcx + dx, hcy + wy, glass[5]);
      px(hcx + dx, hcy + wy + 1, pink[3]);
    }

    // Translucent diagonal specular sheen streaks on front glass panes
    for (let y = 50; y <= 128; y++) {
      if (y % 5 !== 0) pxBlend(45, y, glass[4], 0.35);
      if (y % 4 !== 0) pxBlend(119, y, glass[4], 0.32);
      const sd = Math.round((y - 50) * 0.4);
      if (sd < 18 && ((y + t) & 1) === 0) pxBlend(58 + sd, y, glass[4], 0.25);
    }

    // Front vertical glowing frame corner mullions
    line(48, 52, 48, 140, metal[4], 1);
    line(116, 52, 116, 140, metal[3], 1);
    for (let y = 56; y <= 132; y += 2) {
      px(48, y, holoPulse > 0.5 ? glass[4] : glass[2]);
      px(116, y, holoPulse > 0.5 ? glass[4] : glass[2]);
    }

    // Regular blinking magenta neon rim framing hexagonal roof
    const pOn = (t % 16) < 9 ? 1.0 : 0.42;
    const pCol = dRamp(pink, 82, 48, pOn);
    const pCore = pOn > 0.7 ? pink[4] : pink[2];
    line(27, 43, 48, 51, pCol, 1);
    line(48, 51, 116, 51, pCore, 1);
    line(116, 51, 137, 43, pCol, 1);
    line(27, 43, 52, 25, pCol, 0);
    line(137, 43, 112, 25, pCol, 0);
    // Cast subtle pink bounce onto roof cap edges
    if (pOn > 0.7) {
      for (let x = 48; x <= 116; x++) pxGlow(x, 48, pink[3], 0.38);
    }

    selOutAuto(2, 0.72, 0.42, darkInk);
    return canvas;
  };
})();
return cyber_data_booth_hi;
}
]);
