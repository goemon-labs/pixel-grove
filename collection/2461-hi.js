window.pixelBatch("2461-hi",[
function(){
const demonlord_hi = (() => {
  // 魔王　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#14091d"), OUT_L = hex("#452b5e");
  const ARMOR = ramp(["#151021", "#261f38", "#3d3359", "#5c4f82", "#8778b3", "#b8abd9"], 9);
  const CAPE = ramp(["#3d0818", "#6e1026", "#a81a34", "#d92e45", "#f7636e", "#ff9e9e"], 9);
  const HORN = ramp(["#0d0a12", "#1c1726", "#302840", "#4d4261", "#76698f"], 6);
  const GOLD = ramp(["#6e430b", "#b07115", "#e3a624", "#ffd95c", "#fff5b0"], 7);
  const SKIN = ramp(["#7f6f91", "#a391b5", "#c6b7d6", "#e0d4ed"], 5);
  const GEM = ramp(["#4b1387", "#8c30e6", "#c27dff", "#f2deff"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 2.0);
    const sway = Math.sin(ph);
    const cx = 86, cy = 80 + breath;
    const hx = cx + 1, hy = cy - 35;

    // 1. Wide majestic crimson overlord cape billowing behind BOTH shoulders!
    clearLayer();
    spoly([
      [cx - 12, cy - 16], [cx + 14, cy - 16],
      [cx + 32, cy + 4], [cx + 42 + sway * 5, cy + 48],
      [cx + 26 + sway * 5, cy + 62], [cx + 4 + sway * 4, cy + 56],
      [cx - 18 + sway * 5, cy + 64], [cx - 42 + sway * 7, cy + 58],
      [cx - 56 + sway * 8, cy + 46], [cx - 46 + sway * 5, cy + 8]
    ], (u, v, x, y) => {
      const fold = Math.sin((u * 4.4 + Math.sin(ph - v * 2.0) * 0.2) * Math.PI) * 0.16;
      let lv = 0.60 - u * 0.26 - v * 0.20 + fold;
      if (v > 0.90) return sample(GOLD, 0.72 - u * 0.35, x, y, 0.03);
      return sample(CAPE, lv, x, y, 0.05);
    }, 5);
    llineIf(cx - 18, cy + 2, cx - 36 + sway * 6, cy + 55, CAPE[0]);
    llineIf(cx + 18, cy + 4, cx + 28 + sway * 5, cy + 55, CAPE[0]);
    commit(hex("#2e0614"), hex("#691229"));

    // 2. Heroic tapered armored legs & planted greaves (clean gap between boots!)
    clearLayer();
    spoly([[cx + 6, cy + 16], [cx + 20, cy + 16], [cx + 22, 114], [cx + 19, 138], [cx + 9, 138], [cx + 6, 114]], (u, v, x, y) => sample(ARMOR, 0.56 - u * 0.28 - v * 0.14, x, y, 0.04), 3);
    poly([[cx + 14, cy + 31], [cx + 20, cy + 37], [cx + 14, cy + 43], [cx + 8, cy + 37]], GOLD[3]);
    spoly([[cx + 7, 135], [cx + 20, 135], [cx + 30, 142], [cx + 29, 148], [cx + 7, 148]], (u, v, x, y) => sample(ARMOR, 0.66 - v * 0.36, x, y, 0.03), 3);
    llineIf(cx + 9, 140, cx + 26, 142, GOLD[3]);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 19, cy + 16], [cx - 4, cy + 16], [cx - 5, 114], [cx - 7, 139], [cx - 17, 139], [cx - 21, 114]], (u, v, x, y) => sample(ARMOR, 0.72 - u * 0.32 - v * 0.16, x, y, 0.04), 3);
    poly([[cx - 12, cy + 31], [cx - 5, cy + 37], [cx - 12, cy + 43], [cx - 19, cy + 37]], GOLD[4]);
    spoly([[cx - 19, 136], [cx - 5, 136], [cx - 3, 143], [cx - 5, 149], [cx - 23, 149], [cx - 22, 142]], (u, v, x, y) => sample(ARMOR, 0.74 - v * 0.36, x, y, 0.03), 3);
    llineIf(cx - 20, 141, cx - 5, 141, GOLD[4]);
    commit(OUT_D, OUT_L);

    // 3. Far gauntleted arm
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 24, cy + 5], [cx + 25, cy + 20]], u => 5.2 - u * 1.1, (u, rd, dx, dy, x, y) => sample(ARMOR, 0.50 - (dx / 6) * 0.28, x, y, 0.04), 4);
    ell(cx + 25, cy + 22, 5.0, 4.8, ARMOR[3]);
    commit(OUT_D, OUT_L);

    // 4. Jet-black sculpted chestplate, crimson tabard & glowing purple core!
    clearLayer();
    poly([[cx - 8, cy + 16], [cx + 10, cy + 16], [cx + 12, cy + 44], [cx + 1, cy + 52], [cx - 10, cy + 44]], (u, v, x, y) => {
      if (u < 0.12 || u > 0.88 || v > 0.88) return sample(GOLD, 0.74 - u * 0.35, x, y, 0.03);
      return sample(CAPE, 0.62 - u * 0.28 - v * 0.16, x, y, 0.04);
    });
    spoly([
      [cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 2],
      [cx + 12, cy + 19], [cx - 12, cy + 19], [cx - 18, cy + 2]
    ], (u, v, x, y) => sample(ARMOR, 0.76 - u * 0.36 - v * 0.22, x, y, 0.045), 3);
    llineIf(cx - 13, cy - 13, cx + 13, cy + 12, GOLD[3]);
    llineIf(cx + 13, cy - 13, cx - 13, cy + 12, GOLD[2]);
    rbox(cx - 13, cy + 13, 27, 6, 2, (u, v, x, y) => sample(GOLD, 0.72 - u * 0.34, x, y, 0.03));
    ell(cx + 2, cy - 3, 4.8, 5.4, (nx, ny, d2, x, y) => sample(GEM, 0.9 - Math.sqrt(d2) * 0.55, x, y, 0.03));
    lpxR(cx + 1, cy - 5, WHITE);
    commit(OUT_D, OUT_L);

    // 5. Sleek spiked overlord shoulder pauldrons
    clearLayer();
    spoly([[cx + 12, cy - 20], [cx + 28, cy - 25], [cx + 37, cy - 14], [cx + 26, cy - 5], [cx + 12, cy - 7]], (u, v, x, y) => sample(ARMOR, 0.58 - u * 0.25 - v * 0.24, x, y, 0.04), 3);
    llineIf(cx + 14, cy - 10, cx + 28, cy - 8, GOLD[3]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 12, cy - 20], [cx - 30, cy - 27], [cx - 40, cy - 15], [cx - 29, cy - 4], [cx - 13, cy - 7]], (u, v, x, y) => sample(ARMOR, 0.78 - u * 0.32 - v * 0.26, x, y, 0.04), 3);
    llineIf(cx - 28, cy - 7, cx - 14, cy - 10, GOLD[4]);
    ell(cx - 22, cy - 14, 2.8, 2.8, GEM[3]);
    commit(OUT_D, OUT_L);

    // 6. Near gauntleted arm angled heroically
    clearLayer();
    tube([[cx - 16, cy - 10], [cx - 25, cy + 7], [cx - 18, cy + 22]], u => 5.6 - u * 1.2, (u, rd, dx, dy, x, y) => sample(ARMOR, 0.74 - (dx / 6) * 0.34, x, y, 0.04), 4);
    ell(cx - 17, cy + 24, 5.2, 4.8, ARMOR[4]);
    commit(OUT_D, OUT_L);

    // 7. Huge sweeping curved obsidian twin horns!
    clearLayer();
    tube([[hx - 10, hy - 8], [hx - 28, hy - 22], [hx - 37, hy - 44], [hx - 28, hy - 54]], u => 6.6 * (1 - u * 0.78), (u, rd, dx, dy, x, y) => {
      const ridge = Math.sin(u * 26) > 0.45 ? 0.14 : -0.06;
      return sample(HORN, 0.68 - rd * 0.42 + ridge, x, y, 0.04);
    }, 5);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[hx + 10, hy - 9], [hx + 27, hy - 21], [hx + 35, hy - 42], [hx + 25, hy - 52]], u => 6.2 * (1 - u * 0.78), (u, rd, dx, dy, x, y) => {
      const ridge = Math.sin(u * 26) > 0.45 ? 0.12 : -0.08;
      return sample(HORN, 0.56 - rd * 0.4 + ridge, x, y, 0.04);
    }, 5);
    commit(OUT_D, OUT_L);

    // 8. Regal pale-violet face + fierce purple eyes
    drawHeadBase(hx, hy, 11.0, 12.0, SKIN, OUT_D, OUT_L);
    drawEyes3Q(hx, hy, {
      iris: GEM[2], irisHi: GEM[5], pupil: hex("#260842"),
      lash: OUT_D, brow: HORN[1], eyeH: 3, mood: "fierce", mouth: "smirk"
    });
    clearLayer();
    spoly([
      [hx - 13, hy + 2], [hx - 16, hy - 10], [hx - 10, hy - 21], [hx - 3, hy - 15],
      [hx + 2, hy - 24], [hx + 8, hy - 16], [hx + 15, hy - 18], [hx + 14, hy - 6],
      [hx + 10, hy - 9], [hx + 5, hy - 5], [hx, hy - 10], [hx - 5, hy - 4], [hx - 10, hy - 7]
    ], (u, v, x, y) => sample(HORN, 0.62 - v * 0.34, x, y, 0.04), 3);
    poly([[hx - 11, hy - 11], [hx + 11, hy - 11], [hx + 12, hy - 7], [hx - 12, hy - 7]], GOLD[3]);
    poly([[hx + 1, hy - 14], [hx + 4, hy - 9], [hx - 2, hy - 9]], GEM[4]);
    commit(OUT_D, OUT_L);

    // 9. Floating purple embers around shoulders
    const emb = [[cx - 46, cy - 18, 0], [cx + 42, cy - 10, 8], [cx - 38, cy + 16, 15], [cx + 46, cy - 30, 21]];
    for (const [ex, ey, off] of emb) {
      const p = ((t + off) % 24) / 24;
      sparkle(ex + Math.round(Math.sin(p * Math.PI * 2) * 3.5), ey - Math.round(p * 16), p < 0.5 ? 3 : 2, WHITE, p < 0.35 ? GEM[4] : GEM[2]);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return demonlord_hi;
},
function(){
const archdemon_hi = (() => {
  // 大悪魔　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#1a0712"), OUT_L = hex("#59192a");
  const BODY = ramp(["#470b18", "#781326", "#ab1f33", "#de3a45", "#ff6d66", "#ffa896"], 9);
  const WING = ramp(["#110e17", "#211c2b", "#38304a", "#52476b", "#756794"], 8);
  const HORN = ramp(["#4a3e34", "#7d6e5e", "#b5a38e", "#ded0bd", "#f7efe4"], 7);
  const EYE = ramp(["#c97b0c", "#ffcb24", "#fff5a3", "#ffffff"], 5);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const flap = Math.sin(ph) * 11.0;
    const breath = Math.round(Math.sin(ph - 0.3) * 2.8);
    const cx = 84, cy = 78 + breath;

    // 1. Giant jet-black bat wings
    const drawWing = (dir, f) => {
      clearLayer();
      spoly([
        [cx + dir * 10, cy - 10],
        [cx + dir * 32, cy - 42 - f * 0.5],
        [cx + dir * 68, cy - 52 - f],
        [cx + dir * 70, cy - 22 - f * 0.75],
        [cx + dir * 56, cy - 16 - f * 0.4],
        [cx + dir * 50, cy + 12 - f * 0.2],
        [cx + dir * 34, cy - 2],
        [cx + dir * 24, cy + 20],
        [cx + dir * 12, cy + 8]
      ], (u, v, x, y) => sample(WING, 0.58 - v * 0.36 + (dir < 0 ? 0.1 : -0.05), x, y, 0.05), 4);
      llineIf(cx + dir * 34, cy - 38 - f * 0.5, cx + dir * 50, cy + 10 - f * 0.2, WING[0]);
      llineIf(cx + dir * 22, cy - 20 - f * 0.3, cx + dir * 24, cy + 18, WING[0]);
      tube([[cx + dir * 10, cy - 10], [cx + dir * 32, cy - 42 - f * 0.5], [cx + dir * 68, cy - 52 - f]], u => 5.0 - u * 3.0, (u, rd, dx, dy, x, y) => sample(WING, 0.72 - rd * 0.36, x, y, 0.03));
      poly([[cx + dir * 30, cy - 43 - f * 0.5], [cx + dir * 36, cy - 54 - f * 0.6], [cx + dir * 38, cy - 39 - f * 0.5]], HORN[4]);
      commit(OUT_D, OUT_L);
    };
    drawWing(1, flap * 0.88);
    drawWing(-1, flap);

    // 2. Whip tail curling behind left
    clearLayer();
    tube([[cx - 10, cy + 18], [cx - 34, cy + 36], [cx - 48, cy + 22 + flap * 0.35], [cx - 40, cy + 6 + flap * 0.45]], u => 4.2 - u * 2.1, (u, rd, dx, dy, x, y) => sample(BODY, 0.58 - rd * 0.35, x, y, 0.04), 5);
    poly([[cx - 38, cy - 2 + flap * 0.45], [cx - 48, cy + 4 + flap * 0.45], [cx - 34, cy + 10 + flap * 0.45]], BODY[2]);
    commit(OUT_D, OUT_L);

    // 3. Powerful wide-stance digitigrade legs & hooves (grounded y=148)
    clearLayer();
    spoly([
      [cx + 6, cy + 18], [cx + 22, cy + 18], [cx + 30, cy + 38],
      [cx + 22, cy + 54], [cx + 30, 140], [cx + 18, 140],
      [cx + 12, cy + 54], [cx + 10, cy + 36]
    ], (u, v, x, y) => sample(BODY, 0.56 - u * 0.25 - v * 0.2, x, y, 0.045), 4);
    spoly([[cx + 16, 138], [cx + 30, 138], [cx + 36, 146], [cx + 32, 149], [cx + 16, 149]], (u, v, x, y) => sample(WING, 0.42 - v * 0.24, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([
      [cx - 22, cy + 18], [cx - 6, cy + 18], [cx - 10, cy + 36],
      [cx - 16, cy + 54], [cx - 18, 140], [cx - 30, 140],
      [cx - 24, cy + 54], [cx - 30, cy + 38]
    ], (u, v, x, y) => sample(BODY, 0.74 - u * 0.28 - v * 0.2, x, y, 0.045), 4);
    spoly([[cx - 31, 138], [cx - 16, 138], [cx - 15, 146], [cx - 19, 149], [cx - 35, 149], [cx - 34, 143]], (u, v, x, y) => sample(WING, 0.48 - v * 0.24, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    // 4. Muscular heroic V-taper crimson torso (expands with breath!)
    const expand = Math.round(Math.max(0, Math.sin(ph - 0.3)) * 3.0);
    clearLayer();
    spoly([
      [cx - 27 - expand, cy - 22], [cx + 27 + expand, cy - 22],
      [cx + 28 + expand, cy - 2], [cx + 16, cy + 23],
      [cx - 16, cy + 23], [cx - 28 - expand, cy - 2]
    ], (u, v, x, y) => sample(BODY, 0.76 - u * 0.34 - v * 0.22, x, y, 0.05), 4);
    llineIf(cx + 1, cy - 16, cx + 1, cy + 14, BODY[0]);
    llineIf(cx - 18, cy - 4, cx - 2, cy - 4, BODY[0]);
    llineIf(cx + 4, cy - 4, cx + 20, cy - 4, BODY[0]);
    llineIf(cx - 16, cy - 6, cx - 3, cy - 6, BODY[6]);
    llineIf(cx - 10, cy + 4, cx + 11, cy + 4, BODY[1]);
    rbox(cx - 18, cy + 16, 36, 7, 2, WING[2]);
    poly([[cx - 9, cy + 22], [cx + 10, cy + 22], [cx + 7, cy + 37], [cx + 1, cy + 41], [cx - 6, cy + 37]], WING[1]);
    rbox(cx - 5, cy + 15, 10, 9, 2, HORN[4]);
    commit(OUT_D, OUT_L);

    // 5. Powerful muscular arms with defined deltoids & bent menacing clawed fists!
    const drawArm = (side, bright) => {
      clearLayer();
      const s = side;
      ell(cx + s * 28, cy - 16, 11.5, 10.5, (nx, ny, d2, x, y) => sample(BODY, bright - nx * 0.25 - ny * 0.28, x, y, 0.045));
      tube([[cx + s * 30, cy - 12], [cx + s * 40, cy + 6], [cx + s * 34, cy + 22]], u => 8.2 - u * 1.4, (u, rd, dx, dy, x, y) => sample(BODY, bright - rd * 0.34, x, y, 0.045), 4);
      ell(cx + s * 32, cy + 24, 8.0, 7.6, (nx, ny, d2, x, y) => sample(BODY, bright - nx * 0.2 - ny * 0.25, x, y, 0.04));
      for (const co of [-4, 0, 4]) {
        poly([[cx + s * 32 + co, cy + 29], [cx + s * 33 + co, cy + 36], [cx + s * 30 + co, cy + 30]], HORN[4]);
      }
      commit(OUT_D, OUT_L);
    };
    drawArm(1, 0.56);
    drawArm(-1, 0.78);

    // 6. Fierce horned demon head facing 3/4 right
    const hx = cx + 2, hy = cy - 33;
    clearLayer();
    tube([[hx - 8, hy - 8], [hx - 24, hy - 22], [hx - 22, hy - 42]], u => 5.6 * (1 - u * 0.72), (u, rd, dx, dy, x, y) => sample(HORN, 0.76 - rd * 0.36 + (Math.sin(u * 18) > 0.5 ? -0.18 : 0.08), x, y, 0.04), 5);
    tube([[hx + 8, hy - 8], [hx + 24, hy - 20], [hx + 22, hy - 40]], u => 5.2 * (1 - u * 0.72), (u, rd, dx, dy, x, y) => sample(HORN, 0.62 - rd * 0.36 + (Math.sin(u * 18) > 0.5 ? -0.18 : 0.06), x, y, 0.04), 5);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[hx - 14, hy - 4], [hx - 11, hy - 15], [hx + 2, hy - 16], [hx + 14, hy - 12], [hx + 15, hy + 2], [hx + 11, hy + 13], [hx, hy + 16], [hx - 11, hy + 12]], (u, v, x, y) => sample(BODY, 0.74 - u * 0.3 - v * 0.24, x, y, 0.045), 4);
    poly([[hx - 12, hy - 2], [hx - 22, hy - 9], [hx - 14, hy + 6]], BODY[3]);
    commit(OUT_D, OUT_L);
    clearLayer();
    poly([[hx - 7, hy - 2], [hx + 1, hy], [hx - 1, hy + 4], [hx - 8, hy + 2]], (u, v, x, y) => sample(EYE, 0.9 - v * 0.4, x, y, 0.02));
    poly([[hx + 6, hy], [hx + 13, hy - 2], [hx + 12, hy + 2], [hx + 6, hy + 4]], (u, v, x, y) => sample(EYE, 0.9 - v * 0.4, x, y, 0.02));
    commitRaw();
    oline(hx - 8, hy - 4, hx + 1, hy - 1, OUT_D);
    oline(hx + 5, hy - 1, hx + 13, hy - 4, OUT_D);
    rbox(hx - 4, hy + 7, 13, 5, 1, OUT_D);
    poly([[hx - 2, hy + 7], [hx, hy + 11], [hx + 1, hy + 7]], HORN[6]);
    poly([[hx + 5, hy + 7], [hx + 6, hy + 11], [hx + 8, hy + 7]], HORN[6]);

    polishOuter(OUT_D);
    return flush();
  };
})();
return archdemon_hi;
},
function(){
const elderdragon_hi = (() => {
  // 古竜　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#260b14"), OUT_L = hex("#6b202f");
  const SCALE = ramp(["#3b0a18", "#691424", "#9e2030", "#d13a42", "#f5675d", "#ff9e85"], 9);
  const BELLY = ramp(["#78480c", "#b87a18", "#e8b435", "#ffdf6b", "#fff5b8"], 7);
  const WING_M = ramp(["#6e430c", "#b07419", "#dba332", "#f7ce63", "#ffeaa6"], 7);
  const BEARD = ramp(["#8fa0ba", "#bccbe0", "#e3ecf7", "#ffffff"], 5);
  const EYE = hex("#ffe45e");

  function dragonScaleShade(x, y, base) {
    const row = Math.floor(y / 6);
    const sx = ((x + (row & 1 ? 3 : 0)) % 6) / 6;
    const sy = (y % 6) / 6;
    const arc = Math.hypot(sx - 0.5, sy - 0.25);
    const v = base + (arc > 0.45 && sy > 0.45 ? -0.16 : (arc < 0.28 ? 0.1 : 0));
    return sample(SCALE, v, x, y, 0.04);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const flap = Math.sin(ph) * 11.5;
    const breath = Math.round(Math.sin(ph - 0.5) * 2.8);
    const tWag = Math.sin(ph) * 6.0;
    const cx = 86, cy = 88 + breath;

    // 1. Thick sinuous scaly ancient dragon tail extending left!
    clearLayer();
    const tailPts = [];
    for (let k = 0; k <= 8; k++) {
      const f = k / 8;
      tailPts.push([
        cx - 10 - f * 58,
        cy + 20 + Math.sin(f * Math.PI * 1.15) * 18 - f * 14 + tWag * f
      ]);
    }
    tube(tailPts, u => 12.2 * (1 - u * 0.72), (u, rd, dx, dy, x, y) => {
      if (dy > 2.5) return sample(BELLY, 0.56 - rd * 0.25, x, y, 0.04);
      return dragonScaleShade(x, y, 0.66 - (dy / 10) * 0.34);
    }, 5);
    const tp = tailPts[8];
    spoly([[tp[0] + 4, tp[1]], [tp[0] - 8, tp[1] - 11], [tp[0] - 18, tp[1] - 2], [tp[0] - 6, tp[1] + 9]], (u, v, x, y) => sample(BELLY, 0.78 - v * 0.4, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    // 2. Far wing behind neck
    clearLayer();
    const fw = flap * 0.78;
    spoly([
      [cx + 6, cy - 12], [cx + 26, cy - 42 - fw * 0.6],
      [cx + 50, cy - 48 - fw], [cx + 46, cy - 18 - fw * 0.4],
      [cx + 32, cy - 12], [cx + 20, cy + 4]
    ], (u, v, x, y) => sample(WING_M, 0.45 - v * 0.24, x, y, 0.045), 4);
    tube([[cx + 6, cy - 12], [cx + 26, cy - 42 - fw * 0.6], [cx + 50, cy - 48 - fw]], u => 4.2 - u * 2.4, SCALE[2]);
    commit(OUT_D, OUT_L);

    // 3. Giant near dragon wing (deep ruby struts + golden amber membrane!)
    clearLayer();
    spoly([
      [cx - 6, cy - 10],
      [cx - 26, cy - 46 - flap * 0.6],
      [cx - 68, cy - 58 - flap],
      [cx - 68, cy - 26 - flap * 0.8],
      [cx - 52, cy - 18 - flap * 0.5],
      [cx - 46, cy + 12 - flap * 0.2],
      [cx - 28, cy + 1],
      [cx - 18, cy + 18],
      [cx - 6, cy + 6]
    ], (u, v, x, y) => sample(WING_M, 0.78 - v * 0.46 + (1 - u) * 0.1, x, y, 0.05), 4);
    llineIf(cx - 28, cy - 42 - flap * 0.6, cx - 46, cy + 10 - flap * 0.2, SCALE[1]);
    llineIf(cx - 18, cy - 26 - flap * 0.4, cx - 18, cy + 17, SCALE[1]);
    llineIf(cx - 28, cy - 42 - flap * 0.6, cx - 64, cy - 26 - flap * 0.8, SCALE[1]);
    tube([[cx - 6, cy - 10], [cx - 26, cy - 46 - flap * 0.6], [cx - 68, cy - 58 - flap]], u => 5.6 - u * 3.0, (u, rd, dx, dy, x, y) => sample(SCALE, 0.72 - rd * 0.38, x, y, 0.04));
    poly([[cx - 25, cy - 47 - flap * 0.6], [cx - 22, cy - 57 - flap * 0.65], [cx - 19, cy - 42 - flap * 0.6]], BELLY[5]);
    commit(OUT_D, OUT_L);

    // 4. Majestic S-curved body, neck & segmented golden chest/belly plates!
    clearLayer();
    // Dorsal golden neck spines
    for (let k = 0; k < 4; k++) {
      const spx = cx - 4 + k * 5;
      const spy = cy - 6 - k * 9;
      poly([[spx, spy], [spx - 8, spy - 5], [spx + 2, spy - 8]], BELLY[4]);
    }
    // Muscular chest/belly barrel + graceful S-curved neck!
    spoly([
      [cx - 26, cy + 12], [cx - 14, cy - 6], [cx + 2, cy - 16],
      [cx + 6, cy - 30], [cx + 20, cy - 38], [cx + 30, cy - 28],
      [cx + 20, cy - 12], [cx + 28, cy + 10], [cx + 22, cy + 32],
      [cx - 6, cy + 34], [cx - 30, cy + 26]
    ], (u, v, x, y) => {
      if (u > 0.64 && v > 0.18) {
        const seg = Math.sin(y * 0.82) > 0.72 ? -0.28 : 0.06;
        return sample(BELLY, 0.80 - (u - 0.64) * 0.85 + seg, x, y, 0.035);
      }
      return dragonScaleShade(x, y, 0.72 - u * 0.28 - v * 0.24);
    }, 5);
    commit(OUT_D, OUT_L);

    // 5. Sturdy sculpted dragon legs & golden talons (grounded y=144)
    clearLayer();
    spoly([[cx + 12, cy + 18], [cx + 26, cy + 18], [cx + 30, 134], [cx + 34, 142], [cx + 15, 142], [cx + 13, 128]], (u, v, x, y) => dragonScaleShade(x, y, 0.56 - u * 0.2 - v * 0.18), 4);
    for (const co of [16, 23, 30]) poly([[cx + co, 138], [cx + co + 7, 144], [cx + co - 1, 144]], BELLY[5]);
    commit(OUT_D, OUT_L);

    clearLayer();
    // Rounded muscular haunch thigh!
    ell(cx - 12, cy + 16, 15.5, 14.0, (nx, ny, d2, x, y) => dragonScaleShade(x, y, 0.74 - nx * 0.22 - ny * 0.26));
    spoly([[cx - 20, cy + 22], [cx - 2, cy + 22], [cx + 2, 136], [cx + 6, 143], [cx - 17, 143], [cx - 19, 130]], (u, v, x, y) => dragonScaleShade(x, y, 0.72 - u * 0.24 - v * 0.18), 4);
    for (const co of [-14, -6, 1]) poly([[cx + co, 138], [cx + co + 7, 144], [cx + co - 1, 144]], BELLY[5]);
    commit(OUT_D, OUT_L);

    // 6. Noble Elder Dragon head with sculpted snout, ivory fangs, golden horns & white beard spines!
    const hx = cx + 22, hy = cy - 39;
    clearLayer();
    tube([[hx - 8, hy - 8], [hx - 28, hy - 22], [hx - 41, hy - 34]], u => 5.0 * (1 - u * 0.72), (u, rd, dx, dy, x, y) => sample(BELLY, 0.80 - rd * 0.36, x, y, 0.04), 4);
    tube([[hx + 2, hy - 10], [hx - 14, hy - 28], [hx - 22, hy - 38]], u => 4.4 * (1 - u * 0.72), (u, rd, dx, dy, x, y) => sample(BELLY, 0.66 - rd * 0.36, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([
      [hx - 16, hy - 6], [hx - 4, hy - 15], [hx + 16, hy - 11],
      [hx + 34, hy - 3], [hx + 36, hy + 4], [hx + 16, hy + 10],
      [hx - 6, hy + 10], [hx - 18, hy + 4]
    ], (u, v, x, y) => dragonScaleShade(x, y, 0.78 - v * 0.32 - u * 0.14), 4);
    llineIf(hx + 6, hy + 5, hx + 33, hy + 4, SCALE[0]);
    poly([[hx + 21, hy + 4], [hx + 23, hy + 8], [hx + 25, hy + 4]], BEARD[3]);
    for (let k = 0; k < 3; k++) {
      const bx = hx + 22 - k * 8;
      const by = hy + 9;
      tube([[bx, by], [bx - 4 + k, by + 12], [bx - 9 + tWag * 0.3, by + 23 - k * 3]], u => 3.0 * (1 - u * 0.68), (u, rd, dx, dy, x, y) => sample(BEARD, 0.78 - rd * 0.3, x, y, 0.03), 3);
    }
    poly([[hx - 2, hy - 8], [hx + 14, hy - 11], [hx + 8, hy - 3]], BEARD[3]);
    ell(hx + 8, hy - 3, 4.2, 3.0, EYE);
    lpxR(hx + 9, hy - 3, OUT_D);
    lpxR(hx + 7, hy - 4, WHITE);
    lpxR(hx + 28, hy - 1, OUT_D);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return elderdragon_hi;
},
function(){
const fallenangel_hi = (() => {
  // 堕天使　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#100b1a"), OUT_L = hex("#3d3157");
  const ROBE = ramp(["#120e1c", "#211a33", "#362b52", "#524378", "#7866a3"], 8);
  const WING = ramp(["#0c0a14", "#181426", "#2c2542", "#463d66", "#6a5f94", "#9ca0c9"], 8);
  const HAIR = ramp(["#14121f", "#242038", "#3b3557", "#5c5382", "#8b81b5"], 6);
  const SKIN = ramp(["#b5a0b8", "#d4bfd4", "#ebdbe8", "#f7f0f5"], 5);
  const HALO = ramp(["#6c8cc2", "#a8cff5", "#dff2ff", "#ffffff"], 5);
  const STOLE = ramp(["#616c85", "#93a1bf", "#cad5eb", "#f2f6ff"], 5);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.round(Math.sin(ph) * 4.5);
    const flap = Math.sin(ph) * 7.5;
    const haloTilt = Math.sin(ph) * 0.14;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 84, cy = 84 + bob;
    const hx = cx + 1, hy = cy - 32;

    // 1. Majestic sharply-arched feathered angel wings (distinct flight feather tips!)
    const drawWing = (dir, f) => {
      clearLayer();
      const pts = [
        [cx + dir * 7, cy - 14],
        [cx + dir * 24, cy - 36 - f * 0.5],
        [cx + dir * 48, cy - 48 - f * 0.85],
        [cx + dir * 72, cy - 42 - f],
        [cx + dir * 68, cy - 26 - f * 0.85],
        [cx + dir * 60, cy - 26 - f * 0.75],
        [cx + dir * 64, cy - 10 - f * 0.55],
        [cx + dir * 53, cy - 11 - f * 0.45],
        [cx + dir * 54, cy + 7 - f * 0.3],
        [cx + dir * 43, cy + 4 - f * 0.2],
        [cx + dir * 40, cy + 22 - f * 0.1],
        [cx + dir * 29, cy + 16],
        [cx + dir * 25, cy + 32],
        [cx + dir * 14, cy + 16],
        [cx + dir * 8, cy + 12]
      ];
      poly(pts, (u, v, x, y) => sample(WING, 0.62 - v * 0.40 + (dir < 0 ? 0.12 : -0.06), x, y, 0.05));
      for (let k = 0; k < 5; k++) {
        const ax = cx + dir * (18 + k * 9);
        const ay = cy - 24 - k * 4 - f * (0.2 + k * 0.12);
        llineIf(ax, ay, ax + dir * 16, ay + 30 - k * 2, WING[5]);
      }
      commit(OUT_D, OUT_L);
    };
    drawWing(1, flap * 0.82);
    drawWing(-1, flap);

    // 2. Cracked pale-blue glowing halo overhead
    clearLayer();
    const h0x = hx, h0y = hy - 22;
    const cs = Math.cos(haloTilt), sn = Math.sin(haloTilt);
    for (let i = 0; i < 36; i++) {
      if (i >= 5 && i <= 9) continue;
      const a = (i / 36) * Math.PI * 2;
      const lx = Math.cos(a) * 23, ly = Math.sin(a) * 6.5;
      const px = h0x + lx * cs - ly * sn;
      const py = h0y + lx * sn + ly * cs;
      ell(px, py, 2.5, 2.2, sample(HALO, glow > 0.5 ? 0.9 : 0.65, px | 0, py | 0, 0.02));
    }
    ell(h0x + 19, h0y - 7 - Math.round(glow * 3), 4.0, 2.0, HALO[4], 0.35);
    commit(hex("#3b4f78"), hex("#7da0d6"));

    // 3. Long floating pale feet peeking gently below robe
    clearLayer();
    ell(cx - 5, cy + 56, 4.0, 6.2, SKIN[2]);
    ell(cx + 6, cy + 58, 3.8, 6.0, SKIN[1]);
    commit(OUT_D, OUT_L);

    // 4. Long tattered obsidian robe & silver cross stole
    clearLayer();
    const sw = Math.sin(ph) * 4;
    spoly([
      [cx - 11, cy - 16], [cx + 12, cy - 16], [cx + 16, cy + 12],
      [cx + 22 + sw * 0.4, cy + 50], [cx + 12 + sw * 0.5, cy + 56],
      [cx + 3 + sw * 0.6, cy + 48], [cx - 6 + sw * 0.7, cy + 58],
      [cx - 17 + sw * 0.8, cy + 49], [cx - 24 + sw, cy + 54],
      [cx - 16, cy + 12]
    ], (u, v, x, y) => {
      const fold = Math.sin(u * 12) * 0.14;
      if (u > 0.42 && u < 0.58 && v < 0.88) return sample(STOLE, 0.68 - v * 0.25, x, y, 0.04);
      return sample(ROBE, 0.60 - u * 0.34 - v * 0.16 + fold, x, y, 0.05);
    }, 4);
    rbox(cx - 2, cy - 4, 5, 16, 1, STOLE[4]);
    rbox(cx - 6, cy + 1, 13, 4, 1, STOLE[4]);
    commit(OUT_D, OUT_L);

    // 5. Draped serene sleeves (NO weapon!)
    clearLayer();
    tube([[cx + 11, cy - 12], [cx + 20, cy + 4], [cx + 22, cy + 18]], u => 5.6 + u * 2.0, (u, rd, dx, dy, x, y) => sample(ROBE, 0.46 - rd * 0.3, x, y, 0.04), 4);
    ell(cx + 22, cy + 20, 3.0, 3.4, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 11, cy - 12], [cx - 19, cy + 5], [cx - 14, cy + 18]], u => 5.8 + u * 2.2, (u, rd, dx, dy, x, y) => sample(ROBE, 0.62 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 13, cy + 20, 3.2, 3.4, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 6. Flowing dark hair behind shoulders + pale solemn face
    clearLayer();
    spoly([[hx - 14, hy - 6], [hx + 12, hy - 6], [hx + 15, hy + 20], [hx + 6, hy + 16], [hx - 2, hy + 24], [hx - 14, hy + 19], [hx - 19, hy + 10]], (u, v, x, y) => sample(HAIR, 0.46 - v * 0.25, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#3c2e45"), hex("#695475"));
    const blink = t >= 20 && t <= 24;
    drawEyes3Q(hx, hy, {
      iris: hex("#6a58a8"), irisHi: HALO[3], lash: OUT_D, brow: HAIR[1],
      mood: blink ? "closed" : "calm", mouth: "neutral"
    });
    clearLayer();
    spoly([
      [hx - 13, hy + 5], [hx - 13, hy - 10], [hx - 6, hy - 16], [hx + 5, hy - 16],
      [hx + 13, hy - 8], [hx + 13, hy + 4], [hx + 9, hy - 7], [hx + 2, hy - 11],
      [hx - 4, hy - 6], [hx - 8, hy + 2]
    ], (u, v, x, y) => {
      let lv = 0.56 - v * 0.25;
      if (Math.abs(y - (hy - 10)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.88;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return fallenangel_hi;
},
function(){
const voidboss_hi = (() => {
  // 虚空の覇者　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#0f081c"), OUT_L = hex("#3e2466");
  const ROBE = ramp(["#110a21", "#221440", "#3a216b", "#5c34a6", "#8d5ce6", "#c4a1ff"], 9);
  const MASK = ramp(["#7f91b5", "#b2c2de", "#e0eaf7", "#ffffff"], 6);
  const GOLD = ramp(["#6e430b", "#b57414", "#ebad26", "#ffe05c", "#fff7b8"], 7);
  const CYAN = hex("#4be8ff"), MAG = hex("#ff7ae0");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.round(Math.sin(ph) * 5.0);
    const cx = 84, cy = 84 + bob;

    const ringBase = [[-48, -32], [48, -30], [-50, 22], [50, 20]];
    for (let k = 0; k < 4; k++) {
      clearLayer();
      const a = ph + k * Math.PI / 2;
      const rx = cx + ringBase[k][0] + Math.cos(a) * 6.5;
      const ry = cy + ringBase[k][1] + Math.sin(a) * 7.5;
      ell(rx, ry, 14.5, 14.5, (nx, ny, d2, x, y) => {
        if (d2 < 0.42) return 0;
        return sample(GOLD, 0.78 - ny * 0.34 - nx * 0.24, x, y, 0.03);
      });
      lpxR(rx, ry - 11, CYAN); lpxR(rx, ry + 11, MAG);
      commit(OUT_D, OUT_L);
    }

    clearLayer();
    const sw = Math.sin(ph) * 5;
    spoly([
      [cx - 21, cy - 22], [cx + 21, cy - 22], [cx + 29, cy + 4],
      [cx + 22 + sw * 0.4, cy + 46], [cx + 6 + sw * 0.7, cy + 62],
      [cx - 10 + sw * 0.8, cy + 54], [cx - 26 + sw, cy + 60],
      [cx - 29, cy + 12]
    ], (u, v, x, y) => {
      const fold = Math.sin(u * 13 + Math.sin(ph) * 0.3) * 0.14;
      if (v > 0.78 && Math.abs(Math.sin(u * 26)) < 0.18) return (x & 1) ? CYAN : MAG;
      if (hash2(x >> 1, y >> 1) > 0.986 && v > 0.25) return WHITE;
      return sample(ROBE, 0.56 - u * 0.28 - v * 0.18 + fold, x, y, 0.05);
    }, 4);
    spoly([[cx - 24, cy - 24], [cx + 24, cy - 24], [cx + 28, cy - 10], [cx, cy - 2], [cx - 28, cy - 10]], (u, v, x, y) => {
      if (v > 0.76) return sample(GOLD, 0.76 - u * 0.3, x, y, 0.03);
      return sample(ROBE, 0.72 - u * 0.3 - v * 0.2, x, y, 0.04);
    }, 3);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 22, cy - 18], [cx - 40, cy + 10 + sw * 0.4], [cx - 30, cy + 28 + sw * 0.4], [cx - 16, cy + 10]], (u, v, x, y) => sample(ROBE, 0.65 - v * 0.3, x, y, 0.04), 4);
    spoly([[cx + 22, cy - 18], [cx + 40, cy + 8 - sw * 0.4], [cx + 32, cy + 26 - sw * 0.4], [cx + 16, cy + 10]], (u, v, x, y) => sample(ROBE, 0.48 - v * 0.28, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    const mx = cx + 2, my = cy - 36;
    clearLayer();
    poly([[mx - 14, my - 10], [mx - 18, my - 30], [mx - 6, my - 16]], ROBE[2]);
    poly([[mx - 4, my - 14], [mx + 1, my - 34], [mx + 7, my - 14]], ROBE[3]);
    poly([[mx + 8, my - 14], [mx + 18, my - 28], [mx + 14, my - 9]], ROBE[1]);
    spoly([[mx - 15, my - 6], [mx - 11, my - 17], [mx + 2, my - 19], [mx + 14, my - 15], [mx + 17, my - 3], [mx + 12, my + 14], [mx + 1, my + 20], [mx - 11, my + 14]], (u, v, x, y) => sample(MASK, 0.86 - u * 0.34 - v * 0.22, x, y, 0.03), 4);
    ell(mx + 2, my - 1, 9.2, 10.6, (nx, ny, d2, x, y) => {
      const swl = Math.sin(Math.atan2(ny, nx) * 2 + Math.sqrt(d2) * 6 - ph * 2);
      if (d2 < 0.14) return WHITE;
      if (swl > 0.45) return CYAN;
      if (swl < -0.45) return MAG;
      return ROBE[1];
    });
    llineIf(mx - 12, my + 2, mx - 8, my + 4, OUT_D);
    llineIf(mx + 11, my + 4, mx + 14, my + 2, OUT_D);
    commit(OUT_D, OUT_L);

    sparkle(cx - 46, cy - 2, (t % 24) < 12 ? 3 : 2, WHITE, CYAN);
    sparkle(cx + 46, cy - 8, (t % 24) >= 12 ? 3 : 2, WHITE, MAG);

    polishOuter(OUT_D);
    return flush();
  };
})();
return voidboss_hi;
},
function(){
const paladin_hi = (() => {
  // 聖騎士　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#1b182e"), OUT_L = hex("#4c527a");
  const STEEL = ramp(["#465373", "#7082a8", "#9eb3d4", "#cddcf0", "#ebf2fc", "#ffffff"], 9);
  const CAPE = ramp(["#7f92b5", "#b2c3de", "#dce7f7", "#f5f9ff", "#ffffff"], 7);
  const GOLD = ramp(["#7a4a0e", "#bf8017", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const BLUE = ramp(["#163880", "#2864d4", "#5ea0ff", "#b8dcff"], 6);
  const HAIR = ramp(["#875516", "#bf8526", "#ebba46", "#ffdf78", "#fff5b8"], 7);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe5d1", "#fff2e8"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.8);
    const sway = Math.sin(ph) * 5.0;
    const blink = t >= 20 && t <= 22;
    const cx = 88, cy = 80 + breath;
    const hx = cx + 2, hy = cy - 38;

    // 1. Flowing heroic white cape with gold cross emblem
    clearLayer();
    spoly([
      [cx - 8, cy - 16], [cx + 8, cy - 16], [cx + 12, cy + 48],
      [cx - 18 + sway * 0.4, cy + 58], [cx - 46 + sway, cy + 55],
      [cx - 48 + sway * 0.7, cy + 16], [cx - 32 + sway * 0.3, cy - 2]
    ], (u, v, x, y) => {
      const fold = Math.sin(u * 11 + sway * 0.1) * 0.1;
      if (v > 0.90) return sample(GOLD, 0.74 - u * 0.3, x, y, 0.03);
      return sample(CAPE, 0.78 - u * 0.24 - v * 0.16 + fold, x, y, 0.04);
    }, 4);
    rbox(cx - 31 + Math.round(sway * 0.4), cy + 12, 6, 26, 1, GOLD[3]);
    rbox(cx - 39 + Math.round(sway * 0.4), cy + 20, 22, 6, 1, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 2. White-silver armored boots with clean stance gap (grounded y=148)
    clearLayer();
    spoly([[cx + 6, cy + 16], [cx + 19, cy + 16], [cx + 21, 138], [cx + 8, 138]], (u, v, x, y) => sample(STEEL, 0.62 - u * 0.3 - v * 0.16, x, y, 0.04), 3);
    poly([[cx + 14, cy + 32], [cx + 19, cy + 38], [cx + 14, cy + 44], [cx + 9, cy + 38]], GOLD[3]);
    spoly([[cx + 6, 135], [cx + 19, 135], [cx + 28, 142], [cx + 27, 148], [cx + 6, 148]], (u, v, x, y) => sample(STEEL, 0.66 - v * 0.34, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(STEEL, 0.78 - u * 0.3 - v * 0.16, x, y, 0.04), 3);
    poly([[cx - 11, cy + 32], [cx - 6, cy + 38], [cx - 11, cy + 44], [cx - 16, cy + 38]], GOLD[4]);
    spoly([[cx - 19, 136], [cx - 4, 136], [cx - 2, 143], [cx - 4, 149], [cx - 22, 149], [cx - 21, 142]], (u, v, x, y) => sample(STEEL, 0.80 - v * 0.34, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    // 3. Far gauntleted arm (NO weapon!)
    clearLayer();
    tube([[cx + 12, cy - 12], [cx + 20, cy + 4], [cx + 21, cy + 20]], u => 4.8 - u * 1.0, (u, rd, dx, dy, x, y) => sample(STEEL, 0.58 - (dx / 5.5) * 0.28, x, y, 0.04), 4);
    ell(cx + 21, cy + 22, 4.6, 4.4, STEEL[4]);
    commit(OUT_D, OUT_L);

    // 4. White-silver chestplate, gold cross, waist belt & faulds
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 15, cy + 10], [cx + 16, cy + 10], [cx + 19, cy + 26], [cx - 17, cy + 26]], (u, v, x, y) => v > 0.80 ? GOLD[3] : sample(STEEL, 0.76 - u * 0.32, x, y, 0.04), 3);
    spoly([[cx - 14, cy - 17], [cx + 15, cy - 17], [cx + 17, cy + 2], [cx + 12, cy + 14], [cx - 11, cy + 14], [cx - 16, cy + 2]], (u, v, x, y) => sample(STEEL, 0.84 - u * 0.38 - v * 0.22, x, y, 0.045), 3);
    rbox(cx, cy - 11, 5, 19, 1, GOLD[3]);
    rbox(cx - 6, cy - 5, 17, 4, 1, GOLD[3]);
    rbox(cx - 13, cy + 11, 26, 6, 2, GOLD[2]);
    commit(OUT_D, OUT_L);

    // 5. Sleek paladin pauldrons + blue brooch tassel
    clearLayer();
    ell(cx + 15, cy - 13, 7.6, 6.8, (nx, ny, d2, x, y) => sample(STEEL, 0.68 - nx * 0.3 - ny * 0.3, x, y, 0.04));
    ell(cx - 14, cy - 13, 8.2, 7.2, (nx, ny, d2, x, y) => sample(STEEL, 0.82 - nx * 0.35 - ny * 0.32, x, y, 0.04));
    lpxR(cx - 14, cy - 15, GOLD[4]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 7, cy - 11], [cx - 9 + sway * 0.4, cy + 3]], u => 2.2 + u * 0.8, (u, rd, dx, dy, x, y) => sample(BLUE, 0.72 - rd * 0.3, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    // 6. Near armored arm
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 21, cy + 6], [cx - 17, cy + 22]], u => 5.0 - u * 1.0, (u, rd, dx, dy, x, y) => sample(STEEL, 0.76 - (dx / 6) * 0.32, x, y, 0.04), 4);
    ell(cx - 16, cy + 24, 4.8, 4.6, STEEL[5]);
    commit(OUT_D, OUT_L);

    // 7. Noble face (NO helmet!) + short blond hair + blue ribbon-tassel
    drawHeadBase(hx, hy, 10.8, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE[2], irisHi: BLUE[4], lash: OUT_D, brow: HAIR[1],
      nose: SKIN[1], eyeH: 3, mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([
      [hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 9, hy - 16], [hx + 1, hy - 18],
      [hx + 11, hy - 14], [hx + 14, hy - 6], [hx + 12, hy - 1], [hx + 9, hy - 7],
      [hx + 4, hy - 2], [hx + 1, hy - 8], [hx - 3, hy - 2], [hx - 8, hy - 7], [hx - 10, hy + 2]
    ], (u, v, x, y) => {
      let lv = 0.68 - v * 0.25 + (u > 0.2 && u < 0.7 ? 0.14 : 0);
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.94;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    ell(hx - 11, hy - 6, 3.6, 3.4, BLUE[3]);
    tube([[hx - 12, hy - 4], [hx - 18 + sway * 0.5, hy + 8]], u => 2.5 - u * 0.5, BLUE[2], 3);
    commit(hex("#4a2e10"), hex("#85571e"));

    polishOuter(OUT_D);
    return flush();
  };
})();
return paladin_hi;
},
function(){
const assassin_hi = (() => {
  // 暗殺者　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#0c0814"), OUT_L = hex("#362b4d");
  const GARB = ramp(["#110e1c", "#1f1a30", "#332c4d", "#4f4673", "#73699e"], 8);
  const RED = ramp(["#5c0d1b", "#991a2e", "#d92b3f", "#ff6978"], 6);
  const SKIN = ramp(["#bf8e73", "#e0b396", "#f2ccb0"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const dip = Math.round((0.5 - 0.5 * Math.cos(ph * 2)) * 4.5);
    const sway = Math.sin(ph) * 6.0;
    const blink = t >= 30 && t <= 32;
    const cx = 92, cy = 84 + dip;
    const hx = cx + 10, hy = cy - 31;

    // 1. Long sleek forked red ninja scarf ribbon billowing far left!
    clearLayer();
    spoly([
      [cx + 2, cy - 22], [cx - 26, cy - 18 + sway * 0.3],
      [cx - 66, cy - 6 + sway], [cx - 56, cy + 4 + sway * 0.85],
      [cx - 72, cy + 12 + sway * 1.1], [cx - 24, cy + 2 + sway * 0.35],
      [cx + 2, cy - 12]
    ], (u, v, x, y) => sample(RED, 0.72 - v * 0.34 - u * 0.14, x, y, 0.045), 3);
    commit(hex("#3b0612"), hex("#781227"));

    // 2. Dynamic athletic shinobi crouch (rear leg back-left, front leg bent right!)
    clearLayer();
    // Rear extended leg bracing left
    tube([[cx - 8, cy + 10], [cx - 28, cy + 32], [cx - 42, 139]], u => 7.0 - u * 1.8, (u, rd, dx, dy, x, y) => {
      if (u > 0.62 && u < 0.72) return RED[3];
      return sample(GARB, 0.48 - rd * 0.28, x, y, 0.04);
    }, 4);
    rbox(cx - 48, 136, 20, 10, 3, GARB[1]);
    commit(OUT_D, OUT_L);

    clearLayer();
    // Front bent driving leg right
    tube([[cx + 4, cy + 12], [cx + 26, cy + 28], [cx + 16, 139]], u => 7.6 - u * 1.8, (u, rd, dx, dy, x, y) => {
      if (u > 0.62 && u < 0.72) return RED[4];
      return sample(GARB, 0.68 - rd * 0.34, x, y, 0.045);
    }, 4);
    rbox(cx + 12, 136, 22, 11, 3, GARB[2]);
    commit(OUT_D, OUT_L);

    // 3. Far bent arm reaching guard forward (NO weapon!)
    clearLayer();
    tube([[cx + 14, cy - 14], [cx + 34, cy - 8], [cx + 46, cy + 2]], u => 5.2 - u * 1.2, (u, rd, dx, dy, x, y) => sample(GARB, 0.50 - rd * 0.28, x, y, 0.04), 4);
    ell(cx + 47, cy + 3, 4.4, 4.0, SKIN[1]);
    commit(OUT_D, OUT_L);

    // 4. Sleek leaning black stealth torso + vivid red waist sash!
    clearLayer();
    spoly([
      [cx - 12, cy - 22], [cx + 16, cy - 18], [cx + 18, cy + 6],
      [cx + 10, cy + 18], [cx - 14, cy + 16], [cx - 16, cy + 2]
    ], (u, v, x, y) => sample(GARB, 0.68 - u * 0.32 - v * 0.22, x, y, 0.045), 4);
    llineIf(cx - 11, cy - 18, cx + 14, cy + 12, RED[3]);
    llineIf(cx - 9, cy - 18, cx + 15, cy + 10, RED[4]);
    rbox(cx - 15, cy + 10, 28, 7, 2, (u, v, x, y) => sample(RED, 0.72 - u * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 5. Near crouched arm sweeping back-down
    clearLayer();
    tube([[cx - 10, cy - 14], [cx - 26, cy + 2], [cx - 14, cy + 18]], u => 5.6 - u * 1.4, (u, rd, dx, dy, x, y) => sample(GARB, 0.70 - rd * 0.34, x, y, 0.04), 4);
    ell(cx - 12, cy + 19, 4.4, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);

    // 6. Sharp pointed black hood enclosing shadowed face & mouth mask!
    clearLayer();
    spoly([
      [hx - 24, hy - 16], [hx - 8, hy - 25], [hx + 11, hy - 17],
      [hx + 16, hy - 2], [hx + 13, hy + 16], [hx - 12, hy + 16],
      [hx - 18, hy + 2]
    ], (u, v, x, y) => sample(GARB, 0.68 - u * 0.32 - v * 0.22, x, y, 0.045), 4);
    spoly([[hx - 5, hy - 6], [hx + 12, hy - 5], [hx + 13, hy + 5], [hx - 4, hy + 5]], (u, v, x, y) => sample(SKIN, 0.75 - u * 0.35 - v * 0.2, x, y, 0.03), 3);
    spoly([[hx - 6, hy + 3], [hx + 13, hy + 2], [hx + 12, hy + 15], [hx - 10, hy + 14]], (u, v, x, y) => sample(GARB, 0.56 - v * 0.3, x, y, 0.04), 3);
    rbox(hx - 13, hy + 12, 26, 7, 3, (u, v, x, y) => sample(RED, 0.68 - u * 0.28, x, y, 0.03));
    commit(OUT_D, OUT_L);
    const ey = Math.round(hy - 2);
    if (blink) {
      oline(hx - 2, ey + 2, hx + 2, ey + 2, OUT_D);
      oline(hx + 6, ey + 2, hx + 10, ey + 2, OUT_D);
    } else {
      opx(hx - 1, ey + 1, WHITE, 1); opx(hx, ey + 1, WHITE, 1); opx(hx + 1, ey + 1, RED[3], 1);
      opx(hx + 6, ey + 1, RED[3], 1); opx(hx + 7, ey + 1, WHITE, 1); opx(hx + 8, ey + 1, WHITE, 1);
      oline(hx - 3, ey - 1, hx + 3, ey + 1, OUT_D);
      oline(hx + 5, ey + 1, hx + 11, ey - 1, OUT_D);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return assassin_hi;
},
function(){
const summoner_hi = (() => {
  // 召喚士　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#1b1a36"), OUT_L = hex("#4c5280");
  const ROBE = ramp(["#8399bd", "#b8cceb", "#e0ecfa", "#f5f9ff", "#ffffff"], 7);
  const BLUE = ramp(["#15306b", "#285eb8", "#5a9bff", "#b8dcff"], 7);
  const GOLD = ramp(["#7a4a0e", "#bf8017", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const HAIR = ramp(["#2c1b30", "#4a304d", "#754e7a", "#a87ead"], 6);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe5d1", "#fff2e8"], 6);
  const ORB = ramp(["#7cd8ff", "#d4f7ff", "#ffffff"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.sin(ph) * 4.5;
    const sway = Math.sin(ph) * 4.0;
    const blink = t >= 22 && t <= 24;
    const cx = 78, cy = 82;
    const hx = cx + 1, hy = cy - 40;

    clearLayer();
    spoly([[hx - 13, hy - 8], [hx + 11, hy - 8], [hx + 14, hy + 20], [hx + 4, hy + 18], [hx - 6 + sway * 0.5, hy + 30], [hx - 17 + sway * 0.7, hy + 20], [hx - 18, hy + 6]], (u, v, x, y) => sample(HAIR, 0.52 - v * 0.25, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    clearLayer();
    rbox(cx - 10, 138, 12, 10, 3, BLUE[1]);
    rbox(cx + 4, 138, 12, 10, 3, BLUE[0]);
    commit(OUT_D, OUT_L);

    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 12, cy - 16], [cx + 12, cy - 16], [cx + 17, cy + 10], [cx + 26 + sway * 0.3, cy + 56], [cx + 8 + sway * 0.5, cy + 60], [cx - 12 + sway * 0.6, cy + 59], [cx - 28 + sway * 0.8, cy + 55], [cx - 17, cy + 10]], (u, v, x, y) => {
      if (v > 0.90) return sample(GOLD, 0.74 - u * 0.35, x, y, 0.03);
      if (u > 0.38 && u < 0.64) {
        if (Math.abs((v * 5) % 1 - 0.5) < 0.14 && Math.abs(u - 0.51) < 0.07) return GOLD[3];
        return sample(BLUE, 0.62 - v * 0.26, x, y, 0.04);
      }
      return sample(ROBE, 0.82 - u * 0.28 - v * 0.16 + Math.sin(u * 12) * 0.1, x, y, 0.04);
    }, 4);
    rbox(cx - 14, cy + 6, 28, 6, 2, GOLD[3]);
    commit(OUT_D, OUT_L);

    clearLayer();
    tube([[cx + 12, cy - 12], [cx + 30, cy - 9], [cx + 46, cy - 16]], u => 5.4 + (u > 0.4 ? u * 3.0 : 0), (u, rd, dx, dy, x, y) => u > 0.72 ? sample(BLUE, 0.68 - rd * 0.3, x, y, 0.03) : sample(ROBE, 0.8 - rd * 0.28, x, y, 0.04), 4);
    ell(cx + 50, cy - 18, 5.2, 3.8, SKIN[3]);
    commit(OUT_D, OUT_L);

    const ox = cx + 52, oy = cy - 36 + Math.round(bob);
    const orad = 9.5 + Math.sin(ph * 2) * 1.8;
    clearLayer();
    ell(ox, oy, orad, orad, (nx, ny, d2, x, y) => sample(ORB, 1.0 - Math.sqrt(d2) * 0.72, x, y, 0.03));
    commit(hex("#3580c2"), hex("#6ebaff"));
    sparkle(ox, oy, 7 + (Math.sin(ph * 2) > 0 ? 2 : 0), WHITE, ORB[1]);

    clearLayer();
    tube([[cx - 12, cy - 12], [cx - 18, cy + 4], [cx - 11, cy + 16]], u => 5.2 + u * 1.6, (u, rd, dx, dy, x, y) => sample(ROBE, 0.82 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 10, cy + 18, 3.8, 3.6, SKIN[3]);
    commit(OUT_D, OUT_L);

    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE[2], irisHi: BLUE[4], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([
      [hx - 13, hy + 4], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17],
      [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6],
      [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]
    ], (u, v, x, y) => {
      let lv = 0.62 - v * 0.25;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.90;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    rbox(hx - 11, hy - 9, 23, 3, 1, GOLD[3]);
    ell(hx + 3, hy - 8, 2.2, 2.4, BLUE[3]);
    lpxR(hx + 3, hy - 9, WHITE);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return summoner_hi;
},
function(){
const necromancer_hi = (() => {
  // ネクロマンサー　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#0f081a"), OUT_L = hex("#3d275c");
  const CLOAK = ramp(["#110b1f", "#211638", "#3a265c", "#593b8a", "#825cbf"], 8);
  const BONE = ramp(["#757063", "#aba595", "#dbd6c8", "#f7f5ee"], 6);
  const SKIN = ramp(["#6b7a96", "#98a9c4", "#c8d7eb"], 4);
  const SOUL = ramp(["#127d58", "#42f59e", "#b8ffda", "#ffffff"], 5);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const raise = Math.round(Math.sin(ph) * 5.0);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph) * 4.5;
    const cx = 80, cy = 84;
    const hx = cx + 1, hy = cy - 38;

    clearLayer();
    spoly([
      [cx - 18, cy - 20], [cx + 16, cy - 20], [cx + 22, cy + 12],
      [cx + 28 + sway * 0.4, cy + 58], [cx + 14 + sway * 0.5, cy + 52],
      [cx + 3 + sway * 0.6, cy + 62], [cx - 12 + sway * 0.8, cy + 54],
      [cx - 28 + sway, cy + 60], [cx - 22, cy + 12]
    ], (u, v, x, y) => sample(CLOAK, 0.58 - u * 0.30 - v * 0.18 + Math.sin(u * 13) * 0.14, x, y, 0.05), 4);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 24, cy - 18], [cx + 20, cy - 18], [cx + 24, cy - 6], [cx + 2, cy + 4], [cx - 26, cy - 5]], (u, v, x, y) => sample(BONE, 0.78 - u * 0.32 - v * 0.25, x, y, 0.04), 3);
    ell(cx + 2, cy + 2, 5.2, 5.6, BONE[4]);
    lpxR(cx, cy + 1, OUT_D); lpxR(cx + 4, cy + 1, OUT_D); lpxR(cx + 2, cy + 5, OUT_D);
    commit(OUT_D, OUT_L);

    clearLayer();
    tube([[cx + 14, cy - 10], [cx + 30, cy - 12 + raise * 0.5], [cx + 43, cy - 19 + raise]], u => 6.0 + u * 2.4, (u, rd, dx, dy, x, y) => sample(CLOAK, 0.56 - rd * 0.3, x, y, 0.04), 4);
    ell(cx + 47, cy - 20 + raise, 4.4, 3.8, SKIN[2]);
    commit(OUT_D, OUT_L);
    const wx = cx + 50, wy = cy - 42 + raise - Math.round(glow * 4);
    clearLayer();
    spoly([[wx, wy - 10], [wx + 7, wy + 1], [wx + 2, wy + 9], [wx - 5, wy + 7], [wx - 7, wy - 1]], (u, v, x, y) => sample(SOUL, 0.9 - v * 0.55, x, y, 0.03), 4);
    commit(hex("#0d4d35"), hex("#26996c"));
    sparkle(wx, wy, 4, WHITE, SOUL[2]);

    clearLayer();
    tube([[cx - 14, cy - 10], [cx - 22, cy + 12], [cx - 12, cy + 26]], u => 6.5 + u * 2.0, (u, rd, dx, dy, x, y) => sample(CLOAK, 0.64 - rd * 0.3, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // Pointed mysterious draped hood shadow cavity!
    clearLayer();
    spoly([
      [hx - 24, hy - 14], [hx - 8, hy - 28], [hx + 12, hy - 18],
      [hx + 17, hy - 2], [hx + 13, hy + 16], [hx - 14, hy + 16],
      [hx - 19, hy + 4]
    ], (u, v, x, y) => sample(CLOAK, 0.66 - u * 0.3 - v * 0.24, x, y, 0.05), 4);
    // Pointed arched hood dark shadow opening
    spoly([[hx - 8, hy - 8], [hx + 4, hy - 14], [hx + 13, hy - 6], [hx + 12, hy + 13], [hx - 6, hy + 12]], OUT_D, 3);
    // Tapered pale chin peeking inside deep shadow!
    spoly([[hx - 2, hy + 2], [hx + 10, hy + 2], [hx + 9, hy + 10], [hx + 3, hy + 13], [hx - 2, hy + 9]], (u, v, x, y) => sample(SKIN, 0.66 - u * 0.25 - (1 - v) * 0.28, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);
    const ey = Math.round(hy - 1);
    opx(hx - 1, ey, SOUL[2], 1); opx(hx, ey, WHITE, 1); opx(hx + 1, ey, SOUL[1], 1);
    opx(hx + 6, ey, SOUL[1], 1); opx(hx + 7, ey, WHITE, 1); opx(hx + 8, ey, SOUL[2], 1);
    if (glow > 0.5) { opx(hx, ey - 1, SOUL[1], 1); opx(hx + 7, ey - 1, SOUL[1], 1); }
    oline(hx + 1, ey + 8, hx + 6, ey + 8, OUT_D);

    polishOuter(OUT_D);
    return flush();
  };
})();
return necromancer_hi;
},
function(){
const dancer_hi = (() => {
  // 踊り子　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#261224"), OUT_L = hex("#612d4b");
  const RED = ramp(["#690b21", "#a31834", "#e02c44", "#ff6975", "#ffb3b8"], 8);
  const GOLD = ramp(["#7a4a0e", "#c28219", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const TEAL = ramp(["#0f6969", "#1db0a8", "#5eeae0", "#c9fffb"], 6);
  const HAIR = ramp(["#1a0f24", "#2e1b3d", "#4f3266", "#7b5399", "#b084cc"], 7);
  const SKIN = ramp(["#bd7953", "#de9e73", "#f7c59f", "#ffe0c7"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const sway = Math.sin(ph) * 4.5;
    const armLift = Math.sin(ph) * 9.0;
    const blink = t >= 18 && t <= 20;
    const cx = 86 + Math.round(sway * 0.5), cy = 80;
    const hx = cx + 1, hy = cy - 38;

    clearLayer();
    spoly([[hx - 12, hy - 8], [hx + 10, hy - 8], [hx + 12, hy + 16], [hx - 4 - sway * 0.5, hy + 26], [hx - 24 - sway, hy + 34], [hx - 36 - sway * 1.2, hy + 22], [hx - 26, hy + 6]], (u, v, x, y) => sample(HAIR, 0.56 - v * 0.25 + (1 - u) * 0.14, x, y, 0.045), 4);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 8, cy + 4], [cx - 28, cy + 12 - sway * 0.5], [cx - 52, cy + 32 - sway], [cx - 42, cy + 42 - sway * 0.8], [cx - 20, cy + 28 - sway * 0.4], [cx - 4, cy + 16]], (u, v, x, y) => (v > 0.85 || v < 0.12) ? sample(GOLD, 0.72 - u * 0.3, x, y, 0.03) : sample(TEAL, 0.74 - v * 0.35 - u * 0.15, x, y, 0.04), 4);
    commit(hex("#0c4545"), hex("#268582"));

    clearLayer();
    tube([[cx + 4, cy + 20], [cx + 12, cy + 42], [cx + 8, 138]], u => 5.6 - u * 2.0, (u, rd, dx, dy, x, y) => sample(SKIN, 0.58 - (dx / 6) * 0.32, x, y, 0.04), 4);
    rbox(cx + 4, 134, 9, 4, 1, GOLD[3]);
    ell(cx + 10, 142, 7.5, 4.0, RED[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 6, cy + 20], [cx - 2, cy + 42], [cx - 10, 140]], u => 6.0 - u * 2.2, (u, rd, dx, dy, x, y) => sample(SKIN, 0.72 - (dx / 6) * 0.35, x, y, 0.04), 4);
    rbox(cx - 14, 136, 10, 4, 1, GOLD[4]);
    ell(cx - 8, 144, 8.0, 4.2, RED[3]);
    commit(OUT_D, OUT_L);

    clearLayer();
    tube([[cx + 9, cy - 12], [cx + 22, cy - 20 - armLift * 0.45], [cx + 34, cy - 36 - armLift]], u => 3.9 - u * 1.1, (u, rd, dx, dy, x, y) => sample(SKIN, 0.68 - (dy / 4) * 0.28, x, y, 0.04), 4);
    ell(cx + 35, cy - 38 - armLift, 3.6, 3.1, SKIN[3]);
    rbox(cx + 28, cy - 32 - armLift, 5, 4, 1, GOLD[3]);
    commit(OUT_D, OUT_L);

    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    rbox(cx - 9, cy - 4, 19, 12, 2, (u, v, x, y) => sample(SKIN, 0.74 - u * 0.32, x, y, 0.03));
    spoly([[cx - 11, cy - 15], [cx + 12, cy - 15], [cx + 10, cy - 2], [cx - 10, cy - 2]], (u, v, x, y) => v > 0.78 ? GOLD[3] : sample(RED, 0.74 - u * 0.32, x, y, 0.04), 3);
    spoly([[cx - 11, cy + 5], [cx + 12, cy + 5], [cx + 26, cy + 36], [cx + 14, cy + 44], [cx + 1, cy + 38], [cx - 12, cy + 44], [cx - 25, cy + 35]], (u, v, x, y) => {
      if (v > 0.87) return sample(GOLD, 0.74 - u * 0.35, x, y, 0.03);
      return sample(RED, 0.70 - u * 0.3 - v * 0.14 + Math.sin(u * 15) * 0.14, x, y, 0.045);
    }, 5);
    for (let k = -2; k <= 2; k++) ell(cx + k * 4.8, cy + 7, 2.5, 2.8, GOLD[4]);
    commit(OUT_D, OUT_L);

    clearLayer();
    tube([[cx - 10, cy - 12], [cx - 25, cy - 4 + armLift * 0.3], [cx - 37, cy + 6 + armLift * 0.5]], u => 4.1 - u * 1.1, (u, rd, dx, dy, x, y) => sample(SKIN, 0.74 - (dy / 4) * 0.3, x, y, 0.04), 4);
    ell(cx - 39, cy + 7 + armLift * 0.5, 3.6, 3.1, SKIN[3]);
    rbox(cx - 33, cy + 1 + armLift * 0.5, 5, 4, 1, GOLD[4]);
    commit(OUT_D, OUT_L);

    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#592f22"), hex("#8c523e"));
    drawEyes3Q(hx, hy, {
      iris: hex("#b82442"), irisHi: hex("#ff7a8a"), lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 4], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => {
      let lv = 0.58 - v * 0.25;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.90;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    rbox(hx - 11, hy - 8, 22, 3, 1, GOLD[3]);
    ell(hx + 4, hy - 7, 2.2, 2.4, TEAL[3]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return dancer_hi;
}
]);
