window.pixelBatch("2501-hi",[
function(){
const greatsword_hi = (() => {
  // 大剣　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const ox = 25, oy = 139;
  const toUV = diagBasis(ox, oy);
  // Pommel (u: -6..12)
  drawDisc(L, 26, 138, 12, R.gold, 2, 10, 12);
  drawDisc(L, 25, 137, 6.5, R.gold, 2, 10, 18);
  // Two-handed brown grip (u: 8..50)
  drawCylShaft(L, 31, 133, 61, 103, 6.2, 7.2, { ramp: R.wood, occTag: 3, gTag: 2, wrapFreq: 0.24, grain: 0.08 });
  // Gold grip center collar ring
  drawCylShaft(L, 45, 119, 49, 115, 7.8, 7.8, { ramp: R.gold, occTag: 2, gTag: 11, metal: true });
  // Broad silver double-edged blade (u: 52..156)
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 158) continue;
      // Slight taper near base, then sweeping diamond tip from u=132..158
      const baseFlare = u < 62 ? 1 + (62 - u) * 0.035 : 1;
      let hw = (12.8 - (u - 52) * 0.018) * baseFlare;
      if (u > 126) {
        const kt = (u - 126) / 32;
        hw = Math.max(0, 11.4 * Math.pow(1 - kt, 0.88) * (1 + 0.16 * Math.sin(kt * Math.PI)));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      // Crisp beveled facets + central deep fuller groove (u: 56..126)
      const inFuller = u > 55 && u < 126 && Math.abs(v) < 3.4 - Math.max(0, u - 110) * 0.12;
      let lum;
      const bru = (noise(u * 0.35, v * 0.9) - 0.5) * 0.05;
      if (inFuller) {
        const fn = Math.abs(v) / 3.4;
        lum = (v < 0 ? 0.18 : 0.36) + fn * 0.16;
        if (Math.abs(v + 0.5) < 0.7 && u > 58 && u < 122) lum = 0.09;
      } else if (v < 0) {
        // Upper-left bright razor facet
        lum = 0.72 + (1 - af) * 0.12 + af * 0.18 - u * 0.0005 + bru;
        if (af > 0.74) lum = Math.min(1, lum + 0.16);
      } else {
        // Lower-right shadowed steel facet with sky bounce rim
        lum = 0.30 + (1 - af) * 0.16 - af * 0.06 + bru;
        if (af > 0.80) lum = 0.54;
        if (u > 132 && af < 0.35) lum += 0.22;
      }
      // Subtle center ridge highlight past fuller
      if (u >= 126 && Math.abs(v) < 1.2) lum = 0.94;
      // Soft AO shadow right next to crossguard
      if (u < 60) lum *= 0.68 + (u - 52) * 0.04;
      // Edge bevel glint
      if (af > 0.90 && v < 0) lum = 0.98;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.26), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Ornate gold crossguard perpendicular to blade centered at (64, 100) -> u=55
  const gx = 64, gy = 100;
  for (let y = 55; y < 145; y++) {
    for (let x = 20; x < 110; x++) {
      const [u, v] = toUV(x, y);
      const du = u - 54;
      // Flared bar profile
      const av = Math.abs(v);
      if (av > 29) continue;
      let gh = 4.6 + Math.pow(av / 29, 2.2) * 3.8;
      if (av < 8) gh += (1 - av / 8) * 5.2; // diamond central ecusson
      // Quillon flared knobs at ends
      const endDist = Math.hypot(du, av - 26);
      if (Math.abs(du) <= gh || endDist <= 6.2) {
        const nz = Math.sqrt(Math.max(0.06, 1 - Math.pow(clamp(du / (gh || 1), -1, 1), 2) * 0.8));
        let lum = 0.28 + (-du / (gh || 1) * 0.34 - v / 29 * 0.20 + nz * 0.56);
        if (av < 7.5 && Math.abs(du) < 6.5) {
          lum = 0.56 + nz * 0.38 - du * 0.06;
          if (Math.hypot(du, v) < 2.6) lum = 0.96;
        }
        if (endDist <= 6.2 && av > 22) {
          const edx = du / 6.2, edy = (av - 26) / 6.2;
          const ez = Math.sqrt(Math.max(0.05, 1 - edx * edx - edy * edy));
          lum = 0.22 + (-edx * 0.45 + ez * 0.72);
        }
        if (Math.abs(du - gh) < 1.1) lum *= 0.65;
        setPx(L, x, y, pick(R.gold, lum, x, y, 0.3), 2, clamp(lum, 0, 1), 4);
      }
    }
  }
  addSeam(L, 1, 4, R.silver[1]);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sweeping = t >= 4 && t <= 34;
    const pos = sweeping ? 48 + ((t - 4) / 30) * 124 : -999;
    blit(sprite, 0, dy, sweeping ? (x, y, i, c) => {
      if (sprite.occ[i] !== 1) return null;
      const [u, v] = toUV(x, y);
      const d = Math.abs(u - pos + v * 0.55);
      if (d < 3.6) return WCOL;
      if (d < 8.0) return R.silver[7];
      return null;
    } : null);
    if (t >= 26 && t <= 34) {
      shine(136, 28 + dy, Math.max(0, 7 - Math.abs(t - 30) * 1.6), WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return greatsword_hi;
},
function(){
const scimitar_hi = (() => {
  // シミター　12fps・48コマ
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
  // Pommel & red wrapped grip centered lower-left (pivot ~42, 122)
  drawDisc(L, 26, 130, 10.5, R.gold, 2, 8, 14);
  drawDisc(L, 25, 129, 5.5, R.gold, 2, 8, 20);
  // Curved red grip running slightly up-right (31,126)->(64,104)
  drawCylShaft(L, 32, 126, 62, 104, 6.2, 6.8, { ramp: R.red, occTag: 7, gTag: 2, wrapFreq: 0.25 });
  // Sweeping gold knuckle-bow guard connecting pommel side up to crossguard
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const bx = 33 + Math.sin(t * 2.5) * 8 + t * 34;
    const by = 136 + Math.sin(t * Math.PI) * 10 - t * 24;
    drawDisc(L, bx, by, 3.6 - Math.abs(t - 0.5) * 0.8, R.gold, 2, 5, 14);
  }
  // Curved scimitar crescent blade sweeping steeply upward-right
  // Parameterized spine curve from root (62,102) -> tip (132,19)
  const samples = 220;
  function spine(t) {
    // Quadratic bezier: P0(56,108), P1(136,104), P2(126,18)
    const u = 1 - t;
    const x = u * u * 56 + 2 * u * t * 136 + t * t * 126;
    const y = u * u * 108 + 2 * u * t * 104 + t * t * 18;
    const tx = 2 * u * (136 - 56) + 2 * t * (126 - 136);
    const ty = 2 * u * (104 - 108) + 2 * t * (18 - 104);
    const l = Math.hypot(tx, ty) || 1;
    // Outward normal (down-right = cutting edge!)
    return { x, y, nx: -ty / l, ny: tx / l, tx: tx / l, ty: ty / l };
  }
  const spPts = [];
  for (let i = 0; i <= samples; i++) spPts.push(spine(i / samples));
  for (let y = 10; y < size - 10; y++) {
    for (let x = 25; x < size - 8; x++) {
      let bestD = 999, bestT = 0, bestSign = 0;
      for (let i = 0; i <= samples; i++) {
        const p = spPts[i];
        const dx = x - p.x, dy = y - p.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = i / samples; bestSign = dx * p.nx + dy * p.ny; }
      }
      const dist = Math.sqrt(bestD);
      // Asymmetric curved scimitar width: widest around t=0.45..0.6, sweeps to needle tip
      const edgeW = bestT < 0.08 ? 6.5 + bestT * 75 : (15.5 + Math.sin(Math.pow(bestT, 0.82) * Math.PI) * 11.0) * Math.pow(1 - bestT, 0.56);
      const backW = 3.5 * (1 - bestT * 0.65);
      if (bestSign > edgeW || bestSign < -backW) continue;
      if (bestT < 0.01) continue;
      const af = bestSign >= 0 ? bestSign / (edgeW || 1) : Math.abs(bestSign) / (backW || 1);
      // Dark spine ridge on upper-left, sweeping razor-bright silver cutting edge on lower-right!
      let lum;
      const bru = (noise(bestT * 18, dist * 0.45) - 0.5) * 0.05;
      if (bestSign < 0) {
        lum = 0.24 + (1 - af) * 0.30 + bru;
      } else if (af > 0.68) {
        // Gleaming honed cutting edge
        lum = 0.76 + (af - 0.68) * 0.75 + bru;
        if (af > 0.88) lum = 0.99;
      } else if (af < 0.14) {
        // Dark hollow grind ridge below spine
        lum = 0.18 + af * 1.4;
      } else {
        // Satin curving flat face
        lum = 0.42 + (1 - bestT * 0.3) * 0.16 + af * 0.28 + bru;
      }
      if (bestT < 0.09) lum *= 0.7 + bestT * 3.3;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.26), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Ornate swept gold crossguard quillon at (61,105)
  drawCapsule(L, 48, 86, 74, 121, 3.8, 4.4, (x, y, t, f, along, rad) => {
    const z = Math.sqrt(Math.max(0.05, 1 - f * f));
    let lum = 0.26 + (-f * 0.42 + z * 0.66);
    if (Math.abs(t - 0.5) < 0.18) lum += 0.18;
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.28), 2, clamp(lum, 0, 1), 4);
  });
  drawDisc(L, 48, 85, 5.2, R.gold, 2, 4, 16);
  drawDisc(L, 74, 121, 5.6, R.gold, 2, 4, 16);
  addSeam(L, 1, 4, R.silver[1]);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = -0.085 * pulse(t, 4, 18, 24, 38);
    const pivX = 43, pivY = 117;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const p = spine(0.14 + k * 0.84);
      const gx0 = p.x + p.nx * (12 * (1 - k * 0.5));
      const gy0 = p.y + p.ny * (12 * (1 - k * 0.5));
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const gx = pivX + (gx0 - pivX) * ca - (gy0 - pivY) * sa;
      const gy = pivY + (gx0 - pivX) * sa + (gy0 - pivY) * ca;
      if (t % 2 === 0 || k > 0.72) shine(gx, gy, k > 0.78 ? 7 : 3, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return scimitar_hi;
},
function(){
const claymore_hi = (() => {
  // クレイモア　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 138);
  // Heavy iron wheel pommel
  drawDisc(L, 26, 138, 10.5, R.dark, 1, 9, 14);
  drawDisc(L, 26, 138, 5.2, R.iron, 1, 9, 18);
  // Long brown leather grip
  drawCylShaft(L, 33, 131, 67, 97, 4.8, 5.8, { ramp: R.leather, occTag: 3, gTag: 2, wrapFreq: 0.25 });
  // Long slender double-edged silver blade (u: 58..159)
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const [u, v] = toUV(x, y);
      if (u < 58 || u > 159) continue;
      let hw = 8.4 - (u - 58) * 0.015;
      if (u > 136) {
        const kt = (u - 136) / 23;
        hw = Math.max(0, 7.2 * Math.pow(1 - kt, 0.85));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      const inFuller = u > 62 && u < 118 && Math.abs(v) < 1.9;
      let lum;
      if (inFuller) lum = v < 0 ? 0.16 : 0.34;
      else if (v < 0) lum = 0.72 + af * 0.22 + (noise(u * 0.4, v) - 0.5) * 0.04;
      else lum = 0.28 + (1 - af) * 0.16 + (af > 0.8 ? 0.22 : 0);
      if (af > 0.88 && v < 0) lum = 0.99;
      if (u >= 118 && Math.abs(v) < 0.9) lum = 0.94;
      if (u < 64) lum *= 0.72;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Signature V-shaped angled-upward black iron Scottish crossguard
  const cx = 67, cy = 97;
  // Center ecusson collar
  drawCapsule(L, 62, 102, 72, 92, 6.2, 5.2, (x, y, t, f, al) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    const lum = 0.20 + (-f * 0.35 + z * 0.62);
    setPx(L, x, y, pick(R.iron, lum, x, y), 1, lum, 4);
  });
  // Upper-left V arm reaching up toward blade
  drawCapsule(L, 66, 96, 51, 55, 3.6, 2.8, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    const lum = 0.20 + (-f * 0.4 + z * 0.65);
    setPx(L, x, y, pick(R.iron, lum, x, y), 1, lum, 4);
  });
  // Lower-right V arm reaching right-up toward blade
  drawCapsule(L, 68, 98, 109, 113, 3.6, 2.8, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    const lum = 0.16 + (-f * 0.38 + z * 0.60);
    setPx(L, x, y, pick(R.iron, lum, x, y), 1, lum, 4);
  });
  // Iconic quatrefoil ring terminals at both V-guard tips
  const drawQuatrefoil = (qx, qy) => {
    const offs = [[-4, -3], [4, -3], [-4, 4], [4, 4]];
    for (const [ox, oy] of offs) drawDisc(L, qx + ox, qy + oy, 3.8, R.iron, 1, 5, 16);
    drawDisc(L, qx, qy, 2.6, R.dark, 1, 5, 10);
    for (const [ox, oy] of offs) clearPx(L, Math.round(qx + ox), Math.round(qy + oy));
  };
  drawQuatrefoil(49, 51);
  drawQuatrefoil(113, 115);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.06 * Math.sin(t * Math.PI / 24);
    const pivX = 48, pivY = 116;
    const sweeping = t >= 8 && t <= 34;
    const pos = sweeping ? 62 + ((t - 8) / 26) * 100 : -999;
    blitRot(sprite, pivX, pivY, ang, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const [u, v] = toUV(x, y);
      if (u < 58) return null;
      const d = Math.abs(u - pos);
      if (d < 3.0) return WCOL;
      if (d < 6.5) return R.silver[7];
      return null;
    } : null);
    if (sweeping && t > 28) {
      const k = (t - 8) / 26;
      const sx = 66 + k * 72, sy = 98 - k * 72;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      shine(pivX + (sx - pivX) * ca - (sy - pivY) * sa, pivY + (sx - pivX) * sa + (sy - pivY) * ca, 5, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return claymore_hi;
},
function(){
const broadsword_hi = (() => {
  // ブロードソード　12fps・44コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(28, 136);
  // Chunky brass round pommel
  drawDisc(L, 29, 135, 11.5, R.brass, 2, 8, 14);
  drawDisc(L, 28, 134, 6.2, R.gold, 2, 8, 20);
  // Royal blue cloth wrapped grip
  drawCylShaft(L, 36, 128, 63, 101, 6.4, 7.0, { ramp: R.blue, occTag: 5, gTag: 2, wrapFreq: 0.28 });
  // Broad classic steel blade (u: 52..154)
  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 154) continue;
      let hw = 13.0 - (u - 52) * 0.014;
      if (u > 124) {
        const kt = (u - 124) / 30;
        hw = Math.max(0, 11.9 * Math.pow(1 - kt, 0.86) * (1 + 0.14 * Math.sin(kt * Math.PI)));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      const inFuller = u > 56 && u < 120 && Math.abs(v) < 2.8;
      let lum;
      if (inFuller) lum = v < 0 ? 0.22 : 0.36;
      else if (v < 0) lum = 0.74 + af * 0.18 + (noise(u * 0.3, v) - 0.5) * 0.04;
      else lum = 0.32 + (1 - af) * 0.16 + (af > 0.78 ? 0.22 : 0);
      if (af > 0.90 && v < 0) lum = 0.99;
      if (u >= 120 && Math.abs(v) < 1.1) lum = 0.93;
      if (u < 58) lum *= 0.7;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Straight brass crossguard centered at (64, 100)
  drawCapsule(L, 42, 78, 86, 122, 6.2, 6.2, (x, y, t, f, al) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    let lum = 0.24 + (-f * 0.44 + z * 0.68);
    if (Math.abs(t - 0.5) < 0.14) lum += 0.16;
    if (t < 0.12 || t > 0.88) lum += 0.1;
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.26), 2, clamp(lum, 0, 1), 4);
  });
  drawDisc(L, 42, 78, 6.8, R.gold, 2, 4, 16);
  drawDisc(L, 86, 122, 6.8, R.gold, 2, 4, 16);
  addSeam(L, 1, 4, R.silver[1]);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ang = 0.05 * Math.sin(t * Math.PI / 22);
    const sweeping = t >= 6 && t <= 28;
    const pos = sweeping ? 54 + ((t - 6) / 22) * 108 : -999;
    blitRot(sprite, 50, 114, ang, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const [u, v] = toUV(x, y);
      const d = Math.abs(u - pos + v * 0.65);
      if (d < 3.4) return WCOL;
      if (d < 7.2) return R.silver[7];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return broadsword_hi;
},
function(){
const holysword_hi = (() => {
  // 聖剣　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 138);
  // Gold filigree pommel
  drawDisc(L, 26, 138, 11.5, R.gold, 2, 9, 16);
  drawGem(L, 25, 137, 5.2, 5.2, R.blue, 5, 10);
  // White ribbed holy grip
  drawCylShaft(L, 34, 130, 62, 102, 5.8, 6.4, { ramp: R.white, occTag: 5, gTag: 2, wrapFreq: 0.30 });
  // Radiant white-silver blade (u: 50..158)
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const [u, v] = toUV(x, y);
      if (u < 50 || u > 158) continue;
      let hw = 13.0 - (u - 50) * 0.015;
      if (u > 126) {
        const kt = (u - 126) / 32;
        hw = Math.max(0, 11.8 * Math.pow(1 - kt, 0.86) * (1 + 0.14 * Math.sin(kt * Math.PI)));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      // Central radiant spine & subtle gold inlay near guard
      if (u > 54 && u < 78 && Math.abs(v) < 3.6 - (u - 54) * 0.13) {
        const gl = 0.56 + (1 - Math.abs(v) / 3.6) * 0.4;
        setPx(L, x, y, pick(R.gold, gl, x, y, 0.25), 2, gl, 3);
        continue;
      }
      let lum;
      if (v < 0) lum = 0.80 + af * 0.18;
      else lum = 0.42 + (1 - af) * 0.24 + (af > 0.78 ? 0.22 : 0);
      if (Math.abs(v) < 1.3) lum = 0.99;
      if (af > 0.88 && v < 0) lum = 1.0;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.22), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Winged golden crossguard sweeping forward-upward
  const wing = (sign) => {
    for (let f = 0; f <= 4; f++) {
      const len = 34 - f * 5.2;
      const bx = 64 + sign * 8, by = 100 + sign * 8;
      const ex = bx + sign * (len * 0.72) + (1 - f * 0.28) * 14;
      const ey = by + sign * (len * 0.72) - (1 - f * 0.28) * 14;
      drawCapsule(L, bx, by, ex, ey, 4.4 - f * 0.45, 2.0, (x, y, t, ff) => {
        const z = Math.sqrt(Math.max(0.06, 1 - ff * ff));
        let lum = 0.34 + (-ff * 0.38 + z * 0.62) + t * 0.16;
        if (f === 0 && t > 0.5) lum += 0.12;
        setPx(L, x, y, pick(R.gold, lum, x, y, 0.25), 2, clamp(lum, 0, 1), 4);
      });
    }
  };
  wing(-1);
  wing(1);
  // Central gold bezel & pulsing blue sapphire gem
  drawDisc(L, 62, 102, 11.2, R.gold, 2, 5, 16);
  drawGem(L, 61, 101, 7.6, 7.6, R.blue, 5, 6);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const sweeping = t >= 10 && t <= 34;
    const pos = sweeping ? 54 + ((t - 10) / 24) * 108 : -999;
    blit(sprite, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1 && sprite.occ[i] !== 2) return null;
      const [u, v] = toUV(x, y);
      if (u < 50) return null;
      const d = Math.abs(u - pos + v * 0.5);
      if (d < 4.0) return WCOL;
      if (d < 9.0) return YCOL;
      return null;
    } : null);
    // Blue sapphire pulse
    const gp = pulse(t, 2, 12, 16, 28);
    if (gp > 0.15) {
      shine(61, 101, gp > 0.72 ? 8 : (gp > 0.45 ? 5 : 2), WCOL, R.blue[5]);
    }
    if (t >= 28 && t <= 40) {
      shine(136, 28, Math.round(9 * pulse(t, 28, 33, 35, 40)), WCOL, YCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return holysword_hi;
},
function(){
const darkblade_hi = (() => {
  // 魔剣　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 138);
  // Dark iron skull-like heavy pommel
  drawDisc(L, 26, 138, 12, R.ebony, 4, 9, 14);
  drawGem(L, 25, 137, 4.6, 4.6, R.red, 7, 10);
  // Dark obsidian wrapped grip
  drawCylShaft(L, 33, 131, 61, 103, 6.2, 7.2, { ramp: R.ebony, occTag: 4, gTag: 2, wrapFreq: 0.25 });
  // Jagged serrated obsidian greatsword blade (u: 52..158)
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 158) continue;
      // Sharp jagged teeth protruding along both edges!
      const toothPhase = ((u - 56) / 18) % 1;
      const tooth = (u > 60 && u < 140) ? (toothPhase < 0.35 ? (toothPhase / 0.35) * 4.8 : (1 - (toothPhase - 0.35) / 0.65) * 4.8) : 0;
      let hw = 10.6 + tooth;
      if (u > 132) {
        const kt = (u - 132) / 26;
        hw = Math.max(0, 12.2 * Math.pow(1 - kt * kt, 0.72));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      // Obsidian core + glowing purple edge tint
      let lum = v < 0 ? 0.30 + af * 0.28 : 0.14 + (1 - af) * 0.18;
      if (noise(u * 0.28, v * 0.35) > 0.62) lum += 0.08;
      if (af > 0.76) {
        const edgeLum = 0.50 + (af - 0.76) * 2.1;
        setPx(L, x, y, pick(R.purple, edgeLum, x, y, 0.28), 4, edgeLum, 1);
        continue;
      }
      setPx(L, x, y, pick(R.ebony, lum, x, y, 0.3), 4, clamp(lum, 0, 1), 1);
    }
  }
  // Spiked dark crossguard
  drawCapsule(L, 38, 74, 88, 124, 5.2, 5.2, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    const lum = 0.22 + (-f * 0.36 + z * 0.58) + (Math.abs(t - 0.5) < 0.15 ? 0.12 : 0);
    setPx(L, x, y, pick(R.iron, lum, x, y, 0.3), 4, lum, 4);
  });
  // Guard horns pointing toward blade tip
  drawCapsule(L, 42, 78, 52, 54, 4.2, 1.2, (x, y, t, f) => {
    setPx(L, x, y, pick(R.iron, 0.35 - f * 0.25 + t * 0.2, x, y), 4, 0.4, 4);
  });
  drawCapsule(L, 84, 120, 108, 110, 4.2, 1.2, (x, y, t, f) => {
    setPx(L, x, y, pick(R.iron, 0.25 - f * 0.2 + t * 0.2, x, y), 4, 0.3, 4);
  });
  // Center red ruby eye gem
  drawDisc(L, 62, 102, 10.2, R.iron, 4, 5, 14);
  drawGem(L, 61, 101, 6.8, 6.8, R.red, 7, 6);
  const sprite = outlineLayer(L, false);

  const runePts = [
    [76, 88], [86, 78], [96, 68], [106, 58], [116, 48], [126, 38]
  ];
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const tremble = (t >= 18 && t <= 26 && (t & 1) === 0) ? 2 : (t >= 34 && t <= 38 && (t & 1) === 1 ? -2 : 0);
    blit(sprite, tremble, 0);
    // Pulsing cursed purple glyphs running up blade core
    for (let i = 0; i < runePts.length; i++) {
      const [rx, ry] = runePts[i];
      const w = Math.sin((t * 2 * Math.PI / 48) - i * 0.9);
      const rc = w > 0.55 ? R.purple[7] : w > 0.1 ? R.purple[5] : w > -0.4 ? R.purple[4] : R.purple[2];
      const rc2 = w > 0.45 ? R.purple[6] : R.purple[3];
      for (let d = -3; d <= 3; d++) {
        plot(rx + tremble + d, ry - d, Math.abs(d) <= 1 ? rc : rc2);
      }
      plot(rx + tremble - 2, ry - 2, rc2);
      plot(rx + tremble + 2, ry + 2, rc2);
      plot(rx + tremble - 1, ry + 1, rc);
      plot(rx + tremble + 1, ry - 1, rc);
      if (w > 0.72) shine(rx + tremble, ry, 4, R.purple[7], R.purple[5]);
    }
    // Red gem double-blink
    const gp = pulse(t, 6, 12, 14, 22) + pulse(t, 30, 34, 36, 42);
    if (gp > 0.2) {
      shine(61 + tremble, 101, gp > 0.72 ? 6 : 3, WCOL, R.red[5]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return darkblade_hi;
},
function(){
const odachi_hi = (() => {
  // 大太刀　12fps・48コマ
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
  // Gently curved long katana / odachi from pommel (18,144) -> tsuba (60,103) -> tip (148,18)
  function katCurve(t) {
    const u = 1 - t;
    // Slight upward concave sori bend
    const x = u * u * 18 + 2 * u * t * 92 + t * t * 149;
    const y = u * u * 144 + 2 * u * t * 88 + t * t * 17;
    const tx = 2 * u * (92 - 18) + 2 * t * (149 - 92);
    const ty = 2 * u * (88 - 144) + 2 * t * (17 - 88);
    const l = Math.hypot(tx, ty) || 1;
    return { x, y, nx: -ty / l, ny: tx / l, tx: tx / l, ty: ty / l };
  }
  const N = 72;
  const pts = [];
  for (let i = 0; i <= N; i++) pts.push(katCurve(i / N));

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      // Fast diagonal band reject so init stays < 8ms
      if (Math.abs((x + y) - 164) > 28) continue;
      let bestD = 9999, bestT = 0, sgn = 0;
      for (let i = 0; i <= N; i++) {
        const p = pts[i];
        const dx = x - p.x, dy = y - p.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = i / N; sgn = dx * p.nx + dy * p.ny; }
      }
      if (bestT < 0.015 || bestT > 0.995) continue;
      if (bestT < 0.30) {
        // Tsuka handle with crisp diamond hishimaki black cord wrap over gold-cream samegawa
        const w = 5.4;
        if (Math.abs(sgn) > w) continue;
        if (bestT < 0.05) {
          // Gold kashira pommel cap
          const f = sgn / w;
          const z = Math.sqrt(Math.max(0.05, 1 - f * f));
          setPx(L, x, y, pick(R.gold, 0.25 + (-f * 0.4 + z * 0.68), x, y, 0.25), 2, 0.6, 5);
        } else {
          // Diamond cord pattern!
          const uCord = (bestT - 0.05) * 34;
          const vCord = sgn / w;
          const dia = Math.abs(((uCord % 1) - 0.5) * 2) + Math.abs(vCord);
          const f = sgn / w;
          const z = Math.sqrt(Math.max(0.06, 1 - f * f));
          if (dia < 0.62) {
            // Pale rayskin diamond peek
            setPx(L, x, y, pick(R.white, 0.48 + z * 0.36 - f * 0.18, x, y, 0.25), 1, 0.7, 2);
          } else {
            const cord = 0.22 + (-f * 0.3 + z * 0.48);
            setPx(L, x, y, pick(R.ebony, cord, x, y, 0.28), 4, cord, 2);
          }
        }
      } else if (bestT < 0.345) {
        // Gold habaki blade collar
        const w = 6.2;
        if (Math.abs(sgn) > w) continue;
        const f = sgn / w;
        const z = Math.sqrt(Math.max(0.06, 1 - f * f));
        setPx(L, x, y, pick(R.gold, 0.34 + (-f * 0.4 + z * 0.62), x, y, 0.25), 2, 0.7, 3);
      } else {
        // Long graceful curved steel blade with undulating hamon temper line!
        const bt = (bestT - 0.345) / 0.65;
        const backW = 3.2 * (1 - bt * 0.28);
        let edgeW = 7.4 * (1 - bt * 0.16);
        if (bt > 0.85) edgeW *= Math.max(0, 1 - Math.pow((bt - 0.85) / 0.15, 1.35));
        if (sgn < -backW || sgn > edgeW) continue;
        const hamon = edgeW * (0.42 + 0.16 * Math.sin(bt * 38));
        let lum;
        if (sgn < 0) {
          lum = 0.26 + (1 + sgn / (backW || 1)) * 0.24;
        } else if (sgn < hamon) {
          // Satin dark-steel shinogi ji
          lum = 0.44 + (sgn / (hamon || 1)) * 0.14;
        } else {
          // Gleaming pale wavy ha cutting edge
          const ef = (sgn - hamon) / (edgeW - hamon || 1);
          lum = 0.80 + ef * 0.20;
          if (Math.abs(sgn - hamon) < 0.9) lum = 0.98;
        }
        setPx(L, x, y, pick(R.silver, lum, x, y, 0.22), 1, clamp(lum, 0, 1), 1);
      }
    }
  }
  // Small round ornate gold tsuba guard at t=0.305
  const tp = katCurve(0.305);
  for (let y = Math.floor(tp.y - 16); y <= Math.ceil(tp.y + 16); y++) {
    for (let x = Math.floor(tp.x - 16); x <= Math.ceil(tp.x + 16); x++) {
      const dx = x - tp.x, dy = y - tp.y;
      const al = dx * tp.tx + dy * tp.ty;
      const ac = dx * tp.nx + dy * tp.ny;
      if (Math.hypot(al * 2.4, ac) > 13.0) continue;
      let lum = 0.34 + (-al * 0.08 - ac * 0.03) + 0.34;
      if (Math.hypot(al * 2.4, ac) > 10.2) lum += 0.16;
      setPx(L, x, y, pick(R.gold, lum, x, y, 0.26), 2, clamp(lum, 0, 1), 4);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.2);
    blit(sprite, 0, dy);
    if (t >= 6 && t <= 34) {
      const k = (t - 6) / 28;
      const p = katCurve(0.35 + k * 0.63);
      const sx = p.x + p.nx * 3.8, sy = p.y + p.ny * 3.8 + dy;
      shine(sx, sy, k > 0.84 ? 7 : 3, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return odachi_hi;
},
function(){
const halberd_hi = (() => {
  // ハルバード　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  // Steel butt spike cap
  drawDisc(L, 21, 141, 6.2, R.steel, 1, 8, 16);
  // Long warm wooden shaft from (24,138) -> (112,50)
  drawCylShaft(L, 24, 138, 114, 48, 5.2, 5.6, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.12 });
  // Tall pointed steel spearhead tip (112,50)->(150,14)
  const toTip = diagBasis(110, 52);
  for (let y = 8; y < 64; y++) {
    for (let x = 100; x < 156; x++) {
      const [u, v] = toTip(x, y);
      if (u < -4 || u > 56) continue;
      let hw = u < 14 ? 4.8 + (u + 4) * 0.2 : Math.max(0, 8.4 * (1 - (u - 14) / 42));
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      const lum = v < 0 ? 0.72 + af * 0.24 : 0.28 + (1 - af) * 0.18 + (af > 0.75 ? 0.2 : 0);
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.25), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Curved wicked steel back hook/fluke on lower-right of socket (104,64)->(140,86)
  for (let y = 52; y < 98; y++) {
    for (let x = 96; x < 148; x++) {
      const dx = x - 102, dy = y - 62;
      const t = clamp(dx / 38, 0, 1);
      const archY = t * 10 + t * t * 16;
      const hw = (1 - t * 0.85) * 6.5;
      const d = dy - archY;
      if (d < -hw || d > hw * 0.85 || dx < -2 || dx > 40) continue;
      const lum = d < 0 ? 0.62 + (1 - t) * 0.18 : 0.22 + (1 - Math.abs(d) / (hw || 1)) * 0.15;
      setPx(L, x, y, pick(R.steel, lum, x, y, 0.26), 1, lum, 5);
    }
  }
  // Large silver crescent axe blade on upper-left of head!
  const axCx = 94, axCy = 66;
  for (let y = 20; y < 108; y++) {
    for (let x = 32; x < 110; x++) {
      // Crescent oriented facing up-left: outer arc centered at (96,68) radius 42, inner cutout closer to shaft
      const [u, v] = toTip(x, y);
      // Local blade region: v in [-52..-3], u in [-34..26]
      if (v > -2 || v < -56 || u < -38 || u > 28) continue;
      const rOuter = Math.hypot((u + 2) / 33, (v + 8) / 40);
      const flare = 0.72 + Math.abs(u + 4) * 0.015;
      if (rOuter > 1.0) continue;
      // Curved neck cutout connecting to socket
      const neckCut = Math.abs(u + 4) > 10 + Math.abs(v + 4) * 0.62 && v > -26;
      if (neckCut) continue;
      // Sharp honed curved edge!
      let lum;
      if (rOuter > 0.78) {
        lum = 0.78 + (rOuter - 0.78) * 1.0;
        if (rOuter > 0.90) lum = 0.99;
      } else {
        lum = 0.36 + (u + 34) / 60 * 0.26 + (-v / 52) * 0.18 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.06;
      }
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Steel collar sleeve & gold brass rivets mounting head to shaft
  drawCylShaft(L, 94, 68, 114, 48, 7.6, 8.2, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  drawDisc(L, 102, 60, 2.8, R.gold, 2, 6, 18);
  drawDisc(L, 108, 54, 2.8, R.gold, 2, 6, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = -0.06 * pulse(t, 4, 18, 24, 38);
    const pivX = 28, pivY = 134;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    if (t >= 12 && t <= 23) {
      const [gx, gy] = rot(68, 42);
      shine(gx, gy, Math.round(7 * pulse(t, 12, 16, 18, 23)), WCOL, CCOL);
    }
    if (t >= 26 && t <= 36) {
      const [gx, gy] = rot(144, 18);
      shine(gx, gy, Math.round(7 * pulse(t, 26, 30, 32, 36)), WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return halberd_hi;
},
function(){
const battleaxe_hi = (() => {
  // 戦斧　12fps・44コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 136);
  // Steel butt cap
  drawDisc(L, 26, 136, 9.5, R.steel, 1, 9, 14);
  // Short brown wooden shaft with dark leather cross-wrap grip
  drawCylShaft(L, 30, 132, 108, 54, 6.2, 6.8, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.14 });
  drawCylShaft(L, 35, 127, 68, 94, 6.8, 6.8, { ramp: R.leather, occTag: 3, gTag: 3, wrapFreq: 0.25 });
  // Thick ash-grey steel single-sided crescent blade facing lower-right!
  const axPivotX = 104, axPivotY = 58;
  for (let y = 26; y < 126; y++) {
    for (let x = 68; x < 146; x++) {
      const [u, v] = toUV(x, y);
      // v > 0 is lower-right crescent axe blade
      if (v < -4 || v > 56 || u < 54 || u > 134) continue;
      const flare = 1 + 0.16 * Math.sin(clamp(v / 52, 0, 1) * Math.PI);
      const rEdge = Math.hypot((u - 95) / (41 * flare), (v + 8) / 58);
      if (rEdge > 1.0) continue;
      // Neck taper connecting sharply to socket with flared crescent beard
      const neckMax = 12 + Math.pow(Math.max(0, v) / 48, 1.1) * 32;
      if (v < 34 && Math.abs(u - 95) > neckMax) continue;
      let lum;
      const bru = (noise(x * 0.24, y * 0.24) - 0.5) * 0.08;
      if (rEdge > 0.77) {
        // Gleaming beveled cutting arc
        lum = 0.74 + (rEdge - 0.77) * 1.1;
        if (rEdge > 0.89) lum = 0.99;
        setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 1);
      } else {
        // Forged iron body with hammer texture
        lum = 0.28 + (1 - rEdge) * 0.28 + (120 - x) * 0.004 + bru;
        setPx(L, x, y, pick(R.iron, lum, x, y, 0.34), 1, clamp(lum, 0, 1), 1);
      }
    }
  }
  // Rear iron fastener lug & top finial spike
  drawCapsule(L, 90, 56, 70, 42, 6.0, 2.8, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    setPx(L, x, y, pick(R.iron, 0.26 + (-f * 0.38 + z * 0.55), x, y), 1, 0.45, 5);
  });
  drawCapsule(L, 102, 60, 118, 44, 6.2, 1.5, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, 0.5 - f * 0.3 + t * 0.25, x, y), 1, 0.55, 5);
  });
  // Central collar band + gold rivet
  drawCylShaft(L, 88, 74, 108, 54, 9.2, 9.2, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  drawDisc(L, 98, 64, 3.6, R.gold, 2, 6, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ang = -0.09 * pulse(t, 4, 16, 22, 34);
    const pivX = 36, pivY = 126;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      const sx0 = 126 + Math.sin(k * Math.PI) * 10 - k * 4;
      const sy0 = 56 + k * 54;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = pivX + (sx0 - pivX) * ca - (sy0 - pivY) * sa;
      const sy = pivY + (sx0 - pivX) * sa + (sy0 - pivY) * ca;
      shine(sx, sy, (k > 0.35 && k < 0.65) ? 6 : 2, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return battleaxe_hi;
},
function(){
const greataxe_hi = (() => {
  // 両手大斧　12fps・48コマ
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


  
  function diagBasis(ox, oy) {
    const inv = 0.70710678;
    return (x, y) => {
      const dx = x - ox, dy = y - oy;
      // u = along blade (up-right), v = across blade (down-right)
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 138);
  // Gold butt pommel
  drawDisc(L, 26, 138, 10.5, R.gold, 2, 9, 14);
  // Long black/gunmetal shaft from (28,136) -> (134,30)
  drawCylShaft(L, 28, 136, 134, 30, 5.8, 6.2, { ramp: R.ebony, occTag: 4, gTag: 2, grain: 0.08 });
  // Spear tip finial at top-right (130,34)->(148,16)
  drawCapsule(L, 128, 36, 146, 18, 6.2, 0.8, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, 0.62 - f * 0.35 + t * 0.2, x, y), 1, 0.65, 5);
  });
  // Huge symmetrical double-bladed crescent steel head centered at u=96!
  const drawBlade = (sign) => {
    for (let y = 14; y < 148; y++) {
      for (let x = 14; x < 148; x++) {
        const [u, v] = toUV(x, y);
        const sv = v * sign;
        if (sv < 4 || sv > 60 || u < 56 || u > 136) continue;
        // Symmetrical flared curved axe wings
        const rEdge = Math.hypot((u - 96) / 38, (sv - 4) / 52);
        if (rEdge > 1.0) continue;
        // Deep crescent waist cutout near shaft
        const neckMax = 14 + Math.max(0, sv - 10) * 0.72;
        if (sv < 28 && Math.abs(u - 96) > neckMax) continue;
        const bru = (noise(x * 0.2, y * 0.2) - 0.5) * 0.11 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.05;
        let lum;
        if (rEdge > 0.76) {
          lum = 0.74 + (rEdge - 0.76) * 1.1;
          if (rEdge > 0.89) lum = 0.99;
          setPx(L, x, y, pick(R.silver, lum, x, y, 0.22), 1, lum, sign < 0 ? 1 : 3);
        } else {
          const faceShift = sign < 0 ? 0.14 : -0.06;
          lum = 0.34 + faceShift + (1 - rEdge) * 0.22 + (u - 70) * 0.002 + bru;
          setPx(L, x, y, pick(R.iron, lum, x, y, 0.3), 1, clamp(lum, 0, 1), sign < 0 ? 1 : 3);
        }
      }
    }
  };
  drawBlade(-1);
  drawBlade(1);
  // Central heavy dark iron boss + ornate gold studs!
  drawDisc(L, 94, 70, 15.5, R.iron, 1, 4, 14);
  drawDisc(L, 94, 70, 10.2, R.dark, 1, 4, 12);
  drawDisc(L, 94, 70, 4.2, R.gold, 2, 6, 18);
  const studs = [[-9, -9], [9, -9], [-9, 9], [9, 9]];
  for (const [sx, sy] of studs) drawDisc(L, 94 + sx, 70 + sy, 2.8, R.gold, 2, 6, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sw1 = t >= 4 && t <= 22;
    const sw2 = t >= 24 && t <= 42;
    const p1 = sw1 ? 56 + ((t - 4) / 18) * 80 : -999;
    const p2 = sw2 ? 56 + ((t - 24) / 18) * 80 : -999;
    blit(sprite, 0, dy, (sw1 || sw2) ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const [u, v] = toUV(x, y);
      if (sw1 && v < -12) {
        const d = Math.abs(u - p1 + v * 0.25);
        if (d < 3.4) return WCOL;
        if (d < 7.2) return R.silver[7];
      }
      if (sw2 && v > 12) {
        const d = Math.abs(u - p2 - v * 0.25);
        if (d < 3.4) return WCOL;
        if (d < 7.2) return R.silver[7];
      }
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return greataxe_hi;
}
]);
