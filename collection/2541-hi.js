window.pixelBatch("2541-hi",[
function(){
const towershield_hi = (() => {
  // タワーシールド　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  // Tall curved-front silver-iron rectangular tower shield viewed slightly right-facing
  for (let y = 18; y <= 146; y++) {
    for (let x = 28; x <= 136; x++) {
      const ny = (y - 82) / 64;
      // Slight rounded corners at top & gentle taper toward bottom
      let hw = 49 - (ny > 0 ? ny * 9 : 0);
      if (y < 32) hw -= Math.pow((32 - y) / 14, 2) * 14;
      if (y > 132) hw -= Math.pow((y - 132) / 14, 2) * 10;
      const dx = x - (cx + 2);
      if (Math.abs(dx) > hw) continue;
      const nx = dx / (hw || 1);
      // Curved cylindrical horizontal shield contour (lit left, deeper right)
      const z = Math.sqrt(Math.max(0.08, 1 - nx * nx * 0.65));
      const diff = clamp(-0.34 * nx - 0.18 * ny + 0.78 * z, 0, 1);
      // Raised outer iron steel rim border
      const isRim = Math.abs(dx) > hw - 7.5 || y < 25 || y > 139;
      // Recessed dark horizontal eye-slit visor slot near upper third (y: 44..54)
      if (y >= 44 && y <= 54 && Math.abs(dx) <= 30) {
        if (y >= 46 && y <= 52 && Math.abs(dx) <= 27) {
          setPx(L, x, y, R.dark[0], 4, 0.05, 5);
        } else {
          setPx(L, x, y, pick(R.silver, y < 46 ? 0.92 : 0.22, x, y), 1, 0.5, 5);
        }
        continue;
      }
      // Raised ornate central gold cross (vertical band x around cx+2, horizontal band y around 88)
      const inVert = Math.abs(dx - 2) <= 7.5;
      const inHoriz = Math.abs(y - 88) <= 6.5 && Math.abs(dx) <= hw - 7;
      if (inVert || inHoriz) {
        let gLum = 0.28 + diff * 0.62;
        if (inVert && Math.abs(dx - 2) > 5.2) gLum -= 0.16;
        if (inHoriz && Math.abs(y - 88) > 4.2) gLum -= 0.16;
        setPx(L, x, y, pick(R.gold, gLum, x, y, 0.24), 2, gLum, 3);
      } else if (isRim) {
        setPx(L, x, y, pick(R.iron, 0.20 + diff * 0.66, x, y, 0.28), 1, diff, 2);
      } else {
        // Subtle brushed vertical steel texture
        const br = (noise(x * 0.45, y * 0.08) - 0.5) * 0.07;
        setPx(L, x, y, pick(R.silver, 0.24 + diff * 0.64 + br, x, y, 0.26), 1, diff, 1);
      }
    }
  }
  // Crisp rivets along vertical rim edges
  for (const ry of [36, 68, 108, 128]) {
    drawDisc(L, 42, ry, 2.8, R.silver, 1, 4, 18);
    drawDisc(L, 124 - (ry > 100 ? 4 : 0), ry, 2.8, R.silver, 1, 4, 18);
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const sweeping = t >= 8 && t <= 32;
    const pos = sweeping ? 42 + ((t - 8) / 24) * 164 : -999;
    blitRot(sprite, cx, 82, ang, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const d = Math.abs(x + y * 0.72 - pos);
      if (d < 4.5) return WCOL;
      if (d < 10.0) return R.silver[7];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return towershield_hi;
},
function(){
const buckler_hi = (() => {
  // バックラー　12fps・44コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82, cy = 82;
  // Slightly right-turned round steel buckler with warm brown leather rim!
  for (let y = 16; y <= 148; y++) {
    for (let x = 20; x <= 144; x++) {
      const dx = (x - cx) / 57, dy = (y - cy) / 62;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const nx = dx, ny = dy;
      const nz = Math.sqrt(Math.max(0.05, 1 - r * r * 0.72));
      const diff = clamp(-0.42 * nx - 0.48 * ny + 0.74 * nz, 0, 1);
      if (r > 0.80) {
        // Warm wood/leather outer bound rim
        const woodG = (noise(Math.atan2(dy, dx) * 12, r * 14) - 0.5) * 0.12;
        setPx(L, x, y, pick(R.wood, 0.20 + diff * 0.62 + woodG, x, y, 0.28), 3, diff, 2);
      } else if (r > 0.72) {
        // Recessed dark iron bezel ring separating rim & steel dish
        setPx(L, x, y, pick(R.iron, 0.14 + diff * 0.35, x, y, 0.26), 1, diff, 3);
      } else if (r > 0.28) {
        // Brushed concentric circular steel shield face
        const con = Math.sin(r * 28) * 0.04;
        setPx(L, x, y, pick(R.silver, 0.20 + diff * 0.68 + con, x, y, 0.26), 1, diff, 1);
      } else {
        // Prominent protruding conical steel center boss dome!
        const br = r / 0.28;
        const angB = Math.atan2(ny, nx);
        const facetLit = 0.5 - Math.cos(angB + 2.35) * 0.42;
        const coneLum = clamp(0.18 + (1 - br) * 0.34 + facetLit * 0.52, 0, 1);
        setPx(L, x, y, pick(R.silver, coneLum, x, y, 0.22), 1, coneLum, 4);
      }
    }
  }
  // 8 brass studs evenly ringing the brown leather rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    drawDisc(L, cx + Math.cos(a) * 51.5, cy + Math.sin(a) * 56, 3.0, R.gold, 2, 5, 18);
  }
  // Tiny crisp center dome highlight
  drawDisc(L, cx - 2, cy - 3, 4.2, R.silver, 1, 6, 22);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    blitRot(sprite, cx, cy, ang);
    const a = t * 2 * Math.PI / 44;
    shine(cx + Math.cos(a) * 44, cy + Math.sin(a) * 48, (t % 11 < 4) ? 5 : 2, WCOL, CCOL);
    if (t >= 14 && t <= 26) shine(cx - 4, cy - 4, 6, WCOL, CCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return buckler_hi;
},
function(){
const kiteshield_hi = (() => {
  // カイトシールド　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  function shieldHW(y) {
    if (y < 18 || y > 148) return -1;
    const dy = y - 18;
    if (dy < 36) return 52 - Math.pow(Math.max(0, 14 - dy) / 14, 2) * 8;
    const t = (dy - 36) / 94;
    return 52 * Math.pow(Math.max(0, 1 - t), 0.78);
  }
  for (let y = 18; y <= 148; y++) {
    const hw = shieldHW(y);
    if (hw <= 0) continue;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / (hw || 1);
      const ny = (y - 78) / 70;
      const z = Math.sqrt(Math.max(0.08, 1 - nx * nx * 0.6));
      const diff = clamp(-0.34 * nx - 0.20 * ny + 0.76 * z, 0, 1);
      const rim = Math.abs(dx) > hw - 7.5 || y < 25 || y > 142;
      if (rim) {
        // Ornate thick golden beveled outer border!
        setPx(L, x, y, pick(R.gold, 0.28 + diff * 0.66, x, y, 0.24), 2, diff, 2);
      } else {
        // Quartered heraldic royal blue & white field (matching ref16!)
        const isBlue = (dx < 0 && y < 74) || (dx >= 0 && y >= 74);
        if (Math.abs(dx) < 1.5 || Math.abs(y - 74) < 1.5) {
          setPx(L, x, y, pick(R.gold, 0.45 + diff * 0.4, x, y), 2, 0.6, 3);
        } else if (isBlue) {
          setPx(L, x, y, pick(R.blue, 0.22 + diff * 0.60, x, y, 0.26), 5, diff, 1);
        } else {
          setPx(L, x, y, pick(R.white, 0.34 + diff * 0.62, x, y, 0.24), 1, diff, 1);
        }
      }
    }
  }
  // Bold sculpted golden rampant lion emblem matching medieval coat of arms!
  const lion = [
    [68, 42], [75, 42], [80, 48], [86, 48], [88, 56], [86, 66], [94, 62], [100, 50],
    [104, 52], [102, 64], [92, 74], [90, 84], [99, 98], [93, 102], [86, 90], [80, 90],
    [76, 104], [69, 104], [73, 86], [70, 74], [61, 76], [58, 70], [68, 66], [66, 60],
    [56, 56], [58, 48], [66, 52]
  ];
  drawPoly(L, lion, (x, y) => {
    const lum = 0.56 + (82 - y) * 0.006 + (86 - x) * 0.005;
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.22), 2, clamp(lum, 0, 1), 4);
  });
  drawDisc(L, 102, 48, 3.6, R.gold, 2, 4, 18); // tail tuft
  // Lion eye
  setPx(L, 71, 47, R.copper[1], 2, 0.2, 5);
  addSeam(L, 4, 1, R.copper[1]);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sweeping = t >= 6 && t <= 34;
    const pos = sweeping ? 42 + ((t - 6) / 28) * 185 : -999;
    blit(sprite, 0, dy, sweeping ? (x, y, i) => {
      const oc = sprite.occ[i];
      if (oc !== 1 && oc !== 2 && oc !== 5) return null;
      const d = Math.abs(x + y * 0.85 - pos);
      if (d < 4.5) return oc === 2 ? R.gold[6] : WCOL;
      if (d < 9.5) return oc === 2 ? R.gold[5] : R.silver[7];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return kiteshield_hi;
},
function(){
const knighthelm_hi = (() => {
  // 騎士兜　12fps・40コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  // Separate plume layer (billows gently in wind!) + solid silver close-helm layer
  const Lp = makeLayer(), Lh = makeLayer();
  // Vivid crimson crest plume sweeping from crown (76,40) back-left down to (28,88)
  function plumeCurve(t) {
    const u = 1 - t;
    const x = u * u * 78 + 2 * u * t * 34 + t * t * 28;
    const y = u * u * 44 + 2 * u * t * 14 + t * t * 94;
    return [x, y];
  }
  const N = 60;
  const pPts = [];
  for (let i = 0; i <= N; i++) pPts.push({ t: i / N, p: plumeCurve(i / N) });
  for (let y = 16; y < 104; y++) {
    for (let x = 16; x < 92; x++) {
      let bestD = 9999, bestT = 0;
      for (let i = 0; i <= N; i++) {
        const dx = x - pPts[i].p[0], dy = y - pPts[i].p[1];
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = pPts[i].t; }
      }
      const dist = Math.sqrt(bestD);
      const rad = 14.5 * Math.sin(Math.pow(bestT, 0.72) * Math.PI * 0.92) + 3;
      if (dist > rad) continue;
      // Feather strands texture!
      const strand = Math.sin((x + y) * 0.7) * 0.14;
      const lum = 0.24 + (1 - dist / rad) * 0.44 + (y < 44 ? 0.16 : -0.06) + strand;
      setPx(Lp, x, y, pick(R.red, lum, x, y, 0.28), 7, lum, 1);
    }
  }
  // Gold plume holder bracket atop dome
  drawCapsule(Lh, 76, 42, 86, 52, 6.2, 6.6, (x, y, t, f) => {
    setPx(Lh, x, y, pick(R.gold, 0.48 - f * 0.25, x, y), 2, 0.7, 5);
  });

  // Main right-facing rounded silver knight helmet cranium dome!
  for (let y = 40; y <= 142; y++) {
    for (let x = 36; x <= 142; x++) {
      // Neck gorget flare at bottom (y: 124..142)
      if (y > 124) {
        const t = (y - 124) / 18;
        const left = 40 - t * 6, right = 116 + t * 8;
        if (x < left || x > right) continue;
        const nx = (x - 78) / 42;
        const lum = 0.24 + (1 - nx * 0.4) * 0.46 - (y > 136 ? 0.18 : 0);
        setPx(Lh, x, y, pick(R.silver, lum, x, y, 0.26), 1, lum, 2);
        continue;
      }
      // Cranium dome sphere (center 82,82, rx 40, ry 42)
      const dx = (x - 80) / 38, dy = (y - 82) / 40;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        const nz = Math.sqrt(Math.max(0.06, 1 - d * d));
        const diff = clamp(-0.42 * dx - 0.50 * dy + 0.72 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.3 * dx - 0.4 * dy + 0.85 * nz, 0, 1), 12);
        setPx(Lh, x, y, pick(R.silver, 0.18 + diff * 0.66 + spec * 0.34, x, y, 0.26), 1, diff, 1);
      }
    }
  }
  // Dramatic sweeping forward-pointed hinged armored visor facing RIGHT (x: 68..136, y: 66..126)
  drawPoly(Lh, [[68, 72], [118, 66], [136, 90], [118, 126], [68, 118]], (x, y) => {
    const ny = (y - 96) / 30;
    const nx = (x - 102) / 34;
    let lum = 0.42 - ny * 0.22 + (x < 98 ? 0.22 : -0.10);
    // Horizontal dark visor eye slit (y: 78..85)!
    if (y >= 78 && y <= 84 && x >= 78 && x <= 130) {
      if (y >= 79 && y <= 83 && x >= 82) {
        setPx(Lh, x, y, R.dark[0], 4, 0.05, 4);
      } else {
        setPx(Lh, x, y, R.silver[7], 1, 0.9, 4);
      }
      return;
    }
    // Vertical breathing slit vents on lower cheek plate
    if (y >= 98 && y <= 116 && x >= 102 && x <= 128 && ((x - 102) % 6) < 2) {
      setPx(Lh, x, y, R.dark[0], 4, 0.05, 4);
      return;
    }
    // Brow ridge highlight over eye slit
    if (y >= 73 && y <= 77) lum += 0.28;
    setPx(Lh, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 3);
  });
  // Ornate gold pivot rosette rivet fastening visor to cheek!
  drawDisc(Lh, 72, 92, 6.2, R.gold, 2, 6, 18);
  const sPlume = outlineLayer(Lp, false);
  const sHelm = outlineLayer(Lh, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const w = Math.sin(t * Math.PI / 20);
    // Flowing wind ripple on plume (right attachment fixed, left tail waves smoothly!)
    for (let y = sPlume.bbox.y0; y <= sPlume.bbox.y1; y++) {
      const dr = y * size;
      for (let x = sPlume.bbox.x0; x <= sPlume.bbox.x1; x++) {
        const c = sPlume.col[dr + x];
        if (!c) continue;
        const flex = clamp((76 - x) / 56, 0, 1);
        const dy = Math.round(flex * 5.0 * Math.sin(t * Math.PI / 20 + x * 0.08));
        plot(x, y + dy, c);
      }
    }
    const sweeping = t >= 8 && t <= 28;
    const pos = sweeping ? 56 + ((t - 8) / 20) * 145 : -999;
    blit(sHelm, 0, 0, sweeping ? (x, y, i) => {
      if (sHelm.occ[i] !== 1) return null;
      const d = Math.abs(x + y * 0.75 - pos);
      if (d < 4.0) return WCOL;
      if (d < 8.5) return R.silver[7];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return knighthelm_hi;
},
function(){
const wizardhat_hi = (() => {
  // 魔法帽　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  // Wide curved oval brim resting lower canvas (cx=82, cy=118, rx=62, ry=24)
  for (let y = 90; y <= 144; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - 82) / 62, dy = (y - 118) / 24;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const rimFold = Math.sin(dx * 2.5) * 0.06;
      const lum = 0.24 + (1 - d * 0.5) * 0.34 - dy * 0.22 - dx * 0.16 + rimFold;
      setPx(L, x, y, pick(R.navy, lum, x, y, 0.28), 5, lum, 1);
    }
  }
  // Curved tall drooping conical wizard hat crown bending gracefully RIGHT!
  function hatSpine(t) {
    // t=0 base (80,114), t=1 bent drooping tip (118,46)
    const u = 1 - t;
    const x = u * u * 78 + 2 * u * t * 62 + t * t * 124;
    const y = u * u * 116 + 2 * u * t * 24 + t * t * 44;
    return [x, y];
  }
  const N = 80;
  const pts = [];
  for (let i = 0; i <= N; i++) pts.push({ t: i / N, p: hatSpine(i / N) });
  for (let y = 16; y <= 122; y++) {
    for (let x = 36; x <= 136; x++) {
      let bestD = 9999, bestT = 0, bestP = pts[0].p;
      for (let i = 0; i <= N; i++) {
        const q = pts[i];
        const dx = x - q.p[0], dy = y - q.p[1];
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = q.t; bestP = q.p; }
      }
      const hw = 34 * Math.pow(1 - bestT, 0.92) + 2;
      const dist = Math.sqrt(bestD);
      if (dist > hw) continue;
      // Don't overwrite front brim edge below curved band line
      const bandY = 112 + Math.pow((x - 82) / 34, 2) * 5;
      if (y > bandY + 4 && bestT < 0.12) continue;
      const f = (x - bestP[0]) / (hw || 1);
      const z = Math.sqrt(Math.max(0.06, 1 - Math.min(1, f * f)));
      // Gold hatband wrapping base!
      if (bestT > 0.04 && bestT < 0.18 && y >= 94) {
        const isBuckle = Math.abs(x - 78) < 9 && bestT > 0.05 && bestT < 0.16;
        if (isBuckle) {
          const isHole = Math.abs(x - 78) < 4 && bestT > 0.08 && bestT < 0.13;
          setPx(L, x, y, isHole ? R.navy[1] : pick(R.gold, 0.72 - f * 0.25, x, y, 0.22), 2, 0.8, 3);
        } else {
          setPx(L, x, y, pick(R.gold, 0.34 + (-f * 0.38 + z * 0.56), x, y, 0.25), 2, 0.7, 3);
        }
        continue;
      }
      const fold = Math.sin(bestT * 10) * 0.08;
      const lum = 0.20 + (-f * 0.34 + z * 0.54) + fold;
      setPx(L, x, y, pick(R.navy, lum, x, y, 0.28), 5, lum, 2);
    }
  }
  // Tiny yellow magic stars painted on crown!
  const stars = [[68, 72], [86, 56], [82, 86]];
  for (const [sx, sy] of stars) {
    setPx(L, sx, sy, YCOL, 2, 0.95, 4);
    for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2]]) {
      setPx(L, sx + dx, sy + dy, Math.abs(dx + dy) === 1 ? R.gold[5] : R.gold[4], 2, 0.85, 4);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    // Gently sway ONLY the drooping upper cone tip!
    for (let y = sprite.bbox.y0; y <= sprite.bbox.y1; y++) {
      const dx = y < 86 ? Math.round((86 - y) * 0.11 * wave) : 0;
      const sr = y * size;
      for (let x = sprite.bbox.x0; x <= sprite.bbox.x1; x++) {
        const c = sprite.col[sr + x];
        if (c) plot(x + dx, y, c);
      }
    }
    // Twinkling yellow star sparkle on crown!
    const sp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (sp > 0.42) {
      const sx = 86 + Math.round((86 - 56) * 0.11 * wave);
      shine(sx, 56, sp > 0.8 ? 5 : 3, sp > 0.72 ? WCOL : YCOL, R.gold[5]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return wizardhat_hi;
},
function(){
const vikinghelm_hi = (() => {
  // 角付き兜　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  // Two bold sweeping ivory-white viking horns arcing outward & upward from sides!
  function drawHorn(side) {
    // side: -1 left, +1 right
    const N = 60;
    for (let y = 16; y <= 104; y++) {
      for (let x = 14; x <= 150; x++) {
        if ((side < 0 && x > 58) || (side > 0 && x < 106)) continue;
        let bestD = 9999, bestT = 0;
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const u = 1 - t;
          const hx = u * u * (cx + side * 34) + 2 * u * t * (cx + side * 66) + t * t * (cx + side * 56);
          const hy = u * u * 78 + 2 * u * t * 68 + t * t * 22;
          const dx = x - hx, dy = y - hy;
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; bestT = t; }
        }
        const rad = 11.5 * Math.pow(1 - bestT, 0.78) + 0.8;
        const dist = Math.sqrt(bestD);
        if (dist > rad) continue;
        const frac = dist / (rad || 1);
        const z = Math.sqrt(Math.max(0.05, 1 - frac * frac));
        // Natural ivory horn ridges + soft cream-to-taupe shading
        const ridge = Math.sin(bestT * 30) * 0.05;
        const lum = 0.34 + z * 0.56 + (y < 60 ? 0.12 : -0.10) + ridge;
        setPx(L, x, y, pick(R.horn, lum, x, y, 0.24), 8, lum, side < 0 ? 4 : 5);
      }
    }
    // Iron/gold horn socket collar cuff
    drawDisc(L, cx + side * 38, 76, 11.5, R.gold, 2, 6, 14);
  }
  drawHorn(-1);
  drawHorn(1);

  // Main ash-iron rounded dome helmet bowl (cx=82, cy=90, rx=43, ry=46)
  for (let y = 38; y <= 116; y++) {
    for (let x = 36; x <= 128; x++) {
      const dx = (x - cx) / 42, dy = (y - 98) / 56;
      if (Math.hypot(dx, dy) > 1.0) continue;
      if (y > 112) continue;
      const nz = Math.sqrt(Math.max(0.06, 1 - dx * dx - dy * dy * 0.7));
      const diff = clamp(-0.42 * dx - 0.45 * dy + 0.75 * nz, 0, 1);
      const isBand = Math.abs(dx * 42) < 7.5 || y > 100;
      if (isBand) {
        setPx(L, x, y, pick(R.silver, 0.26 + diff * 0.66, x, y, 0.24), 1, diff, 2);
      } else {
        const bru = (noise(x * 0.2, y * 0.2) - 0.5) * 0.08;
        setPx(L, x, y, pick(R.iron, 0.20 + diff * 0.62 + bru, x, y, 0.28), 1, diff, 1);
      }
    }
  }
  // Brow rivets along horizontal iron rim band
  for (const rx of [52, 66, 98, 112]) drawDisc(L, rx, 106, 2.8, R.silver, 1, 7, 18);
  // Central vertical T-bar nasal noseguard extending downward!
  for (let y = 104; y <= 142; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const f = (x - cx) / 7;
      const lum = 0.52 - f * 0.36 + (y > 134 ? -0.1 : 0);
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 3);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const sweeping = t >= 10 && t <= 28;
    const pos = sweeping ? 38 + ((t - 10) / 18) * 145 : -999;
    blitRot(sprite, cx, 82, ang, 0, 0, sweeping ? (x, y, i) => {
      const oc = sprite.occ[i];
      if (oc !== 1 && oc !== 8) return null;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < 4.0) return WCOL;
      if (d < 8.5) return oc === 8 ? R.horn[5] : R.silver[7];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return vikinghelm_hi;
},
function(){
const hoodedcloak_hi = (() => {
  // 旅人のフードマント　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  // Deep forest-green hooded traveler cloak with rich draped folds!
  // Flowing body cape (y: 58..144)
  for (let y = 58; y <= 144; y++) {
    const t = (y - 58) / 86;
    const leftEdge = 54 - t * 28;
    const rightEdge = 110 + t * 26;
    for (let x = Math.floor(leftEdge); x <= Math.ceil(rightEdge); x++) {
      // Curved scalloped bottom hem edge!
      const nx = (x - (leftEdge + rightEdge) * 0.5) / ((rightEdge - leftEdge) * 0.5 || 1);
      const hemY = 136 + Math.sin(nx * 5.2 + 0.5) * 6 - (nx * nx * 4);
      if (y > hemY) continue;
      // Rich heavy vertical fabric drape pleats!
      const pleat = Math.sin(nx * 6.5 - t * 0.9) * 0.22;
      const lum = clamp(0.28 + (0.34 - nx * 0.20) + pleat - t * 0.08, 0.06, 0.94);
      setPx(L, x, y, pick(R.green, lum, x, y, 0.28), 6, lum, 1);
    }
  }
  // Mantle shoulder cowl overlapping top of cape (y: 54..78)
  for (let y = 54; y <= 82; y++) {
    const t = (y - 54) / 28;
    const left = 48 - t * 14, right = 116 + t * 12;
    for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
      const nx = (x - 82) / ((right - left) * 0.5);
      const bottomY = 74 + Math.cos(nx * 1.4) * 7;
      if (y > bottomY) continue;
      const lum = clamp(0.32 - nx * 0.16 + (y < 64 ? 0.16 : -0.06), 0.1, 0.85);
      setPx(L, x, y, pick(R.green, lum, x, y, 0.26), 6, lum, 2);
    }
  }
  // Sweeping pointed medieval cowl hood arching forward over shadowed interior (NO face!)
  for (let y = 18; y <= 72; y++) {
    const t = (y - 18) / 54;
    // Pointed back tip tilting gracefully up-left at (54, 20), arching wide across shoulders
    const left = 54 - Math.pow(t, 0.7) * 14 + (t < 0.2 ? (0.2 - t) * 40 : 0);
    const right = 68 + Math.sin(Math.pow(t, 0.65) * Math.PI * 0.85) * 46;
    for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
      // Tall dark empty cowl opening on right front (NO face!)
      const inOpening = x > 82 && Math.hypot((x - 102) / 19, (y - 50) / 22) < 1.0;
      if (inOpening) {
        setPx(L, x, y, R.green[0], 6, 0.04, 4);
      } else {
        const nx = (x - 74) / 34;
        const rimLit = x > 78 && Math.hypot((x - 102) / 23, (y - 50) / 25) < 1.0;
        const lum = clamp(0.38 - nx * 0.20 + (y < 36 ? 0.16 : 0) - t * 0.10 + (rimLit ? 0.14 : 0), 0.10, 0.90);
        setPx(L, x, y, pick(R.green, lum, x, y, 0.28), 6, lum, 3);
      }
    }
  }
  // Round warm copper/bronze brooch clasp fastening cloak at throat!
  drawDisc(L, 90, 68, 7.6, R.copper, 2, 5, 16);
  drawDisc(L, 89, 67, 4.0, R.brass, 2, 5, 22);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let y = sprite.bbox.y0; y <= sprite.bbox.y1; y++) {
      const dx = y > 76 ? Math.round((y - 76) * 0.15 * wave) : Math.round((76 - y) * 0.04 * wave);
      const sr = y * size;
      for (let x = sprite.bbox.x0; x <= sprite.bbox.x1; x++) {
        const c = sprite.col[sr + x];
        if (c) plot(x + dx, y, c);
      }
    }
    if (t >= 10 && t <= 26) {
      shine(90, 67, Math.max(0, 5 - Math.abs(t - 18)), WCOL, YCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return hoodedcloak_hi;
},
function(){
const platearmor_hi = (() => {
  // プレートアーマー　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  // Two ornate layered rounded steel shoulder pauldrons with gold rim trim!
  const drawPauldron = (side) => {
    const px = cx + side * 37, py = 47;
    for (let y = 24; y <= 76; y++) {
      for (let x = px - 26; x <= px + 26; x++) {
        const dx = (x - px) / 24, dy = (y - py) / 26;
        const d = Math.hypot(dx, dy);
        if (d > 1.0 || (y > 68 && side * dx < -0.2)) continue;
        // Layered plate band grooves
        const seg = (y === 48 || y === 61);
        const nz = Math.sqrt(Math.max(0.06, 1 - d * d * 0.7));
        const diff = clamp(-0.42 * dx - 0.50 * dy + 0.72 * nz, 0, 1);
        if (y > 64 || (d > 0.86 && dy < 0.2)) {
          setPx(L, x, y, pick(R.gold, 0.30 + diff * 0.62, x, y, 0.24), 2, diff, 3);
        } else {
          setPx(L, x, y, pick(R.silver, seg ? 0.14 : (0.20 + diff * 0.70), x, y, 0.24), 1, diff, 2);
        }
      }
    }
  };
  drawPauldron(-1);
  drawPauldron(1);

  // Heavy sculpted white-silver cuirass breastplate (y: 30..104)
  for (let y = 30; y <= 104; y++) {
    const t = (y - 30) / 74;
    let hw = t < 0.35 ? 28 + Math.sin(t / 0.35 * Math.PI * 0.5) * 6 : (34 - (t - 0.35) * 14);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / (hw || 1);
      // Center raised keel chest ridge!
      const keel = 1 - Math.abs(nx);
      const diff = clamp(0.46 + (-nx * 0.38) + keel * 0.24 - t * 0.14, 0.12, 0.98);
      // Neck opening gold gorget collar
      if (y < 46 && Math.hypot(dx / 16, (y - 26) / 14) < 1.0) continue;
      const isGorget = y < 48 && Math.hypot(dx / 22, (y - 28) / 18) < 1.0;
      const isWaistTrim = y >= 94;
      const isChestV = Math.abs(Math.abs(dx) - (y - 44) * 0.52) < 2.2 && y < 74;
      const isCenter = Math.abs(dx) < 3.0 && y > 48;
      if (isGorget || isWaistTrim || isChestV || isCenter) {
        setPx(L, x, y, pick(R.gold, diff + 0.08, x, y, 0.24), 2, diff, 4);
      } else {
        setPx(L, x, y, pick(R.silver, diff + 0.06, x, y, 0.22), 1, diff, 1);
      }
    }
  }
  // Three articulated steel tasset hip skirts with gold trim borders (y: 100..146)
  const drawTasset = (tx, ty, w, h) => {
    for (let y = ty; y <= ty + h; y++) {
      for (let x = tx - w; x <= tx + w; x++) {
        const ly = (y - ty) / h;
        if (ly > 0.78 && Math.abs(x - tx) > w * (1 - (ly - 0.78) * 1.4)) continue;
        const seam = ((y - ty) % 12) === 0;
        const nx = (x - tx) / (w || 1);
        const lum = seam ? 0.14 : (0.50 - nx * 0.28 + (1 - ly) * 0.14);
        if (ly > 0.80) {
          setPx(L, x, y, pick(R.gold, lum + 0.12, x, y, 0.24), 2, lum, 5);
        } else {
          setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 5);
        }
      }
    }
  };
  drawTasset(cx - 28, 102, 14, 34);
  drawTasset(cx + 28, 102, 14, 34);
  drawTasset(cx, 104, 13, 40);
  addSeam(L, 4, 1, R.copper[1]);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const br = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sweeping = t >= 8 && t <= 32;
    const pos = sweeping ? 42 + ((t - 8) / 24) * 170 : -999;
    // Chest & pauldrons breathe up/down while tassets stay grounded!
    for (let y = sprite.bbox.y0; y <= sprite.bbox.y1; y++) {
      const dy = y < 102 ? br : 0;
      const sr = y * size;
      for (let x = sprite.bbox.x0; x <= sprite.bbox.x1; x++) {
        const si = sr + x;
        let c = sprite.col[si];
        if (!c) continue;
        if (sweeping && sprite.occ[si] === 1) {
          const d = Math.abs(x + y * 0.72 - pos);
          if (d < 4.5) c = WCOL;
          else if (d < 9.5) c = R.silver[7];
        }
        plot(x, y + dy, c);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return platearmor_hi;
},
function(){
const magerobe_hi = (() => {
  // 魔法使いのローブ　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  // Wide flared flowing navy mage sleeves (left & right!)
  const drawSleeve = (side) => {
    for (let y = 32; y <= 98; y++) {
      const t = (y - 32) / 66;
      const inner = cx + side * (20 + t * 14);
      const outer = cx + side * (24 + t * 40);
      const x0 = Math.floor(Math.min(inner, outer)), x1 = Math.ceil(Math.max(inner, outer));
      for (let x = x0; x <= x1; x++) {
        const f = Math.abs(x - inner) / (Math.abs(outer - inner) || 1);
        const isCuff = f > 0.78 || y > 86;
        const fold = Math.sin(t * 9) * 0.10;
        const lum = clamp(0.32 - side * 0.12 + (1 - f) * 0.24 + fold, 0.1, 0.9);
        if (isCuff && Math.abs(x - inner) > 12) {
          setPx(L, x, y, pick(R.gold, lum + 0.18, x, y, 0.24), 2, lum, 3);
        } else {
          setPx(L, x, y, pick(R.navy, lum, x, y, 0.28), 5, lum, 2);
        }
      }
    }
  };
  drawSleeve(-1);
  drawSleeve(1);

  // Main long royal-navy mage robe body (y: 22..144)
  for (let y = 22; y <= 144; y++) {
    const t = (y - 22) / 122;
    let hw = t < 0.25 ? 24 + t * 24 : (t < 0.45 ? 30 - (t - 0.25) * 18 : 26 + (t - 0.45) * 28);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / (hw || 1);
      // Dark neck collar opening
      if (y < 38 && Math.hypot(dx / 12, (y - 22) / 12) < 1.0) continue;
      // Rich vertical draped robe folds
      const pleat = Math.sin(nx * 7.2) * (t > 0.45 ? 0.18 : 0.08);
      const lum = clamp(0.30 - nx * 0.16 + pleat + (1 - Math.abs(nx)) * 0.14, 0.08, 0.9);
      const isLapel = y >= 24 && y < 78 && Math.abs(Math.abs(dx) - (y < 52 ? (52 - y) * 0.45 : 4.5)) < 4.0;
      const isHemGold = y >= 132 || (y > 76 && Math.abs(dx) < 5.5);
      if (isLapel || isHemGold) {
        const hemFold = isHemGold ? pleat * 0.65 : 0;
        setPx(L, x, y, pick(R.gold, lum + 0.18 + hemFold, x, y, 0.24), 2, lum, 4);
      } else {
        setPx(L, x, y, pick(R.navy, lum, x, y, 0.28), 5, lum, 1);
      }
    }
  }
  // Vivid crimson-red tied waist sash with hanging ribbons!
  for (let y = 76; y <= 88; y++) {
    for (let x = cx - 26; x <= cx + 26; x++) {
      const f = (y - 82) / 6;
      setPx(L, x, y, pick(R.red, 0.56 - f * 0.26 - (x - cx) * 0.008, x, y, 0.26), 7, 0.6, 5);
    }
  }
  drawDisc(L, cx, 82, 5.8, R.red, 7, 6, 14);
  drawCapsule(L, cx - 2, 84, cx - 10, 114, 4.2, 3.0, (x, y, t, f) => setPx(L, x, y, pick(R.red, 0.50 - f * 0.24, x, y), 7, 0.55, 6));
  drawCapsule(L, cx + 2, 84, cx + 12, 110, 4.2, 3.0, (x, y, t, f) => setPx(L, x, y, pick(R.red, 0.44 - f * 0.24, x, y), 7, 0.48, 6));
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let y = sprite.bbox.y0; y <= sprite.bbox.y1; y++) {
      const dx = y > 84 ? Math.round((y - 84) * 0.11 * wave) : 0;
      const sr = y * size;
      for (let x = sprite.bbox.x0; x <= sprite.bbox.x1; x++) {
        const c = sprite.col[sr + x];
        if (c) plot(x + dx, y, c);
      }
    }
    if (t >= 10 && t <= 22) shine(cx, 136, Math.max(0, 5 - Math.abs(t - 16)), WCOL, YCOL);
    if (t >= 26 && t <= 38) shine(cx - 12, 42, 3, WCOL, YCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return magerobe_hi;
},
function(){
const whiterobe_hi = (() => {
  // 白魔のローブ　12fps・48コマ
  const size = 164;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function dither(x, y) { return (bayer[y & 3][x & 3] / 16 - 0.5); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }
  function pick(ramp, v, x, y, amt = 0.36) {
    const n = ramp.length - 1;
    const idx = clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n);
    return ramp[idx];
  }
  function mkRamp(arr) { return arr.map(hex); }

  const R = {
    silver: mkRamp(["#1d1c34","#2d3252","#434d75","#5f709c","#8298c4","#a8bee0","#cde0f5","#eaf3fc","#ffffff"]),
    steel:  mkRamp(["#19192e","#282c48","#3c4366","#55608a","#7383b0","#96a8cf","#bccce8","#e2edfa","#ffffff"]),
    iron:   mkRamp(["#181526","#27263b","#3a3b54","#525470","#6d718f","#8d93b0","#b2bad4","#dce3f2"]),
    dark:   mkRamp(["#12101f","#1e1c30","#2e2c45","#423f5c","#5a5778","#777596","#9a9aba","#c4c6de"]),
    gold:   mkRamp(["#421f10","#733912","#a86016","#d98f1c","#f5bd2e","#ffde5e","#fff2a6","#fffde8"]),
    brass:  mkRamp(["#421e11","#6e3217","#9f4e1d","#cc742a","#e8a048","#f7cb78","#ffebb5"]),
    copper: mkRamp(["#381612","#632418","#913b1c","#bd5924","#de7f3c","#f2ac6b","#fad6a5"]),
    wood:   mkRamp(["#261113","#421e18","#63301c","#8a4722","#b0652f","#d18847","#eab272","#f7d6a6"]),
    leather:mkRamp(["#261118","#401b1d","#5e2a20","#823d23","#a8592b","#c97b42","#e8a76b"]),
    ebony:  mkRamp(["#14111e","#211c30","#332d47","#4a4361","#665e80","#8881a3","#b4b0cc"]),
    red:    mkRamp(["#2e0a19","#571024","#87152e","#bd1e36","#e63c49","#ff6e70","#ffa8a8","#ffd9d9"]),
    purple: mkRamp(["#17092b","#2b134d","#49207d","#6e32b5","#9654de","#bc87f7","#e2c7ff","#f9edff"]),
    blue:   mkRamp(["#101736","#1b2c66","#26499e","#326ed4","#4fa0f2","#86d0ff","#c4ecff","#f2fbff"]),
    navy:   mkRamp(["#0f1429","#18224a","#22356e","#304e99","#496fc2","#6f98e0","#a6c9f5"]),
    green:  mkRamp(["#0a211a","#10382a","#19573d","#247d4e","#3aa35c","#66c975","#a6ea9b","#dbffd4"]),
    emerald:mkRamp(["#0a2b1f","#135436","#208750","#38bd6a","#72e88a","#bcfcb8","#f0fff0"]),
    white:  mkRamp(["#566487","#7788ad","#9aadcf","#bccce6","#dbe4f2","#eef3fa","#fafcff","#ffffff"]),
    olive:  mkRamp(["#192418","#293b26","#3d5736","#577549","#759661","#99ba7f","#c8dea9"]),
    pink:   mkRamp(["#59143d","#942264","#d63e8b","#ff6bb3","#ffa1cf","#ffd6eb","#fff5fb"]),
    orange: mkRamp(["#541608","#992b0e","#de5214","#ff8421","#ffbf3b","#ffed8a","#fffce6"]),
    cyan:   mkRamp(["#153370","#1e5eb3","#3098e6","#66cdff","#b0ecff","#e3faff","#ffffff"]),
    horn:   mkRamp(["#382f3c","#5c515e","#857a85","#afa5ab","#d4cdd0","#ede9e8","#ffffff"])
  };

  const WCOL = hex("#ffffff");
  const CCOL = hex("#e6f4ff");
  const YCOL = hex("#fff5b8");
  const outSlate = hex("#181526"), outSlateM = hex("#2e304c"), outSlateL = hex("#545e82");
  const outWarm  = hex("#241114"), outWarmM  = hex("#4f2318"), outWarmL  = hex("#7a3a22");
  const outPurp  = hex("#170a24"), outPurpM  = hex("#361a57"), outPurpL  = hex("#633399");
  const outBlue  = hex("#101730"), outBlueM  = hex("#1f3466"), outBlueL  = hex("#3e64a8");
  const outGreen = hex("#0a1c17"), outGreenM = hex("#163d30"), outGreenL = hex("#2e6b50");
  const outRed   = hex("#260814"), outRedM   = hex("#541326"), outRedL   = hex("#8a283f");

  function makeLayer() {
    return {
      col: new Uint32Array(size * size),
      occ: new Uint8Array(size * size),
      lum: new Float32Array(size * size),
      grp: new Uint8Array(size * size)
    };
  }
  function setPx(L, x, y, color, occTag, lVal = 0.5, gTag = 1) {
    if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return;
    const i = y * size + x;
    L.col[i] = color;
    L.occ[i] = occTag;
    L.lum[i] = lVal;
    L.grp[i] = gTag;
  }
  function clearPx(L, x, y) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    L.col[i] = 0; L.occ[i] = 0; L.lum[i] = 0; L.grp[i] = 0;
  }
  function addSeam(L, a, b, seamColor) {
    // Darken crisp 1px interior crease between two material group IDs
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (L.grp[i] !== a) continue;
        if (L.grp[i - 1] === b || L.grp[i + 1] === b || L.grp[i - size] === b || L.grp[i + size] === b) {
          L.col[i] = seamColor;
        }
      }
    }
  }
  function outlineLayer(L, doubleBottom = false, doubleThresh = 100) {
    const out = new Uint32Array(size * size);
    const mask = new Uint8Array(size * size);
    const lumOut = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.occ[i]) {
          out[i] = L.col[i];
          mask[i] = L.occ[i];
          lumOut[i] = L.lum[i];
          continue;
        }
        const n = L.occ[i - 1] || L.occ[i + 1] || L.occ[i - size] || L.occ[i + size];
        if (!n) continue;
        const lit = (L.occ[i + 1] || L.occ[i + size]) && !(L.occ[i - 1] && L.occ[i - size]);
        const shd = (L.occ[i - 1] || L.occ[i - size]) && !(L.occ[i + 1] && L.occ[i + size]);
        // Pick tinted outline color by material tag:
        // 1=metal/silver/iron, 2=gold/brass/copper, 3=wood/leather, 4=purple/dark, 5=blue/navy, 6=green, 7=red, 8=white/ivory, 9=no-outline-glow
        if (n === 9) continue;
        let c;
        if (n === 2 || n === 3) c = shd ? outWarm : (lit ? outWarmL : outWarmM);
        else if (n === 4) c = shd ? outPurp : (lit ? outPurpL : outPurpM);
        else if (n === 5) c = shd ? outBlue : (lit ? outBlueL : outBlueM);
        else if (n === 6) c = shd ? outGreen : (lit ? outGreenL : outGreenM);
        else if (n === 7) c = shd ? outRed : (lit ? outRedL : outRedM);
        else c = shd ? outSlate : (lit ? outSlateL : outSlateM);
        out[i] = c;
      }
    }
    if (doubleBottom) {
      for (let y = 2; y < size - 2; y++) {
        for (let x = 2; x < size - 2; x++) {
          const i = y * size + x;
          if (!out[i] && y > doubleThresh && L.occ[i - size] && !L.occ[i + size]) {
            const n = L.occ[i - size];
            if (n === 9) continue;
            out[i] = (n === 2 || n === 3) ? outWarm : n === 4 ? outPurp : n === 5 ? outBlue : n === 6 ? outGreen : n === 7 ? outRed : outSlate;
          }
        }
      }
    }
    return { col: out, occ: mask, lum: lumOut, bbox: getBBox(out) };
  }
  function getBBox(buf) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        if (buf[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  }
  function blit(src, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    const x0 = Math.max(0, bbox.x0), x1 = Math.min(size - 1, bbox.x1);
    const y0 = Math.max(0, bbox.y0), y1 = Math.min(size - 1, bbox.y1);
    for (let y = y0; y <= y1; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const sr = y * size, dr = ty * size;
      for (let x = x0; x <= x1; x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= size) continue;
        const c = col[sr + x];
        if (!c) continue;
        data[dr + tx] = sheenFn ? (sheenFn(x, y, sr + x, c) || c) : c;
      }
    }
  }
  function blitRot(src, pivX, pivY, ang, dx = 0, dy = 0, sheenFn = null) {
    const { col, bbox } = src;
    if (bbox.x1 < 0) return;
    if (ang === 0 && !sheenFn) { blit(src, dx, dy); return; }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 14;
    const x0 = Math.max(2, bbox.x0 - pad + dx), x1 = Math.min(size - 3, bbox.x1 + pad + dx);
    const y0 = Math.max(2, bbox.y0 - pad + dy), y1 = Math.min(size - 3, bbox.y1 + pad + dy);
    for (let y = y0; y <= y1; y++) {
      const ry = y - dy - pivY;
      const dr = y * size;
      for (let x = x0; x <= x1; x++) {
        const rx = x - dx - pivX;
        const sx = Math.round(pivX + rx * ca + ry * sa);
        const sy = Math.round(pivY - rx * sa + ry * ca);
        if (sx < bbox.x0 || sx > bbox.x1 || sy < bbox.y0 || sy > bbox.y1) continue;
        const si = sy * size + sx;
        const c = col[si];
        if (!c) continue;
        data[dr + x] = sheenFn ? (sheenFn(sx, sy, si, c) || c) : c;
      }
    }
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < size && iy >= 0 && iy < size) data[iy * size + ix] = c;
  }
  function shine(cx, cy, r, c1 = WCOL, c2 = CCOL) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) { plot(cx, cy, c1); return; }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.45) ? c1 : c2;
      plot(cx + i, cy, c);
      plot(cx, cy + i, c);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, c1); plot(cx + 1, cy - 1, c1);
      plot(cx - 1, cy + 1, c1); plot(cx + 1, cy + 1, c1);
    }
    if (r >= 5) {
      plot(cx - 2, cy - 2, c2); plot(cx + 2, cy - 2, c2);
      plot(cx - 2, cy + 2, c2); plot(cx + 2, cy + 2, c2);
    }
  }
  // Dist from point (x,y) to segment (x1,y1)-(x2,y2); returns [dist, t]
  function segDist(x, y, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    return [Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)), t];
  }
  function drawDisc(L, cx, cy, r, ramp, occTag, gTag, specPow = 14) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / (r || 1), ny = dy / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.56 * ny + 0.68 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), specPow);
        const rim = d / r > 0.72 && nx + ny > 0.3 ? 0.14 : 0;
        const lum = clamp(0.14 + diff * 0.70 + spec * 0.42 + rim, 0, 1);
        setPx(L, x, y, pick(ramp, lum, x, y), occTag, lum, gTag);
      }
    }
  }
  function drawCapsule(L, x1, y1, x2, y2, r1, r2, shadeFn) {
    const minR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - minR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + minR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - minR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + minR));
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        const t = clamp(along / len, 0, 1);
        if (along < -r1 || along > len + r2) continue;
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        const dist = along < 0 ? Math.hypot(along, across) : (along > len ? Math.hypot(along - len, across) : Math.abs(across));
        if (dist > rad) continue;
        shadeFn(x, y, t, across / (rad || 1), along, rad, dist);
      }
    }
  }
  // Cylindrical wood/leather/metal grip helper oriented along (ux,uy)
  function drawCylShaft(L, x1, y1, x2, y2, r1, r2, opts) {
    const { ramp, occTag = 3, gTag = 2, wrapFreq = 0, grain = 0, metal = false, endCap = false } = opts;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const maxR = Math.max(r1, r2) + 2;
    const bx0 = Math.max(2, Math.floor(Math.min(x1, x2) - maxR));
    const bx1 = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + maxR));
    const by0 = Math.max(2, Math.floor(Math.min(y1, y2) - maxR));
    const by1 = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + maxR));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const px = x - x1, py = y - y1;
        const along = px * ux + py * uy;
        if (along < (endCap ? -r1 * 0.4 : 0) || along > len + (endCap ? r2 * 0.4 : 0)) continue;
        const t = clamp(along / len, 0, 1);
        const rad = r1 + (r2 - r1) * t;
        const across = px * vx + py * vy;
        if (Math.abs(across) > rad) continue;
        const f = clamp(across / (rad || 1), -1, 1);
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        // Surface normal perpendicular to axis facing light (-0.52, -0.58, 0.63)
        const nx = vx * f, ny = vy * f;
        const diff = clamp(-0.52 * nx - 0.58 * ny + 0.63 * z, 0, 1);
        let lum = metal ? (0.14 + diff * 0.72 + Math.pow(diff, 8) * 0.24) : (0.16 + diff * 0.66);
        if (wrapFreq > 0) {
          const ph = along * wrapFreq + across * 0.08;
          const wf = ph - Math.floor(ph);
          if (wf < 0.13 || wf > 0.89) lum -= 0.26;
          else if (wf > 0.25 && wf < 0.48) lum += 0.14;
          else lum += 0.04 * Math.sin(wf * Math.PI);
        }
        if (grain > 0) {
          lum += (noise(along * 0.09, across * 0.55) - 0.5) * grain;
        }
        if (f > 0.65) lum -= 0.08;
        setPx(L, x, y, pick(ramp, lum, x, y, 0.32), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawGem(L, cx, cy, rx, ry, ramp, occTag = 9, gTag = 6) {
    // Faceted jewel pointing slightly upright
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.abs(u) * 0.78 + Math.abs(v) * 0.78;
        const dEll = Math.hypot(u, v);
        if (Math.max(d * 1.12, dEll) > 1.0) continue;
        let lum = 0.42 - u * 0.32 - v * 0.36;
        // Facet table
        if (Math.abs(u) < 0.45 && Math.abs(v) < 0.45) lum += 0.16;
        else if (u < 0 && v < 0) lum += 0.22;
        else if (u > 0.15 && v > 0.15) lum -= 0.18;
        // Specular catchlight & bottom internal refraction
        if (Math.hypot(u + 0.32, v + 0.34) < 0.22) lum = 0.99;
        if (u > 0.05 && v > 0.3 && dEll > 0.55) lum = Math.max(lum, 0.62);
        setPx(L, x, y, pick(ramp, lum, x, y, 0.25), occTag, clamp(lum, 0, 1), gTag);
      }
    }
  }
  function drawQuad(L, ax, ay, bx, by, cx, cy, dx, dy, shadeFn) {
    const minX = Math.max(2, Math.floor(Math.min(ax, bx, cx, dx) - 1));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx, dx) + 1));
    const minY = Math.max(2, Math.floor(Math.min(ay, by, cy, dy) - 1));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy, dy) + 1));
    const poly = [[ax, ay], [bx, by], [cx, cy], [dx, dy]];
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = 3; i < 4; j = i++) {
          const xi = poly[i][0], yi = poly[i][1];
          const xj = poly[j][0], yj = poly[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }
  function drawPoly(L, pts, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    minX = Math.max(2, Math.floor(minX - 1)); maxX = Math.min(size - 3, Math.ceil(maxX + 1));
    minY = Math.max(2, Math.floor(minY - 1)); maxY = Math.min(size - 3, Math.ceil(maxY + 1));
    const n = pts.length;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)) inside = !inside;
        }
        if (inside) shadeFn(x, y);
      }
    }
  }


  const L = makeLayer();
  const cx = 82;
  // Fluffy white wide sleeves with iconic red serrated triangle cuff trim!
  const drawSleeve = (side) => {
    for (let y = 38; y <= 98; y++) {
      const t = (y - 38) / 60;
      const inner = cx + side * (22 + t * 14);
      const outer = cx + side * (26 + t * 38);
      const x0 = Math.floor(Math.min(inner, outer)), x1 = Math.ceil(Math.max(inner, outer));
      for (let x = x0; x <= x1; x++) {
        const f = Math.abs(x - inner) / (Math.abs(outer - inner) || 1);
        const tri = ((Math.floor(x / 6) & 1) ? (x % 6) : (6 - (x % 6))) * 0.8;
        const isRedTrim = y > 84 - tri;
        const lum = clamp(0.68 - side * 0.10 + (1 - f) * 0.24 - t * 0.08, 0.25, 0.99);
        if (isRedTrim) {
          setPx(L, x, y, pick(R.red, 0.50 - side * 0.12 + (98 - y) * 0.015, x, y, 0.24), 7, 0.6, 3);
        } else {
          setPx(L, x, y, pick(R.white, lum, x, y, 0.24), 1, lum, 2);
        }
      }
    }
  };
  drawSleeve(-1);
  drawSleeve(1);

  // Oversized rounded pure-white healer hood resting behind neck/shoulders
  for (let y = 18; y <= 56; y++) {
    for (let x = cx - 26; x <= cx + 26; x++) {
      const d = Math.hypot((x - cx) / 25, (y - 36) / 18);
      if (d > 1.0) continue;
      const lum = clamp(0.76 - (x - cx) * 0.008 - (y - 28) * 0.012, 0.4, 0.99);
      setPx(L, x, y, pick(R.white, lum, x, y, 0.24), 1, lum, 4);
    }
  }
  // Shadowed inner hood neck cutout
  drawDisc(L, cx, 39, 11.5, R.white, 1, 5, 6);
  for (let y = 30; y <= 46; y++) {
    for (let x = cx - 12; x <= cx + 12; x++) {
      if (Math.hypot((x - cx) / 11, (y - 38) / 8) < 1.0) setPx(L, x, y, R.silver[1], 1, 0.15, 5);
    }
  }

  // Main long pure-white healer robe skirt (y: 44..144)
  for (let y = 44; y <= 144; y++) {
    const t = (y - 44) / 100;
    const hw = 25 + t * 20;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const nx = dx / (hw || 1);
      const pleat = Math.sin(nx * 6.8) * 0.14;
      const lum = clamp(0.68 - nx * 0.12 + pleat + (1 - Math.abs(nx)) * 0.14, 0.3, 0.99);
      // Iconic white-mage crimson triangular serrated bottom border hem & central red seam stripe!
      const waveTri = Math.abs((((x - cx) + 120) % 16) - 8) * 1.4;
      const isHemRed = y >= 134 - waveTri && y <= 140;
      const isCenterRed = Math.abs(dx) <= 2.4 && y >= 56;
      const isHemBase = y > 140;
      if (isHemRed || isCenterRed) {
        setPx(L, x, y, pick(R.red, 0.56 - nx * 0.16, x, y, 0.24), 7, 0.6, 6);
      } else if (isHemBase) {
        setPx(L, x, y, pick(R.red, 0.36 - nx * 0.12, x, y, 0.24), 7, 0.4, 6);
      } else {
        setPx(L, x, y, pick(R.white, lum, x, y, 0.24), 1, lum, 1);
      }
    }
  }
  // Ornate diamond gold collar clasp at throat!
  drawPoly(L, [[cx, 44], [cx + 8, 52], [cx, 60], [cx - 8, 52]], (x, y) => {
    setPx(L, x, y, pick(R.gold, 0.68 - (x - cx) * 0.03 - (y - 52) * 0.02, x, y, 0.22), 2, 0.8, 7);
  });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let y = sprite.bbox.y0; y <= sprite.bbox.y1; y++) {
      const dx = y > 82 ? Math.round((y - 82) * 0.095 * wave) : 0;
      const sr = y * size;
      for (let x = sprite.bbox.x0; x <= sprite.bbox.x1; x++) {
        const c = sprite.col[sr + x];
        if (c) plot(x + dx, y, c);
      }
    }
    if (t >= 8 && t <= 32) {
      const lx = 54 + Math.round(((t - 8) / 24) * 58);
      const waveOff = Math.round((130 - 82) * 0.095 * wave);
      shine(lx + waveOff, 130, 3, WCOL, R.red[5]);
    }
    if (t >= 18 && t <= 30) shine(cx, 52, 4, WCOL, YCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return whiterobe_hi;
}
]);
