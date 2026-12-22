window.pixelBatch("3941-16bit",[
function(){
const copy_clipboard_16bit = (() => {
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
    [176,192,220],
    [226,236,248],
    [255,255,255],
    [118,136,174],
    [18,108,68],
    [42,196,112],
    [144,250,184]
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

    // Front sheet pops and nudges right; green checkmark appears on its face then resets!
    let dx = 0, dy = 0, showCheck = false;
    if (u >= 0.16 && u < 0.34) {
      const k = ease((u - 0.16) / 0.18);
      dx = Math.round(k * 4);
      dy = -Math.round(Math.sin(k * Math.PI) * 2);
    } else if (u >= 0.34 && u < 0.68) {
      dx = 4; showCheck = true;
    } else if (u >= 0.68 && u < 0.88) {
      dx = Math.round((1 - ease((u - 0.68) / 0.20)) * 4);
    }

    // Back overlapping white rounded sheet (upper-left)
    layer(() => {
      rrectBevel(10, 9, 32, 39, 5, 2, 3, 2, 2);
      line(14, 10, 38, 10, 4, 0);
      rect(16, 17, 16, 2, 5);
      rect(16, 23, 12, 2, 5);
    }, 1);

    // Front overlapping white rounded sheet (lower-right, nudges right on copy!)
    layer(() => {
      const fx = 20 + dx, fy = 16 + dy;
      rrectBevel(fx, fy, 31, 39, 5, 3, 4, 2, 2);
      line(fx + 4, fy + 1, fx + 27, fy + 1, 4, 0);
      if (showCheck) {
        // Bold green checkmark pop on copied sheet face!
        disc(fx + 15, fy + 19, 9.5, 9.5, 7);
        disc(fx + 14, fy + 18, 7.2, 7.2, 8);
        disc(fx + 15.5, fy + 19.5, 7.6, 7.6, 7);
        line(fx + 10, fy + 19, fx + 14, fy + 23, 4, 1.4);
        line(fx + 14, fy + 23, fx + 21, fy + 15, 4, 1.4);
        px(fx + 26, fy + 7, 8); px(fx + 24, fy + 5, 7);
      } else {
        rect(fx + 6, fy + 10, 18, 3, 5);
        rect(fx + 6, fy + 17, 19, 3, 5);
        rect(fx + 6, fy + 24, 14, 3, 5);
        rect(fx + 6, fy + 31, 16, 2, 2);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return copy_clipboard_16bit;
},
function(){
const markdown_doc_16bit = (() => {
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
    [176,192,220],
    [226,236,248],
    [255,255,255],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [124,142,178]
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

    // Central bold blue downward arrow bounces down; bottom two horizontal bars highlight!
    let ay = 0, lit = false;
    if (u >= 0.18 && u < 0.44) {
      ay = Math.round(Math.sin(((u - 0.18) / 0.26) * Math.PI) * 4);
      lit = u >= 0.28;
    } else if (u >= 0.44 && u < 0.68) {
      lit = true;
    }

    // Tall white dog-eared document sheet (x:13..51, y:8..56)
    layer(() => {
      rrectBevel(13, 8, 38, 48, 4, 3, 4, 2, 2);
      // Folded top-right corner
      poly([[42, 8], [51, 8], [51, 17]], 1);
      poly([[42, 9], [50, 17], [42, 17]], 2);
      line(16, 9, 40, 9, 4, 0);

      // Bold blue downward arrow in center
      rrectBevel(28, 17 + ay, 8, 13, 1, 6, 7, 5, 5);
      poly([[21, 27 + ay], [43, 27 + ay], [32, 38 + ay]], 5);
      poly([[23, 27 + ay], [41, 27 + ay], [32, 36 + ay]], 6);
      line(24, 27 + ay, 39, 27 + ay, 7, 0);

      // Two short horizontal bars underneath
      if (lit) {
        rrectBevel(20, 42, 24, 4, 1, 6, 7, 5, 5);
        rrectBevel(23, 48, 18, 4, 1, 6, 7, 5, 5);
      } else {
        rrect(20, 42, 24, 4, 1, 8);
        rrect(23, 48, 18, 4, 1, 8);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return markdown_doc_16bit;
},
function(){
const json_braces_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,24,40],
    [18,112,118],
    [34,182,178],
    [126,236,226],
    [182,74,18],
    [246,132,36],
    [255,204,118],
    [20,74,174],
    [48,142,244],
    [134,212,255],
    [196,132,16],
    [255,208,42],
    [255,246,158],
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

    // Teal curly braces flex slightly outward & close; 3 vertical colored dots light top->bottom!
    let spread = 0;
    if (u < 0.35) spread = Math.round(ease(u / 0.35) * 3);
    else if (u < 0.65) spread = 3;
    else spread = Math.round((1 - ease((u - 0.65) / 0.35)) * 3);
    const activeDot = Math.floor(u * 3) % 3;

    function drawLeftBrace(ox) {
      layer(() => {
        const pts = [
          [ox + 10, 10], [ox + 6, 10], [ox + 3, 13], [ox + 3, 27],
          [ox - 1, 31], [ox - 1, 33], [ox + 3, 37], [ox + 3, 51],
          [ox + 6, 54], [ox + 10, 54], [ox + 10, 49], [ox + 8, 49],
          [ox + 8, 36], [ox + 4, 32], [ox + 8, 28], [ox + 8, 15], [ox + 10, 15]
        ];
        poly(pts.map(([x, y]) => [x, y + 1]), 2);
        poly(pts, 3);
        line(ox + 4, 13, ox + 4, 27, 4, 0);
        line(ox + 4, 38, ox + 4, 51, 4, 0);
        line(ox + 6, 10, ox + 9, 10, 4, 0);
      }, 1);
    }

    function drawRightBrace(ox) {
      layer(() => {
        const pts = [
          [ox - 10, 10], [ox - 6, 10], [ox - 3, 13], [ox - 3, 27],
          [ox + 1, 31], [ox + 1, 33], [ox - 3, 37], [ox - 3, 51],
          [ox - 6, 54], [ox - 10, 54], [ox - 10, 49], [ox - 8, 49],
          [ox - 8, 36], [ox - 4, 32], [ox - 8, 28], [ox - 8, 15], [ox - 10, 15]
        ];
        poly(pts.map(([x, y]) => [x, y + 1]), 2);
        poly(pts, 3);
        line(ox - 7, 15, ox - 7, 27, 4, 0);
        line(ox - 9, 10, ox - 6, 10, 4, 0);
      }, 1);
    }

    drawLeftBrace(11 - spread);
    drawRightBrace(53 + spread);

    // 3 vertically stacked colored round dots (orange top, blue mid, yellow bottom)
    const dots = [
      [32, 18, [5, 6, 7]],
      [32, 32, [8, 9, 10]],
      [32, 46, [11, 12, 13]],
    ];
    for (let i = 0; i < 3; i++) {
      const [dx, dy, c] = dots[i];
      const lit = (i === activeDot);
      layer(() => {
        shadeSphere(dx, dy, lit ? 5.6 : 4.8, c[0], lit ? c[2] : c[1], lit ? 14 : c[2], 14);
      }, 1);
    }
    
    flush();
    return canvas;
  };
})();
return json_braces_16bit;
},
function(){
const csv_export_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,22,40],
    [182,196,216],
    [232,244,238],
    [255,255,255],
    [126,196,154],
    [186,238,202],
    [18,108,68],
    [42,196,112],
    [134,244,174]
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

    // Green export arrow darts diagonally up-right and back; table rows brighten sequentially!
    const dart = u < 0.36 ? ease(u / 0.36) : u < 0.60 ? 1 : 1 - ease((u - 0.60) / 0.40);
    const ad = Math.round(dart * 5);
    const activeRow = Math.floor(u * 4) % 4;

    // White spreadsheet table sheet with pale green grid lines (x:8..47, y:12..53)
    layer(() => {
      rrectBevel(8, 12, 39, 41, 4, 3, 4, 2, 2);
      // Tinted green header strip
      rrect(10, 14, 35, 8, 2, 6);
      // Highlight sweeping active data row
      for (let r = 0; r < 3; r++) {
        const ry = 23 + r * 9;
        if (activeRow === r + 1) rect(10, ry, 35, 8, 6);
      }
      // Crisp pale green horizontal & vertical grid lines
      for (const gy of [22, 31, 40, 49]) line(10, gy, 44, gy, 5, 0);
      for (const gx of [20, 32]) line(gx, 14, gx, 49, 5, 0);
      // Subtle data pill accents inside header
      rect(12, 17, 6, 2, 7);
      rect(22, 17, 8, 2, 7);
      rect(34, 17, 8, 2, 7);
      line(11, 13, 42, 13, 4, 0);
    }, 1);

    // Bold vivid green export arrow shooting diagonally up-right!
    layer(() => {
      const sx = 35 + ad, sy = 36 - ad;
      // Shaft
      line(sx - 2, sy + 2, sx + 11, sy - 11, 7, 2.8);
      line(sx - 2, sy + 1, sx + 10, sy - 11, 8, 2.2);
      line(sx - 2, sy, sx + 9, sy - 11, 9, 0.7);
      // Bold diagonal arrowhead
      poly([[sx + 4, sy - 14], [sx + 16, sy - 16], [sx + 14, sy - 4]], 7);
      poly([[sx + 5, sy - 13], [sx + 15, sy - 15], [sx + 13, sy - 5]], 8);
      line(sx + 6, sy - 13, sx + 14, sy - 15, 9, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return csv_export_16bit;
},
function(){
const thread_reply_16bit = (() => {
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
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [24,132,188],
    [68,204,248],
    [164,238,255],
    [148,164,194],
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

    // Lower cyan reply bubble fades in/out smoothly via clean solid scale+bounce (no dark-outlined stipple!)
    const up = (u + 0.48) % 1;
    let sc = 1;
    let bounce = 0;
    if (up < 0.22) {
      const k = ease(up / 0.22);
      sc = 0.2 + 0.8 * k;
      bounce = -Math.round(Math.sin(k * Math.PI) * 3);
    } else if (up < 0.72) {
      sc = 1;
    } else {
      sc = 1 - ease((up - 0.72) / 0.28) * 0.8;
    }

    // Thin gray L-shaped connector line descending from top bubble bottom-left
    layer(() => {
      line(16, 30, 16, 44, 8, 1.1);
      line(16, 44, 27, 44, 8, 1.1);
      line(15, 30, 15, 43, 9, 0);
    }, 1);

    // Top large blue rounded speech bubble (x:9..51, y:10..30)
    layer(() => {
      poly([[15, 27], [13, 33], [22, 29]], 2);
      rrectBevel(9, 10, 42, 21, 7, 3, 4, 2, 2);
      line(14, 11, 45, 11, 9, 0);
      rect(16, 16, 26, 3, 9);
      rect(16, 22, 18, 3, 4);
    }, 1);

    // Lower smaller cyan reply speech bubble appearing & bouncing cleanly!
    if (sc > 0.28) {
      layer(() => {
        const bw = Math.round(30 * sc), bh = Math.round(17 * sc);
        const bx = 41 - Math.round(bw / 2);
        const by = 44 - Math.round(bh / 2) + bounce;
        if (sc > 0.55) poly([[bx + 5, by + bh - 4], [bx + 3, by + bh + 2], [bx + 12, by + bh - 2]], 5);
        rrectBevel(bx, by, bw, bh, Math.max(2, Math.round(6 * sc)), 6, 7, 5, 5);
        if (sc > 0.72) {
          line(bx + 5, by + 1, bx + bw - 8, by + 1, 9, 0);
          rect(bx + 6, by + 6, Math.max(4, bw - 12), 2, 9);
          rect(bx + 6, by + 10, Math.max(4, bw - 18), 2, 7);
        }
      }, 1);
    }
    
    flush();
    return canvas;
  };
})();
return thread_reply_16bit;
},
function(){
const emoji_react_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [34,20,28],
    [196,118,16],
    [255,204,36],
    [255,238,118],
    [78,42,24],
    [255,148,118],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [168,24,48],
    [238,48,76],
    [255,152,164],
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

    // Blue plus badge pops; small red heart floats up from right side and vanishes!
    const pop = u >= 0.14 && u < 0.36 ? Math.sin(((u - 0.14) / 0.22) * Math.PI) : 0;
    const hT = u >= 0.22 && u < 0.86 ? (u - 0.22) / 0.64 : -1;

    // Bright yellow round smiley face (cx:27, cy:36, r=18)
    layer(() => {
      disc(27, 38, 18.2, 17.5, 2);
      disc(27, 35.5, 18.2, 17.5, 3);
      for (let y = 18; y <= 34; y++) {
        for (let x = 10; x <= 44; x++) {
          const d = Math.hypot((x - 27) / 18.0, (y - 35.5) / 17.2);
          if (d <= 0.94 && d >= 0.72 && y < 30) px(x, y, 4);
        }
      }
      line(15, 24, 19, 21, 13, 0);
      // Cute dark brown eyes
      disc(20, 32, 2.3, 2.9, 5);
      disc(34, 32, 2.3, 2.9, 5);
      px(19, 31, 13); px(33, 31, 13);
      // Rosy warm blush cheeks
      disc(15, 37, 2.2, 1.4, 6);
      disc(39, 37, 2.2, 1.4, 6);
      // Cheerful curved smile
      for (let a = 0.25; a <= Math.PI - 0.25; a += 0.08) {
        const sx = 27 + Math.cos(a) * 8.2;
        const sy = 37 + Math.sin(a) * 6.8;
        disc(sx, sy, 1.3, 1.3, 5);
      }
    }, 1);

    // Small blue circular plus badge overlapping upper right!
    layer(() => {
      const px0 = 42, py0 = 18 - Math.round(pop * 2.5);
      const pr = 8.4 + pop * 1.1;
      shadeSphere(px0, py0, pr, 7, 8, 9, 13);
      rect(px0 - 4, py0 - 1, 9, 3, 13);
      rect(px0 - 1, py0 - 4, 3, 9, 13);
    }, 1);

    // Floating red heart drifting up from right side
    if (hT >= 0 && hT < 0.92) {
      const hx = Math.round(51 + Math.sin(hT * Math.PI * 2) * 2);
      const hy = Math.round(44 - hT * 26);
      const s = hT > 0.72 ? 0.75 : 1.0;
      layer(() => {
        disc(hx - 2.4 * s, hy - 1.5 * s, 2.8 * s, 2.8 * s, 11);
        disc(hx + 2.4 * s, hy - 1.5 * s, 2.8 * s, 2.8 * s, 11);
        poly([[hx - 5 * s, hy], [hx + 5 * s, hy], [hx, hy + 5.8 * s]], 10);
        poly([[hx - 4.2 * s, hy - 0.5 * s], [hx + 4.2 * s, hy - 0.5 * s], [hx, hy + 4.8 * s]], 11);
        px(hx - 3, hy - 2, 12);
        px(hx - 2, hy - 3, 13);
      }, 1);
    }
    
    flush();
    return canvas;
  };
})();
return emoji_react_16bit;
},
function(){
const live_presence_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [18,28,34],
    [14,108,68],
    [28,196,112],
    [112,242,162],
    [172,250,204],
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

    // Core pulses quietly; 2 concentric pale green rings expand outward & dissipate!
    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const coreR = 9.5 + pulse * 1.4;

    // Two staggered expanding thin pixel rings rendered smoothly as solid pale green circles!
    // Wrap inside layer(..., 1) only for the bright inner ring + core, keeping outer fading ripple crisp
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const rr = 12.6 + p * 12.6;
      const th = p < 0.48 ? 2.4 : 1.5;
      if (p < 0.62) {
        ring(32, 32, rr, rr - th, p < 0.3 ? 4 : 5);
      } else {
        // Discontinuous clean fade dashes (outline color 1 stays gentle)
        for (let s = 0; s < 8; s++) {
          const a0 = s * Math.PI / 4 + 0.1;
          ring(32, 32, rr, rr - 1.3, 5, a0, a0 + 0.36);
        }
      }
    }

    // Crisp emerald green pulsing core sphere!
    layer(() => {
      shadeSphere(32, 32, coreR, 2, 3, 4, 6);
      line(27, 26, 30, 24, 6, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return live_presence_16bit;
},
function(){
const multi_cursor_16bit = (() => {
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
    [20,74,174],
    [48,142,244],
    [134,212,255],
    [182,74,18],
    [246,132,36],
    [255,198,102],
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

    // Blue cursor glides up-right, orange cursor glides down-left, crossing smoothly and returning!
    let k = 0;
    if (u < 0.42) k = ease(u / 0.42);
    else if (u < 0.56) k = 1;
    else if (u < 0.96) k = 1 - ease((u - 0.56) / 0.40);

    // Blue cursor starts lower-left pointing up-right -> glides up-right
    const bx = Math.round(18 + k * 14);
    const by = Math.round(44 - k * 16);
    // Orange cursor starts upper-right pointing down-left -> glides down-left
    const ox = Math.round(46 - k * 14);
    const oy = Math.round(20 + k * 16);

    // Subtle motion trail dots
    if (k > 0.08 && k < 0.94) {
      px(bx - 6, by + 5, 4); px(bx - 10, by + 9, 4);
      px(ox + 6, oy - 5, 7); px(ox + 10, oy - 9, 7);
    }

    // Blue arrow cursor pointing up-right (tip at bx+10, by-10)
    function drawBlueCursor(cx, cy) {
      layer(() => {
        const pts = [
          [cx + 9, cy - 11],
          [cx + 3, cy + 8],
          [cx - 1, cy + 1],
          [cx - 7, cy + 7],
          [cx - 10, cy + 4],
          [cx - 4, cy - 2],
          [cx - 11, cy - 5]
        ];
        poly(pts.map(([x, y]) => [x, y + 1.5]), 2);
        poly(pts, 3);
        line(cx - 8, cy - 5, cx + 6, cy - 10, 4, 0);
        px(cx + 8, cy - 10, 8);
      }, 1);
    }

    // Orange arrow cursor pointing down-left (tip at ox-10, oy+10)
    function drawOrangeCursor(cx, cy) {
      layer(() => {
        const pts = [
          [cx - 9, cy + 11],
          [cx - 3, cy - 8],
          [cx + 1, cy - 1],
          [cx + 7, cy - 7],
          [cx + 10, cy - 4],
          [cx + 4, cy + 2],
          [cx + 11, cy + 5]
        ];
        poly(pts.map(([x, y]) => [x, y + 1.5]), 5);
        poly(pts, 6);
        line(cx - 2, cy - 6, cx - 8, cy + 8, 7, 0);
        px(cx - 8, cy + 10, 8);
      }, 1);
    }

    drawBlueCursor(bx, by);
    drawOrangeCursor(ox, oy);
    
    flush();
    return canvas;
  };
})();
return multi_cursor_16bit;
},
function(){
const empty_state_box_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,24,42],
    [112,126,154],
    [158,176,204],
    [204,218,238],
    [234,242,252],
    [62,72,98],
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

    // Pale blue-gray open empty box rocks slightly; 3 dotted puffs float upward and disappear!
    const rock = Math.round(Math.sin(u * Math.PI * 2) * 1.4);

    // 3 small floating dotted/dash puff circles drifting upward out of box mouth
    for (let i = 0; i < 3; i++) {
      const p = (u + i * 0.33) % 1;
      const fx = Math.round(23 + i * 9 + Math.sin(p * Math.PI * 2) * 2);
      const fy = Math.round(27 - p * 18);
      const r = p > 0.72 ? 1.8 : 2.8;
      if (p < 0.90) {
        layer(() => {
          disc(fx, fy, r, r, p > 0.55 ? 4 : 5);
          if (p < 0.55) px(fx - 1, fy - 1, 7);
        }, 1);
      }
    }

    // 3/4 oblique pale blue-gray open box (shifts subtly with rock!)
    layer(() => {
      const rx = rock;
      // Back open flaps angled up-outward
      poly([[15 + rx, 30], [32 + rx, 24], [26 + rx, 19], [10 + rx, 25]], 4);
      poly([[49 + rx, 30], [32 + rx, 24], [38 + rx, 19], [54 + rx, 25]], 3);
      // Dark empty recessed mouth opening
      poly([[15 + rx, 30], [32 + rx, 24], [49 + rx, 30], [32 + rx, 36]], 6);
      // Front-left face
      poly([[15 + rx, 36], [32 + rx, 42], [32 + rx, 54], [15 + rx, 47]], 4);
      // Front-right face (shaded cool blue-gray)
      poly([[32 + rx, 42], [49 + rx, 36], [49 + rx, 47], [32 + rx, 54]], 3);
      // Bottom shadow corner strip
      line(16 + rx, 46, 31 + rx, 53, 2, 0);
      line(33 + rx, 53, 48 + rx, 46, 2, 0);
      // Folded outward front flaps
      poly([[15 + rx, 30], [32 + rx, 36], [26 + rx, 43], [9 + rx, 36]], 5);
      poly([[49 + rx, 30], [32 + rx, 36], [38 + rx, 43], [55 + rx, 36]], 4);
      line(10 + rx, 36, 25 + rx, 42, 7, 0);
      line(32 + rx, 42, 32 + rx, 53, 2, 0);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return empty_state_box_16bit;
},
function(){
const onboarding_tour_16bit = (() => {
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
    [148,164,194],
    [212,224,242],
    [255,255,255],
    [24,132,196],
    [68,204,248],
    [164,238,255],
    [168,24,42],
    [234,48,66],
    [255,134,142],
    [186,198,220]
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

    // Glowing cyan spotlight circle moves left -> center -> right dot; red flag pops at right end!
    const dots = [17, 32, 47];
    let sx = 17;
    let flagPop = 0;
    if (u < 0.25) sx = 17;
    else if (u < 0.42) sx = Math.round(17 + ease((u - 0.25) / 0.17) * 15);
    else if (u < 0.56) sx = 32;
    else if (u < 0.72) sx = Math.round(32 + ease((u - 0.56) / 0.16) * 15);
    else if (u < 0.90) {
      sx = 47;
      flagPop = Math.sin(((u - 0.72) / 0.18) * Math.PI);
    } else {
      sx = Math.round(47 - ease((u - 0.90) / 0.10) * 30);
    }

    // Subtle connecting rail bar tying all 3 tour steps horizontally
    layer(() => {
      rect(17, 36, 30, 4, 2);
      line(18, 36, 46, 36, 3, 0);
    }, 1);

    // 3 crisp white circular step dots
    for (const dx of dots) {
      layer(() => {
        shadeSphere(dx, 38, 4.6, 2, 4, 4, 4);
      }, 1);
    }

    // Small red pennant flag hovering/rising at right step dot (bounces on arrival!)
    layer(() => {
      const fy = 15 - Math.round(flagPop * 4);
      // Flag pole planted cleanly above right dot
      rect(45, fy + 2, 3, 21, 11);
      line(46, fy + 2, 46, fy + 22, 4, 0);
      // Crisp red pennant flag waving left so it stays well inside canvas margin!
      const wave = Math.round(Math.sin(u * Math.PI * 6) * (flagPop > 0.1 ? 1.5 : 0.6));
      poly([[45, fy + 1], [32, fy + 6 + wave], [45, fy + 13]], 8);
      poly([[45, fy + 2], [34, fy + 6 + wave], [45, fy + 11]], 9);
      line(44, fy + 2, 36, fy + 5 + wave, 10, 0);
      disc(46.5, fy + 1, 2.0, 2.0, 10);
    }, 1);

    // Glowing cyan spotlight ring sliding smoothly across the 3 dots!
    layer(() => {
      ring(sx, 38, 8.8, 6.2, 5);
      ring(sx, 38, 8.4, 6.6, 6);
      ring(sx, 38, 8.0, 7.0, 7, -2.5, -0.8);
      if (flagPop > 0.25) {
        px(sx, 27, 7); px(sx + 9, 30, 4);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return onboarding_tour_16bit;
}
]);
