window.pixelBatch("2451-hi",[
function(){
const succubus_hi = (() => {
  // サキュバス　12fps・48コマ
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


  const OUT_D = hex("#1d0f28"), OUT_L = hex("#4d2d66");
  const OUT_W = hex("#261233");
  const SKIN = ramp(["#be709c", "#dc94ba", "#f0b8d6", "#fad0e6", "#ffebf5"], 7);
  const HAIR = ramp(["#1e112e", "#2d1a45", "#432568", "#5f3691", "#8552bd", "#b788e6", "#dfc4ff"], 9);
  const DRESS = ramp(["#180d24", "#28153b", "#3f225c", "#5a3280", "#7c4aa8"], 7);
  const WING = ramp(["#2c1442", "#472069", "#693296", "#914ec4", "#bd7ee8", "#e2baff"], 8);
  const HORN = ramp(["#291636", "#46295c", "#6c4885", "#9d76b8", "#d2b6eb"], 6);
  const GOLD = ramp(["#7a4610", "#b87314", "#e6a422", "#ffd24a", "#fff3a6"], 6);
  const HEART = ramp(["#7a1036", "#ba1d54", "#e83a76", "#ff70a0", "#ffc2d8"], 7);
  const IRIS = hex("#d92b6e"), IRISHI = hex("#ff88b8"), BLUSH = hex("#f08cb8");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.round(Math.sin(ph) * 4.5);
    const flap = Math.sin(ph * 2) * 8.5;
    const tailWag = Math.sin(ph) * 7.5;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const cx = 88, cy = 78 + bob;
    const hx = cx + 1, hy = cy - 34;

    // 1. Far bat wing (right side peeking behind body)
    clearLayer();
    const fw = flap * 0.72;
    spoly([
      [cx + 6, cy - 12],
      [cx + 26, cy - 32 - fw * 0.5],
      [cx + 50, cy - 42 - fw],
      [cx + 58, cy - 26 - fw * 0.8],
      [cx + 46, cy - 18 - fw * 0.3],
      [cx + 44, cy - 4 - fw * 0.2],
      [cx + 30, cy - 9],
      [cx + 22, cy + 5],
      [cx + 9, cy + 1]
    ], (u, v, x, y) => sample(WING, 0.22 + (1 - v) * 0.34 - u * 0.14, x, y, 0.05), 5);
    tube([[cx + 6, cy - 12], [cx + 26, cy - 32 - fw * 0.5], [cx + 50, cy - 42 - fw]], u => 3.2 - u * 1.9, (u, rd) => sample(WING, 0.62 - rd * 0.3, u * 10 | 0, 1, 0));
    llineIf(cx + 27, cy - 29 - fw * 0.5, cx + 44, cy - 5 - fw * 0.2, WING[1]);
    llineIf(cx + 18, cy - 20 - fw * 0.25, cx + 22, cy + 4, WING[1]);
    commit(OUT_W, OUT_L);

    // 2. Long curling devil tail with crimson heart tip (sweeps cleanly clear of wing)
    clearLayer();
    const tpts = [
      [cx - 5, cy + 18],
      [cx - 26, cy + 40 + tailWag * 0.25],
      [cx - 54, cy + 38 + tailWag * 0.65],
      [cx - 63, cy + 15 + tailWag * 0.9],
      [cx - 56, cy - 2 + tailWag]
    ];
    tube(tpts, u => 3.2 - u * 1.4, (u, rd, dx, dy, x, y) => {
      const lv = 0.58 - (dy / 3.5) * 0.35 - rd * 0.22;
      return sample(DRESS, lv, x, y, 0.04);
    }, 6);
    commit(OUT_D, OUT_L);
    // Heart spade tip clearly visible on left
    clearLayer();
    const tx = cx - 55, ty = cy - 7 + tailWag;
    spoly([
      [tx, ty + 11], [tx - 9, ty + 1], [tx - 10, ty - 5], [tx - 5, ty - 8],
      [tx, ty - 4], [tx + 5, ty - 8], [tx + 10, ty - 5], [tx + 9, ty + 1]
    ], (u, v, x, y) => {
      let lv = 0.72 - u * 0.28 - v * 0.36;
      if (u < 0.36 && v < 0.38) lv += 0.25;
      return sample(HEART, lv, x, y, 0.04);
    }, 5);
    lpxR(tx - 4, ty - 3, WHITE); lpxR(tx - 3, ty - 4, HEART[6]);
    commit(hex("#4a0922"), hex("#8c1e46"));

    // 3. Near wide dramatic purple bat wing
    clearLayer();
    const nw = flap;
    spoly([
      [cx - 7, cy - 10],
      [cx - 26, cy - 36 - nw * 0.6],
      [cx - 60, cy - 48 - nw],
      [cx - 64, cy - 26 - nw * 0.85],
      [cx - 52, cy - 24 - nw * 0.55],
      [cx - 48, cy - 2 - nw * 0.25],
      [cx - 35, cy - 10],
      [cx - 28, cy + 12],
      [cx - 17, cy + 3],
      [cx - 9, cy + 6]
    ], (u, v, x, y) => {
      let lv = 0.64 - v * 0.42 + (1 - u) * 0.14;
      if (v > 0.72) lv -= 0.18;
      return sample(WING, lv, x, y, 0.055);
    }, 5);
    // Crisp dark wing membrane rib veins
    llineIf(cx - 28, cy - 34 - nw * 0.6, cx - 48, cy - 4 - nw * 0.25, WING[0]);
    llineIf(cx - 22, cy - 26 - nw * 0.4, cx - 28, cy + 11, WING[0]);
    llineIf(cx - 14, cy - 16 - nw * 0.2, cx - 17, cy + 2, WING[1]);
    // Leading bone arm & thumb claw
    tube([[cx - 6, cy - 11], [cx - 27, cy - 36 - nw * 0.6], [cx - 60, cy - 48 - nw]], u => 4.2 - u * 2.5, (u, rd, dx, dy, x, y) => sample(WING, 0.78 - rd * 0.42 - u * 0.1, x, y, 0.04));
    poly([[cx - 28, cy - 38 - nw * 0.6], [cx - 24, cy - 47 - nw * 0.65], [cx - 21, cy - 35 - nw * 0.6]], HORN[4]);
    commit(OUT_W, OUT_L);

    // 4. Floating graceful legs & thigh-high black-purple boots
    // Far leg (slightly forward & bent)
    clearLayer();
    tube([[cx + 4, cy + 18], [cx + 15, cy + 34], [cx + 9, cy + 50]], u => 5.6 - u * 2.2, (u, rd, dx, dy, x, y) => {
      return sample(u > 0.44 ? DRESS : SKIN, 0.56 - (dx / 6) * 0.34, x, y, 0.04);
    }, 5);
    // Far boot foot pointed gracefully down-right
    spoly([[cx + 5, cy + 46], [cx + 14, cy + 46], [cx + 17, cy + 57], [cx + 12, cy + 62], [cx + 4, cy + 55]], (u, v, x, y) => sample(DRESS, 0.52 - v * 0.32 - u * 0.15, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    // Near leg (bent elegantly)
    clearLayer();
    tube([[cx - 5, cy + 18], [cx + 2, cy + 37], [cx - 9, cy + 54]], u => 6.4 - u * 2.4, (u, rd, dx, dy, x, y) => {
      if (u > 0.36 && u < 0.42) return GOLD[3];
      return sample(u >= 0.42 ? DRESS : SKIN, 0.68 - (dx / 6.5) * 0.36, x, y, 0.045);
    }, 5);
    spoly([[cx - 13, cy + 50], [cx - 4, cy + 50], [cx - 5, cy + 64], [cx - 12, cy + 66], [cx - 15, cy + 57]], (u, v, x, y) => sample(DRESS, 0.64 - u * 0.35 - v * 0.25, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // 5. Flowing dark-purple back hair
    clearLayer();
    const hsw = Math.sin(ph - 0.5) * 4;
    spoly([
      [hx - 14, hy - 8], [hx + 12, hy - 8], [hx + 16, hy + 14],
      [hx + 11, hy + 26], [hx + 3 + hsw * 0.4, hy + 18],
      [hx - 4 + hsw * 0.6, hy + 30], [hx - 14 + hsw, hy + 25],
      [hx - 23 + hsw * 0.7, hy + 18], [hx - 19, hy + 4]
    ], (u, v, x, y) => {
      let lv = 0.46 - v * 0.28 + (1 - u) * 0.16;
      return sample(HAIR, lv, x, y, 0.05);
    }, 5);
    commit(OUT_D, OUT_L);

    // 6. Far slim arm
    clearLayer();
    tube([[cx + 9, cy - 11], [cx + 21, cy + 2], [cx + 27, cy + 9]], u => 3.5 - u * 1.1, (u, rd, dx, dy, x, y) => sample(u > 0.6 ? DRESS : SKIN, 0.54 - (dy / 4) * 0.3, x, y, 0.04), 4);
    ell(cx + 28, cy + 10, 3.0, 2.5, SKIN[2]);
    commit(OUT_D, OUT_L);

    // 7. Fitted black-purple corset gown with flared scalloped skirt & gold trim
    clearLayer();
    // Neck
    rbox(hx - 4, hy + 10, 8, 9, 2, (u, v) => v < 0.35 ? SKIN[1] : SKIN[3]);
    // Gown bodice & flaring skirt
    spoly([
      [cx - 8, cy - 13], [cx + 9, cy - 13], [cx + 12, cy - 4],
      [cx + 8, cy + 6], [cx + 19, cy + 23], [cx + 11, cy + 27],
      [cx + 4, cy + 23], [cx - 3, cy + 28], [cx - 12, cy + 24],
      [cx - 19, cy + 21], [cx - 9, cy + 5], [cx - 11, cy - 5]
    ], (u, v, x, y) => {
      if (v < 0.24 && u > 0.28 && u < 0.72) return sample(SKIN, 0.66 - u * 0.2, x, y, 0.03);
      const fold = Math.sin((u - 0.5) * 14) * (v > 0.45 ? 0.14 : 0.04);
      return sample(DRESS, 0.58 - u * 0.34 - v * 0.12 + fold, x, y, 0.05);
    }, 5);
    // Crisp scalloped gold hem ribbon following skirt bottom curve
    llineIf(cx - 18, cy + 20, cx - 12, cy + 23, GOLD[3]);
    llineIf(cx - 12, cy + 23, cx - 3, cy + 27, GOLD[4]);
    llineIf(cx - 3, cy + 27, cx + 4, cy + 22, GOLD[3]);
    llineIf(cx + 4, cy + 22, cx + 11, cy + 26, GOLD[2]);
    llineIf(cx + 11, cy + 26, cx + 18, cy + 22, GOLD[1]);
    llineIf(cx - 17, cy + 19, cx - 11, cy + 22, GOLD[2]);
    llineIf(cx - 3, cy + 26, cx + 4, cy + 21, GOLD[2]);
    llineIf(cx + 4, cy + 21, cx + 11, cy + 25, GOLD[1]);
    // Gold corset lace & crimson heart brooch
    llineIf(cx - 2, cy - 5, cx + 6, cy - 5, GOLD[3]);
    llineIf(cx - 1, cy - 1, cx + 5, cy - 1, GOLD[2]);
    llineIf(cx, cy + 3, cx + 4, cy + 3, GOLD[3]);
    ell(cx + 3, cy - 7, 3.0, 2.7, HEART[3]);
    lpxR(cx + 2, cy - 8, WHITE);
    commit(OUT_D, OUT_L);

    // 8. Near arm poised cheekily near hip
    clearLayer();
    tube([[cx - 9, cy - 10], [cx - 18, cy + 2], [cx - 12, cy + 12]], u => 3.8 - u * 1.1, (u, rd, dx, dy, x, y) => {
      return sample(u > 0.52 ? DRESS : SKIN, 0.68 - (dx / 4) * 0.32, x, y, 0.04);
    }, 4);
    ell(cx - 11, cy + 13, 3.0, 2.6, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 9. Curved ridged demon horns
    clearLayer();
    tube([[hx - 8, hy - 11], [hx - 16, hy - 22], [hx - 11, hy - 31]], u => 4.2 * (1 - u * 0.78), (u, rd, dx, dy, x, y) => {
      const band = Math.sin(u * 20) > 0.5 ? -0.15 : 0;
      return sample(HORN, 0.72 - rd * 0.38 + u * 0.18 + band, x, y, 0.04);
    }, 5);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[hx + 7, hy - 11], [hx + 16, hy - 21], [hx + 12, hy - 30]], u => 3.8 * (1 - u * 0.78), (u, rd, dx, dy, x, y) => {
      const band = Math.sin(u * 20) > 0.5 ? -0.15 : 0;
      return sample(HORN, 0.60 - rd * 0.36 + u * 0.15 + band, x, y, 0.04);
    }, 5);
    commit(OUT_D, OUT_L);

    // 10. Sculpted 3/4 head & mischievous eyes
    drawHeadBase(hx, hy, 11.5, 12.2, SKIN, hex("#4a1f3d"), hex("#783a62"));
    drawEyes3Q(hx, hy, {
      iris: IRIS, irisHi: IRISHI, lash: hex("#2b1130"), brow: hex("#3b1c47"),
      blush: BLUSH, nose: SKIN[1],
      mood: blink ? "blink" : "normal", mouth: "smirk"
    });

    // 11. Fluffy layered dark-purple bangs & glossy hair ribbon shine
    clearLayer();
    spoly([
      [hx - 14, hy + 2], [hx - 14, hy - 9], [hx - 9, hy - 16],
      [hx + 1, hy - 18], [hx + 11, hy - 14], [hx + 15, hy - 6],
      [hx + 14, hy + 3], [hx + 11, hy - 4], [hx + 8, hy - 9],
      [hx + 6, hy - 1], [hx + 2, hy - 9], [hx - 1, hy - 1],
      [hx - 5, hy - 8], [hx - 8, hy + 2], [hx - 11, hy - 3]
    ], (u, v, x, y) => {
      let lv = 0.52 - v * 0.25 + (u > 0.2 && u < 0.7 ? 0.14 : -0.06);
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 8 && x < hx + 6) lv = 0.88;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    commit(OUT_D, OUT_L);

    // Floating heart sparkle
    const sp = (t % 24) / 24;
    if (sp < 0.82) {
      const sx = cx + 40, sy = hy - 14 - Math.round(sp * 10);
      opx(sx, sy, HEART[4], 1);
      if (sp < 0.55) {
        opx(sx - 2, sy - 2, HEART[4], 1); opx(sx - 1, sy - 2, HEART[5], 1);
        opx(sx + 1, sy - 2, HEART[4], 1); opx(sx + 2, sy - 2, HEART[3], 1);
        opx(sx - 2, sy - 1, HEART[3], 1); opx(sx - 1, sy - 1, HEART[4], 1);
        opx(sx, sy - 1, HEART[4], 1); opx(sx + 1, sy - 1, HEART[3], 1); opx(sx + 2, sy - 1, HEART[2], 1);
        opx(sx - 1, sy, HEART[3], 1); opx(sx + 1, sy, HEART[2], 1);
        opx(sx, sy + 1, HEART[2], 1);
      }
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return succubus_hi;
},
function(){
const mechdrone_hi = (() => {
  // メカドローン　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#182133"), OUT_L = hex("#455675");
  const HULL = ramp(["#344057", "#50617f", "#7c91b2", "#aebfd6", "#d8e4f2", "#f2f7fd", "#ffffff"], 10);
  const DARK = ramp(["#1c2330", "#2d374a", "#435069", "#5f708f"], 6);
  const RED = ramp(["#690c18", "#ab1a2a", "#e62e3d", "#ff6e75", "#ffc2c6", "#ffffff"], 9);
  const BLUE = ramp(["#0d479e", "#1d7ee8", "#4ab8ff", "#9ce5ff", "#e8fbff", "#ffffff"], 9);
  const GOLD = ramp(["#946312", "#d99d26", "#ffe066"], 3);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.round(Math.sin(ph) * 6.0);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const thrLen = 20 + Math.round(Math.sin(ph * 4) * 7.0);
    const cx = 86, cy = 72 + bob;

    // 1. Pulsing blue thruster plasma flame underneath (no ground!)
    clearLayer();
    for (let dy = 0; dy <= thrLen; dy++) {
      const f = dy / Math.max(1, thrLen);
      const hw = (1 - f * f * 0.92) * 14.5 + (f < 0.2 ? 2.5 : 0);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const ad = Math.abs(x - cx) / Math.max(1, hw);
        const lv = clamp(1.0 - f * 0.72 - ad * 0.45 + (Math.sin(dy * 0.7 + ph * 8) * 0.05), 0, 1);
        lpx(x, cy + 44 + dy, sample(BLUE, lv, x, cy + 44 + dy, 0.05));
      }
    }
    commitRaw();
    // Crisp glowing plasma rings around exhaust
    if (pulse > 0.35) {
      clearLayer();
      ell(cx, cy + 52 + Math.round(pulse * 5), 11 + pulse * 3, 2.2, BLUE[4]);
      ell(cx, cy + 52 + Math.round(pulse * 5), 8 + pulse * 2, 1.0, 0);
      commitRaw();
    }

    // 2. Thruster nozzle bell underneath sphere
    clearLayer();
    poly([[cx - 18, cy + 32], [cx + 18, cy + 32], [cx + 22, cy + 44], [cx - 22, cy + 44]], (u, v, x, y) => {
      return sample(DARK, 0.65 - Math.abs(u - 0.5) * 0.9 - v * 0.25 + (u < 0.45 ? 0.22 : 0), x, y, 0.04);
    });
    // Exhaust rim teeth
    rbox(cx - 23, cy + 41, 46, 5, 2, (u, v, x, y) => sample(HULL, 0.56 - u * 0.42, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 3. Far mini-wing (back right top)
    clearLayer();
    poly([[cx + 12, cy - 22], [cx + 28, cy - 42], [cx + 39, cy - 35], [cx + 28, cy - 10]], (u, v, x, y) => sample(HULL, 0.48 - v * 0.24 - u * 0.14, x, y, 0.04));
    llineIf(cx + 19, cy - 23, cx + 33, cy - 36, BLUE[2]);
    commit(OUT_D, OUT_L);

    // 4. Tiny dorsal sensor antenna
    clearLayer();
    cap(cx - 4, cy - 38, cx - 10, cy - 54, 2.0, 1.2, DARK[2]);
    ell(cx - 11, cy - 55, 3.0, 3.0, pulse > 0.5 ? RED[4] : RED[2]);
    commit(OUT_D, OUT_L);

    // 5. Brushed white-grey spherical hull (high-bit metallic shading!)
    clearLayer();
    ell(cx, cy, 40.5, 38.5, (nx, ny, d2, x, y) => {
      // Smooth upper-left key light + cool lower bounce light
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const dot = nx * -0.45 + ny * -0.58 + nz * 0.68;
      let lv = 0.22 + dot * 0.72;
      if (d2 > 0.72 && ny > 0.2) lv += 0.12; // cool rim bounce
      // Recessed equatorial panel groove
      const eq = Math.sin(nx * 1.45) * 4.5 + 3;
      if (Math.abs(ny * 38.5 - eq) < 1.3) return DARK[0];
      if (Math.abs(ny * 38.5 - eq - 1.8) < 0.8) lv += 0.18;
      // Lower gunmetal armor belly
      if (ny > 0.52 + nx * 0.12) return sample(DARK, 0.28 + dot * 0.52, x, y, 0.04);
      // Curved diagonal panel seams
      if (Math.abs(nx + 0.32 - ny * 0.18) < 0.025 && ny < 0.45 && ny > -0.65) return DARK[2];
      // Specular metallic glint crescent
      if (nx < -0.25 && nx > -0.65 && ny < -0.25 && ny > -0.65 && d2 < 0.55) lv += 0.16;
      return sample(HULL, lv, x, y, 0.04);
    });
    // Crisp metallic rivets around hull seam
    for (const [rx, ry] of [[cx - 24, cy + 12], [cx - 10, cy + 16], [cx + 4, cy + 17], [cx - 26, cy - 12], [cx - 14, cy - 22]]) {
      lpx(rx, ry, DARK[1]); lpx(rx - 1, ry - 1, HULL[9]);
    }
    commit(OUT_D, OUT_L);

    // 6. Recessed dark optic housing & glowing red cyclops eye (right side!)
    clearLayer();
    ell(cx + 21, cy - 3, 17.5, 19.5, (nx, ny, d2, x, y) => {
      if (d2 > 0.72) return sample(HULL, 0.42 - nx * 0.25 - ny * 0.25, x, y, 0.03);
      return sample(DARK, 0.18 + (1 - d2) * 0.25, x, y, 0.03);
    });
    ell(cx + 23, cy - 3, 11.2, 12.6, (nx, ny, d2, x, y) => {
      const core = clamp(1.0 - Math.sqrt(d2) * 0.85 + pulse * 0.18, 0, 1);
      if (d2 < 0.28 && pulse > 0.4) return RED[8];
      return sample(RED, core, x, y, 0.04);
    });
    // Glossy white curved lens reflection
    ell(cx + 19, cy - 8, 3.0, 2.2, RED[8], -0.4);
    lpxR(cx + 26, cy + 3, RED[5]);
    commit(OUT_D, OUT_L);
    // Pulsing horizontal lens flare tick outside lens
    if (pulse > 0.55) {
      const fl = Math.round((pulse - 0.5) * 14);
      sparkle(cx + 28, cy - 3, fl, RED[8], RED[5]);
    }

    // 7. Near swept aero-wing (angled sleekly back-left)
    clearLayer();
    poly([
      [cx - 10, cy - 2], [cx - 56, cy - 36], [cx - 64, cy - 22],
      [cx - 48, cy + 2], [cx - 12, cy + 12]
    ], (u, v, x, y) => {
      if (Math.abs(v - 0.45) < 0.09 && u < 0.85) return sample(BLUE, 0.55 + (1 - u) * 0.3, x, y, 0.03);
      return sample(HULL, 0.78 - v * 0.48 - u * 0.12, x, y, 0.04);
    });
    // Amber caution chevron near wingtip
    poly([[cx - 49, cy - 28], [cx - 43, cy - 23], [cx - 46, cy - 19], [cx - 52, cy - 24]], GOLD[2]);
    // Side turbine hinge pod
    ell(cx - 14, cy + 4, 11.5, 11.5, (nx, ny, d2, x, y) => {
      if (d2 < 0.25) return DARK[0];
      if (d2 < 0.48) return sample(BLUE, 0.6 + pulse * 0.3, x, y, 0.03);
      return sample(DARK, 0.52 - nx * 0.3 - ny * 0.3, x, y, 0.04);
    });
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return mechdrone_hi;
},
function(){
const autoturret_hi = (() => {
  // 砲台タレット　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#181e2b"), OUT_L = hex("#455066");
  const STEEL = ramp(["#252c3b", "#3a455c", "#586885", "#7d90b0", "#a6b8d4", "#cddbed", "#edf4fc"], 10);
  const BARREL = ramp(["#141821", "#232938", "#364054", "#4f5c75", "#707f9c"], 7);
  const RED = ramp(["#690c18", "#b3192b", "#e62e3d", "#ff6e75", "#ffd1d4"], 7);
  const AMBER = ramp(["#7d500a", "#c98b18", "#ffd447"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const tilt = Math.sin(ph) * 6.5;
    const blinkOn = (t % 24) < 11;
    const cx = 74, pivY = 82;

    // 1. Tripod legs (NO ground shadow!)
    // Back leg
    clearLayer();
    cap(cx + 8, pivY + 6, cx + 32, 134, 6.2, 5.2, (u, rd, dx, dy, x, y) => sample(STEEL, 0.36 - rd * 0.25, x, y, 0.04));
    rbox(cx + 26, 128, 16, 11, 3, (u, v, x, y) => sample(BARREL, 0.45 - v * 0.28, x, y, 0.03));
    commit(OUT_D, OUT_L);
    // Left bracing leg
    clearLayer();
    cap(cx - 10, pivY + 6, cx - 44, 134, 7.2, 5.8, (u, rd, dx, dy, x, y) => sample(STEEL, 0.62 - (dx / 8) * 0.32 - u * 0.14, x, y, 0.04));
    rbox(cx - 56, 128, 22, 12, 3, (u, v, x, y) => sample(STEEL, 0.56 - v * 0.34, x, y, 0.03));
    // Knee bolt
    ell(cx - 26, 108, 4.2, 4.2, BARREL[3]);
    commit(OUT_D, OUT_L);
    // Front near center-right leg
    clearLayer();
    cap(cx - 1, pivY + 8, cx + 6, 138, 7.5, 6.0, (u, rd, dx, dy, x, y) => sample(STEEL, 0.72 - (dx / 8) * 0.38, x, y, 0.04));
    rbox(cx - 6, 133, 24, 12, 3, (u, v, x, y) => sample(STEEL, 0.66 - v * 0.36, x, y, 0.03));
    ell(cx + 2, 112, 4.0, 4.0, AMBER[2]);
    commit(OUT_D, OUT_L);
    // Heavy pivot collar base
    clearLayer();
    rbox(cx - 18, pivY - 2, 36, 18, 4, (u, v, x, y) => sample(BARREL, 0.65 - u * 0.45 + (v < 0.25 ? 0.15 : 0), x, y, 0.04));
    rbox(cx - 14, pivY - 12, 28, 12, 3, (u, v, x, y) => sample(STEEL, 0.58 - u * 0.35, x, y, 0.04));
    commit(OUT_D, OUT_L);

    // 2. Twin matte-black tilting barrels (NO muzzle flash!)
    const ty = tilt;
    const drawBarrel = (oy, bright) => {
      clearLayer();
      const by0 = pivY - 22 + oy;
      const by1 = by0 + ty;
      cap(cx + 18, by0, cx + 70, by1, 5.2, 4.5, (u, rd, dx, dy, x, y) => {
        const ring = (u > 0.28 && u < 0.34) || (u > 0.64 && u < 0.70) ? -0.18 : 0;
        return sample(BARREL, bright - (dy / 5.5) * 0.42 + ring, x, y, 0.035);
      });
      // Muzzle brake sleeve at tip
      cap(cx + 62, by0 + (by1 - by0) * 0.85, cx + 74, by1 + (by1 - by0) * 0.06, 6.2, 6.0, (u, rd, dx, dy, x, y) => {
        return sample(BARREL, bright + 0.08 - (dy / 6.2) * 0.44, x, y, 0.03);
      });
      // Recessed muzzle bore dark oval
      ell(cx + 74, by1 + (by1 - by0) * 0.06, 2.0, 4.2, hex("#0a0c12"));
      commit(OUT_D, OUT_L);
    };
    drawBarrel(-8, 0.54);
    drawBarrel(6, 0.68);

    // 3. Red targeting sensor dome on top
    clearLayer();
    rbox(cx - 14, pivY - 52 + ty * 0.25, 24, 14, 3, (u, v, x, y) => sample(STEEL, 0.66 - u * 0.35 - v * 0.2, x, y, 0.03));
    ell(cx + 5, pivY - 45 + ty * 0.25, 6.5, 6.5, (nx, ny, d2, x, y) => {
      return sample(RED, (blinkOn ? 0.85 : 0.32) - Math.sqrt(d2) * 0.38, x, y, 0.03);
    });
    if (blinkOn) lpxR(cx + 3, pivY - 47 + ty * 0.25, WHITE);
    commit(OUT_D, OUT_L);
    if (blinkOn) {
      sparkle(cx + 12, pivY - 45 + ty * 0.25, 5, RED[6], RED[3]);
    }

    // 4. Armored turret head housing with bevel plates, ammo box & hazard stripe
    clearLayer();
    spoly([
      [cx - 38, pivY - 30], [cx - 24, pivY - 42], [cx + 22, pivY - 40],
      [cx + 34, pivY - 26], [cx + 34, pivY - 4], [cx + 20, pivY + 2],
      [cx - 30, pivY + 2], [cx - 42, pivY - 10]
    ], (u, v, x, y) => {
      let lv = 0.72 - u * 0.28 - v * 0.34;
      if (v < 0.16) lv += 0.16;
      if (v > 0.76) lv -= 0.16;
      return sample(STEEL, lv, x, y, 0.045);
    }, 3);
    // Side ammo box pod with yellow hazard stripe
    rbox(cx - 34, pivY - 26, 26, 20, 3, (u, v, x, y) => {
      if (v > 0.72 && ((Math.floor(x / 4) + Math.floor(y / 4)) & 1) === 0) return AMBER[2];
      if (v > 0.72) return BARREL[0];
      return sample(BARREL, 0.56 - v * 0.28 - u * 0.12, x, y, 0.035);
    });
    // Vertical armor plate bevel seam & rivets
    llineIf(cx - 4, pivY - 38, cx - 4, pivY, STEEL[0]);
    llineIf(cx - 3, pivY - 37, cx - 3, pivY - 1, STEEL[8]);
    for (const [rx, ry] of [[cx + 4, pivY - 32], [cx + 22, pivY - 32], [cx + 4, pivY - 8], [cx + 22, pivY - 8]]) {
      lpx(rx, ry, STEEL[1]); lpx(rx - 1, ry - 1, STEEL[9]);
    }
    // Front barrel mantlet shield
    rbox(cx + 18, pivY - 34 + ty * 0.25, 16, 28, 3, (u, v, x, y) => sample(STEEL, 0.62 - u * 0.35 - v * 0.22, x, y, 0.035));
    commit(OUT_D, OUT_L);

    // Small rear antenna
    clearLayer();
    cap(cx - 28, pivY - 36, cx - 34, pivY - 58, 1.8, 1.0, BARREL[3]);
    ell(cx - 34, pivY - 59, 2.2, 2.2, AMBER[2]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return autoturret_hi;
},
function(){
const cyberhound_hi = (() => {
  // サイバー番犬　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#101521"), OUT_L = hex("#3d4a66");
  const ARMOR = ramp(["#181d29", "#273042", "#3d4963", "#5c6c8c", "#8fa0bd", "#c2d0e6", "#ebf2fc"], 10);
  const DARK = ramp(["#0d111a", "#19202e", "#2b354a", "#43516e"], 6);
  const CYAN = ramp(["#085b8f", "#0aa8e8", "#48e5ff", "#a8f7ff", "#ffffff"], 8);
  const RED = hex("#ff3b5c");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bob = Math.sin(ph) * 4.2;
    const scan = Math.sin(ph * 2);
    const bx = 76, by = 82 + bob;

    // 1. Angular silver whip tail
    clearLayer();
    tube([[bx - 30, by - 4], [bx - 48, by - 14 - bob * 0.5], [bx - 56, by - 29 - bob]], u => 3.5 * (1 - u * 0.68), (u, rd, dx, dy, x, y) => sample(ARMOR, 0.72 - rd * 0.42, x, y, 0.03), 4);
    commit(OUT_D, OUT_L);

    // 2. Far legs (fixed paws at floor y=132, no ground!)
    clearLayer();
    poly([[bx - 22, by + 6], [bx - 12, by + 10], [bx - 16, by + 28], [bx - 6, 128], [bx - 14, 128], [bx - 28, by + 28]], (u, v, x, y) => sample(DARK, 0.45 - v * 0.25, x, y, 0.03));
    rbox(bx - 15, 125, 16, 8, 2, DARK[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    poly([[bx + 18, by + 4], [bx + 29, by + 6], [bx + 32, by + 28], [bx + 42, 128], [bx + 33, 128], [bx + 22, by + 28]], (u, v, x, y) => sample(DARK, 0.50 - v * 0.26, x, y, 0.03));
    rbox(bx + 31, 125, 16, 8, 2, DARK[1]);
    commit(OUT_D, OUT_L);

    // 3. Sleek mechanical torso (aggressive crouch angled forward!)
    clearLayer();
    spoly([
      [bx - 34, by - 4], [bx - 18, by - 14], [bx + 10, by - 16],
      [bx + 34, by - 12], [bx + 36, by + 4], [bx + 18, by + 16],
      [bx - 8, by + 12], [bx - 32, by + 8]
    ], (u, v, x, y) => {
      if (v > 0.62) return sample(DARK, 0.42 - u * 0.14 - (v - 0.62) * 0.4, x, y, 0.04);
      let lv = 0.76 - v * 0.42 - u * 0.16;
      if (v < 0.18) lv += 0.18;
      return sample(ARMOR, lv, x, y, 0.04);
    }, 3);
    // Silver rib/cooling vent slits
    for (let k = 0; k < 4; k++) {
      llineIf(bx - 6 + k * 7, by - 4, bx - 10 + k * 7, by + 6, DARK[0]);
      llineIf(bx - 5 + k * 7, by - 4, bx - 9 + k * 7, by + 6, ARMOR[7]);
    }
    // Glowing cyan flank power core LED
    ell(bx + 20, by - 1, 3.2, 3.2, CYAN[5]);
    lpxR(bx + 20, by - 1, WHITE);
    lpxR(bx - 20, by - 4, RED);
    commit(OUT_D, OUT_L);

    // 4. Near hind leg (angular knee joint!)
    clearLayer();
    poly([
      [bx - 35, by - 2], [bx - 16, by - 4], [bx - 14, by + 12],
      [bx - 28, by + 26], [bx - 24, 128], [bx - 34, 128], [bx - 42, by + 24]
    ], (u, v, x, y) => sample(ARMOR, 0.68 - u * 0.25 - v * 0.28, x, y, 0.04));
    ell(bx - 32, by + 22, 4.5, 4.5, DARK[2]);
    ell(bx - 32, by + 22, 2.0, 2.0, CYAN[3]);
    rbox(bx - 36, 126, 18, 9, 2, (u, v, x, y) => sample(ARMOR, 0.56 - v * 0.32, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 5. Near front leg (planted angular hound paw!)
    clearLayer();
    poly([
      [bx + 8, by - 4], [bx + 26, by - 4], [bx + 28, by + 18],
      [bx + 32, 129], [bx + 22, 129], [bx + 16, by + 22], [bx + 6, by + 14]
    ], (u, v, x, y) => sample(ARMOR, 0.72 - u * 0.26 - v * 0.25, x, y, 0.04));
    ell(bx + 21, by + 18, 4.2, 4.2, DARK[2]);
    ell(bx + 21, by + 18, 1.8, 1.8, ARMOR[8]);
    rbox(bx + 20, 127, 19, 9, 2, (u, v, x, y) => sample(ARMOR, 0.64 - v * 0.35, x, y, 0.03));
    commit(OUT_D, OUT_L);

    // 6. Angular armored head + pointed cyber ears + glowing cyan scanning visor!
    const hx = bx + 34, hy = by - 22;
    // Far ear
    clearLayer();
    poly([[hx + 2, hy - 8], [hx + 10, hy - 30], [hx + 13, hy - 6]], (u, v, x, y) => sample(DARK, 0.55 - v * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);
    // Neck collar piston
    clearLayer();
    poly([[bx + 16, by - 14], [hx + 4, hy + 8], [hx - 2, hy + 18], [bx + 12, by - 2]], (u, v, x, y) => sample(DARK, 0.45 + Math.sin(u * 18) * 0.14, x, y, 0.03));
    commit(OUT_D, OUT_L);
    // Head skull & angular snout
    clearLayer();
    poly([
      [hx - 14, hy - 8], [hx + 2, hy - 14], [hx + 18, hy - 8],
      [hx + 34, hy - 1], [hx + 32, hy + 7], [hx + 12, hy + 10],
      [hx + 4, hy + 14], [hx - 12, hy + 8]
    ], (u, v, x, y) => {
      if (v > 0.68) return sample(DARK, 0.35 - u * 0.15, x, y, 0.03);
      return sample(ARMOR, 0.80 - v * 0.42 - u * 0.12, x, y, 0.04);
    });
    // Jaw seam
    llineIf(hx + 8, hy + 6, hx + 31, hy + 5, DARK[0]);
    // Near pointed ear
    poly([[hx - 8, hy - 8], [hx - 14, hy - 32], [hx + 2, hy - 12]], (u, v, x, y) => sample(ARMOR, 0.72 - u * 0.3 - v * 0.2, x, y, 0.03));
    llineIf(hx - 10, hy - 22, hx - 4, hy - 12, CYAN[3]);
    commit(OUT_D, OUT_L);
    // Glowing cyan visor wrap + scanning bright beam!
    clearLayer();
    poly([[hx + 4, hy - 8], [hx + 26, hy - 3], [hx + 25, hy + 2], [hx + 4, hy - 1]], (u, v, x, y) => sample(CYAN, 0.28 + (1 - Math.abs(v - 0.45)) * 0.4, x, y, 0.02));
    const scX = hx + 15 + Math.round(scan * 8);
    const scY = hy - 3 + Math.round((scX - (hx + 15)) * 0.18);
    ell(scX, scY, 4.2, 2.5, CYAN[7]);
    lpxR(scX, scY, WHITE);
    commitRaw();

    polishOuter(OUT_D);
    return flush();
  };
})();
return cyberhound_hi;
},
function(){
const combatmech_hi = (() => {
  // 戦闘メカ　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#141b29"), OUT_L = hex("#3f506e");
  const STEEL = ramp(["#253042", "#3a4b66", "#586e91", "#7e96ba", "#adc2e0", "#dae6f5", "#f2f7fd"], 10);
  const DARK = ramp(["#151924", "#242938", "#394054", "#555e75"], 6);
  const RED = ramp(["#6e0e1d", "#ba1d31", "#eb3646", "#ff7882", "#ffd1d4"], 7);
  const HAZARD = ramp(["#7a4c0b", "#c98b18", "#ffcb38", "#fff099"], 5);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const dip = Math.round((0.5 - 0.5 * Math.cos(ph * 2)) * 6.0);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 80, topY = 26 + dip;

    // 1. Far arm twin cannon (right edge, NO firing!)
    clearLayer();
    rbox(cx + 22, topY + 26, 26, 24, 4, (u, v, x, y) => sample(DARK, 0.45 - v * 0.25, x, y, 0.04));
    cap(cx + 42, topY + 32, cx + 64, topY + 32, 4.0, 3.8, (u, rd, dx, dy, x, y) => sample(DARK, 0.48 - (dy / 4) * 0.35, x, y, 0.03));
    cap(cx + 42, topY + 42, cx + 64, topY + 42, 4.0, 3.8, (u, rd, dx, dy, x, y) => sample(DARK, 0.54 - (dy / 4) * 0.35, x, y, 0.03));
    lpxR(cx + 62, topY + 32, glow > 0.5 ? RED[4] : RED[2]);
    lpxR(cx + 62, topY + 42, glow > 0.5 ? RED[4] : RED[2]);
    commit(OUT_D, OUT_L);

    // 2. Chunky bipedal legs anchored at y=138!
    // Far leg
    clearLayer();
    poly([[cx + 4, topY + 62], [cx + 24, topY + 62], [cx + 28, 128], [cx + 8, 128]], (u, v, x, y) => sample(DARK, 0.45 - u * 0.22 - v * 0.14, x, y, 0.04));
    rbox(cx + 4, 124, 30, 14, 3, (u, v, x, y) => sample(STEEL, 0.48 - v * 0.26, x, y, 0.03));
    commit(OUT_D, OUT_L);
    // Near leg
    clearLayer();
    poly([[cx - 26, topY + 62], [cx - 4, topY + 62], [cx - 2, 130], [cx - 28, 130]], (u, v, x, y) => sample(STEEL, 0.66 - u * 0.32 - v * 0.16, x, y, 0.04));
    rbox(cx - 28, topY + 76, 26, 16, 4, (u, v, x, y) => sample(STEEL, 0.72 - u * 0.36 - v * 0.2, x, y, 0.03));
    rbox(cx - 32, 126, 36, 15, 4, (u, v, x, y) => sample(STEEL, 0.68 - v * 0.34, x, y, 0.04));
    commit(OUT_D, OUT_L);

    // 3. Pelvis block
    clearLayer();
    rbox(cx - 20, topY + 56, 40, 18, 4, (u, v, x, y) => sample(DARK, 0.52 - u * 0.25 - v * 0.2, x, y, 0.03));
    rbox(cx - 6, topY + 58, 12, 14, 2, HAZARD[2]);
    commit(OUT_D, OUT_L);

    // 4. Bulky blue-grey armored torso + dorsal antenna
    clearLayer();
    cap(cx - 20, topY + 12, cx - 24, topY - 8, 2.0, 1.2, DARK[2]);
    ell(cx - 24, topY - 9, 2.4, 2.4, glow > 0.5 ? RED[4] : RED[2]);
    commit(OUT_D, OUT_L);

    clearLayer();
    spoly([
      [cx - 34, topY + 18], [cx - 22, topY + 6], [cx + 22, topY + 8],
      [cx + 34, topY + 22], [cx + 30, topY + 56], [cx + 18, topY + 62],
      [cx - 20, topY + 62], [cx - 32, topY + 52]
    ], (u, v, x, y) => {
      let lv = 0.76 - u * 0.28 - v * 0.32;
      if (v < 0.16) lv += 0.15;
      return sample(STEEL, lv, x, y, 0.045);
    }, 3);
    // Hazard yellow chevron stripe across chest!
    rbox(cx - 20, topY + 34, 42, 9, 1, (u, v, x, y) => {
      return (((x + y) >> 2) & 1) === 0 ? HAZARD[2] : DARK[0];
    });
    // Chest vent grille & glowing core
    rbox(cx - 12, topY + 46, 26, 10, 2, (u, v, x, y) => (y & 1) === 0 ? DARK[0] : DARK[2]);
    ell(cx + 12, topY + 24, 5.2, 5.2, glow > 0.5 ? RED[4] : RED[2]);
    lpxR(cx + 11, topY + 22, WHITE);
    // Rivets
    for (const [rx, ry] of [[cx - 22, topY + 22], [cx - 22, topY + 50], [cx + 22, topY + 50]]) {
      lpx(rx, ry, STEEL[0]); lpx(rx - 1, ry - 1, STEEL[8]);
    }
    commit(OUT_D, OUT_L);

    // 5. Raised armored head turret & glowing red visor
    clearLayer();
    rbox(cx - 14, topY - 4, 34, 20, 6, (u, v, x, y) => sample(STEEL, 0.78 - u * 0.3 - v * 0.32, x, y, 0.04));
    rbox(cx - 2, topY + 3, 22, 8, 2, DARK[0]);
    rbox(cx + 1, topY + 5, 16, 4, 1, (u, v) => glow > 0.5 ? RED[4] : RED[2]);
    lpxR(cx + 10, topY + 6, glow > 0.45 ? WHITE : RED[3]);
    commit(OUT_D, OUT_L);

    // 6. Near arm heavy shoulder pod & twin multi-barrel cannons (cleanly below chest hazard stripe!)
    clearLayer();
    rbox(cx - 48, topY + 18, 26, 26, 5, (u, v, x, y) => sample(STEEL, 0.80 - u * 0.32 - v * 0.3, x, y, 0.04));
    // Shoulder beveled vent slit
    llineIf(cx - 43, topY + 24, cx - 28, topY + 24, DARK[0]);
    llineIf(cx - 43, topY + 28, cx - 28, topY + 28, DARK[0]);
    // Lower forearm mount clear below chest stripe
    cap(cx - 35, topY + 42, cx - 22, topY + 55, 7.2, 6.8, (u, rd, dx, dy, x, y) => sample(DARK, 0.62 - (dy / 8) * 0.36, x, y, 0.03));
    // Twin forward barrels positioned cleanly lower-front (NO overlap on hazard stripe!)
    cap(cx - 22, topY + 51, cx + 10, topY + 51, 4.0, 3.8, (u, rd, dx, dy, x, y) => sample(DARK, 0.68 - (dy / 4) * 0.38, x, y, 0.03));
    cap(cx - 22, topY + 60, cx + 10, topY + 60, 4.0, 3.8, (u, rd, dx, dy, x, y) => sample(DARK, 0.54 - (dy / 4) * 0.38, x, y, 0.03));
    // Glowing barrel rings
    const ringCol = glow > 0.5 ? RED[5] : RED[2];
    rbox(cx + 3, topY + 48, 4, 6, 1, ringCol);
    rbox(cx + 3, topY + 57, 4, 6, 1, ringCol);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return combatmech_hi;
},
function(){
const securitybot_hi = (() => {
  // 警備ロボット　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#182133"), OUT_L = hex("#455878");
  const WHITE_B = ramp(["#647796", "#8ea3c2", "#b8cae3", "#dce7f7", "#f2f7fd", "#ffffff"], 9);
  const DARK = ramp(["#141924", "#232c3d", "#3a465e", "#5b6a87"], 6);
  const CYAN = ramp(["#0d72b5", "#2ec8ff", "#99ebff", "#ffffff"], 6);
  const RED = ramp(["#690c18", "#bf1d2e", "#f03545", "#ff7d85", "#ffd9dc"], 7);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);
    const spin = ph * 4;
    const beacon = 0.5 + 0.5 * Math.sin(ph * 4);
    const cx = 80, wy = 122;
    const by = 82 - bounce;

    // 1. Far mini arm peeking on right
    clearLayer();
    cap(cx + 28, by + 4, cx + 44, by + 16 - bounce * 0.5, 6.0, 5.5, (u, rd, dx, dy, x, y) => sample(WHITE_B, 0.54 - (dy / 6) * 0.35, x, y, 0.03));
    ell(cx + 46, by + 17 - bounce * 0.5, 6.5, 6.0, DARK[2]);
    commit(OUT_D, OUT_L);

    // 2. Chunky rolling wheel at bottom (fixed height, NO ground!)
    clearLayer();
    ell(cx, wy, 22.0, 22.0, (nx, ny, d2, x, y) => {
      if (d2 > 0.62) return sample(DARK, 0.34 - ny * 0.18 - nx * 0.12, x, y, 0.04);
      if (d2 > 0.52) return WHITE_B[4];
      return sample(WHITE_B, 0.65 - nx * 0.25 - ny * 0.25, x, y, 0.03);
    });
    // Rotating spokes!
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 2;
      llineIf(cx, wy, cx + Math.cos(a) * 14, wy + Math.sin(a) * 14, DARK[1]);
    }
    ell(cx, wy, 5.5, 5.5, DARK[2]);
    ell(cx - 1, wy - 1, 2.2, 2.2, CYAN[2]);
    commit(OUT_D, OUT_L);

    // 3. Round glossy white robot torso
    clearLayer();
    ell(cx, by, 35.0, 32.0, (nx, ny, d2, x, y) => {
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      let lv = 0.22 + (nx * -0.42 + ny * -0.55 + nz * 0.72) * 0.78;
      // Waist slate trim band
      if (ny > 0.62 && ny < 0.78) return sample(DARK, 0.52 - nx * 0.3, x, y, 0.03);
      if (nx < -0.25 && ny < -0.35 && d2 < 0.55) lv += 0.14;
      return sample(WHITE_B, lv, x, y, 0.035);
    });
    // Chest security badge LED
    rbox(cx - 4, by + 13, 18, 6, 2, DARK[0]);
    ell(cx + 2, by + 16, 2.0, 2.0, beacon > 0.5 ? RED[3] : RED[1]);
    ell(cx + 9, by + 16, 2.0, 2.0, CYAN[2]);
    commit(OUT_D, OUT_L);

    // 4. Curved black monitor face screen angled right!
    clearLayer();
    rbox(cx - 6, by - 19, 36, 24, 9, (u, v, x, y) => {
      let lv = 0.22 + (1 - v) * 0.22;
      if (u < 0.28 && v < 0.35) lv += 0.28; // glass sheen
      return sample(DARK, lv, x, y, 0.02);
    });
    // Cute glowing cyan monitor eyes & smile!
    const ey = by - 9;
    rbox(cx + 3, ey - 3, 6, 8, 2, CYAN[2]);
    rbox(cx + 16, ey - 3, 6, 8, 2, CYAN[2]);
    lpxR(cx + 5, ey - 1, WHITE); lpxR(cx + 18, ey - 1, WHITE);
    // Tiny cute smile
    opx(cx + 10, ey + 7, CYAN[1], 1);
    opx(cx + 11, ey + 8, CYAN[2], 1);
    opx(cx + 12, ey + 8, CYAN[2], 1);
    opx(cx + 13, ey + 7, CYAN[1], 1);
    commit(OUT_D, OUT_L);

    // 5. Rotating red siren beacon on top!
    clearLayer();
    rbox(cx - 12, by - 36, 24, 7, 2, (u, v, x, y) => sample(DARK, 0.62 - u * 0.35, x, y, 0.03));
    spoly([
      [cx - 9, by - 35], [cx - 8, by - 46], [cx, by - 51],
      [cx + 8, by - 46], [cx + 9, by - 35]
    ], (u, v, x, y) => {
      const lv = (beacon > 0.45 ? 0.72 : 0.32) - u * 0.24 - v * 0.2;
      return sample(RED, lv, x, y, 0.03);
    }, 4);
    lpxR(cx - 3, by - 45, WHITE); lpxR(cx - 2, by - 46, RED[6]);
    commit(OUT_D, OUT_L);
    // Light rays bursting when beacon flashes
    if (beacon > 0.55) {
      const rl = Math.round((beacon - 0.5) * 18);
      oline(cx - 16, by - 45, cx - 16 - rl, by - 48 - Math.round(rl * 0.4), RED[4]);
      oline(cx + 16, by - 45, cx + 16 + rl, by - 48 - Math.round(rl * 0.4), RED[4]);
      oline(cx, by - 54, cx, by - 54 - rl, RED[5]);
    }

    // 6. Near small rounded arm
    clearLayer();
    cap(cx - 22, by + 3, cx - 34, by + 18 + bounce * 0.4, 7.2, 6.2, (u, rd, dx, dy, x, y) => sample(WHITE_B, 0.78 - (dx / 7) * 0.38 - u * 0.14, x, y, 0.03));
    ell(cx - 35, by + 20 + bounce * 0.4, 7.0, 6.5, (nx, ny, d2, x, y) => sample(DARK, 0.56 - nx * 0.3 - ny * 0.3, x, y, 0.03));
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return securitybot_hi;
},
function(){
const spacejelly_hi = (() => {
  // 宇宙クラゲ　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#181036"), OUT_L = hex("#45328a");
  const BELL = ramp(["#1e134f", "#321f7d", "#4f36ad", "#7756e3", "#a78cff", "#d6c9ff"], 9);
  const CYAN = ramp(["#0f6ea6", "#2ab8e6", "#74e8ff", "#d4faff", "#ffffff"], 7);
  const PINK = ramp(["#a8327e", "#ed68b8", "#ffbee8"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const pulse = Math.sin(ph);
    const bob = Math.round(Math.sin(ph - 0.5) * 5.0);
    const cx = 84, cy = 54 + bob;
    const rx = 43 + pulse * 5.2;
    const ry = 31 - pulse * 3.0;

    // 1. Five glowing undulating cosmic ribbon tentacles with traveling light beads!
    const anchors = [-26, -13, 0, 13, 26];
    const lens = [48, 60, 68, 58, 45];
    for (let k = 0; k < 5; k++) {
      clearLayer();
      const ax = cx + anchors[k] + (k - 2) * 1.4;
      const ay = cy + ry - 8;
      const tLen = lens[k];
      const beadPos = ((t * 1.2 + k * 9.6) % 48) / 48;
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const f = s / 10;
        const nx = ax - f * 9 + Math.sin(ph + f * 3.8 + k * 0.9) * (5.5 + f * 4.5);
        const ny = ay + f * tLen;
        pts.push([nx, ny]);
      }
      tube(pts, u => 3.8 * (1 - u * 0.62), (u, rd, dx, dy, x, y) => {
        const dBead = Math.abs(u - beadPos);
        if (dBead < 0.045) return CYAN[6];
        if (dBead < 0.095) return k % 2 === 0 ? PINK[2] : CYAN[4];
        return sample(u < 0.32 ? BELL : CYAN, 0.68 - rd * 0.45 - u * 0.16, x, y, 0.04);
      }, 4);
      commit(OUT_D, OUT_L);
    }

    // 2. Round starry cosmic bell (slightly angled right!)
    clearLayer();
    // Bottom dark inner cavity behind frill
    ell(cx, cy + ry * 0.62, rx * 0.88, ry * 0.42, BELL[0]);
    spoly([
      [cx - rx, cy + ry * 0.55],
      [cx - rx * 0.96, cy - ry * 0.15],
      [cx - rx * 0.62, cy - ry * 0.82],
      [cx + rx * 0.08, cy - ry * 1.02],
      [cx + rx * 0.72, cy - ry * 0.72],
      [cx + rx * 0.99, cy - ry * 0.06],
      [cx + rx * 0.96, cy + ry * 0.58],
      [cx + rx * 0.56, cy + ry * 0.42],
      [cx + rx * 0.18, cy + ry * 0.62],
      [cx - rx * 0.24, cy + ry * 0.44],
      [cx - rx * 0.62, cy + ry * 0.60]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.35;
      // Glowing cyan translucent rim at bottom & edges!
      if (v > 0.78) return sample(CYAN, 0.52 + Math.sin(u * 18) * 0.2, x, y, 0.04);
      if (dx * dx + dy * dy > 0.68 && dy > -0.2) lv += 0.22;
      // Starlight specks inside cosmic bell!
      const h = hash2(x >> 1, y >> 1);
      if (h > 0.985) return WHITE;
      if (h > 0.97) return (x & 1) ? CYAN[4] : PINK[2];
      // Glossy curved translucent sheen crescent (clean rounded highlight!)
      const sd = Math.hypot((dx + 0.32) * 1.15, (dy + 0.25) * 1.0);
      if (sd > 0.32 && sd < 0.48 && dx < -0.25 && dy < 0.05) return CYAN[5];
      if (sd > 0.48 && sd < 0.56 && dx < -0.32 && dy < -0.05) return BELL[8];
      return sample(BELL, lv, x, y, 0.05);
    }, 5);
    // Scalloped luminous cyan rim dots along bottom wave
    for (let i = -3; i <= 3; i++) {
      ell(cx + i * (rx * 0.24), cy + ry * 0.52 + (i & 1 ? -2 : 2), 4.5, 2.5, CYAN[3]);
    }
    commit(OUT_D, OUT_L);

    // Twinkling ambient stars around bell
    const sp = (t % 24) / 24;
    if (sp < 0.7) {
      sparkle(cx + 38, cy - 22, sp < 0.35 ? 3 : 2, WHITE, CYAN[3]);
      sparkle(cx - 38, cy + 10, sp > 0.35 ? 3 : 2, WHITE, PINK[2]);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return spacejelly_hi;
},
function(){
const voidparasite_hi = (() => {
  // 宇宙寄生体　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#1b0c29"), OUT_L = hex("#4f2770");
  const SHELL = ramp(["#1e0e30", "#3a1b59", "#5d2b8a", "#8a42c4", "#b873eb", "#e3bdff"], 9);
  const UNDER = ramp(["#1a0d26", "#2c1740", "#42245e"], 4);
  const EYE = ramp(["#7a0e26", "#d92149", "#ff6b8b", "#ffd6de"], 6);
  const ANT = ramp(["#1e5c8a", "#4ab8f0", "#b8f2ff"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const sq = Math.sin(ph);
    const arch = 9.0 + sq * 8.0;
    const span = 44.0 - sq * 6.5;
    const bx = 72, baseY = 104;

    // 1. Thin articulated alien legs stepping (NO ground!)
    for (let k = 0; k < 5; k++) {
      clearLayer();
      const pu = k / 4;
      const lx = bx - span * 0.78 + pu * span * 1.48;
      const ly = baseY - Math.sin(pu * Math.PI) * arch * 0.32;
      const step = Math.sin(ph * 2 + k * 1.4) * 5.0;
      const kneeY = ly + 10;
      const footX = lx - 4 + step;
      const footY = ly + 22 - Math.abs(step) * 0.6;
      tube([[lx, ly], [lx - 2, kneeY], [footX, footY]], u => 2.5 - u * 1.2, (u, rd) => sample(UNDER, 0.7 - rd * 0.4, 1, 1, 0), 3);
      commit(OUT_D, OUT_L);
    }

    // 2. Four slender swaying antennae on head!
    const hx = bx + span * 0.88, hy = baseY - 10;
    const sw = Math.sin(ph) * 6.0;
    const antDefs = [
      [[hx + 6, hy - 8], [hx + 22, hy - 28 + sw * 0.6], [hx + 34, hy - 38 + sw]],
      [[hx + 10, hy - 4], [hx + 28, hy - 14 + sw * 0.5], [hx + 42, hy - 16 + sw * 0.8]],
      [[hx + 10, hy + 2], [hx + 28, hy + 2 + sw * 0.4], [hx + 40, hy + 9 + sw * 0.6]],
      [[hx + 6, hy + 6], [hx + 20, hy + 18 + sw * 0.3], [hx + 30, hy + 26 + sw * 0.5]]
    ];
    for (let k = 0; k < 4; k++) {
      clearLayer();
      tube(antDefs[k], u => 2.6 - u * 1.5, (u, rd, dx, dy, x, y) => sample(u > 0.7 ? ANT : SHELL, 0.66 - rd * 0.35, x, y, 0.03), 4);
      const tip = antDefs[k][2];
      ell(tip[0], tip[1], 2.2, 2.2, ANT[3]);
      commit(OUT_D, OUT_L);
    }

    // 3. Six overlapping rounded purple chitin carapace segments (tail -> head!)
    const segs = [
      { u: 0.00, rx: 14, ry: 13 },
      { u: 0.20, rx: 18, ry: 17 },
      { u: 0.40, rx: 21, ry: 21 },
      { u: 0.60, rx: 21, ry: 21 },
      { u: 0.80, rx: 19, ry: 19 },
      { u: 1.00, rx: 17, ry: 17 }
    ];
    for (let k = 0; k < segs.length; k++) {
      clearLayer();
      const s = segs[k];
      const sx = bx - span * 0.8 + s.u * span * 1.66;
      const sy = baseY - Math.sin(s.u * Math.PI) * arch - 8;
      // Soft underbelly plate
      ell(sx, sy + s.ry * 0.42, s.rx * 0.82, s.ry * 0.48, UNDER[1]);
      // Glossy segmented shell dome
      ell(sx, sy, s.rx, s.ry, (nx, ny, d2, x, y) => {
        let lv = 0.72 - ny * 0.48 - nx * 0.22 - d2 * 0.22;
        if (ny < -0.58 && nx < 0.25) lv += 0.24; // carapace gloss!
        if (ny > 0.45) lv -= 0.18;
        // Raised dorsal ridge spine band
        if (k > 0 && k < 5 && ny < -0.35 && Math.abs(nx) < 0.22) lv += 0.16;
        return sample(SHELL, lv, x, y, 0.045);
      });
      // Tiny glowing bioluminescent side pore dot on middle segments
      if (k >= 1 && k <= 4) {
        ell(sx + 1, sy + 5, 2.2, 1.8, ANT[2]);
      }
      if (k === 5) {
        // Tiny alien mandible pincers under head
        poly([[sx + 10, sy + 9], [sx + 19, sy + 14], [sx + 13, sy + 15]], SHELL[1]);
        // Glowing red compound eyes!
        ell(sx + 8, sy - 4, 5.2, 5.8, (nx, ny, d2, x, y) => sample(EYE, 0.82 - Math.sqrt(d2) * 0.52, x, y, 0.02));
        lpxR(sx + 7, sy - 6, WHITE);
        ell(sx + 13, sy + 3, 2.6, 2.8, EYE[3]);
      }
      commit(OUT_D, OUT_L);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return voidparasite_hi;
},
function(){
const plasmawisp_hi = (() => {
  // プラズマ球体　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#112147"), OUT_L = hex("#26519e");
  const CORE = ramp(["#154ac4", "#1ea3ff", "#6ce2ff", "#c7f7ff", "#f2fdff", "#ffffff"], 10);
  const RING1 = ramp(["#1841b8", "#2d92ff", "#85e9ff", "#ffffff"], 6);
  const RING2 = ramp(["#3e46c9", "#727eff", "#b5d6ff", "#ffffff"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const pulse = Math.sin(ph * 2);
    const cx = 82, cy = 82;
    const rCore = 28.0 + pulse * 3.5;

    const drawRingHalf = (tilt, rot, front, pal) => {
      const a = 60, b = 21;
      const cs = Math.cos(tilt), sn = Math.sin(tilt);
      const steps = 90;
      clearLayer();
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const z = Math.sin(ang);
        const keep = front ? z >= -0.05 : z < 0.05;
        const jag = Math.sin(ang * 7 + ph * 4) * 3.4 + Math.cos(ang * 13 - ph * 6) * 1.4;
        const lx = Math.cos(ang + rot) * (a + jag);
        const ly = Math.sin(ang + rot) * (b + jag * 0.35);
        const x = cx + lx * cs - ly * sn;
        const y = cy + lx * sn + ly * cs;
        if (keep && prev) {
          const br = front ? 0.50 + Math.max(0, z) * 0.28 : 0.20 + (z + 1) * 0.18;
          cap(prev[0], prev[1], x, y, front ? 3.2 : 2.5, front ? 3.2 : 2.5, (u, rd) => {
            // Crisp electric rim-to-white-core filament (not flat white worms!)
            const v = br + (1 - rd) * (front ? 0.34 : 0.18) - rd * 0.32;
            return sample(pal, v, x | 0, y | 0, 0.03);
          });
        }
        prev = keep ? [x, y] : null;
      }
      commit(OUT_D, OUT_L);
    };

    // 1. Back halves of counter-rotating tilted electric rings!
    drawRingHalf(0.62, ph, false, RING1);
    drawRingHalf(-0.62, -ph, false, RING2);

    // 2. Central glowing white-blue plasma core sphere with crackling internal bands
    clearLayer();
    ell(cx, cy, rCore, rCore, (nx, ny, d2, x, y) => {
      const dist = Math.sqrt(d2);
      const swirl = Math.sin(dist * 7 - ph * 4 + Math.atan2(ny, nx) * 2) * 0.14;
      const lv = clamp(1.08 - dist * 0.88 + swirl, 0, 1);
      return sample(CORE, lv, x, y, 0.045);
    });
    // Crisp dark border around plasma core edge
    commit(OUT_D, OUT_L);

    // 3. Front halves of counter-rotating diagonal electric rings!
    drawRingHalf(0.62, ph, true, RING1);
    drawRingHalf(-0.62, -ph, true, RING2);

    // 4. Orbiting luminous spark nodes along rings
    for (let k = 0; k < 2; k++) {
      const tilt = k === 0 ? 0.62 : -0.62;
      const ang = (k === 0 ? ph : -ph) + k * 2.4;
      const lx = Math.cos(ang) * 60, ly = Math.sin(ang) * 21;
      const sx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const sy = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      sparkle(sx, sy, 5 + (t & 1), WHITE, k === 0 ? RING1[2] : RING2[2]);
    }
    // Inner core specular sparkle
    sparkle(cx - 7, cy - 8, 4, WHITE, CORE[7]);

    return flush();
  };
})();
return plasmawisp_hi;
},
function(){
const mutantblob_hi = (() => {
  // 変異アメーバ　12fps・48コマ
  const S = 164;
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


  const OUT_D = hex("#122614"), OUT_L = hex("#2e6632");
  const OOZE = ramp(["#115422", "#1e8531", "#38bd3c", "#74ed45", "#b8ff69", "#ebffb5"], 9);
  const EYE = ramp(["#b3680c", "#e8a814", "#ffdb38", "#fff699", "#ffffff"], 7);
  const PUPIL = hex("#1c2b12");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const w1 = Math.sin(ph), w2 = Math.cos(ph * 2);
    const b1 = t >= 6 && t <= 9;
    const b2 = t >= 22 && t <= 25;
    const b3 = t >= 36 && t <= 39;
    const cx = 82, cy = 88;

    // 1. Rippling fluorescent lime-green amorphous blob body (NO flat ground!)
    clearLayer();
    const lobePts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rx = 56 + Math.sin(a * 3 + ph) * 6.5 + Math.cos(a * 2 - ph) * 4.5;
      const ry = 40 + Math.cos(a * 3 - ph * 2) * 5.0;
      const bulge = (a > -1.3 && a < 0.7) ? 5.0 : 0; // slightly fuller right-facing side!
      lobePts.push([cx + Math.cos(a) * (rx + bulge), cy + Math.sin(a) * ry + (Math.sin(a) > 0 ? 4 : -4)]);
    }
    spoly(lobePts, (u, v, x, y) => {
      const dx = (x - cx) / 56, dy = (y - cy) / 42;
      let lv = 0.62 - dy * 0.44 - dx * 0.14;
      const warp = Math.sin(x * 0.12 + ph) * Math.cos(y * 0.14 - ph);
      if (warp > 0.55) lv += 0.12;
      if (dy > 0.45) lv -= 0.18;
      if (dy < -0.58) lv += 0.16;
      return sample(OOZE, lv, x, y, 0.05);
    }, 5);
    // Rising glossy slime surface bubbles
    const bubs = [
      [cx - 32, cy - 32 - Math.round(Math.sin(ph) * 5), 11],
      [cx + 18, cy - 38 + Math.round(Math.cos(ph) * 5), 14],
      [cx + 46, cy - 10 - Math.round(w2 * 4), 10],
      [cx - 46, cy + 8 + Math.round(w1 * 3), 9]
    ];
    for (const [bx, by, br] of bubs) {
      ell(bx, by, br, br, (nx, ny, d2, x, y) => {
        if (d2 < 0.25 && nx < 0 && ny < 0) return OOZE[8];
        return sample(OOZE, 0.76 - nx * 0.28 - ny * 0.34, x, y, 0.04);
      });
    }
    // Translucent-look internal suspended bubbles
    for (const [ix, iy, ir] of [[cx - 26, cy + 16, 6], [cx + 28, cy + 20, 7], [cx - 4, cy + 26, 4.5], [cx + 8, cy - 22, 5]]) {
      ell(ix, iy + Math.round(Math.sin(ph + ix) * 2), ir, ir * 0.9, (nx, ny, d2) => d2 > 0.65 ? OOZE[6] : OOZE[2]);
      lpxR(ix - ir * 0.35, iy - ir * 0.35, OOZE[8]);
    }
    // Crisp curved wet specular highlight crescent on upper-left
    cap(cx - 36, cy - 16, cx - 22, cy - 26, 3.0, 2.2, OOZE[8]);
    cap(cx + 8, cy - 28, cx + 22, cy - 26, 2.2, 1.8, OOZE[8]);
    commit(OUT_D, OUT_L);

    // 2. Three yellow eyes of distinct sizes blinking independently!
    const drawEye = (ex, ey, er, blink) => {
      clearLayer();
      if (blink) {
        ell(ex, ey, er, er * 0.78, (nx, ny, d2, x, y) => sample(OOZE, 0.56 - ny * 0.22, x, y, 0.03));
        lline(ex - er * 0.75, ey + 1, ex + er * 0.75, ey + 1, OUT_D);
      } else {
        ell(ex, ey, er, er * 1.04, (nx, ny, d2, x, y) => {
          return sample(EYE, 0.86 - Math.sqrt(d2) * 0.42 - ny * 0.14, x, y, 0.03);
        });
        ell(ex + er * 0.2, ey + er * 0.06, Math.max(2, er * 0.34), Math.max(2.5, er * 0.44), PUPIL);
        lpxR(ex - er * 0.3, ey - er * 0.32, WHITE);
        if (er >= 9) lpxR(ex - er * 0.2, ey - er * 0.22, WHITE);
      }
      commit(OUT_D, OUT_L);
    };
    drawEye(cx - 10, cy - 6 + Math.round(w1 * 3), 13.5, b1);
    drawEye(cx + 22, cy - 11 - Math.round(w2 * 2.5), 10.0, b2);
    drawEye(cx + 10, cy + 16 + Math.round(w1 * 2), 7.8, b3);

    // Playful wavy ooze mouth
    clearLayer();
    for (let i = -8; i <= 12; i++) {
      const my = cy + 25 + Math.round(Math.sin(i * 0.55 + ph) * 1.6);
      opx(cx + 26 + i, my, OUT_D, 1);
      opx(cx + 26 + i, my + 1, OOZE[0], 1);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return mutantblob_hi;
}
]);
