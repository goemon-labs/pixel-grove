window.pixelBatch("2531-hi",[
function(){
const magicgun_hi = (() => {
  // 魔導銃　12fps・48コマ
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
  // Ornate wooden curved pistol grip with gold pommel cap (x: 24..64, y: 78..134)
  drawCylShaft(L, 50, 82, 34, 126, 9.2, 10.2, { ramp: R.wood, occTag: 3, gTag: 2, grain: 0.14 });
  drawDisc(L, 32, 126, 11.2, R.gold, 2, 3, 16);
  // Gold trigger guard & hammer spur
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const gx = 56 + t * 34, gy = 92 + Math.sin(t * Math.PI) * 14;
    drawDisc(L, gx, gy, 2.8, R.gold, 2, 4, 14);
  }
  drawCapsule(L, 54, 86, 62, 100, 2.4, 1.4, (x, y) => setPx(L, x, y, R.brass[4], 2, 0.7, 5));
  drawCapsule(L, 42, 60, 28, 44, 4.6, 2.8, (x, y, t, f) => {
    setPx(L, x, y, pick(R.gold, 0.52 - f * 0.28, x, y, 0.24), 2, 0.7, 5);
  });
  // Main black-iron receiver & octagonal barrel (x: 42..142, y: 46..86)
  for (let y = 46; y <= 88; y++) {
    for (let x = 40; x <= 142; x++) {
      if (x < 44 && (y < 52 || y > 82)) continue;
      const f = (y - 67) / 21;
      const isTrim = y < 54 || (x > 122 && x <= 142) || (x > 88 && x < 98) || (x > 58 && x < 64);
      const isEngrave = !isTrim && x > 100 && x < 120 && Math.abs(y - 66) < 4 && (x % 6 < 3);
      if (isTrim || isEngrave) {
        const lum = 0.34 + (1 - Math.abs(f)) * 0.42 - f * 0.22;
        setPx(L, x, y, pick(R.gold, lum, x, y, 0.25), 2, lum, 6);
      } else {
        const lum = 0.24 + (1 - Math.abs(f)) * 0.30 - f * 0.18;
        setPx(L, x, y, pick(R.iron, lum, x, y, 0.28), 1, lum, 1);
      }
    }
  }
  // Glowing blue magic stone cartridge recess on receiver side!
  for (let y = 58; y <= 76; y++) {
    for (let x = 66; x <= 86; x++) {
      const f = (y - 67) / 9;
      if (Math.abs(x - 76) > 9.5 || Math.abs(y - 67) > 8.5) continue;
      const lum = 0.45 + (1 - Math.hypot((x - 74) / 10, (y - 65) / 9)) * 0.52;
      setPx(L, x, y, pick(R.cyan, lum, x, y, 0.22), 5, lum, 7);
    }
  }
  // Front gold sight & underbarrel ramrod cap
  drawDisc(L, 134, 46, 3.6, R.gold, 2, 8, 18);
  drawCylShaft(L, 96, 86, 132, 86, 3.6, 3.6, { ramp: R.gold, occTag: 2, gTag: 8, metal: true });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const sweeping = t >= 10 && t <= 30;
    const sxPos = sweeping ? 88 + ((t - 10) / 20) * 52 : -999;
    blit(sprite, 0, 0, sweeping ? (x, y, i) => {
      if (y > 54 || sprite.occ[i] !== 2) return null;
      const d = Math.abs(x - sxPos);
      if (d < 2.6) return WCOL;
      if (d < 5.5) return YCOL;
      return null;
    } : null);
    // Blue magic cartridge pulses brightly!
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.2) {
      shine(76, 67, gp > 0.72 ? 6 : (gp > 0.45 ? 4 : 2), WCOL, R.cyan[4]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return magicgun_hi;
},
function(){
const beamblade_hi = (() => {
  // ビームブレード　12fps・36コマ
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

  const Lh = makeLayer();
  const toUV = diagBasis(28, 136);
  // Sleek sci-fi black & silver hilt angled up-right (u: 0..48)
  drawCylShaft(Lh, 26, 138, 60, 104, 6.4, 7.2, { ramp: R.ebony, occTag: 4, gTag: 1, wrapFreq: 0.28 });
  // Silver metallic emitter collar & flared emitter guard wings
  drawCylShaft(Lh, 54, 110, 68, 96, 8.6, 10.6, { ramp: R.silver, occTag: 1, gTag: 2, metal: true });
  drawCapsule(Lh, 52, 92, 72, 112, 4.2, 4.2, (x, y, t, f) => {
    setPx(Lh, x, y, pick(R.silver, 0.52 - f * 0.3, x, y), 1, 0.6, 3);
  });
  drawDisc(Lh, 24, 140, 7.2, R.silver, 1, 4, 16);
  drawDisc(Lh, 44, 120, 2.8, R.cyan[4], 5, 5, 18); // small activator LED
  const sHilt = outlineLayer(Lh, false);

  // Pre-build beam halo geometry metadata (strictly opaque cyan/white bands, ZERO soft alpha!)
  const beamPixels = [];
  for (let y = 12; y < 112; y++) {
    for (let x = 52; x < 154; x++) {
      const [u, v] = toUV(x, y);
      if (u < 52 || u > 158) continue;
      let hw = 10.5;
      if (u > 142) hw = 10.5 * Math.pow(Math.max(0, 1 - (u - 142) / 16), 0.72);
      if (Math.abs(v) > hw) continue;
      beamPixels.push([x, y, u, Math.abs(v) / (hw || 1)]);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const flick = (t % 3 === 0) ? 0.09 : 0;
    const pulseE = Math.sin(t * 2 * Math.PI / 18);
    // Draw razor-straight cyan plasma energy blade with blazing crisp white core!
    for (let k = 0; k < beamPixels.length; k++) {
      const [x, y, u, af] = beamPixels[k];
      const haloWob = Math.sin(u * 0.22 + t * 0.8) * 0.05;
      let c;
      if (af < 0.28 + flick) c = WCOL;
      else if (af < 0.54 + haloWob) c = R.cyan[4];
      else if (af < 0.78 + haloWob) c = (pulseE > 0 && af < 0.68) ? R.cyan[4] : R.cyan[3];
      else if (af < 0.93) c = R.cyan[2];
      else c = R.cyan[1];
      plot(x, y, c);
    }
    blit(sHilt, 0, 0);
    if (t % 6 < 3) shine(136, 28, t % 6 === 1 ? 7 : 4, WCOL, R.cyan[4]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return beamblade_hi;
},
function(){
const plasmarifle_hi = (() => {
  // プラズマライフル　12fps・48コマ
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
  // Dark slate stock, pistol grip, foregrip & vented muzzle
  // Stock on left (x: 16..52, y: 66..112)
  drawPoly(L, [[16, 68], [52, 66], [52, 92], [20, 112], [16, 108]], (x, y) => {
    const lum = 0.22 + (112 - y) * 0.008;
    setPx(L, x, y, pick(R.dark, lum, x, y, 0.28), 4, lum, 1);
  });
  // Angled pistol grip
  drawCylShaft(L, 58, 92, 48, 126, 7.6, 6.2, { ramp: R.dark, occTag: 4, gTag: 1 });
  // Forward trigger guard & underbarrel foregrip
  for (let x = 60; x <= 90; x++) setPx(L, x, 102, R.dark[3], 4, 0.4, 2);
  drawCylShaft(L, 94, 92, 96, 114, 6.2, 5.6, { ramp: R.dark, occTag: 4, gTag: 1 });
  // Long futuristic muzzle barrel on right (x: 122..148, y: 58..82)
  for (let y = 58; y <= 84; y++) {
    for (let x = 122; x <= 148; x++) {
      const vent = x > 128 && x < 144 && (x % 6) < 2 && y > 62 && y < 80;
      const f = (y - 71) / 13;
      const lum = vent ? 0.10 : (0.34 - f * 0.26);
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.26), 1, lum, 3);
    }
  }
  // Crisp white-silver sleek upper sci-fi body shell & top carry rail (x: 34..128, y: 42..92)
  for (let y = 42; y <= 92; y++) {
    for (let x = 34; x <= 128; x++) {
      if (y < 52 && (x < 52 || x > 106)) continue;
      if (y < 52 && x > 56 && x < 102 && y > 47) continue; // cutout sight slot under rail
      if (y > 78 && x < 42) continue;
      const f = (y - 66) / 26;
      const isWhiteShell = y < 74;
      if (isWhiteShell) {
        const lum = 0.72 - f * 0.22 - (x > 116 ? 0.1 : 0);
        setPx(L, x, y, pick(R.white, lum, x, y, 0.22), 1, lum, 4);
      } else {
        const lum = 0.28 - (y - 74) * 0.012;
        setPx(L, x, y, pick(R.dark, lum, x, y, 0.26), 4, lum, 2);
      }
    }
  }
  // Recessed dark chamber bay for 4 glowing orange plasma coils (x: 68..112, y: 60..76)
  for (let y = 59; y <= 77; y++) {
    for (let x = 68; x <= 112; x++) {
      setPx(L, x, y, R.dark[0], 4, 0.08, 5);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.2);
    blit(sprite, 0, dy);
    // 4 orange plasma coils pulsing sequentially rear -> muzzle!
    for (let i = 0; i < 4; i++) {
      const cx = 74 + i * 10;
      const phase = ((t / 48) * 4 - i + 4) % 4;
      const bright = phase < 1.1;
      for (let py = 61; py <= 75; py++) {
        const d = Math.abs(py - 68) / 7;
        const c = bright
          ? (d < 0.35 ? WCOL : d < 0.68 ? R.orange[5] : R.orange[4])
          : (d < 0.25 ? R.orange[5] : d < 0.62 ? R.orange[3] : R.orange[2]);
        for (let px = cx - 2; px <= cx + 2; px++) plot(px, py + dy, c);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return plasmarifle_hi;
},
function(){
const laserpistol_hi = (() => {
  // レーザーピストル　12fps・40コマ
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
  // Dark ergonomic pistol grip & trigger guard
  drawCylShaft(L, 52, 82, 40, 128, 10.5, 8.8, { ramp: R.dark, occTag: 4, gTag: 1 });
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    drawDisc(L, 58 + t * 28, 92 + Math.sin(t * Math.PI) * 14, 3.0, R.dark, 4, 1, 14);
  }
  drawCapsule(L, 62, 86, 62, 98, 2.6, 1.8, (x, y) => setPx(L, x, y, R.iron[3], 1, 0.4, 2));
  // Streamlined white-silver raygun body (rounded nose & sleek curved rear fin)
  for (let y = 44; y <= 88; y++) {
    for (let x = 22; x <= 140; x++) {
      // Tapered rounded silhouette
      const cy = (y - 66) / 22;
      if (x < 40 && Math.hypot((x - 40) / 18, cy) > 1.0) continue;
      if (x > 122 && Math.hypot((x - 122) / 18, cy) > 1.0) continue;
      // Sleek recessed bevel line down center
      const f = cy;
      let lum = 0.72 - f * 0.30 + Math.cos(f * Math.PI) * 0.14;
      if (Math.abs(y - 74) < 1.5) lum -= 0.18;
      if (y < 51) lum = 0.96;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.20), 1, lum, 3);
    }
  }
  // Red muzzle emitter cap & recessed glowing side slit
  for (let y = 59; y <= 73; y++) {
    for (let x = 132; x <= 144; x++) {
      if (Math.hypot((x - 134) / 10, (y - 66) / 7) > 1.0) continue;
      setPx(L, x, y, R.red[3], 7, 0.55, 4);
    }
  }
  for (let y = 60; y <= 66; y++) {
    for (let x = 66; x <= 106; x++) {
      setPx(L, x, y, R.red[2], 7, 0.4, 4);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const sweeping = t >= 4 && t <= 26;
    const pos = sweeping ? 28 + ((t - 4) / 22) * 110 : -999;
    blit(sprite, 0, 0, sweeping ? (x, y, i) => {
      if (sprite.occ[i] !== 1) return null;
      const d = Math.abs(x + y * 0.35 - pos);
      if (d < 3.4) return WCOL;
      if (d < 7.2) return R.silver[7];
      return null;
    } : null);
    // Red glowing slits pulsing twice per cycle!
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 20);
    const cMain = gp > 0.72 ? WCOL : gp > 0.4 ? R.red[5] : R.red[4];
    for (let y = 61; y <= 65; y++) {
      for (let x = 67; x <= 105; x++) {
        const core = y === 63 && gp > 0.78 && x > 76 && x < 96;
        plot(x, y, core ? WCOL : (y === 63 ? cMain : R.red[4]));
      }
    }
    for (let y = 61; y <= 71; y++) {
      plot(138, y, cMain);
      plot(139, y, gp > 0.5 ? R.red[5] : R.red[4]);
    }
    if (gp > 0.78) shine(139, 66, 4, WCOL, R.red[5]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return laserpistol_hi;
},
function(){
const railgun_hi = (() => {
  // レールガン　12fps・52コマ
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
  // Dark heavy gunmetal pistol grip
  drawCylShaft(L, 48, 92, 42, 126, 7.6, 6.2, { ramp: R.dark, occTag: 4, gTag: 1 });
  // Compact rear stock & main heavy receiver body (x: 16..76, y: 62..100)
  for (let y = 62; y <= 100; y++) {
    for (let x = 16; x <= 76; x++) {
      if (y > 90 && x < 40) continue;
      if (y < 68 && x < 24) continue;
      const f = (y - 81) / 19;
      const lum = 0.28 - f * 0.22 + (y < 67 ? 0.16 : 0);
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.26), 1, lum, 2);
    }
  }
  // Top optic carry block / housing (x: 28..62, y: 48..62)
  for (let y = 48; y <= 62; y++) {
    for (let x = 28; x <= 62; x++) {
      const lum = y < 53 ? 0.62 : 0.34;
      setPx(L, x, y, pick(R.steel, lum, x, y, 0.25), 1, lum, 3);
    }
  }
  // TWO LONG PARALLEL ELECTROMAGNETIC RAILS extending right (x: 72..148)
  for (let x = 72; x <= 148; x++) {
    const segGap = ((x - 72) % 16) < 2;
    // Upper rail (y: 62..74)
    for (let y = 62; y <= 74; y++) {
      let lum = y < 65 ? 0.64 : y > 71 ? 0.24 : 0.42;
      if (segGap) lum *= 0.55;
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.24), 1, lum, 4);
    }
    // Lower rail (y: 84..96)
    for (let y = 84; y <= 96; y++) {
      let lum = y < 87 ? 0.54 : y > 93 ? 0.18 : 0.34;
      if (segGap) lum *= 0.55;
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.24), 1, lum, 4);
    }
    // Blue electromagnetic coil fins lining the gap edges!
    if ((x - 72) % 16 >= 5 && (x - 72) % 16 <= 11) {
      setPx(L, x, 73, R.blue[4], 5, 0.6, 5);
      setPx(L, x, 85, R.blue[4], 5, 0.6, 5);
    }
  }
  // 5 dark recessed slots for blue charge indicator bars on receiver side
  for (let i = 0; i < 5; i++) {
    const bx = 26 + i * 9;
    for (let py = 74; py <= 86; py++) {
      for (let px = bx; px <= bx + 4; px++) setPx(L, px, py, R.blue[0], 5, 0.08, 6);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 52;
    blit(sprite, 0, 0);
    // 5 blue charge indicator bars (dim standby glow + sequential bright charge!)
    const lit = Math.min(5, Math.floor(t / 7));
    for (let i = 0; i < 5; i++) {
      const bx = 26 + i * 9;
      const isOn = i < lit;
      const isHead = i === lit - 1;
      for (let py = 75; py <= 85; py++) {
        const c = isOn
          ? ((py >= 79 && py <= 81 && i === 4) ? WCOL : (isHead ? R.cyan[4] : R.cyan[3]))
          : R.blue[2];
        for (let px = bx + 1; px <= bx + 3; px++) plot(px, py, c);
      }
    }
    // Tiny blue spark zips forward between parallel rails once fully charged!
    if (t >= 34 && t <= 50) {
      const sx = 76 + Math.round(((t - 34) / 16) * 70);
      shine(sx, 79, (t & 1) === 0 ? 4 : 2, WCOL, R.cyan[4]);
      plot(sx - 4, 77, R.cyan[3]);
      plot(sx - 6, 81, R.cyan[3]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return railgun_hi;
},
function(){
const stunbaton_hi = (() => {
  // スタンバトン　12fps・36コマ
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
  // Dark ribbed insulated grip at lower-left (26,138) -> (72,92)
  drawCylShaft(L, 26, 138, 72, 92, 6.2, 6.8, { ramp: R.ebony, occTag: 4, gTag: 1, wrapFreq: 0.34 });
  drawDisc(L, 24, 140, 7.2, R.iron, 1, 2, 16);
  // Hand guard collar & brushed silver cylinder barrel
  drawCylShaft(L, 68, 96, 78, 86, 8.6, 8.6, { ramp: R.iron, occTag: 1, gTag: 3, metal: true });
  drawCylShaft(L, 76, 88, 114, 50, 6.6, 7.4, { ramp: R.silver, occTag: 1, gTag: 4, metal: true });
  // Small glowing emitter collar housing
  drawCylShaft(L, 108, 56, 120, 44, 8.8, 9.2, { ramp: R.iron, occTag: 1, gTag: 5, metal: true });
  // Twin flared steel electrode fork prongs at tip!
  drawCapsule(L, 114, 46, 122, 20, 4.2, 2.8, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, 0.72 - f * 0.35 + t * 0.16, x, y), 1, 0.7, 6);
  });
  drawCapsule(L, 122, 54, 144, 42, 4.2, 2.8, (x, y, t, f) => {
    setPx(L, x, y, pick(R.silver, 0.60 - f * 0.32 + t * 0.16, x, y), 1, 0.6, 6);
  });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    blit(sprite, 0, 0);
    // Crackling jagged blue-white electric spark arc jumping between twin prongs!
    const st = t % 6;
    const pts = st < 2
      ? [[122,22],[128,31],[134,26],[142,40]]
      : st < 4
        ? [[121,24],[130,27],[132,37],[143,41]]
        : [[123,21],[129,25],[134,34],[144,39]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const ax = Math.round(x1 + (x2 - x1) * u);
        const ay = Math.round(y1 + (y2 - y1) * u);
        plot(ax, ay, WCOL);
        plot(ax + ((st & 1) ? 1 : -1), ay, R.cyan[4]);
        plot(ax, ay + 1, R.cyan[3]);
      }
    }
    if (st === 1 || st === 4) shine(132, 31, 6, WCOL, R.cyan[4]);
    // Status LED indicator pulsing on barrel
    shine(82, 82, 2, (t % 12) < 6 ? WCOL : R.cyan[3], R.cyan[3]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return stunbaton_hi;
},
function(){
const energyshield_hi = (() => {
  // エネルギーシールド　12fps・48コマ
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


  // STRICT ALPHA 0 OR 255 ONLY: opaque glowing cyan hex lattice with genuinely transparent hex holes!
  const cx = 82, cy = 84;
  function inShield(x, y) {
    const dx = Math.abs(x - cx);
    const dy = y - 16;
    if (dy < 0 || dy > 130) return -1;
    let hw;
    if (dy < 36) hw = 48 + Math.sin(dy / 36 * Math.PI * 0.5) * 8;
    else hw = 56 * Math.pow(Math.max(0, 1 - (dy - 36) / 94), 0.72);
    return dx <= hw ? (hw - dx) : -1;
  }
  const L = makeLayer();
  // Compact octagonal silver emitter core at center (82, 74)
  for (let y = 58; y <= 92; y++) {
    for (let x = 58; x <= 106; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - 74);
      if (dx > 22 || dy > 15 || dx + dy > 29) continue;
      const lum = 0.42 + (1 - (dy / 16)) * 0.36 - (dx / 24) * 0.14;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 2);
    }
  }
  // Bright glowing cyan emitter core on center housing
  drawDisc(L, cx, 74, 6.2, R.cyan, 5, 3, 20);
  const sCore = outlineLayer(L, false);

  // Precompute hex grid barrier pixel list for blazing-fast animation!
  const gridPx = [];
  const hexR = 13;
  const hH = hexR * 1.732;
  for (let y = 16; y <= 148; y++) {
    for (let x = 24; x <= 140; x++) {
      const rim = inShield(x, y);
      if (rim < 0) continue;
      if (rim < 4.5 || y < 22) {
        gridPx.push([x, y, rim < 2.2 ? 2 : 1]);
        continue;
      }
      // Compute distance to nearest hex cell edge
      const qx = x / (hexR * 1.5);
      const col = Math.floor(qx);
      const offY = (col & 1) ? hH * 0.5 : 0;
      const ly = (y + offY) % hH - hH * 0.5;
      const lx = (x - col * hexR * 1.5) - hexR * 0.75;
      const dEdge = Math.max(Math.abs(ly) / (hH * 0.5), (Math.abs(lx) * 0.866 + Math.abs(ly) * 0.5) / hexR);
      if (dEdge > 0.76) {
        gridPx.push([x, y, dEdge > 0.88 ? 1 : 0]);
      } else if (((x + y) & 3) === 0 && dEdge > 0.58) {
        // Crisp 25% opaque dot stipple just inside hex edges (gives translucent holographic feel without soft alpha!)
        gridPx.push([x, y, 0]);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const waveY = 144 - (t / 48) * 126;
    const rimPulse = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 24);
    for (let k = 0; k < gridPx.length; k++) {
      const [x, y, kind] = gridPx[k];
      const dw = Math.abs(y - waveY);
      let c;
      if (dw < 4.5) c = WCOL;
      else if (dw < 10.5) c = R.cyan[4];
      else if (kind === 2) c = rimPulse > 0.5 ? R.cyan[4] : R.cyan[3];
      else if (kind === 1) c = R.cyan[3];
      else c = R.cyan[2];
      plot(x, y, c);
    }
    blit(sCore, 0, 0);
    if (t % 12 < 6) shine(cx, 74, t % 6 === 2 ? 6 : 3, WCOL, R.cyan[4]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return energyshield_hi;
},
function(){
const flamethrower_hi = (() => {
  // 火炎放射器　12fps・36コマ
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
  // Dark gunmetal angled rear grip & trigger guard
  drawCylShaft(L, 42, 88, 34, 118, 7.6, 6.2, { ramp: R.dark, occTag: 4, gTag: 1 });
  // Lower bright crimson pressurized fuel tank slung underneath with steel clamp bands!
  drawCapsule(L, 46, 102, 92, 102, 14.5, 14.5, (x, y, t, f) => {
    const z = Math.sqrt(Math.max(0.06, 1 - f * f));
    const lum = 0.24 + (-f * 0.45 + z * 0.62);
    // Steel clamp bands
    if (Math.abs(t - 0.25) < 0.08 || Math.abs(t - 0.72) < 0.08) {
      setPx(L, x, y, pick(R.silver, lum + 0.08, x, y, 0.25), 1, lum, 3);
    } else {
      setPx(L, x, y, pick(R.red, lum, x, y, 0.26), 7, lum, 2);
    }
  });
  // Top carry handle pipe
  for (let x = 44; x <= 90; x++) {
    setPx(L, x, 46, R.iron[5], 1, 0.7, 4);
    setPx(L, x, 47, R.iron[4], 1, 0.55, 4);
    setPx(L, x, 48, R.iron[3], 1, 0.4, 4);
    setPx(L, x, 49, R.iron[2], 1, 0.3, 4);
  }
  drawCylShaft(L, 44, 48, 44, 62, 3.2, 3.2, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  drawCylShaft(L, 90, 48, 90, 62, 3.2, 3.2, { ramp: R.iron, occTag: 1, gTag: 4, metal: true });
  // Long heavy black-iron body + perforated heat shield barrel + gold collar band!
  for (let y = 58; y <= 84; y++) {
    for (let x = 22; x <= 136; x++) {
      const f = (y - 71) / 13;
      if (x > 78 && x < 90) {
        setPx(L, x, y, pick(R.gold, 0.36 - f * 0.32 + 0.2, x, y, 0.25), 2, 0.65, 5);
        continue;
      }
      if (x > 120) {
        // Steel flared nozzle shroud
        setPx(L, x, y, pick(R.silver, 0.52 - f * 0.32 + ((x % 4 === 0 && Math.abs(f) < 0.6) ? -0.25 : 0), x, y, 0.26), 1, 0.5, 6);
        continue;
      }
      const lum = 0.28 - f * 0.24 + (y < 63 ? 0.14 : 0);
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.26), 1, lum, 1);
    }
  }
  // Fuel feed hose linking red tank to barrel collar
  drawCapsule(L, 94, 102, 114, 84, 3.8, 3.4, (x, y, t, f) => {
    setPx(L, x, y, pick(R.dark, 0.34 - f * 0.24, x, y), 4, 0.4, 7);
  });
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const vib = (t % 4 === 0) ? 2 : 0;
    blit(sprite, 0, vib);
    // Tiny blue pilot flame swaying gently at nozzle tip! (NO flame jet)
    const sway = Math.round(Math.sin(t * 2 * Math.PI / 18) * 3.0);
    const fx = 138, fy = 71 + vib;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = 0; dx <= 10; dx++) {
        const py = dy - (dx / 10) * (3 + sway * -0.5);
        const w = Math.max(0, 5.2 * (1 - dx / 11));
        if (Math.abs(py) > w) continue;
        const d = Math.abs(py) / (w || 1) + dx * 0.04;
        plot(fx + dx, fy + dy, d < 0.35 ? WCOL : d < 0.65 ? R.cyan[4] : d < 0.88 ? R.cyan[3] : R.blue[3]);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return flamethrower_hi;
},
function(){
const rocketlauncher_hi = (() => {
  // ロケットランチャー　12fps・44コマ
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
  // Two dark steel lower pistol grips (x: 50, y: 100..128) & (x: 92, y: 100..124)
  drawCylShaft(L, 56, 94, 48, 126, 7.2, 6.2, { ramp: R.dark, occTag: 4, gTag: 1 });
  drawCylShaft(L, 96, 94, 96, 120, 6.2, 5.6, { ramp: R.dark, occTag: 4, gTag: 1 });
  // Top-mounted dark gunmetal optic sight housing (x: 56..86, y: 40..64)
  for (let y = 40; y <= 64; y++) {
    for (let x = 56; x <= 86; x++) {
      const lum = y < 46 ? 0.54 : 0.28 + (x < 64 ? 0.1 : 0);
      setPx(L, x, y, pick(R.iron, lum, x, y, 0.26), 1, lum, 3);
    }
  }
  // Red optic lens facing right on sight housing
  for (let y = 44; y <= 60; y++) {
    for (let x = 80; x <= 87; x++) setPx(L, x, y, R.red[3], 7, 0.5, 4);
  }
  // Thick olive-green cylindrical bazooka launcher tube (x: 18..126, y: 62..100)
  for (let y = 62; y <= 100; y++) {
    for (let x = 18; x <= 126; x++) {
      const f = (y - 81) / 19;
      const z = Math.sqrt(Math.max(0.06, 1 - f * f));
      let lum = 0.18 + (-f * 0.42 + z * 0.62);
      // Flared rear exhaust lip & dark steel clamp rings
      if (x < 24 || Math.abs(x - 46) < 2 || Math.abs(x - 86) < 2 || x > 118) {
        setPx(L, x, y, pick(R.iron, lum + 0.08, x, y, 0.26), 1, lum, 5);
      } else if (x > 102 && x < 112) {
        // Iconic yellow warning band near muzzle!
        setPx(L, x, y, pick(R.gold, lum + 0.18, x, y, 0.26), 2, lum, 6);
      } else {
        setPx(L, x, y, pick(R.olive, lum, x, y, 0.28), 6, lum, 2);
      }
    }
  }
  // Silver conical warhead rocket nose poking cleanly out the muzzle (x: 126..150)
  for (let y = 66; y <= 96; y++) {
    for (let x = 126; x <= 150; x++) {
      const t = (x - 126) / 24;
      const hw = Math.max(0.5, 14.5 * Math.pow(1 - t, 0.85));
      if (Math.abs(y - 81) > hw) continue;
      const f = (y - 81) / (hw || 1);
      const z = Math.sqrt(Math.max(0.06, 1 - f * f));
      const lum = 0.28 + (-f * 0.48 + z * 0.66);
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 7);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const dy = Math.round(Math.sin(t * Math.PI / 22) * 2.6);
    blit(sprite, 0, dy);
    // Red optic sight lens blinks cleanly on/off!
    if ((t % 22) < 11) {
      for (let py = 46; py <= 58; py++) {
        plot(83, py + dy, py < 51 ? WCOL : R.red[5]);
        plot(84, py + dy, R.red[4]);
        plot(85, py + dy, R.red[4]);
      }
    }
    if (t >= 14 && t <= 22) shine(148, 81 + dy, 4, WCOL, CCOL);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return rocketlauncher_hi;
},
function(){
const throwingknife_hi = (() => {
  // 投げナイフ　12fps・40コマ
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
  // Silver pommel ring on left tail (x: 18..36, y: 73..91)
  for (let y = 66; y <= 98; y++) {
    for (let x = 14; x <= 44; x++) {
      const d = Math.hypot(x - 27, y - 82);
      if (d > 11.5 || d < 5.5) continue;
      const lum = 0.36 + (82 - y) * 0.025 + (32 - x) * 0.015;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 4);
    }
  }
  // Crimson red cord-wrapped short handle (x: 36..72)
  drawCylShaft(L, 36, 82, 72, 82, 6.2, 6.2, { ramp: R.red, occTag: 7, gTag: 2, wrapFreq: 0.32 });
  // Small curved silver guard ring collar
  for (let y = 64; y <= 100; y++) {
    for (let x = 70; x <= 78; x++) {
      const f = (y - 82) / 18;
      const lum = 0.56 - f * 0.34;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.24), 1, lum, 3);
    }
  }
  // Sleek symmetrical horizontal silver throwing blade (x: 78..150)
  for (let y = 64; y <= 100; y++) {
    for (let x = 78; x <= 150; x++) {
      const t = (x - 78) / 72;
      const hw = Math.max(0.4, 15.0 * Math.pow(1 - t, 0.78) * (0.85 + 0.35 * Math.sin(t * Math.PI * 0.8)));
      const dy = y - 82;
      if (Math.abs(dy) > hw) continue;
      const af = Math.abs(dy) / (hw || 1);
      // Crisp symmetric diamond blade cross-section!
      let lum = dy < 0 ? 0.78 + af * 0.20 : 0.26 + (1 - af) * 0.16 + (af > 0.78 ? 0.24 : 0);
      if (Math.abs(dy) < 1.0) lum = 0.99;
      if (af > 0.88 && dy < 0) lum = 1.0;
      setPx(L, x, y, pick(R.silver, lum, x, y, 0.22), 1, lum, 1);
    }
  }
  const sprite = outlineLayer(L, false);

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const ang = 0.09 * Math.sin(t * Math.PI / 10) * pulse(t, 2, 8, 22, 30);
    const pivX = 82, pivY = 82;
    blitRot(sprite, pivX, pivY, ang);
    if (t >= 10 && t <= 26) {
      const k = (t - 10) / 16;
      const sx0 = 84 + k * 64, sy0 = 78;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sx = pivX + (sx0 - pivX) * ca - (sy0 - pivY) * sa;
      const sy = pivY + (sx0 - pivX) * sa + (sy0 - pivY) * ca;
      shine(sx, sy, k > 0.8 ? 6 : 3, WCOL, CCOL);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };

})();
return throwingknife_hi;
}
]);
