window.pixelBatch("2511-hi",[
function(){
const mace_hi = (() => {
  // メイス　12fps・44コマ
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
  const toUV = diagBasis(28, 136);
  // Steel round pommel
  drawDisc(L, 28, 136, 10.5, R.steel, 1, 9, 14);
  drawDisc(L, 27, 135, 5.2, R.silver, 1, 9, 18);
  // Brown leather-wrapped shaft & upper steel shaft neck
  drawCylShaft(L, 33, 131, 66, 98, 5.4, 5.8, { ramp: R.leather, occTag: 3, gTag: 2, wrapFreq: 0.26 });
  drawCylShaft(L, 64, 100, 128, 36, 5.6, 5.8, { ramp: R.steel, occTag: 1, gTag: 3, metal: true });
  // Gold grip transition collar
  drawCylShaft(L, 62, 102, 70, 94, 7.6, 7.4, { ramp: R.gold, occTag: 2, gTag: 4, metal: true });
  // 6 sculpted steel flanged fins around head centered at u=108 (104, 60)
  // Back flanges first
  const drawFlange = (u0, u1, vSign, reach, darkShift) => {
    for (let y = 14; y < 104; y++) {
      for (let x = 66; x < 152; x++) {
        const [u, v] = toUV(x, y);
        const sv = v * vSign;
        if (u < u0 || u > u1 || sv < 2 || sv > reach) continue;
        const kt = (u - u0) / (u1 - u0);
        // Dramatic gothic flanged mace wing profile peaking around kt=0.58
        const prof = kt < 0.58
          ? Math.pow(kt / 0.58, 0.65) * reach
          : Math.pow(1 - (kt - 0.58) / 0.42, 0.72) * reach;
        if (sv > prof) continue;
        const edge = sv / (prof || 1);
        let lum = (vSign < 0 ? 0.58 : 0.28) + darkShift + edge * 0.26;
        if (edge > 0.84) lum = Math.min(1, lum + 0.24);
        if (kt > 0.50 && kt < 0.66 && sv > reach * 0.4) lum += 0.14;
        setPx(L, x, y, pick(R.silver, lum, x, y, 0.28), 1, clamp(lum, 0, 1), vSign < 0 ? 1 : 5);
      }
    }
  };
  drawFlange(82, 128, -1, 31, -0.06);
  drawFlange(82, 128, 1, 31, -0.04);
  // Central spherical steel core of mace head
  drawDisc(L, 105, 59, 13.5, R.iron, 1, 6, 12);
  // Front edge-on bevel flange ridge facing viewer-up-left and viewer-down-right
  for (let y = 26; y < 92; y++) {
    for (let x = 72; x < 138; x++) {
      const [u, v] = toUV(x, y);
      if (u < 84 || u > 130 || Math.abs(v) > 6.5) continue;
      const kt = (u - 84) / 46;
      const hw = 6.2 * Math.sin(Math.pow(kt, 0.78) * Math.PI);
      if (Math.abs(v) > hw) continue;
      const lum = v < 0 ? 0.80 + (1 - Math.abs(v) / (hw || 1)) * 0.16 : 0.24 + (Math.abs(v) / (hw || 1)) * 0.14;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 7);
    }
  }
  // Sharp conical top finial spike
  drawCapsule(L, 122, 42, 144, 20, 6.2, 1.0, (x, y, t, f) => {
    const lum = (f < 0 ? 0.76 : 0.30) + t * 0.2;
    setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 8);
  });
  // Top and bottom steel collar bands framing head
  drawCylShaft(L, 84, 80, 90, 74, 9.2, 9.2, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  drawCylShaft(L, 122, 42, 128, 36, 8.6, 8.6, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const ang = -0.08 * pulse(t, 4, 16, 20, 32);
    const pivX = 36, pivY = 128;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    if (t >= 10 && t <= 16) { const [gx, gy] = rot(88, 34); shine(gx, gy, 5, WCOL, CCOL); }
    if (t >= 16 && t <= 22) { const [gx, gy] = rot(144, 20); shine(gx, gy, 6, WCOL, CCOL); }
    if (t >= 22 && t <= 28) { const [gx, gy] = rot(132, 74); shine(gx, gy, 5, WCOL, CCOL); }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return mace_hi;
},
function(){
const warhammer_hi = (() => {
  // ウォーハンマー　12fps・48コマ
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
  const toUV = diagBasis(26, 136);
  // Steel butt cap
  drawDisc(L, 26, 136, 9.5, R.steel, 1, 9, 14);
  // Long wood shaft wrapped diagonally with iron bands
  drawCylShaft(L, 29, 133, 114, 48, 5.8, 6.2, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.14 });
  for (let b = 0; b < 5; b++) {
    const bx = 42 + b * 14, by = 120 - b * 14;
    drawCylShaft(L, bx, by, bx + 4, by - 4, 6.6, 6.6, { ramp: R.iron, occTag: 1, gTag: 3, metal: true });
  }
  // Pointed iron top finial spike
  drawCapsule(L, 106, 56, 126, 36, 6.4, 1.0, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, (f < 0 ? 0.72 : 0.28) + t * 0.2, x, y), 1, 0.5, 5);
  });
  // Heavy iron hammer head centered at u=102 -> (98, 64)
  // Upper-left chunky rectangular beveled prism striking block (v: -44..-8)
  for (let y = 14; y < 86; y++) {
    for (let x = 44; x < 118; x++) {
      const [u, v] = toUV(x, y);
      if (u < 84 || u > 120 || v > -4 || v < -44) continue;
      // Flared striking face near v=-44
      const flare = v < -34 ? (-34 - v) * 0.35 : 0;
      const hu = 15.5 + flare;
      if (Math.abs(u - 102) > hu) continue;
      const fu = (u - 102) / hu;
      let lum;
      if (fu > 0.42) lum = 0.78 + (fu - 0.42) * 0.25; // bright sunlit top-right bevel
      else if (fu < -0.45) lum = 0.22 + (fu + 1) * 0.22; // dark underside
      else lum = 0.46 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.1;
      // Striking face beveled end cap
      if (v < -39) lum = Math.min(1, lum + 0.18);
      if (Math.abs(fu - 0.42) < 0.09 || Math.abs(fu + 0.45) < 0.09) lum -= 0.12;
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.3), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Lower-right curved wicked armor-piercing beak/pick (v: 4..48)
  for (let y = 52; y < 124; y++) {
    for (let x = 86; x < 150; x++) {
      const [u, v] = toUV(x, y);
      if (v < 4 || v > 50 || u < 70 || u > 120) continue;
      const t = (v - 4) / 46;
      const curveU = 102 - t * t * 18;
      const hw = 14.5 * Math.pow(1 - t, 0.92);
      const du = u - curveU;
      if (Math.abs(du) > hw) continue;
      let lum = du > 0 ? 0.68 - Math.abs(du) / (hw || 1) * 0.1 + t * 0.22 : 0.22 + (1 - Math.abs(du) / (hw || 1)) * 0.22;
      if (t > 0.8) lum += 0.16;
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.28), 1, clamp(lum, 0, 1), 4);
    }
  }
  // Central socket collar with brass studs
  drawCylShaft(L, 90, 72, 108, 54, 11.2, 11.2, { ramp: R.iron, occTag: 1, gTag: 6, metal: true });
  drawDisc(L, 96, 66, 3.0, R.silver, 1, 6, 18);
  drawDisc(L, 103, 59, 3.0, R.silver, 1, 6, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.09 * pulse(t, 6, 18, 22, 34);
    const pivX = 34, pivY = 128;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    if (t >= 16 && t <= 26) {
      const [gx, gy] = rot(134, 88);
      shine(gx, gy, Math.round(7 * pulse(t, 16, 20, 22, 26)), WCOL, CCOL);
    }
    if (t >= 26 && t <= 34) {
      const [gx, gy] = rot(78, 28);
      shine(gx, gy, 5, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return warhammer_hi;
},
function(){
const ironscythe_hi = (() => {
  // 死神の大鎌　12fps・48コマ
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
  // Steel butt cap
  drawDisc(L, 52, 140, 8.2, R.iron, 1, 9, 14);
  // Long black iron shaft steeply angled bottom-left to top-right
  drawCylShaft(L, 54, 138, 126, 36, 4.8, 5.2, { ramp: R.ebony, occTag: 4, gTag: 2, grain: 0.06 });
  // Huge menacing curved crescent reaper blade arching LEFT from (124,38) -> (19,108)!
  function bladeCurve(t) {
    // Quadratic bezier arching high over top and drooping sharp left-down
    const u = 1 - t;
    const x = u * u * 124 + 2 * u * t * 38 + t * t * 18;
    const y = u * u * 38 + 2 * u * t * 6 + t * t * 102;
    const tx = 2 * u * (38 - 124) + 2 * t * (18 - 38);
    const ty = 2 * u * (6 - 38) + 2 * t * (102 - 6);
    const l = Math.hypot(tx, ty) || 1;
    // Normal pointing downward-inward (concave cutting edge!)
    return { x, y, nx: ty / l, ny: -tx / l };
  }
  const N = 84;
  const pts = [];
  for (let i = 0; i <= N; i++) pts.push(bladeCurve(i / N));
  for (let y = 10; y < 118; y++) {
    for (let x = 10; x < 134; x++) {
      let bestD = 9999, bestT = 0, sgn = 0;
      for (let i = 0; i <= N; i++) {
        const p = pts[i];
        const dx = x - p.x, dy = y - p.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = i / N; sgn = dx * p.nx + dy * p.ny; }
      }
      if (bestT < 0.005 || bestT > 0.995) continue;
      // Outer spine back thickness & sharp sweeping inner crescent blade
      const backW = 4.2 * (1 - bestT * 0.65);
      const innerW = (18.5 * Math.sin(Math.pow(1 - bestT * 0.95, 0.72) * Math.PI * 0.78) + 2) * Math.pow(1 - bestT, 0.42);
      if (sgn < -backW || sgn > innerW) continue;
      // Outer dark steel spine + gleaming silver inner cutting edge!
      let lum;
      if (sgn < 0) {
        lum = 0.22 + (1 + sgn / (backW || 1)) * 0.16;
        setPx(L, x, y, pick(R.iron, lum, x, y, 0.28), 1, lum, 1);
      } else {
        const f = sgn / (innerW || 1);
        if (f > 0.68) {
          lum = 0.76 + (f - 0.68) * 0.8;
          if (f > 0.88) lum = 0.99;
          setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 1);
        } else {
          lum = 0.20 + f * 0.48 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
          setPx(L, x, y, pick(R.iron, lum, x, y, 0.30), 1, lum, 1);
        }
      }
    }
  }
  // Crimson red cloth wrap & trailing fluttering tails at collar joint (112, 54)!
  drawCylShaft(L, 108, 60, 125, 36, 7.6, 8.2, { ramp: R.red, occTag: 7, gTag: 5, wrapFreq: 0.32 });
  // Two crimson cloth tails draping gracefully downward-right
  drawCapsule(L, 121, 44, 138, 60, 4.2, 3.0, (x, y, t, f) => {
    setPx(L, x, y, pick(R.red, 0.54 - f * 0.24 + Math.sin(t * 4) * 0.08, x, y, 0.28), 7, 0.52, 6);
  });
  drawCapsule(L, 138, 60, 142, 82, 3.0, 1.4, (x, y, t, f) => {
    setPx(L, x, y, pick(R.red, 0.46 - f * 0.24 - t * 0.1, x, y, 0.28), 7, 0.44, 6);
  });
  drawCapsule(L, 114, 52, 126, 70, 3.6, 2.6, (x, y, t, f) => {
    setPx(L, x, y, pick(R.red, 0.42 - f * 0.22, x, y, 0.28), 7, 0.4, 6);
  });
  drawCapsule(L, 126, 70, 128, 92, 2.6, 1.2, (x, y, t, f) => {
    setPx(L, x, y, pick(R.red, 0.34 - f * 0.22 - t * 0.08, x, y, 0.28), 7, 0.35, 6);
  });
  // Dark iron collar bolt cap at top
  drawDisc(L, 126, 36, 6.2, R.iron, 1, 7, 16);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = -0.07 * pulse(t, 4, 18, 22, 38);
    const pivX = 56, pivY = 136;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const p = bladeCurve(0.08 + k * 0.9);
      const sx0 = p.x + p.nx * (11 * (1 - k * 0.7));
      const sy0 = p.y + p.ny * (11 * (1 - k * 0.7));
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = pivX + (sx0 - pivX) * ca - (sy0 - pivY) * sa;
      const sy = pivY + (sx0 - pivX) * sa + (sy0 - pivY) * ca;
      shine(sx, sy, k > 0.8 ? 6 : 3, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return ironscythe_hi;
},
function(){
const lance_hi = (() => {
  // 騎士槍　12fps・44コマ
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
  // Gold pommel cap
  drawDisc(L, 26, 138, 10.5, R.gold, 2, 9, 14);
  // Brown grip shaft behind vamplate guard (u: 6..32)
  drawCylShaft(L, 31, 133, 52, 112, 5.8, 6.4, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.12 });
  // Tapered conical jousting lance with white-and-blue helical barber-pole stripes! (u: 46..158)
  for (let y = 10; y < 126; y++) {
    for (let x = 36; x < 156; x++) {
      const [u, v] = toUV(x, y);
      if (u < 46 || u > 158) continue;
      const t = (u - 46) / 112;
      const hw = Math.max(0.8, 13.5 * (1 - t * 0.94));
      if (Math.abs(v) > hw) continue;
      const f = v / (hw || 1);
      const z = Math.sqrt(Math.max(0.05, 1 - f * f));
      const diff = clamp(-0.5 * f + 0.72 * z, 0, 1);
      // Helical wrap phase spiraling cleanly along cone
      const helix = (u * 0.125 + Math.asin(clamp(f, -1, 1)) * 0.42);
      const isBlue = (helix - Math.floor(helix)) < 0.46;
      const lum = 0.22 + diff * 0.68 + Math.pow(diff, 10) * 0.22;
      if (isBlue && u > 52 && u < 146) {
        setPx(L, x, y, pick(R.blue, lum, x, y, 0.28), 5, clamp(lum, 0, 1), 1);
      } else {
        setPx(L, x, y, pick(R.silver, lum + 0.08, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
      }
    }
  }
  // Ornate round domed silver vamplate handguard centered around u=42 (54, 110)
  for (let y = 84; y < 134; y++) {
    for (let x = 30; x < 80; x++) {
      const [u, v] = toUV(x, y);
      const du = u - 43;
      if (du < -14 || du > 10) continue;
      const r = du < 0 ? 14.5 + du * 0.2 : 14.5 * Math.cos((du / 12) * Math.PI * 0.5);
      // Slight saucer dome silhouette
      if (Math.abs(v) > (du < 0 ? 17.5 * (1 - Math.abs(du) / 16) : 17.5 * Math.pow(1 - du / 11, 0.55))) continue;
      const maxV = Math.max(1, du < 0 ? 17.5 * (1 - Math.abs(du) / 16) : 17.5 * Math.pow(1 - du / 11, 0.55));
      const f = v / maxV;
      const z = Math.sqrt(Math.max(0.05, 1 - f * f));
      let lum = 0.22 + (-f * 0.42 + z * 0.68);
      if (du < -4 && du > -9) {
        // Gold rim collar band around vamplate!
        setPx(L, x, y, pick(R.gold, lum + 0.14, x, y, 0.24), 2, lum, 4);
      } else {
        setPx(L, x, y, pick(R.silver, lum + 0.08, x, y, 0.24), 1, lum, 4);
      }
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const d = Math.round(5.0 * pulse(t, 6, 15, 19, 30));
    const sweeping = t >= 10 && t <= 32;
    const pos = sweeping ? 54 + ((t - 10) / 22) * 100 : -999;
    blit(sprite, d, -d, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1 && sprite.occ[i] !== 5) return null;
      const [u, v] = toUV(x, y);
      if (u < 48) return null;
      const dist = Math.abs(u - pos + v * 0.6);
      if (dist < 3.4) return WCOL;
      if (dist < 7.2) return R.blue[6];
      return null;
    } : null);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return lance_hi;
},
function(){
const ironclaws_hi = (() => {
  // 鉄の鉤爪　12fps・44コマ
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


  // Separate animated layers for 3 curved steel claw blades + dark leather/iron gauntlet!
  const Ltop = makeLayer(), Lmid = makeLayer(), Lbot = makeLayer(), Lgaunt = makeLayer();

  function drawClaw(L, yBase, yBend, len, thickness) {
    for (let y = 14; y < 150; y++) {
      for (let x = 50; x < 154; x++) {
        const dx = x - 56;
        if (dx < 0 || dx > len) continue;
        const t = dx / len;
        const cy = yBase - Math.sin(t * Math.PI * 0.72) * 7 + Math.pow(t, 2.1) * yBend;
        const hw = thickness * Math.pow(1 - t, 0.76) + 0.3;
        const dy = y - cy;
        if (Math.abs(dy) > hw) continue;
        const f = dy / (hw || 1);
        let lum;
        if (f < 0) lum = 0.76 + (1 + f) * 0.22; // razor bright top bevel
        else lum = 0.26 + (1 - f) * 0.22 + (f > 0.78 ? 0.20 : 0);
        if (f < -0.78) lum = 0.99;
        if (t < 0.08) lum *= 0.68 + t * 4;
        setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
      }
    }
  }
  drawClaw(Ltop, 52, 12, 86, 11.2);
  drawClaw(Lmid, 81, 16, 92, 10.6);
  drawClaw(Lbot, 110, 20, 86, 11.2);

  // Heavy black leather & iron plate gauntlet cuff on left side (x: 16..68, y: 40..124)
  for (let y = 40; y <= 124; y++) {
    for (let x = 16; x <= 68; x++) {
      const cy = (y - 82) / 42;
      if (x < 20 + Math.pow(Math.abs(cy), 2.4) * 14) continue;
      if (x > 66 - cy * cy * 8) continue;
      const z = Math.sqrt(Math.max(0.06, 1 - cy * cy * 0.85));
      if (x < 34) {
        // Wrist cuff leather with ribbed stitching
        const band = ((y + 2) % 24) < 2;
        const lum = 0.20 + z * 0.34 - (cy * 0.14) - (band ? 0.14 : 0);
        setPx(Lgaunt, x, y, pick(R.ebony, lum, x, y, 0.3), 4, lum, 2);
      } else if (x < 56) {
        // Iron knuckle strap plate with subtle brush marks
        const strap = Math.abs(y - 54) < 2 || Math.abs(y - 82) < 2 || Math.abs(y - 110) < 2;
        const lum = 0.22 + z * 0.42 - cy * 0.16 - (strap ? 0.16 : 0);
        setPx(Lgaunt, x, y, pick(R.iron, lum, x, y, 0.3), 1, lum, 3);
      } else {
        // Raised steel claw socket plate
        const lum = 0.30 + z * 0.48 - cy * 0.15;
        setPx(Lgaunt, x, y, pick(R.steel, lum, x, y, 0.26), 1, lum, 4);
      }
    }
  }
  // 3 golden mounting rivets on iron gauntlet plate!
  for (const ry of [52, 82, 112]) {
    drawDisc(Lgaunt, 45, ry, 4.6, R.gold, 2, 5, 18);
  }
  const sTop = outlineLayer(Ltop, false);
  const sMid = outlineLayer(Lmid, false);
  const sBot = outlineLayer(Lbot, false);
  const sGnt = outlineLayer(Lgaunt, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const sp = Math.round(5.0 * pulse(t, 6, 16, 22, 34));
    blit(sTop, 0, -sp);
    blit(sMid, sp > 1 ? 2 : 0, 0);
    blit(sBot, 0, sp);
    blit(sGnt, 0, 0);
    if (t >= 12 && t <= 20) shine(136, 39 - sp, 5, WCOL, CCOL);
    if (t >= 18 && t <= 26) shine(142, 81, 5, WCOL, CCOL);
    if (t >= 24 && t <= 32) shine(136, 123 + sp, 5, WCOL, CCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return ironclaws_hi;
},
function(){
const steelknuckles_hi = (() => {
  // 鋼の拳甲　12fps・44コマ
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
  // Dark curved leather rear grip belt arching left side
  for (let y = 38; y <= 126; y++) {
    for (let x = 16; x <= 68; x++) {
      const rx = (x - 54) / 36, ry = (y - 82) / 44;
      const d = Math.hypot(rx, ry);
      if (d > 1.0 || d < 0.62 || x > 56) continue;
      const lum = 0.22 + (1 - d) * 0.40 - ry * 0.14;
      setPx(L, x, y, pick(R.ebony, lum, x, y, 0.32), 4, lum, 1);
    }
  }
  // Small gold buckle on left side of leather strap
  for (let y = 72; y <= 92; y++) {
    for (let x = 20; x <= 34; x++) {
      const lum = 0.40 + (92 - y) * 0.015 + (x < 26 ? 0.18 : -0.1);
      setPx(L, x, y, pick(R.gold, lum, x, y, 0.26), 2, lum, 2);
    }
  }
  // Heavy thick segmented silver-steel fist shield plate (x: 54..132, y: 28..136)
  for (let y = 26; y <= 138; y++) {
    for (let x = 54; x <= 132; x++) {
      const cy = (y - 82) / 56;
      const maxX = 132 - cy * cy * 10;
      const minX = 54 + (Math.abs(cy) > 0.85 ? (Math.abs(cy) - 0.85) * 32 : 0);
      if (x < minX || x > maxX) continue;
      // 4 distinct segmented steel finger plates with dark seam grooves
      const seg = Math.min(3, Math.floor((y - 26) / 28));
      const localY = ((y - 26) % 28) / 28;
      const seam = localY < 0.08 || localY > 0.92;
      const arch = Math.sin(localY * Math.PI);
      const xFrac = (x - 54) / (132 - 54);
      let lum;
      if (x < 68) {
        // Side knuckle bar ridge
        lum = 0.34 + (1 - Math.abs(cy)) * 0.36;
      } else {
        lum = 0.24 + (1 - cy * 0.42) * 0.34 + arch * 0.22 - (xFrac * 0.18);
        if (x > 112) lum += 0.14;
      }
      if (seam && x >= 68) lum = 0.12;
      // Vertical armor bevel ridge near front
      if (Math.abs(x - 108) < 2) lum = 0.15;
      if (Math.abs(x - 104) < 2) lum += 0.20;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.26), 1, clamp(lum, 0, 1), 3);
    }
  }
  // 4 chunky domed protruding steel knuckle studs/rivets welded firmly into right front plate!
  const studs = [[120, 40], [128, 68], [128, 96], [120, 124]];
  for (const [sx, sy] of studs) {
    drawDisc(L, sx - 3, sy, 11.5, R.iron, 1, 4, 10);
    drawDisc(L, sx, sy, 9.6, R.iron, 1, 5, 10);
    drawDisc(L, sx + 1, sy, 5.8, R.silver, 1, 6, 18);
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const dx = Math.round(6.0 * pulse(t, 6, 12, 16, 28));
    blit(sprite, dx, 0);
    for (let i = 0; i < studs.length; i++) {
      const s = 10 + i * 6;
      if (t >= s && t <= s + 7) {
        shine(studs[i][0] + dx, studs[i][1], t === s + 3 ? 6 : 3, WCOL, CCOL);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return steelknuckles_hi;
},
function(){
const silverdagger_hi = (() => {
  // 銀の短剣　12fps・40コマ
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
  const toUV = diagBasis(32, 132);
  // Gold round pommel cap
  drawDisc(L, 32, 132, 9.5, R.gold, 2, 8, 16);
  drawDisc(L, 31, 131, 5.0, R.gold, 2, 8, 22);
  // Black/gunmetal wrapped dagger grip
  drawCylShaft(L, 37, 127, 65, 99, 5.4, 6.0, { ramp: R.ebony, occTag: 4, gTag: 2, wrapFreq: 0.28 });
  // Slender razor-sharp white-silver double-edged blade (u: 50..146)
  for (let y = 14; y < 112; y++) {
    for (let x = 52; x < 148; x++) {
      const [u, v] = toUV(x, y);
      if (u < 50 || u > 146) continue;
      const t = (u - 50) / 96;
      const hw = Math.max(0, 10.2 * Math.pow(1 - t, 0.88) * (1 + 0.14 * Math.sin(t * Math.PI)));
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      let lum = v < 0 ? 0.80 + af * 0.18 : 0.36 + (1 - af) * 0.20 + (af > 0.78 ? 0.24 : 0);
      if (Math.abs(v) < 0.9) lum = 0.99;
      if (u < 56) lum *= 0.72;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.22), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Ornate curved small gold crossguard
  drawCapsule(L, 48, 82, 84, 118, 4.6, 4.6, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    setPx(L, x, y, pick(R.gold, 0.30 + (-f * 0.4 + z * 0.65), x, y, 0.26), 2, 0.7, 4);
  });
  drawDisc(L, 48, 82, 5.2, R.gold, 2, 4, 18);
  drawDisc(L, 84, 118, 5.2, R.gold, 2, 4, 18);
  // Central emerald green faceted gem!
  drawDisc(L, 66, 100, 9.2, R.gold, 2, 5, 16);
  drawGem(L, 66, 100, 6.2, 6.2, R.emerald, 6, 6);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const ang = 0.06 * Math.sin(t * Math.PI / 10) * pulse(t, 0, 8, 22, 30);
    const pivX = 52, pivY = 112;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    if (t >= 12 && t <= 22) {
      const [gx, gy] = rot(134, 30);
      shine(gx, gy, Math.max(0, 7 - Math.abs(t - 17) * 1.4), WCOL, CCOL);
    }
    if (t >= 20 && t <= 32) {
      const [gx, gy] = rot(66, 100);
      shine(gx, gy, t === 26 ? 5 : 3, WCOL, R.emerald[5]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return silverdagger_hi;
},
function(){
const sabre_hi = (() => {
  // サーベル　12fps・48コマ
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
  // Slightly curved slender cavalry silver blade from (58,104) -> (142,20)
  function sabCurve(t) {
    const u = 1 - t;
    const x = u * u * 58 + 2 * u * t * 116 + t * t * 142;
    const y = u * u * 104 + 2 * u * t * 80 + t * t * 20;
    const tx = 2 * u * (116 - 58) + 2 * t * (142 - 116);
    const ty = 2 * u * (80 - 104) + 2 * t * (20 - 80);
    const l = Math.hypot(tx, ty) || 1;
    return { x, y, nx: -ty / l, ny: tx / l };
  }
  const N = 72;
  const pts = [];
  for (let i = 0; i <= N; i++) pts.push(sabCurve(i / N));
  for (let y = 14; y < 114; y++) {
    for (let x = 50; x < 148; x++) {
      if (Math.abs((x + y) - 166) > 26) continue;
      let bestD = 9999, bestT = 0, sgn = 0;
      for (let i = 0; i <= N; i++) {
        const p = pts[i];
        const dx = x - p.x, dy = y - p.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = i / N; sgn = dx * p.nx + dy * p.ny; }
      }
      if (bestT < 0.01 || bestT > 0.99) continue;
      const backW = 2.8 * (1 - bestT * 0.45);
      let edgeW = 6.2 * (1 - bestT * 0.25);
      if (bestT > 0.85) edgeW *= Math.max(0, 1 - Math.pow((bestT - 0.85) / 0.15, 1.3));
      if (sgn < -backW || sgn > edgeW) continue;
      let lum = sgn < 0 ? 0.26 + (1 + sgn / backW) * 0.22 : 0.42 + (sgn / (edgeW || 1)) * 0.56;
      if (sgn > edgeW * 0.78) lum = 0.98;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Curved black/ebony cavalry grip
  drawCylShaft(L, 28, 128, 58, 102, 5.4, 5.6, { ramp: R.ebony, occTag: 4, gTag: 2, wrapFreq: 0.28 });
  // Gold pommel cap
  drawDisc(L, 25, 130, 7.6, R.gold, 2, 8, 16);
  // Elaborate sweeping golden cage / basket guard wrapping around grip!
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    // Outer sweeping knuckle bow
    const bx = 30 + t * 38 + Math.sin(t * Math.PI) * 18;
    const by = 135 - t * 28 + Math.sin(t * Math.PI) * 14;
    drawDisc(L, bx, by, 3.0, R.gold, 2, 5, 16);
    // Secondary inner cage bar
    const cx = 36 + t * 30 + Math.sin(t * Math.PI) * 9;
    const cy = 134 - t * 28 + Math.sin(t * Math.PI) * 7;
    drawDisc(L, cx, cy, 2.2, R.brass, 2, 5, 14);
  }
  // Gold crossguard quillon bar & curled tip
  drawCapsule(L, 48, 86, 68, 118, 3.6, 3.8, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    setPx(L, x, y, pick(R.gold, 0.30 + (-f * 0.4 + z * 0.65), x, y, 0.25), 2, 0.7, 4);
  });
  drawDisc(L, 48, 86, 4.6, R.gold, 2, 4, 18);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = -0.06 * pulse(t, 6, 18, 24, 38);
    const pivX = 44, pivY = 118;
    blitRot(sprite, pivX, pivY, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (px, py) => [pivX + (px - pivX) * ca - (py - pivY) * sa, pivY + (px - pivX) * sa + (py - pivY) * ca];
    if (t >= 12 && t <= 32) {
      const k = (t - 12) / 20;
      const p = sabCurve(0.08 + k * 0.90);
      const [gx, gy] = rot(p.x + p.nx * 2, p.y + p.ny * 2);
      shine(gx, gy, k > 0.8 ? 6 : 2, WCOL, CCOL);
    }
    if (t >= 26 && t <= 34) {
      const [gx, gy] = rot(64, 134);
      shine(gx, gy, 4, WCOL, YCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return sabre_hi;
},
function(){
const flamberge_hi = (() => {
  // フランベルジュ　12fps・48コマ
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
  // Round gold pommel
  drawDisc(L, 26, 138, 10.5, R.gold, 2, 9, 14);
  // Deep crimson wrapped grip
  drawCylShaft(L, 33, 131, 61, 103, 5.8, 6.4, { ramp: R.red, occTag: 7, gTag: 2, wrapFreq: 0.25 });
  // Signature flamboyant flame-wavy undulating double-edged silver blade (u: 52..156)!
  for (let y = 10; y < 120; y++) {
    for (let x = 48; x < 156; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 156) continue;
      // Dramatic symmetric flame wave offset along blade spine
      const wave = u < 140 ? Math.sin((u - 52) * 0.25) * 3.0 : 0;
      const t = (u - 52) / 104;
      let hw = 9.4 - t * 1.4;
      if (u > 130) {
        const kt = (u - 130) / 26;
        hw = Math.max(0, 8.6 * Math.pow(1 - kt, 0.85));
      }
      const dv = v - wave;
      if (Math.abs(dv) > hw) continue;
      const af = Math.abs(dv) / (hw || 1);
      let lum = dv < 0 ? 0.76 + af * 0.22 : 0.28 + (1 - af) * 0.20 + (af > 0.76 ? 0.24 : 0);
      if (Math.abs(dv) < 1.0) lum = 0.96;
      if (af > 0.88 && dv < 0) lum = 0.99;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Ornate gold crossguard
  drawCapsule(L, 40, 76, 86, 122, 5.2, 5.2, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    setPx(L, x, y, pick(R.gold, 0.28 + (-f * 0.42 + z * 0.66) + (Math.abs(t - 0.5) < 0.14 ? 0.15 : 0), x, y, 0.26), 2, 0.7, 4);
  });
  drawDisc(L, 40, 76, 5.8, R.gold, 2, 4, 16);
  drawDisc(L, 86, 122, 5.8, R.gold, 2, 4, 16);
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const ang = 0.05 * Math.sin(t * Math.PI / 24);
    const pivX = 48, pivY = 116;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 6 && t <= 36) {
      const k = (t - 6) / 30;
      const u = 56 + k * 96;
      const wv = u < 142 ? Math.sin((u - 52) * 0.26) * 4.8 : 0;
      const sx0 = 26 + (u + wv) * 0.7071;
      const sy0 = 138 + (-u + wv) * 0.7071;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = pivX + (sx0 - pivX) * ca - (sy0 - pivY) * sa;
      const sy = pivY + (sx0 - pivX) * sa + (sy0 - pivY) * ca;
      shine(sx, sy, (t % 4 < 2) ? 6 : 3, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return flamberge_hi;
},
function(){
const runeblade_hi = (() => {
  // ルーンブレード　12fps・48コマ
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
  // Silver-steel pommel with royal blue core inlay
  drawDisc(L, 26, 138, 10.5, R.steel, 1, 9, 16);
  drawGem(L, 26, 138, 4.4, 4.4, R.blue, 5, 10);
  // Navy blue wrapped grip
  drawCylShaft(L, 33, 131, 61, 103, 5.6, 6.2, { ramp: R.navy, occTag: 5, gTag: 2, wrapFreq: 0.28 });
  // Slender royal steel blade with recessed dark-navy rune channel (u: 52..156)
  for (let y = 10; y < 120; y++) {
    for (let x = 48; x < 156; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 156) continue;
      let hw = 10.6 - (u - 52) * 0.015;
      if (u > 130) {
        const kt = (u - 130) / 26;
        hw = Math.max(0, 9.4 * Math.pow(1 - kt, 0.88) * (1 + 0.14 * Math.sin(kt * Math.PI)));
      }
      if (Math.abs(v) > hw) continue;
      const af = Math.abs(v) / (hw || 1);
      if (u > 58 && u < 126 && Math.abs(v) < 3.0) {
        setPx(L, x, y, R.navy[0], 5, 0.12, 1);
        continue;
      }
      let lum = v < 0 ? 0.72 + af * 0.24 : 0.28 + (1 - af) * 0.18 + (af > 0.78 ? 0.22 : 0);
      if (af > 0.88 && v < 0) lum = 0.99;
      if (u >= 126 && Math.abs(v) < 1.0) lum = 0.95;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, clamp(lum, 0, 1), 1);
    }
  }
  // Sleek silver-steel slightly swept crossguard
  drawCapsule(L, 42, 76, 86, 120, 5.2, 5.2, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    setPx(L, x, y, pick(R.silver, 0.34 + (-f * 0.4 + z * 0.58), x, y, 0.25), 1, 0.65, 4);
  });
  drawDisc(L, 42, 76, 5.8, R.steel, 1, 4, 18);
  drawDisc(L, 86, 120, 5.8, R.steel, 1, 4, 18);
  const sprite = outlineLayer(L, false);

  const runes = [[72,92],[82,82],[92,72],[102,62],[112,52],[122,42]];
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const sweeping = t >= 20 && t <= 36;
    const pos = sweeping ? 56 + ((t - 20) / 16) * 100 : -999;
    blit(sprite, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const [u, v] = toUV(x, y);
      if (u < 52 || Math.abs(v) < 3.1) return null;
      const d = Math.abs(u - pos + v * 0.5);
      if (d < 3.0) return WCOL;
      if (d < 6.5) return R.silver[7];
      return null;
    } : null);
    // Glowing blue ancient rune characters pulsing sequentially from hilt -> tip!
    for (let i = 0; i < runes.length; i++) {
      const [rx, ry] = runes[i];
      const w = Math.sin((t * 2 * Math.PI / 48) - i * 0.85);
      const c1 = w > 0.55 ? WCOL : w > 0.15 ? R.cyan[4] : w > -0.3 ? R.cyan[3] : R.blue[3];
      const c2 = w > 0.4 ? R.cyan[4] : R.blue[4];
      plot(rx, ry, c1); plot(rx + 1, ry - 1, c1); plot(rx - 1, ry + 1, c1);
      plot(rx - 1, ry - 1, c2); plot(rx + 1, ry + 1, c2);
      plot(rx, ry - 1, c2); plot(rx, ry + 1, c2);
      if (w > 0.7) shine(rx, ry, 4, WCOL, R.cyan[4]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return runeblade_hi;
}
]);
