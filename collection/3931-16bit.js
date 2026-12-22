window.pixelBatch("3931-16bit",[
function(){
const oauth_connect_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,22,42],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [18,108,68],
    [42,196,112],
    [134,244,178],
    [204,142,24],
    [255,212,68],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Opposing white pulses flow left<->right on arrows; then both badges glow briefly!
    const pT = u < 0.62 ? u / 0.62 : -1;
    const endGlow = u >= 0.56 && u < 0.84;

    // Center opposing blue arrows (top arrow -> right, bottom arrow -> left)
    layer(() => {
      // Top arrow -> right
      rect(24, 25, 13, 4, 3);
      line(24, 25, 36, 25, 4, 0);
      poly([[35, 21], [42, 27], [35, 33]], 3);
      line(35, 21, 41, 27, 4, 0);
      // Bottom arrow -> left
      rect(27, 36, 13, 4, 2);
      line(27, 36, 39, 36, 3, 0);
      poly([[29, 32], [22, 38], [29, 44]], 2);
      line(29, 32, 23, 38, 4, 0);

      if (pT >= 0) {
        const tx = Math.round(24 + pT * 15);
        const bx = Math.round(39 - pT * 15);
        disc(tx, 27, 2.0, 2.0, 10);
        disc(bx, 38, 2.0, 2.0, 10);
      }
    }, 1);

    // Left: Blue circular person badge (cx:16, cy:32, r=11)
    layer(() => {
      shadeSphere(16, 32, 10.6, 2, endGlow ? 4 : 3, endGlow ? 10 : 4, 10);
      // White person head & shoulders inside
      disc(16, 28, 3.3, 3.3, 10);
      for (let y = 33; y <= 39; y++) {
        for (let x = 10; x <= 22; x++) {
          if (Math.hypot((x - 16) / 5.8, (y - 39) / 5.5) <= 1.0 && Math.hypot(x - 16, y - 32) <= 9.2) {
            px(x, y, 10);
          }
        }
      }
    }, 1);

    // Right: Green shield badge with golden keyhole/key emblem (cx:48, cy:32)
    layer(() => {
      poly(shieldPts(48, 33, 10.4, 12.2), 5);
      poly(shieldPts(48, 32, 8.8, 10.5), endGlow ? 7 : 6);
      if (!endGlow) {
        poly(shieldPts(46.5, 30, 5.2, 6.2), 7);
        poly(shieldPts(48.5, 33, 5.5, 6.5), 6);
      }
      // Small golden keyhole/key icon inside shield
      disc(48, 29, 3.2, 3.2, 9);
      px(47, 28, 10);
      rect(47, 31, 2, 7, 8);
      rect(48, 34, 3, 2, 9);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return oauth_connect_16bit;
},
function(){
const privacy_incognito_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [14,14,24],
    [28,30,44],
    [48,54,74],
    [88,96,126],
    [138,148,178],
    [196,210,232],
    [255,255,255],
    [42,58,86],
    [96,136,178]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Fedora dips slightly down; white diagonal sheen sweeps left -> right across both lenses!
    const dip = u < 0.35 ? ease(u / 0.35) * 2.5 : u < 0.65 ? 2.5 : (1 - ease((u - 0.65) / 0.35)) * 2.5;
    const hy = Math.round(dip);
    const glintX = u >= 0.22 && u < 0.72 ? 12 + ((u - 0.22) / 0.50) * 44 : -99;

    // Thick crisp white divider bar beneath fedora (x:8..56, y:30..34)
    layer(() => {
      rrectBevel(8, 30, 48, 5, 2, 7, 7, 6, 6);
    }, 1);

    // Pair of round dark spectacles lenses connected by bridge (y:44)
    layer(() => {
      // Bridge bar
      rect(27, 42, 10, 3, 3);
      // Left & right frames
      for (const lx of [20, 44]) {
        shadeSphere(lx, 45, 9.2, 2, 3, 4, 7);
        disc(lx, 45, 6.8, 6.8, 8);
        // Subtle tint curve inside lens
        disc(lx - 1.5, 43.5, 4.0, 3.2, 9);
        disc(lx, 45, 6.0, 6.0, 8);
        line(lx - 4, 42, lx - 2, 40, 4, 0);
      }
      // White diagonal glint sweeping across both round lenses!
      if (glintX > 0) {
        glintDiag((x, y) => getPx(x, y) === 8 || getPx(x, y) === 9, glintX + 26, 4.0, 7, 6);
      }
    }, 1);

    // Stylish black fedora hat dipping slightly down!
    layer(() => {
      // Brim curved ellipse
      disc(32, 27 + hy, 22.5, 4.5, 2);
      disc(32, 26 + hy, 22.0, 3.6, 3);
      line(14, 24 + hy, 49, 24 + hy, 4, 0);
      // Crown dome tapered with slight stylish dent
      poly([[18, 26 + hy], [21, 11 + hy], [28, 10 + hy], [32, 12 + hy], [36, 10 + hy], [43, 11 + hy], [46, 26 + hy]], 2);
      poly([[21, 23 + hy], [23, 12 + hy], [29, 11 + hy], [32, 13 + hy], [36, 12 + hy], [41, 13 + hy], [43, 23 + hy]], 3);
      // Hat crown sheen highlight on left slope
      line(22, 14 + hy, 21, 21 + hy, 4, 0);
      line(24, 12 + hy, 28, 12 + hy, 4, 0);
      // Subtle ribbon band across crown base
      rect(19, 22 + hy, 26, 3, 5);
      line(20, 22 + hy, 36, 22 + hy, 7, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return privacy_incognito_16bit;
},
function(){
const cookie_consent_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [34,20,24],
    [112,62,28],
    [172,106,48],
    [218,158,86],
    [246,204,138],
    [68,36,22],
    [108,62,38],
    [18,108,68],
    [42,196,112],
    [144,250,184],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Cookie tilts gently; green check shield pops and flashes white!
    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const pop = u >= 0.36 && u < 0.60 ? Math.sin(((u - 0.36) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.42 && u < 0.54;

    // Warm chocolate-chip cookie with bite out of upper right
    layer(() => {
      const cx = 29, cy = 31, r = 19.5;
      for (let y = 9; y <= 53; y++) {
        for (let x = 7; x <= 52; x++) {
          // Subtle wavy organic edge
          const ang = Math.atan2(y - cy, x - cx) + tilt;
          const d = Math.hypot(x - cx, y - cy);
          const edgeR = r + Math.sin(ang * 7) * 0.9;
          if (d > edgeR) continue;
          // Bite cutout scoops on upper right!
          if (Math.hypot(x - 45, y - 16) < 8.6) continue;
          if (Math.hypot(x - 39, y - 12) < 5.2) continue;
          if (Math.hypot(x - 49, y - 22) < 4.5) continue;
          let c = 3;
          if (d > edgeR - 2.6 && (x > cx || y > cy)) c = 2;
          else if (x + y < cx + cy - 6) c = 4;
          if (d < edgeR - 3 && x < cx - 6 && y < cy - 7) c = 5;
          px(x, y, c);
        }
      }
      // Subtle warm crumbs near bite
      disc(49, 13, 1.4, 1.4, 4);
      disc(45, 9, 1.1, 1.1, 3);
      // Chocolate chips rotated gently with cookie tilt
      const chips = [[-9, -6, 3.0], [-1, -11, 2.5], [-10, 6, 2.8], [-1, 2, 3.1], [6, 10, 2.5], [-5, 13, 2.4], [8, -1, 2.6]];
      for (const [ox, oy, cr] of chips) {
        const rx = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
        const ry = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
        disc(rx, ry + 0.5, cr, cr * 0.86, 6);
        px(Math.round(rx - 1), Math.round(ry - 1), 7);
      }
    }, 1);

    // Lower-right green checkmark shield bouncing & flashing white!
    const sy = 44 - Math.round(pop * 3.5);
    layer(() => {
      const shW = 10.2 + pop * 1.1;
      const shH = 11.4 + pop * 1.1;
      poly(shieldPts(46, sy, shW, shH), flash ? 11 : 8);
      poly(shieldPts(46, sy - 0.5, shW - 1.6, shH - 1.7), flash ? 11 : 9);
      if (!flash) {
        poly(shieldPts(44.5, sy - 2, 5.8, 6.2), 10);
        poly(shieldPts(46.5, sy + 0.5, 6.2, 6.8), 9);
      }
      const ck = flash ? 9 : 11;
      line(41, sy, 45, sy + 4, ck, 1.4);
      line(45, sy + 4, 51, sy - 4, ck, 1.4);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return cookie_consent_16bit;
},
function(){
const seat_license_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,22,42],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [24,132,188],
    [68,204,248],
    [164,238,255],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Third dashed seat slot materializes a cyan person icon, lights up, then fades back!
    let appear = 0; // 0 = empty dashed frame, 1 = solid lit cyan person
    if (u >= 0.16 && u < 0.42) appear = ease((u - 0.16) / 0.26);
    else if (u >= 0.42 && u < 0.70) appear = 1.0;
    else if (u >= 0.70 && u < 0.92) appear = 1.0 - ease((u - 0.70) / 0.22);
    const lit = u >= 0.42 && u < 0.62;

    function drawPerson(cx, cy, cSh, cMid, cHi, scale) {
      for (let y = cy + 3; y <= cy + 16; y++) {
        for (let x = cx - 8; x <= cx + 8; x++) {
          if (Math.hypot((x - cx) / (7.5 * scale), (y - (cy + 16)) / (11.5 * scale)) > 1.0) continue;
          px(x, y, x < cx - 3 && y < cy + 10 ? cHi : x > cx + 3 ? cSh : cMid);
        }
      }
      const hr = 5.4 * scale;
      for (let y = cy - 11; y <= cy + 1; y++) {
        for (let x = cx - 6; x <= cx + 6; x++) {
          const d = Math.hypot(x - cx, y - (cy - 5));
          if (d > hr) continue;
          px(x, y, (x - cx < -1.5 && y - (cy - 5) < -1.5) ? 8 : (d > hr * 0.68 && x > cx) ? cSh : (x < cx ? cHi : cMid));
        }
      }
    }

    // Left & middle solid blue person seats
    layer(() => {
      drawPerson(15, 31, 2, 3, 4, 1.0);
    }, 1);
    layer(() => {
      drawPerson(32, 31, 2, 3, 4, 1.0);
    }, 1);

    // Right dashed seat frame (x:41..57, y:16..48)
    layer(() => {
      rrectBorder(41, 16, 16, 33, 5, 2, lit ? 8 : 6, [4, 3, 0]);
      if (appear > 0.14) {
        const sc = 0.45 + 0.55 * appear;
        const cS = appear < 0.5 ? 6 : 5;
        const cM = lit ? 8 : appear < 0.5 ? 7 : 6;
        drawPerson(49, 31, cS, cM, lit ? 8 : 7, sc);
      }
    }, 1);
    if (lit) {
      px(49, 13, 8); px(57, 17, 7); px(42, 13, 7);
    }
    
    flush();
    return canvas;
  };
})();
return seat_license_16bit;
},
function(){
const usage_quota_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,38],
    [26,38,76],
    [58,78,128],
    [22,124,72],
    [48,204,116],
    [134,244,174],
    [196,136,16],
    [255,208,42],
    [255,244,142],
    [182,66,18],
    [246,120,34],
    [255,196,102],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Needle sweeps smoothly green -> yellow -> orange; orange zone flashes brightly!
    let k = 0;
    let orangeFlash = false;
    if (u < 0.45) k = ease(u / 0.45);
    else if (u < 0.68) { k = 1; orangeFlash = true; }
    else if (u < 0.94) k = 1 - ease((u - 0.68) / 0.26);
    const nAng = -Math.PI + 0.16 + k * (Math.PI - 0.32);

    // Three vivid semicircular gauge arch segments (NO numbers!)
    const cx = 32, cy = 44;
    layer(() => {
      // Backing thickness base rim
      ring(cx, cy + 1, 24.5, 13.0, 2, Math.PI, Math.PI * 2);
      // Left: Green
      ring(cx, cy, 24.0, 13.5, 5, Math.PI + 0.04, Math.PI + 0.98);
      ring(cx, cy, 24.0, 21.5, 6, Math.PI + 0.08, Math.PI + 0.94);
      ring(cx, cy, 15.6, 13.5, 4, Math.PI + 0.06, Math.PI + 0.94);
      // Center: Yellow
      ring(cx, cy, 24.0, 13.5, 8, Math.PI + 1.07, Math.PI + 2.07);
      ring(cx, cy, 24.0, 21.5, 9, Math.PI + 1.11, Math.PI + 2.03);
      ring(cx, cy, 15.6, 13.5, 7, Math.PI + 1.09, Math.PI + 2.05);
      // Right: Orange (flashes bright at peak!)
      ring(cx, cy, 24.0, 13.5, orangeFlash ? 12 : 11, Math.PI + 2.16, Math.PI * 2 - 0.04);
      ring(cx, cy, 24.0, 21.5, orangeFlash ? 13 : 12, Math.PI + 2.20, Math.PI * 2 - 0.08);
      ring(cx, cy, 15.6, 13.5, orangeFlash ? 11 : 10, Math.PI + 2.18, Math.PI * 2 - 0.06);
      // Small glossy base lip bar under arch
      rrectBevel(8, 43, 48, 6, 2, 2, 3, 1, 1);
    }, 1);

    // Sweeping dark navy pointer needle + pivot cap
    layer(() => {
      const tipX = cx + Math.cos(nAng) * 19.5;
      const tipY = cy + Math.sin(nAng) * 19.5;
      const perpX = -Math.sin(nAng) * 3.0;
      const perpY = Math.cos(nAng) * 3.0;
      poly([[cx + perpX, cy + perpY], [cx - perpX, cy - perpY], [tipX, tipY]], 2);
      line(cx, cy, tipX, tipY, 3, 0.5);
      shadeSphere(cx, cy, 5.2, 1, 2, 3, 13);
    }, 1);
    if (orangeFlash) {
      px(55, 29, 13); px(52, 24, 12);
    }
    
    flush();
    return canvas;
  };
})();
return usage_quota_16bit;
},
function(){
const checkout_pay_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,36],
    [24,36,74],
    [42,60,116],
    [78,104,164],
    [14,20,44],
    [204,132,20],
    [255,204,42],
    [255,244,138],
    [18,108,68],
    [42,196,112],
    [144,250,184],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Card pops slightly as yellow lightning bolt flashes and green check circle gleams!
    const pop = u >= 0.28 && u < 0.52 ? Math.sin(((u - 0.28) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.34 && u < 0.48;
    const cyOff = -Math.round(pop * 2.5);

    // Dark navy 3D credit card (x:7..49, y:20..49)
    layer(() => {
      rrectBevel(7, 21 + cyOff, 42, 28, 5, 3, 4, 2, 2);
      // Horizontal magnetic stripe
      rect(8, 27 + cyOff, 40, 6, 5);
      // Gold EMV chip
      rrectBevel(13, 37 + cyOff, 9, 7, 1, 7, 8, 6, 6);
      line(17, 37 + cyOff, 17, 43 + cyOff, 6, 0);
      line(13, 40 + cyOff, 21, 40 + cyOff, 6, 0);
      // Subtle card number dash bars (NO numbers!)
      rect(25, 41 + cyOff, 6, 2, 4);
      rect(33, 41 + cyOff, 6, 2, 4);
      rect(41, 41 + cyOff, 4, 2, 4);
      // Glossy top-left sheen
      line(11, 22 + cyOff, 26, 22 + cyOff, 12, 0);
    }, 1);

    // Upper-right green circular checkmark badge
    layer(() => {
      const bx = 45, by = 20 + Math.round(cyOff * 0.6);
      shadeSphere(bx, by, 9.5, 9, flash ? 11 : 10, flash ? 12 : 11, 12);
      line(bx - 4, by, bx - 1, by + 3, 12, 1.4);
      line(bx - 1, by + 3, bx + 5, by - 4, 12, 1.4);
    }, 1);

    // Small vivid yellow lightning bolt beside badge
    layer(() => {
      const bx = 52, by = 32;
      const bolt = [[bx, by - 6], [bx - 6, by + 2], [bx - 1, by + 2], [bx - 3, by + 9], [bx + 5, by], [bx, by]];
      poly(bolt.map(([x, y]) => [x, y + 1]), 6);
      poly(bolt, flash ? 12 : 7);
      if (flash) {
        star4(bx, by, 6, 1, 8, 12);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return checkout_pay_16bit;
},
function(){
const refund_return_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,20,40],
    [18,68,162],
    [44,136,242],
    [124,208,255],
    [186,108,16],
    [255,192,38],
    [255,232,108],
    [255,252,216]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // Outer blue counter-clockwise circular arrow rotates; central golden coin flips horizontally!
    const rot = -u * Math.PI * 2;
    const flip = Math.cos(u * Math.PI * 2);
    const rx = Math.max(2.0, Math.abs(flip) * 9.8);

    // Outer vivid blue counter-clockwise circular arrow
    layer(() => {
      const a0 = rot + 0.55;
      const a1 = a0 + 4.95;
      ring(32, 33, 21.4, 16.2, 2, a0, a1);
      ring(32, 32, 21.2, 16.4, 3, a0, a1);
      ring(32, 32, 21.0, 19.2, 4, a0 + 0.1, a1 - 0.15);

      // Bold arrowhead pointing COUNTER-CLOCKWISE at a0!
      const tipX = 32 + Math.cos(a0 - 0.28) * 18.8;
      const tipY = 32 + Math.sin(a0 - 0.28) * 18.8;
      const inX = 32 + Math.cos(a0 + 0.12) * 13.0;
      const inY = 32 + Math.sin(a0 + 0.12) * 13.0;
      const outX = 32 + Math.cos(a0 + 0.12) * 24.0;
      const outY = 32 + Math.sin(a0 + 0.12) * 24.0;
      poly([[tipX, tipY], [inX, inY], [outX, outY]], 3);
      line(tipX, tipY, outX, outY, 4, 0);
    }, 1);

    // Central flipping golden coin (NO text/numbers!)
    layer(() => {
      const edgeOff = flip >= 0 ? 1.6 : -1.6;
      // 3D rim edge visible as coin turns
      disc(32 + edgeOff, 32, rx, 9.9, 5);
      // Main stamped gold face
      disc(32, 32, rx, 9.8, flip >= 0 ? 6 : 7);
      if (rx > 3.8) {
        for (let y = 22; y <= 42; y++) {
          for (let x = 22; x <= 42; x++) {
            const d = Math.hypot((x - 32) / (rx * 0.72), (y - 32) / 7.0);
            if (d <= 1.0 && d >= 0.74) px(x, y, 5);
          }
        }
        poly([[32, 27], [32 + rx * 0.34, 32], [32, 37], [32 - rx * 0.34, 32]], 7);
        line(32 - rx * 0.45, 26, 32 - rx * 0.15, 24, 8, 0);
      } else {
        line(32, 24, 32, 40, 8, 0);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return refund_return_16bit;
},
function(){
const verified_check_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,24,46],
    [22,108,196],
    [54,174,248],
    [134,218,255],
    [196,242,255],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // 12-petal scalloped rosette seal rotates gently; strong diagonal white glint sweeps across!
    const rot = Math.sin(u * Math.PI * 2) * 0.12;
    const glintPos = u >= 0.22 && u < 0.70 ? 22 + ((u - 0.22) / 0.48) * 64 : -99;

    function rosette(cx, cy, baseR, amp, cBody, cHi, cSh) {
      for (let y = 7; y <= 57; y++) {
        for (let x = 7; x <= 57; x++) {
          const ang = Math.atan2(y - cy, x - cx) + rot;
          const d = Math.hypot(x - cx, y - cy);
          const rr = baseR + Math.abs(Math.cos(ang * 6)) * amp; // exactly 12 rounded petals!
          if (d > rr) continue;
          let c = cBody;
          if (cSh && (d > rr - 2.2 && y > cy + 2)) c = cSh;
          else if (cHi && (d > rr - 2.4 && y < cy - 3 && x < cx + 6)) c = cHi;
          px(x, y, c);
        }
      }
    }

    layer(() => {
      // Bottom 3D rim thickness
      rosette(32, 34, 19.2, 4.2, 2, null, null);
      // Main bright sky-blue 12-wave seal
      rosette(32, 31.5, 19.2, 4.2, 3, 4, 2);
      // Subtle inner circular bevel groove
      ring(32, 31.5, 15.8, 14.5, 2);
      ring(32, 31.5, 15.0, 13.8, 4, Math.PI, Math.PI * 1.65);

      // Sweeping diagonal white glint across the blue rosette surface!
      if (glintPos > 0) {
        glintDiag((x, y) => {
          const c = getPx(x, y);
          return c === 3 || c === 4;
        }, glintPos, 5.2, 6, 5);
      }

      // Bold solid pure white checkmark in center (drawn crisp over glint!)
      line(23, 33, 29, 39, 2, 2.6);
      line(29, 39, 41, 25, 2, 2.6);
      line(23, 31, 29, 37, 6, 2.4);
      line(29, 37, 41, 23, 6, 2.4);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return verified_check_16bit;
},
function(){
const bento_layout_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,42],
    [20,68,162],
    [44,132,236],
    [112,198,255],
    [196,240,255],
    [255,255,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // 4 tiles brighten sequentially starting from tall left tile: L -> TR -> BR1 -> BR2
    const step = Math.floor(u * 4);
    function tile(x, y, w, h, idx) {
      const lit = (step === idx);
      layer(() => {
        if (lit) {
          rrectBevel(x, y, w, h, 4, 4, 6, 3, 2);
          line(x + 3, y + 1, x + w - 4, y + 1, 6, 0);
          px(x + 2, y + 3, 6);
        } else {
          rrectBevel(x, y, w, h, 4, 3, 4, 2, 2);
          line(x + 3, y + 1, x + w - 6, y + 1, 5, 0);
        }
        // Subtle inner layout detail pill lines
        if (idx === 0) {
          rect(x + 5, y + 10, w - 10, 3, lit ? 6 : 4);
          rect(x + 5, y + 17, w - 13, 3, lit ? 5 : 2);
        } else if (idx === 1) {
          rect(x + 5, y + 7, w - 14, 3, lit ? 6 : 4);
          rect(x + 5, y + 13, w - 10, 2, lit ? 5 : 2);
        } else {
          disc(x + w / 2, y + h / 2, 2.5, 2.5, lit ? 6 : 4);
        }
      }, 1);
    }

    // Left tall vertical tile (x:8..26, y:9..55)
    tile(8, 9, 19, 46, 0);
    // Top-right wide horizontal tile (x:31..55, y:9..29)
    tile(31, 9, 25, 21, 1);
    // Bottom-right two small square tiles
    tile(31, 34, 11, 21, 2);
    tile(45, 34, 11, 21, 3);
    
    flush();
    return canvas;
  };
})();
return bento_layout_16bit;
},
function(){
const dropzone_upload_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,22,42],
    [24,132,196],
    [68,200,248],
    [158,236,255],
    [182,196,222],
    [226,236,248],
    [255,255,255],
    [118,136,174],
    [204,238,255]
  ];
  let g = new Uint8Array(S * S);
  const mainG = g;
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c <= 0 || x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    g[y * S + x] = c;
  }
  function getPx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= S || y < 0 || y >= S) return 0;
    return g[y * S + x];
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, c);
  }
  function inRRect(x, y, x0, y0, w, h, r) {
    if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x0 + w - 1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (inRRect(i, j, x0, y0, rw, rh, r)) px(i, j, c);
      }
    }
  }
  function rrectBevel(x, y, w, h, r, cMid, cHi, cSh, cSide) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        let c = cMid;
        if (cSide && j >= y0 + rh - 2) c = cSide;
        else if (cHi && (j === y0 || (i === x0 && j < y0 + rh - 2))) c = cHi;
        else if (cSh && (j === y0 + rh - 3 || i === x0 + rw - 1)) c = cSh;
        px(i, j, c);
      }
    }
  }
  function rrectBorder(x, y, w, h, r, t, c, dash) {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = y0; j < y0 + rh; j++) {
      for (let i = x0; i < x0 + rw; i++) {
        if (!inRRect(i, j, x0, y0, rw, rh, r)) continue;
        if (inRRect(i, j, x0 + t, y0 + t, rw - t * 2, rh - t * 2, Math.max(0, r - t))) continue;
        if (dash) {
          const p = (i - x0) + (j - y0);
          const nearTop = j < y0 + t;
          const nearBot = j >= y0 + rh - t;
          const nearL = i < x0 + t;
          let k = p;
          if (nearTop) k = i - x0;
          else if (nearBot) k = rw - 1 - (i - x0);
          else if (nearL) k = rh - 1 - (j - y0);
          else k = j - y0;
          if (Math.floor((k + dash[2]) / (dash[0] + dash[1])) * (dash[0] + dash[1]) + dash[0] <= (k + dash[2])) continue;
        }
        px(i, j, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function ring(cx, cy, rOut, rIn, c, a0, a1) {
    const x0 = Math.floor(cx - rOut - 1), x1 = Math.ceil(cx + rOut + 1);
    const y0 = Math.floor(cy - rOut - 1), y1 = Math.ceil(cy + rOut + 1);
    const hasArc = a0 !== undefined;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d > rOut || d < rIn) continue;
        if (hasArc) {
          let a = Math.atan2(j - cy, i - cx);
          while (a < a0) a += Math.PI * 2;
          if (a > a1) continue;
        }
        px(i, j, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(pts, c) {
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
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, w, cOuter, cCore) {
    const x = Math.round(cx), y = Math.round(cy);
    poly([[x, y - r], [x + w, y - w], [x + r, y], [x + w, y + w], [x, y + r], [x - w, y + w], [x - r, y], [x - w, y - w]], cOuter);
    px(x, y - r, cOuter); px(x, y + r, cOuter); px(x - r, y, cOuter); px(x + r, y, cOuter);
    if (cCore) {
      disc(x, y, Math.max(1, w), Math.max(1, w), cCore);
      px(x, y, cCore);
    }
  }
  function hexPts(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (rot || 0) + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function layer(fn, ol) {
    tmpG.fill(0);
    const prev = g;
    g = tmpG;
    fn();
    g = prev;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) mainG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) mainG[i] = tmpG[i];
    }
  }
  function shadeSphere(cx, cy, r, cSh, cMid, cHi, cSpec) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.38) * (dx + 0.38) + (dy + 0.42) * (dy + 0.42);
        let c = cMid;
        if (d2 > 0.62 && dx + dy > 0.15) c = cSh;
        else if (ld < 0.16 && cSpec) c = cSpec;
        else if (ld < 0.48 && cHi) c = cHi;
        px(i, j, c);
      }
    }
  }
  function shieldPts(cx, cy, hw, hh) {
    return [
      [cx, cy - hh],
      [cx + hw * 0.85, cy - hh * 0.72],
      [cx + hw, cy - hh * 0.15],
      [cx + hw * 0.78, cy + hh * 0.45],
      [cx, cy + hh],
      [cx - hw * 0.78, cy + hh * 0.45],
      [cx - hw, cy - hh * 0.15],
      [cx - hw * 0.85, cy - hh * 0.72]
    ];
  }
  function glintDiag(maskFn, pos, width, c1, c2) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!maskFn(x, y)) continue;
        const d = (x + y * 0.65) - pos;
        if (d >= 0 && d < width) px(x, y, c1);
        else if (c2 && d >= width && d < width + 2) px(x, y, c2);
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
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    mainG.fill(0);
    g = mainG;

    // White dog-eared file descends gently into cyan dashed frame; frame flashes vivid blue!
    let fy = 9;
    let landed = false;
    if (u < 0.36) {
      fy = Math.round(9 + ease(u / 0.36) * 16);
    } else if (u < 0.68) {
      fy = 25;
      landed = true;
    } else if (u < 0.92) {
      fy = Math.round(25 - ease((u - 0.68) / 0.24) * 16);
    }

    // Soft solid pastel interior floor tint when file drops inside (no speckled outlines!)
    if (landed) {
      rrect(14, 19, 36, 31, 4, 9);
    }

    // Cyan dashed rounded square dropzone frame (x:10..54, y:16..54)
    layer(() => {
      rrectBorder(10, 16, 44, 38, 7, 4, landed ? 4 : 3, [6, 5, Math.floor(t / 4)]);
      if (landed) {
        rrectBorder(11, 17, 42, 36, 6, 2, 7, [6, 5, Math.floor(t / 4)]);
      }
    }, 1);

    // Falling white dog-eared document sheet
    layer(() => {
      rrectBevel(22, fy, 20, 23, 3, 6, 7, 5, 5);
      // Dog-ear folded corner top-right
      poly([[37, fy], [42, fy], [42, fy + 5]], 1);
      poly([[37, fy + 1], [41, fy + 5], [37, fy + 5]], 5);
      // File content bars
      rect(26, fy + 8, 10, 2, 8);
      rect(26, fy + 13, 12, 2, 8);
      rect(26, fy + 18, 8, 2, 8);
      line(24, fy + 1, 35, fy + 1, 7, 0);
    }, 1);
    if (landed) {
      px(17, 23, 7); px(47, 23, 7);
    }
    
    flush();
    return canvas;
  };
})();
return dropzone_upload_16bit;
}
]);
