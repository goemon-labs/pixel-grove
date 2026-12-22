window.pixelBatch("3921-16bit",[
function(){
const debug_breakpoint_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,36],
    [24,34,68],
    [42,58,112],
    [82,106,164],
    [28,96,204],
    [62,158,248],
    [152,222,255],
    [148,22,42],
    [234,42,58],
    [255,118,124],
    [255,212,212],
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

    // Red breakpoint pulses larger; adjacent middle navy bar highlights bright blue
    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const active = u >= 0.22 && u < 0.78;
    const dotR = 6.8 + pulse * 2.2;
    const haloR = dotR + 1.8 + (u >= 0.22 && u < 0.78 ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 2.2 : 0);

    // 3 chunky dark navy code bars on the right (x:25..55)
    layer(() => {
      // Top bar
      rrectBevel(25, 14, 30, 8, 3, 3, 4, 2, 2);
      line(27, 15, 51, 15, 4, 0);
      // Middle bar (highlights bright blue when breakpoint fires!)
      if (active) {
        rrectBevel(25, 28, 30, 8, 3, 6, 7, 5, 5);
        line(27, 29, 52, 29, 12, 0);
      } else {
        rrectBevel(25, 28, 30, 8, 3, 3, 4, 2, 2);
        line(27, 29, 51, 29, 4, 0);
      }
      // Bottom bar (slightly shorter)
      rrectBevel(25, 42, 24, 8, 3, 3, 4, 2, 2);
      line(27, 43, 45, 43, 4, 0);
    }, 1);

    // Smooth pulsing outer halo behind active red dot
    if (active) {
      ring(15, 32, haloR, haloR - 1.3, 11);
    }

    // Vivid crimson red stop breakpoint dot on left of middle bar
    layer(() => {
      shadeSphere(15, 32, dotR, 8, 9, 10, 12);
      px(12, 29, 12);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return debug_breakpoint_16bit;
},
function(){
const code_refactor_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,20,42],
    [22,74,174],
    [48,140,242],
    [126,208,255],
    [26,126,178],
    [62,196,238],
    [164,236,255],
    [182,74,18],
    [246,132,36],
    [255,196,102],
    [204,116,18],
    [255,196,42],
    [255,246,162],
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

    // 4 misaligned colored bars snap cleanly into left alignment when golden star twinkles
    let align = 0;
    if (u >= 0.18 && u < 0.36) align = ease((u - 0.18) / 0.18);
    else if (u >= 0.36 && u < 0.68) align = 1;
    else if (u >= 0.68 && u < 0.86) align = 1 - ease((u - 0.68) / 0.18);
    const starPop = (u >= 0.14 && u < 0.42);

    // Subtle left alignment guide line appears when aligned
    if (align > 0.65) {
      for (let y = 13; y <= 51; y += 3) px(10, y, 7);
    }

    const rows = [
      { x0: 19, w: 28, y: 14, c: [2, 3, 4] },   // blue
      { x0: 25, w: 22, y: 24, c: [5, 6, 7] },   // cyan
      { x0: 16, w: 30, y: 34, c: [8, 9, 10] },  // orange
      { x0: 28, w: 20, y: 44, c: [2, 3, 4] },   // blue
    ];
    layer(() => {
      for (const r of rows) {
        const bx = Math.round(r.x0 + (12 - r.x0) * align);
        rrectBevel(bx, r.y, r.w, 7, 2, r.c[1], r.c[2], r.c[0], r.c[0]);
        line(bx + 2, r.y + 1, bx + r.w - 4, r.y + 1, 14, 0);
      }
    }, 1);

    // Twinkling golden 4-point star at upper right
    layer(() => {
      const sr = starPop ? 8 : 6;
      star4(49, 13, sr, starPop ? 3 : 2, 12, 14);
      px(49, 13 + sr - 1, 11);
      px(49 + sr - 1, 13, 11);
      if (starPop) {
        px(41, 8, 13); px(55, 19, 14);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return code_refactor_16bit;
},
function(){
const package_registry_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,20,38],
    [76,66,68],
    [118,98,88],
    [166,136,112],
    [212,182,148],
    [88,108,136],
    [134,158,190],
    [48,54,78],
    [22,126,184],
    [54,194,244],
    [152,236,255],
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

    // Vivid cyan downward arrow drops into the open blue-brown cube box; sides brighten!
    let ay = 9;
    let flash = false;
    if (u < 0.36) {
      ay = Math.round(9 + ease(u / 0.36) * 18);
    } else if (u < 0.58) {
      ay = 27;
      flash = true;
    } else if (u < 0.84) {
      ay = Math.round(27 - ease((u - 0.58) / 0.26) * 18);
    }

    // Back inside opening of box
    layer(() => {
      poly([[15, 29], [32, 22], [49, 29], [32, 36]], 8);
      // Left open flap angled out-left (blue-brown slate tint!)
      poly([[15, 29], [32, 36], [26, 42], [9, 35]], 7);
      line(10, 35, 26, 41, 12, 0);
      // Right open flap angled out-right
      poly([[49, 29], [32, 36], [38, 42], [55, 35]], 6);
      line(38, 41, 54, 35, 7, 0);
    }, 1);

    // Back upper flaps subtly visible behind arrow
    layer(() => {
      poly([[15, 29], [32, 22], [27, 17], [11, 24]], 6);
      poly([[49, 29], [32, 22], [37, 17], [53, 24]], 2);
    }, 1);

    // Downward cyan arrow descending into the box
    const arrowClipBot = 36;
    layer(() => {
      const shaftTop = ay;
      const shaftBot = Math.min(arrowClipBot, ay + 11);
      if (shaftBot > shaftTop) {
        rrectBevel(28, shaftTop, 8, shaftBot - shaftTop, 1, 10, 11, 9, 9);
      }
      const headTop = ay + 9;
      if (headTop < arrowClipBot) {
        const headBot = Math.min(arrowClipBot + 1, ay + 20);
        poly([[21, headTop], [43, headTop], [32, headBot]], 9);
        poly([[23, headTop], [41, headTop], [32, Math.min(arrowClipBot, ay + 18)]], 10);
        line(24, headTop, 38, headTop, 11, 0);
      }
    }, 1);

    // Front 3/4 cube body faces (left warm brown-tan, right blue-brown shaded!)
    layer(() => {
      const cL = flash ? 5 : 4;
      const cR = flash ? 4 : 3;
      const cRim = flash ? 12 : 5;
      // Left front face
      poly([[15, 35], [32, 41], [32, 55], [15, 48]], cL);
      // Right front face
      poly([[32, 41], [49, 35], [49, 48], [32, 55]], cR);
      // Crisp cool-blue trim tape seam on center corner
      line(32, 41, 32, 54, flash ? 12 : 6, 0.8);
      line(16, 35, 31, 41, cRim, 0);
      line(33, 41, 48, 35, 7, 0);
      // Front box flaps folded forward slightly overlapping lip
      poly([[15, 29], [32, 36], [26, 42], [9, 35]], flash ? 5 : 7);
      poly([[49, 29], [32, 36], [38, 42], [55, 35]], flash ? 7 : 6);
      line(10, 35, 25, 41, 12, 0);
      if (flash) {
        px(12, 42, 12); px(52, 40, 12); px(32, 17, 11);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return package_registry_16bit;
},
function(){
const edge_cdn_16bit = (() => {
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
    [18,66,162],
    [38,128,236],
    [96,192,255],
    [184,236,255],
    [42,188,124],
    [96,226,158],
    [24,132,178],
    [62,202,246],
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

    const cx = 32, cy = 32;
    const nodes = [[12, 12], [52, 12], [12, 52], [52, 52]];
    const sigT = u < 0.55 ? u / 0.55 : -1;
    const hitFlash = u >= 0.50 && u < 0.78;

    // 4 thin radial lines from globe to edge nodes + moving white light dots
    for (const [nx, ny] of nodes) {
      line(cx, cy, nx, ny, 1, 1.3);
      line(cx, cy, nx, ny, hitFlash ? 5 : 8, 0.5);
      if (sigT >= 0) {
        const sx = Math.round(cx + (nx - cx) * (0.28 + sigT * 0.72));
        const sy = Math.round(cy + (ny - cy) * (0.28 + sigT * 0.72));
        disc(sx, sy, 2.2, 2.2, 5);
        px(sx, sy, 10);
      }
    }

    // Central circular blue globe (r=13.5)
    layer(() => {
      shadeSphere(cx, cy, 13.5, 2, 3, 4, 10);
      // Stylized latitude / longitude curves
      for (let a = -Math.PI * 0.45; a <= Math.PI * 0.45; a += 0.12) {
        px(cx + Math.round(Math.sin(a) * 12), cy - 4, 5);
        px(cx + Math.round(Math.sin(a) * 12), cy + 5, 2);
        px(cx + Math.round(Math.sin(a) * 5.2), cy + Math.round(Math.cos(a) * 12), 5);
      }
      // Subtle stylized green continent patches clipped inside globe
      for (const [gx, gy, rx, ry] of [[28, 28, 4.2, 3.2], [36, 35, 3.8, 3.0], [31, 37, 2.5, 2.0]]) {
        disc(gx, gy, rx, ry, 6);
        disc(gx - 1, gy - 1, rx * 0.55, ry * 0.5, 7);
      }
      // Crisp specular highlight
      line(23, 25, 26, 22, 10, 0);
      px(22, 26, 10);
    }, 1);

    // 4 small cyan outer edge nodes
    for (const [nx, ny] of nodes) {
      layer(() => {
        if (hitFlash) {
          shadeSphere(nx, ny, 5.8, 9, 5, 10, 10);
        } else {
          shadeSphere(nx, ny, 5.2, 8, 9, 5, 10);
        }
      }, 1);
    }
    
    flush();
    return canvas;
  };
})();
return edge_cdn_16bit;
},
function(){
const feature_flag_16bit = (() => {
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
    [76,88,112],
    [112,126,154],
    [158,174,202],
    [18,112,68],
    [42,196,112],
    [126,244,172],
    [214,224,242],
    [255,255,255],
    [186,196,218]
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

    // Bottom toggle knob slides right -> top flag switches gray to vivid green and flutters!
    let k = 0; // 0 = off (left, gray), 1 = on (right, green)
    if (u < 0.22) k = ease(u / 0.22);
    else if (u < 0.68) k = 1;
    else if (u < 0.90) k = 1 - ease((u - 0.68) / 0.22);
    else k = 0;
    const isOn = k > 0.55;
    const wave = isOn ? Math.sin(u * Math.PI * 10) * 2.0 : 0;

    // Upper-right flag on vertical pole
    layer(() => {
      // Base mount foot connecting visually toward toggle
      rrectBevel(25, 31, 8, 4, 1, 2, 4, 1, 1);
      // Pole shaft
      rect(27, 10, 4, 22, 10);
      line(28, 10, 28, 31, 9, 0);
      disc(29, 10, 2.5, 2.5, isOn ? 7 : 4);
      // Fluttering pennant flag body
      const fc = isOn ? [5, 6, 7] : [2, 3, 4];
      for (let x = 0; x < 22; x++) {
        const wOff = Math.round(wave * (x / 22));
        const hTop = 12 + wOff;
        const hBot = 26 + wOff - Math.round((x > 16 ? (x - 16) * 0.45 : 0));
        for (let y = hTop; y <= hBot; y++) {
          let c = fc[1];
          if (y <= hTop + 2) c = fc[2];
          else if (y >= hBot - 2) c = fc[0];
          if (isOn && x === 6 && y >= hTop + 4 && y <= hBot - 4) c = 9;
          px(31 + x, y, c);
        }
      }
      if (isOn) line(32, 13 + Math.round(wave * 0.3), 42, 13 + Math.round(wave * 0.5), 9, 0);
    }, 1);

    // Lower rounded horizontal toggle switch track (x:9..45, y:36..54)
    layer(() => {
      const tc = isOn ? [5, 6, 7] : [2, 3, 4];
      rrectBevel(9, 36, 38, 18, 9, tc[1], tc[0], tc[2], tc[0]);
      rrect(11, 38, 34, 14, 7, tc[1]);
      // Glossy inner track lip
      line(17, 39, 37, 39, tc[2], 0);
      // Sliding round white knob
      const kx = Math.round(18 + k * 20);
      shadeSphere(kx, 45, 7.2, 8, 9, 9, 9);
      line(kx - 3, 40, kx - 1, 39, 9, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return feature_flag_16bit;
},
function(){
const cron_schedule_16bit = (() => {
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
    [18,68,162],
    [42,126,232],
    [112,196,255],
    [222,240,255],
    [255,255,255],
    [22,126,184],
    [58,198,248],
    [164,238,255]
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

    // Short clock hand rotates 1 full turn to 12; white pulse circles outer cyan loop arrow
    const handAng = -Math.PI / 2 + u * Math.PI * 2;
    const pulseAng = -Math.PI / 2 + u * Math.PI * 2;

    // Outer circular cyan loop arrow (r: 20.5..24.5)
    layer(() => {
      ring(32, 32, 24.4, 20.0, 7, 0.35, Math.PI * 2 - 0.15);
      ring(32, 32, 24.0, 20.4, 8, 0.35, Math.PI * 2 - 0.15);
      // Bold clockwise arrowhead near top-right
      poly([[37, 6], [30, 10], [38, 16]], 8);
      line(31, 10, 36, 7, 9, 0);
      // Moving white light glint traveling around the cyan loop!
      ring(32, 32, 24.0, 20.4, 6, pulseAng, pulseAng + 0.85);
      ring(32, 32, 23.4, 21.0, 9, pulseAng - 0.3, pulseAng);
    }, 1);

    // Central blue clock disc (r=15.5)
    layer(() => {
      shadeSphere(32, 32, 15.5, 2, 3, 4, 9);
      // Clean inner light-blue face
      disc(32, 32, 12.2, 12.2, 5);
      disc(32, 33, 11.4, 11.4, 4);
      disc(32, 32, 11.0, 11.0, 5);
      // 4 crisp cardinal tick marks (NO numbers!)
      rect(31, 22, 2, 3, 2);
      rect(31, 39, 2, 3, 2);
      rect(22, 31, 3, 2, 2);
      rect(39, 31, 3, 2, 2);
      // Rotating short hour hand + steady vertical minute hand
      line(32, 32, 32, 24, 2, 1.1);
      const hx = 32 + Math.cos(handAng) * 7.8;
      const hy = 32 + Math.sin(handAng) * 7.8;
      line(32, 32, hx, hy, 2, 1.4);
      line(32, 32, hx, hy, 6, 0.5);
      // Center hub pin
      disc(32, 32, 2.2, 2.2, 2);
      px(31, 31, 6);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return cron_schedule_16bit;
},
function(){
const serverless_bolt_16bit = (() => {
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
    [28,128,196],
    [78,194,248],
    [158,230,255],
    [255,255,255],
    [204,116,18],
    [255,204,32],
    [255,242,126]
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

    // Lightning bolt flashes bright, illuminating the cloud's outer edge white!
    const fAmt = u >= 0.28 && u < 0.72 ? Math.sin(((u - 0.28) / 0.44) * Math.PI) : 0;
    const flash = fAmt > 0.35;
    const peak = fAmt > 0.75;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 1.0);

    // Plump cyan puffy cloud
    layer(() => {
      const puffs = [
        [18, 36 + bob, 10.5], [27, 25 + bob, 11.5], [39, 27 + bob, 10.5],
        [46, 36 + bob, 9.5], [32, 39 + bob, 11.5]
      ];
      // Lower shadow
      for (const [x, y, r] of puffs) disc(x, y + 1, r, r * 0.92, flash ? 3 : 2);
      // Lit outer white edge when flashing!
      for (const [x, y, r] of puffs) disc(x, y - 0.5, r * 0.95, r * 0.88, peak ? 5 : flash ? 4 : 3);
      // Inner cloud body
      for (const [x, y, r] of puffs) disc(x, y, r * (flash ? 0.78 : 0.82), r * (flash ? 0.72 : 0.76), flash ? 4 : 3);
      // Top glossy puff highlights
      if (!flash) {
        disc(26, 22 + bob, 8.2, 6.2, 4);
        disc(38, 25 + bob, 6.8, 5.2, 4);
        disc(17, 33 + bob, 5.6, 4.5, 4);
        line(22, 17 + bob, 28, 16 + bob, 5, 0);
      }
      // Flat plush cloud bottom bar
      rrect(16, 38 + bob, 32, 9, 4, flash ? 4 : 2);
      rrect(17, 37 + bob, 30, 8, 4, flash ? 4 : 3);
      if (peak) line(16, 46 + bob, 48, 46 + bob, 5, 0);
    }, 1);

    // Sharp yellow lightning bolt nestled in center
    layer(() => {
      const bolt = [
        [35, 19 + bob], [23, 35 + bob], [31, 35 + bob],
        [27, 49 + bob], [43, 30 + bob], [34, 30 + bob]
      ];
      poly(bolt.map(([x, y]) => [x, y + 1]), 6);
      poly(bolt, peak ? 5 : flash ? 8 : 7);
      if (!peak) {
        line(34, 21 + bob, 26, 33 + bob, flash ? 5 : 8, 0.8);
      } else {
        star4(32, 33 + bob, 7, 2, 8, 5);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return serverless_bolt_16bit;
},
function(){
const console_inspect_16bit = (() => {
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
    [198,234,255],
    [216,226,242],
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

    // White arrow pointer nudges into the cyan dashed frame; interior softly lights pale blue!
    const nudge = u < 0.35 ? ease(u / 0.35) : u < 0.65 ? 1 : 1 - ease((u - 0.65) / 0.35);
    const glow = nudge > 0.35;
    const ax = Math.round(41 - nudge * 7);
    const ay = Math.round(41 - nudge * 7);
    const dashOff = Math.floor(t / 4);

    // Clean solid pale-blue interior glow (no dark-outlined stipple speckles!)
    if (glow) {
      rrect(14, 14, 33, 33, 3, 5);
      if (nudge > 0.72) rrect(18, 18, 25, 25, 2, 7);
    }

    // Thick dashed cyan rounded frame (x:10..50, y:10..50)
    layer(() => {
      rrectBorder(10, 10, 41, 41, 6, 4, glow ? 4 : 3, [6, 5, dashOff]);
      // Corner bracket highlights
      px(12, 12, 7); px(48, 12, 7); px(12, 48, 7);
    }, 1);

    // Crisp white angled mouse arrow pointer entering from lower right
    layer(() => {
      const ptr = [
        [ax, ay],
        [ax + 15, ay + 6],
        [ax + 9, ay + 9],
        [ax + 14, ay + 14],
        [ax + 11, ay + 17],
        [ax + 6, ay + 12],
        [ax + 3, ay + 17]
      ];
      poly(ptr.map(([x, y]) => [x, y + 1]), 6);
      poly(ptr, 7);
      line(ax + 1, ay + 2, ax + 11, ay + 6, 4, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return console_inspect_16bit;
},
function(){
const passkey_auth_16bit = (() => {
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
    [18,108,68],
    [42,196,112],
    [144,250,184],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [186,108,16],
    [255,192,38],
    [255,238,128],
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

    // Small golden key tilts slightly; green ring lights up clockwise around blue person
    const sweep = -Math.PI / 2 + u * Math.PI * 2;
    const keyRot = u < 0.35 ? ease(u / 0.35) * 0.35 : u < 0.65 ? 0.35 : (1 - ease((u - 0.65) / 0.35)) * 0.35;

    // Outer thin green ring encircling the bust (cx:32, cy:32, r=21..24)
    layer(() => {
      ring(32, 32, 24.0, 20.4, 2);
      ring(32, 32, 23.6, 20.8, 3);
      // Sweeping bright clockwise arc!
      ring(32, 32, 23.8, 20.6, 4, sweep, sweep + 1.4);
      ring(32, 32, 23.2, 21.2, 11, sweep + 0.6, sweep + 1.25);
    }, 1);

    // Blue person silhouette bust centered inside ring
    layer(() => {
      // Shoulders arch clipped neatly inside ring
      for (let y = 33; y <= 49; y++) {
        for (let x = 16; x <= 44; x++) {
          const d = Math.hypot((x - 30) / 13.5, (y - 46) / 12.5);
          const inRing = Math.hypot(x - 32, y - 32) <= 18.8;
          if (d <= 1.0 && inRing) {
            px(x, y, x < 24 && y < 41 ? 7 : (x > 35 || y > 44) ? 5 : 6);
          }
        }
      }
      // Glossy shoulder highlight
      line(21, 38, 26, 36, 11, 0);
      // Head sphere
      shadeSphere(30, 25, 7.2, 5, 6, 7, 11);
    }, 1);

    // Overlapping small golden key at lower right (pivoting around ring bow ~39, 41)
    const kx = 39, ky = 41;
    function kp(lx, ly) {
      const a = -0.55 + keyRot;
      return [kx + lx * Math.cos(a) - ly * Math.sin(a), ky + lx * Math.sin(a) + ly * Math.cos(a)];
    }
    layer(() => {
      // Shaft
      const s0 = kp(3, 0), s1 = kp(14, 0);
      line(s0[0], s0[1] + 1, s1[0], s1[1] + 1, 8, 1.5);
      line(s0[0], s0[1], s1[0], s1[1], 9, 1.4);
      line(s0[0], s0[1] - 1, s1[0], s1[1] - 1, 10, 0);
      // Teeth
      const t1a = kp(9, 0), t1b = kp(9, 4.5);
      const t2a = kp(13, 0), t2b = kp(13, 5.5);
      line(t1a[0], t1a[1], t1b[0], t1b[1], 8, 1.2);
      line(t2a[0], t2a[1], t2b[0], t2b[1], 9, 1.2);
      // Key bow (ring handle)
      shadeSphere(kx, ky, 5.4, 8, 9, 10, 11);
      disc(kx, ky, 2.0, 2.0, 1);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return passkey_auth_16bit;
},
function(){
const magic_link_mail_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,22,42],
    [176,192,220],
    [226,236,248],
    [255,255,255],
    [112,134,174],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [204,116,18],
    [255,196,38],
    [255,244,148]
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

    // Chain link floats gently upward out of open envelope; golden star twinkles twice!
    const floatY = Math.round(Math.sin(u * Math.PI * 2) * 2.5);
    const starTwinkle = (u >= 0.18 && u < 0.32) || (u >= 0.56 && u < 0.70);

    // Back open triangle flap of white envelope
    layer(() => {
      poly([[11, 29], [32, 13], [53, 29]], 2);
      poly([[13, 29], [32, 15], [51, 29]], 5);
      line(14, 28, 32, 15, 2, 0);
    }, 1);

    // Rising blue interlocking chain link icon (two clean crisp rounded links!)
    const ly = 23 + floatY;
    for (const [cx, cy, cBack, cFront] of [[24, ly + 2, 6, 7], [34, ly - 5, 7, 8]]) {
      layer(() => {
        for (let a = 0; a < Math.PI * 2; a += 0.14) {
          const lx = Math.cos(a) * 6.8;
          const ly2 = Math.sin(a) * 3.8;
          const rx = cx + lx * 0.8 - ly2 * 0.6;
          const ry = cy + lx * 0.6 + ly2 * 0.8;
          disc(rx, ry, 1.8, 1.8, Math.sin(a) < 0 ? cFront : cBack);
        }
        px(cx - 4, cy - 3, 4);
      }, 1);
    }

    // White envelope front pocket (covers lower edge of rising link!)
    layer(() => {
      rrectBevel(11, 29, 42, 24, 3, 3, 4, 2, 2);
      // Inner diagonal envelope fold creases
      line(12, 30, 32, 43, 2, 0.7);
      line(52, 30, 32, 43, 2, 0.7);
      line(12, 51, 26, 39, 2, 0);
      line(52, 51, 38, 39, 2, 0);
      // Top side glint
      line(13, 30, 25, 38, 4, 0);
      line(13, 52, 51, 52, 2, 0);
    }, 1);

    // Golden 4-point star twinkling beside the rising link!
    layer(() => {
      const sr = starTwinkle ? 7 : 5;
      star4(48, 17 + Math.round(floatY * 0.5), sr, starTwinkle ? 2 : 2, 10, 4);
      px(48, 17 + sr - 1, 9);
      px(48 + sr - 1, 17, 9);
      if (starTwinkle) {
        px(42, 11, 11); px(54, 23, 11);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return magic_link_mail_16bit;
}
]);
