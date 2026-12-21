window.pixelBatch("2521-hi",[
function(){
const steelchakram_hi = (() => {
  // 鋼のチャクラム　12fps・48コマ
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
  // Slightly tilted circular steel throwing ring matching ref16 perspective
  const tiltA = -0.52;
  const ct = Math.cos(tiltA), st = Math.sin(tiltA);
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = x - cx, dy = y - cy;
      const rx = dx * ct - dy * st;
      const ry = dx * st + dy * ct;
      // Subtle ellipse compression along tilted plane
      const d = Math.hypot(rx * 1.07, ry * 0.93);
      const rOut = 60, rIn = 40;
      if (d > rOut || d < rIn) continue;
      const frac = (d - rIn) / (rOut - rIn); // 0=inner edge, 1=outer razor edge
      const ang = Math.atan2(dy, dx);
      // Blue cloth wrapped grip occupying lower-left to lower-right bottom arc (~1.05..2.55 rad)
      if (ang > 1.15 && ang < 2.48) {
        const wf = ((ang - 1.15) * 10);
        const seam = (wf - Math.floor(wf)) < 0.14;
        const arch = Math.sin(frac * Math.PI);
        let lum = 0.24 + arch * 0.44 - Math.cos(ang + 0.6) * 0.14;
        if (seam) lum -= 0.22;
        setPx(L, x, y, pick(R.blue, lum, x, y, 0.28), 5, clamp(lum, 0, 1), 2);
        continue;
      }
      // Razor-beveled silver chakram ring with crisp metallic rim & brushed sheen
      const topLit = clamp(0.5 - Math.cos(ang + 2.35) * 0.32, 0, 1);
      let lum;
      if (frac > 0.66) {
        // Gleaming beveled outer cutting edge
        lum = 0.72 + (frac - 0.66) * 0.8 + topLit * 0.16;
        if (frac > 0.88) lum = 0.99;
      } else if (frac < 0.14) {
        lum = 0.18 + topLit * 0.18; // recessed inner bevel shadow
      } else {
        lum = 0.26 + topLit * 0.40 + (noise(rx * 0.15, ry * 0.15) - 0.5) * 0.06;
      }
      // Slight bevel ridge separating flat body from sharpened outer rim
      if (Math.abs(frac - 0.65) < 0.05) lum -= 0.16;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.25), 1, clamp(lum, 0, 1), 1);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.14 * Math.sin(t * Math.PI / 24);
    blitRot(sprite, cx, cy, ang);
    // Bright white gleam orbiting sharp outer cutting edge!
    const a = t * 2 * Math.PI / 48 - 1.2 + ang;
    const gx = cx + Math.cos(a) * 56;
    const gy = cy + Math.sin(a) * 55;
    if (t % 3 !== 2) shine(gx, gy, t % 8 < 3 ? 6 : 3, WCOL, CCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return steelchakram_hi;
},
function(){
const woodboomerang_hi = (() => {
  // 木のブーメラン　12fps・48コマ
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
  // Smooth right-pointing V wooden boomerang curve (< opening left, bend at right)
  function boomCurve(s) {
    // s in [-1..1]: -1 top tip (38,30), 0 elbow (122,82), +1 bottom tip (38,134)
    const u = 1 - Math.abs(s);
    const x = 38 + Math.pow(u, 0.78) * 86;
    const y = 82 + s * 52;
    return [x, y];
  }
  const N = 84;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const s = -1 + (i / N) * 2;
    pts.push({ s, p: boomCurve(s) });
  }
  for (let y = 14; y < size - 14; y++) {
    for (let x = 18; x < size - 14; x++) {
      let bestD = 9999, bestS = 0, bestP = pts[0].p;
      for (let i = 0; i <= N; i++) {
        const q = pts[i];
        const dx = x - q.p[0], dy = y - q.p[1];
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestS = q.s; bestP = q.p; }
      }
      const dist = Math.sqrt(bestD);
      const halfW = 13.0 - Math.abs(bestS) * 2.0;
      if (dist > halfW) continue;
      const frac = dist / (halfW || 1);
      const z = Math.sqrt(Math.max(0.05, 1 - frac * frac));
      // Smooth aerodynamic wooden wing shading + fine wood grain lines
      const lit = (y < bestP[1] ? 0.16 : -0.14) + (x > bestP[0] ? 0.08 : -0.06);
      const gr = (noise(bestS * 14, dist * 0.45) - 0.5) * 0.14;
      let lum = 0.28 + z * 0.50 + lit + gr;
      // Rustic painted white & warm orange geometric bands across wings!
      const absS = Math.abs(bestS);
      if (absS > 0.18 && absS < 0.28) {
        setPx(L, x, y, pick(R.orange, lum + 0.12, x, y, 0.26), 3, lum, 2);
      } else if (absS > 0.29 && absS < 0.36) {
        setPx(L, x, y, pick(R.white, lum + 0.14, x, y, 0.24), 3, lum, 3);
      } else if (absS > 0.58 && absS < 0.65) {
        setPx(L, x, y, pick(R.white, lum + 0.14, x, y, 0.24), 3, lum, 3);
      } else if (absS > 0.66 && absS < 0.76) {
        setPx(L, x, y, pick(R.orange, lum + 0.10, x, y, 0.26), 3, lum, 2);
      } else {
        setPx(L, x, y, pick(R.wood, lum, x, y, 0.30), 3, clamp(lum, 0, 1), 1);
      }
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.08 * Math.sin(t * Math.PI / 24);
    const pivX = 82, pivY = 82;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const [bx, by] = boomCurve(-0.85 + k * 1.7);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = pivX + (bx + 4 - pivX) * ca - (by - pivY) * sa;
      const sy = pivY + (bx + 4 - pivX) * sa + (by - pivY) * ca;
      shine(sx, sy, (k > 0.4 && k < 0.6) ? 5 : 2, YCOL, R.orange[5]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return woodboomerang_hi;
},
function(){
const ironflail_hi = (() => {
  // 鉄のフレイル　12fps・48コマ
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


  // Separate handle layer + dynamic chain links + spiked steel flail ball layer!
  const Lh = makeLayer();
  // Gold pommel cap at bottom-left (26,136)
  drawDisc(Lh, 26, 136, 9.5, R.gold, 2, 9, 16);
  // Wooden handle with leather lower grip running up-right to (88,42)
  drawCylShaft(Lh, 30, 131, 88, 42, 5.2, 5.6, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.14 });
  drawCylShaft(Lh, 31, 130, 56, 92, 5.8, 5.8, { ramp: R.leather, occTag: 3, gTag: 3, wrapFreq: 0.25 });
  // Steel ferrule cap & eyelet ring at top tip (88,42)
  drawCylShaft(Lh, 82, 51, 91, 37, 6.8, 6.8, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  drawDisc(Lh, 92, 35, 5.0, R.silver, 1, 5, 16);
  const sHandle = outlineLayer(Lh, false);

  // Pre-render centered spiked steel flail ball sprite (centered at 82, 82)
  const Lb = makeLayer();
  const bcx = 82, bcy = 82, bR = 20;
  function spike(tx, ty, bx, by, br) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const x0 = Math.floor(Math.min(tx, bx) - br - 2), x1 = Math.ceil(Math.max(tx, bx) + br + 2);
    const y0 = Math.floor(Math.min(ty, by) - br - 2), y1 = Math.ceil(Math.max(ty, by) + br + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - bx, py = y - by;
        const proj = (px * dx + py * dy) / len;
        if (proj < -1 || proj > len) continue;
        const t = clamp(proj / len, 0, 1);
        const rad = br * (1 - t);
        const perp = px * nx + py * ny;
        if (Math.abs(perp) > rad) continue;
        const f = rad > 0.01 ? perp / rad : 0;
        const z = Math.sqrt(Math.max(0.04, 1 - f * f));
        const dotL = clamp(-0.5 * (nx * f) - 0.56 * (ny * f) + 0.66 * z, 0, 1);
        setPx(Lb, x, y, pick(R.silver, 0.16 + dotL * 0.78 + t * 0.12, x, y, 0.28), 1, dotL, 1);
      }
    }
  }
  const backSp = [[0, -34], [25, -24], [34, 0], [25, 25], [0, 34], [-25, 25], [-34, 0], [-25, -24]];
  for (const [sx, sy] of backSp) spike(bcx + sx, bcy + sy, bcx, bcy, 6.2);
  drawDisc(Lb, bcx, bcy, bR, R.iron, 1, 2, 12);
  // Subtle metallic specular dome
  drawDisc(Lb, bcx - 4, bcy - 4, 12, R.silver, 1, 2, 18);
  drawDisc(Lb, bcx, bcy, bR, R.iron, 1, 2, 10);
  // Redraw sphere cleanly with sharp highlight
  for (let y = bcy - bR; y <= bcy + bR; y++) {
    for (let x = bcx - bR; x <= bcx + bR; x++) {
      const dx = x - bcx, dy = y - bcy;
      if (Math.hypot(dx, dy) > bR) continue;
      const nx = dx / bR, ny = dy / bR;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const diff = clamp(-0.48 * nx - 0.52 * ny + 0.70 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.35 * nx - 0.45 * ny + 0.82 * nz, 0, 1), 16);
      setPx(Lb, x, y, pick(R.silver, clamp(0.10 + diff * 0.68 + spec * 0.52, 0, 1), x, y, 0.28), 1, diff, 2);
    }
  }
  // Front-facing protruding spikes
  spike(bcx - 10, bcy - 10, bcx - 2, bcy - 2, 5.2);
  spike(bcx + 11, bcy + 11, bcx + 3, bcy + 3, 5.2);
  spike(bcx + 10, bcy - 10, bcx + 2, bcy - 2, 4.8);
  const sBall = outlineLayer(Lb, false);

  function drawLink(cx, cy, vert) {
    cx = Math.round(cx); cy = Math.round(cy);
    const rx = vert ? 4 : 7, ry = vert ? 7 : 4;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.05 || d < 0.42) continue;
        let c;
        if (d > 0.88 || d < 0.52) c = outSlate;
        else c = (dx + dy < -1) ? R.silver[7] : (dx + dy > 2 ? R.iron[2] : R.silver[4]);
        plot(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const lift = Math.sin(t * Math.PI / 24);
    const hAng = -0.07 * lift;
    const pivX = 32, pivY = 128;
    blitRot(sHandle, pivX, pivY, hAng);
    const tx = pivX + Math.cos(hAng) * (92 - pivX) - Math.sin(hAng) * (35 - pivY);
    const ty = pivY + Math.sin(hAng) * (92 - pivX) + Math.cos(hAng) * (35 - pivY);
    // Heavy lagging pendulum chain & spiked steel ball!
    const swing = 0.24 * Math.sin((t - 8) * Math.PI / 24);
    const chainLen = 54;
    const bx = tx + 16 + Math.sin(swing) * chainLen;
    const by = ty + 14 + Math.cos(swing) * chainLen;
    for (let i = 0; i <= 4; i++) {
      const u = i / 5;
      const lx = tx + (bx - tx) * u;
      const ly = ty + (by - 16 - ty) * u;
      drawLink(lx, ly, (i & 1) === 1);
    }
    blit(sBall, Math.round(bx - bcx), Math.round(by - bcy));
    if (t >= 18 && t <= 26) shine(bx - 7, by - 7, 5, WCOL, CCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return ironflail_hi;
},
function(){
const foilrapier_hi = (() => {
  // 細身のレイピア　12fps・44コマ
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
      return [dx * inv - dy * inv, dx * inv + dy * inv];
    };
  }

  const L = makeLayer();
  const toUV = diagBasis(26, 138);
  // Silver pommel finial
  drawDisc(L, 26, 138, 8.2, R.silver, 1, 9, 16);
  // Navy blue spiral grip
  drawCylShaft(L, 31, 133, 58, 106, 4.6, 4.8, { ramp: R.navy, occTag: 5, gTag: 2, wrapFreq: 0.30 });
  // Swept silver knuckle-bow guard curving gracefully under grip
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const bx = 30 + t * 32 + Math.sin(t * Math.PI) * 14;
    const by = 136 - t * 30 + Math.sin(t * Math.PI) * 10;
    drawDisc(L, bx, by, 2.2, R.silver, 1, 5, 16);
  }
  // Needle-thin razor gleaming silver thrusting blade (u: 52..158)
  for (let y = 10; y < 114; y++) {
    for (let x = 50; x < 156; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 158) continue;
      const t = (u - 52) / 106;
      const hw = Math.max(0.9, 4.2 * (1 - t * 0.78));
      if (Math.abs(v) > hw) continue;
      const lum = v < 0 ? 0.88 + (1 - Math.abs(v) / hw) * 0.12 : 0.38 + (Math.abs(v) / hw) * 0.22;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.20), 1, lum, 1);
    }
  }
  // Sculpted openwork silver cup-hilt guard dome around (60,104)
  for (let y = 78; y < 126; y++) {
    for (let x = 36; x < 84; x++) {
      const [u, v] = toUV(x, y);
      const du = u - 48;
      if (du < -10 || du > 14 || Math.abs(v) > 19) continue;
      const cupR = 16.5 * Math.pow(Math.max(0, 1 - (du / 16) * (du / 16) * 0.65), 0.5);
      if (Math.abs(v) > cupR) continue;
      // Filigree cutout holes inside cup dome!
      const hole = (Math.hypot(du + 1, v - 8) < 3.0) || (Math.hypot(du + 1, v + 8) < 3.0) || (Math.hypot(du - 5, v) < 2.4);
      if (hole) continue;
      const f = v / (cupR || 1);
      const z = Math.sqrt(Math.max(0.06, 1 - f * f));
      let lum = 0.30 + (-f * 0.42 + z * 0.64);
      if (du > 10.5) lum += 0.16; // rolled lip rim highlight
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 4);
    }
  }
  // Delicate straight silver crossbar quillons
  drawCapsule(L, 42, 84, 78, 120, 2.2, 2.2, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, 0.68 - f * 0.3, x, y), 1, 0.65, 5);
  });
  drawDisc(L, 42, 84, 3.2, R.silver, 1, 5, 18);
  drawDisc(L, 78, 120, 3.2, R.silver, 1, 5, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const d = Math.round(5.0 * pulse(t, 6, 12, 16, 28));
    blit(sprite, d, -d);
    if (t >= 10 && t <= 22) {
      shine(138 + d, 26 - d, Math.max(0, 7 - Math.abs(t - 16) * 1.4), WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return foilrapier_hi;
},
function(){
const handcrossbow_hi = (() => {
  // 片手クロスボウ　12fps・48コマ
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


  const Lbow = makeLayer(), Lbolt = makeLayer();
  // Dark brown wooden pistol stock & angled grip (x: 20..124, y: 66..140)
  drawCylShaft(Lbow, 48, 86, 28, 134, 8.2, 6.8, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.14 });
  // Trigger guard & gold trigger lever under stock
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const gx = 54 + t * 24, gy = 98 + Math.sin(t * Math.PI) * 11;
    drawDisc(Lbow, gx, gy, 2.2, R.iron, 1, 4, 14);
  }
  drawCapsule(Lbow, 62, 92, 58, 102, 2.2, 1.4, (x, y) => setPx(Lbow, x, y, R.gold[4], 2, 0.7, 5));
  // Horizontal wooden stock body
  for (let y = 70; y <= 92; y++) {
    for (let x = 44; x <= 116; x++) {
      const f = (y - 81) / 11;
      const lum = 0.28 + (1 - Math.abs(f)) * 0.44 - f * 0.16 + (noise(x * 0.12, y * 0.5) - 0.5) * 0.10;
      if (y < 76) setPx(Lbow, x, y, pick(R.steel, 0.48 - f * 0.25, x, y, 0.25), 1, 0.55, 3);
      else setPx(Lbow, x, y, pick(R.wood, lum, x, y, 0.28), 3, lum, 1);
    }
  }
  // Curved steel crossbow prod bow arc facing forward at front (x: 90..124, y: 24..136)
  for (let i = 0; i <= 90; i++) {
    const s = -1 + (i / 90) * 2;
    const px = 116 - s * s * 28;
    const py = 80 + s * 54;
    drawDisc(Lbow, px, py, 5.2 - Math.abs(s) * 1.4, R.steel, 1, 6, 16);
  }
  // Gold tip nock caps on both prod limbs + front stirrup bracket
  drawDisc(Lbow, 88, 26, 5.8, R.gold, 2, 7, 16);
  drawDisc(Lbow, 88, 134, 5.8, R.gold, 2, 7, 16);
  drawDisc(Lbow, 118, 80, 6.4, R.brass, 2, 7, 16);

  // Loaded wooden crossbow bolt with crimson fletching & razor silver arrowhead!
  drawCylShaft(Lbolt, 52, 74, 132, 74, 3.0, 3.0, { ramp: R.wood, occTag: 3, gTag: 1, grain: 0.1 });
  // Crimson tail fletching feathers
  drawPoly(Lbolt, [[46, 62], [66, 71], [66, 74], [52, 74]], (x, y) => setPx(Lbolt, x, y, pick(R.red, 0.55 + (74 - y) * 0.025, x, y), 7, 0.65, 2));
  drawPoly(Lbolt, [[46, 86], [66, 77], [66, 74], [52, 74]], (x, y) => setPx(Lbolt, x, y, pick(R.red, 0.35 + (y - 74) * 0.015, x, y), 7, 0.45, 2));
  // Sharp gleaming silver broadhead tip
  drawPoly(Lbolt, [[128, 63], [150, 74], [128, 85], [133, 74]], (x, y) => {
    const lum = y < 74 ? 0.88 : 0.44;
    setPx(Lbolt, x, y, pick(R.silver, lum, x, y, 0.22), 1, lum, 3);
  });

  const sBow = outlineLayer(Lbow, false);
  const sBolt = outlineLayer(Lbolt, false);

  function drawString(pull) {
    const midX = 62 - pull, midY = 74;
    const drawSeg = (x1, y1, x2, y2) => {
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sx = Math.round(x1 + (x2 - x1) * u);
        const sy = Math.round(y1 + (y2 - y1) * u);
        plot(sx - 1, sy, outSlate);
        plot(sx, sy, R.silver[7]);
        plot(sx + 1, sy, R.silver[5]);
      }
    };
    drawSeg(88, 28, midX, midY);
    drawSeg(88, 132, midX, midY);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const pull = Math.round(6.0 * pulse(t, 4, 18, 26, 40));
    drawString(pull);
    blit(sBow, 0, 0);
    blit(sBolt, -pull, 0);
    if (t >= 18 && t <= 28) {
      shine(148 - pull, 74, Math.max(0, 5 - Math.abs(t - 23)), WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return handcrossbow_hi;
},
function(){
const compositebow_hi = (() => {
  // 合成弓　12fps・48コマ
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
  // Ornate double-recurved black & gold composite bow facing right (x: 52..118, y: 14..150)
  function bowCurve(s) {
    // Double-recurve S profile: s in [-1..1]
    const a = Math.abs(s);
    let x;
    if (a < 0.35) x = 112 - (a / 0.35) * 18;
    else if (a < 0.72) x = 94 - ((a - 0.35) / 0.37) * 30;
    else x = 64 - Math.sin(((a - 0.72) / 0.28) * Math.PI * 0.5) * 12;
    // Slight recurved lip flare right near tips
    if (a > 0.88) x -= (a - 0.88) * 14;
    const y = 82 + s * 64;
    return [x, y];
  }
  const N = 120;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const s = -1 + (i / N) * 2;
    pts.push({ s, p: bowCurve(s) });
  }
  for (let y = 10; y < size - 10; y++) {
    for (let x = 36; x < 130; x++) {
      let bestD = 9999, bestS = 0, bestP = pts[0].p;
      for (let i = 0; i <= N; i++) {
        const q = pts[i];
        const dx = x - q.p[0], dy = y - q.p[1];
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestS = q.s; bestP = q.p; }
      }
      const dist = Math.sqrt(bestD);
      const a = Math.abs(bestS);
      const rad = a < 0.22 ? 9.0 : (8.4 - a * 3.0);
      if (dist > rad) continue;
      const frac = dist / (rad || 1);
      const z = Math.sqrt(Math.max(0.06, 1 - frac * frac));
      const sideLit = x < bestP[0] ? 0.14 : -0.10;
      let lum = 0.22 + z * 0.58 + sideLit;
      if (a < 0.17) {
        // Red leather wrapped center grip!
        const wf = (bestS * 20) % 1;
        if (Math.abs(wf) < 0.15) lum -= 0.22;
        setPx(L, x, y, pick(R.red, lum, x, y, 0.26), 7, lum, 2);
      } else if ((a >= 0.17 && a < 0.24) || (a > 0.54 && a < 0.64) || a > 0.86) {
        // Ornate gold binding collars & tip nocks!
        setPx(L, x, y, pick(R.gold, lum + 0.16, x, y, 0.26), 2, lum, 3);
      } else {
        // Sleek dark obsidian composite limbs
        setPx(L, x, y, pick(R.ebony, lum + 0.05, x, y, 0.28), 4, lum, 1);
      }
    }
  }
  const sprite = outlineLayer(L, false);

  function drawString(pull) {
    const tipX = 52, topY = 18, botY = 146, midX = 52 - pull, midY = 82;
    for (let y = topY; y <= botY; y++) {
      const f = Math.abs(y - midY) / 64;
      const sx = Math.round(midX + f * (tipX - midX));
      plot(sx - 1, y, outSlate);
      plot(sx, y, WCOL);
      plot(sx + 1, y, R.silver[5]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const pull = Math.round(14.0 * pulse(t, 4, 18, 26, 42));
    drawString(pull);
    blit(sprite, 0, 0);
    if (t >= 10 && t <= 26) shine(52, 20, Math.max(0, 5 - Math.abs(t - 18)), WCOL, YCOL);
    if (t >= 20 && t <= 36) shine(52, 144, Math.max(0, 5 - Math.abs(t - 28)), WCOL, YCOL);
    if (t >= 4 && t <= 24) shine(104, 58, 3, YCOL, R.gold[4]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return compositebow_hi;
},
function(){
const magestaff_hi = (() => {
  // 魔導士の杖　12fps・48コマ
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
  // Gold butt ferrule pommel
  drawDisc(L, 26, 138, 8.8, R.gold, 2, 9, 16);
  // Long warm wooden mage staff running diagonally up-right to (108, 56)
  drawCylShaft(L, 29, 135, 110, 54, 4.8, 5.4, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.16 });
  // Gold neck collar ring & carved base bracket
  drawCylShaft(L, 96, 68, 108, 56, 7.6, 8.4, { ramp: R.gold, occTag: 2, gTag: 3, metal: true });
  // Three ornate sculpted golden prongs cradling the royal-blue crystal cleanly like a goblet!
  // Left curved prong cupping left side of crystal
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const px = 104 - Math.sin(t * Math.PI * 0.9) * 16 + t * 8;
    const py = 60 - t * 34;
    drawDisc(L, px, py, 4.4 - t * 1.8, R.gold, 2, 4, 16);
  }
  // Right curved prong cupping right side of crystal
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const px = 108 + t * 32 + Math.sin(t * Math.PI * 0.7) * 6;
    const py = 64 + Math.sin(t * Math.PI * 0.65) * 4 - t * 28;
    drawDisc(L, px, py, 4.4 - t * 1.8, R.gold, 2, 4, 16);
  }
  // Central back cradle cup
  drawDisc(L, 111, 55, 10.5, R.gold, 2, 3, 14);
  // Large faceted glowing blue arcane crystal nestled squarely inside claws at (119, 41)!
  drawGem(L, 119, 41, 17.0, 21.0, R.cyan, 5, 6);
  // Front golden center prong curving neatly over bottom base of crystal
  drawCapsule(L, 103, 58, 117, 50, 3.8, 2.0, (x, y, t, f) => {
    setPx(L, x, y, pick(R.gold, 0.45 - f * 0.35 + t * 0.2, x, y), 2, 0.65, 7);
  });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    blit(sprite, 0, 0);
    // Blue crystal pulsing inner arcane glow
    const gp = pulse(t, 4, 16, 22, 36);
    if (gp > 0.2) {
      shine(120, 36, gp > 0.68 ? 8 : (gp > 0.42 ? 5 : 2), WCOL, R.cyan[4]);
    }
    // Single floating luminous mote drifting upward beside crystal and fading out
    if (t >= 12 && t <= 36) {
      const k = (t - 12) / 24;
      const mx = Math.round(98 + Math.sin(k * 4.5) * 5);
      const my = Math.round(32 - k * 18);
      if (k < 0.78) {
        plot(mx, my, k > 0.4 ? WCOL : R.cyan[4]);
        if (k > 0.22 && k < 0.6) shine(mx, my, k > 0.35 && k < 0.48 ? 3 : 1, WCOL, R.cyan[3]);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return magestaff_hi;
},
function(){
const magicwand_hi = (() => {
  // 魔法のワンド　12fps・44コマ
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
  // Gold pommel cap at bottom-left
  drawDisc(L, 28, 136, 7.6, R.gold, 2, 9, 16);
  // Slender dark ebony short wand shaft up-right
  drawCylShaft(L, 32, 132, 108, 56, 3.6, 4.4, { ramp: R.ebony, occTag: 4, gTag: 2, grain: 0.08 });
  // Gold decorative neck collar rings
  drawCylShaft(L, 96, 68, 104, 60, 6.0, 6.8, { ramp: R.gold, occTag: 2, gTag: 3, metal: true });
  // Sculpted 3D golden 5-pointed star finial at (118, 42)!
  const scx = 118, scy = 42, rOuter = 27, rInner = 11.5;
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * 0.5 + i * Math.PI / 5 + 0.12;
    const r = (i & 1) === 0 ? rOuter : rInner;
    starPts.push([scx + Math.cos(a) * r, scy + Math.sin(a) * r]);
  }
  drawPoly(L, starPts, (x, y) => {
    const dx = x - scx, dy = y - scy;
    const d = Math.hypot(dx, dy) / rOuter;
    // Faceted 3D star ridge brightness radiating from center!
    const a = Math.atan2(dy, dx) + Math.PI * 0.5 - 0.12;
    const facet = Math.sin(a * 5);
    let lum = 0.50 + (1 - d) * 0.34 - dx * 0.012 - dy * 0.014 + facet * 0.14;
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.24), 2, clamp(lum, 0, 1), 4);
  });
  drawDisc(L, scx, scy, 5.2, R.gold, 2, 5, 22);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    const pivX = 46, pivY = 118;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    // Pale pink opaque magic sparkle aura around star tip (great at f=0!)
    const p = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI / 44);
    const pc = p > 0.65 ? R.pink[4] : R.pink[3];
    const [s1x, s1y] = rot(92, 26);
    const [s2x, s2y] = rot(142, 24);
    const [s3x, s3y] = rot(138, 60);
    const [s4x, s4y] = rot(118, 42);
    shine(s1x, s1y, p > 0.6 ? 5 : 3, pc, R.pink[5]);
    shine(s2x, s2y, p > 0.4 ? 3 : 2, R.pink[5], R.pink[3]);
    shine(s3x, s3y, p > 0.5 ? 4 : 2, pc, R.pink[4]);
    if (p > 0.45) shine(s4x, s4y, p > 0.8 ? 6 : 3, WCOL, YCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return magicwand_hi;
},
function(){
const grimoire_hi = (() => {
  // 魔法書　12fps・48コマ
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
  // Isometric 3/4 thick closed crimson grimoire!
  // Base cover corners: TL(24,42), TR(98,20), BR(138,100), BL(64,132)
  // Spine thickness down-left ~18px, page block visible bottom-right
  const pagePts = [[64, 128], [136, 98], [136, 114], [64, 144]];
  const spinePts = [[24, 42], [64, 128], [64, 144], [24, 62]];
  const coverPts = [[26, 40], [98, 20], [138, 98], [64, 128]];

  // Gold gilded page block on lower-right edge
  drawPoly(L, pagePts, (x, y) => {
    const t = (y - 128 + (x - 64) * 0.41) / 16;
    const line = ((y + Math.floor(x * 0.41)) % 3) === 0 ? -0.14 : 0.06;
    const lum = 0.72 + line - Math.abs(t - 0.5) * 0.16;
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.25), 2, lum, 3);
  });
  // Thick curved crimson leather spine on lower-left with gold raised cord bands
  drawPoly(L, spinePts, (x, y) => {
    const u = (x - 24) / 40;
    const v = (y - (42 + u * 86)) / 18;
    const isBand = Math.abs(u - 0.18) < 0.045 || Math.abs(u - 0.50) < 0.045 || Math.abs(u - 0.82) < 0.045;
    if (isBand) {
      setPx(L, x, y, pick(R.gold, 0.52 - v * 0.28, x, y, 0.26), 2, 0.6, 4);
    } else {
      const lum = 0.26 + Math.sin(v * Math.PI) * 0.26 - u * 0.08 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08;
      setPx(L, x, y, pick(R.red, lum, x, y, 0.28), 7, lum, 2);
    }
  });
  // Front thick crimson leather cover with rich bevel & ornate embossed border
  drawPoly(L, coverPts, (x, y) => {
    // Inverse approximate bilinear coords u (left->right), v (top->bottom)
    const u = ((x - 26) * 0.74 - (y - 40) * 0.26) / 62;
    const v = ((y - 40) * 0.86 + (x - 26) * 0.30) / 86;
    const border = u < 0.09 || u > 0.91 || v < 0.08 || v > 0.92;
    const innerLine = (Math.abs(u - 0.14) < 0.025 || Math.abs(u - 0.86) < 0.025 || Math.abs(v - 0.13) < 0.022 || Math.abs(v - 0.87) < 0.022);
    const n = (noise(x * 0.24, y * 0.24) - 0.5) * 0.09;
    let lum = 0.44 - u * 0.14 - v * 0.12 + n;
    if (border) {
      // Gold corner brackets
      const isCorner = (u < 0.26 || u > 0.74) && (v < 0.24 || v > 0.76);
      if (isCorner) {
        setPx(L, x, y, pick(R.gold, 0.62 - u * 0.18 - v * 0.14, x, y, 0.24), 2, 0.75, 5);
        return;
      }
      lum += 0.08;
    }
    if (innerLine) {
      setPx(L, x, y, pick(R.gold, 0.58 - u * 0.12, x, y, 0.25), 2, 0.7, 5);
      return;
    }
    setPx(L, x, y, pick(R.red, lum, x, y, 0.30), 7, lum, 1);
  });
  // Glowing golden magic circle + triangle sigil centered on cover at (82, 74)!
  const ccx = 82, ccy = 72;
  for (let y = 34; y < 114; y++) {
    for (let x = 42; x < 124; x++) {
      // Transform into book cover perspective space
      const dx = x - ccx, dy = y - ccy;
      const sx = dx * 0.88 + dy * 0.36;
      const sy = -dx * 0.34 + dy * 0.90;
      const r = Math.hypot(sx * 1.15, sy * 0.95);
      if (Math.abs(r - 28) < 2.2 || Math.abs(r - 22) < 1.5 || Math.abs(r - 8) < 1.8) {
        setPx(L, x, y, pick(R.gold, 0.80 - (sx + sy) * 0.005, x, y, 0.20), 2, 0.85, 6);
      }
    }
  }
  // Golden triangle lines inside circle
  const tri = [[74, 49], [105, 76], [64, 88]];
  for (let i = 0; i < 3; i++) {
    const [x1, y1] = tri[i], [x2, y2] = tri[(i + 1) % 3];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40;
      drawDisc(L, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 1.4, R.gold, 2, 6, 18);
    }
  }
  // Compact ornate gold clasp strap hugging right edge & gilded page side
  drawQuad(L, 114, 62, 134, 68, 138, 86, 118, 79, (x, y) => {
    const lum = 0.62 - (y - 62) * 0.015 + (x < 124 ? 0.14 : -0.1);
    setPx(L, x, y, pick(R.gold, lum, x, y, 0.24), 2, 0.72, 7);
  });
  drawDisc(L, 120, 71, 2.6, R.white, 1, 8, 22);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 4.5);
    blit(sprite, 0, dy);
    // Smooth glowing pulse across golden magic circle sigil!
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.2) {
      const col = gp > 0.8 ? WCOL : gp > 0.52 ? YCOL : R.gold[4];
      shine(ccx, ccy + dy, gp > 0.75 ? 7 : 4, col, YCOL);
      if (gp > 0.45) {
        shine(74, 49 + dy, 2, col, YCOL);
        shine(105, 76 + dy, 2, col, YCOL);
        shine(64, 88 + dy, 2, col, YCOL);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return grimoire_hi;
},
function(){
const magicorb_hi = (() => {
  // 魔導オーブ　12fps・48コマ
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


  const cx = 82, cy = 82;
  const Lback = makeLayer(), Lorb = makeLayer(), Lfront = makeLayer();

  // Tilted gold armillary rings (split cleanly back vs front!)
  function drawRing(aTilt, rx, ry, isOuter) {
    const ca = Math.cos(aTilt), sa = Math.sin(aTilt);
    const steps = 220;
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const lx = Math.cos(th) * rx;
      const ly = Math.sin(th) * ry;
      const px = cx + lx * ca - ly * sa;
      const py = cy + lx * sa + ly * ca;
      const isFront = Math.sin(th) >= 0;
      const target = isFront ? Lfront : Lback;
      const rWire = isOuter ? 4.4 : 3.6;
      const lum = isFront ? 0.56 - Math.cos(th) * 0.22 : 0.34;
      drawDisc(target, px, py, rWire, R.gold, 2, isOuter ? 3 : 4, 14);
      // Small decorative boss beads at cardinal points
      if (isOuter && (i % 55) === 0) {
        drawDisc(target, px, py, 6.2, R.gold, 2, 5, 20);
      }
    }
  }
  drawRing(-0.42, 62, 24, true);
  drawRing(0.95, 56, 22, false);

  // Glowing mystical purple glass orb sphere centered at (82, 82)
  const orbR = 36;
  for (let y = cy - orbR; y <= cy + orbR; y++) {
    for (let x = cx - orbR; x <= cx + orbR; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > orbR) continue;
      const nx = dx / orbR, ny = dy / orbR;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const diff = clamp(-0.42 * nx - 0.48 * ny + 0.72 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.36 * nx - 0.46 * ny + 0.81 * nz, 0, 1), 14);
      const rim = Math.pow(1 - nz, 2.2) * 0.28;
      const lum = clamp(0.16 + diff * 0.54 + spec * 0.55 + rim, 0, 1);
      setPx(Lorb, x, y, pick(R.purple, lum, x, y, 0.26), 4, lum, 1);
    }
  }
  const sBack = outlineLayer(Lback, false);
  const sOrb = outlineLayer(Lorb, false);
  const sFront = outlineLayer(Lfront, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.0);
    blit(sBack, 0, 0);
    blit(sOrb, 0, dy);
    // Rotating pale purple mystical vortex spiral inside orb!
    const baseA = t * 2 * Math.PI / 48;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 1; i <= 24; i++) {
        const rad = baseA + arm * Math.PI + i * 0.34;
        const r = i * 1.15;
        const sx = Math.round(cx + Math.cos(rad) * r);
        const sy = Math.round(cy + dy + Math.sin(rad) * r);
        const c = i < 7 ? WCOL : i < 15 ? R.purple[6] : R.purple[5];
        plot(sx, sy, c);
        if (i < 16) plot(sx + 1, sy, c);
        if (i < 12) plot(sx, sy + 1, R.purple[6]);
      }
    }
    // Crisp glassy specular highlight spot upper-left of orb
    shine(cx - 13, cy - 13 + dy, 4, WCOL, R.purple[6]);
    blit(sFront, 0, 0);
    if (t >= 18 && t <= 28) shine(cx - 13, cy - 13 + dy, 7, WCOL, R.purple[6]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return magicorb_hi;
}
]);
