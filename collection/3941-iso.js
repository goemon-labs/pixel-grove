window.pixelBatch("3941-iso",[
function(){
const copy_clipboard_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [164,180,210],  // 2 sheet dark side
    [222,232,248],  // 3 sheet front mid
    [255,255,255],  // 4 pure white top/spec
    [116,136,174],  // 5 text gray bars
    [16,100,64],    // 6 green check dark
    [42,196,112],   // 7 green check mid
    [144,250,184]   // 8 green check bright
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let shift = 0, dy = 0, showCheck = false;
    if (u >= 0.16 && u < 0.34) {
      const k = ease((u - 0.16) / 0.18);
      shift = Math.round(k * 5);
      dy = -Math.round(Math.sin(k * Math.PI) * 2);
    } else if (u >= 0.34 && u < 0.68) {
      shift = 5; showCheck = true;
    } else if (u >= 0.68 && u < 0.88) {
      shift = Math.round((1 - ease((u - 0.68) / 0.20)) * 5);
    }

    // Back overlapping white 3D rounded sheet (upper-left)
    layer(() => {
      slabY(12, 10, 30, 36, 5,
        (i, j) => inRR(i, j, 0, 0, 30, 36, 4),
        (i, j) => {
          if (j === 0 || i === 0) return 4;
          if (j >= 8 && j <= 9 && i >= 6 && i <= 21) return 5;
          if (j >= 14 && j <= 15 && i >= 6 && i <= 17) return 5;
          if (j >= 34 || i >= 28) return 2;
          return 2;
        },
        4, 2, 3
      );
    }, 1);

    // Front overlapping white 3D rounded sheet (slides right on copy!)
    const fx = 24 + shift, fy = 19 + Math.floor(shift * 0.5) + dy;
    layer(() => {
      slabY(fx, fy, 30, 36, 5,
        (i, j) => inRR(i, j, 0, 0, 30, 36, 4),
        (i, j) => {
          if (j === 0 || i === 0) return 4;
          if (!showCheck) {
            if (j >= 8 && j <= 10 && i >= 6 && i <= 22) return 5;
            if (j >= 14 && j <= 16 && i >= 6 && i <= 23) return 5;
            if (j >= 20 && j <= 22 && i >= 6 && i <= 18) return 5;
            if (j >= 26 && j <= 27 && i >= 6 && i <= 20) return 2;
          }
          if (j >= 34 || i >= 28) return 2;
          return 3;
        },
        4, 2, 3
      );
      if (showCheck) {
        const cx = fx + 15, cy = fy + Math.floor(15 * 0.5) + 17;
        disc2d(cx, cy, 9.2, 8.8, 7);
        disc2d(cx - 1, cy - 1, 6.8, 6.5, 8);
        disc2d(cx + 0.5, cy + 0.5, 7.2, 7.0, 7);
        line2d(cx - 5, cy, cx - 1, cy + 4, 4, 1.4);
        line2d(cx - 1, cy + 4, cx + 6, cy - 4, 4, 1.4);
        px(fx + 25, fy + 16, 8);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return copy_clipboard_iso;
},
function(){
const markdown_doc_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [164,180,210],  // 2 sheet dark side
    [222,232,248],  // 3 sheet front mid
    [255,255,255],  // 4 pure white
    [18,68,164],    // 5 blue dark side
    [48,142,244],   // 6 blue front mid
    [126,208,255],  // 7 blue top bright
    [120,138,174]   // 8 gray bars
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let ay = 0, lit = false;
    if (u >= 0.18 && u < 0.44) {
      ay = Math.round(Math.sin(((u - 0.18) / 0.26) * Math.PI) * 4);
      lit = u >= 0.28;
    } else if (u >= 0.44 && u < 0.68) {
      lit = true;
    }

    // Tall chunky white 3D dog-eared document sheet facing down-left
    const ox = 17, oy = 9, W = 38, H = 46;
    layer(() => {
      slabY(ox, oy, W, H, 7,
        (i, j) => inRR(i, j, 0, 0, W, H, 4) && !(i >= 30 && j < 8 && (i - 30) > j),
        (i, j) => {
          if (i >= 29 && j < 9) return (i === 29 || j === 8) ? 8 : 2;
          if (j === 0 || i === 0) return 4;
          if (j >= H - 2 || i >= W - 2) return 2;
          return 3;
        },
        4, 2, 3
      );
      // Raised bold 3D blue downward arrow on front face
      const aMask = (i, j) => {
        if (j < 12 && i >= 7 && i <= 15) return true;
        if (j >= 11 && j <= 21) return Math.abs(i - 11) <= Math.max(0, (21 - j) * 1.12);
        return false;
      };
      slabY(ox + 8, oy + Math.floor(8 * 0.5) + 8 + ay, 23, 22, 3, aMask,
        (i, j) => (j === 0 || (j === 11 && i >= 2 && i <= 20) ? 7 : i >= 14 ? 5 : 6),
        7, 5, 6
      );
      // Two raised horizontal bars underneath
      const cB = lit ? [5, 6, 7] : [2, 8, 2];
      slabY(ox + 7, oy + Math.floor(7 * 0.5) + 33, 24, 4, 2,
        (i, j) => inRR(i, j, 0, 0, 24, 4, 1),
        (i, j) => (j === 0 ? cB[2] : cB[1]),
        cB[2], cB[0], cB[1]
      );
      slabY(ox + 10, oy + Math.floor(10 * 0.5) + 39, 18, 4, 2,
        (i, j) => inRR(i, j, 0, 0, 18, 4, 1),
        (i, j) => (j === 0 ? cB[2] : cB[1]),
        cB[2], cB[0], cB[1]
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return markdown_doc_iso;
},
function(){
const json_braces_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,22,38],     // 1 outline
    [16,104,110],   // 2 teal dark side
    [34,182,178],   // 3 teal front mid
    [126,238,228],  // 4 teal top bright
    [176,68,14],    // 5 orange dark
    [246,132,36],   // 6 orange mid
    [255,204,118],  // 7 orange bright
    [18,68,164],    // 8 blue dark
    [48,142,244],   // 9 blue mid
    [134,212,255],  // 10 blue bright
    [188,122,14],   // 11 yellow dark
    [255,208,42],   // 12 yellow mid
    [255,246,158],  // 13 yellow bright
    [255,255,255]   // 14 pure white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let spread = 0;
    if (u < 0.35) spread = Math.round(ease(u / 0.35) * 3);
    else if (u < 0.65) spread = 3;
    else spread = Math.round((1 - ease((u - 0.65) / 0.35)) * 3);
    const activeDot = Math.floor(u * 3) % 3;

    const lPts = [
      [11, 0], [6, 0], [3, 3], [3, 16], [0, 19], [0, 22], [3, 25], [3, 38],
      [6, 41], [11, 41], [11, 36], [8, 36], [8, 24], [5, 21], [8, 17], [8, 5], [11, 5]
    ];
    const rPts = lPts.map(([x, y]) => [11 - x, y]);
    const inPoly = (pts, px0, py0) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };

    // Left extruded 3D teal curly brace
    const lx = 15 - spread, ly = Math.round(11 - spread * 0.5);
    layer(() => {
      slabY(lx, ly, 13, 42, 6,
        (i, j) => inPoly(lPts, i, j),
        (i, j) => (j <= 2 || i <= 3 ? 4 : j >= 38 ? 2 : 3),
        4, 2, 3
      );
    }, 1);

    // 3 glossy 3D colored spheres stacked cleanly inside braces
    const dots = [
      [38, 25, [5, 6, 7]],
      [38, 40, [8, 9, 10]],
      [38, 55, [11, 12, 13]]
    ];
    for (let i = 0; i < 3; i++) {
      const [dx, dy, c] = dots[i];
      const lit = i === activeDot;
      layer(() => {
        sphere3d(dx, dy, lit ? 6.0 : 5.1, c[0], lit ? c[2] : c[1], lit ? 14 : c[2], 14);
      }, 1);
    }

    // Right extruded 3D teal curly brace
    const rx = 50 + spread, ry = Math.round(28 + spread * 0.5);
    layer(() => {
      slabY(rx, ry, 13, 42, 6,
        (i, j) => inPoly(rPts, i, j),
        (i, j) => (j <= 2 || i <= 3 ? 4 : j >= 38 ? 2 : 3),
        4, 2, 3
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return json_braces_iso;
},
function(){
const csv_export_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,38],     // 1 outline
    [164,180,206],  // 2 sheet dark side
    [232,244,238],  // 3 sheet front mint-white
    [255,255,255],  // 4 pure white
    [118,188,146],  // 5 grid lines
    [186,238,202],  // 6 header/highlight row
    [16,100,64],    // 7 arrow dark side
    [42,196,112],   // 8 arrow green mid
    [134,244,174]   // 9 arrow top bright
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const dart = u < 0.36 ? ease(u / 0.36) : u < 0.60 ? 1 : 1 - ease((u - 0.60) / 0.40);
    const ad = Math.round(dart * 5);
    const activeRow = Math.floor(u * 4) % 4;

    // Chunky 3D mint-white spreadsheet tablet facing down-left
    const ox = 11, oy = 11, W = 39, H = 40;
    layer(() => {
      slabY(ox, oy, W, H, 6,
        (i, j) => inRR(i, j, 0, 0, W, H, 4),
        (i, j) => {
          if (j === 0 || i === 0) return 4;
          if (j >= H - 2 || i >= W - 2) return 2;
          if (i >= 2 && i < W - 2 && j >= 2 && j < H - 2) {
            if (j === 10 || j === 19 || j === 28 || j === 37) return 5;
            if (i === 13 || i === 26) return 5;
            if (j < 10) {
              if (j >= 5 && j <= 6 && ((i >= 4 && i <= 10) || (i >= 15 && i <= 23) || (i >= 28 && i <= 34))) return 4;
              return 6;
            }
            const rowIdx = j < 19 ? 1 : j < 28 ? 2 : 3;
            if (activeRow === rowIdx) return 6;
          }
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    // Bold extruded 3D green export arrow darting up-right!
    const ax = 41 + ad, ay = 22 - ad;
    const inPoly = (pts, px0, py0) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    const arrowPts = [[10, 0], [22, 0], [22, 12], [17, 7], [6, 18], [2, 14], [13, 3]];
    layer(() => {
      slabY(ax, ay, 24, 20, 4,
        (i, j) => inPoly(arrowPts, i, j),
        (i, j) => (j <= 2 ? 9 : i >= 19 || j >= 14 ? 7 : 8),
        9, 7, 8
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return csv_export_iso;
},
function(){
const thread_reply_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,40],     // 1 outline
    [18,68,164],    // 2 blue dark side
    [48,142,244],   // 3 blue front mid
    [126,208,255],  // 4 blue top bright
    [22,126,184],   // 5 cyan dark side
    [68,204,248],   // 6 cyan front mid
    [164,238,255],  // 7 cyan top bright
    [142,158,190],  // 8 gray rail dark
    [255,255,255]   // 9 pure white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const up = (u + 0.48) % 1;
    let sc = 1, bounce = 0;
    if (up < 0.22) {
      const k = ease(up / 0.22);
      sc = 0.2 + 0.8 * k;
      bounce = -Math.round(Math.sin(k * Math.PI) * 3);
    } else if (up < 0.72) sc = 1;
    else sc = 1 - ease((up - 0.72) / 0.28) * 0.8;

    // 3D gray L-shaped connector rail descending from top bubble
    layer(() => {
      line2d(19, 34, 19, 50, 8, 1.5);
      line2d(19, 50, 34, 56, 8, 1.5);
      line2d(18, 34, 18, 49, 9, 0);
    }, 1);

    // Top large chunky 3D vivid blue speech bubble
    layer(() => {
      slabY(11, 10, 44, 24, 6,
        (i, j) => inRR(i, j, 0, 0, 44, 20, 6) || (j >= 19 && j < 24 && i >= 6 && i <= 14 && (j - 19) <= (14 - i)),
        (i, j) => {
          if (j >= 5 && j <= 7 && i >= 7 && i <= 32) return 9;
          if (j >= 11 && j <= 13 && i >= 7 && i <= 24) return 4;
          if (j === 0 || i === 0) return 4;
          if (j >= 18) return 2;
          return 3;
        },
        4, 2, 3, 9
      );
    }, 1);

    // Lower smaller chunky 3D cyan reply bubble bouncing smoothly in/out!
    if (sc > 0.28) {
      const bw = Math.max(8, Math.round(32 * sc));
      const bh = Math.max(6, Math.round(18 * sc));
      const bx = 46 - Math.round(bw / 2);
      const by = 46 - Math.round(bh / 2) + bounce;
      layer(() => {
        slabY(bx, by, bw, bh, Math.max(2, Math.round(5 * sc)),
          (i, j) => inRR(i, j, 0, 0, bw, bh, Math.max(2, Math.round(5 * sc))),
          (i, j) => {
            if (sc > 0.72) {
              if (j >= 4 && j <= 6 && i >= 6 && i <= bw - 7) return 9;
              if (j >= 9 && j <= 11 && i >= 6 && i <= bw - 13) return 7;
            }
            if (j === 0) return 7;
            if (j >= bh - 2) return 5;
            return 6;
          },
          7, 5, 6, 9
        );
      }, 1);
    }

    flush(1);
    return canvas;
  };
})();
return thread_reply_iso;
},
function(){
const emoji_react_iso = (() => {
  const PAL = [
    [0,0,0],
    [32,18,26],     // 1 outline
    [192,114,14],   // 2 smiley dark side
    [255,204,36],   // 3 smiley yellow mid
    [255,238,118],  // 4 smiley bright top
    [76,40,22],     // 5 eyes/smile dark brown
    [255,148,118],  // 6 blush cheeks
    [18,68,164],    // 7 plus badge dark
    [48,142,244],   // 8 plus badge mid
    [126,208,255],  // 9 plus badge bright
    [164,22,46],    // 10 heart dark side
    [238,48,76],    // 11 heart red mid
    [255,152,164],  // 12 heart bright hi
    [255,255,255]   // 13 pure white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const pop = u >= 0.14 && u < 0.36 ? Math.sin(((u - 0.14) / 0.22) * Math.PI) : 0;
    const hT = u >= 0.22 && u < 0.86 ? (u - 0.22) / 0.64 : -1;

    // Chunky extruded 3D yellow smiley medallion facing down-left!
    const R = 19, sz = R * 2 + 3, c0 = R + 1;
    const ox = 10, oy = 16;
    layer(() => {
      slabY(ox, oy, sz, sz, 8,
        (i, j) => Math.hypot(i - c0, j - c0) <= R,
        (i, j) => {
          const dx = i - c0, dy = j - c0;
          // Cute eyes + highlights
          if (Math.hypot((dx + 7) / 2.3, (dy + 4) / 3.0) <= 1.0) return (dx === -8 && dy === -5) ? 13 : 5;
          if (Math.hypot((dx - 7) / 2.3, (dy + 4) / 3.0) <= 1.0) return (dx === 6 && dy === -5) ? 13 : 5;
          // Rosy blush cheeks
          if (Math.hypot((dx + 12) / 2.4, (dy - 2) / 1.5) <= 1.0) return 6;
          if (Math.hypot((dx - 12) / 2.4, (dy - 2) / 1.5) <= 1.0) return 6;
          // Cheerful curved smile
          const sd = Math.hypot(dx, dy - 1.5);
          if (dy >= 3 && sd >= 6.8 && sd <= 9.6 && Math.abs(dx) <= 8.6) return 5;
          const d = Math.hypot(dx, dy);
          if (d >= R - 4.0 && dy < -5) return 4;
          if (d >= R - 3.0 && (dx > 7 || dy > 9)) return 2;
          return 3;
        },
        4, 2, 3, 13
      );
    }, 1);

    // Small chunky 3D blue circular plus badge overlapping upper-right
    const px0 = 40, py0 = 11 - Math.round(pop * 2.5);
    layer(() => {
      const r = 9;
      slabY(px0, py0, r * 2 + 2, r * 2 + 2, 5,
        (i, j) => Math.hypot(i - r, j - r) <= r - 0.2,
        (i, j) => {
          if ((Math.abs(i - r) <= 1.3 && Math.abs(j - r) <= 4.5) || (Math.abs(j - r) <= 1.3 && Math.abs(i - r) <= 4.5)) return 13;
          return j < r - 3 ? 9 : j > r + 4 ? 7 : 8;
        },
        9, 7, 8
      );
    }, 1);

    // Floating chunky 3D crimson heart drifting up from right side
    if (hT >= 0 && hT < 0.92) {
      const hx = Math.round(57 + Math.sin(hT * Math.PI * 2) * 2);
      const hy = Math.round(48 - hT * 28);
      const s = hT > 0.72 ? 0.8 : 1.0;
      layer(() => {
        slabY(hx - 6, hy - 6, 13, 12, 3,
          (i, j) => {
            const x = (i - 6) / s, y = (j - 4) / s;
            if (Math.hypot(x + 2.5, y) <= 2.9 || Math.hypot(x - 2.5, y) <= 2.9) return true;
            return y >= 0 && y <= 6.2 && Math.abs(x) <= (5.4 - y * 0.88);
          },
          (i, j) => (i < 5 && j < 4 ? 12 : j > 7 ? 10 : 11),
          12, 10, 11
        );
      }, 1);
    }

    flush(1);
    return canvas;
  };
})();
return emoji_react_iso;
},
function(){
const live_presence_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,28,34],     // 1 outline
    [12,102,64],    // 2 core dark green
    [28,196,112],   // 3 core emerald mid
    [112,242,162],  // 4 ripple bright mint
    [176,252,208],  // 5 ripple fade pale
    [255,255,255]   // 6 pure white spec
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const coreR = 11.2 + pulse * 1.6;
    const cx = 40, cy = 44;

    // Two concentric 2:1 elliptical pale-green ripples expanding across the flat iso plane!
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const rx = 14 + p * 18;
      const ry = rx * 0.5;
      const th = p < 0.48 ? 2.6 : 1.5;
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        if (p >= 0.62 && ((Math.floor(a * 4) & 1) === 1)) continue;
        for (let w = 0; w < th; w += 0.9) {
          px(Math.round(cx + Math.cos(a) * (rx - w)), Math.round(cy + Math.sin(a) * (ry - w * 0.5)), p < 0.3 ? 4 : 5);
        }
      }
    }

    // Thick 3D emerald green base pedestal pad + glossy pulsing core sphere!
    layer(() => {
      cylZ(cx, cy + 3, 3, 13.0, 6.5, 3, 4, (u2) => (u2 < 0 ? 3 : 2));
      sphere3d(cx, cy - 4, coreR, 2, 3, 4, 6);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return live_presence_iso;
},
function(){
const multi_cursor_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,40],     // 1 outline
    [18,68,164],    // 2 blue dark side
    [48,142,244],   // 3 blue front mid
    [134,212,255],  // 4 blue top bright
    [176,68,14],    // 5 orange dark side
    [246,132,36],   // 6 orange front mid
    [255,198,102],  // 7 orange top bright
    [255,255,255]   // 8 pure white spec
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let k = 0;
    if (u < 0.42) k = ease(u / 0.42);
    else if (u < 0.56) k = 1;
    else if (u < 0.96) k = 1 - ease((u - 0.56) / 0.40);

    const bx = Math.round(11 + k * 17);
    const by = Math.round(41 - k * 18);
    const ox = Math.round(43 - k * 17);
    const oy = Math.round(11 + k * 18);

    if (k > 0.08 && k < 0.94) {
      px(bx - 2, by + 23, 4); px(bx - 6, by + 26, 4);
      px(ox + 23, oy - 2, 7); px(ox + 26, oy - 5, 7);
    }

    const inPoly = (pts, px0, py0) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };

    // Blue extruded 3D arrow cursor pointing up-right
    const bPts = [[19, 0], [13, 21], [9, 13], [3, 19], [0, 16], [6, 10], [0, 6]];
    layer(() => {
      slabY(bx, by, 21, 22, 5,
        (i, j) => inPoly(bPts, i, j),
        (i, j) => (j <= 3 ? 8 : i < 10 ? 4 : 3),
        4, 2, 3
      );
    }, 1);

    // Orange extruded 3D arrow cursor pointing down-left
    const oPts = [[0, 21], [6, 0], [10, 8], [16, 2], [19, 5], [13, 11], [19, 15]];
    layer(() => {
      slabY(ox, oy, 21, 22, 5,
        (i, j) => inPoly(oPts, i, j),
        (i, j) => (j <= 3 ? 7 : i < 10 ? 6 : 5),
        7, 5, 6, 8
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return multi_cursor_iso;
},
function(){
const empty_state_box_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,22,40],     // 1 outline
    [104,118,148],  // 2 deep shade / trim
    [154,172,202],  // 3 right face shaded blue-gray
    [204,218,238],  // 4 left face lit blue-gray
    [234,242,252],  // 5 bright flap top
    [58,68,94],     // 6 cavity empty interior
    [255,255,255]   // 7 pure white specular
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const rock = Math.round(Math.sin(u * Math.PI * 2) * 1.4);

    // 3 small floating pale puff spheres rising from open empty box mouth!
    for (let i = 0; i < 3; i++) {
      const p = (u + i * 0.33) % 1;
      const fx = Math.round(30 + i * 10 + Math.sin(p * Math.PI * 2) * 2);
      const fy = Math.round(34 - p * 20);
      const r = p > 0.72 ? 2.0 : 3.0;
      if (p < 0.90) {
        layer(() => {
          sphere3d(fx, fy, r, 3, p > 0.55 ? 4 : 5, 7, 7);
        }, 1);
      }
    }

    // True 3D isometric pale blue-gray open empty box
    const ox = 40 + rock, oy = 50;
    layer(() => {
      poly2d([iso(ox, oy, -11, -11, 12), iso(ox, oy, 11, -11, 12), iso(ox, oy, 11, -18, 19), iso(ox, oy, -11, -18, 19)], 4);
      poly2d([iso(ox, oy, 11, -11, 12), iso(ox, oy, 11, 11, 12), iso(ox, oy, 18, 11, 19), iso(ox, oy, 18, -11, 19)], 3);
      poly2d([iso(ox, oy, -11, -11, 12), iso(ox, oy, 11, -11, 12), iso(ox, oy, 11, 11, 12), iso(ox, oy, -11, 11, 12)], 6);
      poly2d([iso(ox, oy, -11, 11, 12), iso(ox, oy, 11, 11, 12), iso(ox, oy, 11, 11, -7), iso(ox, oy, -11, 11, -7)], 4);
      poly2d([iso(ox, oy, 11, 11, 12), iso(ox, oy, 11, -11, 12), iso(ox, oy, 11, -11, -7), iso(ox, oy, 11, 11, -7)], 3);
      line2d(...iso(ox, oy, 11, 11, 12), ...iso(ox, oy, 11, 11, -7), 2, 0.7);
      line2d(...iso(ox, oy, -11, 11, -6), ...iso(ox, oy, 11, 11, -6), 2, 0);
      line2d(...iso(ox, oy, 11, 11, -6), ...iso(ox, oy, 11, -11, -6), 2, 0);
      poly2d([iso(ox, oy, -11, 11, 12), iso(ox, oy, 11, 11, 12), iso(ox, oy, 11, 18, 8), iso(ox, oy, -11, 18, 8)], 5);
      poly2d([iso(ox, oy, 11, 11, 12), iso(ox, oy, 11, -11, 12), iso(ox, oy, 18, -11, 8), iso(ox, oy, 18, 11, 8)], 4);
      line2d(...iso(ox, oy, -11, 18, 8), ...iso(ox, oy, 11, 18, 8), 7, 0);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return empty_state_box_iso;
},
function(){
const onboarding_tour_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [142,158,190],  // 2 rail/base dark
    [212,224,242],  // 3 dot shaded side
    [255,255,255],  // 4 pure white dot top
    [22,126,188],   // 5 spotlight dark
    [68,204,248],   // 6 spotlight cyan mid
    [164,238,255],  // 7 spotlight bright glow
    [164,22,40],    // 8 flag dark red
    [234,48,66],    // 9 flag crimson mid
    [255,134,142],  // 10 flag bright hi
    [186,198,220]   // 11 pole silver
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    // 3 stepping-stone pedestal positions along a 2:1 diagonal line!
    const dots = [[21, 43], [40, 52], [59, 61]];
    let sp = 0, flagPop = 0;
    if (u < 0.25) sp = 0;
    else if (u < 0.42) sp = ease((u - 0.25) / 0.17);
    else if (u < 0.56) sp = 1;
    else if (u < 0.72) sp = 1 + ease((u - 0.56) / 0.16);
    else if (u < 0.90) { sp = 2; flagPop = Math.sin(((u - 0.72) / 0.18) * Math.PI); }
    else sp = 2 - ease((u - 0.90) / 0.10) * 2;

    const sx = Math.round(21 + sp * 19);
    const sy = Math.round(43 + sp * 9);

    // Sleek 3D gray rail connecting all 3 step pedestals
    layer(() => {
      line2d(dots[0][0], dots[0][1] - 2, dots[2][0], dots[2][1] - 2, 2, 2.5);
      line2d(dots[0][0], dots[0][1] - 3, dots[2][0], dots[2][1] - 3, 3, 1.0);
    }, 1);

    // 3 crisp white 3D cylindrical pedestal stepping stones
    for (const [dx, dy] of dots) {
      layer(() => {
        cylZ(dx, dy, 6, 6.8, 3.4, 4, 4, (u2) => (u2 < 0 ? 3 : 2));
      }, 1);
    }

    // Metallic flagpole + fluttering 3D crimson pennant flag rising from right dot!
    layer(() => {
      const fx = 58, fTop = 24 - Math.round(flagPop * 5);
      for (let y = fTop; y <= 54; y++) {
        px(fx - 1, y, 4); px(fx, y, 11); px(fx + 1, y, 2);
      }
      const wave = Math.round(Math.sin(u * Math.PI * 6) * (flagPop > 0.1 ? 1.8 : 0.7));
      poly2d([[fx - 1, fTop], [fx - 18, fTop + 7 + wave], [fx - 1, fTop + 14]], 8);
      poly2d([[fx - 1, fTop + 1], [fx - 16, fTop + 7 + wave], [fx - 1, fTop + 12]], 9);
      line2d(fx - 2, fTop + 1, fx - 13, fTop + 6 + wave, 10, 0);
      sphere3d(fx, fTop - 1, 2.2, 8, 9, 10, 4);
    }, 1);

    // Glowing chunky 3D cyan spotlight ring sliding along the 2:1 pedestals!
    layer(() => {
      const rX = 10.2, rY = 5.1;
      for (let k = 3; k >= 0; k--) {
        const c = k === 0 ? 6 : 5;
        for (let a = 0; a < Math.PI * 2; a += 0.05) {
          const rx0 = sx + Math.cos(a) * rX;
          const ry0 = sy - 5 + k + Math.sin(a) * rY;
          disc2d(rx0, ry0, 1.3, 1.0, k === 0 && Math.sin(a) < 0 ? 7 : c);
        }
      }
      if (flagPop > 0.25) {
        px(sx, sy - 16, 7); px(sx + 10, sy - 11, 4);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return onboarding_tour_iso;
}
]);
