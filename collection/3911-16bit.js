window.pixelBatch("3911-16bit",[
function(){
const hallucination_check_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [25,22,42],
    [182,196,222],
    [226,236,248],
    [255,255,255],
    [124,142,178],
    [30,126,188],
    [78,194,248],
    [164,230,255],
    [208,244,255],
    [112,68,36],
    [178,114,58],
    [18,108,68],
    [42,196,112],
    [128,242,170]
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

    // Magnifying glass scans left -> right once; then green shield flashes white
    let scanX = 27;
    let shieldFlash = false;
    if (u < 0.45) {
      scanX = Math.round(22 + ease(u / 0.45) * 14);
    } else if (u < 0.72) {
      scanX = 36;
      shieldFlash = u < 0.60;
    } else {
      scanX = Math.round(36 - ease((u - 0.72) / 0.28) * 14);
    }
    const scanY = 25;

    // White document sheet (x:11..45, y:8..51)
    layer(() => {
      rrectBevel(11, 8, 34, 44, 4, 3, 4, 2, 2);
      poly([[39, 8], [45, 8], [45, 14]], 1);
      poly([[39, 9], [44, 14], [39, 14]], 2);
      rect(16, 16, 16, 2, 5);
      rect(16, 22, 23, 2, 5);
      rect(16, 28, 21, 2, 5);
      rect(16, 34, 18, 2, 5);
      rect(16, 40, 14, 2, 5);
      line(14, 9, 36, 9, 4, 0);
    }, 1);

    // Cyan magnifying glass scanning over the sheet (handle angled down-left)
    layer(() => {
      // Handle pointing down-left away from bottom-right shield
      line(scanX - 6, scanY + 6, scanX - 13, scanY + 13, 10, 2.1);
      line(scanX - 6, scanY + 5, scanX - 12, scanY + 11, 11, 1.2);
      px(scanX - 13, scanY + 13, 6);
      // Outer cyan rim
      shadeSphere(scanX, scanY, 9.2, 6, 7, 8, 4);
      // Inner clear cyan glass
      for (let j = scanY - 7; j <= scanY + 7; j++) {
        for (let i = scanX - 7; i <= scanX + 7; i++) {
          const d = Math.hypot(i - scanX, j - scanY);
          if (d <= 6.5) px(i, j, (i + j < scanX + scanY - 1) ? 9 : 8);
        }
      }
      // Magnified check-line bar inside lens
      rect(scanX - 4, scanY - 1, 8, 2, 6);
      // Curved highlight glint
      line(scanX - 4, scanY - 2, scanX - 2, scanY - 4, 4, 0);
      px(scanX - 5, scanY - 1, 4);
    }, 1);

    // Lower right green shield with thick white checkmark
    const shY = shieldFlash ? 41 : 43;
    layer(() => {
      const outer = shieldPts(45, shY, 10.5, 11.5);
      poly(outer, shieldFlash ? 4 : 12);
      const inner = shieldPts(45, shY - 0.5, 8.8, 9.6);
      poly(inner, shieldFlash ? 4 : 13);
      if (!shieldFlash) {
        const hi = shieldPts(44, shY - 2, 6.2, 6.2);
        poly(hi, 14);
        // Inner body cutout back to mid green so hi forms crisp upper-left bevel
        poly(shieldPts(46, shY + 0.5, 6.5, 7.0), 13);
      }
      // Crisp thick white checkmark (use emerald ink during full white flash for contrast)
      const ck = shieldFlash ? 13 : 4;
      line(40, shY, 44, shY + 4, ck, 1.3);
      line(44, shY + 4, 50, shY - 4, ck, 1.3);
      if (shieldFlash) {
        px(54, shY - 9, 4); px(36, shY - 9, 4); px(55, shY - 1, 14);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return hallucination_check_16bit;
},
function(){
const model_switcher_16bit = (() => {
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
    [34,42,74],
    [54,68,108],
    [226,236,250],
    [255,255,255],
    [22,78,176],
    [52,146,244],
    [134,212,255],
    [96,42,168],
    [158,82,238],
    [212,162,255],
    [182,74,18],
    [246,132,36],
    [255,198,102]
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

    // 3 hex chips (blue, purple, orange) slide right by 1 slot cyclically inside a track
    // Hold centered -> slide right 1 slot -> hold & glow -> continue
    let shift = 0;
    if (u >= 0.16 && u < 0.44) shift = ease((u - 0.16) / 0.28);
    else if (u >= 0.44 && u < 0.66) shift = 1;
    else if (u >= 0.66 && u < 0.94) shift = 1 + ease((u - 0.66) / 0.28);
    else if (u >= 0.94) shift = 2;
    const glowing = (u >= 0.44 && u < 0.64) || (u < 0.12);

    // Subtle dark slate horizontal pill rail behind chips (x:7..57, y:20..44)
    layer(() => {
      rrectBevel(7, 20, 50, 24, 9, 2, 3, 2, 2);
      line(14, 21, 50, 21, 3, 0);
    }, 1);

    const chips = [
      [6, 7, 8],     // blue
      [9, 10, 11],   // purple
      [12, 13, 14],  // orange
    ];
    const slotX = [16, 32, 48];
    // Draw chips ordered so centered chip renders crispest on top
    const drawList = [];
    for (let i = 0; i < 3; i++) {
      // Smooth cyclic position in [0..3)
      const pos = (i + shift) % 3;
      let cx;
      let scale = 0.86;
      if (pos <= 1) {
        cx = slotX[0] + pos * (slotX[1] - slotX[0]);
        scale = 0.86 + pos * 0.22;
      } else if (pos <= 2) {
        cx = slotX[1] + (pos - 1) * (slotX[2] - slotX[1]);
        scale = 1.08 - (pos - 1) * 0.22;
      } else {
        // Wrap smoothly behind from right slot back to left slot
        const k = pos - 2;
        cx = slotX[2] - k * (slotX[2] - slotX[0]);
        scale = 0.72;
      }
      drawList.push({ cx, scale, cols: chips[i], isCenter: Math.abs(cx - 32) < 4 });
    }
    drawList.sort((a, b) => a.scale - b.scale);

    for (const ch of drawList) {
      const r = 7.4 * ch.scale;
      const isLit = ch.isCenter && glowing;
      layer(() => {
        poly(hexPts(ch.cx, 32, r, -Math.PI / 6), ch.cols[0]);
        poly(hexPts(ch.cx, 31.5, r * 0.84, -Math.PI / 6), isLit ? ch.cols[2] : ch.cols[1]);
        poly(hexPts(ch.cx - 1, 30.2, r * 0.52, -Math.PI / 6), isLit ? 5 : ch.cols[2]);
        px(Math.round(ch.cx - r * 0.3), Math.round(31 - r * 0.35), 5);
        // Inner dark core pip
        disc(ch.cx, 32, 2.0 * ch.scale, 2.0 * ch.scale, ch.cols[0]);
        px(Math.round(ch.cx - 0.5), 31, 5);
      }, 1);
    }

    // Center white rounded selection frame (x:21..43, y:16..48)
    layer(() => {
      rrectBorder(21, 16, 22, 32, 6, 3, glowing ? 5 : 4, null);
      // Small glossy top tab dot
      line(27, 17, 37, 17, 5, 0);
      // Crisp bottom selection pips
      disc(27, 51, 1.5, 1.5, 4);
      disc(32, 51, 2.0, 2.0, glowing ? 5 : 7);
      disc(37, 51, 1.5, 1.5, 4);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return model_switcher_16bit;
},
function(){
const deep_thinking_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,24,44],
    [134,186,222],
    [194,230,250],
    [234,248,255],
    [255,255,255],
    [22,78,176],
    [48,142,242],
    [118,204,255],
    [62,158,238],
    [164,232,255]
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

    // Gear rotates continuously; 3 dots light up left -> right in sequence
    const rot = u * Math.PI * 2;
    const activeDot = Math.floor(u * 3) % 3;

    // Small trailing thought bubbles bottom-left
    layer(() => {
      shadeSphere(16, 51, 3.2, 2, 3, 4, 5);
    }, 1);
    layer(() => {
      shadeSphere(23, 45, 4.4, 2, 3, 4, 5);
    }, 1);

    // Puffy cyan cloud thought bubble (upper center)
    layer(() => {
      const puffs = [
        [20, 28, 11], [32, 20, 12.5], [44, 27, 11],
        [43, 36, 9.5], [31, 37, 10.5], [20, 35, 9.5]
      ];
      // Lower shaded pass
      for (const [x, y, r] of puffs) disc(x, y, r, r * 0.92, 2);
      // Mid cloud body shifted up 1-2px
      for (const [x, y, r] of puffs) disc(x, y - 1.5, r * 0.92, r * 0.85, 3);
      // Upper lit puffs
      disc(21, 25, 8.5, 7.5, 4);
      disc(32, 17, 9.5, 8.0, 4);
      disc(43, 24, 8.0, 7.0, 4);
      disc(29, 13, 5.0, 3.2, 5);
      disc(17, 22, 3.2, 2.5, 5);

      // Spinning blue chunky gear centered left-upper (cx:27, cy:26)
      const gcx = 27, gcy = 26;
      const teeth = 8;
      // Draw shadow rim first
      for (let k = 0; k < teeth; k++) {
        const a = rot + k * Math.PI * 2 / teeth;
        const tx = gcx + Math.cos(a) * 6.8;
        const ty = gcy + Math.sin(a) * 6.8 + 0.8;
        disc(tx, ty, 2.0, 2.0, 6);
      }
      disc(gcx, gcy + 0.8, 6.2, 6.2, 6);
      // Main lit gear body
      for (let k = 0; k < teeth; k++) {
        const a = rot + k * Math.PI * 2 / teeth;
        const tx = gcx + Math.cos(a) * 6.8;
        const ty = gcy + Math.sin(a) * 6.8;
        disc(tx, ty, 1.9, 1.9, Math.sin(a) < 0.2 ? 7 : 6);
      }
      shadeSphere(gcx, gcy, 5.8, 6, 7, 8, 5);
      // Gear center cutout hole
      disc(gcx, gcy, 2.2, 2.2, 1);
      disc(gcx, gcy, 1.4, 1.4, 3);

      // 3 glowing dots aligned neatly on right side of cloud
      const dotPos = [[38, 30], [44, 30], [50, 30]];
      for (let i = 0; i < 3; i++) {
        const [dx, dy] = dotPos[i];
        const lit = i === activeDot;
        if (lit) {
          disc(dx, dy - 1, 2.8, 2.8, 10);
          shadeSphere(dx, dy - 1, 2.2, 7, 10, 5, 5);
        } else {
          shadeSphere(dx, dy, 2.0, 6, 9, 8, 5);
        }
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return deep_thinking_16bit;
},
function(){
const eval_benchmark_16bit = (() => {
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
    [54,68,104],
    [112,130,168],
    [20,72,168],
    [42,134,238],
    [112,202,255],
    [196,240,255],
    [255,255,255],
    [204,116,18],
    [255,188,38],
    [255,236,118]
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

    // Bars grow sequentially from left to right (phase-shifted so frame 0 shows all 3 bars tall!)
    const up = (u + 0.56) % 1;
    const g1 = up < 0.20 ? ease(up / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g2 = up < 0.14 ? 0.2 : up < 0.34 ? 0.2 + 0.8 * ease((up - 0.14) / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g3 = up < 0.28 ? 0.2 : up < 0.50 ? 0.2 + 0.8 * ease((up - 0.28) / 0.22) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const starPop = up >= 0.48 && up < 0.82;

    // Baseline axis plate
    layer(() => {
      rrectBevel(9, 49, 46, 5, 2, 2, 3, 1, 1);
      line(10, 49, 53, 49, 3, 0);
      // Small left tick marks along vertical rail
      line(11, 20, 11, 49, 2, 0.8);
      rect(10, 22, 3, 2, 3);
      rect(10, 31, 3, 2, 3);
      rect(10, 40, 3, 2, 3);
    }, 1);

    // Three ascending blue bars
    const base = 49;
    const bars = [
      [15, Math.max(6, Math.round(14 * g1)), 10],
      [29, Math.max(8, Math.round(24 * g2)), 10],
      [43, Math.max(10, Math.round(32 * g3)), 10],
    ];
    layer(() => {
      for (const [bx, bh, bw] of bars) {
        const by = base - bh;
        rrectBevel(bx, by, bw, bh, 2, 5, 6, 4, 4);
        line(bx + 1, by, bx + bw - 2, by, 7, 0);
        // Gloss vertical stripe on left face
        line(bx + 2, by + 2, bx + 2, base - 3, 6, 0);
      }
    }, 1);

    // Rising diagonal blue trend needle arrow above bars
    layer(() => {
      line(16, 31, 34, 18, 4, 1.3);
      line(16, 30, 34, 17, 6, 0.6);
      poly([[37, 15], [30, 16], [35, 22]], 5);
      line(31, 16, 36, 15, 7, 0);
    }, 1);

    // Golden star above the tallest right bar
    layer(() => {
      const sr = starPop ? 7 + (t % 4 < 2 ? 1 : 0) : 5;
      star4(48, 12, sr, starPop ? 2 : 2, 10, 8);
      px(48, 12 + sr - 1, 9);
      px(48 + sr - 1, 12, 9);
      if (starPop) {
        px(41, 7, 11); px(55, 17, 8);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return eval_benchmark_16bit;
},
function(){
const git_cherrypick_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [25,20,42],
    [104,118,148],
    [158,174,204],
    [218,228,244],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [176,46,24],
    [246,96,38],
    [255,176,92],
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

    // Red-orange commit node leaps from gray left branch onto blue right main line!
    let px0 = 18, py0 = 33, merged = false, flash = false;
    if (u < 0.22) {
      px0 = 18; py0 = 33;
    } else if (u < 0.50) {
      const k = ease((u - 0.22) / 0.28);
      px0 = Math.round(18 + k * 27);
      py0 = Math.round(33 - Math.sin(k * Math.PI) * 14);
    } else if (u < 0.72) {
      px0 = 45; py0 = 33;
      merged = true;
      flash = u < 0.59;
    } else {
      const k = ease((u - 0.72) / 0.28);
      px0 = Math.round(45 - k * 27);
      py0 = Math.round(33 - Math.sin(k * Math.PI) * 10);
    }

    // Left gray branching history rails + Right vertical blue main line
    layer(() => {
      // Main blue line on right (x:45, y:10..54)
      line(45, 11, 45, 53, 5, 2.2);
      line(44, 11, 44, 53, 6, 0.8);
      // Top & bottom blue nodes
      shadeSphere(45, 13, 5.2, 5, 6, 7, 11);
      shadeSphere(45, 51, 5.2, 5, 6, 7, 11);
      // Target empty ring slot on main line at (45, 33)
      disc(45, 33, 5.6, 5.6, 5);
      disc(45, 33, 3.2, 3.2, 1);

      // Left gray curved branch feeding upward-right into main line
      line(18, 17, 18, 49, 2, 2.0);
      line(17, 17, 17, 49, 3, 0.7);
      line(18, 44, 44, 51, 2, 1.4);
      line(18, 19, 44, 13, 2, 1.4);
      // Small gray nodes
      shadeSphere(18, 18, 4.5, 2, 3, 4, 11);
      shadeSphere(18, 48, 4.5, 2, 3, 4, 11);
      // Origin hollow slot on left branch
      disc(18, 33, 4.2, 4.2, 2);
      disc(18, 33, 2.2, 2.2, 1);
    }, 1);

    // Subtle arc trail dots showing cherry-pick leap path
    if (u >= 0.22 && u < 0.50) {
      for (let i = 1; i <= 4; i++) {
        const k = i / 5;
        const tx = Math.round(18 + k * 27);
        const ty = Math.round(33 - Math.sin(k * Math.PI) * 14);
        px(tx, ty, 10);
      }
    }

    // Vivid red-orange picked commit node!
    layer(() => {
      const r = flash ? 7.2 : 6.0;
      if (flash) {
        shadeSphere(px0, py0, r, 9, 10, 11, 11);
        px(px0 - 8, py0 - 5, 11); px(px0 + 8, py0 - 5, 11);
        px(px0, py0 - 9, 11); px(px0, py0 + 9, 11);
      } else {
        shadeSphere(px0, py0, r, 8, 9, 10, 11);
      }
      // Crisp tiny inner glossy dot
      px(px0 - 2, py0 - 2, 11);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return git_cherrypick_16bit;
},
function(){
const git_stash_16bit = (() => {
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
    [22,32,66],
    [38,56,108],
    [68,94,154],
    [112,140,198],
    [14,18,36],
    [182,196,222],
    [228,236,248],
    [255,255,255],
    [118,136,174],
    [78,194,248]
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

    // White sheet glides down into open navy drawer; lid closes then opens!
    let sheetY = 10;
    let lidOpen = 1.0; // 1 = open angled flaps, 0 = closed flat lid
    let showSheet = true;
    if (u < 0.22) {
      sheetY = 10;
      lidOpen = 1.0;
    } else if (u < 0.44) {
      const k = ease((u - 0.22) / 0.22);
      sheetY = Math.round(10 + k * 23);
      lidOpen = 1.0;
    } else if (u < 0.58) {
      showSheet = false;
      lidOpen = 1.0 - ease((u - 0.44) / 0.14);
    } else if (u < 0.72) {
      showSheet = false;
      lidOpen = 0.0;
    } else if (u < 0.84) {
      showSheet = false;
      lidOpen = ease((u - 0.72) / 0.12);
    } else {
      const k = ease((u - 0.84) / 0.16);
      sheetY = Math.round(33 - k * 23);
      lidOpen = 1.0;
    }

    // Back wall of drawer box
    layer(() => {
      poly([[15, 29], [49, 29], [53, 35], [11, 35]], 2);
      poly([[17, 30], [47, 30], [50, 35], [14, 35]], 6);
      // Open left/right flaps angled upward when lidOpen > 0.2
      if (lidOpen > 0.1) {
        const lh = Math.round(lidOpen * 9);
        poly([[11, 35], [15, 29], [10, 29 - lh], [6, 35 - lh]], 4);
        line(10, 29 - lh, 15, 29, 5, 0);
        poly([[53, 35], [49, 29], [54, 29 - lh], [58, 35 - lh]], 4);
        line(49, 29, 54, 29 - lh, 5, 0);
      }
    }, 1);

    // Floating white document sheet entering the drawer mouth
    if (showSheet) {
      layer(() => {
        const h = Math.max(0, Math.min(22, 35 - sheetY));
        if (h > 2) {
          rrectBevel(22, sheetY, 20, h, 2, 8, 9, 7, 7);
          if (h > 7) rect(26, sheetY + 5, 12, 2, 10);
          if (h > 12) rect(26, sheetY + 10, 9, 2, 10);
          if (h > 17) rect(26, sheetY + 15, 11, 2, 10);
        }
      }, 1);
    }

    // Front navy drawer box body (covers bottom of entering sheet!)
    layer(() => {
      rrectBevel(11, 35, 42, 20, 4, 3, 4, 2, 2);
      // Top inner lip rim
      line(12, 35, 51, 35, 5, 0);
      // Recessed metallic handle notch in center front
      rrect(25, 42, 14, 5, 2, 6);
      rect(27, 43, 10, 2, 11);
      // Closed flat top lid when lidOpen < 0.2
      if (lidOpen < 0.2) {
        poly([[11, 35], [16, 28], [48, 28], [53, 35]], 4);
        line(16, 29, 47, 29, 5, 0);
        // Tiny closed glint sparkle
        if (u >= 0.58 && u < 0.66) {
          px(32, 26, 9); px(34, 28, 11); px(30, 28, 11);
        }
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return git_stash_16bit;
},
function(){
const git_tag_release_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [25,20,42],
    [20,74,174],
    [48,142,244],
    [126,208,255],
    [172,62,16],
    [246,118,32],
    [255,186,78],
    [255,236,164],
    [255,255,255],
    [196,178,154]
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

    // Tag sways gently from the blue node; white diagonal glint sweeps across tag face
    const sway = Math.sin(u * Math.PI * 2) * 0.08;
    const glintPos = u >= 0.28 && u < 0.66 ? 26 + ((u - 0.28) / 0.38) * 58 : -99;

    // Blue vertical commit stem + round blue history node lower-left
    layer(() => {
      line(16, 19, 16, 51, 2, 2.0);
      line(15, 19, 15, 51, 3, 0.8);
      shadeSphere(16, 40, 7.6, 2, 3, 4, 9);
      disc(16, 40, 2.8, 2.8, 9);
      px(13, 35, 9);
    }, 1);

    // String tie from node edge to tag hole
    line(22, 35, 29, 29, 10, 0.9);
    px(22, 35, 1);

    // Diagonal hanging orange luggage tag (rotated around knot ~25, 33)
    const pivotX = 25, pivotY = 33;
    function rotPt(lx, ly) {
      const a = -0.64 + sway;
      return [
        pivotX + lx * Math.cos(a) - ly * Math.sin(a),
        pivotY + lx * Math.sin(a) + ly * Math.cos(a)
      ];
    }
    const tagPts = [
      rotPt(0, 0),
      rotPt(8, -9.5),
      rotPt(30, -9.5),
      rotPt(30, 9.5),
      rotPt(8, 9.5)
    ];
    const hole = rotPt(10, 0);
    const stripeA = rotPt(16, -4.5), stripeB = rotPt(26, -4.5);
    const stripeC = rotPt(16, 2), stripeD = rotPt(23, 2);

    layer(() => {
      // Shaded side thickness
      poly(tagPts.map(([x, y]) => [x + 1, y + 2]), 5);
      // Main vivid orange face
      poly(tagPts, 6);
      // Highlight bevel edge on upper rim
      line(tagPts[0][0], tagPts[0][1], tagPts[1][0], tagPts[1][1], 7, 0.6);
      line(tagPts[1][0], tagPts[1][1], tagPts[2][0], tagPts[2][1], 7, 0.8);
      // Subtle detail lines on tag
      line(stripeA[0], stripeA[1], stripeB[0], stripeB[1], 5, 0.6);
      line(stripeC[0], stripeC[1], stripeD[0], stripeD[1], 7, 0.5);
      // Punched hole
      disc(hole[0], hole[1], 2.8, 2.8, 5);
      disc(hole[0], hole[1], 1.8, 1.8, 1);

      // Diagonal white glint sweeping across orange tag face!
      if (glintPos > 0) {
        glintDiag((x, y) => {
          const c = getPx(x, y);
          return c === 6 || c === 7;
        }, glintPos, 4.5, 9, 8);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return git_tag_release_16bit;
},
function(){
const ci_green_pass_16bit = (() => {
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
    [14,104,68],
    [26,184,108],
    [78,228,144],
    [172,255,204],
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

    // Thin bright ring sweeps 360 deg around perimeter; white check pops slightly & glints
    const ringAng = -Math.PI / 2 + u * Math.PI * 2;
    const pop = (u >= 0.62 && u < 0.82) ? Math.sin(((u - 0.62) / 0.2) * Math.PI) : 0;
    const dy = -Math.round(pop * 2);

    // Outer emerald 3D badge disc (cx:32, cy:32, r=21 => span ~44px + ring => ~50px!)
    layer(() => {
      disc(32, 34, 21.5, 20.5, 2);
      disc(32, 31, 21.5, 20.5, 3);
      // Glossy top crescent highlight
      for (let y = 11; y <= 30; y++) {
        for (let x = 12; x <= 52; x++) {
          const d = Math.hypot((x - 32) / 21.0, (y - 31) / 20.0);
          if (d <= 0.96 && d >= 0.72 && y < 25) px(x, y, 4);
        }
      }
      // Subtle specular pill top-left
      line(18, 17, 23, 14, 5, 0);
      line(16, 20, 18, 18, 6, 0);

      // Sweeping bright ring around outer border!
      ring(32, 31.5, 22.8, 20.6, 5, ringAng, ringAng + 1.55);
      ring(32, 31.5, 22.8, 21.2, 6, ringAng + 0.55, ringAng + 1.3);

      // Thick crisp white checkmark in the center (bounces softly on pop!)
      const s = 1 + pop * 0.14;
      const x1 = 32 - 10 * s, y1 = 32 + 1 * s + dy;
      const x2 = 32 - 2.5 * s, y2 = 32 + 8.5 * s + dy;
      const x3 = 32 + 11 * s, y3 = 32 - 7.5 * s + dy;
      // Subtle dark-green drop shadow beneath checkmark
      line(x1, y1 + 2, x2, y2 + 2, 2, 2.5);
      line(x2, y2 + 2, x3, y3 + 2, 2, 2.5);
      // White bold checkmark
      line(x1, y1, x2, y2, 6, 2.4);
      line(x2, y2, x3, y3, 6, 2.4);

      if (pop > 0.35) {
        star4(49, 13, 4, 1, 5, 6);
        px(13, 48, 6);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return ci_green_pass_16bit;
},
function(){
const ci_red_fail_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [34,16,24],
    [138,22,38],
    [226,46,62],
    [255,112,118],
    [255,196,196],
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

    // Rapid left-right shudder + outer rim bright flash once per loop
    let sx = 0;
    let flash = false;
    if (u >= 0.18 && u < 0.42) {
      const k = Math.floor((u - 0.18) * 48);
      sx = (k % 2 === 0 ? 2 : -2);
      flash = u >= 0.22 && u < 0.36;
    }
    const cx = 32 + sx, cy = 32;

    layer(() => {
      // Optional bright outer flash rim
      if (flash) disc(cx, cy, 23.2, 22.8, 5);
      // 3D badge thickness rim
      disc(cx, cy + 2.5, 21.5, 20.5, 2);
      // Vivid red main disc
      disc(cx, cy - 0.5, 21.5, 20.5, flash ? 4 : 3);
      if (flash) disc(cx, cy - 0.5, 17.5, 16.5, 3);
      // Glossy top crescent sheen
      for (let y = 11; y <= 29; y++) {
        for (let x = cx - 20; x <= cx + 20; x++) {
          const d = Math.hypot((x - cx) / 21.0, (y - (cy - 0.5)) / 20.0);
          if (d <= 0.94 && d >= 0.72 && y < 24) px(x, y, flash ? 5 : 4);
        }
      }
      line(cx - 14, cy - 15, cx - 9, cy - 18, 5, 0);
      line(cx - 16, cy - 12, cx - 14, cy - 14, 6, 0);

      // Bold crisp white X mark in center with crimson shadow
      line(cx - 9, cy - 7, cx + 9, cy + 11, 2, 2.5);
      line(cx + 9, cy - 7, cx - 9, cy + 11, 2, 2.5);
      line(cx - 9, cy - 9, cx + 9, cy + 9, 6, 2.4);
      line(cx + 9, cy - 9, cx - 9, cy + 9, 6, 2.4);
    }, 1);

    // Crisp alert spark ticks beside shivering badge
    if (flash) {
      line(6, 22, 9, 25, 4, 0);
      line(58, 22, 55, 25, 4, 0);
      px(6, 32, 5); px(58, 32, 5);
    }
    
    flush();
    return canvas;
  };
})();
return ci_red_fail_16bit;
},
function(){
const hot_reload_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [30,18,34],
    [158,28,24],
    [234,62,36],
    [255,134,42],
    [255,204,96],
    [204,116,18],
    [255,212,38],
    [255,244,132],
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

    // Outer orange-red circular arrows spin 1 full turn; central yellow bolt flashes white
    const rot = u * Math.PI * 2;
    const flash = u >= 0.44 && u < 0.60;

    // Two smooth rotating curved circular arrows
    layer(() => {
      for (let k = 0; k < 2; k++) {
        const a0 = rot + k * Math.PI + 0.15;
        const a1 = a0 + 2.15;
        // Shadow rim
        ring(32, 33, 21.8, 15.6, 2, a0, a1);
        // Main vivid red-orange body
        ring(32, 32, 21.6, 15.8, k === 0 ? 3 : 4, a0, a1);
        // Highlight outer bevel
        ring(32, 32, 21.4, 19.8, k === 0 ? 4 : 5, a0 + 0.1, a1 - 0.15);

        // Bold triangular arrowhead pointing clockwise at a1
        const tipX = 32 + Math.cos(a1 + 0.28) * 18.7;
        const tipY = 32 + Math.sin(a1 + 0.28) * 18.7;
        const inX = 32 + Math.cos(a1 - 0.08) * 12.2;
        const inY = 32 + Math.sin(a1 - 0.08) * 12.2;
        const outX = 32 + Math.cos(a1 - 0.08) * 25.0;
        const outY = 32 + Math.sin(a1 - 0.08) * 25.0;
        poly([[tipX, tipY], [inX, inY], [outX, outY]], k === 0 ? 3 : 4);
        line(tipX, tipY, outX, outY, 5, 0);
      }
    }, 1);

    // Sharp yellow lightning bolt in the center
    layer(() => {
      const bolt = [
        [34, 17], [22, 34], [30, 34],
        [27, 47], [42, 28], [33, 28]
      ];
      poly(bolt.map(([x, y]) => [x, y + 1]), 6);
      poly(bolt, flash ? 9 : 7);
      if (!flash) {
        poly([[33, 19], [25, 32], [32, 32], [30, 29], [37, 29], [31, 29]], 8);
        line(33, 19, 25, 31, 9, 0);
      } else {
        star4(32, 32, 8, 2, 8, 9);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return hot_reload_16bit;
}
]);
