window.pixelBatch("2491-hi",[
function(){
const deliveryrider_hi = (() => {
  // 配達ライダー　12fps・48コマ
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


  const OUT_D = hex("#182124"), OUT_L = hex("#3e5459");
  const GREEN = ramp(["#114726", "#1b6e3c", "#2ebd59", "#75e880"], 7);
  const HELM = ramp(["#8ea0bd", "#b8c8df", "#eef3fa", "#ffffff"], 7);
  const PANTS = ramp(["#181d26", "#2b3242", "#4d5770"], 5);
  const YEL = hex("#ffd954");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const stepL = Math.round(Math.max(0, Math.sin(ph * 2)) * 5.0);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 2)) * 5.0);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const armSw = Math.sin(ph * 2) * 4.5;
    const blink = t >= 22 && t <= 24;
    const cx = 92, cy = 84 - bob;
    const hx = cx + 2, hy = cy - 35;

    // 1. Huge boxy green delivery backpack on back (left side, NO bicycle!)
    clearLayer();
    rbox(cx - 56, cy - 32 + Math.round(bob * 0.4), 44, 52, 6, (u, v, x, y) => {
      if (v > 0.42 && v < 0.52) return HELM[5]; // silver reflective band!
      if (v > 0.16 && v < 0.21) return GREEN[0]; // top lid seam
      return sample(GREEN, 0.72 - u * 0.26 - v * 0.16, x, y, 0.04);
    });
    rbox(cx - 42, cy + 4 + Math.round(bob * 0.4), 16, 4, 1, YEL);
    commit(OUT_D, OUT_L);

    // 2. Stepping dark trousers & sneakers (NO bicycle, grounded y=148!)
    clearLayer();
    spoly([[cx + 4, cy + 16], [cx + 18, cy + 16], [cx + 21, 138 - stepR], [cx + 8, 138 - stepR]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 135 - stepR, 23, 12, 3, (u, v) => v > 0.65 ? HELM[4] : PANTS[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139 - stepL], [cx - 18, 139 - stepL]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 136 - stepL, 24, 12, 3, (u, v) => v > 0.65 ? HELM[5] : PANTS[2]);
    commit(OUT_D, OUT_L);

    // 3. Bright green delivery jacket + reflective chest strip + backpack straps!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 20], [cx - 18, cy + 20]], (u, v, x, y) => {
      if (v > 0.68 && v < 0.77) return HELM[5];
      return sample(GREEN, 0.78 - u * 0.30 - v * 0.14, x, y, 0.04);
    }, 3);
    // White zipper + dark shoulder straps!
    llineIf(cx + 2, cy - 15, cx + 2, cy + 19, HELM[6]);
    rbox(cx - 13, cy - 16, 5, 32, 1, PANTS[1]);
    rbox(cx + 9, cy - 16, 5, 32, 1, PANTS[0]);
    commit(OUT_D, OUT_L);

    // 4. Jogging arms!
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 24, cy + 2 - armSw * 0.4], [cx + 28, cy + 14 - armSw]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.75 ? sample(GREEN, 0.64 - rd * 0.28, x, y, 0.03) : SKIN[2], 4);
    ell(cx + 28, cy + 16 - armSw, 4.4, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 24, cy + 4 + armSw * 0.4], [cx - 15, cy + 16 + armSw]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.75 ? sample(GREEN, 0.80 - rd * 0.28, x, y, 0.03) : SKIN[3], 4);
    ell(cx - 14, cy + 18 + armSw, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Friendly face inside crisp white delivery helmet with green stripe!
    drawHeadBase(hx, hy, 10.6, 11.4, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: GREEN[2], irisHi: GREEN[5], lash: OUT_D, brow: PANTS[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "grin"
    });
    // Rounded white helmet shell + green racing stripe + visor lip!
    clearLayer();
    spoly([[hx - 14, hy + 8], [hx - 18, hy - 8], [hx - 11, hy - 21], [hx + 4, hy - 22], [hx + 16, hy - 14], [hx + 18, hy - 4], [hx + 6, hy - 8], [hx - 8, hy - 8], [hx - 10, hy + 8]], (u, v, x, y) => {
      if (Math.abs(u - 0.56) < 0.14 && v < 0.7) return GREEN[4];
      return sample(HELM, 0.88 - u * 0.28 - v * 0.18, x, y, 0.035);
    }, 4);
    // Raised clear-look visor rim
    rbox(hx - 2, hy - 9, 20, 4, 1, HELM[2]);
    // Chin strap
    llineIf(hx - 10, hy + 8, hx - 2, hy + 13, PANTS[1]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return deliveryrider_hi;
},
function(){
const nurse_hi = (() => {
  // 看護師　12fps・48コマ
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


  const OUT_D = hex("#2e1824"), OUT_L = hex("#6e3e52");
  const PINK = ramp(["#a84768", "#d96c92", "#ffadca", "#ffdbe8"], 7);
  const WHITE_B = ramp(["#96a7c2", "#c8d5e8", "#eef3fa", "#ffffff"], 6);
  const HAIR = ramp(["#331d12", "#5c3620", "#915836", "#c48358"], 6);
  const BOARD = ramp(["#472a16", "#7a4b2a", "#b07243"], 4);
  const PAPER = ramp(["#c7b793", "#ebd9b5", "#fff7e3"], 4);
  const RED = hex("#e0283d");
  const SKIN = ramp(["#cf9170", "#ebb89a", "#ffe0c4", "#fff2e6"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const nod = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.5);
    const shift = Math.round(Math.sin(ph) * 2.2);
    const blink = t >= 18 && t <= 20;
    const cx = 84, cy = 84;
    const hx = cx + 2, hy = cy - 38 + nod;

    // 1. Brown hair bun behind head
    clearLayer();
    ell(hx - 14, hy - 8, 8.5, 8.0, (nx, ny, d2, x, y) => sample(HAIR, 0.72 - nx * 0.25 - ny * 0.25, x, y, 0.04));
    commit(OUT_D, OUT_L);

    // 2. Clean white nurse shoes (grounded y=148)
    clearLayer();
    rbox(cx - 12, 134, 9, 12, 2, SKIN[2]);
    rbox(cx + 4, 134, 9, 12, 2, SKIN[1]);
    rbox(cx - 14, 141, 15, 8, 3, WHITE_B[4]);
    rbox(cx + 2, 141, 15, 8, 3, WHITE_B[3]);
    commit(OUT_D, OUT_L);

    // 3. Pale pink A-line scrub dress + white collar & sash!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 14, cy - 16], [cx + 15, cy - 16], [cx + 25, cy + 50], [cx - 23, cy + 50]], (u, v, x, y) => {
      if (v > 0.90) return WHITE_B[5];
      return sample(PINK, 0.78 - u * 0.28 - v * 0.14 + Math.sin(u * 12) * 0.08, x, y, 0.04);
    }, 4);
    spoly([[cx - 15, cy - 16], [cx + 15, cy - 16], [cx + 10, cy - 6], [cx, cy - 2], [cx - 10, cy - 6]], WHITE_B[5], 3);
    rbox(cx - 16, cy + 10, 32, 6, 2, WHITE_B[4]);
    commit(OUT_D, OUT_L);

    // 4. Medical clipboard hugged gently at chest!
    clearLayer();
    rbox(cx - 6, cy - 8 + shift, 23, 28, 3, BOARD[1]);
    rbox(cx - 3, cy - 4 + shift, 17, 21, 1, PAPER[2]);
    rbox(cx + 1, cy - 10 + shift, 9, 4, 1, WHITE_B[3]);
    llineIf(cx, cy + 2 + shift, cx + 10, cy + 2 + shift, BOARD[0]);
    llineIf(cx, cy + 7 + shift, cx + 10, cy + 7 + shift, BOARD[0]);
    llineIf(cx, cy + 12 + shift, cx + 7, cy + 12 + shift, BOARD[0]);
    commit(OUT_D, OUT_L);

    // 5. Both arms hugging clipboard!
    clearLayer();
    tube([[cx + 14, cy - 10], [cx + 21, cy + 4 + shift], [cx + 12, cy + 8 + shift]], u => 4.6 - u * 0.6, (u, rd, dx, dy, x, y) => u < 0.48 ? PINK[4] : SKIN[2], 4);
    tube([[cx - 14, cy - 10], [cx - 19, cy + 6 + shift], [cx - 2, cy + 8 + shift]], u => 4.8 - u * 0.6, (u, rd, dx, dy, x, y) => u < 0.48 ? PINK[5] : SKIN[3], 4);
    ell(cx, cy + 8 + shift, 4.2, 3.8, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 6. Gentle smiling face + crisp white nurse cap with red cross!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[2], irisHi: HAIR[4], lash: OUT_D, brow: HAIR[1],
      blush: hex("#ff9ec4"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 4], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => sample(HAIR, 0.70 - v * 0.24, x, y, 0.04), 4);
    // Crisp white nurse cap with crimson cross!
    spoly([[hx - 13, hy - 12], [hx - 9, hy - 25], [hx + 11, hy - 24], [hx + 13, hy - 12]], (u, v, x, y) => sample(WHITE_B, 0.88 - u * 0.22 - v * 0.14, x, y, 0.03), 3);
    rbox(hx, hy - 21, 3, 9, 0, RED);
    rbox(hx - 3, hy - 18, 9, 3, 0, RED);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return nurse_hi;
},
function(){
const securityguard_hi = (() => {
  // 警備員　12fps・48コマ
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


  const OUT_D = hex("#141929"), OUT_L = hex("#3a4b73");
  const NAVY = ramp(["#0f1833", "#1a274a", "#2b417a", "#496ab8"], 7);
  const SHIRT = ramp(["#9ab0cc", "#dce6f4", "#ffffff"], 4);
  const RED = ramp(["#780a18", "#c9182b", "#ff5c6c", "#ffd4d9"], 6);
  const GOLD = hex("#ffd354");
  const DARK = ramp(["#141721", "#262936", "#4f566e"], 5);
  const SKIN = ramp(["#bf855e", "#db9e73", "#f5caa2", "#ffe3c7"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph) * 4.5;
    const blink = t >= 28 && t <= 30;
    const cx = 80, cy = 84;
    const hx = cx + 2, hy = cy - 36;

    // 1. Upright dark navy trousers & polished black shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(NAVY, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 23, 12, 3, DARK[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 24, 12, 3, DARK[2]);
    commit(OUT_D, OUT_L);

    // 2. Navy guard uniform torso, belt, gold badge & chest radio!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 18, cy + 20], [cx - 17, cy + 20]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    poly([[cx - 4, cy - 16], [cx + 9, cy - 16], [cx + 3, cy - 2]], SHIRT[2]);
    rbox(cx + 1, cy - 14, 3, 15, 0, DARK[0]);
    ell(cx + 10, cy - 4, 3.0, 3.4, GOLD); // gold badge
    rbox(cx - 14, cy - 10, 7, 11, 2, DARK[2]); // shoulder radio
    cap(cx - 11, cy - 10, cx - 11, cy - 19, 1.0, 0.8, DARK[3]);
    rbox(cx - 17, cy + 12, 35, 6, 2, DARK[0]);
    rbox(cx - 1, cy + 11, 7, 8, 1, GOLD);
    commit(OUT_D, OUT_L);

    // 3. Far arm holding glowing red illuminated traffic wand downward!
    const wx = cx + 29 + Math.round(sway), wy = cy + 36;
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 24, cy + 3], [cx + 28, cy + 16]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.62 - rd * 0.28, x, y, 0.03), 4);
    cap(cx + 28, cy + 18, wx, wy, 4.0, 3.6, (u, rd, dx, dy, x, y) => u < 0.25 ? DARK[2] : sample(RED, (glow > 0.5 ? 0.90 : 0.48) - rd * 0.3, x, y, 0.02));
    ell(cx + 28, cy + 17, 4.2, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);
    if (glow > 0.52) sparkle(wx, wy - 4, 6, WHITE, RED[3]);

    // 4. Near upright arm
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 22, cy + 6], [cx - 16, cy + 20]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.74 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Dependable face + navy peaked security cap!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: DARK[1], irisHi: DARK[3], lash: OUT_D, brow: DARK[0],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "normal", mouth: "serious"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 13, hy - 8], [hx + 11, hy - 8], [hx + 10, hy - 2], [hx - 9, hy - 3], [hx - 10, hy + 2]], DARK[1], 3);
    // Peaked security cap crown & visor brim!
    spoly([[hx - 15, hy - 8], [hx - 16, hy - 20], [hx + 2, hy - 25], [hx + 17, hy - 18], [hx + 16, hy - 8]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.28 - v * 0.16, x, y, 0.04), 3);
    ell(hx + 3, hy - 15, 3.0, 3.2, GOLD);
    poly([[hx - 12, hy - 9], [hx + 22, hy - 8], [hx + 20, hy - 4], [hx - 12, hy - 5]], DARK[0]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return securityguard_hi;
},
function(){
const spacecaptain_hi = (() => {
  // 宇宙船長　12fps・48コマ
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


  const OUT_D = hex("#181526"), OUT_L = hex("#453d63");
  const WHITE_B = ramp(["#8ea0bd", "#c2d0e6", "#eef3fa", "#ffffff"], 7);
  const NAVY = ramp(["#111936", "#1e2c52", "#344c8a", "#5576c4"], 6);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const DARK = ramp(["#141721", "#222533", "#464d69"], 5);
  const HAIR = ramp(["#47161e", "#782834", "#b8404d", "#de6d78"], 6);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.6);
    const blink = t >= 20 && t <= 22;
    const cx = 86, cy = 82 + breath;
    const hx = cx + 2, hy = cy - 38;

    // 1. Navy legs & sleek tall black captain boots (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 16, cy + 16], [cx + 18, 136], [cx + 7, 136]], (u, v, x, y) => sample(NAVY, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 118, 16, 29, 3, (u, v, x, y) => sample(DARK, 0.58 - u * 0.3 - v * 0.14, x, y, 0.03));
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 16, cy + 16], [cx - 5, cy + 16], [cx - 6, 137], [cx - 17, 137]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 19, 119, 17, 29, 3, (u, v, x, y) => sample(DARK, 0.72 - u * 0.3 - v * 0.14, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 2. Tailored white & navy high-collar fleet uniform with cinched waist!
    clearLayer();
    spoly([[cx - 15, cy - 17], [cx + 16, cy - 17], [cx + 14, cy + 11], [cx + 18, cy + 28], [cx - 17, cy + 28], [cx - 13, cy + 11]], (u, v, x, y) => {
      if (v > 0.88) return GOLD[3];
      if (u > 0.44 && u < 0.72 && v < 0.58) return sample(NAVY, 0.65 - v * 0.2, x, y, 0.03);
      return sample(WHITE_B, 0.86 - u * 0.28 - v * 0.14, x, y, 0.04);
    }, 3);
    rbox(cx - 8, cy - 23, 18, 10, 2, NAVY[2]);
    llineIf(cx - 6, cy - 18, cx + 8, cy - 18, GOLD[3]);
    for (const by of [cy - 8, cy - 1, cy + 6]) lpxR(cx - 3, by, GOLD[4]);
    rbox(cx - 15, cy + 10, 31, 6, 2, DARK[1]);
    rbox(cx - 1, cy + 9, 7, 8, 1, GOLD[4]);
    commit(OUT_D, OUT_L);

    // 3. Far heroic arm
    clearLayer();
    tube([[cx + 15, cy - 12], [cx + 24, cy + 4], [cx + 22, cy + 20]], u => 5.0 - u * 0.9, (u, rd, dx, dy, x, y) => u > 0.72 ? GOLD[3] : sample(WHITE_B, 0.74 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 22, cy + 22, 4.4, 4.2, SKIN[2]);
    rbox(cx + 10, cy - 19, 12, 6, 2, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 4. Near heroic arm bent confidently with HAND ON HIP + bold gold epaulets!
    clearLayer();
    tube([[cx - 16, cy - 11], [cx - 30, cy + 1], [cx - 17, cy + 12]], u => 5.4 - u * 0.9, (u, rd, dx, dy, x, y) => u > 0.78 ? GOLD[4] : sample(WHITE_B, 0.86 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 12, 4.6, 4.2, SKIN[3]);
    rbox(cx - 22, cy - 19, 13, 6, 2, GOLD[4]);
    commit(OUT_D, OUT_L);

    // 5. Noble commander face + swept-back bold crimson-brown hair!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: NAVY[2], irisHi: hex("#8cb8ff"), lash: OUT_D, brow: HAIR[1],
      nose: SKIN[1], eyeH: 3, mood: blink ? "blink" : "normal", mouth: "smirk"
    });
    clearLayer();
    spoly([[hx - 14, hy + 2], [hx - 16, hy - 9], [hx - 10, hy - 18], [hx + 2, hy - 19], [hx + 12, hy - 14], [hx + 14, hy - 6], [hx + 10, hy - 9], [hx + 2, hy - 7], [hx - 6, hy - 9], [hx - 10, hy + 2]], (u, v, x, y) => {
      let lv = 0.68 - v * 0.24;
      if (Math.abs(y - (hy - 12)) <= 1.2 && x > hx - 8 && x < hx + 6) lv = 0.92;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return spacecaptain_hi;
},
function(){
const android_hi = (() => {
  // アンドロイド　12fps・48コマ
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


  const OUT_D = hex("#182136"), OUT_L = hex("#455d87");
  const WHITE_B = ramp(["#6e87ab", "#9cb4d4", "#cce0f5", "#eef5fc", "#ffffff"], 8);
  const GREY = ramp(["#344057", "#495670", "#7a8fb0", "#a6b8d4"], 6);
  const CYAN = ramp(["#1570a6", "#2eb5f5", "#7de6ff", "#d9fbff", "#ffffff"], 7);
  const SKIN = ramp(["#b8a8a4", "#d6c6c2", "#f0e4e0", "#faf3f0"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const blink = t >= 24 && t <= 27;
    const cx = 84, cy = 84;
    const hx = cx + 2, hy = cy - 38;

    // 1. Sleek white & grey sci-fi boots (slender silhouette, grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 15, cy + 16], [cx + 17, 138], [cx + 7, 138]], (u, v, x, y) => sample(GREY, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 135, 17, 13, 3, (u, v) => v > 0.72 ? CYAN[2] : WHITE_B[4]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 15, cy + 16], [cx - 5, cy + 16], [cx - 6, 139], [cx - 16, 139]], (u, v, x, y) => sample(GREY, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 18, 136, 18, 13, 3, (u, v) => v > 0.72 ? CYAN[3] : WHITE_B[5]);
    commit(OUT_D, OUT_L);

    // 2. Smooth white & grey futuristic bodysuit + glowing cyan chest core line!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[1]);
    spoly([[cx - 14, cy - 16], [cx + 15, cy - 16], [cx + 16, cy + 20], [cx - 15, cy + 20]], (u, v, x, y) => {
      if (v > 0.76 || v < 0.16) return sample(GREY, 0.66 - u * 0.25, x, y, 0.03);
      return sample(WHITE_B, 0.86 - u * 0.28 - v * 0.14, x, y, 0.035);
    }, 3);
    // Pulsing pale-cyan chest line & core!
    const cCol = glow > 0.55 ? CYAN[5] : CYAN[2];
    rbox(cx - 11, cy - 4, 23, 3, 1, cCol);
    ell(cx + 2, cy - 3, 3.8, 3.8, glow > 0.55 ? WHITE : CYAN[3]);
    commit(OUT_D, OUT_L);

    // 3. Sleek articulated android arms
    clearLayer();
    tube([[cx + 13, cy - 12], [cx + 21, cy + 5], [cx + 21, cy + 20]], u => 4.6 - u * 0.9, (u, rd, dx, dy, x, y) => (u > 0.45 && u < 0.55) ? GREY[2] : sample(WHITE_B, 0.72 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 21, cy + 22, 4.2, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 14, cy - 11], [cx - 21, cy + 5], [cx - 15, cy + 20]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => (u > 0.45 && u < 0.55) ? GREY[3] : sample(WHITE_B, 0.86 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 14, cy + 22, 4.4, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Serene futuristic face + silver-white hair + pulsing cyan cheek lines!
    drawHeadBase(hx, hy, 10.4, 11.6, SKIN, hex("#4c5166"), hex("#7a82a1"));
    drawEyes3Q(hx, hy, {
      iris: CYAN[2], irisHi: CYAN[5], lash: OUT_D, brow: GREY[2],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "calm", mouth: "neutral"
    });
    // Pulsing faint glowing cyan lines on cheeks!
    const chk = glow > 0.65 ? WHITE : (glow > 0.35 ? CYAN[4] : CYAN[2]);
    oline(hx - 6, hy + 5, hx - 2, hy + 6, chk);
    oline(hx + 7, hy + 6, hx + 10, hy + 5, chk);
    // Silver-white sleek short hair + futuristic ear headset ring!
    clearLayer();
    spoly([[hx - 13, hy + 4], [hx - 14, hy - 9], [hx - 7, hy - 17], [hx + 4, hy - 18], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 2], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 4]], (u, v, x, y) => {
      let lv = 0.78 - v * 0.24;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.98;
      return sample(WHITE_B, lv, x, y, 0.035);
    }, 4);
    ell(hx - 11, hy + 1, 3.6, 5.0, GREY[2]);
    ell(hx - 11, hy + 1, 1.8, 2.8, chk);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return android_hi;
},
function(){
const highschooler_hi = (() => {
  // 高校生　12fps・48コマ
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


  const OUT_D = hex("#1b1626"), OUT_L = hex("#4c4266");
  const NAVY = ramp(["#111936", "#1e2c52", "#334c8c", "#5072c4"], 7);
  const PANTS = ramp(["#3f4652", "#646d7a", "#959fad"], 5);
  const RED = ramp(["#690e1c", "#c92034", "#ff5c6c"], 4);
  const SHIRT = ramp(["#a8b8d1", "#eef3fa", "#ffffff"], 4);
  const HAIR = ramp(["#14111a", "#211c26", "#453b52"], 4);
  const SHOE = hex("#5c331e");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const stretch = Math.max(0, Math.sin(ph));
    const up = Math.round(stretch * 5.0);
    const tieSw = Math.sin(ph) * 2.5;
    const blink = t >= 20 && t <= 22;
    const cx = 86, cy = 84 - up;
    const hx = cx + 2, hy = cy - 36;

    // 1. Navy school shoulder bag peeking at back hip!
    clearLayer();
    rbox(cx - 38, cy + 8 + Math.round(up * 0.4), 24, 24, 3, (u, v, x, y) => sample(NAVY, 0.62 - v * 0.25, x, y, 0.03));
    rbox(cx - 38, cy + 8 + Math.round(up * 0.4), 24, 9, 2, NAVY[0]);
    commit(OUT_D, OUT_L);

    // 2. Grey school trousers & brown loafers (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 22, 12, 3, SHOE);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 23, 12, 3, SHOE);
    commit(OUT_D, OUT_L);

    // 3. Navy blazer + white shirt + swaying red necktie + school bag strap!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 20], [cx - 17, cy + 20]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    poly([[cx - 4, cy - 16], [cx + 9, cy - 16], [cx + 3, cy + 1]], SHIRT[2]);
    // Swaying red necktie!
    poly([[cx + 1, cy - 14], [cx + 5, cy - 14], [cx + 6 + tieSw, cy + 3], [cx + 3 + tieSw, cy + 8], [cx + tieSw, cy + 3]], RED[2]);
    llineIf(cx + 12, cy - 15, cx - 15, cy + 14, NAVY[0]);
    commit(OUT_D, OUT_L);

    // 4. Arms lifting slightly during gentle upward stretch!
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 22, cy + 4 - up * 0.5], [cx + 22, cy + 18 - up]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.62 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 22, cy + 20 - up, 4.4, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 15, cy - 11], [cx - 23, cy + 5 - up * 0.5], [cx - 16, cy + 18 - up]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.76 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 20 - up, 4.6, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Youthful smiling face + short neat black hair!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[1], irisHi: HAIR[2], lash: OUT_D, brow: HAIR[0],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 8, hy - 17], [hx + 3, hy - 18], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy - 1], [hx + 8, hy - 7], [hx + 3, hy - 2], [hx - 2, hy - 8], [hx - 7, hy - 2], [hx - 10, hy + 2]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.26, x, y, 0.03), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return highschooler_hi;
},
function(){
const professor_hi = (() => {
  // 大学教授　12fps・48コマ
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


  const OUT_D = hex("#261914"), OUT_L = hex("#61402d");
  const TWEED = ramp(["#382212", "#5e3c24", "#8c5e3a", "#b88356"], 7);
  const SHIRT = ramp(["#96a7c2", "#c8d5e8", "#eef3fa", "#ffffff"], 5);
  const BOOK = ramp(["#113b25", "#1f5e3b", "#359457"], 4);
  const PAGE = hex("#ebd9b5"), GOLD = hex("#ffd354");
  const HAIR = ramp(["#94a4bd", "#cbd7e8", "#eef3fa", "#ffffff"], 6);
  const PANTS = ramp(["#21252e", "#3b4252"], 3);
  const SKIN = ramp(["#bd855e", "#db9e73", "#f7cca6", "#ffe3c9"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const adjust = Math.max(0, Math.sin(ph));
    const handLift = Math.round(adjust * 26.0);
    const blink = t >= 28 && t <= 31;
    const cx = 86, cy = 84;
    const hx = cx + 2, hy = cy - 36;

    // 1. Thick green hardcover book tucked under left arm!
    clearLayer();
    rbox(cx - 32, cy + 2, 22, 32, 3, BOOK[1]);
    rbox(cx - 29, cy + 5, 16, 26, 1, PAGE);
    rbox(cx - 32, cy + 2, 7, 32, 2, BOOK[0]);
    llineIf(cx - 29, cy + 12, cx - 26, cy + 12, GOLD);
    commit(OUT_D, OUT_L);

    // 2. Dark trousers & brown loafers (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], PANTS[0], 3);
    rbox(cx + 5, 136, 22, 12, 3, TWEED[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], PANTS[1], 3);
    rbox(cx - 20, 137, 23, 12, 3, TWEED[1]);
    commit(OUT_D, OUT_L);

    // 3. Brown tweed jacket over white shirt & bowtie!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 24], [cx - 18, cy + 24]], (u, v, x, y) => {
      const tex = (((x ^ y) & 2) ? 0.05 : -0.04);
      return sample(TWEED, 0.72 - u * 0.28 - v * 0.14 + tex, x, y, 0.04);
    }, 3);
    poly([[cx - 4, cy - 16], [cx + 9, cy - 16], [cx + 3, cy + 2]], SHIRT[4]);
    poly([[cx - 2, cy - 14], [cx + 3, cy - 12], [cx + 7, cy - 14], [cx + 7, cy - 10], [cx + 3, cy - 12], [cx - 2, cy - 10]], BOOK[1]);
    llineIf(cx + 3, cy + 3, cx + 3, cy + 22, TWEED[0]);
    commit(OUT_D, OUT_L);

    // 4. Near arm hugging book
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 22, cy + 8], [cx - 12, cy + 16]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(TWEED, 0.76 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 10, cy + 17, 4.4, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Wise elderly face + fluffy white hair + white mustache + round glasses!
    drawHeadBase(hx, hy, 10.6, 11.6, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: TWEED[2], irisHi: TWEED[4], lash: OUT_D, brow: HAIR[3],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "calm", mouth: "none"
    });
    // Fluffy white scholar hair
    clearLayer();
    spoly([[hx - 15, hy + 5], [hx - 16, hy - 9], [hx - 9, hy - 18], [hx + 4, hy - 18], [hx + 13, hy - 12], [hx + 14, hy - 4], [hx + 9, hy - 9], [hx - 5, hy - 9], [hx - 10, hy + 5]], (u, v, x, y) => sample(HAIR, 0.84 - v * 0.25, x, y, 0.035), 4);
    // Neat little white mustache!
    spoly([[hx - 3, hy + 7], [hx + 3, hy + 5], [hx + 11, hy + 7], [hx + 8, hy + 10], [hx + 3, hy + 8], [hx - 2, hy + 10]], HAIR[5], 3);
    commit(OUT_D, OUT_L);
    // Round dark-rimmed glasses shifting up slightly when pushed!
    const gy = hy + 2 - Math.round(adjust * 2.5);
    clearLayer();
    for (const gx of [hx - 1, hx + 8]) {
      ell(gx, gy, 4.6, 4.6, (nx, ny, d2) => d2 > 0.62 ? OUT_D : 0);
      lpxR(gx - 2, gy - 2, WHITE);
    }
    lline(hx + 3, gy, hx + 5, gy, OUT_D);
    commitRaw();

    // 6. Far arm lifting finger to adjust round glasses!
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 26, cy + 1 - handLift * 0.5], [cx + 16 + Math.round((1 - adjust) * 6), cy + 16 - handLift]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => sample(TWEED, 0.64 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 15 + Math.round((1 - adjust) * 6), cy + 16 - handLift, 4.2, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return professor_hi;
},
function(){
const pilot_hi = (() => {
  // パイロット　12fps・48コマ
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


  const OUT_D = hex("#141929"), OUT_L = hex("#3a4b73");
  const NAVY = ramp(["#0f1833", "#1a274a", "#2b417a", "#4b6bb8"], 7);
  const SHIRT = ramp(["#9ab0cc", "#eef3fa", "#ffffff"], 4);
  const GOLD = ramp(["#87580d", "#d9981e", "#ffd354", "#fff5a8"], 6);
  const GLASS = ramp(["#0f111a", "#1c1f2b", "#444b66", "#8ea0bf"], 5);
  const HAIR = hex("#422c1f");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const wave = Math.sin(ph) * 6.0;
    const sheen = (t % 24) / 24;
    const cx = 82, cy = 84;
    const hx = cx + 2, hy = cy - 36;

    // 1. Navy trousers & polished black shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(NAVY, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 23, 12, 3, GLASS[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 24, 12, 3, GLASS[2]);
    commit(OUT_D, OUT_L);

    // 2. Navy pilot jacket with gold wing badge, shoulder bars & cuff stripes!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 20], [cx - 17, cy + 20]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    poly([[cx - 4, cy - 16], [cx + 9, cy - 16], [cx + 3, cy - 2]], SHIRT[2]);
    rbox(cx + 1, cy - 14, 3, 14, 0, NAVY[0]);
    rbox(cx + 7, cy - 6, 8, 3, 1, GOLD[3]); // gold wing badge
    rbox(cx - 18, cy - 17, 10, 4, 1, GOLD[3]);
    rbox(cx + 10, cy - 17, 10, 4, 1, GOLD[2]);
    commit(OUT_D, OUT_L);

    // 3. Far raised waving/saluting arm!
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 28, cy - 18 + wave * 0.3], [cx + 38, cy - 32 + wave]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => (u > 0.65 && u < 0.78) ? GOLD[3] : sample(NAVY, 0.64 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 39, cy - 34 + wave, 4.8, 5.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Near relaxed arm with double gold cuff stripes!
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 22, cy + 6], [cx - 16, cy + 20]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => (u > 0.72 && u < 0.84) ? GOLD[4] : sample(NAVY, 0.74 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Cool face + aviator black sunglasses + sweeping white reflection + peaked cap!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    // Confident smile
    opx(hx, hy + 8, OUT_D, 1); opx(hx + 1, hy + 9, OUT_D, 1); opx(hx + 2, hy + 9, OUT_D, 1); opx(hx + 3, hy + 8, OUT_D, 1);
    // Cool aviator black sunglasses + sweeping specular reflection!
    clearLayer();
    rbox(hx - 6, hy - 2, 10, 7, 3, GLASS[1]);
    rbox(hx + 5, hy - 2, 9, 7, 3, GLASS[1]);
    lline(hx - 6, hy, hx + 14, hy, OUT_D);
    // Sweeping white reflection across sunglasses!
    const rx = Math.round(sheen * 24) - 8;
    for (let dy = -1; dy <= 3; dy++) {
      const gx = hx + rx + dy;
      if (gx >= hx - 5 && gx <= hx + 12) lpx(gx, hy + dy, WHITE);
    }
    commitRaw();
    // Hair peeks & navy peaked pilot cap with gold braid!
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 13, hy - 8], [hx + 11, hy - 8], [hx + 10, hy - 2], [hx - 9, hy - 3], [hx - 10, hy + 2]], HAIR, 3);
    spoly([[hx - 16, hy - 8], [hx - 18, hy - 20], [hx + 2, hy - 26], [hx + 19, hy - 18], [hx + 16, hy - 8]], (u, v, x, y) => v > 0.78 ? GOLD[3] : sample(NAVY, 0.74 - u * 0.28 - v * 0.16, x, y, 0.04), 3);
    ell(hx + 3, hy - 15, 3.4, 3.4, GOLD[4]);
    poly([[hx - 12, hy - 9], [hx + 22, hy - 8], [hx + 20, hy - 4], [hx - 12, hy - 5]], GLASS[0]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return pilot_hi;
},
function(){
const designer_hi = (() => {
  // デザイナー　12fps・48コマ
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


  const OUT_D = hex("#26141d"), OUT_L = hex("#5c2e42");
  const BERET = ramp(["#61101d", "#991b2e", "#e63946", "#ff8088"], 7);
  const SHIRT = ramp(["#8ea0bd", "#c8d5e8", "#eef3fa", "#ffffff"], 6);
  const APRON = ramp(["#111936", "#1e2c52", "#334c8c", "#5072c4"], 6);
  const HAIR = ramp(["#291911", "#4a3022", "#7d5239", "#ad7855"], 6);
  const SKIN = ramp(["#cf9170", "#ebb89a", "#ffe0c4", "#fff2e6"], 6);
  const SWATCH = [hex("#e63946"), hex("#ffd93d"), hex("#46c96c"), hex("#40a2ff")];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const tilt = Math.round(Math.sin(ph) * 2.5);
    const fanOpen = 0.40 + 0.60 * (0.5 + 0.5 * Math.sin(ph * 2));
    const blink = t >= 22 && t <= 24;
    const cx = 80, cy = 84;
    const hx = cx + 2 + tilt, hy = cy - 37;

    // 1. Dark pants & shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 4, cy + 16], [cx + 17, cy + 16], [cx + 19, 138], [cx + 7, 138]], APRON[0], 3);
    rbox(cx + 4, 136, 22, 12, 3, HAIR[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], APRON[1], 3);
    rbox(cx - 20, 137, 23, 12, 3, HAIR[1]);
    commit(OUT_D, OUT_L);

    // 2. Striped shirt + navy creative apron!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 15, cy - 16], [cx + 16, cy - 16], [cx + 18, cy + 20], [cx - 17, cy + 20]], (u, v, x, y) => ((y - cy) >> 2) & 1 ? APRON[1] : SHIRT[4], 3);
    spoly([[cx - 14, cy - 4], [cx + 15, cy - 4], [cx + 21, cy + 38], [cx - 19, cy + 38]], (u, v, x, y) => sample(APRON, 0.72 - u * 0.28 - v * 0.14, x, y, 0.04), 3);
    rbox(cx - 11, cy - 16, 4, 14, 0, APRON[1]);
    rbox(cx + 8, cy - 16, 4, 14, 0, APRON[0]);
    rbox(cx - 9, cy + 16, 18, 12, 2, APRON[1]);
    commit(OUT_D, OUT_L);

    // 3. Near arm relaxed
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 22, cy + 6], [cx - 15, cy + 19]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => ((y >> 2) & 1) ? APRON[2] : SHIRT[5], 4);
    ell(cx - 14, cy + 21, 4.4, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Far arm holding vibrant fanned COLOR SWATCH BOOK opening smoothly!
    const fx = cx + 32, fy = cy + 8;
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 24, cy + 3], [fx - 2, fy]], u => 4.6 - u * 0.8, (u, rd, dx, dy, x, y) => ((y >> 2) & 1) ? APRON[1] : SHIRT[4], 4);
    commit(OUT_D, OUT_L);
    for (let k = 0; k < 4; k++) {
      clearLayer();
      const ang = -0.25 + k * (0.45 * fanOpen);
      const cs = Math.cos(ang), sn = Math.sin(ang);
      const ex = fx + sn * 28, ey = fy - cs * 28;
      poly([
        [fx - cs * 4, fy - sn * 4], [fx + cs * 4, fy + sn * 4],
        [ex + cs * 6, ey + sn * 6], [ex - cs * 6, ey - sn * 6]
      ], SWATCH[k]);
      commit(OUT_D, OUT_L);
    }
    clearLayer();
    ell(fx, fy + 2, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Creative tilting face + square black-framed glasses + tilted red beret!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[2], irisHi: HAIR[4], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "smile"
    });
    // Stylish thin 1px black-framed square glasses (eyes shine clearly inside!)
    for (const gx of [hx - 5, hx + 4]) {
      oline(gx, hy - 2, gx + 7, hy - 2, OUT_D);
      oline(gx, hy + 5, gx + 7, hy + 5, OUT_D);
      oline(gx, hy - 2, gx, hy + 5, OUT_D);
      oline(gx + 7, hy - 2, gx + 7, hy + 5, OUT_D);
      opx(gx + 1, hy - 1, WHITE, 1);
    }
    oline(hx + 2, hy + 2, hx + 4, hy + 2, OUT_D);
    clearLayer();
    spoly([[hx - 14, hy + 6], [hx - 14, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 6]], (u, v, x, y) => sample(HAIR, 0.70 - v * 0.24, x, y, 0.04), 4);
    // Stylish tilted red beret on crown!
    ell(hx - 2, hy - 16, 18.0, 9.5, (nx, ny, d2, x, y) => sample(BERET, 0.78 - ny * 0.34 - nx * 0.24, x, y, 0.04), -0.18);
    cap(hx - 4, hy - 24, hx - 6, hy - 28, 2.0, 1.8, BERET[2]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return designer_hi;
},
function(){
const pharmacist_hi = (() => {
  // 薬剤師　12fps・48コマ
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


  const OUT_D = hex("#182133"), OUT_L = hex("#455878");
  const COAT = ramp(["#8ea0bd", "#c2d0e6", "#eef3fa", "#ffffff"], 7);
  const BLUE = ramp(["#1e6ca8", "#40a8eb", "#8ad4ff"], 5);
  const SLACK = ramp(["#182136", "#2b3854", "#4b5e85"], 4);
  const HAIR = ramp(["#14111a", "#211c26", "#453b52"], 4);
  const RED = hex("#e63946");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const tilt = Math.sin(ph);
    const byOff = Math.round(Math.max(0, tilt) * 5.0);
    const bt = tilt * 0.35;
    const blink = t >= 20 && t <= 22;
    const cx = 82, cy = 84;
    const hx = cx + 2, hy = cy - 37;

    // 1. Dark slacks & clean shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], SLACK[0], 3);
    rbox(cx + 5, 136, 22, 12, 3, HAIR[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], SLACK[1], 3);
    rbox(cx - 20, 137, 23, 12, 3, HAIR[2]);
    commit(OUT_D, OUT_L);

    // 2. Clean long white lab coat over light-blue shirt!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 21, cy + 44], [cx - 20, cy + 44]], (u, v, x, y) => sample(COAT, 0.86 - u * 0.28 - v * 0.14 + Math.sin(u * 12) * 0.08, x, y, 0.04), 3);
    // Open coat revealing sky-blue inner shirt!
    poly([[cx - 4, cy - 16], [cx + 9, cy - 16], [cx + 9, cy + 44], [cx - 4, cy + 44]], (u, v, x, y) => sample(BLUE, 0.72 - u * 0.25, x, y, 0.03));
    // Crisp coat lapels & chest pocket pen
    llineIf(cx - 5, cy - 15, cx - 5, cy + 43, COAT[2]);
    llineIf(cx + 10, cy - 15, cx + 10, cy + 43, COAT[2]);
    rbox(cx - 14, cy + 2, 8, 10, 1, COAT[2]);
    llineIf(cx - 11, cy - 3, cx - 11, cy + 3, BLUE[1]);
    commit(OUT_D, OUT_L);

    // 3. Near arm relaxed
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 22, cy + 6], [cx - 16, cy + 20]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(COAT, 0.86 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Far arm holding small white medicine bottle tilted to inspect!
    const bx = cx + 32, by = cy - 4 - byOff;
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 26, cy + 1 - byOff * 0.4], [bx - 4, by + 6]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => sample(COAT, 0.76 - rd * 0.28, x, y, 0.03), 4);
    ell(bx - 2, by + 7, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // Medicine bottle with red cap & crisp cross label!
    clearLayer();
    const cs = Math.cos(bt), sn = Math.sin(bt);
    const pt = (lx, ly) => [bx + lx * cs - ly * sn, by + lx * sn + ly * cs];
    poly([pt(-7, -8), pt(7, -8), pt(7, 11), pt(-7, 11)], (u, v, x, y) => sample(COAT, 0.88 - u * 0.24, x, y, 0.02));
    poly([pt(-5, -14), pt(5, -14), pt(5, -8), pt(-5, -8)], RED);
    poly([pt(-6, -2), pt(6, -2), pt(6, 7), pt(-6, 7)], BLUE[3]);
    const c0 = pt(0, 2), cx1 = pt(-2, 2), cx2 = pt(2, 2), cy1 = pt(0, 0), cy2 = pt(0, 4);
    lpxR(c0[0], c0[1], WHITE); lpxR(cx1[0], cx1[1], WHITE); lpxR(cx2[0], cx2[1], WHITE);
    lpxR(cy1[0], cy1[1], WHITE); lpxR(cy2[0], cy2[1], WHITE);
    commit(OUT_D, OUT_L);

    // 5. Calm gentle face + neat black hair!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE[1], irisHi: BLUE[3], lash: OUT_D, brow: HAIR[0],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "calm", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 8, hy - 17], [hx + 3, hy - 18], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy - 1], [hx + 8, hy - 7], [hx + 3, hy - 2], [hx - 2, hy - 8], [hx - 7, hy - 2], [hx - 10, hy + 2]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.26, x, y, 0.03), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return pharmacist_hi;
}
]);
