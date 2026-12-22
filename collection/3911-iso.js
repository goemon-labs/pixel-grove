window.pixelBatch("3911-iso",[
function(){
const hallucination_check_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,40],     // 1 outline
    [164,180,210],  // 2 sheet dark side
    [218,230,246],  // 3 sheet front mid
    [255,255,255],  // 4 pure white top/spec
    [118,136,174],  // 5 text gray bars
    [24,114,178],   // 6 lens rim dark
    [68,188,248],   // 7 lens rim mid
    [160,228,255],  // 8 lens glass mid
    [208,244,255],  // 9 lens glass hi
    [104,60,30],    // 10 handle dark
    [176,112,56],   // 11 handle mid/lit
    [16,96,60],     // 12 shield dark side
    [40,192,110],   // 13 shield front mid
    [128,242,170]   // 14 shield top bright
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

    let scanU = 18;
    let shieldFlash = false;
    if (u < 0.45) scanU = Math.round(11 + ease(u / 0.45) * 14);
    else if (u < 0.72) { scanU = 25; shieldFlash = u < 0.60; }
    else scanU = Math.round(25 - ease((u - 0.72) / 0.28) * 14);

    // Chunky white 3D document sheet facing down-left
    const ox = 15, oy = 11, W = 35, H = 43;
    layer(() => {
      slabY(ox, oy, W, H, 6,
        (i, j) => inRR(i, j, 0, 0, W, H, 4) && !(i >= 29 && j < 6 && (i - 29) > j),
        (i, j) => {
          if (i >= 28 && j < 7) return (i === 28 || j === 6) ? 5 : 2;
          if (j === 0 || i === 0) return 4;
          if (j >= 8 && j <= 9 && i >= 5 && i <= 20) return 5;
          if (j >= 14 && j <= 15 && i >= 5 && i <= 27) return 5;
          if (j >= 20 && j <= 21 && i >= 5 && i <= 25) return 5;
          if (j >= 26 && j <= 27 && i >= 5 && i <= 22) return 5;
          if (j >= 32 && j <= 33 && i >= 5 && i <= 18) return 5;
          if (j >= H - 2 || i >= W - 2) return 2;
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    // Cyan 3D magnifying glass scanning left -> right along the angled document
    const gx = ox + scanU;
    const gy = oy + Math.floor(scanU * 0.5) + 17;
    layer(() => {
      // Wooden handle pointing down-left away from shield
      for (let d = 2; d >= 0; d--) {
        line2d(gx - 6 + d, gy + 6 - Math.floor(d * 0.5), gx - 13 + d, gy + 14 - Math.floor(d * 0.5), d === 2 ? 10 : 11, 2.0);
      }
      // Thick cyan extruded ring facing down-left
      const gw = 19, gc = 9;
      slabY(gx - gc, gy - gc - 4, gw, gw, 4,
        (i, j) => Math.hypot(i - gc, j - gc) <= 8.5,
        (i, j) => {
          const d = Math.hypot(i - gc, j - gc);
          if (d >= 6.1) return (i < gc && j < gc) ? 4 : (j > gc + 2 ? 6 : 7);
          if (j >= gc - 1 && j <= gc && i >= gc - 4 && i <= gc + 4) return 6;
          if (i - j === -2 && i >= gc - 5 && i <= gc - 1) return 4;
          return (i + j < gc * 2 - 1) ? 9 : 8;
        },
        9, 6, 7
      );
    }, 1);

    // Thick emerald green 3D shield badge with crisp raised white checkmark
    const shY = shieldFlash ? 39 : 41;
    const shMask = (i, j) => {
      const x = i - 11, y = j - 12;
      if (y < -11 || y > 11) return false;
      const hw = y < 0 ? 10.5 : Math.max(0, 10.5 * (1 - Math.pow(y / 11.2, 1.35)));
      const topSlope = y < -8 ? (Math.abs(x) <= 9.0 + (y + 11) * 0.6) : true;
      return Math.abs(x) <= hw && topSlope;
    };
    layer(() => {
      slabY(41, shY - 5, 23, 24, 5, shMask,
        (i, j) => {
          if (shieldFlash) return 4;
          if (j <= 2 || i <= 2) return 14;
          if (j >= 20 || i >= 19) return 12;
          return 13;
        },
        shieldFlash ? 4 : 14, 12, 13
      );
      // Raised white checkmark aligned to shield's 2:1 front face
      const ck = shieldFlash ? 13 : 4;
      const cx0 = 41, cy0 = shY - 5;
      const p1 = [cx0 + 6, cy0 + Math.floor(6 * 0.5) + 12];
      const p2 = [cx0 + 10, cy0 + Math.floor(10 * 0.5) + 16];
      const p3 = [cx0 + 17, cy0 + Math.floor(17 * 0.5) + 7];
      line2d(p1[0], p1[1] + 1, p2[0], p2[1] + 1, 12, 1.4);
      line2d(p2[0], p2[1] + 1, p3[0], p3[1] + 1, 12, 1.4);
      line2d(p1[0], p1[1], p2[0], p2[1], ck, 1.3);
      line2d(p2[0], p2[1], p3[0], p3[1], ck, 1.3);
      if (shieldFlash) {
        px(66, shY - 1, 4); px(40, shY - 4, 4); px(67, shY + 9, 14);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return hallucination_check_iso;
},
function(){
const model_switcher_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,40],     // 1 outline
    [28,36,66],     // 2 track dark right
    [48,62,102],    // 3 track lit front
    [82,98,142],    // 4 track top bevel
    [220,232,250],  // 5 selector mid
    [255,255,255],  // 6 white bright
    [20,74,172],    // 7 blue dark
    [52,146,244],   // 8 blue mid
    [134,212,255],  // 9 blue bright
    [88,38,160],    // 10 purple dark
    [158,82,238],   // 11 purple mid
    [214,164,255],  // 12 purple bright
    [176,68,14],    // 13 orange dark
    [246,132,36],   // 14 orange mid
    [255,200,104]   // 15 orange bright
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

    let shift = 0;
    if (u >= 0.16 && u < 0.44) shift = ease((u - 0.16) / 0.28);
    else if (u >= 0.44 && u < 0.66) shift = 1;
    else if (u >= 0.66 && u < 0.94) shift = 1 + ease((u - 0.66) / 0.28);
    else if (u >= 0.94) shift = 2;
    const glowing = (u >= 0.44 && u < 0.64) || (u < 0.12);

    // Chunky dark-slate 3D pill track angled facing down-left
    const ox = 10, oy = 18, W = 54, H = 26;
    layer(() => {
      slabY(ox, oy, W, H, 7,
        (i, j) => inRR(i, j, 0, 0, W, H, 9),
        (i, j) => {
          if (inRR(i, j, 4, 4, W - 8, H - 8, 6)) return 2;
          if (j <= 1) return 4;
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    const chips = [
      [7, 8, 9],
      [10, 11, 12],
      [13, 14, 15]
    ];
    const slotU = [11, 27, 43];
    const drawList = [];
    for (let i = 0; i < 3; i++) {
      const pos = (i + shift) % 3;
      let cu, sc = 0.88;
      if (pos <= 1) { cu = slotU[0] + pos * (slotU[1] - slotU[0]); sc = 0.88 + pos * 0.18; }
      else if (pos <= 2) { cu = slotU[1] + (pos - 1) * (slotU[2] - slotU[1]); sc = 1.06 - (pos - 1) * 0.18; }
      else { cu = slotU[2] - (pos - 2) * (slotU[2] - slotU[0]); sc = 0.72; }
      drawList.push({ i, cu, sc, front: Math.abs(pos - 1) < 0.45 });
    }
    drawList.sort((a, b) => a.sc - b.sc);

    for (const item of drawList) {
      const [cDk, cMd, cHi] = chips[item.i];
      const lit = item.front && glowing;
      const r = Math.round(8 * item.sc);
      const sz = r * 2 + 3, hc = r + 1;
      const cx0 = ox + Math.round(item.cu) - hc;
      const cy0 = oy + Math.floor(Math.round(item.cu) * 0.5) + 13 - hc;
      layer(() => {
        slabY(cx0 - (lit ? 2 : 1), cy0 - (lit ? 1 : 0), sz, sz, lit ? 5 : 3,
          (i, j) => {
            const dx = Math.abs(i - hc) / r, dy = Math.abs(j - hc) / r;
            return dx <= 1 && dy <= 0.9 && (dx * 0.58 + dy <= 1.02);
          },
          (i, j) => {
            const d = Math.hypot(i - hc, j - hc);
            if (d < 2.3) return lit ? 6 : cHi;
            if (j < hc - r * 0.45) return cHi;
            if (j > hc + r * 0.55) return cDk;
            return lit ? cHi : cMd;
          },
          lit ? 6 : cHi, cDk, cMd
        );
      }, 1);
    }

    // Raised bright white 3D selector frame around center slot
    layer(() => {
      const su = 16, sv = 1, sw = 22, sh = 24;
      slabY(ox + su - 2, oy + Math.floor(su * 0.5) + sv - 1, sw, sh, 3,
        (i, j) => inRR(i, j, 0, 0, sw, sh, 5) && !inRR(i, j, 3, 3, sw - 6, sh - 6, 3),
        (i, j) => (j <= 2 ? 6 : 5),
        6, 5, 6
      );
      if (glowing) {
        px(ox + 26, oy + 12, 6);
        px(ox + 26, oy + 39, 6);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return model_switcher_iso;
},
function(){
const deep_thinking_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,22,42],     // 1 outline
    [122,174,214],  // 2 cloud dark side
    [188,226,248],  // 3 cloud front mid
    [232,246,255],  // 4 cloud lit bevel
    [255,255,255],  // 5 pure white top/spec
    [20,74,172],    // 6 gear dark side
    [46,138,242],   // 7 gear front mid
    [118,204,255],  // 8 gear top bright
    [60,158,238],   // 9 dot dim
    [168,234,255]   // 10 dot glow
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

    const rot = u * Math.PI * 2;
    const activeDot = Math.floor(u * 3) % 3;

    // Two glossy 3D trailing thought spheres lower-left
    layer(() => { sphere3d(17, 61, 4.0, 2, 3, 4, 5); }, 1);
    layer(() => { sphere3d(26, 54, 5.4, 2, 3, 4, 5); }, 1);

    // Chunky puffy 3D sky-blue thought cloud angled facing down-left
    const puffs = [
      [13, 18, 10.5], [25, 11, 12.0], [37, 17, 10.5],
      [37, 25, 9.2], [24, 26, 10.2], [13, 24, 9.0]
    ];
    const cloudMask = (i, j) => {
      for (const [cx, cy, r] of puffs) {
        if (Math.hypot((i - cx) / r, (j - cy) / (r * 0.9)) <= 1.0) return true;
      }
      return false;
    };
    const ox = 14, oy = 11;
    layer(() => {
      slabY(ox, oy, 50, 38, 8, cloudMask,
        (i, j, at) => {
          if (!at(i, j - 1) || !at(i, j - 2)) return 5;
          if (!at(i, j + 1) || !at(i, j + 2)) return 2;
          if (j < 13) return 4;
          if (i > 38) return 2;
          return 3;
        },
        5, 2, 4
      );
      // Rotating chunky 3D extruded blue gear inside cloud face!
      const gu = 19, gv = 18;
      const gW = 22, gH = 22, gc = 11;
      const gearMask = (i, j) => {
        const dx = i - gc, dy = j - gc;
        const d = Math.hypot(dx, dy);
        if (d < 2.6) return false;
        if (d <= 6.4) return true;
        if (d <= 9.2) {
          const ang = Math.atan2(dy, dx) - rot;
          return Math.cos(ang * 8) > 0.15;
        }
        return false;
      };
      slabY(ox + gu - gc - 1, oy + Math.floor(gu * 0.5) + gv - gc - 1, gW, gH, 3,
        gearMask,
        (i, j) => {
          const d = Math.hypot(i - gc, j - gc);
          if (j < gc - 2 && i < gc + 2) return 8;
          if (d < 4.2) return 8;
          if (j > gc + 3) return 6;
          return 7;
        },
        8, 6, 7
      );
      // 3 glossy 3D glowing dots aligned on right of cloud along 2:1 slope
      for (let k = 0; k < 3; k++) {
        const du = 31 + k * 6, dv = 21;
        const sx = ox + du, sy = oy + Math.floor(du * 0.5) + dv;
        const lit = k === activeDot;
        if (lit) {
          disc2d(sx, sy - 1, 3.2, 3.2, 6);
          sphere3d(sx, sy - 1, 2.5, 7, 10, 5, 5);
        } else {
          disc2d(sx, sy, 2.8, 2.8, 6);
          sphere3d(sx, sy, 2.1, 6, 9, 8, 5);
        }
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return deep_thinking_iso;
},
function(){
const eval_benchmark_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,38],     // 1 outline
    [40,54,88],     // 2 pedestal dark right
    [66,84,126],    // 3 pedestal lit left
    [116,136,178],  // 4 pedestal top bright
    [20,72,168],    // 5 bar dark right
    [44,136,240],   // 6 bar lit left
    [114,204,255],  // 7 bar top bright
    [198,242,255],  // 8 bar gloss
    [255,255,255],  // 9 white
    [192,106,16],   // 10 star dark side
    [255,188,38],   // 11 star mid front
    [255,238,120]   // 12 star top bright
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

    const up = (u + 0.56) % 1;
    const g1 = up < 0.20 ? ease(up / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g2 = up < 0.14 ? 0.25 : up < 0.34 ? 0.25 + 0.75 * ease((up - 0.14) / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g3 = up < 0.28 ? 0.25 : up < 0.50 ? 0.25 + 0.75 * ease((up - 0.28) / 0.22) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const starPop = up >= 0.48 && up < 0.82;

    // True 3D isometric pedestal + back vertical tick rail + 3 rising blue columns!
    const ox = 27, oy = 48;
    layer(() => {
      // Base plate
      isoBox(ox, oy, 0, 0, 0, 38, 14, 5, 4, 3, 2, 8);
      // Small tick rail on back-left corner
      isoBox(ox, oy, 1, 1, 5, 4, 4, 27, 4, 3, 2);
      for (const tz of [11, 17, 23]) {
        isoBox(ox, oy, 0, 3, tz, 5, 5, tz + 2, 8, 4, 3);
      }
      // 3 ascending 3D blue columns standing on pedestal (z0=5)
      const h1 = Math.max(6, Math.round(14 * g1));
      const h2 = Math.max(8, Math.round(22 * g2));
      const h3 = Math.max(10, Math.round(30 * g3));
      const col = (x0, h) => {
        isoBox(ox, oy, x0, 3, 5, x0 + 8, 11, 5 + h,
          (x, y) => (x < x0 + 2.2 || y < 5.2 ? 8 : 7),
          (x) => (x < x0 + 2 ? 7 : 6),
          5
        );
      };
      col(6, h1);
      col(16, h2);
      col(26, h3);
    }, 1, true);

    // Rising diagonal blue 3D trend arrow gliding in front
    layer(() => {
      line2d(24, 39, 43, 22, 5, 1.9);
      line2d(24, 38, 43, 21, 7, 1.0);
      poly2d([[47, 18], [38, 20], [45, 26]], 6);
      line2d(39, 20, 46, 18, 8, 0);
    }, 1);

    // Glowing extruded golden 4-point star hovering above tallest right bar
    const sx = 57, sy = 17;
    layer(() => {
      const sr = starPop ? 6 + (t % 4 < 2 ? 1 : 0) : 5;
      const sw = sr * 2 + 3, sc = sr + 1;
      slabY(sx - sc, sy - sc - 2, sw, sw, 2,
        (i, j) => star4Mask(i, j, sc, sc, sr, 1.9),
        (i, j) => (Math.hypot(i - sc, j - sc) < 1.8 ? 9 : (i < sc && j < sc) ? 12 : 11),
        12, 10, 11
      );
      if (starPop) { px(sx - 8, sy - 4, 12); px(sx + 7, sy + 5, 9); }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return eval_benchmark_iso;
},
function(){
const git_cherrypick_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,40],     // 1 outline
    [94,108,138],   // 2 gray dark side
    [152,168,200],  // 3 gray front mid
    [216,228,246],  // 4 gray top bright
    [18,68,164],    // 5 blue dark side
    [46,138,242],   // 6 blue front mid
    [126,208,255],  // 7 blue top bright
    [168,42,20],    // 8 red-orange dark
    [244,94,34],    // 9 red-orange mid
    [255,178,94],   // 10 red-orange hi
    [255,255,255]   // 11 white spec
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

    // True 2:1 iso branch coordinates
    const Ltop = [22, 18], Lmid = [22, 35], Lbot = [22, 52];
    const Rtop = [56, 20], Rmid = [56, 40], Rbot = [56, 60];

    let nx = Lmid[0], ny = Lmid[1], flash = false;
    if (u < 0.22) { nx = Lmid[0]; ny = Lmid[1]; }
    else if (u < 0.50) {
      const k = ease((u - 0.22) / 0.28);
      nx = Math.round(Lmid[0] + k * (Rmid[0] - Lmid[0]));
      ny = Math.round(Lmid[1] + k * (Rmid[1] - Lmid[1]) - Math.sin(k * Math.PI) * 18);
    } else if (u < 0.72) {
      nx = Rmid[0]; ny = Rmid[1]; flash = u < 0.59;
    } else {
      const k = ease((u - 0.72) / 0.28);
      nx = Math.round(Rmid[0] - k * (Rmid[0] - Lmid[0]));
      ny = Math.round(Rmid[1] - k * (Rmid[1] - Lmid[1]) - Math.sin(k * Math.PI) * 13);
    }

    // Thick 3D Git branch rails + pedestals
    layer(() => {
      // Diagonal gray connector pipes (branching into blue main line)
      line2d(Lbot[0], Lbot[1], Rbot[0], Rbot[1], 2, 2.0);
      line2d(Lbot[0], Lbot[1] - 1, Rbot[0], Rbot[1] - 1, 3, 0.9);
      line2d(Ltop[0], Ltop[1], Rtop[0], Rtop[1], 2, 2.0);
      line2d(Ltop[0], Ltop[1] - 1, Rtop[0], Rtop[1] - 1, 3, 0.9);

      // Left vertical gray branch rail
      line2d(Ltop[0] + 1, Ltop[1], Lbot[0] + 1, Lbot[1], 2, 2.4);
      line2d(Ltop[0], Ltop[1], Lbot[0], Lbot[1], 3, 1.4);
      line2d(Ltop[0] - 1, Ltop[1], Lbot[0] - 1, Lbot[1], 4, 0.5);

      // Right vertical blue main rail
      line2d(Rtop[0] + 1, Rtop[1], Rbot[0] + 1, Rbot[1], 5, 2.6);
      line2d(Rtop[0], Rtop[1], Rbot[0], Rbot[1], 6, 1.5);
      line2d(Rtop[0] - 1, Rtop[1], Rbot[0] - 1, Rbot[1], 7, 0.6);

      // Glossy 3D node spheres
      sphere3d(Ltop[0], Ltop[1], 5.4, 2, 3, 4, 11);
      sphere3d(Lbot[0], Lbot[1], 5.4, 2, 3, 4, 11);
      sphere3d(Rtop[0], Rtop[1], 6.0, 5, 6, 7, 11);
      sphere3d(Rbot[0], Rbot[1], 6.0, 5, 6, 7, 11);

      // Recessed hollow origin ring (left) & target ring (right)
      disc2d(Lmid[0], Lmid[1], 5.2, 5.2, 2);
      disc2d(Lmid[0], Lmid[1], 2.8, 2.8, 1);
      disc2d(Rmid[0], Rmid[1], 6.6, 6.6, 5);
      disc2d(Rmid[0], Rmid[1], 3.8, 3.8, 1);
    }, 1);

    // Subtle arc trail dots while leaping
    if (u >= 0.22 && u < 0.50) {
      for (let i = 1; i <= 4; i++) {
        const k = i / 5;
        px(Math.round(Lmid[0] + k * (Rmid[0] - Lmid[0])),
           Math.round(Lmid[1] + k * (Rmid[1] - Lmid[1]) - Math.sin(k * Math.PI) * 18), 10);
      }
    }

    // Vivid glossy 3D red-orange commit sphere!
    layer(() => {
      if (flash) {
        sphere3d(nx, ny, 7.6, 9, 10, 11, 11);
        px(nx - 9, ny - 5, 11); px(nx + 9, ny - 5, 11);
        px(nx, ny - 10, 11); px(nx, ny + 10, 11);
      } else {
        sphere3d(nx, ny, 6.8, 8, 9, 10, 11);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return git_cherrypick_iso;
},
function(){
const git_stash_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,16,34],     // 1 outline
    [20,30,62],     // 2 box dark right
    [36,54,104],    // 3 box lit left
    [66,92,154],    // 4 flap/lid mid
    [116,144,202],  // 5 rim/lid bright top
    [12,16,32],     // 6 dark cavity interior
    [164,180,210],  // 7 doc dark side
    [224,234,248],  // 8 doc front mid
    [255,255,255],  // 9 doc top white
    [118,136,174],  // 10 text bars
    [78,196,248]    // 11 cyan handle glow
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

    let sheetZ = 22, lidOpen = 1.0, showSheet = true;
    if (u < 0.22) { sheetZ = 22; lidOpen = 1.0; }
    else if (u < 0.44) { sheetZ = Math.round(22 - ease((u - 0.22) / 0.22) * 20); lidOpen = 1.0; }
    else if (u < 0.58) { showSheet = false; lidOpen = 1.0 - ease((u - 0.44) / 0.14); }
    else if (u < 0.72) { showSheet = false; lidOpen = 0.0; }
    else if (u < 0.84) { showSheet = false; lidOpen = ease((u - 0.72) / 0.12); }
    else { sheetZ = Math.round(2 + ease((u - 0.84) / 0.16) * 20); lidOpen = 1.0; }

    // True 3D isometric navy drawer box
    const ox = 40, oy = 47;
    layer(() => {
      // Back upper open lid flaps
      if (lidOpen > 0.12) {
        const lh = Math.round(lidOpen * 9);
        poly2d([iso(ox, oy, -14, -12, 12), iso(ox, oy, 14, -12, 12), iso(ox, oy, 14, -19, 12 + lh), iso(ox, oy, -14, -19, 12 + lh)], 4);
        line2d(...iso(ox, oy, -14, -19, 12 + lh), ...iso(ox, oy, 14, -19, 12 + lh), 5, 0);
        poly2d([iso(ox, oy, 14, -12, 12), iso(ox, oy, 14, 12, 12), iso(ox, oy, 21, 12, 12 + lh), iso(ox, oy, 21, -12, 12 + lh)], 3);
      }
      isoBox(ox, oy, -14, -12, 0, 14, 12, 12, 6, 3, 2, 5);
    }, 1);

    // Floating white 3D document sheet descending into cavity
    if (showSheet) {
      layer(() => {
        const botY = 44;
        const topY = 45 - sheetZ - 12;
        const visH = Math.max(0, Math.min(18, botY - topY - 4));
        if (visH > 2) {
          slabY(29, topY, 18, visH, 3,
            (i, j) => inRR(i, j, 0, 0, 18, visH, 2),
            (i, j) => {
              if (j === 0) return 9;
              if (j >= 4 && j <= 5 && i >= 3 && i <= 13) return 10;
              if (j >= 9 && j <= 10 && i >= 3 && i <= 10) return 10;
              if (j >= 14 && j <= 15 && i >= 3 && i <= 12) return 10;
              return 8;
            },
            9, 7, 8
          );
        }
      }, 1);
    }

    // Front navy drawer box walls (masking lower part of entering sheet!)
    layer(() => {
      poly2d([iso(ox, oy, -14, 12, 12), iso(ox, oy, 14, 12, 12), iso(ox, oy, 14, 12, -5), iso(ox, oy, -14, 12, -5)], 3);
      poly2d([iso(ox, oy, 14, 12, 12), iso(ox, oy, 14, -12, 12), iso(ox, oy, 14, -12, -5), iso(ox, oy, 14, 12, -5)], 2);
      line2d(...iso(ox, oy, -14, 12, 12), ...iso(ox, oy, 14, 12, 12), 5, 0.5);
      line2d(...iso(ox, oy, 14, 12, 12), ...iso(ox, oy, 14, -12, 12), 4, 0.5);
      poly2d([iso(ox, oy, -6, 12, 5), iso(ox, oy, 6, 12, 5), iso(ox, oy, 6, 12, 0), iso(ox, oy, -6, 12, 0)], 6);
      line2d(...iso(ox, oy, -4, 12, 2.5), ...iso(ox, oy, 4, 12, 2.5), 11, 0.7);
      if (lidOpen > 0.12) {
        const lh = Math.round(lidOpen * 8);
        poly2d([iso(ox, oy, -14, 12, 12), iso(ox, oy, 14, 12, 12), iso(ox, oy, 14, 19, 12 - lh + 5), iso(ox, oy, -14, 19, 12 - lh + 5)], 4);
        line2d(...iso(ox, oy, -14, 19, 12 - lh + 5), ...iso(ox, oy, 14, 19, 12 - lh + 5), 5, 0);
      } else {
        isoBox(ox, oy, -14, -12, 11, 14, 12, 14, 4, 3, 2, 5);
        if (u >= 0.58 && u < 0.66) {
          px(40, 29, 9); px(43, 32, 11); px(37, 32, 11);
        }
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return git_stash_iso;
},
function(){
const git_tag_release_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,40],     // 1 outline
    [18,68,164],    // 2 blue dark
    [48,142,244],   // 3 blue mid
    [126,208,255],  // 4 blue top hi
    [164,56,12],    // 5 tag dark side
    [244,118,32],   // 6 tag front mid
    [255,188,82],   // 7 tag top bright
    [255,238,168],  // 8 glint pale
    [255,255,255],  // 9 white
    [194,176,150]   // 10 string tie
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

    const sway = Math.sin(u * Math.PI * 2) * 3.0;
    const glintPos = (u >= 0.28 && u < 0.66) ? -4 + ((u - 0.28) / 0.38) * 52 : -99;

    // Blue vertical commit stem + glossy 3D history node lower-left
    layer(() => {
      line2d(19, 22, 19, 62, 2, 2.5);
      line2d(18, 22, 18, 62, 3, 1.3);
      line2d(17, 22, 17, 62, 4, 0.5);
      sphere3d(19, 46, 8.6, 2, 3, 4, 9);
      disc2d(19, 46, 3.0, 3.0, 9);
    }, 1);

    // String tie linking blue node to hanging tag hole
    const tx = 31, ty = Math.round(23 + sway * 0.6);
    line2d(25, 40, tx + 6, ty + 11, 1, 1.2);
    line2d(25, 40, tx + 6, ty + 11, 10, 0.6);

    // Chunky extruded vivid orange 3D luggage tag hanging angled at 2:1
    layer(() => {
      const W = 31, H = 21;
      slabY(tx, ty + Math.round(sway * 0.4), W, H, 6,
        (i, j) => {
          // Pointed left tag nose + punched hole
          if (i < 9 && Math.abs(j - 10) > i * 1.15 + 1.5) return false;
          if (Math.hypot(i - 9, j - 10) <= 2.3) return false;
          return inRR(i, j, 0, 0, W, H, 3);
        },
        (i, j) => {
          const gd = (i + j * 0.7) - glintPos;
          if (gd >= 0 && gd < 3.5) return 9;
          if (gd >= 3.5 && gd < 6.0) return 8;
          if (j >= 5 && j <= 7 && i >= 15 && i <= 26) return 5;
          if (j >= 12 && j <= 14 && i >= 15 && i <= 23) return 7;
          if (j === 0 || (i < 9 && j < 10)) return 7;
          if (j >= H - 2 || i >= W - 2) return 5;
          return 6;
        },
        7, 5, 6
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return git_tag_release_iso;
},
function(){
const ci_green_pass_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,28,34],     // 1 outline
    [12,96,62],     // 2 dark right side
    [26,184,108],   // 3 emerald front mid
    [82,230,146],   // 4 mint top bright
    [176,255,208],  // 5 sweep glow
    [255,255,255]   // 6 pure white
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

    const ringAng = -Math.PI / 2 + u * Math.PI * 2;
    const pop = (u >= 0.62 && u < 0.82) ? Math.sin(((u - 0.62) / 0.20) * Math.PI) : 0;
    const dy = -Math.round(pop * 2);

    // Chunky 3D extruded emerald medallion coin facing down-left!
    const R = 22, sz = R * 2 + 3, c0 = R + 1;
    const ox = 14, oy = 11;
    layer(() => {
      slabY(ox, oy, sz, sz, 9,
        (i, j) => Math.hypot(i - c0, j - c0) <= R,
        (i, j) => {
          const dx = i - c0, dy0 = j - c0;
          const d = Math.hypot(dx, dy0);
          // Sweeping bright ring arc around outer perimeter
          let a = Math.atan2(dy0, dx);
          while (a < ringAng) a += Math.PI * 2;
          if (d >= R - 3.2 && d <= R && a <= ringAng + 1.55) {
            return a <= ringAng + 1.05 ? 6 : 5;
          }
          if (d >= R - 4.8 && d <= R - 1.2 && dy0 < -6) return 4;
          if (d >= R - 3.0 && (dx > 8 || dy0 > 10)) return 2;
          if (Math.hypot(dx + 11, dy0 + 11) < 1.6) return 6;
          return 3;
        },
        4, 2, 3, 5
      );
      // Raised bold 3D white checkmark aligned to the 2:1 front plane (steeper upward right wing!)
      const s = 1 + pop * 0.12;
      const pt = (lx, ly) => [ox + Math.round(c0 + lx * s), oy + Math.floor((c0 + lx * s) * 0.5) + Math.round(c0 + ly * s) + dy];
      const p1 = pt(-10, 2), p2 = pt(-2, 9), p3 = pt(10, -13);
      line2d(p1[0] + 1, p1[1] + 2, p2[0] + 1, p2[1] + 2, 2, 2.8);
      line2d(p2[0] + 1, p2[1] + 2, p3[0] + 1, p3[1] + 2, 2, 2.8);
      line2d(p1[0], p1[1], p2[0], p2[1], 6, 2.6);
      line2d(p2[0], p2[1], p3[0], p3[1], 6, 2.6);

      if (pop > 0.35) {
        px(59, 15, 6); px(61, 17, 5); px(59, 19, 6); px(57, 17, 5);
        px(13, 52, 6);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return ci_green_pass_iso;
},
function(){
const ci_red_fail_iso = (() => {
  const PAL = [
    [0,0,0],
    [34,16,24],     // 1 outline
    [132,20,36],    // 2 dark right side
    [226,46,62],    // 3 crimson front mid
    [255,114,120],  // 4 coral top bright
    [255,198,198],  // 5 flash glow
    [255,255,255]   // 6 pure white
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

    let sx = 0, flash = false;
    if (u >= 0.18 && u < 0.42) {
      const k = Math.floor((u - 0.18) * 48);
      sx = (k % 2 === 0 ? 2 : -2);
      flash = u >= 0.22 && u < 0.36;
    }

    const R = 22, sz = R * 2 + 3, c0 = R + 1;
    const ox = 14 + sx, oy = 11;
    layer(() => {
      slabY(ox, oy, sz, sz, 9,
        (i, j) => Math.hypot(i - c0, j - c0) <= R,
        (i, j) => {
          const dx = i - c0, dy0 = j - c0;
          const d = Math.hypot(dx, dy0);
          if (flash && d >= R - 3.2) return 5;
          if (d >= R - 4.8 && d <= R - 1.2 && dy0 < -6) return flash ? 5 : 4;
          if (d >= R - 3.0 && (dx > 8 || dy0 > 10)) return 2;
          if (Math.hypot(dx + 10, dy0 + 11) < 2.5) return 6;
          return flash && d > 15 ? 4 : 3;
        },
        flash ? 5 : 4, 2, 3, 5
      );
      // Bold raised 3D white X mark aligned to 2:1 front plane
      const pt = (lx, ly) => [ox + Math.round(c0 + lx), oy + Math.floor((c0 + lx) * 0.5) + Math.round(c0 + ly)];
      const a1 = pt(-9, -9), a2 = pt(9, 9), b1 = pt(9, -9), b2 = pt(-9, 9);
      line2d(a1[0] + 1, a1[1] + 2, a2[0] + 1, a2[1] + 2, 2, 2.8);
      line2d(b1[0] + 1, b1[1] + 2, b2[0] + 1, b2[1] + 2, 2, 2.8);
      line2d(a1[0], a1[1], a2[0], a2[1], 6, 2.6);
      line2d(b1[0], b1[1], b2[0], b2[1], 6, 2.6);
    }, 1);

    if (flash) {
      line2d(6, 26, 9, 29, 4, 0);
      line2d(73, 35, 70, 38, 4, 0);
      px(6, 38, 5); px(73, 47, 5);
    }

    flush(1);
    return canvas;
  };
})();
return ci_red_fail_iso;
},
function(){
const hot_reload_iso = (() => {
  const PAL = [
    [0,0,0],
    [30,18,34],     // 1 outline
    [152,24,20],    // 2 red dark side
    [234,62,36],    // 3 red front mid
    [255,134,42],   // 4 orange front/top
    [255,204,96],   // 5 orange bright top
    [192,104,14],   // 6 bolt dark side
    [255,212,38],   // 7 bolt yellow front
    [255,244,132],  // 8 bolt bright top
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

    const rot = u * Math.PI * 2;
    const flash = u >= 0.44 && u < 0.60;

    // Two chunky extruded 3D curved circular arrow ribbons rotating around the center
    const sz = 52, c0 = 26;
    const ox = 11, oy = 6;
    const arcMask = (i, j) => {
      const dx = i - c0, dy = j - c0;
      const d = Math.hypot(dx, dy);
      for (let k = 0; k < 2; k++) {
        const a0 = rot + k * Math.PI + 0.16;
        const a1 = a0 + 2.08;
        let a = Math.atan2(dy, dx);
        while (a < a0) a += Math.PI * 2;
        if (a <= a1 && d >= 16.5 && d <= 22.8) return k + 1;
        // Bold arrowhead triangle at a1
        const tipX = c0 + Math.cos(a1 + 0.34) * 19.6;
        const tipY = c0 + Math.sin(a1 + 0.34) * 19.6;
        const inX = c0 + Math.cos(a1 - 0.10) * 12.8;
        const inY = c0 + Math.sin(a1 - 0.10) * 12.8;
        const outX = c0 + Math.cos(a1 - 0.10) * 26.2;
        const outY = c0 + Math.sin(a1 - 0.10) * 26.2;
        const tri = (px0, py0, x1, y1, x2, y2, x3, y3) => {
          const s = (ax, ay, bx, by) => (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
          const d1 = s(x1, y1, x2, y2), d2 = s(x2, y2, x3, y3), d3 = s(x3, y3, x1, y1);
          return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
        };
        if (tri(i, j, tipX, tipY, inX, inY, outX, outY)) return k + 1;
      }
      return 0;
    };

    layer(() => {
      slabY(ox, oy, sz, sz, 7,
        (i, j) => arcMask(i, j) > 0,
        (i, j) => {
          const k = arcMask(i, j);
          const d = Math.hypot(i - c0, j - c0);
          if (k === 1) return d > 20.8 && j < c0 + 6 ? 4 : (j > c0 + 14 ? 2 : 3);
          return d > 20.8 && j < c0 + 6 ? 5 : 4;
        },
        5, 2, 4
      );
    }, 1);

    // Sharp extruded 3D yellow lightning bolt in the center
    const bPts = [[14, 2], [2, 18], [10, 18], [7, 30], [21, 12], [13, 12]];
    const inBolt = (px0, py0) => {
      let inside = false;
      for (let i = 0, j = bPts.length - 1; i < bPts.length; j = i++) {
        const xi = bPts[i][0], yi = bPts[i][1], xj = bPts[j][0], yj = bPts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    layer(() => {
      slabY(ox + 15, oy + Math.floor(15 * 0.5) + 10, 24, 32, 5, inBolt,
        (i, j) => (flash ? 9 : (j < 12 ? 8 : (i > 15 ? 6 : 7))),
        flash ? 9 : 8, 6, 7
      );
      if (flash) {
        px(38, 22, 9); px(42, 26, 8); px(34, 48, 9);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return hot_reload_iso;
}
]);
