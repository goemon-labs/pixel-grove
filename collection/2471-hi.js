window.pixelBatch("2471-hi",[
function(){
const samuraigeneral_hi = (() => {
  // 侍大将　12fps・48コマ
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


  const OUT_D = hex("#1b0f18"), OUT_L = hex("#54212e");
  const RED = ramp(["#470b17", "#781425", "#ab1d2e", "#e03e4b", "#ff7575"], 8);
  const NAVY = ramp(["#0f1833", "#1e2c52", "#2f4680", "#4d6db5", "#7a98d9"], 7);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const SKIN = ramp(["#c4865c", "#e6ab82", "#f7c59f", "#ffe1c9"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.6);
    const sway = Math.sin(ph) * 4.5;
    const blink = t >= 24 && t <= 26;
    const cx = 86, cy = 84 + breath;
    const hx = cx + 1, hy = cy - 35;

    // 1. Billowing navy jimbaori surcoat back with gold mon crest!
    clearLayer();
    spoly([
      [cx - 10, cy - 16], [cx + 8, cy - 16], [cx + 8, cy + 44],
      [cx - 22 + sway * 0.4, cy + 52], [cx - 46 + sway, cy + 46],
      [cx - 46 + sway * 0.7, cy + 12], [cx - 28, cy - 4]
    ], (u, v, x, y) => {
      if (v > 0.88) return sample(GOLD, 0.72 - u * 0.3, x, y, 0.03);
      return sample(NAVY, 0.62 - u * 0.25 - v * 0.16, x, y, 0.045);
    }, 4);
    ell(cx - 24 + sway * 0.4, cy + 18, 7.2, 7.2, GOLD[3]);
    ell(cx - 24 + sway * 0.4, cy + 18, 4.0, 4.0, NAVY[1]);
    commit(OUT_D, OUT_L);

    // 2. Crimson armored suneate greaves & sandals (proud wide Niou-dachi, NO sword!)
    clearLayer();
    spoly([[cx + 8, cy + 20], [cx + 23, cy + 20], [cx + 25, 138], [cx + 12, 138]], (u, v, x, y) => sample(RED, 0.56 - u * 0.25 - v * 0.14, x, y, 0.04), 3);
    rbox(cx + 10, 136, 22, 11, 3, (u, v) => v > 0.55 ? GOLD[1] : NAVY[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 20, cy + 20], [cx - 5, cy + 20], [cx - 7, 139], [cx - 22, 139]], (u, v, x, y) => sample(RED, 0.72 - u * 0.28 - v * 0.14, x, y, 0.04), 3);
    rbox(cx - 25, 137, 23, 11, 3, (u, v) => v > 0.55 ? GOLD[2] : NAVY[2]);
    commit(OUT_D, OUT_L);

    // 3. Far layered sode arm (empty, NO sword!)
    clearLayer();
    tube([[cx + 14, cy - 10], [cx + 26, cy + 5], [cx + 24, cy + 22]], u => 5.6 - u * 1.2, (u, rd, dx, dy, x, y) => sample(RED, 0.54 - rd * 0.3, x, y, 0.04), 4);
    ell(cx + 24, cy + 24, 5.0, 4.8, SKIN[1]);
    commit(OUT_D, OUT_L);

    // 4. Crimson当世具足 breastplate, gold-laced kusazuri tassets & navy jimbaori vest flaps!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[1]);
    // Flared kusazuri armor skirts
    spoly([[cx - 22, cy + 12], [cx + 22, cy + 12], [cx + 28, cy + 32], [cx - 27, cy + 32]], (u, v, x, y) => {
      if (Math.sin(y * 0.9) > 0.65) return GOLD[3];
      return sample(RED, 0.68 - u * 0.28 - v * 0.16, x, y, 0.04);
    }, 3);
    // Chestplate with horizontal gold lacing!
    spoly([[cx - 17, cy - 16], [cx + 18, cy - 16], [cx + 20, cy + 14], [cx - 18, cy + 14]], (u, v, x, y) => {
      if (Math.sin(y * 0.85) > 0.72) return GOLD[3];
      return sample(RED, 0.74 - u * 0.32 - v * 0.18, x, y, 0.045);
    }, 3);
    // Navy jimbaori front vest panels framing chest!
    poly([[cx - 19, cy - 16], [cx - 7, cy - 16], [cx - 9, cy + 12], [cx - 21, cy + 10]], (u, v, x, y) => sample(NAVY, 0.66 - u * 0.25, x, y, 0.04));
    poly([[cx + 8, cy - 16], [cx + 20, cy - 16], [cx + 21, cy + 10], [cx + 10, cy + 12]], (u, v, x, y) => sample(NAVY, 0.50 - u * 0.22, x, y, 0.04));
    rbox(cx - 17, cy + 8, 35, 6, 2, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 5. Rectangular gold-laced sode shoulder guards + near arm
    clearLayer();
    rbox(cx + 15, cy - 16, 13, 19, 3, (u, v, x, y) => (Math.sin(y * 0.9) > 0.65) ? GOLD[3] : sample(RED, 0.58 - u * 0.25, x, y, 0.03));
    rbox(cx - 26, cy - 16, 14, 21, 3, (u, v, x, y) => (Math.sin(y * 0.9) > 0.65) ? GOLD[4] : sample(RED, 0.74 - u * 0.28, x, y, 0.03));
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 16, cy - 4], [cx - 25, cy + 10], [cx - 16, cy + 24]], u => 5.6 - u * 1.2, (u, rd, dx, dy, x, y) => sample(RED, 0.72 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 15, cy + 26, 5.2, 4.8, SKIN[2]);
    commit(OUT_D, OUT_L);

    // 6. Determined commander face inside grand kabuto helmet!
    clearLayer();
    // Sweeping navy shikoro neck guard sitting lower behind jaw
    spoly([[hx - 21, hy + 15], [hx - 17, hy - 3], [hx + 17, hy - 3], [hx + 22, hy + 14], [hx + 13, hy + 17], [hx - 13, hy + 17]], (u, v, x, y) => (v > 0.72) ? GOLD[3] : sample(NAVY, 0.62 - u * 0.25, x, y, 0.04), 3);
    commit(OUT_D, OUT_L);
    drawHeadBase(hx, hy, 10.6, 11.4, SKIN, hex("#4f281d"), hex("#824836"));
    drawEyes3Q(hx, hy, {
      iris: hex("#3d221c"), irisHi: hex("#7d4d42"), lash: OUT_D, brow: OUT_D,
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "fierce", mouth: "serious"
    });
    // Crimson kabuto dome bowl + HUGE sweeping golden kuwagata crescent horns!
    clearLayer();
    spoly([[hx - 15, hy - 4], [hx - 13, hy - 18], [hx, hy - 22], [hx + 13, hy - 17], [hx + 16, hy - 4], [hx + 1, hy - 6]], (u, v, x, y) => sample(RED, 0.78 - u * 0.32 - v * 0.2, x, y, 0.045), 4);
    // Big gold kuwagata crescent antlers!
    spoly([[hx - 3, hy - 12], [hx - 18, hy - 22], [hx - 28, hy - 40], [hx - 22, hy - 44], [hx - 11, hy - 26], [hx + 2, hy - 16]], (u, v, x, y) => sample(GOLD, 0.85 - v * 0.35 - u * 0.15, x, y, 0.03), 3);
    spoly([[hx + 5, hy - 12], [hx + 20, hy - 22], [hx + 30, hy - 39], [hx + 24, hy - 43], [hx + 13, hy - 26], [hx, hy - 16]], (u, v, x, y) => sample(GOLD, 0.74 - v * 0.35 - u * 0.18, x, y, 0.03), 3);
    ell(hx + 1, hy - 13, 4.5, 4.5, GOLD[4]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return samuraigeneral_hi;
},
function(){
const martialartist_hi = (() => {
  // 格闘家　12fps・48コマ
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


  const OUT_D = hex("#1f131b"), OUT_L = hex("#573647");
  const GI = ramp(["#8394ad", "#b4c4db", "#e0eaf7", "#f7faff", "#ffffff"], 7);
  const BELT = ramp(["#11131a", "#262a38", "#43495e", "#6a738f"], 5);
  const RED = ramp(["#690e1c", "#b01b2e", "#e62e40", "#ff707a"], 6);
  const HAIR = ramp(["#170d14", "#2e1d26", "#523544", "#7d5569"], 6);
  const SKIN = ramp(["#bd7953", "#de9e73", "#f7c59f", "#ffe1c9"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 4.5);
    const punch = Math.round(Math.sin(ph * 2) * 4.5);
    const sway = Math.sin(ph) * 6.0;
    const blink = t >= 34 && t <= 36;
    const cx = 84, cy = 84 - bounce;
    const hx = cx + 2, hy = cy - 36;

    // 1. Trailing red headband tails whipping left!
    clearLayer();
    spoly([[hx - 8, hy - 11], [hx - 30, hy - 16 + sway * 0.4], [hx - 54, hy - 6 + sway], [hx - 48, hy + 2 + sway * 0.9], [hx - 60, hy + 9 + sway * 1.1], [hx - 28, hy - 6 + sway * 0.3], [hx - 8, hy - 5]], (u, v, x, y) => sample(RED, 0.78 - v * 0.32, x, y, 0.04), 3);
    commit(hex("#4a0914"), hex("#871a2b"));

    // 2. Wide barefoot martial arts stance (grounded y=148!)
    clearLayer();
    // Front right leg stepping forward
    spoly([[cx + 4, cy + 16], [cx + 21, cy + 16], [cx + 30, 128], [cx + 15, 130]], (u, v, x, y) => sample(GI, 0.68 - u * 0.28 - v * 0.14, x, y, 0.04), 3);
    spoly([[cx + 17, 128], [cx + 28, 128], [cx + 36, 144], [cx + 18, 146]], SKIN[1], 3);
    commit(OUT_D, OUT_L);

    clearLayer();
    // Back left leg planted firm
    spoly([[cx - 21, cy + 16], [cx - 4, cy + 16], [cx - 12, 130], [cx - 28, 130]], (u, v, x, y) => sample(GI, 0.80 - u * 0.32 - v * 0.14, x, y, 0.04), 3);
    spoly([[cx - 28, 128], [cx - 14, 128], [cx - 12, 147], [cx - 34, 146]], SKIN[2], 3);
    commit(OUT_D, OUT_L);

    // 3. White karate gi torso + crisp black belt with hanging tie ends!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    // White gi flared hem
    spoly([[cx - 18, cy + 10], [cx + 19, cy + 10], [cx + 23, cy + 28], [cx - 21, cy + 28]], (u, v, x, y) => sample(GI, 0.78 - u * 0.32 - v * 0.14, x, y, 0.04), 3);
    // Upper gi V-collar chest!
    spoly([[cx - 17, cy - 16], [cx + 18, cy - 16], [cx + 18, cy + 14], [cx - 17, cy + 14]], (u, v, x, y) => sample(GI, 0.82 - u * 0.34 - v * 0.14, x, y, 0.045), 3);
    poly([[cx - 5, cy - 16], [cx + 9, cy - 16], [cx + 3, cy + 6]], (u, v, x, y) => sample(SKIN, 0.72 - u * 0.28, x, y, 0.03));
    llineIf(cx - 5, cy - 15, cx + 3, cy + 6, GI[2]);
    llineIf(cx + 8, cy - 15, cx + 3, cy + 6, GI[2]);
    // Black belt + hanging tie tails
    rbox(cx - 18, cy + 9, 37, 7, 2, (u, v, x, y) => sample(BELT, 0.65 - v * 0.35, x, y, 0.03));
    tube([[cx + 4, cy + 13], [cx - 2 + sway * 0.3, cy + 28]], u => 3.2 - u * 0.4, BELT[1], 3);
    tube([[cx + 6, cy + 13], [cx + 14 + sway * 0.4, cy + 27]], u => 3.2 - u * 0.4, BELT[2], 3);
    commit(OUT_D, OUT_L);

    // 4. Far raised fighting fist punching slightly!
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 32, cy - 14], [cx + 48 + punch, cy - 16]], u => 5.6 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.35 ? sample(GI, 0.72 - rd * 0.28, x, y, 0.03) : sample(SKIN, 0.68 - rd * 0.32, x, y, 0.03), 4);
    ell(cx + 51 + punch, cy - 16, 6.2, 5.8, (nx, ny, d2, x, y) => sample(SKIN, 0.76 - nx * 0.2 - ny * 0.25, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 5. Near bent guard fist!
    clearLayer();
    tube([[cx - 16, cy - 11], [cx - 24, cy + 5], [cx - 4, cy + 2 - punch * 0.4]], u => 6.0 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.35 ? sample(GI, 0.82 - rd * 0.3, x, y, 0.03) : sample(SKIN, 0.76 - rd * 0.32, x, y, 0.03), 4);
    ell(cx - 1, cy + 1 - punch * 0.4, 6.5, 6.0, (nx, ny, d2, x, y) => sample(SKIN, 0.80 - nx * 0.2 - ny * 0.25, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 6. Determined fighter face + spiky dark hair + crimson hachimaki headband!
    drawHeadBase(hx, hy, 10.8, 11.8, SKIN, hex("#4f281d"), hex("#824836"));
    drawEyes3Q(hx, hy, {
      iris: hex("#3d221c"), irisHi: hex("#7d4d42"), lash: OUT_D, brow: HAIR[1],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "fierce", mouth: "grin"
    });
    clearLayer();
    spoly([
      [hx - 14, hy + 2], [hx - 18, hy - 8], [hx - 12, hy - 18], [hx - 4, hy - 22],
      [hx + 2, hy - 16], [hx + 7, hy - 22], [hx + 14, hy - 13], [hx + 16, hy - 5],
      [hx + 11, hy - 7], [hx + 6, hy - 2], [hx + 1, hy - 7], [hx - 5, hy - 2], [hx - 10, hy - 5]
    ], (u, v, x, y) => sample(HAIR, 0.62 - v * 0.32, x, y, 0.04), 3);
    rbox(hx - 13, hy - 10, 26, 5, 1, (u, v, x, y) => sample(RED, 0.78 - v * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return martialartist_hi;
},
function(){
const musketeer_hi = (() => {
  // 銃士　12fps・48コマ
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


  const OUT_D = hex("#181629"), OUT_L = hex("#454873");
  const NAVY = ramp(["#111936", "#1f2b4d", "#35497d", "#5572b8"], 7);
  const BLUE = ramp(["#153673", "#2864c4", "#5a9eff", "#b8dcff"], 7);
  const PLUME = ramp(["#8ea0bf", "#c4d1e6", "#ebf2fc", "#ffffff"], 6);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e"], 6);
  const BOOT = ramp(["#331d13", "#593322", "#8a5235", "#bf784d"], 6);
  const HAIR = ramp(["#472716", "#7a4526", "#b36b3e", "#e09968"], 6);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.4);
    const sway = Math.sin(ph) * 4.5;
    const blink = t >= 22 && t <= 24;
    const cx = 88, cy = 84 + breath;
    const hx = cx + 2, hy = cy - 35;

    // 1. Tall cuffed brown leather boots (grounded y=148!)
    clearLayer();
    spoly([[cx + 6, cy + 20], [cx + 18, cy + 20], [cx + 21, 138], [cx + 9, 138]], (u, v, x, y) => sample(BOOT, 0.56 - u * 0.25, x, y, 0.04), 3);
    rbox(cx + 5, cy + 32, 16, 6, 2, BOOT[2]);
    spoly([[cx + 6, 136], [cx + 20, 136], [cx + 29, 143], [cx + 27, 148], [cx + 6, 148]], BOOT[1], 3);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([[cx - 17, cy + 20], [cx - 5, cy + 20], [cx - 6, 139], [cx - 18, 139]], (u, v, x, y) => sample(BOOT, 0.72 - u * 0.28, x, y, 0.04), 3);
    rbox(cx - 19, cy + 32, 16, 6, 2, BOOT[3]);
    spoly([[cx - 19, 137], [cx - 5, 137], [cx - 2, 144], [cx - 4, 149], [cx - 22, 149], [cx - 21, 142]], BOOT[2], 3);
    commit(OUT_D, OUT_L);

    // 2. Royal blue musketeer tabard coat with gold cross & flaring hem! (NO weapon!)
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([
      [cx - 14, cy - 16], [cx + 15, cy - 16], [cx + 18, cy + 8],
      [cx + 26 + sway * 0.3, cy + 36], [cx + 8, cy + 40], [cx - 10, cy + 40],
      [cx - 26 + sway * 0.6, cy + 35], [cx - 18, cy + 8]
    ], (u, v, x, y) => {
      if (v > 0.88) return GOLD[2];
      return sample(BLUE, 0.72 - u * 0.32 - v * 0.14 + Math.sin(u * 12) * 0.1, x, y, 0.04);
    }, 4);
    // Crisp white lace collar & gold musketeer cross on chest
    spoly([[cx - 15, cy - 16], [cx + 16, cy - 16], [cx + 13, cy - 8], [cx, cy - 5], [cx - 14, cy - 9]], PLUME[4], 3);
    rbox(cx + 1, cy - 6, 4, 17, 1, GOLD[3]);
    rbox(cx - 5, cy, 16, 4, 1, GOLD[3]);
    rbox(cx - 16, cy + 12, 33, 6, 2, BOOT[1]);
    rbox(cx - 2, cy + 11, 7, 8, 1, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 3. Gallant arms with white lace cuffs (NO weapon!)
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 24, cy + 4], [cx + 24, cy + 19]], u => 5.0 - u * 1.0, (u, rd, dx, dy, x, y) => u > 0.76 ? PLUME[3] : sample(BLUE, 0.56 - rd * 0.3, x, y, 0.04), 4);
    ell(cx + 24, cy + 21, 4.4, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 24, cy + 5], [cx - 16, cy + 18]], u => 5.2 - u * 1.0, (u, rd, dx, dy, x, y) => u > 0.76 ? PLUME[4] : sample(BLUE, 0.74 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 15, cy + 20, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Gallant face + wavy chestnut hair locks!
    drawHeadBase(hx, hy, 10.6, 11.6, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE[1], irisHi: BLUE[3], lash: OUT_D, brow: HAIR[1],
      nose: SKIN[1], eyeH: 3, mood: blink ? "blink" : "normal", mouth: "smirk"
    });
    clearLayer();
    spoly([[hx - 14, hy + 10], [hx - 14, hy - 6], [hx + 12, hy - 6], [hx + 13, hy + 4], [hx + 9, hy - 2], [hx - 6, hy - 2], [hx - 9, hy + 12]], (u, v, x, y) => sample(HAIR, 0.65 - v * 0.25, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // 5. Large sweeping white plume feather atop wide-brimmed navy hat!
    clearLayer();
    spoly([
      [hx - 6, hy - 14], [hx - 24, hy - 26 + sway * 0.3],
      [hx - 46 + sway * 0.6, hy - 22 + sway * 0.5], [hx - 48 + sway, hy - 8 + sway * 0.7],
      [hx - 30 + sway * 0.5, hy - 6], [hx - 10, hy - 8]
    ], (u, v, x, y) => sample(PLUME, 0.88 - v * 0.36 + Math.sin(u * 20) * 0.06, x, y, 0.04), 4);
    commit(hex("#4a5875"), hex("#8598bd"));

    clearLayer();
    // Hat crown
    spoly([[hx - 16, hy - 8], [hx - 14, hy - 24], [hx + 12, hy - 25], [hx + 15, hy - 8]], (u, v, x, y) => v > 0.72 ? GOLD[2] : sample(NAVY, 0.66 - u * 0.3, x, y, 0.04), 3);
    // Wide upturned cavalier brim
    spoly([[hx - 28, hy - 11], [hx - 16, hy - 6], [hx + 18, hy - 4], [hx + 27, hy - 8], [hx + 16, hy - 1], [hx - 16, hy - 2], [hx - 29, hy - 6]], (u, v, x, y) => sample(NAVY, 0.74 - u * 0.3 - v * 0.2, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return musketeer_hi;
},
function(){
const pirateapprentice_hi = (() => {
  // 海賊見習い　12fps・48コマ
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


  const OUT_D = hex("#1f131a"), OUT_L = hex("#57333e");
  const SHIRT = ramp(["#8394ad", "#b8c8df", "#e8eff9", "#ffffff"], 6);
  const NAVY = ramp(["#111e3d", "#1e3059", "#345294", "#5579c4"], 6);
  const RED = ramp(["#690e1c", "#b01b2e", "#e62e40", "#ff6d78"], 6);
  const VEST = ramp(["#3d2112", "#6b3c22", "#9e5d38", "#cf875b"], 6);
  const GOLD = ramp(["#87580d", "#d4981e", "#ffd447"], 4);
  const HAIR = ramp(["#29160e", "#4a2b1d", "#784932", "#a86b4c"], 5);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);
    const sway = Math.sin(ph) * 6.0;
    const blink = t >= 20 && t <= 22;
    const cx = 86, cy = 84 - hop;
    const hx = cx + 2, hy = cy - 35;

    // 1. Fluttering red bandana knot tails!
    clearLayer();
    spoly([[hx - 10, hy - 7], [hx - 30, hy - 10 + sway * 0.4], [hx - 54, hy + 2 + sway], [hx - 48, hy + 12 + sway * 0.9], [hx - 28, hy + 1 + sway * 0.3], [hx - 10, hy - 1]], (u, v, x, y) => sample(RED, 0.76 - v * 0.32, x, y, 0.04), 3);
    commit(hex("#4a0914"), hex("#871a2b"));

    // 2. Cropped navy pants & chunky brown boots (grounded y=148!)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 21, 134], [cx + 8, 134]], (u, v, x, y) => sample(NAVY, 0.56 - u * 0.25, x, y, 0.04), 3);
    spoly([[cx + 6, 131], [cx + 21, 131], [cx + 28, 142], [cx + 26, 148], [cx + 6, 148]], VEST[1], 3);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 135], [cx - 18, 135]], (u, v, x, y) => sample(NAVY, 0.72 - u * 0.28, x, y, 0.04), 3);
    spoly([[cx - 19, 132], [cx - 4, 132], [cx - 2, 143], [cx - 4, 149], [cx - 22, 149], [cx - 21, 142]], VEST[2], 3);
    commit(OUT_D, OUT_L);

    // 3. Far striped sleeve arm
    clearLayer();
    tube([[cx + 13, cy - 11], [cx + 24, cy + 3], [cx + 24, cy + 17]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => ((y >> 2) & 1) ? NAVY[1] : SHIRT[2], 4);
    ell(cx + 24, cy + 19, 4.4, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);

    // 4. White & navy striped shirt under open brown leather vest!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 14, cy - 15], [cx + 15, cy - 15], [cx + 17, cy + 18], [cx - 15, cy + 18]], (u, v, x, y) => {
      if (v > 0.76) return VEST[0];
      return (((y - cy) >> 2) & 1) ? sample(NAVY, 0.65 - u * 0.28, x, y, 0.03) : sample(SHIRT, 0.82 - u * 0.28, x, y, 0.03);
    }, 3);
    // Open leather vest panels!
    poly([[cx - 15, cy - 15], [cx - 3, cy - 15], [cx - 4, cy + 14], [cx - 16, cy + 14]], (u, v, x, y) => sample(VEST, 0.72 - u * 0.25, x, y, 0.04));
    poly([[cx + 5, cy - 15], [cx + 16, cy - 15], [cx + 16, cy + 14], [cx + 6, cy + 14]], (u, v, x, y) => sample(VEST, 0.56 - u * 0.22, x, y, 0.04));
    rbox(cx - 2, cy + 12, 7, 7, 1, GOLD[2]);
    commit(OUT_D, OUT_L);

    // 5. Near cheerful striped sleeve arm!
    clearLayer();
    tube([[cx - 14, cy - 10], [cx - 24, cy + 4], [cx - 16, cy + 18]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => ((y >> 2) & 1) ? NAVY[2] : SHIRT[3], 4);
    ell(cx - 15, cy + 20, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 6. Cheerful youthful face + peeking hair tufts + red pirate bandana!
    drawHeadBase(hx, hy, 10.8, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: hex("#7a421f"), irisHi: hex("#c97e42"), lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "grin"
    });
    clearLayer();
    poly([[hx - 12, hy - 3], [hx - 9, hy + 5], [hx - 6, hy - 3]], HAIR[2]);
    poly([[hx + 10, hy - 5], [hx + 13, hy + 3], [hx + 7, hy - 3]], HAIR[1]);
    // Red pirate bandana covering top of skull!
    spoly([[hx - 13, hy - 4], [hx - 13, hy - 14], [hx - 4, hy - 19], [hx + 6, hy - 18], [hx + 14, hy - 11], [hx + 14, hy - 4]], (u, v, x, y) => {
      if (v > 0.80) return RED[0];
      return sample(RED, 0.78 - u * 0.30 - v * 0.16, x, y, 0.04);
    }, 4);
    // Subtle light knot dots on bandana
    for (const [bx, by] of [[hx - 6, hy - 12], [hx + 3, hy - 13], [hx + 8, hy - 8]]) lpx(bx, by, RED[5]);
    commit(hex("#4a0914"), hex("#871a2b"));

    polishOuter(OUT_D);
    return flush();
  };
})();
return pirateapprentice_hi;
},
function(){
const travelsage_hi = (() => {
  // 旅の賢者　12fps・48コマ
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


  const OUT_D = hex("#161a2e"), OUT_L = hex("#414a75");
  const NAVY = ramp(["#111933", "#1e2c52", "#2f4680", "#4d6db5", "#7a98d9"], 8);
  const BEARD = ramp(["#7f91ad", "#b2c2db", "#e0eaf7", "#ffffff"], 7);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e"], 6);
  const SCROLL = ramp(["#4f2c12", "#7a4a24", "#b0723b", "#ebd4a4"], 6);
  const SKIN = ramp(["#bf8762", "#e0a980", "#f7cca6", "#ffe3c9"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const sway = Math.sin(ph) * 4.0;
    const blink = t >= 26 && t <= 29;
    const cx = 84, cy = 84;
    const hx = cx + 2, hy = cy - 37;

    // 1. Dark boots peeking beneath travel cloak (grounded y=148)
    clearLayer();
    rbox(cx - 12, 138, 13, 10, 3, SCROLL[1]);
    rbox(cx + 4, 138, 13, 10, 3, SCROLL[0]);
    commit(OUT_D, OUT_L);

    // 2. Deep navy travel cloak swaying gently at hem! (NO staff!)
    clearLayer();
    spoly([
      [cx - 16, cy - 18], [cx + 16, cy - 18], [cx + 22, cy + 12],
      [cx + 26 + sway * 0.4, cy + 56], [cx + 8 + sway * 0.5, cy + 60],
      [cx - 14 + sway * 0.7, cy + 59], [cx - 29 + sway, cy + 54],
      [cx - 22, cy + 12]
    ], (u, v, x, y) => {
      if (v > 0.90) return GOLD[2];
      return sample(NAVY, 0.66 - u * 0.30 - v * 0.16 + Math.sin(u * 11) * 0.12, x, y, 0.045);
    }, 4);
    // Draped shoulder mantle & gold clasp
    spoly([[cx - 20, cy - 19], [cx + 19, cy - 19], [cx + 23, cy - 4], [cx, cy + 4], [cx - 24, cy - 4]], (u, v, x, y) => v > 0.80 ? GOLD[2] : sample(NAVY, 0.74 - u * 0.28, x, y, 0.04), 3);
    ell(cx + 3, cy - 6, 4.2, 4.2, GOLD[3]);
    commit(OUT_D, OUT_L);

    // 3. Ancient rolled brown scroll tucked snugly under arm!
    clearLayer();
    cap(cx + 8, cy + 6, cx + 32, cy - 2, 7.2, 7.2, (u, rd, dx, dy, x, y) => {
      if (u > 0.44 && u < 0.56) return GOLD[3];
      return sample(SCROLL, 0.68 - rd * 0.35, x, y, 0.04);
    });
    ell(cx + 32, cy - 2, 4.2, 6.8, SCROLL[5]);
    commit(hex("#361c0b"), hex("#6b3c1b"));

    // 4. Arm hugging scroll
    clearLayer();
    tube([[cx - 14, cy - 10], [cx - 14, cy + 8], [cx + 14, cy + 4]], u => 6.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.72 - rd * 0.3, x, y, 0.04), 4);
    ell(cx + 16, cy + 4, 4.6, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);

    // 5. Wise elderly head + fluffy white hair + long swaying white beard!
    clearLayer();
    spoly([[hx - 15, hy - 8], [hx + 12, hy - 12], [hx + 14, hy + 8], [hx - 16, hy + 12], [hx - 20, hy]], (u, v, x, y) => sample(BEARD, 0.76 - v * 0.28, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    drawHeadBase(hx, hy, 10.6, 11.4, SKIN, hex("#593326"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: hex("#3b5278"), irisHi: hex("#8bb2e8"), lash: OUT_D, brow: BEARD[4],
      blush: hex("#e89a90"), nose: SKIN[0], eyeH: 3, mood: blink ? "closed" : "calm", mouth: "none"
    });
    // Fluffy white scholar crown hair
    clearLayer();
    spoly([[hx - 14, hy + 2], [hx - 14, hy - 10], [hx - 7, hy - 18], [hx + 4, hy - 18], [hx + 13, hy - 12], [hx + 13, hy - 4], [hx + 6, hy - 9], [hx - 4, hy - 9], [hx - 10, hy + 2]], (u, v, x, y) => sample(BEARD, 0.84 - v * 0.26, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    // Long flowing white beard & mustache arch (clear of rosy cheeks & nose!)
    clearLayer();
    spoly([
      [hx - 6, hy + 9], [hx + 10, hy + 9], [hx + 10 + sway * 0.4, cy - 8],
      [hx + 2 + sway * 0.8, cy + 5], [hx - 6 + sway * 0.5, cy - 7]
    ], (u, v, x, y) => sample(BEARD, 0.86 - u * 0.28 - v * 0.16 + Math.sin(u * 14) * 0.08, x, y, 0.04), 4);
    spoly([[hx - 4, hy + 9], [hx + 3, hy + 7], [hx + 11, hy + 9], [hx + 8, hy + 12], [hx + 3, hy + 10], [hx - 3, hy + 12]], BEARD[6], 3);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return travelsage_hi;
},
function(){
const innkeeper_hi = (() => {
  // 宿屋の主人　12fps・48コマ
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


  const OUT_D = hex("#261614"), OUT_L = hex("#613a2d");
  const SHIRT = ramp(["#8ea0bd", "#c2d0e6", "#eef3fa", "#ffffff"], 6);
  const VEST = ramp(["#381f12", "#5c331e", "#8f5230", "#c27748"], 6);
  const PANTS = ramp(["#291810", "#4f301f", "#7d4d32"], 4);
  const HAIR = ramp(["#29160e", "#4d2c1b", "#7a492e", "#a86b4a"], 5);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const wave = Math.sin(ph * 2) * 8.0;
    const sway = Math.sin(ph) * 3.0;
    const blink = t >= 18 && t <= 20;
    const cx = 82, cy = 84;
    const hx = cx + 1, hy = cy - 36;

    // 1. Sturdy trousers & brown shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 4, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 7, 138]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.04), 3);
    rbox(cx + 5, 136, 22, 12, 3, VEST[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 3, cy + 16], [cx - 4, 139], [cx - 18, 139]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.04), 3);
    rbox(cx - 20, 137, 23, 12, 3, VEST[1]);
    commit(OUT_D, OUT_L);

    // 2. Waving welcome far arm!
    clearLayer();
    tube([[cx + 14, cy - 11], [cx + 29, cy - 16 + wave * 0.3], [cx + 40, cy - 30 + wave]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.4 ? sample(SHIRT, 0.78 - rd * 0.28, x, y, 0.03) : sample(SKIN, 0.70 - rd * 0.3, x, y, 0.03), 4);
    ell(cx + 41, cy - 33 + wave, 5.0, 5.6, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 3. White shirt + brown vest + swaying white waist apron!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 16, cy - 16], [cx + 17, cy - 16], [cx + 19, cy + 14], [cx - 17, cy + 14]], (u, v, x, y) => sample(VEST, 0.72 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    // White shirt V front & sleeves collar
    poly([[cx - 4, cy - 16], [cx + 8, cy - 16], [cx + 2, cy + 1]], SHIRT[5]);
    lpxR(cx + 2, cy + 4, VEST[5]); lpxR(cx + 2, cy + 9, VEST[5]);
    // White waist apron swaying slightly
    spoly([[cx - 17, cy + 10], [cx + 19, cy + 10], [cx + 23 + sway * 0.4, cy + 40], [cx - 21 + sway * 0.7, cy + 39]], (u, v, x, y) => sample(SHIRT, 0.84 - u * 0.28 - v * 0.12 + Math.sin(u * 10) * 0.08, x, y, 0.035), 3);
    rbox(cx + 2, cy + 20, 12, 10, 2, SHIRT[2]);
    commit(OUT_D, OUT_L);

    // 4. Near relaxed arm
    clearLayer();
    tube([[cx - 15, cy - 10], [cx - 24, cy + 6], [cx - 17, cy + 18]], u => 5.4 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.42 ? sample(SHIRT, 0.84 - rd * 0.28, x, y, 0.03) : sample(SKIN, 0.76 - rd * 0.3, x, y, 0.03), 4);
    ell(cx - 16, cy + 20, 4.6, 4.4, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Friendly warm face & neat brown hair
    drawHeadBase(hx, hy, 10.8, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[2], irisHi: HAIR[4], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "grin"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 8, hy - 16], [hx + 3, hy - 17], [hx + 12, hy - 12], [hx + 13, hy - 4], [hx + 9, hy - 8], [hx + 2, hy - 6], [hx - 6, hy - 8], [hx - 10, hy + 2]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.26, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return innkeeper_hi;
},
function(){
const weaponshopkeeper_hi = (() => {
  // 武器屋の店主　12fps・48コマ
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


  const OUT_D = hex("#1f1311"), OUT_L = hex("#573528");
  const APRON = ramp(["#331a0d", "#593018", "#8c4e2a", "#c27546"], 6);
  const PANTS = ramp(["#21252e", "#3b4252", "#5d667d"], 4);
  const HACH = ramp(["#94a4bd", "#ccd8eb", "#f2f6fc", "#ffffff"], 5);
  const HAIR = ramp(["#1e110c", "#382218", "#5e3c2c"], 4);
  const SKIN = ramp(["#a86643", "#c78358", "#f2b88f", "#ffd9bd"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const nod = Math.round(Math.max(0, Math.sin(ph * 2)) * 3.5);
    const sway = Math.sin(ph * 2) * 4.0;
    const blink = t >= 30 && t <= 32;
    const cx = 86, cy = 82;
    const hx = cx + 2, hy = cy - 35 + nod;

    // 1. White twisted hachimaki headband tails hopping behind!
    clearLayer();
    spoly([[hx - 10, hy - 8], [hx - 28, hy - 14 - sway * 0.5], [hx - 48, hy - 6 - sway], [hx - 43, hy + 2 - sway * 0.8], [hx - 26, hy - 5 - sway * 0.3], [hx - 10, hy - 2]], (u, v, x, y) => sample(HACH, 0.84 - v * 0.3, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    // 2. Sturdy heavy boots & dark trousers (grounded y=148)
    clearLayer();
    spoly([[cx + 6, cy + 16], [cx + 22, cy + 16], [cx + 23, 138], [cx + 8, 138]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.04), 3);
    rbox(cx + 6, 136, 25, 12, 3, APRON[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 21, cy + 16], [cx - 5, cy + 16], [cx - 6, 139], [cx - 22, 139]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.04), 3);
    rbox(cx - 24, 137, 26, 12, 3, APRON[1]);
    commit(OUT_D, OUT_L);

    // 3. Broad muscular bare torso & thick brown leather apron!
    clearLayer();
    rbox(hx - 5, hy + 10, 10, 10, 2, SKIN[2]);
    spoly([[cx - 23, cy - 18], [cx + 24, cy - 18], [cx + 25, cy + 16], [cx - 24, cy + 16]], (u, v, x, y) => sample(SKIN, 0.72 - u * 0.32 - v * 0.14, x, y, 0.04), 3);
    // Thick brown leather apron front + shoulder straps + rivets
    spoly([[cx - 19, cy - 4], [cx + 20, cy - 4], [cx + 24, cy + 40], [cx - 22, cy + 40]], (u, v, x, y) => sample(APRON, 0.72 - u * 0.3 - v * 0.16, x, y, 0.04), 3);
    rbox(cx - 15, cy - 18, 6, 16, 1, APRON[1]);
    rbox(cx + 10, cy - 18, 6, 16, 1, APRON[1]);
    lpxR(cx - 12, cy - 4, HACH[3]); lpxR(cx + 13, cy - 4, HACH[3]);
    commit(OUT_D, OUT_L);

    // 4. Muscular crossed arms right over chest!
    clearLayer();
    ell(cx - 24, cy - 9, 10.5, 9.5, (nx, ny, d2, x, y) => sample(SKIN, 0.78 - nx * 0.25 - ny * 0.25, x, y, 0.04));
    ell(cx + 24, cy - 9, 10.0, 9.2, (nx, ny, d2, x, y) => sample(SKIN, 0.62 - nx * 0.25 - ny * 0.25, x, y, 0.04));
    tube([[cx + 25, cy - 6], [cx + 24, cy + 7], [cx - 12, cy + 5]], u => 6.8 - u * 0.4, (u, rd, dx, dy, x, y) => sample(SKIN, 0.66 - rd * 0.32, x, y, 0.04), 4);
    tube([[cx - 25, cy - 5], [cx - 24, cy + 9], [cx + 12, cy + 8]], u => 7.2 - u * 0.4, (u, rd, dx, dy, x, y) => sample(SKIN, 0.80 - rd * 0.32, x, y, 0.04), 4);
    ell(cx + 15, cy + 7, 5.8, 5.4, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Hearty grinning face + white twisted hachimaki headband!
    drawHeadBase(hx, hy, 11.4, 12.0, SKIN, hex("#4f281d"), hex("#824836"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[1], irisHi: HAIR[2], lash: OUT_D, brow: HAIR[0],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "happy", mouth: "grin"
    });
    clearLayer();
    spoly([[hx - 14, hy + 2], [hx - 16, hy - 9], [hx - 10, hy - 18], [hx + 1, hy - 20], [hx + 12, hy - 15], [hx + 15, hy - 6], [hx + 11, hy - 8], [hx - 10, hy - 8]], (u, v, x, y) => sample(HAIR, 0.65 - v * 0.3, x, y, 0.04), 3);
    rbox(hx - 14, hy - 10, 28, 6, 2, (u, v, x, y) => sample(HACH, 0.84 - v * 0.25 + (Math.sin(x * 0.8) > 0.3 ? 0.1 : -0.1), x, y, 0.03));
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return weaponshopkeeper_hi;
},
function(){
const princess_hi = (() => {
  // お姫様　12fps・48コマ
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


  const OUT_D = hex("#361529"), OUT_L = hex("#7d385c");
  const PINK = ramp(["#781f47", "#b8326a", "#f06299", "#ff9ec2", "#ffd9e8"], 8);
  const GOLD = ramp(["#7a4a0e", "#c98820", "#f5be49", "#ffe070", "#fff7b8"], 7);
  const BLUE = hex("#3d85e0"), BLUEHI = hex("#82c0ff");
  const SKIN = ramp(["#cf9170", "#ebb89a", "#ffe0c4", "#fff2e6"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const curtsy = Math.max(0, Math.sin(ph));
    const dip = Math.round(curtsy * 5.0);
    const spread = Math.round(curtsy * 7.0);
    const sway = Math.sin(ph) * 4.5;
    const blink = t >= 12 && t <= 14;
    const cx = 84, cy = 84 + dip;
    const hx = cx + 1, hy = cy - 40;

    // 1. Long flowing golden hair trailing behind!
    clearLayer();
    spoly([[hx - 14, hy - 8], [hx + 11, hy - 8], [hx + 15, hy + 20], [hx + 4, hy + 22], [hx - 8 - sway * 0.5, hy + 42], [hx - 24 - sway, hy + 34], [hx - 26 - sway * 0.7, hy + 10]], (u, v, x, y) => sample(GOLD, 0.78 - v * 0.25 + (1 - u) * 0.12, x, y, 0.045), 4);
    commit(hex("#59370e"), hex("#99621d"));

    // 2. Small pink slippers peeking below gown (grounded y=148)
    clearLayer();
    ell(cx - 10, 145, 7.5, 4.0, PINK[2]);
    ell(cx + 10, 145, 7.5, 4.0, PINK[1]);
    commit(OUT_D, OUT_L);

    // 3. Fluffy layered wide pink royal ballgown dress (flares outward on curtsy!)
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    // White heart neckline bodice + puffy sleeves
    spoly([[cx - 11, cy - 16], [cx + 12, cy - 16], [cx + 11, cy + 2], [cx - 10, cy + 2]], (u, v, x, y) => v < 0.24 ? WHITE : sample(PINK, 0.76 - u * 0.3, x, y, 0.04), 3);
    // Wide layered ballgown skirt!
    spoly([
      [cx - 11, cy], [cx + 12, cy], [cx + 38 + spread, cy + 44],
      [cx + 32 + spread, cy + 56], [cx + 12, cy + 52], [cx, cy + 58],
      [cx - 14, cy + 52], [cx - 32 - spread, cy + 56], [cx - 38 - spread, cy + 44]
    ], (u, v, x, y) => {
      if (v > 0.87) return sample(PINK, 0.92 - u * 0.2, x, y, 0.02);
      return sample(PINK, 0.76 - u * 0.28 - v * 0.14 + Math.sin(u * 14) * 0.12, x, y, 0.045);
    }, 5);
    // Gold waist sash
    rbox(cx - 12, cy - 1, 25, 6, 2, GOLD[4]);
    commit(OUT_D, OUT_L);

    // 4. Both graceful arms lifting skirt edges to curtsy!
    clearLayer();
    tube([[cx + 10, cy - 13], [cx + 22, cy - 2], [cx + 28 + spread * 0.6, cy + 16]], u => 4.2 - u * 1.0, (u, rd, dx, dy, x, y) => u < 0.35 ? PINK[5] : sample(SKIN, 0.70 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 29 + spread * 0.6, cy + 18, 3.8, 3.4, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 10, cy - 13], [cx - 23, cy - 1], [cx - 28 - spread * 0.6, cy + 16]], u => 4.4 - u * 1.0, (u, rd, dx, dy, x, y) => u < 0.35 ? PINK[6] : sample(SKIN, 0.78 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 29 - spread * 0.6, cy + 18, 3.8, 3.4, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Sweet royal face + golden bangs + sparkling gold tiara!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE, irisHi: BLUEHI, lash: OUT_D, brow: GOLD[1],
      blush: hex("#f79eb8"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 5], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => {
      let lv = 0.72 - v * 0.24;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.96;
      return sample(GOLD, lv, x, y, 0.04);
    }, 4);
    // Sparkling gold tiara on crown!
    poly([[hx - 9, hy - 12], [hx - 7, hy - 21], [hx - 2, hy - 16], [hx + 2, hy - 25], [hx + 6, hy - 16], [hx + 10, hy - 20], [hx + 9, hy - 12]], GOLD[4]);
    ell(hx + 2, hy - 18, 2.0, 2.4, PINK[3]);
    commit(hex("#59370e"), hex("#99621d"));

    polishOuter(OUT_D);
    return flush();
  };
})();
return princess_hi;
},
function(){
const prince_hi = (() => {
  // 王子　12fps・48コマ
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


  const OUT_D = hex("#18152b"), OUT_L = hex("#453e70");
  const NAVY = ramp(["#111936", "#1e2c52", "#2f498a", "#5578c7"], 7);
  const WHITE_B = ramp(["#8ea0bd", "#c2d0e6", "#ebf2fc", "#ffffff"], 6);
  const RED = ramp(["#5e0e1e", "#991a2e", "#e02c42", "#ff7078"], 7);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e", "#fff7b8"], 7);
  const HAIR = ramp(["#261811", "#422c1f", "#785038", "#ab7854"], 6);
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.4);
    const sway = Math.sin(ph) * 5.5;
    const blink = t >= 26 && t <= 28;
    const cx = 88, cy = 82 + breath;
    const hx = cx + 2, hy = cy - 38;

    // 1. Red single-shoulder royal cape billowing left!
    clearLayer();
    spoly([
      [cx - 8, cy - 16], [cx - 2, cy - 16], [cx - 2, cy + 44],
      [cx - 28 + sway * 0.5, cy + 52], [cx - 52 + sway, cy + 44],
      [cx - 46 + sway * 0.6, cy + 6]
    ], (u, v, x, y) => (v > 0.90) ? GOLD[3] : sample(RED, 0.72 - u * 0.32 - v * 0.16, x, y, 0.045), 4);
    commit(hex("#3d0814"), hex("#78182d"));

    // 2. Crisp white tall royal boots (grounded y=148, NO sword!)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(WHITE_B, 0.66 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 22, 12, 3, (u, v, x, y) => sample(WHITE_B, 0.72 - v * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(WHITE_B, 0.80 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 23, 12, 3, (u, v, x, y) => sample(WHITE_B, 0.84 - v * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 3. Navy & gold royal tunic + diagonal gold sash!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 15, cy - 16], [cx + 15, cy - 16], [cx + 20, cy + 28], [cx - 19, cy + 28]], (u, v, x, y) => {
      if (v > 0.88) return GOLD[3];
      return sample(NAVY, 0.68 - u * 0.3 - v * 0.14, x, y, 0.04);
    }, 3);
    // Diagonal royal gold sash
    llineIf(cx + 12, cy - 15, cx - 12, cy + 10, GOLD[3]);
    llineIf(cx + 14, cy - 15, cx - 10, cy + 10, GOLD[4]);
    llineIf(cx - 12, cy - 14, cx + 13, cy - 14, GOLD[4]);
    rbox(cx - 15, cy + 10, 31, 5, 1, GOLD[2]);
    commit(OUT_D, OUT_L);

    // 4. Arms & gold cape clasp + shoulder epaulets (NO sword!)
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 22, cy + 4], [cx + 22, cy + 20]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => sample(NAVY, 0.56 - rd * 0.28, x, y, 0.04), 4);
    ell(cx + 22, cy + 22, 4.4, 4.2, SKIN[2]);
    rbox(cx + 10, cy - 17, 10, 5, 2, GOLD[3]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 15, cy - 11], [cx - 23, cy + 5], [cx - 16, cy + 20]], u => 5.0 - u * 0.9, (u, rd, dx, dy, x, y) => sample(NAVY, 0.72 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    rbox(cx - 20, cy - 17, 11, 5, 2, GOLD[4]);
    ell(cx - 9, cy - 14, 3.6, 3.6, RED[3]);
    commit(OUT_D, OUT_L);

    // 5. Gallant face + thin gold circlet crown!
    drawHeadBase(hx, hy, 10.6, 11.6, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: NAVY[3], irisHi: hex("#8cb8ff"), lash: OUT_D, brow: HAIR[1],
      nose: SKIN[1], eyeH: 3, mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 8, hy - 16], [hx + 3, hy - 17], [hx + 12, hy - 12], [hx + 13, hy - 4], [hx + 10, hy - 8], [hx + 4, hy - 3], [hx - 2, hy - 8], [hx - 7, hy - 2], [hx - 10, hy + 2]], (u, v, x, y) => {
      let lv = 0.66 - v * 0.25;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.90;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    // Thin regal gold crown!
    poly([[hx - 10, hy - 12], [hx - 10, hy - 21], [hx - 4, hy - 16], [hx + 1, hy - 24], [hx + 6, hy - 16], [hx + 11, hy - 20], [hx + 11, hy - 12]], GOLD[4]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return prince_hi;
},
function(){
const cleric_hi = (() => {
  // 僧侶　12fps・48コマ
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


  const OUT_D = hex("#261c24"), OUT_L = hex("#614b57");
  const ROBE = ramp(["#8ea0bd", "#c2d0e6", "#eef3fa", "#ffffff"], 7);
  const GOLD = ramp(["#75480c", "#bf8017", "#ebb026", "#ffdc5e"], 6);
  const HAIR = ramp(["#472e18", "#7a5230", "#b37e4c", "#e0ad78"], 6);
  const BLUE = hex("#4088db");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const pray = Math.sin(ph) * 2.5;
    const eyesClosed = t >= 10 && t <= 26;
    const cx = 82, cy = 84 + Math.round(pray * 0.5);
    const hx = cx + 2, hy = cy - 38;

    // 1. White hood draped behind shoulders!
    clearLayer();
    spoly([[hx - 18, hy - 4], [hx - 8, hy - 10], [hx + 6, hy - 2], [cx - 10, cy - 2], [cx - 26, cy - 4]], (u, v, x, y) => sample(ROBE, 0.72 - u * 0.25, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // 2. Small boots peeking clearly below vestments (grounded y=148)
    clearLayer();
    rbox(cx - 12, 138, 12, 11, 3, HAIR[1]);
    rbox(cx + 4, 138, 12, 11, 3, HAIR[0]);
    commit(OUT_D, OUT_L);

    // 3. Long white & gold vestments with center gold cross stole!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 14, cy - 16], [cx + 14, cy - 16], [cx + 22, cy + 54], [cx - 22, cy + 54]], (u, v, x, y) => {
      if (v > 0.90) return GOLD[2];
      if (u > 0.42 && u < 0.58) return GOLD[3];
      return sample(ROBE, 0.84 - u * 0.26 - v * 0.14 + Math.sin(u * 12) * 0.08, x, y, 0.04);
    }, 4);
    rbox(cx + 1, cy - 8, 3, 20, 1, ROBE[5]);
    rbox(cx - 5, cy - 2, 15, 3, 1, ROBE[5]);
    commit(OUT_D, OUT_L);

    // 4. Both draped sleeves meeting quietly in prayer at chest!
    clearLayer();
    tube([[cx + 13, cy - 10], [cx + 20, cy + 4], [cx + 12, cy + 1 - pray * 0.4]], u => 5.6 + u * 1.6, (u, rd, dx, dy, x, y) => sample(ROBE, 0.72 - rd * 0.28, x, y, 0.04), 4);
    tube([[cx - 13, cy - 10], [cx - 18, cy + 6], [cx + 4, cy + 2 - pray * 0.4]], u => 5.8 + u * 1.8, (u, rd, dx, dy, x, y) => sample(ROBE, 0.84 - rd * 0.28, x, y, 0.04), 4);
    // Quietly clasped praying hands
    ell(cx + 10, cy + 1 - pray * 0.4, 4.6, 5.2, SKIN[3]);
    llineIf(cx + 10, cy - 3 - pray * 0.4, cx + 10, cy + 5 - pray * 0.4, SKIN[1]);
    commit(OUT_D, OUT_L);

    // 5. Gentle serene face + warm brown bob hair + golden clip!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: BLUE, irisHi: hex("#82c4ff"), lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: eyesClosed ? "closed" : "calm", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 14, hy + 10], [hx - 14, hy - 9], [hx - 7, hy - 17], [hx + 5, hy - 17], [hx + 13, hy - 11], [hx + 14, hy - 2], [hx + 11, hy + 4], [hx + 7, hy - 7], [hx + 1, hy - 4], [hx - 5, hy - 8], [hx - 9, hy + 10]], (u, v, x, y) => {
      let lv = 0.68 - v * 0.24;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.90;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    rbox(hx - 11, hy - 2, 5, 3, 1, GOLD[4]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return cleric_hi;
}
]);
