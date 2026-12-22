window.pixelBatch("3901-16bit",[
function(){
const ai_image_gen_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [27,23,46],
    [184,198,224],
    [226,235,248],
    [255,255,255],
    [78,94,132],
    [130,150,186],
    [172,190,218],
    [62,158,242],
    [126,208,255],
    [204,240,255],
    [22,74,166],
    [38,112,214],
    [88,168,244],
    [214,234,255],
    [204,116,18],
    [255,186,42],
    [255,232,108],
    [255,250,204]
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

    // Reveal sweep 0..1 across frame interior as star descends from upper right
    // Phase-shifted so frame 0 shows the vivid blue mountains and sun!
    let reveal = 1.0;
    let sx = 47, sy = 15, sr = 6;
    if (u < 0.25) {
      reveal = 1.0;
      sx = 48; sy = 14;
      sr = 5 + (Math.floor(t / 3) % 2);
    } else if (u < 0.45) {
      const k = (u - 0.25) / 0.2;
      reveal = 1.0 - ease(k);
      sx = 48;
      sy = 14 + Math.round(Math.sin(k * Math.PI) * 2);
      sr = 5;
    } else if (u < 0.78) {
      const k = ease((u - 0.45) / 0.33);
      reveal = k;
      sx = 49 - k * 24;
      sy = 13 + k * 19;
      sr = 5 + Math.round(Math.sin(k * Math.PI) * 3);
    } else {
      const k = (u - 0.78) / 0.22;
      reveal = 1.0;
      sx = 25 + k * 23;
      sy = 32 - k * 18;
      sr = 5 + (Math.floor(t / 3) % 2);
    }

    // Main rounded picture frame (outer box x:7..53, y:12..54 => 47x43)
    layer(() => {
      rrectBevel(7, 13, 47, 42, 6, 3, 4, 2, 2);
      // Inner recessed dark border
      rrect(11, 17, 39, 32, 3, 5);
      const revX = Math.round(12 + reveal * 37);
      // Fill landscape pixels inside inner viewport (12..49, 18..47)
      for (let y = 18; y <= 47; y++) {
        for (let x = 12; x <= 49; x++) {
          if (!inRRect(x, y, 12, 18, 38, 30, 2)) continue;
          const lit = x <= revX;
          // Mountain silhouettes
          const farH = 38 - Math.max(0, 12 - Math.abs(x - 39) * 1.15);
          const nearH = 42 - Math.max(0, 18 - Math.abs(x - 25) * 1.05);
          const sunD = Math.hypot(x - 41, y - 25);
          let c;
          if (lit) {
            if (y >= nearH) {
              if (y - nearH < 4 && Math.abs(x - 25) < 5) c = x <= 25 ? 4 : 14;
              else c = x <= 25 ? 13 : (y > 41 ? 11 : 12);
              if (x < 24 && y === Math.round(nearH)) c = 14;
            } else if (y >= farH) {
              c = x <= 39 ? 12 : 11;
              if (y - farH < 2 && Math.abs(x - 39) < 3) c = 14;
            } else if (sunD <= 4.3) {
              c = sunD <= 2.3 ? 18 : 17;
            } else if (sunD <= 5.4 && ((x + y) & 1) === 0) {
              c = 16;
            } else {
              c = y < 25 ? 8 : y < 32 ? 9 : 10;
            }
            if (Math.abs(x - revX) <= 1 && reveal > 0.03 && reveal < 0.98) {
              c = ((x + y) & 1) ? 18 : 4;
            }
          } else {
            if (y >= nearH) c = x <= 25 ? 6 : 5;
            else if (y >= farH) c = 5;
            else if (sunD <= 4.0) c = 2;
            else c = ((x + y) & 3) === 0 ? 6 : 7;
          }
          px(x, y, c);
        }
      }
      // Subtle diagonal glass glint on frame corner
      line(14, 21, 17, 19, 4, 0);
      px(13, 22, 4);
      // Small glossy lip along top of frame
      line(12, 13, 44, 13, 4, 0);
    }, 1);

    // Floating golden 4-point star at upper right / traveling down
    layer(() => {
      star4(sx, sy, sr, Math.max(2, Math.floor(sr * 0.36)), 16, 18);
      px(sx, sy + sr - 1, 15);
      px(sx + sr - 1, sy, 15);
      // Tiny companion sparkles
      const sp = (Math.floor(t / 3) % 2);
      if (sp) {
        px(sx - sr - 2, sy - 3, 17);
        px(sx + sr + 1, sy + 4, 4);
      } else {
        px(sx - sr - 1, sy + 4, 17);
        px(sx + sr + 2, sy - 3, 4);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return ai_image_gen_16bit;
},
function(){
const ai_code_assist_16bit = (() => {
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
    [24,34,68],
    [34,48,92],
    [54,74,128],
    [82,106,162],
    [28,94,196],
    [56,144,242],
    [126,204,255],
    [138,208,238],
    [182,236,255],
    [224,250,255],
    [255,255,255],
    [204,116,18],
    [255,184,38],
    [255,232,108],
    [255,250,204],
    [238,94,108],
    [78,214,148]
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

    // Star twinkle triggers confirmation of the 3rd cyan bar
    const confirmed = u >= 0.30 && u < 0.72;
    const flash = (u >= 0.28 && u < 0.38);
    const starBig = (u >= 0.22 && u < 0.40) || (u >= 0.68 && u < 0.78);
    const sr = starBig ? 9 : 7;
    const sx = 49, sy = 16;

    // Dark navy editor panel (x:7..52, y:14..52)
    layer(() => {
      rrectBevel(7, 15, 45, 38, 6, 3, 5, 2, 2);
      // Top header bar
      for (let y = 16; y <= 23; y++) {
        for (let x = 8; x <= 50; x++) {
          if (!inRRect(x, y, 8, 16, 43, 36, 5)) continue;
          px(x, y, y === 23 ? 2 : 4);
        }
      }
      // 3 tiny chrome dots
      disc(13, 19, 1.4, 1.4, 17);
      disc(18, 19, 1.4, 1.4, 14);
      disc(23, 19, 1.4, 1.4, 18);

      // Subtle line gutter markers
      rect(12, 28, 3, 4, 5);
      rect(12, 35, 3, 4, 5);
      rect(12, 42, 3, 4, 5);

      // Bar 1: solid blue
      rrectBevel(18, 28, 26, 5, 2, 7, 8, 6, 6);
      // Bar 2: solid blue (shorter)
      rrectBevel(18, 35, 20, 5, 2, 7, 8, 6, 6);

      // Bar 3: predicted cyan completion bar
      const bw = 28;
      if (confirmed) {
        rrectBevel(18, 42, bw, 5, 2, flash ? 12 : 10, 12, 7, 6);
        if (flash) {
          px(45, 41, 12); px(46, 44, 11); px(17, 42, 11);
        } else {
          line(20, 43, 34, 43, 12, 0);
        }
      } else {
        // Dashed / stippled light cyan ghost bar
        for (let y = 42; y <= 46; y++) {
          for (let x = 18; x < 18 + bw; x++) {
            if (!inRRect(x, y, 18, 42, bw, 5, 2)) continue;
            if (((x + y) & 1) === 0 || y === 42 || y === 46) px(x, y, y === 42 ? 10 : 9);
          }
        }
        // Subtle pulsing caret at tip
        if ((t % 6) < 3) rect(18 + bw + 1, 41, 2, 7, 11);
      }
      // Subtle corner gloss
      line(10, 16, 22, 16, 5, 0);
    }, 1);

    // Shining golden 4-point star at upper right
    layer(() => {
      star4(sx, sy + (t % 12 < 6 ? 0 : 1), sr, starBig ? 3 : 2, 14, 16);
      px(sx, sy + sr - 1, 13);
      px(sx + sr - 1, sy, 13);
      if (starBig) {
        star4(sx - 9, sy + 7, 3, 1, 15, 12);
        px(sx + 5, sy + 8, 12);
      } else {
        px(sx - 8, sy + 6, 15);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return ai_code_assist_16bit;
},
function(){
const ai_summarize_16bit = (() => {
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
    [104,116,144],
    [148,162,190],
    [200,212,232],
    [238,244,252],
    [24,86,184],
    [48,142,242],
    [112,202,255],
    [196,240,255],
    [255,255,255],
    [28,118,224],
    [88,196,255],
    [255,216,96]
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

    // Pulse flows left -> center star -> right bullet bars (top then bottom)
    const starGlow = (u >= 0.14 && u < 0.44);
    const bar1Lit = (u >= 0.34 && u < 0.68);
    const bar2Lit = (u >= 0.50 && u < 0.84);
    const pulseX = Math.round(24 + clamp(u / 0.28, 0, 1) * 14);

    // Subtle converging cyan flow lines behind star
    for (const ly of [17, 27, 37, 47]) {
      line(22, ly, 31, 32, starGlow ? 12 : 11, 0);
    }
    line(33, 32, 41, 24, bar1Lit ? 9 : 11, 0);
    line(33, 32, 41, 40, bar2Lit ? 9 : 11, 0);
    if (u < 0.28) {
      const fy = Math.round(22 + (u / 0.28) * 10);
      px(pulseX - 3, fy, 10);
      px(pulseX - 2, 64 - fy, 10);
    }

    // Left: 4 long gray document bars (x:7..24)
    layer(() => {
      const bars = [
        [7, 14, 17],
        [7, 24, 16],
        [7, 34, 17],
        [7, 44, 14],
      ];
      for (const [bx, by, bw] of bars) {
        rrectBevel(bx, by, bw, 6, 1, 3, 5, 2, 2);
        px(bx + 1, by + 1, 4);
      }
    }, 1);

    // Right: 2 shorter vivid blue bullet bars (x:41..56)
    layer(() => {
      const b1c = bar1Lit ? [8, 10, 7, 6] : [7, 8, 6, 6];
      const b2c = bar2Lit ? [8, 10, 7, 6] : [7, 8, 6, 6];
      // Bullet 1 + bar
      shadeSphere(40, 24, 2.8, b1c[3], b1c[0], b1c[1], 10);
      rrectBevel(44, 21, 12, 6, 1, b1c[0], b1c[1], b1c[2], b1c[3]);
      if (bar1Lit) { px(55, 19, 10); px(57, 24, 9); }
      // Bullet 2 + bar
      shadeSphere(40, 40, 2.8, b2c[3], b2c[0], b2c[1], 10);
      rrectBevel(44, 37, 12, 6, 1, b2c[0], b2c[1], b2c[2], b2c[3]);
      if (bar2Lit) { px(55, 35, 10); px(57, 40, 9); }
    }, 1);

    // Center: glowing blue 4-point star
    layer(() => {
      const sr = starGlow ? 10 : 8;
      star4(31, 32, sr, starGlow ? 3 : 2, starGlow ? 8 : 7, starGlow ? 10 : 9);
      line(31, 32 - sr + 2, 31, 32 - 3, 10, 0);
      px(31, 32 + sr - 1, 6);
      px(31 + sr - 1, 32, 6);
      if (starGlow) {
        px(24, 24, 10); px(38, 24, 10); px(24, 40, 9); px(38, 40, 13);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return ai_summarize_16bit;
},
function(){
const ai_translate_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [26,20,42],
    [22,74,174],
    [42,134,242],
    [112,198,255],
    [206,242,255],
    [182,72,18],
    [246,128,34],
    [255,190,88],
    [255,236,176],
    [255,255,255],
    [204,120,24],
    [255,204,54],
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

    // Diagonal smooth orbital swap around central star (32, 32)
    let ang = 0;
    if (u < 0.35) ang = ease(u / 0.35) * Math.PI;
    else if (u < 0.50) ang = Math.PI;
    else if (u < 0.85) ang = Math.PI + ease((u - 0.50) / 0.35) * Math.PI;
    else ang = 0;

    const rX = 12, rY = 12;
    const bx = Math.round(32 - Math.cos(ang) * rX);
    const by = Math.round(32 - Math.sin(ang) * rY - Math.cos(ang) * 0);
    // Use base angle -3pi/4 so blue starts upper-left & orange lower-right!
    const a1 = -Math.PI * 0.75 + ang;
    const a2 = Math.PI * 0.25 + ang;
    const ux1 = Math.round(32 + Math.cos(a1) * 14.5);
    const uy1 = Math.round(32 + Math.sin(a1) * 13.5);
    const ux2 = Math.round(32 + Math.cos(a2) * 14.5);
    const uy2 = Math.round(32 + Math.sin(a2) * 13.5);

    // Draw subtle motion arc hints while swapping
    if (u > 0.04 && u < 0.33 || (u > 0.52 && u < 0.82)) {
      ring(32, 32, 16, 15, 5, a1 - 0.65, a1 - 0.25);
      ring(32, 32, 16, 15, 9, a2 - 0.65, a2 - 0.25);
    }

    function drawBubble(cx, cy, cSide, cMid, cHi, cGl, tailLeft) {
      layer(() => {
        // Speech tail
        const tx = tailLeft ? cx - 6 : cx + 6;
        poly([[tx, cy + 5], [tx + (tailLeft ? -4 : 4), cy + 11], [tx + (tailLeft ? 5 : -5), cy + 7]], cSide);
        poly([[tx, cy + 5], [tx + (tailLeft ? -2 : 2), cy + 9], [tx + (tailLeft ? 3 : -3), cy + 6]], cMid);
        // Rounded body (22x17)
        rrectBevel(cx - 11, cy - 8, 22, 16, 5, cMid, cHi, cSide, cSide);
        // Gloss dot top-left
        line(cx - 7, cy - 7, cx - 2, cy - 7, cGl, 0);
        // Clean symbolic horizontal bars (no text!)
        rect(cx - 6, cy - 3, 12, 2, 10);
        rect(cx - 6, cy + 1, 8, 2, cGl);
      }, 1);
    }

    // Back-to-front ordering by Y
    if (uy1 <= uy2) {
      drawBubble(ux1, uy1, 2, 3, 4, 5, true);
      drawBubble(ux2, uy2, 6, 7, 8, 9, false);
    } else {
      drawBubble(ux2, uy2, 6, 7, 8, 9, false);
      drawBubble(ux1, uy1, 2, 3, 4, 5, true);
    }

    // Central small glowing star
    layer(() => {
      const pulse = (Math.floor(t / 4) % 2) || (u > 0.34 && u < 0.50);
      const sr = pulse ? 7 : 5;
      star4(32, 32, sr, 2, 12, 10);
      px(32 + sr - 1, 32, 11); px(32, 32 + sr - 1, 11);
      if (pulse) { px(27, 27, 13); px(37, 37, 13); }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return ai_translate_16bit;
},
function(){
const vector_search_16bit = (() => {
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
    [182,198,232],
    [216,228,248],
    [238,245,255],
    [22,88,186],
    [48,144,244],
    [112,206,255],
    [196,242,255],
    [255,255,255],
    [110,68,36],
    [172,110,54],
    [232,172,102],
    [158,108,30],
    [228,176,58],
    [255,228,128],
    [96,184,242],
    [172,226,255]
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

    const flashOn = u >= 0.36 && u < 0.72;
    const gx = Math.round(37 + Math.sin(u * Math.PI * 2) * 3);
    const gy = Math.round(36 + Math.cos(u * Math.PI * 2) * 2);

    // Pale floating vector space panel (x:8..50, y:8..48)
    layer(() => {
      rrectBevel(8, 8, 42, 40, 7, 4, 9, 3, 2);
      // Subtle grid stipple inside
      for (let y = 12; y <= 44; y += 6) {
        for (let x = 12; x <= 46; x += 6) px(x, y, 2);
      }

      // 3 linked close nodes (cluster!)
      const tri = [[19, 20], [34, 17], [29, 31]];
      const others = [[15, 39], [42, 27], [18, 12]];
      // Wait: keep 6 well-separated nodes
      const linked = [[18, 22], [33, 18], [28, 34]];
      const free = [[16, 40], [42, 16], [42, 34]];

      // Thin cyan link lines connecting the 3 closest dots
      line(linked[0][0], linked[0][1], linked[1][0], linked[1][1], flashOn ? 9 : 6, 0);
      line(linked[1][0], linked[1][1], linked[2][0], linked[2][1], flashOn ? 9 : 6, 0);
      line(linked[2][0], linked[2][1], linked[0][0], linked[0][1], flashOn ? 9 : 6, 0);
      if (flashOn) {
        line(linked[0][0], linked[0][1] + 1, linked[1][0], linked[1][1] + 1, 7, 0);
      }

      // 3 unlinked background dots
      for (const [dx, dy] of free) {
        shadeSphere(dx, dy, 3.0, 5, 6, 7, 9);
      }

      // 3 linked cluster dots (flash bright white!)
      for (const [dx, dy] of linked) {
        if (flashOn) {
          shadeSphere(dx, dy, 4.0, 7, 8, 9, 9);
          px(dx - 5, dy, 8); px(dx + 5, dy, 8); px(dx, dy - 5, 8); px(dx, dy + 5, 8);
        } else {
          shadeSphere(dx, dy, 3.5, 5, 6, 7, 9);
        }
      }
    }, 1);

    // Chunky magnifying glass overlapping lower right
    layer(() => {
      // Handle
      line(gx + 7, gy + 7, gx + 15, gy + 15, 10, 2.3);
      line(gx + 7, gy + 6, gx + 14, gy + 13, 11, 1.4);
      line(gx + 8, gy + 6, gx + 13, gy + 11, 12, 0);
      px(gx + 15, gy + 15, 13);
      // Outer metallic gold rim
      shadeSphere(gx, gy, 10.2, 13, 14, 15, 9);
      // Inner translucent-looking sky lens
      for (let j = gy - 8; j <= gy + 8; j++) {
        for (let i = gx - 8; i <= gx + 8; i++) {
          const d = Math.hypot(i - gx, j - gy);
          if (d <= 7.2) {
            let c = (i + j < gx + gy - 2) ? 17 : 16;
            if (d > 5.8 && i < gx && j < gy) c = 9;
            px(i, j, c);
          }
        }
      }
      // Crisp white specular curved sheen inside lens
      line(gx - 5, gy - 2, gx - 2, gy - 5, 9, 0);
      px(gx - 5, gy - 1, 9);
      px(gx - 1, gy - 5, 9);
      px(gx + 3, gy + 4, 8);
    }, 1);
    
    flush();
    return canvas;
  };
})();
return vector_search_16bit;
},
function(){
const rag_knowledge_16bit = (() => {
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
    [126,144,178],
    [24,78,176],
    [54,142,238],
    [112,202,255],
    [188,236,255],
    [255,212,72]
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

    // Arched glowing dotted path from docs (18, 17) to DB (45, 22)
    const archX = (s) => 17 + s * 29;
    const archY = (s) => 19 - Math.sin(s * Math.PI) * 10 + s * 3;
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const ax = Math.round(archX(s)), ay = Math.round(archY(s));
      disc(ax, ay, 1.0, 1.0, i % 2 === 0 ? 9 : 8);
    }

    // Two stacked white documents on the left
    // Back sheet
    layer(() => {
      rrectBevel(7, 20, 19, 25, 3, 3, 4, 2, 2);
      rect(11, 25, 11, 2, 5);
      rect(11, 30, 9, 2, 5);
    }, 1);
    // Front sheet (offset down-right)
    layer(() => {
      rrectBevel(11, 26, 20, 26, 3, 3, 4, 2, 2);
      // Folded top-right corner
      poly([[26, 26], [31, 26], [31, 31]], 1);
      poly([[26, 27], [30, 31], [26, 31]], 2);
      // Clean gray line bars
      rect(15, 33, 9, 2, 5);
      rect(15, 38, 12, 2, 5);
      rect(15, 43, 10, 2, 5);
      px(13, 28, 4);
    }, 1);

    // Right: Blue 3-tier cylindrical database (cx: 46, y:22..51)
    layer(() => {
      const cx = 46, rx = 10.5, ry = 4.2;
      // Draw 3 cylinder discs from bottom to top
      for (const baseY of [44, 35, 26]) {
        // Side wall
        for (let y = baseY; y <= baseY + 6; y++) {
          for (let x = cx - 10; x <= cx + 10; x++) {
            const dx = (x - cx) / rx;
            if (Math.abs(dx) > 1.0) continue;
            const dyBottom = baseY + 6 + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
            if (y > dyBottom) continue;
            let c = dx < -0.35 ? 8 : dx < 0.35 ? 7 : 6;
            if (y >= baseY + 5 && dx > 0) c = 6;
            px(x, y, c);
          }
        }
        // Dark seam line around waist
        for (let x = cx - 10; x <= cx + 10; x++) {
          const dx = (x - cx) / rx;
          if (Math.abs(dx) <= 1.0) {
            const sy = Math.round(baseY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry);
            px(x, sy, 6);
          }
        }
        // Bottom ellipse cap
        disc(cx, baseY + 6, rx, ry, 6);
        for (let x = cx - 9; x <= cx + 2; x++) {
          const dx = (x - cx) / rx;
          if (Math.abs(dx) <= 1.0) {
            px(x, Math.round(baseY + 6 + Math.sqrt(1 - dx * dx) * ry), 1);
          }
        }
      }
      // Bright glowing top cap
      disc(cx, 26, rx, ry, 8);
      disc(cx - 2, 25, rx * 0.62, ry * 0.55, 9);
      px(cx - 5, 24, 4);
      // Small status LED ticks on side
      px(40, 34, 9); px(40, 43, 9);
    }, 1);

    // Traveling glowing light orbs crossing the arch into the DB
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const ox = Math.round(archX(p));
      const oy = Math.round(archY(p));
      layer(() => {
        disc(ox, oy, 2.5, 2.5, 8);
        px(ox, oy, 4);
        px(ox - 1, oy - 1, 4);
      }, 1);
      // Tiny arrival sparkle at DB top
      if (p > 0.88) {
        px(46, 20, 4); px(49, 22, 10); px(43, 22, 9);
      }
    }
    
    flush();
    return canvas;
  };
})();
return rag_knowledge_16bit;
},
function(){
const agent_swarm_16bit = (() => {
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
    [20,66,162],
    [42,126,236],
    [108,196,255],
    [196,242,255],
    [255,255,255],
    [22,124,168],
    [54,186,228],
    [134,228,252],
    [30,38,74],
    [82,248,198],
    [255,212,78]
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

    const cx = 32, cy = 34;
    const bots = [
      [32, 16],
      [16, 44],
      [48, 44],
    ];
    const sigT = u < 0.45 ? u / 0.45 : -1;
    const eyeFlash = u >= 0.42 && u < 0.78;

    // Connecting lines from central hex hub to 3 bots
    for (const [bx, by] of bots) {
      line(cx, cy, bx, by, 1, 1.3);
      line(cx, cy, bx, by, eyeFlash ? 5 : 2, 0.5);
      if (sigT >= 0) {
        const px0 = Math.round(cx + (bx - cx) * sigT);
        const py0 = Math.round(cy + (by - cy) * sigT);
        disc(px0, py0, 2.2, 2.2, 5);
        px(px0, py0, 6);
      }
    }

    // Central large blue hexagonal node
    layer(() => {
      const outer = hexPts(cx, cy, 10.6, -Math.PI / 6);
      poly(outer, 2);
      const mid = hexPts(cx, cy - 0.5, 9.0, -Math.PI / 6);
      poly(mid, 3);
      // Top bevel highlight
      poly([mid[3], mid[4], mid[5], [cx, cy - 1]], 4);
      // Glowing core circle
      shadeSphere(cx, cy, 4.4, 2, 4, 5, eyeFlash ? 6 : 12);
      if (u < 0.25) disc(cx, cy, 2.5, 2.5, 6);
    }, 1);

    // 3 small cyan bot face icons
    for (const [bx, by] of bots) {
      layer(() => {
        // Tiny antenna
        line(bx, by - 8, bx, by - 5, 7, 0);
        disc(bx, by - 8, 1.4, 1.4, eyeFlash ? 6 : 12);
        // Rounded robot head
        rrectBevel(bx - 7, by - 5, 14, 10, 3, 8, 9, 7, 7);
        // Side ear knobs
        rect(bx - 9, by - 2, 2, 4, 7);
        rect(bx + 7, by - 2, 2, 4, 7);
        // Dark visor
        rrect(bx - 5, by - 2, 10, 5, 1, 10);
        // Two bright eyes
        const ec = eyeFlash ? 6 : 11;
        rect(bx - 3, by - 1, 2, 2, ec);
        rect(bx + 1, by - 1, 2, 2, ec);
        if (eyeFlash) {
          px(bx - 3, by - 2, 5); px(bx + 1, by - 2, 5);
        }
      }, 1);
    }
    
    flush();
    return canvas;
  };
})();
return agent_swarm_16bit;
},
function(){
const mcp_socket_16bit = (() => {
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
    [24,34,68],
    [38,54,104],
    [68,94,154],
    [112,138,194],
    [22,78,176],
    [44,136,238],
    [114,202,255],
    [152,164,190],
    [222,232,248],
    [255,255,255],
    [32,126,82],
    [42,204,116],
    [158,255,198]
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

    // Plug slides straight left into the socket and clicks!
    let plugX = 41;
    let lampOn = false;
    let clickFlash = false;
    if (u < 0.25) {
      plugX = Math.round(41 - ease(u / 0.25) * 9);
    } else if (u < 0.65) {
      plugX = 32;
      lampOn = true;
      clickFlash = u < 0.34;
    } else if (u < 0.88) {
      plugX = Math.round(32 + ease((u - 0.65) / 0.23) * 9);
    }

    // Left: Dark navy hexagonal socket (cx: 21, cy: 32)
    layer(() => {
      const hOuter = hexPts(21, 32, 14.5, 0);
      poly(hOuter, 2);
      const hMid = hexPts(21, 31, 12.6, 0);
      poly(hMid, 3);
      // Top bevel highlight edge
      line(15, 20, 27, 20, 5, 0);
      line(14, 21, 10, 30, 4, 0);
      // Inner recessed dark slot ring
      poly(hexPts(21, 32, 8.2, 0), 2);
      // Two dark prong holes on right half
      rect(26, 26, 3, 3, 1);
      rect(26, 35, 3, 3, 1);
      // Central status lamp LED
      if (lampOn) {
        disc(21, 32, 4.8, 4.8, 13);
        shadeSphere(21, 32, 3.6, 13, 14, 11, 11);
      } else {
        shadeSphere(21, 32, 3.8, 1, 12, 13, 14);
      }
    }, 1);

    // Right: Blue 2-prong plug + metallic prongs + short cord stub
    layer(() => {
      // Metallic prongs sticking left
      rect(plugX - 8, 26, 8, 4, 9);
      line(plugX - 8, 26, plugX - 1, 26, 10, 0);
      rect(plugX - 8, 34, 8, 4, 9);
      line(plugX - 8, 34, plugX - 1, 34, 10, 0);
      // Cord stub extending right (stay well inside margin)
      rrectBevel(plugX + 10, 29, 5, 6, 2, 6, 7, 2, 2);
      // Plug body housing
      rrectBevel(plugX, 22, 11, 20, 4, 7, 8, 6, 6);
      // Tactile grip ribs
      rect(plugX + 4, 25, 2, 14, 6);
      rect(plugX + 7, 25, 1, 14, 6);
      line(plugX + 2, 23, plugX + 9, 23, 11, 0);
    }, 1);

    // Click spark when plug connects
    if (clickFlash) {
      px(31, 20, 11); px(32, 18, 14);
      px(31, 44, 11); px(32, 46, 14);
    }
    
    flush();
    return canvas;
  };
})();
return mcp_socket_16bit;
},
function(){
const stream_reply_16bit = (() => {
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
    [22,32,66],
    [34,52,98],
    [58,82,138],
    [96,124,180],
    [26,126,196],
    [62,196,248],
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

    // Smooth horizontal streaming bar progress inside navy speech bubble
    // Phase-shifted so frame 0 reads clearly mid-stream
    const up = (u + 0.42) % 1;
    let prog = 0;
    if (up < 0.72) prog = up / 0.72;
    else if (up < 0.88) prog = 1.0;
    else prog = 0.0;

    // Speech bubble (x:7..57, y:13..46, tail bottom-left down to y:53)
    layer(() => {
      // Tail
      poly([[15, 42], [11, 53], [26, 44]], 2);
      poly([[17, 42], [13, 50], [23, 43]], 3);
      // Main rounded bubble
      rrectBevel(7, 13, 50, 33, 10, 3, 4, 2, 2);
      line(15, 14, 45, 14, 5, 0);
      line(12, 16, 16, 14, 9, 0);

      // Completed subtle upper bar for rich chat context
      rrectBevel(15, 21, 30, 5, 2, 6, 7, 2, 2);

      // Active streaming cyan bar growing smoothly left -> right
      const maxW = 28;
      const w = Math.max(3, Math.round(maxW * prog));
      if (prog > 0.02) {
        rrectBevel(15, 30, w, 6, 2, 7, 8, 6, 6);
        if (w > 4) line(15 + w - 3, 31, 15 + w - 2, 31, 9, 0);
      }

      // Fast blinking vertical white cursor at the tip of the growing bar
      const cx = Math.min(48, 15 + w + 2);
      if ((t % 4) < 3) {
        rrect(cx, 28, 3, 10, 1, 9);
      }
    }, 1);
    
    flush();
    return canvas;
  };
})();
return stream_reply_16bit;
},
function(){
const prompt_template_16bit = (() => {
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
    [130,146,178],
    [20,76,172],
    [48,142,244],
    [126,208,255],
    [182,74,18],
    [246,128,36],
    [255,194,96]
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

    // Two colored boxes bounce slightly and swap colors (blue <-> orange)
    const swapped = u >= 0.25 && u < 0.72;
    let bounce1 = 0, bounce2 = 0;
    if (u >= 0.16 && u < 0.34) {
      const k = Math.sin(((u - 0.16) / 0.18) * Math.PI);
      bounce1 = -Math.round(k * 2.5);
      bounce2 = Math.round(k * 2.5);
    } else if (u >= 0.64 && u < 0.82) {
      const k = Math.sin(((u - 0.64) / 0.18) * Math.PI);
      bounce1 = -Math.round(k * 2.5);
      bounce2 = Math.round(k * 2.5);
    }

    // White rounded template sheet (x:11..53, y:8..56)
    layer(() => {
      rrectBevel(11, 8, 42, 48, 6, 3, 4, 2, 2);
      // Folded accent bar on top
      line(17, 9, 46, 9, 4, 0);
      // Gray header bars
      rrect(17, 14, 18, 3, 1, 5);
      rrect(38, 14, 9, 3, 1, 2);
      // Subtle divider bar between slots
      rect(17, 34, 24, 2, 5);

      const topCol = swapped ? [9, 10, 11] : [6, 7, 8];
      const botCol = swapped ? [6, 7, 8] : [9, 10, 11];

      // Top colored slot box
      const y1 = 20 + bounce1;
      rrect(16, y1, 32, 11, 3, topCol[0]);
      rrectBevel(17, y1 + 1, 30, 9, 2, topCol[1], topCol[2], topCol[0], topCol[0]);
      rect(21, y1 + 4, 16, 2, 4);
      rect(21, y1 + 7, 10, 1, topCol[2]);

      // Bottom colored slot box
      const y2 = 39 + bounce2;
      rrect(16, y2, 32, 11, 3, botCol[0]);
      rrectBevel(17, y2 + 1, 30, 9, 2, botCol[1], botCol[2], botCol[0], botCol[0]);
      rect(21, y2 + 4, 18, 2, 4);
      rect(21, y2 + 7, 12, 1, botCol[2]);
    }, 1);

    // Small spark pops during swap
    if ((u >= 0.22 && u < 0.31) || (u >= 0.70 && u < 0.79)) {
      px(50, 20, 4); px(52, 22, 11);
      px(13, 46, 4); px(11, 44, 8);
    }
    
    flush();
    return canvas;
  };
})();
return prompt_template_16bit;
}
]);
